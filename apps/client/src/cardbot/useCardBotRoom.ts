import { useCallback, useEffect, useRef, useState } from "react"
import { Client, type Room } from "@colyseus/sdk"
import { CARDBOT_ROOM, CardBotMsg, type Card, type CardBotVerdict } from "@mcc/shared"
import { SERVER_URL } from "../net/serverUrl"

export type CardBotStatus = "connecting" | "ready" | "offline"

/** Opens a CardBotRoom for one level. `submit` resolves with the server's verdict. */
export function useCardBotRoom(level: string, name: string) {
    const [status, setStatus] = useState<CardBotStatus>("connecting")
    const room = useRef<Room | null>(null)
    const pending = useRef<((v: CardBotVerdict) => void) | null>(null)

    useEffect(() => {
        let cancelled = false
        let joined: Room | null = null
        new Client(SERVER_URL)
            .create(CARDBOT_ROOM, { level, name })
            .then((r) => {
                if (cancelled) return void r.leave()
                joined = r
                room.current = r
                setStatus("ready")
                r.onMessage(CardBotMsg.verdict, (v: CardBotVerdict) => {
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

    const submit = useCallback((cards: Card[]): Promise<CardBotVerdict> => {
        const r = room.current
        if (!r) return Promise.resolve({ kind: "rejected", reason: "the game server is offline, so this can't be checked yet" })
        return new Promise((resolve) => {
            pending.current = resolve
            r.send(CardBotMsg.submit, { cards })
        })
    }, [])

    return { status, submit }
}
