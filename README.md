# Dockside

A 90-second fishing mini-game — `index.html` plus a `js/` folder next to it. Open
it and play — no build, no install, no server, no network.

```bash
open index.html          # macOS — or just drag the file onto a browser window
```

## How to play

The whole game is one button. Space, a click, and a tap all do the same thing.

**You cannot see what is in the water — only shadows.** Creatures move under the
surface as dark silhouettes that fade with depth. You can read how big something is
and, where several fish share a shape (sharks, eels, crabs), what kind of creature it
is, but never which one. You find out what you hooked
at the moment you start pulling it up.

| Step | Control | What happens |
|------|---------|--------------|
| **1. Cast** | hold Space, then let go | A power bar sweeps left to right, he draws the rod back with it, and a ring shows where the lure will land. Near the dock is small fry; far out is where the money swims. |
| **2. Hunt** | ◀ ▶ ▲ ▼ (or the on-screen pad) | Steer the lure while it's down — ◀ ▶ reels it in and out, ▲ ▼ changes depth. Every creature lives at its own depth and distance, so fish where yours lives. A lure left still goes dull and is hardly noticed, so keep it moving. |
| **3. Jig** | tap Space | Twitches the lure. Nearby shadows turn and come — watch for the stirring ring and the `!`. Jig one that's *already* coming and you may spook it (`?`) and lose it. |
| **4. Fight** | tap, then hold / release Space | You get about a second to set the hook. **Now you see what you caught.** Hold to pull the yellow marker up, release to let it fall, and keep it inside the moving green zone. **CATCH** fills while you're on it, **STRAIN** fills while you're off it, and a full STRAIN bar snaps the line. |
| **When it runs** | swipe, or ◀ ▶ | Strong fish bolt across the lake. Swipe the other way, or press the other arrow, to turn them. Missing it only takes longer. |
| **When it jumps** | let go | Trout, bluegill, clownfish, marlin and the big rays leap out of the water once in a fight. The bars hold still for it; letting go helps a little, and holding on costs nothing. |
| **Its own move** | as it says | Crabs grip a rock (tap three times), stingrays lie on the sand (hold steady), squid and octopus hide in ink (tap them as they come out, or press Space), puffers and lionfish are too round or spiky to pull (let go). The bars hold still, and missing it costs nothing. |

`Esc` or `P` pauses, `M` mutes, `H` opens the how-to-play and `L` your logbook,
which both hold the round. In any menu the arrow keys move a ring from button to
button, Space or Enter presses it, and `Q` / `E` step through the tabs. Nothing
you buy adds a button.

**On a phone**, play in landscape — held portrait the game asks you to turn the
device and pauses your round rather than losing time to the rotation. Steer with
your left thumb and tap **JIG** (or anywhere on the lake) with your right. The pad grows on small screens so its buttons always clear 48px, the larger of Apple's
and Android's minimum touch target.

Land catches back to back to build a **combo multiplier**, up to ×4 on your score.
Losing a fish or landing junk resets it.

> Prefer to see the lake in full colour? Set `CONFIG.HIDE_FISH = false` and every
> creature is drawn as it swims, shadows off.

## What's down there

Thirty-eight creatures plus two kinds of junk. Every catch is **weighed**: the weight
is rolled per fish inside its species' range, biased toward the light end, and it
drives everything — a heavier fish is drawn bigger, fights harder on every axis,
and pays more, because points are `weight × the species' rate`. Two Blue Marlin
are not the same fish. Anything above 82% of its species' maximum is announced as
a **trophy catch**.

| Creature | Weight | Typical | Where | Tier | Its move |
|----------|--------|---------|-------|------|----------|
| Glass Sardine | 0.05–0.25 kg | ~9 | shallow | Easy | shoals with its own kind |
| Moon Jellyfish | 0.3–1.6 kg | ~17 | shallow-mid | Easy | pulses and drifts |
| Snapping Crab | 0.4–2.6 kg | ~21 | on the bed | Easy | pinches — a strain spike |
| Coral Clownfish | 0.15–0.9 kg | ~29 | shallow-mid | Fair | — |
| Rainbow Trout | 0.8–5 kg | ~46 | shallow-mid | Fair | — |
| Spiny Pufferfish | 0.9–4.2 kg | ~56 | mid | Tricky | inflates: zone balloons, then shrinks |
| Ink Squid | 1.5–9 kg | ~79 | mid-deep | Tough | inks: the screen goes dark |
| Reef Shark | 12–45 kg | ~131 | mid-deep, out | Tough | lunges |
| Blue Marlin | 35–120 kg | ~186 | deep, far out | Brutal | lunges |
| Manta Ray | 60–220 kg | ~224 | deep, far out | Brutal | glides: one long unbroken run |
| Lantern Angler | 6–26 kg | ~256 | deepest, furthest | Brutal | blackout: zone shrinks and speeds up |
| Hammerhead Shark | 80–260 kg | ~323 | deep, far out | Brutal | lunges |
| **Great White Shark** | 300–900 kg | ~690 | deepest, furthest | Monstrous | lunges hard, every 1.9s |
| Frost Smelt | 0.1–0.4 kg | ~80 | shallow, Frozen Lake | Easy | shoals with its own kind |
| Ice Crab | 0.6–3.2 kg | ~118 | on the bed, Frozen Lake | Easy | grips a rock |
| Arctic Char | 1.5–8 kg | ~200 | shallow-mid, Frozen Lake | Fair | jumps |
| Northern Pike | 3–16 kg | ~285 | mid, Frozen Lake | Tricky | runs |
| Crystal Icefish | 1.5–7 kg | ~298 | mid-deep, Frozen Lake | Tricky | — |
| Spotted Wolffish | 6–26 kg | ~448 | deep, Frozen Lake | Tough | thrashes |
| Greenland Shark | 300–1000 kg | ~747 | deepest, Frozen Lake | Brutal | runs |
| Old Sneaker / Rusty Can | — | 0 | deep, near the dock | trivial | none — the cost is the wasted cast |

Measured land rates for a simulated player at ~110ms reaction lag, lightest vs
heaviest individual, with **no** upgrades:

| | light | heavy |
|---|---|---|
| Sardine, Trout | 100% | 100% |
| Ink Squid | 100% | 77% |
| Reef Shark | 86% | 44% |
| Blue Marlin | 78% | 28% |
| Manta Ray | 65% | 14% |
| Lantern Angler | 61% | 13% |
| Hammerhead | 50% | 8% |
| Great White | 16% | 1% |

That last row is the point of the shop. For an average player, full gear takes the
Great White from about 3 wins in 10 to 7 in 10, and full skills on top make it
nearly sure. Gear alone never wins a fight for you.

## Extra coins

- **Wanted fish.** Every round names one fish that pays extra, and how deep it
  lives. One is always in the lake until you land it.
- **Treasure chests.** In about half of all rounds a chest sinks to the lake bed.
  Lower the lure onto it, then pick one of three. The clock stops while you
  choose, and it is always free: nothing in the game is ever bet or lost.

- **Daily goal.** One small goal a day, worth 150 coins. Missing a day costs nothing.

None of these count toward your score or records.

## The giants

Each place has one: **Old Whiskers** at the Dock, **Big Bruno** at the Reef,
**The Sea Serpent** in the Deep Channel and **Old Frostback** in the Frozen Lake. One swims by in about a fifth of all rounds.
The fight has three parts, with a run between them, and the clock stops for it.
Landing one pays a coin prize at once and puts it on the trophy board on the dock.

## The tackle shop

Every point you score becomes a coin. Between rounds the shop opens. It sells two
different things.

### Gear — always on

Permanent passive upgrades. Six of them, five levels each, at 500 / 1200 / 2800 / 6000 / 12000.

| Upgrade | Effect per level |
|---------|------------------|
| Barbed Hook | +3% target-zone width |
| Braided Line | −4% strain build (and strain recovers faster) |
| Geared Reel | +5% catch fill rate |
| Glow Lure | +13% attract range, noticed sooner |
| Steady Hands | +0.14s to set the hook |
| Live Bait | +6% chance a wary creature commits |

### Skills — passive, they act on their own

Also permanent, also nothing to press. The difference from gear is *when* they
work: gear shifts a number all the time, while a skill watches for one moment and
handles it by itself. Five levels each, at 300 / 600 / 1400 / 2800 / 5500.

| Skill | What it watches for | At level 5 |
|-------|--------------------|-----------|
| Chum Slick | your lure sitting in the water | chums itself every 6s — everything in a wide radius turns and comes, nothing is spooked |
| Trophy Sense | whatever takes the lure | pulls it 36% of the way toward the top of its species weight — more points, harder fight |
| Iron Grip | your line about to snap | catches it 2× a round; strain drops back to 55% and holds for 2s |
| Power Haul | an unbroken run inside the green zone | up to +45% reel speed, building over 2.5s and lost the moment you slip out |

The shop has six pages: **Gear**, **Skills**, **Bait** (free, pick one per trip),
**Places** (the Reef for 1200 coins, the Deep Channel for 5000, the Frozen Lake for 12000), **Clothes** (hats and coats for the
fisherman, only for looks) and **Pets** (an animal to keep on the dock). Tap a card to buy it; a gold edge
marks the cheapest thing you can pay for now. Anything from 1000 coins asks first. A gold mark on the title's
SHOP button means you can pay for gear, a skill or a place, and its BAIT button changes bait without a visit. **GO FISHING** starts a round.

Open it from the title screen (or press `S`), or from the end of a round, where
**AGAIN** skips it. You do not
have to finish a round to spend what you already have.

Your coins, gear, skills, clothes, pets, trophies, records, logbook and achievements are saved to
`localStorage` **the moment they change** — after every catch, every loss and
every unlock, not just at the end of a round — and again when the page is hidden
or closed. Close the tab mid-fight and you keep everything you had landed.

If storage is blocked (private browsing,
some `file://` setups) the game plays exactly the same and says so plainly in the
logbook and the options rather than pretending to save.

## The logbook

Press `L` any time. It keeps a lifetime record across every session:

- **Every creature** — how many you have landed and your personal-best weight for
  each. Anything you have never caught stays a nameless dark shape with
  `? ? ?`, so the list is itself something to fill in. The first of a kind gets a
  full-screen reveal, with the clock stopped, before it goes in the book. Tap a card for
  that creature's own page: where it lives, its trick, your best and its medal weights.
- **Size medals** — bronze for landing a fish, silver from 40% and gold from 75% of the
  way up its weight range. Each card shows the weight that wins the next one. They are
  read from your best weights, so an old save already has the ones it earned.
- **Tank** — everything you have landed, swimming about.
- **Records** (last page of Awards) — heaviest catch ever, total weight landed, best round, best combo,
  and how much junk you have hauled up.
- **The giants** (first page of Awards) — the heaviest of each you have landed.
- **Colors** — a fish can turn up golden, albino, midnight or rainbow. Its page keeps one of each you have landed.
- **Goals** — six big goals for each place, paid in coins. Finish all six for a rod of that place and twice as many rare
  colors there.
- **37 awards**, each with a bar showing how close you are, from *First Catch* to *Bigger Boat* (land a Great White),
  *Collector* (one of every creature) and *A Tonne of Fish* (1000 kg all told).
  They read the stats and nothing else, so they can never disagree with the
  logbook they sit next to. Unlocking one mid-round pops a toast.

## Tuning it

Everything worth changing lives near the top of `src/config.ts`:

- **`CONFIG`** — `HIDE_FISH`, round length, cast range, sink and steering speeds, attract
  radius, jig cooldown and spook chance, reel physics, combo step.
- **`SPECIES`** — one row per creature. Points, spawn `rarity`, `weight` range in kg, `ptsPerKg`, `depth` band,
  `range` across the lake, and the five numbers that define its fight:
  `zoneWidth`, `zoneSpeed`, `pull`, `grip`, `lungeEvery`.
- **`src/three/decor.ts`** — what grows on the lakebed at each fishing spot.
- **`src/rares.ts`** — the rare colors: how often each comes and what it pays.
- **`PLACE_*` / `CHALLENGES`** — the goals of each place, and the small ones for a visit.
- **`TIRED_*`** — how much easier a fish gets each time it beats you.
- **`TREASURE_*` / `WANTED_*`** — how often chests come and what they and the wanted fish pay.
- **`BOSS_*`** — the giants: how often they come, how they fight and what they pay.
- **`src/outfits.ts`** — pets, hats, coats and their prices, and the list of rods.
- **`src/three/designs.ts`** — the 3D shape and paint of every creature.
- **`src/three/man.ts`**, **`man-limbs.ts`** and **`man-pose.ts`** — the fisherman's 3D model with his clothes, his
  jointed arms, hands and legs, and how he moves (`man-clay.ts` is what he is built with).
- **`art/`** — the drawing of the tackle and chest, and the photographing of the models (see `art/README.md`).
- **`src/palette.ts`** — sky and water colours by time of day, season, weather and spot.
- **`UPGRADES` / `UPGRADE_COSTS`** — passive gear.
- **`SKILLS` / `SKILL_COSTS`**, plus `CHUM_RADIUS`, `GRIP_SECONDS`, `HAUL_PROGRESS` — active skills.

Set `CONFIG.SEED` to any non-zero number to replay an identical lake.

> One trap worth knowing: the tension marker's terminal speed is about **0.31/s**.
> Any `zoneSpeed` at or above that lets the target zone outrun the marker and makes
> the catch mathematically impossible. Keep it under ~0.24.

## How it's built

`index.html` and one committed file, `js/game.js`. **Playing** needs nothing
installed, nothing is downloaded while you play, and there are no image or
audio files: the lake, its creatures and the fisherman are built in code, his
things are pixel art packed inside the script, and every sound is synthesized with Web Audio.

The page has two canvases, one on top of the other:

- **The lake** (`#world`) is real 3D, drawn with [three.js](https://threejs.org)
  (MIT licence), which is bundled into `js/game.js`. `src/three/` builds the sky,
  water, lakebed, dock and tackle as low-poly meshes and the creatures as painted
  models that bend as they swim (`designs.ts`, `model.ts`, `swim.ts`), a jointed
  fisherman who pulls and winds with every fish (`man.ts`, `man-pose.ts`), and
  stands his pixel-art things round him (`sprites.ts`). His pets are 3D too: `pet-build.ts` models them, `pet-pose.ts`
  decides what they do and `pets.ts` moves their joints. Menus show photos of the models.
- **The overlay** (`#game`) is Canvas 2D: HUD, menus, markers, the fishing line
  and all input.

The rules know nothing about 3D. They still run on a flat 1280×720 plane, and
the camera is an off-axis one that keeps that plane pinned exactly to the
overlay however the eye moves (`src/three/projection.ts`). Creatures drift
nearer and further for show, always along the eye's own line of sight, so what
you see is always where the rules say it is. `src/three/` reads the game state
and never changes it, and never draws from the seeded random stream.

The view is scaled to any window, from a phone to a 4K monitor. Simulation runs
on clamped delta time, so it behaves the same at 30fps and 144fps, and
`src/three/quality.ts` lowers resolution, shadows and plants on slow devices.
A browser without WebGL 2 gets a message instead of the game.

**Editing** the game is a different story: the source is TypeScript under
`src/`, written as real ES modules (`import`/`export`, one file per concern —
`config · util · audio · storage · state · gear · spawn · input ·
bonus · outfits · update · achievements · palette · rod · render-scene · render-creatures ·
ui-layout · ui-icons · ui-cartoons · ui · render-hud · screen-menus · screen-logbook ·
screen-shop · render · boot`, and the 3D side
under `three/`, plus `types.ts` for the shared
type definitions everything else imports). `js/game.js` is *generated* from
that source — never hand-edited — because browsers refuse to resolve ES module
imports over `file://`, so the one file `index.html` actually loads has to be
a single, plain, bundled script. To change the game:

```bash
npm install      # once
npm test         # camera maths, quality control, pictures, scenery, menus, bonuses, saves
npm run art      # only after changing art/, designs.ts or man.ts: redraws the pictures (needs Chrome)
npm run build    # tsc --noEmit, then bundles src/ into js/game.js
```

Commit `js/game.js` alongside whatever you changed in `src/` — the two must
never drift apart, since the committed bundle is what everyone else plays.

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
