/* ------------------------------- OUTFITS ---------------------------------
   What the fisherman can wear. Only for looks: nothing here changes a round.
   The first of each is what he starts with. three/man.ts models them; after
   adding one there and here run `npm run art` for its picture.             */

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

/** His photos for the wardrobe: him in each coat, and each hat as it sits on him. */
export const MAN_PICTURES: readonly string[] = [...COATS.map((c) => "man_" + c.id), ...HATS.map((h) => "hat_" + h.id)];

/** Every rod has a picture of itself and of its reel: one for each ROD_COSMETICS entry. */
export const RODS: readonly string[] = ["classic", "predator", "gilded", "abyssal", "crimson", "leviathan", "frost", "harbor", "coral", "starlight", "aurora"];
export const TACKLE_PICTURES: readonly string[] = [...RODS.flatMap((r) => ["rod_" + r, "reel_" + r]), "worm", "fly", "shrimp", "spinner"];

/** Animals to keep on the dock, only for looks. three/pet-build.ts models each, and art/pets.ts photographs it as "pet_<id>". */
export const PETS: readonly Outfit[] = [
  { id: "cat", name: "Ginger Cat", cost: 500 },
  { id: "dog", name: "Brown Dog", cost: 500 },
  { id: "duck", name: "White Duck", cost: 2000 },
  { id: "penguin", name: "Penguin", cost: 8000 }
];
export const PET_PICTURES: readonly string[] = PETS.map((p) => "pet_" + p.id);

/** Things standing on the dock and in the places: art/props.ts. */
export const PROP_PICTURES: readonly string[] = ["prop_tacklebox", "prop_bucket", "prop_lamp", "prop_lantern", "prop_lifering"];
