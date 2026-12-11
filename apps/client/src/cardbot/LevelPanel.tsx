import { Suspense, lazy, useEffect, useRef, useState } from "react"
import { cardCount, explain, run, succeeded, type Card, type CardBotLevel, type Frame, type Layout, type Outcome } from "@mcc/shared"
import { loadIdentity } from "../identity/storage"
import Board from "./Board"
import ProgramEditor from "./ProgramEditor"
import type { ListPath } from "./program"
import { useCardBotRoom } from "./useCardBotRoom"
import { sfx } from "../audio/sfx"
import { DEV_TOOLS } from "../dev/devTools"

// Dev builds only: tree-shaken out of production, answers and all.
const DevSolve = import.meta.env.DEV ? lazy(() => import("../dev/DevSolve")) : null

// One card-bot level: Bright's brief, the map, your cards, and Run. Run
// animates the cards on the map you can see; if the bot gets there, the
// server re-runs them on the level's other layouts and decides. A miss on a
// hidden layout is shown and replayed, so you can see why.

const FRAME_MS = 320

type Note = { tone: "good" | "bad" | "info"; text: string }

export default function LevelPanel({ level, onPass, onMiss }: { level: CardBotLevel; onPass: () => void; onMiss?: () => void }) {
    const { status, submit } = useCardBotRoom(level.id, loadIdentity().name)
    const [program, setProgram] = useState<Card[]>(() => level.starter ?? [])
    const [target, setTarget] = useState<ListPath>([])
    const [layout, setLayout] = useState<Layout>(level.layout)
    const [frames, setFrames] = useState<Frame[]>(() => run([], level.layout, level.goal).frames)
    const [at, setAt] = useState(0)
    const [playing, setPlaying] = useState(false)
    const [outcome, setOutcome] = useState<Outcome | null>(null)
    const [note, setNote] = useState<Note | null>(null)
    const [misses, setMisses] = useState(0)
    const [checking, setChecking] = useState(false)
    // What to do when the animation finishes.
    const after = useRef<(() => void) | null>(null)

    const count = cardCount(program)
    const over = !!level.maxCards && count > level.maxCards
    const busy = playing || checking

    // Play the frames, one card at a time.
    useEffect(() => {
        if (!playing) return
        if (at >= frames.length - 1) {
            const done = after.current
            after.current = null
            const t = setTimeout(() => {
                setPlaying(false)
                done?.()
            }, FRAME_MS)
            return () => clearTimeout(t)
        }
        const t = setTimeout(() => setAt((i) => i + 1), FRAME_MS)
        return () => clearTimeout(t)
    }, [playing, at, frames.length])

    const play = (on: Layout, then: (o: Outcome) => void, cards: Card[] = program) => {
        const r = run(cards, on, level.goal)
        setLayout(on)
        setFrames(r.frames)
        setAt(0)
        setOutcome(null)
        after.current = () => {
            setOutcome(r.outcome)
            then(r.outcome)
        }
        setPlaying(true)
    }

    const miss = (text: string) => {
        sfx("miss")
        onMiss?.()
        const n = misses + 1
        setMisses(n)
        setNote({ tone: "bad", text: n >= 2 && level.hint ? `${text} Bright: "${level.hint}"` : text })
    }

    const go = () => {
        if (busy) return
        if (over) return setNote({ tone: "bad", text: `Only ${level.maxCards} cards fit here. You've used ${count}.` })
        setNote(null)
        play(level.layout, (o) => {
            if (!succeeded(o)) return miss(explain(o))
            void judge(program)
        })
    }

    // The server decides: re-run on every night (the one you see and the hidden ones).
    const judge = async (cards: Card[]) => {
        setChecking(true)
        setNote({ tone: "info", text: "It worked here. Bright's checking it on the other nights…" })
        const v = await submit(cards)
        setChecking(false)
        if (v.kind === "pass") {
            sfx("pass")
            setNote({ tone: "good", text: level.lesson })
            onPass()
        } else if (v.kind === "rejected") setNote({ tone: "bad", text: v.reason })
        else if (!v.hidden) miss(explain(v.outcome))
        else {
            setNote({ tone: "bad", text: `On another night, it went like this. ${explain(v.outcome)}` })
            play(v.layout, () => miss(`It only worked on the road you could see. ${explain(v.outcome)}`), cards)
        }
    }

    const step = () => {
        if (busy) return
        if (layout !== level.layout || frames.length <= 1 || at >= frames.length - 1) {
            const r = run(program, level.layout, level.goal)
            setLayout(level.layout)
            setFrames(r.frames)
            setAt(r.frames.length > 1 ? 1 : 0)
            setOutcome(r.frames.length <= 2 ? r.outcome : null)
            return
        }
        const next = at + 1
        setAt(next)
        if (next >= frames.length - 1) setOutcome(run(program, level.layout, level.goal).outcome)
    }

    const reset = () => {
        if (busy) return
        setLayout(level.layout)
        setFrames(run([], level.layout, level.goal).frames)
        setAt(0)
        setOutcome(null)
    }

    const frame = frames[Math.min(at, frames.length - 1)]
    return (
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(300px,1fr)_minmax(300px,26rem)] gap-5 p-5">
            <section className="flex min-h-0 flex-col gap-3 overflow-y-auto">
                <p className="rounded-lg bg-[#2a1f14] px-3 py-2 text-sm text-amber-50 ring-1 ring-amber-200/20">
                    <span className="mr-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-300">Bright</span>
                    {level.brief}
                </p>
                <Board layout={layout} frame={frame} splash={outcome?.kind === "splash"} />
                <p className="text-xs text-white/50">
                    {level.goal === "home" ? "Get the bot to its house." : "Carry every sack into the store."}
                    {layout !== level.layout && " (Showing another night's map.)"}
                </p>
                {note && (
                    <div className={`rounded-lg px-3 py-2 text-sm ${note.tone === "good" ? "bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-400/40" : note.tone === "bad" ? "bg-rose-500/15 text-rose-100 ring-1 ring-rose-400/40" : "bg-white/5 text-white/80"}`}>
                        {note.text}
                    </div>
                )}
                {status === "offline" && <p className="text-xs text-rose-300">The game server is offline: you can try your cards, but they can't be checked.</p>}
            </section>
            <section className="flex min-h-0 flex-col gap-3">
                <ProgramEditor
                    program={program}
                    setProgram={(p) => {
                        setProgram(p)
                        setNote(null)
                    }}
                    ops={level.ops}
                    conds={level.conds}
                    target={target}
                    setTarget={setTarget}
                    running={playing || at > 0 ? frame.card : null}
                    disabled={busy}
                />
                <div className="flex items-center gap-2">
                    <button onClick={go} disabled={busy || program.length === 0} className="rounded-md bg-teal-400 px-5 py-2 font-bold text-slate-950 hover:bg-teal-300 disabled:opacity-40">
                        {checking ? "Checking…" : playing ? "Running…" : "▶ Run"}
                    </button>
                    <button onClick={step} disabled={busy || program.length === 0} className="rounded-md bg-white/10 px-3 py-2 text-sm hover:bg-white/20 disabled:opacity-40">
                        Step
                    </button>
                    <button onClick={reset} disabled={busy} className="rounded-md bg-white/10 px-3 py-2 text-sm hover:bg-white/20 disabled:opacity-40">
                        Reset bot
                    </button>
                    <button
                        onClick={() => {
                            setProgram(level.starter ?? [])
                            setTarget([])
                            reset()
                        }}
                        disabled={busy}
                        className="ml-auto rounded-md px-3 py-2 text-sm text-white/60 hover:bg-white/10 disabled:opacity-40"
                    >
                        {level.starter ? "Start over" : "Clear cards"}
                    </button>
                </div>
                {DevSolve && DEV_TOOLS && (
                    <Suspense fallback={null}>
                        <DevSolve
                            level={level.id}
                            disabled={busy}
                            onSolve={(cards) => {
                                setProgram(cards as Card[])
                                void judge(cards as Card[])
                            }}
                            onMiss={() => void judge([])}
                        />
                    </Suspense>
                )}
                <div className={`text-right font-mono text-xs ${over ? "text-rose-300" : "text-white/50"}`}>
                    {count} card{count === 1 ? "" : "s"}
                    {level.maxCards ? ` of ${level.maxCards}` : ""}
                </div>
            </section>
        </div>
    )
}
