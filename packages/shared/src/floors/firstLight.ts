// Floor 1, First Light, as data: the valley's layout and the Climber's
// progress through it. The design lives in docs/design/floors/01-first-light.md
// (ADR-0015); this file is what code reads. Pure and shared: the client draws
// it, and the server clamps positions to its bounds.
//
// Axes: -z is north, towards the Tower. You wake at the origin in the south;
// the gate and the Clearing are at the far north end.

export type ZoneId =
  | 'lantern-road'
  | 'switchback-falls'
  | 'forking-woods'
  | 'the-mill'
  | 'the-market'
  | 'log-jam'
  | 'lost-library'
  | 'bakery-quay'
  | 'ferry-stones'

export interface ZoneDef {
  id: ZoneId
  name: string
  /** The one idea the zone teaches. */
  concept: string
  /** What you'll do there, in a line (shown on its pad). */
  blurb: string
  /** Centre of the zone, metres (x, z). */
  at: [number, number]
  /** Rough radius of the zone, metres. */
  radius: number
  /** The challenge pad you walk onto, metres (x, z). */
  pad: [number, number]
  /** Rough time for a first-timer, minutes. */
  minutes: number
  xp: number
  /** Zones whose idea this one builds on: open them first. */
  needs: ZoneId[]
}

export const FIRST_LIGHT_ZONES: readonly ZoneDef[] = [
  {
    id: 'lantern-road', name: 'The Lantern Road', concept: 'Algorithms: steps, in order',
    blurb: 'Guide the lantern-bot home by laying arrow cards in order. Then find the card that sends it into the river.',
    at: [-48, -22], radius: 16, pad: [-40, -18], minutes: 12, xp: 30, needs: [],
  },
  {
    id: 'switchback-falls', name: 'Switchback Falls', concept: 'Bits and binary',
    blurb: 'Light the lamps on the sluice gates to make the number each gate needs.',
    at: [58, -26], radius: 16, pad: [50, -20], minutes: 12, xp: 30, needs: [],
  },
  {
    id: 'forking-woods', name: 'The Forking Woods', concept: 'Decisions: if / else',
    blurb: 'Place rule signs at the forks so every traveller gets home safely.',
    at: [-72, -78], radius: 18, pad: [-62, -72], minutes: 15, xp: 40, needs: ['lantern-road'],
  },
  {
    id: 'the-mill', name: 'The Mill', concept: 'Loops: repeat',
    blurb: 'The bot must carry 40 sacks with only 6 cards. Find a way to repeat.',
    at: [34, -76], radius: 14, pad: [28, -70], minutes: 15, xp: 40, needs: ['lantern-road'],
  },
  {
    id: 'the-market', name: 'The Market', concept: 'Variables: memory with names',
    blurb: 'Follow a day of trades and say what each labelled box holds at closing.',
    at: [-2, -92], radius: 16, pad: [-2, -82], minutes: 12, xp: 30, needs: [],
  },
  {
    id: 'log-jam', name: 'The Log Jam', concept: 'Sorting',
    blurb: 'Swap logs in the river until they are in order, in as few swaps as you can.',
    at: [80, -70], radius: 14, pad: [72, -72], minutes: 15, xp: 40, needs: [],
  },
  {
    id: 'lost-library', name: 'The Lost Library', concept: 'Searching, and why sorted data matters',
    blurb: 'Find one book among hundreds, then find it in a handful of looks.',
    at: [-46, -120], radius: 15, pad: [-40, -112], minutes: 15, xp: 40, needs: ['log-jam'],
  },
  {
    id: 'bakery-quay', name: 'The Bakery and the Quay', concept: 'Stacks and queues',
    blurb: 'Stack the plates and queue the boats. Serve everyone without breaking a plate or skipping a boat.',
    at: [46, -122], radius: 15, pad: [40, -114], minutes: 15, xp: 40, needs: [],
  },
  {
    id: 'ferry-stones', name: 'The Ferry Stones', concept: 'Maps: places and the paths between them',
    blurb: 'Find a route that takes the ferryman to every island, then the shortest one.',
    at: [-88, -140], radius: 16, pad: [-78, -132], minutes: 15, xp: 40, needs: [],
  },
]

/** Where you wake up: the Waking Glade, at the south end. */
export const WAKING_GLADE = { at: [0, 0] as [number, number], radius: 18 }
/** Bright's camp: lantern-lit, a short walk north of the Glade. */
export const BRIGHT_CAMP: [number, number] = [-6, -34]
/** The gate up, choked by the Tangle. */
export const FIRST_LIGHT_GATE: [number, number] = [0, -158]
/** The Clearing (Floor 1's Hall), beyond the gate: the only place you see other Climbers. */
export const THE_CLEARING = { minX: -30, maxX: 30, minZ: -194, maxZ: -166 }

/** The walkable extent of the valley; the server clamps positions to it. */
export const FIRST_LIGHT_BOUNDS = { minX: -120, maxX: 120, minZ: -205, maxZ: 30 }

/** The zone at a point, if any. */
export function zoneAt(x: number, z: number): ZoneDef | null {
  return FIRST_LIGHT_ZONES.find((zn) => Math.hypot(x - zn.at[0], z - zn.at[1]) <= zn.radius) ?? null
}

/** True in the Clearing, the shared part of the floor, including the stair's landing at the back. */
export function inClearing(x: number, z: number): boolean {
  const c = THE_CLEARING
  const onLanding = Math.abs(x) <= 4.5 && z >= c.minZ - 2
  return x >= c.minX && x <= c.maxX && z <= c.maxZ && (z >= c.minZ || onLanding)
}

/** A place name for the HUD: a zone, the Glade, Bright's camp, the gate, the Clearing, or the valley. */
export function placeAt(x: number, z: number): string {
  if (inClearing(x, z)) return 'The Clearing'
  const zone = zoneAt(x, z)
  if (zone) return zone.name
  if (Math.hypot(x - WAKING_GLADE.at[0], z - WAKING_GLADE.at[1]) <= WAKING_GLADE.radius) return 'The Waking Glade'
  if (Math.hypot(x - BRIGHT_CAMP[0], z - BRIGHT_CAMP[1]) <= 9) return "Bright's Camp"
  if (Math.hypot(x - FIRST_LIGHT_GATE[0], z - FIRST_LIGHT_GATE[1]) <= 14) return 'The Gate'
  return 'The Valley'
}

// ---- progress --------------------------------------------------------------

/** Where a Climber comes back to on joining or after a fall. Floor 1's checkpoint is the Clearing. */
export type Checkpoint = 'glade' | 'clearing'
export const parseCheckpoint = (raw: unknown): Checkpoint => (raw === 'clearing' ? 'clearing' : 'glade')

/** A Climber's standing on the floor, shown on their nameplate in the Clearing. */
export type Standing = '' | 'service' | 'passed'
export const parseStanding = (raw: unknown): Standing => (raw === 'passed' || raw === 'service' ? raw : '')

export interface ValleyProgress {
  /** You've heard Bright call out and know to find him. */
  heardBright: boolean
  metBright: boolean
  /** Zones you've walked into at least once. */
  visited: ZoneId[]
  /** Zones put in order (their challenges passed). */
  cleared: ZoneId[]
  /** Challenge levels passed (card-bot level ids), so a zone resumes where you left it. */
  solved: string[]
  /** The Tangle undone and the gate open. */
  gateOpen: boolean
  /** How many times you've taken Bright's Test. */
  testAttempts: number
  /** Passed Bright's Test: you may climb. */
  testPassed: boolean
  /** Bright's Service after a failed Test: the places to practise in before a retake. */
  service: ZoneId[]
  /** When you first woke in the valley (ms since the epoch), or 0 if unknown. */
  startedAt: number
  /** When you first climbed the stair after passing the Test: Floor 1 done. 0 until then. */
  finishedAt: number
}

export type ValleyAction =
  | { type: 'heardBright' }
  | { type: 'metBright' }
  | { type: 'visit'; id: ZoneId }
  | { type: 'clear'; id: ZoneId }
  | { type: 'solve'; level: string }
  | { type: 'openGate' }
  /** Bright's Test is over: passed, or the places you slipped on (they become your Service). */
  | { type: 'testResult'; passed: boolean; slipped: ZoneId[] }
  /** You practised a place in Bright's Service. */
  | { type: 'serve'; id: ZoneId }
  /** You woke in the valley: starts the clock, once. */
  | { type: 'start'; at: number }
  /** You climbed the stair with the Test passed: Floor 1 is done, once. */
  | { type: 'finish'; at: number }
  /** Replace everything with saved progress (parsed leniently): dev presets, and later, loading from an account. */
  | { type: 'load'; progress: unknown }
  | { type: 'reset' }

export function initialValley(): ValleyProgress {
  return { heardBright: false, metBright: false, visited: [], cleared: [], solved: [], gateOpen: false, testAttempts: 0, testPassed: false, service: [], startedAt: 0, finishedAt: 0 }
}

const validTime = (t: unknown): t is number => typeof t === 'number' && Number.isFinite(t) && t > 0
const isZone = (id: unknown): id is ZoneId => FIRST_LIGHT_ZONES.some((z) => z.id === id)

export function valleyReducer(s: ValleyProgress, a: ValleyAction): ValleyProgress {
  switch (a.type) {
    case 'heardBright':
      return s.heardBright ? s : { ...s, heardBright: true }
    case 'metBright':
      return s.metBright ? s : { ...s, heardBright: true, metBright: true }
    case 'visit':
      return !isZone(a.id) || s.visited.includes(a.id) ? s : { ...s, visited: [...s.visited, a.id] }
    case 'clear':
      return !isZone(a.id) || s.cleared.includes(a.id)
        ? s
        : { ...s, cleared: [...s.cleared, a.id], visited: s.visited.includes(a.id) ? s.visited : [...s.visited, a.id] }
    case 'solve':
      return typeof a.level !== 'string' || s.solved.includes(a.level) ? s : { ...s, solved: [...s.solved, a.level] }
    case 'openGate':
      return { ...s, gateOpen: true }
    case 'testResult': {
      if (s.testPassed) return s
      const slipped = [...new Set((a.slipped ?? []).filter(isZone))]
      // Failing with nothing to practise can't happen, but never leave you stuck: practise everywhere.
      const service = a.passed ? [] : slipped.length ? slipped : FIRST_LIGHT_ZONES.map((z) => z.id)
      return { ...s, testAttempts: s.testAttempts + 1, testPassed: a.passed === true, service }
    }
    case 'serve':
      return s.service.includes(a.id) ? { ...s, service: s.service.filter((z) => z !== a.id) } : s
    case 'start':
      return s.startedAt || !validTime(a.at) ? s : { ...s, startedAt: a.at }
    case 'finish':
      return s.finishedAt || !s.testPassed || !validTime(a.at) ? s : { ...s, finishedAt: a.at }
    case 'load':
      return parseValley(a.progress)
    case 'reset':
      return initialValley()
  }
}

/** Where Bright waits once the valley is in order: by the gate, ready to face the Tangle with you. */
export const BRIGHT_AT_GATE: [number, number] = [7, -152]

/** Where Bright waits once the gate is open: in the Clearing, at the foot of the stair, to give his Test. */
export const BRIGHT_IN_CLEARING: [number, number] = [8, -184]

/** Where Bright is: at his camp, by the gate once the valley is in order, and in the Clearing once it's open. */
export const brightAt = (s: ValleyProgress): [number, number] =>
  s.gateOpen ? BRIGHT_IN_CLEARING : s.cleared.length >= FIRST_LIGHT_ZONES.length ? BRIGHT_AT_GATE : BRIGHT_CAMP

/** Whether you may take Bright's Test now: the gate is open, you haven't passed, and your Service is done. */
export const testReady = (s: ValleyProgress) => s.gateOpen && !s.testPassed && s.service.length === 0

/** A zone's pad is open once Bright has sent you out and the zones it builds on are cleared. */
export function zoneOpen(s: ValleyProgress, id: ZoneId): boolean {
  const zone = FIRST_LIGHT_ZONES.find((z) => z.id === id)
  return !!zone && s.metBright && zone.needs.every((n) => s.cleared.includes(n))
}

/** Parse saved progress leniently: anything malformed starts fresh rather than crashing. */
export function parseValley(raw: unknown): ValleyProgress {
  if (typeof raw !== 'object' || raw === null) return initialValley()
  const r = raw as Record<string, unknown>
  const zones = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter(isZone))] : [])
  return {
    heardBright: r.heardBright === true,
    metBright: r.metBright === true,
    visited: zones(r.visited),
    cleared: zones(r.cleared),
    solved: Array.isArray(r.solved) ? [...new Set(r.solved.filter((x): x is string => typeof x === 'string' && x.length < 40))].slice(0, 100) : [],
    gateOpen: r.gateOpen === true,
    testAttempts: Number.isInteger(r.testAttempts) && (r.testAttempts as number) >= 0 ? Math.min(r.testAttempts as number, 1000) : 0,
    testPassed: r.testPassed === true,
    service: zones(r.service),
    startedAt: validTime(r.startedAt) ? r.startedAt : 0,
    finishedAt: r.testPassed === true && validTime(r.finishedAt) ? r.finishedAt : 0,
  }
}

/** XP earned on the floor: each place in order is worth its pad's XP. */
export const valleyXp = (s: ValleyProgress) => FIRST_LIGHT_ZONES.filter((z) => s.cleared.includes(z.id)).reduce((n, z) => n + z.xp, 0)

/** Where you come back to: the Waking Glade, or the Clearing (Floor 1's checkpoint) once the gate is open. */
export const valleyCheckpoint = (s: ValleyProgress): Checkpoint => (s.gateOpen ? 'clearing' : 'glade')

/** What your nameplate says in the Clearing: passed Bright's Test, in his Service, or nothing yet. */
export const valleyStanding = (s: ValleyProgress): Standing => (s.testPassed ? 'passed' : s.service.length ? 'service' : '')

/**
 * The stair up, at the back of the Clearing. It is sealed until you pass
 * Bright's Test; climbing it then ends the floor. `top` is where the ending
 * starts: the landing above the last step.
 */
export const THE_STAIR = { x: 0, halfWidth: 3, top: -192, landing: 2 }
/** True standing at the top of the stair (feet on the last step or the landing). */
export const onStairTop = (x: number, feetY: number, z: number) =>
  Math.abs(x - THE_STAIR.x) <= THE_STAIR.halfWidth && z <= THE_STAIR.top && feetY > THE_STAIR.landing - 0.2
