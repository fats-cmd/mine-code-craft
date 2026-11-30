# Challenges: what Climbers do

How Tasks work across the Tower. Decision record: [ADR-0014](../adr/0014-tech-lords-and-floor-types.md). Evidence: [How great games were built](../research/reports/How%20great%20games%20were%20built.md). This is a living document: add a family here before building it.

## The rule

**Climbers do the computing.** A Task should have you build, run, trace, route or repair something, not pick from four options. Most Tasks are **hands-on puzzles** in small simulators the game owns. **Real code** (Python and JavaScript) is for advanced Tasks: late floors, optional bonus Tasks, Duels and the final Examiner. Quiz stays as a warm-up, never the main event.

Why:
- **Evidence:** children learned more, and chose to play about 7× longer, when the maths was the game's mechanic rather than a gate in front of it (Habgood & Ainsworth 2011).
- **Most players can't code yet.** Hands-on puzzles work for everyone, and they teach the ideas code is made of.
- **One simulator serves many floors,** with no language runtimes to support.

## Principles

1. **One idea per Task.** Introduce it safely, develop it, twist it, then combine it with earlier ideas (the four-step kishōtenketsu of Mario's levels; Portal's training arc).
2. **The Task drives the fight.** The boss reacts to what you built (the crank jams because your column is right), rather than a quiz unlocking a swing.
3. **A per-floor ladder:** read before you write. Predict or Trace → Order or Fix → a twist → Build, Machine or Code at the boss. This follows the research on beginners: tracing code first, then Parsons problems, then faded worked examples.
4. **Grade the concept, forgive the noise.** Whitespace and formatting never fail you; the idea always does. Hidden cases stop hard-coded answers.
5. **Every failure explains itself.** Show what failed (the wrong output, the broken wire, the lost packet) and, after a fail, what to try. Struggle helps only when an explanation follows (Sinha & Kapur 2021).
6. **Fast, free retries inside a Task;** the cost of failure lives at the boss and the Lord's Test (Integrity, Service).
7. **Artifacts carry forward.** What you build becomes a part you use later (your half adder becomes a block in the next floor's ALU). Reused parts are re-tested where they're used, and a stock part is always available, so an early mistake never locks you out.
8. **Compare without ranking.** Optional measures (parts used, steps, speed) are shown as histograms of everyone on your floor, with friends marked, like Opus Magnum. No global leaderboards.

## The families

| Family | What you do | The simulator | Graded on | Example floors | Status |
|---|---|---|---|---|---|
| **Predict** | Say exactly what a snippet prints | none: the build runs the snippet | your text vs the real output | everywhere, as warm-ups | built (M3) |
| **Quiz** | Pick one answer | none | the answer key | warm-ups, history | built (M3) |
| **Fix** | Repair buggy code | the Python/JS runners | hidden cases | early floors, guided | built (M3) |
| **Code** | Write a function | the Python/JS runners | hidden cases | advanced and optional | built (M3) |
| **Trace** | Step a machine and fill in its state: columns, registers, tape, stack | a state machine per floor (the Difference Engine, the Store and Mill, a Turing machine) | each state you fill in vs the machine's real run | 1 (the Market's boxes, built), 2, 3, 5 | built (Market) |
| **Order** | Arrange cards or code lines into a working program (Parsons) | the runners, or a card machine | the program's output on hidden cases | 1, 2 (Ada's operation cards), any beginner floor | planned |
| **Build** | Wire switches, relays and gates until the truth table holds; later adders, memory, an ALU | a logic-circuit simulator: idealised, with step controls | the circuit's outputs on every input | 3 (Boole), 4 (Shannon), the CPU floors | planned |
| **Machine** | Program a tiny instruction set the floor gives you: "code" without a real language (like Human Resource Machine) | a small virtual machine per floor | the program's outputs on hidden inputs; optional size and step measures | **Floor 1's card bot** (built), then the Analytical Engine, the assembly floors | built (card bot) |
| **Route** | Move packets through a network with broken or lying nodes | a network simulator | delivery, and the path's cost | 1 (the Ferry Stones, built), the networking floors | built (Ferry Stones) |
| **Investigate** | Search logs, data and machines for the fault or the fraud, and point at the evidence | a case file: records with one hidden truth | the evidence you pick | Hollowcrest (the Ruin), security floors | planned |
| **Tune** | Set parameters to hit a target: a learning rate, a cache size, a threshold | the floor's model or system | whether the target is met on hidden data | systems and AI floors | planned |
| **Decode** | Binary, ciphers, compression | a codec per floor | the decoded message | 1 (Switchback Falls' lamps, built), 3, 4 (Bletchley), crypto floors | built (bits) |

## How grading works (every family)

The same split as M3 ([ADR-0002](../adr/0002-browser-execution-server-grading.md)), but simpler, because there is no language runtime:

1. **Each simulator is a pure TypeScript module** in `packages/shared`, unit tested like the comparator. The client and the server run the same code.
2. **The client lets you experiment freely:** wire, step, run, undo. Nothing is graded until you submit.
3. **A submission is your construction,** not your outputs: the circuit, the program, the card order, the route, the chosen evidence. Size caps keep it small.
4. **The server re-runs it** on the Task's hidden cases and decides. Grading is exact and cheap, and a submission can't be faked by sending made-up outputs.
5. **The content pipeline** (`content/challenges/`) gains one folder per family, built and checked like today's: every Task's reference solution must pass, and its known-wrong examples must fail.

## Floor 1 under this plan

Floor 1 works today with Quiz, Predict, Fix and Code. Under ADR-0014 it should move towards:

| Encounter | Today | Planned |
|---|---|---|
| Weftdart | Quiz ×3 | stays a Quiz warm-up |
| Holloquy, Cogsnaps | Predict | Predict, then a first **Trace** (fill in a loop's variables step by step) |
| Firstbug | Fix (Python/JS) | **Order** first (put the lines of the loop in order), then a guided Fix |
| Babbage, phase 1 | Quiz against the crank | **Trace:** turn the crank yourself, filling the difference columns until the Engine prints the next value |
| Babbage, phase 2 | Quiz + Predict | **Trace** the Store and Mill as the cards run |
| Babbage, phase 3 | Code `next_value` | **Machine:** program the Analytical Engine with operation cards. `next_value` in Python or JS becomes an optional bonus |

That makes Floor 1 finishable by someone who has never programmed, which the research's success test asks for: *can a non-programmer finish Floor 1 and want Floor 2?*

## Build order

1. **Trace first.** Floors 1, 2, 3 and 5 all need it, and it rebuilds Babbage's fight around turning the crank.
2. **Order.** Small, and it makes Firstbug fair for beginners.
3. **Machine.** The Analytical Engine's operation cards on Floors 1 and 2.
4. **Build.** Needed from Floor 3 (Boole), and the start of the Artifact ladder (NAND → adder → ALU → CPU).
5. The rest arrive with the floors that need them.

## Open questions
- How much of each Task is hinted, and when? (Worked examples should fade as players improve.)
- Which Artifacts carry forward, and how they show in the Hall.
- Whether Duels move to hands-on families too, or stay Code, Predict and Quiz.
