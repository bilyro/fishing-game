## Why

Discovered while verifying `fix-shop-unlock-badge-overlap` (archived
separately): a fresh page load in a headless browser reproducibly threw
`TypeError: Cannot read properties of undefined (reading 'tint')` from
`currentSeason()` (`state.ts`), called from `render()`, called from `frame()`
— the game's own per-frame render loop. Because `frame()`'s trailing
`requestAnimationFrame(frame)` call is never reached when an earlier line in
the same function throws, this crash would freeze the entire game (input
still registers, but nothing ever renders again) on whatever frame it hits.

## What Changes

- Make `state.time` (and everything derived from it — `dayFrac()`,
  `seasonFrac()`/`currentSeason()`) robust against ever going negative, so
  `SEASON_ORDER[idx]` can never be indexed out of bounds.
- Fix at the root cause (where `dt`/`state.time` can go negative), not just
  patch the one call site the crash happened to surface on — `dayFrac()`
  has the identical `% 1` pattern and the identical vulnerability, it just
  doesn't index an array, so it wouldn't throw, only render a wrong lighting
  value for a frame.
- No change to normal-case day/night or season behavior — this only affects
  the edge case where `dt` (the per-frame delta time) is negative or zero,
  which never happens during ordinary play.

## Capabilities

Pure robustness/bug fix, no new or changed player-facing behavior under
normal conditions. `skip_specs: true` is set.

### New Capabilities
(none)

### Modified Capabilities
(none)

## Impact

- **Files**: likely `src/boot.ts` (`frame()`'s `dt` calculation) as the
  primary fix, and `src/state.ts` (`currentSeason()`'s array indexing) as
  defense-in-depth — exact scope to be confirmed in design.md.
- **Root cause (current best understanding)**: `frame()` computes
  `dt = Math.min((now - last) / 1000, 0.05)` — clamped on the upper end
  only. If `now < last` on some frame (a browser/engine timing edge case;
  reproduced reliably in headless Chromium, cause on real devices/browsers
  unconfirmed), `dt` goes negative, `state.time` accumulates a small
  negative offset, and `seasonFrac()`'s `(state.time / CONFIG.SEASON_SECONDS)
  % 1` returns a negative fraction — JS's `%` preserves the sign of a
  negative dividend, so `Math.floor(frac * 4) % 4` can come out negative
  too, and `SEASON_ORDER[-1]` is `undefined`.
- **Severity**: a full render-loop freeze if triggered — the game keeps
  accepting input but never draws another frame. Not confirmed yet whether
  this is reachable on real hardware/production browsers or only in the
  headless test environment; worth treating as real until ruled out, given
  the underlying array-indexing bug is genuine either way.
