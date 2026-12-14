/* ==========================================================================
   AniVerse — shared UI shell, cards, rails, toasts, drawers
   ========================================================================== */

import {
  CARD,
  detailHref,
  fmtFormat,
  fmtNum,
  fmtScore,
  mediaKey,
  pickTitle,
  IMG_FALLBACK,
  countdown,
} from "./api.js";
import * as watchlist from "./watchlist.js";

/* --------------------------------------------------------------------------
   Icons (single consistent family — 24px grid, 2px stroke)
   -------------------------------------------------------------------------- */

const P = {
  star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  bookmarkFill: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" fill="currentColor"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  play: '<path d="M6 4v16l14-8z" fill="currentColor" stroke="none"/>',
  external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-5M12 8h.01"/>',
  alert: '<path d="M12 3 2 21h20L12 3z"/><path d="M12 9v5M12 17h.01"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  film: '<rect x="2" y="2" width="20" height="20" rx="2.5"/><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"/>',
  tv: '<rect x="2" y="7" width="20" height="14" rx="2.5"/><path d="m17 2-5 5-5-5"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"/>',
  trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2.5"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  mapPin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
  minus: '<path d="M5 12h14"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5z"/>',
  home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V10z"/><path d="M9 22V12h6v10"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8z"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-7 0-3-1.5-5.5-3.5-7.5C14 6 13 4 13 2c-2 2-3 4-3 6 0 1.5.5 2.5.5 2.5C9.5 9.5 8 8 8 8c-2 2.5-3 4.5-3 7 0 4.3 3 7 7 7z"/>',
  news: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9h4"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
  route: '<circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h5a3 3 0 0 0 3-3V9"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  mountain: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/>',
};

export function icon(name, className = "") {
  const body = P[name] || P.info;
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/* --------------------------------------------------------------------------
   Constants
   -------------------------------------------------------------------------- */

export const NAV = [
  { key: "home", label: "Home", href: "index.html" },
  { key: "explore", label: "Explore", href: "explore.html" },
  { key: "trending", label: "Trending", href: "trending.html" },
  { key: "seasonal", label: "Seasonal", href: "seasonal.html" },
  { key: "watch-order", label: "Watch Order", href: "watch-order.html" },
  { key: "news", label: "News", href: "news.html" },
  { key: "characters", label: "Characters", href: "characters.html" },
  { key: "watchlist", label: "Watchlist", href: "watchlist.html" },
];

const HEADER_NAV = NAV.filter((n) => n.key !== "characters");

/* --------------------------------------------------------------------------
   Small utilities
   -------------------------------------------------------------------------- */

export function debounce(fn, wait = 400) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function fmtMediaMeta(media) {
  const bits = [];
  if (media.seasonYear) bits.push(media.seasonYear);
  const format = fmtFormat(media.format);
  if (format !== "—") bits.push(format);
  if (media.episodes) bits.push(`${media.episodes} ep${media.episodes > 1 ? "s" : ""}`);
  return bits.join(" · ");
}

function score10(media) {
  if (media.averageScore != null) return media.averageScore / 10;
  if (media.malScore != null) return media.malScore;
  return null;
}

function wireImage(img) {
  img.addEventListener(
    "error",
    () => {
      if (img.src !== IMG_FALLBACK) img.src = IMG_FALLBACK;
    },
    { once: true }
  );
}

/* --------------------------------------------------------------------------
   Toast
   -------------------------------------------------------------------------- */

export function showToast(message, { tone = "default", actionLabel, onAction, duration = 3600 } = {}) {
  const region = document.getElementById("toasts");
  if (!region) return;
  const el = document.createElement("div");
  el.className = "toast" + (tone === "error" ? " toast--error" : "");
  el.setAttribute("role", "status");

  const iconEl = document.createElement("span");
  iconEl.className = "toast__icon";
  iconEl.innerHTML = icon(tone === "error" ? "alert" : "check");
  const textEl = document.createElement("span");
  textEl.className = "toast__text";
  textEl.textContent = message;
  el.append(iconEl, textEl);

  if (actionLabel && onAction) {
    const action = document.createElement("button");
    action.className = "toast__action";
    action.textContent = actionLabel;
    action.addEventListener("click", () => {
      onAction();
      dismiss();
    });
    el.append(action);
  }

  let timer = setTimeout(dismiss, duration);
  function dismiss() {
    clearTimeout(timer);
    el.classList.add("is-leaving");
    setTimeout(() => el.remove(), 220);
  }
  el.addEventListener("mouseenter", () => clearTimeout(timer));
  el.addEventListener("mouseleave", () => {
    timer = setTimeout(dismiss, 1400);
  });

  region.append(el);
  const existing = [...region.children];
  if (existing.length > 3) existing[0].remove();
}

/* --------------------------------------------------------------------------
   Media card
   -------------------------------------------------------------------------- */

export function createMediaCard(media, options = {}) {
  const { showAiring = false, rank = null } = options;
  const title = pickTitle(media.title);
  const card = document.createElement("article");
  card.className = "media-card";

  const link = document.createElement("a");
  link.className = "media-card__link";
  link.href = detailHref(media);
  link.setAttribute("aria-label", `${title} — view details`);

  const poster = document.createElement("div");
  poster.className = "media-card__poster";

  const img = document.createElement("img");
  img.src = media.coverImage?.extraLarge || media.coverImage?.large || IMG_FALLBACK;
  img.alt = `Poster artwork for ${title}`;
  img.loading = "lazy";
  img.decoding = "async";
  img.width = 230;
  img.height = 345;
  wireImage(img);
  poster.append(img);

  const sc = score10(media);
  if (sc != null) {
    const badge = document.createElement("span");
    badge.className = "media-card__score";
    badge.innerHTML = icon("star");
    badge.append(document.createTextNode(fmtScore(sc)));
    poster.append(badge);
  }

  if (media.format) {
    const fmt = document.createElement("span");
    fmt.className = "media-card__format";
    fmt.textContent = fmtFormat(media.format);
    poster.append(fmt);
  }

  if (rank != null) {
    const rankEl = document.createElement("span");
    rankEl.className = "media-card__format";
    rankEl.style.cssText = "left:8px;right:auto;top:36px;background:rgba(8,8,12,.8);color:var(--accent-2)";
    rankEl.textContent = `#${rank}`;
    poster.append(rankEl);
  }

  const saveBtn = document.createElement("button");
  saveBtn.className = "media-card__save";
  saveBtn.type = "button";
  saveBtn.dataset.saveMedia = "1";
  saveBtn.dataset.key = mediaKey(media);
  saveBtn.dataset.id = media.id || "";
  saveBtn.dataset.mal = media.idMal || "";
  saveBtn.dataset.title = encodeURIComponent(title);
  saveBtn.dataset.cover = media.coverImage?.extraLarge || media.coverImage?.large || "";
  saveBtn.dataset.format = media.format || "";
  saveBtn.dataset.episodes = media.episodes ?? "";
  saveBtn.dataset.year = media.seasonYear || "";
  saveBtn.innerHTML = icon("plus");
  saveBtn.setAttribute("aria-label", `Save ${title} to watchlist`);
  poster.append(saveBtn);

  const body = document.createElement("div");
  body.className = "media-card__body";
  const h3 = document.createElement("h3");
  h3.className = "media-card__title";
  h3.textContent = title;
  const meta = document.createElement("p");
  meta.className = "media-card__meta";
  meta.textContent = fmtMediaMeta(media) || "Details on AniList";

  body.append(h3, meta);

  if (showAiring && media.nextAiringEpisode) {
    const air = document.createElement("p");
    air.className = "media-card__meta seasonal-card__airing";
    air.innerHTML = `<span class="countdown" data-countdown-airing="${media.nextAiringEpisode.airingAt}" data-countdown-ep="${media.nextAiringEpisode.episode}"></span>`;
    body.append(air);
  }

  link.append(poster, body);
  card.append(link);
  syncSaveButton(saveBtn);
  refreshCountdowns();
  return card;
}

function syncSaveButton(btn) {
  const entry = watchlist.getEntry(btn.dataset.key);
  const saved = Boolean(entry);
  const title = decodeURIComponent(btn.dataset.title || "") || "this title";
  btn.classList.toggle("is-saved", saved);
  btn.innerHTML = icon(saved ? "check" : "plus");
  btn.setAttribute("aria-pressed", String(saved));
  btn.setAttribute(
    "aria-label",
    saved ? `Remove ${title} from watchlist` : `Save ${title} to watchlist`
  );
}

function refreshSaveButtons(key) {
  document.querySelectorAll(`[data-save-media][data-key="${CSS.escape(key)}"]`).forEach(syncSaveButton);
}

function handleSaveClick(btn) {
  const key = btn.dataset.key;
  const existing = watchlist.getEntry(key);
  if (existing) {
    const removed = watchlist.remove(key);
    refreshSaveButtons(key);
    showToast(`Removed “${existing.title}” from your watchlist`, {
      actionLabel: "Undo",
      onAction: () => {
        watchlist.restore(removed);
        refreshSaveButtons(key);
      },
    });
    return;
  }
  const media = {
    id: btn.dataset.id ? Number(btn.dataset.id) : null,
    idMal: btn.dataset.mal ? Number(btn.dataset.mal) : null,
    title: { english: decodeURIComponent(btn.dataset.title) },
    coverImage: { extraLarge: btn.dataset.cover, large: btn.dataset.cover },
    format: btn.dataset.format || null,
    episodes: btn.dataset.episodes ? Number(btn.dataset.episodes) : null,
    seasonYear: btn.dataset.year ? Number(btn.dataset.year) : null,
  };
  watchlist.add(media, "planned");
  refreshSaveButtons(key);
  showToast(`Saved “${pickTitle(media.title)}” to Plan to watch`, {
    actionLabel: "Open watchlist",
    onAction: () => (window.location.href = "watchlist.html"),
  });
}

/* --------------------------------------------------------------------------
   Rails
   -------------------------------------------------------------------------- */

export function setupRail(rail) {
  if (!rail) return;
  const track = rail.querySelector(".rail__track");
  if (!track) return;
  const prev = rail.querySelector('[data-rail="prev"]');
  const next = rail.querySelector('[data-rail="next"]');

  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= max;
    rail.classList.toggle("is-scrolled", track.scrollLeft > 2);
    rail.classList.toggle("has-overflow", max > 0);
    rail.querySelector(".rail__fade--left")?.style.setProperty("opacity", track.scrollLeft > 2 ? "1" : "0");
    rail.querySelector(".rail__fade--right")?.style.setProperty("opacity", track.scrollLeft < max ? "1" : "0");
    const rightFade = rail.querySelector(".rail__fade--right");
    if (rightFade) rightFade.style.opacity = track.scrollLeft < max ? "1" : "0";
  };

  prev?.addEventListener("click", () => track.scrollBy({ left: -track.clientWidth * 0.82, behavior: "smooth" }));
  next?.addEventListener("click", () => track.scrollBy({ left: track.clientWidth * 0.82, behavior: "smooth" }));
  track.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(track);
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      track.scrollBy({ left: track.clientWidth * 0.5, behavior: "smooth" });
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      track.scrollBy({ left: -track.clientWidth * 0.5, behavior: "smooth" });
    }
  });
  update();
}

export function buildRailSection({
  kicker = "",
  title,
  sub = "",
  href = null,
  hrefLabel = "View all",
  items = [],
  wide = false,
  renderItem = (m) => createMediaCard(m),
  id = null,
} = {}) {
  const section = document.createElement("section");
  section.className = "section reveal";
  if (id) section.id = id;

  const container = document.createElement("div");
  container.className = "container";

  const head = document.createElement("div");
  head.className = "section-head";

  const titles = document.createElement("div");
  titles.className = "section-head__titles";
  if (kicker) {
    const kb = document.createElement("span");
    kb.className = "eyebrow";
    kb.textContent = kicker;
    titles.append(kb);
  }
  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = title;
  titles.append(h2);
  if (sub) {
    const p = document.createElement("p");
    p.className = "section-sub";
    p.textContent = sub;
    titles.append(p);
  }
  head.append(titles);

  if (href) {
    const a = document.createElement("a");
    a.className = "text-link";
    a.href = href;
    a.innerHTML = `${hrefLabel} ${icon("arrowRight")}`;
    head.append(a);
  }
  container.append(head);

  const rail = document.createElement("div");
  rail.className = "rail" + (wide ? " rail--wide" : "");
  const track = document.createElement("div");
  track.className = "rail__track";
  track.tabIndex = 0;
  track.setAttribute("aria-label", `${title} carousel`);
  items.forEach((m) => track.append(renderItem(m)));
  rail.append(track);

  const fadeL = document.createElement("div");
  fadeL.className = "rail__fade rail__fade--left";
  const fadeR = document.createElement("div");
  fadeR.className = "rail__fade rail__fade--right";
  rail.append(fadeL, fadeR);

  const nav = document.createElement("div");
  nav.className = "rail__nav";
  nav.innerHTML = `
    <button class="rail__btn" type="button" data-rail="prev" aria-label="Scroll ${title} left">${icon("chevronLeft")}</button>
    <button class="rail__btn" type="button" data-rail="next" aria-label="Scroll ${title} right">${icon("chevronRight")}</button>`;
  nav.style.cssText = "position:absolute;top:-52px;right:0";
  rail.append(nav);

  container.append(rail);
  section.append(container);
  setupRail(rail);
  return section;
}

export function railSkeleton(count = 5, withTitle = true) {
  const wrap = document.createElement("div");
  wrap.className = "section";
  if (withTitle) {
    const head = document.createElement("div");
    head.className = "container";
    head.innerHTML = `
      <div class="section-head">
        <div class="section-head__titles">
          <div class="skeleton skeleton--line" style="width:90px"></div>
          <div class="skeleton skeleton--line" style="width:260px;height:26px"></div>
        </div>
      </div>`;
    wrap.append(head);
  }
  const container = document.createElement("div");
  container.className = "container";
  const grid = document.createElement("div");
  grid.style.cssText = `display:flex;gap:14px;overflow:hidden`;
  for (let i = 0; i < count; i++) {
    const item = document.createElement("div");
    item.className = "skeleton-card";
    item.style.cssText = "flex:0 0 168px";
    item.innerHTML = `<div class="skeleton skeleton--poster"></div><div class="skeleton skeleton--line" style="width:80%"></div><div class="skeleton skeleton--line" style="width:50%"></div>`;
    grid.append(item);
  }
  container.append(grid);
  wrap.append(container);
  return wrap;
}

export function mediaGridSkeleton(count = 18) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const item = document.createElement("div");
    item.className = "skeleton-card";
    item.innerHTML = `<div class="skeleton skeleton--poster"></div><div class="skeleton skeleton--line" style="width:82%"></div><div class="skeleton skeleton--line" style="width:45%"></div>`;
    frag.append(item);
  }
  return frag;
}

export function emptyState({ title, text, actionLabel, onAction, iconName = "search" }) {
  const wrap = document.createElement("div");
  wrap.className = "state";
  wrap.innerHTML = `
    <div class="state__icon">${icon(iconName)}</div>
    <h2></h2>
    <p></p>`;
  wrap.querySelector("h2").textContent = title;
  wrap.querySelector("p").textContent = text;
  if (actionLabel && onAction) {
    const btn = document.createElement("button");
    btn.className = "btn btn--ghost btn--sm";
    btn.type = "button";
    btn.textContent = actionLabel;
    btn.addEventListener("click", onAction);
    wrap.append(btn);
  }
  return wrap;
}

/* --------------------------------------------------------------------------
   Countdowns
   -------------------------------------------------------------------------- */

let countdownTimer = null;

export function refreshCountdowns() {
  const update = () => {
    const now = Math.floor(Date.now() / 1000);
    document.querySelectorAll("[data-countdown-airing]").forEach((el) => {
      const airingAt = Number(el.dataset.countdownAiring);
      const ep = el.dataset.countdownEp;
      if (!airingAt) return;
      el.textContent = `Ep ${ep} · ${countdown(airingAt - now)}`;
    });
  };
  update();
  if (!countdownTimer) countdownTimer = setInterval(update, 60000);
}

/* --------------------------------------------------------------------------
   Header / footer / drawer shell
   -------------------------------------------------------------------------- */

function headerHTML(page) {
  const links = HEADER_NAV.map(
    (n) =>
      `<a class="site-nav__link ${n.key === page ? "is-active" : ""}" href="${n.href}" ${
        n.key === page ? 'aria-current="page"' : ""
      }>${n.label}</a>`
  ).join("");
  const mobileLinks = NAV.map(
    (n) => `<a href="${n.href}" class="${n.key === page ? "is-active" : ""}">${n.label} ${icon("arrowRight")}</a>`
  ).join("");

  return `
  <header class="site-header" id="site-header">
    <div class="container site-header__inner">
      <a class="brand" href="index.html" aria-label="AniVerse home">
        <img class="brand__mark" src="assets/images/brand/logo.svg" alt="" width="30" height="30">
        <span class="brand__word">Ani<em>Verse</em></span>
        <span class="brand__beta">BETA</span>
      </a>
      <nav class="site-nav" aria-label="Primary">${links}</nav>
      <div class="header-actions">
        <form class="header-search" role="search" data-search-form>
          <div class="search-field">
            ${icon("search")}
            <input class="input" type="search" name="q" placeholder="Search anime…" aria-label="Search anime" autocomplete="off">
          </div>
        </form>
        <button class="icon-btn menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav" data-menu-toggle>${icon("menu")}</button>
        <button class="profile-btn" type="button" aria-label="Open your local profile" data-profile-toggle>
          <span class="avatar" aria-hidden="true">AV</span>
          <span class="watchlist-count" data-watchlist-count hidden>0</span>
        </button>
      </div>
    </div>
  </header>
  <div class="mobile-nav" id="mobile-nav" hidden>
    <form class="mobile-nav__search" role="search" data-search-form>
      <div class="search-field">
        ${icon("search")}
        <input class="input" type="search" name="q" placeholder="Search anime…" aria-label="Search anime" autocomplete="off">
      </div>
    </form>
    <nav class="mobile-nav__links" aria-label="Mobile">${mobileLinks}</nav>
    <div class="mobile-nav__meta">
      <span class="chip">${icon("globe")} Data by AniList + MAL</span>
      <span class="chip">${icon("news")} News by ANN</span>
    </div>
  </div>
  <div class="drawer-backdrop" id="drawer-backdrop" hidden></div>
  <aside class="drawer" id="profile-drawer" role="dialog" aria-modal="true" aria-label="Your local profile" hidden>
    <div class="drawer__head">
      <span class="drawer__avatar" aria-hidden="true">AV</span>
      <div>
        <p class="drawer__name">Local profile</p>
        <p class="drawer__sub">Saved on this device</p>
      </div>
      <button class="icon-btn drawer__close" type="button" aria-label="Close profile" data-drawer-close>${icon("close")}</button>
    </div>
    <div class="drawer__section">
      <p class="drawer__label">Your universe</p>
      <div class="drawer__stats" data-drawer-stats></div>
    </div>
    <div class="drawer__section">
      <p class="drawer__label">Continue watching</p>
      <div class="drawer__continue" data-drawer-continue></div>
    </div>
    <div class="drawer__section">
      <p class="drawer__label">Shortcuts</p>
      <div class="drawer__links">
        <a href="watchlist.html">Open watchlist ${icon("chevronRight")}</a>
        <a href="watch-order.html">Watch order guide ${icon("chevronRight")}</a>
        <a href="seasonal.html">This season's lineup ${icon("chevronRight")}</a>
        <a href="news.html">Anime news feed ${icon("chevronRight")}</a>
      </div>
    </div>
    <div class="drawer__section" style="border-bottom:0">
      <button class="btn btn--ghost btn--sm" type="button" data-export-watchlist>${icon("download")} Export watchlist (.json)</button>
    </div>
  </aside>`;
}

function footerHTML() {
  const year = new Date().getFullYear();
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="index.html" aria-label="AniVerse home">
            <img class="brand__mark" src="assets/images/brand/logo.svg" alt="" width="30" height="30">
            <span class="brand__word">Ani<em>Verse</em></span>
          </a>
          <p>An immersive anime discovery universe. Built as a responsive web application with live data — real titles, real artwork, real news.</p>
          <div class="row" style="margin-top:18px">
            <span class="chip">${icon("globe")} AniList GraphQL</span>
            <span class="chip">${icon("film")} Jikan / MAL</span>
          </div>
        </div>
        <div class="footer-col">
          <h3>Discover</h3>
          <ul>
            <li><a href="explore.html">Explore anime</a></li>
            <li><a href="trending.html">Trending now</a></li>
            <li><a href="seasonal.html">Seasonal lineup</a></li>
            <li><a href="characters.html">Characters</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3>Plan</h3>
          <ul>
            <li><a href="watch-order.html">Watch order guide</a></li>
            <li><a href="watchlist.html">Your watchlist</a></li>
            <li><a href="news.html">Anime news</a></li>
            <li><a href="explore.html?sort=score">Top rated</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3>Data sources</h3>
          <ul>
            <li><a href="https://anilist.co" target="_blank" rel="noopener noreferrer">AniList ${icon("external")}</a></li>
            <li><a href="https://myanimelist.net" target="_blank" rel="noopener noreferrer">MyAnimeList ${icon("external")}</a></li>
            <li><a href="https://www.animenewsnetwork.com" target="_blank" rel="noopener noreferrer">Anime News Network ${icon("external")}</a></li>
            <li><a href="https://docs.api.jikan.moe" target="_blank" rel="noopener noreferrer">Jikan API ${icon("external")}</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${year} AniVerse — academic web application. Not affiliated with any studio or streaming service.</span>
        <span>Artwork and metadata belong to their respective owners. <a href="https://anilist.co" target="_blank" rel="noopener noreferrer">Source: AniList</a></span>
      </div>
    </div>
    <div class="footer-wordmark" aria-hidden="true">ANIVERSE</div>
  </footer>`;
}

function renderDrawerStats() {
  const box = document.querySelector("[data-drawer-stats]");
  if (!box) return;
  const s = watchlist.stats();
  box.innerHTML = `
    <div class="drawer-stat"><strong>${s.total}</strong><span>Tracked</span></div>
    <div class="drawer-stat"><strong>${s.episodesWatched}</strong><span>Episodes</span></div>
    <div class="drawer-stat"><strong>${s.favourites}</strong><span>Favourites</span></div>`;
}

function renderDrawerContinue() {
  const box = document.querySelector("[data-drawer-continue]");
  if (!box) return;
  const items = watchlist.continueWatching(3);
  box.innerHTML = "";
  if (!items.length) {
    const p = document.createElement("p");
    p.className = "drawer__empty";
    p.textContent = "Nothing in progress yet. Set a title to “Watching” on its detail page and it will appear here.";
    box.append(p);
    return;
  }
  items.forEach((entry) => {
    const a = document.createElement("a");
    a.className = "wide-card";
    a.href = entry.id ? `anime.html?id=${entry.id}` : `anime.html?mal=${entry.malId}`;
    const img = document.createElement("img");
    img.src = entry.cover || IMG_FALLBACK;
    img.alt = "";
    img.loading = "lazy";
    wireImage(img);
    const info = document.createElement("div");
    const t = document.createElement("p");
    t.className = "wide-card__title";
    t.textContent = entry.title;
    const m = document.createElement("p");
    m.className = "wide-card__meta";
    m.textContent = `${entry.progress}${entry.episodes ? " / " + entry.episodes : ""} episodes`;
    info.append(t, m);
    a.append(img, info);
    box.append(a);
  });
}

function updateWatchlistBadges() {
  const count = watchlist.stats().total;
  document.querySelectorAll("[data-watchlist-count]").forEach((el) => {
    el.textContent = count > 99 ? "99+" : String(count);
    el.hidden = count === 0;
  });
  renderDrawerStats();
  renderDrawerContinue();
}

function openDrawer() {
  const drawer = document.getElementById("profile-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  if (!drawer || !backdrop) return;
  drawer.hidden = false;
  backdrop.hidden = false;
  document.body.classList.add("is-locked");
  drawer.querySelector("[data-drawer-close]")?.focus();
}

export function closeDrawer() {
  const drawer = document.getElementById("profile-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  if (!drawer || !backdrop) return;
  drawer.hidden = true;
  backdrop.hidden = true;
  document.body.classList.remove("is-locked");
}

function closeMobileMenu() {
  const menu = document.getElementById("mobile-nav");
  const toggle = document.querySelector("[data-menu-toggle]");
  if (!menu) return;
  menu.hidden = true;
  menu.classList.remove("is-open");
  toggle?.setAttribute("aria-expanded", "false");
  toggle?.setAttribute("aria-label", "Open menu");
  document.body.classList.remove("is-locked");
}

function toggleMobileMenu() {
  const menu = document.getElementById("mobile-nav");
  const toggle = document.querySelector("[data-menu-toggle]");
  if (!menu) return;
  const isOpen = !menu.hidden;
  if (isOpen) {
    closeMobileMenu();
  } else {
    menu.hidden = false;
    menu.classList.add("is-open");
    toggle?.setAttribute("aria-expanded", "true");
    toggle?.setAttribute("aria-label", "Close menu");
    document.body.classList.add("is-locked");
  }
}

export function exportWatchlist() {
  const data = watchlist.getAll();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "aniverse-watchlist.json";
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Exported ${data.length} title${data.length === 1 ? "" : "s"} as JSON`);
}

export function initShell(page, { withFooter = true } = {}) {
  const headerHost = document.getElementById("site-header");
  if (headerHost) headerHost.outerHTML = headerHTML(page);
  else document.body.insertAdjacentHTML("afterbegin", headerHTML(page));

  if (withFooter) {
    const footerHost = document.getElementById("site-footer");
    if (footerHost) footerHost.outerHTML = footerHTML();
    else document.body.insertAdjacentHTML("beforeend", footerHTML());
  }

  document.body.insertAdjacentHTML(
    "beforeend",
    '<div class="toast-region" id="toasts" role="status" aria-live="polite"></div>'
  );

  const header = document.getElementById("site-header");
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.addEventListener("click", (e) => {
    const saveBtn = e.target.closest("[data-save-media]");
    if (saveBtn) {
      e.preventDefault();
      e.stopPropagation();
      handleSaveClick(saveBtn);
      return;
    }
    if (e.target.closest("[data-menu-toggle]")) {
      toggleMobileMenu();
      return;
    }
    if (e.target.closest("[data-profile-toggle]")) {
      openDrawer();
      return;
    }
    if (e.target.closest("[data-drawer-close]") || e.target.closest("#drawer-backdrop")) {
      closeDrawer();
      return;
    }
    if (e.target.closest("[data-export-watchlist]")) {
      exportWatchlist();
      return;
    }
    if (e.target.closest("#mobile-nav a")) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMobileMenu();
      closeDrawer();
    }
  });

  document.querySelectorAll("[data-search-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = new FormData(form).get("q")?.toString().trim();
      window.location.href = q ? `explore.html?q=${encodeURIComponent(q)}` : "explore.html";
    });
  });

  watchlist.onChange(updateWatchlistBadges);
  updateWatchlistBadges();
  refreshCountdowns();
}

/* Re-export frequently needed helpers */
export { CARD, fmtNum, fmtScore, icon as icons, wireImage };
