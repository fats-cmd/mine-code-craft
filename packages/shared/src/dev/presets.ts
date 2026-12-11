// Floor 1 progress presets for the ?debug panel: jump straight to any point in
// First Light to test it, without playing up to it. Pure data built from the
// floor's own definitions, so they stay right when places or levels change.
// They hold no answers, so they're safe to ship (unlike dev/answers.ts).

import { FIRST_LIGHT_ZONES, initialValley, type ValleyProgress, type ZoneId } from '../floors/firstLight.ts'
import { TANGLE_KNOTS, knotKey, valleyLevelsFor } from '../puzzles/levels.ts'

const ALL = FIRST_LIGHT_ZONES.map((z) => z.id)
const levelsOf = (zones: ZoneId[]) => zones.flatMap((z) => valleyLevelsFor(z).map((v) => v.level.id))
const HOUR = 3600_000

/** Bright met and these places in order (their levels solved). */
function inOrder(zones: ZoneId[]): ValleyProgress {
  return { ...initialValley(), heardBright: true, metBright: true, visited: [...ALL], cleared: [...zones], solved: levelsOf(zones), startedAt: Date.now() - HOUR }
}

const valleyDone = () => inOrder(ALL)
const gateOpen = (): ValleyProgress => {
  const p = valleyDone()
  return { ...p, gateOpen: true, solved: [...p.solved, ...TANGLE_KNOTS.map((k) => knotKey(k.id))] }
}

export interface ValleyPreset {
  name: string
  /** Where to stand afterwards, if somewhere in particular. */
  at?: 'camp' | 'gate' | 'clearing-bright' | 'stair' | 'ferry-stones'
  progress: () => ValleyProgress
}

export const VALLEY_PRESETS: readonly ValleyPreset[] = [
  { name: 'just met Bright', at: 'camp', progress: () => inOrder([]) },
  { name: 'one place left (the Ferry Stones)', at: 'ferry-stones', progress: () => inOrder(ALL.filter((z) => z !== 'ferry-stones')) },
  { name: 'valley in order: face the Tangle', at: 'gate', progress: valleyDone },
  {
    name: 'mid-Tangle: road knot undone',
    at: 'gate',
    progress: () => {
      const p = valleyDone()
      return { ...p, solved: [...p.solved, knotKey(TANGLE_KNOTS[0].id)] }
    },
  },
  { name: "gate open: Bright's Test ready", at: 'clearing-bright', progress: gateOpen },
  {
    name: "Test failed: Service at the Lantern Road and the Library",
    at: 'clearing-bright',
    progress: () => ({ ...gateOpen(), testAttempts: 1, service: ['lantern-road', 'lost-library'] }),
  },
  { name: 'Service done: retake ready', at: 'clearing-bright', progress: () => ({ ...gateOpen(), testAttempts: 1 }) },
  { name: 'Test passed: climb the stair', at: 'stair', progress: () => ({ ...gateOpen(), testAttempts: 1, testPassed: true }) },
  { name: 'floor finished', at: 'clearing-bright', progress: () => ({ ...gateOpen(), testAttempts: 1, testPassed: true, finishedAt: Date.now() }) },
]
