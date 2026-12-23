/* ------------------------------- OUTFITS ---------------------------------
   What the fisherman can wear. Only for looks: nothing here changes a round.
   The first of each is what he starts with. art/fisherman.ts draws every hat
   with every coat, so after adding one here run `npm run art`.             */

export interface Outfit { id: string; name: string; cost: number; }

export const HATS: readonly Outfit[] = [
  { id: "straw", name: "Straw Hat", cost: 0 },
  { id: "cap", name: "Red Cap", cost: 300 },
  { id: "wool", name: "Wool Hat", cost: 900 },
  { id: "captain", name: "Captain's Hat", cost: 3000 },
  { id: "crown", name: "Gold Crown", cost: 15000 }
];
export const COATS: readonly Outfit[] = [
  { id: "check", name: "Check Shirt", cost: 0 },
  { id: "green", name: "Green Coat", cost: 300 },
  { id: "orange", name: "Orange Coat", cost: 900 },
  { id: "red", name: "Red Coat", cost: 3000 },
  { id: "royal", name: "Royal Coat", cost: 10000 }
];

/** The picture of the fisherman, from the hips up, wearing these. "seat" is the rest of him. */
export const manPicture = (hat: string, coat: string): string => `man_${hat}_${coat}`;
export const MAN_PICTURES: readonly string[] = HATS.flatMap((h) => COATS.map((c) => manPicture(h.id, c.id)));

/** Every rod has a picture of itself and of its reel: one for each ROD_COSMETICS entry. */
export const RODS: readonly string[] = ["classic", "predator", "gilded", "abyssal", "crimson", "leviathan"];
export const TACKLE_PICTURES: readonly string[] = [...RODS.flatMap((r) => ["rod_" + r, "reel_" + r]), "worm", "fly", "shrimp", "spinner"];
