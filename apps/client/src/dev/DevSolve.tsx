import { devAnswer } from "@mcc/shared/dev-answers"

/**
 * Dev builds only (`npm run dev`, with ?debug): solve the open challenge with
 * its known answer, or send a wrong one, through the real server, so fights,
 * Integrity, the Test and the floor's ending can be tested in seconds.
 * Loaded lazily behind `import.meta.env.DEV`, so production builds never
 * contain it or the answers.
 */
export default function DevSolve({ level, onSolve, onMiss, disabled }: { level: string; onSolve: (answer: unknown) => void; onMiss: () => void; disabled?: boolean }) {
    const known = devAnswer(level)
    return (
        <div className="flex items-center gap-2 rounded-md border border-dashed border-lime-400/50 px-2 py-1 font-mono text-[11px] text-lime-300">
            <span className="opacity-70">dev</span>
            <button
                data-testid="dev-solve"
                onClick={() => known && onSolve(known.type === "cardbot" ? known.cards : known.answer)}
                disabled={disabled || !known}
                className="rounded bg-lime-400/15 px-2 py-0.5 hover:bg-lime-400/30 disabled:opacity-40"
            >
                solve
            </button>
            <button data-testid="dev-miss" onClick={onMiss} disabled={disabled} className="rounded bg-rose-400/15 px-2 py-0.5 text-rose-200 hover:bg-rose-400/30 disabled:opacity-40">
                miss
            </button>
            {!known && <span className="text-rose-300">no known answer for {level}</span>}
        </div>
    )
}
