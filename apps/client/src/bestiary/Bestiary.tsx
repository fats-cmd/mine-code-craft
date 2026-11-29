import { useRef, type ReactNode } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { NeutralToneMapping, type Group } from "three"
import { GLITCHES } from "@mcc/shared"
import { Model } from "../voxel/Voxels"
import { SKY } from "../floor/Sun"
import { Flickerwisp, Forkfang, Jumbleback, Loopling, Skitterstep } from "../valley/Creatures"
import { TANGLE_CORE, TENDRIL_ANCHORS, TENDRIL_ROOT, tangleCore, tendril } from "../valley/creatures"

// The bestiary (/bestiary): Floor 1's enemies lined up under the game's
// light, turning slowly, for design review. Dev only, like /art-test.

const LINEUP = [
    { kind: "skitterstep", el: <Skitterstep /> },
    { kind: "forkfang", el: <Forkfang /> },
    { kind: "loopling", el: <Loopling /> },
    { kind: "flickerwisp", el: <Flickerwisp /> },
    { kind: "jumbleback", el: <Jumbleback /> },
] as const

export default function Bestiary() {
    return (
        <div className="relative h-full bg-slate-900">
            <Canvas shadows camera={{ position: [0, 3.2, 9], fov: 45 }} gl={{ toneMapping: NeutralToneMapping }}>
                <color attach="background" args={[SKY]} />
                <hemisphereLight args={["#e6f4ff", "#c9a27a", 1.1]} />
                <directionalLight position={[4.5, 10, 6]} color="#fff3dc" intensity={2.2} castShadow />
                <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                    <planeGeometry args={[60, 30]} />
                    <meshLambertMaterial color="#5f9e4a" />
                </mesh>
                {LINEUP.map((c, i) => (
                    <Turntable key={c.kind} x={(i - 2) * 2.6}>
                        {c.el}
                    </Turntable>
                ))}
                <group position={[0, 0, -9]} scale={0.7}>
                    {TENDRIL_ANCHORS.map((to, i) => (
                        <Model key={i} model={tendril(i, TENDRIL_ROOT, to)} />
                    ))}
                    <group position={TANGLE_CORE}>
                        <Model model={tangleCore()} />
                    </group>
                </group>
                <OrbitControls makeDefault target={[0, 1, -1]} />
            </Canvas>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 grid grid-cols-5 gap-2 bg-black/50 p-3 text-xs text-white">
                {LINEUP.map((c) => {
                    const g = GLITCHES.find((x) => x.kind === c.kind)!
                    return (
                        <div key={c.kind}>
                            <div className="font-bold text-amber-300">{g.name}</div>
                            <div className="text-white/70">{g.flavor}</div>
                        </div>
                    )
                })}
            </div>
            <div className="pointer-events-none absolute left-3 top-3 rounded bg-black/60 px-3 py-2 text-sm text-white">
                <b>Floor 1 bestiary.</b> The Glitches, and the Tangle behind them. Drag to orbit.
            </div>
        </div>
    )
}

function Turntable({ x, children }: { x: number; children: ReactNode }) {
    const g = useRef<Group>(null)
    useFrame((_, dt) => {
        if (g.current) g.current.rotation.y += dt * 0.5
    })
    return (
        <group position={[x, 0, 0]}>
            <group ref={g}>{children}</group>
        </group>
    )
}
