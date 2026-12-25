# The art

The creatures and the fisherman are original pixel art, made in code: each one
is sculpted from simple shapes in `creatures/<id>.ts` (or `fisherman.ts`), then
`kit.ts` photographs the sculpture and redraws it as pixel art, 8 frames each.

```bash
npm run art      # needs Chrome or Chromium; writes src/three/art-data.ts
npm run art -- clown trout   # redraws only these
npm run build
```

Set `CHROME` to the browser's path if it isn't found. Only drawing needs a
browser: the pictures are packed into `src/three/art-data.ts`, so building and
playing never do.

- `creatures/<id>.ts`: `id` matches `SPECIES` in `src/config.ts`, `make` builds the
  sculpture (nose at x = +0.5, tail toward -x, y up), `move` bends it for each frame,
  `rot` turns it toward the viewer, `ppl` is pixels per body length.
- `sharks.ts`: helpers the sharks share.
- `fisherman.ts` draws him from the hips up in every hat and coat from
  `src/outfits.ts`, as `man_<hat>_<coat>`. `seat` is his legs and the tackle box.
- `pets.ts` is the animals on the dock, at the fisherman's pixel size. Their frames are in the order of `PET_FRAMES`, `src/pets.ts`.
- `tackle.ts` is the four baits (`picture` in `BAITS`, `src/config.ts`), and a rod and reel for every entry of `RODS` in
  `src/outfits.ts`. The rod is drawn straight; the game bends it.
- `chest.ts` is the treasure chest, shut and open.
- `props.ts` is what stands on the pier and boat: tackle box, bucket, lamp post,
  lit lantern and life ring (`PROP_PICTURES` in `src/outfits.ts`).
- `trophy.ts` is the trophy board on the dock and the mounted pictures of the four giants.
- `icefish.ts` holds the helpers the Frozen Lake's fish share.
- `puffer_big` is the pufferfish blown up.
- `shadow.ts` is the plain shape of a hidden creature, and `lake.ts` the shapes for kinds
  that several species of one place share (`LAKE_PICTURES` in `src/outfits.ts`).
- Glow: an emissive material with intensity above 1. See-through: `userData.alpha`.
