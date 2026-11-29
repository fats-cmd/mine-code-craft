import type { Card, CardPath, Cond, Op } from "@mcc/shared"
import { COND_LABEL, OP_ICON, OP_LABEL, getList, newCard, sameList, updateList, type ListPath } from "./program"

// The card program, as a stack of cards you build by clicking. Blocks
// (repeat, until, if) hold their own stacks; click inside one to add cards
// there. The card that's running lights up.

interface Props {
    program: Card[]
    setProgram: (p: Card[]) => void
    ops: readonly Op[]
    conds: readonly Cond[]
    /** Where new cards go. */
    target: ListPath
    setTarget: (lp: ListPath) => void
    running: CardPath | null
    disabled: boolean
}

export default function ProgramEditor(p: Props) {
    const add = (op: Op) => {
        if (p.disabled) return
        const index = getList(p.program, p.target).length
        p.setProgram(updateList(p.program, p.target, (list) => [...list, newCard(op, p.conds)]))
        // A new block opens: its cards go inside it until you back out.
        if (op === "repeat" || op === "until") p.setTarget([...p.target, index])
        if (op === "if") p.setTarget([...p.target, index, "then"])
    }
    // Backing out of a block: drop its index (and its branch, for an if).
    const parent = (lp: ListPath): ListPath => (typeof lp[lp.length - 1] === "string" ? lp.slice(0, -2) : lp.slice(0, -1))
    const where = describe(p.program, p.target)
    return (
        <div className="flex min-h-0 flex-col gap-3">
            <div className="flex flex-wrap gap-1.5" aria-label="cards you can use">
                {p.ops.map((op) => (
                    <button
                        key={op}
                        onClick={() => add(op)}
                        disabled={p.disabled}
                        className="rounded-md bg-amber-300 px-2.5 py-1.5 text-sm font-semibold text-slate-900 shadow-[0_3px_0_#b8860b] hover:bg-amber-200 active:translate-y-0.5 active:shadow-none disabled:opacity-40"
                    >
                        <span className="mr-1">{OP_ICON[op]}</span>
                        {OP_LABEL[op]}
                    </button>
                ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-white/60">
                <span>
                    New cards go <span className="font-semibold text-amber-200">{where}</span>
                </span>
                {p.target.length > 0 && (
                    <button onClick={() => p.setTarget(parent(p.target))} className="rounded bg-white/10 px-2 py-0.5 text-white hover:bg-white/20">
                        ↰ back out of this block
                    </button>
                )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto rounded-lg bg-black/25 p-2">
                <Stack {...p} lp={[]} list={p.program} />
                {p.program.length === 0 && <p className="p-2 text-sm text-white/50">Click a card above to lay it down here.</p>}
            </div>
        </div>
    )
}

/** Where new cards will go, in words. */
function describe(program: Card[], lp: ListPath): string {
    if (lp.length === 0) return "at the end of your cards"
    const branch = lp[lp.length - 1]
    const owner = getList(program, typeof branch === "string" ? lp.slice(0, -2) : lp.slice(0, -1))[lp[typeof branch === "string" ? lp.length - 2 : lp.length - 1] as number]
    if (!owner) return "at the end of your cards"
    if (branch === "then") return "inside the If (when it's true)"
    if (branch === "else") return "inside the If's 'otherwise'"
    return `inside the ${owner.op === "repeat" ? "Repeat" : "Repeat until"}`
}

function Stack(p: Props & { lp: ListPath; list: Card[] }) {
    const selected = sameList(p.target, p.lp)
    return (
        <ol
            onClick={(e) => {
                e.stopPropagation()
                p.setTarget(p.lp)
            }}
            className={`flex min-h-9 flex-col gap-1 rounded-md p-1 ${selected ? "ring-2 ring-amber-300/80" : "ring-1 ring-white/10"}`}
        >
            {p.list.map((card, i) => (
                <CardRow key={i} {...p} card={card} index={i} />
            ))}
            {selected && <li className="px-2 text-[11px] text-amber-200/70">new cards go here</li>}
        </ol>
    )
}

function CardRow(p: Props & { lp: ListPath; card: Card; index: number }) {
    const { card, index, lp } = p
    const path = [...lp, index]
    const lit = !!p.running && p.running.length === path.length && p.running.every((x, i) => x === path[i])
    const edit = (fn: (c: Card) => Card) => p.setProgram(updateList(p.program, lp, (list) => list.map((c, i) => (i === index ? fn(c) : c))))
    const remove = () => {
        p.setProgram(updateList(p.program, lp, (list) => list.filter((_, i) => i !== index)))
        // if the target was inside the removed card, fall back to its parent list
        if (p.target.length > lp.length && p.target[lp.length] === index) p.setTarget(lp)
    }
    const move = (d: -1 | 1) =>
        p.setProgram(
            updateList(p.program, lp, (list) => {
                const j = index + d
                if (j < 0 || j >= list.length) return list
                const next = [...list]
                ;[next[index], next[j]] = [next[j], next[index]]
                return next
            }),
        )
    const block = card.op === "repeat" || card.op === "until" || card.op === "if"
    return (
        <li className={`rounded-md ${block ? "bg-sky-900/50" : "bg-slate-800"} ${lit ? "ring-2 ring-teal-300" : ""}`}>
            <div className="flex items-center gap-2 px-2 py-1 text-sm">
                <span className="w-4 text-center text-amber-300">{OP_ICON[card.op]}</span>
                <span className="font-semibold">{OP_LABEL[card.op]}</span>
                {card.op === "repeat" && (
                    <label className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <input
                            type="number"
                            min={1}
                            max={20}
                            value={card.times}
                            disabled={p.disabled}
                            onChange={(e) => edit((c) => (c.op === "repeat" ? { ...c, times: Math.max(1, Math.min(20, Number(e.target.value) || 1)) } : c))}
                            className="w-12 rounded bg-black/40 px-1 text-center"
                        />
                        times
                    </label>
                )}
                {(card.op === "until" || card.op === "if") && (
                    <select
                        value={card.cond}
                        disabled={p.disabled}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => edit((c) => (c.op === "until" || c.op === "if" ? { ...c, cond: e.target.value as Cond } : c))}
                        className="rounded bg-black/40 px-1 text-sm"
                    >
                        {p.conds.map((c) => (
                            <option key={c} value={c}>
                                {COND_LABEL[c]}
                            </option>
                        ))}
                    </select>
                )}
                <span className="ml-auto flex gap-1 text-white/50">
                    <IconButton label="move up" onClick={() => move(-1)} disabled={p.disabled}>↑</IconButton>
                    <IconButton label="move down" onClick={() => move(1)} disabled={p.disabled}>↓</IconButton>
                    <IconButton label="remove" onClick={remove} disabled={p.disabled}>✕</IconButton>
                </span>
            </div>
            {(card.op === "repeat" || card.op === "until") && (
                <div className="pb-1.5 pl-6 pr-1.5">
                    <Stack {...p} lp={path} list={getList(p.program, path)} />
                </div>
            )}
            {card.op === "if" && (
                <div className="space-y-1 pb-1.5 pl-6 pr-1.5">
                    <Stack {...p} lp={[...path, "then"]} list={card.then} />
                    <div className="text-xs font-semibold text-white/60">otherwise</div>
                    <Stack {...p} lp={[...path, "else"]} list={card.else} />
                </div>
            )}
        </li>
    )
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: string }) {
    return (
        <button
            aria-label={label}
            title={label}
            disabled={disabled}
            onClick={(e) => {
                e.stopPropagation()
                onClick()
            }}
            className="rounded px-1 hover:bg-white/10 hover:text-white disabled:opacity-30"
        >
            {children}
        </button>
    )
}
