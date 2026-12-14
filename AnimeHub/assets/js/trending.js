/* ==========================================================================
   AniVerse — Trending
   Live leaderboard, all-time favourites and per-genre climbers from AniList.
   ========================================================================== */

import {
  initShell,
  buildRailSection,
  emptyState,
  fmtMediaMeta,
} from "./ui.js";
import {
  getTrendingPage,
  pickTitle,
  detailHref,
  fmtScore,
  aniScoreTo10,
  fmtNum,
  IMG_FALLBACK,
} from "./api.js";

initShell("trending");

const boardHost = document.getElementById("trend-board");
const boardEmptyHost = document.getElementById("trend-board-empty");
const favsHost = document.getElementById("trend-favs");
const genresHost = document.getElementById("trend-genres");
const statusLine = document.getElementById("trend-status");

const GENRE_ORDER = ["Action", "Romance", "Comedy", "Fantasy"];

function el(tag, className = "", text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

/* --------------------------------------------------------------------------
   Leaderboard
   -------------------------------------------------------------------------- */

function scoreText(media) {
  const sc = aniScoreTo10(media.averageScore);
  return sc == null ? "—" : `★ ${fmtScore(sc)}`;
}

function rankRow(media, index) {
  const row = el("a", "rank-row");
  row.href = detailHref(media);

  row.append(el("span", "rank-row__rank", String(index + 1).padStart(2, "0")));

  const img = el("img");
  img.src = media.coverImage?.large || media.coverImage?.extraLarge || IMG_FALLBACK;
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  row.append(img);

  const body = el("div");
  body.append(
    el("div", "rank-row__title", pickTitle(media.title)),
    el("div", "rank-row__meta", fmtMediaMeta(media) || "Details on AniList")
  );
  row.append(body);

  row.append(el("span", "rank-row__score", scoreText(media)));
  row.append(el("span", "rank-row__pop", `${fmtNum(media.popularity)} members`));

  row.setAttribute("aria-label", `${pickTitle(media.title)} — rank ${index + 1}`);
  return row;
}

function skeletonBoard() {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 10; i++) {
    const row = el("div", "rank-row");
    const rank = el("span", "skeleton skeleton--line");
    rank.style.cssText = "width:26px;height:22px";
    const poster = el("div", "skeleton skeleton--poster");
    poster.style.cssText = "width:46px;aspect-ratio:2/3;border-radius:5px";
    const body = el("div");
    const lineA = el("div", "skeleton skeleton--line");
    lineA.style.cssText = "width:64%";
    const lineB = el("div", "skeleton skeleton--line");
    lineB.style.cssText = "width:38%;margin-top:7px";
    body.append(lineA, lineB);
    const score = el("span", "skeleton skeleton--line");
    score.style.cssText = "width:42px;height:12px;justify-self:end";
    const pop = el("span", "skeleton skeleton--line");
    pop.style.cssText = "width:64px;height:12px;justify-self:end";
    row.append(rank, poster, body, score, pop);
    frag.append(row);
  }
  return frag;
}

function renderBoard(top) {
  boardEmptyHost.hidden = true;
  boardEmptyHost.replaceChildren();
  boardHost.replaceChildren();
  top.slice(0, 10).forEach((media, index) => boardHost.append(rankRow(media, index)));
}

function renderError() {
  boardHost.replaceChildren();
  boardEmptyHost.hidden = false;
  boardEmptyHost.append(
    emptyState({
      iconName: "flame",
      title: "The leaderboard could not be loaded",
      text: "AniList did not answer. The ranking is usually back within a minute — try again.",
      actionLabel: "Try again",
      onAction: () => boot(),
    })
  );
  statusLine.textContent = "Trending leaderboard failed to load.";
}

/* --------------------------------------------------------------------------
   Genre columns
   -------------------------------------------------------------------------- */

function genreColumn(name, items) {
  const col = el("div", "trend-col");
  col.append(el("h3", "", name));
  const list = el("div", "trend-col__list");
  items.forEach((media) => {
    const link = el("a", "trend-mini");
    link.href = detailHref(media);
    const img = el("img");
    img.src = media.coverImage?.large || media.coverImage?.extraLarge || IMG_FALLBACK;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    const body = el("span", "trend-mini__body");
    body.append(
      el("span", "trend-mini__title", pickTitle(media.title)),
      el("span", "trend-mini__meta", `${scoreText(media)} · ${fmtNum(media.popularity)} members`)
    );
    link.append(img, body);
    link.setAttribute("aria-label", `${pickTitle(media.title)} in ${name}`);
    list.append(link);
  });
  col.append(list);
  return col;
}

function renderGenres(genres) {
  genresHost.replaceChildren();
  GENRE_ORDER.forEach((name) => {
    const items = genres[name] || [];
    if (items.length) genresHost.append(genreColumn(name, items));
  });
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

async function boot() {
  boardHost.replaceChildren(skeletonBoard());
  boardHost.removeAttribute("aria-busy");
  boardHost.setAttribute("aria-busy", "true");
  favsHost.replaceChildren();
  genresHost.replaceChildren();
  statusLine.textContent = "Loading the leaderboard.";

  try {
    const { top, favourites, genres } = await getTrendingPage();
    boardHost.setAttribute("aria-busy", "false");
    renderBoard(top);
    renderGenres(genres);

    favsHost.replaceChildren(
      buildRailSection({
        kicker: "All-time favourites",
        title: "Held dearest",
        sub: "Ranked by favourite counts on AniList — the titles fans keep coming back to, not just this week's spikes.",
        items: favourites,
      })
    );

    const lead = top[0] ? pickTitle(top[0].title) : null;
    statusLine.textContent = lead
      ? `Leaderboard loaded. ${lead} leads the top 10.`
      : "Leaderboard loaded.";
  } catch {
    boardHost.setAttribute("aria-busy", "false");
    renderError();
  }
}

boot();
