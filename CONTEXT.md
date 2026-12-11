# mine-codecraft — domain glossary

A browser 3D game. Players climb a Tower whose floors are built out of computing history. Each floor has its own setting, henchmen and boss, all beaten with real CS. Players meet and battle the other players on the same floor. The theme is inspired by tower-climbing anime (Tower of God and similar): floors, tests, ranks, team roles and perks. It borrows no names, characters or terms from any franchise.

Use these words in code, issues, commits and docs. If you need a concept that isn't here, add it here first.

## People

| Term | Meaning | Avoid |
|---|---|---|
| **Climber** | A signed-in player. Has a profile, avatar, Role, Rank and Level. | user (fine in auth code only), hero |
| **Opponent** | The other Climber in a Duel. | enemy (reserved for the Tower's monsters and Lords) |
| **Guest** | A Climber who hasn't signed in. Their name and Look live in their browser and are sent when joining. Everything works except anything that needs to be saved (Rank, XP). | anonymous |
| **Locker** | The character editor shown before entering the Base (and from "Edit character"): outfit slots, build, stance and Paint on a rotating stage. | creator, wardrobe |
| **Look** | How a Climber's avatar appears: colours, parts (hair, headwear, eyes, top, bottoms, shoes), build, stance and Paint. Edited in the Locker; Cosmetics extend it later. | skin (means the skin colour only), outfit |

## Places

| Term | Meaning |
|---|---|
| **Tower** | The whole game world, as a fiction. Climbers climb it floor by floor. |
| **Floor** | One level of the Tower, and its own world. Built from a **Setting**, **Henchmen**, a **Boss**, a **Floor Hall** and a **Floor Exam** ([design](docs/design/GAME_DESIGN.md)). Your **current floor** decides which Hall you can enter. |
| **Setting** | A floor's place, story and mood: the 3D environment you walk through. |
| **Approach** | The solo route through a floor's Setting, past its Henchmen, to its Boss. |
| **Floor Hall** | A floor's shared space, holding every Climber whose current floor it is. Quests, Stations, Duels and chat happen here. Floor 1's Hall is **the Clearing** (it was the Testing Hall on the parked Babbage floor). |
| **Hall Instance** | One running copy of a Floor Hall: up to ~50 Climbers (code: today `BaseRoom`, becoming `FloorRoom` in M4). |
| **Station** | A fixed place in a Floor Hall (a terminal or arena pad) that you walk up to. It starts a Trial or a Duel queue. |
| **Base** | *Old name* (M0–M2) for the shared hub, which is now Floor 1's Testing Hall. Still the name in code until M4 renames it. |

## Activities

| Term | Meaning |
|---|---|
| **Challenge** | One unit of content: a single question or problem. It has a **Format**, a **Topic**, a **Difficulty** (1–5) and server-side answers. |
| **Format** | The kind of Challenge. Built today: **Code** (write a function, graded against hidden cases), **Fix** (given buggy code, make it pass), **Predict** (read a snippet and type its exact output), **Quiz** (multiple choice). Planned hands-on families: **Trace**, **Order**, **Build**, **Machine**, **Route**, **Investigate**, **Tune**, **Decode** ([CHALLENGES](docs/design/CHALLENGES.md)). Real code (Code, Fix) is for advanced and optional Tasks. |
| **Artifact** | Something a Climber built (a circuit, a program) that becomes a part they can use on later floors. Re-tested wherever it's reused; a stock part is always available. |
| **Language** | `python` or `javascript`. Applies to Code, Fix and Predict. Quiz is language-agnostic. |
| **Topic** | A CS area tag: `arrays`, `strings`, `hashing`, `recursion`, `graphs`, `big-o`, `sql`, `networking`… Drives Mastery. |
| **Duel** | A PvP battle between two Climbers: **best of 3 Rounds**. |
| **Round** | One segment of a Duel, played on one Format with its own clock. The first correct answer (or the higher score for Quiz) wins the Round. |
| **Stake Duel** | An opt-in Duel where both players stake something. It no longer risks your floor; what it risks is to be redesigned ([ADR-0014](docs/adr/0014-tech-lords-and-floor-types.md)). |
| **Move** | The blow your Climber lands when a Task passes: a punch, kick or push, or a combo finisher for Code. Presentation only. Against an Examiner it hits their guard, never their body. |
| **Counter** | The hit you take when a Task fails or times out: knockback and −1 Integrity. |
| **Henchman boss** | A named figure ending a wing or section (e.g. Menabrea on Floor 2): two or three Tasks with Integrity checkpoints, but no phases. |
| **Objection Journal** | The Climber's record of the Tower's question, *can a machine originate anything?*. Each floor's Examiner adds a page ([ADR-0013](docs/adr/0013-the-towers-story.md)). |
| **Pioneer Codex** | The Climber's book of computing pioneers. Meeting one (as an Examiner, henchman boss or NPC) unlocks their page: who they were and what they built. |
| **Songcloud** | A Climber's winning melody from Floor 2's Compose phase, left drifting over the islands for later Climbers to find and hear. |
| **Ranked** | A Duel mode that changes Rank. **Perks are disabled.** Started only from the queue. |
| **Casual** | A Duel mode with Perks enabled and no Rank change. Walk-up challenges default to Casual. |
| **Task** | A Challenge placed in the world: what a Henchman is, and what each Boss phase is made of. |
| **Henchman** | A small enemy on a floor's Approach. Beating it means passing one Task (e.g. the Moth: a Fix Task). |
| **Boss** | A floor's signature fight: 2–4 phases, each a Task or a short run of them. Beaten once, it stays beaten. |
| **Examiner** | A Boss who is a real historical computing pioneer (Floor 1: Babbage; Floor 2: Lovelace). Portrayed as demanding and fair, never mocked ([ADR-0010](docs/adr/0010-historical-figures-as-examiners.md)). |
| **Integrity** | A Climber's hit points during an Approach or Boss fight. A wrong answer or timeout costs 1. At 0 you retry from the last checkpoint. |
| **Floor Exam** | The Trial in a Floor Hall that climbs you to the next floor. On a Dominion it is **the Lord's Test**; on a Ruin, the restored floor; on a Haven, graduation. |
| **Trial** | A single-player run against Challenges: Station practice, a Floor Exam, or a Standing Exam. |
| **the Guide** | The Tower's guide: explains each mechanic in a line or two, floor after floor. An original character whose **name and design are still to come** (the owner will design it). For now it is a small glowing voxel cube with on-screen lines. |
| **Submission** | One graded attempt at a Challenge: the source or answer, the result, and timing. Always graded by the server. |

## Progression

| Term | Meaning |
|---|---|
| **Rank** | Ranked skill rating (Glicko-2). Used for queue matchmaking and leaderboards. |
| **Service** | Where you stay after failing a Lord's Test: you do the Lord's work (Tasks from the topics you missed) until you may retake it. Replaces the Fall ([ADR-0014](docs/adr/0014-tech-lords-and-floor-types.md)). |
| ~~Strike~~, ~~Fall~~ | *Retired* with ADR-0011. Nobody falls a floor. |
| **XP / Level** | Earned from every Duel and Trial. Levels unlock Perk points and cosmetics. |
| **Mastery** | Per-Topic progress, so Climbers can see what they're good at. |
| **Role** | The Climber's class, picked once and changeable later. Each Role has a **Perk Tree**. Working set: **Debugger**, **Speedster**, **Architect**, **Scout**. |
| **Perk** | An anime-style ability unlocked in a Perk Tree. It has limited **Charges** per Duel and only works in Casual Duels and Trials. The server applies every Perk effect. |
| **Cosmetic** | An avatar part, colour, aura, title or victory animation. No gameplay effect. Earned in v1, designed so it could be sold later. |
| **Title** | A Cosmetic shown under your name, e.g. *"Engine Breaker"*. |

## Floor 1: First Light

| Term | Meaning |
|---|---|
| **First Light** | Floor 1 (working name): an open valley that teaches computing concepts with no code ([design](docs/design/floors/01-first-light.md), [ADR-0015](docs/adr/0015-floor-1-first-light-and-bright.md)). |
| **Bright** | Floor 1's keeper and the Climber's guide: he got stuck at the gate, you free it together, then he gives his own Test. A real person who agreed to appear. |
| **The Tangle** | The creature of disorder choking Floor 1's gate; weakened by putting the valley in order, then beaten with Bright at the gate by undoing its three **knots** (road, record, seal). |
| **Knot** | One of the Tangle's three parts at the gate: a short run of puzzles from the valley's places. Once undone, it stays undone. |
| **Bright's Test** | Floor 1's Lord's Test: nine harder tasks, one from every place in the valley, no hints, taken with Bright at the foot of the Clearing's stair. Fail it and the places you slipped on become your **Service**. |
| **Glitch** | A small creature broken loose from the Tangle, roaming Floor 1's paths; beaten with a short card-bot puzzle once the place that teaches its weakness is in order. Five kinds: **Skitterstep**, **Forkfang**, **Loopling**, **Flickerwisp**, **Jumbleback**. |
| **Spark** | One of three tries in a Glitch fight; a miss costs one, and losing all three lets the Glitch get away. |
| **Card bot** | Floor 1's lantern-bot, programmed with cards (step, turn, if, repeat): the Machine family for beginners. |
| **The Clearing** | Floor 1's Hall: the lobby and checkpoint beyond the gate. Once the gate is open you come back here, and the stair at its back leads up. |
| **Checkpoint** | Where a Climber comes back to on joining or after a fall: the Waking Glade, then the Clearing once the gate is open. |
| **Standing** | What a Climber's nameplate says in a Hall: passed the floor's Lord's Test, in Service, or nothing yet. |
| **The seal** | The light filling the arch at the top of the Clearing's stair: shut until you pass Bright's Test. Climbing past it ends Floor 1. |

## The Lords

| Term | Meaning |
|---|---|
| **Tech Lord** | The ruler of a floor. Climbed the Tower through history; can be good or bad. Historical pioneers (dead 70+ years) are Lords by name, as Examiners; Lords of living or recent eras are **archetypes**: original characters embodying an era's idea, never a real person, company or trademark ([ADR-0014](docs/adr/0014-tech-lords-and-floor-types.md)). |
| **Tech Gods** | The highest Lords, who control the systems everyone depends on. As a group: **the Overstack** (working name). |
| **Dominion** | A floor its Lord still rules. You pass the Lord's Test to climb, or stay in their Service. |
| **Ruin** | A floor whose Lord fell, beaten by Lords above, leaving it broken. You restore it and save its people. |
| **Haven** | A floor held by a good Lord or mentor, where you train and earn tools for the floors above. |
| **Lord's Test** | A Dominion's Floor Exam: pass and climb, fail and serve. |
| ~~Meta Legion~~, ~~Zark~~, ~~Meta Spire~~ | *Retired* with ADR-0007. The top belongs to the Overstack. |
