## 1. Obtain the asset (blocking — requires the user)

- [x] 1.1 **Ask the user for the sprite file(s)**: they need to download `Fishing Game Pack.zip` from https://danger-goose.itch.io/old-man-likes-to-fish-asset-pack/purchase (name-your-price, $0 allowed) and hand over the PNG for the "idle with line" fisherman sprite (or the whole zip, if unsure which file that is). Do not proceed past this task until the file is in hand — every later task depends on knowing its real pixel dimensions and layout. (User provided the unzipped pack directory.)
- [x] 1.2 Place the received PNG in the project (e.g. `assets/angler.png` or similar) and confirm its actual pixel dimensions and whether it's a single frame or a multi-frame strip/sheet. (Every sheet in the pack bakes in its own static rod — "idle in water-Sheet.png" also bakes in a line, which would visibly duplicate the game's own dynamic line. Used `old man idle state no line-Sheet.png` instead — rod but no line, pairing cleanly with the game's own dynamically-drawn line. Copied to `assets/angler.png`: 240×60px, a 4-frame horizontal strip, 60×60 per frame; using frame 1 (source rect 0,0,60,60).)

## 2. Image-loading infrastructure

- [x] 2.1 Add a small asset-loading module (e.g. `src/assets.ts`) that creates one `Image()`, points it at the sprite file, and exposes it (plus a `.complete && .naturalWidth > 0` readiness check) for `render-scene.ts` to use — per design.md decision 1, non-blocking, no boot gate.
- [x] 2.2 In `src/boot.ts`, set `ctx.imageSmoothingEnabled = false` once at canvas setup (per design.md decision 2). (Set in `render-scene.ts` immediately after `ctx` itself is created, rather than in `boot.ts` — more directly "at canvas setup" per design.md's own wording, and avoids a redundant `getContext()` call.)
- [x] 2.3 `npm run build` — confirm clean.

## 3. Swap `drawAngler()` to the image

- [x] 3.1 Rewrite `drawAngler()` (`render-scene.ts`) to `ctx.drawImage()` the loaded sprite (slicing out a single frame's source rect if the file is a multi-frame sheet) instead of filling `ANGLER.body`/`ANGLER.head`, guarded by the readiness check from 2.1.
- [x] 3.2 Keep the existing idle-sway/fight-lean `ctx.translate`/`ctx.rotate` wrapper exactly as it is — it should apply to the `drawImage()` call the same way it applied to the path fills.
- [x] 3.3 Remove the blink-dot block and the jacket/cap color-band `fillRect()` calls — no vector-path equivalent exists to clip them to (per design.md decision 3/Non-Goals).
- [x] 3.4 Remove `ANGLER`/`AnglerArt` (`scenery.ts`, `types.ts`) and `ANGLER_HAT_COLOR`/`ANGLER_JACKET_COLOR`/the blink-timing constants (`render-scene.ts`) — dead code once nothing reads them.
- [x] 3.5 `npm run build` — confirm clean.

## 4. Re-tune positioning against the real sprite

- [x] 4.1 Replace `ANGLER_POSE`'s `x`/`y`/`scale` with new values tuned by eye against the real sprite's dimensions, so it sits on the dock the same way the vector figure did (per design.md decision 4). (`x:70`, `DRAW_SCALE:1.8` → 108×108px on screen; verified visually at both locations, reads crisp and well-composed on the dock.)
- [x] 4.2 Re-tune `handX`/`handY` so the game's own drawn rod still visually leaves from the sprite's hand/rod-holding point. (`handX:126, handY:167` — the game's rod curve overlaps the sprite's own baked-in rod almost exactly, confirmed via zoomed screenshot.)

## 5. Verification

- [x] 5.1 Visually confirm the sprite renders crisply (not blurred) at its actual on-screen size, at both the Dock and Reef locations.
- [x] 5.2 Confirm the idle sway and fight-lean (`state.rodBend` 0 and 1) still animate the sprite correctly. (Confirmed at rodBend=1 — visible lean, still crisp through the rotation.)
- [x] 5.3 Confirm the rod and line still visually connect to the sprite's hand.
- [x] 5.4 Confirm a slow/failed image load doesn't break anything else on screen — temporarily point the loader at a bad path, reload, and confirm the game still runs (just without the figure) rather than hanging or erroring. (Renamed the asset file to force a 404: game ran completely normally, zero console errors, `anglerSpriteReady()` correctly returned false so `drawAngler()` silently skipped drawing. Restored the file afterward.)
