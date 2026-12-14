/* ==========================================================================
   AniVerse — Explore
   URL-synced discovery: AniList search with real filters, Jikan letter
   browsing, debounced input, skeletons, and incremental loading.
   ========================================================================== */

import {
  searchAnime,
  browseLetter,
  fmtNum,
} from "./api.js";
import {
  initShell,
  createMediaCard,
  debounce,
  mediaGridSkeleton,
  emptyState,
  showToast,
  icon,
} from "./ui.js";

initShell("explore");

const qInput = document.getElementById("filter-q");
const genreSelect = document.getElementById("filter-genre");
const yearSelect = document.getElementById("filter-year");
const formatSelect = document.getElementById("filter-format");
const statusSelect = document.getElementById("filter-status");
const scoreSelect = document.getElementById("filter-score");
const sortSelect = document.getElementById("filter-sort");
const resetBtn = document.getElementById("filter-reset");
const letterStrip = document.getElementById("letter-strip");
const letterClear = document.getElementById("letter-clear");
const activeFilters = document.getElementById("active-filters");
const resultsCount = document.getElementById("results-count");
const resultsSort = document.getElementById("results-sort");
const grid = document.getElementById("results-grid");
const loadMoreWrap = document.getElementById("load-more-wrap");
const toolbar = document.getElementById("explore-toolbar");

const SORT_LABELS = {
  relevance: "Best match",
  trending: "Trending",
  popular: "Most popular",
  score: "Highest rated",
  newest: "Newest first",
  oldest: "Oldest first",
  title: "Title A–Z",
};
const SORTS = new Set(Object.keys(SORT_LABELS));
const SCORES = new Set(["89", "79", "69", "59"]);
const GENRES = new Set([...genreSelect.options].map((o) => o.value).filter(Boolean));
const FORMATS = new Set([...formatSelect.options].map((o) => o.value).filter(Boolean));
const STATUSES = new Set([...statusSelect.options].map((o) => o.value).filter(Boolean));
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const state = {
  q: "",
  genre: "",
  year: "",
  format: "",
  status: "",
  score: "",
  sort: "trending",
  letter: "",
};

let page = 1;
let items = [];
let pageInfo = null;
let loading = false;
let reqToken = 0;
let sentinel = null;

/* --------------------------------------------------------------------------
   Controls
   -------------------------------------------------------------------------- */

const currentYear = new Date().getFullYear();
for (let year = currentYear + 2; year >= 1960; year -= 1) {
  const option = document.createElement("option");
  option.value = String(year);
  option.textContent = String(year);
  yearSelect.append(option);
}

LETTERS.forEach((letter) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = letter;
  btn.dataset.letter = letter;
  btn.setAttribute("aria-pressed", "false");
  btn.setAttribute("aria-label", `Browse titles starting with ${letter}`);
  letterStrip.append(btn);
});

function optionExists(select, value) {
  return [...select.options].some((o) => o.value === value);
}

function readURL() {
  const params = new URLSearchParams(location.search);
  state.q = (params.get("q") || "").trim();
  state.genre = GENRES.has(params.get("genre")) ? params.get("genre") : "";
  state.year = optionExists(yearSelect, params.get("year") || "") ? params.get("year") : "";
  state.format = FORMATS.has(params.get("format")) ? params.get("format") : "";
  state.status = STATUSES.has(params.get("status")) ? params.get("status") : "";
  state.score = SCORES.has(params.get("score")) ? params.get("score") : "";
  state.sort = SORTS.has(params.get("sort")) ? params.get("sort") : "trending";
  const letter = (params.get("letter") || "").toUpperCase();
  state.letter = LETTERS.includes(letter) ? letter : "";
  if (state.letter) {
    state.q = "";
    state.genre = "";
    state.year = "";
    state.format = "";
    state.status = "";
    state.score = "";
    state.sort = "trending";
  }
}

function syncControls() {
  qInput.value = state.q;
  genreSelect.value = state.genre;
  yearSelect.value = state.year;
  formatSelect.value = state.format;
  statusSelect.value = state.status;
  scoreSelect.value = state.score;
  sortSelect.value = state.sort;
  letterStrip.querySelectorAll("button").forEach((btn) => {
    const active = btn.dataset.letter === state.letter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  letterClear.hidden = !state.letter;
}

function writeURL() {
  const params = new URLSearchParams();
  if (state.letter) {
    params.set("letter", state.letter);
  } else {
    if (state.q) params.set("q", state.q);
    if (state.genre) params.set("genre", state.genre);
    if (state.year) params.set("year", state.year);
    if (state.format) params.set("format", state.format);
    if (state.status) params.set("status", state.status);
    if (state.score) params.set("score", state.score);
    if (state.sort !== "trending") params.set("sort", state.sort);
  }
  const query = params.toString();
  history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}`);
}

/* --------------------------------------------------------------------------
   Active filter chips
   -------------------------------------------------------------------------- */

function filterDefinitions() {
  const defs = [];
  if (state.letter) {
    defs.push({ key: "letter", label: `Starting with ${state.letter}`, value: state.letter });
  }
  if (state.q) defs.push({ key: "q", label: `Search: ${state.q}`, value: state.q });
  if (state.genre) defs.push({ key: "genre", label: `Genre: ${state.genre}`, value: state.genre });
  if (state.year) defs.push({ key: "year", label: `Year: ${state.year}`, value: state.year });
  if (state.format) defs.push({ key: "format", label: `Format: ${formatSelect.selectedOptions[0]?.textContent || state.format}`, value: state.format });
  if (state.status) defs.push({ key: "status", label: `Status: ${statusSelect.selectedOptions[0]?.textContent || state.status}`, value: state.status });
  if (state.score) defs.push({ key: "score", label: `Rating: ${scoreSelect.selectedOptions[0]?.textContent || state.score}`, value: state.score });
  if (state.sort !== "trending") defs.push({ key: "sort", label: `Sort: ${SORT_LABELS[state.sort] || state.sort}`, value: state.sort });
  return defs;
}

function renderActiveFilters() {
  const defs = filterDefinitions();
  activeFilters.replaceChildren();

  defs.forEach((def) => {
    const chip = document.createElement("span");
    chip.className = "filter-chip";
    const text = document.createElement("span");
    text.textContent = def.label;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${def.label}`);
    remove.innerHTML = icon("close");
    remove.addEventListener("click", () => {
      if (def.key === "letter") state.letter = "";
      else if (def.key === "sort") state.sort = "trending";
      else state[def.key] = "";
      syncControls();
      writeURL();
      load({ reset: true });
    });
    chip.append(text, remove);
    activeFilters.append(chip);
  });
}

/* --------------------------------------------------------------------------
   Loading
   -------------------------------------------------------------------------- */

function clearLetter() {
  state.letter = "";
  syncControls();
}

function resetFilters() {
  Object.assign(state, {
    q: "",
    genre: "",
    year: "",
    format: "",
    status: "",
    score: "",
    sort: "trending",
    letter: "",
  });
  syncControls();
  writeURL();
  load({ reset: true });
}

function renderCount(count, total) {
  resultsCount.replaceChildren();
  const strong = document.createElement("strong");
  strong.textContent = fmtNum(total ?? count);
  let label;
  if (state.letter) label = `titles starting with ${state.letter}`;
  else label = (total ?? count) === 1 ? "title" : "titles";
  resultsCount.append(strong, document.createTextNode(` ${label}`));
}

function sortText() {
  if (state.letter) return "Ordered by title";
  if (state.q && state.sort === "trending") return "Best match";
  return SORT_LABELS[state.sort] || "Trending";
}

function renderLoadMore() {
  loadMoreWrap.replaceChildren();
  if (sentinel) {
    sentinel.remove();
    sentinel = null;
  }
  if (!pageInfo) return;

  if (pageInfo.hasNextPage) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn--ghost";
    btn.textContent = "Load more";
    btn.addEventListener("click", () => load({ append: true }));
    const note = document.createElement("p");
    note.textContent = `${fmtNum(items.length)} of ${fmtNum(pageInfo.total)} loaded · page ${pageInfo.currentPage}`;
    loadMoreWrap.append(btn, note);

    sentinel = document.createElement("div");
    sentinel.style.height = "1px";
    sentinel.setAttribute("aria-hidden", "true");
    loadMoreWrap.append(sentinel);
    if (observer) observer.disconnect();
    if (observer) observer.observe(sentinel);
  } else if (items.length) {
    const note = document.createElement("p");
    note.textContent = `End of results · ${fmtNum(items.length)} titles`;
    loadMoreWrap.append(note);
  }
}

let observer = null;
if ("IntersectionObserver" in window) {
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        load({ append: true });
      }
    },
    { rootMargin: "600px 0px" }
  );
}

function buildCards(list) {
  const frag = document.createDocumentFragment();
  list.forEach((media) => frag.append(createMediaCard(media)));
  return frag;
}

async function load({ reset = false, append = false } = {}) {
  if (append && (loading || !pageInfo?.hasNextPage)) return;

  if (reset) {
    page = 1;
    items = [];
    pageInfo = null;
    loadMoreWrap.replaceChildren();
    grid.replaceChildren(mediaGridSkeleton(12));
    resultsCount.textContent = "Loading the catalog…";
    resultsSort.textContent = "";
    renderActiveFilters();
  }

  if (!reset && !items.length) return;

  const token = ++reqToken;
  loading = true;
  const nextPage = reset ? 1 : page + 1;

  const appendSkeletons = document.createDocumentFragment();
  if (append) {
    for (let i = 0; i < 6; i += 1) {
      const card = document.createElement("div");
      card.className = "skeleton-card";
      card.innerHTML = `<div class="skeleton skeleton--poster"></div><div class="skeleton skeleton--line" style="width:82%"></div>`;
      appendSkeletons.append(card);
    }
    grid.append(appendSkeletons);
  }

  try {
    const effectiveSort = state.sort === "relevance" && !state.q ? "popular" : state.sort;
    const result = state.letter
      ? await browseLetter(state.letter, nextPage)
      : await searchAnime({
          page: nextPage,
          perPage: 30,
          q: state.q,
          genres: state.genre ? [state.genre] : [],
          year: state.year ? Number(state.year) : null,
          format: state.format || null,
          status: state.status || null,
          minScore: state.score ? Number(state.score) : null,
          sort: effectiveSort,
        });

    if (token !== reqToken) return;

    page = nextPage;
    pageInfo = result.pageInfo;
    items = append ? items.concat(result.items) : result.items;

    if (append) {
      grid.querySelectorAll(".skeleton-card").forEach((node) => node.remove());
      grid.append(buildCards(result.items));
    } else {
      grid.replaceChildren();
      if (!items.length) {
        grid.append(
          emptyState({
            iconName: "search",
            title: state.letter ? `No titles under ${state.letter}` : "No anime matched those filters",
            text: state.letter
              ? "MyAnimeList returned no entries for this letter. Try another letter."
              : "Try removing a filter or searching a shorter title.",
            actionLabel: "Reset filters",
            onAction: resetFilters,
          })
        );
      } else {
        grid.append(buildCards(items));
      }
    }

    renderCount(items.length, pageInfo.total);
    resultsSort.textContent = sortText();
    renderLoadMore();
  } catch (error) {
    if (token !== reqToken) return;
    grid.querySelectorAll(".skeleton-card").forEach((node) => node.remove());

    if (!items.length) {
      grid.replaceChildren(
        emptyState({
          iconName: "alert",
          title: "The catalog could not be reached",
          text: error?.message || "AniList or MyAnimeList did not answer. Check your connection and retry.",
          actionLabel: "Retry",
          onAction: () => load({ reset: true }),
        })
      );
      resultsCount.textContent = "Results unavailable";
      resultsSort.textContent = "";
    } else {
      showToast("Could not load more results.", {
        tone: "error",
        actionLabel: "Retry",
        onAction: () => load({ append: true }),
      });
    }
    renderLoadMore();
  } finally {
    if (token === reqToken) loading = false;
  }
}

/* --------------------------------------------------------------------------
   Events
   -------------------------------------------------------------------------- */

function applySearch(value) {
  const next = (value ?? qInput.value).trim();
  if (next === state.q && !state.letter) return;
  state.q = next;
  if (state.letter) clearLetter();
  syncControls();
  writeURL();
  load({ reset: true });
}

const debouncedSearch = debounce(() => applySearch(), 420);

qInput.addEventListener("input", debouncedSearch);
qInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    applySearch();
  }
});

document.getElementById("filter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  applySearch();
});

[
  [genreSelect, "genre"],
  [yearSelect, "year"],
  [formatSelect, "format"],
  [statusSelect, "status"],
  [scoreSelect, "score"],
].forEach(([select, key]) => {
  select.addEventListener("change", () => {
    state[key] = select.value;
    if (state.letter) clearLetter();
    syncControls();
    writeURL();
    load({ reset: true });
  });
});

sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  if (state.letter) clearLetter();
  syncControls();
  writeURL();
  load({ reset: true });
});

letterStrip.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-letter]");
  if (!btn) return;
  const letter = btn.dataset.letter;
  const isActive = state.letter === letter;

  state.letter = isActive ? "" : letter;
  if (!isActive) {
    state.q = "";
    state.genre = "";
    state.year = "";
    state.format = "";
    state.status = "";
    state.score = "";
    state.sort = "trending";
  }
  syncControls();
  writeURL();
  load({ reset: true });
});

letterClear.addEventListener("click", () => {
  state.letter = "";
  syncControls();
  writeURL();
  load({ reset: true });
});

resetBtn.addEventListener("click", resetFilters);

/* --------------------------------------------------------------------------
   Sticky toolbar shadow
   -------------------------------------------------------------------------- */

const toolbarWatcher = () => {
  const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 68;
  toolbar.classList.toggle("is-stuck", toolbar.getBoundingClientRect().top <= headerH + 12);
};
window.addEventListener("scroll", toolbarWatcher, { passive: true });

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

readURL();
syncControls();
load({ reset: true });
