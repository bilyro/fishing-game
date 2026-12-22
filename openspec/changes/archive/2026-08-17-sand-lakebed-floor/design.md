## Context

`drawWater()` (`render-scene.ts`) draws the lakebed body as a single filled path (`bedY(x) = 700 + sin(x*0.01)*10`, extended to `worldBounds()` on either side), colored `mixHex("#08202f", "#02090f", nightT)` — two dark navy-to-near-black hex values blended by night fraction. This is drawn *before* `drawScenery()` (rocks/plants/sand patches), so it's the backdrop every other piece of lakebed decoration sits on. It has never had any warm/sand tone in it — this is the actual "black floor" the user's screenshot shows, and it's independent of anything `plantLakebed()` places on top of it.

Two prior changes (`pixel-art-lakebed-sand`, `fix-lakebed-sand-visibility`) treated sand purely as a decorative sprite layered on top of this floor and never touched the floor's own color — which is why both attempts still left a visibly black floor in the gaps between decorations, exactly reproducing the reported bug.

## Goals / Non-Goals

**Goals:**
- The lakebed floor itself is never a flat black/near-black color at any x position or lighting condition — sand-toned, everywhere, guaranteed (not dependent on decoration density or placement luck).
- The existing sand sprite patches still read as a texture/variation on top of the new floor color, not fighting it.

**Non-Goals:**
- Not adding reef/storm/season tinting to the lakebed fill — it doesn't have that today (only night-fraction blending), and adding it is out of scope for what's a color-correction fix, not a new tinting feature.
- Not replacing the flat fill with an actual tiled sand-texture image (the same technique used for the water surface/mountains). A flat gradient color change is far lower-risk and directly fixes the reported problem; a fully textured floor is a larger, separate visual upgrade that can be proposed on its own later if wanted.

## Decisions

**Change the fill's two hex endpoints, not the fill mechanism.** `mixHex("#08202f", "#02090f", nightT)` becomes `mixHex(<day-sand>, <night-sand>, nightT)` — same one-line change, same blending logic, zero new rendering code, zero perf risk (this is a single path fill, already cheap, unchanged in structure). Starting point: a dark warm sandy-brown for the day end (e.g. `#3a2f1c`) and a very dark but still warm (not blue-black) tone for the night end (e.g. `#100c06`) — exact values are a screenshot-and-adjust judgment call during implementation, not fixed here.

**Leave `plantLakebed()`'s sand-patch placement (depth, count, tuning from `fix-lakebed-sand-visibility`) alone unless the floor-color change makes it look wrong once combined** — e.g. if patches now blend too closely into the new (also sand-toned) floor and lose their own definition, a follow-up tuning pass (lighter patch color, or a subtle outline/highlight) may be needed, decided after seeing the floor color change in place, not assumed up front.

**Alternative considered:** tile the sand PNG texture across the whole floor (reusing the mountain/water-texture caching technique). Rejected for this change — much higher implementation risk (new caching structure, another chance to reintroduce a perf regression on a project that just spent significant effort chasing exactly that class of bug) for a problem a two-color change already solves directly. Worth revisiting as a separate, explicitly-scoped visual upgrade later if a flat color reads as insufficient once seen in place.

## Risks / Trade-offs

- [Risk] A too-bright/saturated sand floor color could look artificial against the existing blue-dominant water palette. → Mitigation: keep it dark and desaturated (closer to "sand in shadow underwater" than "beach sand in sunlight") — screenshot and compare against the existing rock/water tones before finalizing.
- [Risk] Existing sand patches might lose contrast against a now-similarly-toned floor. → Mitigation: explicitly called out as a follow-up check in tasks.md, not ignored.
