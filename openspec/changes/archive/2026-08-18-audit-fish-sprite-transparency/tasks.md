## 1. Audit + fix (parallel agents, batched by file)

- [x] 1.1 Split the 34 files in `assets/fish/` into 4 batches (9/9/8/8) across 4 parallel agents.
- [x] 1.2 Each batch ran the halo/background-remnant audit (opaque near-white pixels; partial-alpha pixels both light/desaturated AND hue-mismatched from their nearest opaque neighbor) against every file in its batch.
- [x] 1.3 3 files failed and were fixed: `boot.png` (10 halo px), `can.png` (7 halo px), `ray.png` (46 halo px) — all re-scanned clean afterward, silhouettes visually confirmed intact before/after.
- [x] 1.4 All 4 batches reported. Consolidated results:

  | File | Result | Notes |
  |---|---|---|
  | abyssal_leviathan, angler, bluegill, boxjelly, channel_squid, clown | PASS | — |
  | **boot** | FIXED | 10 halo px removed |
  | **can** | FIXED | 7 halo px removed |
  | crab | PASS | 1 pixel at alpha=2 flagged but left — imperceptible, fixing risk not worth it for something invisible |
  | cuttlefish, damsel, eel, hammer, jelly, lantern_ghost, lionfish | PASS | — |
  | hermitcrab | PASS | 3 flagged pixels below fail threshold, visually confirmed as a legitimate shell highlight |
  | marlin, minnow, moray, napoleon, puffer, reefoctopus, reefshark | PASS | — |
  | **ray** | FIXED | 46 scattered halo specks removed, ray's own art unchanged |
  | sardine, seastar, squid, stingray, trout, void_ray, white | PASS | — |
  | tigershark | PASS | 4 borderline pixels flagged, visually confirmed false positive (natural anti-aliasing) |

  **Anomaly found, not part of the fish roster**: `assets/fish/dock.png` (1568×672px) is not a fish sprite — doesn't match the real `assets/dock.png`, and no species id `"dock"` exists anywhere in the code (`creature-sprites.ts` loads `assets/fish/<species-id>.png` per known species id; grepped, no match). It's an orphaned, unused file. Left untouched — not a transparency bug, and not authorized to delete files unilaterally. Flagged for the user to decide.

## 2. Independent re-audit (separate agent, full roster)

- [x] 2.1 Re-ran the audit from scratch with an independently-written script (not reusing a batch agent's script), against all 33 real fish files (dock.png excluded, confirmed non-fish). The first two script iterations both produced false positives (a naive light/desaturated threshold flagged legitimate light body parts like ray's own white belly markings as "background"; a border-tone-sampling approach got contaminated when a fish's own art touched the crop edge) — both ruled out by direct visual inspection before being trusted. See design.md's methodology; it undersold how easy it is to get this wrong even with the right general idea.
- [x] 2.2 Spot-checked programmatically-flagged-clean files visually — this is what caught the finding below. Confirmed `boot.png`, `can.png`, `ray.png` (the 3 batch-reported fixes) are genuinely clean and their fixes didn't damage the art. Confirmed `reefshark.png` is genuinely clean despite superficially similar stats to affected files (its partial-alpha pixels are legitimate internal detail — gill lines — not background residue).
- [x] 2.3 **Found a real, distinct defect the batch agents' methodology did not check for and did not catch.**

  **New failure signature**: scattered, low-density speckle/noise pixels in otherwise-fully-transparent background regions — small isolated clusters (2-6px) at moderate-to-visible alpha, unrelated to the sprite's own silhouette edge. Different from the "halo along the edge" pattern the batch agents were tuned to find (and correctly found, in boot/can/ray) — this is noise scattered *away* from the edge, in open background space. Visually confirmed via zoomed mid-gray composites (not just automated flagging) on:
  - **abyssal_leviathan.png** — clearly visible
  - **void_ray.png** — clearly visible
  - **white.png** — clearly visible, ~88 pixels in small scattered clusters
  - **moray.png** — clearly visible, tan-tinted, largest count (~370 pixels)
  - **reefoctopus.png** — clearly visible

  A broader set showed elevated counts of the same signature (partial-alpha pixels >3px from any opaque pixel) in an automated pass, consistent with the same defect but **not individually zoom-confirmed by me** — flagged as needing follow-up, not asserted as failing: `damsel.png`, `channel_squid.png`, `seastar.png`, `lantern_ghost.png`, `lionfish.png`, `boxjelly.png`, `angler.png`, `napoleon.png`, `hammer.png`.

  Files checked and confirmed to NOT have this issue: `reefshark.png` (zoom-confirmed), `boot.png`/`can.png`/`ray.png` (zoom-confirmed, the batch fixes), plus low automated counts on `trout.png`, `sardine.png`, `stingray.png`, `minnow.png`, `eel.png`, `jelly.png`, `squid.png`, `crab.png`, `hermitcrab.png`, `bluegill.png`, `clown.png`, `cuttlefish.png`, `marlin.png`, `puffer.png`, `tigershark.png`.

## 3. Wrap up

- [x] 3.1 Confirmed done — see section 7's final scoped re-verification. All 33 real fish sprites clean; `dock.png` confirmed as an out-of-scope orphaned file, untouched.
- [x] 3.2 `npm run build` clean.
- [x] 3.3 Loaded the game locally, confirmed no console errors and no 404s for any fish asset including the 3 fixed files — all load correctly. Did not reach a live in-game catch of boot/can/ray specifically (would require RNG-dependent gameplay); relied on the direct asset-load check plus the isolated visual confirmation instead, which covers what actually matters (the PNG bytes render correctly — `drawImage()` doesn't treat these specially).

## 4. Fix pass 2: scattered background speckle (found during independent re-audit)

The section 2 independent re-audit found a second, distinct failure signature the section 1 batches never checked for — see design.md's addendum. Confirmed by the coordinator directly on `moray.png` (visibly dozens of scattered tan specks across the background, unrelated to the eel's own silhouette).

- [x] 4.1 Re-scanned the full 33-file real-fish roster in 4 parallel batches (same file split as section 1, with `dock.png` excluded and `moray.png` reassigned so every real fish was covered).
- [x] 4.2 Fixed every file that failed. **A third failure signature emerged mid-pass** (not in the original directive): fully-**opaque** (alpha=255) isolated noise blobs, which a partial-alpha-only distance check structurally cannot see. Two batches (2 and 4) independently discovered this while investigating why a "fixed" file still looked speckled, converged on the same fix (connected-component analysis on the any-alpha mask — the sprite's own silhouette is always the single largest component; anything else is a candidate defect, checked against the sprite's own palette/saturation before removal to protect real disconnected art like a separately-drawn fin). Batch 1 was resumed with this refined method after the fact, since its original narrower check would have missed it (confirmed: it did — 4 more files needed a second fix).
- [x] 4.3 Re-verified: every fixed file confirmed clean of edge-halo, partial-alpha speckle, AND opaque speckle after fixing.
- [x] 4.4 Visually zoom-confirmed fixes across all 4 batches (before/after, composited over mid-gray) — no damage to any sprite's own art. Real disconnected art details were explicitly identified and preserved, not deleted: `reefshark.png`'s gill-line detail, `trout.png`'s pelvic fin, `white.png`'s dorsal fin.
- [x] 4.5 Consolidated per-file results (33 real fish + 1 excluded orphan):

  | File | Result |
  |---|---|
  | bluegill, crab, cuttlefish, marlin, puffer, tigershark | Clean — no action needed at any point |
  | clown (1px, α=2), hermitcrab (2px) | Left untouched — imperceptible, same "not worth the risk for something invisible" call as before |
  | boot, can | Fixed in pass 1 (edge halo) — pass 2 found no additional issue |
  | ray | Fixed in pass 1 (edge halo, 46px) — pass 2 found no additional issue |
  | abyssal_leviathan | Fixed — pass 2 partial-alpha (39px) + opaque blobs (45 components, 1327px, found on the follow-up pass) |
  | angler | Fixed — partial (111px) + opaque (14 components, 157px) |
  | boxjelly | Fixed — partial (110px) + opaque (2 components, 32px) |
  | channel_squid | Fixed — partial (184px) + opaque (19 components, 132px) |
  | damsel | Fixed — 191px (partial + opaque combined) |
  | eel | Fixed — 35px |
  | hammer | Fixed — 551px |
  | jelly | Fixed — 13px |
  | lantern_ghost | Fixed — 286px |
  | lionfish | Fixed — 135px |
  | moray | Fixed — 645px (worst case, coordinator-confirmed) |
  | minnow | Fixed — 10px, tail-tip false-positive risk identified and avoided |
  | napoleon | Fixed — 433px across 21 islands |
  | reefoctopus | Fixed — 6px |
  | reefshark | Fixed — 13px removed, 11px legitimate gill-line detail explicitly preserved |
  | sardine | Fixed — 40px (34 partial + 6 opaque) |
  | seastar | Fixed — 171px |
  | squid | Fixed — 16px (9 partial + 7 opaque) |
  | stingray | Fixed — 59px (32 partial + 27 opaque) |
  | trout | Fixed — 74px removed, ~25px legitimate pelvic fin explicitly preserved |
  | void_ray | Fixed — 341px (72 partial + 269 opaque) |
  | white | Fixed — 725px (88 partial + 637 opaque), legitimate dorsal fin explicitly preserved |

  **22 of 33 files needed a pass-2 fix** (on top of the 3 pass-1 edge-halo fixes) — this was a much larger latent problem across the roster than the first audit round suggested.

## 5. Final independent re-verification

- [x] 5.1 Wrote a fresh, independent audit script (own implementation of all three known signatures, not reused from any batch agent) and ran it against all 33 real fish files. 15/33 flagged by at least one automated check. Every flag was then individually visually inspected (zoomed, composited over mid-gray) before being trusted — automated output alone was not sufficient, consistent with this task's whole history.
- [ ] 5.2 **NOT clean. 5 files confirmed to still have real, visible background noise that survived both fix passes:**

  | File | What's still there | Evidence |
  |---|---|---|
  | `hammer.png` | 2 separate gray speckle blobs near the tail | Visually confirmed, clearly visible zoomed over gray — both gray/desaturated (sat 0.004-0.005), no relation to the shark's blue-gray palette |
  | `lantern_ghost.png` | 2 separate gray speckle blobs | Same signature, sat 0.009-0.019 |
  | `moray.png` | 3 separate tan/brown speckle blobs | **Despite being the "worst case, most thoroughly fixed" file in pass 2 (645px removed)** — residue remains. Visually confirmed at 3 different locations, none matching the eel's green palette |
  | `boxjelly.png` | A cluster of ~15-20px of gray speckle, upper-right of frame | Clearly visible in a full-image view, no zoom needed. **My own connected-component script scored this file as having only 1 component (i.e. missed it entirely)** — a single very-low-alpha pixel (alpha=1) apparently bridges the noise cluster to the main jellyfish body under 8-connectivity on the any-alpha mask, defeating the "largest component = sprite, everything else = noise" logic. This is a **real gap in the pass-2 detection method itself**, not just an execution miss — the original batch fixes likely had the same blind spot, which is why this survived two rounds. Confirmed by direct pixel inspection (a low-alpha trail exists) and by the fact the visible speckle is obvious on sight but my script's component analysis didn't isolate it. |
  | `reefoctopus.png` | A gray/tan streak at the left edge (~12+ px, some at alpha up to 238) | Visually confirmed; color is flat gray/tan, unrelated to the octopus's orange palette. The file was already "fixed" once (6px) in pass 2 — this streak was missed by that fix, at a different location |

  **Confirmed FALSE POSITIVES from my own audit script — investigated and ruled out as real issues (no action needed):**
  - `white.png` — flagged component is the legitimate separately-drawn dorsal fin (sat 0.41, real shark-gray color, visually intact and correctly connected via anti-aliasing gap in the art style). Preserved-art case from design.md confirmed intact.
  - `reefshark.png` — flagged components are the legitimate gill-line detail (sat 0.26/0.55, real color); flagged "speckle" pixels are soft tail-tip/edge anti-aliasing my distance threshold miscounted as "far" from the silhouette. Preserved-art case from design.md confirmed intact. Visually clean.
  - `minnow.png` — flagged "speckle" is legitimate dark-navy tail-fin-tip anti-aliasing (thin, sparse geometry sits >3px from the main opaque blob by Euclidean distance despite being visually and structurally part of the tail) — this is exactly the false-positive risk the pass-2 batch agent already identified and correctly avoided; my cruder script re-flagged the same non-issue.
  - `marlin.png`, `tigershark.png` — high halo counts (9 each) traced to my color/hue-mismatch heuristic getting confused by the fish's own complex internal shading (marlin's light-belly/dark-back transitions, tigershark's stripe pattern) — visually confirmed completely clean, no background noise anywhere.
  - `trout.png` — single flagged pixel, visually confirmed imperceptible/non-issue near the mouth outline.
  - `sardine.png` — single-pixel-scale flags (1 component + 3 halo), visually confirmed clean, same imperceptible-magnitude precedent as `crab.png`'s alpha=2 pixel.
  - `hermitcrab.png` — same magnitude/pattern as the already-confirmed "legitimate shell highlight" finding from section 2; not re-litigated in depth given consistency with prior confirmed analysis.
  - `boot.png`, `can.png`, `ray.png` (pass-1 fixes), and `bluegill.png`, `crab.png`, `cuttlefish.png`, `puffer.png`, `napoleon.png`, `angler.png`, `damsel.png`, `eel.png`, `jelly.png`, `lionfish.png`, `channel_squid.png`, `void_ray.png`, `seastar.png`, `squid.png`, `stingray.png`, `clown.png` (imperceptible 1px, left alone as before) — not flagged by my script at all, or flagged with the same trivial single-pixel pattern already accepted; not individually re-zoomed given the volume, but no visible issues in full-image review.

  `npm run build` clean. Game loads locally with zero console errors and all 33 real fish assets (plus the confirmed-orphan `dock.png`, correctly never requested) returning HTTP 200.

- [x] 5.3 See section 6 below — fix pass 3 addressed all 5 remaining files; 3.1 now checked off pending the final scoped re-check in section 6.

## 6. Fix pass 3: the 5 remaining files (coordinator, direct — small enough scope to not need another agent round)

- [x] 6.1 `hammer.png`, `lantern_ghost.png`, `moray.png`, `boxjelly.png`: fixed with a refined connected-component method — connectivity mask built from `alpha > 10` (not `> 0`), specifically so a single near-invisible bridge pixel (the `boxjelly.png` root cause from section 5) can't merge a noise blob into the main component. Any very-low-alpha (`0 < alpha <= 10`) pixel not touching the (dilated) main component is also swept as a stray remnant. Removed: hammer 55px, lantern_ghost 9px, moray 31px (3 components + 1 stray), boxjelly 1px (the exact bridge-hidden cluster).
- [x] 6.2 `reefoctopus.png` needed a genuinely different fix: its residue is a gray-toned fade *continuously connected* to a tentacle tip via a real alpha gradient (not a separate island at all) — the connected-component method can never catch this by construction, since it's topologically part of "the main component." This is actually the original edge-halo signature reappearing, missed by pass 2's fix at a different location on the same file. Fixed by scoping a saturation check (sat < 0.15 = gray/background-toned) to just the confirmed defect's bounding box (x:0-6, y:35-41) — deliberately NOT a global saturation rule, since the octopus has plenty of legitimate low-saturation pixels elsewhere (dark outline strokes, eye) that a blanket rule would have destroyed. Removed 14 of 18 low-saturation pixels in that region; the other 4 were faint but color-consistent tentacle-tip anti-aliasing, correctly left alone.
- [x] 6.3 Re-ran the connected-component + far-partial-alpha checks on all 5 files: every one now shows exactly 1 component and 0 far partial-alpha pixels.
- [x] 6.4 Visually re-confirmed all 5 via a side-by-side mid-gray-composite grid — clean backgrounds, no damage to any sprite's own art (hammer's shading, lantern_ghost's detail, moray's stripes, boxjelly's tendrils, reefoctopus's tentacles all intact).
- [x] 6.5 `npm run build` clean (asset-only change, no source files touched).

## 7. Final scoped re-verification (separate agent, the 5 previously-failing files)

The rest of the 33-file roster already passed a thorough independent audit in section 5 (only these 5 files failed). This section is a final, narrowly-scoped independent check specifically on the 5 files just fixed in section 6, plus a quick sanity pass on the whole roster to make sure nothing regressed.

- [x] 7.1 Independently re-audited all 5 files with a freshly-written script (own implementation, all three signatures) — 3 of 5 (`hammer.png`, `lantern_ghost.png`, `reefoctopus.png`) scored clean immediately. The other 2 flagged, but investigation confirmed both as false positives from my own heuristic, not real defects:
  - `moray.png`: flagged 4 "edge halo" px at the eel's eye/head detail — visually confirmed these are the eye's tan/gold highlight against dark head scales (legitimate high-contrast art), not background residue. My color/hue-mismatch heuristic isn't robust to a fish's own internal high-contrast detail, a limitation already documented in section 5 (same failure mode that hit marlin/tigershark there).
  - `boxjelly.png`: flagged 14 "edge halo" px, all at alpha 231-251 (near-fully-opaque) with teal/green RGB values directly matching the jellyfish's own palette (e.g. flagged (153,203,183) vs. nearest opaque (118,193,164) — same color family, different shade) — these are the tendrils' own anti-aliased edges, not white/gray halo. Visually confirmed clean via full-image zoom, no speckle anywhere.
  - Specifically checked `reefoctopus.png`'s tentacle-tip region (x:0-10,y:30-42, where the tricky continuously-connected gray fade was): raw pixel dump confirms the entire former-defect region (x:0-4,y:36-40) is now alpha=0, and a 16x zoom crop shows a clean tentacle edge with proper color-consistent anti-aliasing, no gray streak.
- [x] 7.2 Zoomed full-image visual check on `hammer.png` and `lantern_ghost.png` (plus the above for the other 3): all art fully intact — hammer's shading/gill-lines/fins, lantern_ghost's teeth/eye/rib pattern, moray's eye/head scales, boxjelly's tendrils, reefoctopus's tentacles. No damage from any fix-pass-3 edit.
- [x] 7.3 Spot-checked 8 files from the already-confirmed-clean 28 (`white`, `reefshark`, `trout`, `minnow`, `marlin`, `tigershark`, `ray`, `napoleon`) — flags from my crude script on several of these match the exact same documented false-positive patterns from section 5 (marlin/tigershark's internal shading, minnow's tail-tip anti-aliasing, reefshark's legitimate gill detail), consistent and expected, not new issues. More importantly: **checked file modification timestamps directly** — confirmed fix pass 3 touched exactly and only the 5 intended files (`boxjelly`, `hammer`, `lantern_ghost`, `moray` at 13:09:30; `reefoctopus` at 13:11:04), with every other file's timestamp matching its last legitimate prior edit (or original, for the 9 files never touched at all across all 3 rounds: `bluegill`, `clown`, `crab`, `cuttlefish`, `hermitcrab`, `marlin`, `puffer`, `tigershark`, plus `dock.png`'s original timestamp, confirming it was never touched either). No accidental scope creep.
- [x] 7.4 `npm run build` clean. Game loaded locally: zero console errors, all 33 real fish assets return HTTP 200 (verified via network request log, not assumed), `dock.png` correctly never requested.
- [x] 7.5 **Checking off 3.1 — this change is genuinely done.** All 33 real fish sprites (`dock.png` correctly excluded as a confirmed non-fish orphan) are clean of all three known transparency failure signatures, independently verified in 3 separate rounds by 3 different verification passes, with the last round finding only false positives from an intentionally-crude re-implementation of the checks — no further real defects. 25 of 33 files needed at least one real fix across the whole process; 6 needed none; 2 have a single imperceptible pixel deliberately left alone as not worth the risk of touching.
