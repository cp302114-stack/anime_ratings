/* ==========================================================================
   AniVerse — News
   Headlines come from the curated Anime News Network feed stored in
   assets/data/news.json. Full stories open on ANN. Bookmarks are local.
   ========================================================================== */

import {
  initShell,
  icon,
  emptyState,
  showToast,
  wireImage,
  debounce,
} from "./ui.js";
import { revealNew } from "./animations.js";
import { getNews } from "./api.js";

initShell("news");

const filtersHost = document.getElementById("news-filters");
const searchForm = document.getElementById("news-search-form");
const searchInput = document.getElementById("news-q");
const leadHost = document.getElementById("news-lead");
const gridHost = document.getElementById("news-grid");
const emptyHost = document.getElementById("news-empty");
const moreHost = document.getElementById("news-more");
const countHost = document.getElementById("news-count");
const statusLine = document.getElementById("news-status");

const SAVED_KEY = "aniverse.news.saved.v1";
const PAGE_SIZE = 12;
const CATEGORY_ORDER = ["Anime", "Novels", "Manga", "Games"];

const state = {
  items: [],
  category: "all",
  q: "",
  limit: PAGE_SIZE,
  saved: loadSaved(),
};

function el(tag, className = "", text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function safeUrl(raw) {
  try {
    const url = new URL(raw, location.href);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function loadSaved() {
  try {
    return new Set(JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function persistSaved() {
  localStorage.setItem(SAVED_KEY, JSON.stringify([...state.saved]));
}

function dateText(item) {
  const date = new Date(item.iso);
  if (Number.isNaN(date.getTime())) return item.dateLabel || "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function readURL() {
  const params = new URLSearchParams(location.search);
  const category = params.get("category");
  if (category && [...CATEGORY_ORDER, "saved"].includes(category)) state.category = category;
  if (params.get("q")) {
    state.q = params.get("q");
    searchInput.value = state.q;
  }
}

function writeURL() {
  const url = new URL(location.href);
  if (state.category === "all") url.searchParams.delete("category");
  else url.searchParams.set("category", state.category);
  if (state.q) url.searchParams.set("q", state.q);
  else url.searchParams.delete("q");
  history.replaceState(null, "", url);
}

/* --------------------------------------------------------------------------
   Filters
   -------------------------------------------------------------------------- */

function filterDefinitions() {
  const counts = {};
  state.items.forEach((item) => {
    counts[item.category] = (counts[item.category] || 0) + 1;
  });
  return [
    { id: "all", label: "All", count: state.items.length },
    ...CATEGORY_ORDER.filter((category) => counts[category]).map((category) => ({
      id: category,
      label: category,
      count: counts[category],
    })),
    { id: "saved", label: "Saved", count: state.saved.size },
  ];
}

function renderFilters() {
  filtersHost.replaceChildren();
  filterDefinitions().forEach((filter) => {
    const chip = el("button", "chip chip--filter", `${filter.label} ${filter.count}`);
    chip.type = "button";
    chip.dataset.filter = filter.id;
    chip.classList.toggle("is-active", state.category === filter.id);
    chip.setAttribute("aria-pressed", String(state.category === filter.id));
    chip.addEventListener("click", () => {
      state.category = filter.id;
      state.limit = PAGE_SIZE;
      writeURL();
      renderFilters();
      renderResults();
      statusLine.textContent = `${filter.label} filter applied.`;
    });
    filtersHost.append(chip);
  });
}

/* --------------------------------------------------------------------------
   Cards
   -------------------------------------------------------------------------- */

function bookmarkButton(item) {
  const btn = el("button", "news-bookmark");
  btn.type = "button";
  const saved = state.saved.has(item.id);
  btn.classList.toggle("is-saved", saved);
  btn.classList.add("js-bookmark");
  btn.dataset.id = String(item.id);
  btn.innerHTML = icon("bookmark");
  btn.setAttribute("aria-pressed", String(saved));
  btn.setAttribute(
    "aria-label",
    saved ? `Remove bookmark for “${item.title}”` : `Bookmark “${item.title}”`
  );
  btn.addEventListener("click", () => {
    const isSaved = state.saved.has(item.id);
    if (isSaved) state.saved.delete(item.id);
    else state.saved.add(item.id);
    persistSaved();
    btn.classList.toggle("is-saved", !isSaved);
    btn.setAttribute("aria-pressed", String(!isSaved));
    btn.setAttribute(
      "aria-label",
      !isSaved ? `Remove bookmark for “${item.title}”` : `Bookmark “${item.title}”`
    );
    renderFilters();
    if (state.category === "saved") renderResults();
    showToast(isSaved ? "Bookmark removed." : "Story saved for later.");
  });
  return btn;
}

function card(item) {
  const url = safeUrl(item.link);
  const article = el("article", "news-card");

  article.append(bookmarkButton(item));

  const media = el("a", "news-card__media");
  if (url) {
    media.href = url;
    media.target = "_blank";
    media.rel = "noopener noreferrer";
    media.setAttribute("aria-label", `${item.title} — read on Anime News Network (opens in a new tab)`);
  }
  const img = el("img");
  img.src = item.image;
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  wireImage(img);
  media.append(img, el("span", "chip news-card__category", item.category));
  article.append(media);

  const body = el("div", "news-card__body");
  body.append(el("p", "news-card__date", dateText(item)));

  const heading = el("h3");
  const titleLink = el("a", "news-card__title", item.title);
  if (url) {
    titleLink.href = url;
    titleLink.target = "_blank";
    titleLink.rel = "noopener noreferrer";
  }
  heading.append(titleLink);
  body.append(heading);

  body.append(el("p", "news-card__summary", item.summary));

  const foot = el("div", "news-card__foot");
  foot.append(el("span", "news-card__source", item.source || "Anime News Network"));
  const read = el("a", "news-card__read");
  if (url) {
    read.href = url;
    read.target = "_blank";
    read.rel = "noopener noreferrer";
  }
  read.append(document.createTextNode("Read on ANN"));
  read.insertAdjacentHTML("beforeend", icon("external"));
  foot.append(read);
  body.append(foot);

  article.append(body);
  return article;
}

function leadCard(item) {
  const url = safeUrl(item.link);
  const article = el("article", "news-lead");

  article.append(bookmarkButton(item));

  const media = el("a", "news-lead__media");
  if (url) {
    media.href = url;
    media.target = "_blank";
    media.rel = "noopener noreferrer";
    media.setAttribute("aria-label", `${item.title} — read on Anime News Network (opens in a new tab)`);
  }
  const img = el("img");
  img.src = item.image;
  img.alt = "";
  img.decoding = "async";
  wireImage(img);
  media.append(img);
  article.append(media);

  const body = el("div", "news-lead__body");
  const top = el("div", "row");
  top.append(el("span", "chip chip--accent", item.category), el("span", "news-card__date", dateText(item)));
  body.append(top);

  const heading = el("h2");
  const titleLink = el("a", "", item.title);
  if (url) {
    titleLink.href = url;
    titleLink.target = "_blank";
    titleLink.rel = "noopener noreferrer";
  }
  heading.append(titleLink);
  body.append(heading, el("p", "", item.summary));

  const read = el("a", "news-card__read");
  if (url) {
    read.href = url;
    read.target = "_blank";
    read.rel = "noopener noreferrer";
  }
  read.append(document.createTextNode("Read the full story on ANN"));
  read.insertAdjacentHTML("beforeend", icon("external"));
  body.append(read);

  article.append(body);
  return article;
}

/* --------------------------------------------------------------------------
   Results
   -------------------------------------------------------------------------- */

function filteredItems() {
  let items = state.items;
  if (state.category === "saved") {
    items = items.filter((item) => state.saved.has(item.id));
  } else if (state.category !== "all") {
    items = items.filter((item) => item.category === state.category);
  }
  const query = state.q.trim().toLowerCase();
  if (query) {
    items = items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) || item.summary.toLowerCase().includes(query)
    );
  }
  return items;
}

function renderEmpty(title, text, actionLabel, onAction) {
  emptyHost.hidden = false;
  emptyHost.replaceChildren(emptyState({ iconName: "news", title, text, actionLabel, onAction }));
}

function renderResults() {
  const filtered = filteredItems();
  const shown = filtered.slice(0, state.limit);
  const hasLead = shown.length > 0;

  leadHost.replaceChildren();
  gridHost.replaceChildren();
  emptyHost.hidden = true;
  emptyHost.replaceChildren();

  if (!hasLead) {
    if (state.category === "saved") {
      renderEmpty(
        "No bookmarked stories yet",
        "Tap the bookmark on any headline to keep it here. Bookmarks stay on this device.",
        "Browse all headlines",
        () => {
          state.category = "all";
          state.limit = PAGE_SIZE;
          writeURL();
          renderFilters();
          renderResults();
        }
      );
    } else if (state.q) {
      renderEmpty(
        "No stories match that search",
        `Nothing in ${state.category === "all" ? "the newsroom" : state.category} mentions “${state.q.trim()}”. Try a broader term.`,
        "Clear search",
        () => {
          state.q = "";
          searchInput.value = "";
          writeURL();
          renderResults();
          searchInput.focus();
        }
      );
    } else {
      renderEmpty(
        "No stories in this category yet",
        "The editorial feed updates regularly. Switch back to All to see the latest headlines.",
        "Show all news",
        () => {
          state.category = "all";
          state.limit = PAGE_SIZE;
          writeURL();
          renderFilters();
          renderResults();
        }
      );
    }
    countHost.textContent = "0 stories";
    moreHost.hidden = true;
    return;
  }

  const lead = leadCard(shown[0]);
  revealNew(lead);
  leadHost.append(lead);

  shown.slice(1).forEach((item) => {
    const node = card(item);
    revealNew(node);
    gridHost.append(node);
  });

  countHost.textContent = `${filtered.length} stor${filtered.length === 1 ? "y" : "ies"}`;

  const remaining = filtered.length - shown.length;
  moreHost.hidden = remaining <= 0;
  moreHost.replaceChildren();
  if (remaining > 0) {
    const more = el("button", "btn btn--ghost");
    more.type = "button";
    more.append(el("span", "", `Load more stories (${remaining})`));
    more.insertAdjacentHTML("beforeend", icon("chevronDown"));
    more.addEventListener("click", () => {
      state.limit += PAGE_SIZE;
      renderResults();
      statusLine.textContent = `Showing ${Math.min(state.limit, filtered.length)} of ${filtered.length} stories.`;
    });
    moreHost.append(more);
  }
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

async function boot() {
  readURL();
  searchForm.addEventListener("submit", (event) => event.preventDefault());
  try {
    state.items = await getNews();
    state.items.sort((a, b) => new Date(b.iso) - new Date(a.iso));

    renderFilters();
    renderResults();

    const onSearch = debounce(() => {
      state.q = searchInput.value;
      state.limit = PAGE_SIZE;
      writeURL();
      renderResults();
    }, 180);
    searchInput.addEventListener("input", onSearch);
    statusLine.textContent = `${state.items.length} stories loaded.`;
  } catch {
    leadHost.replaceChildren();
    gridHost.replaceChildren();
    moreHost.hidden = true;
    countHost.textContent = "";
    renderEmpty(
      "The newsroom could not be loaded",
      "The local news feed did not arrive. Reload the page to fetch it again.",
      "Reload",
      () => location.reload()
    );
  }
}

boot();
