## Why

Two issues from live testing:
1. The fisherman stands too close to the dock's left edge (`ANGLER_POSE.x = 70`) — the user wants him further right.
2. The session-challenge chips (bottom-left, `drawChallengeChips()`) already shrink their font to fit long challenge text, but only down to a floor (`CHAL_TEXT_MIN_SIZE = 10`) — for the pool's longest entries (e.g. "Land a Brutal-tier fish or harder", "Land 20 kg of fish this session"), even the floored size doesn't fit the chip's fixed width, and the text visibly runs past the chip's rounded-rect border, per the user's screenshot.

## What Changes

- Move the fisherman right: increase `ANGLER_POSE.x` from 70 to a value that reads as clearly more centered on the (now 300-wide) dock, while keeping enough clearance before `CONFIG.ROD_X` (305, the fixed point where the line leaves for casting) that the rod's curve from hand to tip doesn't look cramped or backwards.
- Fix challenge-chip text overflow: when text still doesn't fit at the font-size floor, truncate it with an ellipsis rather than letting it run past the chip's edge — the chip's fixed width/position stay exactly as they are (avoids re-opening the layout-clearance reasoning already baked into `CHAL_CHIP`'s current position), this only changes what happens in the already-rare case where shrinking alone isn't enough.

## Capabilities

### New Capabilities
(none — a position tweak plus a text-rendering robustness fix; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes)

## Impact

- `src/render-scene.ts`: `ANGLER_POSE.x` constant increased.
- `src/render-hud.ts`: `chalTextSize()`/`drawChallengeChips()` gain an ellipsis-truncation fallback for text that doesn't fit even at the minimum font size.
- No changes to the dock, rod-tip math (`CONFIG.ROD_X`/`getRodTip()`), or the challenge chip's position/size (`CHAL_CHIP`) — only what happens to overlong text inside it.
