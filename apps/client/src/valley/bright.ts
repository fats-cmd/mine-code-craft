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
    if (p.gateOpen)
        return [
            B("We actually did it. Years I've been looking at that thing."),
            B("Go and see the Clearing: everyone who's made it this far meets there."),
            B("Before you climb any higher, though, I'll want to see what you've learned. My own Test. I'm still writing it, so enjoy the view for now."),
        ]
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
