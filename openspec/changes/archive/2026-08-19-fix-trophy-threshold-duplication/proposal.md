## Why

A code-duplication audit found the "trophy" size threshold (`0.82` — a
catch in the top 18% of its species' weight range) hardcoded three
independent times in `update.ts`: once for the lifetime `st.trophies`
stat counter, and twice for the "★ a monster of its kind" tag / "Trophy
catch!" banner title a player actually sees. Same class of bug as the
gear/skill tooltip-vs-mechanic duplication fixed earlier this session —
retune one copy and the stat silently stops matching what the game
displays. A closer look also found the three copies don't even agree
today: the stat counter uses `>=` (inclusive) while the two display
sites use `>` (exclusive) — a fish landing at exactly the threshold
would count toward the lifetime stat without ever showing "Trophy
catch!". Astronomically rare in practice (kg is a rolled float), but a
real inconsistency once three copies of "the same" number can drift.

## What Changes

- New `TROPHY_SIZE_THRESHOLD = 0.82` constant in `config.ts`, next to
  `sizeFactor()` (the function whose 0..1 output this constant is a
  threshold against).
- All three call sites in `update.ts` read the one constant instead of
  their own hardcoded `0.82`, using the same comparison operator
  (`>=`) at all three — no more inclusive/exclusive mismatch.
- The stat-counter site additionally switches from hand-rolling the
  same ratio `sizeFactor()` already computes
  (`kg >= weight[0] + span * 0.82`) to calling `sizeFactor({ kg,
  species })` directly — the exact same helper `resolveCatch()`
  already calls a few lines earlier in the same function for the
  splash-size multiplier, so this isn't a new dependency, just reusing
  one already in scope.

## Capabilities

skip_specs: true (bug-fix/dedup of an existing tunable, no new
capability surface — this project never tracks capability specs).

## Impact

- `src/config.ts`: new `TROPHY_SIZE_THRESHOLD` constant.
- `src/update.ts`: three call sites (`resolveCatch()`'s stat-counter
  line, and the two `fish.sizeT` checks in the reeling-complete
  branch) switch to the shared constant; the now-unused local `span`
  variable is removed.
