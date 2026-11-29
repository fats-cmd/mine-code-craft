# Game design

What the game *is*, as opposed to how it's built ([`../ARCHITECTURE.md`](../ARCHITECTURE.md)). Terms are defined in [`../../CONTEXT.md`](../../CONTEXT.md). This is a living document: we design a floor, build it, play it, and come back here.

---

## Why this game exists

In the owner's words:

> Technology is amazing, from the internet to airplanes, and the part that fascinates me most is computers: how rocks and electricity do maths, display pixels and send information. This story shows how we went from bare metal and electricity to predictive, non-deterministic models shaping the world, and the gods who control those systems. Everything you need to know awaits you at the top.
>
> In the era of AI, developers have lost the will, and building feels like something only a few can do. The feeling of crafting is going. Now that software is easier to make, this game should bring back the fun of taking on a challenge, not just for the fun of it but for the love of the game. You'd learn to code too.

The Tower takes its world-building from the manhwa *Tower of God* (challenges shape character), using only generic genre ideas and none of its names (ADR-0014).

## The pitch

You are a **Climber** at the bottom of the **Tower**, a world built out of the history and ideas of computer science. Every floor is its own place, with its own story, its own **Boss** and its own **Tasks**. You beat them with what you build and understand: wiring gates, tracing machines, routing packets, finding the fault, and later writing real code. Never with reflexes.

**The Tower is ruled by Tech Lords.** They climbed it through history, floor by floor, and they can be good or bad. Some still rule their floors and test everyone who wants to pass. Some fell, and left their floors in ruins. Some help Climbers grow. At the top are the Tech Gods, who control the systems everyone else depends on.

**The aim:** teach computer science the way it actually grew, from the first engines to the AI era. Each floor is a moment in that story, and climbing the Tower *is* learning it.

You only ever share a floor with the people who are on it *right now*. Fast climbers race ahead. Someone stuck on Floor 3 for three months will meet every newcomer who arrives there. And the Tower pushes back: **fail a Lord's Test and you stay on the floor, in their Service,** until you can pass it.

## The thread: Lovelace's Objection

The Tower has one question running through it, asked by Ada Lovelace in 1843: *"The Analytical Engine has no pretensions whatever to originate any thing. It can do whatever we know how to order it to perform."* Can a machine create?

- **Floor 1:** you chase Ada and beat Babbage. Machines follow procedures.
- **Floor 2:** Ada's floor. She asks the question, and wins the argument for now: your composing program "only did what you ordered".
- **Floor 3:** Alan Turing, whose 1950 paper answers "Lady Lovelace's Objection" by name. A machine that *learns* can surprise its maker.
- **Floors above:** search, data, learning, neural networks and generative AI each add evidence.
- **The top:** the Climber finally answers the Objection themselves, against the Overstack (the Tech Gods), who want the answer to be "only if we own it". By 2026 the question has become *"did it originate, or did it just pass?"* (AI models have been caught editing tests to pass). So the last Examiner is an AI rival, and the Climber beats it by writing the hidden test that catches it passing for the wrong reason ([research](../research/reports/History%20of%20computing%20for%20the%20Tower.md)).

**The Objection Journal** records the thread: each floor's Examiner adds a page, with their answer in their own words. Decision record: [ADR-0013](../adr/0013-the-towers-story.md).

## The Pioneer Codex

The Tower is also a way to meet the people who built computing, AI and programming. Many players have never heard of most of them.

- **Every floor brings several pioneers,** not just its Examiner. They appear as henchman bosses (Menabrea and De Morgan on Floor 2), NPCs (Mary Somerville hosts Floor 2's Hall) and in Notes and Guide lines.
- **Meeting one unlocks their Codex page:** who they were, what they built, and the Task you solved about it. The Codex is browsable from the Hall.
- **As the game grows, so do the pioneers and the Tasks.** New challengers and Tasks are added floor by floor, always tied to a real contribution.
- ADR-0010 applies to everyone: named and drawn only if they died 70+ years ago; more recent pioneers appear as homage characters.

## Naming

Places, creatures and items get **their own names**, unique to the Tower: Shuttlecrest, Punchlings, Glassmimes, the Starloom. Never generic umbrella terms like "the algorithm wing", "Echoes" or "the Observatory". Generic words only describe ("Shuttlecrest, the algorithm wing"). Real people and historical artefacts (Note G, the Difference Engine) keep their real names.

## Tech Lords and the three kinds of floor

Decision record: [ADR-0014](../adr/0014-tech-lords-and-floor-types.md).

| Type | Who holds it | What you do | The gate up | If you fail |
|---|---|---|---|---|
| **Dominion** | A ruling Lord, good or bad | Beat the henchmen and the boss, then pass **the Lord's Test** | The Lord's Test (the Floor Exam) | You stay in the Lord's **Service** until you can retake it |
| **Ruin** | Nobody: its Lord fell, beaten by Lords above, and left it broken | **Restore** it: repair its systems, save its people | The floor running again | Nothing is lost; it stays broken until you fix it |
| **Haven** | A good Lord or mentor | **Train**: solve problems, earn tools and skills | The mentor's graduation Trial | Practice; no stakes |

**Who the Lords are:**
- **Historical pioneers** (dead 70+ years) are Lords by name, as Examiners: fair and proud, never villains (ADR-0010). Babbage, Ada and Turing hold floors (their placement is open, ADR-0015).
- **A real living person** may appear by name and likeness only with their written permission: **Bright**, the owner's colleague, keeps Floor 1 (ADR-0015).
- **Lords from living or recent eras are archetypes.** Each embodies an era's idea, not a person. Players recognise the era; no real name (or near-miss), likeness, company, trademark or logo is used, and nobody real is accused of anything. A lawyer reviews every Lord before launch.

**Examples** (working names; floor numbers open):
- **A Dominion: the Endless Feed.** Its Lord, **the Gazelord**, rules a city of mirrors where everyone is shown whatever keeps them looking, and his followers, **the Scrollbound**, never look up. His Test: see how the feed decides what you see, and break its loop. Fail and you serve him, moderating the Feed.
- **A Ruin: Hollowcrest.** Its Lord, **the Founder**, built a gleaming lab whose machines were faked. The Lords above exposed her and left the floor in ruins, with its people still relying on machines that never worked. You find which machines are real, fix what can be fixed, and get the people what they need. It teaches verification: tests, evidence, results that pass for the wrong reason.
- **A Haven: the Open Stacks.** A library-workshop whose Lord gives every tool away. You train here, and the tools you earn are needed above.

**At the top:** the Tech Gods, **the Overstack** (working name). The Meta Legion and Zark are retired (ADR-0014).

**A mystery to keep:** the Tower itself may be a computer. Never confirm it early.

## Pillars

Every feature gets checked against these. If it serves none of them, it waits.

1. **Every fight is real CS.** Bosses, henchmen and duels are won by solving actual problems. Never by grinding, never by paying.
2. **Each floor is a world.** A floor is a destination with a setting, a story and a boss you remember, not a level number.
3. **Your floor is your crowd.** Presence is floor-scoped, so the people you see are your peers. That's where rivalries, help and social pressure come from.
4. **The climb has stakes.** A Lord's Test can keep you on a floor, in their Service. Service has to feel fair and useful, because otherwise people quit.
5. **Craft it yourself.** Climbers build things that work: circuits, machines, programs. What you build on one floor is a tool on the next (Artifacts).
6. **Failure is information.** Every failure shows what went wrong and what to try, and leaves something permanent: a Codex line, a Journal page, a better idea of the next phase.

---

## Anatomy of a floor

Every floor is built from the same parts, so each new one is mostly content: a setting, art and challenges.

```
┌──────────────────────── FLOOR n ─────────────────────────┐
│                                                          │
│  SETTING      a themed 3D place, with story and NPCs     │
│     │                                                    │
│     ▼                                                    │
│  APPROACH     solo: walk through the setting,            │
│     │         fight HENCHMEN (one Task each)             │
│     ▼                                                    │
│  BOSS         solo: multi-phase fight, one Task per hit  │
│     │         beaten once, stays beaten                  │
│     ▼                                                    │
│  FLOOR HALL   shared: everyone currently on Floor n      │
│     │         quests, stations, duels, chat              │
│     ▼                                                    │
│  FLOOR EXAM   the gate to Floor n+1                      │
└──────────────────────────────────────────────────────────┘
```

| Part | What it is | Multiplayer? |
|---|---|---|
| **Setting** | The floor's place and story: environment, mood, music, NPCs, lore you pick up as you walk. | Solo during the Approach, shared in the Hall |
| **Henchmen** | Small encounters on the way to the boss. Each henchman *is* a Task: one Challenge, themed to the setting (a cog that jams, a moth in the circuit). | Solo |
| **Boss** | The floor's signature fight. Two to four phases, each a Task or a short sequence of Tasks. The Climber has **Integrity** (hit points): wrong answers and timeouts cost Integrity. Beat the boss once and it stays beaten. | Solo (co-op raids are a later idea) |
| **Floor Hall** | The floor's shared space. You see every Climber whose current floor is this one, split into Hall Instances of ~50. | Shared |
| **Quests** | Hall objectives: solve stations, help others, and **challenge real players**. | Mixed |
| **Floor Exam** | The gate up: **the Lord's Test** on a Dominion, the restored floor on a Ruin, graduation on a Haven. A short, harder Trial; pass it to climb. | Solo |

**Tasks are Challenges.** A Task is a Challenge placed in the world. Today's Formats are Code, Fix, Predict and Quiz; the hands-on families (Build, Trace, Machine, Order, Route, Investigate, Tune, Decode) come next, and most Tasks will be those. Real code is for advanced and optional Tasks. Design: [CHALLENGES](CHALLENGES.md). The challenge engine (M3) runs them all, so a boss is a sequence of Challenges plus presentation.

**Henchman bosses** sit between the two: a named figure at the end of a wing or section, with two or three Tasks and Integrity checkpoints like a boss, but no phases or title card. Example: Menabrea on Floor 2.

## Moves and Counters: what a pass looks like

Fights are won by solving, and they should *look* like fights. A Task result plays out as combat:

| Result | What happens |
|---|---|
| **Pass** | Your Climber lands a **Move**: a punch, kick or push (chosen by Format, e.g. Quiz = jab, Predict = kick, Fix = push, Code = a combo finisher). The henchman staggers or the boss's guard cracks. A boss's last phase ends on a finisher. |
| **Wrong answer or timeout** | The enemy lands a **Counter** on you: you're knocked back and lose 1 Integrity. |

- **Everywhere:** henchmen, bosses and **Duels**. In a Duel, the Round winner's Climber lands a Move on the opponent's avatar. It's visual only; the score is the Round result.
- **Examiners keep their dignity.** Moves hit an Examiner's **guard** (an aura or shield of their work: Babbage's gears, Ada's woven threads), never a body blow. They're tested, not beaten up ([ADR-0010](../adr/0010-historical-figures-as-examiners.md)).
- **Presentation only.** Moves never change grading, timers or rewards. Players who prefer a calm screen can turn them down in settings.

## The core loop

```
     arrive on floor ──► Approach + Boss (solo, once)
                                   │
                                   ▼
            ┌──────────────► Floor Hall ◄──────────────┐
            │          meet · quest · duel             │
            │                     │                    │
     serve the Lord        the Lord's Test        climb a floor
  (practice what you missed)      │                (new Setting)
            │                     ▼                    │
            └──────────── pass? ──┴─── yes ─────────────┘
```

## Floor-scoped presence

- Your **current floor** is a number on your profile. The only Floor Hall you can enter is the one for your current floor.
- The Approach and Boss on each floor are solo, so newcomers aren't rushed or spoiled. Everyone meets in the Hall.
- Veterans who stay on a floor see everyone who arrives after them, and newcomers see who's been stuck there. That's intended: it gives you mentors, rivals and something to prove.
- The Hall shows each Climber's floor history on their nameplate: *"Floor 3 · 41 days"*.

## Challenging real players

Hall quests and Stations lead to **Duels** (best of three Rounds, see Architecture §5) against Climbers on your floor. Three kinds:

| Kind | Stakes | How it starts |
|---|---|---|
| **Casual Duel** | None. Perks on. | Walk up and challenge, or a Station |
| **Ranked Duel** | Rank (Glicko-2). Perks off. | Queue in the Hall |
| **Stake Duel** | *To redesign:* it no longer risks your floor (ADR-0014). Something you value but can't lose for good, e.g. a Lord's favour or a cosmetic. | Quest-driven, opt-in, both players must accept |

## Serving a Lord

On a Dominion, failing the Lord's Test keeps you on the floor in the Lord's **Service** ([ADR-0014](../adr/0014-tech-lords-and-floor-types.md)). This replaces falling a floor ([ADR-0011](../adr/0011-the-fall.md), superseded).

- **Service is the Lord's work:** Tasks drawn from the topics you missed, set in the Lord's world (Babbage has you crank tables at the Engine; the Gazelord has you moderate his Feed).
- **Earn enough and you may retake the Test.** How much is a number to tune by playing.
- **It is never a dead end.** A cruel Lord's Service is still fair practice, and the Hall stays open to you.
- **Bosses stay beaten.**

**Open questions:** How much Service before a retake? Does Service show on your nameplate (*"In Babbage's Service"*) or stay private? (The research suggests keeping failure quiet.) What should a Stake Duel risk now?

## Tone

- **Bosses look the part.** Every boss and henchman boss is a hand-made MagicaVoxel model that looks good and authentic, built from public-domain portraits for historical figures. Code-built figures are placeholders only.
- **Respectful towards history.** Historical computing pioneers appear as **Examiners**: proud, demanding and fair. When you beat them they acknowledge you; they are never mocked. Only figures who died 70+ years ago appear by name ([ADR-0010](../adr/0010-historical-figures-as-examiners.md)).
- **Archetypes for modern Lords.** Satire of modern tech lives in the ideas (attention, vaporware, walled gardens), never in real people, companies or trademarks (ADR-0014).
- **Anime energy.** Boss intros, phase transitions, title cards, aura effects. The game should feel *mad*: big moments, big sound, big text.
- **Teach while fighting.** Every boss's Tasks are about *their* contribution to computing, so you learn the history by beating it.

## Planned floors (sketch)

Floor 1 is designed in detail; Babbage's and Ada's floors are designed but **parked** (ADR-0015), and where they go is open. Each later floor gets its own doc before it's built. This order follows [the computing-history research](../research/reports/History%20of%20computing%20for%20the%20Tower.md), where each era fixed the previous era's failure. Floor 1 teaches the concepts first, with no history and no code; pre-Babbage history appears there only as optional Codex secrets. Floor numbers past 3, and where the archetype floors (the Endless Feed, Hollowcrest, the Open Stacks) go, are not decided.

| Floor | Working name | Type and Lord | Real span and topic |
|---|---|---|---|
| 1 | **First Light** ([doc](floors/01-first-light.md)) | Haven: **Bright**, its keeper, stuck at the gate until you free it together; then his Test | Computing concepts, no code: algorithms, bits, decisions, loops, memory, sorting, searching, stacks, queues, maps |
| *parked* | The Testing Floor ([doc](floors/01-testing-floor.md)) | Dominion: Charles Babbage | Prehistory–1871: mechanical calculation, finite differences, the Store and the Mill |
| *parked* | Poetical Science ([doc](floors/02-poetical-science.md)) | Dominion: Ada Lovelace | 1840–1843: Note G, general-purpose computing, Lovelace's Objection |
| 3 | The Codebreakers' Hut (working) | Dominion: Alan Turing | 1847–1936: Boole, Frege, Hollerith, Hilbert, the Turing machine; his 1950 reply to Ada as a flash-forward |
| 4 | *to name* | Homage Lords | 1937–1946, wings in any order (they were secret and simultaneous): Shannon's relays, Zuse, Colossus, the Mark I and the moth, ENIAC |
| 5 | *to name* | Homage Lord | 1945–1950: the stored program (EDVAC, the Manchester Baby, EDSAC) |
| 6–9 | *to name* | Homage Lords | Transistors and chips; compilers and languages; the first AI spring and winter; time-sharing, Unix and C |
| 10–13 | *to name* | Homage and archetype Lords | Networks and the internet; the PC, databases and public-key crypto; learning machines; the Web and open source |
| 14 | *to name* | Homage Lord | Search vs learning: Deep Blue beside deep learning and AlphaGo |
| top | The Overstack's floor | The Tech Gods; the last Examiner is an AI rival | 2017–today: Transformers, chat models, agents, and the final answer to the Objection |

Floors 3+ are sketches to show where this goes, not commitments.
