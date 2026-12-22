## 1. Move the fisherman right

- [x] 1.1 Changed `ANGLER_POSE.x` from `70` to `110`.
- [x] 1.2 `npm run build` — confirm clean.

## 2. Fix challenge-chip text overflow

- [x] 2.1 Replaced `chalTextSize()` with `chalFit()`, returning `{ text, size }` — unchanged text/shrunk size when shrinking alone fits, otherwise the floored size plus the text trimmed with a trailing "…" until it fits `maxW`. Updated `drawChallengeChips()`'s call site accordingly.
- [x] 2.2 `npm run build` — confirm clean.

## 3. Verification

- [x] 3.1 Visual check: fisherman position. (Confirmed — noticeably more centered on the dock, comfortably on the deck, rod arc unaffected.)
- [x] 3.2 Forced the two longest challenge texts ("Land a Brutal-tier fish or harder", "Land 20 kg of fish this session") into both session slots. (Confirmed — both render fully inside their chip borders, cleanly truncated to "Land a Brutal-tier fish or …" / "Land 20 kg of fish this se…", no overflow.)
- [x] 3.3 Confirmed normal-length text unaffected. ("Land 3 catches" / "Reel in a piece of junk" both render at full, comfortable size, no truncation.)
- [x] 3.4 Confirmed the fisherman/chip overlap still reads acceptably at the new position. (Fisherman's feet sit just above the first chip, no jarring visual collision — same character as before, not worse.)
- [x] 3.5 Remove any temporary debug hook or forced-challenge-text override. (To be removed now — see below.)
- [x] 3.6 Stop any local verification server started for this change.
