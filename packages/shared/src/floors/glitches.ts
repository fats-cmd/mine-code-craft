// Floor 1's Glitches: small creatures broken loose from the Tangle, roaming
// the valley's paths (docs/design/floors/01-first-light.md §3). Each is made
// of one kind of disorder, so it can only be beaten with the idea a place
// teaches: put that place in order first. Their fights are short card-bot
// puzzles (GLITCH_LEVELS, GLITCH_PUZZLES). Pure data: the client draws and moves them; the
// server grades their fights like any card-bot level.

import type { ZoneId } from './firstLight.ts'

export type GlitchKind = 'skitterstep' | 'forkfang' | 'loopling' | 'flickerwisp' | 'jumbleback'

export interface GlitchDef {
  id: string
  kind: GlitchKind
  name: string
  /** One line about what it is. */
  flavor: string
  /** The place whose idea beats it. */
  weakness: ZoneId
  /** It wanders back and forth between these two points (x, z), metres. */
  patrol: [[number, number], [number, number]]
  /** Seconds for one there-and-back. */
  period: number
  /** Its fight: card-bot or puzzle levels, one drawn per fight. */
  levels: string[]
}

export const GLITCHES: readonly GlitchDef[] = [
  {
    id: 'skitter-west', kind: 'skitterstep', name: 'Skitterstep',
    flavor: 'A scuttling knot of steps taken in the wrong order. Its legs never agree.',
    weakness: 'lantern-road', patrol: [[-14, -36], [-30, -26]], period: 14,
    levels: ['glitch-skitter-1', 'glitch-skitter-2'],
  },
  {
    id: 'skitter-east', kind: 'skitterstep', name: 'Skitterstep',
    flavor: 'A scuttling knot of steps taken in the wrong order. Its legs never agree.',
    weakness: 'lantern-road', patrol: [[14, -38], [34, -28]], period: 13,
    levels: ['glitch-skitter-2', 'glitch-skitter-1'],
  },
  {
    id: 'forkfang-woods', kind: 'forkfang', name: 'Forkfang',
    flavor: 'Two heads on one neck, each sure the road goes its way. One of them is always wrong.',
    weakness: 'forking-woods', patrol: [[-52, -40], [-58, -62]], period: 16,
    levels: ['glitch-fork-1'],
  },
  {
    id: 'loopling-mill', kind: 'loopling', name: 'Loopling',
    flavor: 'A ring of a creature, forever chasing its own tail. It never gets anywhere, and never stops.',
    weakness: 'the-mill', patrol: [[8, -72], [22, -71]], period: 10,
    levels: ['glitch-loop-1', 'glitch-loop-2'],
  },
  {
    id: 'flickerwisp-falls', kind: 'flickerwisp', name: 'Flickerwisp',
    flavor: 'A moth of lamps that blink on and off, spelling numbers nobody can read.',
    weakness: 'switchback-falls', patrol: [[44, -8], [32, -14]], period: 12,
    levels: ['glitch-wisp-1', 'glitch-wisp-2'],
  },
  {
    id: 'jumbleback-river', kind: 'jumbleback', name: 'Jumbleback',
    flavor: "A crab whose shell is a heap of blocks in no order at all. It hates anything sorted.",
    weakness: 'log-jam', patrol: [[40, -72], [62, -72]], period: 15,
    levels: ['glitch-jumble-1', 'glitch-jumble-2'],
  },
]

/** Where a Glitch is at time `t` seconds: easing back and forth along its patrol. */
export function glitchAt(g: GlitchDef, t: number): { x: number; z: number; heading: number } {
  const [[ax, az], [bx, bz]] = g.patrol
  const phase = (t / g.period) * Math.PI * 2
  const k = 0.5 - 0.5 * Math.cos(phase)
  const forward = Math.sin(phase) >= 0
  const heading = Math.atan2(forward ? bx - ax : ax - bx, forward ? bz - az : az - bz)
  return { x: ax + (bx - ax) * k, z: az + (bz - az) * k, heading }
}
