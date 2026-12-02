// The card bot's hidden layouts: the other nights in the Forking Woods, the
// other harvests at the Mill. The server runs a submitted program on these
// as well as the visible layout, so cards that only fit one picture fail.
// Not exported from the package index (the client never bundles it); the
// server imports it as '@mcc/shared/cardbot-hidden'. A failure reveals the
// layout it failed on: that's a test case, not an answer.

import type { Layout } from './cardbot.ts'
import { forkWoods, type Fork } from './levels.ts'

const WALL = '#########'

const sacks = (n: number): Layout => ({
  rows: ['#'.repeat(n + 2), `#${'S'.repeat(n)}#`, `#${'M'.repeat(n)}#`, '#'.repeat(n + 2)],
  start: { x: 1, y: 1, dir: 'E' },
})

/** The deep woods (woods-3): same start as the visible night, other forks. */
const deepWoods = (rows: string[]): Layout => ({ rows, start: { x: 1, y: 4, dir: 'E' } })

export const HIDDEN_LAYOUTS: Record<string, Layout[]> = {
  // no tree: the road goes straight on
  'woods-1': [{ rows: ['#######', '#######', '#====H#', '#######'], start: { x: 1, y: 2, dir: 'E' } }],
  // no water: straight on
  'woods-2': [{ rows: ['#######', '#====H#', '#######', '#######'], start: { x: 1, y: 1, dir: 'E' } }],
  // the other three nights of the two forks
  'woods-3': [
    deepWoods(['###H#####', '###=#####', '###=#####', '###=#####', '#===#####', WALL, WALL]), // tree, then clear
    deepWoods([WALL, WALL, WALL, WALL, '#=====~##', '#####=###', '#####H###']), // clear, then water
    deepWoods([WALL, WALL, WALL, WALL, '#======H#', WALL, WALL]), // clear, then clear
  ],
  // other harvests
  'mill-3': [sacks(3), sacks(5), sacks(6)],
  // Glitches
  'glitch-fork-1': [{ rows: ['######', '#===H#', '######', '######'], start: { x: 1, y: 1, dir: 'E' } }],
  'glitch-loop-2': [
    { rows: ['#####', '#==H#', '#####'], start: { x: 1, y: 1, dir: 'E' } },
    { rows: ['############', '#=========H#', '############'], start: { x: 1, y: 1, dir: 'E' } },
  ],
  // the Tangle's road knot: other twists of the road
  'tangle-road-2': [
    { rows: ['#########', '#===#####', '###=#####', '###===###', '#####H###', '#########'], start: { x: 1, y: 1, dir: 'E' } },
    { rows: ['##########', '#=======H#', '##########'], start: { x: 1, y: 1, dir: 'E' } },
  ],
  // Bright's Test: every other night in the woods
  'test-woods': (['tree', 'water', 'clear'] as Fork[])
    .flatMap((a) => (['tree', 'water', 'clear'] as Fork[]).map((b) => [a, b] as const))
    .filter(([a, b]) => !(a === 'water' && b === 'tree'))
    .map(([a, b]) => forkWoods(a, b)),
}
