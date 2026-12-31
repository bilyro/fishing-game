# The art

The fisherman's pets and his things are original pixel art, made in code: each
is sculpted from simple shapes, then `kit.ts` photographs the sculpture and redraws
it as pixel art. The creatures and the fisherman are 3D models in the game itself
(`src/three/designs.ts`, `src/three/fish/` and `src/three/man*.ts`); `photos.ts` and
`fisherman.ts` photograph those for the menus.

```bash
npm run art      # needs Chrome or Chromium; writes src/three/art-data.ts and photo-data.ts
npm run art -- clown trout   # redraws only these
npm run build
```

Set `CHROME` to the browser's path if it isn't found. Only drawing needs a
browser: the pictures are packed into the two data files, so building and
playing never do.

- `photos.ts` photographs every creature from the side, and frames the four giants
  for the trophy board. `puffer_big` is the pufferfish blown up.
- `fisherman.ts` photographs him for the wardrobe: `man_<coat>` is him bareheaded and
  `hat_<hat>` a hat as it sits on him, so one laid over the other shows any outfit.
- `pets.ts` is the animals on the dock, at the fisherman's pixel size. Their frames are in the order of `PET_FRAMES`, `src/pets.ts`.
- `tackle.ts` is the four baits (`picture` in `BAITS`, `src/config.ts`), and a rod and reel for every entry of `RODS` in
  `src/outfits.ts`. The rod is drawn straight; the game bends it.
- `chest.ts` is the treasure chest, shut and open.
- `props.ts` is what stands on the pier and boat: tackle box, bucket, lamp post,
  lit lantern and life ring (`PROP_PICTURES` in `src/outfits.ts`).
- `trophy.ts` is the trophy board on the dock.
- Glow: an emissive material with intensity above 1. See-through: `userData.alpha`.
