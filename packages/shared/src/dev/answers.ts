// A known-right answer for every Floor 1 challenge: a card program per
// card-bot level, an answer per puzzle. The tests prove each one passes the
// server's grading (visible and hidden layouts alike).
//
// Dev only. It powers the "dev: solve" buttons and `npm run playtest`, so the
// floor can be tested without solving every puzzle by hand. Nothing in the
// game imports it outside `import.meta.env.DEV` branches, so it never ships
// in a production build. Never import it from `index.ts`.

import type { Card } from '../cardbot/cardbot.ts'

const s = (): Card => ({ op: 'step' })
const L = (): Card => ({ op: 'left' })
const R = (): Card => ({ op: 'right' })
const steps = (n: number) => Array.from({ length: n }, s)
const rep = (times: number, body: Card[]): Card => ({ op: 'repeat', times, body })
const iff = (cond: 'tree-ahead' | 'water-ahead', then: Card[], els: Card[] = []): Card => ({ op: 'if', cond, then, else: els })
/** At a fork: tree, turn left; otherwise water, turn right; otherwise straight on. */
const fork = (): Card => iff('tree-ahead', [L()], [iff('water-ahead', [R()])])

/** A known-good solution per level: it must pass the visible layout and every hidden one. */
const trip = [{ op: 'pick' }, R(), s(), { op: 'drop' }, L(), s(), L(), s(), R()] as Card[]
export const CARDBOT_SOLUTIONS: Record<string, Card[]> = {
  'lantern-1': steps(5),
  'lantern-2': [...steps(2), R(), ...steps(2), L(), ...steps(4)],
  'lantern-3': [...steps(3), R(), ...steps(3), L(), ...steps(3)],
  'lantern-4': [...steps(2), R(), ...steps(2), L(), ...steps(2), R(), ...steps(3), L(), ...steps(3)],
  'woods-1': [...steps(2), iff('tree-ahead', [L()]), ...steps(2)],
  'woods-2': [...steps(2), iff('water-ahead', [R()]), ...steps(2)],
  'woods-3': [...steps(2), iff('tree-ahead', [L()]), ...steps(2), iff('water-ahead', [R()]), ...steps(2)],
  'mill-1': [rep(12, [s()])],
  'mill-2': [rep(4, trip)],
  'mill-3': [{ op: 'until', cond: 'store-full', body: trip }],
  'glitch-skitter-1': [s(), R(), s(), s()],
  'glitch-skitter-2': [R(), s(), L(), s(), s()],
  'glitch-fork-1': [s(), iff('water-ahead', [R()]), s(), s()],
  'glitch-loop-1': [rep(7, [s()])],
  'glitch-loop-2': [{ op: 'until', cond: 'at-home', body: [s()] }],
  'test-lantern-a': [...steps(3), R(), ...steps(2), L(), ...steps(3)],
  'test-lantern-b': [...steps(2), L(), ...steps(2), R(), ...steps(2), R(), s(), L(), s()],
  'test-woods': [...steps(2), fork(), ...steps(2), fork(), ...steps(2)],
  'test-mill': [rep(5, [s(), L(), s(), R()])],
  'tangle-road-2': [
    { op: 'until', cond: 'at-home', body: [{ op: 'if', cond: 'clear-ahead', then: [s()], else: [L(), iff('tree-ahead', [R(), R()])] }] },
  ],
}

const T = true
const F = false

/** A known-right answer per level. */
export const PUZZLE_ANSWERS: Record<string, unknown> = {
  'falls-1': [T, F, T],
  'falls-2': [T, F, F, T],
  'falls-3': 22,
  'falls-4': [T, F, F, T, T],
  'market-1': { apples: 7, pears: 5 },
  'market-2': { coins: 5, sold: 2 },
  'market-3': { left: 3, right: 8, spare: 8 },
  'logjam-1': [[0, 1], [1, 2]],
  'logjam-2': [[0, 3], [2, 4], [3, 4]],
  'logjam-3': [[0, 1], [1, 2], [2, 3], [0, 1], [1, 2]],
  'library-1': [5],
  'library-2': [7, 11],
  'library-3': [15, 23, 19, 21, 22],
  'bakery-1': ['push', 'push', 'push', 'pop', 'pop', 'pop'],
  'bakery-2': ['push', 'push', 'pop', 'pop', 'push', 'push', 'pop', 'pop'],
  'quay-1': ['Gull', 'Heron', 'Tern', 'Puffin'],
  'ferry-1': ['A', 'B', 'E'],
  'ferry-2': ['A', 'C', 'A', 'B', 'D', 'E', 'F'],
  'ferry-3': ['A', 'B', 'D', 'E', 'F'],
  'glitch-wisp-1': 7,
  'glitch-wisp-2': [T, T, F, F],
  'glitch-jumble-1': [[0, 2], [1, 2]],
  'glitch-jumble-2': [[0, 1], [1, 2]],
  'test-falls-a': 45,
  'test-falls-b': [T, F, F, T, T, F],
  'test-market-a': { a: 2, b: 6 },
  'test-market-b': { x: 3, y: 6 },
  'test-logjam-a': [[0, 1], [1, 2], [2, 3], [3, 4], [0, 1], [2, 3], [1, 2]],
  'test-logjam-b': [[0, 2], [1, 4], [2, 5], [3, 4]],
  'test-library-a': [15, 7, 11, 9],
  'test-library-b': [31, 47, 55, 51, 49, 50],
  'test-bakery-a': ['push', 'push', 'push', 'pop', 'pop', 'push', 'push', 'pop', 'pop', 'pop'],
  'test-quay-b': ['Gull', 'Heron', 'Tern', 'Puffin'],
  'test-ferry-a': ['A', 'C', 'B', 'D', 'E', 'F'],
  'test-ferry-b': ['A', 'C', 'B', 'D', 'E', 'F'],
  'tangle-road-1': ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  'tangle-record-1': [[0, 1], [1, 3], [2, 4]],
  'tangle-record-2': [7, 3],
  'tangle-record-3': [F, T, T, F, T],
  'tangle-seal-1': ['push', 'push', 'pop', 'push', 'push', 'pop', 'pop', 'pop'],
  'tangle-seal-2': ['Miller', 'Baker', 'Ferryman'],
}

/** The known-right answer for any valley level, card bot or puzzle. */
export function devAnswer(id: string): { type: 'cardbot'; cards: Card[] } | { type: 'puzzle'; answer: unknown } | null {
  if (id in CARDBOT_SOLUTIONS) return { type: 'cardbot', cards: CARDBOT_SOLUTIONS[id] }
  if (id in PUZZLE_ANSWERS) return { type: 'puzzle', answer: PUZZLE_ANSWERS[id] }
  return null
}
