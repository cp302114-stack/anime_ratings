# AniVerse

An immersive, cinematic anime discovery platform. Dark, editorial and built to
feel different from a database clone: real anime artwork, a per-title theme
engine, live seasonal countdowns and a watchlist that lives on your device.

## Pages

| Page | What it does |
| --- | --- |
| `index.html` | Cinematic hero rotation, Continue watching, seasonal rails, trending, top rated, genres and watch-order spotlights |
| `explore.html` | Search by title, filter by genre/year/format/status/rating, sort, and browse the full catalog A–Z with pagination |
| `anime.html` | Full AniList detail: synopsis, characters (profile modals), episodes and countdowns, where to watch, relations, recommendations, watchlist panel and a franchise-aware theme |
| `watch-order.html` | Editorial watch-order guides for major franchises (release, chronological, recommended) with real entry lookup |
| `seasonal.html` | Current, next and previous season lineups with live next-episode countdowns |
| `trending.html` | Live top 10 leaderboard, all-time favourites and per-genre climbers |
| `characters.html` | Most-favourited characters, name search and profile modals with appearances and Japanese voice actors |
| `news.html` | Curated Anime News Network headlines with category filters, search and on-device bookmarks |
| `watchlist.html` | Statuses, episode progress, 0–10 ratings, favourites, stats, filters and JSON export |

## Data sources

- **AniList GraphQL** — every anime and character record, scores, popularity,
  relations, recommendations, streaming links, broadcast schedules.
- **Jikan (MyAnimeList)** — optional enrichment on the detail page. When the API
  is unreachable the MAL rows stay hidden and scores show a dash; nothing is
  invented.
- **Anime News Network** — `assets/data/news.json` holds a curated snapshot of
  real ANN headlines, summaries, artwork and links. Stories open on ANN.

No API keys are used or required. All calls are read-only public endpoints.

## Local data

Everything personal stays in `localStorage`:

- `aniverse.watchlist.v1` — statuses, progress, ratings, favourites
- `aniverse.news.saved.v1` — bookmarked headlines

The watchlist can be exported as JSON from the watchlist page.

## Running locally

Opening the HTML files directly will not work: Chrome blocks ES modules and
`file://` pages, so the app cannot start. Two equivalent options:

- **Windows, one click:** double-click `start.bat`. It starts the built-in
  server and opens Chrome at `http://localhost:8123/`.
- **Any OS:** run the bundled zero-dependency server, then open the URL it
  prints:

```bash
node serve.js        # or: npm start
```

`serve.js` accepts `PORT=8124 node serve.js` for a different port and
`node serve.js --no-open` to skip launching the browser.

## Structure

```
assets/
  css/        global tokens, components, page styles, responsive rules
  data/       curated news snapshot, watch-order guides
  images/     brand assets
  js/         ES modules — api, ui shell, theme engine, animations, page controllers
*.html        one document per route
serve.js      zero-dependency static server used by start.bat / npm start
```

## Notes

- Watch-order sequences are curated editorial guides and always resolve entries
  through AniList before rendering; missing entries are shown honestly.
- Where-to-watch links come from AniList's official external links. Availability
  is never inferred or invented.
- Motion (GSAP hero choreography, Three.js particles, reveals, tilt) is disabled
  or reduced when `prefers-reduced-motion` is set, and the particle field is
  skipped on small screens.
