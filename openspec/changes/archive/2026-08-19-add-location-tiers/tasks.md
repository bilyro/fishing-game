## 1. Types

- [x] 1.1 In `src/types.ts`'s `Species` interface: remove `lake?: "reef"`
      and its comment; remove `locked?: boolean`; add required
      `location: "dock" | "reef" | "channel"` with a comment explaining
      the strict partition (every species belongs to exactly one
      location; junk is exempt in `pickSpecies()` despite still
      carrying a tag).
- [x] 1.2 In `src/types.ts`, widen `GameState.location` from
      `"dock" | "reef"` to `"dock" | "reef" | "channel"`.
- [x] 1.3 In `src/types.ts`, widen both `unlocks: { channel: boolean }`
      occurrences (on `GameState` and on `SaveData`) to
      `{ reef: boolean; channel: boolean }`.
- [x] 1.4 In `src/types.ts`'s `Config` interface, add
      `REEF_COST: number` next to `CHANNEL_COST: number`.

## 2. Species data

- [x] 2.1 In `src/config.ts`, add `CONFIG.REEF_COST: 180` next to
      `CHANNEL_COST: 400`.
- [x] 2.2 In `src/config.ts`, give every `SPECIES` entry an explicit
      `location` per design.md's table, replacing any existing `lake:`
      tag and removing any `locked:true`:
      - `location:"dock"`: `sardine`, `minnow`, `jelly`, `crab`,
        `hermitcrab`, `damsel`, `seastar`, `clown`, `trout`, `bluegill`,
        `cuttlefish`.
      - `location:"reef"`: `puffer`, `boxjelly`, `stingray`, `eel`,
        `lionfish`, `reefoctopus`, `squid`, `reefshark`, `tigershark`,
        `moray`.
      - `location:"channel"`: `marlin`, `ray`, `angler`, `hammer`,
        `napoleon`, `white`, `lantern_ghost`, `channel_squid`,
        `void_ray`, `abyssal_leviathan` (drop `locked:true` from the
        last 4).
      - `location:"dock"`: `boot`, `can` (junk — tag is required by the
        type but ignored by the filter, see task 3.1).
- [x] 2.3 Update the stale comment block above the old Reef section
      (`// The Reef — a second fishing spot...`) and the Deep Channel
      comment (`// The Deep Channel — a locked pocket...`) to describe
      the new strict-partition/shop-unlock model instead of the old
      additive-filter/locked-flag one.

## 3. Spawn filter

- [x] 3.1 In `src/spawn.ts`'s `pickSpecies()`, replace the two existing
      `.filter()` calls (`!s.locked || state.unlocks.channel` and
      `!s.lake || s.lake === state.location`) with one:
      `SPECIES.filter(s => s.junk || s.location === state.location)`.

## 4. Location state & cycling

- [x] 4.1 In `src/state.ts`, change `unlocks: { channel: false }` to
      `unlocks: { reef: false, channel: false }` in the initial
      `GameState`.
- [x] 4.2 In `src/state.ts`, add `LOCATION_ORDER`, `isLocationUnlocked`,
      and export `nextLocation()` per design.md, placed near
      `location`/`dayFrac()`.

## 5. Save/load

- [x] 5.1 In `src/storage.ts`'s `blankSave()`, change
      `unlocks: { channel: false }` to
      `unlocks: { reef: false, channel: false }`.
- [x] 5.2 In `src/storage.ts`'s `loadSave()`, add a guarded merge block
      for `unlocks.reef`, identical in shape to the existing
      `unlocks.channel` block, so old saves (which never had this key)
      load with Reef locked rather than throwing or defaulting wrong.

## 6. Shop layout

- [x] 6.1 In `src/shop-layout.ts`, add
      `REEF_INDEX = (): number => UPGRADES.length + SKILLS.length`;
      change `CHANNEL_INDEX` to `... + SKILLS.length + 1` and `GO_INDEX`
      to `... + SKILLS.length + 2`; change `CARD_COUNT` to
      `... + SKILLS.length + 3`.
- [x] 6.2 In `src/shop-layout.ts`'s `shopRows()`, change the bottom row
      from `[CHANNEL_INDEX(), GO_INDEX()]` to
      `[REEF_INDEX(), CHANNEL_INDEX(), GO_INDEX()]`.
- [x] 6.3 In `src/shop-layout.ts`'s `shopCardRect()`, replace the
      half-width two-card special case with a three-equal-width-card
      one covering `REEF_INDEX()`, `CHANNEL_INDEX()`, `GO_INDEX()`:
      `k = i - REEF_INDEX()` (0/1/2), `x = SHOP.gearX + k * (SHOP.gearW + SHOP.gapX)`,
      `y = 596`, `w = SHOP.gearW`, `h = 64`.

## 7. Shop UI & purchase

- [x] 7.1 In `src/update.ts`, add `buyReef(): boolean` mirroring
      `buyChannel()` exactly, spending `CONFIG.REEF_COST` and setting
      `state.unlocks.reef = true`.
- [x] 7.2 In `src/update.ts`'s shop press-handling, add
      `else if (state.shopSel === REEF_INDEX()) buyReef();` alongside
      the existing Channel branch, and change the skill-range check's
      upper bound from `state.shopSel < CHANNEL_INDEX()` to
      `state.shopSel < REEF_INDEX()` (see design.md's flagged detail —
      `REEF_INDEX()` is now the first non-skill card).
- [x] 7.3 In `src/render-panels.ts`'s `drawShop()`, add a Reef-unlock
      card block that mirrors the existing Deep Channel block
      (`chSel`/`chUnlocked`/`chAfford` pattern), reading
      `state.unlocks.reef`/`CONFIG.REEF_COST`, positioned via
      `shopCardRect(REEF_INDEX())`, with body text "unlocks The Reef —
      tougher mid-water catches". Reword the existing Deep Channel
      card's body text to "unlocks The Deep Channel — the hardest,
      rarest catches". Also fix the same skill-range bound as task 7.2
      (`state.shopSel < CHANNEL_INDEX()` → `< REEF_INDEX()`) where it
      appears in this file, and import `REEF_INDEX` from
      `./shop-layout`.
- [x] 7.4 In `src/render-panels.ts`'s `drawTitle()`, change the
      location toggle's label from the dock/reef ternary to a 3-way
      dock/reef/channel one: `"◀ THE DOCK ▶"` / `"◀ THE REEF ▶"` /
      `"◀ THE CHANNEL ▶"`.

## 8. Title-screen toggle wiring

- [x] 8.1 In `src/boot.ts`, import `nextLocation` from `./state` and
      change the location-toggle click handler from the
      `dock`/`reef` ternary flip to `state.location = nextLocation();`.

## 9. Verification

- [x] 9.1 `npm run build` passes clean (tsc + esbuild).
- [x] 9.2 Standalone script: with each of `state.location = "dock"`,
      `"reef"`, `"channel"`, sample `pickSpecies()` and confirm only
      that location's own species (plus junk) ever come up — no
      species from another location's band ever appears.
- [x] 9.3 Standalone or in-browser: confirm `nextLocation()` skips
      locked locations (only cycles to Dock when nothing is bought;
      reaches Reef once `unlocks.reef` is true; reaches Channel once
      `unlocks.channel` is true) and wraps around correctly.
- [x] 9.4 In-browser: open the shop, confirm the Reef card renders
      correctly (cost/afford/selected states) at its new position,
      Channel and Go Fishing shifted over with no overlap, buying Reef
      persists (`state.coins` deducted, card flips to UNLOCKED), and
      confirm pressing the Reef card calls `buyReef()` and not
      `buySkill()` (the bound fix from task 7.2/7.3 actually took).
- [x] 9.5 In-browser: on the title screen, confirm the location toggle
      cycles Dock → Reef → Channel → Dock once both are bought, and
      that starting a round at each location only spawns that
      location's fish (spot-check a few casts per location).
