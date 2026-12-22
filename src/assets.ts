/* -------------------------------- ASSETS ---------------------------------
   This project's first (and so far only) image asset — every other visual
   is a canvas path fill/stroke or a hand-coded primitive shape, with no
   loading step. Deliberately non-blocking (image-based-angler-sprite): a
   missing or slow-loading file should never hang or blank-screen the game,
   so nothing here gates requestAnimationFrame(frame) (boot.ts) — the image
   just isn't drawn yet on whatever frame(s) it hasn't finished loading by,
   which for a same-origin static asset is invisible in practice.           */

// A single cache-buster shared by every image this project loads (here and
// creature-sprites.ts) — see shrink-dock-and-fix-asset-caching. The dock
// image was edited twice this session, but its URL never changed, so a
// browser that already had it cached kept showing the old bytes after every
// edit — a hard refresh doesn't reliably force a re-fetch of an image
// assigned via `new Image().src` after the page has already loaded once.
// Appending this to every asset URL means an edited file is always fetched
// fresh on the next load, with nothing to remember to bump by hand. Traded
// deliberately against cross-session HTTP caching (every load re-fetches
// every image) — worth it while art is still being iterated on; revisit
// with real versioning if/when repeat-load performance matters.
export const ASSET_VERSION = Date.now();

// The fisherman sprite — "Old Man Likes to Fish" asset pack by Danger Goose
// (itch.io), free for personal and commercial use. A 4-frame horizontal
// idle strip, 60x60px per frame; only frame 1 (the leftmost) is drawn — see
// drawAngler() (render-scene.ts). The pack's "no line" variant is used
// specifically because every sheet in the pack bakes in its own static rod,
// and the "with line" variants also bake in a fishing line — this game
// already draws its own dynamically-animated rod and line (getRodTip(),
// drawLineAndHook()), so a baked-in line would visibly duplicate it. A
// baked-in rod is unavoidable (every sheet has one) but reads fine once the
// game's own thicker rod stroke is drawn on top of it.
export const ANGLER_SPRITE = new Image();
ANGLER_SPRITE.src = "assets/angler.png?v=" + ASSET_VERSION;

export function anglerSpriteReady(): boolean {
  return ANGLER_SPRITE.complete && ANGLER_SPRITE.naturalWidth > 0;
}

// The dock the fisherman stands on (pixel-art-dock) — a single static image,
// same non-blocking load pattern as the angler above: one required asset,
// not a per-species roster, so there's no "absent" fallback state to design
// for, just "not ready yet" on the rare unloaded frame.
export const DOCK_SPRITE = new Image();
DOCK_SPRITE.src = "assets/dock.png?v=" + ASSET_VERSION;

export function dockSpriteReady(): boolean {
  return DOCK_SPRITE.complete && DOCK_SPRITE.naturalWidth > 0;
}

// Lakebed rocks/seaweed (pixel-art-rocks-and-seaweed), plus the Reef's coral
// and the Deep Channel's abyssal rock formations (location-themed-scenery) —
// same required-asset, non-blocking load pattern as the dock/angler above: a
// fixed, known set of sprites (not a per-species roster like
// creature-sprites.ts, where most entries are expected to be absent), so
// "ready" vs "not ready yet" is all scenery.ts/render-scene.ts's
// drawScenery() needs to check.
export const SCENERY_SPRITES = {
  rockA: new Image(),
  rockB: new Image(),
  seaweedGreen: new Image(),
  seaweedWarm: new Image(),
  grass: new Image(),
  coralA: new Image(),
  coralB: new Image(),
  abyssalRockA: new Image(),
  abyssalRockB: new Image()
};
SCENERY_SPRITES.rockA.src = "assets/scenery/rock-a.png?v=" + ASSET_VERSION;
SCENERY_SPRITES.rockB.src = "assets/scenery/rock-b.png?v=" + ASSET_VERSION;
SCENERY_SPRITES.seaweedGreen.src = "assets/scenery/seaweed-green.png?v=" + ASSET_VERSION;
SCENERY_SPRITES.seaweedWarm.src = "assets/scenery/seaweed-warm.png?v=" + ASSET_VERSION;
SCENERY_SPRITES.grass.src = "assets/scenery/grass.png?v=" + ASSET_VERSION;
SCENERY_SPRITES.coralA.src = "assets/scenery/coral-a.png?v=" + ASSET_VERSION;
SCENERY_SPRITES.coralB.src = "assets/scenery/coral-b.png?v=" + ASSET_VERSION;
SCENERY_SPRITES.abyssalRockA.src = "assets/scenery/abyssal-rock-a.png?v=" + ASSET_VERSION;
SCENERY_SPRITES.abyssalRockB.src = "assets/scenery/abyssal-rock-b.png?v=" + ASSET_VERSION;

export function sceneryImageReady(img: HTMLImageElement): boolean {
  return img.complete && img.naturalWidth > 0;
}

// Tileable water surface texture (pixel-art-water-texture) — multiply-
// blended over the day/night/storm/reef/season gradient in drawWater()
// (render-scene.ts). Same non-blocking load/readiness pattern as everything
// else here — if this hasn't loaded yet, drawWater() just skips the texture
// pass and the water renders as a flat gradient, never a blank/broken state.
export const WATER_TEXTURE = new Image();
WATER_TEXTURE.src = "assets/scenery/water-texture.png?v=" + ASSET_VERSION;

export function waterTextureReady(): boolean {
  return WATER_TEXTURE.complete && WATER_TEXTURE.naturalWidth > 0;
}

// Tileable mountain-range silhouette (pixel-art-mountains) — physically
// stamped into a cached buffer on load/resize (render-scene.ts), never drawn
// as a live repeating pattern fill; see that file for why (fix-water-texture-lag).
export const MOUNTAIN_SPRITE = new Image();
MOUNTAIN_SPRITE.src = "assets/sky/mountains.png?v=" + ASSET_VERSION;

export function mountainSpriteReady(): boolean {
  return MOUNTAIN_SPRITE.complete && MOUNTAIN_SPRITE.naturalWidth > 0;
}

// Clouds (pixel-art-clouds) — near-white/desaturated source art, tinted at
// draw time to match the live sky mood (see drawClouds(), render-scene.ts).
export const CLOUD_SPRITES = {
  a: new Image(),
  b: new Image()
};
CLOUD_SPRITES.a.src = "assets/sky/cloud-a.png?v=" + ASSET_VERSION;
CLOUD_SPRITES.b.src = "assets/sky/cloud-b.png?v=" + ASSET_VERSION;

export function cloudSpriteReady(img: HTMLImageElement): boolean {
  return img.complete && img.naturalWidth > 0;
}

// Pixel-art sun (process-sun-sprite) — drawn in place of the flat circle
// fill during the day half of the cycle; the night half keeps the circle
// (as the moon), see drawSky().
export const SUN_SPRITE = new Image();
SUN_SPRITE.src = "assets/sky/sun.png?v=" + ASSET_VERSION;

export function sunSpriteReady(): boolean {
  return SUN_SPRITE.complete && SUN_SPRITE.naturalWidth > 0;
}

// Pixel-art moon (single-moon-sprite) — drawn in place of the flat circle
// fill during the night half of the cycle, mirroring the sun sprite above.
export const MOON_SPRITE = new Image();
MOON_SPRITE.src = "assets/sky/moon.png?v=" + ASSET_VERSION;

export function moonSpriteReady(): boolean {
  return MOON_SPRITE.complete && MOON_SPRITE.naturalWidth > 0;
}

// Pixel-art star-sparkle accent (add-moon-phases-night-sky) — layered over a
// small subset of the plain-dot star field; see drawStars(), render-scene.ts.
export const STAR_SPARKLE_SPRITE = new Image();
STAR_SPARKLE_SPRITE.src = "assets/sky/star-sparkle.png?v=" + ASSET_VERSION;

export function starSparkleReady(): boolean {
  return STAR_SPARKLE_SPRITE.complete && STAR_SPARKLE_SPRITE.naturalWidth > 0;
}

// Pixel-art jig+hook (process-jig-sprite) — drawn in place of the
// ellipse+arc primitive at the end of the line, see drawLineAndHook()
// (render-creatures.ts).
export const JIG_SPRITE = new Image();
JIG_SPRITE.src = "assets/jig.png?v=" + ASSET_VERSION;

export function jigSpriteReady(): boolean {
  return JIG_SPRITE.complete && JIG_SPRITE.naturalWidth > 0;
}

// Pixel-art float/bobber (process-float-sprite) — drawn in place of the
// two-arc primitive at the surface, see drawLineAndHook() (render-creatures.ts).
export const FLOAT_SPRITE = new Image();
FLOAT_SPRITE.src = "assets/float.png?v=" + ASSET_VERSION;

export function floatSpriteReady(): boolean {
  return FLOAT_SPRITE.complete && FLOAT_SPRITE.naturalWidth > 0;
}
