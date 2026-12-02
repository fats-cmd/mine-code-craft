import { describe, expect, it } from 'vitest'
import {
  BRIGHT_CAMP,
  BRIGHT_IN_CLEARING,
  brightAt,
  testReady,
  FIRST_LIGHT_BOUNDS,
  FIRST_LIGHT_GATE,
  FIRST_LIGHT_ZONES,
  THE_CLEARING,
  WAKING_GLADE,
  inClearing,
  initialValley,
  parseValley,
  placeAt,
  valleyReducer,
  zoneAt,
  zoneOpen,
} from './firstLight.ts'
import { TESTING_FLOOR_BOUNDS } from './testingFloor.ts'
import { BASE_BOUNDS, SPAWN } from '../protocol.ts'

const inside = ([x, z]: [number, number]) =>
  x > FIRST_LIGHT_BOUNDS.minX && x < FIRST_LIGHT_BOUNDS.maxX && z > FIRST_LIGHT_BOUNDS.minZ && z < FIRST_LIGHT_BOUNDS.maxZ

describe('the valley layout', () => {
  it('has the nine zones from the design, each with a unique id', () => {
    expect(FIRST_LIGHT_ZONES).toHaveLength(9)
    expect(new Set(FIRST_LIGHT_ZONES.map((z) => z.id)).size).toBe(9)
  })

  it('keeps every zone, pad and landmark inside the bounds, and zones apart', () => {
    for (const z of FIRST_LIGHT_ZONES) {
      expect(inside(z.at), z.id).toBe(true)
      expect(Math.hypot(z.pad[0] - z.at[0], z.pad[1] - z.at[1]), `${z.id} pad inside its zone`).toBeLessThan(z.radius)
      for (const o of FIRST_LIGHT_ZONES) {
        if (o === z) continue
        expect(Math.hypot(z.at[0] - o.at[0], z.at[1] - o.at[1]), `${z.id} vs ${o.id}`).toBeGreaterThan(z.radius + o.radius)
      }
      expect(inClearing(...z.at)).toBe(false)
    }
    for (const p of [WAKING_GLADE.at, BRIGHT_CAMP, FIRST_LIGHT_GATE]) expect(inside(p)).toBe(true)
  })

  it('wakes you in the Glade, with the gate north and the Clearing beyond it', () => {
    expect(placeAt(SPAWN.x, SPAWN.z)).toBe('The Waking Glade')
    expect(FIRST_LIGHT_GATE[1]).toBeLessThan(Math.min(...FIRST_LIGHT_ZONES.map((z) => z.at[1])))
    expect(THE_CLEARING.maxZ).toBeLessThan(FIRST_LIGHT_GATE[1])
    expect(inClearing(0, -185)).toBe(true)
    expect(inClearing(0, 0)).toBe(false)
  })

  it('names places for the HUD', () => {
    const lib = FIRST_LIGHT_ZONES.find((z) => z.id === 'lost-library')!
    expect(zoneAt(...lib.at)?.id).toBe('lost-library')
    expect(placeAt(...BRIGHT_CAMP)).toBe("Bright's Camp")
    expect(placeAt(...FIRST_LIGHT_GATE)).toBe('The Gate')
    expect(placeAt(110, 20)).toBe('The Valley')
  })

  it('one bounds box holds the valley and the parked Testing Floor', () => {
    expect(BASE_BOUNDS).toEqual(FIRST_LIGHT_BOUNDS)
    expect(TESTING_FLOOR_BOUNDS.minX).toBeGreaterThanOrEqual(BASE_BOUNDS.minX)
    expect(TESTING_FLOOR_BOUNDS.maxX).toBeLessThanOrEqual(BASE_BOUNDS.maxX)
    expect(TESTING_FLOOR_BOUNDS.minZ).toBeGreaterThanOrEqual(BASE_BOUNDS.minZ)
    expect(TESTING_FLOOR_BOUNDS.maxZ).toBeLessThanOrEqual(BASE_BOUNDS.maxZ)
  })

  it('only opens zones whose prerequisites are cleared, and none before Bright', () => {
    for (const z of FIRST_LIGHT_ZONES) for (const n of z.needs) expect(FIRST_LIGHT_ZONES.some((o) => o.id === n)).toBe(true)
    let s = initialValley()
    expect(zoneOpen(s, 'lantern-road')).toBe(false)
    s = valleyReducer(s, { type: 'metBright' })
    expect(zoneOpen(s, 'lantern-road')).toBe(true)
    expect(zoneOpen(s, 'the-mill')).toBe(false)
    s = valleyReducer(s, { type: 'clear', id: 'lantern-road' })
    expect(zoneOpen(s, 'the-mill')).toBe(true)
  })
})

describe('valley progress', () => {
  it('records each step once', () => {
    let s = initialValley()
    s = valleyReducer(s, { type: 'visit', id: 'log-jam' })
    s = valleyReducer(s, { type: 'visit', id: 'log-jam' })
    expect(s.visited).toEqual(['log-jam'])
    s = valleyReducer(s, { type: 'metBright' })
    expect(s.heardBright).toBe(true)
    expect(valleyReducer(s, { type: 'metBright' })).toBe(s)
    s = valleyReducer(s, { type: 'solve', level: 'lantern-1' })
    expect(valleyReducer(s, { type: 'solve', level: 'lantern-1' }).solved).toEqual(['lantern-1'])
  })

  it("Bright's Test: a pass lets you climb; a fail puts the places you slipped on into Service", () => {
    let s = { ...initialValley(), metBright: true, gateOpen: true }
    expect(testReady(s)).toBe(true)
    s = valleyReducer(s, { type: 'testResult', passed: false, slipped: ['log-jam', 'the-mill', 'log-jam'] })
    expect(s).toMatchObject({ testAttempts: 1, testPassed: false, service: ['log-jam', 'the-mill'] })
    expect(testReady(s)).toBe(false)
    s = valleyReducer(s, { type: 'serve', id: 'log-jam' })
    s = valleyReducer(s, { type: 'serve', id: 'lantern-road' }) // not in Service: no change
    expect(s.service).toEqual(['the-mill'])
    s = valleyReducer(s, { type: 'serve', id: 'the-mill' })
    expect(testReady(s)).toBe(true)
    s = valleyReducer(s, { type: 'testResult', passed: true, slipped: ['ferry-stones'] })
    expect(s).toMatchObject({ testAttempts: 2, testPassed: true, service: [] })
    expect(valleyReducer(s, { type: 'testResult', passed: false, slipped: [] })).toBe(s) // passed stays passed
  })

  it('a fail with nothing named still gives you somewhere to practise', () => {
    const s = valleyReducer({ ...initialValley(), gateOpen: true }, { type: 'testResult', passed: false, slipped: [] })
    expect(s.service.length).toBe(FIRST_LIGHT_ZONES.length)
  })

  it('Bright moves from his camp, to the gate, to the Clearing', () => {
    const all = FIRST_LIGHT_ZONES.map((z) => z.id)
    expect(brightAt(initialValley())).toEqual(BRIGHT_CAMP)
    expect(brightAt({ ...initialValley(), cleared: all })).not.toEqual(BRIGHT_CAMP)
    const at = brightAt({ ...initialValley(), cleared: all, gateOpen: true })
    expect(at).toEqual(BRIGHT_IN_CLEARING)
    expect(inClearing(at[0], at[1])).toBe(true)
  })

  it('parses saved progress leniently', () => {
    expect(parseValley(null)).toEqual(initialValley())
    expect(parseValley({ metBright: true, visited: ['log-jam', 'nope', 'log-jam'], gateOpen: 'yes', testAttempts: -2, service: ['the-mill', 7] })).toEqual({
      ...initialValley(),
      metBright: true,
      visited: ['log-jam'],
      service: ['the-mill'],
    })
  })
})

describe('Glitches', () => {
  it('roam inside the valley, outside the Clearing, and fight with real card-bot levels', async () => {
    const { GLITCHES, glitchAt } = await import('./glitches.ts')
    const { valleyLevel } = await import('../puzzles/levels.ts')
    for (const g of GLITCHES) {
      for (const p of g.patrol) {
        expect(inside(p), g.id).toBe(true)
        expect(inClearing(...p)).toBe(false)
      }
      expect(FIRST_LIGHT_ZONES.some((z) => z.id === g.weakness)).toBe(true)
      expect(g.levels.length, g.id).toBeGreaterThan(0)
      for (const id of g.levels) expect(valleyLevel(id)?.level.zone, `${g.id}: ${id}`).toBe(g.weakness)
      const a = glitchAt(g, 0)
      expect([a.x, a.z]).toEqual(g.patrol[0])
      const half = glitchAt(g, g.period / 2)
      expect(half.x).toBeCloseTo(g.patrol[1][0])
    }
  })
})
