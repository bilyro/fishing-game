## Context

See proposal.md - Why. `frame()` (`boot.ts`) is the game's entire render
loop — `update(dt); render(); requestAnimationFrame(frame);` — and nothing
currently protects the trailing `requestAnimationFrame(frame)` call from an
exception thrown earlier in the same function. Today that's this one
negative-`dt` → negative-array-index path; there's no guarantee it's the
only one that could ever exist.

## Goals / Non-Goals

**Goals:**
- `state.time` can never go negative, so `seasonFrac()`/`dayFrac()` never
  produce a negative fraction and `SEASON_ORDER[idx]` is never indexed out
  of bounds.
- The render loop should survive an unexpected exception rather than
  freezing the game permanently — a stricter fix than just patching the one
  known trigger.

**Non-Goals:**
- Not changing any normal-case time-based behavior (day/night cycle, season
  crossfade, weather) — only the unreachable-during-normal-play negative
  branch.
- Not adding general error reporting/telemetry — this game has none by
  design (see the security review earlier this session: no network calls
  anywhere), and that's staying true. A caught frame error can `console.error`
  locally; it must not phone anywhere.

## Decisions

**Clamp `dt` to non-negative at the source, in `frame()`:**
`Math.max(0, Math.min((now - last) / 1000, 0.05))`. This is the actual root
cause — fixing it here means `state.time` can never accumulate a negative
offset in the first place, protecting every downstream consumer
(`dayFrac()`, `seasonFrac()`, anything else that reads `state.time` in the
future), not just `currentSeason()`.

**Also harden `currentSeason()`'s indexing directly**, as defense-in-depth:
use a proper non-negative modulo (`((frac % 1) + 1) % 1` or equivalent)
instead of relying solely on `dt` never going negative again. Two
independent layers here is deliberate — the `dt` clamp is the real fix, the
safe-mod is a backstop in case some other future code path ever sets
`state.time` directly (nothing does today, but nothing prevents it either).

**Wrap `frame()`'s `update(dt); render();` pair in a try/catch that logs via
`console.error` and still reaches `requestAnimationFrame(frame)`.** This is
the deeper fix per the same reasoning `fix-shop-unlock-badge-overlap` and
this session's earlier code-review passes used: a special-cased patch for
one known trigger is a bandaid; a game whose entire render loop can be
permanently killed by any single bad frame (this bug, or a future one
nobody's found yet) is the actual fragile mechanism. Catching and recovering
at the loop level is the generalization — this bug's specific fix still
lands too, but stops being the only thing standing between one exception and
a fully frozen game.

Alternative considered: only fix the specific `dt`/indexing bug, skip the
try/catch. Rejected — costs a few lines, meaningfully changes "any bug
freezes the whole game forever" into "a bug degrades one frame," and this
session found this exact failure mode by accident once already.

## Risks / Trade-offs

- [A try/catch around the render loop could mask a real bug by "recovering"
  silently] → Mitigation: still `console.error`s the caught exception with
  its stack, so it's visible in devtools/logs during development; it just
  stops being fatal to the whole session for the player.
- [Swallowing one bad frame's `update(dt)` could leave `state` partially
  mutated if the throw happens mid-update] → Existing behavior already
  assumes `update()` either fully succeeds or the game is already broken
  (no rollback exists today); this change doesn't make that better or worse,
  it just stops one bad frame from also killing every frame after it.
