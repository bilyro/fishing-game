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

### User Story 3 - Variety of fish and risk/reward depth (Priority: P3)

Different fish species swim at different depths and speeds. Common fish are slow,
easy to reel, and worth few points; rare fish are fast, fight harder (faster or
narrower target zone), and are worth many points. Junk items (an old boot, a tin
can) can also bite and are worth zero points. The player learns to read the water
and decide where to hold the hook.

**Why this priority**: Adds the depth that makes repeat rounds interesting, but
the game is complete and fun with a single fish type.

**Independent Test**: Play several rounds and confirm at least four distinct
catchable types appear with different point values, different reel difficulty,
and a species-appropriate appearance in the catch banner.

**Acceptance Scenarios**:

1. **Given** a round in progress, **When** fish spawn, **Then** rarer/higher-value
   species appear less often than common ones.
2. **Given** a rare fish is hooked, **When** the reel-in challenge starts, **Then**
   it is measurably harder than a common fish's challenge.
3. **Given** junk is hooked and landed, **When** the catch resolves, **Then** the
   catch banner identifies it as junk and the score does not increase.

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
  three distinct point values, including at least one zero-point junk item.
- **FR-014**: System MUST make rarer, higher-value species both less frequent and
  harder to reel in than common species.
- **FR-015**: System MUST accept keyboard (Space), mouse click, and touch as
  equivalent primary input, and MUST NOT scroll the page when Space is pressed.
- **FR-016**: System MUST display on-screen instructions for the current state so
  a first-time player always knows what to press next.
- **FR-017**: System MUST pause the round when the page is hidden and resume when
  it becomes visible again.
- **FR-018**: System MUST allow audio to be muted, and MUST NOT attempt to play
  sound before the first user gesture.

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
  earned.
- **SC-005**: The scene animates at a sustained 60fps at 1280×720 on a 5-year-old
  laptop, with simulation speed unchanged across 30–144fps displays.
- **SC-006**: The best score survives closing and reopening the browser tab.
- **SC-007**: The game remains fully playable and legible from 360px to 1920px
  viewport width, on both mouse and touch input.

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
