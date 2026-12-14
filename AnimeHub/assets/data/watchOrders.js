/* ==========================================================================
   AniVerse — curated watch orders
   Every sequence below is derived from AniList relation data and the
   franchises' actual release history. Community "recommended" orders are
   labelled as fan guidance, never as official chronology.
   ========================================================================== */

export const FRANCHISES = [
  {
    id: "attack-on-titan",
    themeKey: "aot",
    name: "Attack on Titan",
    rootId: 16498,
    kicker: "Dark fantasy · 2013 – 2023",
    summary:
      "One continuous story across four TV seasons and three finale specials. The OVAs are side stories — useful context, never required.",
    modes: [
      {
        key: "recommended",
        label: "Recommended",
        summary:
          "Straight through the main story. This is both the release order and the order most fans recommend for a first watch.",
        steps: [
          { id: 16498, note: "Season 1. The OVA “Ilse's Notebook” adds manga-side context but is optional." },
          { id: 20958, note: "Season 2 — 12 episodes, immediately after season 1." },
          { id: 99147, note: "Season 3 Part 1, the political arc that reframes the series." },
          { id: 104578, note: "Season 3 Part 2 concludes the arc — watch directly after Part 1." },
          { id: 110277, note: "Final Season Part 1. The studio and art direction change here." },
          { id: 131681, note: "Final Season Part 2." },
          { id: 146984, note: "The Final Chapters (Special 1)." },
          { id: 162314, note: "The Final Chapters (Special 2) — the actual ending." },
          { id: 20811, optional: true, note: "OVA “No Regrets” — Levi's prequel. Safe after season 1." },
          { id: 99634, optional: true, note: "OVA “Lost Girls” — side stories for Annie and Mikasa." },
        ],
      },
      {
        key: "release",
        label: "Release order",
        summary: "The order the anime actually aired, including OVA releases where they landed.",
        steps: [
          { id: 16498, note: "2013 · Season 1." },
          { id: 18397, optional: true, note: "2013 · Three OVA shorts, released with the manga." },
          { id: 20811, optional: true, note: "2015 · “No Regrets” OVA, a prequel." },
          { id: 20958, note: "2017 · Season 2." },
          { id: 99634, optional: true, note: "2017 · “Lost Girls” OVA." },
          { id: 99147, note: "2018 · Season 3 Part 1." },
          { id: 104578, note: "2019 · Season 3 Part 2." },
          { id: 110277, note: "2021 · Final Season Part 1." },
          { id: 131681, note: "2022 · Final Season Part 2." },
          { id: 146984, note: "2023 · The Final Chapters Special 1." },
          { id: 162314, note: "2023 · The Final Chapters Special 2." },
        ],
      },
      {
        key: "chronological",
        label: "Chronological",
        summary:
          "In-universe order. The main TV story is already told linearly; “No Regrets” is the only significant jump back in time.",
        steps: [
          { id: 20811, optional: true, note: "“No Regrets” happens years before episode 1. Watch it first for a strict timeline, or after season 1 to avoid spoilers." },
          { id: 16498, note: "Season 1." },
          { id: 99634, optional: true, note: "“Lost Girls” mixes flashbacks with present-day side stories." },
          { id: 20958, note: "Season 2." },
          { id: 99147, note: "Season 3 Part 1." },
          { id: 104578, note: "Season 3 Part 2." },
          { id: 110277, note: "Final Season Part 1." },
          { id: 131681, note: "Final Season Part 2." },
          { id: 146984, note: "The Final Chapters Special 1." },
          { id: 162314, note: "The Final Chapters Special 2." },
        ],
      },
    ],
    sources: [
      { label: "AniList relation graph", url: "https://anilist.co/anime/16498/Shingeki-no-Kyojin/" },
    ],
  },
  {
    id: "naruto",
    themeKey: "naruto",
    name: "Naruto",
    rootId: 20,
    kicker: "Shōnen · 2002 – 2017",
    summary:
      "Two long-running TV series and one sequel film. Filler-skipping lists are fan recommendations, not official cuts — the anime does not label filler episodes.",
    modes: [
      {
        key: "recommended",
        label: "Recommended",
        summary:
          "Main story only: Naruto → Naruto Shippuden → The Last → Boruto. Fan episode guides often trim filler arcs; treat that as optional advice.",
        steps: [
          { id: 20, note: "Naruto (2002). Community filler guides generally suggest resuming at episode 220 after the long filler stretch." },
          { id: 1735, note: "Naruto: Shippuden (2007). Filler arcs are skippable by fan consensus; story arcs remain essential." },
          { id: 16870, note: "The Last: Naruto the Movie — the official sequel film that bridges into the next generation." },
          { id: 97938, optional: true, note: "Boruto: Naruto Next Generations — a sequel series following the next generation." },
        ],
      },
      {
        key: "release",
        label: "Release order",
        summary: "Everything in broadcast/release order. The theatrical films are side stories and can be skipped.",
        steps: [
          { id: 20, note: "2002 · Naruto TV." },
          { id: 442, optional: true, note: "2004 · Film 1: Ninja Clash in the Land of Snow." },
          { id: 936, optional: true, note: "2005 · Film 2: Legend of the Stone of Gelel." },
          { id: 2144, optional: true, note: "2006 · Film 3: Guardians of the Crescent Moon Kingdom." },
          { id: 1735, note: "2007 · Naruto: Shippuden begins." },
          { id: 2472, optional: true, note: "2007 · Shippuden film 1." },
          { id: 4437, optional: true, note: "2008 · Shippuden film 2: Bonds." },
          { id: 6325, optional: true, note: "2009 · Shippuden film 3: The Will of Fire." },
          { id: 8246, optional: true, note: "2010 · Shippuden film 4: The Lost Tower." },
          { id: 10589, optional: true, note: "2011 · Shippuden film 5: Blood Prison." },
          { id: 13667, optional: true, note: "2012 · Road to Ninja." },
          { id: 16870, note: "2014 · The Last: Naruto the Movie." },
          { id: 21220, optional: true, note: "2015 · Boruto: Naruto the Movie — recap of the Boruto opening arc." },
          { id: 97938, optional: true, note: "2017 · Boruto: Naruto Next Generations." },
        ],
      },
      {
        key: "chronological",
        label: "Chronological",
        summary: "In-universe order of the canon story. Most films sit outside the main timeline.",
        steps: [
          { id: 20, note: "Naruto's story begins here." },
          { id: 1735, note: "Shippuden picks up two and a half years later." },
          { id: 16870, note: "The Last is set after the war, before the epilogue." },
          { id: 97938, optional: true, note: "Boruto follows the next generation." },
        ],
      },
    ],
    sources: [
      { label: "AniList relations", url: "https://anilist.co/anime/20/NARUTO/" },
      { label: "AniList Shippuden", url: "https://anilist.co/anime/1735/NARUTO-Shippuuden/" },
    ],
  },
  {
    id: "fate",
    themeKey: "fate",
    name: "Fate",
    rootId: 10087,
    kicker: "Urban fantasy · 2006 – 2020",
    summary:
      "Adaptations of parallel routes, not one continuous sequel chain. Unlimited Blade Works and Heaven's Feel are alternative story routes; Fate/Zero is their prequel.",
    modes: [
      {
        key: "recommended",
        label: "Recommended",
        summary:
          "Start with Unlimited Blade Works, then Heaven's Feel, then the prequel. Watching Fate/Zero first is chronologically valid but spoils major reveals.",
        steps: [
          { id: 19603, note: "Fate/stay night: Unlimited Blade Works (2014), first half." },
          { id: 20792, note: "Unlimited Blade Works second season — concludes the route." },
          { id: 20791, note: "Heaven's Feel I. presage flower — a darker alternative route." },
          { id: 21718, note: "Heaven's Feel II. lost butterfly." },
          { id: 21719, note: "Heaven's Feel III. spring song — the route's ending." },
          { id: 10087, note: "Fate/Zero — prequel to the whole Holy Grail War cycle." },
          { id: 11741, note: "Fate/Zero Season 2." },
        ],
      },
      {
        key: "release",
        label: "Release order",
        summary: "Broadcast order, including the 2006 Studio DEEN adaptation of the Saber route.",
        steps: [
          { id: 356, note: "2006 · Fate/stay night (Saber route, alternate adaptation)." },
          { id: 6922, optional: true, note: "2010 · Unlimited Blade Works film — a compressed recap superseded by the TV version." },
          { id: 10087, note: "2011 · Fate/Zero." },
          { id: 11741, note: "2012 · Fate/Zero Season 2." },
          { id: 19603, note: "2014 · Unlimited Blade Works TV, first half." },
          { id: 20792, note: "2015 · Unlimited Blade Works second season." },
          { id: 20791, note: "2017 · Heaven's Feel I." },
          { id: 21718, note: "2019 · Heaven's Feel II." },
          { id: 21719, note: "2020 · Heaven's Feel III." },
        ],
      },
      {
        key: "chronological",
        label: "Chronological",
        summary:
          "The Fourth Holy Grail War (Fate/Zero) precedes the Fifth (stay night). The three stay-night routes are parallel alternatives, not sequential.",
        steps: [
          { id: 10087, note: "Fourth Holy Grail War — Fate/Zero." },
          { id: 11741, note: "Fate/Zero Season 2." },
          { id: 356, optional: true, note: "Fifth War, Saber route (2006) — an alternate route." },
          { id: 19603, note: "Fifth War, Unlimited Blade Works route, first half." },
          { id: 20792, note: "Unlimited Blade Works second season." },
          { id: 20791, note: "Fifth War, Heaven's Feel I — alternate route, same starting point." },
          { id: 21718, note: "Heaven's Feel II." },
          { id: 21719, note: "Heaven's Feel III." },
        ],
      },
    ],
    sources: [
      { label: "AniList Fate/Zero", url: "https://anilist.co/anime/10087/FateZero/" },
      { label: "AniList UBW", url: "https://anilist.co/anime/19603/Fatestay-night-Unlimited-Blade-Works/" },
    ],
  },
  {
    id: "monogatari",
    themeKey: "monogatari",
    name: "Monogatari",
    rootId: 5081,
    kicker: "Dialogue-driven supernatural · 2009 – 2024",
    summary:
      "A deliberately non-linear series. The Kizumonogatari films are prequels released years later, and Nekomonogatari Black is a flashback arc.",
    modes: [
      {
        key: "recommended",
        label: "Recommended",
        summary:
          "Bakemonogatari first, then the Kizumonogatari film trilogy, then the rest in production order. This preserves the intended reveals.",
        steps: [
          { id: 5081, note: "Bakemonogatari — the entry point." },
          { id: 9260, note: "Kizumonogatari I: Tekketsu — a prequel, but best after Bakemonogatari." },
          { id: 21399, note: "Kizumonogatari II: Nekketsu." },
          { id: 21400, note: "Kizumonogatari III: Reiketsu." },
          { id: 11597, note: "Nisemonogatari." },
          { id: 15689, note: "Nekomonogatari Black — a flashback arc." },
          { id: 17074, note: "Monogatari Series: Second Season." },
          { id: 20593, note: "Hanamonogatari." },
          { id: 20918, note: "Tsukimonogatari." },
          { id: 21262, note: "Owarimonogatari." },
          { id: 21520, note: "Koyomimonogatari — shorts; watch before Owari's second season." },
          { id: 21745, note: "Owarimonogatari Second Season." },
          { id: 100815, note: "Zoku Owarimonogatari — the epilogue." },
          { id: 173533, note: "Off & Monster Season (2024) — the newest adaptation." },
        ],
      },
      {
        key: "release",
        label: "Release order",
        summary: "Production order, with the Kizumonogatari films where they actually premiered.",
        steps: [
          { id: 5081, note: "2009 · Bakemonogatari." },
          { id: 11597, note: "2012 · Nisemonogatari." },
          { id: 15689, note: "2012 · Nekomonogatari Black." },
          { id: 17074, note: "2013 · Second Season." },
          { id: 20593, note: "2014 · Hanamonogatari." },
          { id: 20918, note: "2014 · Tsukimonogatari." },
          { id: 21262, note: "2015 · Owarimonogatari." },
          { id: 9260, note: "2016 · Kizumonogatari I." },
          { id: 21520, note: "2016 · Koyomimonogatari." },
          { id: 21399, note: "2016 · Kizumonogatari II." },
          { id: 21400, note: "2017 · Kizumonogatari III." },
          { id: 21745, note: "2017 · Owarimonogatari Second Season." },
          { id: 100815, note: "2019 · Zoku Owarimonogatari." },
          { id: 173533, note: "2024 · Off & Monster Season." },
        ],
      },
      {
        key: "chronological",
        label: "Chronological",
        summary:
          "In-universe timeline. This is a rewatch experiment — several arcs are built on information revealed out of order.",
        steps: [
          { id: 9260, note: "Kizumonogatari I — spring break, before Bakemonogatari." },
          { id: 21399, note: "Kizumonogatari II." },
          { id: 21400, note: "Kizumonogatari III." },
          { id: 15689, note: "Nekomonogatari Black — earlier events, revealed as a flashback." },
          { id: 5081, note: "Bakemonogatari." },
          { id: 11597, note: "Nisemonogatari." },
          { id: 17074, note: "Second Season." },
          { id: 20593, note: "Hanamonogatari." },
          { id: 20918, note: "Tsukimonogatari." },
          { id: 21262, note: "Owarimonogatari." },
          { id: 21520, note: "Koyomimonogatari." },
          { id: 21745, note: "Owarimonogatari Second Season." },
          { id: 100815, note: "Zoku Owarimonogatari." },
          { id: 173533, note: "Off & Monster Season." },
        ],
      },
    ],
    sources: [
      { label: "AniList Bakemonogatari", url: "https://anilist.co/anime/5081/Bakemonogatari/" },
      { label: "AniList Second Season", url: "https://anilist.co/anime/17074/Monogatari-Series-Second-Season/" },
    ],
  },
  {
    id: "railgun-index",
    themeKey: "railgun",
    name: "Railgun & Index",
    rootId: 4654,
    kicker: "Sci-fi espers · 2008 – 2020",
    summary:
      "Two parallel series in one universe. Index follows Touma; Railgun follows Misaka. Their arcs overlap, so order matters more than usual.",
    modes: [
      {
        key: "recommended",
        label: "Recommended",
        summary:
          "Meet the world through Index, then follow Railgun, then alternate as the arcs interlock. Accelerator and the film are optional.",
        steps: [
          { id: 4654, note: "A Certain Magical Index (2008) — Touma's side of the world." },
          { id: 6213, note: "A Certain Scientific Railgun (2009) — Misaka's side, starting slightly earlier." },
          { id: 8937, note: "A Certain Magical Index II." },
          { id: 16049, note: "A Certain Scientific Railgun S — the Sisters arc overlaps Index." },
          { id: 100185, note: "A Certain Magical Index III." },
          { id: 104462, note: "A Certain Scientific Railgun T — its events run parallel to Index III." },
          { id: 11743, optional: true, note: "The Miracle of Endymion — an original film, safe any time after Index II." },
          { id: 104463, optional: true, note: "A Certain Scientific Accelerator — a side-story spin-off." },
        ],
      },
      {
        key: "release",
        label: "Release order",
        summary: "Broadcast order across both series, with spin-offs placed where they aired.",
        steps: [
          { id: 4654, note: "2008 · Index." },
          { id: 6213, note: "2009 · Railgun." },
          { id: 8937, note: "2010 · Index II." },
          { id: 16049, note: "2013 · Railgun S." },
          { id: 11743, optional: true, note: "2013 · Miracle of Endymion film." },
          { id: 100185, note: "2018 · Index III." },
          { id: 104463, optional: true, note: "2019 · Accelerator spin-off." },
          { id: 104462, note: "2020 · Railgun T." },
        ],
      },
      {
        key: "chronological",
        label: "Chronological",
        summary:
          "Approximate in-universe timeline for the overlapping arcs. The two shows retell some events from opposite perspectives.",
        steps: [
          { id: 6213, note: "Railgun begins before Index season 1." },
          { id: 4654, note: "Index season 1 — the same period seen from Touma's side." },
          { id: 16049, note: "Railgun S covers the Sisters arc that overlaps Index season 1." },
          { id: 8937, note: "Index II." },
          { id: 11743, optional: true, note: "Endymion film." },
          { id: 100185, note: "Index III." },
          { id: 104462, note: "Railgun T — parallel to Index III." },
          { id: 104463, optional: true, note: "Accelerator spin-off." },
        ],
      },
    ],
    sources: [
      { label: "AniList Index", url: "https://anilist.co/anime/4654/Toaru-Majutsu-no-Index/" },
      { label: "AniList Railgun", url: "https://anilist.co/anime/6213/Toaru-Kagaku-no-Railgun/" },
    ],
  },
  {
    id: "garden-of-sinners",
    themeKey: "kara",
    name: "Garden of Sinners",
    rootId: 2593,
    kicker: "Mystery · 2007 – 2013 · Kara no Kyoukai",
    summary:
      "Eight films released out of chronological order on purpose. First-time viewers should follow release order; the chronological sequence is a rewatch experiment.",
    modes: [
      {
        key: "recommended",
        label: "Recommended",
        summary: "Release order. The films are designed to reveal Shiki's past gradually.",
        steps: [
          { id: 2593, note: "Chapter 1: Overlooking View." },
          { id: 3782, note: "Chapter 2: Murder Speculation (Part A)." },
          { id: 3783, note: "Chapter 3: Remaining Sense of Pain." },
          { id: 4280, note: "Chapter 4: The Hollow Shrine." },
          { id: 4282, note: "Chapter 5: Paradox Spiral." },
          { id: 5204, note: "Chapter 6: Oblivion Recording." },
          { id: 5205, note: "Chapter 7: Murder Speculation (Part B)." },
          { id: 6954, note: "Chapter 8: The Final Chapter." },
          { id: 14807, optional: true, note: "“Recalled Out Summer” — a later epilogue story." },
          { id: 20697, optional: true, note: "“Extra Chorus” shorts." },
        ],
      },
      {
        key: "release",
        label: "Release order",
        summary: "All theatrical entries in the order they premiered, including the epilogue film and shorts.",
        steps: [
          { id: 2593, note: "2007 · Chapter 1." },
          { id: 3782, note: "2008 · Chapter 2." },
          { id: 3783, note: "2008 · Chapter 3." },
          { id: 4280, note: "2008 · Chapter 4." },
          { id: 4282, note: "2008 · Chapter 5." },
          { id: 5204, note: "2009 · Chapter 6." },
          { id: 5205, note: "2009 · Chapter 7." },
          { id: 6954, note: "2011 · Chapter 8 (OVA release)." },
          { id: 14807, optional: true, note: "2013 · Recalled Out Summer." },
          { id: 20697, optional: true, note: "2013 · Extra Chorus." },
        ],
      },
      {
        key: "chronological",
        label: "Chronological",
        summary:
          "In-universe order. This scrambles the intended first-time experience — save it for a rewatch.",
        steps: [
          { id: 3782, note: "Murder Speculation Part A — 1995–1996, before the main films." },
          { id: 4280, note: "The Hollow Shrine — June 1998." },
          { id: 3783, note: "Remaining Sense of Pain — July 1998." },
          { id: 2593, note: "Overlooking View — September 1998." },
          { id: 4282, note: "Paradox Spiral — November 1998." },
          { id: 5204, note: "Oblivion Recording — January 1999." },
          { id: 5205, note: "Murder Speculation Part B — February 1999." },
          { id: 6954, note: "The Final Chapter — March 1999." },
          { id: 14807, optional: true, note: "Recalled Out Summer — later epilogue." },
        ],
      },
    ],
    sources: [
      { label: "AniList chapter 1", url: "https://anilist.co/anime/2593/Kara-no-Kyoukai-Chapter-1-Thanatos-Overlooking-View/" },
    ],
  },
  {
    id: "evangelion",
    themeKey: "eva",
    name: "Evangelion",
    rootId: 30,
    kicker: "Mecha · 1995 – 2021",
    summary:
      "Two continuities: the 1995 TV series with its theatrical finale, and the Rebuild film quartet, which reimagines the story.",
    modes: [
      {
        key: "recommended",
        label: "Recommended",
        summary:
          "Watch the TV series, then The End of Evangelion, then the Rebuild films as a separate continuity.",
        steps: [
          { id: 30, note: "Neon Genesis Evangelion — all 26 episodes. Episodes 25–26 are the original psychological ending." },
          { id: 32, note: "The End of Evangelion — the theatrical finale and an alternate ending to episodes 25–26." },
          { id: 2759, optional: true, note: "Rebuild 1.0 — start of the separate film continuity." },
          { id: 3784, optional: true, note: "Rebuild 2.0." },
          { id: 3785, optional: true, note: "Rebuild 3.0." },
          { id: 3786, optional: true, note: "Rebuild 3.0+1.0 — the Rebuild finale." },
        ],
      },
      {
        key: "release",
        label: "Release order",
        summary: "Everything in release order, including the Death & Rebirth recap film.",
        steps: [
          { id: 30, note: "1995 · TV series." },
          { id: 31, optional: true, note: "1997 · Death & Rebirth — a theatrical recap of the TV series." },
          { id: 32, note: "1997 · The End of Evangelion." },
          { id: 2759, note: "2007 · Rebuild 1.0." },
          { id: 3784, note: "2009 · Rebuild 2.0." },
          { id: 3785, note: "2012 · Rebuild 3.0." },
          { id: 3786, note: "2021 · Rebuild 3.0+1.0." },
        ],
      },
      {
        key: "chronological",
        label: "Chronological",
        summary:
          "The TV series and its film share one continuity; the Rebuilds restart the story. There is no single timeline that merges both.",
        steps: [
          { id: 30, note: "TV series, episodes 1–26." },
          { id: 32, note: "The End of Evangelion — alternate finale." },
          { id: 2759, optional: true, note: "Rebuild 1.0 — new continuity." },
          { id: 3784, optional: true, note: "Rebuild 2.0." },
          { id: 3785, optional: true, note: "Rebuild 3.0." },
          { id: 3786, optional: true, note: "Rebuild 3.0+1.0." },
        ],
      },
    ],
    sources: [
      { label: "AniList NGE", url: "https://anilist.co/anime/30/Neon-Genesis-Evangelion/" },
      { label: "AniList Rebuild", url: "https://anilist.co/anime/2759/Evangelion-10-You-Are-Not-Alone/" },
    ],
  },
  {
    id: "demon-slayer",
    themeKey: "demonslayer",
    name: "Demon Slayer",
    rootId: 101922,
    kicker: "Dark fantasy · 2019 – present",
    summary:
      "A strictly linear story. The only real choice is whether to watch the Mugen Train film or the TV arc that recaps it.",
    modes: [
      {
        key: "recommended",
        label: "Recommended",
        summary:
          "Season 1 → Mugen Train film → Entertainment District → Swordsmith Village → Hashira Training → Infinity Castle. Skip the TV recap of Mugen Train.",
        steps: [
          { id: 101922, note: "Season 1." },
          { id: 112151, note: "Mugen Train — the theatrical film, the intended version of the arc." },
          { id: 142329, note: "Entertainment District Arc." },
          { id: 145139, note: "Swordsmith Village Arc." },
          { id: 166240, note: "Hashira Training Arc." },
          { id: 178788, note: "Infinity Castle — the first film of the finale." },
          { id: 195200, optional: true, note: "Infinity Castle Part 2 — announced and not yet released at the time of writing." },
        ],
      },
      {
        key: "release",
        label: "Release order",
        summary: "Release order, including the TV edit of Mugen Train and its one new episode.",
        steps: [
          { id: 101922, note: "2019 · Season 1." },
          { id: 112151, note: "2020 · Mugen Train film." },
          { id: 129874, optional: true, note: "2021 · Mugen Train Arc TV edit — a recap with one new episode." },
          { id: 142329, note: "2022 · Entertainment District Arc." },
          { id: 145139, note: "2023 · Swordsmith Village Arc." },
          { id: 166240, note: "2024 · Hashira Training Arc." },
          { id: 178788, note: "2025 · Infinity Castle film." },
          { id: 195200, optional: true, note: "Upcoming · Infinity Castle Part 2." },
        ],
      },
      {
        key: "chronological",
        label: "Chronological",
        summary: "The story is told linearly, so the chronological order matches the recommended order.",
        steps: [
          { id: 101922, note: "Season 1." },
          { id: 112151, note: "Mugen Train." },
          { id: 142329, note: "Entertainment District." },
          { id: 145139, note: "Swordsmith Village." },
          { id: 166240, note: "Hashira Training." },
          { id: 178788, note: "Infinity Castle." },
          { id: 195200, optional: true, note: "Infinity Castle Part 2 — upcoming." },
        ],
      },
    ],
    sources: [
      { label: "AniList Demon Slayer", url: "https://anilist.co/anime/101922/Kimetsu-no-Yaiba/" },
      { label: "AniList Mugen Train", url: "https://anilist.co/anime/112151/Kimetsu-no-Yaiba-Mugen-Train/" },
    ],
  },
  {
    id: "jujutsu-kaisen",
    themeKey: "jjk",
    name: "Jujutsu Kaisen",
    rootId: 113415,
    kicker: "Dark fantasy · 2020 – present",
    summary:
      "Season 1, a prequel film, then two further seasons. The film Jujutsu Kaisen 0 follows Yuta, whose story precedes the main series.",
    modes: [
      {
        key: "recommended",
        label: "Recommended",
        summary:
          "Season 1 first, then Jujutsu Kaisen 0, then the later seasons. The film was released after season 1 and assumes you know the world.",
        steps: [
          { id: 113415, note: "Season 1." },
          { id: 131573, note: "Jujutsu Kaisen 0 — Yuta's prequel story." },
          { id: 145064, note: "Season 2 — Hidden Inventory flashback, then Shibuya." },
          { id: 172463, note: "Season 3: The Culling Game Part 1." },
        ],
      },
      {
        key: "release",
        label: "Release order",
        summary: "The order the adaptations premiered.",
        steps: [
          { id: 113415, note: "2020 · Season 1." },
          { id: 131573, note: "2021 · Jujutsu Kaisen 0 film." },
          { id: 145064, note: "2023 · Season 2." },
          { id: 172463, note: "2026 · Season 3: The Culling Game Part 1." },
        ],
      },
      {
        key: "chronological",
        label: "Chronological",
        summary:
          "Approximate in-universe order. Season 2 also contains a 2006 flashback arc, which is revealed mid-season on purpose.",
        steps: [
          { id: 131573, note: "Jujutsu Kaisen 0 — set before the main series." },
          { id: 113415, note: "Season 1." },
          { id: 145064, note: "Season 2 — includes the 2006 Hidden Inventory arc, then Shibuya." },
          { id: 172463, note: "Season 3." },
        ],
      },
    ],
    sources: [
      { label: "AniList Jujutsu Kaisen", url: "https://anilist.co/anime/113415/Jujutsu-Kaisen/" },
      { label: "AniList JJK 0", url: "https://anilist.co/anime/131573/Jujutsu-Kaisen-0/" },
    ],
  },
];

export function getFranchise(id) {
  return FRANCHISES.find((f) => f.id === id) || null;
}
