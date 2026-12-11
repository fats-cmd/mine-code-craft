import { useEffect, useState } from "react"
import { GLITCHES, valleyLevel } from "@mcc/shared"
import { useValley } from "../valley/ValleyContext"
import LevelPanel from "./LevelPanel"
import PuzzlePanel from "../puzzles/PuzzlePanel"
import { sfx } from "../audio/sfx"

// A Glitch fight: one short puzzle (card bot or hands-on) on an idea you've already learned.
// A miss lets the Glitch counter (one of three sparks gone); lose them all and
// it slips away to try again later. Solve it and it's zapped.

const SPARKS = 3

export default function GlitchFight({ id }: { id: string }) {
    const { closeFight } = useValley()
    const def = GLITCHES.find((g) => g.id === id)!
    // A different puzzle each time you face this kind of Glitch.
    const [pick] = useState(() => Math.floor(Math.random() * def.levels.length))
    const found = valleyLevel(def.levels[pick])!
    const level = found.level
    const [sparks, setSparks] = useState(SPARKS)
    const [result, setResult] = useState<"won" | "fled" | null>(null)
    const [hit, setHit] = useState(0)

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeFight(result === "won")
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [closeFight, result])

    const won = () => {
        sfx("won")
        setResult("won")
    }

    const miss = () => {
        setHit((h) => h + 1)
        setSparks((s) => {
            if (s <= 1) setResult("fled")
            return Math.max(0, s - 1)
        })
    }

    return (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
            <div
                role="dialog"
                aria-label={def.name}
                key={hit}
                className={`relative flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-slate-900 text-slate-100 ring-1 ring-fuchsia-400/50 ${hit ? "animate-[counter_0.45s_ease-out]" : ""}`}
            >
                <header className="flex items-center gap-4 border-b border-white/10 px-5 py-3">
                    <div className="min-w-0">
                        <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-fuchsia-300/90">Glitch · {level.title}</div>
                        <h2 className="text-xl font-bold">{def.name}</h2>
                        <p className="truncate text-xs italic text-slate-400">{def.flavor}</p>
                    </div>
                    <div className="ml-auto text-center" aria-label={`${sparks} of ${SPARKS} sparks left`}>
                        <div className="flex gap-1">
                            {Array.from({ length: SPARKS }, (_, i) => (
                                <span key={i} className={`h-3 w-3 rotate-45 ${i < sparks ? "bg-amber-300 shadow-[0_0_8px_#fcd34d]" : "bg-white/15"}`} />
                            ))}
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-slate-400">sparks</div>
                    </div>
                    <button onClick={() => closeFight(result === "won")} className="rounded-md px-3 py-1.5 text-sm ring-1 ring-slate-700 hover:bg-slate-800">
                        {result ? "Back to the valley" : "Run away"} <span className="text-slate-500">(Esc)</span>
                    </button>
                </header>
                {result === null ? (
                    found.type === "cardbot" ? (
                        <LevelPanel level={found.level} onPass={won} onMiss={miss} />
                    ) : (
                        <PuzzlePanel level={found.level} onPass={won} onMiss={miss} />
                    )
                ) : (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center">
                        <div className={`text-5xl font-black ${result === "won" ? "text-amber-300" : "text-fuchsia-300"}`}>{result === "won" ? "Zapped!" : "It got away!"}</div>
                        <p className="max-w-md text-slate-300">
                            {result === "won" ? `The ${def.name} falls apart into loose pixels. One less bit of mess in the valley.` : `The ${def.name} skitters off into the trees. It'll be back, and so will you.`}
                        </p>
                        <button autoFocus onClick={() => closeFight(result === "won")} className="mt-2 rounded-md bg-teal-400 px-5 py-2 font-bold text-slate-950 hover:bg-teal-300">
                            Back to the valley
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
