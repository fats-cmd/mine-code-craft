import { useEffect, useState } from "react"
import { FIRST_LIGHT_ZONES, valleyLevelsFor, type ZoneId } from "@mcc/shared"
import { useValley } from "../valley/ValleyContext"
import LevelPanel from "./LevelPanel"
import PuzzlePanel from "../puzzles/PuzzlePanel"

/**
 * A place's challenge: its levels in order (card bot or hands-on puzzle). It resumes at the first
 * level you haven't solved, and the place is in order once they're all done.
 */
export default function ZoneTrial({ zone, onClose }: { zone: ZoneId; onClose: () => void }) {
    const { progress, dispatch } = useValley()
    const def = FIRST_LIGHT_ZONES.find((z) => z.id === zone)!
    // the place's levels, card bot or puzzle alike
    const levels = valleyLevelsFor(zone).map((v) => v.level)
    const kinds = valleyLevelsFor(zone)
    const firstOpen = levels.findIndex((l) => !progress.solved.includes(l.id))
    const [index, setIndex] = useState(firstOpen < 0 ? 0 : firstOpen)
    const [passed, setPassed] = useState(false)
    const level = levels[index]
    const last = index + 1 >= levels.length

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [onClose])

    const pass = () => {
        dispatch({ type: "solve", level: level.id })
        // Bright's Service: practising a place you slipped on in his Test counts
        dispatch({ type: "serve", id: zone })
        if (levels.every((l) => l.id === level.id || progress.solved.includes(l.id))) dispatch({ type: "clear", id: zone })
        setPassed(true)
    }

    const allDone = progress.cleared.includes(zone)
    // whether you came here for Bright's Service (passing clears it, so remember it from the start)
    const [serving] = useState(() => progress.service.includes(zone))
    return (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
            <div role="dialog" aria-label={def.name} className="flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-slate-900 text-slate-100 ring-1 ring-amber-300/40">
                <header className="flex items-center gap-4 border-b border-white/10 px-5 py-3">
                    <div>
                        <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-amber-300/80">{def.concept}</div>
                        <h2 className="text-xl font-bold">
                            {def.name} <span className="text-base font-normal text-white/60">· {level.title}</span>
                        </h2>
                    </div>
                    <ol className="ml-auto flex gap-1.5" aria-label="levels">
                        {levels.map((l, i) => {
                            const done = progress.solved.includes(l.id)
                            const reachable = done || i === 0 || progress.solved.includes(levels[i - 1].id)
                            return (
                                <li key={l.id}>
                                    <button
                                        onClick={() => {
                                            setIndex(i)
                                            setPassed(false)
                                        }}
                                        disabled={!reachable}
                                        title={l.title}
                                        className={`h-7 w-7 rounded-full text-xs font-bold ${i === index ? "ring-2 ring-amber-300" : ""} ${done ? "bg-amber-400 text-slate-900" : reachable ? "bg-white/15" : "bg-white/5 text-white/30"}`}
                                    >
                                        {done ? "✓" : i + 1}
                                    </button>
                                </li>
                            )
                        })}
                    </ol>
                    <button onClick={onClose} className="rounded-md px-3 py-1.5 text-sm ring-1 ring-slate-700 hover:bg-slate-800">
                        Back to the valley <span className="text-slate-500">(Esc)</span>
                    </button>
                </header>
                {(() => {
                    const v = kinds[index]
                    return v.type === "cardbot" ? <LevelPanel key={level.id} level={v.level} onPass={pass} /> : <PuzzlePanel key={level.id} level={v.level} onPass={pass} />
                })()}
                {passed && (
                    <footer className="flex items-center gap-3 border-t border-white/10 px-5 py-3">
                        <span className="text-sm text-amber-200">
                            {serving
                                ? progress.service.length
                                    ? `Practised. ${progress.service.length} more ${progress.service.length === 1 ? "place" : "places"} in Bright's Service.`
                                    : "Practised. Bright's Service is done: go and find him in the Clearing."
                                : last || allDone
                                  ? `${def.name} is in order. The Tangle at the gate just loosened a little.`
                                  : "Nicely done."}
                        </span>
                        {last ? (
                            <button autoFocus onClick={onClose} className="ml-auto rounded-md bg-amber-400 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-300">
                                Back to the valley
                            </button>
                        ) : (
                            <button
                                autoFocus
                                onClick={() => {
                                    setIndex(index + 1)
                                    setPassed(false)
                                }}
                                className="ml-auto rounded-md bg-amber-400 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-300"
                            >
                                Next: {levels[index + 1].title}
                            </button>
                        )}
                    </footer>
                )}
            </div>
        </div>
    )
}
