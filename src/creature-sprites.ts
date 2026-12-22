import { SPECIES } from "./config";
import { ASSET_VERSION } from "./assets";

/* ------------------------- CREATURE SPRITES ------------------------------
   Per-species image fallback system (fish-sprite-fallback-system). Every
   species in SPECIES gets an Image() attempt at assets/fish/<id>.png, purely
   by filename convention — no manifest, no per-species registration. Drop a
   correctly-named PNG in and it's picked up automatically next load; a
   missing one is nothing to fix, it's the normal, expected state for any
   species whose art hasn't been supplied yet.

   Unlike assets.ts's angler loader (which only needed "ready" vs "not ready
   yet", since the angler is a required asset expected to exist), a fish
   sprite's ABSENCE is common and permanent for most species, most of the
   time. `.complete` alone can't tell "still loading" apart from "failed" —
   it's true after both. So each sprite gets an explicit state set once by
   its own load/error event, and drawCreature()'s full-color reveal (render-
   creatures.ts) only takes the image branch when a species is exactly
   "ready" — "loading" and "absent" both fall through to the existing
   procedural rendering, immediately and permanently, never a perpetual
   wait. drawShadow()'s hidden/swimming silhouette doesn't read sprite state
   at all — see generic-swim-silhouette — every species gets the same
   generic shape there regardless of art availability. */

type SpriteState = "loading" | "ready" | "absent";

const spriteState: Record<string, SpriteState> = {};
const spriteImage: Record<string, HTMLImageElement> = {};

for (const s of SPECIES) {
  const img = new Image();
  spriteState[s.id] = "loading";
  img.onload = () => { spriteState[s.id] = "ready"; };
  img.onerror = () => { spriteState[s.id] = "absent"; };
  img.src = "assets/fish/" + s.id + ".png?v=" + ASSET_VERSION;
  spriteImage[s.id] = img;
}

export function creatureSpriteReady(id: string): boolean {
  return spriteState[id] === "ready";
}

export function creatureSpriteImage(id: string): HTMLImageElement {
  return spriteImage[id]!;
}
