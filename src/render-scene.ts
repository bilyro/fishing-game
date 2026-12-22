import {
  CONFIG,
  STAR_COUNT, STAR_MIN_R, STAR_MAX_R, STAR_TWINKLE_SPEED, STAR_TWINKLE_DEPTH,
  CLOUD_COUNT, CLOUD_SPEED_MIN, CLOUD_SPEED_MAX, CLOUD_Y_MIN, CLOUD_Y_MAX,
  CLOUD_SCALE_MIN, CLOUD_SCALE_MAX, CLOUD_ALPHA, CLOUD_TINT_MIX,
  CAUSTIC_COUNT, CAUSTIC_SPEED, CAUSTIC_ALPHA, CAUSTIC_NIGHT_DIM, CAUSTIC_FLICKER_SPEED,
  WAVE_BAND_COUNT, WAVE_BAND_ALPHA, WAVE_BAND_AMP_MIN, WAVE_BAND_AMP_MAX,
  WAVE_BAND_WAVELEN_MIN, WAVE_BAND_WAVELEN_MAX, WAVE_BAND_DRIFT_MIN, WAVE_BAND_DRIFT_MAX,
  WAVE_BAND_Y_MARGIN,
  RAIN_COUNT, RAIN_SPEED_MIN, RAIN_SPEED_MAX, RAIN_LEN_MIN, RAIN_LEN_MAX, RAIN_SLANT, RAIN_ALPHA,
  ROD_BEND_MAX_ANGLE, ROD_BEND_STRETCH,
  ANGLER_IDLE_SWAY_RATE, ANGLER_IDLE_SWAY_AMP,
  SEASON_TINT_MIX, currentRodCosmetic
} from "./config";
import { state, dayFrac, currentSeason } from "./state";
import { rand, rng, lerp, clamp, mixHex, parseColor } from "./util";
import { SCENERY } from "./scenery";
import {
  ANGLER_SPRITE, anglerSpriteReady, DOCK_SPRITE, dockSpriteReady, sceneryImageReady,
  WATER_TEXTURE, waterTextureReady, MOUNTAIN_SPRITE, mountainSpriteReady,
  CLOUD_SPRITES, cloudSpriteReady, SUN_SPRITE, sunSpriteReady,
  MOON_SPRITE, moonSpriteReady, STAR_SPARKLE_SPRITE, starSparkleReady
} from "./assets";
import type { Tier, View, SceneryItem, SceneryArt, Location } from "./types";

/* ------------------------------- RENDER --------------------------------- */

export const canvas = document.getElementById("game") as HTMLCanvasElement;
export const ctx = canvas.getContext("2d")!;
// Off, once, globally — only drawImage()/putImageData() read this flag, and
// the angler sprite (image-based-angler-sprite) is this project's only user
// of either, so there's nothing else to preserve smoothing for. Without it,
// the sprite's pixel art gets blurred by the browser's default upscaling.
ctx.imageSmoothingEnabled = false;
export const view: View = { scale: 1, offX: 0, offY: 0 };

export const TIER_COLOR: Record<Tier, string> = {
  Easy:   "#7ce8a4",
  Fair:   "#b8e07c",
  Tricky: "#ffdf6b",
  Tough:  "#ffb454",
  Brutal: "#ff7a5f",
  Monstrous: "#ff4d6d",
  Abyssal: "#a64dff"
};

/* Colorblind-safer stand-in for TIER_COLOR above, swapped in by tierColor()
   below when state.settings.colorblind is on. The default ramp leans on
   green (Easy/Fair) shading into red (Brutal/Monstrous) — exactly the axis
   deuteranopia/protanopia collapse, so adjacent tiers can read as the same
   muddy color. This ramp keeps the same seven-step "difficulty ramp" feel —
   light/cool at Easy, dark at Abyssal — but walks hue across blue → teal →
   yellow → orange → vermillion → magenta → purple instead, a path with large
   hue jumps at every step plus a steady drop in lightness, so two tiers stay
   visually distinct even with only partial hue perception. Both ends still
   land close to the original (Easy reads as a light, cool color; Abyssal is
   still purple), so the ramp's "meaning" doesn't change, only which colors
   carry it. */
export const TIER_COLOR_CB: Record<Tier, string> = {
  Easy:      "#6ec6ff",   // light sky blue
  Fair:      "#2fa6a0",   // teal
  Tricky:    "#e8c547",   // golden yellow
  Tough:     "#e08e2b",   // orange
  Brutal:    "#c8592e",   // vermillion / burnt orange
  Monstrous: "#a8407a",   // magenta / rose
  Abyssal:   "#5b3e99"    // deep indigo purple
};

/** The one place every call site should read a tier's difficulty color from —
    resolves to TIER_COLOR or TIER_COLOR_CB depending on the colorblind
    setting, so flipping the setting updates every roster label, logbook
    entry and reel-panel readout at once instead of needing a per-site edit. */
export function tierColor(tier: Tier): string {
  return state.settings.colorblind ? TIER_COLOR_CB[tier] : TIER_COLOR[tier];
}

export function font(size: number, weight?: number): void {
  ctx.font = (weight || 600) + " " + size + 'px ui-sans-serif, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
}

/* Shared "shrink to fit" sizing: try startSize, and if str measures wider
   than maxW at that size, scale down proportionally (floored at minSize).
   Leaves ctx.font set to whatever size it returns, so a caller that needs to
   keep measuring afterward (chalFit()'s ellipsis-truncation fallback) can.
   Used by both the challenge chips (render-hud.ts's chalFit(), which adds
   that fallback on top for the rare case even the floor doesn't fit) and the
   settings screen's blurb text (render-panels.ts's settingsBlurbSize()) —
   previously two separate near-identical implementations
   (codebase-cleanup-audit-fixes). */
export function fitFontSize(str: string, maxW: number, startSize: number, minSize: number, weight: number): number {
  font(startSize, weight);
  if (ctx.measureText(str).width <= maxW) return startSize;
  const size = Math.max(minSize, startSize * maxW / ctx.measureText(str).width);
  font(size, weight);
  return size;
}

export function text(
  str: string, x: number, y: number, size: number, color: string,
  align?: CanvasTextAlign, weight?: number
): void {
  font(size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align || "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(str, x, y);
}

export function roundRect(x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The deep-water anchor color everything sinks toward — same anchor
// sinkColour() used to lerp each vector shape's own fill color toward
// per-instance (before pixel-art-rocks-and-seaweed replaced the vector
// shapes with sprites, which have no single fill color to recolor that way).
const SCENERY_SINK_COLOR = "rgb(12,46,74)";

// s.sink/s.key never change after plantLakebed() places an item once at
// boot, so the tinted sprite the loop below draws is always the same
// bitmap for a given item, every frame, for the life of the page. Redoing
// the scratch-canvas composite (clearRect + 2 drawImage + a composite-mode
// fillRect) for all ~49 items on every single frame — rather than once per
// item — was the dominant cost behind a measured render()=90ms/~11fps
// (fix-scenery-water-render-cost): re-profiling after the scratch canvas
// was already fixed to stop resizing (fix-scenery-water-perf) still showed
// render() dominated entirely, with update() negligible, which pointed at
// per-frame work that scales with scenery count rather than a one-off cost.
// Caching each item's finished tint by object identity (stable for the
// item's lifetime — items are never removed/replaced, only placed once)
// turns the per-frame cost into a single drawImage, and confines the
// expensive composite work to a one-time build the first time each item is
// ever drawn (naturally staggered across whichever frame each sprite's
// image finishes loading on).
const sceneryTintCache = new WeakMap<SceneryItem, HTMLCanvasElement>();

function tintedScenerySprite(s: SceneryItem, art: SceneryArt): HTMLCanvasElement {
  const cached = sceneryTintCache.get(s);
  if (cached) return cached;

  const w = art.img.naturalWidth, h = art.img.naturalHeight;
  const out = document.createElement("canvas");
  out.width = w; out.height = h;
  const octx = out.getContext("2d")!;
  octx.drawImage(art.img, 0, 0, w, h);
  // Depth tint — same "fade toward the deep-water anchor color as sink
  // increases" effect the old per-shape sinkColour() fill gave, applied as
  // a composite-mode overlay clipped to the sprite's own opaque pixels
  // (source-atop) instead of a fill color, since a raster sprite has no
  // single color to recolor the way a vector path fill did. `out` starts
  // genuinely transparent (a fresh canvas), which is what source-atop needs
  // to clip to the sprite's own silhouette rather than its bounding box —
  // compositing this tint directly onto the already-opaque main game canvas
  // (as an earlier version of this code did) tints each sprite's whole
  // rectangular bounding box instead, visible as a translucent box around
  // every rock/seaweed cluster.
  octx.globalCompositeOperation = "source-atop";
  octx.globalAlpha = s.sink;
  octx.fillStyle = SCENERY_SINK_COLOR;
  octx.fillRect(0, 0, w, h);

  sceneryTintCache.set(s, out);
  return out;
}

function drawScenery(): void {
  for (const s of state.scenery) {
    const art = SCENERY[s.key]!;
    if (!sceneryImageReady(art.img)) continue;   // non-blocking load, same pattern as the dock
    const sprite = tintedScenerySprite(s, art);
    const w = sprite.width, h = sprite.height;
    // Plants bend with the current from the base up; rocks sit still.
    const sway = s.plant ? Math.sin(state.time * 0.55 + s.phase) * s.bend : 0;

    ctx.save();
    ctx.translate(s.x, s.y);
    if (s.flip) ctx.scale(-1, 1);
    ctx.rotate(sway);
    ctx.scale(s.scale, s.scale);
    ctx.translate(-w / 2, -h);              // anchor at the foot, centred
    ctx.globalAlpha = s.alpha;              // overall distance/fade, applied once at the final composite
    ctx.drawImage(sprite, 0, 0, w, h);
    ctx.restore();
  }
}

// The lake floor's shape — a single sine wave, reused everywhere the
// lakebed's actual geometry matters (scenery placement, the caustics
// clip, the drawn water fill) so they can never visually disagree.
export function lakeBedY(x: number): number {
  return 700 + Math.sin(x * 0.01) * 10;
}

// The lakebed's actual outline path — from the bottom-left corner, up to the
// bed at the left edge, along the sine curve (via lakeBedY() above) across
// the full visible width, then down to the bottom-right corner and closed.
// Shared verbatim between drawCaustics()'s clip and drawWater()'s fill below
// (the two are otherwise identical; only what's done with the path afterward
// — clip() vs fill() — differs), so the two can never drift apart in shape.
function traceLakeBedPath(c: CanvasRenderingContext2D, wb: { left: number; right: number }): void {
  c.beginPath();
  c.moveTo(wb.left, CONFIG.VH);
  c.lineTo(wb.left, 700);
  for (let x = wb.left; x <= wb.right; x += 40) c.lineTo(x, lakeBedY(x));
  c.lineTo(wb.right, CONFIG.VH);
  c.closePath();
}

// Per-location sprite pools (location-themed-scenery) — Dock keeps the
// original lakebed mix; the Reef swaps in coral and drops grass/plain green
// seaweed; the Deep Channel has no plant life at all and uses fewer, much
// larger abyssal rock formations instead of lake-pebble-scale rocks.
const LOCATION_SCENERY_PLANTS: Record<Location, string[]> = {
  dock: ["seaweedGreen", "seaweedWarm", "grass"],
  reef: ["seaweedWarm", "coralA", "coralB"],
  channel: []
};
const LOCATION_SCENERY_ROCKS: Record<Location, string[]> = {
  dock: ["rockA", "rockB"],
  reef: ["rockA", "rockB"],
  channel: ["abyssalRockA", "abyssalRockB"]
};
// [count, scaleMin, scaleMax] — the Channel's rocks are fewer and far larger,
// so they read as mountain/canyon-scale formations rather than lake pebbles.
const LOCATION_ROCK_PARAMS: Record<Location, [number, number, number]> = {
  dock: [7, 0.9, 2.1],
  reef: [7, 0.9, 2.1],
  channel: [4, 1.6, 3.2]
};
// [alphaMin, alphaMax, sinkMin, sinkMax] — dock/reef rocks are a light grey
// that stays readable even faded well into the deep-water sink tint
// (SCENERY_SINK_COLOR); the abyssal rocks are dark blue-grey by design (the
// whole point is a shape looming in the dark) and at the same alpha/sink
// range as the other two locations, the sink tint plus the title screen's
// own dark overlay crushed them to the point of being fully invisible
// against the equally dark channel water (caught by an in-browser visual
// check, not by the design doc's original scale-only risk note) — needs
// much higher opacity and far less sink-tint to read as a silhouette at all.
const LOCATION_ROCK_ALPHA_SINK: Record<Location, [number, number, number, number]> = {
  dock: [0.45, 0.68, 0.34, 0.55],
  reef: [0.45, 0.68, 0.34, 0.55],
  channel: [0.85, 1.0, 0.0, 0.12]
};

let sceneryByLocation: Record<Location, SceneryItem[]> | null = null;

/* Placed once per location, from the seeded RNG, so a given SEED always grows
   the same lake for each location — dock, reef, and channel are each rolled
   exactly once, in that fixed order, and cached, rather than re-rolled every
   time the title-screen toggle switches locations. Plants are sorted
   back-to-front and the far ones are smaller, dimmer and more mixed into the
   water, which reads as distance. */
function plantLakebedFor(loc: Location): SceneryItem[] {
  const plants = LOCATION_SCENERY_PLANTS[loc];
  const rocks = LOCATION_SCENERY_ROCKS[loc];
  const [rockCount, rockScaleMin, rockScaleMax] = LOCATION_ROCK_PARAMS[loc];
  const [rockAlphaMin, rockAlphaMax, rockSinkMin, rockSinkMax] = LOCATION_ROCK_ALPHA_SINK[loc];
  const bedY = lakeBedY;   // follows the drawn lakebed
  const out: SceneryItem[] = [];

  if (plants.length > 0) {
    for (let i = 0; i < 26; i++) {                   // background band
      const x = rand(-40, CONFIG.VW + 40);
      out.push({ key: plants[Math.floor(rng() * plants.length)]!, plant: true,
                 x: x, y: bedY(x) + rand(-2, 6), scale: rand(0.85, 1.5),
                 alpha: rand(0.26, 0.42), sink: rand(0.60, 0.80),
                 phase: rand(0, Math.PI * 2), bend: rand(0.03, 0.09),
                 flip: rng() < 0.5, depth: 0 });
    }
  }
  for (let i = 0; i < rockCount; i++) {               // rocks sit between the bands
    const x = rand(0, CONFIG.VW);
    out.push({ key: rocks[Math.floor(rng() * rocks.length)]!, plant: false,
               x: x, y: bedY(x) + rand(0, 5), scale: rand(rockScaleMin, rockScaleMax),
               alpha: rand(rockAlphaMin, rockAlphaMax), sink: rand(rockSinkMin, rockSinkMax),
               phase: 0, bend: 0, flip: rng() < 0.5, depth: 1 });
  }
  if (plants.length > 0) {
    for (let i = 0; i < 16; i++) {                   // foreground band
      const x = rand(-40, CONFIG.VW + 40);
      out.push({ key: plants[Math.floor(rng() * plants.length)]!, plant: true,
                 x: x, y: bedY(x) + rand(0, 8), scale: rand(1.25, 2.3),
                 alpha: rand(0.42, 0.62), sink: rand(0.34, 0.54),
                 phase: rand(0, Math.PI * 2), bend: rand(0.04, 0.11),
                 flip: rng() < 0.5, depth: 2 });
    }
  }

  out.sort((a, b) => a.depth - b.depth);
  return out;
}

export function plantLakebed(): void {
  sceneryByLocation = {
    dock: plantLakebedFor("dock"),
    reef: plantLakebedFor("reef"),
    channel: plantLakebedFor("channel")
  };
  selectSceneryForLocation(state.location);
}

// Points state.scenery at the already-rolled layout for the given location —
// called once at boot (via plantLakebed() above) and again from the
// title-screen location toggle (boot.ts) whenever state.location changes, so
// switching locations swaps between three fixed layouts instead of re-
// rolling scenery on every toggle.
export function selectSceneryForLocation(loc: Location): void {
  state.scenery = sceneryByLocation![loc];
}

// parseColor()/mixHex() now live in util.ts (shared with state.ts's
// currentSeason(), which used to keep its own miniature duplicate rather
// than depend on this file — see codebase-cleanup-audit-fixes).

// Same idea as mixHex, but keeping the components apart so an alpha can be
// tacked on — used for the sun/moon circle, which also fades its opacity.
function mixHexAlpha(hexA: string, hexB: string, t: number, alphaA: number, alphaB: number): string {
  const [ra, ga, ba] = parseColor(hexA);
  const [rb, gb, bb] = parseColor(hexB);
  return "rgba(" + Math.round(lerp(ra, rb, t)) + "," + Math.round(lerp(ga, gb, t)) + "," +
                    Math.round(lerp(ba, bb, t)) + "," + lerp(alphaA, alphaB, t).toFixed(2) + ")";
}

/* The three sky moods the cycle blends between. DUSK is the game's original,
   fixed gradient — kept intact as the midpoint of the transition rather than
   replaced, since it's the look the rest of the scene was designed around. */
const SKY_DAY   = { top: "#2f6fb0", mid: "#69b6dd", bottom: "#eaf6ff" };
const SKY_DUSK  = { top: "#0d1b3a", mid: "#2a4a7a", bottom: "#e8935a" };
const SKY_NIGHT = { top: "#020611", mid: "#0a1830", bottom: "#16233f" };

/* 1 = full day (dayFrac ≈ 0.25), 0 = full night (dayFrac ≈ 0.75), 0.5 = dusk/dawn
   (dayFrac 0 and 0.5) — a cosine so the whole cycle eases in and out smoothly
   rather than snapping between moods. Exported so render() (render.ts) can
   compute it once per frame and thread the result into drawSky()/drawWater()
   rather than each of them (and skyColors()/waterColors() inside them) each
   calling this — and dayFrac() underneath it — redundantly, up to 3-4x a
   frame (codebase-cleanup-audit-fixes). */
export function dayNight(): number {
  return (Math.cos((dayFrac() - 0.25) * Math.PI * 2) + 1) / 2;
}

/** The shape currentSeason() (state.ts) returns — named here so
    skyColors()/waterColors()/drawSky()/drawWater() below can accept it as a
    parameter without re-declaring the object shape by hand. */
type SeasonInfo = ReturnType<typeof currentSeason>;

/* Triangular blend through the three sky moods: night -> dusk -> day -> dusk -> night. */
function skyBlend(dn: number): { top: string; mid: string; bottom: string } {
  const from = dn < 0.5 ? SKY_NIGHT : SKY_DUSK;
  const to   = dn < 0.5 ? SKY_DUSK  : SKY_DAY;
  const t = dn < 0.5 ? dn * 2 : (dn - 0.5) * 2;
  return {
    top:    mixHex(from.top, to.top, t),
    mid:    mixHex(from.mid, to.mid, t),
    bottom: mixHex(from.bottom, to.bottom, t)
  };
}

/* Stars and clouds are rolled once from the seeded RNG — same placed-once
   pattern as plantLakebed() below — so a given SEED always grows the same
   sky. placeStars()/placeClouds() are called once at boot, right alongside
   plantLakebed(). */
interface Star { x: number; y: number; r: number; phase: number; sparkle: boolean; rot: number; }
let STARS: Star[] = [];
// Stars are static (no per-frame drift/wrap like clouds/caustics get), so
// they're the one background element that has to actually exist out past
// the real 1280-wide world to show up in a pillarboxed edge — generated
// once at boot (before any resize is known), so this uses a fixed generous
// margin rather than the actual live window size. STAR_MARGIN comfortably
// covers realistic pillarbox widths; count scales with the wider spawn area
// so density per px stays the same as before (extend-backdrop-scene-into-bars).
const STAR_MARGIN = 480;
// Fixed on-screen size for the sparkle sprite (add-moon-phases-night-sky) —
// same not-scaled-with-r approach as SUN_SPRITE_SIZE/MOON_SPRITE_SIZE below,
// deliberately larger than any star dot so the pixel-art detail actually reads.
const STAR_SPARKLE_SIZE = 16;
export function placeStars(): void {
  STARS = [];
  const spawnW = CONFIG.VW + STAR_MARGIN * 2;
  const count = Math.round(STAR_COUNT * spawnW / CONFIG.VW);
  for (let i = 0; i < count; i++) {
    const r = rand(STAR_MIN_R, STAR_MAX_R);
    // Top ~15% of the radius range gets the pixel-art sparkle sprite layered
    // over its dot (add-moon-phases-night-sky) — an accent on the biggest
    // stars only, not a full replacement of the dot field.
    const sparkle = r > STAR_MIN_R + (STAR_MAX_R - STAR_MIN_R) * 0.85;
    STARS.push({
      x: rand(-STAR_MARGIN, CONFIG.VW + STAR_MARGIN),
      y: rand(14, CONFIG.WATER_TOP - 46),
      r,
      phase: rand(0, Math.PI * 2),
      sparkle,
      rot: rand(0, Math.PI * 2)
    });
  }
}

interface Cloud { x: number; y: number; scale: number; speed: number; key: "a" | "b"; }
let CLOUDS: Cloud[] = [];
export function placeClouds(): void {
  CLOUDS = [];
  for (let i = 0; i < CLOUD_COUNT; i++) {
    CLOUDS.push({
      x: rand(0, CONFIG.VW),
      y: rand(CLOUD_Y_MIN, CLOUD_Y_MAX),
      scale: rand(CLOUD_SCALE_MIN, CLOUD_SCALE_MAX),
      speed: rand(CLOUD_SPEED_MIN, CLOUD_SPEED_MAX),
      key: rng() < 0.5 ? "a" : "b"
    });
  }
}

/* Thin bright streaks that drift across the lakebed — see drawCaustics()
   below, called from drawWater(). Rolled once the same way as stars/clouds. */
interface Caustic { x: number; yOff: number; len: number; phase: number; speedMult: number; }
let CAUSTICS: Caustic[] = [];
export function placeCaustics(): void {
  CAUSTICS = [];
  for (let i = 0; i < CAUSTIC_COUNT; i++) {
    CAUSTICS.push({
      x: rand(0, CONFIG.VW),
      yOff: rand(-8, 4),
      len: rand(28, 66),
      phase: rand(0, Math.PI * 2),
      speedMult: rand(0.6, 1.3)
    });
  }
}

/* Soft undulating, horizontally-drifting bands layered over the water body
   (add-water-wave-bands) — same placed-once-at-boot shape as the caustics
   above, just positioned higher in the water column (caustics stay pinned
   to the lakebed) and drawn as a full-width sine stroke per band instead of
   short streaks. See drawWater() for the draw step. */
interface WaveBand {
  yBase: number; amp: number; wavelen: number; phase: number; drift: number;
}
let WAVE_BANDS: WaveBand[] = [];
export function placeWaveBands(): void {
  WAVE_BANDS = [];
  for (let i = 0; i < WAVE_BAND_COUNT; i++) {
    WAVE_BANDS.push({
      yBase: rand(CONFIG.WATER_TOP + WAVE_BAND_Y_MARGIN, CONFIG.WATER_TOP + 300),
      amp: rand(WAVE_BAND_AMP_MIN, WAVE_BAND_AMP_MAX),
      wavelen: rand(WAVE_BAND_WAVELEN_MIN, WAVE_BAND_WAVELEN_MAX),
      phase: rand(0, Math.PI * 2),
      drift: rand(WAVE_BAND_DRIFT_MIN, WAVE_BAND_DRIFT_MAX) * (rng() < 0.5 ? -1 : 1)
    });
  }
}

/* Falling rain streaks, faded in/out by state.rainAlpha (see drawRain()
   below, called from render()) rather than a hard on/off cut. Rolled once
   the same way as stars/clouds/caustics above — placeRain() is called once
   at boot, right alongside them. */
interface Raindrop { x: number; y0: number; speed: number; len: number; }
let RAINDROPS: Raindrop[] = [];
export function placeRain(): void {
  RAINDROPS = [];
  for (let i = 0; i < RAIN_COUNT; i++) {
    RAINDROPS.push({
      x: rand(0, CONFIG.VW),
      y0: rand(0, CONFIG.VH),
      speed: rand(RAIN_SPEED_MIN, RAIN_SPEED_MAX),
      len: rand(RAIN_LEN_MIN, RAIN_LEN_MAX)
    });
  }
}

/* Twinkling points, faded in with the night portion of dayNight() — dn is 0
   at full night, 0.5 at dusk/dawn, so this only ever shows through the night
   half of the cycle and never snaps on/off. */
function drawStars(dn: number): void {
  const alpha = clamp(1 - dn * 2, 0, 1);
  if (alpha <= 0.002) return;
  ctx.save();
  ctx.fillStyle = "#ffffff";
  for (const s of STARS) {
    const twinkle = 1 - STAR_TWINKLE_DEPTH * 0.5 * (1 + Math.sin(state.time * STAR_TWINKLE_SPEED + s.phase));
    ctx.globalAlpha = alpha * clamp(twinkle, 0.12, 1);
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();

    if (s.sparkle && starSparkleReady()) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.drawImage(STAR_SPARKLE_SPRITE, -STAR_SPARKLE_SIZE / 2, -STAR_SPARKLE_SIZE / 2,
                    STAR_SPARKLE_SIZE, STAR_SPARKLE_SIZE);
      ctx.restore();
    }
  }
  ctx.restore();
}

// Per-cloud tinted-sprite cache (pixel-art-clouds), keyed by object identity
// like the scenery depth-tint cache (fix-scenery-water-render-cost) — each
// Cloud is placed once and never replaced, so the tinted bitmap only needs
// rebuilding when the mixed tint color actually changes, not every frame.
// mixHex() rounds its output to whole rgb components, so in practice this
// cache hits across many consecutive frames even though the day/night cycle
// is continuous — a real hit rate, not just a hedge against the worst case.
interface CloudTint { canvas: HTMLCanvasElement; color: string; }
const cloudTintCache = new WeakMap<Cloud, CloudTint>();

function tintedCloudSprite(c: Cloud, color: string): HTMLCanvasElement {
  const cached = cloudTintCache.get(c);
  if (cached && cached.color === color) return cached.canvas;

  const img = c.key === "a" ? CLOUD_SPRITES.a : CLOUD_SPRITES.b;
  const w = img.naturalWidth, h = img.naturalHeight;
  const out = document.createElement("canvas");
  out.width = w; out.height = h;
  const octx = out.getContext("2d")!;
  octx.drawImage(img, 0, 0, w, h);
  // Source art is near-white/desaturated on purpose (see design.md) so this
  // composite-mode tint — same source-atop-on-a-transparent-canvas technique
  // the lakebed depth-tint uses — can recolor it to match the current sky
  // mood without a separate "outline vs fill" distinction to worry about.
  octx.globalCompositeOperation = "source-atop";
  octx.fillStyle = color;
  octx.fillRect(0, 0, w, h);

  cloudTintCache.set(c, { canvas: out, color });
  return out;
}

/* Slow parallax drift, wrapped around the current visible world width so
   clouds loop forever across whatever's actually on screen — including any
   pillarboxed edge (extend-backdrop-scene-into-bars) — not just the fixed
   1280. Tinted from the sky's own current top colour, mixed toward white, so
   a cloud always matches whatever mood — night, dusk, or day — is showing
   rather than sitting on top of it in a fixed colour. */
function drawClouds(dn: number, skyTop: string): void {
  const wb = worldBounds();
  const tint = mixHex(skyTop, "#ffffff", CLOUD_TINT_MIX);
  ctx.save();
  ctx.globalAlpha = CLOUD_ALPHA;
  for (const c of CLOUDS) {
    const img = c.key === "a" ? CLOUD_SPRITES.a : CLOUD_SPRITES.b;
    if (!cloudSpriteReady(img)) continue;   // non-blocking load, same pattern as the dock
    const sprite = tintedCloudSprite(c, tint);
    const w = sprite.width * c.scale, h = sprite.height * c.scale;
    const x = wb.left + ((c.x + state.time * c.speed) % (wb.width + 260)) - 130;
    ctx.drawImage(sprite, x - w / 2, c.y - h / 2, w, h);
  }
  ctx.restore();
}

// Mixed into the sky/water blend by state.rainAlpha below — a small, additive
// darkening tie-in rather than a second gradient system, so a storm dims the
// mood a touch on top of whatever the day/night cycle is already doing.
const STORM_TINT = "#28323f";

// Same additive mix-in idea as STORM_TINT above, but for state.location
// instead of the weather — each entry nudges the default blue-dominant
// palette toward something that reads as a distinct spot at a glance: a
// warmer green for The Reef, a colder deep indigo for the Deep Channel. Dock
// has no entry, so it keeps the untinted default. A constant fraction, no
// easing: this isn't a live in-round transition, it only takes effect via
// the title screen / next round (see stockLake()).
const LOCATION_TINT: Partial<Record<Location, { sky: string; water: string; mix: number }>> = {
  reef:    { sky: "#2f6b52", water: "#1f7a5c", mix: 0.16 },
  channel: { sky: "#2b3a6b", water: "#16234a", mix: 0.16 }
};

// Hill parallax sway (title-screen-polish) — slow and small enough to read as
// drift rather than a wobble, distinct from (and much slower than) the
// clouds' own drift speed so the two layers read as independent depth.
const HILL_SWAY_AMP = 7;
const HILL_SWAY_RATE = 0.15;
const HILL_MARGIN = 12;

// Tiled mountain-range buffer (pixel-art-mountains) — the sprite is
// physically stamped across a cached canvas, rebuilt only when the target
// width actually changes (a window resize), never on a per-frame basis and
// never via a repeating CanvasPattern fill. Both would reproduce the exact
// mistake fix-water-texture-lag already paid down: a large-area fill is
// expensive on this class of machine regardless of composite mode, and the
// fix there was to confine that cost to an infrequent rebuild plus a cheap
// per-frame drawImage() blit. Mountains have it even easier than the water
// texture — there's no continuously-changing gradient to bake in here, so
// once built, a buffer stays valid until the window resizes; no throttled
// timer needed at all.
let mountainTiled: HTMLCanvasElement | null = null;

function ensureMountainTiled(w: number, h: number): void {
  if (mountainTiled && mountainTiled.width === w && mountainTiled.height === h) return;
  if (!mountainSpriteReady()) return;
  const tw = MOUNTAIN_SPRITE.naturalWidth;
  mountainTiled = document.createElement("canvas");
  mountainTiled.width = w;
  mountainTiled.height = h;
  const tctx = mountainTiled.getContext("2d")!;
  for (let x = 0; x < w; x += tw) tctx.drawImage(MOUNTAIN_SPRITE, x, 0);
}

/* The visible virtual-coordinate x range for the current window — exactly
   [0, CONFIG.VW] on a true 16:9 window, wider on any other aspect ratio
   (pillarboxed sides) since the canvas then physically extends past the
   scaled/centered 1280-wide world. drawSky()/drawWater() use this (instead
   of the fixed 0/CONFIG.VW they used before) to paint the actual background
   scene — hills, clouds, stars, water, the surface line — across the full
   canvas rather than stopping at a hard edge next to a flat pillarbox fill
   (extend-backdrop-scene-into-bars). Exported so render-panels.ts's title/
   shop screen scrims can use it too (extend-title-shop-scrim). Cheap enough
   to recompute every frame; no need to cache. */
export function worldBounds(): { left: number; right: number; width: number } {
  const left = -view.offX / view.scale;
  const right = left + canvas.width / view.scale;
  return { left, right, width: right - left };
}

/* Sky's fully-mixed gradient stops (day/night, storm, reef, season) — pulled
   out of drawSky() so its color computation isn't duplicated anywhere else
   that needs the same mix. Takes dn/season as parameters (computed once per
   frame by render(), render.ts) rather than calling dayNight()/currentSeason()
   itself — see those functions' own doc comments (codebase-cleanup-audit-fixes). */
function skyColors(dn: number, season: SeasonInfo): { top: string; mid: string; bottom: string } {
  const sky = skyBlend(dn);
  if (state.rainAlpha > 0.001) {
    const m = state.rainAlpha * 0.35;
    sky.top = mixHex(sky.top, STORM_TINT, m);
    sky.mid = mixHex(sky.mid, STORM_TINT, m);
    sky.bottom = mixHex(sky.bottom, STORM_TINT, m);
  }
  const locTint = LOCATION_TINT[state.location];
  if (locTint) {
    sky.top = mixHex(sky.top, locTint.sky, locTint.mix);
    sky.mid = mixHex(sky.mid, locTint.sky, locTint.mix);
    sky.bottom = mixHex(sky.bottom, locTint.sky, locTint.mix);
  }
  // Season tint, chained last on top of whatever storm/reef already produced —
  // always present at a small constant fraction (no on/off, no easing needed:
  // currentSeason() itself already crossfades continuously off state.time).
  sky.top = mixHex(sky.top, season.tint, SEASON_TINT_MIX);
  sky.mid = mixHex(sky.mid, season.tint, SEASON_TINT_MIX);
  sky.bottom = mixHex(sky.bottom, season.tint, SEASON_TINT_MIX);
  return sky;
}

// Fixed on-screen diameter for the sun sprite (process-sun-sprite) — not
// scaled with bodyR frame-to-frame (see design.md: continuous rescaling of
// pixel art causes shimmer). Sized so the sprite's own flat disc (roughly
// half its width; the rest is rays) reads at about the old circle's midday
// diameter (2 * bodyR at dn=1, i.e. ~92px).
const SUN_SPRITE_SIZE = 170;

const MOON_SPRITE_SIZE = 170;   // same fixed on-screen envelope as the sun sprite

export function drawSky(dn: number, season: SeasonInfo): void {
  const sky = skyColors(dn, season);
  const wb = worldBounds();
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.WATER_TOP);
  g.addColorStop(0, sky.top);
  g.addColorStop(0.55, sky.mid);
  g.addColorStop(1, sky.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.WATER_TOP);

  drawStars(dn);

  // One circle plays both roles: it sweeps left-to-right across the day half
  // of the cycle as the sun, then again across the night half as the moon,
  // rising and setting in a shallow arc each time.
  const t = dayFrac();
  const half = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
  const bodyX = lerp(130, 1150, half);
  const bodyY = 230 - 55 * Math.sin(Math.PI * half);
  const bodyR = lerp(34, 46, dn);
  ctx.fillStyle = mixHexAlpha("#e2ecff", "#ffd696", dn, 0.65, 0.9);   // pale moon -> warm sun
  ctx.beginPath(); ctx.arc(bodyX, bodyY, bodyR, 0, Math.PI * 2); ctx.fill();

  // Pixel-art sun sprite (process-sun-sprite), drawn over the circle during
  // the day half only — dn > 0.5 exactly during the day half (dayNight()),
  // so it doubles as that gate with no extra state. Fading it in/out via dn
  // instead of a hard cutover at t===0.5 keeps the dusk/dawn swap from
  // popping; the circle underneath (moon, or mid-fade) is never hidden, just
  // drawn over once the sprite is opaque.
  const sunAlpha = clamp((dn - 0.5) * 2, 0, 1);
  if (sunAlpha > 0 && sunSpriteReady()) {
    ctx.save();
    ctx.globalAlpha = sunAlpha;
    ctx.drawImage(SUN_SPRITE, bodyX - SUN_SPRITE_SIZE / 2, bodyY - SUN_SPRITE_SIZE / 2,
                  SUN_SPRITE_SIZE, SUN_SPRITE_SIZE);
    ctx.restore();
  }

  // Mirror image of the sun-sprite fade above (single-moon-sprite): opaque
  // through the night half, fading out across dusk/dawn as the sun sprite
  // fades in, so the two never both show at full strength.
  const nightAlpha = clamp((0.5 - dn) * 2, 0, 1);
  if (nightAlpha > 0 && moonSpriteReady()) {
    ctx.save();
    ctx.globalAlpha = nightAlpha;
    ctx.drawImage(MOON_SPRITE, bodyX - MOON_SPRITE_SIZE / 2, bodyY - MOON_SPRITE_SIZE / 2,
                  MOON_SPRITE_SIZE, MOON_SPRITE_SIZE);
    ctx.restore();
  }

  drawClouds(dn, sky.top);

  // A slow, bounded horizontal sway — not a scrolling/wrapping motion like the
  // clouds' own drift, so no tiling work is needed — gives the hills a depth
  // cue independent of the clouds above them (title-screen-polish). Drawn
  // HILL_MARGIN past wb.left/wb.right on both sides (comfortably more than
  // the sway amplitude) so swaying never exposes a gap at either edge —
  // same margin the old hillY()-based fill used, now sized into the tiled
  // buffer itself rather than into path bounds (extend-backdrop-scene-into-bars).
  if (mountainSpriteReady()) {
    const mh = MOUNTAIN_SPRITE.naturalHeight;
    const mw = Math.ceil(wb.width) + HILL_MARGIN * 2;
    ensureMountainTiled(mw, mh);
    if (mountainTiled) {
      ctx.save();
      ctx.translate(Math.sin(state.time * HILL_SWAY_RATE) * HILL_SWAY_AMP, 0);
      ctx.drawImage(mountainTiled, wb.left - HILL_MARGIN, CONFIG.WATER_TOP - mh);
      ctx.restore();
    }
  }
}

/* Light dancing on the lake floor: thin bright streaks drifting sideways,
   clipped to the same lakebed shape drawWater() just filled so nothing spills
   onto open water, and flickering with state.time. nightT dims it the same
   way the bed colour itself darkens — full night nearly extinguishes it
   rather than hard-cutting it off. */
// Flat boost, not a ramp — the difference between "the title screen" and
// everywhere else is already a meaningful step change with no need for a new
// timer to gradually build it up (title-screen-polish).
const CAUSTIC_READY_BOOST = 1.4;

function drawCaustics(nightT: number): void {
  const readyBoost = state.phase === "ready" ? CAUSTIC_READY_BOOST : 1;
  const baseAlpha = CAUSTIC_ALPHA * (1 - nightT * CAUSTIC_NIGHT_DIM) * readyBoost;
  if (baseAlpha <= 0.003) return;

  const wb = worldBounds();
  ctx.save();
  traceLakeBedPath(ctx, wb);
  ctx.clip();

  ctx.strokeStyle = "#d9f4ff";
  ctx.lineCap = "round";
  ctx.lineWidth = 3;
  for (const c of CAUSTICS) {
    const x = wb.left + ((c.x + state.time * CAUSTIC_SPEED * c.speedMult) % (wb.width + 80)) - 40;
    const bedY = lakeBedY(x) + c.yOff;
    const flicker = 0.4 + 0.6 * Math.max(0, Math.sin(state.time * CAUSTIC_FLICKER_SPEED + c.phase));
    ctx.globalAlpha = baseAlpha * flicker;
    ctx.beginPath();
    ctx.moveTo(x - c.len / 2, bedY);
    ctx.lineTo(x + c.len / 2, bedY + 3);
    ctx.stroke();
  }
  ctx.restore();
}

/* Water's fully-mixed gradient stops (night/storm depth darkening, reef,
   season) — pulled out of drawWater() so its color computation isn't
   duplicated anywhere else that needs the same mix, same reasoning as
   skyColors() above. Takes dn/season as parameters for the same reason
   skyColors() now does — see dayNight()'s doc comment. */
function waterColors(dn: number, season: SeasonInfo): { top: string; mid: string; bottom: string } {
  // Same "deeper = more mixed toward the abyssal colour" logic the gradient
  // already uses, just with the night portion of the cycle mixing harder —
  // the whole water column cools and darkens together with the sky.
  const nightT = 1 - dn;
  const stormT = state.rainAlpha;  // additional darkening while a storm is on, same target colour as night
  const NIGHT_DEEP = "#020b14";

  // Same constant, no-easing location mix-in as drawSky()'s LOCATION_TINT —
  // layered on top of whatever the night/storm mix already produced for each
  // stop.
  const locTint = LOCATION_TINT[state.location];
  const locMix = (hex: string): string =>
    locTint ? mixHex(hex, locTint.water, locTint.mix) : hex;
  // Season tint, chained last on top of the location mix — same idea as
  // drawSky()'s season step just above: always present, at a small constant
  // fraction.
  const seasonMix = (hex: string): string => mixHex(hex, season.waterTint, SEASON_TINT_MIX);

  return {
    top:    seasonMix(locMix(mixHex("#1d5f86", NIGHT_DEEP, clamp(nightT * 0.6 + stormT * 0.25, 0, 1)))),
    mid:    seasonMix(locMix(mixHex("#0f3f63", NIGHT_DEEP, clamp(nightT * 0.8 + stormT * 0.25, 0, 1)))),
    bottom: seasonMix(locMix(mixHex("#04182c", NIGHT_DEEP, clamp(nightT + stormT * 0.15, 0, 1))))
  };
}

// The water-texture multiply-blend (pixel-art-water-texture) originally ran
// as a "multiply" *pattern* fillRect over the full water body every frame,
// which measured at render()=90ms/~11fps (fix-water-texture-lag) — large
// repeating-pattern fills are expensive independent of composite mode on
// this class of machine, and multiply compounds it further.
//
// Fix: never do a full-size fill of any kind on the hot path. The texture
// tile doesn't depend on the day/night gradient, so it's physically stamped
// once (drawImage in a loop, no compositing) into a static full-size bitmap
// (waterTexTiled) that's rebuilt only on resize. That, plus the gradient,
// are then composited into a persistent buffer (waterFull) — one gradient
// fillRect and one same-size drawImage(multiply), both O(1) per rebuild —
// on a periodic throttle (WATER_REBUILD_INTERVAL) rather than every frame.
// Every actual frame just does a single plain ctx.drawImage(waterFull), the
// same cheap blit already used for the dock/angler sprites. Verified via a
// synchronous (non-rAF) benchmark that this brings the texture's cost to
// within noise of having no texture at all.
const WATER_REBUILD_INTERVAL = 0.2;   // seconds between waterFull rebuilds
// Slow horizontal drift for the (otherwise static) water texture layer —
// scroll-water-texture. px/sec.
const WATER_SCROLL_SPEED = 6;
let waterFull: HTMLCanvasElement | null = null;
let waterFullCtx: CanvasRenderingContext2D | null = null;
let waterTexTiled: HTMLCanvasElement | null = null;
let waterLastRebuild = -Infinity;

// Padded one extra tile-width wider than the visible area (scroll-water-
// texture) so rebuildWaterFull() can blit it at any x-offset in
// [0, tileWidth) and still cover the full width with no seam/gap — the
// expensive per-tile stamping loop still only reruns when the visible
// size actually changes, same as before; only the draw offset used against
// this cached buffer is time-dependent.
function ensureWaterTexTiled(w: number, h: number): void {
  if (!waterTextureReady()) return;
  const tw = WATER_TEXTURE.naturalWidth, th = WATER_TEXTURE.naturalHeight;
  const paddedW = w + tw;
  if (waterTexTiled && waterTexTiled.width === paddedW && waterTexTiled.height === h) return;
  waterTexTiled = document.createElement("canvas");
  waterTexTiled.width = paddedW;
  waterTexTiled.height = h;
  const tctx = waterTexTiled.getContext("2d")!;
  for (let y = 0; y < h; y += th) {
    for (let x = 0; x < paddedW; x += tw) tctx.drawImage(WATER_TEXTURE, x, y);
  }
}

function rebuildWaterFull(w: number, h: number, water: { top: string; mid: string; bottom: string }): void {
  if (!waterFull) {
    waterFull = document.createElement("canvas");
    waterFullCtx = waterFull.getContext("2d")!;
  }
  // Resized only when the water area's own size actually changed (a window
  // resize) — not on every rebuild — same "don't resize a canvas every
  // frame" lesson as fix-scenery-water-perf.
  if (waterFull.width !== w || waterFull.height !== h) {
    waterFull.width = w;
    waterFull.height = h;
  }
  const fctx = waterFullCtx!;
  const g = fctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0,    water.top);
  g.addColorStop(0.45, water.mid);
  g.addColorStop(1,    water.bottom);
  fctx.globalCompositeOperation = "source-over";
  fctx.globalAlpha = 1;
  fctx.fillStyle = g;
  fctx.fillRect(0, 0, w, h);

  ensureWaterTexTiled(w, h);
  if (waterTexTiled) {
    const tw = WATER_TEXTURE.naturalWidth;
    const offsetX = ((state.time * WATER_SCROLL_SPEED) % tw + tw) % tw;
    fctx.globalCompositeOperation = "multiply";
    fctx.globalAlpha = 0.5;
    fctx.drawImage(waterTexTiled, -offsetX, 0);
    fctx.globalCompositeOperation = "source-over";
    fctx.globalAlpha = 1;
  }
}

export function drawWater(dn: number, season: SeasonInfo): void {
  const nightT = 1 - dn;
  const water = waterColors(dn, season);
  const wb = worldBounds();
  const w = Math.ceil(wb.width), h = CONFIG.VH - CONFIG.WATER_TOP;
  const now = performance.now() / 1000;

  if (!waterFull || waterFull.width !== w || waterFull.height !== h || now - waterLastRebuild >= WATER_REBUILD_INTERVAL) {
    rebuildWaterFull(w, h, water);
    waterLastRebuild = now;
  }
  ctx.drawImage(waterFull!, wb.left, CONFIG.WATER_TOP, w, h);

  // Wave bands (add-water-wave-bands) — soft shimmering undulation layered
  // over the water body, higher up than the caustics near the bed. Clipped
  // to the water rect since a band's own amplitude could otherwise push a
  // peak above WATER_TOP on some frames.
  ctx.save();
  ctx.beginPath();
  ctx.rect(wb.left, CONFIG.WATER_TOP, w, h);
  ctx.clip();
  ctx.strokeStyle = "#d9f0ff";
  ctx.lineWidth = 2;
  for (const band of WAVE_BANDS) {
    ctx.globalAlpha = WAVE_BAND_ALPHA;
    ctx.beginPath();
    for (let x = wb.left; x <= wb.right; x += 12) {
      const y = band.yBase + Math.sin((x + state.time * band.drift) / band.wavelen * Math.PI * 2 + band.phase) * band.amp;
      if (x === wb.left) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Light shafts — deliberately NOT extended into a pillarboxed edge: this
  // fixed set of 5 already only spans roughly x=160..1160, well short of the
  // real world's own 0/1280 edges, so leaving it as-is doesn't introduce any
  // new hard edge the way the lakebed/surface line would have
  // (extend-backdrop-scene-into-bars).
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = "#bfe7ff";
  for (let i = 0; i < 5; i++) {
    const x = 160 + i * 250 + Math.sin(state.time * 0.3 + i) * 26;
    ctx.beginPath();
    ctx.moveTo(x, CONFIG.WATER_TOP); ctx.lineTo(x + 60, CONFIG.WATER_TOP);
    ctx.lineTo(x + 190, CONFIG.VH); ctx.lineTo(x - 40, CONFIG.VH);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Lake bed — lakeBedY() is already a continuous function of x, so (like
  // the animated surface below) only the loop/path bounds need to change to
  // extend it, no new math. Dark neutral stone/slate tone
  // (remove-lakebed-sand) — deliberately neither the original flat navy/
  // black (the "black floor" complaint that started the sand work) nor the
  // sand-toned brown that replaced it (the look the user then didn't want) —
  // just a plain dark floor color, visibly not pure black.
  ctx.fillStyle = mixHex("#2b3038", "#12151b", nightT);
  traceLakeBedPath(ctx, wb);
  ctx.fill();

  drawCaustics(nightT);
  drawScenery();
}

/* Faint falling streaks over the whole scene, opacity driven entirely by
   state.rainAlpha — 0 through a clear stretch, eased up to 1 across a storm's
   opening seconds and back down across its last (see update.ts's
   tickWeather()), so it's a gradual mood tell rather than a screen-covering
   effect or a hard cut. Drawn over both drawSky() and drawWater() from
   render(), same call site as those two. */
export function drawRain(): void {
  const alpha = RAIN_ALPHA * state.rainAlpha;
  if (alpha <= 0.003) return;
  ctx.save();
  ctx.strokeStyle = "#dceeff";
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  ctx.globalAlpha = alpha;
  for (const d of RAINDROPS) {
    const y = (d.y0 + state.time * d.speed) % (CONFIG.VH + d.len) - d.len;
    ctx.beginPath();
    ctx.moveTo(d.x, y);
    ctx.lineTo(d.x - RAIN_SLANT, y + d.len);
    ctx.stroke();
  }
  ctx.restore();
}

/* Where the angler sprite sits, and where the game's own drawn rod leaves
   their grip — see image-based-angler-sprite. ANGLER_FRAME cycles through
   the 4-frame idle strip in assets/angler.png (60x60px each — see
   ANGLER_FPS below); DRAW_SCALE is a flat nearest-neighbor upscale
   (imageSmoothingEnabled is off — see render-scene.ts's own top, near ctx's
   creation — so any scale stays crisp, not just whole-number multiples).
   x/y are placed so the sprite's own feet (the bottom edge of its frame)
   land on the dock deck, the same "clip line lands on the deck" reasoning
   the old vector figure used. handX/handY are recomputed every frame in
   drawAngler() below (angler-idle-animation-and-rod-fix) from
   ANGLER_ROD_TIP, not fixed — see that constant for why. */
const ANGLER_FRAME = { sx: 0, sy: 0, w: 60, h: 60 };
const ANGLER_DRAW_SCALE = 1.8;
const ANGLER_POSE = { x: 110, y: 0, handX: 0, handY: 0 };
ANGLER_POSE.y = (CONFIG.WATER_TOP - 34) - ANGLER_FRAME.h * ANGLER_DRAW_SCALE;

// Idle animation: cycles through the 4 frames already in assets/angler.png
// (see image-based-angler-sprite — no new asset needed) at ~6fps. Driven
// straight off state.time, the same "no per-entity animation clock"
// convention every other idle motion in this file already uses (sway,
// caustics, clouds).
const ANGLER_FPS = 6;

// The sprite's own baked-in rod tip, measured directly (ctx.getImageData()
// on an offscreen canvas, scanning for the rod's bright highlight — not
// eyeballed) in each of the 4 idle frames, in source-pixel coordinates
// within the 60x60 frame. The tip shifts a few pixels frame to frame (the
// idle bob), so drawDock()'s own rod starts from a per-frame lookup here
// rather than one fixed point — the two rods then connect at a single
// point every frame instead of overlapping at mismatched colors/widths for
// a stretch (angler-idle-animation-and-rod-fix).
const ANGLER_ROD_TIP: { x: number; y: number }[] = [
  { x: 48, y: 23 },
  { x: 49, y: 23 },
  { x: 51, y: 26 },
  { x: 50, y: 24 }
];

// The rod curve's own control point (drawn in drawDock) — fixed, since it
// sits near the angler's grip; only the tip end swings with the bend.
const ROD_CTRL_X = 255, ROD_CTRL_DY = 46;

/* Where the rod tip actually is this frame, and the tangent it leaves along,
   given the current eased bend amount (state.rodBend, 0..1 — see update.ts's
   updateRig()). At bend 0 this returns exactly CONFIG.ROD_X/ROD_Y and the
   rod's resting tangent. Under tension the tip rotates slightly further round its
   fixed control point and reaches a little further out, which is what
   "the rod bends" looks like when only the tip end is free to move — the
   control point (near the angler's grip) never moves, so the butt doesn't.
   drawDock() and drawLineAndHook() both call this with the same state, so
   the rod's drawn tip and the line's departure point/angle can never drift
   apart — the exact bug this replaces once already fixed the static case. */
export function getRodTip(bend: number): { x: number; y: number; dirX: number; dirY: number } {
  const cx = ROD_CTRL_X, cy = CONFIG.ROD_Y - ROD_CTRL_DY;
  const baseX = CONFIG.ROD_X - cx, baseY = CONFIG.ROD_Y - cy;
  const angle = bend * ROD_BEND_MAX_ANGLE;
  const cosA = Math.cos(angle), sinA = Math.sin(angle);
  const rx = baseX * cosA - baseY * sinA;
  const ry = baseX * sinA + baseY * cosA;
  const len = Math.hypot(rx, ry) || 1;
  const stretch = 1 + bend * ROD_BEND_STRETCH;
  return { x: cx + rx * stretch, y: cy + ry * stretch, dirX: rx / len, dirY: ry / len };
}

// Extra lean (on top of the idle sway below), scaled by state.rodBend — the
// same eased 0..1 fight-tension value the rod tip and line already react to
// (see getRodTip()/updateRig() in update.ts), so the figure visibly leans into
// a fight rather than standing rigid while the rod bends beside it.
const ANGLER_FIGHT_LEAN_AMP = 0.09; // radians of extra lean at state.rodBend === 1

function drawAngler(): void {
  if (!anglerSpriteReady()) return; // not loaded yet this frame — see assets.ts
  const p = ANGLER_POSE;
  const destW = ANGLER_FRAME.w * ANGLER_DRAW_SCALE, destH = ANGLER_FRAME.h * ANGLER_DRAW_SCALE;

  const frameIndex = Math.floor(state.time * ANGLER_FPS) % ANGLER_ROD_TIP.length;
  ANGLER_FRAME.sx = frameIndex * ANGLER_FRAME.w;
  const tip = ANGLER_ROD_TIP[frameIndex]!;
  ANGLER_POSE.handX = p.x + tip.x * ANGLER_DRAW_SCALE;
  ANGLER_POSE.handY = p.y + tip.y * ANGLER_DRAW_SCALE;

  // Idle sway: a slow standing weight-shift, always running. A fight adds a
  // further lean on top of it, eased in/out with state.rodBend itself.
  const sway = Math.sin(state.time * ANGLER_IDLE_SWAY_RATE) * ANGLER_IDLE_SWAY_AMP;
  const lean = state.rodBend * ANGLER_FIGHT_LEAN_AMP;
  const pivotX = destW * 0.5, pivotY = destH; // roughly the feet/dock line

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.translate(pivotX, pivotY);
  ctx.rotate(sway + lean);
  ctx.translate(-pivotX, -pivotY);

  ctx.drawImage(ANGLER_SPRITE, ANGLER_FRAME.sx, ANGLER_FRAME.sy, ANGLER_FRAME.w, ANGLER_FRAME.h,
                0, 0, destW, destH);

  ctx.restore();
}

export function drawDock(): void {
  // Anchored to the visible left edge (worldBounds().left), not a fixed 0 —
  // on a non-16:9 window that's left of virtual x=0, so the dock/angler hug
  // the true screen edge instead of leaving open water in front of them
  // (extend-dock-to-screen-edge). CONFIG.ROD_X/ROD_Y — where the line
  // actually leaves the rod and the cast begins — deliberately do NOT move
  // with this: only the dock's/angler's cosmetic position shifts, so casting
  // physics and fish placement stay identical on every window size. The rod
  // curve below just ends up a little longer/shallower on a wide window,
  // same as it already does mid-fight.
  ANGLER_POSE.x = worldBounds().left + 110;

  // The angler goes down first and the deck is laid over the top, so the icon's
  // own pier and the angler's legs are hidden by the real dock — they read as
  // sitting on the edge instead of floating above a second, smaller pier.
  drawAngler();

  // 300x91 (shrink-dock-and-fix-script-caching — close to the dock's
  // original nominal 300-wide footprint, now genuinely filled with content
  // instead of ~60% wasted padding, same 3.29:1 content aspect ratio).
  // assets.ts's dock.png is cropped tight to its own content with no
  // transparent padding, so anchoring its y=0 at the deck's top edge
  // (CONFIG.WATER_TOP - 34) places it correctly for any width/height here;
  // ANGLER_POSE.y (below) needs no matching change, since it's derived from
  // the same WATER_TOP - 34 constant independently, not from the dock
  // image's own size.
  if (dockSpriteReady()) {
    ctx.drawImage(DOCK_SPRITE, ANGLER_POSE.x - 110, CONFIG.WATER_TOP - 34, 300, 91);
  }

  // The rod runs from the angler's hands to CONFIG.ROD_X/ROD_Y, which is where
  // the line leaves and the cast arc begins — so the resting tip is fixed by
  // the game, not by the artwork. While fighting a fish, the tip swings a
  // little further round the curve's control point (getRodTip) — the line
  // drawn in drawLineAndHook() reads the same bend so the two stay joined.
  const tip = getRodTip(state.rodBend);
  // Cosmetic-only: which color the rod strokes in is whatever ROD_COSMETICS
  // entry state.rodCosmetic currently points at (defaulting back to the
  // neutral "classic" pick — see config.ts's ROD_COSMETICS/
  // currentRodCosmetic()). Thinner than before (was 5) to read proportionate
  // to the sprite's own thin pixel-art rod (angler-idle-animation-and-rod-fix).
  ctx.strokeStyle = currentRodCosmetic(state.rodCosmetic).rodColor;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ANGLER_POSE.handX, ANGLER_POSE.handY);
  ctx.quadraticCurveTo(ROD_CTRL_X, CONFIG.ROD_Y - ROD_CTRL_DY, tip.x, tip.y);
  ctx.stroke();
}
