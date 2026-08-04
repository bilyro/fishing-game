# Phase 1 Data Model: Fishing Mini-Game

All state lives in one module-scope object, `state`. `render()` reads it and never
writes it. `setPhase()` is the only writer of `state.phase`.

## Virtual coordinate space

1280 × 720 virtual units. `WATER_TOP = 250`; water occupies y ∈ [250, 720].
Hook depth is expressed in virtual y.

## Entities

### Species (static table, `SPECIES`)

| field | type | meaning |
|-------|------|---------|
| `id` | string | stable key, e.g. `"minnow"` |
| `name` | string | display name in the catch banner |
| `points` | int | score awarded when landed (0 for junk) |
| `weight` | number | relative spawn probability |
| `length` | number | drawn body length in virtual units |
| `color` | string | body fill |
| `accent` | string | fin/stripe fill |
| `speed` | number | horizontal swim speed, units/sec |
| `depth` | [min, max] | preferred depth band in virtual y |
| `shape` | string | which branch of `drawCreature()` renders it |
| `range` | [min, max] | stretch of the lake it occupies, as a fraction of width |
| `bitePower` | 0..1 | likelihood of committing to a bite |
| `zoneWidth` | number | reel target-zone height, fraction of bar |
| `zoneSpeed` | number | reel target-zone travel speed |
| `pull` | number | catch fill rate multiplier on `PROGRESS_RATE` |
| `grip` | number | strain multiplier — scales build up, divides recovery |
| `lungeEvery` | number | seconds between special moves (999 = never) |
| `trait` | string | which special move: lunge / inflate / ink / dark / pinch / none |
| `tier` | string | difficulty label shown to the player |
| `junk` | bool | true for boot / can |

Nine rows ship: `sardine` (common, 10pts), `crab` (20), `clown` (30), `puffer`
(55), `squid` (80), `marlin` (150), `angler` (rare, 250), `boot` and `can`
(junk, 0).

**Difficulty is monotonic in point value** (FR-014). All five reel parameters move
together as value rises, so a more valuable creature is never an easier fight:

| species | pts | zoneWidth | zoneSpeed | pull | grip | fights back |
|---------|-----|-----------|-----------|------|------|-------------|
| boot / can | 0 | 0.48 | 0.050 | 2.20 | 0.30 | never |
| sardine | 10 | 0.44 | 0.070 | 1.90 | 0.45 | never |
| crab | 20 | 0.37 | 0.100 | 1.50 | 0.65 | 4.5s |
| clown | 30 | 0.32 | 0.135 | 1.25 | 0.82 | 3.8s |
| puffer | 55 | 0.26 | 0.165 | 1.00 | 1.00 | 3.0s |
| squid | 80 | 0.21 | 0.200 | 0.82 | 1.15 | 2.4s |
| marlin | 150 | 0.18 | 0.215 | 0.70 | 1.20 | 2.3s |
| angler | 250 | 0.17 | 0.230 | 0.62 | 1.25 | 2.2s |

**Hard constraint (FR-023)**: the tension marker's terminal speed is
`accel × dt / (1 - damping)` ≈ 0.40/s rising and 0.31/s falling. Any `zoneSpeed`
at or above 0.31 lets the zone outrun the marker and makes the catch impossible —
an earlier tuning pass shipped 0.46–0.70 here and measured a 0% land rate on the
top three species. Keep `zoneSpeed` below ~0.24, and keep trait multipliers from
pushing it past the marker's fall speed for more than a moment.

### Fish (runtime instance)

| field | type | meaning |
|-------|------|---------|
| `species` | Species | reference into the table |
| `x`, `y` | number | virtual position |
| `dir` | ±1 | facing / travel direction |
| `speed` | number | current speed (species speed ± jitter) |
| `wobblePhase` | number | drives the sine bob and tail animation |
| `mood` | `'roam' \| 'interested' \| 'spooked'` | steering behavior |
| `interestT` | number | seconds spent interested, drives bite commit |
| `spookT` | number | seconds left bolting away after being spooked by a jig |
| `puff` | 0..1 | pufferfish inflation, eased toward its target each frame |

### Hook

| field | type | meaning |
|-------|------|---------|
| `x`, `y` | number | current position of the lure |
| `targetX` | number | distance the player is steering toward |
| `targetY` | number | depth the player is steering toward |
| `castT` | number | elapsed flight time during the cast arc |
| `jigT` | number | seconds left on the current lure twitch |
| `cooldown` | number | seconds until another jig is allowed |
| `fish` | Fish \| null | the biting/hooked creature |

### Reel (active only in `reeling`)

| field | type | meaning |
|-------|------|---------|
| `marker` | 0..1 | tension marker position along the bar |
| `vel` | number | marker velocity |
| `zone` | 0..1 | target-zone center |
| `zoneDir` | ±1 | zone travel direction |
| `zoneWidth` | number | from species |
| `progress` | 0..1 | catch progress; 1 ⇒ landed |
| `strain` | 0..1 | line strain; 1 ⇒ snapped |

### Round

| field | type | meaning |
|-------|------|---------|
| `timeLeft` | number | seconds remaining |
| `score` | int | current score |
| `catches` | Catch[] | resolved landings this round |
| `endPending` | bool | timer hit 0 while reeling; end after resolve |

### Catch

`{ speciesId, name, points, landed: bool }`

### Persisted

`localStorage["fishing.bestScore"]` — integer as string. Read/write via
`loadBest()` / `saveBest()`, both try/catch-guarded.

## State machine

`state.phase` is one of:

| phase | meaning | player input does |
|-------|---------|-------------------|
| `ready` | title screen, round not started | start the round |
| `aiming` | charging the cast power meter | hold to charge, release to cast |
| `casting` | line arcing out | ignored |
| `sinking` | hook descending to `targetY` | ignored |
| `waiting` | lure in water, fishing | tap = jig; steering keys = move the lure |
| `biting` | fish on, reaction window open | set the hook |
| `reeling` | tension mini-game running | hold = raise marker |
| `resolving` | catch banner showing | ignored (auto-advance) |
| `paused` | tab hidden | ignored |
| `over` | round summary | restart |

### Transitions

| from | trigger | to | side effects |
|------|---------|----|--------------|
| `ready` | primary input | `aiming` | reset round, seed lake, init audio |
| `aiming` | hold input | `aiming` | power meter sweeps up and back (FR-019) |
| `aiming` | release input | `casting` | cast distance fixed from the meter |
| `casting` | arc complete | `sinking` | lure enters water, splash |
| `sinking` | reaches `targetY` | `waiting` | — |
| `waiting` | steering input | `waiting` | move `targetX`/`targetY` (FR-003, FR-020) |
| `waiting` | tap input | `waiting` | jig: attract nearby, maybe spook (FR-021) |
| `waiting` | creature commits | `biting` | bite cue + open reaction window (FR-004) |
| `waiting` | reeled back to the dock | `aiming` | recast without penalty |
| `biting` | input inside window | `reeling` | init reel from species (FR-005) |
| `biting` | window expires | `resolving` | it escapes, `landed: false` |
| `reeling` | trait timer fires | `reeling` | creature's special move (FR-014) |
| `reeling` | `progress >= 1` | `resolving` | landed, award points × combo (FR-007/8/22) |
| `reeling` | `strain >= 1` | `resolving` | line snaps, no points, combo reset |
| `resolving` | banner timeout | `aiming` or `over` | `over` if `timeLeft <= 0` or `endPending` |
| any playing phase | `timeLeft <= 0` | `over` | deferred if `phase === 'reeling'` (FR-009) |
| any playing phase | tab hidden | `paused` | remember prior phase (FR-017) |
| `paused` | tab visible | prior phase | reset `dt` clock |
| `over` | primary input | `ready`→`idle` | reset score/timer (FR-011) |

## Invariants

1. `state.phase` is only assigned inside `setPhase()`.
2. `hook.fish` is non-null exactly in `biting` and `reeling`.
3. `reel` is non-null exactly in `reeling`.
4. `round.score` is monotonically non-decreasing within a round.
5. Every phase has a non-empty HUD prompt string (FR-016).
6. `dt` passed to update is always in (0, 0.05].
