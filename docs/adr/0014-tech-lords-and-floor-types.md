# 0014 — Tech Lords rule the floors; floors are Dominions, Ruins or Havens; failing a Lord's Test means serving, not falling

**Status:** accepted · 2026-11-29 · supersedes [ADR-0007](0007-parody-antagonist.md) and [ADR-0011](0011-the-fall.md) · amends [ADR-0008](0008-python-and-javascript.md)

## Context
The owner set the game's world in his own words: you enter a world of computing where high-tech lords and "evil computer geeks" have climbed the Tower through history. Tech gods rule floors, and they can be good or bad. One rules his floor with a test that decides whether you climb or stay and serve him. Another once ruled a floor, was brought down by Lords above her, and left it in ruins for the Climber to repair and its people to be saved. Good floors exist too, where you solve problems to grow strong enough for the Lords and monsters above.

The owner first pictured these Lords as thin disguises of real, well-known executives: a social-media founder ruling Floor 50 with his followers, and a fallen health-tech founder whose ruined floor you repair. We discussed the risk, and he chose archetypes instead. A thin disguise still points at a real, living person and uses a real trademark; casting that person as a villain is where defamation and right-of-publicity claims come from. ADR-0007's "Meta Legion" and "Zark" had the same problem in a milder form.

Research also changed two rules:
- [How great games were built](../research/reports/How%20great%20games%20were%20built.md) found no evidence that losing a level on failure helps learning, but good evidence that practising after a failure (followed by explanation) does. Falling a floor (ADR-0011) was the game's biggest stick with nothing behind it.
- Most players can't write code yet, so real code on every floor shuts them out. The owner prefers fewer coding Tasks and more hands-on problem types that work for everyone.

## Decision

### Tech Lords
- **The Tower is ruled by Tech Lords,** each holding a floor. They climbed it through history, and they can be good or bad. The highest are the **Tech Gods**, who control the systems everyone else depends on (working name for them as a group: **the Overstack**).
- **Historical pioneers stay Examiners** ([ADR-0010](0010-historical-figures-as-examiners.md)): a fair, proud Lord of their floor, never a villain. Babbage rules Floor 1, Ada Floor 2, Turing Floor 3.
- **Lords from living or recent eras are archetypes.** Each embodies an era's *idea*: attention harvesting, vaporware, walled gardens, surveillance, open source. They are **original characters with original names**. No real person's name or near-miss of it, no likeness, no company name, trademark or logo, and no real person accused of anything. Players should recognise the era and the idea, not a specific person. Real names stay limited to people who died 70+ years ago (ADR-0010).
- **Every name is unique to the Tower** (GAME_DESIGN, Naming).
- **The Meta Legion and Zark are retired** (ADR-0007 superseded). The top of the Tower belongs to the Overstack.

### Three kinds of floor

| Type | Who holds it | What the Climber does | The gate up |
|---|---|---|---|
| **Dominion** | A ruling Lord, good or bad | Get past the Lord's henchmen and the boss, then pass **the Lord's Test** | The Lord's Test (the Floor Exam) |
| **Ruin** | Nobody: a Lord fell, beaten by Lords above, and left the floor broken | **Restore** it: repair its systems and save its people | Restoration (the floor's systems running again) |
| **Haven** | A good Lord or mentor | **Train**: solve problems, earn tools and skills for the floors above | The mentor's graduation Trial |

A floor's type is part of its design doc. Floors 1 and 2 are Dominions under fair Lords (Babbage, Ada).

### Failing a Lord's Test: you serve
- **Fail the Lord's Test and you stay on the floor in the Lord's Service.** In Service you do the Lord's work: Tasks drawn from the topics you missed. Earn enough and you may retake the Test.
- **Service is practice dressed as story.** It is never a dead end, and a cruel Lord's Service is still fair practice.
- **Nobody falls a floor** (ADR-0011 superseded). Bosses stay beaten, as before.
- Ruins and Havens have no Service: their gates are restoring the floor and graduating.

### Challenges: hands-on first, real code advanced and optional
- **Most Tasks are hands-on puzzles** in small simulators the game owns, graded exactly on the server: **Build, Trace, Machine, Order, Route, Investigate, Tune, Decode**, alongside today's Predict, Fix and Quiz. Design: [CHALLENGES](../design/CHALLENGES.md).
- **Real code (Python and JavaScript, ADR-0008) is for advanced Tasks:** late floors, optional bonus Tasks, Duels and the final Examiner. No more languages are planned.

## Consequences
- **Lower legal risk.** The satire lives in the ideas, not in people. A lawyer still reviews every Lord's name and design before launch, because "original" is a judgement call.
- **Docs follow:** GAME_DESIGN (the world, floor types, Service), CONTEXT (new terms; Fall, Strike, Meta Legion and Zark retired), the ROADMAP's M7, and the Floor 2 doc's Fall rule.
- **Stake Duels lose their floor stake.** What a Stake Duel risks instead is an open question (see GAME_DESIGN).
- **New simulators** become shared TypeScript modules with tests, like the comparator. Each needs a server grader, a client panel and content.
- **Floor 1's Babbage fight** keeps its Code phase for now. Under this decision it should become hands-on (turning the crank yourself), with the Code Task as an optional bonus.
