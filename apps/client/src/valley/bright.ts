import { DEFAULT_LOOK, FIRST_LIGHT_ZONES, type GlitchDef, type Look, type ValleyProgress } from "@mcc/shared"

// Bright: Floor 1's keeper and the Climber's guide (ADR-0015). A real person
// who agreed to appear; these lines are written for the game and are not his
// views. Warm, funny, honest about having been stuck, never makes you feel slow.

export interface Line {
    speaker: string
    text: string
}

/**
 * Placeholder look until his voxel likeness is built from photos he approves
 * (Floor 1 doc, section 8).
 */
export const BRIGHT_LOOK: Look = {
    ...DEFAULT_LOOK,
    body: "#d9822b",
    skin: "#8d5524",
    accent: "#1b1b1f",
    hair: "buzz",
    top: "hoodie",
    bottomsColor: "#3a4a5a",
    shoes: "boots",
    shoesColor: "#2b2016",
    idle: "pockets",
}

const B = (text: string): Line => ({ speaker: "Bright", text })
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`)

/** Shouted from the camp once you've wandered a bit (shown on screen, not a conversation). */
export const BRIGHT_CALL = "Hey! Over here! Follow the lanterns!"

export const FIRST_MEETING: Line[] = [
    B("Ha! Another one. Welcome to the bottom of the Tower. I'm Bright."),
    B("Don't worry about not knowing anything. Nobody does on their first day. I sure didn't."),
    B("I climbed this far a long time ago, then got stuck at the gate up north. See that knot of purple wire? That's the Tangle."),
    B("It feeds on mess: jammed mills, lost books, logs piled up in the river. It beat me when I tried to get through on my own."),
    B("But the two of us? We can put this valley in order. Every place we fix, the Tangle gets weaker."),
    B("There are nine places, and each one has an idea about how computers think. Walk onto a glowing pad to see what's there. Press J any time for my notes."),
    B("Go on. I'll be right here if you need me."),
]

/** What Bright says when you talk to him again. */
export function brightAgain(p: ValleyProgress): Line[] {
    const done = p.cleared.length
    if (p.testPassed && !p.finishedAt)
        return [
            B("Look at you. Passed my Test, first one I've given in years."),
            B("The seal's open: go on, climb the stair behind me and have a look."),
        ]
    if (p.testPassed)
        return [
            B("Floor 2 isn't open yet, mind: the builders are still up there. I'll shout the moment it is."),
            B("Stay a while, meet people. The Clearing's the place for it. And if anyone new turns up looking lost, send them my way."),
        ]
    if (p.gateOpen && p.service.length) {
        const places = p.service.map((z) => FIRST_LIGHT_ZONES.find((x) => x.id === z)!.name)
        return [
            B(`You're in my Service for now. Nothing shameful about it: I was in it for years.`),
            B(`Go and help out at ${list(places)}. Play any challenge there, and come back when you're done. Your notes (J) mark where.`),
        ]
    }
    if (done === 0 && p.visited.length === 0)
        return [B("Start anywhere a pad glows. The Lantern Road's a good first stop: follow the path west from here.")]
    if (done === 0)
        return [B("Found a few places already? Good. The Lantern Road's the one to start with: the Forking Woods and the Mill build on what you learn there.")]
    if (done < FIRST_LIGHT_ZONES.length) return [B(`${done} of ${FIRST_LIGHT_ZONES.length} places in order. I can hear the Tangle creaking from here. Keep going.`)]
    return [
        B("All nine! Listen to it creak. It's never been this weak."),
        B("I'm right here with you. When you're ready, walk up to the Tangle and we'll take it apart, one knot at a time."),
    ]
}

/** Bright, when you try a Glitch you can't beat yet. */
export function glitchNotYet(g: GlitchDef): Line[] {
    const place = FIRST_LIGHT_ZONES.find((z) => z.id === g.weakness)!.name
    return [B(`Whoa, careful: that's a ${g.name}. ${g.flavor}`), B(`You'll know how to beat it once ${place} is in order. Come back then.`)]
}

/** In the Clearing, the first time: Bright's Test. */
export const TEST_FIRST: Line[] = [
    B("We actually did it. Years I've been looking at that thing."),
    B("Now, before I send anyone up that stair, I ask them one thing from every place in the valley. Nine tasks, a bit harder than before."),
    B("No hints from me this time. You can slip four times; a fifth and we stop for today, and you help me out in the valley for a bit. Ready?"),
]

/** In the Clearing, after Service: a retake. */
export const TEST_AGAIN: Line[] = [
    B("Practised? Good. I'll know if you didn't."),
    B("Same deal, different tasks: nine of them, no hints, five slips. Ready?"),
]

/** At the gate with the valley in order, before the fight. */
export const GATE_READY: Line[] = [
    B("Here we go. Look at it: three knots holding the gate shut. Roads, records and seals."),
    B("Every knot is made of something we fixed in the valley. You know all of this already."),
    B("Get one wrong and it'll hit back. Get knocked down and we start that knot again, never the whole thing. I'll be calling out what I see."),
]

/** At the gate, coming back after stepping away mid-fight. */
export const GATE_AGAIN: Line[] = [B("Back for more? Good. It hasn't grown back the knots we undid.")]

export const GATE_NOT_YET: Line[] = [
    B("That's the Tangle. Don't touch it yet: it's still too strong."),
    B("Put the valley in order first. Every place we fix, it loosens a little."),
]

/** Climbing the stair before you've passed the Test. */
export const STAIR_SEALED: Line[] = [
    { speaker: "The seal", text: "The arch is filled with cold blue light. It doesn't move when you push it." },
    B("Ha, not yet! That seal opens for people who've passed my Test. Come and talk to me first."),
]

/** At the top of the stair, with the Test passed: the end of Floor 1. */
export const FLOOR_END: Line[] = [
    B("Remember waking up in that glade, not knowing a thing? Look at you now."),
    B("Up there it gets stranger: older machines, harder knots, and people who don't joke as much as I do. You're ready for it."),
    B("The builders are still finishing Floor 2. Until it opens, the Clearing is home, and I'll be right here."),
]
