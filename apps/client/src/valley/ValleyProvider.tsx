import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from "react"
import { initialValley, parseValley, valleyReducer } from "@mcc/shared"
import { useFloor } from "../floor/FloorContext"
import type { Line } from "./bright"
import { ValleyContext, sameTarget, type ValleyState, type ValleyTarget } from "./ValleyContext"

const KEY = "mcc.firstlight.v1"

function load() {
    try {
        return parseValley(JSON.parse(localStorage.getItem(KEY) ?? "null"))
    } catch {
        return initialValley()
    }
}

/**
 * First Light's game state. For guests it lives in this browser, like the
 * parked Testing Floor's. Must sit inside <FloorProvider>, whose input block
 * and player position it shares.
 */
export function ValleyProvider({ children }: { children: ReactNode }) {
    const { inputBlockedRef } = useFloor()
    const [progress, dispatch] = useReducer(valleyReducer, undefined, load)
    const [place, setPlaceState] = useState("The Waking Glade")
    const [nearby, setNearbyState] = useState<ValleyTarget | null>(null)
    const [dialogue, setDialogue] = useState<Line[] | null>(null)
    const [card, setCard] = useState<ValleyTarget | null>(null)

    useEffect(() => {
        try {
            localStorage.setItem(KEY, JSON.stringify(progress))
        } catch {
            // storage unavailable: progress lasts for this visit only
        }
    }, [progress])

    // Conversations and cards hold the avatar still and free the mouse.
    useEffect(() => {
        const open = dialogue !== null || card !== null
        inputBlockedRef.current = open
        if (open && document.pointerLockElement) document.exitPointerLock()
    }, [dialogue, card, inputBlockedRef])

    const setPlace = useCallback((p: string) => setPlaceState((prev) => (prev === p ? prev : p)), [])
    const setNearby = useCallback((t: ValleyTarget | null) => setNearbyState((prev) => (sameTarget(prev, t) ? prev : t)), [])
    const say = useCallback((lines: Line[]) => setDialogue(lines), [])
    const endDialogue = useCallback(() => setDialogue(null), [])
    const openCard = useCallback((t: ValleyTarget) => setCard(t), [])
    const closeCard = useCallback(() => setCard(null), [])

    const value = useMemo<ValleyState>(
        () => ({ progress, dispatch, place, setPlace, nearby, setNearby, dialogue, say, endDialogue, card, openCard, closeCard }),
        [progress, place, setPlace, nearby, setNearby, dialogue, say, endDialogue, card, openCard, closeCard],
    )
    return <ValleyContext.Provider value={value}>{children}</ValleyContext.Provider>
}
