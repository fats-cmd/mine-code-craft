import { hash3, shade, varied } from "@mcc/shared"
import { VoxelModel } from "../voxel/builder"

// First Light's enemies, designed in voxels (docs/design/floors/01-first-light.md).
// Each Glitch is built from the disorder it's made of, so how it looks hints
// at how to beat it: a Skitterstep's legs never move together, a Forkfang's
// two heads look different ways, a Loopling bites its own tail, a
// Flickerwisp's wing-lamps count in binary, a Jumbleback's shell is a heap of
// unsorted blocks. The Tangle is a knot of tendrils, one for each place in
// the valley still out of order, around one watching eye.
//
// Models are built once and cached; animated parts (legs, heads, lamps,
// tendrils) are separate models the scene moves. Origins sit at the
// creature's feet, facing +z.

const cache = new Map<string, unknown>()
function once<T>(key: string, build: () => T): T {
    if (!cache.has(key)) cache.set(key, build())
    return cache.get(key) as T
}

type Grid = VoxelModel["lit"]

/** A filled ellipsoid of voxels. `paint` gets the voxel and how far out (0..1) it is. */
function blob(g: Grid, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, paint: (x: number, y: number, z: number, edge: number) => number) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
            for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
                const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2
                if (d <= 1) g.set(x, y, z, paint(x, y, z, d))
            }
}

/** Big round cartoon eyes looking forward (+z): white, a dark pupil, a glint. */
function eyes(m: VoxelModel, y: number, z: number, gap: number, size = 2) {
    for (const side of [-1, 1]) {
        const cx = side * gap
        m.lit.box(cx - size, y - size, z, cx + size - 1, y + size - 1, z, 0xf4f4f4)
        m.lit.box(cx - 1, y - 1, z + 1, cx, y, z + 1, 0x14141a)
        m.glow.set(cx, y, z + 1, 0xffffff)
    }
}

/** Corrupted pixels on a surface: the Glitch's tell. */
function glitchy(g: Grid, seed: number, rate = 0.08, colors = [0xff3df0, 0x3dfff0, 0xffffff]) {
    for (const [x, y, z] of [...g.entries()]) {
        if (hash3(x, y, z, seed) < rate) g.set(x, y, z, colors[Math.floor(hash3(x, y, z, seed + 1) * colors.length)])
    }
}

// ---- Skitterstep: steps in the wrong order ----------------------------------

export const skitterBody = () =>
    once("skitter:body", () => {
        const m = new VoxelModel(0.08)
        blob(m.lit, 0, 7, 0, 6, 4, 7.5, (_x, y, _z, d) => shade(0x19c3d6, y > 8 ? 0.1 : d > 0.7 ? -0.12 : 0))
        // a darker banded back, like a beetle's
        for (let z = -6; z <= 6; z += 3) m.lit.box(-5, 10, z, 4, 10, z, 0x0f7f8f)
        glitchy(m.lit, 3)
        eyes(m, 8, 7, 3)
        // antennae that twitch (drawn in the scene)
        m.lit.box(-3, 11, 5, -3, 15, 5, 0x0f5f6f).box(2, 11, 5, 2, 15, 5, 0x0f5f6f)
        m.glow.set(-3, 16, 5, 0xff3df0).set(2, 16, 5, 0xff3df0)
        return m
    })

/** One Skitterstep leg, hinged at the top. Six of them, never in step. */
export const skitterLeg = () =>
    once("skitter:leg", () => {
        const m = new VoxelModel(0.08)
        m.lit.box(0, -1, 0, 3, 0, 0, 0x0f5f6f).box(3, -6, 0, 3, -1, 0, 0x0f5f6f)
        m.lit.set(3, -7, 0, 0xff3df0)
        return m
    })

// ---- Forkfang: two heads, two answers ----------------------------------------

export const forkBody = () =>
    once("fork:body", () => {
        const m = new VoxelModel(0.09)
        // a coiled tail on the ground
        for (let t = 0; t < 70; t++) {
            const a = t * 0.18
            const r = 7 - t * 0.06
            const x = Math.round(Math.cos(a) * r)
            const z = Math.round(Math.sin(a) * r) - 2
            const c = t % 6 < 3 ? 0x5a3d8a : 0x8bc34a
            m.lit.box(x - 1, 0, z - 1, x + 1, 2, z + 1, c)
        }
        // the neck, rising and splitting into a Y
        for (let y = 2; y < 14; y++) m.lit.box(-1, y, 4, 1, y, 6, y % 4 < 2 ? 0x5a3d8a : 0x8bc34a)
        for (let i = 0; i < 5; i++) {
            m.lit.box(-1 - i, 14 + i, 4, 0 - i, 15 + i, 6, 0x5a3d8a)
            m.lit.box(0 + i, 14 + i, 4, 1 + i, 15 + i, 6, 0x5a3d8a)
        }
        glitchy(m.lit, 7, 0.05)
        return m
    })

/** One Forkfang head, origin at the neck joint, snout towards +z. */
export const forkHead = (lying: boolean) =>
    once(`fork:head:${lying}`, () => {
        const m = new VoxelModel(0.09)
        const c = lying ? 0x8e44ad : 0x6aa84f
        blob(m.lit, 0, 2, 2, 3.2, 2.6, 4, (_x, y) => shade(c, y > 3 ? 0.1 : 0))
        m.lit.box(-2, 0, 5, 1, 1, 6, shade(c, -0.15)) // jaw
        eyes(m, 3, 5, 2, 1)
        // forked tongue
        m.lit.box(0, 0, 7, 0, 0, 8, 0xff3d6e).set(-1, 0, 9, 0xff3d6e).set(1, 0, 9, 0xff3d6e)
        if (lying) m.glow.set(0, 5, 2, 0xff3df0) // the liar has a tell
        return m
    })

// ---- Loopling: a ring that chases its own tail ---------------------------------

export const loopling = () =>
    once("loopling", () => {
        const m = new VoxelModel(0.08)
        const R = 7
        for (let t = 0; t < 120; t++) {
            const a = (t / 120) * Math.PI * 2
            if (a > Math.PI * 1.88) break // the gap where the head meets the tail
            const cx = Math.cos(a) * R
            const cy = Math.sin(a) * R + R + 2
            const r = 2.2 - (t / 120) * 0.9
            const c = Math.floor(t / 8) % 2 ? 0xf5a623 : 0xe0701c
            blob(m.lit, cx, cy, 0, r, r, r, () => c)
        }
        // the head, mouth open around its own tail tip
        blob(m.lit, R - 0.5, R + 2 - 2.8, 0, 3, 3, 3, (_x, y) => shade(0xf5a623, y > R ? 0.1 : 0))
        m.lit.box(R + 1, R - 2, -1, R + 3, R - 1, 1, 0x3b1d0a) // the open mouth
        for (const side of [-1, 1]) {
            m.lit.box(R - 2, R, side * 3, R - 1, R + 1, side * 3, 0xf4f4f4)
            m.lit.set(R - 2, R + 1, side * 3 + side, 0x14141a)
        }
        glitchy(m.lit, 11, 0.05)
        return m
    })

// ---- Flickerwisp: lamps that count in binary -----------------------------------

export const wispBody = () =>
    once("wisp:body", () => {
        const m = new VoxelModel(0.08)
        blob(m.lit, 0, 10, 0, 2, 5, 2, (_x, y) => (y % 2 ? 0x2b2f4a : 0x3b4066))
        eyes(m, 13, 2, 2, 1)
        for (const side of [-1, 1]) {
            // wings: two pairs, pale and torn at the edges
            blob(m.lit, side * 7, 13, -1, 5, 4, 0.6, (x, y, z) => (hash3(x, y, z, 9) < 0.08 ? 0x8a8fb0 : varied(0xd8dcf0, 0.05, 2)(x, y, z)))
            blob(m.lit, side * 6, 7, -1, 4, 3, 0.6, (x, y, z) => varied(0xc6cbe6, 0.05, 3)(x, y, z))
            m.lit.box(side * 2, 15, 1, side * 3, 19, 1, 0x2b2f4a) // feelers
        }
        return m
    })

/** One wing-lamp: lit or dark. The scene shows four, counting up in binary. */
export const wispLamp = (on: boolean) =>
    once(`wisp:lamp:${on}`, () => {
        const m = new VoxelModel(0.08)
        // through the wing, so it reads from the front and from behind
        if (on) {
            m.glow.box(-1, -1, -2, 1, 1, 1, 0xfff0a0)
            m.glow.set(0, 0, 2, 0xffffff).set(0, 0, -3, 0xffffff)
        } else m.lit.box(-1, -1, -2, 1, 1, 1, 0x6b5a2e)
        return m
    })

/** Where the four lamps sit on the wings (model units ×0.08 m), most significant first. */
export const WISP_LAMPS: [number, number, number][] = [
    [-0.64, 1.08, 0],
    [0.64, 1.08, 0],
    [-0.5, 0.56, 0],
    [0.5, 0.56, 0],
]

// ---- Jumbleback: a crab under a heap of unsorted blocks --------------------------

export const jumbleback = () =>
    once("jumbleback", () => {
        const m = new VoxelModel(0.08)
        blob(m.lit, 0, 4, 0, 8, 3, 6, (_x, y) => shade(0xd9534f, y > 5 ? 0.08 : -0.05))
        // the shell: columns of blocks of every height and colour, in no order
        const colors = [0xf5c518, 0x3f8fd1, 0x5cb85c, 0xf0ad4e, 0x9b59b6, 0x1abc9c]
        const heights = [5, 2, 7, 3, 6, 1, 4]
        heights.forEach((h, i) => {
            const x = -7 + i * 2
            m.lit.box(x, 7, -2, x + 1, 7 + h, 1, colors[(i * 5) % colors.length])
        })
        // claws
        for (const side of [-1, 1]) {
            m.lit.box(side * 8, 3, 4, side * 10, 5, 7, 0xc0392b)
            m.lit.box(side * 8, 5, 7, side * 10, 6, 9, 0xe74c3c).box(side * 8, 2, 7, side * 10, 3, 9, 0xe74c3c)
            for (let k = 0; k < 3; k++) m.lit.box(side * (5 + k * 1), 0, -3 + k * 2, side * (5 + k), 2, -3 + k * 2, 0xa93226) // legs
        }
        // eyes on stalks
        for (const side of [-1, 1]) {
            m.lit.box(side * 3, 7, 5, side * 3, 10, 5, 0xc0392b)
            m.lit.box(side * 3 - 1, 11, 4, side * 3 + 1, 12, 6, 0xf4f4f4).set(side * 3, 12, 6, 0x14141a)
        }
        glitchy(m.lit, 21, 0.03)
        return m
    })

// ---- the Tangle ----------------------------------------------------------------

/** The Tangle's core: a dark knot around one glowing eye. Origin at its centre. */
export const tangleCore = () =>
    once("tangle:core", () => {
        const m = new VoxelModel(0.2)
        blob(m.lit, 0, 0, 0, 6, 6, 6, (x, y, z, d) => (hash3(x, y, z, 41) < 0.12 ? 0xd94cff : shade(0x2a1238, d > 0.8 ? 0.06 : -0.04)))
        // the eye, set into the front: carve the body away, then a glowing white, a dark pupil and a glint
        for (let x = -3; x <= 3; x++) for (let y = -2; y <= 2; y++) for (let z = 3; z <= 7; z++) if ((x / 3.2) ** 2 + (y / 2.4) ** 2 <= 1) m.lit.delete(x, y, z)
        blob(m.glow, 0, 0, 4.6, 3.2, 2.4, 1.2, () => 0xf2d6ff)
        m.lit.box(-1, -1, 6, 0, 0, 6, 0x16061e)
        m.glow.set(0, 1, 6, 0xffffff)
        // heavy lids
        m.lit.box(-3, 2, 5, 3, 3, 6, 0x3b1d4a).box(-3, -3, 5, 3, -3, 6, 0x3b1d4a)
        return m
    })

/**
 * One tendril, from the core out to an anchor (both in metres, relative to
 * the gate's foot): a thick curved rope, dark with glowing veins.
 */
export const tendril = (i: number, from: [number, number, number], to: [number, number, number]) =>
    once(`tangle:tendril:${i}`, () => {
        const m = new VoxelModel(0.25)
        // the curve bulges sideways and up, but never forward of where it starts, so the eye stays clear
        const mid: [number, number, number] = [(from[0] + to[0]) / 2 + Math.sin(i * 2.1) * 3, Math.max(from[1], to[1]) + 1.5, Math.min(from[2], to[2]) - Math.abs(Math.cos(i * 1.7))]
        for (let k = 0; k <= 80; k++) {
            const t = k / 80
            const p = [0, 1, 2].map((a) => (1 - t) ** 2 * from[a] + 2 * (1 - t) * t * mid[a] + t * t * to[a])
            const r = 2.2 - t * 1.2 + Math.sin(t * 25 + i) * 0.3
            const [cx, cy, cz] = p.map((v) => v / 0.25)
            blob(m.lit, cx, cy, cz, r, r, r, (x, y, z) => (hash3(x, y, z, 50 + i) < 0.1 ? 0xd94cff : shade(0x3b1d4a, (hash3(x, y, z, 60) - 0.5) * 0.15)))
        }
        return m
    })

/** Where the Tangle's nine tendrils reach, around the gate (metres from its foot). One per place. */
export const TENDRIL_ANCHORS: [number, number, number][] = [
    [-5, 9.5, 0], [5, 9.5, 0], [-5, 0, 0], [5, 0, 0], [-3, 0, -1], [3, 0, -1], [-8, 6, -1], [8, 6, -1], [0, 11, -0.5],
]
/** The core hangs just in front of the arch, at a height you look straight at. */
export const TANGLE_CORE: [number, number, number] = [0, 3.4, 1.6]
/** Tendrils grow from behind the core, so they never cover its eye. */
export const TENDRIL_ROOT: [number, number, number] = [TANGLE_CORE[0], TANGLE_CORE[1], TANGLE_CORE[2] - 1.1]
