## Context

`state.logOpen` currently toggles only via `boot.ts`'s `KeyL` keydown branch (line 155), which is not phase-gated (works during any phase except while settings is open) — full keyboard parity already exists, touch does not. The title screen's icon row (`render-panels.ts`, `howToPlayButtonRect()`/`settingsButtonRect()`/`titleShopRect()`) is a fixed 3-icon row (`iconRowLeft()`'s `rowW = ICON_SIZE * 3 + ICON_ROW_GAP * 2`). During live gameplay, `drawHUD()` (`render-hud.ts:306`, guarded `if (state.phase === "ready" || state.phase === "shop") return;`) draws a plain, non-interactive top-center text hint ("M mute · H how to play · L logbook") that has no touch equivalent at all.

## Goals / Non-Goals

**Goals:** logbook reachable by tap from the title screen and from every live-gameplay phase, matching existing keyboard parity. Follow this codebase's established button patterns exactly (one rect shared by drawing and hit-testing; "swap and return" click handling; careful clearance comments where a new element could collide with existing ones).

**Non-Goals:** not adding touch equivalents for mute/help during gameplay (only the logbook was reported as missing) — leaving the existing hint text as-is, adding the new icon alongside it, not replacing it. Not restructuring the hint text into individually-tappable words.

## Decisions

**Title screen: extend the existing icon row to 4, don't add a separate button elsewhere.** Consistent with the existing row's own reasoning (one shared strip of controls), and requires only widening `iconRowLeft()`'s row-width constant plus one new `logbookButtonRect()` following the exact `titleShopRect()`/`settingsButtonRect()` chaining pattern (each computed from the previous one's `x + ICON_SIZE + ICON_ROW_GAP`).

**Gameplay: a new small icon in the existing top-center HUD text's general area, never a change to the steering pad or fishable-area hit zones.** The top-center hint text is a HUD-only strip already established as clear of the score/clock/reel-panel (see the file's own clearance comments) and is never itself the target of gameplay taps, so adding one small tappable icon there cannot collide with anything meaningful (steering pad hit-testing, hookset taps, etc.), unlike almost anywhere else on the canvas.

**Gate the gameplay icon check in `boot.ts`'s `pointerdown` handler to `state.phase !== "ready" && state.phase !== "shop"`, inserted right before the generic `padHit`/`input.pressed` fallthrough.** Those two phases already have their own dedicated handling blocks (which always `return` before reaching that fallthrough) — this new check only ever fires for the phases that currently have no icon-button handling at all, so it cannot double-fire or shadow the title screen's own new icon.

## Risks / Trade-offs

- [Risk] A gameplay-time icon could visually collide with the challenge chips (`CHAL_CHIP`, `x: 860, y: 48`) or other top-area HUD text depending on exact placement. → Mitigation: the implementer must read the existing clearance comments in `render-hud.ts` around `drawHUD()`'s top-center text and challenge chips before picking exact coordinates, and add the same style of clearance comment for the new icon — the file's own established verification method for layout collisions in this project (careful documented arithmetic, not just a visual guess).
