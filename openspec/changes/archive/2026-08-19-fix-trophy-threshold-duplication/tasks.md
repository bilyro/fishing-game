## 1. Config

- [x] 1.1 In `src/config.ts`, add `export const TROPHY_SIZE_THRESHOLD = 0.82;`
      right after `sizeFactor()`'s definition, with a short comment
      noting it's a threshold against `sizeFactor()`'s 0..1 output and
      is shared by the stat counter and the display banner/tag in
      `update.ts` (fix-trophy-threshold-duplication).

## 2. Update.ts call sites

- [x] 2.1 Import `TROPHY_SIZE_THRESHOLD` from `./config` in `update.ts`
      (add to the existing import line).
- [x] 2.2 In `resolveCatch()`, replace
      `const span = species.weight[1] - species.weight[0];` +
      `if (!species.junk && span > 0 && kg >= species.weight[0] + span * 0.82) st.trophies++;`
      with
      `if (!species.junk && sizeFactor({ kg, species }) >= TROPHY_SIZE_THRESHOLD) st.trophies++;`
      (removes the now-unused `span` local).
- [x] 2.3 In the reeling-complete branch, change both
      `fish.sizeT > 0.82` occurrences (the `heavy` tag and the
      `title` ternary) to `fish.sizeT >= TROPHY_SIZE_THRESHOLD`.

## 3. Verification

- [x] 3.1 `npm run build` passes clean (tsc + esbuild).
- [x] 3.2 Standalone script: for a species with a known weight range,
      confirm `sizeFactor({ kg, species })` and the old inline formula
      (`(kg - weight[0]) / (weight[1] - weight[0])`) agree at a few
      sample weights, so the stat-counter site's behavior is
      unchanged by switching to the helper.
- [x] 3.3 In-browser: force a catch at/above the trophy threshold
      (e.g. via the established debug-harness pattern, rolling weight
      near a species' top end) and confirm the "★ a monster of its
      kind" tag, the "Trophy catch!" banner title, and the lifetime
      `stats.trophies` counter all agree on whether that catch counted
      — the exact consistency this change exists to guarantee.
