## Context

Today: `Species.lake?: "reef"` is an additive filter (undefined = shows
everywhere); `Species.locked?: boolean` is a wholly separate gate keyed on
`state.unlocks.channel`, orthogonal to location. `pickSpecies()`
(`src/spawn.ts`) applies both as independent `.filter()` calls. The shop
already has one working "buy a permanent unlock" card — Deep Channel
(`CONFIG.CHANNEL_COST`, `state.unlocks.channel`, `buyChannel()` in
`update.ts`, a card drawn in `render-panels.ts`, indexed via
`CHANNEL_INDEX()` in `shop-layout.ts`). This change generalizes that one
pattern to two locations (Reef, Channel) and replaces the two-axis
filter with a single strict partition.

## Goals

- Every species belongs to exactly one of three locations, chosen by
  tier band (see table below) — no fish reachable from more than one
  place.
- The Dock is free and is where a new save starts. The Reef and the
  Deep Channel are one-time shop purchases, same UX as today's Deep
  Channel card.
- The title-screen toggle cycles only through locations the player has
  actually bought.
- Junk (`boot`, `can`) is exempt from the partition — always reachable,
  regardless of location — since it's not a fish to progress toward.

## Non-Goals

- No new visual identity per location beyond what already exists (Reef
  keeps its existing sky/water tint mix; Dock and Channel share the
  default palette — no new tint/art for Channel in this change).
- No change to any species' combat stats (`zoneWidth`, `pull`, `grip`,
  etc.) — only which location each one belongs to.
- No change to `CONFIG.CHANNEL_COST` (stays 400).
- No retroactive migration of old saves' `unlocks.channel` value beyond
  what `loadSave()` already does — a returning player who'd already
  bought Channel keeps it; `unlocks.reef` simply defaults to `false` for
  every existing save (nobody paid for something that used to be free,
  so nobody owes retroactive payment either — the Dock trivially covers
  what they had free access to before, restructured by tier).

## Location → tier mapping

Three bands across the existing 7-tier scale (`Easy < Fair < Tricky <
Tough < Brutal < Monstrous < Abyssal`):

| Location | Tiers | Species (id) | Unlock |
|---|---|---|---|
| **Dock** | Easy, Fair | `sardine`, `minnow`, `jelly`, `crab`, `hermitcrab`, `damsel`, `seastar`, `clown`, `trout`, `bluegill`, `cuttlefish` | free, default |
| **Reef** | Tricky, Tough | `puffer`, `boxjelly`, `stingray`, `eel`, `lionfish`, `reefoctopus`, `squid`, `reefshark`, `tigershark`, `moray` | `CONFIG.REEF_COST` |
| **Deep Channel** | Brutal, Monstrous, Abyssal | `marlin`, `ray`, `angler`, `hammer`, `napoleon`, `white`, `lantern_ghost`, `channel_squid`, `void_ray`, `abyssal_leviathan` | `CONFIG.CHANNEL_COST` |
| **(any)** | — | `boot`, `can` (junk) | always available |

Reassignments from today's tags: `damsel`/`seastar` (Easy, were
Reef-exclusive) → Dock. `napoleon` (Brutal, was Reef-exclusive) →
Channel. `lionfish`/`reefoctopus`/`moray` (Tricky/Tough, were
Reef-exclusive) stay on the Reef, now joined by the non-exclusive
Tricky/Tough species that used to be available everywhere. The 4
`locked:true` Abyssal species lose that flag and become ordinary
Channel-location species — being on the Channel already requires the
same purchase `locked` used to gate, so the flag is now redundant.

## Decisions

- **Rename `Species.lake` → `Species.location`, make it required**
  (`"dock" | "reef" | "channel"`, no `undefined` case). The field is
  now load-bearing for every species, not an occasional override — an
  optional field with an implicit default would leave the partition's
  completeness unverifiable by the compiler. Every `SPECIES` entry gets
  an explicit tag, including `boot`/`can` (see junk decision below).
  Delete `Species.locked` entirely.

- **Junk bypasses the partition, but still carries a `location` tag**
  for type uniformity — `boot`/`can` get `location:"dock"` (arbitrary,
  never read for them), and `pickSpecies()`'s filter short-circuits on
  `s.junk` before checking location:
  ```ts
  const pool = SPECIES.filter(s => s.junk || s.location === state.location);
  ```
  This one line replaces both of today's separate `.filter()` calls
  (`locked`, `lake`).

- **`CONFIG.REEF_COST = 180`** — cheaper than `CHANNEL_COST` (400),
  reflecting the middle tier; comparable in scale to the cheapest gear
  upgrade tier (`UPGRADE_COSTS[0] = 120`). A tunable number, not derived
  from anything.

- **`state.unlocks: { reef: boolean; channel: boolean }`**, `reef`
  defaulting to `false` on both a fresh `GameState` (`state.ts`) and a
  fresh `SaveData` (`storage.ts`'s `blankSave()`). `loadSave()` gets one
  more guarded merge block for `unlocks.reef`, identical in shape to the
  existing `unlocks.channel` one, so old saves load cleanly with Reef
  locked.

- **3-way toggle cycling via a new `nextLocation()`** (`state.ts`,
  alongside `dayFrac()`/`isNight()` — same "pure function reads off
  live state" shape):
  ```ts
  const LOCATION_ORDER: Array<"dock" | "reef" | "channel"> = ["dock", "reef", "channel"];
  const isLocationUnlocked = (loc: "dock" | "reef" | "channel"): boolean =>
    loc === "dock" || (loc === "reef" ? state.unlocks.reef : state.unlocks.channel);
  export function nextLocation(): "dock" | "reef" | "channel" {
    let i = LOCATION_ORDER.indexOf(state.location);
    for (let k = 0; k < LOCATION_ORDER.length; k++) {
      i = (i + 1) % LOCATION_ORDER.length;
      if (isLocationUnlocked(LOCATION_ORDER[i]!)) return LOCATION_ORDER[i]!;
    }
    return state.location; // nothing else unlocked — stays put
  }
  ```
  `boot.ts`'s existing toggle click handler becomes
  `state.location = nextLocation();` — same "swap and return" shape as
  before, no drag/hold behavior added. If nothing beyond Dock is bought
  yet, clicking is a harmless no-op (loops back to the current
  location); the shop cards are where cost/lock status is actually
  explained, so the title-screen toggle doesn't need its own lock
  indicator.

- **Shop layout: one more equal-width card, not a 4th half-width one**.
  Today's bottom row is two half-width cards (Deep Channel unlock, Go
  Fishing) each `(fullW - gapX) / 2 = 490` wide. Three cards at the
  existing gear-card width (`SHOP.gearW = 320`) plus two gaps
  (`320*3 + 20*2 = 1000`) exactly matches `fullW`, so the new Reef card
  slots in using the *same* width as an ordinary gear card — no new
  magic number. Order left to right: **Reef, Channel, Go Fishing**
  (cheaper/earlier unlock first, terminal action last, unchanged
  position for Go Fishing relative to "the last card").
  - `REEF_INDEX()` takes the slot immediately after skills
    (`UPGRADES.length + SKILLS.length`, where `CHANNEL_INDEX()` used to
    sit); `CHANNEL_INDEX()` and `GO_INDEX()` each shift up by 1.
  - **Two existing bounds checks in `render-panels.ts` and `update.ts`
    that test `state.shopSel < CHANNEL_INDEX()` to mean "this is a
    skill card" must change to `< REEF_INDEX()`** — `REEF_INDEX()` is
    now the first non-skill card, so leaving the old bound would
    misclassify the new Reef card as a skill. This is the one easy-to-miss
    detail in this change; get it wrong and pressing the Reef card
    would call `buySkill()` on garbage input instead of `buyReef()`.

- **Reef shop card mirrors the Deep Channel card exactly** — same
  selected/unlocked/affordable color logic, same "★ cost" /
  "UNLOCKED" / "SPACE to buy" / "not enough coins" states, just reading
  `state.unlocks.reef` / `CONFIG.REEF_COST` instead. Copy the existing
  Deep Channel block in `drawShop()` (`render-panels.ts`) as the
  template. Card body text: "unlocks The Reef — tougher mid-water
  catches" (Reef) vs. today's Deep Channel text, reworded to "unlocks
  The Deep Channel — the hardest, rarest catches" now that it's a real
  place you go to, not just "reveals four new creatures."

## Risks / Trade-offs

- **This is a real difficulty/access nerf**: `marlin`, `ray`, `angler`,
  `hammer` (Brutal tier) were freely catchable from any location before
  this change; they now require buying the Deep Channel first. This is
  the explicit intent of the request (buy your way to harder fish), not
  an oversight, but it's worth stating plainly since it changes what a
  fresh save can reach without spending coins.
- **Achievements referencing tiers/species** (`abyss`: "Catch all four
  creatures of the Deep Channel"; `trickyall`/`fairshare`: "Catch every
  X-tier creature") remain completable exactly as before — they check
  catch history, not current availability — but now require the player
  to have actually bought and visited the right location at least once,
  same as `abyss` already implicitly required visiting-and-catching
  before this change (it just didn't require buying a *place*, only the
  species gate).
- **No new art for Channel's own identity**: Channel reuses the default
  sky/water palette (only Reef has a tint today). It'll read as
  mechanically distinct (harder fish) but not yet visually distinct the
  way Reef is. Flagged as a clear, cheap follow-up rather than expanded
  scope here.
