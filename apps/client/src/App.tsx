import { Suspense, useState, type ReactNode } from "react"
import { Canvas } from "@react-three/fiber"
import { KeyboardControls, PerformanceMonitor, StatsGl } from "@react-three/drei"
import { Physics } from "@react-three/rapier"
import { NeutralToneMapping } from "three"
import { Leva } from "leva"
import { inClearing, valleyCheckpoint, valleyStanding, type JoinOptions } from "@mcc/shared"
import Player from "./avatar/Player"
import RemoteClimbers from "./avatar/RemoteClimbers"
import { controlMap } from "./avatar/controls"
import { BaseNetProvider } from "./net/BaseNetProvider"
import StatusBadge from "./net/StatusBadge"
import ChatPanel from "./chat/ChatPanel"
import CharacterEditor from "./identity/CharacterEditor"
import { loadIdentity, saveIdentity } from "./identity/storage"
import { DEV_TOOLS, useDevControls } from "./dev/devTools"
import { FloorProvider } from "./floor/FloorProvider"
import TestingFloor from "./floor/TestingFloor"
import { FOG_FAR, FOG_NEAR, SKY } from "./floor/Sun"
import FloorHud from "./floor/FloorHud"
import DevFloorControls, { DevPosition } from "./floor/DevFloorControls"
import { ValleyProvider } from "./valley/ValleyProvider"
import { loadValley } from "./valley/storage"
import Valley from "./valley/Valley"
import { VALLEY_FOG } from "./valley/fog"
import ValleyHud from "./valley/ValleyHud"
import ValleyDevControls, { ValleyDevPosition } from "./valley/ValleyDevControls"
import TrialApp from "./trial/TrialApp"
import ArtTest from "./artTest/ArtTest"
import Bestiary from "./bestiary/Bestiary"

export default function App() {
	// No router yet: /trial is the challenge engine's dev route (ROADMAP M3).
	const path = window.location.pathname
	if (path === "/trial" || path.startsWith("/trial/")) return <TrialApp path={path} />
	// The art-direction test bench: one character as .glb and as .vox, side by side.
	if (path === "/art-test") return <ArtTest />
	// Floor 1's enemies, lined up for design review.
	if (path === "/bestiary") return <Bestiary />
	return <Game />
}

function Game() {
	const [identity, setIdentity] = useState<JoinOptions>(loadIdentity)
	const [inBase, setInBase] = useState(false)

	if (!inBase) {
		return (
			<CharacterEditor
				initial={identity}
				onEnter={(chosen) => {
					saveIdentity(chosen)
					setIdentity(chosen)
					setInBase(true)
				}}
			/>
		)
	}
	// Leaving the Base unmounts the provider, which leaves the room; entering again rejoins with the new look.
	return <Base identity={identity} onEditCharacter={() => setInBase(false)} />
}

/**
 * Which Floor 1 to play. First Light is the floor (ADR-0015); the parked
 * Babbage floor stays reachable for reference with ?floor=testing.
 */
const TESTING_FLOOR = new URLSearchParams(window.location.search).get("floor") === "testing"

function Base({ identity, onEditCharacter }: { identity: JoinOptions; onEditCharacter: () => void }) {
	const { physicsDebug, showPerf } = useDevControls()
	const [dpr, setDpr] = useState(1.5)
	const [shadows, setShadows] = useState(true)
	// First Light's checkpoint and nameplate, read once before joining: back in the Clearing once the gate is open.
	const [join] = useState<JoinOptions>(() => {
		if (TESTING_FLOOR) return identity
		const saved = loadValley()
		return { ...identity, checkpoint: valleyCheckpoint(saved), standing: valleyStanding(saved) }
	})
	return (
		<BaseNetProvider join={join}>
		<FloorProvider isShared={TESTING_FLOOR ? undefined : inClearing} checkpoint={join.checkpoint}>
		<MaybeValley>
			<div className="relative w-full h-full">
				<KeyboardControls map={controlMap}>
					<Canvas
						shadows={shadows && "percentage"}
						dpr={[1, dpr]}
						camera={{ position: [0, 4, 10], fov: 60 }}
						// Neutral keeps the palette's saturation; the default ACES curve greys bright voxels out.
						gl={{ toneMapping: NeutralToneMapping }}
					>
						<color attach="background" args={[SKY]} />
						<fog attach="fog" args={TESTING_FLOOR ? [SKY, FOG_NEAR, FOG_FAR] : [SKY, VALLEY_FOG.near, VALLEY_FOG.far]} />
						{/* Slow frames: drop the resolution first, then shadows (they stay off; flapping would recompile shaders). */}
						<PerformanceMonitor
							onIncline={() => setDpr(1.5)}
							onDecline={() => (dpr > 1 ? setDpr(1) : setShadows(false))}
						/>
						{showPerf && <StatsGl className="dev-stats" />}
						<Suspense fallback={null}>
							<Physics debug={physicsDebug} timeStep="vary">
								{TESTING_FLOOR ? <TestingFloor /> : <Valley />}
								<Player />
							</Physics>
							{/* Remote avatars are drawn, not simulated: no physics bodies. */}
							<RemoteClimbers />
						</Suspense>
					</Canvas>
				</KeyboardControls>
				<button
					onClick={onEditCharacter}
					className="absolute left-3 top-3 rounded bg-black/50 px-3 py-2 font-mono text-xs text-white hover:bg-black/70"
				>
					Edit character
				</button>
				{TESTING_FLOOR ? <FloorHud /> : <ValleyHud />}
				<ChatPanel />
				<div className="pointer-events-none absolute bottom-3 left-3 rounded bg-black/50 px-3 py-2 font-mono text-xs text-white">
					click to look · WASD move · Shift run · Space jump · Enter chat · Esc or F release mouse
				</div>
				<StatusBadge />
				<Leva hidden={!DEV_TOOLS} collapsed titleBar={{ title: "debug", position: { x: 0, y: 48 } }} />
				{DEV_TOOLS && (TESTING_FLOOR ? <DevFloorControls /> : <ValleyDevControls />)}
				{DEV_TOOLS && (TESTING_FLOOR ? <DevPosition /> : <ValleyDevPosition />)}
			</div>
		</MaybeValley>
		</FloorProvider>
		</BaseNetProvider>
	);
}

/** First Light's state sits inside the FloorProvider (it shares its input block); the parked floor doesn't need it. */
function MaybeValley({ children }: { children: ReactNode }) {
	return TESTING_FLOOR ? <>{children}</> : <ValleyProvider>{children}</ValleyProvider>
}
