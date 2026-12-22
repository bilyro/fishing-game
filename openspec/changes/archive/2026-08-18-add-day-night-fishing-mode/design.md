## Context

`pickSpecies()` (`src/spawn.ts`) already chains multiple multipliers onto
each species' rarity before the weighted pick: Tackle Box `tierMult` and
`SEASON_TIER_MULT` (`config.ts`). Adding a day/night tier multiplier is
the same shape of change, one more factor in the same chain — no new
filtering, so nothing is ever excluded from the pool.

`dayFrac()` (`src/state.ts`) is documented as "a pure function of
`state.time` ... nothing that can ever desync from it." Every day/night
consumer in the codebase (`isNight()`, `dayNight()` in
`render-scene.ts`, the `NIGHT_BITE_BONUS` check in `gear.ts`) calls
through `dayFrac()` rather than reading `state.time` directly. That
makes `dayFrac()` the single choke point to pin for a manual mode: pin
it there once, and lighting, bite bonus, and the new tier weighting all
automatically agree, with no separate list of "things a manual mode
needs to override."

The title screen already has a two-button vertical stack (▶ PLAY, THE
DOCK/REEF toggle) with an icon row anchored below it via
`titleStackBottom()`/`iconRowTop()`. Adding a third stacked button is an
extension of that existing layout function, not a new one.

## Goals

- Revert the prior change's hard exclusion: every species catchable at
  any time again.
- Night skews `pickSpecies()` odds toward Tough+ tiers (bigger, harder,
  more varied catches); day skews toward Easy/Fair. Nothing excluded.
- A title-screen toggle lets the player pin the session to Day or Night
  (or leave it on Auto, today's behavior) — and picking a mode keeps
  lighting, bite bonus, and spawn weighting all consistent with each
  other for the whole session.

## Non-Goals

- No change to `rollWeight()`/individual weight rolls — "more weight"
  comes from skewing which species (tiers) get picked, not from
  widening any species' own weight range.
- No change to the Reef/Dock `lake` filter or the Deep Channel `locked`
  gate — this is an independent axis, same as before.
- No persistence: `fishingMode` is session-only, same as `location`
  (boot.ts's existing comment: "this pick is saved, unlike bait/location"
  confirms location already isn't saved either).

## Decisions

- **Revert, don't layer**: delete the 9 `time:"day"|"night"` tags from
  `SPECIES` and the `.filter(s => !s.time || ...)` clause in
  `pickSpecies()` entirely, rather than leaving them dormant. Dead
  fields/filters that no species ever sets again would just be
  confusing dead code.

- **`DAY_NIGHT_TIER_MULT` shape** — mirrors `SEASON_TIER_MULT` exactly
  (`Partial<Record<Tier, number>>`), applied as one more multiplier in
  `pickSpecies()`'s existing `weights` line, keyed on the *effective*
  night/day state (see the `dayFrac()` decision below, not raw
  `isNight()`/`!isNight()` — same underlying read, but naming it
  `nightNow`/local avoids computing `isNight()` twice):
  ```ts
  export const DAY_NIGHT_TIER_MULT: { day: Partial<Record<Tier, number>>; night: Partial<Record<Tier, number>> } = {
    day:   { Easy: 1.15, Fair: 1.08, Tough: 0.90, Brutal: 0.82, Monstrous: 0.80, Abyssal: 0.85 },
    night: { Easy: 0.85, Fair: 0.95, Tough: 1.15, Brutal: 1.25, Monstrous: 1.30, Abyssal: 1.20 }
  };
  ```
  A noticeably bigger swing than the season's ~±10% (season is
  "atmosphere, not a mechanic to plan around" per its own comment) —
  here the whole point is that night should read as the deliberately
  harder/richer session, so the multiplier needs enough teeth to show up
  in actual play, not just in an aggregate probability table.

- **`state.fishingMode: "auto" | "day" | "night"`**, default `"auto"`,
  added to `state.ts` next to `location`. A single click on the new
  toggle cycles `auto → day → night → auto`, same one-rect
  click-and-return interaction `boot.ts` already uses for the location
  toggle.

- **Pin `dayFrac()` itself, not each consumer**:
  ```ts
  export const dayFrac = (): number => {
    if (state.fishingMode === "day") return 0.25;   // dayNight() peak daylight
    if (state.fishingMode === "night") return 0.75; // dayNight() peak night, center of isNight()'s band
    return (state.time / CONFIG.DAY_SECONDS) % 1;
  };
  ```
  `state.time` keeps advancing untouched (the season and weather clocks
  read it independently and must keep drifting regardless of
  `fishingMode`); only the day/night *reading* of it is overridden. This
  is why pinning at `dayFrac()` is safe and minimal: every other system
  that currently treats "a pure function of `state.time`" as an
  invariant still gets a pure function back, just of `state.fishingMode`
  first when set.

- **Button label/placement**: "◀ AUTO ▶" / "◀ DAY ▶" / "◀ NIGHT ▶",
  third entry in the existing big-button stack (`playButtonRect()` →
  `locationToggleRect()` → new `fishingModeToggleRect()`, each
  `BIG_BTN_GAP` below the last, same `drawBigButton()` look). The icon
  row's `titleStackBottom()` anchor now reads off this new bottom
  button, so the row (and the info-text block below it) shift down by
  one `BIG_BTN_H + BIG_BTN_GAP` automatically — no separate layout
  constant to keep in sync.

## Risks / Trade-offs

- **Bigger title screen stack**: three big buttons plus the icon row
  plus info-text push the title screen taller. `titleStackBottom()`
  already exists precisely so everything below the stack shifts
  together; verify in-browser at a few viewport heights that nothing
  overlaps or clips off-screen.
- **Tier-mult magnitude is a judgment call**: chosen deliberately larger
  than the season's, since the ask was for night to read as materially
  more complex/heavier/varied, not a subtle nudge. Easy to retune later
  since it's one lookup table.
- **`day`/`night` fishingMode pinning the visual cycle for the whole
  session** could feel static if a player expected the atmospheric
  crossfade to keep moving — considered pinning only the gameplay
  numbers and leaving the visual clock free-running, but that would let
  a player pick "Night" and then watch full daylight render for part of
  the session while the game still claims night odds/bonus, which reads
  as broken rather than a real mode. Pinning once at `dayFrac()` keeps
  everything honest; `"auto"` remains the default for anyone who prefers
  the original drifting atmosphere.
