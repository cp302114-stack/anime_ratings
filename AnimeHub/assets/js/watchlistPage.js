/* ==========================================================================
   AniVerse — Watchlist page
   Local-only tracking: statuses, episode progress, ratings, favourites.
   ========================================================================== */

import { initShell, icon, emptyState, showToast, wireImage } from "./ui.js";
import { detailHref, IMG_FALLBACK } from "./api.js";
import * as watchlist from "./watchlist.js";

initShell("watchlist");

const statsHost = document.getElementById("wl-stats");
const barsHost = document.getElementById("wl-bars");
const tabsHost = document.getElementById("wl-tabs");
const bodyHost = document.getElementById("wl-body");
const exportBtn = document.getElementById("wl-export");
const statusLine = document.getElementById("wl-status");

const FILTERS = [
  { id: "all", label: "All" },
  { id: "favorite", label: "Favourites" },
  ...watchlist.STATUSES.map((status) => ({ id: status.id, label: status.label })),
];

const state = { filter: "all" };
let mutating = false;

function el(tag, className = "", text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function mutate(fn) {
  mutating = true;
  try {
    return fn();
  } finally {
    mutating = false;
  }
}

/* --------------------------------------------------------------------------
   URL sync
   -------------------------------------------------------------------------- */

function readURL() {
  const params = new URLSearchParams(location.search);
  const filter = params.get("status") || "all";
  if (FILTERS.some((f) => f.id === filter)) state.filter = filter;
}

function writeURL() {
  const url = new URL(location.href);
  if (state.filter === "all") url.searchParams.delete("status");
  else url.searchParams.set("status", state.filter);
  history.replaceState(null, "", url);
}

/* --------------------------------------------------------------------------
   Summary: stats, breakdown, tabs
   -------------------------------------------------------------------------- */

function statCard(label, value, hint) {
  const card = el("div", "stat-card");
  card.append(el("p", "stat-card__label", label), el("p", "stat-card__value", value));
  if (hint) card.append(el("p", "stat-card__hint", hint));
  return card;
}

const BAR_COLORS = {
  watching: "var(--accent-2)",
  completed: "var(--success)",
  planned: "var(--info)",
  on_hold: "var(--warning)",
  dropped: "var(--danger)",
};

function renderSummary() {
  const summary = watchlist.stats();

  statsHost.replaceChildren(
    statCard(
      "Titles tracked",
      String(summary.total),
      `${summary.counts.watching} watching · ${summary.counts.planned} planned`
    ),
    statCard(
      "Episodes watched",
      summary.episodesWatched.toLocaleString("en-US"),
      `${summary.counts.completed} completed`
    ),
    statCard(
      "Mean rating",
      summary.rated ? summary.meanRating.toFixed(1) : "—",
      summary.rated ? `${summary.rated} rated` : "Rate titles to see this"
    ),
    statCard("Favourites", String(summary.favourites), "Across your list")
  );

  barsHost.replaceChildren();
  watchlist.STATUSES.forEach((status) => {
    const count = summary.counts[status.id] || 0;
    const bar = el("div", "wl-bar");
    bar.append(el("span", "", status.label));
    const track = el("div", "wl-bar__track");
    const fill = el("div", "wl-bar__fill");
    fill.style.width = summary.total ? `${Math.round((count / summary.total) * 100)}%` : "0%";
    fill.style.setProperty("--bar-color", BAR_COLORS[status.id]);
    track.append(fill);
    bar.append(track, el("span", "wl-bar__count", String(count)));
    barsHost.append(bar);
  });

  renderTabs(summary);
  exportBtn.disabled = summary.total === 0;
}

function renderTabs(summary) {
  tabsHost.replaceChildren();
  FILTERS.forEach((filter) => {
    const count =
      filter.id === "all"
        ? summary.total
        : filter.id === "favorite"
          ? summary.favourites
          : summary.counts[filter.id] || 0;

    const tab = el("button", "watchlist-tab");
    tab.type = "button";
    tab.dataset.filter = filter.id;
    tab.classList.toggle("is-active", state.filter === filter.id);
    tab.setAttribute("aria-pressed", String(state.filter === filter.id));
    tab.append(document.createTextNode(filter.label));
    tab.append(el("span", "watchlist-tab__count", String(count)));
    tab.addEventListener("click", () => {
      state.filter = filter.id;
      writeURL();
      renderTabs(watchlist.stats());
      renderBody();
      statusLine.textContent = `${filter.label} filter applied.`;
    });
    tabsHost.append(tab);
  });
}

/* --------------------------------------------------------------------------
   Rows
   -------------------------------------------------------------------------- */

function statusDot(status) {
  return el("span", `status-dot status-dot--${status}`);
}

function rowFor(entry) {
  const row = el("div", "wl-row");
  row.dataset.key = entry.key;

  const posterLink = el("a", "wl-row__posterlink");
  posterLink.href = detailHref(entry);
  posterLink.setAttribute("aria-label", `Open details for ${entry.title}`);
  const poster = el("img", "wl-row__poster");
  poster.src = entry.cover || IMG_FALLBACK;
  poster.alt = "";
  poster.loading = "lazy";
  poster.decoding = "async";
  poster.width = 66;
  poster.height = 99;
  wireImage(poster);
  posterLink.append(poster);
  row.append(posterLink);

  const info = el("div", "wl-row__info");
  const title = el("a", "wl-row__title", entry.title);
  title.href = detailHref(entry);
  const meta = el("div", "wl-row__meta");
  if (entry.format) meta.append(el("span", "", entry.format));
  if (entry.year) meta.append(el("span", "", String(entry.year)));
  meta.append(
    el("span", "", entry.episodes ? `${entry.progress} / ${entry.episodes} eps` : `${entry.progress} eps`)
  );
  if (entry.score) meta.append(el("span", "", `★ ${Number(entry.score).toFixed(1)}`));
  info.append(title, meta);
  row.append(info);

  const progress = el("div", "wl-progress");
  const progressRow = el("div", "wl-progress__row");
  const minus = el("button");
  minus.type = "button";
  minus.setAttribute("aria-label", `Decrease episode progress for ${entry.title}`);
  minus.innerHTML = icon("minus");
  const input = el("input");
  input.type = "number";
  input.inputMode = "numeric";
  input.min = "0";
  if (entry.episodes) input.max = String(entry.episodes);
  input.value = String(entry.progress);
  input.setAttribute("aria-label", `Episodes watched of ${entry.title}`);
  const plus = el("button");
  plus.type = "button";
  plus.setAttribute("aria-label", `Increase episode progress for ${entry.title}`);
  plus.innerHTML = icon("plus");
  progressRow.append(
    minus,
    input,
    plus,
    el("span", "js-total", entry.episodes ? `/ ${entry.episodes}` : "")
  );
  progress.append(progressRow);

  const bar = el("div", "progress");
  bar.setAttribute("aria-hidden", "true");
  const fill = el("div", "progress__fill");
  fill.style.width = entry.episodes
    ? `${Math.min(100, Math.round((entry.progress / entry.episodes) * 100))}%`
    : "0%";
  bar.append(fill);
  progress.append(bar);
  row.append(progress);

  const rating = el("div", "wl-rating");
  rating.append(el("span", "wl-rating__label", "Your rating"));
  const ratingSelect = el("select", "select status-select");
  ratingSelect.setAttribute("aria-label", `Your rating for ${entry.title}`);
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach((value) => {
    const option = el("option", "", value === 0 ? "Not rated" : `${value} / 10`);
    option.value = String(value);
    if (value === entry.rating) option.selected = true;
    ratingSelect.append(option);
  });
  rating.append(ratingSelect);
  row.append(rating);

  const statusWrap = el("div", "wl-row__status");
  const dot = statusDot(entry.status);
  const statusSelect = el("select", "select status-select");
  statusSelect.setAttribute("aria-label", `Watch status for ${entry.title}`);
  watchlist.STATUSES.forEach((status) => {
    const option = el("option", "", status.label);
    option.value = status.id;
    if (status.id === entry.status) option.selected = true;
    statusSelect.append(option);
  });
  statusWrap.append(dot, statusSelect);
  row.append(statusWrap);

  const actions = el("div", "wl-actions");
  const favBtn = el("button", "icon-btn");
  favBtn.type = "button";
  favBtn.classList.toggle("is-on", Boolean(entry.favorite));
  favBtn.innerHTML = icon("heart");
  favBtn.setAttribute("aria-pressed", String(Boolean(entry.favorite)));
  favBtn.setAttribute(
    "aria-label",
    entry.favorite ? `Remove ${entry.title} from favourites` : `Mark ${entry.title} as a favourite`
  );
  const removeBtn = el("button", "icon-btn");
  removeBtn.type = "button";
  removeBtn.innerHTML = icon("trash");
  removeBtn.setAttribute("aria-label", `Remove ${entry.title} from your watchlist`);
  actions.append(favBtn, removeBtn);
  row.append(actions);

  const sync = () => {
    const current = watchlist.getEntry(entry.key);
    if (!current) return;
    input.value = String(current.progress);
    if (entry.episodes) {
      fill.style.width = `${Math.min(100, Math.round((current.progress / entry.episodes) * 100))}%`;
    }
    minus.disabled = current.progress <= 0;
    plus.disabled = Boolean(entry.episodes) && current.progress >= entry.episodes;
    if (statusSelect.value !== current.status) statusSelect.value = current.status;
    dot.className = `status-dot status-dot--${current.status}`;
    if (ratingSelect.value !== String(current.rating)) ratingSelect.value = String(current.rating);
  };

  const afterMutation = () => {
    renderSummary();
    const current = watchlist.getEntry(entry.key);
    const filteredOut =
      state.filter !== "all" &&
      (state.filter === "favorite" ? !current?.favorite : current?.status !== state.filter);
    if (filteredOut) renderBody();
  };

  minus.addEventListener("click", () => {
    const current = watchlist.getEntry(entry.key);
    if (!current) return;
    mutate(() => watchlist.setProgress(entry.key, current.progress - 1));
    sync();
    afterMutation();
  });
  plus.addEventListener("click", () => {
    const current = watchlist.getEntry(entry.key);
    if (!current) return;
    mutate(() => watchlist.setProgress(entry.key, current.progress + 1));
    sync();
    afterMutation();
  });
  input.addEventListener("change", () => {
    mutate(() => watchlist.setProgress(entry.key, input.value));
    sync();
    afterMutation();
  });
  ratingSelect.addEventListener("change", () => {
    mutate(() => watchlist.setRating(entry.key, ratingSelect.value));
    afterMutation();
  });
  statusSelect.addEventListener("change", () => {
    mutate(() => watchlist.setStatus(entry.key, statusSelect.value));
    sync();
    afterMutation();
  });
  favBtn.addEventListener("click", () => {
    const updated = mutate(() => watchlist.toggleFavorite(entry.key));
    if (!updated) return;
    favBtn.classList.toggle("is-on", updated.favorite);
    favBtn.setAttribute("aria-pressed", String(updated.favorite));
    favBtn.setAttribute(
      "aria-label",
      updated.favorite ? `Remove ${entry.title} from favourites` : `Mark ${entry.title} as a favourite`
    );
    afterMutation();
  });
  removeBtn.addEventListener("click", () => {
    removeEntry(entry.key);
  });

  sync();
  return row;
}

function removeEntry(key) {
  const entry = watchlist.getEntry(key);
  if (!entry) return;
  const removed = mutate(() => watchlist.remove(key));
  renderSummary();
  renderBody();
  const activeTab = tabsHost.querySelector('[aria-pressed="true"]');
  if (activeTab) activeTab.focus();
  showToast(`Removed “${entry.title}” from your watchlist`, {
    actionLabel: "Undo",
    duration: 5000,
    onAction: () => {
      watchlist.restore(removed);
      renderAll();
      statusLine.textContent = `Restored ${entry.title}.`;
    },
  });
}

/* --------------------------------------------------------------------------
   Body
   -------------------------------------------------------------------------- */

function filteredEntries() {
  const items = watchlist.getAll();
  if (state.filter === "all") return items;
  if (state.filter === "favorite") return items.filter((entry) => entry.favorite);
  return items.filter((entry) => entry.status === state.filter);
}

function renderBody() {
  const all = watchlist.getAll();
  if (!all.length) {
    bodyHost.replaceChildren(
      emptyState({
        iconName: "bookmark",
        title: "Your watchlist is empty",
        text: "Save any title from Explore, the home page or an anime page. Status, episode progress and ratings are kept on this device.",
        actionLabel: "Explore anime",
        onAction: () => {
          location.href = "explore.html";
        },
      })
    );
    return;
  }

  const entries = filteredEntries();
  if (!entries.length) {
    const label = FILTERS.find((f) => f.id === state.filter)?.label || "this filter";
    bodyHost.replaceChildren(
      emptyState({
        iconName: "filter",
        title: `Nothing in ${label.toLowerCase()} yet`,
        text: "Titles move between tabs as you update their status. Switch to All to see everything you've saved.",
        actionLabel: "Show all titles",
        onAction: () => {
          state.filter = "all";
          writeURL();
          renderSummary();
          renderBody();
        },
      })
    );
    return;
  }

  const list = el("div", "watchlist-list");
  entries.forEach((entry) => list.append(rowFor(entry)));
  bodyHost.replaceChildren(list);
}

/* --------------------------------------------------------------------------
   Export
   -------------------------------------------------------------------------- */

function exportWatchlist() {
  const items = watchlist.getAll();
  if (!items.length) {
    showToast("Your watchlist is empty — nothing to export.", { tone: "error" });
    return;
  }
  const payload = {
    app: "AniVerse",
    version: 1,
    exportedAt: new Date().toISOString(),
    items,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `aniverse-watchlist-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  showToast(`Exported ${items.length} title${items.length === 1 ? "" : "s"}.`);
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

function renderAll() {
  renderSummary();
  renderBody();
}

readURL();
exportBtn.innerHTML = icon("download");
exportBtn.append(el("span", "", "Export JSON"));
exportBtn.addEventListener("click", exportWatchlist);
exportBtn.disabled = !watchlist.getAll().length;

watchlist.onChange(() => {
  if (mutating) return;
  renderAll();
});

renderAll();
