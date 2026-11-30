// First Light's hands-on puzzles for the places the card bot doesn't cover
// (docs/design/floors/01-first-light.md §3): bits at Switchback Falls,
// variables at the Market, sorting at the Log Jam, searching at the Lost
// Library, stacks and queues at the Bakery and the Quay, and maps at the
// Ferry Stones. Pure and shared: the client draws each puzzle and lets the
// Climber play; the server re-checks the answer with the same `grade()`.

import type { ZoneId } from '../floors/firstLight.ts'

interface Base {
  id: string
  zone: ZoneId
  title: string
  /** Bright sets the scene. */
  brief: string
  /** Bright's nudge after a miss. */
  hint: string
  /** What you just learned, in a sentence, shown on a pass. */
  lesson: string
}

/** Lamps on a sluice gate, the left one worth the most. Make a number, or read one. */
export interface BitsLevel extends Base {
  kind: 'bits'
  lamps: number
  /** Show each lamp's value under it (the first level does). */
  showValues: boolean
  mode: 'make' | 'read'
  /** make: the number to light up. */
  target?: number
  /** read: the lamps already lit, left to right. */
  pattern?: boolean[]
}

/** An expression over labelled boxes. */
export type Expr = { n: number } | { box: string } | { add: [Expr, Expr] } | { sub: [Expr, Expr] }
export interface BoxStep {
  set: string
  to: Expr
}
/** The Market: follow the steps and say what each box holds at closing. */
export interface BoxesLevel extends Base {
  kind: 'boxes'
  boxes: string[]
  steps: BoxStep[]
}

/** Logs in the river: swap them into order, within the rules. */
export interface LogsLevel extends Base {
  kind: 'logs'
  logs: number[]
  /** 'any': swap any two logs; 'adjacent': only neighbours. */
  rule: 'any' | 'adjacent'
  /** At most this many swaps. */
  maxSwaps?: number
}

/** The library: open shelves to find one book, in at most so many looks. */
export interface ShelvesLevel extends Base {
  kind: 'shelves'
  /** The book number on each shelf, left to right. */
  books: number[]
  /** Whether the shelf is in order (and the Climber is told so). */
  sorted: boolean
  target: number
  maxLooks: number
}

/** The bakery: plates come off the line in order; stack them and serve the order customers want. */
export interface StackLevel extends Base {
  kind: 'stack'
  incoming: string[]
  wanted: string[]
  /** Seals on a gate rather than plates at the bakery (only the wording changes). */
  seals?: boolean
}

/** The quay: boats arrive and leave. Say the order they leave in. */
export interface QueueLevel extends Base {
  kind: 'queue'
  events: ({ arrive: string } | { depart: true })[]
  /** People queuing at a gate rather than boats at the quay (only the wording changes). */
  people?: boolean
}

export interface Island {
  id: string
  /** Map position, 0..100. */
  x: number
  y: number
}
/** The Ferry Stones: islands and the stones between them. */
export interface IslandsLevel extends Base {
  kind: 'islands'
  islands: Island[]
  /** Stepping-stone crossings: [from, to, minutes]. Both ways. */
  bridges: [string, string, number][]
  start: string
  /** reach: get to `goal`; tour: visit every island; quickest: reach `goal` in the fewest minutes. */
  mode: 'reach' | 'tour' | 'quickest'
  goal?: string
  /** At most this many crossings (tour). */
  maxMoves?: number
}

export type PuzzleLevel = BitsLevel | BoxesLevel | LogsLevel | ShelvesLevel | StackLevel | QueueLevel | IslandsLevel
export type PuzzleKind = PuzzleLevel['kind']

export type PuzzleVerdict = { ok: true } | { ok: false; reason: string }
const no = (reason: string): PuzzleVerdict => ({ ok: false, reason })
const YES: PuzzleVerdict = { ok: true }

// ---- the rules -----------------------------------------------------------

/** The value of lamps, left to right (left is worth the most). */
export const bitsValue = (lamps: boolean[]) => lamps.reduce((n, on) => n * 2 + (on ? 1 : 0), 0)
/** What each lamp is worth, left to right: …, 4, 2, 1. */
export const lampValues = (n: number) => Array.from({ length: n }, (_, i) => 2 ** (n - 1 - i))

export function evalExpr(e: Expr, boxes: Record<string, number>): number {
  if ('n' in e) return e.n
  if ('box' in e) return boxes[e.box] ?? 0
  if ('add' in e) return evalExpr(e.add[0], boxes) + evalExpr(e.add[1], boxes)
  return evalExpr(e.sub[0], boxes) - evalExpr(e.sub[1], boxes)
}

/** Every box's value after each step (index 0 is before the first step; every box starts at 0). */
export function runBoxes(level: BoxesLevel): Record<string, number>[] {
  const now: Record<string, number> = Object.fromEntries(level.boxes.map((b) => [b, 0]))
  const out = [{ ...now }]
  for (const st of level.steps) {
    now[st.set] = evalExpr(st.to, now)
    out.push({ ...now })
  }
  return out
}

/** A step in plain words: "Put 3 in apples", "apples becomes apples + pears". */
export function describeStep(st: BoxStep): string {
  const show = (e: Expr): string =>
    'n' in e ? String(e.n) : 'box' in e ? e.box : 'add' in e ? `${show(e.add[0])} + ${show(e.add[1])}` : `${show(e.sub[0])} − ${show(e.sub[1])}`
  return 'n' in st.to ? `Put ${st.to.n} in ${st.set}` : `${st.set} becomes ${show(st.to)}`
}

/** Apply swaps to logs; null if a swap breaks the rules. */
export function swapLogs(level: LogsLevel, swaps: [number, number][]): number[] | null {
  const logs = [...level.logs]
  for (const [i, j] of swaps) {
    if (!Number.isInteger(i) || !Number.isInteger(j) || i === j || i < 0 || j < 0 || i >= logs.length || j >= logs.length) return null
    if (level.rule === 'adjacent' && Math.abs(i - j) !== 1) return null
    ;[logs[i], logs[j]] = [logs[j], logs[i]]
  }
  return logs
}
const isSorted = (xs: number[]) => xs.every((x, i) => i === 0 || xs[i - 1] <= x)

/** The fewest swaps that sort these logs under the level's rule (for hints and tests). */
export function fewestSwaps(level: LogsLevel): number {
  const xs = level.logs
  if (level.rule === 'adjacent') {
    let inv = 0
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) if (xs[i] > xs[j]) inv++
    return inv
  }
  const order = xs.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0])
  const seen = new Array(xs.length).fill(false)
  let swaps = 0
  for (let i = 0; i < xs.length; i++) {
    let len = 0
    for (let j = i; !seen[j]; j = order[j][1]) {
      seen[j] = true
      len++
    }
    if (len > 1) swaps += len - 1
  }
  return swaps
}

/** Serve plates with push/pop; returns the order served, or null if a pop finds the stack empty. */
export function runStack(level: StackLevel, moves: ('push' | 'pop')[]): string[] | null {
  const line = [...level.incoming]
  const stack: string[] = []
  const served: string[] = []
  for (const m of moves) {
    if (m === 'push') {
      const next = line.shift()
      if (next === undefined) return null
      stack.push(next)
    } else {
      const top = stack.pop()
      if (top === undefined) return null
      served.push(top)
    }
  }
  return served
}

/** The order boats leave the quay: first come, first served. */
export function runQueue(level: QueueLevel): string[] {
  const q: string[] = []
  const left: string[] = []
  for (const e of level.events) {
    if ('arrive' in e) q.push(e.arrive)
    else {
      const b = q.shift()
      if (b !== undefined) left.push(b)
    }
  }
  return left
}

const bridgeCost = (level: IslandsLevel, a: string, b: string) => level.bridges.find(([x, y]) => (x === a && y === b) || (x === b && y === a))?.[2]

/** The quickest time between two islands (Dijkstra), for grading and hints. */
export function quickest(level: IslandsLevel, from: string, to: string): number {
  const dist = new Map(level.islands.map((i) => [i.id, Infinity]))
  dist.set(from, 0)
  const open = new Set(level.islands.map((i) => i.id))
  while (open.size) {
    const u = [...open].reduce((a, b) => (dist.get(a)! <= dist.get(b)! ? a : b))
    open.delete(u)
    for (const [a, b, c] of level.bridges) {
      const v = a === u ? b : b === u ? a : null
      if (v && open.has(v) && dist.get(u)! + c < dist.get(v)!) dist.set(v, dist.get(u)! + c)
    }
  }
  return dist.get(to)!
}

/** A route's total minutes, or null if it crosses where there are no stones. */
export function routeCost(level: IslandsLevel, route: string[]): number | null {
  let total = 0
  for (let i = 1; i < route.length; i++) {
    const c = bridgeCost(level, route[i - 1], route[i])
    if (c === undefined) return null
    total += c
  }
  return total
}

// ---- grading -----------------------------------------------------------------

const isBools = (v: unknown): v is boolean[] => Array.isArray(v) && v.every((x) => typeof x === 'boolean')
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')

/** Is this answer right? `answer` is untrusted: anything malformed is just wrong. */
export function grade(level: PuzzleLevel, answer: unknown): PuzzleVerdict {
  switch (level.kind) {
    case 'bits': {
      if (level.mode === 'read') return answer === bitsValue(level.pattern!) ? YES : no(`Not quite: those lamps don't make ${String(answer)}.`)
      if (!isBools(answer) || answer.length !== level.lamps) return no('Set every lamp on or off.')
      const v = bitsValue(answer)
      return v === level.target ? YES : no(`Those lamps make ${v}, not ${level.target}.`)
    }
    case 'boxes': {
      const final = runBoxes(level).at(-1)!
      if (typeof answer !== 'object' || answer === null) return no('Fill in every box.')
      const a = answer as Record<string, unknown>
      const wrong = level.boxes.filter((b) => a[b] !== final[b])
      return wrong.length === 0 ? YES : no(`Check ${wrong.join(' and ')} again.`)
    }
    case 'logs': {
      if (!Array.isArray(answer) || answer.length > 200 || !answer.every((s) => Array.isArray(s) && s.length === 2)) return no('Not a list of swaps.')
      const logs = swapLogs(level, answer as [number, number][])
      if (!logs) return no(level.rule === 'adjacent' ? 'Only logs next to each other can swap here.' : 'That swap is not allowed.')
      if (!isSorted(logs)) return no('The logs are not in order yet.')
      if (level.maxSwaps !== undefined && answer.length > level.maxSwaps) return no(`In order, but in ${answer.length} swaps. It can be done in ${level.maxSwaps}.`)
      return YES
    }
    case 'shelves': {
      if (!Array.isArray(answer) || !answer.every((i) => Number.isInteger(i) && i >= 0 && i < level.books.length)) return no('Not a list of shelves.')
      if (new Set(answer).size !== answer.length) return no('You opened the same shelf twice.')
      if (level.books[answer.at(-1) as number] !== level.target) return no("You haven't found the book yet.")
      return answer.length <= level.maxLooks ? YES : no(`Found it, but in ${answer.length} looks. You only get ${level.maxLooks}.`)
    }
    case 'stack': {
      if (!Array.isArray(answer) || answer.length > 100 || !answer.every((m) => m === 'push' || m === 'pop')) return no('Not a list of moves.')
      const served = runStack(level, answer as ('push' | 'pop')[])
      if (!served) return no('You tried to take a plate that was not there.')
      const ok = served.length === level.wanted.length && served.every((p, i) => p === level.wanted[i])
      return ok ? YES : no('The customers got their plates in the wrong order.')
    }
    case 'queue': {
      const want = runQueue(level)
      return isStrings(answer) && answer.length === want.length && answer.every((b, i) => b === want[i]) ? YES : no('That is not the order they leave in.')
    }
    case 'islands': {
      if (!isStrings(answer) || answer.length < 1 || answer.length > 40 || answer[0] !== level.start) return no(`Start from ${level.start}.`)
      const cost = routeCost(level, answer)
      if (cost === null) return no("There are no stones between two of those islands.")
      if (level.mode === 'tour') {
        const missed = level.islands.filter((i) => !answer.includes(i.id))
        if (missed.length) return no(`You missed ${missed.map((i) => i.id).join(', ')}.`)
        return level.maxMoves === undefined || answer.length - 1 <= level.maxMoves ? YES : no(`Every island, but in ${answer.length - 1} crossings. You only have ${level.maxMoves}.`)
      }
      if (answer.at(-1) !== level.goal) return no(`You haven't reached ${level.goal} yet.`)
      if (level.mode === 'quickest') {
        const best = quickest(level, level.start, level.goal!)
        return cost === best ? YES : no(`You got there in ${cost} minutes. There's a quicker way.`)
      }
      return YES
    }
  }
}
