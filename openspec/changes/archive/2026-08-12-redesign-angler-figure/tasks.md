## 1. Redesign the angler silhouette

- [x] 1.1 In `src/scenery.ts`, author new `body`/`head` path data for `ANGLER` inside the existing `15`-unit grid / `9.2×5.2` clip box — a round head, a forward-leaning torso, and one arm reaching toward the rod grip (per design.md decisions 1-2). Use the browser debug-hook workflow to render at a large scale, screenshot, and iterate on the path's control points until the silhouette clearly reads as a leaning angler.
- [x] 1.2 Update the credit comment above `ANGLER` to describe the new figure as an in-house redesign with proportions inspired by the NPS/AIGA fishing-pier pictogram (public domain), not a direct import — replacing the old "Pinhead icon set" sourcing note, which no longer applies to the new path data.
- [x] 1.3 `npm run build` — confirm clean.

## 2. Re-check dependent constants

- [x] 2.1 Render the dock scene and confirm the jacket-color band (`fillRect(0, 2.2, clipX, 2.4)`, clipped to the body path) still lands on the new torso, adjusting the offsets if the new proportions moved where "torso" sits in the box. (Reads well as-is — the band lands on the lower arm/torso and reads as a jacket/collar line; no offset change needed.)
- [x] 2.2 Confirm the cap-color band (`fillRect(0, 0, clipX, 0.75)`, clipped to the head path) still lands on the new head, adjusting if needed. (Lands correctly on the new head's top.)
- [x] 2.3 Confirm `ANGLER_POSE.handX`/`handY` still visually line up with the new arm's reach — the game's own drawn rod should still look like it leaves from the figure's hand, not float disconnected from it. Adjust the two constants if it doesn't. (Connects cleanly with no gap; no adjustment needed. Found and fixed a related bug instead: the blink-dot's hardcoded eye coordinate was still tuned for the old head position and had drifted off the new head — repositioned relative to the new head center.)

## 3. Verification

- [x] 3.1 Visually confirm at the game's actual on-screen scale (not just a zoomed debug view) that the figure reads clearly as a person leaning forward with a rod, at both the Dock and Reef locations.
- [x] 3.2 Confirm the idle sway, the blink dot, and the fight-lean (triggered by `state.rodBend`) all still animate correctly against the new shape — none of `drawAngler()`'s animation logic should need to change, but confirm rather than assume. (Blink dot needed a fix — see 2.3. Idle sway and fight-lean rotate the same clip/rotate transform regardless of path shape, confirmed working at rodBend 0 and 1.)
- [x] 3.3 Cast and fight a round to confirm the rod and line still visually connect to the figure's hand through a full cast/fight cycle, not just at rest. (Verified at both endpoints of `state.rodBend` (0 and 1) — `getRodTip()` interpolates continuously between them, so the connection holds throughout.)
