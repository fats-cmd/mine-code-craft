import { useEffect, useState } from "react"
import { button, useControls } from "leva"
import { BRIGHT_CAMP, BRIGHT_IN_CLEARING, FIRST_LIGHT_GATE, FIRST_LIGHT_ZONES, GLITCHES, SPAWN, VALLEY_PRESETS, type ValleyPreset } from "@mcc/shared"
import type { V3 } from "../floor/layout"
import { useFloor } from "../floor/FloorContext"
import { useValley } from "./ValleyContext"

/**
 * ?debug only: jump around the valley and fake progress, so a place can be
 * checked without walking there. Online, the server must run with
 * --dev-teleport (npm run dev does) or it will correct you back.
 */
const ferry = FIRST_LIGHT_ZONES.find((z) => z.id === "ferry-stones")!.pad

/** Where each preset leaves you standing. */
const PRESET_SPOT: Record<NonNullable<ValleyPreset["at"]>, V3> = {
    camp: [BRIGHT_CAMP[0] + 2, 2, BRIGHT_CAMP[1] + 3],
    gate: [FIRST_LIGHT_GATE[0], 2, FIRST_LIGHT_GATE[1] + 5],
    "clearing-bright": [BRIGHT_IN_CLEARING[0] - 2, 2, BRIGHT_IN_CLEARING[1] + 2],
    stair: [0, 2, -187],
    "ferry-stones": [ferry[0], 2, ferry[1] + 1.5],
}

export default function ValleyDevControls() {
    const { teleportRef } = useFloor()
    const { dispatch } = useValley()
    // Jump to any point in the floor: sets progress and moves you there.
    useControls(
        "Floor 1 · jump to",
        () =>
            Object.fromEntries(
                VALLEY_PRESETS.map((p) => [
                    p.name,
                    button(() => {
                        dispatch({ type: "load", progress: p.progress() })
                        if (p.at) teleportRef.current = PRESET_SPOT[p.at]
                    }),
                ]),
            ),
        { collapsed: true },
    )
    useControls(
        "Floor 1",
        () => ({
            "→ the Waking Glade": button(() => (teleportRef.current = [SPAWN.x, 2, SPAWN.z])),
            "→ Bright's camp": button(() => (teleportRef.current = [BRIGHT_CAMP[0] + 2, 2, BRIGHT_CAMP[1] + 3])),
            ...Object.fromEntries(
                FIRST_LIGHT_ZONES.map((z) => [`→ ${z.name}`, button(() => (teleportRef.current = [z.pad[0], 2, z.pad[1] + 1.5]))]),
            ),
            // to one end of each Glitch's patrol: it comes to you
            ...Object.fromEntries(
                GLITCHES.map((g) => [`→ ${g.name} (${g.id})`, button(() => (teleportRef.current = [g.patrol[0][0] + 1.5, 2, g.patrol[0][1] + 1.5]))]),
            ),
            "→ the gate": button(() => (teleportRef.current = [FIRST_LIGHT_GATE[0], 2, FIRST_LIGHT_GATE[1] + 5])),
            "→ the Clearing": button(() => (teleportRef.current = [0, 2, -180])),
            "→ Bright in the Clearing": button(() => (teleportRef.current = [BRIGHT_IN_CLEARING[0] - 2, 2, BRIGHT_IN_CLEARING[1] + 2])),
            "→ the foot of the stair": button(() => (teleportRef.current = [0, 2, -187])),
            "meet Bright": button(() => dispatch({ type: "metBright" })),
            "clear all places": button(() => FIRST_LIGHT_ZONES.forEach((z) => dispatch({ type: "clear", id: z.id }))),
            "open the gate": button(() => dispatch({ type: "openGate" })),
            "pass Bright's Test": button(() => dispatch({ type: "testResult", passed: true, slipped: [] })),
            "reset progress": button(() => dispatch({ type: "reset" })),
        }),
        { collapsed: true },
    )
    return null
}

/** ?debug only: live position and place name, handy when placing greybox pieces. */
export function ValleyDevPosition() {
    const { playerPosRef } = useFloor()
    const { place } = useValley()
    const [text, setText] = useState("")
    useEffect(() => {
        const id = setInterval(() => {
            const p = playerPosRef.current
            if (p) setText(`x ${p.x.toFixed(1)}  y ${p.y.toFixed(1)}  z ${p.z.toFixed(1)}`)
        }, 200)
        return () => clearInterval(id)
    }, [playerPosRef])
    return (
        <div data-testid="dev-position" className="pointer-events-none absolute left-3 top-14 rounded bg-black/60 px-2 py-1 font-mono text-[11px] text-lime-300">
            {text} · {place}
        </div>
    )
}
