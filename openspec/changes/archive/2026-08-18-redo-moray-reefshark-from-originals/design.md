## Context

Both files are 96×96 (moray) and 160×160 (reefshark) sprites, loaded non-blocking via `SPECIES`-driven `assets/fish/<id>.png` paths (`creature-sprites.ts`) — no code involvement, purely asset content. See proposal.md for the history that led here.

## Goals / Non-Goals

**Goals:**
- Both sprites end up genuinely clean — real alpha transparency, no leftover background artifacts, no damaged/missing art — verified against the user's own original, not just an automated heuristic's say-so.
- Don't repeat any of the specific failure modes already discovered and paid for across this project's asset-processing history.

**Non-Goals:**
- Not touching any other fish sprite — scoped to these two, per the user's request.
- Not building a more general/reusable version of the processing pipeline — same one-off script-per-asset approach this project has always used.

## Decisions

**Accumulated lessons to apply, in order of how expensive they were to learn:**

1. **Border-tone detection needs a generous candidate count (k≈16), not a small one.** JPEG compression splinters one visual background tone into many near-duplicate exact colors; too few candidates (k=3 was tried once) misses the true background tone entirely.
2. **Trapped background islands need a dedicated second pass.** Background-toned pixels fully enclosed by the sprite's own silhouette (e.g. visible through gaps in fine detail) never touch the image border, so a border-flood-fill alone leaves them untouched.
3. **Never delete a component just for "not being the largest connected region."** This is the mistake that damaged `moray.png`: fine decorative line-art naturally fragments into small, disconnected-looking pieces once anti-aliasing gaps are accounted for, and can have coincidentally low saturation (thin white highlight strokes) — a rule that treats "not the main blob" as sufficient grounds for deletion will eat real detail. Require genuine spatial isolation (a real gap from the sprite's own core silhouette, not just a separate connected-component label) before treating anything as noise.
4. **Distance/isolation thresholds need per-file calibration, not a fixed magic number.** What counts as "close enough to be real detail" vs. "far enough to be noise" varies by sprite — check the actual gap between the two populations on the specific file (as was done for moray's fix: real detail sat ≤2.24px from the core, genuine noise started at 2.83px) rather than assuming a constant like "3px" works everywhere.
5. **Automated verification alone is not sufficient — ever.** Every round of this saga that skipped a real visual check (not just a script reporting "0 defects found") missed something. Composite over solid mid-gray, zoom in, actually look, on every file, every time — before and after.
6. **Keep a copy of the source before processing.** The fact a pre-fix backup of the whole roster happened to still exist on disk is what made `fix-moray-sprite-damage` possible at all — it was luck, not a deliberate safeguard. This time, explicitly save the original (post-background-removal, pre-any-further-cleanup) version somewhere durable before doing anything else to it, so a mistake is always recoverable without asking the user to regenerate art again.

## Risks / Trade-offs

- [Risk] Redoing from scratch means re-spending the same processing effort a third time on moray specifically. → Mitigation: the user's own dissatisfaction with the current result is reason enough — a technically-clean-per-diff result (which moray now is) isn't the same as "looks good," and only the user can judge that.
