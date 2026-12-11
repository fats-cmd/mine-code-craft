import { describe, expect, it } from 'vitest'
import { FIRST_LIGHT_ZONES, brightAt, parseValley, testReady, valleyReducer, zoneOpen } from '../floors/firstLight.ts'
import { valleyLevel } from '../puzzles/levels.ts'
import { VALLEY_PRESETS } from './presets.ts'
import { devAnswer } from './answers.ts'

const preset = (name: string) => VALLEY_PRESETS.find((p) => p.name.startsWith(name))!.progress()

describe('dev presets', () => {
  it('are all valid saved progress (they survive parsing unchanged)', () => {
    for (const p of VALLEY_PRESETS) {
      const progress = p.progress()
      expect(parseValley(progress), p.name).toEqual(progress)
      for (const id of progress.solved) if (!id.startsWith('knot:')) expect(valleyLevel(id), id).toBeDefined()
    }
  })

  it('load through the reducer', () => {
    const p = preset('one place left')
    expect(valleyReducer(parseValley(null), { type: 'load', progress: p })).toEqual(p)
    expect(valleyReducer(p, { type: 'load', progress: 'garbage' })).toEqual(parseValley(null))
  })

  it('put you where the story says', () => {
    const left = preset('one place left')
    expect(left.cleared).toHaveLength(FIRST_LIGHT_ZONES.length - 1)
    expect(zoneOpen(left, 'ferry-stones')).toBe(true)
    expect(testReady(preset('gate open'))).toBe(true)
    expect(testReady(preset('Test failed'))).toBe(false)
    expect(testReady(preset('Service done'))).toBe(true)
    expect(brightAt(preset('valley in order'))).not.toEqual(brightAt(preset('just met')))
  })
})

describe('dev answers', () => {
  it('cover every level a preset could send you to', () => {
    for (const z of FIRST_LIGHT_ZONES) for (const id of preset('valley in order').solved) expect(devAnswer(id), `${z.id}: ${id}`).not.toBeNull()
  })
})
