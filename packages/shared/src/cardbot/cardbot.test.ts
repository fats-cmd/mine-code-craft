import { describe, expect, it } from 'vitest'
import { cardCount, explain, opsUsed, parseProgram, run, succeeded, type Card, type Layout } from './cardbot.ts'
import { CARDBOT_LEVELS, CARDBOT_ZONES, GLITCH_LEVELS, TANGLE_LEVELS, TEST_LEVELS, levelById } from './levels.ts'
import { HIDDEN_LAYOUTS } from './hidden.ts'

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
const SOLUTIONS: Record<string, Card[]> = {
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

const layoutsOf = (id: string): Layout[] => [levelById(id)!.layout, ...(HIDDEN_LAYOUTS[id] ?? [])]

describe('card bot levels', () => {
  it('cover the three card-bot places', () => {
    expect([...CARDBOT_ZONES].sort()).toEqual(['forking-woods', 'lantern-road', 'the-mill'])
    const all = [...CARDBOT_LEVELS, ...GLITCH_LEVELS, ...TANGLE_LEVELS, ...TEST_LEVELS]
    expect(new Set(all.map((l) => l.id)).size).toBe(all.length)
  })

  for (const level of [...CARDBOT_LEVELS, ...GLITCH_LEVELS, ...TANGLE_LEVELS, ...TEST_LEVELS]) {
    it(`${level.id}: the reference solution works on every layout, within the rules`, () => {
      const program = SOLUTIONS[level.id]
      expect(program, 'a reference solution').toBeDefined()
      for (const op of opsUsed(program)) expect(level.ops, `${level.id} offers ${op}`).toContain(op)
      if (level.maxCards) expect(cardCount(program)).toBeLessThanOrEqual(level.maxCards)
      for (const layout of layoutsOf(level.id)) {
        const r = run(program, layout, level.goal)
        expect(r.outcome, `${level.id} on ${layout.rows.join('/')}`).toEqual({ kind: level.goal === 'home' ? 'home' : 'stocked' })
      }
    })

    it(`${level.id}: the start cell is walkable and the layout is rectangular`, () => {
      for (const layout of layoutsOf(level.id)) {
        expect(new Set(layout.rows.map((r) => r.length)).size).toBe(1)
        expect('#~'.includes(layout.rows[layout.start.y][layout.start.x])).toBe(false)
      }
    })
  }

  it("Bright's Test: the Fix starts broken, the woods need both checks, the stairs need the loop", () => {
    const fix = levelById('test-lantern-a')!
    expect(run(fix.starter!, fix.layout, 'home').outcome.kind).not.toBe('home')
    // only checking for trees fails a night with water
    const treesOnly = [...steps(2), iff('tree-ahead', [L()]), ...steps(2), iff('tree-ahead', [L()]), ...steps(2)]
    expect(layoutsOf('test-woods').some((l) => run(treesOnly, l, 'home').outcome.kind !== 'home')).toBe(true)
    expect(HIDDEN_LAYOUTS['test-woods'].length).toBe(8)
    const stairs = levelById('test-mill')!
    expect(cardCount(Array.from({ length: 5 }, () => [s(), L(), s(), R()]).flat())).toBeGreaterThan(stairs.maxCards!)
  })

  it('the Fix level starts broken: its cards walk into the river', () => {
    const level = levelById('lantern-3')!
    expect(run(level.starter!, level.layout, 'home').outcome.kind).toBe('splash')
  })

  it('hidden layouts catch programs that only fit the picture', () => {
    // Forking Woods: turning without checking works on the visible night only.
    const blind = [...steps(2), L(), ...steps(2)]
    expect(succeeded(run(blind, levelById('woods-1')!.layout, 'home').outcome)).toBe(true)
    expect(HIDDEN_LAYOUTS['woods-1'].some((l) => !succeeded(run(blind, l, 'home').outcome))).toBe(true)
    // Mill: a counted loop works for four sacks only.
    const counted = [rep(4, trip)]
    expect(HIDDEN_LAYOUTS['mill-3'].some((l) => !succeeded(run(counted, l, 'stock').outcome))).toBe(true)
  })

  it('the Mill forces a loop: twelve steps written out are too many cards', () => {
    expect(cardCount(steps(12))).toBeGreaterThan(levelById('mill-1')!.maxCards!)
    expect(cardCount([rep(4, trip)])).toBeLessThanOrEqual(levelById('mill-2')!.maxCards!)
    expect(cardCount(Array.from({ length: 4 }, () => trip).flat())).toBeGreaterThan(levelById('mill-2')!.maxCards!)
  })
})

describe("the Tangle's road", () => {
  it('a hard-coded walk of the road it shows is too long, and fails the other roads anyway', () => {
    const level = levelById('tangle-road-2')!
    const walk = [s(), s(), L(), s(), s(), s(), R(), s(), s(), s(), L(), s()]
    expect(run(walk, level.layout, 'home').outcome).toEqual({ kind: 'home' })
    expect(cardCount(walk)).toBeGreaterThan(level.maxCards!)
    expect(HIDDEN_LAYOUTS['tangle-road-2'].some((l) => run(walk, l, 'home').outcome.kind !== 'home')).toBe(true)
  })
})

describe('running cards', () => {
  const line: Layout = { rows: ['#####', '#=~H#', '#####'], start: { x: 1, y: 1, dir: 'E' } }

  it('records a frame per action, with the card that caused it', () => {
    const r = run([R(), L(), s()], { rows: ['####', '#=H#', '####'], start: { x: 1, y: 1, dir: 'E' } }, 'home')
    expect(r.outcome.kind).toBe('home')
    expect(r.frames.map((f) => f.card)).toEqual([null, [0], [1], [2]])
    expect(r.frames[1].dir).toBe('S')
  })

  it('reports each mishap in words a beginner can read', () => {
    expect(run([s()], line, 'home').outcome).toEqual({ kind: 'splash' })
    expect(run([L(), s()], line, 'home').outcome).toEqual({ kind: 'bump' })
    expect(run([], line, 'home').outcome).toEqual({ kind: 'stopped' })
    expect(run([{ op: 'pick' }], line, 'home').outcome).toEqual({ kind: 'fumble', reason: 'no sack here' })
    expect(run([{ op: 'until', cond: 'at-home', body: [L()] }], line, 'home').outcome).toEqual({ kind: 'too-long' })
    expect(run([{ op: 'until', cond: 'at-home', body: [] }], line, 'home').outcome).toEqual({ kind: 'too-long' })
    for (const kind of ['splash', 'bump', 'stopped', 'too-long'] as const) expect(explain({ kind })).toMatch(/\w/)
  })

  it('counts cards inside blocks', () => {
    expect(cardCount([rep(3, [s(), s()]), iff('tree-ahead', [L()], [R()])])).toBe(6)
  })
})

describe('parseProgram', () => {
  it('accepts a well-formed program', () => {
    const p = [rep(2, [s()]), { op: 'if', cond: 'tree-ahead', then: [L()] }]
    expect(parseProgram(p)).toEqual({ ok: true, program: [rep(2, [s()]), { op: 'if', cond: 'tree-ahead', then: [L()], else: [] }] })
  })

  it('rejects anything else', () => {
    expect(parseProgram('step')).toMatchObject({ ok: false })
    expect(parseProgram([{ op: 'jump' }])).toMatchObject({ ok: false, reason: 'unknown card' })
    expect(parseProgram([rep(99, [s()])])).toMatchObject({ ok: false })
    expect(parseProgram([{ op: 'until', cond: 'sunrise', body: [] }])).toMatchObject({ ok: false, reason: 'unknown condition' })
    expect(parseProgram(steps(41))).toMatchObject({ ok: false, reason: 'too many cards' })
    let deep: Card = s()
    for (let i = 0; i < 6; i++) deep = rep(2, [deep])
    expect(parseProgram([deep])).toMatchObject({ ok: false, reason: 'blocks nested too deep' })
  })
})
