/* ==========================================================================
   AniVerse — shared modal
   One accessible dialog manager (focus trap, Escape, backdrop close, focus
   restore) plus the character profile that the detail and character pages
   both open.
   ========================================================================== */

import { icon, showToast, wireImage } from "./ui.js";
import {
  getCharacter,
  pickTitle,
  detailHref,
  fmtNum,
  stripHtml,
  IMG_FALLBACK,
} from "./api.js";

let activeModal = null;
let lastFocus = null;

function el(tag, className = "", text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function openModal({ content: node, className = "", labelledBy = "" }) {
  closeModal();

  const backdrop = el("div", "modal-backdrop");
  const modal = el("div", `modal ${className}`.trim());
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  if (labelledBy) modal.setAttribute("aria-labelledby", labelledBy);

  const closeBtn = el("button", "modal__close");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close dialog");
  closeBtn.innerHTML = icon("close");
  closeBtn.addEventListener("click", closeModal);

  modal.append(closeBtn, node);
  backdrop.append(modal);
  document.body.append(backdrop);
  document.body.classList.add("is-locked");
  lastFocus = document.activeElement;

  const focusables = () =>
    [...modal.querySelectorAll(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )].filter((element) => element.offsetParent !== null);

  const onKey = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.key !== "Tab") return;
    const items = focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", onKey);

  activeModal = { backdrop, onKey };
  closeBtn.focus();
}

export function closeModal() {
  if (!activeModal) return;
  const { backdrop, onKey } = activeModal;
  document.removeEventListener("keydown", onKey);
  backdrop.remove();
  document.body.classList.remove("is-locked");
  activeModal = null;
  if (lastFocus?.isConnected) lastFocus.focus();
}

/* --------------------------------------------------------------------------
   Character profile
   -------------------------------------------------------------------------- */

const loadingCharacters = new Set();

export async function openCharacterModal(characterId, trigger) {
  if (loadingCharacters.has(characterId)) return;
  loadingCharacters.add(characterId);
  trigger.classList.add("is-loading");
  try {
    const character = await getCharacter(characterId);
    if (!character?.id) throw new Error("Character not found");
    openModal({
      content: buildCharacterModal(character),
      className: "modal--wide",
      labelledBy: "character-modal-title",
    });
  } catch {
    showToast("Character details could not be loaded.", { tone: "error" });
  } finally {
    loadingCharacters.delete(characterId);
    trigger.classList.remove("is-loading");
  }
}

function buildCharacterModal(character) {
  const wrap = el("div", "char-modal");
  const name = character.name?.full || "Character";

  const img = el("img", "char-modal__img");
  img.src = character.image?.large || IMG_FALLBACK;
  img.alt = `Portrait of ${name}`;
  img.loading = "lazy";
  wireImage(img);
  wrap.append(img);

  const body = el("div");
  const heading = el("h2", "", name);
  heading.id = "character-modal-title";
  body.append(heading);
  if (character.name?.native) body.append(el("p", "char-modal__native", character.name.native));

  const edges = (character.media?.edges || []).filter((edge) => edge.node?.id);
  const stats = el("div", "char-modal__stats");
  const favs = el("span");
  favs.append(el("strong", "", fmtNum(character.favourites)), document.createTextNode(" favourites"));
  const appearances = el("span");
  appearances.append(el("strong", "", String(edges.length)), document.createTextNode(" anime appearances"));
  stats.append(favs, appearances);
  body.append(stats);

  const bio = el("div", "char-modal__bio");
  const description = stripHtml(character.description)
    .replace(/~!|!~/g, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .trim();
  const paragraphs = description.split(/\n{2,}/).filter(Boolean);
  if (paragraphs.length) paragraphs.forEach((paragraph) => bio.append(el("p", "", paragraph)));
  else bio.append(el("p", "", "No biography has been published for this character."));
  body.append(bio);

  if (edges.length) {
    const section = el("div", "char-modal__section");
    section.append(el("h3", "", "Appearances"));
    const grid = el("div", "char-appearances");
    edges.forEach(({ node }) => {
      const a = el("a", "char-appearance");
      a.href = detailHref(node);
      const thumb = el("img");
      thumb.src = node.coverImage?.large || IMG_FALLBACK;
      thumb.alt = "";
      thumb.loading = "lazy";
      wireImage(thumb);
      a.append(thumb, el("span", "", pickTitle(node.title)));
      grid.append(a);
    });
    section.append(grid);
    body.append(section);
  }

  const voiceActors = new Map();
  edges.forEach((edge) => {
    (edge.voiceActors || []).forEach((actor) => {
      if (actor?.id && !voiceActors.has(actor.id)) voiceActors.set(actor.id, actor);
    });
  });
  if (voiceActors.size) {
    const section = el("div", "char-modal__section");
    section.append(el("h3", "", "Japanese voice actors"));
    const list = el("div", "va-list");
    [...voiceActors.values()].slice(0, 8).forEach((actor) => {
      const tag = el("span", "va-chip");
      const thumb = el("img");
      thumb.src = actor.image?.large || IMG_FALLBACK;
      thumb.alt = "";
      thumb.loading = "lazy";
      wireImage(thumb);
      tag.append(thumb, el("span", "", actor.name?.full || "Voice actor"));
      list.append(tag);
    });
    section.append(list);
    body.append(section);
  }

  wrap.append(body);
  return wrap;
}
