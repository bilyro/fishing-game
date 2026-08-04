# Dockside

A 90-second fishing mini-game in a single HTML file. Open it and play — no build,
no install, no server, no network.

```bash
open index.html          # macOS — or just drag the file onto a browser window
```

## How to play

The whole game is one button. Space, a click, and a tap all do the same thing.

| Step | Control | What happens |
|------|---------|--------------|
| **1. Cast** | hold Space, then let go | A power bar sweeps left to right and a ring shows where the lure will land. Near the dock is small fry; far out is where the money swims. |
| **2. Hunt** | ◀ ▶ ▲ ▼ (or the on-screen pad) | Steer the lure while it's down — ◀ ▶ reels it in and out, ▲ ▼ changes depth. Every creature lives at its own depth and distance, so go to where yours is. |
| **3. Jig** | tap Space | Twitches the lure. Nearby creatures turn and swim to it — watch for the ring and the `!`. Jig one that's *already* coming and you may spook it (`?`) and lose it. |
| **4. Fight** | tap, then hold / release Space | You get about a second to set the hook. Then hold to pull the yellow marker up, release to let it fall, and keep it inside the moving green zone. **CATCH** fills while you're on it, **STRAIN** fills while you're off it, and a full STRAIN bar snaps the line. |

`M` mutes. `H` opens the how-to-play any time and pauses the round.

Land catches back to back to build a **combo multiplier**, up to ×4 on your score.
Losing a fish or landing junk resets it.

## What's down there

Value and difficulty move together — a more valuable creature is never the easier
fight. Each one has its own silhouette, its own patch of water, and its own move
that it pulls mid-fight.

| Creature | Points | Where | Fight | Its move |
|----------|--------|-------|-------|----------|
| Glass Sardine | 10 | shallow, anywhere | Easy — wide slow zone, almost unsnappable | shoals with its own kind |
| Snapping Crab | 20 | on the bed | Easy | pinches: a sudden strain spike |
| Coral Clownfish | 30 | shallow-mid | Fair | — |
| Spiny Pufferfish | 55 | mid | Tricky | inflates: the zone balloons, then shrinks back |
| Ink Squid | 80 | mid-deep, further out | Tough | inks: the screen goes dark |
| Blue Marlin | 150 | deep, far out | Brutal | lunges: the zone bolts across the bar |
| Lantern Angler | 250 | deepest, furthest out | Brutal | blackout: zone shrinks and speeds up |
| Old Boot / Rusty Can | 0 | deep, near the dock | trivial | none — the cost is the wasted cast |

Measured land rates for a simulated player at ~110ms reaction lag: 100% for
everything up to the Squid, 56% for the Marlin, 30% for the Angler. At a casual
~200ms lag: 100 / 100 / 100 / 99 / 75 / 14 / 4%.

## The tackle shop

Every point you score becomes a coin. Between rounds the shop opens, and gear is
permanent and saved. Six upgrades, four levels each, costing 120 / 260 / 540 / 1100.

| Upgrade | Effect per level |
|---------|------------------|
| Barbed Hook | +9% target-zone width |
| Braided Line | −13% strain build (and strain recovers faster) |
| Geared Reel | +13% catch fill rate |
| Glow Lure | +16% attract range, noticed sooner |
| Steady Hands | +0.18s to set the hook |
| Live Bait | +7% chance a wary creature commits |

Navigate with the arrow keys or click a card; Space buys the selected one; pick
**GO FISHING** to start the next round.

Your coins, gear and best score persist in `localStorage`. If storage is blocked
(private browsing, some `file://` setups) the game plays exactly the same, it just
doesn't remember anything.

## Tuning it

Everything worth changing lives at the top of the one inline `<script>`:

- **`CONFIG`** — round length, cast range, sink and steering speeds, attract
  radius, jig cooldown and spook chance, reel physics, combo step.
- **`SPECIES`** — one row per creature. Points, rarity `weight`, `depth` band,
  `range` across the lake, and the five numbers that define its fight:
  `zoneWidth`, `zoneSpeed`, `pull`, `grip`, `lungeEvery`.
- **`UPGRADES` / `UPGRADE_COSTS`** — the shop.

Set `CONFIG.SEED` to any non-zero number to replay an identical lake.

> One trap worth knowing: the tension marker's terminal speed is about **0.31/s**.
> Any `zoneSpeed` at or above that lets the target zone outrun the marker and makes
> the catch mathematically impossible. Keep it under ~0.24.

## How it's built

One file, vanilla JavaScript, no dependencies. Canvas 2D for everything, Web Audio
oscillators for the sound (no audio files), all art drawn procedurally. A fixed
1280×720 virtual coordinate space is letterboxed and scaled to any viewport, so it
works from a phone to a 4K monitor. Simulation runs on clamped delta time, so it
behaves identically at 30fps and 144fps.

The script is divided by banner comments:
`CONFIG · UTIL · AUDIO · STORAGE · STATE · SPAWN · INPUT · UPDATE · RENDER · BOOT`.

Game state is one object. `render()` only reads it; `setPhase()` is the only thing
that writes `state.phase`. The phases are:

```
ready → aiming → casting → sinking → waiting → biting → reeling → resolving
                    ↑___________________________________________|
                                    ↓ (time up)
                                  over → shop → aiming
```

Built spec-first with [spec-kit](https://github.com/github/spec-kit) — the
specification, plan, research notes, data model and task list are in
`specs/001-fishing-mini-game/`, and the project's ground rules are in
`.specify/memory/constitution.md`.
