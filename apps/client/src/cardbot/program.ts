import type { Card, Cond, Op } from "@mcc/shared"

// Editing a card program: immutable updates addressed by paths. A list path
// leads to a list of cards: [] is the top level, [2] is the body of the
// repeat at index 2, [3, "then"] the then-branch of the if at index 3. A
// card's own path is its list path plus its index, which matches the paths
// the simulator records in each frame.

export type ListPath = (number | "then" | "else")[]

function listAt(program: Card[], lp: ListPath): Card[] {
    let list = program
    for (let i = 0; i < lp.length; i++) {
        const card = list[lp[i] as number]
        const branch = lp[i + 1]
        if (branch === "then" || branch === "else") {
            if (card?.op !== "if") return []
            list = card[branch]
            i++
        } else if (card?.op === "repeat" || card?.op === "until") list = card.body
        else return []
    }
    return list
}

/** A copy of `program` with the list at `lp` replaced by `fn(list)`. */
export function updateList(program: Card[], lp: ListPath, fn: (list: Card[]) => Card[]): Card[] {
    if (lp.length === 0) return fn(program)
    const [head, ...rest] = lp
    const idx = head as number
    return program.map((card, i) => {
        if (i !== idx) return card
        const branch = rest[0]
        if ((branch === "then" || branch === "else") && card.op === "if") return { ...card, [branch]: updateList(card[branch], rest.slice(1), fn) }
        if (card.op === "repeat" || card.op === "until") return { ...card, body: updateList(card.body, rest, fn) }
        return card
    })
}

export const getList = listAt

/** A fresh card for an op, with sensible defaults. */
export function newCard(op: Op, conds: readonly Cond[]): Card {
    switch (op) {
        case "repeat":
            return { op, times: 2, body: [] }
        case "until":
            return { op, cond: conds[0] ?? "store-full", body: [] }
        case "if":
            return { op, cond: conds[0] ?? "tree-ahead", then: [], else: [] }
        default:
            return { op }
    }
}

export const sameList = (a: ListPath, b: ListPath) => a.length === b.length && a.every((x, i) => x === b[i])

export const OP_LABEL: Record<Op, string> = {
    step: "Step",
    left: "Turn left",
    right: "Turn right",
    pick: "Pick up",
    drop: "Put down",
    repeat: "Repeat",
    until: "Repeat until",
    if: "If",
}

export const OP_ICON: Record<Op, string> = {
    step: "▲",
    left: "↶",
    right: "↷",
    pick: "⬆",
    drop: "⬇",
    repeat: "⟳",
    until: "⟳",
    if: "⑂",
}

export const COND_LABEL: Record<Cond, string> = {
    "clear-ahead": "the way ahead is clear",
    "water-ahead": "water is ahead",
    "tree-ahead": "a tree is ahead",
    "on-sack": "standing on a sack",
    "at-mill": "at the mill store",
    carrying: "carrying a sack",
    "store-full": "the store is full",
    "at-home": "home",
}
