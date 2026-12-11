import { useEffect, useRef, useState } from "react"
import { FIRST_LIGHT_ZONES, GLITCHES, PLAYABLE_ZONES, TANGLE_KNOTS, knotKey, testReady, valleyXp, zoneOpen, type ValleyProgress, type ZoneDef } from "@mcc/shared"
import GlitchFight from "../cardbot/GlitchFight"
import BrightsTest from "../cardbot/BrightsTest"
import TangleFight from "../cardbot/TangleFight"
import ZoneTrial from "../cardbot/ZoneTrial"
import { isTyping } from "../chat/typing"
import { isMuted, onMutedChange, setMuted, sfx, startWind, stopWind, unlockAudioOnGesture } from "../audio/sfx"
import { useValley, type ValleyTarget } from "./ValleyContext"
import { BRIGHT_CALL, FIRST_MEETING, FLOOR_END, GATE_AGAIN, GATE_NOT_YET, GATE_READY, STAIR_SEALED, TEST_AGAIN, TEST_FIRST, brightAgain, glitchNotYet, type Line } from "./bright"

// First Light's HUD: where you are and what to do next, Bright's dialogue,
// the pad cards (name, idea, time, XP, open or locked) and Bright's notes.

const CALL_MS = 7000

function objective(p: ValleyProgress, place: string): string | null {
    if (!p.heardBright) return null // you wake knowing nothing
    if (!p.metBright) return "Follow the lanterns to the voice"
    if (p.finishedAt) return "Floor 1 done · Floor 2 is coming"
    if (p.testPassed) return place === "The Clearing" ? "You passed Bright's Test · climb the stair" : "You passed Bright's Test · climb the stair in the Clearing"
    if (p.service.length) return `Bright's Service · practise at ${p.service.map(zoneName).join(", ")}`
    if (p.gateOpen) return place === "The Clearing" ? "Bright's Test: talk to Bright by the stair" : p.testAttempts ? "Find Bright in the Clearing" : "Go through the gate and find Bright"
    const n = FIRST_LIGHT_ZONES.length
    if (p.cleared.length < n) return `Put the valley in order · ${p.cleared.length}/${n} places`
    const undone = TANGLE_KNOTS.filter((k) => p.solved.includes(knotKey(k.id))).length
    if (undone) return `Untangle the Tangle with Bright · ${undone}/${TANGLE_KNOTS.length} knots`
    return place === "The Gate" ? "Face the Tangle with Bright" : "Meet Bright at the gate"
}

const valleyInOrder = (p: ValleyProgress) => p.cleared.length >= FIRST_LIGHT_ZONES.length
const zoneName = (id: ZoneDef["id"]) => FIRST_LIGHT_ZONES.find((z) => z.id === id)!.name

function prompt(t: ValleyTarget, metBright: boolean): string {
    if (t.kind === "bright") return metBright ? "talk to Bright" : "talk to the stranger"
    if (t.kind === "gate") return "face the Tangle"
    if (t.kind === "stair") return "touch the seal"
    if (t.kind === "glitch") return `fight the ${GLITCHES.find((g) => g.id === t.id)!.name}`
    return `look at ${FIRST_LIGHT_ZONES.find((z) => z.id === t.id)!.name}`
}

export default function ValleyHud() {
    const v = useValley()
    const { progress, place, nearby, dialogue, card, trial, fight, tangle, test, ending } = v
    const [step, setStep] = useState(0)
    const [journal, setJournal] = useState(false)
    const [call, setCall] = useState(false)
    // what happens when the conversation on screen ends
    const after = useRef<(() => void) | null>(null)

    // Bright's call, once, when it first happens.
    const called = useRef(progress.heardBright)
    useEffect(() => {
        if (!progress.heardBright || called.current) return
        called.current = true
        const show = setTimeout(() => setCall(true), 0)
        const hide = setTimeout(() => setCall(false), CALL_MS)
        return () => {
            clearTimeout(show)
            clearTimeout(hide)
        }
    }, [progress.heardBright])

    const start = (lines: Line[], then: (() => void) | null = null) => {
        after.current = then
        setStep(0)
        sfx("talk")
        v.say(lines)
    }
    const advance = () => {
        if (!dialogue) return
        if (step + 1 < dialogue.length) {
            sfx("talk")
            return setStep(step + 1)
        }
        v.endDialogue()
        const then = after.current
        after.current = null
        then?.()
    }

    // E talks, looks, advances; Esc closes; J toggles Bright's notes.
    const latest = useRef({ advance, nearby, dialogue, card, start, trial, fight, tangle, test, ending })
    useEffect(() => {
        latest.current = { advance, nearby, dialogue, card, start, trial, fight, tangle, test, ending }
    })
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (isTyping() || e.repeat) return
            const s = latest.current
            if (s.trial || s.fight || s.tangle || s.test) return // the challenge has the keyboard
            if (s.ending) {
                if (e.code === "Escape" || e.code === "Enter") v.closeEnding()
                return
            }
            if (e.code === "KeyE") {
                if (s.dialogue) return s.advance()
                if (s.card) {
                    if (s.card.kind === "pad" && playable(v.progress, s.card.id)) return v.openTrial(s.card.id)
                    return v.closeCard()
                }
                const t = s.nearby
                if (!t) return
                if (t.kind === "bright") {
                    if (testReady(v.progress)) s.start(v.progress.testAttempts ? TEST_AGAIN : TEST_FIRST, v.openTest)
                    else if (v.progress.metBright) s.start(brightAgain(v.progress))
                    else s.start(FIRST_MEETING, () => v.dispatch({ type: "metBright" }))
                } else if (t.kind === "stair") s.start(STAIR_SEALED)
                else if (t.kind === "gate") {
                    if (!valleyInOrder(v.progress)) s.start(GATE_NOT_YET)
                    else {
                        const begun = TANGLE_KNOTS.some((k) => v.progress.solved.includes(knotKey(k.id)))
                        s.start(begun ? GATE_AGAIN : GATE_READY, v.openTangle)
                    }
                }
                else if (t.kind === "glitch") {
                    const g = GLITCHES.find((x) => x.id === t.id)!
                    if (g.levels.length && v.progress.cleared.includes(g.weakness)) v.openFight(g.id)
                    else s.start(glitchNotYet(g))
                }
                else v.openCard(t)
            } else if (e.code === "Escape") {
                if (s.dialogue) v.endDialogue()
                if (s.card) v.closeCard()
                setJournal(false)
            } else if (e.code === "KeyJ" && v.progress.metBright) setJournal((j) => !j)
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [v])

    const goal = objective(progress, place)
    const padZone = nearby?.kind === "pad" ? FIRST_LIGHT_ZONES.find((z) => z.id === nearby.id)! : null
    const cardZone = card?.kind === "pad" ? FIRST_LIGHT_ZONES.find((z) => z.id === card.id)! : null

    return (
        <>
            <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 text-center font-mono text-white">
                <div className="text-[11px] uppercase tracking-[0.3em] text-amber-200/80">Floor 1 · {place}</div>
                {goal && <div className="mt-1 rounded bg-black/55 px-3 py-1.5 text-sm">{goal}</div>}
                {progress.metBright && <div className="mt-1 text-[10px] text-white/50">J · Bright's notes</div>}
            </div>

            {call && !progress.metBright && !dialogue && (
                <div className="pointer-events-none absolute bottom-24 left-1/2 w-[min(42rem,calc(100vw-2rem))] -translate-x-1/2">
                    <Speech speaker="A voice in the trees" text={BRIGHT_CALL} />
                </div>
            )}

            {nearby && !dialogue && !card && (
                <div className="pointer-events-none absolute bottom-28 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-4 py-2 font-mono text-sm text-white ring-1 ring-amber-300/60">
                    <kbd className="mr-2 rounded bg-amber-300 px-1.5 font-bold text-slate-900">E</kbd>
                    {prompt(nearby, progress.metBright)}
                </div>
            )}
            {padZone && !dialogue && !card && <PadCard zone={padZone} progress={progress} compact />}

            {dialogue && (
                <button onClick={advance} className="absolute bottom-24 left-1/2 w-[min(42rem,calc(100vw-2rem))] -translate-x-1/2 text-left">
                    <Speech speaker={dialogue[step].speaker} text={dialogue[step].text} more={step + 1 < dialogue.length} />
                </button>
            )}

            {cardZone && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 p-4" onClick={v.closeCard}>
                    <div onClick={(e) => e.stopPropagation()}>
                        <PadCard zone={cardZone} progress={progress} />
                    </div>
                </div>
            )}

            <SoundToggle />

            {journal && <Journal progress={progress} onClose={() => setJournal(false)} />}

            {trial && <ZoneTrial zone={trial} onClose={v.closeTrial} />}
            {fight && <GlitchFight id={fight} />}
            {tangle && <TangleFight />}
            {test && <BrightsTest />}
            {ending && <FloorEnd progress={progress} onClose={v.closeEnding} />}
        </>
    )
}

/** A place you can play now: its challenge exists and it's open (or already done, for a replay). */
const playable = (p: ValleyProgress, id: ZoneDef["id"]) => PLAYABLE_ZONES.includes(id) && (zoneOpen(p, id) || p.cleared.includes(id))

function Speech({ speaker, text, more = false }: { speaker: string; text: string; more?: boolean }) {
    return (
        <div className="rounded-lg bg-slate-950/85 px-4 py-3 text-sm text-slate-100 ring-1 ring-amber-200/40">
            <span className="mr-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-300">{speaker}</span>
            {text}
            {more && <span className="ml-2 font-mono text-[10px] text-white/40">E ▸</span>}
        </div>
    )
}

/** A pad's card, styled after the map tooltips in the owner's reference: name, idea, time, XP, status. */
function PadCard({ zone, progress, compact = false }: { zone: ZoneDef; progress: ValleyProgress; compact?: boolean }) {
    const cleared = progress.cleared.includes(zone.id)
    const open = zoneOpen(progress, zone.id)
    const missing = zone.needs.filter((n) => !progress.cleared.includes(n)).map((n) => FIRST_LIGHT_ZONES.find((z) => z.id === n)!.name)
    const ready = PLAYABLE_ZONES.includes(zone.id)
    const status = progress.service.includes(zone.id)
        ? "Bright's Service · practise here · E to play"
        : cleared
          ? ready ? "In order ✓ · E to play again" : "In order ✓"
          : !progress.metBright
            ? "Locked · talk to the stranger at the camp first"
            : !open
              ? `Locked · put ${missing.join(" and ")} in order first`
              : ready
                ? compact ? "Open · E to look" : "Open · press E to begin"
                : "Coming soon · this place's challenge arrives in a later build"
    return (
        <div
            className={`${compact ? "pointer-events-none absolute bottom-40 left-1/2 -translate-x-1/2" : ""} w-72 rounded-xl bg-slate-900/95 p-4 text-slate-100 shadow-xl ring-1 ring-white/10`}
        >
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">Floor 1 · First Light</div>
            <div className="mt-1 text-lg font-bold leading-tight">{zone.name}</div>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full px-2 py-0.5 ring-1 ring-white/20">{zone.concept}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5">~{zone.minutes} min</span>
                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-semibold text-amber-300">+{zone.xp} XP</span>
            </div>
            {!compact && <p className="mt-3 text-sm text-slate-300">{zone.blurb}</p>}
            <div className={`mt-3 text-xs ${cleared ? "text-amber-300" : open ? "text-teal-300" : "text-slate-400"}`}>{status}</div>
            {!compact && (
                <div className="mt-3 text-right font-mono text-[10px] text-white/40">{playable(progress, zone.id) ? "E to begin · Esc to close" : "E or Esc to close"}</div>
            )}
        </div>
    )
}

/** Bright's notes: every place in the valley and where you stand with it. */
function Journal({ progress, onClose }: { progress: ValleyProgress; onClose: () => void }) {
    return (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
            <div onClick={(e) => e.stopPropagation()} className="w-[min(36rem,100%)] rounded-xl bg-[#f3ead7] p-5 text-[#3b2a20] shadow-2xl">
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#8a6b4a]">Bright's notes</div>
                <h2 className="mt-1 text-xl font-bold">Put the valley in order</h2>
                <p className="mt-1 text-sm">Every place we fix weakens the Tangle at the gate. Start anywhere a pad glows.</p>
                <ul className="mt-4 divide-y divide-[#3b2a20]/10">
                    {FIRST_LIGHT_ZONES.map((z) => {
                        const cleared = progress.cleared.includes(z.id)
                        const seen = progress.visited.includes(z.id)
                        const serve = progress.service.includes(z.id)
                        return (
                            <li key={z.id} className="flex items-baseline gap-3 py-1.5 text-sm">
                                <span className="w-5">{cleared ? "✓" : seen ? "•" : "○"}</span>
                                <span className="flex-1 font-semibold">{z.name}</span>
                                <span className="text-xs text-[#8a6b4a]">{serve ? "⚑ practise here" : z.concept}</span>
                            </li>
                        )
                    })}
                </ul>
                <div className="mt-4 text-right font-mono text-[10px] text-[#8a6b4a]">J or Esc to close</div>
            </div>
        </div>
    )
}

/** "3 h 20 min", "2 days": how long since you first woke, rounded for a person. */
function since(ms: number): string {
    const min = Math.max(1, Math.round(ms / 60000))
    if (min < 60) return `${min} min`
    const h = Math.floor(min / 60)
    if (h < 48) return `${h} h ${min % 60} min`
    return `${Math.round(h / 24)} days`
}

/** The end of Floor 1: you climbed the stair with Bright's Test passed. */
function FloorEnd({ progress, onClose }: { progress: ValleyProgress; onClose: () => void }) {
    const [step, setStep] = useState(0)
    const took = progress.startedAt && progress.finishedAt > progress.startedAt ? since(progress.finishedAt - progress.startedAt) : null
    const stats: [string, string][] = [
        ["Places in order", `${progress.cleared.length}/${FIRST_LIGHT_ZONES.length}`],
        ["XP", String(valleyXp(progress))],
        ["Bright's Test", progress.testAttempts === 1 ? "first try" : `passed on try ${progress.testAttempts}`],
    ]
    if (took) stats.push(["Since you woke", took])
    const line = FLOOR_END[step]
    const next = () => (step + 1 < FLOOR_END.length ? setStep(step + 1) : onClose())
    const nextRef = useRef(next)
    useEffect(() => {
        nextRef.current = next
    })
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.code === "KeyE" && !e.repeat) nextRef.current()
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])
    return (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
            <div className="max-h-full w-[min(40rem,100%)] overflow-y-auto rounded-2xl bg-slate-950/95 p-6 text-slate-100 shadow-2xl ring-1 ring-amber-300/40">
                <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-amber-300/80">Floor 1 · First Light</div>
                <h2 className="mt-1 text-3xl font-black tracking-tight text-amber-200">Floor cleared</h2>
                <p className="mt-1 text-sm text-slate-300">You put the valley in order, undid the Tangle and passed Bright's Test.</p>

                <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {stats.map(([k, val]) => (
                        <div key={k} className="rounded-lg bg-white/5 px-3 py-2">
                            <dt className="text-[10px] uppercase tracking-wider text-slate-400">{k}</dt>
                            <dd className="text-base font-bold">{val}</dd>
                        </div>
                    ))}
                </dl>

                <div className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">What you know now</div>
                <ul className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
                    {FIRST_LIGHT_ZONES.map((z) => (
                        <li key={z.id} className="flex gap-2">
                            <span className="text-amber-300">✓</span>
                            <span>
                                <span className="font-semibold">{z.name}:</span> <span className="text-slate-300">{z.concept}</span>
                            </span>
                        </li>
                    ))}
                </ul>

                <button onClick={next} className="mt-5 block w-full text-left">
                    <Speech speaker={line.speaker} text={line.text} more={step + 1 < FLOOR_END.length} />
                </button>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-slate-400">Floor 2 is being built. Your place in the Clearing is saved.</span>
                    <button onClick={onClose} className="rounded-lg bg-amber-300 px-4 py-2 text-sm font-bold text-slate-900 hover:bg-amber-200">
                        Back to the Clearing
                    </button>
                </div>
            </div>
        </div>
    )
}

/** The speaker button (and M): mutes everything, remembered in this browser. Also runs the valley's wind. */
function SoundToggle() {
    const [muted, setMutedState] = useState(isMuted)
    useEffect(() => {
        unlockAudioOnGesture()
        // the wind starts with the first click or key press (browsers block audio before one)
        const begin = () => startWind()
        window.addEventListener("pointerdown", begin, { once: true })
        window.addEventListener("keydown", begin, { once: true })
        const off = onMutedChange(setMutedState)
        const onKey = (e: KeyboardEvent) => {
            if (e.code === "KeyM" && !e.repeat && !isTyping()) setMuted(!isMuted())
        }
        window.addEventListener("keydown", onKey)
        return () => {
            off()
            window.removeEventListener("pointerdown", begin)
            window.removeEventListener("keydown", begin)
            window.removeEventListener("keydown", onKey)
            stopWind()
        }
    }, [])
    return (
        <button
            onClick={() => setMuted(!muted)}
            title={muted ? "Sound off (M)" : "Sound on (M)"}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            className="absolute left-36 top-3 rounded bg-black/50 px-3 py-2 font-mono text-xs text-white hover:bg-black/70"
        >
            {muted ? "🔇 sound off" : "🔊 sound"}
        </button>
    )
}
