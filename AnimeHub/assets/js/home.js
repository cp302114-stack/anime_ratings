/* ==========================================================================
   AniVerse — home page
   Cinematic hero slider, curated rails, theme-engine spotlight.
   ========================================================================== */

import {
  initShell,
  createMediaCard,
  buildRailSection,
  railSkeleton,
  emptyState,
  showToast,
  icon,
  wireImage,
} from "./ui.js";
import {
  getHomeData,
  pickTitle,
  stripHtml,
  truncate,
  fmtFormat,
  fmtStatus,
  fmtScore,
  aniScoreTo10,
  detailHref,
  mediaKey,
  IMG_FALLBACK,
} from "./api.js";
import { getThemeFor, applyTheme } from "./themeEngine.js";
import { initReveals, initTilt, initHero, initHeroParticles } from "./animations.js";
import * as watchlist from "./watchlist.js";

initShell("home");

const hero = document.getElementById("hero");
const heroMedia = document.getElementById("hero-media");
const contentEl = document.getElementById("hero-content");
const asideEl = document.getElementById("hero-aside");
const dotsEl = document.getElementById("hero-dots");
const indexEl = document.getElementById("hero-index");
const totalEl = document.getElementById("hero-total");
const railsHost = document.getElementById("home-rails");
const tilesEl = document.getElementById("theme-tiles");

const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  slides: [],
  index: 0,
  timer: null,
  paused: false,
};

/* --------------------------------------------------------------------------
   Skeleton while loading
   -------------------------------------------------------------------------- */

for (let i = 0; i < 3; i++) railsHost.append(railSkeleton(6));

/* --------------------------------------------------------------------------
   Hero
   -------------------------------------------------------------------------- */

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function buildSlideImages() {
  heroMedia.innerHTML = "";
  state.slides.forEach((media, i) => {
    const slide = el("div", "hero__slide" + (i === 0 ? " is-active" : ""));
    const img = document.createElement("img");
    img.src = media.bannerImage || media.coverImage?.extraLarge || media.coverImage?.large || IMG_FALLBACK;
    img.alt = "";
    img.decoding = "async";
    img.loading = i === 0 ? "eager" : "lazy";
    img.fetchPriority = i === 0 ? "high" : "low";
    img.style.filter = "var(--hero-filter, saturate(1.05) contrast(1.02))";
    wireImage(img);
    slide.append(img);
    heroMedia.append(slide);
  });
}

function buildAside() {
  asideEl.innerHTML = `
    <div class="hero-poster" data-tilt data-tilt-strength="5">
      <img alt="" width="480" height="720" decoding="async">
      <div class="hero-poster__label">
        <span>Theme engine</span>
        <span data-hero-mood></span>
      </div>
    </div>`;
  initTilt("[data-tilt]");
}

function updateAside(media) {
  const img = asideEl.querySelector(".hero-poster img");
  const mood = asideEl.querySelector("[data-hero-mood]");
  const theme = getThemeFor(media);
  if (img) {
    img.src = media.coverImage?.extraLarge || media.coverImage?.large || IMG_FALLBACK;
    img.alt = `Poster artwork for ${pickTitle(media.title)}`;
    wireImage(img);
  }
  if (mood) mood.textContent = theme.mood;
}

function buildDots() {
  dotsEl.innerHTML = "";
  state.slides.forEach((media, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-label", `Show featured title ${i + 1}: ${pickTitle(media.title)}`);
    btn.setAttribute("aria-selected", String(i === 0));
    btn.classList.toggle("is-active", i === 0);
    btn.addEventListener("click", () => goTo(i, true));
    dotsEl.append(btn);
  });
  totalEl.textContent = String(state.slides.length).padStart(2, "0");
}

function setTitle(node, title) {
  const words = title.split(" ");
  if (words.length < 2) {
    node.textContent = title;
    return;
  }
  node.append(document.createTextNode(words.slice(0, -1).join(" ") + " "));
  const accent = el("span", "accent", words[words.length - 1]);
  node.append(accent);
}

function buildHeroContent(media) {
  const theme = getThemeFor(media);
  const title = pickTitle(media.title);

  contentEl.innerHTML = "";

  const eyebrow = el("div", "hero__eyebrow");
  const featured = el("span", "chip chip--accent");
  featured.innerHTML = icon("sparkles");
  featured.append(document.createTextNode("Featured title"));
  eyebrow.append(featured);
  (media.genres || []).slice(0, 2).forEach((g) => eyebrow.append(el("span", "chip", g)));
  contentEl.append(eyebrow);

  const h1 = el("h1", "hero__title");
  setTitle(h1, title);
  contentEl.append(h1);

  const meta = el("div", "hero__meta");
  const score = aniScoreTo10(media.averageScore);
  if (score != null) {
    const s = el("span", "score");
    s.innerHTML = icon("star");
    s.append(document.createTextNode(`${fmtScore(score)} / 10`));
    meta.append(s, el("span", "sep"));
  }
  if (media.seasonYear) meta.append(el("span", null, String(media.seasonYear)), el("span", "sep"));
  meta.append(el("span", null, fmtFormat(media.format)));
  if (media.episodes) {
    meta.append(el("span", "sep"), el("span", null, `${media.episodes} episodes`));
  }
  meta.append(el("span", "sep"), el("span", null, fmtStatus(media.status)));
  contentEl.append(meta);

  const synopsis = stripHtml(media.description);
  if (synopsis) {
    contentEl.append(el("p", "hero__synopsis", truncate(synopsis, 300)));
  }

  const actions = el("div", "hero__actions");
  const details = el("a", "btn btn--primary");
  details.href = detailHref(media);
  details.append(document.createTextNode("View anime"));
  details.insertAdjacentHTML("beforeend", icon("arrowRight"));
  actions.append(details);

  const saveBtn = el("button", "btn btn--ghost");
  saveBtn.type = "button";
  const syncSave = () => {
    const saved = Boolean(watchlist.getEntry(mediaKey(media)));
    saveBtn.innerHTML = icon(saved ? "check" : "plus");
    saveBtn.append(document.createTextNode(saved ? "In watchlist" : "Watchlist"));
    saveBtn.setAttribute("aria-pressed", String(saved));
    saveBtn.setAttribute(
      "aria-label",
      saved ? `Remove ${title} from watchlist` : `Save ${title} to watchlist`
    );
    saveBtn.classList.toggle("is-saved", saved);
  };
  syncSave();
  saveBtn.addEventListener("click", () => {
    const existing = watchlist.getEntry(mediaKey(media));
    if (existing) {
      const removed = watchlist.remove(existing.key);
      showToast(`Removed “${existing.title}” from your watchlist`, {
        actionLabel: "Undo",
        onAction: () => {
          watchlist.restore(removed);
          syncSave();
        },
      });
    } else {
      watchlist.add(media, "planned");
      showToast(`Saved “${title}” to Plan to watch`, {
        actionLabel: "Open watchlist",
        onAction: () => (window.location.href = "watchlist.html"),
      });
    }
    syncSave();
  });
  actions.append(saveBtn);

  const explore = el("a", "btn btn--ghost");
  explore.href = "explore.html";
  explore.textContent = "Browse database";
  actions.append(explore);

  contentEl.append(actions);
  contentEl.append(
    el("p", "hero__hint", `${theme.mood} palette · the interface re-tunes to this title`)
  );
}

function updateHeroChrome() {
  [...heroMedia.children].forEach((slide, i) => slide.classList.toggle("is-active", i === state.index));
  [...dotsEl.children].forEach((dot, i) => {
    dot.classList.toggle("is-active", i === state.index);
    dot.setAttribute("aria-selected", String(i === state.index));
  });
  indexEl.textContent = String(state.index + 1).padStart(2, "0");
}

function goTo(next, userInitiated = false) {
  if (!state.slides.length) return;
  const count = state.slides.length;
  state.index = ((next % count) + count) % count;
  const media = state.slides[state.index];

  updateHeroChrome();
  buildHeroContent(media);
  updateAside(media);
  applyTheme(getThemeFor(media));

  hero.dispatchEvent(
    new CustomEvent("aniverse:slide", { detail: { content: contentEl, aside: asideEl } })
  );

  if (userInitiated) restartAutoplay();
}

function restartAutoplay() {
  clearInterval(state.timer);
  state.timer = null;
  if (prefersReduced() || state.slides.length < 2) return;
  state.timer = setInterval(() => {
    if (state.paused || document.hidden) return;
    goTo(state.index + 1);
  }, 9000);
}

function wireHeroControls() {
  document.getElementById("hero-prev")?.addEventListener("click", () => goTo(state.index - 1, true));
  document.getElementById("hero-next")?.addEventListener("click", () => goTo(state.index + 1, true));

  hero.addEventListener("pointerenter", () => (state.paused = true));
  hero.addEventListener("pointerleave", () => (state.paused = false));
  hero.addEventListener("focusin", () => (state.paused = true));
  hero.addEventListener("focusout", (e) => {
    if (!hero.contains(e.relatedTarget)) state.paused = false;
  });

  hero.addEventListener("keydown", (e) => {
    if (e.target.closest("a, button")) return;
    if (e.key === "ArrowRight") goTo(state.index + 1, true);
    if (e.key === "ArrowLeft") goTo(state.index - 1, true);
  });
}

function renderHero(slides) {
  if (!slides.length) throw new Error("No featured titles returned");
  state.slides = slides;
  buildSlideImages();
  buildAside();
  buildDots();
  goTo(0);
  initHero();
  wireHeroControls();
  restartAutoplay();
}

/* --------------------------------------------------------------------------
   Theme spotlight
   -------------------------------------------------------------------------- */

const SPOTLIGHT_IDS = [16498, 113415, 151807];

function renderSpotlight(slides) {
  tilesEl.innerHTML = "";
  const picks = SPOTLIGHT_IDS.map((id) => slides.find((m) => m.id === id)).filter(Boolean);
  if (!picks.length) {
    tilesEl.closest(".section")?.remove();
    return;
  }
  picks.forEach((media) => {
    const theme = getThemeFor(media);
    const tile = document.createElement("a");
    tile.className = "theme-tile";
    tile.href = detailHref(media);
    tile.style.setProperty("--tile-accent", theme.accent2);

    const bg = el("div", "theme-tile__bg");
    const bgUrl = media.bannerImage || media.coverImage?.extraLarge || "";
    if (bgUrl) bg.style.backgroundImage = `url("${bgUrl.replace(/"/g, "%22")}")`;
    tile.append(bg);

    const swatches = el("div", "theme-tile__swatches");
    [theme.accent, theme.accent2, theme.particle].forEach((color) => {
      const dot = document.createElement("i");
      dot.style.background = color;
      dot.style.color = color;
      swatches.append(dot);
    });
    tile.append(swatches);

    tile.append(el("p", "theme-tile__mood", theme.mood));
    tile.append(el("p", "theme-tile__name", pickTitle(media.title)));
    const cta = el("span", "theme-tile__cta", "Open the themed page");
    cta.insertAdjacentHTML("beforeend", icon("arrowRight"));
    tile.append(cta);

    tilesEl.append(tile);
  });
}

/* --------------------------------------------------------------------------
   Rails
   -------------------------------------------------------------------------- */

function entryToMedia(entry) {
  return {
    id: entry.id,
    idMal: entry.malId,
    title: { english: entry.title, romaji: entry.title },
    coverImage: { extraLarge: entry.cover, large: entry.cover },
    format: entry.format,
    episodes: entry.episodes,
    seasonYear: entry.year,
  };
}

function continueRail() {
  const entries = watchlist.getAll().filter((e) => e.status === "watching").slice(0, 12);
  if (!entries.length) return null;
  return buildRailSection({
    kicker: "Your universe",
    title: "Continue watching",
    sub: "Pick up exactly where you left off — progress is saved on this device.",
    href: "watchlist.html",
    hrefLabel: "Open watchlist",
    items: entries,
    renderItem: (entry) => {
      const card = createMediaCard(entryToMedia(entry));
      const meta = card.querySelector(".media-card__meta");
      if (meta) {
        meta.textContent = `${entry.progress}${entry.episodes ? ` / ${entry.episodes}` : ""} episodes watched`;
      }
      return card;
    },
  });
}

function renderRails(data) {
  railsHost.innerHTML = "";
  const frag = document.createDocumentFragment();

  const cont = continueRail();
  if (cont) frag.append(cont);

  const seasonLabel = `${data.season.charAt(0)}${data.season.slice(1).toLowerCase()} ${data.year}`;

  const defs = [
    {
      kicker: "01 — Right now",
      title: "Trending this week",
      sub: "What the AniList community is watching, saving and arguing about.",
      href: "trending.html",
      hrefLabel: "Trending hub",
      items: data.rails.trending,
    },
    {
      kicker: "02 — Current season",
      title: `${seasonLabel} lineup`,
      sub: "Airing titles of the current broadcast season, ordered by popularity.",
      href: "seasonal.html",
      hrefLabel: "Full season",
      items: data.rails.season,
      showAiring: true,
    },
    {
      kicker: "03 — All time",
      title: "Top rated",
      sub: "The highest-scoring anime in the database, across every era.",
      href: "explore.html?sort=score",
      hrefLabel: "Top rated",
      items: data.rails.top,
    },
    {
      kicker: "04 — Next up",
      title: "Upcoming releases",
      sub: "Announced and not-yet-aired titles worth putting on the radar.",
      href: "explore.html?status=NOT_YET_RELEASED",
      hrefLabel: "See upcoming",
      items: data.rails.upcoming,
    },
    {
      kicker: "05 — Films",
      title: "Popular movies",
      sub: "Feature films, from franchise entries to standalone originals.",
      href: "explore.html?format=MOVIE",
      hrefLabel: "All movies",
      items: data.rails.movies,
    },
    {
      kicker: "06 — Recently finished",
      title: "Just completed",
      sub: "Popular series that wrapped recently — binge-ready from episode one.",
      href: "explore.html?status=FINISHED",
      hrefLabel: "Recently finished",
      items: data.rails.recent,
    },
    {
      kicker: "07 — Deep cuts",
      title: "Hidden gems",
      sub: "High scores, smaller audiences — the titles the algorithm overlooks.",
      href: "explore.html?sort=score",
      hrefLabel: "Explore more",
      items: data.rails.hidden,
    },
  ];

  defs.forEach((def) => {
    if (!def.items?.length) return;
    const section = buildRailSection({
      ...def,
      renderItem: (m) => createMediaCard(m, { showAiring: Boolean(def.showAiring) }),
    });
    frag.append(section);
  });

  railsHost.append(frag);
}

/* --------------------------------------------------------------------------
   Error handling
   -------------------------------------------------------------------------- */

function renderFatal() {
  state.slides = [];
  heroMedia.innerHTML = "";
  dotsEl.innerHTML = "";
  asideEl.innerHTML = "";
  indexEl.textContent = "00";
  totalEl.textContent = "00";
  contentEl.innerHTML = "";
  contentEl.append(
    el("p", "eyebrow", "Connection issue"),
    el("h1", "hero__title", "The universe is out of reach."),
    el(
      "p",
      "hero__synopsis",
      "AniVerse could not reach AniList or MyAnimeList. Check your connection and try again — the rest of the site remains available."
    )
  );
  const actions = el("div", "hero__actions");
  const retry = el("button", "btn btn--primary", "Retry");
  retry.type = "button";
  retry.addEventListener("click", () => window.location.reload());
  actions.append(retry);
  const explore = el("a", "btn btn--ghost", "Browse watch order");
  explore.href = "watch-order.html";
  actions.append(explore);
  contentEl.append(actions);

  railsHost.innerHTML = "";
  const wrap = el("div", "section");
  const container = el("div", "container");
  container.append(
    emptyState({
      title: "Live data is temporarily unavailable",
      text: "AniList and Jikan rate limits or a network issue interrupted the request. The watch order guide, news feed and your local watchlist still work.",
      actionLabel: "Try again",
      onAction: () => window.location.reload(),
      iconName: "alert",
    })
  );
  wrap.append(container);
  railsHost.append(wrap);
  tilesEl.closest(".section")?.remove();
  showToast("Live anime data could not be loaded", { tone: "error" });
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

let particlesStarted = false;
function startParticles() {
  if (particlesStarted) return;
  particlesStarted = true;
  initHeroParticles();
}

async function boot() {
  try {
    const data = await getHomeData();
    renderHero(data.hero);
    renderSpotlight(data.hero);
    renderRails(data);
    initReveals();
    startParticles();
  } catch (err) {
    console.error(err);
    renderFatal();
    initReveals();
  }
}

boot();

if (document.readyState === "complete") startParticles();
else window.addEventListener("load", startParticles, { once: true });
