# Roadmap

Milestones in build order. Each one ends in something you can **see working in the browser**. If a milestone has no visible result, it's scoped wrong. Finish and play each milestone before starting the next. Architecture: [`ARCHITECTURE.md`](./ARCHITECTURE.md). Terms: [`../CONTEXT.md`](../CONTEXT.md).

**v0.1 (first playable) = M0–M4: Floor 1 end to end** (now First Light, ADR-0015). Re-planned 2026-10-14 around floors (see [`design/GAME_DESIGN.md`](./design/GAME_DESIGN.md)). Everything after that depends on what players actually do.

---

### M0 — Foundation ✅
- The first-person cannon `Player.tsx` + `useKeyboard` are replaced by the Rapier `apps/client/src/avatar/Player.tsx` and drei `KeyboardControls`.
- npm workspaces: `apps/client` (move `Interactive_plane/`), `apps/server`, `packages/shared`, `content/`.
- Swap `@react-three/cannon` for `@react-three/rapier`. Static colliders on your Base meshes. Kinematic character controller, WASD + mouse-look, third-person camera, `dt` clamped to 0.1 s.
- Repin `react`/`react-dom` to `~19.2.x` (R3F's peer range stops before 19.3).
- Vitest in `packages/shared`. CI runs lint, typecheck and tests on every PR (workflow parked at `docs/setup/ci.yml` until moved into `.github/workflows/`).
- Ignore `__pycache__/` and untrack the committed `.pyc` files.

**Done when:** you walk around your Base, slide along walls, climb steps, and tabbing away for 10 s then back doesn't drop you through the floor.

### M1 — The Base is multiplayer ✅
- Scaffold the Colyseus server. `BaseRoom` with the `Climber` schema, `move` at 15 Hz, server speed/bounds checks.
- Remote avatars with the 100 ms interpolation buffer (`packages/shared/interpolation`, unit tested).
- Instancing: `maxClients` set low (e.g. 3) for testing, so you can watch a second instance open.

**Done when:** two tabs see each other move smoothly. A throttled tab degrades gracefully instead of teleporting. A fourth tab lands in a new instance.

### M2 — Identity

**M2a: Guest identity ✅**
- Character creator: name plus look (3 colours, and hair / headwear / eye parts), remembered in `localStorage`, with an "Edit character" button in the Base.
- The server validates name and look from join options (reserved names, `Name#2` on clashes, lenient look parsing). Real names and looks show in the Base.
- World chat: Enter to talk, a chat log, speech bubbles, join/leave notices. Ephemeral, cleaned, rate-limited, escaped on render. Typing doesn't move the avatar.

**Done when:** two tabs see each other's chosen names and looks and can talk, and markup in chat shows as text.

**M2b: Sign-in (deferred until the owner decides)**
- Supabase project and `supabase/migrations`. GitHub, Google and email sign-in. `profiles` + RLS.
- Name and look move from join options into the profile. JWT verified in `onAuth`.

**Done when:** two different accounts see each other's names and looks, and a tampered token is rejected.

### M2+ — The Locker ✅ (first pass)
A character editor replaces the simple creator. It's a first version to come back to when characters get their full design pass, not the final character system. It has:
- **A 3D stage:** you can turn and zoom it, and the camera moves to the region each tab edits.
- **Outfit slots:** top, bottoms and shoes with colours, plus builds and four stances.
- **Paint:** brush, eraser, mirror and undo, painting markings onto the voxels a Climber already has.
- **Hand-made parts:** MagicaVoxel `.vox` parts loaded at build time, with a sculpting template and a sample "flame" hairstyle.

Guide: [`design/CHARACTERS.md`](./design/CHARACTERS.md).

### M3 — Challenge engine ✅ (solo, dev route `/trial/:slug`)
- **Content pipeline:** the 8 problems live in `content/challenges/code/` with JS references, plus Floor 1's first Fix, Predict and 20 Quiz questions. `npm run content` builds the public and private bundles (`content/README.md`).
- **Runners:** a Pyodide worker and a JS worker (`apps/client/src/runners`), sharing one harness per language with the content build. Timeouts terminate and respawn the worker, and each language keeps a warm spare.
- **Comparator** in `packages/shared` (unit tested, including the JS number rule). `TrialRoom` grades on the server.
- **Trial UI:** `/trial` lists every Challenge. Each has a CodeMirror 6 editor in Python and JS modes, plus Quiz and Predict panels.

**Done when ✅:** you solve a Code Challenge in both languages and a Quiz. `while True: pass` and `for(;;){}` are killed and the UI recovers. A wrong answer shows a useful diff.
- **Deferred:** rows land in a JSONL log, not Postgres, until Supabase is set up (ARCHITECTURE §8).
- **Known gap:** statements are written with Python names, so JS players read `two_sum` and "list". The UI names the JS function; per-language statements can come with more content.

### M4 — Floor 1  → **v0.1**
**Replanned 2026-11-29** ([ADR-0015](./adr/0015-floor-1-first-light-and-bright.md)): Floor 1 becomes **First Light**, an open-world valley kept by Bright that teaches computing concepts with no code ([design](./design/floors/01-first-light.md)). The steps below up to M4e built the old Babbage floor, now parked. Its fight engine, Tasks, Hall and voxel tools carry over.

- **M4f: First Light** (the new v0.1), in this order:
  1. **Greybox valley ✅:** walkable end to end (`apps/client/src/valley/`, layout and progress in `packages/shared/src/floors/firstLight.ts`).
     - Ground, river, lake, edge cliffs, a pine forest and one landmark per place.
     - The Tower on the horizon (it ignores the fog), and the Tangle plugging the gate.
     - Bright at his camp, with his call, first meeting and later lines.
     - Pads showing name, idea, time, XP and whether they're open.
     - Bright's notes (J), and the Clearing, the only place you see other Climbers.
     - `?debug` teleports and progress toggles.
     - Pads say "coming soon" until each place's challenge is built. The parked Babbage floor is at `?floor=testing`.
  2. **The card bot ✅** (the Machine family) and its three places: the Lantern Road, the Forking Woods and the Mill. The levels are graded on the server against hidden layouts.
  3. **The other hands-on places ✅:**
     - **Switchback Falls:** bits, with lamps.
     - **The Market:** variables, with labelled boxes.
     - **The Log Jam:** sorting, by swapping logs.
     - **The Lost Library:** linear and binary search.
     - **The Bakery and the Quay:** stacks and queues.
     - **The Ferry Stones:** routes, a tour and the quickest path.

     Each is shared rules plus a toy, graded by `PuzzleRoom`. All nine places are playable.
  4. Glitches ✅ and the Tangle's design ✅. Five designed Glitches roam the valley, three of them fightable now; the Tangle loses a tendril per place. The Tangle fight ✅: three knots made of the valley's own puzzles, with 5 Integrity, and a knockout restarts only the current knot. Winning opens the gate. Bright's Test ✅: nine harder tasks, one per place, no hints, 5 Integrity. A fail puts the places you slipped on into Bright's Service; a pass frees you to climb (Floor 2 is to come).
  5. The Clearing ✅ as lobby and checkpoint: you come back there once the gate is open, nameplates show who passed Bright's Test or is in his Service, and the stair's seal opens on a pass. Climbing it is the floor's ending ("Floor cleared", what you know now, Bright's farewell). Floor-scoped rooms (M4c) aren't needed while there's one floor. Progress stays in the browser until accounts.
  6. Art and sound: sound ✅ as a synthesized placeholder (`audio/sfx.ts`, M to mute). Art and Bright's likeness wait on the owner's art direction.

  **Done when:** someone who has never programmed finishes Floor 1 without help and wants Floor 2.

*The parked Babbage floor:*
- **M4a: Greybox ✅:** Arrival, the five Timeline Walk rooms, the Engine Room and the Testing Hall built from primitives (`apps/client/src/floor/`). The Guide's lines on screen. Henchmen as glowing placeholders with Pass/Fail standing in for Tasks. Progress, Integrity, doors and the Gate of Notes work, the Hall is the only room where you see other players, and `?debug` has room teleports.
  - Known gap: on return you spawn at the Arrival Platform even after beating the boss (the doors stay open). M4c fixes it once the server knows your progress.
- **M4a+: Feel and look ✅:** smooth movement and a clean voxel restyle, both from the owner's playtest.
  - Movement runs inside Rapier's step, so it's frame-rate independent. Jumps are integrated exactly: the same 1.7 m arc at 20, 60 or 240 fps.
  - Remote Climbers are stamped per accepted move and sent at 20 Hz, with a hold across pauses.
  - React state changes only on change, never per frame.
  - Floor 1, the Climbers and the Examiners are now voxel art ([ART_DIRECTION](./design/ART_DIRECTION.md), [ADR-0012](./adr/0012-voxel-art-direction.md)).
- **M4a++: Story rework ✅ (greybox):** Babbage alone is the boss. Ada is an NPC you follow up the Walk, who watches from a balcony and leaves through the Gate of Notes for Floor 2 ([ADR-0013](./adr/0013-the-towers-story.md)).
- **M4b: Tasks ✅:** henchmen and the three boss phases run Challenges through the M3 engine. Passes land **Moves** and fails take **Counters** (GAME_DESIGN). Integrity, phase checkpoints, the boss staying beaten, the Gate of Notes. Moves and Counters are on-screen effects for now; avatar animations come with M4d. Details and known gaps: [Floor 1 build plan](./design/floors/01-testing-floor.md#8-build-plan).
- **M4c: Floor-scoped Hall:** `BaseRoom` becomes `FloorRoom` with `filterBy(["floor"])` ([ADR-0009](./adr/0009-floor-scoped-presence.md)). The Testing Hall is Floor 1's Hall, with nameplates showing time on the floor.
- **M4e: Hands-on Tasks** ([CHALLENGES](./design/CHALLENGES.md), [ADR-0014](./adr/0014-tech-lords-and-floor-types.md)): superseded by M4f, which starts with the Machine family (the card bot). Trace and Order follow with the zones that need them.
- **M4d: Art and sound pass:** hand-made voxel models (MagicaVoxel `.vox` loader) for the Examiners and henchmen, room detail, and the audio list.

**Done when:** a brand-new player walks the Timeline, beats all five henchmen and Babbage, enters the Testing Hall, and sees the other Floor-1 players there.

**→ Stop. Get real people to play v0.1.**

### M5 — Duels in the Hall
- Walk-up challenge flow in the Floor Hall. `DuelRoom` with best of 3. Server clock, focus dot, forfeit, 30 s reconnect window.
- Battle takeover UI (Canvas hidden, `frameloop="never"`, never unmounted).
- Glicko-2 rating (unit tested). `matches`/`rounds` writes. Simple leaderboard.
- Ranked vs Casual flag (Perks don't exist yet).

**Done when:** two players on Floor 1 play a full Duel from a walk-up challenge, the winner's Rank goes up, and a forged "I passed" message doesn't win.

### M6 — Queue, Stations, Quests
- `QueueRoom` matchmaking per floor (Ranked + Casual). Practice Stations in the Hall. The quest board with the Floor 1 starter quests.

### M7 — Climbing: the Lord's Test, Floor 2, Service
- Needs sign-in (M2b) for persistent floors.
- Floor Exam gate (the Lord's Test on a Dominion). `current_floor` on profiles.
- **Floor 2, Poetical Science** (Ada Lovelace), built from its doc ([`design/floors/02-poetical-science.md`](./design/floors/02-poetical-science.md)). It needs a floor definition shared by both floors, a seeded `random()` in the runners, and a Web Audio player for the Compose phase.
- **Service** ([ADR-0014](./adr/0014-tech-lords-and-floor-types.md)): failing the Lord's Test keeps you on the floor doing the Lord's work until you may retake it. Nobody falls a floor (ADR-0011 superseded).

### M8 — Progression
- XP and Levels, Mastery per Topic, profile page with a Mastery chart.
- Cosmetics inventory, earned unlocks (Brass Goggles, titles like *Engine Breaker*) on nameplates.

### M9 — Roles & Perks
- Role selection at Level 5, Perk Trees, equip up to 3.
- Server-authoritative `perk:use` in Casual Duels and Trials. Ranked lockout (unit tested). Effect visuals.

### M10 — More floors, up to the Overstack
- One floor per design doc: its type (Dominion, Ruin or Haven), Lord, Setting, Henchmen, Boss and Hall. Order from [the history research](./research/reports/History%20of%20computing%20for%20the%20Tower.md). The top floor belongs to the Tech Gods, the Overstack; its last Examiner is an AI rival.

### M11 — Public launch readiness
- Redis presence and driver, multiple server processes, sticky sessions, deployment (measure regions on the real host).
- Custom SMTP for auth email. Rate limits, chat/name filtering, report/block/mute, abandonment cooldowns.
- Logs and metrics. Content-bug alarm on grading disagreements.

---

## Not planned (say so in an ADR if this changes)

Mobile/touch · voice · spectating and replays · server-side code execution · languages beyond Python/JS · real-money purchases · co-op raids and live world events (the Boss design leaves room for both later) · friends lists and parties (after M11) · user-generated content.
