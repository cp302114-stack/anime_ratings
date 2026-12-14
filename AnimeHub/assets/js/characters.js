/* ==========================================================================
   AniVerse — Characters
   Most-favourited characters from AniList with name search, pagination and
   the shared character profile modal.
   ========================================================================== */

import {
  initShell,
  emptyState,
  debounce,
  wireImage,
} from "./ui.js";
import { getTopCharacters, fmtNum, IMG_FALLBACK } from "./api.js";
import { openCharacterModal } from "./modal.js";
import { revealNew } from "./animations.js";

initShell("characters");

const form = document.getElementById("char-search-form");
const searchInput = document.getElementById("char-q");
const gridHost = document.getElementById("char-grid");
const emptyHost = document.getElementById("char-empty");
const moreHost = document.getElementById("char-more");
const countHost = document.getElementById("char-count");
const statusLine = document.getElementById("char-status");

const PAGE_SIZE = 30;
const state = { items: [], q: "", pageInfo: null, loading: false, loadingMore: false };

function el(tag, className = "", text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

/* --------------------------------------------------------------------------
   Tiles
   -------------------------------------------------------------------------- */

function tile(character) {
  const btn = el("button", "char-tile");
  btn.type = "button";
  const name = character.name?.full || "Character";
  btn.setAttribute("aria-label", `Open profile for ${name}`);

  const frame = el("div", "char-tile__img");
  const img = el("img");
  img.src = character.image?.large || IMG_FALLBACK;
  img.alt = `Portrait of ${name}`;
  img.loading = "lazy";
  img.decoding = "async";
  wireImage(img);
  frame.append(img);

  const body = el("div", "char-tile__body");
  body.append(el("div", "char-tile__name", name));
  const meta = [character.name?.native, `${fmtNum(character.favourites)} favourites`].filter(Boolean);
  body.append(el("div", "char-tile__meta", meta.join(" · ")));

  btn.append(frame, body);
  btn.addEventListener("click", () => openCharacterModal(character.id, btn));
  return btn;
}

/* --------------------------------------------------------------------------
   Results
   -------------------------------------------------------------------------- */

function renderEmpty(title, text, actionLabel, onAction) {
  emptyHost.hidden = false;
  emptyHost.replaceChildren(emptyState({ iconName: "user", title, text, actionLabel, onAction }));
}

function renderResults() {
  gridHost.replaceChildren();
  emptyHost.hidden = true;
  emptyHost.replaceChildren();

  if (state.loading) {
    countHost.textContent = state.q ? `Searching for “${state.q}”…` : "Loading characters…";
    gridHost.append(skeletonGrid(12));
    return;
  }

  if (!state.items.length) {
    countHost.textContent = "0 characters";
    if (state.q) {
      renderEmpty(
        "No characters match that search",
        `Nothing in the AniList character index matches “${state.q.trim()}”. Try a shorter or alternate spelling.`,
        "Clear search",
        () => {
          state.q = "";
          searchInput.value = "";
          writeURL();
          searchInput.focus();
          fetchPage(1);
        }
      );
    } else {
      renderEmpty(
        "The gallery is empty right now",
        "AniList returned no characters. This is usually temporary — try loading the page again.",
        "Reload",
        () => location.reload()
      );
    }
    moreHost.replaceChildren();
    return;
  }

  state.items.forEach((character) => {
    const node = tile(character);
    revealNew(node);
    gridHost.append(node);
  });

  countHost.textContent = state.q
    ? `${state.items.length} result${state.items.length === 1 ? "" : "s"} for “${state.q.trim()}”`
    : `${state.items.length} characters shown`;

  moreHost.replaceChildren();
  if (state.pageInfo?.hasNextPage) {
    const more = el("button", "btn btn--ghost");
    more.type = "button";
    more.disabled = state.loadingMore;
    more.textContent = state.loadingMore ? "Loading more…" : "Load more characters";
    more.addEventListener("click", () =>
      fetchPage((state.pageInfo.currentPage || 1) + 1, { append: true })
    );
    moreHost.append(more);
  } else if (state.items.length > PAGE_SIZE) {
    moreHost.append(el("p", "", "That's the full result set."));
  }
}

function skeletonGrid(count) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const card = el("div", "skeleton-card");
    card.innerHTML =
      '<div class="skeleton skeleton--poster"></div><div class="skeleton skeleton--line" style="width:78%"></div><div class="skeleton skeleton--line" style="width:46%"></div>';
    frag.append(card);
  }
  return frag;
}

/* --------------------------------------------------------------------------
   Data
   -------------------------------------------------------------------------- */

async function fetchPage(page, { append = false } = {}) {
  if (append ? state.loadingMore : state.loading) return;

  if (append) {
    state.loadingMore = true;
    renderResults();
  } else {
    state.loading = true;
    state.items = [];
    state.pageInfo = null;
    renderResults();
  }

  const query = state.q.trim();
  try {
    const { items, pageInfo } = await getTopCharacters({ page, q: query, perPage: PAGE_SIZE });

    if (append) {
      const seen = new Set(state.items.map((item) => item.id));
      state.items.push(...items.filter((item) => !seen.has(item.id)));
    } else {
      state.items = items;
    }
    state.pageInfo = pageInfo;
    state.loading = false;
    state.loadingMore = false;
    renderResults();
    statusLine.textContent = query
      ? `${state.items.length} characters match “${query}”.`
      : `${state.items.length} characters loaded.`;
  } catch {
    state.loading = false;
    state.loadingMore = false;
    if (append) {
      renderResults();
      statusLine.textContent = "More characters could not be loaded.";
    } else {
      gridHost.replaceChildren();
      countHost.textContent = "Gallery unavailable";
      moreHost.replaceChildren();
      renderEmpty(
        "The character gallery could not be loaded",
        "AniList did not answer. The gallery is usually back within a minute — try again.",
        "Try again",
        () => fetchPage(1)
      );
    }
  }
}

/* --------------------------------------------------------------------------
   URL sync
   -------------------------------------------------------------------------- */

function readURL() {
  const q = new URLSearchParams(location.search).get("q");
  if (q) {
    state.q = q;
    searchInput.value = q;
  }
}

function writeURL() {
  const url = new URL(location.href);
  if (state.q.trim()) url.searchParams.set("q", state.q.trim());
  else url.searchParams.delete("q");
  history.replaceState(null, "", url);
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

readURL();
form.addEventListener("submit", (event) => event.preventDefault());

const onSearch = debounce(() => {
  state.q = searchInput.value;
  writeURL();
  fetchPage(1);
}, 320);
searchInput.addEventListener("input", onSearch);

fetchPage(1);
