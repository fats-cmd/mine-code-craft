import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group } from "three"
import { FIRST_LIGHT_GATE, FIRST_LIGHT_ZONES, GLITCHES, glitchAt, type GlitchDef } from "@mcc/shared"
import { Model } from "../voxel/Voxels"
import { useFloor } from "../floor/FloorContext"
import { useValley } from "./ValleyContext"
import {
    TANGLE_CORE,
    TENDRIL_ANCHORS,
    TENDRIL_ROOT,
    WISP_LAMPS,
    forkBody,
    forkHead,
    jumbleback,
    loopling,
    skitterBody,
    skitterLeg,
    tangleCore,
    tendril,
    wispBody,
    wispLamp,
} from "./creatures"

// The valley's enemies, moving: Glitches wander their patrols, and the
// Tangle at the gate watches you and loses a tendril for every place you put
// in order. Positions come from glitchAt(), the same function the Tracker
// uses to tell when you're close enough to fight one.

export function Glitches() {
    const { beatenGlitches } = useValley()
    return (
        <>
            {GLITCHES.filter((g) => !beatenGlitches.includes(g.id)).map((g) => (
                <Glitch key={g.id} def={g} />
            ))}
        </>
    )
}

function Glitch({ def }: { def: GlitchDef }) {
    const root = useRef<Group>(null)
    useFrame(({ clock }) => {
        const g = root.current
        if (!g) return
        const { x, z, heading } = glitchAt(def, clock.elapsedTime)
        g.position.set(x, 0, z)
        // a Jumbleback scuttles sideways, like any crab
        g.rotation.y = heading + (def.kind === "jumbleback" ? Math.PI / 2 : 0)
    })
    return (
        <group ref={root}>
            {def.kind === "skitterstep" && <Skitterstep />}
            {def.kind === "forkfang" && <Forkfang />}
            {def.kind === "loopling" && <Loopling />}
            {def.kind === "flickerwisp" && <Flickerwisp />}
            {def.kind === "jumbleback" && <Jumbleback />}
        </group>
    )
}

/** Six legs, each on its own beat: the joke is that they never agree. */
const LEGS: [number, number, number][] = [
    [-0.4, 0.5, 0.35], [-0.45, 0.5, 0], [-0.4, 0.5, -0.35],
    [0.4, 0.5, 0.35], [0.45, 0.5, 0], [0.4, 0.5, -0.35],
]
const LEG_BEAT = [0, 2.1, 4.4, 1.3, 5.2, 3.3]

export function Skitterstep() {
    const legs = useRef<(Group | null)[]>([])
    const body = useRef<Group>(null)
    useFrame(({ clock }) => {
        const t = clock.elapsedTime
        legs.current.forEach((l, i) => {
            if (l) l.rotation.z = (i < 3 ? 1 : -1) * (0.2 + Math.sin(t * 14 + LEG_BEAT[i]) * 0.35)
        })
        if (body.current) {
            body.current.position.y = Math.abs(Math.sin(t * 9)) * 0.05
            body.current.rotation.z = Math.sin(t * 23) * 0.04 // a glitchy shiver
        }
    })
    return (
        <group ref={body}>
            <Model model={skitterBody()} />
            {LEGS.map((at, i) => (
                // left legs are the right legs turned round (a mirror would flip the faces inside out)
                <group key={i} ref={(g) => void (legs.current[i] = g)} position={at} rotation={[0, i < 3 ? Math.PI : 0, 0]}>
                    <Model model={skitterLeg()} />
                </group>
            ))}
        </group>
    )
}

export function Forkfang() {
    const left = useRef<Group>(null)
    const right = useRef<Group>(null)
    useFrame(({ clock }) => {
        const t = clock.elapsedTime
        // the heads argue: always looking opposite ways
        if (left.current) left.current.rotation.y = 0.5 + Math.sin(t * 1.3) * 0.5
        if (right.current) right.current.rotation.y = -0.5 - Math.sin(t * 1.3) * 0.5
    })
    return (
        <group>
            <Model model={forkBody()} />
            <group ref={left} position={[-0.45, 1.75, 0.45]}>
                <Model model={forkHead(false)} />
            </group>
            <group ref={right} position={[0.45, 1.75, 0.45]}>
                <Model model={forkHead(true)} />
            </group>
        </group>
    )
}

export function Loopling() {
    const ring = useRef<Group>(null)
    useFrame(({ clock }) => {
        // rolling along its patrol, forever chasing its tail
        if (ring.current) ring.current.rotation.z = -clock.elapsedTime * 2.2
    })
    return (
        <group position={[0, 0.72, 0]} rotation={[0, Math.PI / 2, 0]}>
            <group ref={ring}>
                <group position={[0, -0.72, 0]}>
                    <Model model={loopling()} />
                </group>
            </group>
        </group>
    )
}

export function Flickerwisp() {
    const g = useRef<Group>(null)
    const on = useRef<(Group | null)[]>([])
    const off = useRef<(Group | null)[]>([])
    useFrame(({ clock }) => {
        const t = clock.elapsedTime
        if (g.current) {
            g.current.position.y = 1.2 + Math.sin(t * 2) * 0.25
            g.current.rotation.z = Math.sin(t * 3) * 0.08
        }
        // the four lamps count up in binary, one number a second
        const n = Math.floor(t) % 16
        for (let i = 0; i < 4; i++) {
            const bit = (n >> (3 - i)) & 1
            if (on.current[i]) on.current[i]!.visible = bit === 1
            if (off.current[i]) off.current[i]!.visible = bit === 0
        }
    })
    return (
        <group ref={g}>
            <Model model={wispBody()} />
            {WISP_LAMPS.map((at, i) => (
                <group key={i} position={[at[0], at[1], at[2] - 0.04]}>
                    <group ref={(x) => void (on.current[i] = x)}>
                        <Model model={wispLamp(true)} shadows={false} />
                    </group>
                    <group ref={(x) => void (off.current[i] = x)}>
                        <Model model={wispLamp(false)} shadows={false} />
                    </group>
                </group>
            ))}
        </group>
    )
}

export function Jumbleback() {
    const g = useRef<Group>(null)
    useFrame(({ clock }) => {
        if (g.current) g.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 8)) * 0.04
    })
    return (
        <group ref={g}>
            <Model model={jumbleback()} />
        </group>
    )
}

/**
 * The Tangle at the gate: a watching eye in a knot of tendrils. Every place
 * put in order tears one tendril away, so you can see it weakening. Beaten,
 * it unravels: the eye spins shut and the last tendrils sink into the ground.
 */
export function Tangle({ unravel = false }: { unravel?: boolean }) {
    const { progress } = useValley()
    const { playerPosRef } = useFloor()
    const root = useRef<Group>(null)
    const core = useRef<Group>(null)
    const tendrils = useRef<Group>(null)
    const since = useRef<number | null>(null)
    const [gx, gz] = FIRST_LIGHT_GATE
    useFrame(({ clock }) => {
        const c = core.current
        const p = playerPosRef.current
        if (!c || !root.current || !tendrils.current) return
        if (unravel) {
            since.current ??= clock.elapsedTime
            const t = Math.min(1, (clock.elapsedTime - since.current) / UNRAVEL_S)
            const k = 1 - t * t
            c.scale.setScalar(Math.max(0.001, k))
            c.rotation.y += 0.25 * (1 + t * 3)
            c.position.y = TANGLE_CORE[1] + t * 3
            tendrils.current.scale.set(1, Math.max(0.001, 1 - t), 1)
            root.current.visible = t < 1
            return
        }
        since.current = null
        root.current.visible = true
        tendrils.current.scale.set(1, 1, 1)
        c.position.y = TANGLE_CORE[1]
        const s = 1 + Math.sin(clock.elapsedTime * 2) * 0.05
        c.scale.set(s, s, s)
        // the eye follows you when you come near
        if (p && Math.hypot(p.x - gx, p.z - gz) < 40) {
            c.rotation.y = Math.atan2(p.x - gx, p.z - gz)
            c.rotation.x = -Math.atan2(p.y + 1 - TANGLE_CORE[1], Math.hypot(p.x - gx, p.z - gz)) * 0.5
        }
    })
    const left = TENDRIL_ANCHORS.length - Math.min(progress.cleared.length, FIRST_LIGHT_ZONES.length)
    return (
        <group ref={root} position={[gx, 0, gz]}>
            <group ref={tendrils}>
                {TENDRIL_ANCHORS.slice(0, Math.max(1, left)).map((to, i) => (
                    <Model key={i} model={tendril(i, TENDRIL_ROOT, to)} />
                ))}
            </group>
            <group ref={core} position={TANGLE_CORE}>
                <Model model={tangleCore()} />
            </group>
        </group>
    )
}

/** How long the beaten Tangle takes to unravel. */
const UNRAVEL_S = 2.5
