import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react"
import { Msg, valleyCheckpoint, valleyReducer, valleyStanding, type ZoneId } from "@mcc/shared"
import { useBaseNet } from "../net/BaseNet"
import { VALLEY_KEY, loadValley } from "./storage"
import { useFloor } from "../floor/FloorContext"
import type { Line } from "./bright"
import { ValleyContext, sameTarget, type ValleyState, type ValleyTarget } from "./ValleyContext"
import { sfx } from "../audio/sfx"

/**
 * First Light's game state. For guests it lives in this browser, like the
 * parked Testing Floor's. Must sit inside <FloorProvider>, whose input block
 * and player position it shares.
 */
export function ValleyProvider({ children }: { children: ReactNode }) {
    const { inputBlockedRef, checkpointRef } = useFloor()
    const { room } = useBaseNet()
    const [progress, dispatch] = useReducer(valleyReducer, undefined, loadValley)
    const [place, setPlaceState] = useState("The Waking Glade")
    const [nearby, setNearbyState] = useState<ValleyTarget | null>(null)
    const [dialogue, setDialogue] = useState<Line[] | null>(null)
    const [card, setCard] = useState<ValleyTarget | null>(null)
    const [trial, setTrial] = useState<ZoneId | null>(null)
    const [fight, setFight] = useState<string | null>(null)
    const [beatenGlitches, setBeaten] = useState<string[]>([])
    const [tangle, setTangle] = useState(false)
    const [test, setTest] = useState(false)
    const [ending, setEnding] = useState(false)

    useEffect(() => {
        try {
            localStorage.setItem(VALLEY_KEY, JSON.stringify(progress))
        } catch {
            // storage unavailable: progress lasts for this visit only
        }
    }, [progress])

    // The clock starts the first time you wake in the valley.
    useEffect(() => {
        if (!progress.startedAt) dispatch({ type: "start", at: Date.now() })
    }, [progress.startedAt])

    // Once the gate is open, a fall brings you back to the Clearing, not the Glade.
    const checkpoint = valleyCheckpoint(progress)
    useEffect(() => {
        checkpointRef.current = checkpoint
    }, [checkpoint, checkpointRef])

    // Your nameplate in the Clearing: sent on joining, and again whenever it changes.
    const standing = valleyStanding(progress)
    useEffect(() => {
        room?.send(Msg.standing, { standing })
    }, [room, standing])

    // Conversations and cards hold the avatar still and free the mouse.
    useEffect(() => {
        const open = dialogue !== null || card !== null || trial !== null || fight !== null || tangle || test || ending
        inputBlockedRef.current = open
        if (open && document.pointerLockElement) document.exitPointerLock()
    }, [dialogue, card, trial, fight, tangle, test, ending, inputBlockedRef])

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

    // The first climb marks the floor done; the ending shows again whenever you go back up.
    const openEnding = useCallback(() => {
        dispatch({ type: "finish", at: Date.now() })
        sfx("fanfare")
        setEnding(true)
    }, [])
    const closeEnding = useCallback(() => setEnding(false), [])

    const value = useMemo<ValleyState>(
        () => ({ progress, dispatch, place, setPlace, nearby, setNearby, dialogue, say, endDialogue, card, openCard, closeCard, trial, openTrial, closeTrial, fight, openFight, closeFight, beatenGlitches, tangle, openTangle, closeTangle, test, openTest, closeTest, ending, openEnding, closeEnding }),
        [progress, place, setPlace, nearby, setNearby, dialogue, say, endDialogue, card, openCard, closeCard, trial, openTrial, closeTrial, fight, openFight, closeFight, beatenGlitches, tangle, openTangle, closeTangle, test, openTest, closeTest, ending, openEnding, closeEnding],
    )
    return <ValleyContext.Provider value={value}>{children}</ValleyContext.Provider>
}
