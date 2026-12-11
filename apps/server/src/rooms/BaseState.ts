import { schema, t, type SchemaType } from '@colyseus/schema'

// Mirrors `Look` in @mcc/shared; parseLook() has already validated every field.
export const LookState = schema({
  body: t.string(),
  skin: t.string(),
  accent: t.string(),
  hair: t.string(),
  headwear: t.string(),
  visor: t.string(),
  top: t.string(),
  bottoms: t.string(),
  bottomsColor: t.string(),
  shoes: t.string(),
  shoesColor: t.string(),
  build: t.string(),
  idle: t.string(),
  // Packed paint marks (encodePaint), at most ~2.7 KB; re-encoded by parseLook.
  paint: t.string(),
}, 'Look')
export type LookState = SchemaType<typeof LookState>

export const Climber = schema({
  name: t.string(),
  look: t.ref(LookState),
  // Capsule centre, world units.
  x: t.float32(),
  y: t.float32(),
  z: t.float32(),
  rotY: t.float32(),
  // Server time the pose was accepted. Clients build one snapshot per change,
  // so interpolation follows the mover's own cadence, not the patch clock.
  t: t.float64().default(0),
  status: t.string().default('idle'),
  // Nameplate standing on the floor: '' | 'service' | 'passed' (parseStanding).
  standing: t.string().default(''),
}, 'Climber')
export type Climber = SchemaType<typeof Climber>

export const BaseState = schema({
  // Stamped just before every patch, so clients can order snapshots by
  // server time rather than arrival time.
  serverTime: t.float64().default(0),
  climbers: t.map(Climber),
}, 'BaseState')
export type BaseState = SchemaType<typeof BaseState>
