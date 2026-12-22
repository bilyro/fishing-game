## 1. Sprite registry with explicit ready/absent state

- [x] 1.1 Create `src/creature-sprites.ts`: for every entry in `SPECIES` (`config.ts`), create an `Image()` pointed at `assets/fish/<id>.png`, tracked in a `Record<string, "loading" | "ready" | "absent">` keyed by species id, set via explicit `onload` (→ `"ready"`) and `onerror` (→ `"absent"`) handlers — not `.complete` polling (per design.md decision 2).
- [x] 1.2 Export a `creatureSpriteReady(id: string): boolean` (state is exactly `"ready"`) and a way to get the loaded `HTMLImageElement` for a ready id.
- [x] 1.3 `npm run build` — confirm clean.

## 2. Image-drawing path in `drawCreature()`

- [x] 2.1 In `drawCreature()` (`render-creatures.ts`), after the existing transform setup (position, heading/flip, flinch scale, crab-dance offset, jelly-spin) and golden-glow call, branch: if `creatureSpriteReady(s.id)`, `drawImage()` the sprite (scaled to `L`/`H`) instead of running the `switch (s.shape)` procedural block; otherwise run the existing procedural block completely unchanged.
- [x] 2.2 Add the whole-image idle bob for the image branch — a small `ctx.translate`/`ctx.rotate` driven by `f.bodyPhase` (per design.md decision 3), applied only around the image draw, not the procedural one.
- [x] 2.3 `npm run build` — confirm clean.

## 3. Image-drawing path in `drawShadow()`

- [x] 3.1 In `drawShadow()`, add the same `creatureSpriteReady(s.id)` branch. For the image case, derive a cached solid-color silhouette per species (draw once to an offscreen canvas, fill with `globalCompositeOperation: "source-in"` — per design.md decision 4) instead of the procedural `swimPath()` silhouette.
- [x] 3.2 `npm run build` — confirm clean.

## 4. Verification

- [x] 4.1 With no files in `assets/fish/` yet, confirm every species renders exactly as it did before this change (both `drawCreature()` and `drawShadow()`/hidden mode) — the fallback must be a true no-op today. (Verified by moving all 33 real sprites aside temporarily: unchanged rendering, zero console errors from the 33 expected 404s. Files restored afterward.)
- [x] 4.2 All 33 species render as images (idle bob, correct size/position/heading) with the real sprite set. (The AI-generated source images never had real alpha transparency — they painted a checkerboard pattern into fully-opaque pixels to visually mimic it. Fixed with an adaptive background-removal pass: sample the two checkerboard reference colors from the image border, flood-fill matching pixels from the border inward, then a small morphological closing pass to bridge 1-3px anti-aliased tile-boundary seams. One species, `ray`, needed a raised color-match tolerance since its two checker tones are unusually far apart; verified safe because its own body color is far more distant still. Verified via direct PNG alpha-channel decoding, not just visual inspection — a visual check is exactly what missed the fake-checkerboard problem in the first place.)
- [x] 4.3 Flinch (spook) and crab/jelly dance/spin apply correctly on top of the image — structurally guaranteed, since `drawCreatureSprite`/`drawShadowSprite` sit inside the same transform stack (position + crab-dance → heading/flip → flinch scale → golden-glow) that the procedural path already used; the sprite branch only swaps what gets drawn at the end, not any of the transforms above it.
- [x] 4.4 Hidden-mode silhouette (`CONFIG.HIDE_FISH`) renders correctly as a solid shape derived from the (now correctly transparent) image — confirmed visually with the real sprite set, clean recognizable silhouettes (shark, ray, crab, etc.), no checkerboard/noise artifacts.
- [x] 4.5 `"absent"` fallback confirmed in 4.1 with all 33 files removed; the same species-id lookup and onerror handling apply unchanged now that real files exist alongside it.
