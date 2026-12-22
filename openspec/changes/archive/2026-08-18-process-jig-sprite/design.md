## Context

`assets/jig.jpeg` is a 1408x768 AI-generated pixel-art image on a fake
checkerboard "transparency" background (JPEG has no alpha channel, so the
generator baked a gray checker pattern into the pixels instead). The
checkerboard's two tones (~50 and ~97 grayscale) sit close to the hook's own
silver/gray coloring, so a plain border-tone flood fill risks eating into the
metal hook once its tolerance grows past the distance to those tones. Same
overall pipeline as `process-sun-sprite`: background removal -> crop ->
detect native pixel grid -> clean integer upscale -> wire into `assets.ts` /
render code.

## Goals / Non-Goals

**Goals:**
- Clean transparent-background sprite with the black outline and both the
  jig body and hook fully intact (no bites taken out of the silver hook).
- Crisp pixel edges at the final saved resolution (no blur from an arbitrary
  resize).
- Drop-in replacement for the existing ellipse+arc primitive at `h.x`/`h.y`.

**Non-Goals:**
- No change to jig physics/position (`h.x`, `h.y`, `h.jigT`) or to the
  float/leader/line rendering above it.
- No separate color variant for the `h.jigT > 0` cosmetic state (the
  ellipse's yellow-vs-blue swap) — out of scope here, can be a follow-up if
  wanted.

## Decisions

- **Cap the background-removal tolerance below the black outline's distance
  to the checker tones.** The outline is pure black (0,0,0); the checker
  tones are ~50 and ~97, so a growing tolerance that ever exceeds ~50 starts
  treating the outline itself as background, breaking the wall that keeps
  the flood fill from leaking into the (similarly-gray) hook interior — this
  is exactly what happened on the first attempt (max_tol=60), which erased
  the entire hook. Capping max_tol at 35 keeps a comfortable margin while
  still absorbing anti-aliased edge pixels between the two checker tones
  (~24 apart at most).
- **Border-tone flood fill, not exact checkerboard-parity matching.** Tried
  reconstructing the literal checkerboard (measured period ~17.6x23.4px) and
  classifying each pixel by its expected tone for that grid cell — this
  broke on a phase/period discontinuity roughly halfway down the source
  image (a stitching artifact from generation), misclassifying the entire
  upper half. The simpler flood-fill approach doesn't depend on a precise
  periodic model and isn't affected by that discontinuity.
- **Native pixel grid detected empirically, per axis via one shared scale
  factor**, same technique as the sun sprite: try candidate scale factors,
  downsample with `Image.NEAREST` then upsample back, and pick the factor
  minimizing reconstruction error. Found a decisive dip at scale ≈17.5
  (grid 14x38, err=12.3) versus neighbors at scale 16.5 (err=20.1) and 18.5
  (err=23.5). Upscaled by a clean 8x to a final 112x304 sprite.
- **Fixed on-screen draw size, not scaled with any live game value** — same
  reasoning as the sun sprite: this is a small, constantly-visible object
  near the water surface, and continuous rescaling of nearest-neighbor pixel
  art causes shimmer.

## Risks / Trade-offs

- [Risk] The hook's own gray tones are close to the checker background, so
  even with the outline-preserving tolerance cap, some subtle checker bleed
  could remain right at the outline boundary → Mitigation: visually inspect
  the cropped result before native-grid detection; the outline fully
  encloses the object so flood fill from the outer border cannot reach the
  interior regardless of color similarity, only pixels actually connected to
  the border through background-colored paths get removed.
