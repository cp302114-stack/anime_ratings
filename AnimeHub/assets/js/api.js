/* ==========================================================================
   AniVerse — data layer
   AniList GraphQL (primary) + Jikan REST (enrichment, alphabetical browse)
   with request caching, rate limiting and graceful degradation.
   ========================================================================== */

const ANILIST_ENDPOINT = "https://graphql.anilist.co";
const JIKAN_ENDPOINT = "https://api.jikan.moe/v4";

const ANI_TTL = 1000 * 60 * 30; // 30 min
const JIKAN_TTL = 1000 * 60 * 60 * 12; // 12 h

const memory = new Map();
const inflight = new Map();

/* --------------------------------------------------------------------------
   Tiny cache helpers
   -------------------------------------------------------------------------- */

function hash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function readCache(key, ttl) {
  if (memory.has(key)) {
    const hit = memory.get(key);
    if (Date.now() - hit.t < ttl) return hit.v;
    memory.delete(key);
  }
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.t > ttl) {
      sessionStorage.removeItem(key);
      return null;
    }
    memory.set(key, parsed);
    return parsed.v;
  } catch {
    return null;
  }
}

function writeCache(key, value) {
  const entry = { t: Date.now(), v: value };
  memory.set(key, entry);
  try {
    sessionStorage.setItem(key, JSON.stringify(entry));
  } catch {
    /* storage full — memory cache still works */
  }
}

/* --------------------------------------------------------------------------
   AniList
   -------------------------------------------------------------------------- */

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function aniList(query, variables = {}, { ttl = ANI_TTL, force = false } = {}) {
  const key = "av:ani:" + hash(query + JSON.stringify(variables));
  if (!force) {
    const cached = readCache(key, ttl);
    if (cached) return cached;
    if (inflight.has(key)) return inflight.get(key);
  }

  const run = (async () => {
    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      let res;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 22000);
      try {
        res = await fetch(ANILIST_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ query, variables }),
          signal: controller.signal,
        });
      } catch (err) {
        lastError = new ApiError("Network error while reaching AniList.", 0);
        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
        continue;
      } finally {
        clearTimeout(timeout);
      }

      if (res.status === 429) {
        lastError = new ApiError("AniList rate limit reached.", 429);
        await new Promise((r) => setTimeout(r, 1600 * (attempt + 1)));
        continue;
      }

      let json = null;
      try {
        json = await res.json();
      } catch {
        lastError = new ApiError("AniList returned an unreadable response.", res.status);
        continue;
      }

      if (json.errors?.length) {
        if (res.status >= 500) {
          lastError = new ApiError("AniList is temporarily unavailable.", res.status);
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
          continue;
        }
        throw new ApiError(json.errors[0].message || "AniList query failed.", res.status);
      }
      if (!res.ok || !json.data) {
        lastError = new ApiError(`AniList request failed (${res.status}).`, res.status);
        if (res.status >= 500) {
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
          continue;
        }
        throw lastError;
      }

      writeCache(key, json.data);
      return json.data;
    }
    throw lastError || new ApiError("Unable to reach AniList.", 0);
  })();

  inflight.set(key, run);
  try {
    return await run;
  } finally {
    inflight.delete(key);
  }
}

/* --------------------------------------------------------------------------
   Jikan (rate-limited queue: ~1 request / 800ms)
   -------------------------------------------------------------------------- */

let jikanQueue = Promise.resolve();
let lastJikanStart = 0;

export function jikan(path, { ttl = JIKAN_TTL, force = false } = {}) {
  const key = "av:jikan:" + hash(path);
  if (!force) {
    const cached = readCache(key, ttl);
    if (cached) return Promise.resolve(cached);
    if (inflight.has(key)) return inflight.get(key);
  }

  const run = jikanQueue.then(async () => {
    const wait = Math.max(0, 800 - (Date.now() - lastJikanStart));
    if (wait) await new Promise((r) => setTimeout(r, wait));
    lastJikanStart = Date.now();

    for (let attempt = 0; attempt < 2; attempt++) {
      let res;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      try {
        res = await fetch(JIKAN_ENDPOINT + path, {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
      } catch (err) {
        if (err?.name === "AbortError") {
          throw new ApiError("MyAnimeList timed out. The alphabetical index needs it — try again shortly.", 0);
        }
        if (attempt === 1) {
          throw new ApiError("Network error while reaching MyAnimeList data.", 0);
        }
        await new Promise((r) => setTimeout(r, 900));
        continue;
      } finally {
        clearTimeout(timeout);
      }
      if (res.status === 429) {
        if (attempt === 1) throw new ApiError("MyAnimeList rate limit reached.", 429);
        await new Promise((r) => setTimeout(r, 1400));
        continue;
      }
      if (!res.ok) throw new ApiError(`MyAnimeList request failed (${res.status}).`, res.status);
      const json = await res.json();
      writeCache(key, json);
      return json;
    }
    throw new ApiError("MyAnimeList data is unavailable.", 0);
  });

  jikanQueue = run.catch(() => {});
  inflight.set(key, run);
  return run.finally(() => inflight.delete(key));
}

/* --------------------------------------------------------------------------
   Shared GraphQL selections
   -------------------------------------------------------------------------- */

export const CARD = `
  id
  idMal
  title { romaji english native }
  coverImage { extraLarge large color }
  format
  status
  episodes
  seasonYear
  averageScore
  popularity
  isAdult
`;

export const CARD_AIRING = `${CARD}
  nextAiringEpisode { episode airingAt timeUntilAiring }
`;

const HERO = `
  ${CARD}
  bannerImage
  genres
  description(asHtml: false)
  trailer { id site }
`;

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */

export function pickTitle(t) {
  if (!t) return "Untitled";
  return t.english || t.romaji || t.native || "Untitled";
}

export function mediaKey(m) {
  return m?.id ? `a${m.id}` : m?.idMal ? `m${m.idMal}` : `x${Math.random()}`;
}

export function detailHref(m) {
  if (m?.id) return `anime.html?id=${m.id}`;
  if (m?.idMal) return `anime.html?mal=${m.idMal}`;
  return "explore.html";
}

export function stripHtml(html) {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(String(html), "text/html");
  doc.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  doc.querySelectorAll("p,div,li").forEach((el) => el.append("\n"));
  let text = doc.body.textContent || "";
  return text
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/<[^>]+>/g, "")
    .trim();
}

export function truncate(text, max = 340) {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), cut.lastIndexOf(".", max - 30))) + "…";
}

export function fmtScore(score10) {
  if (score10 == null) return "—";
  return Number(score10).toFixed(1);
}

export function aniScoreTo10(avg) {
  if (avg == null) return null;
  return avg / 10;
}

export function fmtNum(n) {
  if (n == null || Number.isNaN(n)) return "—";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(n >= 10_000 ? 0 : 1) + "K";
  return String(n);
}

export function fmtFormat(format) {
  if (!format) return "—";
  const map = {
    TV: "TV",
    TV_SHORT: "TV Short",
    MOVIE: "Movie",
    SPECIAL: "Special",
    OVA: "OVA",
    ONA: "ONA",
    MUSIC: "Music",
  };
  return map[format] || format.toLowerCase().replace(/_/g, " ");
}

export function fmtStatus(status) {
  if (!status) return "Unknown";
  return (
    {
      RELEASING: "Airing",
      FINISHED: "Finished",
      NOT_YET_RELEASED: "Upcoming",
      CANCELLED: "Cancelled",
      HIATUS: "Hiatus",
    }[status] || status
  );
}

export function fmtDate(date) {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : null;
  if (!d || Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(d);
}

export function fmtLongDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(d);
}

function fuzzyDateToString(date) {
  if (!date) return null;
  const parts = [date.year, date.month, date.day].filter((part) => part != null);
  if (!parts.length) return null;
  if (date.day) return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
  if (date.month) return `${date.year}-${String(date.month).padStart(2, "0")}`;
  return String(date.year);
}

export function formatAired(startDate, endDate) {
  const start = fuzzyDateToString(startDate);
  const end = fuzzyDateToString(endDate);
  if (!start) return "—";
  if (!end || start === end) return start;
  return `${start} → ${end}`;
}

export function getSeason(date = new Date()) {
  const m = date.getMonth() + 1;
  const year = date.getFullYear();
  if (m >= 10) return { season: "FALL", year, label: `Fall ${year}`, short: "Fall" };
  if (m >= 7) return { season: "SUMMER", year, label: `Summer ${year}`, short: "Summer" };
  if (m >= 4) return { season: "SPRING", year, label: `Spring ${year}`, short: "Spring" };
  return { season: "WINTER", year, label: `Winter ${year}`, short: "Winter" };
}

export function shiftSeason({ season, year }, offset = 1) {
  const order = ["WINTER", "SPRING", "SUMMER", "FALL"];
  let idx = order.indexOf(season) + offset;
  let y = year;
  while (idx > 3) {
    idx -= 4;
    y += 1;
  }
  while (idx < 0) {
    idx += 4;
    y -= 1;
  }
  const se = order[idx];
  const label = se.charAt(0) + se.slice(1).toLowerCase() + " " + y;
  return { season: se, year: y, label, short: se.charAt(0) + se.slice(1).toLowerCase() };
}

export function countdown(seconds) {
  if (seconds == null || seconds <= 0) return "airing now";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

/* Small inline SVG placeholder used when artwork fails to load */
export const IMG_FALLBACK =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#17171d"/><stop offset="1" stop-color="#0a0a0d"/></linearGradient></defs><rect width="300" height="450" fill="url(#g)"/><path d="M150 190l44 74h-88z" fill="none" stroke="#3a3a44" stroke-width="6" stroke-linejoin="round"/><circle cx="150" cy="150" r="26" fill="none" stroke="#3a3a44" stroke-width="6"/><text x="150" y="330" text-anchor="middle" fill="#57575f" font-family="monospace" font-size="14" letter-spacing="4">ARTWORK</text><text x="150" y="352" text-anchor="middle" fill="#46464e" font-family="monospace" font-size="11" letter-spacing="4">UNAVAILABLE</text></svg>`
  );

/* --------------------------------------------------------------------------
   Home data — one request for every rail
   -------------------------------------------------------------------------- */

export async function getHomeData() {
  const { season, year } = getSeason();

  const query = `
    query Home($season: MediaSeason!, $year: Int!) {
      hero: Page(page: 1, perPage: 4) {
        media(id_in: [154587, 151807, 113415, 16498], type: ANIME) { ${HERO} }
      }
      trending: Page(page: 1, perPage: 16) {
        media(sort: TRENDING_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      top: Page(page: 1, perPage: 16) {
        media(sort: SCORE_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      season: Page(page: 1, perPage: 16) {
        media(season: $season, seasonYear: $year, sort: POPULARITY_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      upcoming: Page(page: 1, perPage: 16) {
        media(status: NOT_YET_RELEASED, sort: POPULARITY_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      movies: Page(page: 1, perPage: 16) {
        media(format: MOVIE, sort: POPULARITY_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      recent: Page(page: 1, perPage: 16) {
        media(status: FINISHED, sort: END_DATE_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      hidden: Page(page: 1, perPage: 16) {
        media(sort: SCORE_DESC, averageScore_greater: 80, popularity_lesser: 60000, type: ANIME, isAdult: false) { ${CARD} }
      }
    }
  `;

  const data = await aniList(query, { season, year });
  const heroIds = [154587, 151807, 113415, 16498];
  const hero = heroIds
    .map((id) => data.hero.media.find((m) => m.id === id))
    .filter(Boolean);

  return {
    season,
    year,
    hero,
    rails: {
      trending: data.trending.media,
      top: data.top.media,
      season: data.season.media,
      upcoming: data.upcoming.media,
      movies: data.movies.media,
      recent: data.recent.media,
      hidden: data.hidden.media,
    },
  };
}

/* --------------------------------------------------------------------------
   Explore / search
   -------------------------------------------------------------------------- */

const SORT_MAP = {
  relevance: "SEARCH_MATCH",
  trending: "TRENDING_DESC",
  popular: "POPULARITY_DESC",
  score: "SCORE_DESC",
  newest: "START_DATE_DESC",
  oldest: "START_DATE_ASC",
  title: "TITLE_ROMAJI",
};

export async function searchAnime({
  page = 1,
  perPage = 30,
  q = "",
  genres = [],
  year = null,
  format = null,
  status = null,
  minScore = null,
  sort = "trending",
} = {}) {
  const query = `
    query Explore($page: Int, $perPage: Int, $search: String, $genres: [String], $year: Int,
                  $format: MediaFormat, $status: MediaStatus, $minScore: Int, $sort: [MediaSort]) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { currentPage hasNextPage total }
        media(type: ANIME, isAdult: false, search: $search, genre_in: $genres,
              seasonYear: $year, format: $format, status: $status, averageScore_greater: $minScore,
              sort: $sort) { ${CARD} }
      }
    }
  `;
  const variables = {
    page,
    perPage,
    search: q || undefined,
    genres: genres.length ? genres : undefined,
    year: year || undefined,
    format: format || undefined,
    status: status || undefined,
    minScore: minScore || undefined,
    sort: [SORT_MAP[sort] || "POPULARITY_DESC"],
  };
  if (q && sort === "trending") variables.sort = ["SEARCH_MATCH"];

  const data = await aniList(query, variables);
  return {
    items: data.Page.media.filter((m) => m.id),
    pageInfo: data.Page.pageInfo,
  };
}

export async function browseLetter(letter, page = 1) {
  const safe = encodeURIComponent(letter.toUpperCase());
  const json = await jikan(`/anime?letter=${safe}&page=${page}&limit=24&order_by=title&sort=asc&sfw=true`);
  const items = (json.data || []).map((a) => ({
    id: null,
    idMal: a.mal_id,
    title: {
      romaji: a.title,
      english: a.title_english || a.title,
      native: a.title_japanese,
    },
    coverImage: {
      extraLarge: a.images?.webp?.large_image_url || a.images?.jpg?.large_image_url,
      large: a.images?.webp?.image_url || a.images?.jpg?.image_url,
    },
    format: a.type ? a.type.toUpperCase() : null,
    status:
      a.status === "Currently Airing"
        ? "RELEASING"
        : a.status === "Finished Airing"
          ? "FINISHED"
          : a.status === "Not yet aired"
            ? "NOT_YET_RELEASED"
            : null,
    episodes: a.episodes,
    seasonYear: a.year,
    averageScore: a.score ? Math.round(a.score * 10) : null,
    malScore: a.score,
    popularity: a.members,
    isJikan: true,
  }));
  return {
    items,
    pageInfo: {
      currentPage: page,
      hasNextPage: json.pagination?.has_next_page ?? false,
      total: json.pagination?.items?.total ?? items.length,
    },
  };
}

/* --------------------------------------------------------------------------
   Seasonal
   -------------------------------------------------------------------------- */

export async function getSeasonal(season, year, { page = 1, perPage = 30, sort = "POPULARITY_DESC" } = {}) {
  const query = `
    query Season($season: MediaSeason!, $year: Int!, $page: Int, $perPage: Int, $sort: [MediaSort]) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { currentPage hasNextPage total }
        media(season: $season, seasonYear: $year, type: ANIME, isAdult: false, sort: $sort) { ${CARD_AIRING} }
      }
    }
  `;
  const data = await aniList(query, { season, year, page, perPage, sort: [sort] });
  return { items: data.Page.media, pageInfo: data.Page.pageInfo };
}

/* --------------------------------------------------------------------------
   Trending
   -------------------------------------------------------------------------- */

export async function getTrendingPage() {
  const query = `
    query Trending {
      top: Page(page: 1, perPage: 10) {
        media(sort: TRENDING_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      favs: Page(page: 1, perPage: 12) {
        media(sort: FAVOURITES_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      action: Page(page: 1, perPage: 8) {
        media(genre_in: ["Action"], sort: TRENDING_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      romance: Page(page: 1, perPage: 8) {
        media(genre_in: ["Romance"], sort: TRENDING_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      comedy: Page(page: 1, perPage: 8) {
        media(genre_in: ["Comedy"], sort: TRENDING_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
      fantasy: Page(page: 1, perPage: 8) {
        media(genre_in: ["Fantasy"], sort: TRENDING_DESC, type: ANIME, isAdult: false) { ${CARD} }
      }
    }
  `;
  const data = await aniList(query);
  return {
    top: data.top.media,
    favourites: data.favs.media,
    genres: {
      Action: data.action.media,
      Romance: data.romance.media,
      Comedy: data.comedy.media,
      Fantasy: data.fantasy.media,
    },
  };
}

/* --------------------------------------------------------------------------
   Anime detail
   -------------------------------------------------------------------------- */

const DETAIL_QUERY = `
  query Media($id: Int, $mal: Int) {
    Media(id: $id, idMal: $mal, type: ANIME) {
      id
      idMal
      title { romaji english native }
      description(asHtml: false)
      coverImage { extraLarge large color }
      bannerImage
      format
      status
      episodes
      duration
      season
      seasonYear
      startDate { year month day }
      endDate { year month day }
      averageScore
      meanScore
      popularity
      favourites
      genres
      synonyms
      source
      countryOfOrigin
      isAdult
      studios(isMain: true) { nodes { id name } }
      trailer { id site }
      externalLinks { id url site type language color }
      streamingEpisodes { title thumbnail url site }
      nextAiringEpisode { episode airingAt timeUntilAiring }
      characters(page: 1, perPage: 15, sort: [ROLE, RELEVANCE, ID]) {
        edges { role node { id name { full native } image { large } } }
      }
      relations {
        edges { relationType node { ${CARD} } }
      }
      recommendations(page: 1, perPage: 12, sort: RATING_DESC) {
        nodes { rating mediaRecommendation { ${CARD} } }
      }
    }
  }
`;

export async function getAnimeFull({ id = null, mal = null }) {
  if (!id && !mal) throw new ApiError("No anime id supplied.", 400);
  const variables = id ? { id } : { mal };
  let data;
  try {
    data = await aniList(DETAIL_QUERY, variables);
  } catch (err) {
    if (err instanceof ApiError && /not found/i.test(err.message)) {
      throw new ApiError("This anime could not be found in the AniList database.", 404);
    }
    throw err;
  }
  if (!data.Media) throw new ApiError("This anime could not be found in the AniList database.", 404);
  return data.Media;
}

export async function getJikanAnime(malId) {
  try {
    const json = await jikan(`/anime/${malId}/full`);
    return json.data || null;
  } catch {
    return null;
  }
}

export async function getCharacter(id) {
  const query = `
    query Character($id: Int!) {
      Character(id: $id) {
        id
        name { full native alternative }
        image { large }
        favourites
        description(asHtml: false)
        media(page: 1, perPage: 9, sort: POPULARITY_DESC) {
          edges {
            node { id title { romaji english } coverImage { large } format seasonYear }
            voiceActors(language: JAPANESE) { id name { full } image { large } }
          }
        }
      }
    }
  `;
  const data = await aniList(query, { id });
  return data.Character;
}

export async function getTopCharacters({ page = 1, q = "", perPage = 30 } = {}) {
  const query = `
    query Characters($page: Int, $search: String, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { currentPage hasNextPage total }
        characters(search: $search, sort: FAVOURITES_DESC) {
          id
          name { full native }
          image { large }
          favourites
        }
      }
    }
  `;
  const data = await aniList(query, { page, search: q || undefined, perPage });
  return { items: data.Page.characters, pageInfo: data.Page.pageInfo };
}

/* --------------------------------------------------------------------------
   Watch order — batch lookup
   -------------------------------------------------------------------------- */

export async function getMediaByIds(ids) {
  const valid = [...new Set(ids.filter(Boolean))];
  if (!valid.length) return new Map();
  const query = `
    query Order($ids: [Int]) {
      Page(page: 1, perPage: 50) {
        media(id_in: $ids, type: ANIME) { ${CARD} bannerImage }
      }
    }
  `;
  const data = await aniList(query, { ids: valid });
  const map = new Map();
  data.Page.media.forEach((m) => map.set(m.id, m));
  if (data.Page.media.length < valid.length) {
    const rest = valid.filter((id) => !map.has(id));
    if (rest.length) {
      const more = await aniList(query, { ids: rest });
      more.Page.media.forEach((m) => map.set(m.id, m));
    }
  }
  return map;
}

/* --------------------------------------------------------------------------
   News
   -------------------------------------------------------------------------- */

let newsPromise = null;
export function getNews() {
  if (!newsPromise) {
    newsPromise = fetch("assets/data/news.json")
      .then((res) => {
        if (!res.ok) throw new Error("News data could not be loaded.");
        return res.json();
      })
      .catch((err) => {
        newsPromise = null;
        throw err;
      });
  }
  return newsPromise;
}
