// First Light's sound, synthesized with Web Audio: no files to load, nothing
// to license. A stand-in until the art and sound pass picks a real palette
// (Floor 1 doc, build plan step 6). Every sound is a few oscillators or a
// burst of noise through an envelope.
//
// Browsers only start audio after a click or key press, so the context is
// made on the first one. Muting (M, or the speaker button) is remembered.

const KEY = "mcc.sound.v1"

export type Sfx = "pass" | "miss" | "knot" | "won" | "gate" | "down" | "fanfare" | "fail" | "talk"

let ctx: AudioContext | null = null
let master: GainNode | null = null
let wind: AudioBufferSourceNode | null = null
let windGain: GainNode | null = null
let muted = readMuted()
const listeners = new Set<(muted: boolean) => void>()

function readMuted(): boolean {
    try {
        return localStorage.getItem(KEY) === "off"
    } catch {
        return false
    }
}

/** Make (or wake) the audio context. Safe to call often; only works after a user gesture. */
function audio(): AudioContext | null {
    if (typeof window === "undefined" || !("AudioContext" in window)) return null
    if (!ctx) {
        try {
            ctx = new AudioContext()
        } catch {
            return null
        }
        master = ctx.createGain()
        master.gain.value = muted ? 0 : 0.5
        master.connect(ctx.destination)
    }
    if (ctx.state === "suspended") void ctx.resume()
    return ctx
}

/** Call once at start-up: the first click or key press unlocks audio. */
export function unlockAudioOnGesture() {
    const unlock = () => {
        audio()
        window.removeEventListener("pointerdown", unlock)
        window.removeEventListener("keydown", unlock)
    }
    window.addEventListener("pointerdown", unlock)
    window.addEventListener("keydown", unlock)
}

export const isMuted = () => muted

export function setMuted(m: boolean) {
    muted = m
    try {
        localStorage.setItem(KEY, m ? "off" : "on")
    } catch {
        // storage unavailable: the choice lasts for this visit
    }
    if (ctx && master) master.gain.setTargetAtTime(m ? 0 : 0.5, ctx.currentTime, 0.05)
    listeners.forEach((l) => l(m))
}

export function onMutedChange(l: (muted: boolean) => void) {
    listeners.add(l)
    return () => void listeners.delete(l)
}

/** One note: an oscillator with a quick attack and an exponential tail. */
function note(c: AudioContext, freq: number, at: number, len: number, type: OscillatorType = "sine", vol = 0.25) {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, at)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vol, at + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    o.connect(g).connect(master!)
    o.start(at)
    o.stop(at + len + 0.05)
}

/** A glide from one pitch to another. */
function glide(c: AudioContext, from: number, to: number, at: number, len: number, type: OscillatorType = "triangle", vol = 0.2) {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.setValueAtTime(from, at)
    o.frequency.exponentialRampToValueAtTime(to, at + len)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vol, at + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    o.connect(g).connect(master!)
    o.start(at)
    o.stop(at + len + 0.05)
}

let noiseBuffer: AudioBuffer | null = null
function noise(c: AudioContext): AudioBuffer {
    if (noiseBuffer && noiseBuffer.sampleRate === c.sampleRate) return noiseBuffer
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const d = b.getChannelData(0)
    // Brown noise: soft and low, like wind rather than hiss.
    let last = 0
    for (let i = 0; i < d.length; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
        d[i] = last * 3.5
    }
    return (noiseBuffer = b)
}

/** A short filtered burst: thuds and whooshes. */
function burst(c: AudioContext, at: number, len: number, freq: number, vol = 0.5) {
    const s = c.createBufferSource()
    s.buffer = noise(c)
    const f = c.createBiquadFilter()
    f.type = "lowpass"
    f.frequency.setValueAtTime(freq, at)
    const g = c.createGain()
    g.gain.setValueAtTime(vol, at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    s.connect(f).connect(g).connect(master!)
    s.start(at)
    s.stop(at + len + 0.05)
}

// Pitches (Hz) of a C major pentatonic, so anything played together sounds friendly.
const C5 = 523.25
const D5 = 587.33
const E5 = 659.25
const G5 = 783.99
const A5 = 880
const C6 = 1046.5

/** Play a sound. Does nothing when muted or before the first click. */
export function sfx(name: Sfx) {
    if (muted) return
    const c = audio()
    if (!c || !master) return
    const t = c.currentTime + 0.01
    switch (name) {
        case "pass": // a bright two-note chime
            note(c, E5, t, 0.35)
            note(c, A5, t + 0.09, 0.5)
            break
        case "miss": // a soft low bump: wrong, but not scolding
            glide(c, 220, 150, t, 0.22, "triangle", 0.18)
            burst(c, t, 0.12, 400, 0.25)
            break
        case "knot": // a knot comes undone: a rising run
            ;[C5, E5, G5, C6].forEach((f, i) => note(c, f, t + i * 0.07, 0.4, "triangle", 0.18))
            break
        case "won": // a Glitch beaten
            ;[G5, C6].forEach((f, i) => note(c, f, t + i * 0.1, 0.5, "triangle", 0.2))
            break
        case "gate": // the Tangle unravels: a long falling whoosh and a shimmer
            burst(c, t, 2.2, 900, 0.35)
            glide(c, 600, 90, t, 2.2, "sawtooth", 0.06)
            ;[C6, A5, G5, E5, D5, C5].forEach((f, i) => note(c, f, t + 0.6 + i * 0.16, 0.9, "sine", 0.12))
            break
        case "down": // knocked down
            glide(c, 330, 82, t, 0.6, "sawtooth", 0.1)
            burst(c, t, 0.35, 300, 0.4)
            break
        case "fail": // the Test ends: a gentle falling pair, not a buzzer
            note(c, G5 / 2, t, 0.6, "triangle", 0.18)
            note(c, E5 / 2, t + 0.25, 0.9, "triangle", 0.18)
            break
        case "fanfare": // Test passed, floor done
            ;[C5, E5, G5].forEach((f, i) => note(c, f, t + i * 0.12, 0.5, "triangle", 0.2))
            ;[C5, E5, G5, C6].forEach((f) => note(c, f, t + 0.42, 1.6, "sine", 0.12))
            break
        case "talk": // a tiny tick as a line of dialogue appears
            note(c, A5 * 1.5, t, 0.05, "square", 0.03)
            break
    }
}

/** The valley's wind: a quiet looping bed under everything, while in the world. */
export function startWind() {
    if (wind) return
    const c = audio()
    if (!c || !master) return
    const s = c.createBufferSource()
    s.buffer = noise(c)
    s.loop = true
    const f = c.createBiquadFilter()
    f.type = "lowpass"
    f.frequency.value = 500
    // a slow wobble on the filter, so it gusts
    const lfo = c.createOscillator()
    const depth = c.createGain()
    lfo.frequency.value = 0.07
    depth.gain.value = 220
    lfo.connect(depth).connect(f.frequency)
    windGain = c.createGain()
    windGain.gain.value = 0.0001
    windGain.gain.exponentialRampToValueAtTime(0.09, c.currentTime + 3)
    s.connect(f).connect(windGain).connect(master)
    s.start()
    lfo.start()
    wind = s
}

export function stopWind() {
    if (!ctx || !wind || !windGain) return
    const s = wind
    windGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4)
    setTimeout(() => s.stop(), 2000)
    wind = null
    windGain = null
}
