## Context

`sizeFactor(f: Weighed): number` (`config.ts`) returns 0..1 — how far a
landed weight sits between its species' lightest and heaviest ("0 =
lightest of its kind, 1 = heaviest"). `resolveCatch()` (`update.ts`)
already calls it once, at line ~305, for the catch-splash size
multiplier: `sizeFactor({ kg, species })`. A few lines earlier, at line
279, the trophy-stat check hand-rolls the identical ratio inline
(`kg >= species.weight[0] + span * 0.82`) instead of reusing the
helper already in scope in the same function. Separately, `RoamingFish`
instances carry a precomputed `sizeT` field (set once via
`f.sizeT = sizeFactor(f)` at spawn time, `spawn.ts`), which is what the
two display-facing checks (`fish.sizeT > 0.82`) already read.

## Goals

- One named constant for the trophy threshold, read by all three
  existing call sites.
- The stat counter and the two display sites use the same comparison
  operator (currently they don't: `>=` vs `>`).
- The stat-counter site stops hand-rolling `sizeFactor()`'s own
  formula and calls the helper instead.

## Non-Goals

- No change to the threshold's actual value (0.82) — purely a
  dedup/consistency fix, not a balance change.
- No change to `sizeFactor()` itself or to `RoamingFish.sizeT`'s
  spawn-time computation.
- No change to any other stat/achievement logic that happens to also
  reference size (e.g. `visualScale`) — out of scope, unrelated.

## Decisions

- **`TROPHY_SIZE_THRESHOLD = 0.82`**, exported from `config.ts` right
  next to `sizeFactor()`'s own definition — the two are conceptually a
  pair (a 0..1 output and a threshold against it), so keeping them
  adjacent is more discoverable than filing the constant among the
  unrelated tunables elsewhere in the file.

- **Operator normalized to `>=` everywhere** (matching the stat
  counter's existing operator, not the display sites' `>`) — `>=`
  reads more naturally for a threshold ("at or above the top 18%
  counts"), and picking either consistently closes the gap; `>=` was
  chosen only because it required changing two call sites instead of
  one changing the other two, not for any deeper reason. In practice
  this is unobservable (kg is a rolled float essentially never landing
  on exactly 0.82 of a species' span), so there's no realistic
  behavior change, just closing a latent inconsistency.

- **Stat-counter site reuses `sizeFactor({ kg, species })`** instead of
  its own inline ratio, removing the now-unused `span` local. This
  also means the old `span > 0` guard (protecting against a
  zero-width `weight` range) is no longer written out explicitly —
  `sizeFactor()` already guards the equivalent case internally
  (`|| 1` denominator fallback plus `clampFactor`), so the behavior is
  preserved, just delegated to the helper instead of re-implemented.

## Risks / Trade-offs

- **None expected to be observable in play** — this is a pure
  refactor-for-consistency at a threshold that's practically never hit
  exactly. Included here mainly because the audit that found it
  specifically flagged the drift risk of leaving three independent
  copies of one number, the same reasoning already applied to the
  gear/skill constant fixes earlier this session.
