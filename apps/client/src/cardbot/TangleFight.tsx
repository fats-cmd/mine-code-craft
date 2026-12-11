import { useEffect, useRef, useState } from "react"
import { TANGLE_INTEGRITY, TANGLE_KNOTS, knotKey, valleyLevel } from "@mcc/shared"
import { useValley } from "../valley/ValleyContext"
import LevelPanel from "./LevelPanel"
import PuzzlePanel from "../puzzles/PuzzlePanel"
import { sfx } from "../audio/sfx"

// The Gate: untangling the Tangle with Bright (Floor 1 doc §5). Three knots,
// each a short run of the valley's own puzzles. A pass lands a Move on the
// Tangle; a miss lets it Counter, costing 1 Integrity. At none, you're thrown
// back and the current knot starts over, never the whole fight. An undone knot
// stays undone, even if you step away.

const COUNTERS = [
    "It lashes back! Shake it off, we go again.",
    "Ow. It felt that one coming. Look again before you send it.",
    "Close! It's tougher than the Glitches. Take your time.",
    "It's squeezing harder. That means it's worried.",
]

type Phase = "play" | "passed" | "knot" | "down" | "won"

export default function TangleFight() {
    const { progress, dispatch, closeTangle } = useValley()
    const firstKnot = TANGLE_KNOTS.findIndex((k) => !progress.solved.includes(knotKey(k.id)))
    const [knotAt, setKnotAt] = useState(firstKnot < 0 ? TANGLE_KNOTS.length - 1 : firstKnot)
    const [stage, setStage] = useState(0)
    const [integrity, setIntegrity] = useState(TANGLE_INTEGRITY)
    // the panels can report a miss from an async replay, so count from a ref, not a stale render
    const integrityRef = useRef(TANGLE_INTEGRITY)
    const [phase, setPhase] = useState<Phase>(firstKnot < 0 ? "won" : "play")
    const [bright, setBright] = useState(TANGLE_KNOTS[knotAt].bright)
    // bumps restart the hit animations
    const [move, setMove] = useState(0)
    const [counter, setCounter] = useState(0)

    const knot = TANGLE_KNOTS[knotAt]
    const found = valleyLevel(knot.levels[stage])!
    const won = phase === "won"

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeTangle(won)
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [closeTangle, won])

    const pass = () => {
        setMove((m) => m + 1)
        if (stage + 1 < knot.levels.length) {
            setBright("Yes! It's coming loose. Keep going.")
            return setPhase("passed")
        }
        dispatch({ type: "solve", level: knotKey(knot.id) })
        if (knotAt + 1 < TANGLE_KNOTS.length) {
            sfx("knot")
            setBright(`${knot.name} is undone! ${TANGLE_KNOTS.length - knotAt - 1} to go.`)
            return setPhase("knot")
        }
        sfx("gate")
        setBright("That's it! That's the last one! Look at it come apart!")
        setPhase("won")
    }

    const miss = () => {
        setCounter((c) => c + 1)
        const left = Math.max(0, integrityRef.current - 1)
        integrityRef.current = left
        setIntegrity(left)
        if (left <= 0) {
            sfx("down")
            setBright(`It threw you clear. Here, up you get. We'll take ${knot.name.toLowerCase()} from the top.`)
            setPhase("down")
        } else setBright(COUNTERS[(TANGLE_INTEGRITY - left - 1) % COUNTERS.length])
    }

    const nextStage = () => {
        setStage(stage + 1)
        setPhase("play")
        setBright(knot.bright)
    }
    const nextKnot = () => {
        const k = knotAt + 1
        setKnotAt(k)
        setStage(0)
        setPhase("play")
        setBright(TANGLE_KNOTS[k].bright)
    }
    const getUp = () => {
        setStage(0)
        integrityRef.current = TANGLE_INTEGRITY
        setIntegrity(TANGLE_INTEGRITY)
        setPhase("play")
        setBright(knot.bright)
    }

    const knotsLeft = TANGLE_KNOTS.filter((k) => !progress.solved.includes(knotKey(k.id))).length
    return (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
            <div
                role="dialog"
                aria-label="The Tangle"
                key={`c${counter}`}
                className={`relative flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-slate-900 text-slate-100 ring-1 ring-violet-400/60 ${
                    counter ? "animate-[counter_0.45s_ease-out]" : ""
                }`}
            >
                <header className="flex items-center gap-4 border-b border-white/10 px-5 py-3">
                    <TangleEye knotsLeft={knotsLeft} hit={move} />
                    <div className="min-w-0">
                        <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-violet-300/90">
                            The Gate · {won ? "undone" : `${knot.name} · ${found.level.title}`}
                        </div>
                        <h2 className="text-xl font-bold">The Tangle</h2>
                        <p className="truncate text-xs italic text-slate-400">{won ? "It has nothing left to hold on with." : knot.blurb}</p>
                    </div>
                    <ol className="ml-auto flex gap-1.5" aria-label="knots">
                        {TANGLE_KNOTS.map((k, i) => {
                            const done = progress.solved.includes(knotKey(k.id))
                            return (
                                <li
                                    key={k.id}
                                    title={k.name}
                                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${
                                        done ? "bg-amber-400 text-slate-900" : i === knotAt ? "ring-2 ring-violet-300" : "bg-white/10 text-white/50"
                                    }`}
                                >
                                    {done ? "✓ " : ""}
                                    {k.id}
                                </li>
                            )
                        })}
                    </ol>
                    <div className="text-center" aria-label={`${integrity} of ${TANGLE_INTEGRITY} Integrity`}>
                        <div className="flex gap-1">
                            {Array.from({ length: TANGLE_INTEGRITY }, (_, i) => (
                                <span key={i} className={`h-3 w-3 rounded-sm ${i < integrity ? "bg-teal-300 shadow-[0_0_8px_#5eead4]" : "bg-white/15"}`} />
                            ))}
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-slate-400">integrity</div>
                    </div>
                    <button onClick={() => closeTangle(won)} className="rounded-md px-3 py-1.5 text-sm ring-1 ring-slate-700 hover:bg-slate-800">
                        {won ? "Through the gate" : "Step back"} <span className="text-slate-500">(Esc)</span>
                    </button>
                </header>

                <div className="flex items-start gap-3 border-b border-white/10 bg-amber-300/5 px-5 py-2 text-sm">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">Bright</span>
                    <span key={bright} className="text-amber-100/90">
                        {bright}
                    </span>
                </div>

                {phase === "play" || phase === "passed" ? (
                    <>
                        {found.type === "cardbot" ? (
                            <LevelPanel key={found.level.id} level={found.level} onPass={pass} onMiss={miss} />
                        ) : (
                            <PuzzlePanel key={found.level.id} level={found.level} onPass={pass} onMiss={miss} />
                        )}
                        {phase === "passed" && (
                            <footer className="flex items-center gap-3 border-t border-white/10 px-5 py-3">
                                <span key={move} className="animate-[pop_1.4s_ease-out] font-black uppercase tracking-wider text-amber-300">
                                    Move!
                                </span>
                                <span className="text-sm text-slate-300">The Tangle reels.</span>
                                <button
                                    autoFocus
                                    onClick={nextStage}
                                    className="ml-auto rounded-md bg-amber-400 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-300"
                                >
                                    Next: {valleyLevel(knot.levels[stage + 1])!.level.title}
                                </button>
                            </footer>
                        )}
                    </>
                ) : (
                    <Banner
                        phase={phase}
                        knot={knot.name}
                        next={TANGLE_KNOTS[knotAt + 1]?.name}
                        onNext={nextKnot}
                        onUp={getUp}
                        onDone={() => closeTangle(true)}
                    />
                )}
            </div>
        </div>
    )
}

function Banner({
    phase,
    knot,
    next,
    onNext,
    onUp,
    onDone,
}: {
    phase: Phase
    knot: string
    next?: string
    onNext: () => void
    onUp: () => void
    onDone: () => void
}) {
    const [title, text, label, go, tone] =
        phase === "knot"
            ? [
                  `${knot} comes undone`,
                  "A whole knot of the Tangle tears loose and falls away in pieces.",
                  `On to ${next?.toLowerCase()}`,
                  onNext,
                  "text-amber-300",
              ]
            : phase === "down"
              ? [
                    "Thrown back!",
                    "The Tangle knocks you clear. The knots you've already undone stay undone; this one starts over.",
                    "Get up and try again",
                    onUp,
                    "text-violet-300",
                ]
              : [
                    "The Tangle comes apart",
                    "Its eye goes dark, the last tendrils slacken, and the gate swings open. You did it, together.",
                    "Through the gate",
                    onDone,
                    "text-amber-300",
                ]
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center">
            <div className={`text-4xl font-black sm:text-5xl ${tone}`}>{title}</div>
            <p className="max-w-md text-slate-300">{text}</p>
            <button autoFocus onClick={go} className="mt-2 rounded-md bg-teal-400 px-5 py-2 font-bold text-slate-950 hover:bg-teal-300">
                {label}
            </button>
        </div>
    )
}

/** A little of the Tangle in the corner: its eye, and one tendril per knot still holding. */
function TangleEye({ knotsLeft, hit }: { knotsLeft: number; hit: number }) {
    return (
        <svg key={hit} viewBox="0 0 48 48" className={`h-12 w-12 shrink-0 ${hit ? "animate-[move_0.5s_ease-out]" : ""}`} aria-hidden>
            {[0, 1, 2].map((i) => (
                <path
                    key={i}
                    d={["M24 24 C10 30 6 40 2 46", "M24 24 C24 36 30 42 26 48", "M24 24 C38 30 42 40 46 46"][i]}
                    stroke="#7c3aed"
                    strokeWidth="4"
                    fill="none"
                    opacity={i < knotsLeft ? 1 : 0.12}
                />
            ))}
            <circle cx="24" cy="20" r="13" fill="#2e1065" stroke="#7c3aed" strokeWidth="3" />
            <ellipse cx="24" cy="20" rx="7" ry={knotsLeft ? 7 : 1} fill={knotsLeft ? "#facc15" : "#475569"} />
            {knotsLeft > 0 && <circle cx="24" cy="20" r="3" fill="#111" />}
        </svg>
    )
}
