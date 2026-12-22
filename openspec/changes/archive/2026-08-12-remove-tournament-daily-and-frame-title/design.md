## Context

See proposal.md for motivation. Current state of the pieces this touches:

- **Tournament Mode / Daily Catch** touch nine files end to end: `state.ts` (initial fields), `types.ts` (`GameState` fields, `TournamentEntry`, `SaveData.tournamentBoard`), `storage.ts` (`blankSave()`/`loadSave()`/`persist()`, `TOURNAMENT_BOARD_MAX`), `util.ts` (`dailySeedFor()`), `update.ts` (the `tournamentRound` snapshot and `dailyMode` reseed in `startRound()`, the `tournamentBoard` push/sort/trim in `endRound()`), `boot.ts` (the two toggles' click handlers, the save restore), `render-panels.ts` (the two toggle rects, `todayLabel()`, their pill draws), `render-hud.ts` (the in-round "★ TOURNAMENT" badge), and `render.ts` (`gameOverCardMetrics()`'s `boardExtra`/`desiredRows`/`maxRows` math, and the leaderboard block in `drawGameOver()`). Confirmed by grep across `src/` — nothing outside these nine files references either feature.
- **The title screen's pill stack** (from `simplify-title-screen`): five pills chained top-down from a fixed `TITLE_STACK_TOP` — ❓ HOW TO PLAY and ⚙ SETTINGS at the tight `TITLE_TOGGLE_GAP`, then `TITLE_TOGGLE_GROUP_GAP` before 📅 DAILY CATCH → TOURNAMENT MODE → THE DOCK/REEF, each at the tight gap. Below the stack: a "you cannot see them swimming" line, a combo line, a conditional best-catch stats line, the "Press SPACE" CTA, and the TACKLE SHOP button — all floating directly on the water scene, no card.
- **`drawSettings()`'s card** (`settingsCardMetrics()`, render-panels.ts): a centered rounded rect sized by adding up known content-block heights (`SETTINGS_CARD_PAD` + title block + rows + footer gap + footer), rather than a fixed span — the pattern this change reuses for the title screen's own card.

## Goals / Non-Goals

**Goals:**
- Remove Tournament Mode and Daily Catch completely — no dead code, no orphaned save field left half-supported, no leftover UI text referencing either.
- Give the title screen's remaining content (now just three pills once Daily/Tournament are gone) visual weight by framing it in a card, reusing the exact additive-height card pattern `settingsCardMetrics()` already established, rather than inventing a new layout primitive.

**Non-Goals:**
- No save-version bump. `SAVE_VERSION` exists for shape changes that need defensive handling on load; dropping a field doesn't need one — `loadSave()` already validates every field it reads and simply won't read `tournamentBoard` anymore, so an old save's stray copy of it is harmless and ignored, the same as any other field a future change might drop.
- No replacement feature for either removed mode. This is a straight removal, not a redesign of what they did.
- Not touching the Logbook, the Help overlay, or anything unrelated to the title screen and the two removed modes.

## Decisions

**1. DOCKSIDE stays outside the card; everything else moves inside it.** The card holds the pill stack, the combo/stats lines, the CTA, and the TACKLE SHOP button — the same set of elements `simplify-title-screen` chained into a single column. The title and tagline stay above it as a hero header, distinct from the card's own contents, rather than becoming another line inside the card (the way `drawSettings()`'s own "⚙ SETTINGS" heading sits inside its card). A game's title deserves more visual prominence than a card heading gets, and keeping it outside means the card's height is driven purely by the controls it actually contains.
  - *Alternative considered*: put the title inside the card too (mirroring `drawSettings()` exactly). Rejected — it would shrink the title to card-heading proportions, undercutting the "still don't like how it looks" feedback this change is trying to fix rather than just moving the emptiness around.

**2. The card's height is computed the same additive way `settingsCardMetrics()` computes its own** — pad + pill-stack height + a gap + the text block (combo/stats/CTA) + a gap + the shop button + pad — rather than a fixed span. This is a direct reuse of an established pattern in this same file, not a new one.

**3. The pill stack drops from five to three, keeping the existing app-level/session-mode grouping.** ❓ HOW TO PLAY and ⚙ SETTINGS stay paired at the tight `TITLE_TOGGLE_GAP`; the location toggle is still separated from that pair by the wider `TITLE_TOGGLE_GROUP_GAP`, now deriving directly from `settingsButtonRect()` instead of chaining through the two deleted pills. The grouping concept (app-level controls vs. the one remaining session/context pill) still holds with three pills, so it's kept rather than flattened to one uniform gap.

**4. Verification for the removal is grep-completeness, not just "it builds."** Because `tsc` won't flag a feature's dead UI text or an orphaned comment as an error, the tasks below include a final grep pass for `tournament`/`daily`/`Tournament`/`Daily` (case-insensitive) across `src/` after the deletions, to catch anything the file-by-file pass missed — the same discipline `simplify-title-screen` used to confirm `titleRosterSpecies()` had zero remaining references before deleting it.

## Risks / Trade-offs

- **Deleting fields from `GameState`/`SaveData` in the wrong order could leave a dangling reference that only `tsc` catches at the very end** → work file-by-file per the Impact list in proposal.md (data layer first: `types.ts`/`state.ts`/`storage.ts`, then logic: `util.ts`/`update.ts`, then UI: `boot.ts`/`render-panels.ts`/`render-hud.ts`/`render.ts`), and run `npm run build` after each file rather than only at the end, so a mistake surfaces at the file that caused it.
- **The new card could end up taller than the viewport once every element is inside it** (the same class of risk `gameOverCardMetrics()`'s own comments warn about for its leaderboard rows) → the card's total content (three pills + a few text lines + one button) is well short of what the game-over card manages with a full leaderboard, but confirm the computed height against `CONFIG.VH` visually after implementing rather than assuming it fits.
- **Removing the in-round "★ TOURNAMENT" badge (`render-hud.ts`) shifts nothing else in the HUD** since it was drawn in previously-empty space above TIME — no other HUD element needs repositioning as a result, but worth a quick visual check that the corner it occupied doesn't look oddly bare (it won't — it's the same corner style as the rest of the mostly-empty top edge of the HUD).
