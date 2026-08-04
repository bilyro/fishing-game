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
| `bitePower` | 0..1 | likelihood of committing to a bite |
| `zoneWidth` | number | reel target-zone height, fraction of bar |
| `zoneSpeed` | number | reel target-zone travel speed |
| `junk` | bool | true for boot / can |

Six rows ship: `minnow` (common, 10pts), `perch` (25), `bass` (60), `goldenKoi`
(rare, 150), `boot` (junk, 0), `can` (junk, 0). Rarity and difficulty move
together: higher `points` ⇒ lower `weight`, narrower `zoneWidth`, faster
`zoneSpeed` (FR-014).

### Fish (runtime instance)

| field | type | meaning |
|-------|------|---------|
| `species` | Species | reference into the table |
| `x`, `y` | number | virtual position |
| `dir` | ±1 | facing / travel direction |
| `speed` | number | current speed (species speed ± jitter) |
| `wobblePhase` | number | drives the sine bob and tail animation |
| `mood` | `'roam' \| 'interested' \| 'biting' \| 'gone'` | steering behavior |
| `interestT` | number | seconds spent interested, drives bite commit |

### Hook

| field | type | meaning |
|-------|------|---------|
| `x` | number | fixed under the rod tip |
| `y` | number | current depth |
| `targetY` | number | depth the player is steering toward |
| `fish` | Fish \| null | the biting/hooked fish |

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
| `idle` | line reeled in, rod ready | cast |
| `casting` | line arcing out | ignored |
| `sinking` | hook descending to `targetY` | ignored |
| `waiting` | hook in water, fishing | tap = reel in; hold = raise/lower depth |
| `biting` | fish on, reaction window open | set the hook |
| `reeling` | tension mini-game running | hold = raise marker |
| `resolving` | catch banner showing | ignored (auto-advance) |
| `paused` | tab hidden | ignored |
| `over` | round summary | restart |

### Transitions

| from | trigger | to | side effects |
|------|---------|----|--------------|
| `ready` | primary input | `idle` | reset round, seed fish, init audio |
| `idle` | primary input | `casting` | play cast arc |
| `casting` | arc complete | `sinking` | hook enters water |
| `sinking` | reaches `targetY` | `waiting` | — |
| `waiting` | hold input | `waiting` | steer `targetY` deeper/shallower (FR-003) |
| `waiting` | fish commits | `biting` | bite cue + open reaction window (FR-004) |
| `waiting` | tap input | `idle` | manual reel-in, no penalty (edge case) |
| `biting` | input inside window | `reeling` | init reel from species (FR-005) |
| `biting` | window expires | `resolving` | fish escapes, `landed: false` |
| `waiting`/`sinking` | input during no bite | `resolving` | false strike, no points (edge case) |
| `reeling` | `progress >= 1` | `resolving` | landed, award points (FR-007, FR-008) |
| `reeling` | `strain >= 1` | `resolving` | line snaps, no points (FR-007) |
| `resolving` | banner timeout | `idle` or `over` | `over` if `timeLeft <= 0` or `endPending` |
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
