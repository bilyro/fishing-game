## Context

`assets/float.jpeg` is another 1408x768 AI-generated pixel-art image on a
fake checkerboard "transparency" background, same as `process-jig-sprite`.
Two new wrinkles showed up here that the jig pipeline didn't hit:

1. The outline color (dark navy, ~(29,36,42)) sits only ~21 units from the
   nearest checker tone (~50/~97 grayscale) — closer than the jig's pure
   black outline (~50 units away). A tolerance that reaches 21 starts
   treating the outline as background.
2. JPEG's block-based compression rings at every sharp checkerboard cell
   edge — an artifact of the periodic pattern itself, not of the object.
   Where that ringing happens to land near the outline's own color range, it
   produces hundreds of small (dozens to low-thousands of px) foreground-
   colored blobs scattered across the *entire* background, not just near the
   object. Plain color-distance flood fill can't distinguish these from the
   real outline; a naive "keep only the single largest foreground component"
   rule also fails because one real design detail — a small eyelet/peg drawn
   a couple of pixels above the main body, separated from it by a
   background-colored gap — is itself a separate, smaller component that
   must NOT be discarded.

## Goals / Non-Goals

**Goals:**
- Clean transparent-background sprite with the outline, both color halves,
  and the top eyelet/peg all intact.
- No scattered JPEG-ringing speckle surviving into the final crop.
- Crisp pixel edges at final resolution; drop-in replacement for the
  two-arc primitive at `floatX`/`floatY`.

**Non-Goals:**
- No change to float/bobber physics or position, or to the leader line /
  ripple-ring animation drawn around it.

## Decisions

- **Cap tolerance below the outline's distance to the checker tones (21
  here), same principle as the jig sprite** — tol=15, max_tol=18, growth in
  3 steps. Confirmed the checkerboard's own antialiased transition pixels
  fall close enough to one of the two known tones that this tight a
  tolerance still fully connects the background.
- **Proximity-based component keep, not size- or largest-only-based.**
  After border-flood removal, label every remaining foreground component.
  Start from the single largest (the main body) and repeatedly pull in any
  other component within a small dilation margin (2px) of what's already
  kept, discarding everything that never gets pulled in — regardless of its
  own size. This is what lets the eyelet (touching/near-touching the main
  body) survive while the scattered ringing blobs (tens to hundreds of px
  away, and not chained closely enough to each other at a 2px margin to
  bridge all the way back) get dropped. A pure "biggest wins" rule loses the
  eyelet; a pure size threshold either keeps the ringing (thresholds high
  enough to matter are hundreds of px, same ballpark as the eyelet) or loses
  legitimate detail — proximity is the only signal that actually
  distinguishes them. Margin was tuned empirically: 1px lost the eyelet
  (gap was right at that threshold), 3px started chaining through nearby
  ringing blobs, 2px was the clean middle.
- **A stray border-touching noise pixel must not set the crop bbox** — an
  isolated single-pixel color spike happened to land exactly on the image
  border in this source, which would otherwise stretch the crop to the full
  1408x768 canvas. Solved by the same component-based keep/discard step
  above: bbox is computed only from kept pixels, not from every alpha>0
  pixel in the raw removal mask.
- **Native pixel grid detection** via the same reconstruction-error search
  as the sun and jig sprites. Found a decisive dip at scale 23.1-23.8 (grid
  28x29, err=7.5) versus neighbors at scale 23.0 (err=10.4) and 23.9
  (err=11.0). Upscaled by a clean 4x to a final 112x116 sprite.
- **Fixed on-screen draw size**, not scaled with any live game value — same
  shimmer-avoidance reasoning as the sun and jig sprites.

## Risks / Trade-offs

- [Risk] The 2px merge margin is tuned to this specific image's gap sizes
  (checker cell ~20-24px, eyelet gap ~1px) — a future asset with a larger
  intentional gap between the main shape and a floating detail could get
  that detail discarded → Mitigation: this is a one-off manual asset
  pipeline (not an automated build step), so each new sprite gets visually
  checked before being saved; catching a wrongly-dropped detail is a
  by-inspection fix, not a silent failure.
