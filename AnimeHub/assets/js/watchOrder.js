/* ==========================================================================
   AniVerse — Watch order
   Static, hand-checked sequences from assets/data/watchOrders.js, hydrated
   with real AniList artwork and metadata. No invented episodes or entries.
   ========================================================================== */

import { FRANCHISES } from "../data/watchOrders.js";
import {
  getMediaByIds,
  detailHref,
  pickTitle,
  fmtFormat,
  fmtStatus,
  fmtScore,
  aniScoreTo10,
  IMG_FALLBACK,
} from "./api.js";
import { initShell, icon, emptyState, wireImage } from "./ui.js";
import { revealNew } from "./animations.js";
import { applyTheme, resetTheme, themeById } from "./themeEngine.js";

initShell("watch-order");

const grid = document.getElementById("franchise-grid");
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let mediaMap = new Map();
let modalParts = null;
let current = null;
let currentMode = "recommended";
let lastFocus = null;

/* --------------------------------------------------------------------------
   Data
   -------------------------------------------------------------------------- */

function allIds() {
  const ids = [];
  FRANCHISES.forEach((f) => {
    ids.push(f.rootId);
    Object.values(f.modes).forEach((mode) => {
      mode.steps.forEach((step) => ids.push(step.id));
    });
  });
  return ids;
}

function franchiseEntries(franchise) {
  const seen = new Set();
  Object.values(franchise.modes).forEach((mode) => {
    mode.steps.forEach((step) => seen.add(step.id));
  });
  return seen.size;
}

function yearSpan(franchise) {
  const years = [];
  Object.values(franchise.modes).forEach((mode) => {
    mode.steps.forEach((step) => {
      const media = mediaMap.get(step.id);
      if (media?.seasonYear) years.push(media.seasonYear);
    });
  });
  if (!years.length) return "";
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? String(min) : `${min} – ${max}`;
}

/* --------------------------------------------------------------------------
   Cards
   -------------------------------------------------------------------------- */

function cardImage(media) {
  return media?.bannerImage || media?.coverImage?.extraLarge || media?.coverImage?.large || "";
}

function renderCards() {
  const frag = document.createDocumentFragment();
  grid.className = "franchise-grid";

  FRANCHISES.forEach((franchise) => {
    const root = mediaMap.get(franchise.rootId);
    const theme = themeById(franchise.themeKey);
    const count = franchiseEntries(franchise);
    const span = yearSpan(franchise);

    const card = document.createElement("a");
    card.className = "franchise-card";
    card.href = `#${franchise.id}`;
    card.dataset.franchise = franchise.id;
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", `${franchise.name} — open watch order`);
    if (theme) {
      card.style.setProperty("--accent", theme.accent);
      card.style.setProperty("--accent-2", theme.accent2);
      card.style.setProperty("--accent-rgb", theme.accentRgb);
      card.style.setProperty("--accent-2-rgb", theme.accent2Rgb);
      card.style.setProperty("--glow", theme.glow);
    }

    const bg = document.createElement("span");
    bg.className = "franchise-card__bg";
    const image = cardImage(root);
    if (image) bg.style.backgroundImage = `url("${image}")`;
    else bg.style.background = "linear-gradient(150deg, #14141c, #08080b)";

    const content = document.createElement("span");
    content.className = "franchise-card__content";

    const kicker = document.createElement("span");
    kicker.className = "franchise-card__kicker";
    kicker.textContent = span ? `Watch order · ${span}` : "Watch order guide";

    const name = document.createElement("span");
    name.className = "franchise-card__name";
    name.textContent = franchise.name;

    const meta = document.createElement("span");
    meta.className = "franchise-card__meta";
    const chips = [`${count} titles`, "3 order modes"];
    if (root?.status === "NOT_YET_RELEASED") chips.push("Upcoming");
    chips.forEach((label) => {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = label;
      meta.append(chip);
    });

    const more = document.createElement("span");
    more.className = "franchise-card__more";
    more.innerHTML = `Open timeline ${icon("arrowRight")}`;

    content.append(kicker, name, meta, more);
    card.append(bg, content);
    frag.append(card);
  });

  grid.replaceChildren(frag);
  grid.querySelectorAll(".franchise-card").forEach((card) => revealNew(card));
}

/* --------------------------------------------------------------------------
   Modal
   -------------------------------------------------------------------------- */

function ensureModal() {
  if (modalParts) return modalParts;

  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.hidden = true;

  const modal = document.createElement("div");
  modal.className = "modal modal--wide";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "order-title");
  modal.setAttribute("aria-describedby", "order-sub");

  const close = document.createElement("button");
  close.type = "button";
  close.className = "modal__close";
  close.setAttribute("aria-label", "Close watch order");
  close.innerHTML = icon("close");

  const head = document.createElement("div");
  head.className = "order-modal-head";
  head.innerHTML = `
    <span class="eyebrow">Watch order</span>
    <h2 id="order-title" style="margin-top:12px"></h2>
    <p id="order-sub"></p>`;

  const body = document.createElement("div");
  body.className = "order-modal-body";

  const modes = document.createElement("div");
  modes.className = "order-modes";
  modes.setAttribute("role", "group");
  modes.setAttribute("aria-label", "Order types");

  const summary = document.createElement("p");
  summary.className = "order-mode-summary";

  const disclaimer = document.createElement("div");
  disclaimer.className = "order-disclaimer";
  disclaimer.innerHTML = `${icon("alert")}<span>Recommended orders are fan guidance for a first watch, not an official cut. Chronological order follows the story's in-universe timeline and can spoil reveals planned for later. Optional entries can be skipped without losing the main plot.</span>`;

  const timeline = document.createElement("div");
  timeline.className = "timeline";
  timeline.setAttribute("aria-live", "polite");

  const source = document.createElement("p");
  source.className = "order-source";

  body.append(modes, summary, disclaimer, timeline, source);
  modal.append(close, head, body);
  backdrop.append(modal);
  document.body.append(backdrop);

  close.addEventListener("click", closeModal);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal();
  });
  modal.addEventListener("keydown", trapFocus);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !backdrop.hidden) closeModal();
  });

  modalParts = { backdrop, modal, close, head, body, modes, summary, timeline, source };
  return modalParts;
}

function trapFocus(event) {
  if (event.key !== "Tab" || !modalParts || modalParts.backdrop.hidden) return;
  const focusables = modalParts.modal.querySelectorAll(
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function openFranchise(franchise, modeKey = "recommended") {
  if (!franchise) return;
  const parts = ensureModal();
  lastFocus = document.activeElement;
  current = franchise;
  currentMode = franchise.modes.some((m) => m.key === modeKey) ? modeKey : "recommended";

  const theme = themeById(franchise.themeKey);
  if (theme) applyTheme(theme);

  parts.head.querySelector("h2").textContent = franchise.name;
  parts.head.querySelector("p").textContent = franchise.summary;
  renderModes();
  renderTimeline();

  parts.backdrop.hidden = false;
  document.body.classList.add("is-locked");
  history.replaceState(null, "", `#${franchise.id}`);
  parts.close.focus();
}

function closeModal() {
  if (!modalParts || modalParts.backdrop.hidden) return;
  const franchise = current;
  modalParts.backdrop.hidden = true;
  document.body.classList.remove("is-locked");
  resetTheme();
  if (franchise) history.replaceState(null, "", location.pathname + location.search);
  current = null;

  const opener = franchise
    ? grid.querySelector(`[data-franchise="${franchise.id}"]`)
    : null;
  const target = lastFocus && lastFocus !== document.body && document.contains(lastFocus) ? lastFocus : opener;
  target?.focus();
}

function renderModes() {
  const parts = modalParts;
  parts.modes.replaceChildren();

  current.modes.forEach((mode) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `order-mode${mode.key === currentMode ? " is-active" : ""}`;
    btn.textContent = mode.label;
    btn.setAttribute("aria-pressed", String(mode.key === currentMode));
    btn.addEventListener("click", () => {
      if (currentMode === mode.key) return;
      currentMode = mode.key;
      renderModes();
      renderTimeline();
    });
    parts.modes.append(btn);
  });
}

function timelineMedia(step) {
  return mediaMap.get(step.id) || null;
}

function metaPieces(media) {
  if (!media) return [];
  const pieces = [fmtFormat(media.format)];
  if (media.seasonYear) pieces.push(String(media.seasonYear));
  pieces.push(media.episodes ? `${media.episodes} ep` : "Episodes TBA");
  if (media.status !== "NOT_YET_RELEASED") pieces.push(fmtStatus(media.status));
  const score = aniScoreTo10(media.averageScore);
  if (score != null) pieces.push(`${fmtScore(score)}/10`);
  return pieces;
}

function renderTimeline() {
  const parts = modalParts;
  const mode = current.modes.find((m) => m.key === currentMode) || current.modes[0];
  parts.summary.textContent = mode.summary;

  const list = document.createElement("div");
  list.className = "timeline";
  const line = document.createElement("span");
  line.className = "timeline__line";
  line.setAttribute("aria-hidden", "true");
  list.append(line);

  mode.steps.forEach((step, index) => {
    const media = timelineMedia(step);
    const title = media ? pickTitle(media.title) : "Title data unavailable";

    const item = document.createElement("div");
    item.className = "timeline__item";
    if (step.optional) item.classList.add("is-optional");

    const num = document.createElement("span");
    num.className = "timeline__num";
    num.textContent = String(index + 1).padStart(2, "0");

    const poster = document.createElement("img");
    poster.className = "timeline__poster";
    poster.loading = "lazy";
    poster.decoding = "async";
    poster.width = 84;
    poster.height = 126;
    poster.alt = media ? `${title} poster` : "Poster unavailable";
    poster.src = media?.coverImage?.extraLarge || media?.coverImage?.large || IMG_FALLBACK;
    wireImage(poster);

    const body = document.createElement("div");
    body.className = "timeline__body";

    const titleEl = document.createElement("h3");
    titleEl.className = "timeline__title";
    if (media) {
      const link = document.createElement("a");
      link.href = detailHref(media);
      link.textContent = title;
      titleEl.append(link);
    } else {
      titleEl.textContent = title;
    }

    const meta = document.createElement("div");
    meta.className = "timeline__meta";
    metaPieces(media).forEach((text) => {
      const span = document.createElement("span");
      span.textContent = text;
      meta.append(span);
    });
    if (step.optional) {
      const flag = document.createElement("span");
      flag.className = "timeline__flag";
      flag.textContent = "Optional";
      meta.append(flag);
    }
    if (media?.status === "NOT_YET_RELEASED") {
      const flag = document.createElement("span");
      flag.className = "timeline__flag timeline__flag--soon";
      flag.textContent = "Upcoming";
      meta.append(flag);
    }

    body.append(titleEl, meta);

    if (step.note) {
      const note = document.createElement("p");
      note.className = "timeline__note";
      note.textContent = step.note;
      body.append(note);
    }

    item.append(num, poster, body);
    list.append(item);
  });

  parts.timeline.replaceWith(list);
  parts.timeline = list;

  const source = parts.source;
  source.replaceChildren();
  const label = document.createElement("span");
  label.textContent = "Sources: ";
  source.append(label);
  current.sources.forEach((src, i) => {
    if (i) source.append(document.createTextNode(" · "));
    const link = document.createElement("a");
    link.href = src.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = src.label;
    source.append(link);
  });

  if (!prefersReduced) {
    list.querySelectorAll(".timeline__item").forEach((item) => {
      item.animate?.(
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 220, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "backwards" }
      );
    });
  }
}

/* --------------------------------------------------------------------------
   Wiring
   -------------------------------------------------------------------------- */

grid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-franchise]");
  if (!card) return;
  const franchise = FRANCHISES.find((f) => f.id === card.dataset.franchise);
  if (!franchise) return;
  event.preventDefault();
  openFranchise(franchise);
});

function openFromHash() {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (!hash) return;
  const franchise = FRANCHISES.find((f) => f.id === hash);
  if (franchise) openFranchise(franchise);
}

window.addEventListener("hashchange", () => {
  const hash = decodeURIComponent(location.hash.slice(1));
  const franchise = FRANCHISES.find((f) => f.id === hash);
  if (franchise && (!current || current.id !== franchise.id)) {
    openFranchise(franchise);
  } else if (!franchise && current) {
    closeModal();
  }
});

function renderError(message) {
  grid.className = "";
  grid.replaceChildren(
    emptyState({
      iconName: "alert",
      title: "Watch orders could not load",
      text: message || "AniList did not answer. Check your connection and try again.",
      actionLabel: "Retry",
      onAction: load,
    })
  );
}

async function load() {
  grid.className = "franchise-grid";
  const skeletons = document.createDocumentFragment();
  for (let i = 0; i < 3; i += 1) {
    const card = document.createElement("div");
    card.className = "franchise-card";
    card.setAttribute("aria-hidden", "true");
    card.innerHTML = `
      <div class="skeleton" style="position:absolute;inset:0;border-radius:0"></div>
      <div class="franchise-card__content">
        <div class="skeleton skeleton--line" style="width:45%;height:10px;margin-bottom:14px"></div>
        <div class="skeleton skeleton--line" style="width:72%;height:24px"></div>
      </div>`;
    skeletons.append(card);
  }
  grid.replaceChildren(skeletons);

  try {
    mediaMap = await getMediaByIds(allIds());
    renderCards();
    openFromHash();
  } catch (error) {
    renderError(error?.message);
  }
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

load();
