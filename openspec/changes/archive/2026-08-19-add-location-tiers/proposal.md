## Why

Locations currently barely differ: Dock and Reef share almost the entire
roster (Reef is just Dock plus 6 bonus species), and the Deep Channel is a
separate paid unlock that isn't tied to a location at all — its four
species show up everywhere once bought. The user wants a real progression
instead: start at an easy location, and buy your way into harder ones from
the shop, the same way the Deep Channel unlock already works.

## What Changes

- **BREAKING**: species are strictly partitioned across three locations
  by tier — no more overlap. The Dock (free, starting) gets Easy/Fair.
  The Reef (buy in shop) gets Tricky/Tough. The Deep Channel (buy in
  shop, folding in the existing unlock) gets Brutal/Monstrous/Abyssal.
  Picking a location now means only its own band of fish can turn up,
  not "everything easier too."
- The Reef, currently free and freely toggled, becomes a paid shop
  unlock (`CONFIG.REEF_COST`), mirroring the existing Deep Channel
  unlock exactly (same shop-card pattern, same one-time-purchase
  persistence).
- The Deep Channel's 4 species (`lantern_ghost`, `channel_squid`,
  `void_ray`, `abyssal_leviathan`) stop being a separate `locked` flag
  and become the Channel location's own roster — reachable only when
  Channel is both bought and selected, not from any location once
  bought.
- 5 species move tier-appropriate homes: `damsel`/`seastar` (Easy,
  currently Reef-exclusive) fold into the Dock's general roster;
  `napoleon` (Brutal, currently Reef-exclusive) moves to the Deep
  Channel; `lionfish`/`reefoctopus`/`moray` (Tricky/Tough,
  currently Reef-exclusive) stay on the Reef, now alongside the
  non-exclusive Tricky/Tough fish that used to be available everywhere.
- The title-screen location toggle becomes a 3-way cycle (Dock → Reef →
  Channel → Dock), skipping any location not yet bought.
- Junk catches (`boot`, `can`) stay available at every location,
  unaffected by the tier split — they're a wasted-cast punishment, not
  a catch to progress toward.

## Capabilities

skip_specs: true (gameplay-data restructure + shop/UI extension, no new
capability surface — this project never tracks capability specs).

## Impact

- `src/types.ts`: `Species.lake?: "reef"` → required `Species.location:
  "dock" | "reef" | "channel"`; drop `Species.locked?: boolean`;
  `GameState.location`/`SaveData.unlocks` widen to include `"channel"`
  and `reef: boolean`.
- `src/config.ts`: every species gets an explicit `location`; the 4
  Deep Channel species drop `locked:true`; new `CONFIG.REEF_COST`.
- `src/spawn.ts`: `pickSpecies()`'s two separate filters (`locked`,
  `lake`) collapse into one strict `location` check (junk exempted).
- `src/state.ts`: `unlocks` gains `reef`; new `nextLocation()` cycling
  helper.
- `src/shop-layout.ts`: new Reef-unlock card slot, shifting
  `CHANNEL_INDEX`/`GO_INDEX`, three-equal-width bottom row instead of
  two half-width cards.
- `src/render-panels.ts`: new Reef-unlock shop card (mirrors the
  existing Deep Channel card); 3-way toggle label; fixed skill-card
  index bound.
- `src/update.ts`: new `buyReef()`; shop purchase dispatch for the new
  card; fixed skill-card index bound.
- `src/boot.ts`: location toggle click now cycles via `nextLocation()`.
- `src/storage.ts`: `blankSave()`/load-merge handle the new
  `unlocks.reef` field, backward-compatible with old saves that predate
  it.
