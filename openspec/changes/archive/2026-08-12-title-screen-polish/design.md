## Context

See proposal.md for the research and motivation. Current state of the four touched pieces:

- **Roster icons** (`drawRoster()`, src/render-panels.ts): each icon already animates via `bodyPhase`/`finPhase` passed to `drawCreature()`, but its `(x, y)` position is perfectly static — computed once from its grid slot (`row`, `idx`) and never touched by `state.time`. The point/tier/weight text below each icon (`text(...)` calls at `y+34/+50/+65`) currently share the same `x, y` as the icon.
- **Toggle-pill stack** (`src/render-panels.ts`): four rects — `settingsButtonRect()` (top) → `dailyToggleRect()` → `tournamentToggleRect()` → `locationToggleRect()` (bottom) — each derived from the one below it via a single shared `TITLE_TOGGLE_GAP = 8` constant, applied uniformly between every adjacent pair.
- **Hill silhouette** (`drawSky()`, src/render-scene.ts): one static `Path2D`-equivalent sequence of `quadraticCurveTo` calls spanning the full canvas width (x:0 to x:1280) with no drift — unlike the clouds drawn just before it, which already scroll continuously via `(c.x + state.time * c.speed) % (VW + 260)`.
- **Caustics** (`drawCaustics(nightT)`, src/render-scene.ts): alpha is `CAUSTIC_ALPHA * (1 - nightT * CAUSTIC_NIGHT_DIM)`, with no phase-awareness at all today.

## Goals / Non-Goals

**Goals:**
- Make the title screen feel more alive while idle, using only techniques already established elsewhere in this codebase (sine-driven motion off `state.time`, the same "always-on ambient effect" shape stars/clouds/caustics already use).
- Do it without reintroducing any of the text-overlap-class bugs this session has already hit twice in the Settings screen — the roster's numeric labels must stay pixel-fixed.
- Keep every change small enough to verify visually in one sitting, not a rendering-architecture rework.

**Non-Goals:**
- No new instructional text or tutorial step (contradicted by the NN/g finding in proposal.md).
- No scrolling/wrapping parallax for the hills — see Decisions below for why a bounded sway was chosen instead.
- No reduction in the number of toggle pills, no new menu/submenu to hide any of them behind — Principle III favors keeping each control a single, direct tap, not adding a click just to declutter.
- Not touching the roster's grid layout, column count, or the pill rects' width/height — only the gap between two specific pills and a position offset on the icons.

## Decisions

**1. Roster icon sway**: apply a small `(sin(t)*ampX, cos(t*1.3)*ampY)` offset (amplitude 2-3px, slow rate ~0.6-0.8 rad/s, phased by `i` so icons don't all move in lockstep — same golden-angle-style desync already used in the Tank tab) to the `x, y` passed into `drawCreature()` only. The three `text(...)` calls below each icon keep using the original, un-swayed `x, y` — this is the one deliberate safeguard against a repeat of the Settings blurb-overlap bug: text position must never depend on an oscillating value.

**2. Pill-stack breathing room**: introduce a second gap constant, e.g. `TITLE_TOGGLE_GROUP_GAP = 20` (vs. the existing `TITLE_TOGGLE_GAP = 8`), used only between `settingsButtonRect()` and `dailyToggleRect()` (i.e., only the gap right below Settings) — the other two gaps (Daily Catch↔Tournament, Tournament↔Location) stay at 8px, keeping those three visually clustered as "this session's choices" while Settings reads as a separate, app-level control above them. This shifts the whole stack up by 12px (one extra gap-width) but does not change any pill's size — verify the topmost pill (Settings) still clears the canvas top (y=0) after the shift.

**3. Hill parallax — bounded sway, not scrolling**: a full scrolling hill (matching how clouds wrap via modulo) would require either duplicating the hill path so a seam is never visible mid-scroll, or authoring a tileable version of its exact quadratic-curve shape — real work for a background element that's barely noticed most of the time. A small bounded horizontal sway (`ctx.translate(sin(state.time * rate) * amp, 0)` around the hill's draw calls, amplitude ~6-8px, rate slow enough to read as drift rather than a wobble) gets the same "this layer moves independently of the clouds" depth cue without ever needing to wrap, since it never travels far enough to expose an edge. Always-on (every phase), matching how clouds/stars/caustics already run continuously rather than being gated to the title screen specifically — consistent with this codebase's existing convention that ambient scene effects aren't phase-gated.

**4. Caustics — flat boost while idle, not a ramp**: rather than ramping brightness up the longer the title screen has been idle (which would need a new timer, more state to reason about, and a decision about what resets it), just multiply the existing alpha by a constant factor (~1.4x) whenever `state.phase === "ready"`. Simpler, and the difference between "the title screen" and "everything else" is already a meaningful, noticeable step change without needing gradual buildup.

**Alternatives considered:**
- *A separate "showcase fish" system drifting in empty title-screen space* (the literal research phrasing): rejected in favor of animating the existing roster icons — the roster already shows full-color, already-animated creatures in a fixed grid; adding sway to what's already there is far less code than building and positioning an independent fish-drift system, and reads just as "alive."
- *Consolidating the four toggle pills behind a single menu button*: rejected — trades "looks a bit busy" for "now takes two taps instead of one," which cuts against Principle III's single-input-action spirit for something that's a cosmetic complaint, not a functional one.

## Risks / Trade-offs

- **Roster sway amplitude too large** → icons could visually overlap a neighboring column/row at tight roster-grid spacing (this session has hit spacing bugs at high species counts before) → keep amplitude very small (2-3px) relative to the existing `sp`/`rg` column/row spacing (80-96px), and spot-check the tightest case (Reef roster, most columns) after implementing.
- **Pill-stack shift pushes the topmost pill (Settings) off the canvas top** → the stack moves up by one extra gap (12px) → verify `settingsButtonRect().y` stays comfortably above 0 (it starts around y=28 today, so this has margin, but confirm after the change rather than assuming).
- **Hill sway amplitude too large or too fast** → could read as a shaking/vibrating background rather than a slow drift, or could expose the hill path's fixed left/right endpoints (x=0, x=1280) if the sway pushes them into view → keep amplitude small (6-8px) relative to the hill's own horizontal margins, and keep the rate slow (sub-Hz).
