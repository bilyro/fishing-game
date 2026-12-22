## Context

No touch/coarse-pointer detection helper exists anywhere in `src/` yet (confirmed by grep — no `matchMedia`, `maxTouchPoints`, `ontouchstart` references). `render-hud.ts` cannot import from `boot.ts` (boot.ts already imports from render-hud.ts — `logbookHudButtonRect` — so the reverse would be circular). `input.ts` is already imported by `boot.ts` and has no dependents that would make importing it from `render-hud.ts` circular, and it's the file this codebase already uses for browser input/device concerns (`PAD`, `padHit`, `InputState`) — the natural, non-circular home for this.

## Goals / Non-Goals

**Goal:** the `"M mute · H how to play · L logbook"` line (`render-hud.ts`, inside `drawHUD()`) is skipped entirely on touch devices, drawn exactly as before everywhere else.

**Non-Goals:** not adding touch buttons for mute or help (out of scope, not what was asked). Not touching the conditions-text line below it, which stays universal. Not making the detection dynamically reactive to a keyboard being attached/detached mid-session — a single computed-once value, read at module load, is enough for this project's actual target platforms (native wrapped apps and mobile/desktop browsers, none of which realistically toggle input class mid-session for this game's session lengths).

## Decisions

**Detect via `window.matchMedia("(pointer: coarse)").matches`, computed once.** This is the standard, well-supported CSS media-feature-based signal for "primary pointer is imprecise/touch," correctly covering both native Capacitor-wrapped apps (WebView reports coarse) and mobile browsers (not just native apps — "mobile" as the user means it includes both), while leaving desktop mouse+trackpad users (fine pointer) unaffected. Simpler and broader than a Capacitor-specific `Capacitor.isNativePlatform()` check, which would incorrectly leave the hint visible on mobile *web* browsers.

**Export a single `const`/simple function from `input.ts`**, e.g. `export const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;` (or a thin function wrapper if this file's existing style prefers functions over top-level side-effecting reads — match whatever's already idiomatic there), imported by `render-hud.ts` and checked as one extra condition around the existing hint-text `text()` call.

## Risks / Trade-offs

- [Risk] A device with an attached physical keyboard but a touch-primary screen (e.g. an iPad with a Bluetooth keyboard) would still have the hint hidden, even though the shortcuts still work for them. → Accepted: matches the proposal's literal ask ("delete in mobile... for pc leave") and this project's target platforms don't meaningfully include that edge case today; not worth the complexity of live-detecting keyboard attachment for it.
