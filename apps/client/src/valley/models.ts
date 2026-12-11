import { FIRST_LIGHT_BOUNDS, FIRST_LIGHT_GATE, FIRST_LIGHT_ZONES, THE_CLEARING, hash3, shade, varied } from "@mcc/shared"
import { VoxelBuilder, VoxelModel, bricks, planks, tiles } from "../voxel/builder"
import { LAKE, LANTERN_TRAIL, TREE_SPOTS, cliffHeight, groundColor, type P2 } from "./terrain"

// First Light in voxels, greybox: the ground, the trees, and one simple
// landmark per place so each zone reads from a distance. Everything is built
// once. Landmarks use `solid()`, so what you see is what you bump into.

const cache = new Map<string, unknown>()
function once<T>(key: string, build: () => T): T {
    if (!cache.has(key)) cache.set(key, build())
    return cache.get(key) as T
}

/** Ground cell size, metres. Coarse on purpose: big flat patches merge into few quads. */
export const GROUND_CELL = 2

/** The valley floor and its edge cliffs, on a 2 m grid. Top of the ground is y = 0. */
export const ground = () =>
    once("ground", () => {
        const m = new VoxelModel(GROUND_CELL)
        const b = FIRST_LIGHT_BOUNDS
        for (let cx = Math.floor(b.minX / 2) - 4; cx < Math.ceil(b.maxX / 2) + 4; cx++)
            for (let cz = Math.floor(b.minZ / 2) - 4; cz < Math.ceil(b.maxZ / 2) + 4; cz++) {
                const x = cx * 2 + 1
                const z = cz * 2 + 1
                m.lit.set(cx, -1, cz, groundColor(x, z))
                const h = cliffHeight(x, z) / 2
                for (let y = 0; y < h; y++) m.lit.set(cx, y, cz, shade(y === h - 1 ? 0x6f8f5a : 0x8a7a66, (hash3(cx, y, cz, 6) - 0.5) * 0.1))
            }
        return m
    })

/** A low-poly pine on a 0.5 m grid, origin at its foot. */
export function pine(seed: number, into: VoxelModel["lit"], ox: number, oz: number) {
    const trunk = 0x6b4226
    const greens = [0x2f6b3a, 0x2a5f34, 0x37784a]
    const h = 11 + Math.floor(hash3(seed, 1, 2, 3) * 6) // cells
    into.box(ox, 0, oz, ox, 2, oz, trunk)
    const tiers = 3
    for (let t = 0; t < tiers; t++) {
        const base = 2 + Math.floor((t * (h - 2)) / tiers)
        const top = 2 + Math.floor(((t + 1) * (h - 2)) / tiers) + 1
        const r0 = 4 - t
        for (let y = base; y <= top; y++) {
            const r = Math.max(0, Math.round(r0 * (1 - (y - base) / (top - base + 1))))
            const c = shade(greens[(seed + t) % 3], y === top ? -0.05 : 0.03)
            into.box(ox - r, y, oz - r, ox + r, y, oz + r, c)
        }
    }
    into.set(ox, h + 1, oz, greens[seed % 3])
}

/** Trees, merged into one model per 60 m chunk so the whole forest is a few draw calls. */
export const TREE_CHUNK = 60
export const treeChunks = () =>
    once("trees", () => {
        const chunks = new Map<string, { origin: P2; model: VoxelModel }>()
        TREE_SPOTS.forEach(([x, z], i) => {
            const kx = Math.floor(x / TREE_CHUNK)
            const kz = Math.floor(z / TREE_CHUNK)
            const key = `${kx}:${kz}`
            let c = chunks.get(key)
            if (!c) chunks.set(key, (c = { origin: [kx * TREE_CHUNK, kz * TREE_CHUNK], model: new VoxelModel(0.5) }))
            pine(i, c.model.lit, Math.round((x - c.origin[0]) / 0.5), Math.round((z - c.origin[1]) / 0.5))
        })
        return [...chunks.values()]
    })

/** The Tower beyond the valley: a tall dark spire with glowing bands, seen from everywhere. */
export const towerSpire = () =>
    once("tower", () => {
        const m = new VoxelModel(4)
        for (let y = 0; y < 34; y++) {
            const r = Math.max(2, 7 - Math.floor(y / 6))
            const band = y % 5 === 4
            for (let x = -r; x <= r; x++)
                for (let z = -r; z <= r; z++) {
                    if (Math.hypot(x, z) > r + 0.3) continue
                    if (band) m.glow.set(x, y, z, 0x8fd8ff)
                    else m.lit.set(x, y, z, shade(0x4a4f66, (hash3(x, y, z, 40) - 0.5) * 0.1))
                }
        }
        m.glow.box(-1, 34, -1, 1, 36, 1, 0xfff2b0)
        return m
    })

/** The seal across the stair's arch: dim blue while sealed, gold once you've passed Bright's Test. */
export const stairSeal = (open: boolean) =>
    once(`seal:${open}`, () => {
        const m = new VoxelModel(0.25)
        // 6 m wide, 7 m tall, one cell thick; origin at the arch's foot, centre.
        for (let x = -12; x < 12; x++)
            for (let y = 0; y < 28; y++) {
                const ring = Math.abs(x + 0.5) > 10 || y > 25 || y < 2
                const c = open ? (ring ? 0xffe08a : shade(0xfff2b0, (hash3(x, y, 1, 3) - 0.5) * 0.12)) : ring ? 0x5f86b8 : shade(0x2c4466, (hash3(x, y, 2, 3) - 0.5) * 0.2)
                m.glow.set(x, y, 0, c)
            }
        return m
    })

/** A small "!" above someone who wants to talk. */
export const callout = () =>
    once("callout", () => {
        const m = new VoxelModel(0.1)
        m.glow.box(-1, 3, 0, 0, 8, 0, 0xffd76a)
        m.glow.box(-1, 0, 0, 0, 1, 0, 0xffd76a)
        return m
    })

// ---- landmarks ----------------------------------------------------------

const zone = (id: string) => FIRST_LIGHT_ZONES.find((z) => z.id === id)!.at

function lanternPost(b: VoxelBuilder, x: number, z: number, light = 0xffd27a) {
    b.solid([x, 0, z], [x + 0.5, 2.5, z + 0.5], 0x5b3a22)
    b.deco([x - 0.5, 2.5, z - 0.5], [x + 1, 3.5, z + 1], light, true)
}

function house(b: VoxelBuilder, x: number, z: number, w: number, d: number, h: number, wall: number, roof: number, door: "n" | "s" | "e" | "w" = "s") {
    b.solid([x - w / 2, 0, z - d / 2], [x + w / 2, h, z + d / 2], bricks(wall, Math.round(x)))
    for (let i = 0; i < 3; i++) b.solid([x - w / 2 - 0.5 + i, h + i, z - d / 2 - 0.5 + i], [x + w / 2 + 0.5 - i, h + i + 1, z + d / 2 + 0.5 - i], roof)
    const [dx, dz] = door === "s" ? [0, d / 2] : door === "n" ? [0, -d / 2] : door === "e" ? [w / 2, 0] : [-w / 2, 0]
    b.deco([x + dx - 1, 0, z + dz - 0.5], [x + dx + 1, 2.5, z + dz + 0.5], 0x4a3020)
}

function signpost(b: VoxelBuilder, x: number, z: number, board = 0xe8c98a) {
    b.solid([x, 0, z], [x + 0.5, 3, z + 0.5], 0x6b4226)
    b.deco([x - 1, 2, z], [x + 1.5, 2.5, z + 0.5], board)
}

/** One landmark per place, plus the gate ridge and the Clearing. */
export const landmarks = () =>
    once("landmarks", () => {
        const b = new VoxelBuilder()

        // The Waking Glade: a ring of mossy stones around the rock you wake beside.
        for (let i = 0; i < 9; i++) {
            const a = (i / 9) * Math.PI * 2
            const x = Math.round(Math.cos(a) * 9 * 2) / 2
            const z = Math.round(Math.sin(a) * 9 * 2) / 2
            if (z < -5 && Math.abs(x) < 3) continue // leave the way north open
            b.solid([x, 0, z], [x + 1.5, 1 + (i % 3) * 0.5, z + 1.5], varied(0x8a8f86, 0.06, i))
        }
        b.solid([2, 0, 6], [5, 1.5, 8.5], varied(0x7d8a72, 0.05, 3))
        LANTERN_TRAIL.forEach(([x, z]) => lanternPost(b, x, z))

        // Bright's camp: a tent, a fire and log seats.
        const [cx, cz] = [-6, -34]
        b.solid([cx - 6, 0, cz - 4], [cx - 2, 2.5, cz], 0xb5653d)
        b.solid([cx - 5.5, 2.5, cz - 3.5], [cx - 2.5, 3.5, cz - 0.5], 0xc9773f)
        b.deco([cx, 0, cz], [cx + 1, 1, cz + 1], 0xff8a3d, true)
        b.solid([cx - 1.5, 0, cz + 2], [cx + 2.5, 0.5, cz + 2.5], 0x6b4226)
        b.solid([cx + 2.5, 0, cz - 1.5], [cx + 3, 0.5, cz + 2], 0x6b4226)
        lanternPost(b, cx + 4, cz - 4)

        // The Lantern Road: a row of posts and the lantern-bot's little home.
        const [lx, lz] = zone("lantern-road")
        for (let i = 0; i < 5; i++) lanternPost(b, lx - 10 + i * 4, lz + 6 - i * 2.5, 0xfff0b0)
        house(b, lx - 12, lz - 6, 5, 5, 3, 0xe8d2a6, 0xb5653d, "e")

        // Switchback Falls: a cliff with water spilling down and three sluice gates with lamp rows.
        const [fx, fz] = zone("switchback-falls")
        b.solid([fx + 10, 0, fz - 12], [fx + 16, 10, fz + 8], varied(0x8a7a66, 0.05, 2))
        b.deco([fx + 9.5, 0, fz - 3], [fx + 10, 10, fz + 1], 0x8fd0ff, true)
        for (let i = 0; i < 3; i++) {
            const gz = fz - 8 + i * 6
            b.solid([fx - 2, 0, gz], [fx + 6, 3, gz + 1], 0x7c6a52)
            for (let k = 0; k < 4; k++) b.deco([fx - 1 + k * 2, 3, gz], [fx + k * 2, 3.5, gz + 1], 0x444444)
        }

        // The Forking Woods: signposts at the forks.
        const [wx, wz] = zone("forking-woods")
        signpost(b, wx, wz)
        signpost(b, wx - 7, wz - 6, 0xd9a95f)
        signpost(b, wx + 6, wz - 8, 0xc98f4a)

        // The Mill: a house and its wheel on the river.
        const [mx, mz] = zone("the-mill")
        house(b, mx, mz - 2, 8, 8, 5, 0xeed8b0, 0x8a4a2a, "w")
        b.deco([mx - 1, 0, mz + 5], [mx + 1, 5, mz + 6], 0x6b4226)

        // The Market: four stalls with coloured awnings around a well.
        const [kx, kz] = zone("the-market")
        const awnings = [0xd9534f, 0x3f8fd1, 0xf0ad4e, 0x5cb85c]
        ;[[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(([dx, dz], i) => {
            b.solid([kx + dx - 2, 0, kz + dz - 1], [kx + dx + 2, 1, kz + dz + 1], planks(0xb8774a, i))
            b.deco([kx + dx - 2.5, 2.5, kz + dz - 1.5], [kx + dx + 2.5, 3, kz + dz + 1.5], awnings[i])
            for (const sx of [-2, 1.5]) b.deco([kx + dx + sx, 1, kz + dz - 1], [kx + dx + sx + 0.5, 2.5, kz + dz - 0.5], 0x6b4226)
        })
        b.solid([kx - 1.5, 0, kz - 1.5], [kx + 1.5, 1, kz + 1.5], bricks(0xb0a89a, 3))

        // The Log Jam: logs piled across the river.
        const [jx, jz] = zone("log-jam")
        for (let i = 0; i < 7; i++) {
            const len = 3 + Math.floor(hash3(i, 0, 0, 50) * 4)
            const x = jx - 4 + i * 1.5
            b.deco([x, 0, jz + 4 - len / 2], [x + 1, 1, jz + 4 + len / 2], shade(0x8a5a32, (i % 3) * 0.05))
        }

        // The Lost Library: a big hall with columns.
        const [ix, iz] = zone("lost-library")
        b.solid([ix - 8, 0, iz - 10], [ix + 8, 8, iz - 2], bricks(0xe8dcc0, 5))
        for (let c = -6; c <= 6; c += 3) b.solid([ix + c, 0, iz - 1.5], [ix + c + 1, 7, iz - 0.5], 0xf4ecda)
        b.deco([ix - 9, 8, iz - 11], [ix + 9, 9, iz - 0.5], 0x8a6b4a)

        // The Bakery and the Quay: the bakery, a stack of plates, and a queue of boats on posts.
        const [qx, qz] = zone("bakery-quay")
        house(b, qx - 4, qz - 4, 7, 6, 4, 0xf2e6cb, 0xd9534f, "s")
        b.deco([qx + 2, 1, qz], [qx + 3, 3, qz + 1], 0xffffff)
        b.solid([qx + 2, 0, qz], [qx + 3, 1, qz + 1], 0x6b4226)
        for (let i = 0; i < 4; i++) b.deco([qx + 6, 0, qz - 4 + i * 2.5], [qx + 9, 1, qz - 3 + i * 2.5], 0x9a6a3e)

        // The Ferry Stones: islands and stepping stones in the lake.
        const [lkx, lkz] = LAKE.at
        ;[[-6, -6], [6, -4], [0, 7], [-8, 6]].forEach(([dx, dz], i) =>
            b.solid([lkx + dx - 2, 0, lkz + dz - 2], [lkx + dx + 2, 0.5, lkz + dz + 2], varied(0x7d9a5a, 0.05, i)),
        )
        for (let i = 0; i < 6; i++) {
            const t = i / 6
            b.solid([lkx - 6 + t * 12, 0, lkz - 6 + Math.sin(t * 3) * 3], [lkx - 5 + t * 12, 0.5, lkz - 5 + Math.sin(t * 3) * 3], 0x9a9a9a)
        }

        // The gate ridge: a wall of rock across the valley, with one gap: the gate.
        const [gx, gz] = FIRST_LIGHT_GATE
        const b0 = FIRST_LIGHT_BOUNDS
        b.solid([b0.minX, 0, gz - 1], [gx - 5, 7, gz + 1], varied(0x8a7a66, 0.05, 9))
        b.solid([gx + 5, 0, gz - 1], [b0.maxX, 7, gz + 1], varied(0x8a7a66, 0.05, 10))
        // the arch
        b.solid([gx - 6, 0, gz - 1.5], [gx - 4.5, 10, gz + 1.5], bricks(0xcfc4b0, 1))
        b.solid([gx + 4.5, 0, gz - 1.5], [gx + 6, 10, gz + 1.5], bricks(0xcfc4b0, 2))
        b.solid([gx - 6, 10, gz - 1.5], [gx + 6, 11.5, gz + 1.5], bricks(0xcfc4b0, 3))
        b.deco([gx - 4.5, 9.5, gz - 1], [gx + 4.5, 10, gz + 1], 0x8fd8ff, true)

        // The Clearing: a lantern-lit plaza at the foot of the next stair.
        const c = THE_CLEARING
        for (let x = c.minX + 4; x <= c.maxX - 4; x += 12) {
            lanternPost(b, x, c.maxZ - 4, 0x8fd8ff)
            // the back row leaves the foot of the stair clear
            if (Math.abs(x) > 8) lanternPost(b, x, c.minZ + 6, 0x8fd8ff)
        }
        // The stair up: four steps, a landing, and an arch in the cliff holding the seal (Valley.tsx).
        for (let i = 0; i < 4; i++) b.solid([-6 + i, i * 0.5, c.minZ + 4 - i], [6 - i, (i + 1) * 0.5, c.minZ + 5 - i], tiles(0xcfd8d2, 0xc2ccc6, i))
        b.solid([-3, 0, c.minZ - 1], [3, 2, c.minZ + 1], tiles(0xcfd8d2, 0xc2ccc6, 4))
        b.solid([-4.5, 0, c.minZ - 2], [-3, 9, c.minZ - 0.5], bricks(0xcfc4b0, 5))
        b.solid([3, 0, c.minZ - 2], [4.5, 9, c.minZ - 0.5], bricks(0xcfc4b0, 6))
        b.solid([-4.5, 9, c.minZ - 2], [4.5, 10.5, c.minZ - 0.5], bricks(0xcfc4b0, 7))
        lanternPost(b, -6, c.minZ + 1, 0xfff2b0)
        lanternPost(b, 5.5, c.minZ + 1, 0xfff2b0)
        return b
    })
