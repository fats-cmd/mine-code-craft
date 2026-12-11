import { Suspense, lazy, useState, type ReactNode } from "react"
import type { PuzzleLevel } from "@mcc/shared"
import { loadIdentity } from "../identity/storage"
import { usePuzzleRoom } from "./usePuzzleRoom"
import type { Check } from "./ui"
import { BitsPuzzle, BoxesPuzzle, IslandsPuzzle, LogsPuzzle, QueuePuzzle, ShelvesPuzzle, StackPuzzle } from "./bodies"
import { sfx } from "../audio/sfx"
import { DEV_TOOLS } from "../dev/devTools"

// Dev builds only: tree-shaken out of production, answers and all.
const DevSolve = import.meta.env.DEV ? lazy(() => import("../dev/DevSolve")) : null

// One valley puzzle: Bright's brief, the puzzle itself, and Check. Each kind
// of puzzle (bodies.tsx) lets the Climber play freely and hands back an
// answer; the server re-checks it with the shared rules.

type Note = { tone: "good" | "bad" | "info"; text: string }

export default function PuzzlePanel({ level, onPass, onMiss }: { level: PuzzleLevel; onPass: () => void; onMiss?: () => void }) {
    const { status, submit } = usePuzzleRoom(level.id, loadIdentity().name)
    const [note, setNote] = useState<Note | null>(null)
    const [misses, setMisses] = useState(0)
    const [busy, setBusy] = useState(false)
    const [done, setDone] = useState(false)

    const check: Check = async (answer) => {
        if (busy || done) return
        setBusy(true)
        setNote({ tone: "info", text: "Checking…" })
        const v = await submit(answer)
        setBusy(false)
        if (v.kind === "pass") {
            sfx("pass")
            setDone(true)
            setNote({ tone: "good", text: level.lesson })
            onPass()
        } else if (v.kind === "rejected") setNote({ tone: "bad", text: v.reason })
        else {
            sfx("miss")
            onMiss?.()
            const n = misses + 1
            setMisses(n)
            setNote({ tone: "bad", text: n >= 2 && level.hint ? `${v.reason} Bright: "${level.hint}"` : v.reason })
        }
    }

    const props = { check, busy: busy || done }
    let body: ReactNode
    switch (level.kind) {
        case "bits":
            body = <BitsPuzzle level={level} {...props} />
            break
        case "boxes":
            body = <BoxesPuzzle level={level} {...props} />
            break
        case "logs":
            body = <LogsPuzzle level={level} {...props} />
            break
        case "shelves":
            body = <ShelvesPuzzle level={level} {...props} />
            break
        case "stack":
            body = <StackPuzzle level={level} {...props} />
            break
        case "queue":
            body = <QueuePuzzle level={level} {...props} />
            break
        case "islands":
            body = <IslandsPuzzle level={level} {...props} />
            break
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
            <p className="rounded-lg bg-[#2a1f14] px-3 py-2 text-sm text-amber-50 ring-1 ring-amber-200/20">
                <span className="mr-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-300">Bright</span>
                {level.brief}
            </p>
            {body}
            {DevSolve && DEV_TOOLS && (
                <Suspense fallback={null}>
                    <DevSolve level={level.id} disabled={busy || done} onSolve={(answer) => void check(answer)} onMiss={() => void check(null)} />
                </Suspense>
            )}
            {note && (
                <div className={`rounded-lg px-3 py-2 text-sm ${note.tone === "good" ? "bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-400/40" : note.tone === "bad" ? "bg-rose-500/15 text-rose-100 ring-1 ring-rose-400/40" : "bg-white/5 text-white/80"}`}>
                    {note.text}
                </div>
            )}
            {status === "offline" && <p className="text-xs text-rose-300">The game server is offline: you can play, but answers can't be checked.</p>}
        </div>
    )
}
