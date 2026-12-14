/* ==========================================================================
   AniVerse — Anime detail
   Full AniList entry with dynamic franchise theme, real characters, episode
   links, relations, recommendations, streaming discovery and a local
   watchlist panel. MyAnimeList figures are layered in through Jikan when
   that service is reachable — never invented.
   ========================================================================== */

import {
  getAnimeFull,
  getJikanAnime,
  pickTitle,
  fmtScore,
  fmtNum,
  fmtFormat,
  fmtStatus,
  stripHtml,
  detailHref,
  mediaKey,
  IMG_FALLBACK,
  ApiError,
} from "./api.js";
import {
  initShell,
  icon,
  createMediaCard,
  emptyState,
  showToast,
  wireImage,
  refreshCountdowns,
} from "./ui.js";
import { getThemeFor, applyTheme, resetTheme } from "./themeEngine.js";
import { initReveals, initTilt, initSectionSpy } from "./animations.js";
import { openModal, openCharacterModal } from "./modal.js";
import * as watchlist from "./watchlist.js";
import { FRANCHISES } from "../data/watchOrders.js";

initShell("detail");

/* --------------------------------------------------------------------------
   Boot context
   -------------------------------------------------------------------------- */

const params = new URLSearchParams(location.search);
const animeId = Number(params.get("id")) || null;
const malId = Number(params.get("mal")) || null;

const heroInner = document.getElementById("detail-hero-inner");
const heroBg = document.getElementById("detail-bg");
const content = document.getElementById("detail-content");
const statusLine = document.getElementById("detail-status");

const state = {
  media: null,
  theme: null,
  key: null,
};

/* --------------------------------------------------------------------------
   Small helpers
   -------------------------------------------------------------------------- */

function el(tag, className = "", text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function chip(text) {
  return el("span", "chip", text);
}

function actionButton(iconName, label, className = "") {
  const btn = el("button", `btn ${className}`.trim());
  btn.type = "button";
  btn.innerHTML = icon(iconName);
  btn.append(el("span", "", label));
  return btn;
}

function linkButton(iconName, label, href, external = false) {
  const a = el("a", "btn btn--ghost");
  a.href = href;
  a.innerHTML = icon(iconName);
  a.append(el("span", "", label));
  if (external) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", `${label} (opens in a new tab)`);
  }
  return a;
}

function safeUrl(raw) {
  if (!raw) return null;
  try {
    const url = new URL(raw, location.href);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function safeColor(raw) {
  return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(raw || "") ? raw : null;
}

function cap(str) {
  return str ? str.charAt(0) + str.slice(1).toLowerCase() : "";
}

const SOURCE_LABELS = {
  ORIGINAL: "Original",
  MANGA: "Manga",
  LIGHT_NOVEL: "Light novel",
  VISUAL_NOVEL: "Visual novel",
  VIDEO_GAME: "Video game",
  GAME: "Game",
  NOVEL: "Novel",
  DOUJINSHI: "Doujinshi",
  ANIME: "Anime",
  WEB_NOVEL: "Web novel",
  LIVE_ACTION: "Live action",
  MUSIC: "Music",
  PICTURE_BOOK: "Picture book",
  RADIO: "Radio",
  OTHER: "Other",
};

const COUNTRY_LABELS = {
  JP: "Japan",
  KR: "South Korea",
  CN: "China",
  TW: "Taiwan",
  US: "United States",
};

const RELATION_LABELS = {
  ADAPTATION: "Adaptation",
  PREQUEL: "Prequel",
  SEQUEL: "Sequel",
  PARENT: "Parent story",
  SIDE_STORY: "Side story",
  CHARACTER: "Shared characters",
  SUMMARY: "Summary",
  ALTERNATIVE: "Alternative version",
  SPIN_OFF: "Spin-off",
  COMPILATION: "Compilation",
  CONTAINS: "Contains",
  OTHER: "Related",
};

const RELATION_ORDER = [
  "PREQUEL",
  "SEQUEL",
  "PARENT",
  "SIDE_STORY",
  "SPIN_OFF",
  "ALTERNATIVE",
  "SUMMARY",
  "COMPILATION",
  "CONTAINS",
  "ADAPTATION",
  "CHARACTER",
  "OTHER",
];

function datePiece(date) {
  if (!date?.year) return "";
  if (date.month && date.day) {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(Date.UTC(date.year, date.month - 1, date.day)));
  }
  if (date.month) {
    return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(
      new Date(Date.UTC(date.year, date.month - 1, 1))
    );
  }
  return String(date.year);
}

function dateRange(start, end) {
  const a = datePiece(start);
  if (!a) return "—";
  const b = datePiece(end);
  if (!b || a === b) return a;
  return `${a} → ${b}`;
}

function seasonText(media) {
  if (!media.season && !media.seasonYear) return "";
  if (media.season && media.seasonYear) return `${cap(media.season)} ${media.seasonYear}`;
  return media.seasonYear ? String(media.seasonYear) : cap(media.season);
}

function trailerEmbed(media) {
  const trailer = media.trailer;
  if (!trailer?.id) return null;
  if (String(trailer.site).toLowerCase() !== "youtube") return null;
  if (!/^[\w-]{11}$/.test(trailer.id)) return null;
  return `https://www.youtube.com/embed/${trailer.id}`;
}

function franchiseFor(media) {
  const ids = new Set([media.id, media.idMal].filter(Boolean));
  return (
    FRANCHISES.find((franchise) =>
      franchise.modes.some((mode) => mode.steps.some((step) => ids.has(step.id)))
    ) || null
  );
}

/* --------------------------------------------------------------------------
   Hero
   -------------------------------------------------------------------------- */

function scoreBlock(value, label, withStar = false, valueClass = "") {
  const block = el("div", "score-block");
  if (withStar) block.insertAdjacentHTML("beforeend", icon("star", "star"));
  const strong = el("strong", valueClass, typeof value === "number" ? fmtScore(value) : value ?? "—");
  block.append(strong, el("span", "", label));
  return block;
}

function renderHero(media) {
  const title = pickTitle(media.title);
  document.title = `${title} — AniVerse`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute(
      "content",
      `${title} on AniVerse — synopsis, characters, episodes, relations, recommendations, streaming links and your watchlist.`
    );
  }

  heroBg.replaceChildren();
  const bgUrl = media.bannerImage || media.coverImage?.extraLarge || media.coverImage?.large;
  if (bgUrl) {
    const bg = el("img");
    bg.src = bgUrl;
    bg.alt = "";
    bg.decoding = "async";
    wireImage(bg);
    heroBg.append(bg);
  }

  const poster = el("div", "detail-poster");
  poster.dataset.tilt = "";
  poster.dataset.tiltStrength = "5";
  const cover = media.coverImage?.extraLarge || media.coverImage?.large || IMG_FALLBACK;
  const posterImg = el("img");
  posterImg.src = cover;
  posterImg.alt = `Poster artwork for ${title}`;
  posterImg.width = 250;
  posterImg.height = 375;
  wireImage(posterImg);
  poster.append(posterImg);

  const ageBadge = el("span", "detail-poster__badge chip js-age-badge", media.isAdult ? "18+" : "");
  ageBadge.hidden = !media.isAdult;
  poster.append(ageBadge);

  const head = el("div", "detail-head");
  const titles = el("div", "detail-head__titles");
  titles.append(el("h1", "", title));
  const altTitles = [...new Set([media.title?.romaji, media.title?.native].filter(Boolean))].filter(
    (t) => t !== title
  );
  if (altTitles.length) titles.append(el("p", "detail-head__native", altTitles.join(" · ")));
  head.append(titles);

  const meta = el("div", "detail-head__meta");
  const season = seasonText(media);
  if (season) meta.append(chip(season));
  if (media.format) meta.append(chip(fmtFormat(media.format)));
  if (media.episodes) meta.append(chip(`${media.episodes} episode${media.episodes === 1 ? "" : "s"}`));
  if (media.duration) meta.append(chip(`${media.duration} min`));
  if (media.status) meta.append(chip(fmtStatus(media.status)));
  const ageChip = el("span", "chip js-age-rating");
  ageChip.hidden = true;
  meta.append(ageChip);
  head.append(meta);

  const scores = el("div", "detail-scores");
  scores.append(scoreBlock(media.averageScore != null ? media.averageScore / 10 : null, "AniList", true));
  scores.append(scoreBlock("—", "MAL score", false, "js-mal-score"));
  scores.append(scoreBlock("—", "MAL rank", false, "js-mal-rank"));
  scores.append(scoreBlock(fmtNum(media.favourites), "Favourites"));
  head.append(scores);

  const actions = el("div", "detail-actions");
  const embed = trailerEmbed(media);
  if (embed) {
    const trailerBtn = actionButton("play", "Watch trailer", "btn--primary");
    trailerBtn.addEventListener("click", () => openTrailer(media, embed));
    actions.append(trailerBtn);
  }

  const saveBtn = actionButton("bookmark", "Save to watchlist", "btn--ghost js-hero-save");
  saveBtn.addEventListener("click", toggleSave);
  actions.append(saveBtn);

  const favBtn = actionButton("heart", "Favourite", "btn--ghost js-hero-fav");
  favBtn.addEventListener("click", toggleFavorite);
  actions.append(favBtn);

  const franchise = franchiseFor(media);
  if (franchise) {
    const guide = linkButton("route", "Watch order", `watch-order.html#${franchise.id}`);
    guide.setAttribute("aria-label", `Open the watch order guide for ${franchise.name}`);
    actions.append(guide);
  }

  if (media.id) actions.append(linkButton("external", "AniList", `https://anilist.co/anime/${media.id}`, true));
  if (media.idMal) {
    actions.append(linkButton("external", "MAL", `https://myanimelist.net/anime/${media.idMal}`, true));
  }
  head.append(actions);

  heroInner.replaceChildren(poster, head);
  refreshHeroActions();
  initTilt(".detail-poster[data-tilt]");
}

function refreshHeroActions() {
  const entry = watchlist.getEntry(state.key);
  const save = heroInner.querySelector(".js-hero-save");
  if (save) {
    const saved = Boolean(entry);
    save.innerHTML = icon(saved ? "check" : "bookmark");
    save.append(el("span", "", saved ? "In your list" : "Save to watchlist"));
    save.setAttribute("aria-pressed", String(saved));
  }
  const fav = heroInner.querySelector(".js-hero-fav");
  if (fav) {
    const on = Boolean(entry?.favorite);
    fav.classList.toggle("is-on", on);
    fav.innerHTML = icon("heart");
    fav.append(el("span", "", on ? "Favourited" : "Favourite"));
    fav.setAttribute("aria-pressed", String(on));
  }
}

/* --------------------------------------------------------------------------
   Sections
   -------------------------------------------------------------------------- */

function sectionShell(id, title, num) {
  const section = el("section", "detail-section reveal");
  section.id = id;
  const h2Id = `${id}-title`;
  section.setAttribute("aria-labelledby", h2Id);

  const head = el("div", "detail-section__head");
  const titles = el("div");
  const h2 = el("h2", "", title);
  h2.id = h2Id;
  titles.append(el("p", "detail-section__index", num), h2);
  head.append(titles);

  const body = el("div", "detail-section__body");
  section.append(head, body);
  return { el: section, body };
}

function buildSynopsis(media) {
  const frag = document.createDocumentFragment();
  const synopsis = el("div", "synopsis");
  const text = stripHtml(media.description).replace(/~!|!~/g, "").trim();
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  if (paragraphs.length) {
    paragraphs.forEach((paragraph) => synopsis.append(el("p", "", paragraph)));
  } else {
    synopsis.append(el("p", "detail-empty", "No synopsis has been published for this title."));
  }
  frag.append(synopsis);

  if (text.length > 620) {
    synopsis.classList.add("is-collapsed");
    const toggle = el("button", "synopsis-toggle", "Read more");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", () => {
      const collapsed = synopsis.classList.toggle("is-collapsed");
      toggle.textContent = collapsed ? "Read more" : "Show less";
      toggle.setAttribute("aria-expanded", String(!collapsed));
    });
    frag.append(toggle);
  }

  const synonyms = (media.synonyms || []).filter(Boolean);
  if (synonyms.length) {
    frag.append(el("p", "detail-note", `Also known as: ${synonyms.slice(0, 6).join(" · ")}`));
  }

  const background = el("p", "detail-background js-background");
  background.hidden = true;
  frag.append(background);
  return frag;
}

function roleLabel(role) {
  if (!role) return "Cast";
  return role.charAt(0) + role.slice(1).toLowerCase();
}

function buildCharacters(edges) {
  const row = el("div", "character-row");
  edges.forEach(({ node, role }) => {
    if (!node?.id) return;
    const name = node.name?.full || "Unknown character";
    const card = el("button", "character-card");
    card.type = "button";
    card.setAttribute("aria-label", `Open character details for ${name}`);

    const imgWrap = el("div", "character-card__img");
    const img = el("img");
    img.src = node.image?.large || IMG_FALLBACK;
    img.alt = `Portrait of ${name}`;
    img.loading = "lazy";
    img.decoding = "async";
    wireImage(img);
    imgWrap.append(img);

    const info = el("div", "character-card__info");
    info.append(el("p", "character-card__name", name), el("p", "character-card__role", roleLabel(role)));
    card.append(imgWrap, info);
    card.addEventListener("click", () => openCharacterModal(node.id, card));
    row.append(card);
  });
  return row;
}

function buildEpisodes(media) {
  const frag = document.createDocumentFragment();

  if (media.nextAiringEpisode) {
    const note = el("div", "season-note");
    note.insertAdjacentHTML("beforeend", icon("clock"));
    const text = el("span");
    text.append(document.createTextNode("Next episode — "));
    const countdown = el("span", "countdown");
    countdown.dataset.countdownAiring = media.nextAiringEpisode.airingAt;
    countdown.dataset.countdownEp = media.nextAiringEpisode.episode;
    text.append(countdown);
    note.append(text);
    frag.append(note);
  }

  const episodes = media.streamingEpisodes || [];
  if (!episodes.length) {
    const message = media.episodes
      ? `AniList lists ${media.episodes} episode${media.episodes === 1 ? "" : "s"}, but no per-episode streaming titles are published for this title.`
      : "AniList has no episode list or streaming links for this title yet.";
    frag.append(el("p", "detail-empty", message));
    return frag;
  }

  const list = el("div", "episode-list");
  episodes.forEach((episode, index) => {
    const item = el("div", "episode-item");
    item.append(el("span", "episode-item__num", String(index + 1).padStart(2, "0")));

    const body = el("div", "episode-item__body");
    const url = safeUrl(episode.url);
    if (url) {
      const link = el("a", "", episode.title || `Episode ${index + 1}`);
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", `${episode.title || `Episode ${index + 1}`} on ${episode.site || "the platform"} (opens in a new tab)`);
      body.append(link);
    } else {
      body.append(el("span", "", episode.title || `Episode ${index + 1}`));
    }
    body.append(el("span", "episode-item__site", episode.site || "Streaming"));
    item.append(body);

    const thumbUrl = safeUrl(episode.thumbnail);
    if (thumbUrl) {
      const thumb = el("img", "episode-item__thumb");
      thumb.src = thumbUrl;
      thumb.alt = "";
      thumb.loading = "lazy";
      thumb.decoding = "async";
      wireImage(thumb);
      item.append(thumb);
    }
    list.append(item);
  });
  frag.append(list);
  frag.append(
    el(
      "p",
      "detail-note",
      "Episode titles and links come from AniList streaming metadata. Titles, numbering and availability belong to the platform that publishes them."
    )
  );
  return frag;
}

function streamGroup(label, links) {
  const group = el("div", "stream-group");
  group.append(el("p", "stream-group__label", label));
  const row = el("div", "stream-list");

  links.forEach((link) => {
    const url = safeUrl(link.url);
    if (!url) return;
    const a = el("a", "stream-link");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", `${link.site || "Official page"} (opens in a new tab)`);

    const dot = el("span", "stream-link__dot");
    const color = safeColor(link.color);
    if (color) dot.style.setProperty("--brand", color);
    a.append(dot, el("span", "", link.site || "Official page"));
    a.insertAdjacentHTML("beforeend", icon("external"));
    row.append(a);
  });

  group.append(row);
  return group;
}

function buildWatch(media) {
  const frag = document.createDocumentFragment();
  const links = (media.externalLinks || []).filter((link) => link?.url && safeUrl(link.url));
  const dedupe = (list) => {
    const seen = new Set();
    return list.filter((link) => {
      const key = `${link.site || ""}|${link.url}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };
  const streaming = dedupe(links.filter((link) => link.type === "STREAMING"));
  const official = dedupe(links.filter((link) => link.type === "OFFICIAL"));

  if (streaming.length) frag.append(streamGroup("Streaming platforms", streaming));
  if (official.length) frag.append(streamGroup("Official pages", official));

  if (!streaming.length && !official.length) {
    frag.append(
      el(
        "p",
        "detail-empty",
        "AniList has no streaming or official links indexed for this title. Availability depends on your region and the rights holders — nothing is guessed here."
      )
    );
  } else if (streaming.length) {
    frag.append(
      el(
        "p",
        "stream-note",
        "Availability varies by country and may require a subscription. Links open the official service in a new tab — AniVerse does not host or proxy video."
      )
    );
  } else {
    frag.append(el("p", "stream-note", "Links open the official page in a new tab."));
  }
  return frag;
}

function relationRank(type) {
  const index = RELATION_ORDER.indexOf(type);
  return index === -1 ? 99 : index;
}

function buildRelations(media) {
  const edges = (media.relations?.edges || []).filter((edge) => edge?.node?.id && !edge.node.isAdult);
  if (!edges.length) return null;

  const byType = new Map();
  edges.forEach((edge) => {
    const type = edge.relationType || "OTHER";
    if (!byType.has(type)) byType.set(type, []);
    byType.get(type).push(edge.node);
  });

  const frag = document.createDocumentFragment();
  const seen = new Set();
  const types = [...byType.keys()].sort(
    (a, b) => relationRank(a) - relationRank(b) || a.localeCompare(b)
  );

  types.forEach((type) => {
    const items = byType.get(type).filter((node) => {
      if (seen.has(node.id)) return false;
      seen.add(node.id);
      return true;
    });
    if (!items.length) return;

    const group = el("div", "relation-group");
    group.append(el("p", "relation-group__label", RELATION_LABELS[type] || cap(type)));
    const grid = el("div", "media-grid");
    items.forEach((node) => grid.append(createMediaCard(node)));
    group.append(grid);
    frag.append(group);
  });

  return frag;
}

function buildRecommendations(media) {
  const seen = new Set();
  const items = (media.recommendations?.nodes || [])
    .map((node) => node?.mediaRecommendation)
    .filter((mediaItem) => {
      if (!mediaItem?.id || mediaItem.isAdult || mediaItem.id === media.id) return false;
      if (seen.has(mediaItem.id)) return false;
      seen.add(mediaItem.id);
      return true;
    })
    .slice(0, 12);

  if (!items.length) return null;
  const grid = el("div", "media-grid");
  items.forEach((mediaItem) => grid.append(createMediaCard(mediaItem)));
  return grid;
}

/* --------------------------------------------------------------------------
   Layout
   -------------------------------------------------------------------------- */

function renderLayout(media) {
  content.replaceChildren();

  const nav = el("nav", "detail-nav");
  nav.setAttribute("aria-label", "On this page");
  const navInner = el("div", "container detail-nav__inner");
  nav.append(navInner);

  const body = el("div", "container detail-body");
  const main = el("div", "detail-main");
  const aside = el("aside", "detail-aside");
  aside.setAttribute("aria-label", "Anime facts and your list");
  body.append(main, aside);
  content.append(nav, body);

  const navItems = [];
  let count = 0;
  const nextNum = () => String(++count).padStart(2, "0");

  const overview = sectionShell("overview", "Overview", nextNum());
  overview.body.append(buildSynopsis(media));
  main.append(overview.el);
  navItems.push({ id: "overview", label: "Overview" });

  const characterEdges = (media.characters?.edges || []).filter((edge) => edge?.node?.id);
  if (characterEdges.length) {
    const section = sectionShell("characters", "Characters", nextNum());
    section.body.append(buildCharacters(characterEdges));
    main.append(section.el);
    navItems.push({ id: "characters", label: "Characters" });
  }

  const episodes = sectionShell("episodes", "Episodes & streaming", nextNum());
  episodes.body.append(buildEpisodes(media));
  main.append(episodes.el);
  navItems.push({ id: "episodes", label: "Episodes" });

  const watch = sectionShell("watch", "Where to watch", nextNum());
  watch.body.append(buildWatch(media));
  main.append(watch.el);
  navItems.push({ id: "watch", label: "Watch" });

  const relations = buildRelations(media);
  if (relations) {
    const section = sectionShell("related", "Related titles", nextNum());
    section.body.append(relations);
    main.append(section.el);
    navItems.push({ id: "related", label: "Related" });
  }

  const recommendations = buildRecommendations(media);
  if (recommendations) {
    const section = sectionShell("similar", "More like this", nextNum());
    section.body.append(recommendations);
    main.append(section.el);
    navItems.push({ id: "similar", label: "Similar" });
  }

  navItems.forEach(({ id, label }) => {
    const link = el("a", "", label);
    link.href = `#${id}`;
    navInner.append(link);
  });
  const listLink = el("a", "", "Your list");
  listLink.href = "#track";
  navInner.append(listLink);

  const readout = el("span", "detail-nav__theme");
  readout.append(el("i"), el("span", "", state.theme?.label || "AniVerse Signature"));
  navInner.append(readout);

  renderAside(media, aside);
  buildWatchPanel();
}

function addFact(dl, label, value, { rowClass = "", valueClass = "", hidden = false } = {}) {
  const row = el("div", rowClass);
  row.hidden = hidden;
  const dt = el("dt", "", label);
  const dd = el("dd", valueClass);
  if (value instanceof Node) dd.append(value);
  else dd.textContent = value ?? "—";
  row.append(dt, dd);
  dl.append(row);
  return { row, dd };
}

function renderAside(media, aside) {
  aside.replaceChildren();

  const watchCard = el("section", "aside-card");
  watchCard.id = "track";
  const watchBody = el("div", "watchlist-panel");
  watchBody.id = "watch-panel-body";
  watchCard.append(el("h3", "", "Your list"), watchBody);
  aside.append(watchCard);

  const facts = el("section", "aside-card");
  facts.append(el("h3", "", "Details"));
  const dl = el("dl", "fact-list");
  addFact(dl, "Format", media.format ? fmtFormat(media.format) : "—");
  addFact(dl, "Episodes", media.episodes ? String(media.episodes) : "—");
  addFact(dl, "Status", fmtStatus(media.status));
  addFact(dl, "Aired", dateRange(media.startDate, media.endDate));
  addFact(dl, "Season", seasonText(media) || "—");
  addFact(dl, "Studio", media.studios?.nodes?.map((studio) => studio.name).join(", ") || "—");
  addFact(dl, "Source", media.source ? SOURCE_LABELS[media.source] || cap(media.source) : "—");
  addFact(
    dl,
    "Country",
    media.countryOfOrigin ? COUNTRY_LABELS[media.countryOfOrigin] || media.countryOfOrigin : "—"
  );
  addFact(dl, "Members", fmtNum(media.popularity));
  addFact(dl, "Favourites", fmtNum(media.favourites));
  addFact(dl, "Broadcast", "—", {
    rowClass: "js-broadcast-row",
    valueClass: "js-broadcast",
    hidden: true,
  });
  addFact(dl, "Producers", "—", {
    rowClass: "js-producers-row",
    valueClass: "js-producers",
    hidden: true,
  });
  facts.append(
    dl,
    el(
      "p",
      "aside-note",
      "Metadata is live from AniList. MAL score, rank, broadcast and producers appear when MyAnimeList data is reachable."
    )
  );
  aside.append(facts);

  const theme = state.theme;
  if (theme) {
    const themeCard = el("section", "aside-card aside-card--theme");
    themeCard.append(el("h3", "", "Dynamic theme"), el("p", "theme-mood", theme.mood));
    themeCard.append(el("p", "", theme.blurb));
    const swatches = el("div", "theme-swatch-row");
    [theme.accent, theme.accent2, theme.particle].forEach((color) => {
      const swatch = el("i");
      swatch.style.background = color;
      swatches.append(swatch);
    });
    themeCard.append(swatches);
    themeCard.append(
      el(
        "p",
        "aside-note",
        theme.matched
          ? `Registered palette · ${theme.label}`
          : "No franchise palette is registered, so this theme was adapted from the title's genres."
      )
    );
    aside.append(themeCard);
  }

  const franchise = franchiseFor(media);
  if (franchise) {
    const orderCard = el("section", "aside-card");
    orderCard.append(el("h3", "", "Watch order"));
    orderCard.append(
      el(
        "p",
        "aside-note",
        `This title is part of the ${franchise.name} guide. See how every entry connects before you start.`
      )
    );
    const link = el("a", "panel-link", "Open the guide");
    link.href = `watch-order.html#${franchise.id}`;
    link.insertAdjacentHTML("beforeend", icon("arrowRight"));
    orderCard.append(link);
    aside.append(orderCard);
  }
}

/* --------------------------------------------------------------------------
   Watchlist panel
   -------------------------------------------------------------------------- */

function paintStars(wrap, rating) {
  [...wrap.children].forEach((button, index) => button.classList.toggle("is-on", index < rating));
}

function ratingText(rating) {
  return rating ? `${rating} / 10` : "Not rated";
}

function buildWatchPanel() {
  const host = document.getElementById("watch-panel-body");
  if (!host) return;

  const entry = watchlist.getEntry(state.key);
  host.replaceChildren();
  host.classList.toggle("watchlist-panel--empty", !entry);

  if (!entry) {
    host.append(
      el(
        "p",
        "",
        "Not in your list yet. Status, episode progress and ratings are saved on this device — no account needed."
      )
    );
    const add = el("button", "btn btn--primary btn--sm");
    add.type = "button";
    add.innerHTML = icon("plus");
    add.append(el("span", "", "Add to watchlist"));
    add.addEventListener("click", () => {
      watchlist.add(state.media, "planned");
      buildWatchPanel();
      refreshHeroActions();
      showToast(`Saved “${pickTitle(state.media.title)}” to Plan to watch`);
    });
    host.append(add);
    return;
  }

  const key = state.key;
  const total = entry.episodes || 0;

  const statusSelect = el("select", "select js-status");
  statusSelect.setAttribute("aria-label", "Watch status");
  watchlist.STATUSES.forEach((status) => {
    const option = el("option", "", status.label);
    option.value = status.id;
    if (status.id === entry.status) option.selected = true;
    statusSelect.append(option);
  });
  statusSelect.addEventListener("change", () => {
    watchlist.setStatus(key, statusSelect.value);
    refreshHeroActions();
  });
  host.append(statusSelect);

  const editor = el("div", "progress-editor");
  const minus = el("button");
  minus.type = "button";
  minus.setAttribute("aria-label", "Decrease episode progress");
  minus.innerHTML = icon("minus");
  const input = el("input", "input js-progress-input");
  input.type = "number";
  input.inputMode = "numeric";
  input.min = "0";
  if (total) input.max = String(total);
  input.value = String(entry.progress);
  input.setAttribute("aria-label", "Episodes watched");
  const plus = el("button");
  plus.type = "button";
  plus.setAttribute("aria-label", "Increase episode progress");
  plus.innerHTML = icon("plus");
  const totalLabel = el("span", "js-progress-total", total ? `/ ${total} eps` : "eps watched");
  editor.append(minus, input, plus, totalLabel);
  host.append(editor);

  let fill = null;
  if (total) {
    const progress = el("div", "progress");
    progress.setAttribute("aria-hidden", "true");
    fill = el("div", "progress__fill");
    fill.style.width = `${Math.min(100, Math.round((entry.progress / total) * 100))}%`;
    progress.append(fill);
    host.append(progress);
  }

  const syncProgress = () => {
    const current = watchlist.getEntry(key);
    if (!current) return;
    input.value = String(current.progress);
    if (statusSelect.value !== current.status) statusSelect.value = current.status;
    if (fill) {
      fill.style.width = `${Math.min(100, Math.round((current.progress / total) * 100))}%`;
    }
    minus.disabled = current.progress <= 0;
    plus.disabled = Boolean(total) && current.progress >= total;
  };
  minus.addEventListener("click", () => {
    const current = watchlist.getEntry(key);
    if (current) {
      watchlist.setProgress(key, current.progress - 1);
      syncProgress();
    }
  });
  plus.addEventListener("click", () => {
    const current = watchlist.getEntry(key);
    if (current) {
      watchlist.setProgress(key, current.progress + 1);
      syncProgress();
    }
  });
  input.addEventListener("change", () => {
    watchlist.setProgress(key, input.value);
    syncProgress();
  });
  syncProgress();

  const ratingRow = el("div", "rating-row");
  const stars = el("div", "stars");
  stars.setAttribute("role", "group");
  stars.setAttribute("aria-label", "Your rating, out of ten");
  const ratingLabel = el("strong", "js-rating-label", ratingText(entry.rating));
  for (let value = 1; value <= 10; value += 1) {
    const star = el("button");
    star.type = "button";
    star.classList.toggle("is-on", value <= entry.rating);
    star.setAttribute("aria-label", `Rate ${value} out of 10`);
    star.innerHTML = icon("star");
    star.addEventListener("click", () => {
      const current = watchlist.getEntry(key);
      if (!current) return;
      const next = current.rating === value ? 0 : value;
      const updated = watchlist.setRating(key, next);
      if (!updated) return;
      paintStars(stars, updated.rating);
      ratingLabel.textContent = ratingText(updated.rating);
    });
    stars.append(star);
  }
  ratingRow.append(stars, ratingLabel);
  host.append(ratingRow);

  const fav = el("button", "fav-btn");
  fav.type = "button";
  fav.classList.toggle("is-on", entry.favorite);
  fav.innerHTML = icon("heart");
  const favLabel = el("span", "", entry.favorite ? "Favourited" : "Favourite");
  fav.append(favLabel);
  fav.setAttribute("aria-pressed", String(entry.favorite));
  fav.addEventListener("click", () => {
    const updated = watchlist.toggleFavorite(key);
    if (!updated) return;
    fav.classList.toggle("is-on", updated.favorite);
    favLabel.textContent = updated.favorite ? "Favourited" : "Favourite";
    fav.setAttribute("aria-pressed", String(updated.favorite));
    refreshHeroActions();
  });
  host.append(fav);

  const actions = el("div", "watchlist-panel__row");
  const open = el("a", "panel-link", "Open watchlist");
  open.href = "watchlist.html";
  open.insertAdjacentHTML("beforeend", icon("arrowRight"));
  const remove = el("button", "btn btn--ghost btn--sm");
  remove.type = "button";
  remove.innerHTML = icon("trash");
  remove.append(el("span", "", "Remove"));
  remove.addEventListener("click", removeFromList);
  actions.append(open, remove);
  host.append(actions);
}

function removeFromList() {
  const entry = watchlist.getEntry(state.key);
  if (!entry) return;
  const removed = watchlist.remove(state.key);
  buildWatchPanel();
  refreshHeroActions();
  showToast(`Removed “${entry.title}” from your watchlist`, {
    actionLabel: "Undo",
    duration: 5000,
    onAction: () => {
      watchlist.restore(removed);
      buildWatchPanel();
      refreshHeroActions();
    },
  });
}

function toggleSave() {
  if (!state.media) return;
  const title = pickTitle(state.media.title);
  const entry = watchlist.getEntry(state.key);
  if (entry) {
    removeFromList();
    return;
  }
  watchlist.add(state.media, "planned");
  buildWatchPanel();
  refreshHeroActions();
  showToast(`Saved “${title}” to Plan to watch`, {
    actionLabel: "Open watchlist",
    onAction: () => {
      location.href = "watchlist.html";
    },
  });
}

function toggleFavorite() {
  if (!state.media) return;
  const title = pickTitle(state.media.title);
  if (!watchlist.getEntry(state.key)) watchlist.add(state.media, "planned");
  const updated = watchlist.toggleFavorite(state.key);
  if (!updated) return;
  buildWatchPanel();
  refreshHeroActions();
  showToast(updated.favorite ? `Marked “${title}” as a favourite` : `Removed “${title}” from favourites`);
}

/* --------------------------------------------------------------------------
   Modals
   -------------------------------------------------------------------------- */

function openTrailer(media, embed) {
  const title = pickTitle(media.title);
  const wrap = el("div");
  const heading = el("h2", "visually-hidden", `Trailer — ${title}`);
  heading.id = "trailer-modal-title";

  const frame = el("div", "video-frame");
  const iframe = document.createElement("iframe");
  iframe.src = `${embed}?autoplay=1&rel=0`;
  iframe.title = `Trailer for ${title}`;
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
  iframe.allowFullscreen = true;
  frame.append(iframe);

  wrap.append(heading, frame);
  openModal({ content: wrap, className: "modal--video", labelledBy: "trailer-modal-title" });
}

/* --------------------------------------------------------------------------
   MyAnimeList enrichment (optional, never blocks the page)
   -------------------------------------------------------------------------- */

async function enrich(media) {
  const data = await getJikanAnime(media.idMal);
  if (!data) return;

  if (data.score != null) {
    const score = Number(data.score);
    if (Number.isFinite(score)) {
      document.querySelectorAll(".js-mal-score").forEach((node) => {
        node.textContent = score.toFixed(2);
      });
    }
  }

  document.querySelectorAll(".js-mal-rank").forEach((node) => {
    node.textContent = data.rank ? `#${fmtNum(data.rank)}` : "—";
  });

  const rating = data.rating ? String(data.rating).split(" - ")[0].trim() : "";
  if (rating) {
    document.querySelectorAll(".js-age-rating, .js-age-badge").forEach((node) => {
      node.textContent = rating;
      node.hidden = false;
    });
  }

  const broadcastRow = document.querySelector(".js-broadcast-row");
  if (broadcastRow && data.broadcast) {
    broadcastRow.hidden = false;
    const value = document.querySelector(".js-broadcast");
    if (value) value.textContent = data.broadcast;
  }

  const producers = (data.producers || []).map((producer) => producer.name).filter(Boolean);
  const producersRow = document.querySelector(".js-producers-row");
  if (producersRow && producers.length) {
    producersRow.hidden = false;
    const value = document.querySelector(".js-producers");
    if (value) value.textContent = producers.slice(0, 4).join(", ");
  }

  const background = stripHtml(data.background || "").replace(/~!|!~/g, "").trim();
  const backgroundNode = document.querySelector(".js-background");
  if (
    backgroundNode &&
    background.length > 30 &&
    !/^No background information/i.test(background)
  ) {
    backgroundNode.textContent = background;
    backgroundNode.hidden = false;
  }
}

/* --------------------------------------------------------------------------
   Error state
   -------------------------------------------------------------------------- */

function renderError(error) {
  document.title = "Title unavailable — AniVerse";
  statusLine.textContent = "Anime details unavailable.";
  content.replaceChildren();
  heroBg.replaceChildren();
  heroInner.style.gridTemplateColumns = "1fr";
  heroInner.replaceChildren(
    emptyState({
      iconName: "alert",
      title: "This title could not be opened",
      text:
        error?.message ||
        "AniList did not answer for this title. Check your connection and try again from Explore.",
      actionLabel: "Back to Explore",
      onAction: () => {
        location.href = "explore.html";
      },
    })
  );
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

async function boot() {
  if (!animeId && !malId) {
    renderError(new ApiError("No anime was selected. Open a title from Explore or the home page.", 400));
    return;
  }

  try {
    const media = await getAnimeFull({ id: animeId, mal: malId });
    state.media = media;
    state.key = mediaKey(media);
    state.theme = applyTheme(getThemeFor(media));

    renderHero(media);
    renderLayout(media);
    initReveals();
    initSectionSpy();
    refreshCountdowns();
    statusLine.textContent = "";

    if (media.idMal) enrich(media);
  } catch (error) {
    renderError(error);
  }
}

window.addEventListener("pagehide", () => resetTheme());
window.addEventListener("pageshow", (event) => {
  if (event.persisted && state.media) applyTheme(getThemeFor(state.media));
});

boot();
