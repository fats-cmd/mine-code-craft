# Floor 1: First Light (working name)

> *You wake up at the foot of the Tower, knowing nothing.*

The first floor of the Tower, redesigned 2026-11-29 after the owner's playtest showed the old Floor 1 wasn't beginner friendly in the slightest. Decision record: [ADR-0015](../../adr/0015-floor-1-first-light-and-bright.md). The old Babbage floor is parked: [01-testing-floor.md](01-testing-floor.md).

**What it's for:** introduce a complete beginner to computing and programming **as concepts, with no code**: what an algorithm is, bits, decisions, loops, memory, sorting, searching, stacks, queues and maps. Every idea is taught hands-on, and every idea is needed to leave.

**Type:** a **Haven** (ADR-0014). Its keeper is **Bright**, and its gate up is Bright's own Test.

**The owner's brief, in his words:** you're lost in a world, you know nothing, you run around. Then you get instructions to meet Bright, who guides you through the floor. You take on challenges that introduce you to computing, you defeat some stuff, and you use algorithms and data structures to achieve something. After you beat the floor, you see and interact with the other players: a lobby and a checkpoint.

---

## 1. The story

1. **Lost.** You wake in a clearing in a misty forest (**the Waking Glade**). No objective, no map; just a world to run around in. Lights in the trees and a worn path pull you along.
2. **Meet Bright.** A signpost, then a voice from a lantern-lit camp: *"Over here!"* **Bright** climbed this far long ago and got stuck at Floor 1's gate. He has lived in the valley ever since and knows every corner of it, but the gate needs things he can't do alone. He asks for your help and becomes your guide.
3. **The Tangle.** The gate is choked by **the Tangle**, a creature of knotted roads, jumbled records and jammed machines that grew around it and beat Bright when he tried to climb. The Tangle feeds on disorder: an unsorted river of logs, a library of lost books, a jammed bakery queue. Every zone you put in order weakens it.
4. **The valley.** Bright sends you around the valley (section 3). Each zone teaches one idea. Small **Glitches**, bits of the Tangle broken loose, roam the paths, and you beat them with what you've learned.
5. **The Gate.** With the valley in order, you and Bright face the Tangle together and untangle it (section 5).
6. **Bright's Test.** The gate opens, and Bright turns to you. He never meant to climb alone, but he won't send anyone up who isn't ready. His Test pulls everything together. Pass it and you climb. Fail it and you stay in his valley, helping him (Service, ADR-0014: practice in the zones you struggled with), until you're ready to try again.
7. **The Clearing.** Beyond the gate is **the Clearing**, Floor 1's Hall: a lobby and checkpoint where you see and meet every Climber who made it this far. Bright stays on here as a mentor.

**Bright's character:** warm, funny and honest about having been stuck; a bit of the senior dev who's seen it all. He explains in plain words and never makes you feel slow. When you fail, he's the one who tells you what went wrong and what to try. He is the Tower's first face, so his tone sets the game's.

## 2. The world

**A large open valley** (the owner chose the larger world: about 2–3 hours for a first-timer). Low-poly and voxel, with pine woods, a river, falls, a mill, a market town, a library and the gate.

- **Reference:** the owner's screenshot of a coding game's map (pine forest, a winding path, glowing round pads). Use it for the feel, not the layout: a path that winds through a forest, with challenge **pads** you walk onto. Each pad shows its name, rough time and XP, and whether it's locked. Do not copy it.
- **Roam freely.** After the Waking Glade and Bright's camp, every zone can be done in any order, like the shrines of Zelda's Great Plateau. Some later zones are gated by earlier ideas (the Lost Library needs sorting from the Log Jam).
- **The gate is always in view**, behind the Tangle, so you always know where you're heading.
- **Signs, not menus.** Objectives come from Bright and signposts. A journal (Bright's notes) lists what's open.
- **Secrets:** a few optional corners hold harder twists and Pioneer Codex pages: early computing history the Climber will meet on later floors (the abacus, the Jacquard loom, Babbage's Engine).

## 3. The zones

Each zone teaches one concept in the four-step pattern from the research: introduce it safely, develop it, twist it, then combine it with an earlier idea. No code. Most zones use one shared tool, the **card bot** (section 4).

| # | Zone | Concept | What you do |
|---|---|---|---|
| 0 | **The Waking Glade** | Moving, looking, talking | Run, jump and explore; find the path to Bright's camp |
| 1 | **The Lantern Road** | An **algorithm** is a list of steps, in order | Guide a little lantern-bot home along the road by laying arrow cards in order. Then a twist: a card sequence that walks it into the river. Find the wrong card (your first bug) |
| 2 | **Switchback Falls** | **Bits** and binary | Lamps on the sluice gates are on or off. Light the right ones to make the number the gate needs. Then read a number off the lamps |
| 3 | **The Forking Woods** | **Decisions** (if / else) | Travellers arrive at forks. Place rule signs ("if carrying fire, take the stone bridge; otherwise the ford") so everyone gets home safely. Then the bot gets an "if" card |
| 4 | **The Mill** | **Loops** | The bot must carry 40 sacks, but you only have 6 cards. Discover the "repeat" card. Then a twist: repeat *until* the store is full |
| 5 | **The Market** | **Variables** and memory | Stallholders keep counts in labelled boxes. Follow a day of trades and say what each box holds at closing (a first trace) |
| 6 | **The Log Jam** | **Sorting** | Swap logs in the river until they're in order. A counter shows your swaps; Bright shows a smarter way, and you race it |
| 7 | **The Lost Library** | **Searching** (and why sorted data matters) | Find one book among hundreds. Checking shelf by shelf is slow. Halving the shelves each time is fast, but only because the shelves are sorted: the Log Jam pays off |
| 8 | **The Bakery and the Quay** | **Stacks and queues** | Plates stack (last on, first off), and customers and boats queue (first in, first out). Serve everyone without breaking a plate or skipping a boat |
| 9 | **The Ferry Stones** | **Maps** (a first graph) | Islands joined by stepping stones. Find a route that gets the ferryman to every island, then the shortest one |

**Glitches** roam between zones: small creatures you beat with a 30-second mini-challenge from a zone you've cleared (sort three logs, light a number, fix one card). They're the floor's "defeat some stuff", and they double as practice spaced over time.

### The Glitches (built 2026-11-29)

Each Glitch is made of one kind of disorder, so how it looks hints at how to beat it. You can only fight one once the place that teaches its weakness is in order; before that, Bright warns you off. A fight is one short card-bot puzzle with three **sparks**: each miss lets the Glitch counter and costs a spark. Lose all three and it gets away; solve it and it's zapped. Zapped Glitches return the next time you come to the valley. See them all on the dev page `/bestiary`.

| Glitch | Made of | Looks like | Weakness | Fight |
|---|---|---|---|---|
| **Skitterstep** | steps in the wrong order | a cyan beetle with glitching pixels; its six legs never move together | the Lantern Road | order a few cards to get home |
| **Forkfang** | a decision made wrong | a coiled snake whose neck splits into two heads that always look opposite ways; the lying one has a magenta tell | the Forking Woods | a fork where the bot must check before it turns |
| **Loopling** | a loop that never ends | a gold ring rolling along, its mouth around its own tail | the Mill | seven steps with two cards, or "repeat until home" on a road that stretches |
| **Flickerwisp** | bits nobody can read | a pale moth whose four wing-lamps count up in binary, 0 to 15 | Switchback Falls | read the number on its wings, or flash one back |
| **Jumbleback** | data in no order | a red crab scuttling sideways under a shell of blocks in every height and colour, unsorted | the Log Jam | sort the blocks on its shell in two swaps |

**The Tangle** is a dark knot hanging in the gate with one watching eye that follows you as you come near. It has **nine tendrils, one per place**; every place you put in order tears one away, so you can watch it weaken as you go.

**Integrity** (5) only applies in Glitch fights, at the Gate and in Bright's Test. Inside a zone, retries are free and fast.

## 4. The card bot

One tool that teaches programming without code: a small lantern-bot you program with **cards**. It is the **Machine** family from [CHALLENGES](../CHALLENGES.md), built so a non-programmer can use it.

- **Cards:** step, turn left, turn right, pick up, put down; then **if** (a condition card), **repeat n**, **repeat until**.
- **You see it run,** step by step, and can pause, step and rewind. When it fails, it stops where it went wrong and Bright says why.
- **Graded on the server** by re-running your cards on the zone's hidden layouts, so a sequence that only works on the layout you see doesn't pass.
- **The same bot returns** at the Mill, the Forking Woods, the Gate and in Bright's Test, so what you learn builds up.

## 5. The Gate: untangling the Tangle

The Tangle's three knots each use ideas from the valley, and Bright fights beside you, calling out hints.

1. **The road knot:** the Tangle has twisted the roads into a maze. Map it (the Ferry Stones) and send the bot through with cards (Lantern Road, Forking Woods, the Mill).
2. **The record knot:** it has jumbled the valley's records. Sort them (Log Jam), then find the one that holds the gate's number (Lost Library), and set it on the lamps (Switchback Falls).
3. **The seal knot:** the gate is sealed with a stack of seals that must come off in the right order, while a queue of valley folk wait to pass (the Bakery and the Quay).

The Moves and Counters rules apply (GAME_DESIGN): passes land Moves on the Tangle, and fails take Counters. A knockout restarts the current knot, never the whole fight.

**As built (2026-11-30):**
- **Getting there:** once all nine places are in order, Bright leaves his camp and waits by the gate. Walk up to the Tangle and press E. Bright gives a short rallying talk, then the fight opens.
- **Integrity:** you have 5. A wrong answer is a Counter (−1 Integrity, and Bright calls out). At 0 you're thrown back and the current knot starts over with full Integrity. Integrity carries from knot to knot.
- **Knots stay undone:** each knot is saved when you finish it, so stepping away (Esc) mid-fight keeps them. You only redo the knot you were in.
- **The knots:**

  | Knot | Stages |
  |---|---|
  | The road knot | **Map the knot**: the quickest way through seven knotted crossroads (A to G). The quickest route has the most turns. **The twisting road**: a card-bot road in at most 8 cards. The server tries it on other twists of the road, so only a loop with decisions inside it gets through. |
  | The record knot | **Sort the records** (five, three swaps), then **find the gate's record**, number 13, on a sorted shelf in three looks. Then **set the number**: light 13 on five lamps. The record you find is the number you light. |
  | The seal knot | **Break the seals**: a stack of four seals that must come off in the lock's order. Then **let them through**: five valley folk queue and the gate lets three through. Who? |

- **When it's beaten:** the Tangle unravels in front of you (the eye spins shut and the tendrils sink), the gate's collider goes, and the way to the Clearing opens.
- **Bright's lines:** before the fight, when you come back to it, and after the gate opens are in `valley/bright.ts`. After the gate opens he tells you his Test is coming. That Test is the next build step.
- **Code:** the levels and knots are in `packages/shared/src/puzzles/levels.ts` (`TANGLE_PUZZLES`, `TANGLE_KNOTS`) and `cardbot/levels.ts` (`TANGLE_LEVELS`), with the road's hidden twists in `cardbot/hidden.ts`. The fight is `apps/client/src/cardbot/TangleFight.tsx`. Grading uses the same CardBotRoom and PuzzleRoom as the valley.
- **Known gap:** progress is kept in the browser, so opening the gate is not checked on the server yet. That comes with accounts (see section 7).

## 6. Bright's Test

Bright's own Lord's Test: a short mixed Trial across the floor's ideas, harder than the zones, with no hints. Pass it and he sends you up to the Clearing, and on to Floor 2. Fail it and you stay in his Service: he points you back to the zones you struggled with, as practice, until you may retake it.

**As built (2026-12-02):**
- **Where:** once the gate is open, Bright moves into the Clearing and waits at the foot of the stair. The Test gates the stair (the climb to Floor 2), not the Clearing.
  - **Why:** the Clearing is Floor 1's Hall, where every Climber still on Floor 1 meets, including those in Bright's Service. That matches the core loop in GAME_DESIGN, where the Hall is open and the Lord's Test is the way up. The text above ("sends you up to the Clearing") is the older wording; the owner can still choose otherwise.
- **The tasks:** nine, one from every place, in valley order. They are harder than the places (six lamps, two boxes with no spare, a river with no swap to spare, 63 shelves in six looks, any night in the woods, the mill stairs in five cards, a lake where the cheapest first crossing is a trap). There are **no hints**: Bright only steadies you.
- **Integrity:** you have 5, and a wrong answer costs 1. A card-bot Run that fails counts as an answer, but Step is free for tracing. Finish all nine with Integrity left and you pass.
- **Failing:** run out and the Test ends. Every place you slipped on goes into **Bright's Service**. The pad, the HUD objective and Bright's notes (J) mark those places. Passing any challenge in a marked place clears it there. When none are left, talk to Bright to retake.
- **Retakes:** each place has a second task where possible (all but the Forking Woods and the Mill, whose woods and stairs are checked on hidden layouts anyway), and retakes alternate between them.
- **Stepping out:** stepping out mid-Test (Esc) ends it. If you've slipped anywhere it counts as not passed, so you can't escape a bad run for free.
- **Passing:** you're free to climb. Floor 2 doesn't exist yet, so for now Bright says the builders are still up there, and the objective reads "Floor 2 is coming".
- **Code:**
  - **Shared:** `BRIGHTS_TEST`, `TEST_PUZZLES`, `TEST_INTEGRITY` and `testTasks` are in `puzzles/levels.ts`. `TEST_LEVELS` and `forkWoods` are in `cardbot/levels.ts`, with the eight other nights in `cardbot/hidden.ts`. The `testResult` and `serve` actions, `testReady` and `BRIGHT_IN_CLEARING` are in `floors/firstLight.ts`.
  - **Client:** `apps/client/src/cardbot/BrightsTest.tsx`.
  - **Grading:** the same CardBotRoom and PuzzleRoom as the valley.
- **Known gap:** like the rest of the valley, the result is kept in the browser and not checked on the server. It moves server-side with accounts (see section 7).

## 7. The Clearing (Floor 1's Hall)

Beyond the gate: a lantern-lit clearing at the foot of the Tower's next stair. **The lobby and checkpoint:** you see and meet every Climber whose current floor is 1, chat, and later duel and take on Hall quests. Bright is here as a mentor. Returning players spawn here.

**As built (2026-12-11):**
- **Checkpoint.** Once the gate is open, you start in the Clearing (between two lanterns, just inside the gate), and a fall brings you back there instead of the Glade. The client reads its saved progress before joining and asks for the `clearing` checkpoint. The server only ever moves a checkpoint forward within a visit.
  - **Code:** `Checkpoint`, `valleyCheckpoint` (`floors/firstLight.ts`); `CLEARING_SPAWN`, `checkpointSpawn`, `spawnPoint(u, checkpoint)` (`protocol.ts`). `BaseRoom` honours the join option and `Msg.respawn { checkpoint }`. On the client, `FloorProvider` holds `checkpointRef` and `ValleyProvider` moves it when the gate opens.
- **The lobby.** Other Climbers are seen only in the Clearing, as before. Their nameplates now show where they stand: **★ passed Bright's Test**, or **in Bright's Service**. That's `Standing` (`valleyStanding`), sent on joining and with `Msg.standing` when it changes; the server accepts only the known values.
- **The stair.** Four steps, a landing and an arch in the cliff, filled with a **seal**. It is cold blue until you pass Bright's Test, and touching it then gets a line from Bright. Once you've passed it glows gold; stepping onto the landing opens **the floor's ending**:
  - a "Floor cleared" card with places in order, XP, which try you passed the Test on, and the time since you first woke;
  - the nine ideas you now know, one per place;
  - Bright's farewell (three lines);
  - "Floor 2 is being built. Your place in the Clearing is saved."

  The first climb records `finishedAt`; the objective then reads "Floor 1 done · Floor 2 is coming". Going back up shows the card again.
- **Known gap, kept on purpose for v0.1:** progress, the checkpoint and the standing are all the guest's own browser state, so a player could fake them. Nothing in v0.1 ranks players, so cheating only spoils your own run. They move to the server with accounts (ARCHITECTURE §8): passes are already graded there, so the server can derive cleared places, the gate and the Test from its own records.

## 8. Bright in the game

- **He is a real person,** the owner's colleague, who agreed to appear by name and likeness. That needs his **written permission** for both, held by the owner. If he ever withdraws it, the character is renamed and redesigned (ADR-0015).
- **His look:** a voxel likeness built from reference photos he approves, in the Tower's style.
- **His lines** are written for the game; nothing is presented as his real views.

## 9. What changes in the code

Today's Floor 1 (the Babbage Timeline Walk and Engine Room) is parked. Its pieces carry over:
- The fight engine (Fight, TrialRoom, Moves and Counters, Integrity, checkpoints).
- Challenge content and the runners.
- Ada's NPC as the model for Bright's guide behaviour.
- The Hall (BaseRoom) as the Clearing.

New:
- **The valley:** terrain, the river and paths, the zones, and challenge pads.
- **Bright:** NPC, dialogue, guiding, a notes journal.
- **The card bot simulator:** shared, tested, server-graded.
- **The zone toys:** lamps, logs, shelves, plates and queues.
- **Glitches**, **the Tangle** fight, and Bright's Test.

## 10. Build plan (proposal)

1. **Greybox valley ✅:** terrain, paths, zone markers and pads, the gate in view, Bright as a placeholder NPC with dialogue. Walkable end to end, no challenges yet. Built 2026-11-29.
   - Code: `apps/client/src/valley/`, with layout and progress in `packages/shared/src/floors/firstLight.ts`.
   - The valley is 240 × 235 m. You wake at the south end, and the gate and the Clearing are at the north.
   - Bright's look is a placeholder Climber until his likeness is built. His lines are in `valley/bright.ts`.
2. **The card bot ✅:** simulator plus tests, then the Lantern Road, the Forking Woods and the Mill. Built 2026-11-29.
   - The simulator is `packages/shared/src/cardbot/` and the levels are in `levels.ts`.
   - **The places:**
     - **The Lantern Road** has four levels: first steps, the bend, the wrong card (a Fix), and the long road.
     - **The Forking Woods** has three: read the sign, water or road, two forks.
     - **The Mill** has three: three cards, four sacks, however many sacks.
   - **Hidden layouts** (`hidden.ts`, server only) are the other nights in the woods and the other harvests at the Mill. They make sure a program really decides or loops rather than fitting one picture.
   - **Grading:** `CardBotRoom` re-runs the cards on them. A miss reveals the layout it failed on and replays it, because that's a test case, not an answer.
   - **The editor:** click cards to lay them down. New blocks open so their cards go inside, with a "back out" button. Run animates; Step and Reset.
3. **Hands-on zones ✅:** Switchback Falls, the Market, the Log Jam, the Lost Library, the Bakery and the Quay, the Ferry Stones. Built 2026-11-29.
   - **Code:** the rules are `packages/shared/src/puzzles/` (`puzzles.ts` holds the rules and `grade()`, `levels.ts` the levels). The toys are in `apps/client/src/puzzles/`.
   - **Grading:** `PuzzleRoom` re-checks every answer with the same shared rules.

   | Place | Toy | Levels |
   |---|---|---|
   | Switchback Falls | sluice-gate lamps | on and off (values shown), twice as much (the doubling rule), read the gate, the high gate (19 with five lamps) |
   | The Market | labelled boxes and a day's steps | labelled boxes, a day of trades (running totals), swapping stalls (why a swap needs a spare box) |
   | The Log Jam | logs in the river you click to swap | three logs; fewest swaps (selection sort, at most 3); neighbours only (bubble sort) |
   | The Lost Library | shelves of books you open one at a time | the messy shelf (linear search), the sorted shelf (15 books in 4 looks), the great shelf (31 in 5): binary search |
   | The Bakery and the Quay | a plate line, a stack and the orders; a quay's day of boats | the plate stack, serve as you go (both last in, first out), the quay (first in, first out) |
   | The Ferry Stones | a lake of islands and timed stepping stones | across the lake (a route), every island in 6 crossings, the quickest crossing (where more stops are quicker) |

   Every place in the valley is now playable. The Flickerwisp and the Jumbleback fight with these toys too.
4. **Glitches, the Tangle and Bright's Test ✅.** Glitches, the Tangle's design and the Tangle fight (section 5, built 2026-11-30); Bright's Test and Service (section 6, built 2026-12-02).
5. **The Clearing ✅:** the Hall as lobby and checkpoint (today's BaseRoom), the stair, and the floor's ending (section 7, built 2026-12-11).
6. **Art and sound (sound placeholder ✅, art waiting on the art direction):** Bright's likeness, the valley, the creatures.
   - **Sound (2026-12-11):** synthesized with Web Audio in `apps/client/src/audio/sfx.ts`, so there are no files to load or license.
     - **Effects:** a chime on a pass, a soft bump on a miss, a run for a knot undone, a two-note "won" for a Glitch, the Tangle's long unravel, a knock-down, a gentle falling pair when the Test ends, a fanfare for the Test and the floor, and a tick per line of dialogue.
     - **Ambience:** a quiet gusting wind.
     - **Muting:** M or the speaker button, remembered in the browser.
     - It's a stand-in until the art and sound pass picks a real palette.
   - **Art:** waits on the owner's pick of an art direction. Until then the ADRs and the hand-made MagicaVoxel rule stand. Bright's likeness also needs reference photos he approves.

**Testing it fast (2026-12-11):** the `?debug` panel has "jump to" presets for every stage of the floor. Dev builds add Solve and Miss buttons to every challenge, and `npm run playtest` plays the whole floor in a browser (ARCHITECTURE §10).

**Done when:** someone who has never programmed finishes Floor 1 without help, can explain an algorithm, a loop and why sorted data searches faster, and wants to see Floor 2.

## 11. Open questions

- The floor's name (working: First Light), and names for the valley's places.
- How long each zone should take, once played.
- What Floor 2 is now that Babbage and Ada are parked.
- Whether the Clearing shows each Climber's time on the floor.
