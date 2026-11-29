# 0015 — Floor 1 is an open-world concept floor kept by Bright; Babbage and Ada are parked

**Status:** accepted · 2026-11-29 · amends [ADR-0010](0010-historical-figures-as-examiners.md) and [ADR-0013](0013-the-towers-story.md)

## Context
The owner played Floor 1 (Babbage's Timeline Walk and Engine Room) and found that it works technically but is "not beginner friendly in the slightest". It asks for Python before it has taught anything. He wants the first floor to be perfect before anything else: an open world that introduces computing and programming as concepts, with no code.

He also wants a colleague, **Bright**, to be the floor's guide and keeper. Bright is a living person who has agreed to appear by name and likeness. ADR-0010 only allowed real people who died 70+ years ago.

## Decision
- **Floor 1 is redesigned as "First Light"** (working name): a large open valley where a complete beginner learns algorithms, bits, decisions, loops, memory, sorting, searching, stacks, queues and maps, hands-on, with no code. Design: [floors/01-first-light.md](../design/floors/01-first-light.md).
- **It is a Haven** (ADR-0014) kept by **Bright**. He guides you, he is stuck because the Tangle beat him at the gate, you free the gate together, and then he gives you his own Test. Fail it and you stay in his Service until you're ready.
- **The Hall is the Clearing:** the lobby and checkpoint behind the gate.
- **Babbage's and Ada's floors are parked.** Their designs ([01-testing-floor.md](../design/floors/01-testing-floor.md), [02-poetical-science.md](../design/floors/02-poetical-science.md)) and code stay in the repo, unused, until the owner decides where they go. ADR-0013's thread (Lovelace's Objection) stays the Tower's long story.
- **A living person may appear by name and likeness only with their written permission** (an exception to ADR-0010's 70-year rule). The owner holds that permission; it is not stored in the repo. If permission is withdrawn, the character is renamed and redesigned. Their in-game lines are written for the game and never presented as their real views.

## Consequences
- The current Floor 1 code (Timeline Walk, Engine Room, Babbage's phases) stops being the default floor once the valley is playable. The fight engine, TrialRoom, challenge content and the Hall carry over.
- **New work:** an open-world valley, Bright (NPC, dialogue, guiding), the card bot simulator (the Machine family), the zone toys (lamps, logs, shelves, plates, queues), Glitches, the Tangle fight and Bright's Test.
- The ROADMAP's M4 (the Testing Floor, v0.1) is replanned around First Light.
- What Floor 2 is now is open.
