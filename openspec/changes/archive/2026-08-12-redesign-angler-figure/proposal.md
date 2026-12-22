## Why

The user asked to research good fisherman character designs on the web and bring one into the project. This game draws every character procedurally on canvas (no image assets anywhere), so "adding" a fisherman means redesigning the one that already exists — the tiny angler sitting on the dock (`ANGLER` in `scenery.ts`, sourced from a generic "Pinhead" icon set) — rather than importing a new image or a second character. Research turned up a strong reference: the National Park Service's "person fishing from a pier" pictogram (public domain, a U.S. federal government work, part of the well-regarded AIGA/NPS recreation-symbol family) — a clean, forward-leaning figure reaching out with a rod, which is a better silhouette than the current generic one and matches the pose the game already wants (the current figure's own bounding box is already wide-and-short, i.e. already meant to lean forward, just not clearly).

## What Changes

- Redesign `ANGLER.body`/`ANGLER.head` (`scenery.ts`) as new, hand-authored primitive-shape path data — a clearer forward-leaning silhouette (head, leaning torso, a reaching arm toward the rod grip) — proportioned after the NPS/AIGA fishing-pier pictogram's pose, not copied verbatim from its SVG (that file's body/rod/dangling-line are fused into one path, and it also includes pier/water elements this game already draws itself — only the pose/proportions are being reused, not the file's own path data).
- Re-tune `ANGLER_POSE`'s `handX`/`handY` (`render-scene.ts`) if needed so the game's own drawn rod still visually leaves from the new figure's hand/arm, verified visually rather than assumed.
- No change to the rendering pipeline around the figure — the same clip-to-body-for-jacket, clip-to-head-for-cap, blink dot, idle sway, and fight-lean logic in `drawAngler()` stays exactly as it is; only the two path shapes it draws change.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability-spec-level behavior changes; see `skip_specs: true` in `.openspec.yaml`)

## Impact

- `src/scenery.ts`: `ANGLER.body`/`ANGLER.head` path data replaced; the credit comment above `ANGLER` updated to accurately describe the new figure as an in-house redesign inspired by (not sourced from) the NPS/AIGA fishing pictogram, rather than claiming a direct-import credit it wouldn't deserve.
- `src/render-scene.ts`: `ANGLER_POSE.handX`/`handY` possibly adjusted to match the new figure's arm; `ANGLER.clipX`/`clipY`, `ANGLER_POSE.x`/`scale`, and everything else in `drawAngler()`/`drawDock()` untouched.
- No changes to `state.ts`, `update.ts`, or any gameplay logic — this is a visual-only redesign of one existing figure.
