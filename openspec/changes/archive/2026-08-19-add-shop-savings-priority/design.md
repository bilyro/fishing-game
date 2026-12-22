## Context

`state.shopSel` (an index into the flat gear+skills+Reef+Channel+GoFishing
card list, see `shop-layout.ts`'s `CARD_COUNT()`/`REEF_INDEX()`/
`CHANNEL_INDEX()`/`GO_INDEX()`) is what both the keyboard-nav cursor and
`openShop()`'s reset point use — `openShop()` currently always resets it
to `0` (the first gear card, Barbed Hook), regardless of what the player
actually needs. `UPGRADES`/`MAX_LEVEL` and `state.unlocks.reef`/
`state.unlocks.channel` already carry everything needed to compute
"what's the smart next purchase" without any new game-state beyond the
preference itself.

The Tackle Box bait pick (`state.baitId`) is the closest existing
precedent for a shop-only, session-only player preference: not
persisted, freely changeable, purely a player choice read by other
systems. This change follows that same shape.

## Goals

- A player can declare "I'm saving for gear" or "I'm saving for the
  next location," and the shop visibly reflects that choice.
- The recommendation is a nudge: highlight + default cursor position,
  never a restriction on what can actually be bought.
- No change to skills' purchasability or presentation — out of scope,
  the request was specifically gear vs. location.

## Non-Goals

- No coin reservation/locking (the alternative design the user
  explicitly passed on) — a player can still buy gear even while
  "saving for" a location, and vice versa.
- No persistence of the preference across sessions — matches
  `baitId`/`location`, all "session-only, never saved" today.
- No title-screen presence — this only matters inside the shop, same
  reasoning as why the Tackle Box picker is shop-only, not on the
  title screen.
- No third "skills" priority option.

## Decisions

- **`state.shopPriority: "gear" | "location"`**, default `"location"`.
  Chosen as the default (rather than defaulting to today's implicit
  "gear first" behavior via `shopSel: 0`) specifically because the
  playtest finding was players *accidentally* under-saving for
  locations — defaulting the nudge toward the safer choice directly
  addresses that, while still being a one-click toggle away from
  "gear" for anyone who prefers today's behavior.

- **`recommendedShopCard()`** (new, `state.ts`, alongside `nextLocation()`
  — same "pure function reading off live state" shape):
  ```ts
  export function recommendedShopCard(): number {
    if (state.shopPriority === "location") {
      if (!state.unlocks.reef) return REEF_INDEX();
      if (!state.unlocks.channel) return CHANNEL_INDEX();
      // both bought — fall through to the gear recommendation below
    }
    const i = UPGRADES.findIndex(u => lvl(u.id) < MAX_LEVEL);
    return i >= 0 ? i : GO_INDEX(); // everything maxed — nothing left to recommend
  }
  ```
  (Exact fallback for "everything owned" — landing on GO FISHING — is a
  reasonable default endpoint, not a meaningful design choice; anything
  harmless works there since there's nothing left to recommend.)

- **`openShop()` defaults the cursor to it**:
  ```ts
  export function openShop(banked: boolean): void {
    if (!banked) state.earned = 0;
    state.shopSel = recommendedShopCard();
    setPhase("shop");
  }
  ```

- **Visual highlight is a distinct, secondary treatment from the
  keyboard-selection glow** — the recommended card gets its own subtle
  marker (e.g. a soft colored ring or small badge) so it reads
  correctly even when the player has navigated the cursor elsewhere
  (recommended ≠ currently-selected are two different, independently
  true facts about a card, and both need to be visible at once without
  looking like the same thing).

- **Toggle control placement**: shop header area, near the wallet
  readout (`"★ N coins"`, `drawShop()`, `render-panels.ts`) — a compact
  click-to-cycle pill, same "one rect for drawing and hit-testing"
  pattern every other title-screen/shop control in this codebase
  already uses. Exact pixel placement/sizing is verified in-browser
  during implementation rather than fixed here — the header area has
  visible but not generous free space (roughly the gap between the
  wallet block and the "GEAR — always on" section label), so the
  control needs to stay compact.

## Risks / Trade-offs

- **A pure nudge can be ignored** — a player who doesn't read the
  highlight can still stall exactly as before. Accepted: the
  alternative (soft coin reservation) was explicitly declined in favor
  of preserving full player freedom.
- **Defaulting to `"location"` changes today's implicit behavior**
  (openShop always landing on the first gear card) for every player,
  not just ones who opt in — a deliberate choice per the reasoning
  above, but worth being explicit that this isn't purely additive; it
  changes what happens on a shop visit for someone who never touches
  the new toggle at all.
