import { describe, expect, it } from 'vitest'
import { FIRST_LIGHT_ZONES } from '../floors/firstLight.ts'
import { GLITCH_PUZZLES, PLAYABLE_ZONES, PUZZLE_LEVELS, valleyLevel, valleyLevelsFor } from './levels.ts'
import { bitsValue, describeStep, fewestSwaps, grade, lampValues, quickest, runBoxes, type PuzzleLevel } from './puzzles.ts'

const T = true
const F = false

/** A known-right answer per level. */
const ANSWERS: Record<string, unknown> = {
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
}

describe('the puzzle places', () => {
  it('make every place in the valley playable', () => {
    expect([...PLAYABLE_ZONES].sort()).toEqual(FIRST_LIGHT_ZONES.map((z) => z.id).sort())
    for (const z of FIRST_LIGHT_ZONES) expect(valleyLevelsFor(z.id).length, z.id).toBeGreaterThan(0)
  })

  for (const level of [...PUZZLE_LEVELS, ...GLITCH_PUZZLES] as PuzzleLevel[]) {
    it(`${level.id}: the known answer passes, and nonsense fails`, () => {
      expect(ANSWERS[level.id], 'a reference answer').toBeDefined()
      expect(grade(level, ANSWERS[level.id])).toEqual({ ok: true })
      for (const junk of [null, 'x', 42, [], {}]) expect(grade(level, junk).ok, `${level.id} rejects ${JSON.stringify(junk)}`).toBe(false)
      expect(valleyLevel(level.id)?.type).toBe('puzzle')
    })
  }

  it('ids are unique across every valley level', () => {
    const ids = [...PUZZLE_LEVELS, ...GLITCH_PUZZLES].map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('the rules', () => {
  it('bits: the left lamp is worth the most', () => {
    expect(lampValues(4)).toEqual([8, 4, 2, 1])
    expect(bitsValue([T, F, T, T, F])).toBe(22)
  })

  it('boxes: copying keeps the original, and steps read in plain words', () => {
    const market = PUZZLE_LEVELS.find((l) => l.id === 'market-3')!
    if (market.kind !== 'boxes') throw new Error()
    expect(runBoxes(market).at(-1)).toEqual({ left: 3, right: 8, spare: 8 })
    expect(describeStep(market.steps[0])).toBe('Put 8 in left')
    expect(describeStep(market.steps[2])).toBe('spare becomes left')
  })

  it('logs: swap limits are achievable and enforced; neighbours-only is enforced', () => {
    for (const l of PUZZLE_LEVELS) if (l.kind === 'logs' && l.maxSwaps !== undefined) expect(fewestSwaps(l), l.id).toBeLessThanOrEqual(l.maxSwaps)
    const two = PUZZLE_LEVELS.find((l) => l.id === 'logjam-2')!
    expect(grade(two, [[0, 3], [2, 4], [3, 4], [0, 1], [0, 1]])).toMatchObject({ ok: false })
    const adj = PUZZLE_LEVELS.find((l) => l.id === 'logjam-3')!
    expect(grade(adj, [[0, 2]])).toMatchObject({ ok: false, reason: expect.stringContaining('next to') })
  })

  it('shelves: binary search fits the look limits; too many looks fail', () => {
    for (const l of PUZZLE_LEVELS)
      if (l.kind === 'shelves') {
        expect(l.books.includes(l.target), l.id).toBe(true)
        if (l.sorted) {
          expect([...l.books].sort((a, b) => a - b), l.id).toEqual(l.books)
          expect(Math.ceil(Math.log2(l.books.length + 1)), l.id).toBeLessThanOrEqual(l.maxLooks)
        }
      }
    const lib = PUZZLE_LEVELS.find((l) => l.id === 'library-2')!
    expect(grade(lib, [0, 1, 2, 3, 11])).toMatchObject({ ok: false })
  })

  it('stacks and queues: wrong orders fail', () => {
    expect(grade(PUZZLE_LEVELS.find((l) => l.id === 'bakery-1')!, ['push', 'pop', 'push', 'pop', 'push', 'pop'])).toMatchObject({ ok: false })
    expect(grade(PUZZLE_LEVELS.find((l) => l.id === 'quay-1')!, ['Puffin', 'Tern', 'Heron', 'Gull'])).toMatchObject({ ok: false })
  })

  it('islands: the quickest route is unique, and a slower one fails', () => {
    const f = PUZZLE_LEVELS.find((l) => l.id === 'ferry-3')!
    if (f.kind !== 'islands') throw new Error()
    expect(quickest(f, 'A', 'F')).toBe(12)
    expect(grade(f, ['A', 'C', 'F'])).toMatchObject({ ok: false, reason: expect.stringContaining('quicker') })
    expect(grade(f, ['A', 'F'])).toMatchObject({ ok: false })
  })
})
