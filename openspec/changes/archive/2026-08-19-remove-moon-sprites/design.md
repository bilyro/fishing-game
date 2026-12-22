## Context

`add-moon-phases-night-sky` (archived `2026-08-19-add-moon-phases-night-sky`) added `MOON_SPRITES` (`assets.ts`), `activeMoonPhase()`, and a moon-drawing block in `drawSky()` (`render-scene.ts`) that mirrors the existing sun-sprite block. See proposal.md for why this is being pulled back.

## Goals / Non-Goals

**Goals:**
- Remove the current, disliked moon art from the shipped game with the smallest possible change — ideally none at all to `.ts` files.
- Leave every piece of the moon-phase *mechanism* (phase-alternation logic, fade timing, sprite wiring) intact and untouched, so it's a pure drop-in when new art arrives — this is an art swap, not a feature revert.

**Non-Goals:**
- Not touching the star-sparkle sprite or any of its code — out of scope, not mentioned by the user.
- Not writing new generation prompts as part of this change — the user said they'll create the new art themselves; a follow-up `/opsx:propose` can pick that up when they're ready to wire new files in.

## Decisions

**Delete the image files only, touch no code.** `moonSpriteReady()` (`assets.ts`) is `img.complete && img.naturalWidth > 0`. For a 404'd/missing image, browsers still fire the `complete`/error resolution (marking `.complete` true) but `naturalWidth` stays 0, so `moonSpriteReady()` correctly evaluates false and `drawSky()`'s `if (nightAlpha > 0 && moonSpriteReady(moonSprite))` block is skipped every frame — leaving just the flat circle fill underneath, exactly the appearance that existed before `add-moon-phases-night-sky`. This was already the designed fallback path for "sprite not loaded yet" (same pattern the sun sprite, dock, and every other sprite in this codebase already uses), so it doesn't need to be built — it already works today, verified by that change's own passing tests (day/night crossfade, no console errors).

**Delete the raw `.jpeg` sources too, not just the PNGs.** Unlike the project's general "keep raw sources for future reprocessing" convention, these specific sources produced art the user has already rejected — there's no reprocessing scenario where re-running background removal on the same disliked shapes helps. Keeping them around would just be clutter pointing at art nobody wants.

## Risks / Trade-offs

- [Risk] None of substance — this is a pure deletion with an already-proven code fallback path (the exact "no sprite loaded" case `moonSpriteReady()` was written to handle, and the appearance the game shipped with for its entire history before today). → Mitigation: verify the fallback visually after deleting, as cheap insurance.
