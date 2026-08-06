"use strict";

/* =========================================================================
   Dockside — a fishing mini-game.
   Sections: CONFIG · UTIL · AUDIO · STORAGE · STATE · SPAWN · INPUT ·
             UPDATE · RENDER · BOOT
   The game's logic is split across the js/ files listed in index.html,
   loaded in dependency order. Everything worth tuning lives in CONFIG and
   SPECIES, right below.
   ========================================================================= */

/* ------------------------------ CONFIG ---------------------------------- */

const CONFIG = {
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

  CHANNEL_COST: 400,       // one-time shop unlock price for the Deep Channel

  // Blind fishing: creatures under the surface are not drawn. All you get is the
  // disturbance they make when your lure interests them — you find out what you
  // hooked only once you start pulling it up. Set false to see the whole lake.
  HIDE_FISH: true,

  GOLDEN_CHANCE: 0.035,    // odds any non-junk spawn rolls golden
  GOLDEN_MULT: 2.2         // points multiplier for a golden catch
};

/* Nine catchable creatures. Each has its own silhouette, its own patch of the
   lake (`range`, `depth`), and its own fight.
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
   Adding a creature = adding one row here plus one case in drawCreature().     */
const SPECIES = [
  { id:"sardine", name:"Glass Sardine", shape:"fish", rarity:26,
    weight:[0.05, 0.25], ptsPerKg:60, length:44, color:"#d8e6f2", accent:"#9ab5cc", speed:64,
    depth:[300, 390], range:[0.25, 1.0], bitePower:0.90,
    zoneWidth:0.44, zoneSpeed:0.070, pull:1.90, grip:0.45, lungeEvery:999,
    trait:"none", tier:"Easy", junk:false },

  { id:"jelly", name:"Moon Jellyfish", shape:"jelly", rarity:12,
    weight:[0.3, 1.6], ptsPerKg:18, length:50, color:"#bfd8ff", accent:"#8ab4ee", speed:22,
    depth:[320, 560], range:[0.26, 1.0], bitePower:0.92,
    zoneWidth:0.42, zoneSpeed:0.075, pull:1.75, grip:0.50, lungeEvery:999,
    trait:"none", tier:"Easy", junk:false },

  { id:"crab", name:"Snapping Crab", shape:"crab", rarity:10,
    weight:[0.4, 2.6], ptsPerKg:14, length:52, color:"#e2664a", accent:"#a83a26", speed:26,
    depth:[672, 690], range:[0.20, 1.0], bitePower:0.85,
    zoneWidth:0.37, zoneSpeed:0.100, pull:1.50, grip:0.65, lungeEvery:4.5,
    trait:"pinch", tier:"Easy", junk:false },

  { id:"clown", name:"Coral Clownfish", shape:"fish", rarity:14,
    weight:[0.15, 0.9], ptsPerKg:55, length:54, color:"#ff9438", accent:"#fff2e0", speed:76,
    depth:[330, 450], range:[0.28, 0.95], bitePower:0.75,
    zoneWidth:0.32, zoneSpeed:0.135, pull:1.25, grip:0.82, lungeEvery:3.8,
    trait:"none", tier:"Fair", junk:false },

  { id:"trout", name:"Rainbow Trout", shape:"fish", rarity:11,
    weight:[0.8, 5.0], ptsPerKg:16, length:66, color:"#8fd0c8", accent:"#d76a8a", speed:88,
    depth:[340, 500], range:[0.28, 1.0], bitePower:0.70,
    zoneWidth:0.29, zoneSpeed:0.150, pull:1.12, grip:0.90, lungeEvery:3.4,
    trait:"none", tier:"Fair", junk:false },

  { id:"puffer", name:"Spiny Pufferfish", shape:"puffer", rarity:9,
    weight:[0.9, 4.2], ptsPerKg:22, length:60, color:"#f2d06b", accent:"#8a6c1f", speed:44,
    depth:[400, 540], range:[0.32, 1.0], bitePower:0.62,
    zoneWidth:0.26, zoneSpeed:0.165, pull:1.00, grip:1.00, lungeEvery:3.0,
    trait:"inflate", tier:"Tricky", junk:false },

  { id:"squid", name:"Ink Squid", shape:"squid", rarity:7,
    weight:[1.5, 9], ptsPerKg:15, length:70, color:"#b675d6", accent:"#5d2f7a", speed:70,
    depth:[470, 620], range:[0.40, 1.0], bitePower:0.52,
    zoneWidth:0.225, zoneSpeed:0.200, pull:0.85, grip:1.10, lungeEvery:2.4,
    trait:"ink", tier:"Tough", junk:false },

  { id:"reefshark", name:"Reef Shark", shape:"shark", rarity:5,
    weight:[12, 45], ptsPerKg:4.6, length:118, color:"#8a9bab", accent:"#4a5866", speed:112,
    depth:[420, 620], range:[0.46, 1.0], bitePower:0.46,
    zoneWidth:0.210, zoneSpeed:0.205, pull:0.80, grip:1.12, lungeEvery:2.3,
    trait:"lunge", tier:"Tough", junk:false },

  { id:"marlin", name:"Blue Marlin", shape:"marlin", rarity:4,
    weight:[35, 120], ptsPerKg:2.4, length:118, color:"#4d8fd6", accent:"#123b6b", speed:132,
    depth:[430, 610], range:[0.58, 1.0], bitePower:0.40,
    zoneWidth:0.200, zoneSpeed:0.210, pull:0.78, grip:1.12, lungeEvery:2.3,
    trait:"lunge", tier:"Brutal", junk:false },

  { id:"ray", name:"Manta Ray", shape:"ray", rarity:3,
    weight:[60, 220], ptsPerKg:1.6, length:134, color:"#3f4f6b", accent:"#e6eef8", speed:74,
    depth:[500, 670], range:[0.50, 1.0], bitePower:0.42,
    zoneWidth:0.195, zoneSpeed:0.215, pull:0.74, grip:1.14, lungeEvery:2.2,
    trait:"glide", tier:"Brutal", junk:false },

  { id:"angler", name:"Lantern Angler", shape:"angler", rarity:2.5,
    weight:[6, 26], ptsPerKg:16, length:96, color:"#3f5b6b", accent:"#a8f0d8", speed:38,
    depth:[600, 690], range:[0.62, 1.0], bitePower:0.34,
    zoneWidth:0.190, zoneSpeed:0.220, pull:0.72, grip:1.16, lungeEvery:2.2,
    trait:"dark", tier:"Brutal", junk:false },

  { id:"hammer", name:"Hammerhead Shark", shape:"shark", rarity:2.5,
    weight:[80, 260], ptsPerKg:1.9, length:146, color:"#7d8fa0", accent:"#39434f", speed:124,
    depth:[470, 660], range:[0.58, 1.0], bitePower:0.34,
    zoneWidth:0.190, zoneSpeed:0.218, pull:0.72, grip:1.16, lungeEvery:2.1,
    trait:"lunge", tier:"Brutal", junk:false },

  { id:"white", name:"Great White Shark", shape:"shark", rarity:1,
    weight:[300, 900], ptsPerKg:1.15, length:168, color:"#9aa7b3", accent:"#2f3944", speed:138,
    depth:[500, 680], range:[0.66, 1.0], bitePower:0.26,
    zoneWidth:0.175, zoneSpeed:0.225, pull:0.64, grip:1.20, lungeEvery:1.9,
    trait:"lunge", tier:"Monstrous", junk:false },

  // The Deep Channel — a locked pocket of deep, far water past the White Shark's
  // range. Invisible to pickSpecies() until state.unlocks.channel is bought in the
  // shop (see util.js's pickSpecies()); a one-time reveal, not a consumable.
  { id:"lantern_ghost", name:"Ghost Lanternfish", shape:"fish", rarity:4,
    weight:[4, 18], ptsPerKg:20, length:70, color:"#3fe0d0", accent:"#0d5c56", speed:50,
    depth:[660, 690], range:[0.90, 1.0], bitePower:0.55,
    zoneWidth:0.220, zoneSpeed:0.190, pull:0.85, grip:1.05, lungeEvery:2.6,
    trait:"none", tier:"Abyssal", junk:false, locked:true },

  { id:"channel_squid", name:"Channel Squid", shape:"squid", rarity:3,
    weight:[10, 40], ptsPerKg:12, length:80, color:"#8f4dff", accent:"#3a1a66", speed:60,
    depth:[665, 695], range:[0.91, 1.0], bitePower:0.45,
    zoneWidth:0.200, zoneSpeed:0.210, pull:0.78, grip:1.12, lungeEvery:2.3,
    trait:"ink", tier:"Abyssal", junk:false, locked:true },

  { id:"void_ray", name:"Void Ray", shape:"ray", rarity:2,
    weight:[70, 240], ptsPerKg:1.8, length:140, color:"#4a2f7a", accent:"#c9a6ff", speed:70,
    depth:[670, 700], range:[0.92, 1.0], bitePower:0.38,
    zoneWidth:0.185, zoneSpeed:0.222, pull:0.70, grip:1.18, lungeEvery:2.1,
    trait:"glide", tier:"Abyssal", junk:false, locked:true },

  { id:"abyssal_leviathan", name:"Abyssal Leviathan", shape:"shark", rarity:0.8,
    weight:[350, 1000], ptsPerKg:1.1, length:180, color:"#2a2f45", accent:"#7a3cff", speed:130,
    depth:[680, 705], range:[0.95, 1.0], bitePower:0.22,
    zoneWidth:0.165, zoneSpeed:0.230, pull:0.60, grip:1.22, lungeEvery:1.8,
    trait:"lunge", tier:"Abyssal", junk:false, locked:true },

  // Junk comes up almost instantly — the punishment is the wasted cast, not the fight.
  { id:"boot", name:"Old Boot", shape:"boot", rarity:8,
    weight:[0.6, 1.8], ptsPerKg:0, length:58, color:"#6b5a4a", accent:"#3b2f24", speed:12,
    depth:[520, 690], range:[0.20, 0.85], bitePower:0.98,
    zoneWidth:0.48, zoneSpeed:0.050, pull:2.20, grip:0.30, lungeEvery:999,
    trait:"none", tier:"Easy", junk:true },

  { id:"can", name:"Rusty Can", shape:"can", rarity:9,
    weight:[0.2, 0.7], ptsPerKg:0, length:42, color:"#9aa3a8", accent:"#5c6468", speed:10,
    depth:[430, 690], range:[0.20, 0.9], bitePower:0.98,
    zoneWidth:0.48, zoneSpeed:0.050, pull:2.20, grip:0.30, lungeEvery:999,
    trait:"none", tier:"Easy", junk:true }
];

/* The Phantom is not a SPECIES entry — pickSpecies() only ever draws from that
   array above, so this can never be hooked, weighed, scored, or logged. It's a
   single oversized shadow that occasionally drifts through the lake and bolts
   the instant the lure jigs anywhere near it: tension and flavor only, like
   something legendary passing through that you will never actually land.
   Do not add it to the roster above — see spawnPhantom() in js/spawn.js. */
const PHANTOM = {
  id: "phantom", shape: "shark", length: 300, color: "#5c6a78", accent: "#232b33",
  speed: 92, range: [0, 1], depth: [380, 630]
};

/* A creature's WEIGHT is rolled per individual inside its species range, biased
   toward the small end so a heavy one is a genuine event. Weight then drives
   everything: a heavier fish is drawn bigger, fights harder on every axis, and
   is worth more points (`kg × ptsPerKg`). Two Blue Marlin are not the same fish. */
const WEIGHT_BIAS = 1.7;          // >1 skews rolls toward the light end

function rollWeight(s) {
  const kg = s.weight[0] + (s.weight[1] - s.weight[0]) * Math.pow(rng(), WEIGHT_BIAS);
  return Math.round(kg * 100) / 100;
}

// Golden individuals roll the same way but skewed toward the heavy end instead.
function rollGoldenWeight(s) {
  const kg = s.weight[1] - (s.weight[1] - s.weight[0]) * Math.pow(rng(), WEIGHT_BIAS);
  return Math.round(kg * 100) / 100;
}

const sizeFactor = f =>            // 0 = lightest of its kind, 1 = heaviest
  clamp((f.kg - f.species.weight[0]) / ((f.species.weight[1] - f.species.weight[0]) || 1), 0, 1);

const pointsFor = f => f.species.junk ? 0 : Math.max(1, Math.round(f.kg * f.species.ptsPerKg));

// Rough, friendly relative time — good enough for "when was I last here".
function fmtWhen(ts) {
  const mins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return mins + " min ago";
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + (hrs === 1 ? " hour ago" : " hours ago");
  const days = Math.floor(hrs / 24);
  return days + (days === 1 ? " day ago" : " days ago");
}

const fmtKg = kg => kg >= 100 ? kg.toFixed(0) + " kg"
                  : kg >= 10  ? kg.toFixed(1) + " kg"
                              : kg.toFixed(2) + " kg";

// Typical points for the roster display: what a mid-weight example is worth.
for (const sp of SPECIES) {
  sp.points = sp.junk ? 0
    : Math.max(1, Math.round((sp.weight[0] + sp.weight[1]) / 2 * sp.ptsPerKg));
}

/* Gear you buy between rounds with the points you landed. Every upgrade moves a
   real number in the simulation — nothing here is cosmetic. Levels are permanent
   and persist across sessions alongside the coin wallet.                        */
const UPGRADE_COSTS = [120, 260, 540, 1100];   // cost of reaching level 1, 2, 3, 4

const UPGRADES = [
  { id:"hook",  name:"Barbed Hook",   icon:"hook",
    blurb:"Widens the green zone.",
    detail: lv => "+" + (lv * 9) + "% target zone" },
  { id:"line",  name:"Braided Line",  icon:"line",
    blurb:"Line takes longer to snap.",
    detail: lv => "-" + Math.round((1 - Math.pow(0.87, lv)) * 100) + "% strain" },
  { id:"reel",  name:"Geared Reel",   icon:"reel",
    blurb:"Fills the CATCH bar faster.",
    detail: lv => "+" + (lv * 13) + "% reel speed" },
  { id:"lure",  name:"Glow Lure",     icon:"lure",
    blurb:"Noticed from further away.",
    detail: lv => "+" + (lv * 16) + "% attract range" },
  { id:"nerve", name:"Steady Hands",  icon:"nerve",
    blurb:"More time to set the hook.",
    detail: lv => "+" + (lv * 0.18).toFixed(2) + "s to strike" },
  { id:"bait",  name:"Live Bait",     icon:"bait",
    blurb:"Wary catches bite more often.",
    detail: lv => "+" + (lv * 7) + "% bite chance" }
];

const MAX_LEVEL = UPGRADE_COSTS.length;

/* SKILLS are the second half of the shop, and like gear they are entirely
   passive — nothing here is ever pressed. What separates a skill from gear is
   that gear shifts a number permanently, while a skill watches for a moment and
   acts on it by itself: the lure chums on its own timer, a hooked fish is
   quietly weighed heavier, a line about to snap is caught, a clean run on the
   zone builds momentum. You buy them and then forget them.                    */
const SKILL_COSTS = [300, 700, 1400];       // cost of reaching level 1, 2, 3
const SKILL_MAX_LEVEL = SKILL_COSTS.length;

const SKILLS = [
  { id:"chum", name:"Chum Slick", icon:"chum",
    blurb:"Chums the water by itself.",
    detail: lv => "auto-chum every " + CHUM_EVERY[lv - 1] + "s",
    help:"Your lure releases chum on its own timer while it sits in the water — everything within a wide radius turns and comes, and nothing is spooked by it." },

  { id:"trophy", name:"Trophy Sense", icon:"trophy",
    blurb:"You hook the heavier ones.",
    detail: lv => "+" + Math.round(lv * 12) + "% toward its top weight",
    help:"Whatever takes your lure comes in heavier than it otherwise would, pulled part of the way toward the top of its species range. More points, and a harder fight for them." },

  { id:"grip", name:"Iron Grip", icon:"grip",
    blurb:"Catches a line about to snap.",
    detail: lv => lv + " save" + (lv > 1 ? "s" : "") + " per round",
    help:"When STRAIN would break your line, it is caught instead — strain drops back and holds for a moment. Once per level, per round." },

  { id:"haul", name:"Power Haul", icon:"haul",
    blurb:"A clean run speeds you up.",
    detail: lv => "up to +" + Math.round(lv * 15) + "% reel speed",
    help:"The longer you hold the marker inside the green zone without slipping out, the faster the CATCH bar fills. Leave the zone and the momentum is lost." }
];

const CHUM_RADIUS = 520;              // how far an auto-chum reaches
const CHUM_EVERY  = [13, 9, 6];       // seconds between auto-chums, by level
const GRIP_SECONDS = 2.0;             // grace period after a save
const GRIP_RESET = 0.55;              // strain drops back to this when caught
const HAUL_RAMP = 2.5;                // seconds in the zone to reach full momentum

const skillLevel = id => state.skills[id] || 0;
const skillCost = id => skillLevel(id) >= SKILL_MAX_LEVEL ? null : SKILL_COSTS[skillLevel(id)];

/* ---------------------------- THE LOGBOOK ------------------------------- */
/* Lifetime stats and achievements. Stats are the raw record — what you caught,
   how many, and how heavy. Achievements read those stats and nothing else, so
   they can never disagree with the logbook they are shown next to.           */

const ACHIEVEMENTS = [
  { id:"first",    name:"First Blood",     desc:"Land your first catch.",
    test:s => s.catches >= 1 },
  { id:"two_five", name:"Making a Living", desc:"Land 25 catches.",
    test:s => s.catches >= 25 },
  { id:"hundred",  name:"Old Salt",        desc:"Land 100 catches.",
    test:s => s.catches >= 100 },
  { id:"collect",  name:"Collector",       desc:"Catch one of every creature.",
    test:s => SPECIES.filter(sp => !sp.junk).every(sp => (s.species[sp.id] || {}).count > 0) },
  { id:"sharks",   name:"Shark Week",      desc:"Land all three sharks.",
    test:s => ["reefshark","hammer","white"].every(id => (s.species[id] || {}).count > 0) },
  { id:"trophy",   name:"Trophy Hunter",   desc:"Land one near the top of its range.",
    test:s => s.trophies >= 1 },
  { id:"monster",  name:"Bigger Boat",     desc:"Land a Great White Shark.",
    test:s => ((s.species.white || {}).count || 0) > 0 },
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
    test:() => UPGRADES.some(u => lvl(u.id) >= MAX_LEVEL) },
  { id:"tooled",   name:"Tooled Up",       desc:"Own all four skills.",
    test:() => SKILLS.every(k => skillLevel(k.id) > 0) },
  { id:"cleanhand", name:"Clean Hands",    desc:"Land 15 catches without the line ever straining.",
    test:s => s.cleanCatches >= 15 },
  { id:"goldrush", name:"Gold Rush",       desc:"Land a golden catch.",
    test:s => s.goldenCatches >= 1 },
  { id:"midas",    name:"Midas Touch",     desc:"Land 10 golden catches.",
    test:s => s.goldenCatches >= 10 },
  { id:"surgeon",  name:"Surgeon's Hands", desc:"Land 50 catches without the line ever straining.",
    test:s => s.cleanCatches >= 50 },
  { id:"abyss",    name:"Into the Abyss",  desc:"Catch all four creatures of the Deep Channel.",
    test:s => ["lantern_ghost","channel_squid","void_ray","abyssal_leviathan"].every(id => (s.species[id] || {}).count > 0) },
  { id:"highroller", name:"High Roller",   desc:"Land a single catch worth 500 points or more.",
    test:s => s.bestCatchPoints >= 500 },
  { id:"marathon", name:"Marathon",        desc:"Survive a fight lasting 15 seconds or more.",
    test:s => s.longestFight >= 15 },
  { id:"ghoststory", name:"Ghost Story",   desc:"Spook the Phantom 5 times.",
    test:s => s.phantomsSpooked >= 5 },
  { id:"overachiever", name:"Overachiever", desc:"Complete 10 session challenges.",
    test:s => s.challengesCompleted >= 10 }
];

function blankStats() {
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

function speciesStat(id) {
  const st = state.stats.species;
  if (!st[id]) st[id] = { count: 0, heaviest: 0, kg: 0 };
  return st[id];
}

/* Called after anything that could move a stat. Newly satisfied achievements are
   queued as toasts rather than shown immediately, so a burst still reads one by one. */
function checkAchievements() {
  for (const a of ACHIEVEMENTS) {
    if (state.achieved[a.id]) continue;
    let ok = false;
    try { ok = !!a.test(state.stats); } catch (e) { ok = false; }
    if (!ok) continue;
    state.achieved[a.id] = true;
    state.unlockQueue.push({ a: a, t: 0 });
    sfxLand();
  }
}

const achievedCount = () => ACHIEVEMENTS.filter(a => state.achieved[a.id]).length;

/* ------------------------------ CHALLENGES ------------------------------- */
/* Two of these are picked at random every time the page loads (see
   pickSessionChallenges(), called from boot.js) and live only in
   state.session.challenges — never saved, never carried between visits. Unlike
   ACHIEVEMENTS they test against state.session (this sitting only), and each
   picked copy also carries its own `test` function and a plain `done` flag
   instead of a lifetime id->bool map, since none of this is persisted. */
const TOUGH_OR_HARDER = ["Tough", "Brutal", "Monstrous"];

const CHALLENGES = [
  { id:"catches3", text:"Land 3 catches",              target:3,
    test: s => s.catches >= 3 },
  { id:"score150", text:"Score 150 points this session", target:150,
    test: s => s.points >= 150 },
  { id:"tough",    text:"Land a Tough-tier fish or harder", target:1,
    test: s => TOUGH_OR_HARDER.some(t => (s.tierCatches[t] || 0) > 0) },
  { id:"variety2", text:"Catch 2 different species",   target:2,
    test: s => Object.keys(s.speciesSeen).length >= 2 },
  { id:"heavy10",  text:"Land a fish over 10 kg",       target:10,
    test: s => s.heaviest >= 10 },
  { id:"rounds2",  text:"Play 2 full rounds",           target:2,
    test: s => s.rounds >= 2 }
];

/* Shuffle-and-take-2, using the same seeded rng() everything else in the lake
   uses. Called once per page load, after boot.js has stamped state.session. */
function pickSessionChallenges() {
  const pool = CHALLENGES.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
  }
  state.session.challenges = pool.slice(0, 2).map(c => (
    { id: c.id, text: c.text, target: c.target, test: c.test, done: false }
  ));
}

/* Same shape as checkAchievements(), checked from the same call sites, but
   pays out immediately instead of only toasting. */
function checkSessionChallenges() {
  for (const c of state.session.challenges) {
    if (c.done) continue;
    let ok = false;
    try { ok = !!c.test(state.session); } catch (e) { ok = false; }
    if (!ok) continue;
    c.done = true;
    state.coins += CONFIG.CHALLENGE_REWARD;
    state.stats.challengesCompleted++;
    persist();
    state.unlockQueue.push({
      kind: "challenge",
      a: { name: "Challenge complete", desc: c.text + "  →  +" + CONFIG.CHALLENGE_REWARD + " coins" },
      t: 0
    });
    sfxLand();
  }
}
