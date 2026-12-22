# Dockside 3D: design

Status: awaiting approval. "Decided" means Roman chose it. "Call" means the
author's choice, open to correction.

## Intent

Make Dockside look and feel properly 3D while keeping it the same game. Roman
has not said more about why, so the working assumption is visual appeal.

**Goals**
- A real 3D world: angler, dock, lake, lakebed and every creature.
- Casting, hunting, jigging, fights, economy and saves behave as they do now.
- Runs in desktop browsers and in the existing iOS and Android shells.

**Non-goals**
- Free camera, casting in any direction, new species, new mechanics, rebalancing.
- Redesigning the HUD, shop, logbook or settings.
- Submitting to the stores. Screenshots and signed builds are redone afterwards.

**Anti-goals** (failure even if it technically works)
- Hidden fish can be identified before they are hooked.
- The lure, fish or cast ring appear somewhere other than where the rules say.
- Phones stutter enough to make the fight unfair.
- Existing saves are lost.

## Decided

- 3D world, same gameplay, seen mostly from the side.
- Clean low-poly art: faceted shapes, bright colours, soft lighting.
- Three.js, bundled into `js/game.js`. This relaxes the "no libraries" rule.
- Work happens on `3d-rewrite`; the 2D game stays on local `main`.

## Approaches considered

| Approach | Trade-off | Result |
|---|---|---|
| Three.js | Least code to own; larger game file; relaxes the no-libraries rule | **Picked** |
| Own WebGL renderer | Smallest file and keeps the rule; far more code and phone-specific risk | Rejected |
| Babylon.js | More built in, most of it unneeded; typically heavier | Rejected |

## Constraints

- Players still install nothing, and nothing is fetched from the network.
- `index.html` must still open directly from disk. Browsers can refuse image
  files as WebGL textures there, so the 3D world uses no image files: colour is
  stored in the models and gradients are computed in shaders.
- Rendering only reads game state. Visual randomness never uses the seeded
  `rng()`, so `CONFIG.SEED` still replays the same lake.

## Design (calls)

### Two layers
- A new WebGL canvas sits behind the existing 2D canvas.
- The 2D canvas becomes transparent and keeps the HUD, meters, menus, text
  markers and all input.

### Coordinates and camera
- The game's 1280x720 plane is the 3D plane at z = 0. The rules never learn
  about z.
- An off-axis perspective camera keeps that plane pinned exactly to the 2D
  layer. The eye sits above the waterline and drifts gently with the lure, so
  near and far objects shift against each other while every HUD marker and tap
  target stays exact.
- Camera shake moves both layers together and respects Reduce Screen Shake.

### World
- The lake is a cutaway: a rippling surface runs back to low-poly mountains,
  with the underwater scene visible through the open front.
- Depth comes from fog, light shafts, terrain, rocks and swaying weed placed
  at different distances.
- Day/night, seasons, storms and the look of the three locations are kept.
- The angler, dock, rod, line, float and lure become models. Rod bend, line
  vibration and rod cosmetics are kept.

### Creatures
- Models are generated in code by one builder per existing shape (fish, jelly,
  crab, squid, puffer, ray, shark, marlin, angler, boot, can), with options per
  species. Hammerhead, eel, moray, sea star, octopus and lionfish get their own
  distinct features.
- Swimming, wing beats, pulses and puffing are driven by the existing animation
  values.
- Each roaming creature gets a visual-only distance from the plane. It eases to
  zero when the creature is interested in the lure, so bites happen at the hook.
- While hidden, every creature uses one shared dark silhouette model. Size
  remains the only clue, and the real model appears when the fight starts.
- Logbook, reel panel, banner and game-over pictures are rendered from the same
  models and cached as 2D images.

### Phones
- Few, merged meshes and simple lighting, aiming for under 100 draw calls.
- Quality steps down automatically when frames run slow: resolution first, then
  shadows, then decoration.
- Targets: 60 fps on a recent phone and never below 30 fps on a weak one.
- If the 3D context is lost, the round pauses and the scene is rebuilt. If WebGL
  is unavailable, a clear message is shown. The old renderer is not kept.

### Code
- New code goes in `src/three/`. `render-scene.ts` and `render-creatures.ts`
  shrink to the 2D helpers still in use.
- Unused sprites and their loading code are removed once nothing uses them. They
  remain in git history.
- README and the project constitution are updated for Three.js.

## Order of work

1. **Phone check:** Three.js, both layers, camera, water, one fish. Roman tries
   it on a real phone. If it misses the targets, stop and rethink.
2. World: lakebed, dock, angler, rod and line, sky and weather.
3. Creatures: silhouette, every species, animation, pictures for the menus.
4. Quality steps, context loss, cleanup, documentation.

The game stays playable after each step.

## Checking it

- Automated: plane-to-screen alignment at several window shapes, every species
  builds a valid model, hidden creatures share one model, a seeded simulation
  matches the 2D version, type check.
- By eye: each phase, location, time of day and weather, on wide and narrow
  windows and opened directly from disk.
- On devices: frame rate and a full round on iOS and Android.

## Left to the builder

Exact proportions, colours, camera distance, decoration and quality thresholds.
