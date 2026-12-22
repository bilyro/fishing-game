import type { SceneryArt } from "./types";
import { SCENERY_SPRITES } from "./assets";

/* ----------------------------- SCENERY ----------------------------------
   Lakebed rocks and seaweed/grass — pixel-art sprites (pixel-art-rocks-and-
   seaweed), matching the fisherman/dock/fish. Was 9 flat-color Path2D vector
   shapes (from the Kenney "Fish Pack", CC0) filled directly by drawScenery()
   (render-scene.ts); consolidated down to 5 sprites — 2 rocks, a green
   seaweed, a warm/orange seaweed, and a grass tuft — to keep the art-
   generation step manageable. drawScenery() now draws these with
   ctx.drawImage() plus a composite-mode depth tint standing in for the old
   per-shape sinkColour() fill. */
export const SCENERY: Record<string, SceneryArt> = {
  rockA: { img: SCENERY_SPRITES.rockA },
  rockB: { img: SCENERY_SPRITES.rockB },
  seaweedGreen: { img: SCENERY_SPRITES.seaweedGreen },
  seaweedWarm: { img: SCENERY_SPRITES.seaweedWarm },
  grass: { img: SCENERY_SPRITES.grass },
  coralA: { img: SCENERY_SPRITES.coralA },
  coralB: { img: SCENERY_SPRITES.coralB },
  abyssalRockA: { img: SCENERY_SPRITES.abyssalRockA },
  abyssalRockB: { img: SCENERY_SPRITES.abyssalRockB }
};
