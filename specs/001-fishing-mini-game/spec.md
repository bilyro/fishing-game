# Feature Specification: Fishing Mini-Game

**Feature Branch**: `001-fishing-mini-game`

**Created**: 2026-08-04

**Status**: Draft

**Input**: User description: "Fishing mini-game: cast, hook, reel in fish for points in a timed round"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cast, hook, and land a fish (Priority: P1)

A player opens the game, sees a dock scene with fish swimming under the water
surface, and presses the primary input to cast a line. The hook drops and sinks.
When a fish reaches the hook it bites, the game signals the bite clearly, and the
player presses the input again to set the hook. A reel-in challenge appears; the
player holds and releases the input to keep a tension marker inside a moving
target zone until the fish is landed. The caught fish is announced with its name
and point value, and the score increases.

**Why this priority**: This is the game. Without cast → bite → hook → reel →
land, there is nothing to play. Implemented alone it is already a complete,
enjoyable loop.

**Independent Test**: Open `index.html`, press Space once to cast, wait for the
bite indicator, press Space to hook, hold/release Space through the reel bar, and
observe a caught-fish banner and a non-zero score. No other feature is required.

**Acceptance Scenarios**:

1. **Given** the game is idle with the line reeled in, **When** the player presses
   the primary input, **Then** the hook is cast, enters the water, and sinks to a
   resting depth.
2. **Given** the hook is in the water and a fish has moved onto it, **When** the
   bite occurs, **Then** a visible and audible bite signal appears and a limited
   reaction window opens.
3. **Given** the bite signal is active, **When** the player presses the input
   inside the reaction window, **Then** the hook is set and the reel-in challenge
   starts.
4. **Given** the bite signal is active, **When** the player does not press within
   the reaction window, **Then** the fish escapes, the line returns to idle, and
   no points are awarded.
5. **Given** the reel-in challenge is active, **When** the player keeps the
   tension marker inside the target zone until the progress meter fills, **Then**
   the fish is landed, its name and points are shown, and the score increases by
   that fish's value.
6. **Given** the reel-in challenge is active, **When** the tension marker stays
   outside the target zone long enough for the line-strain meter to max out,
   **Then** the line snaps, the fish is lost, and no points are awarded.

---

### User Story 2 - Beat the clock and chase a high score (Priority: P2)

A round lasts a fixed length of time shown as a countdown. The player tries to
land as many valuable fish as possible before time expires. When the round ends,
a summary shows the final score, the number of fish landed, the best catch, and
the player's all-time best score, with a clear way to play again immediately.

**Why this priority**: Turns the single catch loop into a repeatable game with a
reason to replay, but the loop from P1 is still playable without it.

**Independent Test**: Start a round, let the timer run to zero, and confirm the
game-over summary appears with score, catch count, best fish, and a restart
control that begins a fresh round with the timer and score reset.

**Acceptance Scenarios**:

1. **Given** a round is in progress, **When** time remains, **Then** the
   countdown decreases in real time and is visible at all times.
2. **Given** the countdown reaches zero, **When** the player is idle, **Then**
   the round ends immediately and the summary is shown.
3. **Given** the countdown reaches zero, **When** the player is mid reel-in,
   **Then** the current catch is allowed to resolve before the summary appears,
   so no in-progress catch is cut off unfairly.
4. **Given** the summary is shown, **When** the player activates restart, **Then**
   score returns to zero, the timer resets to full, and the first cast is possible.
5. **Given** a round ends with a score above the stored best, **When** the summary
   is shown, **Then** the new best is recorded and labeled as a new record.

---

### User Story 3 - A varied cast of creatures with a real difficulty curve (Priority: P3)

Nine creatures — Glass Sardine, Snapping Crab, Coral Clownfish, Spiny Pufferfish,
Ink Squid, Blue Marlin, Lantern Angler, plus an Old Boot and a Rusty Can — each
occupy their own depth band and their own stretch of water, and each has its own
silhouette. What a creature is worth determines how hard it is to land, on every
axis at once: the cheap ones have a wide, slow target zone, fill the catch meter
quickly, barely build strain, and never fight back; the valuable ones have a
narrow, fast zone, a slow fill, a short strain fuse, and a signature special move
that fires every couple of seconds. Junk bites eagerly and comes up almost
instantly — the cost is the wasted cast, not the fight.

**Why this priority**: Adds the depth that makes repeat rounds interesting, but
the game is complete and fun with a single fish type.

**Independent Test**: Play several rounds and confirm at least four distinct
catchable types appear with different point values, visibly different silhouettes,
a difficulty that rises with point value, and a species-appropriate appearance in
the catch banner.

**Acceptance Scenarios**:

1. **Given** a round in progress, **When** creatures spawn, **Then** rarer,
   higher-value species appear less often than common ones.
2. **Given** the cheapest fish is hooked, **When** the reel-in starts, **Then** it
   is forgiving: a wide slow zone, a fast-filling catch meter, and enough strain
   slack that a distracted player still lands it.
3. **Given** the most valuable creature is hooked, **When** the reel-in starts,
   **Then** it is markedly harder on every axis — narrower zone, faster zone,
   slower fill, quicker snap — and it fights back repeatedly.
4. **Given** any two species, **When** their point values differ, **Then** the
   more valuable one is never the easier fight.
5. **Given** junk is hooked and landed, **When** the catch resolves, **Then** the
   catch banner identifies it as junk and the score does not increase.

---

### User Story 4 - Work the water: aim, steer, and jig (Priority: P2)

Fishing is an active job rather than a wait. The player charges a cast on a
sweeping power meter and releases to choose how far out the line lands, then
steers the lure in two axes while it is down — reeling in and out, rising and
diving — to reach the band a target species lives in. Tapping jigs the lure: a
twitch that pulls nearby curious creatures toward the hook, at the risk of
spooking one that is already closing in. Landing catches back to back builds a
combo multiplier, so a clean streak is worth more than the sum of its fish.

**Why this priority**: Turns the dead time between bites into decisions, and makes
the roster's depth bands and ranges meaningful. The core loop works without it,
which keeps it behind US1.

**Independent Test**: Charge a cast to a chosen distance, steer the lure to the
bottom-right of the lake, jig to draw a fish in, and land two in a row to see the
multiplier rise.

**Acceptance Scenarios**:

1. **Given** the game is ready to cast, **When** the player holds the input,
   **Then** a power meter sweeps and an aim marker shows where the line will land.
2. **Given** the meter is sweeping, **When** the player releases, **Then** the
   line lands at the distance the meter showed.
3. **Given** the lure is in the water, **When** the player presses the steering
   controls, **Then** the lure moves in that direction and its depth and distance
   read out on screen.
4. **Given** an idle creature within jig range, **When** the player jigs, **Then**
   it turns and swims toward the lure.
5. **Given** a creature already closing in, **When** the player jigs again, **Then**
   there is a chance it is spooked and bolts away.
6. **Given** two catches landed in a row, **When** the second resolves, **Then**
   the score gain is multiplied and the multiplier is shown in the HUD.
7. **Given** a catch is lost or junk is landed, **When** it resolves, **Then** the
   combo multiplier resets.

---

### User Story 5 - Spend what you catch on better gear (Priority: P2)

The points landed in a round become coins. Between rounds a tackle shop opens
showing what was banked, and the player spends it on permanent gear that makes
the next round easier: a wider target zone, a line that resists snapping, a
faster reel, a lure noticed from further away, a longer window to set the hook,
and bait that persuades wary creatures to commit. Coins, gear and the best score
survive closing the browser, so a session builds on the last one.

**Why this priority**: Gives a reason to play a second round and turns a lost
Marlin into progress rather than pure loss. The game is complete without it,
which keeps it behind US1.

**Independent Test**: Finish a round with a non-zero score, confirm the summary
reports the coins banked, open the shop, buy an upgrade, start the next round,
and confirm the purchased effect is active and the coin balance persisted.

**Acceptance Scenarios**:

1. **Given** a round ends with score N, **When** the summary appears, **Then** N
   coins are added to the wallet and the summary reports both the amount banked
   and the new total.
2. **Given** the summary is shown, **When** the player presses the primary input,
   **Then** the tackle shop opens showing the wallet and every upgrade with its
   level, effect and price.
3. **Given** an upgrade the player can afford, **When** they select and buy it,
   **Then** the cost is deducted, the level increases, and the effect applies to
   the very next catch.
4. **Given** an upgrade the player cannot afford, **When** they try to buy it,
   **Then** nothing is deducted, no level changes, and the card reads as
   unaffordable.
5. **Given** an upgrade at maximum level, **When** the shop is shown, **Then** it
   reads MAXED and cannot be bought again.
6. **Given** purchases have been made, **When** the browser is closed and the game
   reopened, **Then** the wallet, the gear levels and the best score are unchanged.
7. **Given** the shop is open, **When** the player picks GO FISHING, **Then** a
   fresh round starts with the timer and score reset.

---

### User Story 6 - Every catch has a weight (Priority: P2)

Each creature caught is weighed. The weight is rolled per individual inside its
species' range, so a Blue Marlin might be 38 kg or 118 kg. Weight is the through
line: a heavier fish is visibly bigger in the water, harder to land on every axis
of the fight, and worth proportionally more points. The catch banner, the reel
panel and the round summary all report it, and the heaviest catch ever landed is
kept as a permanent record.

**Why this priority**: Turns every bite into a distinct event rather than a repeat
of the species, and gives the score a natural spread without adding new mechanics.

**Independent Test**: Land two of the same species at different weights and
confirm the heavier one was harder, drawn larger, and scored more.

**Acceptance Scenarios**:

1. **Given** any creature spawns, **When** it is created, **Then** it is assigned a
   weight inside its species range, biased toward the lighter end.
2. **Given** two individuals of one species, **When** the heavier is hooked,
   **Then** its zone is narrower, its catch meter fills slower and its line strains
   faster than the lighter one's.
3. **Given** a catch is landed, **When** points are awarded, **Then** they are
   proportional to that individual's weight, not a flat species value.
4. **Given** a catch is landed, **When** the banner appears, **Then** it states the
   weight, and a catch near its species maximum is announced as a trophy.
5. **Given** a round ends, **When** the summary is shown, **Then** it reports the
   heaviest catch of the round and the heaviest ever landed.
6. **Given** the game is reopened, **When** the title screen is shown, **Then** the
   heaviest-ever record persists.

---

### User Story 7 - Buy skills you trigger yourself (Priority: P2)

Alongside passive gear, the shop sells skills: abilities the player fires during a
round with a key press. Chum Slick pulls every nearby creature to the lure with no
spook risk; Trophy Sense makes the next bite come in heavy; Iron Grip stops the
line straining for a few seconds mid-fight; Power Haul rips a chunk out of the
catch bar. Each is bought with points, levels up to grant more uses, recharges
every round, and only works in the situation it belongs to.

**Why this priority**: Gives the player agency at the exact moments the passive
gear cannot help — the fish that will not come, and the fight that is being lost.

**Independent Test**: Buy a skill, start a round, press its key in the right phase
and observe the effect, then confirm the charge is spent and refills next round.

**Acceptance Scenarios**:

1. **Given** a skill the player can afford, **When** they buy it, **Then** coins are
   deducted, its level rises and it becomes usable in the next round.
2. **Given** an owned skill, **When** a round starts, **Then** its charges are
   refilled to its level.
3. **Given** an owned skill with charges, **When** its key is pressed in its own
   phase, **Then** its effect fires and one charge is spent.
4. **Given** an owned skill, **When** its key is pressed in the wrong phase or with
   no charges left, **Then** nothing happens and no charge is spent.
5. **Given** Chum Slick fires, **When** it resolves, **Then** every creature within
   its radius becomes interested and none are spooked.
6. **Given** Trophy Sense is active, **When** the next creature bites, **Then** its
   weight is rerolled into the top of its species range and the effect is consumed.
7. **Given** Iron Grip is active, **When** the marker sits outside the zone,
   **Then** strain does not rise until it expires.
8. **Given** a skill is not owned, **When** playing, **Then** no chip is shown for it.

---

### Edge Cases

- Player presses the input repeatedly/mashes during any state → each state accepts
  at most one meaningful action; extra presses are ignored rather than queued.
- Player casts and never gets a bite → the hook may be reeled back in manually and
  re-cast; the game never becomes stuck.
- Player presses to hook before any bite occurs → counts as a false strike; the
  line returns to idle without points, so blind mashing is not a winning strategy.
- Browser tab is hidden mid-round (`visibilitychange`) → the round pauses instead
  of draining the countdown while unattended.
- Window is resized or the device is rotated → the scene rescales and stays fully
  visible without clipping the HUD.
- `localStorage` is unavailable or throws → the game runs normally and simply does
  not persist a best score.
- Very large or very small viewport → all HUD text and the reel bar remain legible
  and on-screen.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST present a single-screen fishing scene with a visible
  water area, a moving population of fish, and a HUD showing score and time.
- **FR-002**: System MUST let the player cast the line with one primary input and
  show the hook descending to a resting depth.
- **FR-003**: System MUST allow the player to adjust the hook's depth while the
  line is in the water, so hook placement is a meaningful choice.
- **FR-004**: System MUST detect proximity between a fish and the hook and trigger
  a bite with a clearly perceivable visual signal and an audible cue.
- **FR-005**: System MUST enforce a bounded reaction window after a bite; a press
  inside it sets the hook, and no press ends the bite with the fish escaping.
- **FR-006**: System MUST run a reel-in challenge in which the player controls a
  tension marker against a moving target zone, with a progress meter that fills
  while the marker is inside the zone and a strain meter that fills while it is
  outside.
- **FR-007**: System MUST land the fish when the progress meter fills, and lose
  the fish when the strain meter fills, in both cases returning the game to a
  castable idle state.
- **FR-008**: System MUST award each landed catch its species point value and add
  it to the round score.
- **FR-009**: System MUST run a timed round with a visible countdown and end the
  round when it reaches zero, allowing an in-progress reel-in to resolve first.
- **FR-010**: System MUST show an end-of-round summary containing final score,
  number of catches, the highest-value catch, and the all-time best score.
- **FR-011**: System MUST allow restarting into a fresh round from the summary
  without reloading the page.
- **FR-012**: System MUST persist the best score across sessions when browser
  storage is available, and degrade silently when it is not.
- **FR-013**: System MUST provide at least four catchable types spanning at least
  three distinct point values, including at least one zero-point junk item, each
  with a visually distinct silhouette.
- **FR-014**: System MUST make rarer, higher-value species both less frequent and
  harder to reel in than common species, scaling difficulty monotonically with
  point value across every reel parameter — target-zone width, target-zone speed,
  catch fill rate, strain build/recovery rate, and how often the creature fights
  back. No higher-value species may be an easier fight than a lower-value one.
- **FR-019**: System MUST let the player choose cast distance with a charged power
  meter, showing where the line will land before release.
- **FR-020**: System MUST let the player steer the lure horizontally as well as
  vertically while it is in the water, and display its current depth and distance.
- **FR-021**: System MUST provide a jig action that draws nearby creatures toward
  the lure, with a bounded chance of spooking an already-interested creature, and a
  cooldown so mashing is not strictly better than timing.
- **FR-022**: System MUST award a combo multiplier for consecutive landed scoring
  catches, reset it on a loss or a junk catch, and show it in the HUD.
- **FR-023**: System MUST keep every target-zone speed below the tension marker's
  terminal speed, so no catch is mechanically impossible.
- **FR-015**: System MUST accept keyboard (Space), mouse click, and touch as
  equivalent primary input, and MUST NOT scroll the page when Space is pressed.
- **FR-016**: System MUST display on-screen instructions for the current state so
  a first-time player always knows what to press next.
- **FR-017**: System MUST pause the round when the page is hidden and resume when
  it becomes visible again.
- **FR-018**: System MUST allow audio to be muted, and MUST NOT attempt to play
  sound before the first user gesture.

- **FR-024**: System MUST convert each round's score into coins, add them to a
  persistent wallet, and report the amount banked on the round summary.
- **FR-025**: System MUST provide a between-rounds shop offering permanent
  upgrades, each with a visible level, effect description and price, purchasable
  only when affordable and capped at a maximum level.
- **FR-026**: Every upgrade MUST alter a real simulation value — target-zone
  width, strain rate, catch fill rate, attract radius, strike window, or bite
  chance — with no cosmetic-only purchases.
- **FR-027**: System MUST persist wallet, upgrade levels and best score together,
  and MUST degrade to an unsaved session when storage is unavailable.
- **FR-028**: System MUST orient every creature so the direction it is drawn
  facing matches the direction it is travelling, and MUST hold its pitch near
  level rather than letting it swim nose-down.
- **FR-029**: System MUST provide an in-game how-to-play explanation, reachable
  from the title screen and at any time during a round, that pauses play while open.

- **FR-030**: System MUST assign every creature an individual weight within its
  species range, and MUST scale its drawn size, its reel difficulty and its point
  value from that weight.
- **FR-031**: System MUST display the weight of a hooked creature during the fight
  and on the catch banner, and MUST persist the heaviest catch ever landed.
- **FR-032**: System MUST offer at least fourteen catchable species, including
  sharks, spanning at least four difficulty tiers.

- **FR-033**: System MUST sell skills separately from gear, each unlocked by
  purchase and levelled for a stronger effect. Skills MUST be entirely passive:
  no key, tap or control may activate one, and owning a skill MUST NOT add to the
  control scheme.
- **FR-034**: Each skill MUST trigger itself on the condition it watches for —
  a lure left fishing, a creature taking the lure, a line about to snap, an
  unbroken run inside the target zone — and MUST show its live state read-only.
- **FR-035**: System MUST persist skill levels alongside coins, gear and records.
- **FR-036**: System MUST render free-swimming creatures as flat dark silhouettes
  that fade with depth — same shape and motion, no colour, markings or features —
  and MUST reveal a creature fully only once the player begins reeling it in.
- **FR-037**: While creatures are shadowed, System MUST still mark an interested
  creature with a disturbance in the water and a spooked one with its own marker,
  so jigging remains a readable risk/reward decision.
- **FR-038**: System MUST show the hooked creature as a silhouette during the
  strike window, so the player can judge its size before committing.
- **FR-039**: System MUST keep a lifetime logbook — per species, the number landed
  and the personal-best weight; overall, catches, losses, rounds, junk, total
  weight, best round and best combo — persisted across sessions.
- **FR-040**: System MUST award achievements derived solely from those recorded
  stats, display them as locked or unlocked, and announce a new unlock in play.
- **FR-041**: System MUST present species never yet landed as an unnamed
  silhouette in the logbook rather than revealing them.

- **FR-042**: System MUST persist progress at the moment it changes — after every
  catch, loss, unlock and purchase — and again when the page is hidden or unloaded,
  so no progress depends on a round being finished.
- **FR-043**: System MUST record each visit as a numbered session, showing what the
  current session has added and when the previous visit was.
- **FR-044**: System MUST tell the player plainly when storage is unavailable rather
  than appearing to save.

- **FR-045**: System MAY use third-party vector path data for scenery only, and
  only under a public-domain or CC0 licence, inlined as source and drawn through
  `Path2D` — never as an image file, a data-URI bitmap, or anything fetched.
  Creatures MUST remain procedurally drawn.

- **FR-046**: On a portrait viewport System MUST ask the player to turn the device
  and MUST freeze the round while it is held portrait, so no round time is lost to
  rotating. The prompt MUST be drawn in screen space, not the letterboxed game
  space, since in portrait that space is about a quarter of the display.
- **FR-047**: Touch targets MUST be sized from the live view scale so they clear
  48 CSS pixels on any device, rather than being fixed in virtual units.

- **FR-048**: The shop MUST be reachable from the title screen as well as from the
  end of a round, by key and by tap, and MUST show the current balance there.
- **FR-049**: Full-screen overlays (help, logbook) MUST use an opaque backdrop so
  no underlying screen shows through them.

### Key Entities

- **Fish**: A swimming entity with species, position, depth band, swim speed and
  direction, size, color, point value, reel difficulty, and rarity weight.
- **Hook**: The player's line end, with a current depth, a state (idle, casting,
  sinking, waiting, biting, hooked), and an optionally attached fish.
- **Catch**: The record of a resolved attempt — species, points awarded, and
  whether it was landed or lost.
- **Round**: The timed session, holding remaining time, score, catch list, and
  the current lifecycle state (ready, playing, paused, over).
- **BestScore**: The persisted all-time highest round score.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time player completes a full cast → bite → hook → reel →
  land sequence within 60 seconds of opening the file, using only on-screen text.
- **SC-002**: The game is playable from a single file opened via `file://` with
  no install step, no network access, and no console errors during a full round.
- **SC-003**: A round produces at least 5 bite opportunities per 60 seconds of
  play for a player who keeps the hook in the water.
- **SC-004**: An attentive player lands at least 70% of hooked common fish, while
  the rarest species is landed by fewer than 40% of attempts, making rarity feel
  earned. Measured land rates (simulated player, ~110ms reaction lag): Sardine,
  Crab, Clownfish, Pufferfish and Squid 100%; Blue Marlin 56%; Lantern Angler 30%.
  At a casual ~200ms lag the same curve reads 100 / 100 / 100 / 99 / 75 / 14 / 4%.
- **SC-005**: The scene animates at a sustained 60fps at 1280×720 on a 5-year-old
  laptop, with simulation speed unchanged across 30–144fps displays.
- **SC-006**: The best score survives closing and reopening the browser tab.
- **SC-007**: The game remains fully playable and legible from 360px to 1920px
  viewport width, on both mouse and touch input.

- **SC-008**: A player who finishes one scoring round can buy at least one upgrade
  immediately, and the purchased effect is measurable in the next fight.
- **SC-009**: Every creature's drawn heading matches its travel direction within
  15°, and no creature's pitch exceeds 60° from horizontal.

- **SC-010**: For any species, the heaviest individual is landed less often than
  the lightest, and no species' typical value exceeds another's while being the
  easier fight.
- **SC-011**: The heaviest individual of the apex species is landable at under 5%
  without gear and above 80% with fully upgraded gear, so the shop is the route to
  it rather than luck.

- **SC-012**: With shadows on, no creature is drawn in full detail while the lure is
  in the water or while a bite is being struck; exactly the hooked creature is drawn
  in full once the fight begins.

- **SC-013**: Progress survives closing the page at any moment, including mid-round
  and mid-fight, with no loss of catches, records or achievements.

## Assumptions

- Single player, local only; no accounts, leaderboards, or networking.
- A round length of 90 seconds is assumed as the default and is tunable in one
  config constant.
- "Primary input" means Space, left click, or tap — all interchangeable; no
  separate mobile control scheme is built.
- Art is procedurally drawn (shapes and gradients); no image or audio files ship
  with the game, per the project constitution.
- Accessibility scope for v1 is limited to legible contrast, large hit targets,
  and text instructions; full screen-reader narration of gameplay is out of scope.
- Best score is the only persisted data; no settings or profile persistence.
