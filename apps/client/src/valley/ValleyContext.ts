import { createContext, useContext, type Dispatch } from "react"
import type { ValleyAction, ValleyProgress, ZoneId } from "@mcc/shared"
import type { Line } from "./bright"

/** What E would interact with right now. */
export type ValleyTarget = { kind: "bright" } | { kind: "pad"; id: ZoneId } | { kind: "gate" } | { kind: "glitch"; id: string } | { kind: "stair" }

export interface ValleyState {
    progress: ValleyProgress
    dispatch: Dispatch<ValleyAction>
    /** Where the Climber is, for the HUD ("The Lantern Road", "The Valley"). */
    place: string
    setPlace: (place: string) => void
    nearby: ValleyTarget | null
    setNearby: (t: ValleyTarget | null) => void
    /** The conversation on screen, if any. While open, the avatar doesn't move. */
    dialogue: Line[] | null
    say: (lines: Line[]) => void
    endDialogue: () => void
    /** A pad's or the gate's card, if open. */
    card: ValleyTarget | null
    openCard: (t: ValleyTarget) => void
    closeCard: () => void
    /** The place whose challenge is open, if any. */
    trial: ZoneId | null
    openTrial: (z: ZoneId) => void
    closeTrial: () => void
    /** The Glitch you're fighting, if any. */
    fight: string | null
    openFight: (id: string) => void
    /** End the fight; a beaten Glitch is gone until you come back to the valley. */
    closeFight: (beaten: boolean) => void
    beatenGlitches: string[]
    /** Whether the fight with the Tangle at the gate is open. */
    tangle: boolean
    openTangle: () => void
    /** End the Tangle fight; won opens the gate. */
    closeTangle: (won: boolean) => void
    /** Whether Bright's Test is open. */
    test: boolean
    openTest: () => void
    closeTest: () => void
    /** Whether the floor's ending (you climbed the stair) is on screen. */
    ending: boolean
    openEnding: () => void
    closeEnding: () => void
}

export const ValleyContext = createContext<ValleyState | null>(null)

export function useValley(): ValleyState {
    const v = useContext(ValleyContext)
    if (!v) throw new Error("useValley must be used inside <ValleyProvider>")
    return v
}

export const sameTarget = (a: ValleyTarget | null, b: ValleyTarget | null) =>
    a === b || (!!a && !!b && a.kind === b.kind && (!("id" in a) || a.id === (b as typeof a).id))
