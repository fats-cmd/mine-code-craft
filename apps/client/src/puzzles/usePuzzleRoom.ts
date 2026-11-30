import { useCallback, useEffect, useRef, useState } from "react"
import { Client, type Room } from "@colyseus/sdk"
import { PUZZLE_ROOM, PuzzleMsg, type PuzzleRoomVerdict } from "@mcc/shared"
import { SERVER_URL } from "../net/serverUrl"

export type PuzzleStatus = "connecting" | "ready" | "offline"

/** Opens a PuzzleRoom for one level. `submit` resolves with the server's verdict. */
export function usePuzzleRoom(level: string, name: string) {
    const [status, setStatus] = useState<PuzzleStatus>("connecting")
    const room = useRef<Room | null>(null)
    const pending = useRef<((v: PuzzleRoomVerdict) => void) | null>(null)

    useEffect(() => {
        let cancelled = false
        let joined: Room | null = null
        new Client(SERVER_URL)
            .create(PUZZLE_ROOM, { level, name })
            .then((r) => {
                if (cancelled) return void r.leave()
                joined = r
                room.current = r
                setStatus("ready")
                r.onMessage(PuzzleMsg.verdict, (v: PuzzleRoomVerdict) => {
                    pending.current?.(v)
                    pending.current = null
                })
                r.onLeave(() => !cancelled && setStatus("offline"))
            })
            .catch(() => !cancelled && setStatus("offline"))
        return () => {
            cancelled = true
            room.current = null
            void joined?.leave()
        }
    }, [level, name])

    const submit = useCallback((answer: unknown): Promise<PuzzleRoomVerdict> => {
        const r = room.current
        if (!r) return Promise.resolve({ kind: "rejected", reason: "the game server is offline, so this can't be checked yet" })
        return new Promise((resolve) => {
            pending.current = resolve
            r.send(PuzzleMsg.submit, { answer })
        })
    }, [])

    return { status, submit }
}
