## Why

The `audit-fish-sprite-transparency` change (archived 2026-08-18) damaged `assets/fish/moray.png` (in-game "Coral Moray") while removing background noise — confirmed by the user's report ("appearing as picture is broken in some parts and have no color") and verified conclusively by pixel-diffing the current file against a pre-fix backup that happened to still exist on disk (`/Users/roman/.claude/jobs/dfdb39d5/tmp/fish_fixed/moray.png`, predating any of that audit's fix passes). 118 pixels were removed overall; 57 of them (48%) sit directly adjacent to the sprite's own remaining body, not out in open background — a visual overlay confirms these are scattered densely across the eel's head/neck decorative line-art, exactly matching the reported "broken/no color" appearance (perforated detail work, not missing background).

**Root cause**: the audit's later fix passes detected background noise via connected-component analysis, treating "the sprite's own silhouette is always the single largest connected component; delete every other component (after a coarse saturation check)" as the rule. Moray's fine decorative line-art — thin white highlight strokes forming a scale pattern — naturally fragments into many small, disconnected components once you account for anti-aliasing gaps, some individually smaller than genuine background noise blobs, and thin white strokes read as low-saturation just like gray noise does. The heuristic couldn't tell the two apart and deleted real art.

**Scope check already done**: the same pre-fix backup exists for all 33 real fish files, so a ground-truth diff (not a heuristic) was run against the entire roster during investigation. `moray.png` is a clear outlier. The user's other flagged fish, `reefshark.png`, shows **zero** body-content difference from its pre-fix state — whatever looks off there isn't something this session's audit changed. `white.png` and `void_ray.png` (the next-highest "pixels removed near body" counts) were visually confirmed to be trivial, correct edge-trim edits, not damage. This change is scoped to `moray.png` only.

## What Changes

- Restore `moray.png`'s real body content from the pre-fix backup (which still has the fully intact original art, plus the original scattered background specks that legitimately needed removing).
- Re-apply background-only cleanup with a corrected method: require genuine spatial isolation from the sprite's own silhouette (a real gap, not just "not the single largest component") before treating anything as noise — so fine interior/adjacent detail can never be swept up again regardless of its size or saturation.
- No other files touched — the rest of the roster already checked out clean against the same ground-truth backup.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — asset restoration/fix, no gameplay or rendering-code behavior change; see `skip_specs: true`)

## Impact

- `assets/fish/moray.png`: restored + re-cleaned in place.
- No `.ts` source changes.
