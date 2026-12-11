import { useEffect, useRef, useState } from "react"
import { FIRST_LIGHT_ZONES, TEST_INTEGRITY, testTasks, valleyLevel, type ZoneId } from "@mcc/shared"
import { useValley } from "../valley/ValleyContext"
import LevelPanel from "./LevelPanel"
import PuzzlePanel from "../puzzles/PuzzlePanel"
import { sfx } from "../audio/sfx"

// Bright's Test (Floor 1 doc §6): one task from every place in the valley,
// harder than the places, and no hints. A wrong answer costs 1 Integrity.
// Finish all nine with Integrity left and you pass. Run out and you go into
// Bright's Service: practise in the places you slipped on, then retake it.

/** What Bright says after a slip. Never a hint: this is his Test. */
const STEADY = ["Mm. Take your time.", "Not that one. Breathe.", "Keep going. I'm not going anywhere.", "Careful now."]

type Phase = "play" | "solved" | "passed" | "failed"

const placeName = (z: ZoneId) => FIRST_LIGHT_ZONES.find((p) => p.id === z)!.name

export default function BrightsTest() {
    const { progress, dispatch, closeTest } = useValley()
    // the tasks for this attempt are fixed when the Test opens
    const [tasks] = useState(() => testTasks(progress.testAttempts))
    const [at, setAt] = useState(0)
    const [phase, setPhase] = useState<Phase>("play")
    const [integrity, setIntegrity] = useState(TEST_INTEGRITY)
    // the panels can report a miss from an async replay, so count from refs, not a stale render
    const integrityRef = useRef(TEST_INTEGRITY)
    const slippedRef = useRef<ZoneId[]>([])
    const [slipped, setSlipped] = useState<ZoneId[]>([])
    const [bright, setBright] = useState("Nine places, nine tasks. No hints from me this time. Show me what you've learned.")
    const [counter, setCounter] = useState(0)

    const task = tasks[at]
    const found = valleyLevel(task.id)!
    const over = phase === "passed" || phase === "failed"

    // Stepping out ends the Test. If you'd slipped anywhere, it counts as not passed.
    const stepOut = () => {
        if (!over && slippedRef.current.length) dispatch({ type: "testResult", passed: false, slipped: slippedRef.current })
        closeTest()
    }
    const latestStepOut = useRef(stepOut)
    useEffect(() => {
        latestStepOut.current = stepOut
    })
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && latestStepOut.current()
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])

    const pass = () => {
        if (at + 1 < tasks.length) {
            setBright("Good.")
            return setPhase("solved")
        }
        dispatch({ type: "testResult", passed: true, slipped: slippedRef.current })
        sfx("fanfare")
        setBright("That's it. That's all nine.")
        setPhase("passed")
    }

    const miss = () => {
        setCounter((c) => c + 1)
        if (!slippedRef.current.includes(task.zone)) {
            slippedRef.current = [...slippedRef.current, task.zone]
            setSlipped(slippedRef.current)
        }
        const left = Math.max(0, integrityRef.current - 1)
        integrityRef.current = left
        setIntegrity(left)
        if (left > 0) return setBright(STEADY[(TEST_INTEGRITY - left - 1) % STEADY.length])
        dispatch({ type: "testResult", passed: false, slipped: slippedRef.current })
        sfx("fail")
        setBright("That's enough for today.")
        setPhase("failed")
    }

    const next = () => {
        setAt(at + 1)
        setPhase("play")
        setBright("Next one.")
    }

    return (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
            <div
                role="dialog"
                aria-label="Bright's Test"
                key={`c${counter}`}
                className={`relative flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-slate-900 text-slate-100 ring-1 ring-amber-300/60 ${
                    counter ? "animate-[counter_0.45s_ease-out]" : ""
                }`}
            >
                <header className="flex items-center gap-4 border-b border-white/10 px-5 py-3">
                    <div className="min-w-0">
                        <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-amber-300/90">
                            Bright's Test · {over ? "over" : `${at + 1} of ${tasks.length} · ${placeName(task.zone)}`}
                        </div>
                        <h2 className="text-xl font-bold">{over ? "Bright's Test" : found.level.title}</h2>
                    </div>
                    <ol className="ml-auto flex gap-1" aria-label="tasks">
                        {tasks.map((t, i) => {
                            const done = i < at || (i === at && (phase === "solved" || phase === "passed"))
                            return (
                                <li
                                    key={t.id}
                                    title={placeName(t.zone)}
                                    className={`h-2.5 w-2.5 rounded-full ${
                                        done ? "bg-amber-400" : i === at && !over ? "bg-white ring-2 ring-amber-300/60" : "bg-white/15"
                                    } ${slipped.includes(t.zone) ? "outline outline-1 outline-rose-400" : ""}`}
                                />
                            )
                        })}
                    </ol>
                    <div className="text-center" aria-label={`${integrity} of ${TEST_INTEGRITY} Integrity`}>
                        <div className="flex gap-1">
                            {Array.from({ length: TEST_INTEGRITY }, (_, i) => (
                                <span key={i} className={`h-3 w-3 rounded-sm ${i < integrity ? "bg-teal-300 shadow-[0_0_8px_#5eead4]" : "bg-white/15"}`} />
                            ))}
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-slate-400">integrity</div>
                    </div>
                    <button
                        onClick={stepOut}
                        title={over ? undefined : "Stepping out ends the Test. If you've slipped, it counts as not passed."}
                        className="rounded-md px-3 py-1.5 text-sm ring-1 ring-slate-700 hover:bg-slate-800"
                    >
                        {over ? "Back to the Clearing" : "Step out"} <span className="text-slate-500">(Esc)</span>
                    </button>
                </header>

                <div className="flex items-start gap-3 border-b border-white/10 bg-amber-300/5 px-5 py-2 text-sm">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">Bright</span>
                    <span key={bright} className="text-amber-100/90">
                        {bright}
                    </span>
                </div>

                {over ? (
                    <Result passed={phase === "passed"} slipped={slipped} onDone={closeTest} />
                ) : (
                    <>
                        {found.type === "cardbot" ? (
                            <LevelPanel key={found.level.id} level={found.level} onPass={pass} onMiss={miss} />
                        ) : (
                            <PuzzlePanel key={found.level.id} level={found.level} onPass={pass} onMiss={miss} />
                        )}
                        {phase === "solved" && (
                            <footer className="flex items-center gap-3 border-t border-white/10 px-5 py-3">
                                <span className="text-sm text-amber-200">✓ {placeName(task.zone)}</span>
                                <button
                                    autoFocus
                                    onClick={next}
                                    className="ml-auto rounded-md bg-amber-400 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-300"
                                >
                                    Next: {placeName(tasks[at + 1].zone)}
                                </button>
                            </footer>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}

function Result({ passed, slipped, onDone }: { passed: boolean; slipped: ZoneId[]; onDone: () => void }) {
    const names = slipped.map(placeName)
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center">
            <div className={`text-4xl font-black sm:text-5xl ${passed ? "text-amber-300" : "text-sky-300"}`}>{passed ? "You passed" : "Not yet"}</div>
            {passed ? (
                <p className="max-w-md text-slate-300">
                    Every idea in the valley, with no help. Bright grins like he's the one who passed.
                    {names.length > 0 && ` (You wobbled at ${names.join(", ")}, and steadied.)`}
                </p>
            ) : (
                <>
                    <p className="max-w-md text-slate-300">
                        You're in Bright's Service for now. Help out where you slipped, then come back and take it again. Next time the tasks will be different.
                    </p>
                    <ul className="flex flex-wrap justify-center gap-2" aria-label="your Service">
                        {names.map((n) => (
                            <li key={n} className="rounded-full bg-sky-400/15 px-3 py-1 text-sm text-sky-200 ring-1 ring-sky-300/40">
                                {n}
                            </li>
                        ))}
                    </ul>
                </>
            )}
            <button autoFocus onClick={onDone} className="mt-2 rounded-md bg-teal-400 px-5 py-2 font-bold text-slate-950 hover:bg-teal-300">
                Back to the Clearing
            </button>
        </div>
    )
}
