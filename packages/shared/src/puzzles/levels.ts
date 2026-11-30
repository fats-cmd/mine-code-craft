// The levels for First Light's six puzzle places, and the registry of every
// valley level (card bot and puzzles) by place. Same four beats as the card
// bot: introduce, develop, twist, combine.

import type { ZoneId } from '../floors/firstLight.ts'
import { CARDBOT_LEVELS, GLITCH_LEVELS, TANGLE_LEVELS, type CardBotLevel } from '../cardbot/levels.ts'
import type { Island, PuzzleLevel } from './puzzles.ts'

const LIBRARY_BIG = Array.from({ length: 31 }, (_, i) => 2 + i * 3 + (i % 3))

/** The ferry lake: six islands. More stops can be quicker than fewer. */
const LAKE: Island[] = [
  { id: 'A', x: 10, y: 50 },
  { id: 'B', x: 32, y: 22 },
  { id: 'C', x: 30, y: 78 },
  { id: 'D', x: 55, y: 50 },
  { id: 'E', x: 78, y: 22 },
  { id: 'F', x: 88, y: 72 },
]
const STONES: [string, string, number][] = [
  ['A', 'B', 3], ['A', 'C', 2], ['B', 'D', 4], ['C', 'D', 6], ['B', 'E', 7],
  ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3], ['C', 'F', 11],
]

export const PUZZLE_LEVELS: readonly PuzzleLevel[] = [
  // ---- Switchback Falls: bits ----------------------------------------------
  {
    id: 'falls-1', zone: 'switchback-falls', kind: 'bits', title: 'On and off',
    brief: 'Each sluice gate opens for one number. A lamp is either on or off, and each one is worth a different amount. Light the lamps that add up to 5.',
    lamps: 3, showValues: true, mode: 'make', target: 5,
    hint: 'The numbers under the lamps add up. Which of 4, 2 and 1 make 5?',
    lesson: 'A lamp that is on or off is a bit. A row of bits can stand for any number.',
  },
  {
    id: 'falls-2', zone: 'switchback-falls', kind: 'bits', title: 'Twice as much',
    brief: "No numbers under these lamps. Here's the secret: the right-hand lamp is worth 1, and every lamp is worth twice the one to its right. Make 9.",
    lamps: 4, showValues: false, mode: 'make', target: 9,
    hint: '1, 2, 4, 8 from the right. Which two make 9?',
    lesson: 'That doubling rule is binary: how every computer counts, with only on and off.',
  },
  {
    id: 'falls-3', zone: 'switchback-falls', kind: 'bits', title: 'Read the gate',
    brief: 'Somebody already lit this gate. What number is it asking for?',
    lamps: 5, showValues: false, mode: 'read', pattern: [true, false, true, true, false],
    hint: 'From the right: 1, 2, 4, 8, 16. Add up only the lamps that are on.',
    lesson: 'Reading binary is just adding up the lamps that are on.',
  },
  {
    id: 'falls-4', zone: 'switchback-falls', kind: 'bits', title: 'The high gate',
    brief: 'Five lamps, and the highest gate needs 19.',
    lamps: 5, showValues: false, mode: 'make', target: 19,
    hint: 'Start with the biggest lamp that fits (16), then see what is left.',
    lesson: 'Five bits make 32 different numbers, 0 to 31. Every extra bit doubles how many.',
  },

  // ---- the Market: variables ------------------------------------------------
  {
    id: 'market-1', zone: 'the-market', kind: 'boxes', title: 'Labelled boxes',
    brief: 'Every stall keeps its counts in boxes with names on. A box holds one number. Follow the steps and say what is in each box at the end.',
    boxes: ['apples', 'pears'],
    steps: [{ set: 'apples', to: { n: 3 } }, { set: 'pears', to: { n: 5 } }, { set: 'apples', to: { n: 7 } }],
    hint: 'Putting a new number in a box throws the old one out.',
    lesson: 'A named box holding one value is a variable. Setting it again replaces what was there.',
  },
  {
    id: 'market-2', zone: 'the-market', kind: 'boxes', title: 'A day of trades',
    brief: 'Now the boxes use each other. "coins becomes coins + 4" means: take what is in coins, add 4, put it back.',
    boxes: ['coins', 'sold'],
    steps: [
      { set: 'coins', to: { n: 0 } },
      { set: 'coins', to: { add: [{ box: 'coins' }, { n: 4 }] } },
      { set: 'coins', to: { add: [{ box: 'coins' }, { n: 3 }] } },
      { set: 'sold', to: { n: 2 } },
      { set: 'coins', to: { sub: [{ box: 'coins' }, { box: 'sold' }] } },
    ],
    hint: 'Go one step at a time and write down each box as it changes.',
    lesson: 'A variable can be updated using its own value. That is how programs keep a running count.',
  },
  {
    id: 'market-3', zone: 'the-market', kind: 'boxes', title: 'Swapping stalls',
    brief: 'Two stalls want to swap their stock. Watch how the spare box makes it work.',
    boxes: ['left', 'right', 'spare'],
    steps: [
      { set: 'left', to: { n: 8 } },
      { set: 'right', to: { n: 3 } },
      { set: 'spare', to: { box: 'left' } },
      { set: 'left', to: { box: 'right' } },
      { set: 'right', to: { box: 'spare' } },
    ],
    hint: '"left becomes right" copies right into left. It does not move it.',
    lesson: 'Copying a box keeps the original. To swap two boxes you need a spare one to hold a value for a moment.',
  },

  // ---- the Log Jam: sorting -----------------------------------------------
  {
    id: 'logjam-1', zone: 'log-jam', kind: 'logs', title: 'Three logs',
    brief: 'The river will only flow once the logs are in order, shortest first. Click two logs to swap them.',
    logs: [3, 1, 2], rule: 'any',
    hint: 'Get the shortest log to the front first.',
    lesson: 'Sorting is putting things in order, one swap at a time.',
  },
  {
    id: 'logjam-2', zone: 'log-jam', kind: 'logs', title: 'Fewest swaps',
    brief: 'Five logs, and only three swaps before the water rises. Every swap has to count.',
    logs: [5, 2, 4, 1, 3], rule: 'any', maxSwaps: 3,
    hint: 'Look for the shortest log that is not in place yet, and swap it straight to where it belongs. Repeat.',
    lesson: 'Find the smallest, put it first, repeat: that is selection sort, one of the first sorting algorithms.',
  },
  {
    id: 'logjam-3', zone: 'log-jam', kind: 'logs', title: 'Neighbours only',
    brief: 'These logs are wedged: a log can only swap with the one right next to it.',
    logs: [4, 3, 1, 2], rule: 'adjacent', maxSwaps: 5,
    hint: 'Walk along the river and swap any neighbours that are the wrong way round. Do it again until nothing moves.',
    lesson: "Swapping wrong-way neighbours until nothing moves is bubble sort: the big logs bubble to the end.",
  },

  // ---- the Lost Library: searching ----------------------------------------
  {
    id: 'library-1', zone: 'lost-library', kind: 'shelves', title: 'The messy shelf',
    brief: 'Book 56 is somewhere on this shelf, and nobody kept them in order. Open shelves until you find it.',
    books: [42, 7, 19, 88, 3, 56, 24, 71], sorted: false, target: 56, maxLooks: 8,
    hint: 'With no order, every shelf is a guess. You may have to look at all of them.',
    lesson: 'Looking at every shelf in turn is linear search. It always works, but it can be slow.',
  },
  {
    id: 'library-2', zone: 'lost-library', kind: 'shelves', title: 'The sorted shelf',
    brief: 'This shelf is in order, smallest to biggest. Find book 57, and only four looks are allowed.',
    books: [3, 8, 12, 17, 21, 26, 30, 34, 39, 45, 50, 57, 63, 70, 78], sorted: true, target: 57, maxLooks: 4,
    hint: 'Open the middle shelf. Is 57 bigger or smaller? Throw away the half it can’t be in, and do it again.',
    lesson: 'Halving the shelves each look is binary search. It only works because the shelf is sorted: that is why the Log Jam mattered.',
  },
  {
    id: 'library-3', zone: 'lost-library', kind: 'shelves', title: 'The great shelf',
    brief: `Thirty-one shelves, sorted. Find book ${LIBRARY_BIG[22]} in five looks.`,
    books: LIBRARY_BIG, sorted: true, target: LIBRARY_BIG[22], maxLooks: 5,
    hint: 'Same trick: always open the middle of what is left.',
    lesson: 'Double the shelves and binary search needs just one more look. A million books would take about twenty.',
  },

  // ---- the Bakery and the Quay: stacks and queues ------------------------
  {
    id: 'bakery-1', zone: 'bakery-quay', kind: 'stack', title: 'The plate stack',
    brief: 'Plates come off the line one at a time and go on a stack. You can only take a plate off the top. The customers want green, then blue, then red.',
    incoming: ['red', 'blue', 'green'], wanted: ['green', 'blue', 'red'],
    hint: 'The last plate on the stack is the first one off.',
    lesson: 'Last in, first out: that is a stack. Undo buttons and browser Back work the same way.',
  },
  {
    id: 'bakery-2', zone: 'bakery-quay', kind: 'stack', title: 'Serve as you go',
    brief: 'Four plates, A to D, and the orders are B, A, D, C. You can serve between plates coming off the line.',
    incoming: ['A', 'B', 'C', 'D'], wanted: ['B', 'A', 'D', 'C'],
    hint: 'Stack until the plate someone wants is on top, then serve.',
    lesson: 'A stack can reorder things, but only in some ways. Knowing which is how programmers pick the right structure.',
  },
  {
    id: 'quay-1', zone: 'bakery-quay', kind: 'queue', title: 'The quay',
    brief: 'Boats wait in a line at the quay: the first to arrive is the first to leave. Watch them come and go, then say the order they left in.',
    events: [{ arrive: 'Gull' }, { arrive: 'Heron' }, { depart: true }, { arrive: 'Tern' }, { arrive: 'Puffin' }, { depart: true }, { depart: true }, { depart: true }],
    hint: 'Nobody jumps the line. Whoever has waited longest leaves next.',
    lesson: 'First in, first out: that is a queue. Printers, chat messages and checkout lines all work this way.',
  },

  // ---- the Ferry Stones: maps ---------------------------------------------
  {
    id: 'ferry-1', zone: 'ferry-stones', kind: 'islands', title: 'Across the lake',
    brief: 'The ferryman is on island A and needs to get to E. Click islands to hop along the stepping stones.',
    islands: LAKE, bridges: STONES, start: 'A', mode: 'reach', goal: 'E',
    hint: 'You can only hop between islands joined by stones.',
    lesson: 'Places joined by paths form a graph. A route is a walk along its edges.',
  },
  {
    id: 'ferry-2', zone: 'ferry-stones', kind: 'islands', title: 'Every island',
    brief: 'The ferryman has a parcel for every island. Visit them all from A, in six crossings or fewer.',
    islands: LAKE, bridges: STONES, start: 'A', mode: 'tour', maxMoves: 6,
    hint: 'Sometimes you have to go back the way you came. Plan the dead end first.',
    lesson: 'Visiting everything in a graph without wasting steps is a real puzzle: delivery drivers solve it every day.',
  },
  {
    id: 'ferry-3', zone: 'ferry-stones', kind: 'islands', title: 'The quickest crossing',
    brief: 'Each crossing takes some minutes. Get from A to F as fast as you can.',
    islands: LAKE, bridges: STONES, start: 'A', mode: 'quickest', goal: 'F',
    hint: 'Fewer hops is not always quicker. Add up the minutes on each route.',
    lesson: 'Finding the quickest route is the shortest-path problem. Maps apps solve it every time you ask for directions.',
  },
]

/** Glitch fights on puzzle ideas (Flickerwisp: bits; Jumbleback: sorting). */
export const GLITCH_PUZZLES: readonly PuzzleLevel[] = [
  {
    id: 'glitch-wisp-1', zone: 'switchback-falls', kind: 'bits', title: 'Read its wings',
    brief: "A Flickerwisp! Its wings are flashing a number. Say it out loud and it fizzles.",
    lamps: 4, showValues: false, mode: 'read', pattern: [false, true, true, true],
    hint: '8, 4, 2, 1 from the left.', lesson: 'Zapped! You read its bits.',
  },
  {
    id: 'glitch-wisp-2', zone: 'switchback-falls', kind: 'bits', title: 'Out-flash it',
    brief: 'Flash 12 back at it before it flashes first.',
    lamps: 4, showValues: false, mode: 'make', target: 12,
    hint: '8 + 4.', lesson: 'Zapped! You spoke binary.',
  },
  {
    id: 'glitch-jumble-1', zone: 'log-jam', kind: 'logs', title: 'Sort its shell',
    brief: 'A Jumbleback! Sort the blocks on its shell and it falls apart. Two swaps.',
    logs: [2, 3, 1], rule: 'any', maxSwaps: 2,
    hint: 'Smallest first.', lesson: 'Zapped! It cannot stand anything sorted.',
  },
  {
    id: 'glitch-jumble-2', zone: 'log-jam', kind: 'logs', title: 'Sort its shell',
    brief: 'This one has its blocks wedged: neighbours only, two swaps.',
    logs: [3, 1, 2], rule: 'adjacent', maxSwaps: 2,
    hint: 'Bubble the big one to the end.', lesson: 'Zapped! It cannot stand anything sorted.',
  },
]

/** The knotted roads at the gate: seven crossroads. The quickest way takes the most turns. */
const KNOTTED_ROADS: Island[] = [
  { id: 'A', x: 8, y: 80 },
  { id: 'B', x: 22, y: 45 },
  { id: 'C', x: 40, y: 75 },
  { id: 'D', x: 50, y: 40 },
  { id: 'E', x: 68, y: 72 },
  { id: 'F', x: 78, y: 38 },
  { id: 'G', x: 92, y: 12 },
]
const KNOTS: [string, string, number][] = [
  ['A', 'B', 2], ['A', 'C', 5], ['B', 'C', 2], ['B', 'D', 6], ['C', 'D', 2], ['C', 'E', 7],
  ['D', 'E', 1], ['D', 'F', 5], ['E', 'F', 3], ['E', 'G', 8], ['F', 'G', 2],
]
/** The record shelf: the gate's number (13) is on one of them. */
const RECORDS = [2, 5, 9, 13, 18, 22, 27, 31, 36, 40, 44, 49, 53, 58, 62]

/** The Tangle's knots at the gate (Floor 1 doc §5): every idea in the valley, together. */
export const TANGLE_PUZZLES: readonly PuzzleLevel[] = [
  // the road knot
  {
    id: 'tangle-road-1', zone: 'ferry-stones', kind: 'islands', title: 'Map the knot',
    brief: "The Tangle has knotted the roads to the gate. You're at crossroads A; the gate is at G. Find the quickest way through, and the bot can follow it.",
    islands: KNOTTED_ROADS, bridges: KNOTS, start: 'A', mode: 'quickest', goal: 'G',
    hint: 'The short-looking routes have slow roads on them. Add the minutes up, and try the long way round.',
    lesson: 'Mapped. The quickest route took the most turns: shortest path is about cost, not hops.',
  },
  // the record knot
  {
    id: 'tangle-record-1', zone: 'log-jam', kind: 'logs', title: 'Sort the records',
    brief: "It has jumbled the valley's records. Put them in order, smallest first, before it jumbles them again: three swaps.",
    logs: [4, 1, 5, 2, 3], rule: 'any', maxSwaps: 3,
    hint: 'Smallest one first, straight to where it belongs. Then the next.',
    lesson: 'Sorted. And now they can be searched quickly.',
  },
  {
    id: 'tangle-record-2', zone: 'lost-library', kind: 'shelves', title: "Find the gate's record",
    brief: "Now the records are sorted on the shelf. The gate's record is number 13: find it in three looks, before the Tangle notices.",
    books: RECORDS, sorted: true, target: 13, maxLooks: 3,
    hint: 'Open the middle shelf first, then the middle of what is left.',
    lesson: 'Found it in a few looks, because the shelf was sorted.',
  },
  {
    id: 'tangle-record-3', zone: 'switchback-falls', kind: 'bits', title: 'Set the number',
    brief: "The record says the gate opens on 13. Light it on the gate's lamps.",
    lamps: 5, showValues: false, mode: 'make', target: 13,
    hint: 'From the right: 1, 2, 4, 8, 16. Which make 13?',
    lesson: 'The lamps hold. The record knot is undone.',
  },
  // the seal knot
  {
    id: 'tangle-seal-1', zone: 'bakery-quay', kind: 'stack', title: 'Break the seals',
    brief: 'The gate is sealed with a stack of seals, put on in the order they arrive. The lock wants them off brass, silver, copper, iron. You can only take the top seal.',
    incoming: ['iron', 'brass', 'copper', 'silver'], wanted: ['brass', 'silver', 'copper', 'iron'], seals: true,
    hint: 'Stack each seal as it comes. Take one off the moment it is the one the lock wants.',
    lesson: 'Last on, first off. The seals are broken.',
  },
  {
    id: 'tangle-seal-2', zone: 'bakery-quay', kind: 'queue', title: 'Let them through',
    brief: 'Valley folk queue at the gate as the last seal cracks. It only lets three through before the Tangle snaps it shut: who gets through?',
    events: [
      { arrive: 'Miller' }, { arrive: 'Baker' }, { depart: true }, { arrive: 'Ferryman' },
      { arrive: 'Librarian' }, { depart: true }, { arrive: 'Lamplighter' }, { depart: true },
    ],
    people: true,
    hint: 'First come, first through. Nobody jumps the queue.',
    lesson: 'First in, first out, and the gate is clear.',
  },
]

/** One of the Tangle's three knots: a short run of levels, each an idea from the valley. */
export interface TangleKnot {
  id: 'road' | 'record' | 'seal'
  name: string
  /** What the Tangle has done, in a sentence. */
  blurb: string
  /** Bright, as the knot begins. */
  bright: string
  levels: string[]
}

export const TANGLE_KNOTS: readonly TangleKnot[] = [
  {
    id: 'road', name: 'The road knot',
    blurb: 'It has twisted the roads into a maze.',
    bright: "It's knotted the roads. Map them like the Ferry Stones, then send the bot through like we did on the Lantern Road.",
    levels: ['tangle-road-1', 'tangle-road-2'],
  },
  {
    id: 'record', name: 'The record knot',
    blurb: "It has jumbled the valley's records.",
    bright: "The records! Sort them like the Log Jam, find the gate's one like the Lost Library, and light it up like the Falls.",
    levels: ['tangle-record-1', 'tangle-record-2', 'tangle-record-3'],
  },
  {
    id: 'seal', name: 'The seal knot',
    blurb: 'It has sealed the gate shut.',
    bright: "Last one: the seals. Top one off first, like the Bakery's plates. Then let everyone through, fair as the Quay.",
    levels: ['tangle-seal-1', 'tangle-seal-2'],
  },
]

/** The Integrity you bring to the gate. A Counter costs one; at none, the current knot starts over. */
export const TANGLE_INTEGRITY = 5

/** A knot, once undone, stays undone: it is kept with the solved levels. */
export const knotKey = (id: TangleKnot['id']) => `knot:${id}`

export const puzzleById = (id: string) =>
  PUZZLE_LEVELS.find((l) => l.id === id) ?? GLITCH_PUZZLES.find((l) => l.id === id) ?? TANGLE_PUZZLES.find((l) => l.id === id)

/** Any valley level, card bot or puzzle. */
export type ValleyLevel = { type: 'cardbot'; level: CardBotLevel } | { type: 'puzzle'; level: PuzzleLevel }

export function valleyLevel(id: string): ValleyLevel | undefined {
  const c = CARDBOT_LEVELS.find((l) => l.id === id) ?? GLITCH_LEVELS.find((l) => l.id === id) ?? TANGLE_LEVELS.find((l) => l.id === id)
  if (c) return { type: 'cardbot', level: c }
  const p = puzzleById(id)
  return p ? { type: 'puzzle', level: p } : undefined
}

/** A place's levels, in order. */
export function valleyLevelsFor(zone: ZoneId): ValleyLevel[] {
  return [
    ...CARDBOT_LEVELS.filter((l) => l.zone === zone).map((level) => ({ type: 'cardbot' as const, level })),
    ...PUZZLE_LEVELS.filter((l) => l.zone === zone).map((level) => ({ type: 'puzzle' as const, level })),
  ]
}

/** Places whose challenge you can play. */
export const PLAYABLE_ZONES: readonly ZoneId[] = [...new Set([...CARDBOT_LEVELS, ...PUZZLE_LEVELS].map((l) => l.zone))]

// ---- the PuzzleRoom protocol --------------------------------------------------

export const PUZZLE_ROOM = 'puzzle'
export const PuzzleMsg = { submit: 'puzzle:submit', verdict: 'puzzle:verdict' } as const
export type PuzzleRoomVerdict = { kind: 'pass' } | { kind: 'fail'; reason: string } | { kind: 'rejected'; reason: string }
