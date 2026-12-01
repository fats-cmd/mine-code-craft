import { useState } from "react"
import {
    bitsValue,
    describeStep,
    lampValues,
    routeCost,
    runStack,
    type BitsLevel,
    type BoxesLevel,
    type IslandsLevel,
    type LogsLevel,
    type QueueLevel,
    type ShelvesLevel,
    type StackLevel,
} from "@mcc/shared"
import { CheckButton, SmallButton, type Check } from "./ui"

// The six puzzle kinds, each a little toy you play with directly. They only
// collect an answer and hand it to `check`; the server decides.

interface Props<L> {
    level: L
    check: Check
    busy: boolean
}

// ---- Switchback Falls: lamps --------------------------------------------------

export function BitsPuzzle({ level, check, busy }: Props<BitsLevel>) {
    const values = lampValues(level.lamps)
    const reading = level.mode === "read"
    const [lit, setLit] = useState<boolean[]>(() => (reading ? [...level.pattern!] : Array(level.lamps).fill(false)))
    const [guess, setGuess] = useState("")
    return (
        <div className="flex flex-col items-center gap-5">
            <div className="rounded-xl bg-[#2f3b44] px-6 pb-4 pt-5 ring-1 ring-black/40">
                <div className="mb-3 text-center font-mono text-xs uppercase tracking-[0.2em] text-sky-200/70">
                    {reading ? "the gate's lamps" : `the gate needs ${level.target}`}
                </div>
                <div className="flex gap-4">
                    {lit.map((on, i) => (
                        <div key={i} className="flex flex-col items-center gap-2">
                            <button
                                aria-label={`lamp ${i + 1} ${on ? "on" : "off"}`}
                                disabled={reading || busy}
                                onClick={() => setLit((l) => l.map((x, j) => (j === i ? !x : x)))}
                                className={`h-14 w-14 rounded-full border-4 transition-all ${on ? "border-amber-200 bg-amber-300 shadow-[0_0_24px_#fcd34d]" : "border-slate-600 bg-slate-800"} ${reading ? "cursor-default" : "hover:scale-105"}`}
                            />
                            <span className="h-4 font-mono text-sm text-sky-100/80">{level.showValues ? values[i] : ""}</span>
                        </div>
                    ))}
                </div>
                {level.showValues && !reading && <div className="mt-2 text-center font-mono text-sm text-amber-200">these lamps make {bitsValue(lit)}</div>}
            </div>
            <div className="flex items-center gap-3">
                {reading ? (
                    <>
                        <label className="text-sm text-white/70" htmlFor="bits-guess">
                            The number is
                        </label>
                        <input
                            id="bits-guess"
                            inputMode="numeric"
                            value={guess}
                            onChange={(e) => setGuess(e.target.value.replace(/\D/g, "").slice(0, 3))}
                            className="w-20 rounded bg-black/40 px-2 py-2 text-center font-mono text-lg"
                        />
                        <CheckButton onClick={() => check(Number(guess))} disabled={busy || guess === ""} />
                    </>
                ) : (
                    <>
                        <SmallButton onClick={() => setLit(Array(level.lamps).fill(false))} disabled={busy}>
                            All off
                        </SmallButton>
                        <CheckButton onClick={() => check(lit)} disabled={busy}>
                            Open the gate
                        </CheckButton>
                    </>
                )}
            </div>
        </div>
    )
}

// ---- the Market: labelled boxes -----------------------------------------------

export function BoxesPuzzle({ level, check, busy }: Props<BoxesLevel>) {
    const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(level.boxes.map((b) => [b, ""])))
    const filled = level.boxes.every((b) => values[b] !== "" && values[b] !== "-")
    return (
        <div className="grid gap-6 md:grid-cols-2">
            <ol className="space-y-1.5 rounded-xl bg-[#f3ead7] p-4 text-[#3b2a20]">
                <li className="mb-1 font-mono text-xs uppercase tracking-[0.2em] text-[#8a6b4a]">the day's steps, in order</li>
                <li className="text-sm text-[#8a6b4a]">Every box starts empty (0).</li>
                {level.steps.map((st, i) => (
                    <li key={i} className="flex gap-3 font-mono text-sm">
                        <span className="w-5 text-right text-[#8a6b4a]">{i + 1}.</span>
                        {describeStep(st)}
                    </li>
                ))}
            </ol>
            <div className="flex flex-col gap-4">
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-white/50">at closing, each box holds</div>
                <div className="flex flex-wrap gap-4">
                    {level.boxes.map((b) => (
                        <label key={b} className="flex w-28 flex-col items-center gap-1 rounded-lg bg-[#b8774a] p-3 shadow-[0_4px_0_#7a4a2a]">
                            <span className="rounded bg-[#f3ead7] px-2 font-mono text-xs font-bold text-[#3b2a20]">{b}</span>
                            <input
                                inputMode="numeric"
                                aria-label={`${b} at closing`}
                                value={values[b]}
                                disabled={busy}
                                onChange={(e) => {
                                    const v = e.target.value.replace(/[^\d-]/g, "").slice(0, 4)
                                    setValues((x) => ({ ...x, [b]: v }))
                                }}
                                className="w-16 rounded bg-black/40 py-1 text-center font-mono text-xl text-white"
                            />
                        </label>
                    ))}
                </div>
                <div>
                    <CheckButton onClick={() => check(Object.fromEntries(level.boxes.map((b) => [b, Number(values[b])])))} disabled={busy || !filled} />
                </div>
            </div>
        </div>
    )
}

// ---- the Log Jam: swapping logs --------------------------------------------------

export function LogsPuzzle({ level, check, busy }: Props<LogsLevel>) {
    const [logs, setLogs] = useState(level.logs)
    const [swaps, setSwaps] = useState<[number, number][]>([])
    const [held, setHeld] = useState<number | null>(null)
    const [warn, setWarn] = useState<string | null>(null)
    const max = Math.max(...level.logs)
    const sorted = logs.every((x, i) => i === 0 || logs[i - 1] <= x)

    const pick = (i: number) => {
        if (busy) return
        setWarn(null)
        if (held === null) return setHeld(i)
        if (held === i) return setHeld(null)
        if (level.rule === "adjacent" && Math.abs(held - i) !== 1) {
            setWarn("These logs are wedged: only neighbours can swap.")
            return setHeld(null)
        }
        const next = [...logs]
        ;[next[held], next[i]] = [next[i], next[held]]
        setLogs(next)
        setSwaps((s) => [...s, [held, i]])
        setHeld(null)
    }
    const reset = () => {
        setLogs(level.logs)
        setSwaps([])
        setHeld(null)
        setWarn(null)
    }
    return (
        <div className="flex flex-col items-center gap-4">
            <div className="w-full max-w-2xl rounded-xl bg-[#3f8fd1] p-4 ring-1 ring-black/30">
                <div className="flex items-end justify-center gap-3">
                    {logs.map((len, i) => (
                        <button
                            key={i}
                            onClick={() => pick(i)}
                            disabled={busy}
                            aria-label={`log of length ${len}`}
                            className={`flex w-14 flex-col items-center justify-end rounded-md pb-1 transition-all ${held === i ? "-translate-y-2 ring-4 ring-amber-300" : "hover:-translate-y-1"}`}
                            style={{ height: `${40 + (len / max) * 140}px`, background: "linear-gradient(90deg,#6b4226,#9a6a3e 45%,#7a4a2a)" }}
                        >
                            <span className="rounded bg-black/40 px-1.5 font-mono text-sm font-bold text-amber-100">{len}</span>
                        </button>
                    ))}
                </div>
            </div>
            <div className="text-sm text-white/70">
                {held === null ? "Click a log, then another to swap them." : "Now click the log to swap it with."}
                {warn && <span className="ml-2 text-rose-300">{warn}</span>}
            </div>
            <div className="flex items-center gap-3">
                <span className={`font-mono text-sm ${level.maxSwaps !== undefined && swaps.length > level.maxSwaps ? "text-rose-300" : "text-white/70"}`}>
                    {swaps.length} swap{swaps.length === 1 ? "" : "s"}
                    {level.maxSwaps !== undefined ? ` of ${level.maxSwaps}` : ""}
                </span>
                <SmallButton onClick={reset} disabled={busy}>
                    Start over
                </SmallButton>
                <CheckButton onClick={() => check(swaps)} disabled={busy || !sorted}>
                    {sorted ? "Let the river flow" : "Not in order yet"}
                </CheckButton>
            </div>
        </div>
    )
}

// ---- the Lost Library: opening shelves ---------------------------------------------

export function ShelvesPuzzle({ level, check, busy }: Props<ShelvesLevel>) {
    const [looks, setLooks] = useState<number[]>([])
    const found = looks.length > 0 && level.books[looks[looks.length - 1]] === level.target
    const outOfLooks = looks.length >= level.maxLooks && !found
    const open = (i: number) => {
        if (busy || found || outOfLooks || looks.includes(i)) return
        const next = [...looks, i]
        setLooks(next)
        // Found it: send the looks straight away.
        if (level.books[i] === level.target) check(next)
    }
    return (
        <div className="flex flex-col items-center gap-4">
            <div className="font-mono text-sm text-amber-200">
                Find book {level.target} · {level.sorted ? "this shelf is in order, smallest first" : "these books are in no order"}
            </div>
            <div className="flex max-w-full flex-wrap justify-center gap-1 rounded-xl bg-[#5b3a22] p-3 ring-4 ring-[#3b2416]">
                {level.books.map((b, i) => {
                    const seen = looks.includes(i)
                    const hit = seen && b === level.target
                    return (
                        <button
                            key={i}
                            onClick={() => open(i)}
                            disabled={busy || seen}
                            aria-label={seen ? `shelf ${i + 1}: book ${b}` : `shelf ${i + 1}: unopened`}
                            className={`flex h-24 w-9 items-end justify-center rounded-sm pb-1 font-mono text-xs font-bold ${hit ? "bg-amber-300 text-slate-900" : seen ? "bg-[#e8dcc0] text-[#3b2a20]" : "bg-gradient-to-b from-[#8a4a2a] to-[#6b3a20] text-amber-100/40 hover:from-[#9a5a3a]"}`}
                        >
                            {seen ? b : "?"}
                        </button>
                    )
                })}
            </div>
            <div className="flex items-center gap-3">
                <span className={`font-mono text-sm ${outOfLooks ? "text-rose-300" : "text-white/70"}`}>
                    {looks.length} of {level.maxLooks} looks
                </span>
                {outOfLooks && <span className="text-sm text-rose-300">Out of looks. Put the books back and try again.</span>}
                <SmallButton onClick={() => setLooks([])} disabled={busy && !outOfLooks}>
                    Put the books back
                </SmallButton>
            </div>
        </div>
    )
}

// ---- the Bakery: the plate stack ------------------------------------------------------

const PLATE: Record<string, string> = { red: "#d9534f", blue: "#3f8fd1", green: "#5cb85c", A: "#f0ad4e", B: "#9b59b6", C: "#1abc9c", D: "#e67e22" }

function Plate({ name }: { name: string }) {
    return (
        <div className="flex h-7 w-24 items-center justify-center rounded-full border-2 border-white/70 font-mono text-xs font-bold text-white shadow" style={{ background: PLATE[name] ?? "#888" }}>
            {name}
        </div>
    )
}

export function StackPuzzle({ level, check, busy }: Props<StackLevel>) {
    const [moves, setMoves] = useState<("push" | "pop")[]>([])
    const pushes = moves.filter((m) => m === "push").length
    const line = level.incoming.slice(pushes)
    const served = runStack(level, moves) ?? []
    const stack = (() => {
        const s: string[] = []
        let k = 0
        for (const m of moves) {
            if (m === "push") s.push(level.incoming[k++])
            else s.pop()
        }
        return s
    })()
    const wrong = served.some((p, i) => p !== level.wanted[i])
    const finished = served.length === level.wanted.length
    // the same stack, as plates at the bakery or seals on the gate
    const w = level.seals
        ? { line: "seals, as they go on", want: "the lock wants", wrong: "That seal won't break: it isn't the one the lock wants. Start over.", push: "Put on the next seal", pop: "Break the top seal" }
        : { line: "off the line", want: "customers want", wrong: "That customer got the wrong plate. Start over and try another order.", push: "Stack the next plate", pop: "Serve the top plate" }
    const act = (m: "push" | "pop") => {
        const next = [...moves, m]
        setMoves(next)
        const out = runStack(level, next)
        if (out && out.length === level.wanted.length) check(next)
    }
    return (
        <div className="flex flex-col items-center gap-4">
            <div className="grid w-full max-w-3xl grid-cols-3 gap-4 text-center">
                <div className="rounded-xl bg-white/5 p-3">
                    <div className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-white/50">{w.line}</div>
                    <div className="flex flex-col items-center gap-1">{line.map((p, i) => <Plate key={i} name={p} />)}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                    <div className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-white/50">the stack (top first)</div>
                    <div className="flex min-h-24 flex-col-reverse items-center justify-end gap-1">
                        {stack.map((p, i) => (
                            <Plate key={i} name={p} />
                        ))}
                    </div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                    <div className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-white/50">{w.want}</div>
                    <div className="flex flex-col items-center gap-1">
                        {level.wanted.map((p, i) => (
                            <div key={i} className={`flex items-center gap-2 ${i < served.length ? (served[i] === p ? "opacity-40" : "") : ""}`}>
                                <Plate name={p} />
                                <span className="w-4 text-sm">{i < served.length ? (served[i] === p ? "✓" : "✗") : ""}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {wrong && <div className="text-sm text-rose-300">{w.wrong}</div>}
            <div className="flex items-center gap-3">
                <SmallButton onClick={() => act("push")} disabled={busy || wrong || line.length === 0}>
                    {w.push}
                </SmallButton>
                <SmallButton onClick={() => act("pop")} disabled={busy || wrong || stack.length === 0 || finished}>
                    {w.pop}
                </SmallButton>
                <SmallButton onClick={() => setMoves([])} disabled={busy && !wrong}>
                    Start over
                </SmallButton>
            </div>
        </div>
    )
}

// ---- the Quay: boats in a line ---------------------------------------------------------

export function QueuePuzzle({ level, check, busy }: Props<QueueLevel>) {
    const boats = level.events.flatMap((e) => ("arrive" in e ? [e.arrive] : []))
    // how many leave: everyone at the quay, but the gate only lets some through
    const leaving = level.events.filter((e) => !("arrive" in e)).length
    const [icon, where, joins, leaves] = level.people
        ? ["🧍", "at the gate", "joins the queue", "the gate lets one through"]
        : ["⛵", "at the quay today", "arrives and joins the line", "a boat leaves"]
    const [order, setOrder] = useState<string[]>([])
    return (
        <div className="grid gap-6 md:grid-cols-2">
            <ol className="space-y-1.5 rounded-xl bg-sky-950/60 p-4">
                <li className="mb-1 font-mono text-xs uppercase tracking-[0.2em] text-sky-200/70">{where}</li>
                {level.events.map((e, i) => (
                    <li key={i} className="flex gap-3 font-mono text-sm">
                        <span className="w-5 text-right text-white/40">{i + 1}.</span>
                        {"arrive" in e ? (
                            <span>
                                {icon} {e.arrive} {joins}
                            </span>
                        ) : (
                            <span className="text-amber-200">⚓ {leaves}</span>
                        )}
                    </li>
                ))}
            </ol>
            <div className="flex flex-col gap-3">
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-white/50">the order they left in</div>
                <div className="flex min-h-12 flex-wrap items-center gap-2 rounded-lg bg-black/25 p-2">
                    {order.map((b, i) => (
                        <span key={i} className="rounded-full bg-sky-400 px-3 py-1 font-semibold text-slate-900">
                            {i + 1}. {b}
                        </span>
                    ))}
                    {order.length === 0 && (
                        <span className="text-sm text-white/40">Click {level.people ? "who gets through" : "the boats below"}, first to leave first.</span>
                    )}
                </div>
                <div className="flex flex-wrap gap-2">
                    {boats.map((b) => (
                        <button
                            key={b}
                            disabled={busy || order.includes(b)}
                            onClick={() => setOrder((o) => [...o, b])}
                            className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20 disabled:opacity-30"
                        >
                            {icon} {b}
                        </button>
                    ))}
                </div>
                <div className="flex gap-3">
                    <SmallButton onClick={() => setOrder([])} disabled={busy}>
                        Clear
                    </SmallButton>
                    <CheckButton onClick={() => check(order)} disabled={busy || order.length !== leaving} />
                </div>
            </div>
        </div>
    )
}

// ---- the Ferry Stones: hopping islands ------------------------------------------------------

export function IslandsPuzzle({ level, check, busy }: Props<IslandsLevel>) {
    const [route, setRoute] = useState<string[]>([level.start])
    const here = route[route.length - 1]
    const at = (id: string) => level.islands.find((i) => i.id === id)!
    const joined = (a: string, b: string) => level.bridges.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
    const minutes = routeCost(level, route) ?? 0
    const visited = new Set(route)
    const done =
        level.mode === "tour" ? level.islands.every((i) => visited.has(i.id)) : here === level.goal
    const hop = (id: string) => {
        if (busy || id === here || !joined(here, id)) return
        setRoute((r) => [...r, id])
    }
    const onRoute = (a: string, b: string) => route.some((x, i) => i > 0 && ((route[i - 1] === a && x === b) || (route[i - 1] === b && x === a)))
    return (
        <div className="flex flex-col items-center gap-3">
            <svg viewBox="0 0 100 100" className="w-full max-w-xl rounded-xl bg-[#3f8fd1]" role="img" aria-label="the lake">
                {level.bridges.map(([a, b, c]) => {
                    const A = at(a)
                    const B = at(b)
                    return (
                        <g key={`${a}${b}`}>
                            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={onRoute(a, b) ? "#fcd34d" : "#d9e4ea"} strokeWidth={onRoute(a, b) ? 1.6 : 0.9} strokeDasharray="1.6 1.2" />
                            <text x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 - 1} fontSize={3.4} textAnchor="middle" fill="#fff" fontFamily="monospace">
                                {c} min
                            </text>
                        </g>
                    )
                })}
                {level.islands.map((i) => {
                    const canHop = i.id !== here && joined(here, i.id)
                    const goal = level.mode !== "tour" && i.id === level.goal
                    return (
                        <g key={i.id} onClick={() => hop(i.id)} style={{ cursor: canHop && !busy ? "pointer" : "default" }}>
                            <circle cx={i.x} cy={i.y} r={6.5} fill={visited.has(i.id) ? "#7dbf5a" : "#5f9e4a"} stroke={i.id === here ? "#fcd34d" : canHop ? "#ffffff" : goal ? "#f0ad4e" : "#2f6b3a"} strokeWidth={i.id === here || canHop ? 1.2 : 0.8} />
                            <text x={i.x} y={i.y + 1.6} fontSize={5} textAnchor="middle" fill="#fff" fontWeight="bold" fontFamily="sans-serif">
                                {i.id}
                            </text>
                            {i.id === here && (
                                <text x={i.x} y={i.y - 8} fontSize={5} textAnchor="middle">
                                    ⛵
                                </text>
                            )}
                        </g>
                    )
                })}
            </svg>
            <div className="font-mono text-sm text-white/70">
                Route: {route.join(" → ")} · {route.length - 1} crossing{route.length === 2 ? "" : "s"}
                {level.mode === "tour" && level.maxMoves !== undefined ? ` of ${level.maxMoves}` : ""} · {minutes} min
            </div>
            <div className="text-xs text-white/50">
                {level.mode === "tour" ? "Visit every island." : `Get to ${level.goal}.`} Click an island joined to where the ferry is (white ring).
            </div>
            <div className="flex gap-3">
                <SmallButton onClick={() => setRoute((r) => (r.length > 1 ? r.slice(0, -1) : r))} disabled={busy || route.length < 2}>
                    Undo
                </SmallButton>
                <SmallButton onClick={() => setRoute([level.start])} disabled={busy}>
                    Start over
                </SmallButton>
                <CheckButton onClick={() => check(route)} disabled={busy || !done}>
                    {done ? "Done" : level.mode === "tour" ? "Visit them all first" : `Reach ${level.goal} first`}
                </CheckButton>
            </div>
        </div>
    )
}
