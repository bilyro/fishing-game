---
description: "Task list for 001-fishing-mini-game"
---

# Tasks: Fishing Mini-Game

**Input**: Design documents from `/specs/001-fishing-mini-game/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: No automated test tasks. The spec's Development Workflow requires manual
in-browser verification (see quickstart.md); adding a test runner would introduce a
toolchain that violates Constitution Principle I.

**Organization**: Grouped by user story. US1 alone is a shippable MVP.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (independent sections, no ordering dependency)
- **[Story]**: US1 / US2 / US3, or blank for shared work

## Path Conventions

Single-file project per plan.md. All game code lands in `index.html` at the
repository root, in labeled sections of one inline `<script>`:
`CONFIG · UTIL · AUDIO · STORAGE · STATE · SPAWN · INPUT · UPDATE · RENDER · BOOT`.

---

## Phase 1: Setup

**Purpose**: Get a blank, correctly scaled canvas on screen.

- [x] T001 Create `index.html` with the page shell, inline `<style>` (dark page background, centered full-bleed canvas, no page scroll, `touch-action: none`), and an empty inline `<script>` with the ten section banner comments.
- [x] T002 Add the `CONFIG` block: `SEED`, `VW`/`VH` (1280×720), `WATER_TOP`, `ROUND_SECONDS` (90), `SINK_SPEED`, `DEPTH_SPEED`, `BITE_RADIUS`, `INTEREST_DELAY`, `REACT_WINDOW`, `REEL_GRAVITY`, `REEL_LIFT`, `PROGRESS_RATE`, `STRAIN_RATE`, `STRAIN_RECOVER`, `BANNER_SECONDS`, `FISH_COUNT`.
- [x] T003 Add `UTIL`: seeded LCG `rng()`, `rand(min,max)`, `randInt`, `pick(weighted)`, `clamp`, `lerp`.

---

## Phase 2: Foundational (blocking)

**Purpose**: The loop, coordinate system, and input plumbing every story sits on.

- [x] T004 Implement canvas sizing in `BOOT`: `devicePixelRatio` backing store, uniform scale + letterbox offsets via `setTransform`, recomputed on `resize` and `orientationchange`. Verifies SC-007.
- [x] T005 Implement the `requestAnimationFrame` loop with `dt = min((now-last)/1000, 0.05)`, calling `update(dt)` then `render()`. Render must not mutate `state` (Principle IV).
- [x] T006 Implement `STATE`: the `state` object per data-model.md, plus `setPhase(next)` as the sole writer of `state.phase`, and `PROMPTS` mapping every phase to its HUD instruction string (FR-016).
- [x] T007 Implement `INPUT`: unified press/release from `keydown`/`keyup` (Space, with `preventDefault` so the page never scrolls — FR-015), `pointerdown`/`pointerup`, plus ↑/↓ depth keys and `M` for mute. Expose `input.pressed` (held) and an edge-triggered `input.justPressed` consumed once per frame, so mashing cannot queue actions.
- [x] T008 Implement `AUDIO`: lazy `AudioContext` on first gesture, `blip()`, `chime()`, `snap()` from oscillators + gain envelopes, gated by a `muted` flag (FR-018).
- [x] T009 Implement `STORAGE`: `loadBest()` / `saveBest(n)` with try/catch and `Number.isFinite` validation; failure disables saving silently (FR-012).
- [x] T010 Implement the base `RENDER` scene: sky gradient, distant hills, dock and rod silhouette, animated water surface line, depth-darkening water gradient, and drifting light shafts. Pure drawing, no state writes.

**Checkpoint**: Blank-but-alive scene at a stable 60fps, resizes cleanly, console clear.

---

## Phase 3: User Story 1 — Cast, hook, and land a fish (P1) 🎯 MVP

**Goal**: The complete cast → bite → hook → reel → land loop.

**Independent test**: Open the file, press Space to cast, wait for the bite, press
Space to hook, work the reel bar, see a catch banner and a non-zero score.

- [x] T011 [US1] Add the `SPECIES` table with a single starter entry (`minnow`) so the loop can be built before variety lands (US3 extends this row set).
- [x] T012 [US1] Implement `SPAWN`: populate `state.fish` to `FISH_COUNT`, each placed in its species depth band with jittered speed/direction; recycle fish that swim off-screen back in from the opposite side.
- [x] T013 [US1] Implement fish roaming in `UPDATE`: horizontal travel, sine bob via `wobblePhase`, edge recycling, and direction flips.
- [x] T014 [US1] Draw fish in `RENDER`: procedural body (tapered ellipse), tail and dorsal fin driven by `wobblePhase`, eye, species colors, horizontal flip by `dir`.
- [x] T015 [US1] Implement `idle → casting → sinking → waiting`: rod-tip cast arc, line drawn as a bezier from rod tip to hook, hook sinking at `SINK_SPEED` to `targetY`, bobber floating at the water line (FR-002).
- [x] T016 [US1] Implement hook depth steering in `waiting` — ↑/↓ or hold-drag adjusts `targetY` at `DEPTH_SPEED`, clamped to the water band (FR-003).
- [x] T017 [US1] Implement bite detection: distance test against `BITE_RADIUS` → `mood = 'interested'` and steer toward the hook; after `INTEREST_DELAY` roll `bitePower` to commit → `setPhase('biting')` (FR-004).
- [x] T018 [US1] Implement the bite signal and reaction window: bobber dips, "FISH ON!" pulses, `blip()` fires, `REACT_WINDOW` timer runs; press inside → `reeling`, expiry → `resolving` with `landed: false` (FR-005, US1-4).
- [x] T019 [US1] Implement false strikes: a press in `sinking`/`waiting` with no bite → `resolving` with a "Nothing there…" banner and no points (edge case).
- [x] T020 [US1] Implement the reel simulation: marker rises while held (`REEL_LIFT`), falls otherwise (`REEL_GRAVITY`); zone bounces at `zoneSpeed`; `progress += PROGRESS_RATE*dt` inside the zone, `strain += STRAIN_RATE*dt` outside with `STRAIN_RECOVER` drain inside (FR-006).
- [x] T021 [US1] Draw the reel UI: vertical bar, highlighted target zone, tension marker, catch-progress meter, strain meter that reddens as it fills, plus the fish silhouette being pulled up the bar.
- [x] T022 [US1] Implement reel resolution: `progress >= 1` → landed, `chime()`, award `points`, push to `round.catches`; `strain >= 1` → lost, `snap()`, no points; both → `resolving` (FR-007, FR-008).
- [x] T023 [US1] Implement the `resolving` catch banner: species name, point value, landed/lost styling, `BANNER_SECONDS` timeout, then back to `idle`.
- [x] T024 [US1] Draw the base HUD: score (left), phase prompt (bottom center), mute indicator. Prompt text comes from `PROMPTS[state.phase]` (FR-001, FR-016).

**Checkpoint**: Rows 2–10 and 21 of quickstart.md pass. This is a complete, playable game.

---

## Phase 4: User Story 2 — Beat the clock and chase a high score (P2)

**Goal**: A timed round with a summary, restart, and a persisted best score.

**Independent test**: Let the timer hit zero, see the summary with score/catches/best
fish/all-time best, restart into a clean round without reloading.

- [x] T025 [US2] Add the `ready` title screen: game name, one-line how-to-play, best score, "Press Space to fish" (SC-001).
- [x] T026 [US2] Implement the round countdown: `round.timeLeft -= dt` while playing; draw it in the HUD with a color shift under 10s (FR-009, US2-1).
- [x] T027 [US2] Implement round end with deferral: at `timeLeft <= 0` go to `over`, except while `phase === 'reeling'` where `endPending = true` defers the flip until the catch resolves (FR-009, US2-3).
- [x] T028 [US2] Implement the `over` summary panel: final score, catches landed, best catch of the round, all-time best, and "NEW RECORD!" when beaten (FR-010, US2-5).
- [x] T029 [US2] Wire best-score persistence into round end via `saveBest()`, reading `loadBest()` at boot (FR-012, SC-006).
- [x] T030 [US2] Implement restart from the summary: reset `score`, `timeLeft`, `catches`, `endPending`, respawn fish, return to `idle` — no page reload (FR-011, US2-4).
- [x] T031 [US2] Implement `visibilitychange` pausing: hidden → `paused` remembering the prior phase; visible → restore and reset the frame clock; draw a "PAUSED" overlay (FR-017).

**Checkpoint**: Rows 1, 11–16 of quickstart.md pass.

---

## Phase 5: User Story 3 — Variety of fish and risk/reward depth (P3)

**Goal**: Six catch types across three depth bands with rarity-linked difficulty.

**Independent test**: Play several rounds; confirm ≥4 distinct types, rarer ones
less frequent and harder to reel, junk worth zero.

- [x] T032 [US3] Expand `SPECIES` to nine rows — `sardine` 10, `crab` 20, `clown` 30, `puffer` 55, `squid` 80, `marlin` 150, `angler` 250, `boot` 0, `can` 0 — each with its own `weight`, `depth` band, `range`, `speed`, `bitePower` and full reel-tuning set (FR-013).
- [x] T033 [US3] Make spawn selection weighted by `weight` so rarity is real, and place each fish inside its own depth band so depth choice steers which species bite (FR-014, US3-1).
- [x] T034 [US3] Feed `zoneWidth` / `zoneSpeed` from the hooked species into the reel init so rare fish are measurably harder (FR-014, US3-2).
- [x] T035 [P] [US3] Give every creature its own silhouette in `drawCreature()` — finned fish, billed marlin, spined puffer, tentacled squid, clawed crab, lantern angler, boot and can — used identically in the water, the reel panel, the catch banner and the title roster (FR-013, US3-5).
- [x] T036 [P] [US3] Add a per-species catch-banner tint and a small drawn portrait so each landing reads differently at a glance.

**Checkpoint**: Rows 17–18 of quickstart.md pass.

---

## Phase 6: Polish & Verification

- [x] T037 [P] Add water splash particles on cast entry and on landing a fish; ripple rings at the bobber while waiting.
- [x] T038 [P] Add a floating `+N` score popup on a successful landing.
- [x] T039 Run the full quickstart.md verification pass (rows 1–21) in Chrome and confirm zero console errors and warnings (SC-002).
- [x] T040 Check the frame budget: sustained 60fps at 1280×720, and confirm identical simulation speed with `dt` artificially halved/doubled (SC-005).
- [x] T041 Verify layout at 360px, 768px, and 1920px widths, and with touch input (SC-007, FR-015).
- [x] T042 Confirm file size under 200 KB and grep for any external URL, `import`, or asset reference — there must be none (Constitution I & II).
- [x] T043 Write `README.md`: how to play, controls, how to tune via `CONFIG`, and the section map of the script.

---

## Dependencies

- **Setup (T001–T003)** blocks everything.
- **Foundational (T004–T010)** blocks all user stories.
- **US1 (T011–T024)** is independent once foundational is done → **MVP**.
- **US2 (T025–T031)** depends on US1's phase machine (needs `resolving` to defer round end).
- **US3 (T032–T036)** depends on US1's species/reel plumbing; independent of US2.
- **Polish (T037–T043)** last.

## Parallel opportunities

- T035 and T036 touch different draw functions and can proceed together.
- T037 and T038 are independent visual additions.
- US2 and US3 can be built in either order once US1 is checkpointed.

## Implementation strategy

Ship US1 first and confirm it is fun on its own. Layer US2 for the score chase,
then US3 for variety. Every task ends with a reload-and-play check — that is the
project's test suite.

---

## Phase 7: Interaction pass — US4 (added after first playable)

**Purpose**: Make the time between bites into decisions rather than waiting.

- [x] T044 [US4] Add the `aiming` phase and charged cast: sweeping power meter, aim
  marker on the water, dashed trajectory preview, distance fixed on release (FR-019).
- [x] T045 [US4] Add horizontal lure steering alongside depth, with an on-screen
  depth/distance read-out that flips sides near the right edge (FR-020).
- [x] T046 [US4] Add the four-way steering pad, anchored bottom-LEFT so it can never
  sit under a long deep cast, mirrored by arrow/WASD keys (FR-015, FR-020).
- [x] T047 [US4] Replace the false-strike penalty with jigging: a lure twitch that
  pulls nearby creatures in, with a cooldown and a bounded spook chance for a
  creature already closing in (FR-021).
- [x] T048 [US4] Add creature moods — `interested` shows a ring and `!`, `spooked`
  shows `?` and bolts — so cause and effect are legible on screen (US4-4, US4-5).
- [x] T049 [US4] Add the combo multiplier: consecutive scoring landings raise it to
  a cap, a loss or junk resets it, HUD shows it (FR-022).
- [x] T050 [US4] Give each creature a signature move during the fight — marlin
  lunge, puffer inflate, squid ink, angler blackout, crab pinch — with a shared
  "IT FIGHTS BACK!" cue (FR-014).

---

## Phase 8: Difficulty curve — value ↔ effort (added after first playable)

**Purpose**: Cheap fish should be friendly; valuable ones should be earned.

- [x] T051 Add `pull`, `grip`, `lungeEvery` and `tier` to `SPECIES`, and drive the
  catch fill, strain build, strain recovery and fight-back cadence from them
  instead of from global constants (FR-014).
- [x] T052 Measure the resulting land rate per species with a reaction-lagged
  player model before shipping the numbers, rather than tuning by feel.
- [x] T053 Fix the impossibility bug the measurement exposed: zone speeds of
  0.46–0.70 exceeded the marker's 0.31/s terminal fall speed, giving the top three
  species a 0% land rate. Raise `REEL_LIFT`/`REEL_GRAVITY` for marker authority and
  cap every `zoneSpeed` below it (FR-023).
- [x] T054 Soften the trait multipliers so one special move is survivable rather
  than fatal (marlin zone jump 0.34 → 0.18, angler zone shrink 0.6 → 0.8).
- [x] T055 Re-measure and confirm the curve is monotonic and hits SC-004: attentive
  player 100/100/100/100/100/56/30%, casual 100/100/100/99/75/14/4%.
- [x] T056 Surface difficulty to the player: a tier label and point value in the
  reel panel, tier labels under the title-screen roster, and the line
  "worth more → fights harder".

---

## Phase 9: Live fish (added after playtest feedback)

**Purpose**: Make the lake feel inhabited rather than animated.

- [x] T057 Replace rigid ellipse bodies with a travelling-wave spine: `swimPath()`
  deforms the outline along the body, amplitude growing toward the tail, so the
  head stays steady and the back half does the swimming.
- [x] T058 Give each silhouette its own `PROFILE` (standard fish, slim marlin,
  head-heavy angler) plus per-creature moving parts — beating caudal fin, rippling
  sail fin, fluttering pectorals, curling tentacles, stepping crab legs, whipping
  angler lantern, bent clownfish bands.
- [x] T059 Add blinking eyes on a per-creature timer.
- [x] T060 Replace instant direction flips with a heading (`f.angle`) plus
  `steer()`, so every turn arcs.
- [x] T061 Add wander waypoints, cruise/burst speed with idle darts, sardine
  shoaling (cohesion + separation), squid pulse-jet travel and crab scuttling.
- [x] T062 **Bug fix (reported in playtest)**: creatures swam tail-first when
  heading left. `drawCreature()` rotated by `ang + PI` before mirroring, pointing
  the nose 180° away from travel. Rotate by `ang` and mirror vertically instead
  (FR-028).
- [x] T063 Add `clampPitch()` so headings stay near level — 26° roaming, 60°
  chasing the lure, flat for crabs and junk — instead of nose-diving.
- [x] T064 Verify by measurement, not by eye: sample each creature's real
  displacement and compare it to its drawn heading. Worst error 13° (mid-turn),
  typical 0–4°, max pitch 26°.

---

## Phase 10: Explaining the game (added after playtest feedback)

- [x] T065 Replace the title screen's loose line list with a numbered four-step
  HOW TO PLAY panel — CAST / HUNT / JIG / FIGHT — each naming its control (FR-029).
- [x] T066 Add a roster panel showing every creature, its value and its difficulty
  tier, captioned "worth more → rarer, and it fights much harder".
- [x] T067 Add an `H` help overlay available at any time that freezes the round
  while it is open, and move the HUD hints to the top centre, clear of the reel
  panel (FR-029).

---

## Phase 11: Coins and the tackle shop (added on request)

**Purpose**: Points earned become currency for permanent gear.

- [x] T068 [US5] Bank each round's score into a persistent coin wallet at round
  end, and report the amount banked on the summary (FR-024).
- [x] T069 [US5] Add the `UPGRADES` table — Barbed Hook, Braided Line, Geared
  Reel, Glow Lure, Steady Hands, Live Bait — four levels each at 120/260/540/1100.
- [x] T070 [US5] Route every affected tunable through the `gear.*` helpers so each
  upgrade moves a real simulation value and nothing is cosmetic (FR-026).
- [x] T071 [US5] Add the `shop` phase and its screen: wallet, six upgrade cards
  with procedural icons, level pips, prices, MAXED state, and a GO FISHING bar.
- [x] T072 [US5] Add shop navigation — edge-triggered arrow steps, click-to-select,
  primary input buys or starts — reusing the one-button grammar (FR-025).
- [x] T073 [US5] Migrate persistence from a single best-score key to one JSON save
  holding best, coins and upgrade levels, still fully try/catch guarded (FR-027).
- [x] T074 [US5] Verify end to end through the real input flags: round → summary →
  shop → navigate → buy → GO FISHING → next round, with purchases correctly
  rejected when broke and the wallet surviving a reload.

---

## Phase 12: More creatures, weighed (added on request)

- [x] T075 Rename the species spawn field `weight` to `rarity`, freeing `weight`
  for actual mass in kilograms.
- [x] T076 Add seven species — Moon Jellyfish, Rainbow Trout, Moray Eel, Reef
  Shark, Manta Ray, Hammerhead Shark, Great White Shark — for 14 catchable plus
  2 junk, with four new silhouettes (shark, eel, ray, jellyfish) and their own
  locomotion (wing beats, pulse-drift, undulation, relentless cruise) (FR-032).
- [x] T077 Roll a weight per individual, biased toward the light end, and derive
  points from `kg × ptsPerKg` rather than a flat species value (FR-030).
- [x] T078 Scale drawn size and all five fight parameters from the individual's
  weight, so a heavy fish of a species is visibly bigger and genuinely harder.
- [x] T079 Show weight in the reel panel and catch banner, announce a near-max
  catch as a trophy, and persist the heaviest catch ever landed (FR-031).
- [x] T080 **Balance bug**: weight scaling stacked on already-hard baselines made
  the top species a 0-2% catch. Measured it, softened the size penalty and the
  top-tier baselines, re-measured to a monotonic curve (SC-010, SC-011).
- [x] T081 Wrap the roster display across rows and rebuild the title screen's
  right column so 14 species fit without overlapping.

---

## Phase 13: Skills (added on request)

- [x] T082 [US7] Add the `SKILLS` table and its costs, separate from passive gear.
- [x] T083 [US7] Implement charges: refill to level at round start, spend on use,
  and gate each skill to its own phase (FR-033, FR-034).
- [x] T084 [US7] Implement the four effects — Chum Slick, Trophy Sense, Iron Grip,
  Power Haul — each touching real simulation state.
- [x] T085 [US7] Add number-key activation and on-screen skill chips showing key,
  name, charges and readiness, tappable for touch.
- [x] T086 [US7] Split the shop into GEAR and SKILLS sections with section-aware
  arrow navigation and a per-skill explainer line.
- [x] T087 [US7] Persist skill levels in the save alongside coins and gear (FR-035).
- [x] T088 [US7] Verify each effect by measurement: chum turned all 12 creatures in
  radius with 0 spooked; Trophy Sense rerolled a 35kg marlin to 107.8kg; Iron Grip
  held strain at 0.000 then released to 0.531; Power Haul added exactly +0.33.

---

## Phase 14: Fishing blind, by shadow (added on request)

- [x] T089 Add `CONFIG.HIDE_FISH` and stop drawing creatures in full detail while
  they swim free, so the lake reads as dark and unknown (FR-036).
- [x] T090 Mark an interested creature with a stirring ripple and `!`, and a spooked
  one with `?`, so jigging stays a readable risk/reward decision (FR-037).
- [x] T091 Reveal the catch only when the fight starts — not while it bites — and
  change the bite banner to "SOMETHING'S ON!".
- [x] T092 Rewrite the JIG and FIGHT how-to steps and the title framing around not
  being able to see the lake.
- [x] T093 Verify by counting draw calls per phase: 0 creature bodies while fishing
  with 12 alive and interested, 0 while biting, exactly 1 while reeling (SC-012).
- [x] T094 Replace the fully-invisible lake with `drawShadow()`: the same silhouette
  and swimming motion as the real creature, flattened to one dark tone with no eye,
  colour or markings, alpha fading from 0.42 at the surface to 0.17 at the bed. Size
  still scales with the individual's weight, so a big shadow circling means a big
  fish — you can read the threat without being told what it is (FR-036).
- [x] T095 Show the hooked creature as a silhouette during the strike window too,
  so its size is readable before you commit (FR-038). Verified by counting draws
  per phase: waiting 12 shadows / 0 full, biting 13 shadows / 0 full, reeling
  12 shadows / 1 full.

---

## Phase 15: Logbook, stats and achievements (added on request)

- [x] T096 Add a lifetime `stats` record — per species count, personal-best weight
  and total weight; overall catches, losses, rounds, junk, trophies, total weight,
  total points, best round and best combo (FR-039).
- [x] T097 Record stats at the moments they happen: every landing, every loss and
  every round end.
- [x] T098 Add 16 achievements whose tests read only the stats record, so the two
  can never disagree, plus `checkAchievements()` after any stat change (FR-040).
- [x] T099 Build the `L` logbook overlay: species table with silhouette, count and
  personal best; totals panel; achievement grid. Freezes the round while open.
- [x] T100 Show species never landed as an unnamed pale silhouette with `? ? ?`,
  and sort junk to the bottom of the list (FR-041).
- [x] T101 Add an unlock toast so an achievement earned mid-round is not missed.
- [x] T102 Extend the save with stats and achievements, validated field by field
  on load rather than trusting the stored blob.
- [x] T103 **Layout bug**: `drawShadow()` fades by world depth, so logbook rows
  drew nearly invisible silhouettes. Added an alpha and size override for UI use.
- [x] T104 Verify: 5 scripted landings produced correct per-species counts and
  bests (sardine 2 caught, best 0.22 kg of 0.10/0.22), correct totals
  (816.22 kg, heaviest 812 kg Great White), correct trophy detection, and the
  whole record survived a save/load round trip.

---

## Phase 16: Sessions and durable saving (added on request)

- [x] T105 **Data-loss bug**: `persist()` ran only at round end and on purchases,
  so stats and achievements earned mid-round were lost if the page closed first.
  Reproduced from a clean save: a 640 kg Great White and three unlocked
  achievements sat in memory with `localStorage` still `null` (FR-042).
- [x] T106 Persist on every event that changes progress — catch, loss, unlock,
  purchase, round end — plus `visibilitychange`, `beforeunload` and `pagehide`.
  All discrete events, never a per-frame path.
- [x] T107 Add a numbered session record: registered on load so even a visit with
  no catches counts, tracking this sitting's rounds, catches, points and weight,
  and remembering the previous visit's timestamp (FR-043).
- [x] T108 Add a `version` field to the save for future migrations, and validate
  the new session fields on load like the rest.
- [x] T109 Show the session line in the logbook header, and say plainly when
  storage is blocked instead of implying the game is saving (FR-044).
- [x] T110 Verify by real reload: landed a 640 kg Great White mid-round, reloaded
  without finishing, and the catch, the per-species record and all three
  achievements came back; session counter advanced 1 → 2 (SC-013).

---

## Phase 17: Skills become passive (added on request)

**Purpose**: The game is one button. Skills that needed four more keys fought that,
so each now triggers itself on the moment it watches for.

- [x] T111 [US7] Remove the activation path entirely — number keys, clickable chips,
  `useSkill()`, `skillReady()` and the per-round charge pool (FR-033).
- [x] T112 [US7] Chum Slick becomes a self-firing timer that only counts down while
  the lure is actually fishing, so it cannot tick away while aiming or mid-fight.
- [x] T113 [US7] Trophy Sense applies automatically to whatever takes the lure,
  pulling its weight a share of the way toward its species maximum.
- [x] T114 [US7] Iron Grip is checked at the instant the line would snap: it catches
  the break, drops strain back and holds briefly, a fixed number of times per round.
- [x] T115 [US7] Power Haul becomes momentum — time spent unbroken inside the zone
  ramps reel speed, and slipping out resets it (FR-034).
- [x] T116 [US7] Replace the interactive chips with a read-only status panel: chum
  timer, saves remaining, live momentum. Rewrite the shop copy around AUTO badges.
- [x] T117 [US7] Verify each passive with no input at all: chum self-fired on its
  timer taking 0 → 12 creatures interested; Trophy Sense lifted a marlin 35 → 65.6 kg
  unprompted; momentum ramped 1.00 → 1.225 → 1.45; Iron Grip caught two snaps,
  reset strain to 0.55, and correctly refused a third beyond its level. `useSkill`
  and `skillReady` no longer exist.

---

## Phase 18: Lakebed scenery (added on request)

**Purpose**: The weed bed was four hand-drawn curved lines. Real vector plants and
rocks make the lake look inhabited without touching any creature art.

- [x] T118 Survey free fish/scenery vector sources and verify each by downloading
  and rendering it, rather than trusting the listings. Findings: freesvg.org and
  Openclipart are largely autotraced bitmaps (one "fish" was 133 KB across 566
  paths; another 150 KB in a single path); Wikimedia Commons fish are real vectors
  but mostly CC BY-SA (viral) and 4 files alone exceeded the size budget; the
  Kenney Fish Pack is CC0, clean (3–11 paths, 1.4–2.4 KB each) but contains no
  shark, marlin, ray, angler, eel, squid, crab, jellyfish or puffer.
- [x] T119 Reject sprites for creatures on the evidence above — sprites cannot
  animate, cannot scale with per-catch weight, and cannot generate the shadows.
- [x] T120 Adopt the Kenney scenery only: extract 9 shapes (5 seaweed, 2 grass,
  2 rocks) as path data, ~7 KB of source (FR-045).
- [x] T121 Draw them via cached `Path2D` objects — built once, not re-parsed per
  frame — with a `sinkColour()` tint that mixes each fill toward deep water so the
  plants belong to the lake instead of sitting on top of it.
- [x] T122 Place them with the seeded RNG in three depth bands (dim background,
  rocks, larger foreground), so a given `CONFIG.SEED` always grows the same lake.
  Plants sway from the base; rocks stay still.
- [x] T123 Amend the constitution to v1.1.0, permitting inlined CC0 *path data*
  for scenery under three explicit conditions, and recording why sprites for
  creatures were rejected.
- [x] T124 Verify cost: 49 items, 112 fills per frame, scenery 0.23 ms and the
  whole render 0.52 ms against a 16.7 ms budget. File 149 KB of the 200 KB budget.
- [x] T125 Replace the hand-drawn angler (a circle and a trapezoid) with a CC0
  figure: *Person fishing from pier above water* (Pinhead icon set, Wikimedia
  Commons), 1,866 B, verified public domain. Surveyed 40 SVG results and rejected
  the rest — a fish, a "no" slash, a hook pictogram, and a bare rod with no angler;
  15 of 40 were CC BY / BY-SA and disqualified by the amended constitution.
- [x] T126 Split the single path into its three subpaths and keep only the figure:
  the water was dropped, the icon's own rod and line clipped at x = 9.2 (the game
  owns the rod, because the line leaves CONFIG.ROD_X/ROD_Y and the cast animates
  from it), and its pier clipped at y = 5.2.
- [x] T127 Seat him properly: `ANGLER_POSE.y` is derived so the clip line lands
  exactly on the dock deck, and the deck is drawn *after* the figure so his legs
  are hidden by the real boards instead of floating above a second pier.
- [x] T128 Re-anchor the rod: tip moved to (305, 188) to suit the larger figure,
  rod drawn from his grip to that tip. Verified the cast still arcs from the tip
  (305 → 960, entering the water on cue) with no console errors.

---

## Phase 19: Mobile fit (added on request)

- [x] T129 Measure the real problem instead of guessing: at iPhone 15 / Pixel 8
  portrait the letterboxed game uses only 25–26% of the screen, while landscape
  uses 80–82%. The steering pad rendered at 33.8 CSS px, under Apple's 44 and
  Android's 48 minimums.
- [x] T130 Size the steering pad from the live view scale (`CONFIG.MIN_TOUCH_PX`
  ÷ CSS-per-virtual-unit, clamped 62–118) so drawing and hit-testing stay in
  agreement — both read `PAD.s` (FR-047). Verified: iPhone 15, iPhone SE and
  Pixel 8 all land on exactly 48 CSS px; desktop and iPad are unchanged at 62
  virtual units (57–93 CSS px), and the pad block still fits vertically.
- [x] T131 Add the rotate prompt: an animated phone easing to landscape with a
  curved arrow, drawn in screen space so it is full size even though the game
  area is not (FR-046).
- [x] T132 Freeze the round while portrait — verified 0.000s of round time lost
  over 3 simulated seconds held portrait, with the phase unchanged.
- [x] T133 Attempt `screen.orientation.lock("landscape")` on first gesture,
  wrapped so it can never throw where unsupported (most browsers refuse outside
  fullscreen); the prompt is the real fallback.

---

## Phase 20: Shop from the title, and two overlay bugs (reported from a screenshot)

- [x] T134 **Bug**: the logbook and help backdrops were 86–90% opaque, so over the
  title screen the huge "DOCKSIDE" type and tagline bled through the panels. Both
  are full reference screens rather than HUD overlays, so both are now opaque
  (FR-049).
- [x] T135 **Bug found while fixing T134**: the logbook's session line sat at
  y = 108 while the species panel starts at y = 104, so the panel painted straight
  over it. Session totals moved onto the header baseline beside the lifetime
  totals, and the session number onto the save-status line.
- [x] T136 [US5] Open the shop from the title screen — `S`, or tap the TACKLE SHOP
  button, which also shows the current balance (FR-048). `openShop(banked)` is now
  the single entry point, clearing the stale "+N banked from that round" line when
  arriving from the title rather than from a finished round.
- [x] T137 **Bug found while testing T136**: `S` is already WASD "down", and the
  movement branch caught it first, so the new binding was dead code. The title-screen
  case is now checked before the movement branch — there is no lure to steer on the
  title screen, so `S` means shop there and down everywhere else.
- [x] T138 Reflow the title's right column to fit the button above 720, dropping the
  now-redundant "spend what you score on gear between rounds" line.
- [x] T139 Verify every route: `S` from title → shop with the stale banked figure
  cleared; `S` during play still steers down; `S` ignored while an overlay is open;
  tapping the button → shop; tapping elsewhere → round starts; round end → shop with
  the banked figure intact; button sits inside the viewport.
