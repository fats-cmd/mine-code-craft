// The card bot: Floor 1's lantern-bot, programmed with cards instead of code
// (docs/design/floors/01-first-light.md §4; the Machine family in
// docs/design/CHALLENGES.md). Pure and shared: the client runs it to animate
// a program step by step, and the server re-runs the same program on a
// level's hidden layouts to grade it.

// ---- the world ------------------------------------------------------------

/**
 * A layout is rows of characters, north at the top:
 *   .  grass (walkable)     =  path (walkable)       #  tree (blocks)
 *   ~  river (you fall in)  H  the bot's home        S  a sack of grain
 *   M  the mill's store
 * The bot's start is given separately, so any cell can hold it.
 */
export interface Layout {
  rows: string[]
  /** The bot's start: column, row and facing. Its cell is walkable grass. */
  start: { x: number; y: number; dir: Dir }
}

export type Dir = 'N' | 'E' | 'S' | 'W'
export type Cell = 'grass' | 'path' | 'tree' | 'water' | 'home' | 'sack' | 'mill'

const CELL: Record<string, Cell> = { '.': 'grass', '=': 'path', '#': 'tree', '~': 'water', H: 'home', S: 'sack', M: 'mill' }
const STEP: Record<Dir, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }
const LEFT: Record<Dir, Dir> = { N: 'W', W: 'S', S: 'E', E: 'N' }
const RIGHT: Record<Dir, Dir> = { N: 'E', E: 'S', S: 'W', W: 'N' }

export function cellAt(layout: Layout, x: number, y: number): Cell | 'outside' {
  const row = layout.rows[y]
  if (!row || x < 0 || x >= row.length) return 'outside'
  return CELL[row[x]] ?? 'grass'
}

// ---- the cards ------------------------------------------------------------

/** What the bot can check before acting. */
export type Cond =
  | 'clear-ahead' // the next cell is walkable
  | 'water-ahead'
  | 'tree-ahead'
  | 'on-sack' // standing on a sack
  | 'at-mill' // standing on the mill's store
  | 'carrying' // holding a sack
  | 'store-full' // every sack has been delivered
  | 'at-home'

export type Card =
  | { op: 'step' }
  | { op: 'left' }
  | { op: 'right' }
  | { op: 'pick' }
  | { op: 'drop' }
  | { op: 'repeat'; times: number; body: Card[] }
  | { op: 'until'; cond: Cond; body: Card[] }
  | { op: 'if'; cond: Cond; then: Card[]; else: Card[] }

export type Op = Card['op']
export const CONDS: readonly Cond[] = ['clear-ahead', 'water-ahead', 'tree-ahead', 'on-sack', 'at-mill', 'carrying', 'store-full', 'at-home']

/** How many cards a program uses: every card counts once, including blocks. */
export function cardCount(program: Card[]): number {
  let n = 0
  for (const c of program) {
    n += 1
    if (c.op === 'repeat' || c.op === 'until') n += cardCount(c.body)
    if (c.op === 'if') n += cardCount(c.then) + cardCount(c.else)
  }
  return n
}

/** The ops a program uses, so a level can refuse cards it hasn't taught. */
export function opsUsed(program: Card[], into = new Set<Op>()): Set<Op> {
  for (const c of program) {
    into.add(c.op)
    if (c.op === 'repeat' || c.op === 'until') opsUsed(c.body, into)
    if (c.op === 'if') {
      opsUsed(c.then, into)
      opsUsed(c.else, into)
    }
  }
  return into
}

// ---- running ----------------------------------------------------------------

/** Where a card sits in a program: indexes down through blocks ("then"/"else" pick a branch). */
export type CardPath = (number | 'then' | 'else')[]

export interface BotState {
  x: number
  y: number
  dir: Dir
  carrying: boolean
  /** Sacks delivered to the mill. */
  delivered: number
  /** Cells whose sack has been picked up ("x,y"). */
  taken: string[]
}

export interface Frame extends BotState {
  /** The card that produced this frame (none for the start). */
  card: CardPath | null
}

export type Outcome =
  | { kind: 'home' } // reached home (home levels)
  | { kind: 'stocked' } // every sack delivered (mill levels)
  | { kind: 'splash' } // walked into the river
  | { kind: 'bump' } // walked into a tree or off the map
  | { kind: 'fumble'; reason: string } // picked up nothing, dropped nothing, carried two
  | { kind: 'stopped' } // the cards ran out before the goal
  | { kind: 'too-long' } // ran for too many steps (a loop that never ends)

export interface RunResult {
  frames: Frame[]
  outcome: Outcome
}

/** What a level asks for: reach home, or deliver every sack to the mill. */
export type Goal = 'home' | 'stock'

export const MAX_STEPS = 400

function sackCount(layout: Layout): number {
  return layout.rows.join('').split('S').length - 1
}

/** Run a program on a layout. Deterministic; stops at the goal, a mishap, the end of the cards or MAX_STEPS. */
export function run(program: Card[], layout: Layout, goal: Goal): RunResult {
  const s: BotState = { ...layout.start, carrying: false, delivered: 0, taken: [] }
  const frames: Frame[] = [{ ...s, taken: [], card: null }]
  const sacks = sackCount(layout)
  let actions = 0
  let ended: Outcome | null = null

  const here = () => cellAt(layout, s.x, s.y)
  const ahead = () => {
    const [dx, dy] = STEP[s.dir]
    return cellAt(layout, s.x + dx, s.y + dy)
  }
  const sackHere = () => here() === 'sack' && !s.taken.includes(`${s.x},${s.y}`)
  const done = () => (goal === 'home' ? here() === 'home' : s.delivered >= sacks)

  const test = (c: Cond): boolean => {
    const a = ahead()
    switch (c) {
      case 'clear-ahead':
        return a !== 'tree' && a !== 'water' && a !== 'outside'
      case 'water-ahead':
        return a === 'water'
      case 'tree-ahead':
        return a === 'tree' || a === 'outside'
      case 'on-sack':
        return sackHere()
      case 'at-mill':
        return here() === 'mill'
      case 'carrying':
        return s.carrying
      case 'store-full':
        return s.delivered >= sacks
      case 'at-home':
        return here() === 'home'
    }
  }

  const record = (card: CardPath) => frames.push({ ...s, taken: [...s.taken], card })

  // Returns false once the run has ended.
  const exec = (cards: Card[], path: CardPath): boolean => {
    for (let i = 0; i < cards.length; i++) {
      if (ended) return false
      const c = cards[i]
      const at = [...path, i]
      if (c.op === 'repeat' || c.op === 'until' || c.op === 'if') {
        if (c.op === 'repeat') {
          for (let k = 0; k < c.times; k++) if (!exec(c.body, at)) return false
        } else if (c.op === 'until') {
          while (!test(c.cond)) {
            // An empty or action-less body can never change the answer: that's forever.
            if (c.body.length === 0 || ++actions > MAX_STEPS) {
              ended = { kind: 'too-long' }
              return false
            }
            if (!exec(c.body, at)) return false
          }
        } else if (!exec(test(c.cond) ? c.then : c.else, [...at, test(c.cond) ? 'then' : 'else'])) return false
        continue
      }
      if (++actions > MAX_STEPS) {
        ended = { kind: 'too-long' }
        return false
      }
      switch (c.op) {
        case 'left':
          s.dir = LEFT[s.dir]
          break
        case 'right':
          s.dir = RIGHT[s.dir]
          break
        case 'step': {
          const [dx, dy] = STEP[s.dir]
          const next = cellAt(layout, s.x + dx, s.y + dy)
          if (next === 'tree' || next === 'outside') ended = { kind: 'bump' }
          else {
            s.x += dx
            s.y += dy
            if (next === 'water') ended = { kind: 'splash' }
          }
          break
        }
        case 'pick':
          if (s.carrying) ended = { kind: 'fumble', reason: 'already carrying a sack' }
          else if (!sackHere()) ended = { kind: 'fumble', reason: 'no sack here' }
          else {
            s.carrying = true
            s.taken.push(`${s.x},${s.y}`)
          }
          break
        case 'drop':
          if (!s.carrying) ended = { kind: 'fumble', reason: 'not carrying anything' }
          else if (here() !== 'mill') ended = { kind: 'fumble', reason: 'dropped it away from the mill' }
          else {
            s.carrying = false
            s.delivered += 1
          }
          break
      }
      record(at)
      if (!ended && done()) ended = { kind: goal === 'home' ? 'home' : 'stocked' }
      if (ended) return false
    }
    return true
  }

  if (done()) ended = { kind: goal === 'home' ? 'home' : 'stocked' }
  else exec(program, [])
  return { frames, outcome: ended ?? { kind: 'stopped' } }
}

export const succeeded = (o: Outcome) => o.kind === 'home' || o.kind === 'stocked'

/** One line a beginner can read, for when a run goes wrong. */
export function explain(o: Outcome): string {
  switch (o.kind) {
    case 'home':
      return 'Home!'
    case 'stocked':
      return 'Every sack is in the mill.'
    case 'splash':
      return 'Splash! The bot walked into the river.'
    case 'bump':
      return 'Bonk. The bot walked into a tree.'
    case 'fumble':
      return `The bot got confused: ${o.reason}.`
    case 'stopped':
      return 'The cards ran out before the bot got there.'
    case 'too-long':
      return 'The bot kept going and going. Does something repeat forever?'
  }
}

// ---- untrusted programs ---------------------------------------------------

/** Caps on what a client may send. */
export const MAX_CARDS = 40
export const MAX_REPEAT = 20
const MAX_DEPTH = 4

/** Parse an untrusted program, or say why not. */
export function parseProgram(raw: unknown): { ok: true; program: Card[] } | { ok: false; reason: string } {
  let count = 0
  const fail = (reason: string) => ({ ok: false as const, reason })
  const list = (v: unknown, depth: number): Card[] | string => {
    if (!Array.isArray(v)) return 'not a list of cards'
    if (depth > MAX_DEPTH) return 'blocks nested too deep'
    const out: Card[] = []
    for (const item of v) {
      if (++count > MAX_CARDS) return 'too many cards'
      if (typeof item !== 'object' || item === null) return 'not a card'
      const c = item as Record<string, unknown>
      switch (c.op) {
        case 'step':
        case 'left':
        case 'right':
        case 'pick':
        case 'drop':
          out.push({ op: c.op })
          break
        case 'repeat': {
          if (!Number.isInteger(c.times) || (c.times as number) < 1 || (c.times as number) > MAX_REPEAT) return 'repeat needs 1 to 20 times'
          const body = list(c.body, depth + 1)
          if (typeof body === 'string') return body
          out.push({ op: 'repeat', times: c.times as number, body })
          break
        }
        case 'until':
        case 'if': {
          if (!CONDS.includes(c.cond as Cond)) return 'unknown condition'
          if (c.op === 'until') {
            const body = list(c.body, depth + 1)
            if (typeof body === 'string') return body
            out.push({ op: 'until', cond: c.cond as Cond, body })
          } else {
            const then = list(c.then, depth + 1)
            if (typeof then === 'string') return then
            const els = list(c.else ?? [], depth + 1)
            if (typeof els === 'string') return els
            out.push({ op: 'if', cond: c.cond as Cond, then, else: els })
          }
          break
        }
        default:
          return 'unknown card'
      }
    }
    return out
  }
  const program = list(raw, 0)
  return typeof program === 'string' ? fail(program) : { ok: true, program }
}
