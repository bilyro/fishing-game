import { rng } from "./util";
import type {
  Config, Species, PhantomSpecies, Weighed, Upgrade, Skill, Bait, Achievement, Challenge, Stats,
  Tier, SeasonName, RodCosmetic, Location,
} from "./types";

/* =========================================================================
   Dockside — a fishing mini-game.
   Everything worth tuning lives in CONFIG and SPECIES, right below.
   ========================================================================= */

/* ------------------------------ CONFIG ---------------------------------- */

export const CONFIG: Config = {
  SEED: 0,                 // 0 = seed from the clock; any other number replays the same run
  VW: 1280,                // virtual width — all game math uses these units
  VH: 720,                 // virtual height
  WATER_TOP: 250,          // y of the water surface
  ROD_X: 305, ROD_Y: 188,  // rod tip — where the line leaves and the cast begins
  ROUND_SECONDS: 90,       // length of one round
  FISH_COUNT: 12,          // creatures alive in the lake at once

  // Day/night: a full cycle is much longer than a round (90s), on purpose — a
  // single sitting only ever sees a slice of it, so the sky drifts across
  // rounds instead of resetting with each one.
  DAY_SECONDS: 240,

  // Seasons: a second, far slower cycle layered independently on top of
  // day/night above (and independent of the storm system below too) — same
  // "drifts off state.time, never resets" shape as DAY_SECONDS, just 30x
  // longer (240s x 30 = 7200s = 2 hours) so it reads as a backdrop mood, not
  // a visible change within a round or even a handful of them. See
  // seasonFrac()/currentSeason(), state.ts.
  SEASON_SECONDS: 7200,

  // Casting
  CAST_MIN_X: 400,         // nearest the line can land
  CAST_MAX_X: 1200,        // furthest the line can land
  CHARGE_SPEED: 1.15,      // how fast the power meter sweeps, full sweeps/sec
  CAST_SECONDS: 0.55,      // flight time of the cast arc

  // Line control
  SINK_SPEED: 330,         // hook descent, units/sec
  DEPTH_SPEED: 280,        // vertical steering, units/sec
  REEL_SPEED: 210,         // horizontal steering (reeling the lure in/out), units/sec
  DEFAULT_DEPTH: 430,

  // Attraction
  BITE_RADIUS: 118,        // how close a creature must be to notice the lure
  STRIKE_DISTANCE: 34,     // how close it must get before it can actually bite
  INTEREST_DELAY: 0.55,    // seconds of interest before it may commit
  REACT_WINDOW: 1.15,      // seconds to strike once something bites
  NIGHT_BITE_BONUS: 0.12,  // nocturnal feeding: a small flat bump to bite-commit
                           // chance during the night band — deliberately small,
                           // a nice-to-notice edge rather than a required strategy

  // Jigging — the lure twitch that pulls fish in (and can spook them)
  JIG_RADIUS: 230,
  JIG_COOLDOWN: 0.45,
  JIG_SPOOK_CHANCE: 0.28,  // chance an already-interested fish bolts if you over-jig
  SPOOK_SECONDS: 2.2,

  // The Phantom — a rare, oversized, uncatchable shadow. Pure atmosphere: it
  // never bites and never touches the logbook, and flees the instant a jig
  // lands anywhere near it.
  PHANTOM_MIN_GAP: 50,      // shortest gap between phantom appearances, seconds
  PHANTOM_MAX_GAP: 90,      // longest gap between phantom appearances, seconds
  PHANTOM_FLEE_RADIUS: 320, // jig within this radius and it bolts, no roll involved
  PHANTOM_LIFETIME: 30,     // seconds alive before a missed phantom despawns

  // Weather — an occasional storm band, independent of the day/night cycle
  // (see state.ts's isStorm()). Rarer and more noteworthy than the Phantom:
  // longer gaps, so a sitting sees only a couple at most.
  STORM_MIN_GAP: 150,        // shortest clear stretch before the next storm, seconds
  STORM_MAX_GAP: 280,        // longest clear stretch
  STORM_MIN_DURATION: 16,    // shortest a storm lasts once it rolls in
  STORM_MAX_DURATION: 28,    // longest a storm lasts
  STORM_BITE_BONUS: 0.10,    // flat bump to bite-commit chance during a storm,
                             // same idea as NIGHT_BITE_BONUS
  STORM_FIGHT_MULT: 1.2,     // storm risk: the hooked zone runs this much faster
  STORM_FADE_RATE: 0.4,      // ease rate (1/s) state.rainAlpha chases isStorm() at

  // Reeling
  REEL_LIFT: 3.4,         // marker acceleration while held  (terminal ≈ 0.40/s)
  REEL_GRAVITY: 2.6,      // marker acceleration while released (terminal ≈ 0.31/s)
                          // NOTE: no zoneSpeed may approach 0.31 or the zone
                          // outruns the marker and the catch becomes impossible.
  REEL_DAMP: 0.86,
  PROGRESS_RATE: 0.38,     // baseline catch fill/sec — each species scales it by `pull`
  STRAIN_RATE: 0.42,       // baseline strain fill/sec — each species scales it by `grip`
  STRAIN_RECOVER: 0.30,    // baseline strain drain/sec — divided by `grip`

  COMBO_STEP: 0.5,         // each consecutive landing adds this to the multiplier
  COMBO_MAX: 4,
  CLEAN_CATCH_MULT: 1.3,   // reward for landing a fish without the line ever straining
  BANNER_SECONDS: 1.9,
  MIN_TOUCH_PX: 48,        // Apple asks 44, Android 48 — take the larger

  CHALLENGE_REWARD: 40,    // coins paid the instant a session challenge completes

  CHANNEL_COST: 900,       // one-time shop unlock price for the Deep Channel
  REEF_COST: 350,          // one-time shop unlock price for the Reef

  // Blind fishing: creatures under the surface are not drawn. All you get is the
  // disturbance they make when your lure interests them — you find out what you
  // hooked only once you start pulling it up. Set false to see the whole lake.
  HIDE_FISH: true,

  GOLDEN_CHANCE: 0.035,    // odds any non-junk spawn rolls golden
  GOLDEN_MULT: 2.2,        // points multiplier for a golden catch

  // Flat, location-independent chance any cast is junk instead of a real
  // species — decided before location/tier weighting even runs (see
  // pickSpecies(), spawn.ts). Junk used to ride the same rarity-weighted
  // pool as real species, which broke down once a location's real
  // rarities got much lower than junk's fixed one — see
  // fix-channel-junk-dominance.
  JUNK_CHANCE: 0.10
};

/* ------------------------------- SEASONS --------------------------------- */
/* The slow seasonal backdrop CONFIG.SEASON_SECONDS above drives — see
   seasonFrac()/currentSeason() in state.ts. Deliberately subtle: these are
   mix-in tints (SEASON_TINT_MIX is the same small fraction REEF_TINT_MIX
   uses in render-scene.ts) and a small tier-weight nudge, not a palette swap
   or a spawn reshuffle. Colors read as a gentle mood shift: spring a fresh
   light green, summer a warm gold near the game's default palette, autumn
   orange/rust, winter a cool pale blue. */
export const SEASON_SPRING_TINT = "#8fe0a0";
export const SEASON_SUMMER_TINT = "#ffd873";
export const SEASON_AUTUMN_TINT = "#e0854a";
export const SEASON_WINTER_TINT = "#cfe8f5";
export const SEASON_TINT_MIX = 0.12;      // how strongly the season tint mixes into sky/water

/* Same multiplicative-chaining idea as BAITS[].tierMult above (pickSpecies(),
   spawn.ts multiplies each species' rarity by both), just driven by the
   ambient season instead of a player pick, and kept to a much smaller swing
   (roughly ±10%, vs. the Tackle Box's up to ±60%) since this is atmosphere,
   not a mechanic to plan around. A tier missing from a season's entry reads
   as 1, i.e. no change, same convention as tierMult. */
export const SEASON_TIER_MULT: Record<SeasonName, Partial<Record<Tier, number>>> = {
  spring: { Easy: 1.10, Fair: 1.06 },              // shallow water warms first
  summer: { Fair: 1.05, Tricky: 1.06 },            // the lake's most active stretch
  autumn: { Tough: 1.08, Brutal: 1.10 },           // bigger fish feed hard before the cold
  winter: { Easy: 0.90, Tough: 1.06, Abyssal: 1.10 } // the small stuff thins out, the deep stuff a little more likely
};

/* Same chaining point as SEASON_TIER_MULT above (pickSpecies(), spawn.ts,
   multiplies each species' rarity by both), but a deliberately bigger swing
   — night is meant to read in actual play as the harder, heavier, more
   varied session, not just nudge an aggregate probability table the way the
   season's ~±10% does. Nothing is ever excluded, only reweighted — see
   add-day-night-fishing-mode's design.md. */
export const DAY_NIGHT_TIER_MULT: { day: Partial<Record<Tier, number>>; night: Partial<Record<Tier, number>> } = {
  day:   { Easy: 1.15, Fair: 1.08, Tough: 0.90, Brutal: 0.82, Monstrous: 0.80, Abyssal: 0.85 },
  night: { Easy: 0.85, Fair: 0.95, Tough: 1.15, Brutal: 1.25, Monstrous: 1.30, Abyssal: 1.20 }
};

/* Every catchable creature. Each has its own patch of the lake (`range`,
   `depth`) and its own fight; several share a silhouette (`shape`) and are
   told apart only by color/size/stats — the shape is just which drawCreature()
   case renders it.
   points ↑ ⇒ weight ↓ (rarer) AND the fight gets harder on five axes at once:

     zoneWidth  narrower target                      (harder to stay on)
     zoneSpeed  faster-moving target                 (harder to track)
     pull       progress per second, ×PROGRESS_RATE  (longer fight)
     grip       strain per second, ×STRAIN_RATE      (less room for error;
                strain also recovers slower at high grip)
     lungeEvery seconds between the creature's special move (999 = never)

   A Glass Sardine is a wide, slow, fast-filling, near-unsnappable freebie; a
   Lantern Angler is a sliver of a zone that fights back every 1.8 seconds and
   snaps in well under two seconds of sloppy play.
   Adding a creature reusing an existing `shape` is just one row here. A truly
   new silhouette also needs a case in drawCreature() (render-creatures.ts).
   `points` (last field of every entry) is a placeholder overwritten by the
   loop right below the array — see the comment there.                       */
export const SPECIES: Species[] = [
  { id:"sardine", name:"Glass Sardine", shape:"fish", rarity:26,
    weight:[0.05, 0.25], ptsPerKg:60, length:44, color:"#d8e6f2", accent:"#9ab5cc", speed:64,
    depth:[300, 390], range:[0.25, 1.0], bitePower:0.90,
    zoneWidth:0.44, zoneSpeed:0.070, pull:1.90, grip:0.45, lungeEvery:999,
    trait:"none", tier:"Easy", junk:false, location:"dock", points:0 },
  { id:"minnow", name:"Silver Minnow", shape:"fish", rarity:20,
    weight:[0.03, 0.15], ptsPerKg:70, length:34, color:"#c7d6e0", accent:"#7d94a8", speed:80,
    depth:[300, 380], range:[0.22, 0.85], bitePower:0.95,
    zoneWidth:0.46, zoneSpeed:0.065, pull:2.00, grip:0.40, lungeEvery:999,
    trait:"none", tier:"Easy", junk:false, location:"dock", points:0 },
  { id:"jelly", name:"Moon Jellyfish", shape:"jelly", rarity:12,
    weight:[0.3, 1.6], ptsPerKg:18, length:50, color:"#bfd8ff", accent:"#8ab4ee", speed:22,
    depth:[320, 560], range:[0.26, 1.0], bitePower:0.92,
    zoneWidth:0.42, zoneSpeed:0.075, pull:1.75, grip:0.50, lungeEvery:999,
    trait:"none", tier:"Easy", junk:false, location:"dock", points:0 },
  { id:"crab", name:"Snapping Crab", shape:"crab", rarity:10,
    weight:[0.4, 2.6], ptsPerKg:14, length:52, color:"#e2664a", accent:"#a83a26", speed:26,
    depth:[672, 690], range:[0.20, 1.0], bitePower:0.85,
    zoneWidth:0.37, zoneSpeed:0.100, pull:1.50, grip:0.65, lungeEvery:4.5,
    trait:"pinch", tier:"Easy", junk:false, location:"dock", points:0 },
  { id:"hermitcrab", name:"Hermit Crab", shape:"crab", rarity:11,
    weight:[0.1, 0.6], ptsPerKg:20, length:30, color:"#d4a86a", accent:"#7a5a2e", speed:20,
    depth:[660, 690], range:[0.18, 0.8], bitePower:0.90,
    zoneWidth:0.42, zoneSpeed:0.080, pull:1.70, grip:0.55, lungeEvery:5.5,
    trait:"pinch", tier:"Easy", junk:false, location:"dock", points:0 },
  { id:"clown", name:"Coral Clownfish", shape:"fish", rarity:14,
    weight:[0.15, 0.9], ptsPerKg:55, length:54, color:"#ff9438", accent:"#fff2e0", speed:76,
    depth:[330, 450], range:[0.28, 0.95], bitePower:0.75,
    zoneWidth:0.32, zoneSpeed:0.135, pull:1.25, grip:0.82, lungeEvery:3.8,
    trait:"none", tier:"Fair", junk:false, location:"dock", points:0 },
  { id:"trout", name:"Rainbow Trout", shape:"fish", rarity:11,
    weight:[0.8, 5.0], ptsPerKg:16, length:66, color:"#8fd0c8", accent:"#d76a8a", speed:88,
    depth:[340, 500], range:[0.28, 1.0], bitePower:0.70,
    zoneWidth:0.29, zoneSpeed:0.150, pull:1.12, grip:0.90, lungeEvery:3.4,
    trait:"none", tier:"Fair", junk:false, location:"dock", points:0 },
  { id:"bluegill", name:"Bluegill", shape:"fish", rarity:13,
    weight:[0.2, 1.1], ptsPerKg:45, length:48, color:"#5fa0c8", accent:"#2c5a78", speed:70,
    depth:[330, 460], range:[0.27, 0.95], bitePower:0.78,
    zoneWidth:0.34, zoneSpeed:0.125, pull:1.30, grip:0.78, lungeEvery:4.0,
    trait:"none", tier:"Fair", junk:false, location:"dock", points:0 },
  { id:"cuttlefish", name:"Giant Cuttlefish", shape:"squid", rarity:10,
    weight:[0.4, 2.2], ptsPerKg:32, length:46, color:"#c98fd6", accent:"#6b3a80", speed:50,
    depth:[350, 480], range:[0.28, 0.9], bitePower:0.72,
    zoneWidth:0.30, zoneSpeed:0.130, pull:1.15, grip:0.80, lungeEvery:3.6,
    trait:"ink", tier:"Fair", junk:false, location:"dock", points:0 },
  { id:"puffer", name:"Spiny Pufferfish", shape:"puffer", rarity:9,
    weight:[0.9, 4.2], ptsPerKg:22, length:60, color:"#f2d06b", accent:"#8a6c1f", speed:44,
    depth:[400, 540], range:[0.32, 1.0], bitePower:0.62,
    zoneWidth:0.26, zoneSpeed:0.165, pull:1.00, grip:1.00, lungeEvery:3.0,
    trait:"inflate", tier:"Tricky", junk:false, location:"reef", points:0, visualScale:1.1 },
  { id:"boxjelly", name:"Box Jellyfish", shape:"jelly", rarity:7,
    weight:[0.5, 2.0], ptsPerKg:26, length:46, color:"#c9f2e8", accent:"#5fb89e", speed:30,
    depth:[400, 600], range:[0.34, 1.0], bitePower:0.60,
    zoneWidth:0.26, zoneSpeed:0.160, pull:0.95, grip:0.98, lungeEvery:3.2,
    trait:"pinch", tier:"Tricky", junk:false, location:"reef", points:0 },
  { id:"stingray", name:"Stingray", shape:"ray", rarity:9,
    weight:[2, 9], ptsPerKg:20, length:64, color:"#6b8f7a", accent:"#33473b", speed:58,
    depth:[380, 520], range:[0.30, 0.95], bitePower:0.68,
    zoneWidth:0.28, zoneSpeed:0.140, pull:1.10, grip:0.86, lungeEvery:3.6,
    trait:"glide", tier:"Tricky", junk:false, location:"reef", points:0 },
  { id:"eel", name:"Electric Eel", shape:"fish", rarity:8,
    weight:[0.7, 4.5], ptsPerKg:24, length:84, color:"#f2e14a", accent:"#3a3a1a", speed:56,
    depth:[420, 560], range:[0.34, 1.0], bitePower:0.58,
    zoneWidth:0.255, zoneSpeed:0.170, pull:0.98, grip:1.02, lungeEvery:2.8,
    trait:"thrash", tier:"Tricky", junk:false, location:"reef", points:0 },
  { id:"squid", name:"Ink Squid", shape:"squid", rarity:7,
    weight:[1.5, 9], ptsPerKg:15, length:70, color:"#b675d6", accent:"#5d2f7a", speed:70,
    depth:[470, 620], range:[0.40, 1.0], bitePower:0.52,
    zoneWidth:0.225, zoneSpeed:0.200, pull:0.85, grip:1.10, lungeEvery:2.4,
    trait:"ink", tier:"Tough", junk:false, location:"reef", points:0 },
  { id:"reefshark", name:"Reef Shark", shape:"shark", rarity:5,
    weight:[12, 45], ptsPerKg:4.6, length:118, color:"#8a9bab", accent:"#4a5866", speed:112,
    depth:[420, 620], range:[0.46, 1.0], bitePower:0.46,
    zoneWidth:0.210, zoneSpeed:0.205, pull:0.80, grip:1.12, lungeEvery:2.3,
    trait:"lunge", tier:"Tough", junk:false, location:"reef", points:0 },
  { id:"tigershark", name:"Tiger Shark", shape:"shark", rarity:4.5,
    weight:[20, 70], ptsPerKg:3.4, length:130, color:"#7a8a6a", accent:"#3a4530", speed:118,
    depth:[440, 630], range:[0.50, 1.0], bitePower:0.44,
    zoneWidth:0.205, zoneSpeed:0.208, pull:0.78, grip:1.14, lungeEvery:2.2,
    trait:"lunge", tier:"Tough", junk:false, location:"reef", points:0, visualScale:1.25 },
  { id:"marlin", name:"Blue Marlin", shape:"marlin", rarity:4,
    weight:[35, 120], ptsPerKg:2.4, length:118, color:"#4d8fd6", accent:"#123b6b", speed:132,
    depth:[430, 610], range:[0.58, 1.0], bitePower:0.40,
    zoneWidth:0.200, zoneSpeed:0.210, pull:0.78, grip:1.12, lungeEvery:2.3,
    trait:"lunge", tier:"Brutal", junk:false, location:"channel", points:0, visualScale:1.2 },
  { id:"ray", name:"Manta Ray", shape:"ray", rarity:3,
    weight:[60, 220], ptsPerKg:1.6, length:134, color:"#3f4f6b", accent:"#e6eef8", speed:74,
    depth:[500, 670], range:[0.50, 1.0], bitePower:0.42,
    zoneWidth:0.195, zoneSpeed:0.215, pull:0.74, grip:1.14, lungeEvery:2.2,
    trait:"glide", tier:"Brutal", junk:false, location:"channel", points:0, visualScale:1.1 },
  { id:"angler", name:"Lantern Angler", shape:"angler", rarity:2.5,
    weight:[6, 26], ptsPerKg:16, length:96, color:"#3f5b6b", accent:"#a8f0d8", speed:38,
    depth:[600, 690], range:[0.62, 1.0], bitePower:0.34,
    zoneWidth:0.190, zoneSpeed:0.220, pull:0.72, grip:1.16, lungeEvery:2.2,
    trait:"dark", tier:"Brutal", junk:false, location:"channel", points:0 },
  { id:"hammer", name:"Hammerhead Shark", shape:"shark", rarity:2.5,
    weight:[80, 260], ptsPerKg:1.9, length:146, color:"#7d8fa0", accent:"#39434f", speed:124,
    depth:[470, 660], range:[0.58, 1.0], bitePower:0.34,
    zoneWidth:0.190, zoneSpeed:0.218, pull:0.72, grip:1.16, lungeEvery:2.1,
    trait:"lunge", tier:"Brutal", junk:false, location:"channel", points:0 },
  { id:"white", name:"Great White Shark", shape:"shark", rarity:1,
    weight:[300, 900], ptsPerKg:1.15, length:168, color:"#9aa7b3", accent:"#2f3944", speed:138,
    depth:[500, 680], range:[0.66, 1.0], bitePower:0.26,
    zoneWidth:0.175, zoneSpeed:0.225, pull:0.64, grip:1.20, lungeEvery:1.9,
    trait:"lunge", tier:"Monstrous", junk:false, location:"channel", points:0 },
  // The Deep Channel — the third fishing location, past the White Shark's
  // range, holding the Brutal/Monstrous/Abyssal tier band. A one-time shop
  // unlock (CONFIG.CHANNEL_COST, state.unlocks.channel) gates whether it's
  // selectable at all (see nextLocation(), state.ts); every entry below is
  // exclusive to it (`location:"channel"`) — pickSpecies() (spawn.ts) only
  // draws these while state.location === "channel".
  { id:"lantern_ghost", name:"Ghost Lanternfish", shape:"fish", rarity:4,
    weight:[4, 18], ptsPerKg:20, length:70, color:"#3fe0d0", accent:"#0d5c56", speed:50,
    depth:[660, 690], range:[0.90, 1.0], bitePower:0.55,
    zoneWidth:0.220, zoneSpeed:0.190, pull:0.85, grip:1.05, lungeEvery:2.6,
    trait:"none", tier:"Abyssal", junk:false, location:"channel", points:0 },
  { id:"channel_squid", name:"Channel Squid", shape:"squid", rarity:3,
    weight:[10, 40], ptsPerKg:12, length:80, color:"#8f4dff", accent:"#3a1a66", speed:60,
    depth:[665, 695], range:[0.91, 1.0], bitePower:0.45,
    zoneWidth:0.200, zoneSpeed:0.210, pull:0.78, grip:1.12, lungeEvery:2.3,
    trait:"ink", tier:"Abyssal", junk:false, location:"channel", points:0 },
  { id:"void_ray", name:"Void Ray", shape:"ray", rarity:2,
    weight:[70, 240], ptsPerKg:1.8, length:140, color:"#4a2f7a", accent:"#c9a6ff", speed:70,
    depth:[670, 700], range:[0.92, 1.0], bitePower:0.38,
    zoneWidth:0.185, zoneSpeed:0.222, pull:0.70, grip:1.18, lungeEvery:2.1,
    trait:"glide", tier:"Abyssal", junk:false, location:"channel", points:0 },
  { id:"abyssal_leviathan", name:"Abyssal Leviathan", shape:"shark", rarity:0.8,
    weight:[350, 1000], ptsPerKg:1.1, length:180, color:"#2a2f45", accent:"#7a3cff", speed:130,
    depth:[680, 705], range:[0.95, 1.0], bitePower:0.22,
    zoneWidth:0.165, zoneSpeed:0.230, pull:0.60, grip:1.22, lungeEvery:1.8,
    trait:"lunge", tier:"Abyssal", junk:false, location:"channel", points:0 },
  // This block was originally "The Reef" roster in full (a second fishing
  // spot with its own bonus species, back when location was an additive
  // filter). With species now a strict tier-based partition across three
  // locations (add-location-tiers), this group no longer shares one
  // location: damsel/seastar are Easy tier and moved to the Dock, napoleon
  // is Brutal tier and moved to the Deep Channel, and only
  // lionfish/reefoctopus/moray (Tricky/Tough) actually stayed on the Reef.
  // Each entry's own `location:` tag is authoritative — pickSpecies()
  // (spawn.ts) only draws a species while state.location matches its tag.
  { id:"damsel", name:"Azure Damselfish", shape:"fish", rarity:15,
    weight:[0.05, 0.3], ptsPerKg:58, length:40, color:"#2f7fd6", accent:"#ffd23f", speed:72,
    depth:[300, 400], range:[0.24, 0.9], bitePower:0.90,
    zoneWidth:0.44, zoneSpeed:0.072, pull:1.85, grip:0.48, lungeEvery:999,
    trait:"none", tier:"Easy", junk:false, location:"dock", points:0 },
  { id:"seastar", name:"Painted Sea Star", shape:"crab", rarity:11,
    weight:[0.1, 0.5], ptsPerKg:16, length:34, color:"#ff7aa8", accent:"#c23f74", speed:14,
    depth:[655, 690], range:[0.20, 0.85], bitePower:0.92,
    zoneWidth:0.46, zoneSpeed:0.060, pull:1.70, grip:0.50, lungeEvery:999,
    trait:"none", tier:"Easy", junk:false, location:"dock", points:0 },
  { id:"lionfish", name:"Firespine Lionfish", shape:"puffer", rarity:8,
    weight:[0.4, 2.0], ptsPerKg:34, length:42, color:"#ff5a3c", accent:"#1a1410", speed:40,
    depth:[380, 520], range:[0.30, 0.95], bitePower:0.65,
    zoneWidth:0.27, zoneSpeed:0.150, pull:1.02, grip:0.94, lungeEvery:3.2,
    trait:"inflate", tier:"Tricky", junk:false, location:"reef", points:0 },
  { id:"reefoctopus", name:"Reef Octopus", shape:"squid", rarity:7,
    weight:[0.6, 3.0], ptsPerKg:28, length:48, color:"#c2704a", accent:"#5a2f1a", speed:46,
    depth:[400, 560], range:[0.32, 0.95], bitePower:0.63,
    zoneWidth:0.265, zoneSpeed:0.155, pull:1.00, grip:0.96, lungeEvery:3.4,
    trait:"ink", tier:"Tricky", junk:false, location:"reef", points:0 },
  { id:"moray", name:"Coral Moray", shape:"fish", rarity:5.5,
    weight:[2, 10], ptsPerKg:19, length:78, color:"#3a5a3a", accent:"#1c2e1c", speed:52,
    depth:[440, 600], range:[0.36, 1.0], bitePower:0.54,
    zoneWidth:0.22, zoneSpeed:0.202, pull:0.82, grip:1.11, lungeEvery:2.3,
    trait:"thrash", tier:"Tough", junk:false, location:"reef", points:0 },
  { id:"napoleon", name:"Napoleon Wrasse", shape:"fish", rarity:2.5,
    weight:[25, 90], ptsPerKg:3.0, length:110, color:"#3f7a8f", accent:"#e0955a", speed:66,
    depth:[460, 640], range:[0.55, 1.0], bitePower:0.36,
    zoneWidth:0.195, zoneSpeed:0.212, pull:0.75, grip:1.13, lungeEvery:2.4,
    trait:"none", tier:"Brutal", junk:false, location:"channel", points:0 },
  // Junk comes up almost instantly — the punishment is the wasted cast, not the fight.
  // bitePower below is NOT what actually decides the bite roll (fix-junk-bite-rate)
  // — updateFish() (update.ts) substitutes JUNK_BITE_POWER[state.location] for any
  // junk species instead. This field is kept only because Species requires one; it
  // reads as "what it'd be at the Dock" (JUNK_BITE_POWER.dock computes to the same
  // 0.98), but editing it does not change junk's real-world bite odds anywhere.
  { id:"boot", name:"Old Boot", shape:"boot", rarity:8,
    weight:[0.6, 1.8], ptsPerKg:0, length:58, color:"#6b5a4a", accent:"#3b2f24", speed:12,
    depth:[520, 690], range:[0.20, 0.85], bitePower:0.98,
    zoneWidth:0.48, zoneSpeed:0.050, pull:2.20, grip:0.30, lungeEvery:999,
    trait:"none", tier:"Easy", junk:true, location:"dock", points:0 },
  { id:"can", name:"Rusty Can", shape:"can", rarity:9,
    weight:[0.2, 0.7], ptsPerKg:0, length:42, color:"#9aa3a8", accent:"#5c6468", speed:10,
    depth:[430, 690], range:[0.20, 0.9], bitePower:0.98,
    zoneWidth:0.48, zoneSpeed:0.050, pull:2.20, grip:0.30, lungeEvery:999,
    trait:"none", tier:"Easy", junk:true, location:"dock", points:0 }
];

/* The Phantom is not a SPECIES entry — pickSpecies() only ever draws from that
   array above, so this can never be hooked, weighed, scored, or logged. It's a
   single oversized shadow that occasionally drifts through the lake and bolts
   the instant the lure jigs anywhere near it: tension and flavor only, like
   something legendary passing through that you will never actually land.
   Do not add it to the roster above — see spawnPhantom() in spawn.ts. */
export const PHANTOM: PhantomSpecies = {
  id: "phantom", shape: "shark", length: 300, color: "#5c6a78", accent: "#232b33",
  speed: 92, range: [0, 1], depth: [380, 630]
};

/* A creature's WEIGHT is rolled per individual inside its species range, biased
   toward the small end so a heavy one is a genuine event. Weight then drives
   everything: a heavier fish is drawn bigger, fights harder on every axis, and
   is worth more points (`kg × ptsPerKg`). Two Blue Marlin are not the same fish. */
export const WEIGHT_BIAS = 1.7;          // >1 skews rolls toward the light end

export function rollWeight(s: Species): number {
  const kg = s.weight[0] + (s.weight[1] - s.weight[0]) * Math.pow(rng(), WEIGHT_BIAS);
  return Math.round(kg * 100) / 100;
}

// Golden individuals roll the same way but skewed toward the heavy end instead.
export function rollGoldenWeight(s: Species): number {
  const kg = s.weight[1] - (s.weight[1] - s.weight[0]) * Math.pow(rng(), WEIGHT_BIAS);
  return Math.round(kg * 100) / 100;
}

export const sizeFactor = (f: Weighed): number =>            // 0 = lightest of its kind, 1 = heaviest
  clampFactor((f.kg - f.species.weight[0]) / ((f.species.weight[1] - f.species.weight[0]) || 1));

// A sizeFactor() reading at or above this counts as a "trophy" catch —
// shared by the lifetime stat counter and the in-round display banner/tag
// (update.ts), which used to hardcode this threshold three separate times
// with two different comparison operators between the stat and the display
// (fix-trophy-threshold-duplication).
export const TROPHY_SIZE_THRESHOLD = 0.82;

// Local, tiny clamp so config.ts does not need to import util.ts's clamp just
// for this one 0..1 use — keeps this module's only util.ts dependency the rng
// that rollWeight/rollGoldenWeight actually need at fight time.
function clampFactor(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export const pointsFor = (f: Weighed): number =>
  f.species.junk ? 0 : Math.max(1, Math.round(f.kg * f.species.ptsPerKg));

// Rough, friendly relative time — good enough for "when was I last here".
export function fmtWhen(ts: number): string {
  const mins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return mins + " min ago";
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + (hrs === 1 ? " hour ago" : " hours ago");
  const days = Math.floor(hrs / 24);
  return days + (days === 1 ? " day ago" : " days ago");
}

export const fmtKg = (kg: number): string =>
  kg >= 100 ? kg.toFixed(0) + " kg"
: kg >= 10  ? kg.toFixed(1) + " kg"
            : kg.toFixed(2) + " kg";

// Typical points for the roster display: what a mid-weight example is worth.
for (const sp of SPECIES) {
  sp.points = sp.junk ? 0
    : Math.max(1, Math.round((sp.weight[0] + sp.weight[1]) / 2 * sp.ptsPerKg));
}

// Junk's effective bite chance (fix-junk-bite-rate) — computed once per
// location, right after SPECIES, same "derive once at module load" pattern
// as the points loop above. A flat bitePower on boot/can (see their own
// bitePower:0.98 field below) reads as "barely easier than the easiest
// real fish" at the Dock, where it was implicitly tuned, but as an
// overwhelming structural advantage at Reef/Channel, whose real rosters
// bite far less readily.
//
// Anchored to each location's RARITY-WEIGHTED AVERAGE real bitePower, not
// its ceiling — an earlier version anchored to the ceiling (max real
// bitePower + a small margin), but Channel's real bitePower values are
// widely spread (0.22-0.55), so a single ceiling-hugging species left junk
// still far above what a *typical* encounter there actually rolls against.
// Bot-driven playtests measured each iteration's actual catch-level junk
// share at Channel (not just the code), 3-5 rounds per data point: the
// original bug was ~41.5-58%; ceiling+margin barely moved it (~38%); this
// weighted-average anchor brought it down to roughly 20-30% across several
// re-runs and JUNK_BITE_SCALE values (0.95/1.0/1.15 all landed in that
// range — small-sample noise dominates finer tuning at this point). The
// residual gap above the ~10% spawn-share target traces to a SEPARATE
// mechanism this constant can't reach: junk's fight stats (pull:2.20,
// zoneWidth:0.48) let it complete a reel 2.6-3.7x faster than any
// Channel-tier fish even at equal bite odds, so it still cycles through
// more catches per minute regardless of how this scale is tuned.
// JUNK_BITE_SCALE is left at 1.0 (no artificial boost or discount over the
// location's own typical bitePower) as the principled stopping point for
// this axis; the fight-speed gap is a
// distinct follow-up, out of scope here. See updateFish() (update.ts) for
// the one read site.
// Shared "loop SPECIES filtered by this location, accumulate a rarity-
// weighted average of one field" reduction — JUNK_BITE_POWER (bitePower)
// below and JUNK_SPAWN_CHANCE's avgPull (pull) used to each keep their own
// copy of this exact loop, differing only in which field they averaged
// (codebase-cleanup-audit-fixes).
function locationRarityWeightedAvg(loc: Location, field: "bitePower" | "pull"): number {
  const reals = SPECIES.filter(s => !s.junk && s.location === loc);
  let num = 0, den = 0;
  for (const s of reals) { num += s.rarity * s[field]; den += s.rarity; }
  return num / den;
}

export const JUNK_BITE_SCALE = 1.0;
export const JUNK_BITE_POWER: Record<Location, number> = (() => {
  const out = {} as Record<Location, number>;
  for (const loc of ["dock", "reef", "channel"] as const) {
    out[loc] = Math.min(0.98, locationRarityWeightedAvg(loc, "bitePower") * JUNK_BITE_SCALE);
  }
  return out;
})();

// Junk's SPAWN chance, on top of the bite-chance fix above
// (fix-junk-fight-throughput) — a second, separate mechanism was still
// skewing Channel's catch log toward junk even after bite odds were
// corrected: junk's fight stats (pull:2.20) let it finish a reel far
// faster than any real species once hooked, so it completes more full
// spawn-to-catch cycles per minute than a slow-fighting Channel-tier fish
// regardless of matched bite odds. Rather than touch junk's actual fight
// feel (pull/zoneWidth stay untouched — junk should still land almost
// instantly whenever it appears, "the punishment is the wasted cast, not
// the fight"), this scales down how OFTEN junk spawns at locations where
// its fight-speed edge over the local roster is largest.
//
// Anchored to the Dock's own ratio, not an idealized ratio of 1 — Dock's
// real-vs-junk pull ratio isn't actually 1.0 either (junk is still ~35%
// faster there), but Dock's catch-level junk share measured close to the
// ~10% target throughout this whole investigation, so it's the one
// empirically-good data point to calibrate against, not a theoretical
// ideal. See updateFish()'s sibling constant JUNK_BITE_POWER above for
// the same "derive once from the roster" pattern; see pickSpecies()
// (spawn.ts) for the one read site.
export const JUNK_SPAWN_CHANCE: Record<Location, number> = (() => {
  const junkPull = SPECIES.find(s => s.junk)!.pull; // boot and can share the same pull
  const ratio = (loc: Location) => locationRarityWeightedAvg(loc, "pull") / junkPull;
  const dockRatio = ratio("dock");
  const out = {} as Record<Location, number>;
  for (const loc of ["dock", "reef", "channel"] as const) {
    out[loc] = CONFIG.JUNK_CHANCE * Math.min(1, ratio(loc) / dockRatio);
  }
  return out;
})();

/* Gear you buy between rounds with the points you landed. Every upgrade moves a
   real number in the simulation — nothing here is cosmetic. Levels are permanent
   and persist across sessions alongside the coin wallet.                        */
export const UPGRADE_COSTS = [500, 950, 1800, 3400, 6500];   // cost of reaching level 1-5

// Per-level effect constants (relevel-gear-to-match-skills) — each read by
// both a gear item's shop-tooltip `detail` text below and the matching
// mechanic in gear.ts, so the two can never drift apart (the same
// duplicated-magic-number risk already found and fixed for abilities'
// TROPHY_PCT_PER_LEVEL/HAUL_PCT_PER_LEVEL/GRIP_SAVES). Chosen so the
// level-5 (max) effect equals the old level-4 max exactly: additive ones
// via `5 * new = 4 * old`, the two multiplicative decay ones (line, lure's
// interest delay) via `new_base^5 = old_base^4` — more granular
// progression, not a different power ceiling.
export const HOOK_PCT_PER_LEVEL = 0.072;          // was 0.09 — zone width, max still +36%
export const LINE_GRIP_DECAY_PER_LEVEL = 0.8946;  // was 0.87 — max still x0.5729 grip
export const REEL_PCT_PER_LEVEL = 0.104;          // was 0.13 — pull, max still +52%
export const LURE_RADIUS_PCT_PER_LEVEL = 0.128;   // was 0.16 — bite radius, max still +64%
export const LURE_DELAY_DECAY_PER_LEVEL = 0.9192; // was 0.90 — max still x0.6561 interest delay
export const NERVE_SEC_PER_LEVEL = 0.144;         // was 0.18 — react window, max still +0.72s
export const BAIT_PCT_PER_LEVEL = 0.056;          // was 0.07 — bite chance, max still +28pp

export const UPGRADES: Upgrade[] = [
  { id:"hook",  name:"Barbed Hook",   icon:"hook",
    blurb:"Widens the green zone.",
    detail: lv => "+" + Math.round(lv * HOOK_PCT_PER_LEVEL * 100) + "% target zone" },
  { id:"line",  name:"Braided Line",  icon:"line",
    blurb:"Line takes longer to snap.",
    detail: lv => "-" + Math.round((1 - Math.pow(LINE_GRIP_DECAY_PER_LEVEL, lv)) * 100) + "% strain" },
  { id:"reel",  name:"Geared Reel",   icon:"reel",
    blurb:"Fills the CATCH bar faster.",
    detail: lv => "+" + Math.round(lv * REEL_PCT_PER_LEVEL * 100) + "% reel speed" },
  { id:"lure",  name:"Glow Lure",     icon:"lure",
    blurb:"Noticed from further away.",
    detail: lv => "+" + Math.round(lv * LURE_RADIUS_PCT_PER_LEVEL * 100) + "% attract range" },
  { id:"nerve", name:"Steady Hands",  icon:"nerve",
    blurb:"More time to set the hook.",
    detail: lv => "+" + (lv * NERVE_SEC_PER_LEVEL).toFixed(2) + "s to strike" },
  { id:"bait",  name:"Live Bait",     icon:"bait",
    blurb:"Wary catches bite more often.",
    detail: lv => "+" + Math.round(lv * BAIT_PCT_PER_LEVEL * 100) + "% bite chance" }
];

export const MAX_LEVEL = UPGRADE_COSTS.length;

/* SKILLS are the second half of the shop, and like gear they are entirely
   passive — nothing here is ever pressed. What separates a skill from gear is
   that gear shifts a number permanently, while a skill watches for a moment and
   acts on it by itself: the lure chums on its own timer, a hooked fish is
   quietly weighed heavier, a line about to snap is caught, a clean run on the
   zone builds momentum. You buy them and then forget them.                    */
export const SKILL_COSTS = [220, 420, 800, 1500, 2800];       // cost of reaching level 1, 2, 3, 4, 5
export const SKILL_MAX_LEVEL = SKILL_COSTS.length;

export const SKILLS: Skill[] = [
  { id:"chum", name:"Chum Slick", icon:"chum",
    blurb:"Chums the water by itself.",
    detail: lv => "auto-chum every " + CHUM_EVERY[lv - 1] + "s",
    help:"Your lure releases chum on its own timer while it sits in the water — everything within a wide radius turns and comes, and nothing is spooked by it." },

  { id:"trophy", name:"Trophy Sense", icon:"trophy",
    blurb:"You hook the heavier ones.",
    detail: lv => "+" + Math.round(lv * TROPHY_PCT_PER_LEVEL * 100) + "% toward its top weight",
    help:"Whatever takes your lure comes in heavier than it otherwise would, pulled part of the way toward the top of its species range. More points, and a harder fight for them." },

  { id:"grip", name:"Iron Grip", icon:"grip",
    blurb:"Catches a line about to snap.",
    detail: lv => { const n = GRIP_SAVES[lv - 1]!; return n + " save" + (n > 1 ? "s" : "") + " per round"; },
    help:"When STRAIN would break your line, it is caught instead — strain drops back and holds for a moment. A limited number of times per round, more at higher levels." },

  { id:"haul", name:"Power Haul", icon:"haul",
    blurb:"A clean run speeds you up.",
    detail: lv => "up to +" + Math.round(lv * HAUL_PCT_PER_LEVEL * 100) + "% reel speed",
    help:"The longer you hold the marker inside the green zone without slipping out, the faster the CATCH bar fills. Leave the zone and the momentum is lost." }
];

export const CHUM_RADIUS = 520;              // how far an auto-chum reaches
export const CHUM_EVERY  = [15, 12, 9, 7, 6];   // seconds between auto-chums, by level
export const GRIP_SECONDS = 2.0;             // grace period after a save
export const GRIP_RESET = 0.55;              // strain drops back to this when caught
export const HAUL_RAMP = 2.5;                // seconds in the zone to reach full momentum
export const TROPHY_PCT_PER_LEVEL = 0.072;   // Trophy Sense: fraction pulled toward top weight, per level
export const HAUL_PCT_PER_LEVEL = 0.09;      // Power Haul: reel-speed fraction, per level
export const GRIP_SAVES = [1, 1, 2, 2, 3];   // Iron Grip: saves/round by level (not 1:1 with level — see reprice-shop-and-skill-levels)

/* ------------------------------ TACKLE BOX -------------------------------- */
/* A per-round bait *choice*, picked freely in the shop (state.baitId, never
   saved) — a different, orthogonal idea from the "bait" GEAR upgrade above
   (Live Bait: a permanent leveled +bite-chance). Nothing here is bought or
   leveled; whichever flavor is loaded just shifts which SPECIES tiers turn
   up more or less often for the round ahead — see pickSpecies(), spawn.ts,
   which multiplies each species' spawn weight by tierMult[species.tier]
   (missing entries read as 1, i.e. no change). "gold" instead multiplies
   CONFIG.GOLDEN_CHANCE in spawnFish(), spawn.ts. BAITS[0] is the neutral
   default state.baitId starts on (state.ts). */
export const BAITS: Bait[] = [
  { id:"plain", name:"House Chum", tag:"no effect",
    blurb:"A balanced mix.",
    tierMult:{} },
  { id:"light", name:"Fry Flakes", tag:"Easy/Fair ↑",
    blurb:"Draws the small and eager.",
    tierMult:{ Easy:1.6, Fair:1.35, Tricky:1.0, Tough:0.65, Brutal:0.5, Monstrous:0.4, Abyssal:0.4 } },
  { id:"heavy", name:"Blood & Bone", tag:"Tough+ ↑",
    blurb:"Reeks of something bigger.",
    tierMult:{ Easy:0.6, Fair:0.75, Tricky:1.0, Tough:1.5, Brutal:1.7, Monstrous:1.9, Abyssal:1.4 } },
  { id:"gold", name:"Gold Flake", tag:"golden odds ↑",
    blurb:"Something in it glints.",
    tierMult:{}, goldMult:1.8 }
];

/* ------------------------- FISH AI & COMBAT TUNING ----------------------- */
// Turn rate (rad/s) and how far a heading may pitch off level, by behavior —
// see steer()/clampPitch() call sites in updateFish(), update.ts.
export const TURN_RATE_SPOOKED = 3.4;
export const TURN_RATE_INTERESTED = 2.6;
export const TURN_RATE_ROAM = 2.2;
export const PITCH_SPOOKED = 0.8;
export const PITCH_INTERESTED = 1.05;         // ~60° — committed to the lure
export const PITCH_ROAM = 0.45;               // ~26° — a relaxed cruise
export const PITCH_CRAB = 0.06;               // bottom-huggers barely pitch at all
export const PITCH_JELLY = 0.9;               // jellies drift up and down freely

// Chance per idle tick a roaming fish darts, and how big the burst is.
export const IDLE_DART_CHANCE = 0.18;
export const IDLE_DART_BURST_MIN = 0.8;
export const IDLE_DART_BURST_MAX = 1.6;

// Per-trait lunge tuning: how hard each species' special move hits when it
// fires — see creatureTrait(), update.ts.
export const LUNGE_ZONE_JUMP = 0.18;          // "lunge" trait: how far the zone jumps
export const LUNGE_ZONE_SPEED_MULT = 1.35;
export const LUNGE_T_LUNGE = 0.9;
export const INFLATE_ZONE_WIDTH_MULT = 1.7;
export const LUNGE_T_INFLATE = 0.8;
export const INK_ZONE_SPEED_MULT = 1.2;
export const LUNGE_T_INK = 1.0;
export const DARK_ZONE_WIDTH_MULT = 0.80;
export const DARK_ZONE_SPEED_MULT = 1.20;
export const LUNGE_T_DARK = 1.1;
export const PINCH_STRAIN_ADD = 0.16;
export const LUNGE_T_PINCH = 0.4;
export const THRASH_ZONE_JUMP = 0.12;
export const THRASH_ZONE_SPEED_MULT = 1.4;
export const LUNGE_T_THRASH = 0.6;
export const GLIDE_ZONE_SPEED_MULT = 1.45;
export const LUNGE_T_GLIDE = 1.3;
export const LUNGE_T_DEFAULT = 0.35;

// Per-shape swim rhythm: a base drive multiplier plus a sine amplitude/
// frequency riding on top of it — see updateFish(), update.ts. Squid don't
// swim on a sine wave at all — they jet, so they get a base and a jet
// multiplier instead of an amplitude/frequency pair.
export const CRAB_DRIVE_BASE = 0.9, CRAB_DRIVE_AMP = 0.5, CRAB_DRIVE_FREQ = 1.6;
export const SQUID_DRIVE_BASE = 0.45, SQUID_JET_MULT = 1.6;
export const JELLY_DRIVE_BASE = 0.35, JELLY_DRIVE_AMP = 1.3, JELLY_DRIVE_FREQ = 1.3;
export const RAY_DRIVE_BASE = 0.75, RAY_DRIVE_AMP = 0.6, RAY_DRIVE_FREQ = 0.9;
export const SHARK_DRIVE_BASE = 0.95, SHARK_DRIVE_AMP = 0.08;

/* ------------------- IDLE PERSONALITY & REACTION TUNING ------------------ */
// Subtle, species-scoped idle animation layered on top of the shared body
// wobble every fish already has, only while roaming (mood "roam") — see the
// `isRoam`-gated lines inside updateFish()'s per-shape drive block, update.ts,
// and the matching reads in drawCreature()/drawShadow(), render-creatures.ts.
export const CRAB_DANCE_CHANCE = 0.06;        // chance/sec a roaming crab starts a shuffle step
export const CRAB_DANCE_DURATION = 0.6;       // seconds a shuffle step lasts
export const CRAB_DANCE_AMP = 5;              // sideways shuffle distance, px
export const CRAB_DANCE_FREQ = 10;            // shuffle oscillations per second

export const PUFFER_IDLE_PUFF_AMP = 0.14;     // ambient puff-pulse size while roaming, 0..1
export const PUFFER_IDLE_PUFF_FREQ = 1.1;     // ambient puff-pulse speed, rad/s

export const JELLY_IDLE_SPIN_RATE = 0.35;     // slow ambient bell rotation while roaming, rad/s

// The instant a fish's mood flips to "spooked" it gets a short, exaggerated
// flinch — a visual beat distinct from the sustained bolt-away steering that
// TURN_RATE_SPOOKED/PITCH_SPOOKED already drive. See the two mood="spooked"
// transitions inside jig(), update.ts, and idleFlinchK()/its use in
// drawCreature()/drawShadow(), render-creatures.ts.
export const SPOOK_FLINCH_DURATION = 0.22;    // seconds the flinch pose lasts, decaying from 1 to 0
export const SPOOK_FLINCH_SCALE = 0.22;       // squash/stretch magnitude at the flinch's peak

// A hooked fish's on-screen thrash tracks the fight's live STRAIN
// (state.reel.strain) instead of animating at a flat rate — see the
// "reeling" case in update() (advances fish.bodyPhase/finPhase by these
// rates) and drawLineAndHook(), render-creatures.ts (reads them back).
export const REEL_WRIGGLE_BODY_BASE = 11;         // rad/s at zero strain
export const REEL_WRIGGLE_BODY_STRAIN_MULT = 15;  // extra rad/s at strain 1
export const REEL_WRIGGLE_FIN_BASE = 15;
export const REEL_WRIGGLE_FIN_STRAIN_MULT = 18;
// Flat fallback for the brief pre-strike "FISH ON!" shake, which has no strain yet.
export const BITE_WRIGGLE_BODY_RATE = 14;
export const BITE_WRIGGLE_FIN_RATE = 18;

/* ------------------------- UI & FEEDBACK ANIMATION TUNING ---------------- */
// Punch-scale when the combo multiplier ticks up — see drawHUD(), render-hud.ts,
// and the pop trigger in resolveCatch(), update.ts.
export const COMBO_POP_SCALE = 1.55;      // how big the punch starts, relative to normal size
export const COMBO_POP_DURATION = 0.35;   // seconds to settle back to normal size

// Coins arcing from the score to the wallet total on the game-over screen,
// with the total counting up rather than jumping — see drawGameOver(), render.ts.
export const COIN_FLY_DURATION = 0.9;     // seconds for the flight and count-up together
export const COIN_FLY_COUNT = 6;          // how many coin marks trail across

// Glow-pulse on whichever shop card is currently selected — see drawSelGlow(),
// render-panels.ts.
export const SHOP_SEL_GLOW_MIN = 6;       // smallest shadow blur of the pulse, px
export const SHOP_SEL_GLOW_RANGE = 10;    // how much the blur grows at the peak, px
export const SHOP_SEL_PULSE_SPEED = 5.5;  // pulse rate, rad/sec

// Title screen fade/drop-in, played once per title-screen entry — see
// drawTitle(), render-panels.ts, and setPhase(), state.ts.
export const TITLE_ENTER_DURATION = 0.5;  // seconds to fully fade/settle in
export const TITLE_DROP_PX = 26;          // how far above rest it starts, virtual px

// Screen shake on a lunge mid-fight — see creatureTrait()'s "lunge" case,
// update.ts, and the top of render(), render.ts. Deliberately tiny and quick:
// a fight moment, not a disorientation effect.
export const SHAKE_LUNGE_MAG = 6;         // starting offset, virtual px
export const SHAKE_DECAY = 30;            // px/sec the offset falls by

/* ------------------------- ROD & LINE TENSION FX -------------------------- */
// The rod tip and the line both react to fight tension — see render-scene.ts's
// getRodTip() (bend) and render-creatures.ts's drawLineAndHook() (vibration).
// state.rodBend is the only smoothed value; strain itself already eases via
// STRAIN_RATE/STRAIN_RECOVER above, so the vibration amplitude reads it directly.

// Rod bend: how far the tip swings off its resting tangent while playing a fish.
export const ROD_BEND_BASE = 0.35;        // baseline bend fraction the instant a fight starts (0 strain)
export const ROD_BEND_MAX_ANGLE = 0.11;   // radians the tip rotates off its resting tangent at full bend
export const ROD_BEND_STRETCH = 0.05;     // fractional extra reach of the tip at full bend
export const ROD_BEND_EASE = 5;           // ease rate (1/s) state.rodBend chases its target at

// Line vibration: a fast positional jitter along the line's path that grows as
// STRAIN nears the snap threshold (1) and disappears once it drops back below
// LINE_VIBE_STRAIN_START or the fish is off the line.
export const LINE_VIBE_STRAIN_START = 0.35; // strain below this: a dead-calm line
export const LINE_VIBE_MAX_AMP = 3.2;       // px of perpendicular jitter at strain 1
export const LINE_VIBE_FREQ = 42;           // jitter oscillation speed (rad/s-ish)
export const LINE_VIBE_SEGMENTS = 22;       // polyline samples used only while jittering

/* ---------------------------- THE LOGBOOK ------------------------------- */
/* Lifetime stats and achievements. Stats are the raw record — what you caught,
   how many, and how heavy. Achievements read those stats and nothing else, so
   they can never disagree with the logbook they are shown next to.           */

export const ACHIEVEMENTS: Achievement[] = [
  { id:"first",    name:"First Blood",     desc:"Land your first catch.",
    test:s => s.catches >= 1 },
  { id:"two_five", name:"Making a Living", desc:"Land 25 catches.",
    test:s => s.catches >= 25 },
  { id:"hundred",  name:"Old Salt",        desc:"Land 100 catches.",
    test:s => s.catches >= 100 },
  { id:"collect",  name:"Collector",       desc:"Catch one of every creature.",
    test:s => SPECIES.filter(sp => !sp.junk).every(sp => (s.species[sp.id]?.count ?? 0) > 0) },
  { id:"sharks",   name:"Shark Week",      desc:"Land all three sharks.",
    test:s => ["reefshark","hammer","white"].every(id => (s.species[id]?.count ?? 0) > 0) },
  { id:"trophy",   name:"Trophy Hunter",   desc:"Land one near the top of its range.",
    test:s => s.trophies >= 1 },
  { id:"monster",  name:"Bigger Boat",     desc:"Land a Great White Shark.",
    test:s => (s.species.white?.count ?? 0) > 0 },
  { id:"heavy",    name:"Heavyweight",     desc:"Land something over 100 kg.",
    test:s => s.heaviest >= 100 },
  { id:"quarter",  name:"Good Day Out",    desc:"Score 500 in a single round.",
    test:s => s.bestRound >= 500 },
  { id:"payday",   name:"Payday",          desc:"Score 1500 in a single round.",
    test:s => s.bestRound >= 1500 },
  { id:"combo",    name:"On a Roll",       desc:"Reach a x4 combo.",
    test:s => s.bestCombo >= 4 },
  { id:"junk",     name:"Rag and Bone",    desc:"Haul up 10 pieces of junk.",
    test:s => s.junk >= 10 },
  { id:"snapped",  name:"That's Fishing",  desc:"Lose 10 catches.",
    test:s => s.lost >= 10 },
  { id:"tonne",    name:"A Tonne of Fish", desc:"Land 1000 kg all told.",
    test:s => s.totalKg >= 1000 },
  { id:"geared",   name:"Well Equipped",   desc:"Max out any piece of gear.",
    test:() => UPGRADES.some(u => liveUpgradeLevel(u.id) >= MAX_LEVEL) },
  { id:"tooled",   name:"Tooled Up",       desc:"Own all four skills.",
    test:() => SKILLS.every(k => liveSkillLevel(k.id) > 0) },
  { id:"cleanhand", name:"Clean Hands",    desc:"Land 15 catches without the line ever straining.",
    test:s => s.cleanCatches >= 15 },
  { id:"goldrush", name:"Gold Rush",       desc:"Land a golden catch.",
    test:s => s.goldenCatches >= 1 },
  { id:"midas",    name:"Midas Touch",     desc:"Land 10 golden catches.",
    test:s => s.goldenCatches >= 10 },
  { id:"surgeon",  name:"Surgeon's Hands", desc:"Land 50 catches without the line ever straining.",
    test:s => s.cleanCatches >= 50 },
  { id:"abyss",    name:"Into the Abyss",  desc:"Catch all four creatures of the Deep Channel.",
    test:s => ["lantern_ghost","channel_squid","void_ray","abyssal_leviathan"].every(id => (s.species[id]?.count ?? 0) > 0) },
  { id:"highroller", name:"High Roller",   desc:"Land a single catch worth 500 points or more.",
    test:s => s.bestCatchPoints >= 500 },
  { id:"marathon", name:"Marathon",        desc:"Survive a fight lasting 15 seconds or more.",
    test:s => s.longestFight >= 15 },
  { id:"ghoststory", name:"Ghost Story",   desc:"Spook the Phantom 5 times.",
    test:s => s.phantomsSpooked >= 5 },
  { id:"overachiever", name:"Overachiever", desc:"Complete 10 session challenges.",
    test:s => s.challengesCompleted >= 10 },
  { id:"livewire",  name:"Live Wire",       desc:"Land an Electric Eel, the only thing in the lake that thrashes.",
    test:s => (s.species.eel?.count ?? 0) > 0 },
  { id:"stripes",   name:"Earned Your Stripes", desc:"Land a Tiger Shark.",
    test:s => (s.species.tigershark?.count ?? 0) > 0 },
  { id:"fairshare", name:"Fair Share",      desc:"Catch every Fair-tier creature.",
    test:s => SPECIES.filter(sp => sp.tier === "Fair" && !sp.junk).every(sp => (s.species[sp.id]?.count ?? 0) > 0) },
  { id:"trickyall", name:"Tricky Business", desc:"Catch every Tricky-tier creature.",
    test:s => SPECIES.filter(sp => sp.tier === "Tricky" && !sp.junk).every(sp => (s.species[sp.id]?.count ?? 0) > 0) },
  { id:"crabs",     name:"Crab Legs",       desc:"Land both crab species.",
    test:s => ["crab","hermitcrab"].every(id => (s.species[id]?.count ?? 0) > 0) },
  { id:"rays",      name:"Ray of Sunshine", desc:"Land both the Stingray and the Manta Ray.",
    test:s => ["stingray","ray"].every(id => (s.species[id]?.count ?? 0) > 0) }
];

/* Cosmetic-only rod/line color unlocks, each tied to one achievement above —
   picking one changes nothing about how a round plays, just how the rod and
   line look while fishing (the two hardcoded strokeStyle sites this replaces:
   drawDock(), render-scene.ts, and drawLineAndHook(), render-creatures.ts).
   ROD_COSMETICS[0] is the always-available neutral default (achievementId:
   null), reusing the original hardcoded colors exactly, so every save — even
   one with nothing unlocked — has a valid pick. Six trophy picks chosen for
   feeling like a natural showing-off moment rather than an arbitrary grind
   gate: a landmark single-species catch (Predator), a golden catch (Gilded),
   a whole Deep Channel set (Abyssal), a single big-scoring catch (Crimson),
   and a lifetime-weight milestone (Leviathan). state.rodCosmetic (state.ts)
   holds the selected id; currentRodCosmetic() below resolves it defensively. */
export const ROD_COSMETICS: RodCosmetic[] = [
  { id:"classic",   achievementId:null,        name:"Classic",
    rodColor:"#d9a851", lineColor:"rgba(232, 244, 255, 0.85)" },
  { id:"predator",  achievementId:"monster",   name:"Predator",
    rodColor:"#6b7580", lineColor:"rgba(198, 214, 226, 0.85)" },
  { id:"gilded",    achievementId:"goldrush",  name:"Gilded",
    rodColor:"#e0b23e", lineColor:"rgba(255, 223, 107, 0.85)" },
  { id:"abyssal",   achievementId:"abyss",     name:"Abyssal",
    rodColor:"#4b2e6b", lineColor:"rgba(178, 137, 224, 0.80)" },
  { id:"crimson",   achievementId:"highroller", name:"Crimson",
    rodColor:"#9c1f2e", lineColor:"rgba(255, 138, 138, 0.85)" },
  { id:"leviathan", achievementId:"tonne",     name:"Leviathan",
    rodColor:"#2c4a5e", lineColor:"rgba(140, 205, 232, 0.85)" }
];

/** Resolves an id (state.rodCosmetic) to its ROD_COSMETICS entry, defensively
    falling back to the neutral default (ROD_COSMETICS[0]) if the id doesn't
    match anything — the same "never trust a stored id blindly" spirit as
    loadSave()'s field-by-field validation (storage.ts), just reusable at
    render time too, where drawDock()/drawLineAndHook() call it every frame. */
export function currentRodCosmetic(id: string): RodCosmetic {
  return ROD_COSMETICS.find(c => c.id === id) || ROD_COSMETICS[0]!;
}

/* Every other achievement test reads only its Stats argument, exactly as the
   comment above ACHIEVEMENTS says — but "geared" and "tooled" are testing the
   shop (state.upgrades / state.skills), not the logbook, and always have
   (this is a pre-existing quirk of these two, not something introduced here).
   config.ts otherwise never needs `state`, and state.ts's own top level needs
   CONFIG synchronously (WATER_TOP, ROD_X, ...), so config.ts importing
   state.ts back would be a real load-order cycle, not just a stylistic one.
   gear.ts — which owns "what level is this gear/skill at" and already depends
   on both config.ts and state.ts — wires the two real accessors in below,
   once, at its own load time. */
let liveUpgradeLevel: (id: string) => number = () => 0;
let liveSkillLevel: (id: string) => number = () => 0;

export function provideLiveLevelLookups(
  upgradeLevel: (id: string) => number,
  skillLevel: (id: string) => number
): void {
  liveUpgradeLevel = upgradeLevel;
  liveSkillLevel = skillLevel;
}

export function blankStats(): Stats {
  return {
    rounds: 0, catches: 0, lost: 0, junk: 0, trophies: 0, cleanCatches: 0,
    totalKg: 0, totalPoints: 0, bestRound: 0, bestCombo: 0,
    heaviest: 0, heaviestName: "", goldenCatches: 0,
    bestCatchPoints: 0, bestCatchName: "", longestFight: 0, longestFightName: "",
    fastestClean: 0, fastestCleanName: "",
    phantomsSpooked: 0, challengesCompleted: 0,
    species: {}                      // id -> { count, heaviest, kg }
  };
}

/* ------------------------------ CHALLENGES ------------------------------- */
/* Two of these are picked at random every time the page loads (see
   pickSessionChallenges() in achievements.ts, called from boot.ts) and live
   only in state.session.challenges — never saved, never carried between
   visits. Unlike ACHIEVEMENTS they test against state.session (this sitting
   only), and each picked copy also carries its own `test` function and a
   plain `done` flag instead of a lifetime id->bool map, since none of this
   is persisted. */
export const TOUGH_OR_HARDER = ["Tough", "Brutal", "Monstrous"];
export const BRUTAL_OR_HARDER = ["Brutal", "Monstrous", "Abyssal"];

export const CHALLENGES: Challenge[] = [
  { id:"catches3", text:"Land 3 catches",              target:3,
    test: s => s.catches >= 3 },
  { id:"catches6", text:"Land 6 catches",              target:6,
    test: s => s.catches >= 6 },
  { id:"score150", text:"Score 150 points this session", target:150,
    test: s => s.points >= 150 },
  { id:"score400", text:"Score 400 points this session", target:400,
    test: s => s.points >= 400 },
  { id:"tough",    text:"Land a Tough-tier fish or harder", target:1,
    test: s => TOUGH_OR_HARDER.some(t => (s.tierCatches[t] || 0) > 0) },
  { id:"brutal",   text:"Land a Brutal-tier fish or harder", target:1,
    test: s => BRUTAL_OR_HARDER.some(t => (s.tierCatches[t] || 0) > 0) },
  { id:"variety2", text:"Catch 2 different species",   target:2,
    test: s => Object.keys(s.speciesSeen).length >= 2 },
  { id:"variety4", text:"Catch 4 different species",   target:4,
    test: s => Object.keys(s.speciesSeen).length >= 4 },
  { id:"heavy10",  text:"Land a fish over 10 kg",       target:10,
    test: s => s.heaviest >= 10 },
  { id:"heavy50",  text:"Land a fish over 50 kg",       target:50,
    test: s => s.heaviest >= 50 },
  { id:"kg20",     text:"Land 20 kg of fish this session", target:20,
    test: s => s.kg >= 20 },
  { id:"junker",   text:"Reel in a piece of junk",      target:1,
    test: s => !!(s.speciesSeen.boot || s.speciesSeen.can) },
  { id:"rounds2",  text:"Play 2 full rounds",           target:2,
    test: s => s.rounds >= 2 },
  { id:"rounds3",  text:"Play 3 full rounds",           target:3,
    test: s => s.rounds >= 3 }
];

/* ------------------------- SKY & WATER ATMOSPHERE FX ---------------------- */
// Stars, drifting clouds, the lakebed's caustic shimmer, and surface ripple
// rings. All animated off state.time — see drawSky()/drawWater() and their
// helpers in render-scene.ts, and the ring branch of Particle handling in
// update.ts/render-hud.ts. Positions for stars/clouds/caustics are rolled
// once (placeStars()/placeClouds()/placeCaustics(), render-scene.ts) from the
// seeded RNG, same placed-once pattern as plantLakebed().

// Stars — fade in with the night portion of dayNight(), never a hard cutoff.
export const STAR_COUNT = 46;
export const STAR_MIN_R = 0.6;
export const STAR_MAX_R = 1.7;
export const STAR_TWINKLE_SPEED = 1.6;    // rad/sec phase advance per star
export const STAR_TWINKLE_DEPTH = 0.6;    // how far brightness swings around its base

// Clouds — slow parallax drift, tinted from the current sky-blend colour so
// they read as part of the mood rather than pasted on top of it.
export const CLOUD_COUNT = 3;
export const CLOUD_SPEED_MIN = 5;         // px/sec drift, virtual units
export const CLOUD_SPEED_MAX = 11;
export const CLOUD_Y_MIN = 36;
export const CLOUD_Y_MAX = 132;
export const CLOUD_SCALE_MIN = 0.8;
export const CLOUD_SCALE_MAX = 1.6;
export const CLOUD_ALPHA = 0.30;
export const CLOUD_TINT_MIX = 0.6;        // how far toward white the sky-mood colour is mixed

// Caustic shimmer — thin bright streaks drifting across the lakebed, clipped
// to its shape, dimmed by nightT the same way the bed colour itself darkens.
export const CAUSTIC_COUNT = 10;
export const CAUSTIC_SPEED = 18;          // px/sec horizontal drift
export const CAUSTIC_ALPHA = 0.16;        // peak opacity before night-dimming
export const CAUSTIC_NIGHT_DIM = 0.85;    // fraction of alpha removed at full night
export const CAUSTIC_FLICKER_SPEED = 2.2; // rad/sec shimmer flicker

// Wave bands (add-water-wave-bands) — a handful of soft undulating,
// horizontally-drifting bands layered over the water body higher up than
// the caustics (which stay pinned to the lakebed). Kept subtle: this is a
// shimmer layer, not the visual focus, and it sits in the same depth range
// as the jig/float/fish.
export const WAVE_BAND_COUNT = 4;
export const WAVE_BAND_ALPHA = 0.05;       // peak stroke opacity
export const WAVE_BAND_AMP_MIN = 5;        // px, vertical undulation amplitude
export const WAVE_BAND_AMP_MAX = 11;
export const WAVE_BAND_WAVELEN_MIN = 220;  // px, along-x sine wavelength
export const WAVE_BAND_WAVELEN_MAX = 420;
export const WAVE_BAND_DRIFT_MIN = 10;     // px/sec horizontal drift
export const WAVE_BAND_DRIFT_MAX = 26;
export const WAVE_BAND_Y_MARGIN = 12;      // px kept clear at the very top edge

// Rain — light streaks fading in/out with a storm (state.rainAlpha, see
// state.ts's isStorm() and update.ts's tickWeather()). Positions rolled once
// by placeRain(), same placed-once pattern as stars/clouds/caustics above.
export const RAIN_COUNT = 90;
export const RAIN_SPEED_MIN = 520;        // px/sec fall speed, virtual units
export const RAIN_SPEED_MAX = 760;
export const RAIN_LEN_MIN = 14;
export const RAIN_LEN_MAX = 24;
export const RAIN_SLANT = 5;              // px sideways drift per streak length, gives it a wind angle
export const RAIN_ALPHA = 0.32;           // peak opacity at full storm intensity — light rain, not a screen effect

// Surface ripple rings — fired alongside addSplash() wherever something
// breaks the surface (see spawn.ts's addRipple(), update.ts's call sites).
export const RIPPLE_RING_COUNT = 2;       // concentric rings per splash
export const RIPPLE_GAP = 9;              // starting radius offset between rings
export const RIPPLE_START_R = 5;
export const RIPPLE_EXPAND_SPEED = 42;    // px/sec radius growth
export const RIPPLE_LIFE = 0.85;          // seconds a ring lives

// Catch-moment flourishes — resolveCatch() (update.ts) layers these on top of
// the plain addSplash()/addRipple() every landing already gets. The splash
// itself is scaled by the landed fish's own sizeFactor() (0=lightest of its
// kind..1=heaviest), so a trophy visibly disturbs the water more than a runt.
export const CATCH_SPLASH_MIN_MULT = 0.6; // splash/ripple scale at sizeFactor 0 (lightest)
export const CATCH_SPLASH_MAX_MULT = 2.0; // splash/ripple scale at sizeFactor 1 (heaviest)

export const SPARKLE_COUNT = 22;          // gold flecks on a golden catch
export const SPARKLE_COLOR = "#ffdf6b";   // matches the golden-catch gold used in the banner/HUD
export const SPARKLE_LIFE = 1.3;          // seconds a fleck lives — longer than a splash droplet
export const SPARKLE_RISE_MIN = 20;       // px/sec upward drift, slow end
export const SPARKLE_RISE_MAX = 55;       // px/sec upward drift, fast end
export const SPARKLE_DRIFT = 30;          // px/sec sideways wander

export const JUNK_SPLASH_COUNT = 5;       // a boot or a can barely disturbs the water...
export const JUNK_SPLASH_POWER = 55;      // ...compared to CONFIG's real-catch numbers above

/* ------------------------- ANGLER IDLE ANIMATION -------------------------- */
// The dock figure's slow standing sway — see drawAngler() in render-scene.ts.
// Same "slow ambient drift" scale as JELLY_IDLE_SPIN_RATE/PUFFER_IDLE_PUFF_FREQ
// above, just much smaller in amplitude since it's a whole figure, not a fin.
export const ANGLER_IDLE_SWAY_RATE = 0.35; // rad/s phase advance for the weight-shift sway
export const ANGLER_IDLE_SWAY_AMP = 0.025; // radians of lean at the peak of that sway
