/* ==========================================================================
   AniVerse — local watchlist store (localStorage)
   Designed so a future account/cloud sync layer can consume the same API.
   ========================================================================== */

import { mediaKey, pickTitle } from "./api.js";

const KEY = "aniverse.watchlist.v1";

export const STATUSES = [
  { id: "watching", label: "Watching" },
  { id: "completed", label: "Completed" },
  { id: "planned", label: "Plan to watch" },
  { id: "on_hold", label: "On hold" },
  { id: "dropped", label: "Dropped" },
];

const STATUS_LABELS = Object.fromEntries(STATUSES.map((s) => [s.id, s.label]));

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function save(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage might be disabled — state stays in memory for this session */
  }
  emit();
}

function emit() {
  window.dispatchEvent(new CustomEvent("aniverse:watchlist"));
}

export function getEntry(key) {
  return load()[key] || null;
}

export function getAll() {
  const items = load();
  return Object.values(items).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export function findByMedia(media) {
  const key = mediaKey(media);
  return getEntry(key) || (media.idMal ? getEntry(`m${media.idMal}`) : null);
}

export function add(media, status = "planned") {
  const key = mediaKey(media);
  const items = load();
  if (items[key]) {
    return items[key];
  }
  const entry = {
    key,
    id: media.id || null,
    malId: media.idMal || null,
    title: pickTitle(media.title),
    cover: media.coverImage?.extraLarge || media.coverImage?.large || "",
    format: media.format || null,
    episodes: media.episodes ?? null,
    year: media.seasonYear || null,
    score: media.averageScore ? media.averageScore / 10 : media.malScore || null,
    status,
    progress: 0,
    rating: 0,
    favorite: false,
    addedAt: Date.now(),
    updatedAt: Date.now(),
  };
  items[key] = entry;
  save(items);
  return entry;
}

export function update(key, patch) {
  const items = load();
  if (!items[key]) return null;
  items[key] = { ...items[key], ...patch, updatedAt: Date.now() };
  save(items);
  return items[key];
}

export function remove(key) {
  const items = load();
  if (!items[key]) return null;
  const removed = items[key];
  delete items[key];
  save(items);
  return removed;
}

export function restore(entry) {
  if (!entry?.key) return;
  const items = load();
  items[entry.key] = entry;
  save(items);
}

export function setStatus(key, status) {
  return update(key, { status });
}

export function toggleFavorite(key) {
  const entry = getEntry(key);
  if (!entry) return null;
  return update(key, { favorite: !entry.favorite });
}

export function setProgress(key, progress) {
  const entry = getEntry(key);
  if (!entry) return null;
  const max = entry.episodes || 0;
  let next = Number(progress) || 0;
  if (next < 0) next = 0;
  if (max && next > max) next = max;
  const patch = { progress: next };
  if (max && next >= max && entry.status !== "completed") patch.status = "completed";
  return update(key, patch);
}

export function setRating(key, rating) {
  const next = Math.max(0, Math.min(10, Number(rating) || 0));
  return update(key, { rating: next });
}

export function stats() {
  const items = getAll();
  const counts = Object.fromEntries(STATUSES.map((s) => [s.id, 0]));
  let episodesWatched = 0;
  let ratingSum = 0;
  let rated = 0;
  let favourites = 0;
  for (const item of items) {
    if (counts[item.status] != null) counts[item.status] += 1;
    episodesWatched += Number(item.progress) || 0;
    if (item.rating > 0) {
      ratingSum += item.rating;
      rated += 1;
    }
    if (item.favorite) favourites += 1;
  }
  return {
    total: items.length,
    counts,
    episodesWatched,
    rated,
    meanRating: rated ? ratingSum / rated : 0,
    favourites,
  };
}

export function continueWatching(limit = 3) {
  return getAll()
    .filter((e) => e.status === "watching")
    .slice(0, limit);
}

export function statusLabel(status) {
  return STATUS_LABELS[status] || status;
}

export function onChange(callback) {
  const handler = () => callback();
  window.addEventListener("aniverse:watchlist", handler);
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) handler();
  });
  return () => {
    window.removeEventListener("aniverse:watchlist", handler);
  };
}
