// Everything the client and server must agree on about the Base room.

import type { Look } from './identity.ts'
import { CENTER_TO_FEET } from './movement.ts'
import { FIRST_LIGHT_BOUNDS, type Checkpoint, type Standing } from './floors/firstLight.ts'

export const BASE_ROOM = 'base'
/** Default Base Instance size. Override on the server with BASE_MAX_CLIENTS. */
export const BASE_MAX_CLIENTS = 50

/** Server state broadcast interval. Snapshots arrive this often. */
export const PATCH_RATE_MS = 50
/** Remote avatars are drawn this far in the past: 2x the patch interval. Don't lower it. */
export const RENDER_DELAY_MS = PATCH_RATE_MS * 2
/** How often the client reports its own position, at most. */
export const MOVE_SEND_HZ = 20

/**
 * Walkable extent of the Base, which is Floor 1. First Light's valley also
 * contains the parked Testing Floor's corridor (?floor=testing), so one
 * bounds box serves both.
 */
export const BASE_BOUNDS = FIRST_LIGHT_BOUNDS
export const Y_MIN = -35
export const Y_MAX = 60

/** Capsule-centre spawn point: the Waking Glade (and the parked Testing Floor's arrival platform). */
export const SPAWN = { x: 0, y: CENTER_TO_FEET + 0.5, z: 4 } as const
/** Joiners are spread on a ring this wide around SPAWN instead of stacking inside each other.
 * Keep it under half the doorway width (2 m) so holding W from spawn walks you through the first door. */
export const SPAWN_RING_RADIUS = 1.5

/** Floor 1's checkpoint: the Clearing, just inside the gate, between two lanterns so the camera behind you is clear. */
export const CLEARING_SPAWN = { x: 4, y: SPAWN.y, z: -177 } as const

/** The centre of a checkpoint's spawn ring. */
export const checkpointSpawn = (cp: Checkpoint = 'glade') => (cp === 'clearing' ? CLEARING_SPAWN : SPAWN)

/** Spawn position for a joiner, from a value in [0, 1) (the server passes Math.random()). */
export function spawnPoint(u: number, cp: Checkpoint = 'glade'): { x: number; y: number; z: number } {
  const angle = u * Math.PI * 2
  const c = checkpointSpawn(cp)
  return {
    x: c.x + Math.cos(angle) * SPAWN_RING_RADIUS,
    y: c.y,
    z: c.z + Math.sin(angle) * SPAWN_RING_RADIUS,
  }
}

export interface Vec3 {
  x: number
  y: number
  z: number
}

/** client → server: where my capsule centre is and which way I face. */
export interface MoveMessage extends Vec3 {
  rotY: number
}

/** server → client: your last move was rejected; you are here instead. */
export type CorrectionMessage = Vec3

export const Msg = {
  move: 'move',
  respawn: 'respawn',
  correction: 'correction',
  chat: 'chat',
  /** client → server: my standing changed (passed Bright's Test, in his Service). */
  standing: 'standing',
  /** Dev only: the server honours it only when started with DEV_TELEPORT=1. */
  teleport: 'teleport',
} as const

export type ClimberStatus = 'idle' | 'battling' | 'away'

/** What a Climber looks like in synced Base state, as seen from the client. */
export interface ClimberView {
  name: string
  look: Look
  x: number
  y: number
  z: number
  rotY: number
  /** Server time (ms) the pose above was accepted. Changes only when the pose does. */
  t: number
  status: ClimberStatus
  /** Floor standing for the nameplate: '' | 'service' | 'passed'. */
  standing: Standing
}

/** client → server with Msg.respawn: where to come back (the server re-checks the value). */
export interface RespawnMessage {
  checkpoint?: Checkpoint
}

/** Parse untrusted input into a MoveMessage, or null if it isn't one. */
export function parseMove(raw: unknown): MoveMessage | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { x, y, z, rotY } = raw as Record<string, unknown>
  for (const v of [x, y, z, rotY]) {
    if (typeof v !== 'number' || !Number.isFinite(v)) return null
  }
  return { x: x as number, y: y as number, z: z as number, rotY: rotY as number }
}
