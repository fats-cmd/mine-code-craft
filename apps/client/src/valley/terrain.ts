import {
    BRIGHT_CAMP,
    FIRST_LIGHT_BOUNDS,
    FIRST_LIGHT_GATE,
    FIRST_LIGHT_ZONES,
    THE_CLEARING,
    WAKING_GLADE,
    hash3,
    inClearing,
    shade,
} from "@mcc/shared"

// First Light's ground, in metres: paths, the river, the lake, the edge
// cliffs and where trees grow. Pure functions of position, so the ground
// mesh, the trees and the landmarks all agree.

export type P2 = [number, number]

/** Worn paths, as polylines (x, z). They meet at the hubs south and north of the river. */
export const PATHS: P2[][] = [
    // Glade → camp → the bridge → the market → the gate → the Clearing
    [[0, 6], [0, -20], [-4, -30], [0, -46], [0, -72], [-2, -82], [0, -104], [0, -150], [0, -172]],
    [[0, -42], [-20, -32], [-40, -18]], // to the Lantern Road
    [[0, -42], [26, -32], [50, -20]], // to Switchback Falls
    [[-40, -18], [-54, -42], [-62, -72]], // on to the Forking Woods
    [[0, -72], [16, -72], [28, -70]], // to the Mill
    [[28, -70], [52, -72], [72, -72]], // along the river to the Log Jam
    [[0, -100], [-22, -106], [-40, -112]], // to the Lost Library
    [[0, -100], [22, -108], [40, -114]], // to the Bakery and the Quay
    [[-40, -112], [-62, -122], [-78, -132]], // on to the Ferry Stones
]
export const PATH_HALF_WIDTH = 1.6

/** The river: falls from the east cliff, runs west under the bridges, and ends in the ferry lake. */
export const RIVER: P2[] = [[124, -24], [96, -34], [84, -60], [60, -62], [20, -62], [-20, -60], [-60, -62], [-86, -80], [-96, -110], [-92, -134]]
export const RIVER_HALF_WIDTH = 3.5
export const LAKE = { at: [-92, -145] as P2, radius: 15 }

function distToSegment(x: number, z: number, [ax, az]: P2, [bx, bz]: P2): number {
    const dx = bx - ax
    const dz = bz - az
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
    return Math.hypot(x - (ax + t * dx), z - (az + t * dz))
}

function distToLine(x: number, z: number, line: P2[]): number {
    let d = Infinity
    for (let i = 1; i < line.length; i++) d = Math.min(d, distToSegment(x, z, line[i - 1], line[i]))
    return d
}

export const pathDistance = (x: number, z: number) => Math.min(...PATHS.map((p) => distToLine(x, z, p)))
export const onPath = (x: number, z: number) => pathDistance(x, z) <= PATH_HALF_WIDTH
export const inWater = (x: number, z: number) =>
    distToLine(x, z, RIVER) <= RIVER_HALF_WIDTH || Math.hypot(x - LAKE.at[0], z - LAKE.at[1]) <= LAKE.radius

/** How far inside the valley's edge a point is, metres (0 at the bounds). */
export function edgeDistance(x: number, z: number): number {
    const b = FIRST_LIGHT_BOUNDS
    return Math.min(x - b.minX, b.maxX - x, z - b.minZ, b.maxZ - z)
}

/** Cliff height at the valley's edge (metres, in 2 m steps), 0 inside. */
export function cliffHeight(x: number, z: number): number {
    const d = edgeDistance(x, z)
    if (d > 10) return 0
    const n = hash3(Math.floor(x / 4), 0, Math.floor(z / 4), 11)
    return 2 * Math.min(4, Math.max(1, Math.round((10 - d) / 3 + n * 1.5)))
}

/** Ground colour of the 2 m cell at (x, z). */
export function groundColor(x: number, z: number): number {
    const water = inWater(x, z)
    if (onPath(x, z)) return water ? shade(0x9a6a3e, hash3(x, 0, z, 3) * 0.08) : shade(0xd9c08a, (hash3(x, 1, z, 4) - 0.5) * 0.08) // bridge or path
    if (water) return shade(0x3f8fd1, (hash3(x, 2, z, 5) - 0.5) * 0.06)
    if (inClearing(x, z)) return (Math.floor(x / 4) + Math.floor(z / 4)) & 1 ? 0xcfd8d2 : 0xc2ccc6
    // grass, in patches of 4 m so the mesher can merge them
    const n = hash3(Math.floor(x / 4), 2, Math.floor(z / 4), 7)
    return n < 0.33 ? 0x5f9e4a : n < 0.66 ? 0x58944a : 0x66a650
}

/** Places trees must keep clear of. */
function clearing(x: number, z: number): boolean {
    if (pathDistance(x, z) < 4 || inWater(x, z)) return true
    if (edgeDistance(x, z) < 8) return true
    if (Math.hypot(x - WAKING_GLADE.at[0], z - WAKING_GLADE.at[1]) < 11) return true
    if (Math.hypot(x - BRIGHT_CAMP[0], z - BRIGHT_CAMP[1]) < 10) return true
    if (Math.abs(z - FIRST_LIGHT_GATE[1]) < 8) return true
    if (z < THE_CLEARING.maxZ + 6) return true
    return FIRST_LIGHT_ZONES.some((zn) => Math.hypot(x - zn.at[0], z - zn.at[1]) < zn.radius * 0.8)
}

/** Pine trees: a jittered grid, thinned by noise, kept off paths, water and places. */
export const TREE_SPOTS: P2[] = (() => {
    const out: P2[] = []
    const b = FIRST_LIGHT_BOUNDS
    for (let gx = b.minX; gx < b.maxX; gx += 7)
        for (let gz = b.minZ; gz < b.maxZ; gz += 7) {
            const h = hash3(gx, 3, gz, 21)
            if (h > 0.42) continue
            const x = gx + hash3(gx, 4, gz, 22) * 6
            const z = gz + hash3(gx, 5, gz, 23) * 6
            if (!clearing(x, z)) out.push([x, z])
        }
    return out
})()

/** Glowing lanterns along the path from the Glade to Bright's camp. */
export const LANTERN_TRAIL: P2[] = [[2.5, -8], [-2.5, -14], [2.5, -20], [-6.5, -26]]
