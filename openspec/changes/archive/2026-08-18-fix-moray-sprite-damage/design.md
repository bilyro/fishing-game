## Context

`fish_fixed/moray.png` (in `/Users/roman/.claude/jobs/dfdb39d5/tmp/`) is a pre-fix snapshot of the whole roster that happened to survive on disk from earlier work — genuinely useful here as ground truth, but it's job-scratch storage, not a durable project asset; don't assume it'll exist for future work. See proposal.md for the confirmed diff evidence (57 of 118 removed pixels are body-adjacent, visually confirmed as perforated head/neck line-art).

## Goals / Non-Goals

**Goals:**
- `moray.png` visually intact again — full decorative line-art restored, no perforation.
- Still free of the genuine background noise the original audit was right to remove (scattered specks, confirmed present in the pre-fix backup too).
- The corrected cleanup method can't repeat this specific failure mode on this file.

**Non-Goals:**
- Not re-auditing or touching any other file — the ground-truth diff already covered the full roster (see proposal.md) and found nothing comparable elsewhere.
- Not building a general "restore from backup" tool/process — this is a one-off fix using a backup that happens to exist, not a new project capability.

## Decisions

**Restore from the pre-fix backup, then re-clean, rather than trying to "un-delete" pixels in the current damaged file.** The backup has the complete, correct source (art + legitimate noise); reconstructing that from the damaged current file would mean guessing at exactly what the deleted line-art pixels used to look like. Starting from the backup is exact, not a guess.

**Corrected noise detection: require true spatial isolation, not just "not the largest component."** The failure mode was structural: a fine decorative pattern can legitimately fragment into components smaller and lower-saturation than "the largest blob," which the old rule couldn't distinguish from real noise. Fix: before deleting a non-main component, check whether it's spatially isolated from the sprite's own silhouette — e.g. does it sit outside a modest dilation (a few px) of the main silhouette's own convex hull / bounding mass, not just "is it a separate labeled component." Real interior/adjacent detail (however fragmented by anti-aliasing) sits within or touching that dilated region; genuine background noise, by definition, sits in open space away from the sprite entirely. This is closer to the original `fix-lakebed-sand-visibility`-era distance-based speckle check than the later connected-component-only method — component analysis alone was the mistake; distance-from-silhouette is the more robust signal and should gate any component-based deletion, not just supplement it.

**Verify against the backup's own background specks, not just "looks clean."** The pre-fix backup's scattered specks are the known-correct list of what should be removed — after re-cleaning, diff the result against the backup once more: remaining differences should be *exactly* those speck locations (now removed) and nothing inside the silhouette.

## Risks / Trade-offs

- [Risk] Restoring from an old backup could reintroduce a defect that was fixed in some *other*, unrelated pass on this file between the backup's timestamp and now. → Mitigation: the backup's only known differences from "correct" are the background specks (confirmed by the original multi-round audit's own findings on this file) — restore, then re-verify against all three known failure signatures (edge halo, partial-alpha speckle, opaque speckle) before calling it done, not just trust the backup blindly.
