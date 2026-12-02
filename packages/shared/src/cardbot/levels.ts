// The card bot's levels, by place (docs/design/floors/01-first-light.md §3).
// Each place teaches one idea in four beats: introduce it, develop it, twist
// it, combine it. A level's visible layout is what the Climber sees; its
// hidden layouts (./hidden.ts, server only) make sure a program really uses
// the idea instead of fitting one picture.

import type { ZoneId } from '../floors/firstLight.ts'
import type { Card, Cond, Goal, Layout, Op, Outcome } from './cardbot.ts'

export interface CardBotLevel {
  id: string
  zone: ZoneId
  title: string
  /** Bright sets the scene. */
  brief: string
  goal: Goal
  layout: Layout
  /** The cards on offer. */
  ops: Op[]
  /** The checks on offer for if / until cards. */
  conds: Cond[]
  /** At most this many cards (forces the idea: e.g. a repeat). */
  maxCards?: number
  /** Cards already laid out (Fix levels: one of them is wrong). */
  starter?: Card[]
  /** Bright's nudge after a miss. */
  hint: string
  /** What you just learned, in a sentence, shown on a pass. */
  lesson: string
}

const MOVES: Op[] = ['step', 'left', 'right']

/**
 * The deep woods: start at (1, 4) facing east, a fork at (3, 4) and a second
 * fork two steps on. The night the Climber sees has a tree at the first fork
 * (turn left) and water at the second (turn right); hidden.ts has the others.
 */
const W = '#########'
const DEEP_WOODS_TREE_WATER: Layout = { rows: [W, '###~#####', '###==H###', '###=#####', '#===#####', W, W], start: { x: 1, y: 4, dir: 'E' } }
const s = (): Card => ({ op: 'step' })
const L = (): Card => ({ op: 'left' })
const R = (): Card => ({ op: 'right' })

export const CARDBOT_LEVELS: readonly CardBotLevel[] = [
  // ---- the Lantern Road: an algorithm is steps, in order ----------------
  {
    id: 'lantern-1',
    zone: 'lantern-road',
    title: 'First steps',
    brief: "This little lantern-bot only does exactly what the cards say, in order. Lay down enough 'step' cards to walk it home.",
    goal: 'home',
    layout: { rows: ['#######', '#=====H', '#######'], start: { x: 1, y: 1, dir: 'E' } },
    ops: MOVES,
    conds: [],
    hint: 'Count the squares between the bot and its house. One step card moves one square.',
    lesson: 'A list of steps, carried out in order, is an algorithm. You just wrote your first one.',
  },
  {
    id: 'lantern-2',
    zone: 'lantern-road',
    title: 'The bend',
    brief: "Roads bend. 'Turn' cards spin the bot on the spot, a quarter turn at a time, without moving it.",
    goal: 'home',
    layout: { rows: ['########', '#===####', '###=####', '###====H'], start: { x: 1, y: 1, dir: 'E' } },
    ops: MOVES,
    conds: [],
    hint: "Turns are from the bot's point of view. Picture yourself walking the road: which way do you turn at the corner?",
    lesson: 'Order matters: the same cards in a different order take the bot somewhere else.',
  },
  {
    id: 'lantern-3',
    zone: 'lantern-road',
    title: 'The wrong card',
    brief: "Someone laid these cards before you, and the bot keeps ending up in the river. Find the wrong card and fix it. That's called debugging.",
    goal: 'home',
    layout: {
      rows: ['#########', '#====...#', '#...=...#', '~~~~=~~~~', '#...===H#'],
      start: { x: 1, y: 1, dir: 'E' },
    },
    ops: MOVES,
    conds: [],
    starter: [s(), s(), R(), s(), s(), s(), L(), s(), s(), s()],
    hint: 'Run it and watch where it goes wrong. The mistake is usually a card or two before the splash.',
    lesson: "A bug is just a wrong step. Watching the program run is how you find it. That's debugging.",
  },
  {
    id: 'lantern-4',
    zone: 'lantern-road',
    title: 'The long road',
    brief: 'All the way home this time: around the trees and over the bridge.',
    goal: 'home',
    layout: {
      rows: ['##########', '#===######', '###=######', '###===####', '#####=####', '~~~~~=~~~~', '#####===H#'],
      start: { x: 1, y: 1, dir: 'E' },
    },
    ops: MOVES,
    conds: [],
    hint: 'Break it into pieces: get to the first corner, run it, then add the next piece.',
    lesson: 'Big problems are small steps strung together. Building it piece by piece and testing as you go is how programmers work.',
  },

  // ---- the Forking Woods: decisions --------------------------------------
  {
    id: 'woods-1',
    zone: 'forking-woods',
    title: 'Read the sign',
    brief: "The woods change every night: sometimes a tree blocks the road and it bends left. An 'if' card lets the bot check before it acts.",
    goal: 'home',
    layout: { rows: ['###H###', '###=###', '#===###', '#######'], start: { x: 1, y: 2, dir: 'E' } },
    ops: [...MOVES, 'if'],
    conds: ['tree-ahead', 'clear-ahead'],
    hint: "Your cards also run on a night when the road goes straight on. Use 'if tree ahead' so the bot only turns when it must.",
    lesson: 'An if lets one program handle different situations: it checks, then decides.',
  },
  {
    id: 'woods-2',
    zone: 'forking-woods',
    title: 'Water or road',
    brief: "Now it's the river that moves. If there's water ahead, the bot must turn right; otherwise it goes straight on.",
    goal: 'home',
    layout: { rows: ['#######', '#===~~#', '###=###', '###H###'], start: { x: 1, y: 1, dir: 'E' } },
    ops: [...MOVES, 'if'],
    conds: ['water-ahead', 'tree-ahead', 'clear-ahead'],
    hint: "Check for water at the fork. What should happen 'otherwise'? Maybe nothing at all.",
    lesson: 'If and otherwise (else) are the two branches of every decision a program makes.',
  },
  {
    id: 'woods-3',
    zone: 'forking-woods',
    title: 'Two forks',
    brief: 'The deep woods have two forks. A tree might block the first, water the second. One program has to handle every night.',
    goal: 'home',
    layout: DEEP_WOODS_TREE_WATER,
    ops: [...MOVES, 'if'],
    conds: ['tree-ahead', 'water-ahead', 'clear-ahead'],
    hint: 'Treat each fork on its own: walk to it, decide, walk on. Then the next.',
    lesson: 'Programs combine decisions with steps. Each if handles one choice, wherever it comes.',
  },

  // ---- the Mill: loops ---------------------------------------------------
  {
    id: 'mill-1',
    zone: 'the-mill',
    title: 'Three cards',
    brief: "Twelve steps to the mill, but you've only got three cards. Good thing there's a 'repeat' card: it runs the cards inside it again and again.",
    goal: 'home',
    layout: { rows: ['###############', '#............H#', '###############'], start: { x: 1, y: 1, dir: 'E' } },
    ops: [...MOVES, 'repeat'],
    conds: [],
    maxCards: 3,
    hint: "Put one 'step' inside a 'repeat', and set how many times.",
    lesson: 'A loop repeats work so you only write it once.',
  },
  {
    id: 'mill-2',
    zone: 'the-mill',
    title: 'Four sacks',
    brief: 'Carry each sack down to the store below it. Every trip is the same, so write one trip and repeat it.',
    goal: 'stock',
    layout: { rows: ['######', '#SSSS#', '#MMMM#', '######'], start: { x: 1, y: 1, dir: 'E' } },
    ops: [...MOVES, 'pick', 'drop', 'repeat'],
    conds: [],
    maxCards: 12,
    hint: 'Write the first trip in full: pick up, down to the store, drop, then over to the next sack facing the same way you started.',
    lesson: 'When a job is the same each time, a loop does it for any number of rounds.',
  },
  {
    id: 'mill-3',
    zone: 'the-mill',
    title: 'However many sacks',
    brief: "The harvest is different every day: three sacks, five, six. 'Repeat until' keeps going until something is true.",
    goal: 'stock',
    layout: { rows: ['######', '#SSSS#', '#MMMM#', '######'], start: { x: 1, y: 1, dir: 'E' } },
    ops: [...MOVES, 'pick', 'drop', 'repeat', 'until'],
    conds: ['store-full', 'on-sack', 'carrying'],
    maxCards: 12,
    hint: "Repeat a fixed number of times only works for one harvest. Repeat until the store is full works for all of them.",
    lesson: "Some loops count, some wait for a condition. 'Until' is how programs handle work of unknown size.",
  },
]

/**
 * Glitch fights: one small card-bot puzzle each, on an idea a place has
 * already taught. Short on purpose: a Glitch on the path is practice spaced
 * out over the walk, not a new lesson.
 */
export const GLITCH_LEVELS: readonly CardBotLevel[] = [
  {
    id: 'glitch-skitter-1',
    zone: 'lantern-road',
    title: 'Untangle its steps',
    brief: "A Skitterstep! It's made of steps in the wrong order. Lay the right ones and it falls apart.",
    goal: 'home',
    layout: { rows: ['#####', '#==H#', '#=###', '#####'], start: { x: 1, y: 2, dir: 'N' } },
    ops: MOVES,
    conds: [],
    hint: 'Up one, then a turn. Which way does the road go?',
    lesson: 'Zapped! Right steps, right order.',
  },
  {
    id: 'glitch-skitter-2',
    zone: 'lantern-road',
    title: 'Untangle its steps',
    brief: 'Another Skitterstep. This one starts you facing a tree.',
    goal: 'home',
    layout: { rows: ['#####', '#=###', '#==H#', '#####'], start: { x: 1, y: 1, dir: 'E' } },
    ops: MOVES,
    conds: [],
    hint: "You can't step into the tree. Turn first.",
    lesson: 'Zapped! Right steps, right order.',
  },
  {
    id: 'glitch-fork-1',
    zone: 'forking-woods',
    title: 'Outguess both heads',
    brief: 'A Forkfang: one head always lies about the road. Make the bot check for itself.',
    goal: 'home',
    layout: { rows: ['######', '#==~##', '##=###', '##H###'], start: { x: 1, y: 1, dir: 'E' } },
    ops: [...MOVES, 'if'],
    conds: ['water-ahead', 'tree-ahead', 'clear-ahead'],
    hint: "Check for water at the fork, and only turn if it's there.",
    lesson: 'Zapped! Check, then decide.',
  },
  {
    id: 'glitch-loop-1',
    zone: 'the-mill',
    title: 'Break the loop',
    brief: 'A Loopling, chasing its own tail. Seven steps home, two cards. Beat it at its own game.',
    goal: 'home',
    layout: { rows: ['##########', '#=======H#', '##########'], start: { x: 1, y: 1, dir: 'E' } },
    ops: [...MOVES, 'repeat'],
    conds: [],
    maxCards: 2,
    hint: 'One repeat, one step inside it.',
    lesson: 'Zapped! Write it once, repeat it.',
  },
  {
    id: 'glitch-loop-2',
    zone: 'the-mill',
    title: 'Break the loop',
    brief: 'This Loopling stretches the road every time you look. Keep stepping until you get home.',
    goal: 'home',
    layout: { rows: ['#######', '#====H#', '#######'], start: { x: 1, y: 1, dir: 'E' } },
    ops: [...MOVES, 'repeat', 'until'],
    conds: ['at-home'],
    maxCards: 2,
    hint: "A counted repeat only fits one road. Repeat until you're home.",
    lesson: 'Zapped! Loop until the job is done.',
  },
]

/**
 * The Tangle's road knot (the Gate, Floor 1 doc §5): the roads twist every
 * time you look, so only a bot that reads the road for itself gets through.
 * Combines the Lantern Road (steps), the Forking Woods (if) and the Mill (until).
 */
export const TANGLE_LEVELS: readonly CardBotLevel[] = [
  {
    id: 'tangle-road-2',
    zone: 'forking-woods',
    title: 'The twisting road',
    brief:
      "The Tangle twists this road every time we look away. Lay out cards for any road, not just this one: keep going until you're home. At most eight cards.",
    goal: 'home',
    layout: { rows: ['#########', '######H##', '###====##', '###=#####', '###=#####', '#===#####', '#########'], start: { x: 1, y: 5, dir: 'E' } },
    ops: [...MOVES, 'repeat', 'until', 'if'],
    conds: ['clear-ahead', 'tree-ahead', 'at-home'],
    maxCards: 8,
    hint: "Repeat until home. Inside: if the road ahead is clear, step. Otherwise turn left, and if there's a tree there too, turn right twice.",
    lesson: 'A loop with decisions inside can handle a road it has never seen. That is how real programs cope with the unknown.',
  },
]

/**
 * The Forking Woods for Bright's Test: two forks, and at each one the road may
 * be blocked by a tree (turn left), by water (turn right) or not at all (straight
 * on). The visible night is water, then tree; hidden.ts has the other eight.
 */
export type Fork = 'tree' | 'water' | 'clear'
export function forkWoods(first: Fork, second: Fork): Layout {
  const g = Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => '#'))
  const turnL: Record<string, [number, number]> = { '1,0': [0, -1], '0,-1': [-1, 0], '-1,0': [0, 1], '0,1': [1, 0] }
  const turnR: Record<string, [number, number]> = { '1,0': [0, 1], '0,1': [-1, 0], '-1,0': [0, -1], '0,-1': [1, 0] }
  let [x, y] = [3, 4]
  let d: [number, number] = [1, 0]
  for (const c of [[1, 4], [2, 4], [3, 4]]) g[c[1]][c[0]] = '='
  const forks = [first, second]
  for (let f = 0; f < 2; f++) {
    const [ax, ay] = [x + d[0], y + d[1]]
    if (forks[f] === 'water') g[ay][ax] = '~'
    if (forks[f] !== 'clear') d = (forks[f] === 'tree' ? turnL : turnR)[d.join(',')]
    for (let i = 1; i <= 2; i++) g[y + d[1] * i][x + d[0] * i] = '='
    ;[x, y] = [x + d[0] * 2, y + d[1] * 2]
  }
  g[y][x] = 'H'
  return { rows: g.map((r) => r.join('')), start: { x: 1, y: 4, dir: 'E' } }
}

/**
 * Bright's Test on the card bot (Floor 1 doc §6): harder than the places, no
 * hints. One per card-bot place; the Lantern Road has two so a retake differs.
 */
export const TEST_LEVELS: readonly CardBotLevel[] = [
  {
    id: 'test-lantern-a',
    zone: 'lantern-road',
    title: 'The crooked road',
    brief: 'Somebody laid these cards for the long road, and one of them is wrong. Find it and fix it.',
    goal: 'home',
    layout: { rows: ['#########', '#====####', '####=####', '####===H#', '#########'], start: { x: 1, y: 1, dir: 'E' } },
    ops: MOVES,
    conds: [],
    starter: [s(), s(), s(), L(), s(), s(), L(), s(), s(), s()],
    hint: '',
    lesson: 'Fixed. Reading cards one at a time, in order, is how you find a bug.',
  },
  {
    id: 'test-lantern-b',
    zone: 'lantern-road',
    title: 'The winding road',
    brief: 'A road that winds four ways. Walk the bot home.',
    goal: 'home',
    layout: { rows: ['########', '###===##', '###=#=H#', '#===####', '########'], start: { x: 1, y: 3, dir: 'E' } },
    ops: MOVES,
    conds: [],
    hint: '',
    lesson: 'Home. Every turn, in the right order.',
  },
  {
    id: 'test-woods',
    zone: 'forking-woods',
    title: 'Any night in the woods',
    brief: 'Two forks. At each, the road may be blocked by a tree, by water, or not at all. Your cards must work on every night.',
    goal: 'home',
    layout: forkWoods('water', 'tree'),
    ops: [...MOVES, 'if'],
    conds: ['tree-ahead', 'water-ahead', 'clear-ahead'],
    hint: '',
    lesson: 'Every night, one set of cards. An If inside an If covers three choices.',
  },
  {
    id: 'test-mill',
    zone: 'the-mill',
    title: 'The mill stairs',
    brief: 'The stairs up to the mill: step, up, step, up. Five cards at most.',
    goal: 'home',
    layout: { rows: ['########', '######H#', '#####==#', '####==##', '###==###', '##==####', '#==#####', '########'], start: { x: 1, y: 6, dir: 'E' } },
    ops: [...MOVES, 'repeat'],
    conds: [],
    maxCards: 5,
    hint: '',
    lesson: 'Spot the pattern, write it once, repeat it.',
  },
]

export const levelsFor = (zone: ZoneId) => CARDBOT_LEVELS.filter((l) => l.zone === zone)
export const levelById = (id: string) =>
  CARDBOT_LEVELS.find((l) => l.id === id) ?? GLITCH_LEVELS.find((l) => l.id === id) ?? TANGLE_LEVELS.find((l) => l.id === id) ?? TEST_LEVELS.find((l) => l.id === id)
/** The places whose challenge is the card bot. */
export const CARDBOT_ZONES: readonly ZoneId[] = [...new Set(CARDBOT_LEVELS.map((l) => l.zone))]

// ---- the CardBotRoom protocol ---------------------------------------------

export const CARDBOT_ROOM = 'cardbot'
export const CardBotMsg = { submit: 'cardbot:submit', verdict: 'cardbot:verdict' } as const

export type CardBotVerdict =
  | { kind: 'pass' }
  /** It failed on this layout (the visible one, or a hidden one now revealed), and why. */
  | { kind: 'fail'; hidden: boolean; layout: Layout; outcome: Outcome }
  | { kind: 'rejected'; reason: string }
