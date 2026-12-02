import { describe, expect, it } from 'vitest'
import { FIRST_LIGHT_ZONES } from '../floors/firstLight.ts'
import { BRIGHTS_TEST, GLITCH_PUZZLES, PLAYABLE_ZONES, PUZZLE_LEVELS, TANGLE_KNOTS, TANGLE_PUZZLES, TEST_PUZZLES, testTasks, valleyLevel, valleyLevelsFor } from './levels.ts'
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

describe('the puzzle places', () => {
  it('make every place in the valley playable', () => {
    expect([...PLAYABLE_ZONES].sort()).toEqual(FIRST_LIGHT_ZONES.map((z) => z.id).sort())
    for (const z of FIRST_LIGHT_ZONES) expect(valleyLevelsFor(z.id).length, z.id).toBeGreaterThan(0)
  })

  for (const level of [...PUZZLE_LEVELS, ...GLITCH_PUZZLES, ...TANGLE_PUZZLES, ...TEST_PUZZLES] as PuzzleLevel[]) {
    it(`${level.id}: the known answer passes, and nonsense fails`, () => {
      expect(ANSWERS[level.id], 'a reference answer').toBeDefined()
      expect(grade(level, ANSWERS[level.id])).toEqual({ ok: true })
      for (const junk of [null, 'x', 42, [], {}]) expect(grade(level, junk).ok, `${level.id} rejects ${JSON.stringify(junk)}`).toBe(false)
      expect(valleyLevel(level.id)?.type).toBe('puzzle')
    })
  }

  it('ids are unique across every valley level', () => {
    const ids = [...PUZZLE_LEVELS, ...GLITCH_PUZZLES, ...TANGLE_PUZZLES, ...TEST_PUZZLES].map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe("Bright's Test", () => {
  it('sets one task per place, each a real level from that place, with no hints', () => {
    expect(BRIGHTS_TEST.map((t) => t.zone).sort()).toEqual(FIRST_LIGHT_ZONES.map((z) => z.id).sort())
    for (const t of BRIGHTS_TEST)
      for (const id of t.variants) {
        const v = valleyLevel(id)
        expect(v?.level.zone, id).toBe(t.zone)
        expect(v?.level.hint, id).toBe('')
      }
  })

  it('a retake gets the other variant where there is one', () => {
    const first = testTasks(0).map((t) => t.id)
    const second = testTasks(1).map((t) => t.id)
    expect(first.filter((id, i) => id !== second[i]).length).toBeGreaterThanOrEqual(6)
    expect(testTasks(2)).toEqual(testTasks(0))
  })

  it('the tidy-looking answers are wrong', () => {
    const lake = TEST_PUZZLES.find((l) => l.id === 'test-ferry-a')!
    expect(grade(lake, ['A', 'B', 'D', 'E', 'F']).ok).toBe(false) // fewest crossings, not quickest
    const jam = TEST_PUZZLES.find((l) => l.id === 'test-logjam-a')!
    expect(jam.kind === 'logs' && fewestSwaps(jam)).toBe(7)
  })
})

describe("the Tangle's knots", () => {
  it('every stage is a real level, and the knots use every idea in the valley', () => {
    const levels = TANGLE_KNOTS.flatMap((k) => k.levels)
    for (const id of levels) expect(valleyLevel(id), id).toBeDefined()
    expect(new Set(levels).size).toBe(levels.length)
    const zones = new Set(levels.map((id) => valleyLevel(id)!.level.zone))
    expect(zones.size).toBe(6)
  })

  it('the quickest way through the knotted roads is unique, and the long way round', () => {
    const level = TANGLE_PUZZLES.find((l) => l.id === 'tangle-road-1')!
    expect(grade(level, ['A', 'B', 'D', 'E', 'F', 'G']).ok).toBe(false)
    expect(grade(level, ['A', 'C', 'D', 'E', 'F', 'G']).ok).toBe(false)
  })

  it("the gate's record is the number the lamps need", () => {
    const find = TANGLE_PUZZLES.find((l) => l.id === 'tangle-record-2')!
    const lamps = TANGLE_PUZZLES.find((l) => l.id === 'tangle-record-3')!
    expect(find.kind === 'shelves' && lamps.kind === 'bits' && find.target === lamps.target).toBe(true)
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
