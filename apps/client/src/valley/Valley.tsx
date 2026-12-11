import { useEffect, useMemo, useRef, useState } from "react"
import { useFrame } from "@react-three/fiber"
import { CuboidCollider, RigidBody } from "@react-three/rapier"
import { MeshBasicMaterial, MeshLambertMaterial, type Group } from "three"
import {
    FIRST_LIGHT_BOUNDS,
    FIRST_LIGHT_GATE,
    CENTER_TO_FEET,
    FIRST_LIGHT_ZONES,
    GLITCHES,
    SPAWN,
    THE_CLEARING,
    brightAt,
    glitchAt,
    onStairTop,
    placeAt,
    zoneAt,
    zoneOpen,
    type ZoneDef,
} from "@mcc/shared"
import VoxelAvatar from "../avatar/VoxelAvatar"
import Voxels, { Model } from "../voxel/Voxels"
import { voxelGeometry } from "../voxel/geometry"
import { useFloor } from "../floor/FloorContext"
import Sun from "../floor/Sun"
import { floorRing } from "../floor/models"
import { useValley, type ValleyTarget } from "./ValleyContext"
import { BRIGHT_LOOK } from "./bright"
import { VALLEY_FOG } from "./fog"
import { TREE_CHUNK, callout, ground, landmarks, stairSeal, towerSpire, treeChunks } from "./models"
import { Glitches, Tangle } from "./Creatures"

// Floor 1, First Light: the greybox valley (docs/design/floors/01-first-light.md).
// Static ground, trees and landmarks are built once (models.ts); this file adds
// what changes with progress: pads, Bright, the Tangle at the gate.

/** How close you must stand to something to press E. */
export const TALK_RANGE = 4.5
const PAD_RANGE = 2.4
const GLITCH_RANGE = 3
/** After this long, or this far from where you woke, Bright calls out. */
const CALL_AFTER_S = 25
const CALL_AFTER_M = 14

export default function Valley() {
    return (
        <group>
            <Sun />
            <Ground />
            <Trees />
            <Voxels build={landmarks()} />
            <Tower />
            {FIRST_LIGHT_ZONES.map((z) => (
                <Pad key={z.id} zone={z} />
            ))}
            <Bright />
            <Gate />
            <Stair />
            <Glitches />
            <Tracker />
        </group>
    )
}

/** The valley floor (one box collider) and invisible walls along the edge cliffs. */
function Ground() {
    const b = FIRST_LIGHT_BOUNDS
    const w = b.maxX - b.minX
    const d = b.maxZ - b.minZ
    const cx = (b.minX + b.maxX) / 2
    const cz = (b.minZ + b.maxZ) / 2
    const CLIFF = 10
    const H = 6
    return (
        <>
            <RigidBody type="fixed" colliders={false}>
                <CuboidCollider position={[cx, -1, cz]} args={[w / 2 + 8, 1, d / 2 + 8]} />
                <CuboidCollider position={[b.minX + CLIFF / 2, H / 2, cz]} args={[CLIFF / 2, H / 2, d / 2]} />
                <CuboidCollider position={[b.maxX - CLIFF / 2, H / 2, cz]} args={[CLIFF / 2, H / 2, d / 2]} />
                <CuboidCollider position={[cx, H / 2, b.minZ + CLIFF / 2]} args={[w / 2, H / 2, CLIFF / 2]} />
                <CuboidCollider position={[cx, H / 2, b.maxZ - CLIFF / 2]} args={[w / 2, H / 2, CLIFF / 2]} />
            </RigidBody>
            <Model model={ground()} />
        </>
    )
}

/** The forest, one mesh per 60 m chunk, hidden beyond the fog. */
function Trees() {
    const { playerPosRef } = useFloor()
    const chunks = treeChunks()
    const groups = useRef<(Group | null)[]>([])
    useFrame(() => {
        const p = playerPosRef.current
        if (!p) return
        chunks.forEach((c, i) => {
            const g = groups.current[i]
            if (!g) return
            const dx = Math.max(0, Math.abs(p.x - (c.origin[0] + TREE_CHUNK / 2)) - TREE_CHUNK / 2)
            const dz = Math.max(0, Math.abs(p.z - (c.origin[1] + TREE_CHUNK / 2)) - TREE_CHUNK / 2)
            g.visible = Math.hypot(dx, dz) < VALLEY_FOG.far
        })
    })
    return (
        <>
            {chunks.map((c, i) => (
                <group key={i} ref={(g) => void (groups.current[i] = g)} position={[c.origin[0], 0, c.origin[1]]}>
                    <Model model={c.model} />
                </group>
            ))}
        </>
    )
}

/**
 * The Tower beyond the gate, always in view: it ignores the fog, so it's the
 * one landmark you can steer by from anywhere in the valley.
 */
function Tower() {
    const model = towerSpire()
    const lit = useMemo(() => voxelGeometry(model.lit, { scale: model.scale }), [model])
    const glow = useMemo(() => voxelGeometry(model.glow, { scale: model.scale }), [model])
    const mats = useMemo(
        () => ({
            lit: new MeshLambertMaterial({ vertexColors: true, fog: false }),
            glow: new MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false }),
        }),
        [],
    )
    useEffect(
        () => () => {
            lit.dispose()
            glow.dispose()
        },
        [lit, glow],
    )
    return (
        <group position={[0, -4, -300]}>
            <mesh geometry={lit} material={mats.lit} />
            <mesh geometry={glow} material={mats.glow} />
        </group>
    )
}

/** A zone's challenge pad: teal when open, grey when locked, gold once the zone is in order. */
function Pad({ zone }: { zone: ZoneDef }) {
    const { progress } = useValley()
    const cleared = progress.cleared.includes(zone.id)
    const open = zoneOpen(progress, zone.id)
    const color = cleared ? 0xf5c518 : open ? 0x19c3d6 : 0x6c7480
    return <Model model={floorRing(1.8, 0, color, open || cleared)} position={[zone.pad[0], 0.02, zone.pad[1]]} shadows={false} />
}

/** Bright at his camp: turns to face you, with a "!" over his head until you've met. */
function Bright() {
    const { progress } = useValley()
    const { playerPosRef } = useFloor()
    const g = useRef<Group>(null)
    const mark = useRef<Group>(null)
    // at his camp, then by the gate once the valley is in order
    const [x, z] = brightAt(progress)
    useFrame(({ clock }) => {
        const p = playerPosRef.current
        if (g.current && p && Math.hypot(p.x - x, p.z - z) < 20) g.current.rotation.y = Math.atan2(p.x - x, p.z - z)
        if (mark.current) mark.current.position.y = 2.6 + Math.sin(clock.elapsedTime * 3) * 0.12
    })
    return (
        <group position={[x, 0, z]}>
            <group ref={g}>
                <VoxelAvatar look={BRIGHT_LOOK} />
            </group>
            {!progress.metBright && (
                <group ref={mark} position={[0, 2.6, 0]}>
                    <Model model={callout()} shadows={false} />
                </group>
            )}
        </group>
    )
}

/**
 * The gate, choked by the Tangle until it's undone. A collider plugs the gap
 * while it holds; when you beat it, it unravels in front of you and the way opens.
 */
function Gate() {
    const { progress } = useValley()
    const [x, z] = FIRST_LIGHT_GATE
    // already open when you arrived: nothing left to unravel
    const [openOnArrival] = useState(progress.gateOpen)
    if (openOnArrival && progress.gateOpen) return null
    return (
        <>
            {!progress.gateOpen && (
                <RigidBody type="fixed" colliders={false}>
                    <CuboidCollider position={[x, 5, z]} args={[4.5, 5, 1.2]} />
                </RigidBody>
            )}
            <Tangle unravel={progress.gateOpen} />
        </>
    )
}

/** The seal across the stair's arch: it glows gold, and gently breathes, once you've passed Bright's Test. */
function Stair() {
    const { progress } = useValley()
    const open = progress.testPassed
    const g = useRef<Group>(null)
    useFrame(({ clock }) => {
        if (g.current) g.current.scale.setScalar(open ? 1 + Math.sin(clock.elapsedTime * 2) * 0.015 : 1)
    })
    return (
        <group ref={g} position={[0, 2, THE_CLEARING.minZ - 1]}>
            <Model model={stairSeal(open)} shadows={false} />
        </group>
    )
}

const near = (p: { x: number; z: number }, [x, z]: [number, number], r: number) => Math.hypot(p.x - x, p.z - z) <= r

/** Each frame: where the Climber is, what E would do, and the story beats that depend on position. */
function Tracker() {
    const { playerPosRef } = useFloor()
    const { progress, dispatch, setPlace, setNearby, beatenGlitches, openEnding, ending } = useValley()
    const woke = useRef<number | null>(null)
    const lastZone = useRef<string | null>(null)
    // The ending opens as you step onto the landing, and again only after you've stepped off it.
    const wasOnTop = useRef(true)
    useFrame(({ clock }) => {
        const p = playerPosRef.current
        if (!p) return
        setPlace(placeAt(p.x, p.z))

        // You wake knowing nothing; after a little wandering, Bright calls out.
        woke.current ??= performance.now()
        if (!progress.heardBright) {
            const wandered = Math.hypot(p.x - SPAWN.x, p.z - SPAWN.z) > CALL_AFTER_M
            if (wandered || performance.now() - woke.current > CALL_AFTER_S * 1000) dispatch({ type: "heardBright" })
        }

        const zone = zoneAt(p.x, p.z)
        if (zone && zone.id !== lastZone.current && !progress.visited.includes(zone.id)) dispatch({ type: "visit", id: zone.id })
        lastZone.current = zone?.id ?? null

        const onTop = onStairTop(p.x, p.y - CENTER_TO_FEET, p.z)
        if (onTop && !wasOnTop.current && progress.testPassed && !ending) openEnding()
        wasOnTop.current = onTop

        let target: ValleyTarget | null = null
        if (near(p, brightAt(progress), TALK_RANGE)) target = { kind: "bright" }
        else if (onTop && !progress.testPassed) target = { kind: "stair" }
        else if (zone && near(p, zone.pad, PAD_RANGE)) target = { kind: "pad", id: zone.id }
        else if (!progress.gateOpen && near(p, [FIRST_LIGHT_GATE[0], FIRST_LIGHT_GATE[1] + 2], 5)) target = { kind: "gate" }
        if (!target && progress.metBright)
            for (const g of GLITCHES) {
                if (beatenGlitches.includes(g.id)) continue
                const at = glitchAt(g, clock.elapsedTime)
                if (near(p, [at.x, at.z], GLITCH_RANGE)) target = { kind: "glitch", id: g.id }
            }
        setNearby(target)
    })
    return null
}
