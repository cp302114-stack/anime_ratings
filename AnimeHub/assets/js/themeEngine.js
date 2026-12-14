/* ==========================================================================
   AniVerse — Dynamic Theme Engine
   Each franchise carries its own visual identity: accent pair, ambient light,
   particle color and mood. Unknown anime receive a genre-derived fallback.
   ========================================================================== */

const THEMES = {
  default: {
    id: "default",
    label: "AniVerse Signature",
    mood: "Signature",
    accent: "#8b5cf6",
    accent2: "#22d3ee",
    glow: "rgba(139, 92, 246, 0.32)",
    themeA: "rgba(139, 92, 246, 0.17)",
    themeB: "rgba(34, 211, 238, 0.10)",
    particle: "#a78bfa",
    heroFilter: "blur(2px) saturate(1.05)",
    blurb: "The default universe palette — electric violet meeting cold cyan.",
  },
  frieren: {
    id: "frieren",
    label: "Frieren — Sage & Gold",
    mood: "Quiet eternity",
    accent: "#10b981",
    accent2: "#fcd34d",
    glow: "rgba(16, 185, 129, 0.34)",
    themeA: "rgba(16, 185, 129, 0.16)",
    themeB: "rgba(252, 211, 77, 0.09)",
    particle: "#6ee7b7",
    heroFilter: "blur(2px) saturate(1.12) hue-rotate(-8deg)",
    blurb: "Emerald meadows and late-summer gold, lit like a memory that outlives its heroes.",
  },
  solo: {
    id: "solo",
    label: "Solo Leveling — Shadow Monarch",
    mood: "Shadow & voltage",
    accent: "#2563eb",
    accent2: "#7dd3fc",
    glow: "rgba(37, 99, 235, 0.4)",
    themeA: "rgba(30, 64, 175, 0.22)",
    themeB: "rgba(125, 211, 252, 0.10)",
    particle: "#93c5fd",
    heroFilter: "blur(2px) saturate(1.15) contrast(1.08)",
    blurb: "Black-ice atmosphere with electric blue arcs — the system window is open.",
  },
  jjk: {
    id: "jjk",
    label: "Jujutsu Kaisen — Cursed Energy",
    mood: "Cursed current",
    accent: "#7c3aed",
    accent2: "#c4b5fd",
    glow: "rgba(124, 58, 237, 0.42)",
    themeA: "rgba(88, 28, 135, 0.22)",
    themeB: "rgba(196, 181, 253, 0.09)",
    particle: "#a78bfa",
    heroFilter: "blur(2px) saturate(1.18) contrast(1.05)",
    blurb: "Deep purple static crawling at the edges of the frame — don't let it touch you.",
  },
  aot: {
    id: "aot",
    label: "Attack on Titan — Wall & Ember",
    mood: "Military noir",
    accent: "#b91c1c",
    accent2: "#fca5a5",
    glow: "rgba(185, 28, 28, 0.38)",
    themeA: "rgba(120, 20, 20, 0.20)",
    themeB: "rgba(120, 120, 135, 0.09)",
    particle: "#f87171",
    heroFilter: "blur(2px) saturate(0.82) contrast(1.08)",
    blurb: "Ash-grey walls and dried blood, scored by the low hum of titan footsteps.",
  },
  onepiece: {
    id: "onepiece",
    label: "One Piece — Grand Line",
    mood: "Open ocean",
    accent: "#1d4ed8",
    accent2: "#fbbf24",
    glow: "rgba(29, 78, 216, 0.4)",
    themeA: "rgba(30, 64, 175, 0.2)",
    themeB: "rgba(251, 191, 36, 0.10)",
    particle: "#fbbf24",
    heroFilter: "blur(2px) saturate(1.2) contrast(1.03)",
    blurb: "Deep-sea blue under a pirate sun — salt, gold and impossible horizons.",
  },
  naruto: {
    id: "naruto",
    label: "Naruto — Chakra & Fire",
    mood: "Will of fire",
    accent: "#ea580c",
    accent2: "#fbbf24",
    glow: "rgba(234, 88, 12, 0.38)",
    themeA: "rgba(154, 52, 18, 0.2)",
    themeB: "rgba(251, 191, 36, 0.1)",
    particle: "#fb923c",
    heroFilter: "blur(2px) saturate(1.2)",
    blurb: "Ember orange against ink black, with chakra spiralling through the dark.",
  },
  demonslayer: {
    id: "demonslayer",
    label: "Demon Slayer — Breathing Forms",
    mood: "Crimson night",
    accent: "#dc2626",
    accent2: "#5eead4",
    glow: "rgba(220, 38, 38, 0.36)",
    themeA: "rgba(153, 27, 27, 0.2)",
    themeB: "rgba(94, 234, 212, 0.08)",
    particle: "#f87171",
    heroFilter: "blur(2px) saturate(1.18) contrast(1.06)",
    blurb: "Crimson flame cuts across cool night air — one breath, one blade.",
  },
  chainsaw: {
    id: "chainsaw",
    label: "Chainsaw Man — Devil's Color",
    mood: "Blood & rust",
    accent: "#dc2626",
    accent2: "#fbbf24",
    glow: "rgba(220, 38, 38, 0.34)",
    themeA: "rgba(127, 29, 29, 0.2)",
    themeB: "rgba(251, 191, 36, 0.08)",
    particle: "#fca5a5",
    heroFilter: "blur(2px) saturate(1.25) contrast(1.08)",
    blurb: "Rust-red grit and sodium light — public safety's ugliest shade of heroism.",
  },
  deathnote: {
    id: "deathnote",
    label: "Death Note — Ink & Silence",
    mood: "Mortality",
    accent: "#64748b",
    accent2: "#e2e8f0",
    glow: "rgba(100, 116, 139, 0.34)",
    themeA: "rgba(51, 65, 85, 0.2)",
    themeB: "rgba(226, 232, 240, 0.06)",
    particle: "#e2e8f0",
    heroFilter: "blur(2px) saturate(0.55) contrast(1.15)",
    blurb: "Absence of color, abundance of judgment — a page turning in an empty room.",
  },
  fmab: {
    id: "fmab",
    label: "Fullmetal Alchemist — Transmutation",
    mood: "Alchemy",
    accent: "#b45309",
    accent2: "#fcd34d",
    glow: "rgba(180, 83, 9, 0.35)",
    themeA: "rgba(120, 53, 15, 0.2)",
    themeB: "rgba(252, 211, 77, 0.09)",
    particle: "#f59e0b",
    heroFilter: "blur(2px) saturate(1.1)",
    blurb: "Brass and chalk dust — every exchange must be paid in equal weight.",
  },
  steinsgate: {
    id: "steinsgate",
    label: "Steins;Gate — Worldline",
    mood: "Divergence",
    accent: "#0e7490",
    accent2: "#67e8f9",
    glow: "rgba(14, 116, 144, 0.4)",
    themeA: "rgba(8, 90, 110, 0.2)",
    themeB: "rgba(103, 232, 249, 0.09)",
    particle: "#22d3ee",
    heroFilter: "blur(2px) saturate(1.1)",
    blurb: "Cathode-ray cyan and CRT static — the worldline shifts by a fraction of a percent.",
  },
  mob: {
    id: "mob",
    label: "Mob Psycho 100 — Overflow",
    mood: "Psychic static",
    accent: "#06b6d4",
    accent2: "#a5f3fc",
    glow: "rgba(6, 182, 212, 0.38)",
    themeA: "rgba(8, 145, 178, 0.2)",
    themeB: "rgba(165, 243, 252, 0.08)",
    particle: "#67e8f9",
    heroFilter: "blur(2px) saturate(1.2)",
    blurb: "Cool psychic pressure under a flat suburban sky, rising past 100%.",
  },
  spyfamily: {
    id: "spyfamily",
    label: "Spy × Family — Rose Ops",
    mood: "Elegant chaos",
    accent: "#e11d48",
    accent2: "#f9a8d4",
    glow: "rgba(225, 29, 72, 0.35)",
    themeA: "rgba(159, 18, 57, 0.18)",
    themeB: "rgba(249, 168, 212, 0.08)",
    particle: "#fda4af",
    heroFilter: "blur(2px) saturate(1.14)",
    blurb: "Rose velour and warm windows — a fake family doing real work.",
  },
  vinland: {
    id: "vinland",
    label: "Vinland Saga — Cold North",
    mood: "Winter saga",
    accent: "#92400e",
    accent2: "#fde68a",
    glow: "rgba(146, 64, 14, 0.32)",
    themeA: "rgba(120, 53, 15, 0.18)",
    themeB: "rgba(253, 230, 138, 0.07)",
    particle: "#d6d3d1",
    heroFilter: "blur(2px) saturate(0.75) contrast(1.05)",
    blurb: "Frosted iron and low amber fire — a story with no enemies to hate.",
  },
  cyberpunk: {
    id: "cyberpunk",
    label: "Cyberpunk: Edgerunners — Night City",
    mood: "Neon burnout",
    accent: "#facc15",
    accent2: "#22d3ee",
    glow: "rgba(250, 204, 21, 0.3)",
    themeA: "rgba(133, 100, 4, 0.16)",
    themeB: "rgba(34, 211, 238, 0.1)",
    particle: "#fde047",
    heroFilter: "blur(2px) saturate(1.3) contrast(1.05)",
    blurb: "Toxic yellow signage over wet asphalt — burn bright, burn fast.",
  },
  opm: {
    id: "opm",
    label: "One Punch Man — Hero Yellow",
    mood: "Overkill",
    accent: "#eab308",
    accent2: "#fef08a",
    glow: "rgba(234, 179, 8, 0.32)",
    themeA: "rgba(161, 98, 7, 0.18)",
    themeB: "rgba(254, 240, 138, 0.08)",
    particle: "#fde047",
    heroFilter: "blur(2px) saturate(1.2)",
    blurb: "Cape yellow on a bored white mask — the problem with invincibility.",
  },
  bleach: {
    id: "bleach",
    label: "Bleach — Soul Reaper",
    mood: "Spirit pressure",
    accent: "#f97316",
    accent2: "#fdba74",
    glow: "rgba(249, 115, 22, 0.34)",
    themeA: "rgba(154, 52, 18, 0.18)",
    themeB: "rgba(253, 186, 116, 0.07)",
    particle: "#fdba74",
    heroFilter: "blur(2px) saturate(1.15)",
    blurb: "Orange reiatsu cutting through black robes and moonlit rooftops.",
  },
  mha: {
    id: "mha",
    label: "My Hero Academia — Plus Ultra",
    mood: "Heroic pop",
    accent: "#16a34a",
    accent2: "#fde047",
    glow: "rgba(22, 163, 74, 0.34)",
    themeA: "rgba(21, 128, 61, 0.18)",
    themeB: "rgba(253, 224, 71, 0.08)",
    particle: "#86efac",
    heroFilter: "blur(2px) saturate(1.22)",
    blurb: "Emerald and gold — school uniforms, broken bones, and unreasonable optimism.",
  },
  fate: {
    id: "fate",
    label: "Fate — Command Seal",
    mood: "Grail war",
    accent: "#c02942",
    accent2: "#e5c07b",
    glow: "rgba(192, 41, 66, 0.36)",
    themeA: "rgba(110, 18, 34, 0.2)",
    themeB: "rgba(229, 192, 123, 0.08)",
    particle: "#f27a8a",
    heroFilter: "blur(2px) saturate(1.06) contrast(1.06)",
    blurb: "Crimson command seals and old gold — seven masters, one wish, no clean victory.",
  },
  monogatari: {
    id: "monogatari",
    label: "Monogatari — Oddity",
    mood: "Neon dialogue",
    accent: "#c026d3",
    accent2: "#f0abfc",
    glow: "rgba(192, 38, 211, 0.36)",
    themeA: "rgba(112, 26, 117, 0.2)",
    themeB: "rgba(240, 171, 252, 0.08)",
    particle: "#e879f9",
    heroFilter: "blur(2px) saturate(1.12) contrast(1.04)",
    blurb: "Crimson typography, empty streets and conversations that bend the space around them.",
  },
  railgun: {
    id: "railgun",
    label: "Railgun — Electric Blue",
    mood: "Level 5",
    accent: "#0ea5e9",
    accent2: "#fde047",
    glow: "rgba(14, 165, 233, 0.38)",
    themeA: "rgba(3, 105, 161, 0.2)",
    themeB: "rgba(253, 224, 71, 0.08)",
    particle: "#7dd3fc",
    heroFilter: "blur(2px) saturate(1.15) contrast(1.04)",
    blurb: "Academy City blue with a yellow spark at the fingertip — one coin, one rail.",
  },
  kara: {
    id: "kara",
    label: "Garden of Sinners — Boundary",
    mood: "Blue hour",
    accent: "#6366f1",
    accent2: "#c7d2fe",
    glow: "rgba(99, 102, 241, 0.36)",
    themeA: "rgba(49, 46, 129, 0.2)",
    themeB: "rgba(199, 210, 254, 0.07)",
    particle: "#a5b4fc",
    heroFilter: "blur(2px) saturate(0.88) contrast(1.1)",
    blurb: "Midnight indigo and silver — a city seen through a slit in the world.",
  },
  eva: {
    id: "eva",
    label: "Evangelion — Impact",
    mood: "Apocalyptic",
    accent: "#7c3aed",
    accent2: "#4ade80",
    glow: "rgba(124, 58, 237, 0.42)",
    themeA: "rgba(76, 29, 149, 0.22)",
    themeB: "rgba(74, 222, 128, 0.08)",
    particle: "#c084fc",
    heroFilter: "blur(2px) saturate(1.1) contrast(1.08)",
    blurb: "EVA-01 violet crossed by terminal-dogma green — the end is never far away.",
  },
};

/* Match table — AniList IDs and MyAnimeList IDs */
const ID_MAP = {
  154587: "frieren",
  52991: "frieren",
  151807: "solo",
  52299: "solo",
  113415: "jjk",
  40748: "jjk",
  16498: "aot",
  21: "onepiece",
  20: "naruto",
  101922: "demonslayer",
  38000: "demonslayer",
  127230: "chainsaw",
  44511: "chainsaw",
  1535: "deathnote",
  5114: "fmab",
  9253: "steinsgate",
  21507: "mob",
  140960: "spyfamily",
  101348: "vinland",
  120377: "cyberpunk",
  21087: "opm",
  269: "bleach",
  21459: "mha",
  10087: "fate",
  19603: "fate",
  356: "fate",
  21719: "fate",
  5081: "monogatari",
  17074: "monogatari",
  11597: "monogatari",
  173533: "monogatari",
  6213: "railgun",
  4654: "railgun",
  16049: "railgun",
  104462: "railgun",
  2593: "kara",
  3782: "kara",
  6954: "kara",
  30: "eva",
  32: "eva",
  2759: "eva",
  1735: "naruto",
  97938: "naruto",
  110277: "aot",
  131573: "jjk",
  145064: "jjk",
};

const GENRE_FALLBACK = [
  { genres: ["Horror", "Thriller"], theme: "aot" },
  { genres: ["Romance"], theme: "spyfamily" },
  { genres: ["Sci-Fi", "Mecha"], theme: "steinsgate" },
  { genres: ["Mystery", "Psychological"], theme: "deathnote" },
  { genres: ["Fantasy", "Adventure"], theme: "frieren" },
  { genres: ["Action"], theme: "jjk" },
  { genres: ["Comedy"], theme: "opm" },
  { genres: ["Slice of Life"], theme: "vinland" },
  { genres: ["Sports"], theme: "mha" },
  { genres: ["Supernatural"], theme: "demonslayer" },
  { genres: ["Music"], theme: "spyfamily" },
  { genres: ["Drama"], theme: "fmab" },
];

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function withRgb(theme) {
  const [ar, ag, ab] = hexToRgb(theme.accent);
  const [br, bg, bb] = hexToRgb(theme.accent2);
  return {
    ...theme,
    accentRgb: `${ar}, ${ag}, ${ab}`,
    accent2Rgb: `${br}, ${bg}, ${bb}`,
    swatches: [theme.accent, theme.accent2, theme.particle],
  };
}

/**
 * Resolve the theme for a media object. Matches by AniList ID first, then MAL ID,
 * otherwise derives an associative palette from genres.
 */
export function getThemeFor(media = {}) {
  const key = ID_MAP[media.id] || ID_MAP[media.idMal];
  if (key && THEMES[key]) {
    return { ...withRgb(THEMES[key]), matched: true };
  }

  const genres = Array.isArray(media.genres) ? media.genres : [];
  let fallbackId = "default";
  for (const entry of GENRE_FALLBACK) {
    if (entry.genres.some((g) => genres.includes(g))) {
      fallbackId = entry.theme;
      break;
    }
  }
  if (fallbackId === "default") {
    const signatureKeys = ["solo", "jjk", "frieren", "steinsgate", "mob", "cyberpunk", "vinland", "fmab"];
    const seed = String(media.id || media.idMal || media.title?.romaji || "x")
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    fallbackId = signatureKeys[seed % signatureKeys.length];
  }

  const base = THEMES[fallbackId];
  return {
    ...withRgb(base),
    matched: false,
    label: `${base.label} · adapted`,
    mood: base.mood,
    blurb:
      "No franchise theme is registered for this title, so AniVerse adapted a palette from its genres. Readability stays tuned for this page.",
  };
}

/** Apply a theme globally (CSS custom properties on <html>). */
export function applyTheme(theme) {
  const root = document.documentElement;
  const t = withRgb(theme);
  root.style.setProperty("--accent", t.accent);
  root.style.setProperty("--accent-2", t.accent2);
  root.style.setProperty("--accent-rgb", t.accentRgb);
  root.style.setProperty("--accent-2-rgb", t.accent2Rgb);
  root.style.setProperty("--glow", t.glow);
  root.style.setProperty("--theme-a", t.themeA);
  root.style.setProperty("--theme-b", t.themeB);
  root.style.setProperty("--particle", t.particle);
  root.style.setProperty("--hero-filter", t.heroFilter || "blur(2px) saturate(1.05)");
  document.body?.classList.add("has-theme");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", "#000000");
  window.dispatchEvent(new CustomEvent("aniverse:theme", { detail: t }));
  return t;
}

export function resetTheme() {
  return applyTheme(THEMES.default);
}

export function defaultTheme() {
  return withRgb(THEMES.default);
}

export function themeById(id) {
  return THEMES[id] ? withRgb(THEMES[id]) : null;
}

export const THEME_IDS = Object.keys(THEMES);
