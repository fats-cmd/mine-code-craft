import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react"
import { initialValley, parseValley, valleyReducer, type ZoneId } from "@mcc/shared"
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
    const [trial, setTrial] = useState<ZoneId | null>(null)
    const [fight, setFight] = useState<string | null>(null)
    const [beatenGlitches, setBeaten] = useState<string[]>([])
    const [tangle, setTangle] = useState(false)
    const [test, setTest] = useState(false)

    useEffect(() => {
        try {
            localStorage.setItem(KEY, JSON.stringify(progress))
        } catch {
            // storage unavailable: progress lasts for this visit only
        }
    }, [progress])

    // Conversations and cards hold the avatar still and free the mouse.
    useEffect(() => {
        const open = dialogue !== null || card !== null || trial !== null || fight !== null || tangle || test
        inputBlockedRef.current = open
        if (open && document.pointerLockElement) document.exitPointerLock()
    }, [dialogue, card, trial, fight, tangle, test, inputBlockedRef])

    const setPlace = useCallback((p: string) => setPlaceState((prev) => (prev === p ? prev : p)), [])
    const setNearby = useCallback((t: ValleyTarget | null) => setNearbyState((prev) => (sameTarget(prev, t) ? prev : t)), [])
    const say = useCallback((lines: Line[]) => setDialogue(lines), [])
    const endDialogue = useCallback(() => setDialogue(null), [])
    const openCard = useCallback((t: ValleyTarget) => setCard(t), [])
    const closeCard = useCallback(() => setCard(null), [])
    const openTrial = useCallback((z: ZoneId) => {
        setCard(null)
        setTrial(z)
    }, [])
    const closeTrial = useCallback(() => setTrial(null), [])
    const openFight = useCallback((id: string) => setFight(id), [])
    const fightRef = useRef<string | null>(null)
    useEffect(() => {
        fightRef.current = fight
    }, [fight])
    const closeFight = useCallback((beaten: boolean) => {
        const id = fightRef.current
        if (beaten && id) setBeaten((b) => (b.includes(id) ? b : [...b, id]))
        setFight(null)
    }, [])

    const openTangle = useCallback(() => setTangle(true), [])
    const closeTangle = useCallback((won: boolean) => {
        if (won) dispatch({ type: "openGate" })
        setTangle(false)
    }, [])

    const openTest = useCallback(() => setTest(true), [])
    const closeTest = useCallback(() => setTest(false), [])

    const value = useMemo<ValleyState>(
        () => ({ progress, dispatch, place, setPlace, nearby, setNearby, dialogue, say, endDialogue, card, openCard, closeCard, trial, openTrial, closeTrial, fight, openFight, closeFight, beatenGlitches, tangle, openTangle, closeTangle, test, openTest, closeTest }),
        [progress, place, setPlace, nearby, setNearby, dialogue, say, endDialogue, card, openCard, closeCard, trial, openTrial, closeTrial, fight, openFight, closeFight, beatenGlitches, tangle, openTangle, closeTangle, test, openTest, closeTest],
    )
    return <ValleyContext.Provider value={value}>{children}</ValleyContext.Provider>
}
