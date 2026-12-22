## Context

See proposal.md for motivation. Current geometry (`src/render-panels.ts`): `SETTINGS_PANEL = { w: 640, x: (VW-640)/2 }`, `SETTINGS_ROWS = { top: 220, h: 64, gap: 18 }` — three rows, each row's own rect used both to draw its label/toggle and (via `settingsRowRect()`/`settingsTogglePillRect()`/`settingsScalePillRect()`) to hit-test clicks. Title sits at a hardcoded `y=96`, footer at `CONFIG.VH - 16` — both positioned against the raw 1280x720 screen, independent of the row block's actual position, which is why they don't visually "belong" to the same content group today.

`drawGameOver()` (`src/render.ts`) already solves the same "overlay with variable-length content" problem: a translucent full-screen backdrop, then a card sized by a dedicated metrics function (`gameOverCardMetrics()`) whose height is a sum of known content-block heights, drawn once and reused by both the drawing code and (indirectly, since buttons are positioned relative to the card) the hit-test rects.

## Goals / Non-Goals

**Goals:**
- Settings reads as one deliberate card, not content floating on an empty screen.
- Reuse the Game-Over card's exact visual language (colors, radius, border) rather than inventing a new style, so the game's various overlays stay visually consistent.
- Card height fits its content with sensible padding — no large empty band above the footer.

**Non-Goals:**
- No new settings/options.
- No change to any setting's behavior, default, or persistence.
- Not touching Help or the Logbook's own layouts — this change is scoped to Settings only, even though Help has a similar full-screen-not-a-card treatment (a candidate for a similar future pass, but not requested here).

## Decisions

**Card, not full-screen content**, matching `drawGameOver()`'s pattern exactly:
- Backdrop: `rgba(3, 10, 20, 0.76)` translucent wash over the whole canvas (was opaque `#04090f`) — the title/game scene shows dimly through it, same as Game-Over.
- Card: `rgba(8, 22, 40, 0.95)` fill, 22px corner radius, `rgba(190, 233, 255, 0.35)` 2px border — copy `drawGameOver()`'s exact values rather than picking new ones, for visual consistency across overlays.
- Card width: keep 640 (unchanged from today, and matches Game-Over's own card width).
- Card height: content-driven via a new `settingsCardMetrics()`-style helper (mirroring `gameOverCardMetrics()`), summing: top padding (32) + title block (title + subtitle + gap, ~90) + the three rows' existing height/gap math (`3*64 + 2*18 = 228`) + gap before footer (24) + footer line (30) + bottom padding (32) ≈ 436px. Centered vertically the same way Game-Over centers its card: `y = (VH - h)/2 - 8`.
- Rows get 32px of horizontal inset from the card's own edges (rows no longer span edge-to-edge at the card's full width) — `SETTINGS_PANEL`'s row x/w becomes card-relative with this inset, rather than reusing the card's outer width directly.
- Title, subtitle, close button, and footer all reposition relative to the card's computed `x`/`y`/`w`/`h`, the same way Game-Over's internal lines are all `y + <offset>` from its own card origin — not fixed screen coordinates.

**Alternatives considered:**
- *Keep full-screen opaque backdrop, just shrink/box the content*: rejected — the whole point of matching Game-Over's card treatment is visual consistency across the game's overlays; a boxed-but-still-opaque-full-screen version would still read as a different, one-off style.
- *Redesign the row/toggle pill styling itself*: explicitly out of scope per the clarifying question already answered — the rows' own visual treatment (rounded rect, toggle pill, colors) stays as-is; only the overall composition (card vs. loose full-screen content) changes.

## Risks / Trade-offs

- **Every settings rect function's coordinates change** → since `boot.ts` hit-tests these same functions rather than hardcoded coordinates, this should carry through automatically, but must be verified by clicking the close button and each toggle/pill after the change (a rect typo would silently make a control unclickable without any build error — same caution noted in every prior layout change this session).
- **Card height formula must stay in sync with the actual content drawn** → if a row's height/gap ever changes later, `settingsCardMetrics()`'s sum must be updated alongside it, or the card will clip or leave a gap — same maintenance burden `gameOverCardMetrics()` already carries successfully.
