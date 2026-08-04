# Phase 0 Research: Fishing Mini-Game

## R1. Reel-in mechanic

**Decision**: Tension-bar mini-game. A vertical bar holds a moving **target zone**
(the fish) and a player-controlled **tension marker**. Holding the primary input
accelerates the marker upward; releasing lets it fall under gravity. While the
marker overlaps the zone, a catch-progress meter fills; while it does not, a
line-strain meter fills (and drains slowly when back in the zone).

**Rationale**: Gives continuous moment-to-moment tension instead of a single
binary press, and exposes exactly two difficulty knobs — `zoneWidth` and
`zoneSpeed` — that satisfy FR-014 without new code paths per species.

**Alternatives rejected**:
- *Button mashing*: fails Principle III's touch parity and is unpleasant on
  mobile; also difficulty only scales along one axis.
- *Timed QTE prompts*: requires text/arrow prompts, splits attention from the
  scene, and reads as a different genre.
- *Tug-of-war meter*: similar feel but harder to communicate at a glance without
  a tutorial, conflicting with SC-001.

## R2. Bite detection

**Decision**: Each frame, for each fish, compute distance from the fish's mouth to
the hook. Inside `BITE_RADIUS` the fish enters an `interested` state and steers
toward the hook; after `INTEREST_DELAY` it bites, opening the reaction window.
A per-species `bitePower` scales how likely a fish is to commit rather than veer
off, so junk bites often and rare fish are coy.

**Rationale**: Makes hook depth (FR-003) the actual driver of bites (FR-004), so
the player's placement decision matters. A pure random timer would make depth
control decorative.

**Alternatives rejected**:
- *Timed random bites*: simplest, but makes FR-003 meaningless.
- *Instant bite on contact*: no telegraph, so misses feel unfair and violate the
  readability the reaction window depends on.

## R3. Audio

**Decision**: One lazily created `AudioContext`, instantiated inside the first
user-gesture handler. Three cues, all synthesized: **bite** (short rising
triangle blip), **land** (two-note major-third chime), **snap** (fast descending
sawtooth with a quick gain drop). A `muted` flag gates playback; the graph is
never torn down.

**Rationale**: Satisfies FR-018 and browser autoplay policies without shipping
audio files (Principle II). Synthesized cues keep the file tiny.

**Alternatives rejected**:
- *Base64-embedded WAV/MP3*: inflates file size well past the budget and adds
  decoding complexity for three sounds.
- *`AudioContext` at load*: browsers start it suspended and log warnings, which
  the constitution treats as a defect.

## R4. Canvas sizing and layout

**Decision**: Fixed virtual coordinate space of 1280×720. Each resize sets the
canvas backing store to `clientWidth * devicePixelRatio` and computes a uniform
scale plus letterbox offsets applied via `setTransform`. All game math stays in
virtual units.

**Rationale**: One coordinate system for all viewports (SC-007), crisp text on
HiDPI, and no per-element responsive logic.

**Alternatives rejected**:
- *Raw pixel coordinates*: every tuning constant becomes viewport-dependent.
- *DOM/CSS HUD over canvas*: two layout systems to keep in sync; the HUD is
  simple enough to draw in-canvas.

## R5. Frame timing and pausing

**Decision**: `requestAnimationFrame` loop computing `dt = min((now - last) / 1000, 0.05)`.
All motion multiplies by `dt`. `visibilitychange` sets `phase = 'paused'` when
hidden and restores the previous phase plus resets `last` when visible.

**Rationale**: Delta-time integration satisfies Principle IV and SC-005 across
30–144fps. The 50ms clamp prevents a single long stall from teleporting fish
through the hook. Pausing satisfies FR-017 and prevents the countdown draining
unattended.

**Alternatives rejected**:
- *Fixed per-frame step*: game runs at double speed on 120Hz displays.
- *Fixed-timestep accumulator*: correct but heavier than this game's physics
  needs, and adds a concept the reader must hold (Principle V).

## R6. Persistence

**Decision**: `loadBest()` / `saveBest(n)` wrap `localStorage` in try/catch and
validate with `Number.isFinite`. Failure returns 0 and disables saving for the
session, silently.

**Rationale**: Safari blocks `localStorage` on some `file://` configurations; a
thrown `SecurityError` at boot would take the whole game down, violating SC-002.

**Alternatives rejected**:
- *Unguarded `localStorage`*: crashes the game in private browsing.
- *IndexedDB*: async complexity for one integer.

## R7. Randomness

**Decision**: One seeded LCG exposed as `rng()`, seeded from `Date.now()` at boot
but assignable via a `SEED` constant in `CONFIG` for reproduction.

**Rationale**: Principle IV requires reproducible runs when diagnosing a bug;
`Math.random()` cannot be pinned.

**Alternatives rejected**:
- *`Math.random()` everywhere*: no reproduction path for "the fish escaped weirdly."

## Open questions

None. All spec items resolved; no `NEEDS CLARIFICATION` markers remain.
