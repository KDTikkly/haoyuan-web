/**
 * Steam & cross-platform game genre resolver.
 *
 * Steam's `IPlayerService/GetOwnedGames` endpoint does not include genre/tag metadata.
 * This utility maps known Steam AppIDs and title patterns to standardized game genres,
 * filters out non-game utilities and non-genre editorial tags, and provides consistent
 * bilingual labels & colors across GamingView and FullLibraryPortal.
 */

export interface GenreMeta {
  id: string
  label: string
  labelEn: string
  color: string
}

export const GENRE_META: Record<string, GenreMeta> = {
  'Grand Strategy': {
    id: 'Grand Strategy',
    label: '大战略',
    labelEn: 'Grand Strategy',
    color: '#D97757',
  },
  'Strategy': {
    id: 'Strategy',
    label: '策略战棋',
    labelEn: 'Strategy',
    color: '#F59E0B',
  },
  'Visual Novel': {
    id: 'Visual Novel',
    label: '视觉小说',
    labelEn: 'Visual Novel',
    color: '#EC4899',
  },
  'FPS / Shooter': {
    id: 'FPS / Shooter',
    label: '射击竞技',
    labelEn: 'FPS / Shooter',
    color: '#10B981',
  },
  'Open World': {
    id: 'Open World',
    label: '开放世界',
    labelEn: 'Open World',
    color: '#3B82F6',
  },
  'Simulation': {
    id: 'Simulation',
    label: '模拟经营',
    labelEn: 'Simulation',
    color: '#06B6D4',
  },
  'Action RPG': {
    id: 'Action RPG',
    label: '动作 RPG',
    labelEn: 'Action RPG',
    color: '#EF4444',
  },
  'Turn-based RPG': {
    id: 'Turn-based RPG',
    label: '回合制 RPG',
    labelEn: 'Turn-based RPG',
    color: '#8B5CF6',
  },
  'Survival & Sandbox': {
    id: 'Survival & Sandbox',
    label: '生存沙盒',
    labelEn: 'Survival & Sandbox',
    color: '#84CC16',
  },
  'Racing': {
    id: 'Racing',
    label: '竞速赛车',
    labelEn: 'Racing',
    color: '#F97316',
  },
  'Puzzle & Logic': {
    id: 'Puzzle & Logic',
    label: '解谜编程',
    labelEn: 'Puzzle & Logic',
    color: '#14B8A6',
  },
  'Action & Fighting': {
    id: 'Action & Fighting',
    label: '动作格斗',
    labelEn: 'Action & Fighting',
    color: '#E11D48',
  },
  'Casual & Board': {
    id: 'Casual & Board',
    label: '休闲桌游',
    labelEn: 'Casual & Board',
    color: '#6366F1',
  },
}

/** Non-game Steam utilities (excluded from featured game showcase & genre stats). */
export const STEAM_UTILITY_APPIDS = new Set<number>([
  431960,  // Wallpaper Engine
  223850,  // 3DMark
  1282940, // DesktopMMD
  1279610, // PrprLive
  1007350, // Mirror Maker
])

/** Editorial / PM analysis tags on local profiles that are NOT game genres. */
const NON_GENRE_LOCAL_TAGS = new Set<string>([
  'game teardown',
  'long-term operation',
  'narrative design',
  'pm insight',
])

/** Exact Steam AppID -> standardized genres mapping for high-accuracy classification. */
const APPID_GENRE_MAP: Record<number, string[]> = {
  // Grand Strategy & Strategy
  394360:  ['Grand Strategy', 'Strategy'], // Hearts of Iron IV
  529340:  ['Grand Strategy', 'Simulation'], // Victoria 3
  1158310: ['Grand Strategy', 'Strategy'], // Crusader Kings III
  236850:  ['Grand Strategy', 'Strategy'], // Europa Universalis IV
  3450310: ['Grand Strategy', 'Strategy'], // Europa Universalis V
  281990:  ['Grand Strategy', 'Strategy'], // Stellaris
  859580:  ['Grand Strategy', 'Strategy'], // Imperator: Rome
  1207650: ['Grand Strategy', 'Visual Novel'], // Suzerain
  779340:  ['Strategy'], // Total War: THREE KINGDOMS
  4760:    ['Strategy'], // Rome: Total War
  4770:    ['Strategy'], // Rome: Total War - Alexander
  34330:   ['Strategy'], // Total War: SHOGUN 2
  289070:  ['Strategy'], // Sid Meier's Civilization VI
  572410:  ['Strategy'], // Steel Division: Normandy 44
  527230:  ['Strategy', 'Turn-based RPG'], // For The King
  261550:  ['Strategy', 'Action RPG'], // Mount & Blade II: Bannerlord

  // Open World & Action-Adventure
  271590:  ['Open World', 'Action & Fighting'], // Grand Theft Auto V Legacy
  3240220: ['Open World', 'Action & Fighting'], // Grand Theft Auto V Enhanced
  1091500: ['Open World', 'Action RPG'], // Cyberpunk 2077
  1174180: ['Open World', 'Action & Fighting'], // Red Dead Redemption 2
  812140:  ['Open World', 'Action RPG'], // Assassin's Creed Odyssey
  289650:  ['Open World', 'Action & Fighting'], // Assassin's Creed Unity
  368500:  ['Open World', 'Action & Fighting'], // Assassin's Creed Syndicate
  311560:  ['Open World', 'Action & Fighting'], // Assassin's Creed Rogue
  242050:  ['Open World', 'Action & Fighting'], // Assassin's Creed IV Black Flag
  3751950: ['Open World', 'Action & Fighting'], // Assassin's Creed Black Flag Resynced
  447040:  ['Open World', 'Action & Fighting'], // Watch_Dogs 2
  275850:  ['Open World', 'Survival & Sandbox'], // No Man's Sky
  518790:  ['Open World', 'Simulation'], // theHunter: Call of the Wild

  // FPS / Shooter & Military
  222880:  ['FPS / Shooter'], // Insurgency
  581320:  ['FPS / Shooter'], // Insurgency: Sandstorm
  730:     ['FPS / Shooter'], // Counter-Strike 2
  578080:  ['FPS / Shooter'], // PUBG: BATTLEGROUNDS
  447820:  ['FPS / Shooter'], // Day of Infamy
  550:     ['FPS / Shooter'], // Left 4 Dead 2
  440:     ['FPS / Shooter'], // Team Fortress 2
  291480:  ['FPS / Shooter'], // Warface: Clutch
  359550:  ['FPS / Shooter'], // Rainbow Six Siege
  623990:  ['FPS / Shooter'], // Rainbow Six Siege - Test Server
  1172470: ['FPS / Shooter'], // Apex Legends
  1517290: ['FPS / Shooter'], // Battlefield 2042
  3081410: ['FPS / Shooter'], // Battlefield 6 Open Beta
  550650:  ['FPS / Shooter'], // Black Squad
  1422450: ['FPS / Shooter'], // Deadlock
  552990:  ['FPS / Shooter', 'Strategy'], // World of Warships
  390670:  ['FPS / Shooter', 'Strategy'], // Steel Ocean
  502500:  ['Action & Fighting', 'Simulation'], // ACE COMBAT 7

  // Simulation
  1539140: ['Simulation'], // STONKS-9800
  255710:  ['Simulation', 'Strategy'], // Cities: Skylines
  227300:  ['Simulation'], // Euro Truck Simulator 2
  270880:  ['Simulation'], // American Truck Simulator
  223750:  ['Simulation'], // DCS World
  230290:  ['Simulation'], // Universe Sandbox
  220200:  ['Simulation', 'Survival & Sandbox'], // Kerbal Space Program
  262410:  ['Simulation'], // World of Guns
  736190:  ['Simulation'], // Chinese Parents
  1662140: ['Simulation'], // Real estate tycoon
  413150:  ['Simulation'], // Stardew Valley
  475550:  ['Simulation', 'Strategy'], // Beholder
  4128580: ['Simulation'], // BidKing
  346010:  ['Simulation', 'Puzzle & Logic'], // Besiege
  244850:  ['Simulation', 'Survival & Sandbox'], // Space Engineers

  // Racing
  2483190: ['Racing', 'Open World'], // Forza Horizon 6
  1551360: ['Racing', 'Open World'], // Forza Horizon 5
  1293830: ['Racing', 'Open World'], // Forza Horizon 4

  // Visual Novel
  2399220: ['Visual Novel'], // NUKITASHI
  2614070: ['Visual Novel'], // NUKITASHI 2
  698780:  ['Visual Novel'], // Doki Doki Literature Club
  412830:  ['Visual Novel'], // STEINS;GATE
  825630:  ['Visual Novel'], // STEINS;GATE 0
  819030:  ['Visual Novel'], // STEINS;GATE ELITE
  930910:  ['Visual Novel'], // STEINS;GATE: Linear Bounded Phenogram
  970560:  ['Visual Novel'], // STEINS;GATE: My Darling's Embrace
  970570:  ['Visual Novel'], // CHAOS;CHILD
  2396980: ['Visual Novel'], // Fate/stay night REMASTERED
  2052410: ['Visual Novel'], // WITCH ON THE HOLY NIGHT
  1230140: ['Visual Novel'], // ATRI -My Dear Moments-
  385800:  ['Visual Novel'], // NEKOPARA Vol. 0
  420110:  ['Visual Novel'], // NEKOPARA Vol. 2
  668630:  ['Visual Novel'], // Tricolour Lovestory
  347620:  ['Visual Novel', 'Simulation'], // Gaokao.Love.100Days
  1002560: ['Visual Novel'], // Tiny Snow
  370280:  ['Visual Novel'], // Season of 12 Colors
  1057680: ['Visual Novel'], // 人间 The Lost We Lost
  1451940: ['Visual Novel', 'Simulation'], // NEEDY STREAMER OVERLOAD
  588040:  ['Visual Novel', 'Puzzle & Logic'], // WILL: A Wonderful World
  3094010: ['Visual Novel'], // HENPRI
  3548580: ['Visual Novel', 'Casual & Board'], // Chill with You Lo-Fi Story
  3556740: ['Visual Novel'], // A Night Filled With the Sound of Rain
  3257490: ['Visual Novel'], // There Exists Nobody
  944020:  ['Visual Novel'], // Dream Ending
  1010870: ['Visual Novel'], // The Last 47 Hours
  3470560: ['Visual Novel'], // Millennium Dream

  // Survival & Sandbox
  105600:  ['Survival & Sandbox'], // Terraria
  108600:  ['Survival & Sandbox'], // Project Zomboid
  322330:  ['Survival & Sandbox'], // Don't Starve Together
  252490:  ['Survival & Sandbox'], // Rust
  700580:  ['Survival & Sandbox'], // Rust - Staging Branch
  304930:  ['Survival & Sandbox'], // Unturned
  407530:  ['Survival & Sandbox'], // ARK: Survival Of The Fittest
  304050:  ['Survival & Sandbox', 'Action RPG'], // Trove
  301520:  ['Survival & Sandbox'], // Robocraft

  // Puzzle & Logic
  504210:  ['Puzzle & Logic'], // SHENZHEN I/O
  1444480: ['Puzzle & Logic'], // Turing Complete
  2060160: ['Puzzle & Logic', 'Simulation'], // The Farmer Was Replaced
  644560:  ['Puzzle & Logic'], // Mirror
  1832640: ['Puzzle & Logic'], // Mirror 2: Project X

  // Action & Fighting / RPG
  838380:  ['Action & Fighting'], // DEAD OR ALIVE 6
  424280:  ['Action & Fighting'], // Iron Snout
  553640:  ['Action & Fighting'], // ICEY
  269210:  ['Action RPG'], // Hero Siege
  3764200: ['Action & Fighting'], // Resident Evil Requiem
  662960:  ['Action RPG'], // Mysteria~Occult Shadows~
  283060:  ['Action RPG'], // Lucent Heart

  // Casual & Board
  1329410: ['Casual & Board'], // MahjongSoul
  282800:  ['Casual & Board'], // 100% Orange Juice
  1483870: ['Casual & Board'], // Draw & Guess
  958260:  ['Casual & Board'], // DEAD OR ALIVE Xtreme Venus Vacation
  438100:  ['Casual & Board'], // VRChat
  1248990: ['Casual & Board'], // Mýrdalssandur, Iceland
  963690:  ['Casual & Board'], // Hentai Girl Hime
}

/** Keyword fallback rules so newly purchased Steam games are also dynamically classified. */
const KEYWORD_RULES: Array<{ pattern: RegExp; genres: string[] }> = [
  { pattern: /\b(hearts of iron|victoria|crusader kings|europa universalis|stellaris|imperator)\b/i, genres: ['Grand Strategy', 'Strategy'] },
  { pattern: /\b(total war|civilization|age of empires|xcom|company of heroes|steel division)\b/i, genres: ['Strategy'] },
  { pattern: /\b(forza|need for speed|assetto|dirt|f1|gran turismo|racing|rally)\b/i, genres: ['Racing'] },
  { pattern: /\b(counter-strike|battlefield|call of duty|insurgency|rainbow six|apex|pubg|valorant|halo|doom|left 4 dead|team fortress)\b/i, genres: ['FPS / Shooter'] },
  { pattern: /\b(assassin's creed|grand theft auto|gta|cyberpunk|red dead|witcher|elden ring|skyrim|fallout|watch_dogs)\b/i, genres: ['Open World', 'Action RPG'] },
  { pattern: /\b(steins;gate|nekopara|fate\/|nukitashi|doki doki|lovestory|visual novel|galgame)\b/i, genres: ['Visual Novel'] },
  { pattern: /\b(simulator|tycoon|cities:|skylines|stardew|kerbal|truck|flight|dcs|sandbox)\b/i, genres: ['Simulation'] },
  { pattern: /\b(terraria|rust|zomboid|don't starve|minecraft|ark:|valheim|subnautica|palworld)\b/i, genres: ['Survival & Sandbox'] },
  { pattern: /\b(resident evil|devil may cry|sekiro|dark souls|monster hunter|hollow knight|hades)\b/i, genres: ['Action & Fighting'] },
  { pattern: /\b(persona|final fantasy|baldur|dragon quest|octopath)\b/i, genres: ['Turn-based RPG'] },
  { pattern: /\b(puzzle|turing|shenzhen|factorio|portal|tetris)\b/i, genres: ['Puzzle & Logic'] },
]

/**
 * Resolves standardized genres for a Steam game by AppID + title fallback.
 * Returns empty array for non-game utilities (e.g. Wallpaper Engine, 3DMark).
 */
export function resolveSteamGenres(appid: number, name: string): string[] {
  if (STEAM_UTILITY_APPIDS.has(appid)) return []
  const exact = APPID_GENRE_MAP[appid]
  if (exact) return exact

  for (const rule of KEYWORD_RULES) {
    if (rule.pattern.test(name)) return rule.genres
  }
  return ['Casual & Board']
}

/**
 * Normalizes local game profile tags to real game genres, stripping editorial
 * meta-tags like "Game Teardown" or "Long-term Operation".
 */
export function normalizeLocalGenres(tags?: string[]): string[] {
  if (!tags || tags.length === 0) return []
  const out = new Set<string>()
  for (const raw of tags) {
    const trimmed = raw.trim()
    if (!trimmed) continue
    const lower = trimmed.toLowerCase()
    if (NON_GENRE_LOCAL_TAGS.has(lower)) continue

    if (lower === 'action') {
      out.add('Action & Fighting')
    } else if (lower === 'action rpg') {
      out.add('Action RPG')
    } else if (lower === 'open world') {
      out.add('Open World')
    } else if (lower === 'turn-based rpg') {
      out.add('Turn-based RPG')
    } else {
      out.add(trimmed)
    }
  }
  return [...out]
}

export function getGenreColor(genre: string): string {
  return GENRE_META[genre]?.color ?? '#D97757'
}

export function getGenreLabel(genre: string, locale: string): string {
  const meta = GENRE_META[genre]
  if (!meta) return genre
  return locale === 'en' ? meta.labelEn : meta.label
}
