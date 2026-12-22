## Context

Every prior asset-transparency fix this project has done (dock, rocks/seaweed, water texture, mountains, clouds, the now-removed sand) used the same manual loop: generate/receive an image, run a border-flood-fill + graduated-tolerance-growth + trapped-island removal pass (`fix_scenery.py` and its derivatives, in a scoped Python venv with pillow/numpy/scipy), then verify with both a programmatic scan and a zoomed visual check. That process has caught real, non-obvious bugs before — a border-tone detector with too few candidate colors (`k=3`) completely missed a checkerboard tone once JPEG compression splintered it into near-duplicate colors, and trapped background islands inside thin silhouette gaps (e.g. grass blades) needed a second, non-border-adjacent removal pass. The 34-file fish roster has never been run through this process as a batch — individual fish were only ever touched reactively when a specific visual bug was reported.

## Goals / Non-Goals

**Goals:**
- Every file in `assets/fish/` is confirmed (not assumed) to have a clean alpha channel: no leftover opaque background pixels, no white-tinted translucent halo.
- The audit and the fix are done by different actors (the fix step shouldn't grade its own audit; a separate final re-audit shouldn't grade the fix step's own work) — matches the "implementation vs. independent verification" split that's worked well on the last several changes this session.

**Non-Goals:**
- Not re-touching fish that are already clean — this is a targeted cleanup, not a wholesale re-generation of the roster.
- Not changing sprite dimensions, art style, or content — purely alpha-channel correctness.

## Decisions

**Detecting a "halo" vs. legitimate anti-aliasing.** Both produce partially-transparent edge pixels, so a raw partial-alpha count (used loosely in some earlier verifications this session) isn't sufficient on its own — it flags every correctly-anti-aliased sprite as a false positive. The real test: for each partially-transparent pixel, compare its RGB color against the nearest fully-opaque pixel in the sprite's own silhouette (a local neighborhood search, not a global one, since a multi-colored fish has many legitimate "own colors"). Anti-aliasing blends toward the sprite's *own* adjacent color; a background-removal halo blends toward the *background's* color (white/light, unrelated to the fish's palette at that point). Concretely: flag a partial-alpha pixel as suspect if its (alpha-unmultiplied) RGB is both (a) high-lightness/low-saturation (white/light-gray family) AND (b) meaningfully different in hue from its nearest opaque neighbor — either condition alone isn't enough (a legitimately white/pale fish, and a naturally low-contrast anti-aliased edge, would each trip only one).

**Parallelize the audit by batching files across agents, not by splitting single-file work.** 34 independent files with zero shared state — the same reasoning already used for the mountains/clouds/sand image processing (three agents, one per asset, zero conflict risk since they touched different files). Here it's the same pattern at larger scale: split the 34 files into a handful of batches (e.g. 4 agents × 8-9 files each), each agent runs the audit script (and, if it finds failures, the fix pipeline) on its own batch only, writing only to its own files.

**Independent final re-audit covers all 34 files, not just the ones flagged/fixed.** If the first-pass audit itself has a bug (e.g. the `k=3` color-detection miss from earlier this session), only checking the files it flagged would never catch that — the same failure mode could be silently present in a file the audit incorrectly called "clean." The re-audit is a fresh scan of the whole roster, done by an agent that didn't do the fixing.

## Addendum: second failure signature found during independent re-audit

The section 1 batch passes were tuned for one failure signature — a translucent **halo along the sprite's own silhouette edge**. The independent re-audit (section 2) found a *second, distinct* signature the original methodology didn't check for at all: scattered, low-density **speckle/noise pixels in open background space**, unrelated to any edge — small isolated clusters (2-6px) at moderate-to-visible alpha, floating in areas that should be fully transparent. Confirmed by direct zoomed visual inspection (not just automated flagging, which needed two failed iterations before it reliably told the two signatures apart) on `abyssal_leviathan.png`, `void_ray.png`, `white.png`, `moray.png` (worst case, ~370px), `reefoctopus.png` — independently re-confirmed by the coordinator on `moray.png`. A further ~9 files showed elevated counts of the same statistical pattern without individual zoom-confirmation: `damsel.png`, `channel_squid.png`, `seastar.png`, `lantern_ghost.png`, `lionfish.png`, `boxjelly.png`, `angler.png`, `napoleon.png`, `hammer.png`.

**Detecting this signature**: unlike the edge-halo check (which looks at pixels adjacent to the silhouette), this looks at partial-alpha pixels *far* from any opaque pixel (e.g. >3px via a distance transform) sitting alone or in small clusters in otherwise-empty background — a real background region should be either fully transparent (alpha 0) or absent of any partial-alpha noise entirely. Any such pixel/cluster is background-removal residue by definition (there's no "sprite's own color" explanation available that far from the silhouette), so this check doesn't need the halo check's color/hue comparison — distance-from-silhouette alone is sufficient here.

**Fix**: same removal approach as any other flagged background pixel — zero the alpha on the flagged speckle pixels/clusters, leave the sprite's own silhouette and its edge pixels untouched.

**Scope for the follow-up pass**: re-scan the full 33-file roster (not just the previously-flagged 14) for this signature, since the original batches never checked for it — a file reported "clean" in section 1 was only confirmed clean of edge halos, not of this.

## Addendum 2: third failure signature found *during* the fix-pass-2 rollout

While fixing the speckle signature above, two of the four batch agents independently hit the same wall: a file still looked speckled in a post-fix visual re-check despite scoring zero on the partial-alpha distance check. Root cause: fully-**opaque** (alpha=255) isolated noise pixels/blobs in background space. A partial-alpha-only check is structurally blind to these — there's no "partial" pixel to measure a distance from, the noise itself is fully opaque.

**Detecting this signature**: distance-from-silhouette doesn't work here (opaque noise doesn't have a distance-transform relationship to the "real" silhouette the way translucent halo/speckle does). The working method, converged on independently by two different agents: connected-component labeling on the **any-alpha** mask (`alpha > 0`, 8-connectivity) — the sprite's own silhouette is always the single *largest* connected component (anti-aliasing naturally bridges a multi-part design into one connected region). Every other component is a candidate defect, opaque or not.

**Critical caveat, learned the hard way**: not every non-largest component is noise. Some fish sprites have legitimate art drawn as a genuinely separate connected region — a stylized fin rendered with a visible gap from the body was found and correctly preserved on three different files (`reefshark.png`'s gill-line detail, `trout.png`'s pelvic fin, `white.png`'s dorsal fin) during this pass. Before deleting any non-largest component, check its color: background noise is reliably gray/desaturated (low saturation, no relationship to the sprite's actual palette); real art has real, sprite-consistent color. A component with real color needs a visual check, not an automatic deletion.

**Scope note**: this signature was found late enough that only 2 of 4 batches checked for it as part of their normal pass; the other 2 (including the very first batch from fix pass 1) needed a follow-up round specifically for this. The final independent re-verification (section 5) must check for all three signatures now — there is a real, demonstrated risk of a fourth one existing that nobody has found yet, so "we checked for what we know about" is not the same as "this file is actually clean."

## Risks / Trade-offs

- [Risk] A legitimately white/pale fish species could trip the halo heuristic as a false positive. → Mitigation: the two-condition check (color family AND hue-mismatch-from-neighbor) specifically guards against this; any flagged file should still get a quick visual zoom check before assuming it's actually broken, not just auto-"fixed" on the heuristic's say-so alone.
- [Risk] Fixing a file that didn't actually need it (a bad auto-fix) could degrade otherwise-fine art. → Mitigation: only run the fix pipeline on files that fail the audit; leave everything else untouched, and the final independent re-audit will catch a fix that made things worse just as readily as one that didn't happen at all.
