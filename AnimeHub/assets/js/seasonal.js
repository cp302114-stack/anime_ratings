/* ==========================================================================
   AniVerse — Seasonal
   Per-season lineup from AniList with live next-episode countdowns.
   ========================================================================== */

import {
  initShell,
  icon,
  createMediaCard,
  mediaGridSkeleton,
  emptyState,
  showToast,
} from "./ui.js";
import { getSeason, shiftSeason, getSeasonal } from "./api.js";
import { revealNew } from "./animations.js";

initShell("seasonal");

const tabsHost = document.getElementById("season-tabs");
const gridHost = document.getElementById("season-grid");
const emptyHost = document.getElementById("season-empty");
const moreHost = document.getElementById("season-more");
const countHost = document.getElementById("season-count");
const labelHost = document.getElementById("season-label");
const subHost = document.getElementById("season-sub");
const noteHost = document.getElementById("season-note");
const noteTextHost = document.getElementById("season-note-text");
const statusLine = document.getElementById("season-status");

const PAGE_SIZE = 30;

const NOW = getSeason();
const PREVIOUS = shiftSeason(NOW, -1);
const NEXT = shiftSeason(NOW, 1);

const TABS = [
  {
    id: "current",
    label: "Airing now",
    season: NOW,
    sub: `Currently airing in ${NOW.label}, sorted by how many members are watching.`,
    note: "Countdowns follow AniList's broadcast schedule and update every minute in your local timezone.",
  },
  {
    id: "next",
    label: "Next season",
    season: NEXT,
    sub: `Everything announced for ${NEXT.label} so far — premieres appear as studios confirm them.`,
    note: "Upcoming seasons fill in over time. A title appearing here means AniList has indexed it for the season, not that a premiere date is final.",
  },
  {
    id: "last",
    label: "Last season",
    season: PREVIOUS,
    sub: `The ${PREVIOUS.label} lineup in hindsight — useful for catching what finished this season.`,
    note: "Season results come straight from AniList and reflect the catalog as it stands today.",
  },
];

const state = { tabId: "current" };
const cache = new Map();

function el(tag, className = "", text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function activeTab() {
  return TABS.find((tab) => tab.id === state.tabId) || TABS[0];
}

function bucket(tab) {
  let entry = cache.get(tab.id);
  if (!entry) {
    entry = { items: [], pageInfo: null, loading: false, loadingMore: false, error: null };
    cache.set(tab.id, entry);
  }
  return entry;
}

/* --------------------------------------------------------------------------
   URL sync
   -------------------------------------------------------------------------- */

function readURL() {
  const requested = new URLSearchParams(location.search).get("season");
  if (TABS.some((tab) => tab.id === requested)) state.tabId = requested;
}

function writeURL() {
  const url = new URL(location.href);
  if (state.tabId === "current") url.searchParams.delete("season");
  else url.searchParams.set("season", state.tabId);
  history.replaceState(null, "", url);
}

/* --------------------------------------------------------------------------
   Tabs
   -------------------------------------------------------------------------- */

function renderTabs() {
  tabsHost.replaceChildren();
  TABS.forEach((tab) => {
    const chip = el("button", "season-tab");
    chip.type = "button";
    chip.dataset.tab = tab.id;
    chip.classList.toggle("is-active", state.tabId === tab.id);
    chip.setAttribute("aria-pressed", String(state.tabId === tab.id));
    chip.textContent = tab.label;
    chip.addEventListener("click", () => selectTab(tab));
    tabsHost.append(chip);
  });
}

function selectTab(tab) {
  if (state.tabId === tab.id) return;
  state.tabId = tab.id;
  writeURL();
  renderTabs();
  renderHead(tab);
  renderResults(tab);
  statusLine.textContent = `${tab.season.label} selected.`;
  if (!bucket(tab).items.length && !bucket(tab).error) loadTab(tab);
}

function renderHead(tab) {
  labelHost.textContent = tab.season.label;
  subHost.textContent = tab.sub;
  noteHost.hidden = !tab.note;
  noteTextHost.textContent = tab.note || "";
}

/* --------------------------------------------------------------------------
   Results
   -------------------------------------------------------------------------- */

function renderResults(tab) {
  const entry = bucket(tab);
  emptyHost.hidden = true;
  emptyHost.replaceChildren();
  moreHost.replaceChildren();
  gridHost.replaceChildren();

  if (entry.error && !entry.items.length) {
    countHost.textContent = "Lineup unavailable";
    emptyHost.hidden = false;
    emptyHost.append(
      emptyState({
        iconName: "filter",
        title: "This season could not be loaded",
        text: "AniList did not return the lineup. This is usually temporary — retry in a moment.",
        actionLabel: "Try again",
        onAction: () => loadTab(tab, { retry: true }),
      })
    );
    return;
  }

  if (entry.loading && !entry.items.length) {
    countHost.textContent = "Loading the lineup…";
    gridHost.append(mediaGridSkeleton(12));
    return;
  }

  if (!entry.items.length) {
    countHost.textContent = "0 titles";
    emptyHost.hidden = false;
    const upcoming = tab.id === "next";
    emptyHost.append(
      emptyState({
        iconName: "calendar",
        title: upcoming ? "Nothing indexed for this season yet" : "No titles returned for this season",
        text: upcoming
          ? "AniList fills new seasons as studios announce their slates. In the meantime, the current season is airing."
          : "The catalog may not have entries for this season. Try the current season instead.",
        actionLabel: "Back to this season",
        onAction: () => selectTab(TABS[0]),
      })
    );
    return;
  }

  entry.items.forEach((media) => {
    const card = createMediaCard(media, { showAiring: true });
    revealNew(card);
    gridHost.append(card);
  });

  countHost.textContent = `${entry.items.length} title${entry.items.length === 1 ? "" : "s"} shown · ${tab.season.label}`;

  if (entry.pageInfo?.hasNextPage) {
    const more = el("button", "btn btn--ghost");
    more.type = "button";
    more.disabled = entry.loadingMore;
    more.append(el("span", "", entry.loadingMore ? "Loading more…" : "Load more titles"));
    more.insertAdjacentHTML("beforeend", icon("chevronDown"));
    more.addEventListener("click", () => loadMore(tab));
    moreHost.append(more);
  } else if (entry.items.length > PAGE_SIZE) {
    moreHost.append(el("p", "", "End of the lineup — that's every title AniList has indexed for this season."));
  }
}

async function loadTab(tab, { retry = false } = {}) {
  const entry = bucket(tab);
  if (entry.loading) return;
  entry.loading = true;
  if (retry) entry.error = null;
  renderResults(tab);

  try {
    const { items, pageInfo } = await getSeasonal(tab.season.season, tab.season.year, {
      page: 1,
      perPage: PAGE_SIZE,
    });
    entry.items = items;
    entry.pageInfo = pageInfo;
    entry.error = null;
    if (state.tabId === tab.id) {
      statusLine.textContent = `${items.length} titles loaded for ${tab.season.label}.`;
    }
  } catch (error) {
    entry.error = error;
  } finally {
    entry.loading = false;
    renderTabs();
    if (state.tabId === tab.id) renderResults(tab);
  }
}

async function loadMore(tab) {
  const entry = bucket(tab);
  if (entry.loadingMore || !entry.pageInfo?.hasNextPage) return;
  entry.loadingMore = true;
  renderResults(tab);

  try {
    const page = (entry.pageInfo.currentPage || 1) + 1;
    const { items, pageInfo } = await getSeasonal(tab.season.season, tab.season.year, {
      page,
      perPage: PAGE_SIZE,
    });
    const seen = new Set(entry.items.map((item) => item.id));
    entry.items.push(...items.filter((item) => !seen.has(item.id)));
    entry.pageInfo = pageInfo;
    renderTabs();
    if (state.tabId === tab.id) {
      statusLine.textContent = `${entry.items.length} titles loaded.`;
    }
  } catch {
    showToast("More titles could not be loaded. Try again.", { tone: "error" });
  } finally {
    entry.loadingMore = false;
    if (state.tabId === tab.id) renderResults(tab);
  }
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

readURL();
renderTabs();
renderHead(activeTab());
loadTab(activeTab());
