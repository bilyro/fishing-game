"use strict";
(() => {
  // src/util.ts
  var _seed = 0;
  function initSeed(seed) {
    _seed = (seed || Date.now() % 2147483647) >>> 0;
  }
  function rng() {
    _seed = _seed * 1664525 + 1013904223 >>> 0;
    return _seed / 4294967296;
  }
  var rand = (a, b) => a + rng() * (b - a);
  var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  var lerp = (a, b, t) => a + (b - a) * t;

  // src/config.ts
  var CONFIG = {
    SEED: 0,
    // 0 = seed from the clock; any other number replays the same run
    VW: 1280,
    // virtual width — all game math uses these units
    VH: 720,
    // virtual height
    WATER_TOP: 250,
    // y of the water surface
    ROD_X: 305,
    ROD_Y: 188,
    // rod tip — where the line leaves and the cast begins
    ROUND_SECONDS: 90,
    // length of one round
    FISH_COUNT: 12,
    // creatures alive in the lake at once
    // Day/night: a full cycle is much longer than a round (90s), on purpose — a
    // single sitting only ever sees a slice of it, so the sky drifts across
    // rounds instead of resetting with each one.
    DAY_SECONDS: 240,
    // Casting
    CAST_MIN_X: 400,
    // nearest the line can land
    CAST_MAX_X: 1200,
    // furthest the line can land
    CHARGE_SPEED: 1.15,
    // how fast the power meter sweeps, full sweeps/sec
    CAST_SECONDS: 0.55,
    // flight time of the cast arc
    // Line control
    SINK_SPEED: 330,
    // hook descent, units/sec
    DEPTH_SPEED: 280,
    // vertical steering, units/sec
    REEL_SPEED: 210,
    // horizontal steering (reeling the lure in/out), units/sec
    DEFAULT_DEPTH: 430,
    // Attraction
    BITE_RADIUS: 118,
    // how close a creature must be to notice the lure
    STRIKE_DISTANCE: 34,
    // how close it must get before it can actually bite
    INTEREST_DELAY: 0.55,
    // seconds of interest before it may commit
    REACT_WINDOW: 1.15,
    // seconds to strike once something bites
    NIGHT_BITE_BONUS: 0.12,
    // nocturnal feeding: a small flat bump to bite-commit
    // chance during the night band — deliberately small,
    // a nice-to-notice edge rather than a required strategy
    // Jigging — the lure twitch that pulls fish in (and can spook them)
    JIG_RADIUS: 230,
    JIG_COOLDOWN: 0.45,
    JIG_SPOOK_CHANCE: 0.28,
    // chance an already-interested fish bolts if you over-jig
    SPOOK_SECONDS: 2.2,
    // The Phantom — a rare, oversized, uncatchable shadow. Pure atmosphere: it
    // never bites and never touches the logbook, and flees the instant a jig
    // lands anywhere near it.
    PHANTOM_MIN_GAP: 50,
    // shortest gap between phantom appearances, seconds
    PHANTOM_MAX_GAP: 90,
    // longest gap between phantom appearances, seconds
    PHANTOM_FLEE_RADIUS: 320,
    // jig within this radius and it bolts, no roll involved
    PHANTOM_LIFETIME: 30,
    // seconds alive before a missed phantom despawns
    // Reeling
    REEL_LIFT: 3.4,
    // marker acceleration while held  (terminal ≈ 0.40/s)
    REEL_GRAVITY: 2.6,
    // marker acceleration while released (terminal ≈ 0.31/s)
    // NOTE: no zoneSpeed may approach 0.31 or the zone
    // outruns the marker and the catch becomes impossible.
    REEL_DAMP: 0.86,
    PROGRESS_RATE: 0.38,
    // baseline catch fill/sec — each species scales it by `pull`
    STRAIN_RATE: 0.42,
    // baseline strain fill/sec — each species scales it by `grip`
    STRAIN_RECOVER: 0.3,
    // baseline strain drain/sec — divided by `grip`
    COMBO_STEP: 0.5,
    // each consecutive landing adds this to the multiplier
    COMBO_MAX: 4,
    CLEAN_CATCH_MULT: 1.3,
    // reward for landing a fish without the line ever straining
    BANNER_SECONDS: 1.9,
    MIN_TOUCH_PX: 48,
    // Apple asks 44, Android 48 — take the larger
    CHALLENGE_REWARD: 40,
    // coins paid the instant a session challenge completes
    CHANNEL_COST: 400,
    // one-time shop unlock price for the Deep Channel
    // Blind fishing: creatures under the surface are not drawn. All you get is the
    // disturbance they make when your lure interests them — you find out what you
    // hooked only once you start pulling it up. Set false to see the whole lake.
    HIDE_FISH: true,
    GOLDEN_CHANCE: 0.035,
    // odds any non-junk spawn rolls golden
    GOLDEN_MULT: 2.2
    // points multiplier for a golden catch
  };
  var SPECIES = [
    {
      id: "sardine",
      name: "Glass Sardine",
      shape: "fish",
      rarity: 26,
      weight: [0.05, 0.25],
      ptsPerKg: 60,
      length: 44,
      color: "#d8e6f2",
      accent: "#9ab5cc",
      speed: 64,
      depth: [300, 390],
      range: [0.25, 1],
      bitePower: 0.9,
      zoneWidth: 0.44,
      zoneSpeed: 0.07,
      pull: 1.9,
      grip: 0.45,
      lungeEvery: 999,
      trait: "none",
      tier: "Easy",
      junk: false,
      points: 0
    },
    {
      id: "jelly",
      name: "Moon Jellyfish",
      shape: "jelly",
      rarity: 12,
      weight: [0.3, 1.6],
      ptsPerKg: 18,
      length: 50,
      color: "#bfd8ff",
      accent: "#8ab4ee",
      speed: 22,
      depth: [320, 560],
      range: [0.26, 1],
      bitePower: 0.92,
      zoneWidth: 0.42,
      zoneSpeed: 0.075,
      pull: 1.75,
      grip: 0.5,
      lungeEvery: 999,
      trait: "none",
      tier: "Easy",
      junk: false,
      points: 0
    },
    {
      id: "crab",
      name: "Snapping Crab",
      shape: "crab",
      rarity: 10,
      weight: [0.4, 2.6],
      ptsPerKg: 14,
      length: 52,
      color: "#e2664a",
      accent: "#a83a26",
      speed: 26,
      depth: [672, 690],
      range: [0.2, 1],
      bitePower: 0.85,
      zoneWidth: 0.37,
      zoneSpeed: 0.1,
      pull: 1.5,
      grip: 0.65,
      lungeEvery: 4.5,
      trait: "pinch",
      tier: "Easy",
      junk: false,
      points: 0
    },
    {
      id: "clown",
      name: "Coral Clownfish",
      shape: "fish",
      rarity: 14,
      weight: [0.15, 0.9],
      ptsPerKg: 55,
      length: 54,
      color: "#ff9438",
      accent: "#fff2e0",
      speed: 76,
      depth: [330, 450],
      range: [0.28, 0.95],
      bitePower: 0.75,
      zoneWidth: 0.32,
      zoneSpeed: 0.135,
      pull: 1.25,
      grip: 0.82,
      lungeEvery: 3.8,
      trait: "none",
      tier: "Fair",
      junk: false,
      points: 0
    },
    {
      id: "trout",
      name: "Rainbow Trout",
      shape: "fish",
      rarity: 11,
      weight: [0.8, 5],
      ptsPerKg: 16,
      length: 66,
      color: "#8fd0c8",
      accent: "#d76a8a",
      speed: 88,
      depth: [340, 500],
      range: [0.28, 1],
      bitePower: 0.7,
      zoneWidth: 0.29,
      zoneSpeed: 0.15,
      pull: 1.12,
      grip: 0.9,
      lungeEvery: 3.4,
      trait: "none",
      tier: "Fair",
      junk: false,
      points: 0
    },
    {
      id: "puffer",
      name: "Spiny Pufferfish",
      shape: "puffer",
      rarity: 9,
      weight: [0.9, 4.2],
      ptsPerKg: 22,
      length: 60,
      color: "#f2d06b",
      accent: "#8a6c1f",
      speed: 44,
      depth: [400, 540],
      range: [0.32, 1],
      bitePower: 0.62,
      zoneWidth: 0.26,
      zoneSpeed: 0.165,
      pull: 1,
      grip: 1,
      lungeEvery: 3,
      trait: "inflate",
      tier: "Tricky",
      junk: false,
      points: 0
    },
    {
      id: "squid",
      name: "Ink Squid",
      shape: "squid",
      rarity: 7,
      weight: [1.5, 9],
      ptsPerKg: 15,
      length: 70,
      color: "#b675d6",
      accent: "#5d2f7a",
      speed: 70,
      depth: [470, 620],
      range: [0.4, 1],
      bitePower: 0.52,
      zoneWidth: 0.225,
      zoneSpeed: 0.2,
      pull: 0.85,
      grip: 1.1,
      lungeEvery: 2.4,
      trait: "ink",
      tier: "Tough",
      junk: false,
      points: 0
    },
    {
      id: "reefshark",
      name: "Reef Shark",
      shape: "shark",
      rarity: 5,
      weight: [12, 45],
      ptsPerKg: 4.6,
      length: 118,
      color: "#8a9bab",
      accent: "#4a5866",
      speed: 112,
      depth: [420, 620],
      range: [0.46, 1],
      bitePower: 0.46,
      zoneWidth: 0.21,
      zoneSpeed: 0.205,
      pull: 0.8,
      grip: 1.12,
      lungeEvery: 2.3,
      trait: "lunge",
      tier: "Tough",
      junk: false,
      points: 0
    },
    {
      id: "marlin",
      name: "Blue Marlin",
      shape: "marlin",
      rarity: 4,
      weight: [35, 120],
      ptsPerKg: 2.4,
      length: 118,
      color: "#4d8fd6",
      accent: "#123b6b",
      speed: 132,
      depth: [430, 610],
      range: [0.58, 1],
      bitePower: 0.4,
      zoneWidth: 0.2,
      zoneSpeed: 0.21,
      pull: 0.78,
      grip: 1.12,
      lungeEvery: 2.3,
      trait: "lunge",
      tier: "Brutal",
      junk: false,
      points: 0
    },
    {
      id: "ray",
      name: "Manta Ray",
      shape: "ray",
      rarity: 3,
      weight: [60, 220],
      ptsPerKg: 1.6,
      length: 134,
      color: "#3f4f6b",
      accent: "#e6eef8",
      speed: 74,
      depth: [500, 670],
      range: [0.5, 1],
      bitePower: 0.42,
      zoneWidth: 0.195,
      zoneSpeed: 0.215,
      pull: 0.74,
      grip: 1.14,
      lungeEvery: 2.2,
      trait: "glide",
      tier: "Brutal",
      junk: false,
      points: 0
    },
    {
      id: "angler",
      name: "Lantern Angler",
      shape: "angler",
      rarity: 2.5,
      weight: [6, 26],
      ptsPerKg: 16,
      length: 96,
      color: "#3f5b6b",
      accent: "#a8f0d8",
      speed: 38,
      depth: [600, 690],
      range: [0.62, 1],
      bitePower: 0.34,
      zoneWidth: 0.19,
      zoneSpeed: 0.22,
      pull: 0.72,
      grip: 1.16,
      lungeEvery: 2.2,
      trait: "dark",
      tier: "Brutal",
      junk: false,
      points: 0
    },
    {
      id: "hammer",
      name: "Hammerhead Shark",
      shape: "shark",
      rarity: 2.5,
      weight: [80, 260],
      ptsPerKg: 1.9,
      length: 146,
      color: "#7d8fa0",
      accent: "#39434f",
      speed: 124,
      depth: [470, 660],
      range: [0.58, 1],
      bitePower: 0.34,
      zoneWidth: 0.19,
      zoneSpeed: 0.218,
      pull: 0.72,
      grip: 1.16,
      lungeEvery: 2.1,
      trait: "lunge",
      tier: "Brutal",
      junk: false,
      points: 0
    },
    {
      id: "white",
      name: "Great White Shark",
      shape: "shark",
      rarity: 1,
      weight: [300, 900],
      ptsPerKg: 1.15,
      length: 168,
      color: "#9aa7b3",
      accent: "#2f3944",
      speed: 138,
      depth: [500, 680],
      range: [0.66, 1],
      bitePower: 0.26,
      zoneWidth: 0.175,
      zoneSpeed: 0.225,
      pull: 0.64,
      grip: 1.2,
      lungeEvery: 1.9,
      trait: "lunge",
      tier: "Monstrous",
      junk: false,
      points: 0
    },
    // The Deep Channel — a locked pocket of deep, far water past the White Shark's
    // range. Invisible to pickSpecies() until state.unlocks.channel is bought in the
    // shop (see spawn.ts's pickSpecies()); a one-time reveal, not a consumable.
    {
      id: "lantern_ghost",
      name: "Ghost Lanternfish",
      shape: "fish",
      rarity: 4,
      weight: [4, 18],
      ptsPerKg: 20,
      length: 70,
      color: "#3fe0d0",
      accent: "#0d5c56",
      speed: 50,
      depth: [660, 690],
      range: [0.9, 1],
      bitePower: 0.55,
      zoneWidth: 0.22,
      zoneSpeed: 0.19,
      pull: 0.85,
      grip: 1.05,
      lungeEvery: 2.6,
      trait: "none",
      tier: "Abyssal",
      junk: false,
      locked: true,
      points: 0
    },
    {
      id: "channel_squid",
      name: "Channel Squid",
      shape: "squid",
      rarity: 3,
      weight: [10, 40],
      ptsPerKg: 12,
      length: 80,
      color: "#8f4dff",
      accent: "#3a1a66",
      speed: 60,
      depth: [665, 695],
      range: [0.91, 1],
      bitePower: 0.45,
      zoneWidth: 0.2,
      zoneSpeed: 0.21,
      pull: 0.78,
      grip: 1.12,
      lungeEvery: 2.3,
      trait: "ink",
      tier: "Abyssal",
      junk: false,
      locked: true,
      points: 0
    },
    {
      id: "void_ray",
      name: "Void Ray",
      shape: "ray",
      rarity: 2,
      weight: [70, 240],
      ptsPerKg: 1.8,
      length: 140,
      color: "#4a2f7a",
      accent: "#c9a6ff",
      speed: 70,
      depth: [670, 700],
      range: [0.92, 1],
      bitePower: 0.38,
      zoneWidth: 0.185,
      zoneSpeed: 0.222,
      pull: 0.7,
      grip: 1.18,
      lungeEvery: 2.1,
      trait: "glide",
      tier: "Abyssal",
      junk: false,
      locked: true,
      points: 0
    },
    {
      id: "abyssal_leviathan",
      name: "Abyssal Leviathan",
      shape: "shark",
      rarity: 0.8,
      weight: [350, 1e3],
      ptsPerKg: 1.1,
      length: 180,
      color: "#2a2f45",
      accent: "#7a3cff",
      speed: 130,
      depth: [680, 705],
      range: [0.95, 1],
      bitePower: 0.22,
      zoneWidth: 0.165,
      zoneSpeed: 0.23,
      pull: 0.6,
      grip: 1.22,
      lungeEvery: 1.8,
      trait: "lunge",
      tier: "Abyssal",
      junk: false,
      locked: true,
      points: 0
    },
    // Junk comes up almost instantly — the punishment is the wasted cast, not the fight.
    {
      id: "boot",
      name: "Old Boot",
      shape: "boot",
      rarity: 8,
      weight: [0.6, 1.8],
      ptsPerKg: 0,
      length: 58,
      color: "#6b5a4a",
      accent: "#3b2f24",
      speed: 12,
      depth: [520, 690],
      range: [0.2, 0.85],
      bitePower: 0.98,
      zoneWidth: 0.48,
      zoneSpeed: 0.05,
      pull: 2.2,
      grip: 0.3,
      lungeEvery: 999,
      trait: "none",
      tier: "Easy",
      junk: true,
      points: 0
    },
    {
      id: "can",
      name: "Rusty Can",
      shape: "can",
      rarity: 9,
      weight: [0.2, 0.7],
      ptsPerKg: 0,
      length: 42,
      color: "#9aa3a8",
      accent: "#5c6468",
      speed: 10,
      depth: [430, 690],
      range: [0.2, 0.9],
      bitePower: 0.98,
      zoneWidth: 0.48,
      zoneSpeed: 0.05,
      pull: 2.2,
      grip: 0.3,
      lungeEvery: 999,
      trait: "none",
      tier: "Easy",
      junk: true,
      points: 0
    }
  ];
  var PHANTOM = {
    id: "phantom",
    shape: "shark",
    length: 300,
    color: "#5c6a78",
    accent: "#232b33",
    speed: 92,
    range: [0, 1],
    depth: [380, 630]
  };
  var WEIGHT_BIAS = 1.7;
  function rollWeight(s) {
    const kg = s.weight[0] + (s.weight[1] - s.weight[0]) * Math.pow(rng(), WEIGHT_BIAS);
    return Math.round(kg * 100) / 100;
  }
  function rollGoldenWeight(s) {
    const kg = s.weight[1] - (s.weight[1] - s.weight[0]) * Math.pow(rng(), WEIGHT_BIAS);
    return Math.round(kg * 100) / 100;
  }
  var sizeFactor = (f) => (
    // 0 = lightest of its kind, 1 = heaviest
    clampFactor((f.kg - f.species.weight[0]) / (f.species.weight[1] - f.species.weight[0] || 1))
  );
  function clampFactor(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  var pointsFor = (f) => f.species.junk ? 0 : Math.max(1, Math.round(f.kg * f.species.ptsPerKg));
  function fmtWhen(ts) {
    const mins = Math.max(0, Math.floor((Date.now() - ts) / 6e4));
    if (mins < 1) return "just now";
    if (mins < 60) return mins + " min ago";
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + (hrs === 1 ? " hour ago" : " hours ago");
    const days = Math.floor(hrs / 24);
    return days + (days === 1 ? " day ago" : " days ago");
  }
  var fmtKg = (kg) => kg >= 100 ? kg.toFixed(0) + " kg" : kg >= 10 ? kg.toFixed(1) + " kg" : kg.toFixed(2) + " kg";
  for (const sp of SPECIES) {
    sp.points = sp.junk ? 0 : Math.max(1, Math.round((sp.weight[0] + sp.weight[1]) / 2 * sp.ptsPerKg));
  }
  var UPGRADE_COSTS = [120, 260, 540, 1100];
  var UPGRADES = [
    {
      id: "hook",
      name: "Barbed Hook",
      icon: "hook",
      blurb: "Widens the green zone.",
      detail: (lv) => "+" + lv * 9 + "% target zone"
    },
    {
      id: "line",
      name: "Braided Line",
      icon: "line",
      blurb: "Line takes longer to snap.",
      detail: (lv) => "-" + Math.round((1 - Math.pow(0.87, lv)) * 100) + "% strain"
    },
    {
      id: "reel",
      name: "Geared Reel",
      icon: "reel",
      blurb: "Fills the CATCH bar faster.",
      detail: (lv) => "+" + lv * 13 + "% reel speed"
    },
    {
      id: "lure",
      name: "Glow Lure",
      icon: "lure",
      blurb: "Noticed from further away.",
      detail: (lv) => "+" + lv * 16 + "% attract range"
    },
    {
      id: "nerve",
      name: "Steady Hands",
      icon: "nerve",
      blurb: "More time to set the hook.",
      detail: (lv) => "+" + (lv * 0.18).toFixed(2) + "s to strike"
    },
    {
      id: "bait",
      name: "Live Bait",
      icon: "bait",
      blurb: "Wary catches bite more often.",
      detail: (lv) => "+" + lv * 7 + "% bite chance"
    }
  ];
  var MAX_LEVEL = UPGRADE_COSTS.length;
  var SKILL_COSTS = [300, 700, 1400];
  var SKILL_MAX_LEVEL = SKILL_COSTS.length;
  var SKILLS = [
    {
      id: "chum",
      name: "Chum Slick",
      icon: "chum",
      blurb: "Chums the water by itself.",
      detail: (lv) => "auto-chum every " + CHUM_EVERY[lv - 1] + "s",
      help: "Your lure releases chum on its own timer while it sits in the water \u2014 everything within a wide radius turns and comes, and nothing is spooked by it."
    },
    {
      id: "trophy",
      name: "Trophy Sense",
      icon: "trophy",
      blurb: "You hook the heavier ones.",
      detail: (lv) => "+" + Math.round(lv * 12) + "% toward its top weight",
      help: "Whatever takes your lure comes in heavier than it otherwise would, pulled part of the way toward the top of its species range. More points, and a harder fight for them."
    },
    {
      id: "grip",
      name: "Iron Grip",
      icon: "grip",
      blurb: "Catches a line about to snap.",
      detail: (lv) => lv + " save" + (lv > 1 ? "s" : "") + " per round",
      help: "When STRAIN would break your line, it is caught instead \u2014 strain drops back and holds for a moment. Once per level, per round."
    },
    {
      id: "haul",
      name: "Power Haul",
      icon: "haul",
      blurb: "A clean run speeds you up.",
      detail: (lv) => "up to +" + Math.round(lv * 15) + "% reel speed",
      help: "The longer you hold the marker inside the green zone without slipping out, the faster the CATCH bar fills. Leave the zone and the momentum is lost."
    }
  ];
  var CHUM_RADIUS = 520;
  var CHUM_EVERY = [13, 9, 6];
  var GRIP_SECONDS = 2;
  var GRIP_RESET = 0.55;
  var HAUL_RAMP = 2.5;
  var TURN_RATE_SPOOKED = 3.4;
  var TURN_RATE_INTERESTED = 2.6;
  var TURN_RATE_ROAM = 2.2;
  var PITCH_SPOOKED = 0.8;
  var PITCH_INTERESTED = 1.05;
  var PITCH_ROAM = 0.45;
  var PITCH_CRAB = 0.06;
  var PITCH_JELLY = 0.9;
  var IDLE_DART_CHANCE = 0.18;
  var IDLE_DART_BURST_MIN = 0.8;
  var IDLE_DART_BURST_MAX = 1.6;
  var LUNGE_ZONE_JUMP = 0.18;
  var LUNGE_ZONE_SPEED_MULT = 1.35;
  var LUNGE_T_LUNGE = 0.9;
  var INFLATE_ZONE_WIDTH_MULT = 1.7;
  var LUNGE_T_INFLATE = 0.8;
  var INK_ZONE_SPEED_MULT = 1.2;
  var LUNGE_T_INK = 1;
  var DARK_ZONE_WIDTH_MULT = 0.8;
  var DARK_ZONE_SPEED_MULT = 1.2;
  var LUNGE_T_DARK = 1.1;
  var PINCH_STRAIN_ADD = 0.16;
  var LUNGE_T_PINCH = 0.4;
  var THRASH_ZONE_JUMP = 0.12;
  var THRASH_ZONE_SPEED_MULT = 1.4;
  var LUNGE_T_THRASH = 0.6;
  var GLIDE_ZONE_SPEED_MULT = 1.45;
  var LUNGE_T_GLIDE = 1.3;
  var LUNGE_T_DEFAULT = 0.35;
  var CRAB_DRIVE_BASE = 0.9;
  var CRAB_DRIVE_AMP = 0.5;
  var CRAB_DRIVE_FREQ = 1.6;
  var SQUID_DRIVE_BASE = 0.45;
  var SQUID_JET_MULT = 1.6;
  var JELLY_DRIVE_BASE = 0.35;
  var JELLY_DRIVE_AMP = 1.3;
  var JELLY_DRIVE_FREQ = 1.3;
  var RAY_DRIVE_BASE = 0.75;
  var RAY_DRIVE_AMP = 0.6;
  var RAY_DRIVE_FREQ = 0.9;
  var SHARK_DRIVE_BASE = 0.95;
  var SHARK_DRIVE_AMP = 0.08;
  var CRAB_DANCE_CHANCE = 0.06;
  var CRAB_DANCE_DURATION = 0.6;
  var CRAB_DANCE_AMP = 5;
  var CRAB_DANCE_FREQ = 10;
  var PUFFER_IDLE_PUFF_AMP = 0.14;
  var PUFFER_IDLE_PUFF_FREQ = 1.1;
  var JELLY_IDLE_SPIN_RATE = 0.35;
  var SPOOK_FLINCH_DURATION = 0.22;
  var SPOOK_FLINCH_SCALE = 0.22;
  var REEL_WRIGGLE_BODY_BASE = 11;
  var REEL_WRIGGLE_BODY_STRAIN_MULT = 15;
  var REEL_WRIGGLE_FIN_BASE = 15;
  var REEL_WRIGGLE_FIN_STRAIN_MULT = 18;
  var BITE_WRIGGLE_BODY_RATE = 14;
  var BITE_WRIGGLE_FIN_RATE = 18;
  var COMBO_POP_SCALE = 1.55;
  var COMBO_POP_DURATION = 0.35;
  var COIN_FLY_DURATION = 0.9;
  var COIN_FLY_COUNT = 6;
  var SHOP_SEL_GLOW_MIN = 6;
  var SHOP_SEL_GLOW_RANGE = 10;
  var SHOP_SEL_PULSE_SPEED = 5.5;
  var TITLE_ENTER_DURATION = 0.5;
  var TITLE_DROP_PX = 26;
  var SHAKE_LUNGE_MAG = 6;
  var SHAKE_DECAY = 30;
  var ROD_BEND_BASE = 0.35;
  var ROD_BEND_MAX_ANGLE = 0.11;
  var ROD_BEND_STRETCH = 0.05;
  var ROD_BEND_EASE = 5;
  var LINE_VIBE_STRAIN_START = 0.35;
  var LINE_VIBE_MAX_AMP = 3.2;
  var LINE_VIBE_FREQ = 42;
  var LINE_VIBE_SEGMENTS = 22;
  var ACHIEVEMENTS = [
    {
      id: "first",
      name: "First Blood",
      desc: "Land your first catch.",
      test: (s) => s.catches >= 1
    },
    {
      id: "two_five",
      name: "Making a Living",
      desc: "Land 25 catches.",
      test: (s) => s.catches >= 25
    },
    {
      id: "hundred",
      name: "Old Salt",
      desc: "Land 100 catches.",
      test: (s) => s.catches >= 100
    },
    {
      id: "collect",
      name: "Collector",
      desc: "Catch one of every creature.",
      test: (s) => SPECIES.filter((sp) => !sp.junk).every((sp) => (s.species[sp.id]?.count ?? 0) > 0)
    },
    {
      id: "sharks",
      name: "Shark Week",
      desc: "Land all three sharks.",
      test: (s) => ["reefshark", "hammer", "white"].every((id) => (s.species[id]?.count ?? 0) > 0)
    },
    {
      id: "trophy",
      name: "Trophy Hunter",
      desc: "Land one near the top of its range.",
      test: (s) => s.trophies >= 1
    },
    {
      id: "monster",
      name: "Bigger Boat",
      desc: "Land a Great White Shark.",
      test: (s) => (s.species.white?.count ?? 0) > 0
    },
    {
      id: "heavy",
      name: "Heavyweight",
      desc: "Land something over 100 kg.",
      test: (s) => s.heaviest >= 100
    },
    {
      id: "quarter",
      name: "Good Day Out",
      desc: "Score 500 in a single round.",
      test: (s) => s.bestRound >= 500
    },
    {
      id: "payday",
      name: "Payday",
      desc: "Score 1500 in a single round.",
      test: (s) => s.bestRound >= 1500
    },
    {
      id: "combo",
      name: "On a Roll",
      desc: "Reach a x4 combo.",
      test: (s) => s.bestCombo >= 4
    },
    {
      id: "junk",
      name: "Rag and Bone",
      desc: "Haul up 10 pieces of junk.",
      test: (s) => s.junk >= 10
    },
    {
      id: "snapped",
      name: "That's Fishing",
      desc: "Lose 10 catches.",
      test: (s) => s.lost >= 10
    },
    {
      id: "tonne",
      name: "A Tonne of Fish",
      desc: "Land 1000 kg all told.",
      test: (s) => s.totalKg >= 1e3
    },
    {
      id: "geared",
      name: "Well Equipped",
      desc: "Max out any piece of gear.",
      test: () => UPGRADES.some((u) => liveUpgradeLevel(u.id) >= MAX_LEVEL)
    },
    {
      id: "tooled",
      name: "Tooled Up",
      desc: "Own all four skills.",
      test: () => SKILLS.every((k) => liveSkillLevel(k.id) > 0)
    },
    {
      id: "cleanhand",
      name: "Clean Hands",
      desc: "Land 15 catches without the line ever straining.",
      test: (s) => s.cleanCatches >= 15
    },
    {
      id: "goldrush",
      name: "Gold Rush",
      desc: "Land a golden catch.",
      test: (s) => s.goldenCatches >= 1
    },
    {
      id: "midas",
      name: "Midas Touch",
      desc: "Land 10 golden catches.",
      test: (s) => s.goldenCatches >= 10
    },
    {
      id: "surgeon",
      name: "Surgeon's Hands",
      desc: "Land 50 catches without the line ever straining.",
      test: (s) => s.cleanCatches >= 50
    },
    {
      id: "abyss",
      name: "Into the Abyss",
      desc: "Catch all four creatures of the Deep Channel.",
      test: (s) => ["lantern_ghost", "channel_squid", "void_ray", "abyssal_leviathan"].every((id) => (s.species[id]?.count ?? 0) > 0)
    },
    {
      id: "highroller",
      name: "High Roller",
      desc: "Land a single catch worth 500 points or more.",
      test: (s) => s.bestCatchPoints >= 500
    },
    {
      id: "marathon",
      name: "Marathon",
      desc: "Survive a fight lasting 15 seconds or more.",
      test: (s) => s.longestFight >= 15
    },
    {
      id: "ghoststory",
      name: "Ghost Story",
      desc: "Spook the Phantom 5 times.",
      test: (s) => s.phantomsSpooked >= 5
    },
    {
      id: "overachiever",
      name: "Overachiever",
      desc: "Complete 10 session challenges.",
      test: (s) => s.challengesCompleted >= 10
    }
  ];
  var liveUpgradeLevel = () => 0;
  var liveSkillLevel = () => 0;
  function provideLiveLevelLookups(upgradeLevel, skillLevel2) {
    liveUpgradeLevel = upgradeLevel;
    liveSkillLevel = skillLevel2;
  }
  function blankStats() {
    return {
      rounds: 0,
      catches: 0,
      lost: 0,
      junk: 0,
      trophies: 0,
      cleanCatches: 0,
      totalKg: 0,
      totalPoints: 0,
      bestRound: 0,
      bestCombo: 0,
      heaviest: 0,
      heaviestName: "",
      goldenCatches: 0,
      bestCatchPoints: 0,
      bestCatchName: "",
      longestFight: 0,
      longestFightName: "",
      fastestClean: 0,
      fastestCleanName: "",
      phantomsSpooked: 0,
      challengesCompleted: 0,
      species: {}
      // id -> { count, heaviest, kg }
    };
  }
  var TOUGH_OR_HARDER = ["Tough", "Brutal", "Monstrous"];
  var CHALLENGES = [
    {
      id: "catches3",
      text: "Land 3 catches",
      target: 3,
      test: (s) => s.catches >= 3
    },
    {
      id: "score150",
      text: "Score 150 points this session",
      target: 150,
      test: (s) => s.points >= 150
    },
    {
      id: "tough",
      text: "Land a Tough-tier fish or harder",
      target: 1,
      test: (s) => TOUGH_OR_HARDER.some((t) => (s.tierCatches[t] || 0) > 0)
    },
    {
      id: "variety2",
      text: "Catch 2 different species",
      target: 2,
      test: (s) => Object.keys(s.speciesSeen).length >= 2
    },
    {
      id: "heavy10",
      text: "Land a fish over 10 kg",
      target: 10,
      test: (s) => s.heaviest >= 10
    },
    {
      id: "rounds2",
      text: "Play 2 full rounds",
      target: 2,
      test: (s) => s.rounds >= 2
    }
  ];
  var STAR_COUNT = 46;
  var STAR_MIN_R = 0.6;
  var STAR_MAX_R = 1.7;
  var STAR_TWINKLE_SPEED = 1.6;
  var STAR_TWINKLE_DEPTH = 0.6;
  var CLOUD_COUNT = 3;
  var CLOUD_SPEED_MIN = 5;
  var CLOUD_SPEED_MAX = 11;
  var CLOUD_Y_MIN = 36;
  var CLOUD_Y_MAX = 132;
  var CLOUD_SCALE_MIN = 0.8;
  var CLOUD_SCALE_MAX = 1.6;
  var CLOUD_ALPHA = 0.3;
  var CLOUD_TINT_MIX = 0.6;
  var CAUSTIC_COUNT = 10;
  var CAUSTIC_SPEED = 18;
  var CAUSTIC_ALPHA = 0.16;
  var CAUSTIC_NIGHT_DIM = 0.85;
  var CAUSTIC_FLICKER_SPEED = 2.2;
  var RIPPLE_RING_COUNT = 2;
  var RIPPLE_GAP = 9;
  var RIPPLE_START_R = 5;
  var RIPPLE_EXPAND_SPEED = 42;
  var RIPPLE_LIFE = 0.85;

  // src/state.ts
  initSeed(CONFIG.SEED);
  var PROMPTS = {
    ready: "Press SPACE or tap to start fishing",
    aiming: "HOLD to charge your cast \u2014 RELEASE to send it",
    casting: "Casting\u2026",
    sinking: "Line is sinking\u2026",
    waiting: "\u25C0 \u25B6 reel  \xB7  \u25B2 \u25BC depth  \xB7  TAP to jig the lure and pull fish in",
    biting: "STRIKE NOW!",
    reeling: "HOLD to pull up, RELEASE to let out \u2014 keep the marker on your catch",
    resolving: "",
    paused: "Paused \u2014 click back in to keep fishing",
    shop: "\u25C0 \u25B6 \u25B2 \u25BC choose  \xB7  SPACE buys  \xB7  pick GO FISHING to start",
    over: "SPACE / tap to see the shop"
  };
  var state = {
    phase: "ready",
    prevPhase: "ready",
    time: 0,
    // seconds since boot, drives ambient animation
    fish: [],
    hook: {
      x: 640,
      y: CONFIG.WATER_TOP,
      targetX: 640,
      targetY: CONFIG.DEFAULT_DEPTH,
      fromX: CONFIG.ROD_X,
      fish: null,
      castT: 0,
      jigT: 0,
      cooldown: 0
    },
    cast: { power: 0, dir: 1 },
    reel: null,
    bite: { timer: 0 },
    banner: null,
    // { title, sub, species, landed, t }
    round: {
      timeLeft: CONFIG.ROUND_SECONDS,
      score: 0,
      catches: [],
      endPending: false,
      started: false,
      combo: 0
    },
    skills: {},
    // permanent levels, bought in the shop
    skillUses: {},
    // (retired: skills are passive; kept blank for old saves)
    effects: { grip: 0, saves: 0, chumIn: 0 },
    // live passive-skill state
    skillFlash: {},
    // id -> seconds of "just fired" highlight
    best: 0,
    heaviest: 0,
    heaviestName: "",
    coins: 0,
    upgrades: {},
    unlocks: { channel: false },
    // one-time shop unlocks, e.g. the Deep Channel
    earned: 0,
    // coins banked by the round just finished
    shopSel: 0,
    newRecord: false,
    helpOpen: false,
    // H overlay — freezes the round while it is up
    logOpen: false,
    // L overlay — the logbook, also freezes the round
    logTab: "creatures",
    // which logbook tab is showing — resets on every open
    stats: blankStats(),
    // lifetime record of everything landed
    achieved: {},
    // achievement id -> true
    unlockQueue: [],
    // achievements waiting to be toasted
    // This sitting: reset every time the page loads, counted against the lifetime
    // record so you can see what today added.
    session: {
      n: 1,
      started: Date.now(),
      lastPlayed: 0,
      rounds: 0,
      catches: 0,
      points: 0,
      kg: 0,
      heaviest: 0,
      // heaviest single catch landed this session
      tierCatches: {},
      // tier name -> count landed this session
      speciesSeen: {},
      // species id -> true, landed this session
      challenges: []
      // two picked at boot by pickSessionChallenges()
    },
    particles: [],
    popups: [],
    pulses: [],
    // jig rings
    ink: 0,
    // screen-darkening from a squid, 0..1
    scenery: [],
    // lakebed plants and rocks, placed once at boot
    needsRotate: false,
    // portrait: the game is unplayable, ask for a turn
    phantomIn: rand(CONFIG.PHANTOM_MIN_GAP, CONFIG.PHANTOM_MAX_GAP),
    // seconds to the next Phantom
    titleEnterT: 0,
    // plays the title's fade/drop-in once, right from boot
    coinFlyT: 999,
    // high so no fly/count-up renders before the first game-over
    comboPopT: 999,
    // high so the combo readout renders flat until the first pop
    shakeMag: 0,
    // camera-shake offset, virtual px — decays every frame
    rodBend: 0
    // eased 0..1 rod-bend amount, see update.ts's updateRig()
  };
  function setPhase(next) {
    if (state.phase === next) return;
    state.prevPhase = state.phase;
    state.phase = next;
    if (next === "ready") state.titleEnterT = 0;
    if (next === "over") state.coinFlyT = 0;
  }
  var comboMult = () => Math.min(CONFIG.COMBO_MAX, 1 + state.round.combo * CONFIG.COMBO_STEP);
  var dayFrac = () => state.time / CONFIG.DAY_SECONDS % 1;
  var isNight = () => {
    const t = dayFrac();
    return t > 0.55 && t < 0.95;
  };

  // src/scenery.ts
  var SCENERY = {
    weedA: { w: 64, h: 64, src: "seaweed_green_a", layers: [
      ["#27AE60", "M50.6 64 L45.3 64 Q46.6 56 42.95 48.9 37.55 38.2 42.75 26.4 43.45 24.85 45 24.3 46.4 23.75 47.9 24.3 L46.25 28.55 Q42.25 40.25 47.2 51.6 49.95 57.95 50.6 64 M32 64 L26.2 64 Q24.35 52.65 29.25 40.65 34.2 28.5 30.2 15.95 L29.4 13.65 Q28.75 11.85 29.3 10.05 29.9 8.2 31.4 7.4 L33 7 Q38.4 24.25 32.7 36.25 27.3 47.7 30.95 60.85 L31.75 63.3 32 64 M19.4 64 Q21.25 54.35 16.35 44.1 11.4 33.8 15.4 23.1 L18.2 16.2 Q19.15 16.9 19.6 18.05 20.15 19.55 19.5 21.1 L18.7 23.1 Q14.7 33.8 19.65 44.1 24.55 54.35 22.7 64 L19.4 64"],
      ["#2CC66D", "M19.4 64 L12 64 12.25 63.4 13.15 61.35 Q17.35 50.1 12.4 40.35 6.95 29.65 12.2 17.85 12.9 16.3 14.45 15.75 L17.5 15.8 18.2 16.2 15.4 23.1 Q11.4 33.8 16.35 44.1 21.25 54.35 19.4 64 M47.9 24.3 L48.05 24.35 Q49.55 25.05 50.15 26.6 50.7 28.1 50.05 29.65 L49.25 31.6 Q45.25 42.3 50.2 52.65 52.95 58.45 53.6 64 L50.6 64 Q49.95 57.95 47.2 51.6 42.25 40.25 46.25 28.55 L47.9 24.3 M33 7 Q33.75 7 34.45 7.35 36 8 36.7 9.8 41.95 23.7 36.5 36.25 31.55 47.7 35.75 60.85 L36.65 63.3 36.9 64 32 64 31.75 63.3 30.95 60.85 Q27.3 47.7 32.7 36.25 38.4 24.25 33 7"]
    ] },
    weedB: { w: 64, h: 64, src: "seaweed_green_c", layers: [
      ["#27AE60", "M39.7 24.5 L43.85 22.45 Q45.2 21.9 46.1 23.1 L46.9 24.5 Q52.9 35.8 45.7 47.5 L45.7 47.65 Q40.45 55.65 44.15 64 L40.1 64 Q35.4 52.95 40.25 42.35 40.25 42.25 40.1 42.45 44.1 33.15 39.7 24.5 M24.95 39.1 Q20.55 47.75 24.55 57.05 L24.4 56.95 Q26 60.45 26.55 63.95 L20 63.95 18.95 62.25 18.95 62.1 Q11.75 50.4 17.75 39.1 L18.55 37.7 Q19.45 36.5 20.8 37.05 L24.95 39.1"],
      ["#2CC66D", "M24.95 39.1 L26.85 40 Q28.1 40.65 27.4 42.35 23.4 50.5 28.8 59.25 L28.65 59.15 Q30.2 61.55 31.15 63.95 L26.55 63.95 Q26 60.45 24.4 56.95 L24.55 57.05 Q20.55 47.75 24.95 39.1 M40.1 64 L33.2 64 Q29.85 54.1 36 44.55 L35.85 44.65 Q41.25 35.9 37.25 27.75 36.55 26.05 37.8 25.4 L39.7 24.5 Q44.1 33.15 40.1 42.45 40.25 42.25 40.25 42.35 35.4 52.95 40.1 64"]
    ] },
    weedC: { w: 64, h: 64, src: "seaweed_green_d", layers: [
      ["#27AE60", "M22.3 31.55 L26 29.5 Q27.2 28.95 28.4 30.15 L29.5 31.55 Q37.9 42.85 33.25 54.55 L33.3 54.7 Q31.3 59.3 32.25 64 L27.7 64 Q24.95 56.6 26.7 49.4 26.65 49.3 26.55 49.5 28.55 40.2 22.3 31.55 M43.3 64 L35.45 64 Q34.45 57 38.3 50.15 L39.15 48.75 Q40.05 47.55 41.4 48.1 L45.5 50.15 Q41.9 56.9 43.3 64"],
      ["#2CC66D", "M43.3 64 Q41.9 56.9 45.5 50.15 L47.35 51.05 Q48.6 51.7 47.85 53.4 45.15 58.6 46.2 64 L43.3 64 M27.7 64 L21.65 64 Q20.3 57.75 22.9 51.6 L22.8 51.7 Q26.3 42.95 20.55 34.8 19.45 33.1 20.55 32.45 L22.3 31.55 Q28.55 40.2 26.55 49.5 26.65 49.3 26.7 49.4 24.95 56.6 27.7 64"]
    ] },
    weedD: { w: 64, h: 64, src: "seaweed_orange_a", layers: [
      ["#EE8E00", "M26.5 50.55 L30.75 36.75 Q30.95 36.05 31.5 35.7 32.05 35.25 32.75 35.3 33.45 35.35 33.95 35.8 34.45 36.25 34.6 36.9 L38.25 54.95 43.7 53.2 45.15 53.3 46.1 54.2 46.15 54.35 Q46.45 55.05 46.2 55.8 L46.1 56.15 43.15 64 26.5 50.55"],
      ["#FF9900", "M26.5 50.55 L43.15 64 21.8 64 17.8 50.5 Q17.55 49.7 17.9 49 L17.95 48.95 Q18.3 48.3 19 48.05 19.75 47.75 20.5 48.05 L26.5 50.55"]
    ] },
    weedE: { w: 64, h: 64, src: "seaweed_pink_b", layers: [
      ["#D58EDE", "M25.4 24.3 Q26.9 23.75 28.3 24.3 29.85 24.85 30.55 26.4 35.75 38.2 30.35 48.9 26.7 56 28 64 L22.7 64 Q23.35 57.95 26.1 51.6 31.05 40.25 27.05 28.55 L25.4 24.3 M41.8 33.5 L43.4 33.9 Q44.9 34.7 45.5 36.55 46.05 38.35 45.4 40.15 L44.6 42.45 Q41.1 53.4 44.45 64 L42.65 64 42.1 62.75 Q36.4 50.75 41.8 33.5"],
      ["#E599EE", "M41.8 33.5 Q36.4 50.75 42.1 62.75 L42.65 64 38.8 64 38.3 62.75 Q32.85 50.2 38.1 36.3 38.8 34.5 40.35 33.85 41.05 33.5 41.8 33.5 M22.7 64 L19.7 64 Q20.35 58.45 23.1 52.65 28.05 42.3 24.05 31.6 L23.25 29.65 Q22.6 28.1 23.15 26.6 23.75 25.05 25.25 24.35 L25.4 24.3 27.05 28.55 Q31.05 40.25 26.1 51.6 23.35 57.95 22.7 64"]
    ] },
    grassA: { w: 64, h: 64, src: "seaweed_grass_a", layers: [
      ["#2CC66D", "M31 54.55 Q32.15 33.85 38.15 13.15 L39.9 7.55 40.3 7.05 Q40.55 6.75 40.85 6.75 L45.6 6.75 Q45.95 6.75 46.15 7.05 L44.4 13.15 Q38.8 34.05 38.95 54.4 39 59.2 39.35 64 L31 64 31 54.55 M31 54.55 L31 64 23.9 64 24.1 59.45 Q24.35 44.85 19.75 29.85 L20.15 29.3 Q20.5 28.75 21.3 28.75 L24.15 28.75 Q24.7 28.75 25.2 29.25 L25.05 29.05 25.8 30 25.9 30.2 Q29.8 42.35 31 54.55 M53.75 36.1 Q50 48.5 50.25 60.65 L50.4 64 44.05 64 Q44.3 50.25 48.75 36.45 L48.85 36.3 49.1 35.85 49.45 35.5 49.35 35.65 Q49.75 35.25 50.2 35.25 L52.6 35.25 Q53.25 35.25 53.55 35.7 L53.75 36.1 M7.35 49.5 L7.6 49.25 Q7.9 48.75 8.55 48.75 L10.95 48.75 11.7 49.05 12.3 49.75 12.4 50 Q14.65 57 15.8 64 L8.6 64 8.85 61.05 Q9.1 55.3 7.35 49.5"]
    ] },
    grassB: { w: 64, h: 64, src: "seaweed_grass_b", layers: [
      ["#27AE60", "M34.2 45.1 Q35.95 37.65 39.2 30.15 L39.5 29.85 39.9 29.7 43.55 29.7 44 29.85 44.25 30.25 44.2 30.75 43.8 31.75 Q38.2 45.45 38.5 58.7 38.5 61.35 38.8 64 L34.2 64 34.2 45.1"],
      ["#2CC66D", "M34.2 45.1 L34.2 64 26.95 64 27.4 56.3 Q27.55 39 20.2 21.2 L19.85 20.4 19.8 19.75 20.15 19.2 20.75 19 25.5 19 26.05 19.2 26.45 19.6 Q32 32.35 34.2 45.1"]
    ] },
    rockA: { w: 64, h: 64, src: "rock_a", layers: [
      ["#BCCBCB", "M50.4 51.35 L56.8 53 Q57.35 53.15 57.8 53.6 L58.35 54.65 58.2 55.75 57.2 58.3 47.2 56.6 47.9 51.75 50.4 51.35 M5.65 54.2 L5.65 53.75 Q5.7 53.05 6.15 52.55 L22.4 34.65 Q22.8 34.2 23.35 34.05 L25.3 40.6 5.65 54.2 M38.75 38.05 L42 38.9 Q42.8 39.1 43.2 39.8 L44.9 42.5 37.65 47.3 38.75 38.05"],
      ["#C5D4D4", "M38.75 38.05 L37.65 47.3 25.3 40.6 23.35 34.05 Q23.9 33.9 24.55 34.05 L38.75 38.05 M47.9 51.75 L47.2 56.6 41.15 55.55 39.55 53.25 47.9 51.75"],
      ["#ACC0C1", "M47.9 51.75 L39.55 53.25 41.15 55.55 47.2 56.6 57.2 58.3 54.95 64 11.1 64 5.9 55 Q5.65 54.6 5.65 54.2 L25.3 40.6 37.65 47.3 44.9 42.5 50.4 51.35 47.9 51.75 M32.25 50.35 L33.95 53.3 36.95 51.6 35.2 48.65 32.25 50.35 M33.3 54.55 L31.45 55.65 32.5 57.55 34.35 56.45 33.3 54.55 M14.45 58.75 L12.7 55.8 9.7 57.5 11.45 60.45 14.45 58.75"],
      ["#A0B3B4", "M14.45 58.75 L11.45 60.45 9.7 57.5 12.7 55.8 14.45 58.75 M32.25 50.35 L35.2 48.65 36.95 51.6 33.95 53.3 32.25 50.35 M33.3 54.55 L34.35 56.45 32.5 57.55 31.45 55.65 33.3 54.55"]
    ] },
    rockB: { w: 64, h: 64, src: "rock_b", layers: [
      ["#C5D4D4", "M27.2 34.75 L27.25 34.7 Q27.55 34.35 28 34.35 L41.65 31.9 42.5 31.95 39.6 39.5 31.5 39.5 27.2 34.75 M10.55 54.95 L11.25 53.15 11.65 52.6 Q11.85 52.35 12.2 52.3 L22.15 48.5 23.85 52.95 10.55 54.95"],
      ["#BCCBCB", "M42.5 31.95 L42.85 32.1 Q43.35 32.45 43.55 33.05 L46.25 42.7 39.6 39.5 42.5 31.95 M49 52.4 L56.5 55.7 57.25 56.3 57.5 57.2 57.5 61.75 39.8 51.75 39.8 48.5 49 52.4 M22.15 48.5 L26.75 35.35 27.2 34.75 31.5 39.5 23.85 52.95 22.15 48.5"],
      ["#ACC0C1", "M46.25 42.7 L49 52.4 39.8 48.5 39.8 51.75 57.5 61.75 57.5 64.2 6.55 64.2 10.55 54.95 23.85 52.95 31.5 39.5 39.6 39.5 46.25 42.7 M29.5 58.45 L33.6 56 31.2 51.9 27.1 54.35 29.5 58.45 M34.65 61.55 L36.55 60.5 35.5 58.65 33.6 59.7 34.65 61.55 M34.45 54.5 L36.15 57.4 39.1 55.7 37.4 52.8 34.45 54.5"],
      ["#A0B3B4", "M34.45 54.5 L37.4 52.8 39.1 55.7 36.15 57.4 34.45 54.5 M34.65 61.55 L33.6 59.7 35.5 58.65 36.55 60.5 34.65 61.55 M29.5 58.45 L27.1 54.35 31.2 51.9 33.6 56 29.5 58.45"]
    ] }
  };
  var ANGLER = {
    grid: 15,
    clipX: 9.2,
    clipY: 5.2,
    // everything below this is the icon's own pier — dropped
    body: "M13.57 0L13.63 0.02C13.7 0.05 13.8 0.11 13.8 0.19L13.8 11.7L13.5 11.7L13.5 0.62C13.34 0.84 12.68 1.5 11.96 2.19L11.6 2.54C11.05 3.07 10.52 3.58 10.2 3.9C10.22 3.96 10.2 4.14 10.2 4.2C10.2 4.46 9.95 4.5 9.69 4.5L8.17 4.5C8.05 4.5 7.92 4.43 7.84 4.34L7.04 3.53L5.1 5.46L5.1 5.7L8.7 5.7L8.7 6.3L7.8 6.3L7.8 10.7L0.6 10.7L0.6 9.8L7.2 9.8L7.2 6.3L5.1 6.3L5.1 8.76C5.1 9.19 4.77 9.53 4.35 9.53C3.92 9.53 3.6 9.19 3.6 8.76L3.6 6.3L0.6 6.3L0.6 5.7L3.6 5.7L3.6 4.37C3.6 4.25 3.63 4.15 3.71 4.07L5.76 2.01C6.03 1.75 6.44 1.75 6.72 1.99C6.8 2.01 6.88 2.07 6.94 2.13C6.94 2.13 7.09 2.27 7.29 2.47L7.51 2.69C7.85 3.03 8.24 3.44 8.36 3.6L9.69 3.6C9.76 3.6 9.83 3.57 9.89 3.6L13.4 0.06C13.46 0 13.56 -0.01 13.63 0.02Z",
    head: "M7.52 0.05C8.06 0.05 8.48 0.49 8.48 1.01C8.48 1.54 8.06 1.97 7.52 1.97C6.99 1.97 6.56 1.54 6.56 1.01C6.56 0.49 6.99 0.05 7.52 0.05Z"
  };

  // src/render-scene.ts
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var view = { scale: 1, offX: 0, offY: 0 };
  var TIER_COLOR = {
    Easy: "#7ce8a4",
    Fair: "#b8e07c",
    Tricky: "#ffdf6b",
    Tough: "#ffb454",
    Brutal: "#ff7a5f",
    Monstrous: "#ff4d6d",
    Abyssal: "#a64dff"
  };
  function font(size, weight) {
    ctx.font = (weight || 600) + " " + size + 'px ui-sans-serif, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  }
  function text(str, x, y, size, color, align, weight) {
    font(size, weight);
    ctx.fillStyle = color;
    ctx.textAlign = align || "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(str, x, y);
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  var SCENERY_PATHS = {};
  function sceneryPaths(key) {
    if (!SCENERY_PATHS[key]) {
      SCENERY_PATHS[key] = SCENERY[key].layers.map((l) => ({ fill: l[0], path: new Path2D(l[1]) }));
    }
    return SCENERY_PATHS[key];
  }
  function sinkColour(hex, t) {
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return "rgb(" + Math.round(lerp(r, 12, t)) + "," + Math.round(lerp(g, 46, t)) + "," + Math.round(lerp(b, 74, t)) + ")";
  }
  function drawScenery() {
    for (const s of state.scenery) {
      const art = SCENERY[s.key];
      const paths = sceneryPaths(s.key);
      const sway = s.plant ? Math.sin(state.time * 0.55 + s.phase) * s.bend : 0;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.globalAlpha = s.alpha;
      if (s.flip) ctx.scale(-1, 1);
      ctx.rotate(sway);
      ctx.scale(s.scale, s.scale);
      ctx.translate(-art.w / 2, -art.h);
      for (const l of paths) {
        ctx.fillStyle = sinkColour(l.fill, s.sink);
        ctx.fill(l.path);
      }
      ctx.restore();
    }
  }
  function plantLakebed() {
    const plants = ["weedA", "weedB", "weedC", "weedD", "weedE", "grassA", "grassB"];
    const rocks = ["rockA", "rockB"];
    const bedY = (x) => 700 + Math.sin(x * 0.01) * 10;
    const out = [];
    for (let i = 0; i < 26; i++) {
      const x = rand(-40, CONFIG.VW + 40);
      out.push({
        key: plants[Math.floor(rng() * plants.length)],
        plant: true,
        x,
        y: bedY(x) + rand(-2, 6),
        scale: rand(0.85, 1.5),
        alpha: rand(0.26, 0.42),
        sink: rand(0.6, 0.8),
        phase: rand(0, Math.PI * 2),
        bend: rand(0.03, 0.09),
        flip: rng() < 0.5,
        depth: 0
      });
    }
    for (let i = 0; i < 7; i++) {
      const x = rand(0, CONFIG.VW);
      out.push({
        key: rocks[Math.floor(rng() * rocks.length)],
        plant: false,
        x,
        y: bedY(x) + rand(0, 5),
        scale: rand(0.9, 2.1),
        alpha: rand(0.45, 0.68),
        sink: rand(0.34, 0.55),
        phase: 0,
        bend: 0,
        flip: rng() < 0.5,
        depth: 1
      });
    }
    for (let i = 0; i < 16; i++) {
      const x = rand(-40, CONFIG.VW + 40);
      out.push({
        key: plants[Math.floor(rng() * plants.length)],
        plant: true,
        x,
        y: bedY(x) + rand(0, 8),
        scale: rand(1.25, 2.3),
        alpha: rand(0.42, 0.62),
        sink: rand(0.34, 0.54),
        phase: rand(0, Math.PI * 2),
        bend: rand(0.04, 0.11),
        flip: rng() < 0.5,
        depth: 2
      });
    }
    out.sort((a, b) => a.depth - b.depth);
    state.scenery = out;
  }
  function mixHex(hexA, hexB, t) {
    const ra = parseInt(hexA.slice(1, 3), 16), ga = parseInt(hexA.slice(3, 5), 16), ba = parseInt(hexA.slice(5, 7), 16);
    const rb = parseInt(hexB.slice(1, 3), 16), gb = parseInt(hexB.slice(3, 5), 16), bb = parseInt(hexB.slice(5, 7), 16);
    return "rgb(" + Math.round(lerp(ra, rb, t)) + "," + Math.round(lerp(ga, gb, t)) + "," + Math.round(lerp(ba, bb, t)) + ")";
  }
  function mixHexAlpha(hexA, hexB, t, alphaA, alphaB) {
    const ra = parseInt(hexA.slice(1, 3), 16), ga = parseInt(hexA.slice(3, 5), 16), ba = parseInt(hexA.slice(5, 7), 16);
    const rb = parseInt(hexB.slice(1, 3), 16), gb = parseInt(hexB.slice(3, 5), 16), bb = parseInt(hexB.slice(5, 7), 16);
    return "rgba(" + Math.round(lerp(ra, rb, t)) + "," + Math.round(lerp(ga, gb, t)) + "," + Math.round(lerp(ba, bb, t)) + "," + lerp(alphaA, alphaB, t).toFixed(2) + ")";
  }
  var SKY_DAY = { top: "#2f6fb0", mid: "#69b6dd", bottom: "#eaf6ff" };
  var SKY_DUSK = { top: "#0d1b3a", mid: "#2a4a7a", bottom: "#e8935a" };
  var SKY_NIGHT = { top: "#020611", mid: "#0a1830", bottom: "#16233f" };
  function dayNight() {
    return (Math.cos((dayFrac() - 0.25) * Math.PI * 2) + 1) / 2;
  }
  function skyBlend(dn) {
    const from = dn < 0.5 ? SKY_NIGHT : SKY_DUSK;
    const to = dn < 0.5 ? SKY_DUSK : SKY_DAY;
    const t = dn < 0.5 ? dn * 2 : (dn - 0.5) * 2;
    return {
      top: mixHex(from.top, to.top, t),
      mid: mixHex(from.mid, to.mid, t),
      bottom: mixHex(from.bottom, to.bottom, t)
    };
  }
  var STARS = [];
  function placeStars() {
    STARS = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      STARS.push({
        x: rand(0, CONFIG.VW),
        y: rand(14, CONFIG.WATER_TOP - 46),
        r: rand(STAR_MIN_R, STAR_MAX_R),
        phase: rand(0, Math.PI * 2)
      });
    }
  }
  var CLOUDS = [];
  function placeClouds() {
    CLOUDS = [];
    for (let i = 0; i < CLOUD_COUNT; i++) {
      CLOUDS.push({
        x: rand(0, CONFIG.VW),
        y: rand(CLOUD_Y_MIN, CLOUD_Y_MAX),
        scale: rand(CLOUD_SCALE_MIN, CLOUD_SCALE_MAX),
        speed: rand(CLOUD_SPEED_MIN, CLOUD_SPEED_MAX)
      });
    }
  }
  var CAUSTICS = [];
  function placeCaustics() {
    CAUSTICS = [];
    for (let i = 0; i < CAUSTIC_COUNT; i++) {
      CAUSTICS.push({
        x: rand(0, CONFIG.VW),
        yOff: rand(-8, 4),
        len: rand(28, 66),
        phase: rand(0, Math.PI * 2),
        speedMult: rand(0.6, 1.3)
      });
    }
  }
  function drawStars(dn) {
    const alpha = clamp(1 - dn * 2, 0, 1);
    if (alpha <= 2e-3) return;
    ctx.save();
    ctx.fillStyle = "#ffffff";
    for (const s of STARS) {
      const twinkle = 1 - STAR_TWINKLE_DEPTH * 0.5 * (1 + Math.sin(state.time * STAR_TWINKLE_SPEED + s.phase));
      ctx.globalAlpha = alpha * clamp(twinkle, 0.12, 1);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  var CLOUD_LOBES = [
    { dx: 0, dy: 0, rx: 62, ry: 22 },
    { dx: 44, dy: -8, rx: 40, ry: 17 },
    { dx: -44, dy: -6, rx: 38, ry: 15 },
    { dx: 12, dy: 8, rx: 46, ry: 15 }
  ];
  function drawClouds(dn, skyTop) {
    ctx.save();
    ctx.fillStyle = mixHex(skyTop, "#ffffff", CLOUD_TINT_MIX);
    ctx.globalAlpha = CLOUD_ALPHA;
    for (const c of CLOUDS) {
      const x = (c.x + state.time * c.speed) % (CONFIG.VW + 260) - 130;
      for (const lobe of CLOUD_LOBES) {
        ctx.beginPath();
        ctx.ellipse(
          x + lobe.dx * c.scale,
          c.y + lobe.dy * c.scale,
          lobe.rx * c.scale,
          lobe.ry * c.scale,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawSky() {
    const dn = dayNight();
    const sky = skyBlend(dn);
    const g = ctx.createLinearGradient(0, 0, 0, CONFIG.WATER_TOP);
    g.addColorStop(0, sky.top);
    g.addColorStop(0.55, sky.mid);
    g.addColorStop(1, sky.bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CONFIG.VW, CONFIG.WATER_TOP);
    drawStars(dn);
    const t = dayFrac();
    const half = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
    const bodyX = lerp(130, 1150, half);
    const bodyY = 230 - 55 * Math.sin(Math.PI * half);
    const bodyR = lerp(34, 46, dn);
    ctx.fillStyle = mixHexAlpha("#e2ecff", "#ffd696", dn, 0.65, 0.9);
    ctx.beginPath();
    ctx.arc(bodyX, bodyY, bodyR, 0, Math.PI * 2);
    ctx.fill();
    drawClouds(dn, sky.top);
    ctx.fillStyle = "#16233f";
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.WATER_TOP);
    ctx.lineTo(0, 190);
    ctx.quadraticCurveTo(170, 110, 340, 186);
    ctx.quadraticCurveTo(520, 130, 700, 196);
    ctx.quadraticCurveTo(900, 140, 1080, 200);
    ctx.quadraticCurveTo(1180, 176, 1280, 206);
    ctx.lineTo(1280, CONFIG.WATER_TOP);
    ctx.closePath();
    ctx.fill();
  }
  function drawCaustics(nightT) {
    const baseAlpha = CAUSTIC_ALPHA * (1 - nightT * CAUSTIC_NIGHT_DIM);
    if (baseAlpha <= 3e-3) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.VH);
    ctx.lineTo(0, 700);
    for (let x = 0; x <= CONFIG.VW; x += 40) ctx.lineTo(x, 700 + Math.sin(x * 0.01) * 10);
    ctx.lineTo(CONFIG.VW, CONFIG.VH);
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = "#d9f4ff";
    ctx.lineCap = "round";
    ctx.lineWidth = 3;
    for (const c of CAUSTICS) {
      const x = (c.x + state.time * CAUSTIC_SPEED * c.speedMult) % (CONFIG.VW + 80) - 40;
      const bedY = 700 + Math.sin(x * 0.01) * 10 + c.yOff;
      const flicker = 0.4 + 0.6 * Math.max(0, Math.sin(state.time * CAUSTIC_FLICKER_SPEED + c.phase));
      ctx.globalAlpha = baseAlpha * flicker;
      ctx.beginPath();
      ctx.moveTo(x - c.len / 2, bedY);
      ctx.lineTo(x + c.len / 2, bedY + 3);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawWater() {
    const nightT = 1 - dayNight();
    const NIGHT_DEEP = "#020b14";
    const g = ctx.createLinearGradient(0, CONFIG.WATER_TOP, 0, CONFIG.VH);
    g.addColorStop(0, mixHex("#1d5f86", NIGHT_DEEP, nightT * 0.6));
    g.addColorStop(0.45, mixHex("#0f3f63", NIGHT_DEEP, nightT * 0.8));
    g.addColorStop(1, mixHex("#04182c", NIGHT_DEEP, nightT));
    ctx.fillStyle = g;
    ctx.fillRect(0, CONFIG.WATER_TOP, CONFIG.VW, CONFIG.VH - CONFIG.WATER_TOP);
    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = "#bfe7ff";
    for (let i = 0; i < 5; i++) {
      const x = 160 + i * 250 + Math.sin(state.time * 0.3 + i) * 26;
      ctx.beginPath();
      ctx.moveTo(x, CONFIG.WATER_TOP);
      ctx.lineTo(x + 60, CONFIG.WATER_TOP);
      ctx.lineTo(x + 190, CONFIG.VH);
      ctx.lineTo(x - 40, CONFIG.VH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = mixHex("#08202f", "#02090f", nightT);
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.VH);
    ctx.lineTo(0, 700);
    for (let x = 0; x <= CONFIG.VW; x += 40) {
      ctx.lineTo(x, 700 + Math.sin(x * 0.01) * 10);
    }
    ctx.lineTo(CONFIG.VW, CONFIG.VH);
    ctx.closePath();
    ctx.fill();
    drawCaustics(nightT);
    drawScenery();
    ctx.strokeStyle = "rgba(190, 233, 255, 0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= CONFIG.VW; x += 8) {
      const y = CONFIG.WATER_TOP + Math.sin(x * 0.021 + state.time * 1.7) * 4 + Math.sin(x * 7e-3 - state.time * 1.1) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  var ANGLER_POSE = { x: 81, scale: 13, handX: 193, handY: 177, y: 0 };
  ANGLER_POSE.y = CONFIG.WATER_TOP - 34 - ANGLER.clipY * ANGLER_POSE.scale;
  var ROD_CTRL_X = 255;
  var ROD_CTRL_DY = 46;
  function getRodTip(bend) {
    const cx = ROD_CTRL_X, cy = CONFIG.ROD_Y - ROD_CTRL_DY;
    const baseX = CONFIG.ROD_X - cx, baseY = CONFIG.ROD_Y - cy;
    const angle = bend * ROD_BEND_MAX_ANGLE;
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const rx = baseX * cosA - baseY * sinA;
    const ry = baseX * sinA + baseY * cosA;
    const len = Math.hypot(rx, ry) || 1;
    const stretch = 1 + bend * ROD_BEND_STRETCH;
    return { x: cx + rx * stretch, y: cy + ry * stretch, dirX: rx / len, dirY: ry / len };
  }
  var ANGLER_PATHS = null;
  function drawAngler() {
    if (!ANGLER_PATHS) {
      ANGLER_PATHS = { body: new Path2D(ANGLER.body), head: new Path2D(ANGLER.head) };
    }
    const p = ANGLER_POSE;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.scale, p.scale);
    ctx.beginPath();
    ctx.rect(0, 0, ANGLER.clipX, ANGLER.clipY);
    ctx.clip();
    ctx.fillStyle = "#171b26";
    ctx.fill(ANGLER_PATHS.body);
    ctx.fill(ANGLER_PATHS.head);
    ctx.restore();
  }
  function drawDock() {
    drawAngler();
    ctx.fillStyle = "#3a2b1f";
    ctx.fillRect(0, CONFIG.WATER_TOP - 34, 300, 34);
    ctx.fillStyle = "#2a1f16";
    ctx.fillRect(0, CONFIG.WATER_TOP, 300, 10);
    for (let i = 0; i < 3; i++) ctx.fillRect(40 + i * 100, CONFIG.WATER_TOP + 8, 16, 90);
    const tip = getRodTip(state.rodBend);
    ctx.strokeStyle = "#c9b391";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ANGLER_POSE.handX, ANGLER_POSE.handY);
    ctx.quadraticCurveTo(ROD_CTRL_X, CONFIG.ROD_Y - ROD_CTRL_DY, tip.x, tip.y);
    ctx.stroke();
  }

  // src/input.ts
  var input = {
    pressed: false,
    justPressed: false,
    justReleased: false,
    hitTitleShop: false,
    dx: 0,
    dy: 0,
    btn: 0,
    px: 0,
    py: 0,
    stepX: 0,
    stepY: 0
    // edge-triggered menu movement, consumed by the shop
  };
  function consumePress() {
    if (!input.justPressed) return false;
    input.justPressed = false;
    return true;
  }
  function consumeRelease() {
    if (!input.justReleased) return false;
    input.justReleased = false;
    return true;
  }
  var PAD = { x: 40, y: CONFIG.VH - 214, s: 62, gap: 6, base: 62 };
  var PAD_BUTTONS = [
    { id: "up", dx: 0, dy: -1, cx: 1, cy: 0, glyph: "\u25B2" },
    { id: "down", dx: 0, dy: 1, cx: 1, cy: 2, glyph: "\u25BC" },
    { id: "left", dx: -1, dy: 0, cx: 0, cy: 1, glyph: "\u25C0" },
    { id: "right", dx: 1, dy: 0, cx: 2, cy: 1, glyph: "\u25B6" }
  ];
  function padRect(b) {
    return {
      x: PAD.x + b.cx * (PAD.s + PAD.gap),
      y: PAD.y + b.cy * (PAD.s + PAD.gap),
      w: PAD.s,
      h: PAD.s
    };
  }
  function padHit(vx, vy) {
    if (state.phase !== "waiting" && state.phase !== "sinking") return null;
    for (const b of PAD_BUTTONS) {
      const r = padRect(b);
      if (vx >= r.x && vx <= r.x + r.w && vy >= r.y && vy <= r.y + r.h) return b;
    }
    return null;
  }

  // src/gear.ts
  var lvl = (id) => state.upgrades[id] || 0;
  var gear = {
    zoneWidth: (w) => Math.min(0.62, w * (1 + 0.09 * lvl("hook"))),
    grip: (g) => g * Math.pow(0.87, lvl("line")),
    pull: (p) => p * (1 + 0.13 * lvl("reel")),
    biteRadius: () => CONFIG.BITE_RADIUS * (1 + 0.16 * lvl("lure")),
    interestDelay: () => CONFIG.INTEREST_DELAY * Math.pow(0.9, lvl("lure")),
    reactWindow: () => CONFIG.REACT_WINDOW + 0.18 * lvl("nerve"),
    bitePower: (b) => Math.min(0.98, b + 0.07 * lvl("bait") + (isNight() ? CONFIG.NIGHT_BITE_BONUS : 0))
  };
  var upgradeCost = (id) => lvl(id) >= MAX_LEVEL ? null : UPGRADE_COSTS[lvl(id)];
  var skillLevel = (id) => state.skills[id] || 0;
  var skillCost = (id) => skillLevel(id) >= SKILL_MAX_LEVEL ? null : SKILL_COSTS[skillLevel(id)];
  function haulBonus(reel) {
    const lv = skillLevel("haul");
    if (!lv) return 1;
    return 1 + Math.min(reel.inZoneT / HAUL_RAMP, 1) * 0.15 * lv;
  }
  provideLiveLevelLookups(lvl, skillLevel);

  // src/audio.ts
  var audio = { ctx: null, muted: false };
  function ensureAudio() {
    if (audio.ctx) {
      if (audio.ctx.state === "suspended") audio.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      audio.ctx = new AC();
    } catch (e) {
      audio.ctx = null;
    }
  }
  function tone(freq, endFreq, dur, type, gain) {
    if (!audio.ctx || audio.muted) return;
    const t = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const amp = audio.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
    amp.gain.setValueAtTime(1e-4, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    amp.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    osc.connect(amp).connect(audio.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  var sfxCast = () => tone(240, 620, 0.18, "sine", 0.05);
  var sfxJig = () => tone(700, 480, 0.06, "square", 0.03);
  var sfxBite = () => {
    tone(420, 760, 0.1, "triangle", 0.1);
    setTimeout(() => tone(560, 940, 0.1, "triangle", 0.09), 90);
  };
  var sfxLand = () => {
    tone(660, 660, 0.14, "sine", 0.1);
    setTimeout(() => tone(880, 880, 0.24, "sine", 0.09), 110);
  };
  var sfxSnap = () => tone(300, 70, 0.28, "sawtooth", 0.1);
  var sfxWhiff = () => tone(180, 120, 0.16, "sine", 0.05);
  var sfxSpook = () => tone(140, 90, 0.12, "sawtooth", 0.05);
  var sfxLunge = () => tone(120, 300, 0.14, "square", 0.06);

  // src/storage.ts
  var SAVE_KEY = "fishing.save";
  var SAVE_VERSION = 2;
  var storageOK = true;
  function blankSave() {
    const up = {};
    for (const u of UPGRADES) up[u.id] = 0;
    const sk = {};
    for (const k of SKILLS) sk[k.id] = 0;
    return {
      version: SAVE_VERSION,
      best: 0,
      coins: 0,
      upgrades: up,
      skills: sk,
      heaviest: 0,
      heaviestName: "",
      stats: blankStats(),
      achieved: {},
      sessions: 0,
      lastPlayed: 0,
      unlocks: { channel: false }
    };
  }
  function loadSave() {
    const save2 = blankSave();
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return save2;
      const d = JSON.parse(raw);
      if (isPositiveFiniteNumber(d.best)) save2.best = Math.floor(d.best);
      if (isPositiveFiniteNumber(d.coins)) save2.coins = Math.floor(d.coins);
      if (isPositiveFiniteNumber(d.heaviest)) {
        save2.heaviest = d.heaviest;
        save2.heaviestName = typeof d.heaviestName === "string" ? d.heaviestName.slice(0, 40) : "";
      }
      if (d.upgrades && typeof d.upgrades === "object") {
        const up = d.upgrades;
        for (const u of UPGRADES) {
          const lv = Number(up[u.id]);
          if (Number.isFinite(lv)) save2.upgrades[u.id] = clamp(Math.floor(lv), 0, MAX_LEVEL);
        }
      }
      if (d.skills && typeof d.skills === "object") {
        const sk = d.skills;
        for (const k of SKILLS) {
          const lv = Number(sk[k.id]);
          if (Number.isFinite(lv)) save2.skills[k.id] = clamp(Math.floor(lv), 0, SKILL_MAX_LEVEL);
        }
      }
      if (d.stats && typeof d.stats === "object") {
        const S = save2.stats, D = d.stats;
        [
          "rounds",
          "catches",
          "lost",
          "junk",
          "trophies",
          "cleanCatches",
          "totalKg",
          "totalPoints",
          "bestRound",
          "bestCombo",
          "heaviest",
          "goldenCatches",
          "bestCatchPoints",
          "longestFight",
          "fastestClean",
          "phantomsSpooked",
          "challengesCompleted"
        ].forEach((k) => {
          const v = D[k];
          if (isPositiveFiniteNumber(v)) S[k] = v;
        });
        if (typeof D.heaviestName === "string") S.heaviestName = D.heaviestName.slice(0, 40);
        if (typeof D.bestCatchName === "string") S.bestCatchName = D.bestCatchName.slice(0, 40);
        if (typeof D.longestFightName === "string") S.longestFightName = D.longestFightName.slice(0, 40);
        if (typeof D.fastestCleanName === "string") S.fastestCleanName = D.fastestCleanName.slice(0, 40);
        if (D.species && typeof D.species === "object") {
          const dSpecies = D.species;
          for (const sp of SPECIES) {
            const r = dSpecies[sp.id];
            if (!r) continue;
            S.species[sp.id] = {
              count: isPositiveFiniteNumber(r.count) ? Math.floor(r.count) : 0,
              heaviest: isPositiveFiniteNumber(r.heaviest) ? r.heaviest : 0,
              kg: isPositiveFiniteNumber(r.kg) ? r.kg : 0
            };
          }
        }
      }
      if (d.achieved && typeof d.achieved === "object") {
        const ach = d.achieved;
        for (const a of ACHIEVEMENTS) if (ach[a.id]) save2.achieved[a.id] = true;
      }
      if (isPositiveFiniteNumber(d.sessions)) save2.sessions = Math.floor(d.sessions);
      if (isPositiveFiniteNumber(d.lastPlayed)) save2.lastPlayed = d.lastPlayed;
      if (d.unlocks && typeof d.unlocks === "object" && d.unlocks.channel) {
        save2.unlocks.channel = true;
      }
    } catch (e) {
      storageOK = false;
    }
    return save2;
  }
  function isPositiveFiniteNumber(v) {
    return typeof v === "number" && Number.isFinite(v) && v > 0;
  }
  function persist() {
    if (!storageOK) return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({
        version: SAVE_VERSION,
        best: state.best,
        coins: state.coins,
        upgrades: state.upgrades,
        skills: state.skills,
        heaviest: state.heaviest,
        heaviestName: state.heaviestName,
        stats: state.stats,
        achieved: state.achieved,
        sessions: state.session.n,
        lastPlayed: Date.now(),
        unlocks: state.unlocks
      }));
    } catch (e) {
      storageOK = false;
    }
  }

  // src/achievements.ts
  function speciesStat(id) {
    const st = state.stats.species;
    let rec = st[id];
    if (!rec) {
      rec = { count: 0, heaviest: 0, kg: 0 };
      st[id] = rec;
    }
    return rec;
  }
  function checkAchievements() {
    for (const a of ACHIEVEMENTS) {
      if (state.achieved[a.id]) continue;
      let ok = false;
      try {
        ok = !!a.test(state.stats);
      } catch (e) {
        ok = false;
      }
      if (!ok) continue;
      state.achieved[a.id] = true;
      state.unlockQueue.push({ a, t: 0 });
      sfxLand();
    }
  }
  var achievedCount = () => ACHIEVEMENTS.filter((a) => state.achieved[a.id]).length;
  function pickSessionChallenges() {
    const pool = CHALLENGES.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    state.session.challenges = pool.slice(0, 2).map((c) => ({ id: c.id, text: c.text, target: c.target, test: c.test, done: false }));
  }
  function checkSessionChallenges() {
    for (const c of state.session.challenges) {
      if (c.done) continue;
      let ok = false;
      try {
        ok = !!c.test(state.session);
      } catch (e) {
        ok = false;
      }
      if (!ok) continue;
      c.done = true;
      state.coins += CONFIG.CHALLENGE_REWARD;
      state.stats.challengesCompleted++;
      persist();
      state.unlockQueue.push({
        kind: "challenge",
        a: { name: "Challenge complete", desc: c.text + "  \u2192  +" + CONFIG.CHALLENGE_REWARD + " coins" },
        t: 0
      });
      sfxLand();
    }
  }

  // src/spawn.ts
  function pickSpecies() {
    const pool = SPECIES.filter((s) => !s.locked || state.unlocks.channel);
    let total = 0;
    for (const s of pool) total += s.rarity;
    let roll = rng() * total;
    for (const s of pool) {
      roll -= s.rarity;
      if (roll <= 0) return s;
    }
    return pool[0];
  }
  function spawnFish(offscreen) {
    const s = pickSpecies();
    const golden = !s.junk && rng() < CONFIG.GOLDEN_CHANCE;
    const dir = rng() < 0.5 ? -1 : 1;
    const xMin = s.range[0] * CONFIG.VW, xMax = s.range[1] * CONFIG.VW;
    const x = offscreen ? dir === 1 ? xMin - s.length - rand(20, 260) : xMax + s.length + rand(20, 260) : rand(xMin, xMax);
    const y = rand(s.depth[0], s.depth[1]);
    const f = {
      species: s,
      kg: golden ? rollGoldenWeight(s) : rollWeight(s),
      golden,
      sizeT: 0,
      x,
      y,
      angle: dir === 1 ? 0 : Math.PI,
      // heading, radians — fish turn, never snap
      dir,
      // sign of cos(angle), kept for the art
      speed: s.speed * rand(0.82, 1.18),
      cruise: s.speed * rand(0.82, 1.18),
      burst: 0,
      // extra speed from a dart or a startle
      wanderX: x,
      wanderY: y,
      // the point it is currently swimming toward
      wanderT: rand(0.5, 3),
      // seconds until it picks a new one
      bodyPhase: rand(0, Math.PI * 2),
      // travelling wave along the body
      finPhase: rand(0, Math.PI * 2),
      blink: rand(2, 7),
      // seconds until the next eye blink
      blinkT: 0,
      jet: 0,
      // squid pulse-jet impulse
      mood: "roam",
      // roam | interested | spooked
      interestT: 0,
      spookT: 0,
      puff: 0,
      // pufferfish inflation, 0..1
      flinchT: 0,
      // seconds left of an exaggerated spook-flinch
      idleTicT: 0,
      // seconds left of a species idle personality tic
      idleSpin: 0
      // slow ambient rotation accumulator (e.g. jellies)
    };
    f.sizeT = sizeFactor(f);
    f.cruise *= 1 - 0.22 * f.sizeT;
    return f;
  }
  function spawnPhantom() {
    const s = PHANTOM;
    const dir = rng() < 0.5 ? -1 : 1;
    const xMin = s.range[0] * CONFIG.VW, xMax = s.range[1] * CONFIG.VW;
    const x = dir === 1 ? xMin - s.length - rand(20, 260) : xMax + s.length + rand(20, 260);
    const y = rand(s.depth[0], s.depth[1]);
    return {
      species: s,
      phantom: true,
      phantomLife: CONFIG.PHANTOM_LIFETIME,
      sizeT: 0,
      x,
      y,
      angle: dir === 1 ? 0 : Math.PI,
      dir,
      speed: s.speed,
      cruise: s.speed,
      burst: 0,
      wanderX: x,
      wanderY: y,
      wanderT: rand(0.5, 3),
      bodyPhase: rand(0, Math.PI * 2),
      finPhase: rand(0, Math.PI * 2),
      blink: rand(2, 7),
      blinkT: 0,
      jet: 0,
      mood: "roam",
      interestT: 0,
      spookT: 0,
      puff: 0,
      flinchT: 0,
      idleTicT: 0,
      idleSpin: 0
    };
  }
  function stockLake() {
    state.fish.length = 0;
    for (let i = 0; i < CONFIG.FISH_COUNT; i++) state.fish.push(spawnFish(false));
  }
  function addSplash(x, y, count, power) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x,
        y,
        vx: rand(-power, power),
        vy: rand(-power * 1.4, -power * 0.3),
        life: rand(0.35, 0.8),
        max: 0.8,
        r: rand(2, 5),
        color: "#cfeeff"
      });
    }
  }
  function addBubbles(x, y, count) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x: x + rand(-14, 14),
        y,
        vx: rand(-8, 8),
        vy: rand(-70, -30),
        life: rand(0.5, 1.1),
        max: 1.1,
        r: rand(1.5, 4),
        color: "#bfe7ff",
        float: true
      });
    }
  }
  function addRipple(x, y) {
    for (let i = 0; i < RIPPLE_RING_COUNT; i++) {
      state.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: RIPPLE_LIFE,
        max: RIPPLE_LIFE,
        r: RIPPLE_START_R + i * RIPPLE_GAP,
        color: "rgba(214, 241, 255, 0.85)",
        ring: true
      });
    }
  }
  var addPopup = (x, y, text2, color) => {
    state.popups.push({ x, y, text: text2, color, t: 0, life: 1.4 });
  };

  // src/shop-layout.ts
  var SHOP = {
    gearX: 150,
    gearY: 178,
    gearW: 320,
    gearH: 118,
    gapX: 20,
    gapY: 16,
    gearCols: 3,
    skillY: 462,
    skillW: 236,
    skillH: 118,
    skillCols: 4
  };
  var CARD_COUNT = () => UPGRADES.length + SKILLS.length + 2;
  var CHANNEL_INDEX = () => UPGRADES.length + SKILLS.length;
  var GO_INDEX = () => UPGRADES.length + SKILLS.length + 1;
  function shopRows() {
    const rows = [];
    for (let i = 0; i < UPGRADES.length; i += SHOP.gearCols) {
      rows.push(Array.from({ length: Math.min(SHOP.gearCols, UPGRADES.length - i) }, (_, k) => i + k));
    }
    rows.push(SKILLS.map((_, i) => UPGRADES.length + i));
    rows.push([CHANNEL_INDEX(), GO_INDEX()]);
    return rows;
  }
  function shopCardRect(i) {
    if (i === CHANNEL_INDEX() || i === GO_INDEX()) {
      const fullW = SHOP.gearCols * SHOP.gearW + (SHOP.gearCols - 1) * SHOP.gapX;
      const halfW = (fullW - SHOP.gapX) / 2;
      const x = i === CHANNEL_INDEX() ? SHOP.gearX : SHOP.gearX + halfW + SHOP.gapX;
      return { x, y: 596, w: halfW, h: 64 };
    }
    if (i >= UPGRADES.length) {
      const k = i - UPGRADES.length;
      return {
        x: SHOP.gearX + k * (SHOP.skillW + SHOP.gapX),
        y: SHOP.skillY,
        w: SHOP.skillW,
        h: SHOP.skillH
      };
    }
    return {
      x: SHOP.gearX + i % SHOP.gearCols * (SHOP.gearW + SHOP.gapX),
      y: SHOP.gearY + Math.floor(i / SHOP.gearCols) * (SHOP.gearH + SHOP.gapY),
      w: SHOP.gearW,
      h: SHOP.gearH
    };
  }
  function shopCardAt(vx, vy) {
    for (let i = 0; i < CARD_COUNT(); i++) {
      const r = shopCardRect(i);
      if (vx >= r.x && vx <= r.x + r.w && vy >= r.y && vy <= r.y + r.h) return i;
    }
    return -1;
  }
  function moveShopSel(dx, dy) {
    const rows = shopRows();
    let ri = 0, ci = 0;
    rows.forEach((row, r) => {
      const c = row.indexOf(state.shopSel);
      if (c >= 0) {
        ri = r;
        ci = c;
      }
    });
    if (dx) ci = clamp(ci + dx, 0, rows[ri].length - 1);
    if (dy) {
      const nr = clamp(ri + dy, 0, rows.length - 1);
      const frac = rows[ri].length > 1 ? ci / (rows[ri].length - 1) : 0;
      ci = Math.round(frac * (rows[nr].length - 1));
      ri = nr;
    }
    state.shopSel = rows[ri][ci];
  }

  // src/update.ts
  var isMood = (m, target) => m === target;
  function startRound() {
    const r = state.round;
    r.timeLeft = CONFIG.ROUND_SECONDS;
    r.score = 0;
    r.catches = [];
    r.endPending = false;
    r.started = true;
    r.combo = 0;
    state.newRecord = false;
    state.hook.x = 640;
    state.hook.y = CONFIG.WATER_TOP - 40;
    state.hook.targetX = 640;
    state.hook.targetY = CONFIG.DEFAULT_DEPTH;
    state.hook.fish = null;
    state.hook.cooldown = 0;
    state.hook.jigT = 0;
    state.reel = null;
    state.banner = null;
    state.ink = 0;
    state.popups.length = 0;
    state.pulses.length = 0;
    state.cast.power = 0;
    state.cast.dir = 1;
    state.phantomIn = rand(CONFIG.PHANTOM_MIN_GAP, CONFIG.PHANTOM_MAX_GAP);
    resetSkillState();
    stockLake();
    setPhase("aiming");
  }
  function endRound() {
    state.earned = state.round.score;
    state.coins += state.earned;
    if (state.round.score > state.best) {
      state.best = state.round.score;
      state.newRecord = true;
    }
    state.stats.rounds++;
    state.stats.bestRound = Math.max(state.stats.bestRound, state.round.score);
    state.session.rounds++;
    checkAchievements();
    checkSessionChallenges();
    persist();
    state.hook.fish = null;
    state.reel = null;
    setPhase("over");
  }
  function resetSkillState() {
    const e = state.effects;
    e.grip = 0;
    e.saves = skillLevel("grip");
    e.chumIn = skillLevel("chum") ? CHUM_EVERY[skillLevel("chum") - 1] : 0;
    state.skillFlash = {};
  }
  function tickAutoChum(dt) {
    const lv = skillLevel("chum");
    if (!lv || state.phase !== "waiting") return;
    state.effects.chumIn -= dt;
    if (state.effects.chumIn > 0) return;
    state.effects.chumIn = CHUM_EVERY[lv - 1];
    state.skillFlash.chum = 0.9;
    const h = state.hook;
    state.pulses.push({ x: h.x, y: h.y, t: 0, big: true });
    addBubbles(h.x, h.y, 16);
    for (const f of state.fish) {
      if (f.phantom) continue;
      if (Math.hypot(h.x - f.x, h.y - f.y) > CHUM_RADIUS) continue;
      f.mood = "interested";
      f.interestT = 0;
      f.spookT = 0;
      f.burst = f.cruise * 1.2;
    }
    sfxJig();
  }
  function applyTrophySense(f) {
    const lv = skillLevel("trophy");
    if (!lv) return;
    const s = f.species;
    if (s.junk) return;
    const pulled = f.kg + (s.weight[1] - f.kg) * (0.12 * lv);
    if (pulled <= f.kg) return;
    f.kg = Math.round(pulled * 100) / 100;
    f.sizeT = sizeFactor(f);
    state.skillFlash.trophy = 0.9;
  }
  function tryIronGrip() {
    if (state.effects.saves <= 0) return false;
    state.effects.saves--;
    state.effects.grip = GRIP_SECONDS;
    state.reel.strain = GRIP_RESET;
    state.reel.flash = 0.6;
    state.skillFlash.grip = 1.2;
    addPopup(CONFIG.VW / 2, 250, "LINE HELD!", "#9df3bd");
    sfxLunge();
    return true;
  }
  function openShop(banked) {
    if (!banked) state.earned = 0;
    state.shopSel = 0;
    setPhase("shop");
  }
  function buySkill(id) {
    const cost = skillCost(id);
    if (cost === null || state.coins < cost) {
      sfxWhiff();
      return false;
    }
    state.coins -= cost;
    state.skills[id] = skillLevel(id) + 1;
    if (id === "grip") state.effects.saves = skillLevel("grip");
    if (id === "chum" && state.effects.chumIn <= 0) {
      state.effects.chumIn = CHUM_EVERY[skillLevel("chum") - 1];
    }
    persist();
    sfxLand();
    return true;
  }
  function buyUpgrade(id) {
    const cost = upgradeCost(id);
    if (cost === null || state.coins < cost) {
      sfxWhiff();
      return false;
    }
    state.coins -= cost;
    state.upgrades[id] = lvl(id) + 1;
    persist();
    sfxLand();
    return true;
  }
  function buyChannel() {
    if (state.unlocks.channel || state.coins < CONFIG.CHANNEL_COST) {
      sfxWhiff();
      return false;
    }
    state.coins -= CONFIG.CHANNEL_COST;
    state.unlocks.channel = true;
    persist();
    sfxLand();
    return true;
  }
  function launchCast() {
    const h = state.hook;
    h.fromX = CONFIG.ROD_X;
    h.targetX = lerp(CONFIG.CAST_MIN_X, CONFIG.CAST_MAX_X, state.cast.power);
    h.targetY = CONFIG.DEFAULT_DEPTH;
    h.castT = 0;
    h.y = CONFIG.ROD_Y;
    h.x = CONFIG.ROD_X;
    sfxCast();
    setPhase("casting");
  }
  function jig() {
    const h = state.hook;
    if (h.cooldown > 0) return;
    h.cooldown = CONFIG.JIG_COOLDOWN;
    h.jigT = 0.32;
    sfxJig();
    state.pulses.push({ x: h.x, y: h.y, t: 0 });
    addBubbles(h.x, h.y, 4);
    for (const f of state.fish) {
      if (f.mood === "spooked") continue;
      const d = Math.hypot(h.x - f.x, h.y - f.y);
      if (f.phantom) {
        if (d > CONFIG.PHANTOM_FLEE_RADIUS) continue;
        if (!isMood(f.mood, "spooked")) state.stats.phantomsSpooked++;
        f.mood = "spooked";
        f.spookT = CONFIG.SPOOK_SECONDS * 2;
        f.flinchT = SPOOK_FLINCH_DURATION;
        f.dir = f.x < h.x ? -1 : 1;
        f.burst = f.cruise * 2.5;
        sfxSpook();
        continue;
      }
      if (d > CONFIG.JIG_RADIUS) continue;
      if (f.mood === "interested") {
        if (rng() < CONFIG.JIG_SPOOK_CHANCE) {
          f.mood = "spooked";
          f.spookT = CONFIG.SPOOK_SECONDS;
          f.flinchT = SPOOK_FLINCH_DURATION;
          f.dir = f.x < h.x ? -1 : 1;
          sfxSpook();
        }
      } else {
        f.mood = "interested";
        f.interestT = 0;
        f.dir = h.x >= f.x ? 1 : -1;
      }
    }
  }
  function resolveCatch(species, landed, title, sub, points, kg, clean, golden, fightSeconds) {
    state.banner = { title, sub, species, landed, t: 0, kg, golden };
    if (landed) {
      state.round.score += points;
      state.round.catches.push({
        speciesId: species.id,
        name: species.name,
        points,
        landed: true,
        kg: kg || 0
      });
      if (kg > state.heaviest) {
        state.heaviest = kg;
        state.heaviestName = species.name;
      }
      const st = state.stats;
      const rec = speciesStat(species.id);
      rec.count++;
      rec.kg += kg || 0;
      if ((kg || 0) > rec.heaviest) rec.heaviest = kg || 0;
      st.catches++;
      st.totalKg += kg || 0;
      st.totalPoints += points;
      if ((kg || 0) > st.heaviest) {
        st.heaviest = kg || 0;
        st.heaviestName = species.name;
      }
      if (species.junk) st.junk++;
      if (clean) st.cleanCatches++;
      if (golden) st.goldenCatches++;
      const span = species.weight[1] - species.weight[0];
      if (!species.junk && span > 0 && kg >= species.weight[0] + span * 0.82) st.trophies++;
      if (points > st.bestCatchPoints) {
        st.bestCatchPoints = points;
        st.bestCatchName = species.name;
      }
      if (fightSeconds > st.longestFight) {
        st.longestFight = fightSeconds;
        st.longestFightName = species.name;
      }
      if (clean && (!st.fastestClean || fightSeconds < st.fastestClean)) {
        st.fastestClean = fightSeconds;
        st.fastestCleanName = species.name;
      }
      if (points > 0) {
        const prevMult = comboMult();
        state.round.combo++;
        const mult = comboMult();
        if (mult > prevMult) state.comboPopT = 0;
        st.bestCombo = Math.max(st.bestCombo, mult);
        addPopup(state.hook.x, CONFIG.WATER_TOP + 40, "+" + points, "#ffe08a");
      } else {
        state.round.combo = 0;
      }
      state.session.catches++;
      state.session.points += points;
      state.session.kg += kg || 0;
      state.session.tierCatches[species.tier] = (state.session.tierCatches[species.tier] || 0) + 1;
      state.session.speciesSeen[species.id] = true;
      if ((kg || 0) > state.session.heaviest) state.session.heaviest = kg || 0;
      addSplash(state.hook.x, CONFIG.WATER_TOP, 18, 190);
      addRipple(state.hook.x, CONFIG.WATER_TOP);
      sfxLand();
      checkAchievements();
      checkSessionChallenges();
      persist();
    }
    state.hook.fish = null;
    state.reel = null;
    setPhase("resolving");
  }
  function loseFish(species, title, sub, snapSound) {
    state.banner = { title, sub, species, landed: false, t: 0 };
    if (species) {
      state.round.catches.push({ speciesId: species.id, name: species.name, points: 0, landed: false });
      state.round.combo = 0;
      state.stats.lost++;
      checkAchievements();
      checkSessionChallenges();
      persist();
    }
    if (snapSound) sfxSnap();
    else sfxWhiff();
    addSplash(state.hook.x, CONFIG.WATER_TOP, 8, 110);
    addRipple(state.hook.x, CONFIG.WATER_TOP);
    state.hook.fish = null;
    state.reel = null;
    setPhase("resolving");
  }
  function startReel(fish) {
    const s = fish.species;
    const t = fish.sizeT || 0;
    const zw = gear.zoneWidth(s.zoneWidth * (1 - 0.1 * t));
    const zs = s.zoneSpeed * (1 + 0.06 * t);
    state.reel = {
      marker: 0.18,
      vel: 0,
      zone: 0.5,
      zoneDir: rng() < 0.5 ? -1 : 1,
      zoneWidth: zw,
      baseWidth: zw,
      zoneSpeed: zs,
      baseSpeed: zs,
      pull: gear.pull(s.pull * (1 - 0.15 * t)),
      grip: gear.grip(s.grip * (1 + 0.15 * t)),
      progress: 0,
      strain: 0,
      inZoneT: 0,
      lungeIn: s.lungeEvery,
      lungeT: 0,
      flash: 0,
      neverStrained: true,
      fightTime: 0
    };
    setPhase("reeling");
  }
  function creatureTrait(r, s) {
    r.flash = 0.5;
    switch (s.trait) {
      case "lunge":
        r.zone = clamp(r.zone + (rng() < 0.5 ? -LUNGE_ZONE_JUMP : LUNGE_ZONE_JUMP), 0.08, 0.92);
        r.zoneSpeed = r.baseSpeed * LUNGE_ZONE_SPEED_MULT;
        r.lungeT = LUNGE_T_LUNGE;
        sfxLunge();
        state.shakeMag = SHAKE_LUNGE_MAG;
        break;
      case "inflate":
        r.zoneWidth = r.baseWidth * INFLATE_ZONE_WIDTH_MULT;
        r.lungeT = LUNGE_T_INFLATE;
        sfxLunge();
        break;
      case "ink":
        state.ink = 1;
        r.zoneSpeed = r.baseSpeed * INK_ZONE_SPEED_MULT;
        r.lungeT = LUNGE_T_INK;
        sfxLunge();
        break;
      case "dark":
        r.zoneWidth = r.baseWidth * DARK_ZONE_WIDTH_MULT;
        r.zoneSpeed = r.baseSpeed * DARK_ZONE_SPEED_MULT;
        r.lungeT = LUNGE_T_DARK;
        sfxLunge();
        break;
      case "pinch":
        r.strain = Math.min(1, r.strain + PINCH_STRAIN_ADD);
        r.lungeT = LUNGE_T_PINCH;
        sfxLunge();
        break;
      case "thrash":
        r.zoneDir *= -1;
        r.zone = clamp(r.zone + (rng() < 0.5 ? -THRASH_ZONE_JUMP : THRASH_ZONE_JUMP), 0.08, 0.92);
        r.zoneSpeed = r.baseSpeed * THRASH_ZONE_SPEED_MULT;
        r.lungeT = LUNGE_T_THRASH;
        sfxLunge();
        break;
      case "glide":
        r.zoneSpeed = r.baseSpeed * GLIDE_ZONE_SPEED_MULT;
        r.lungeT = LUNGE_T_GLIDE;
        sfxLunge();
        break;
      default:
        r.zoneDir *= -1;
        r.lungeT = LUNGE_T_DEFAULT;
        break;
    }
  }
  function angleDelta(a, b) {
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
  function steer(f, dt, towardX, towardY, turnRate) {
    const want = Math.atan2(towardY - f.y, towardX - f.x);
    f.angle += clamp(angleDelta(f.angle, want), -turnRate * dt, turnRate * dt);
    if (f.angle > Math.PI) f.angle -= Math.PI * 2;
    if (f.angle < -Math.PI) f.angle += Math.PI * 2;
    f.dir = Math.cos(f.angle) < 0 ? -1 : 1;
  }
  function clampPitch(f, maxPitch) {
    const facingLeft = Math.cos(f.angle) < 0;
    const base = facingLeft ? Math.PI : 0;
    const pitch = clamp(angleDelta(base, f.angle), -maxPitch, maxPitch);
    f.angle = base + pitch;
    if (f.angle > Math.PI) f.angle -= Math.PI * 2;
    if (f.angle < -Math.PI) f.angle += Math.PI * 2;
    f.dir = Math.cos(f.angle) < 0 ? -1 : 1;
  }
  function newWaypoint(f) {
    const s = f.species;
    const xMin = s.range[0] * CONFIG.VW, xMax = s.range[1] * CONFIG.VW;
    const ahead = f.x + Math.cos(f.angle) * rand(180, 460);
    f.wanderX = clamp(ahead + rand(-160, 160), xMin, xMax);
    const bandY = rand(s.depth[0], s.depth[1]);
    f.wanderY = clamp(
      lerp(f.y, bandY, 0.55) + rand(-30, 30),
      CONFIG.WATER_TOP + 40,
      CONFIG.VH - 24
    );
    f.wanderT = rand(1.4, 4);
    if (rng() < IDLE_DART_CHANCE) f.burst = Math.max(f.burst, f.cruise * rand(IDLE_DART_BURST_MIN, IDLE_DART_BURST_MAX));
  }
  function updateFish(dt) {
    const h = state.hook;
    const lureLive = state.phase === "waiting" || state.phase === "sinking";
    for (let i = state.fish.length - 1; i >= 0; i--) {
      const f = state.fish[i];
      const s = f.species;
      if (f.phantom) {
        f.phantomLife -= dt;
        if (f.phantomLife <= 0) {
          state.fish.splice(i, 1);
          continue;
        }
      }
      f.burst = Math.max(0, f.burst - f.cruise * 1.6 * dt);
      f.speed = f.cruise + f.burst;
      f.jet = Math.max(0, f.jet - dt * 2.2);
      const effort = f.speed / (s.speed || 1);
      f.bodyPhase += dt * (3 + effort * 5);
      f.finPhase += dt * (5 + effort * 4);
      f.blinkT -= dt;
      if (f.blinkT <= -0.12) {
        f.blink -= dt;
        if (f.blink <= 0) {
          f.blinkT = 0.12;
          f.blink = rand(2.5, 8);
        }
      }
      const pufferIdlePulse = s.shape === "puffer" && f.mood === "roam" ? PUFFER_IDLE_PUFF_AMP * (0.5 + 0.5 * Math.sin(state.time * PUFFER_IDLE_PUFF_FREQ + f.bodyPhase)) : 0;
      f.puff = lerp(
        f.puff,
        s.shape === "puffer" && (f.mood === "spooked" || f.interestT > 0.1) ? 1 : pufferIdlePulse,
        Math.min(1, dt * 5)
      );
      f.flinchT = Math.max(0, f.flinchT - dt);
      f.idleTicT = Math.max(0, f.idleTicT - dt);
      let drive = 1;
      if (f.mood === "spooked") {
        f.spookT -= dt;
        const awayX = f.x + (f.x - h.x), awayY = f.y + (f.y - h.y) * 0.4;
        steer(f, dt, awayX, awayY, TURN_RATE_SPOOKED);
        clampPitch(f, PITCH_SPOOKED);
        drive = 2;
        if (f.spookT <= 0) {
          f.mood = "roam";
          newWaypoint(f);
        }
      } else if (f.mood === "interested" && lureLive) {
        const d = Math.hypot(h.x - f.x, h.y - f.y) || 1;
        steer(f, dt, h.x, h.y, TURN_RATE_INTERESTED);
        clampPitch(f, PITCH_INTERESTED);
        drive = (0.55 + (h.jigT > 0 ? 0.75 : 0)) * (d < 90 ? 0.7 : 1);
        f.interestT += dt;
        if (d < CONFIG.STRIKE_DISTANCE && f.interestT >= gear.interestDelay()) {
          const realSpecies = s;
          if (rng() < gear.bitePower(realSpecies.bitePower)) {
            const rf = f;
            applyTrophySense(rf);
            h.fish = rf;
            state.fish.splice(i, 1);
            state.bite.timer = gear.reactWindow();
            addSplash(h.x, h.y, 6, 70);
            addBubbles(h.x, h.y, 6);
            sfxBite();
            setPhase("biting");
            continue;
          }
          f.mood = "roam";
          f.interestT = 0;
          f.burst = f.cruise * 0.9;
          newWaypoint(f);
        }
        if (f.interestT > 6) {
          f.mood = "roam";
          newWaypoint(f);
        }
      } else {
        f.mood = "roam";
        f.interestT = 0;
        f.wanderT -= dt;
        if (f.wanderT <= 0 || Math.hypot(f.wanderX - f.x, f.wanderY - f.y) < 40) newWaypoint(f);
        let tx = f.wanderX, ty = f.wanderY;
        if (s.id === "sardine") {
          let cx = 0, cy = 0, n = 0, sx = 0, sy = 0;
          for (const o of state.fish) {
            if (o === f || o.species.id !== s.id || o.mood !== "roam") continue;
            const dx = o.x - f.x, dy = o.y - f.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > 260 * 260) continue;
            cx += o.x;
            cy += o.y;
            n++;
            if (d2 < 62 * 62) {
              const d = Math.sqrt(d2) || 1;
              sx -= dx / d * 70;
              sy -= dy / d * 70;
            }
          }
          if (n > 0) {
            tx = lerp(tx, cx / n + sx, 0.55);
            ty = lerp(ty, cy / n + sy, 0.55);
          }
        }
        steer(f, dt, tx, ty, TURN_RATE_ROAM);
        clampPitch(f, PITCH_ROAM);
        drive = 0.85;
        if (!f.phantom && state.phase === "waiting" && Math.hypot(h.x - f.x, h.y - f.y) < gear.biteRadius()) {
          f.mood = "interested";
          f.interestT = 0;
        }
      }
      const isRoam = f.mood === "roam";
      if (s.shape === "crab") {
        clampPitch(f, PITCH_CRAB);
        f.y = lerp(f.y, clamp(f.y, s.depth[0], s.depth[1]), Math.min(1, dt * 4));
        drive *= CRAB_DRIVE_BASE + Math.abs(Math.sin(f.bodyPhase * CRAB_DRIVE_FREQ)) * CRAB_DRIVE_AMP;
        if (isRoam && f.idleTicT <= 0 && rng() < CRAB_DANCE_CHANCE * dt) f.idleTicT = CRAB_DANCE_DURATION;
      } else if (s.shape === "squid") {
        if (f.jet <= 0 && rng() < dt * 1.6) f.jet = 1;
        drive *= SQUID_DRIVE_BASE + f.jet * SQUID_JET_MULT;
      } else if (s.shape === "jelly") {
        clampPitch(f, PITCH_JELLY);
        drive *= JELLY_DRIVE_BASE + Math.max(0, Math.sin(f.bodyPhase * JELLY_DRIVE_FREQ)) * JELLY_DRIVE_AMP;
        if (isRoam) f.idleSpin += dt * JELLY_IDLE_SPIN_RATE;
      } else if (s.shape === "ray") {
        drive *= RAY_DRIVE_BASE + Math.abs(Math.sin(f.bodyPhase * RAY_DRIVE_FREQ)) * RAY_DRIVE_AMP;
      } else if (s.shape === "shark") {
        drive *= SHARK_DRIVE_BASE + Math.sin(f.bodyPhase) * SHARK_DRIVE_AMP;
      }
      const v = f.speed * drive;
      f.x += Math.cos(f.angle) * v * dt;
      f.y += Math.sin(f.angle) * v * dt;
      f.y = clamp(f.y, CONFIG.WATER_TOP + 22, CONFIG.VH - 18);
      const margin = s.length + 80;
      const xMin = s.range[0] * CONFIG.VW - margin, xMax = s.range[1] * CONFIG.VW + margin;
      if (f.x < xMin || f.x > xMax) {
        if (f.phantom) {
          state.fish.splice(i, 1);
          continue;
        }
        if (f.mood === "spooked" || rng() < 0.5) {
          state.fish[i] = spawnFish(true);
        } else {
          f.x = clamp(f.x, xMin + 4, xMax - 4);
          newWaypoint(f);
          f.angle = Math.atan2(f.wanderY - f.y, f.wanderX - f.x);
        }
      }
    }
    while (state.fish.length < CONFIG.FISH_COUNT) state.fish.push(spawnFish(true));
  }
  function updateEffects(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      if (p.ring) {
        p.r += RIPPLE_EXPAND_SPEED * dt;
        continue;
      }
      p.vy += (p.float ? -30 : 420) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const u = state.popups[i];
      u.t += dt;
      u.y -= 42 * dt;
      if (u.t >= u.life) state.popups.splice(i, 1);
    }
    for (let i = state.pulses.length - 1; i >= 0; i--) {
      state.pulses[i].t += dt;
      if (state.pulses[i].t > 0.9) state.pulses.splice(i, 1);
    }
    tickAutoChum(dt);
    state.ink = Math.max(0, state.ink - dt * 0.6);
    state.comboPopT += dt;
    state.shakeMag = Math.max(0, state.shakeMag - SHAKE_DECAY * dt);
    for (const id in state.skillFlash) {
      state.skillFlash[id] = Math.max(0, (state.skillFlash[id] || 0) - dt);
    }
    if (state.unlockQueue.length) {
      state.unlockQueue[0].t += dt;
      if (state.unlockQueue[0].t > 3.4) state.unlockQueue.shift();
    }
    updateRig(dt);
  }
  function updateRig(dt) {
    const r = state.reel;
    const target = state.phase === "reeling" && r ? clamp(ROD_BEND_BASE + r.strain * (1 - ROD_BEND_BASE), 0, 1) : 0;
    state.rodBend += (target - state.rodBend) * Math.min(1, dt * ROD_BEND_EASE);
  }
  function tickPhantom(dt) {
    if (!state.round.started) return;
    state.phantomIn -= dt;
    if (state.phantomIn > 0) return;
    state.phantomIn = rand(CONFIG.PHANTOM_MIN_GAP, CONFIG.PHANTOM_MAX_GAP);
    if (state.fish.some((f) => f.phantom)) return;
    state.fish.push(spawnPhantom());
  }
  function tickTimer(dt) {
    if (!state.round.started) return;
    state.round.timeLeft -= dt;
    if (state.round.timeLeft > 0) return;
    state.round.timeLeft = 0;
    if (state.phase === "reeling" || state.phase === "resolving") state.round.endPending = true;
    else endRound();
  }
  function update(dt) {
    state.time += dt;
    state.titleEnterT += dt;
    state.coinFlyT += dt;
    if (state.phase === "paused") {
      input.justPressed = false;
      input.justReleased = false;
      return;
    }
    if (state.helpOpen) {
      if (consumePress()) state.helpOpen = false;
      input.justPressed = false;
      input.justReleased = false;
      return;
    }
    if (state.logOpen) {
      if (consumePress()) state.logOpen = false;
      input.justPressed = false;
      input.justReleased = false;
      return;
    }
    if (state.needsRotate) {
      input.justPressed = false;
      input.justReleased = false;
      return;
    }
    updateFish(dt);
    updateEffects(dt);
    if (state.phase === "ready") {
      if (consumePress()) {
        if (input.hitTitleShop) {
          input.hitTitleShop = false;
          openShop(false);
        } else startRound();
      }
      input.justPressed = false;
      input.justReleased = false;
      return;
    }
    if (state.phase === "over") {
      if (consumePress()) openShop(true);
      input.justPressed = false;
      input.justReleased = false;
      return;
    }
    if (state.phase === "shop") {
      if (input.stepX || input.stepY) {
        moveShopSel(input.stepX, input.stepY);
        input.stepX = 0;
        input.stepY = 0;
      }
      if (consumePress()) {
        if (state.shopSel === GO_INDEX()) startRound();
        else if (state.shopSel === CHANNEL_INDEX()) buyChannel();
        else if (state.shopSel >= UPGRADES.length && state.shopSel < CHANNEL_INDEX())
          buySkill(SKILLS[state.shopSel - UPGRADES.length].id);
        else buyUpgrade(UPGRADES[state.shopSel].id);
      }
      input.justPressed = false;
      input.justReleased = false;
      return;
    }
    tickTimer(dt);
    tickPhantom(dt);
    const h = state.hook;
    h.cooldown = Math.max(0, h.cooldown - dt);
    h.jigT = Math.max(0, h.jigT - dt);
    switch (state.phase) {
      case "aiming": {
        if (input.pressed) {
          state.cast.power += state.cast.dir * CONFIG.CHARGE_SPEED * dt;
          if (state.cast.power >= 1) {
            state.cast.power = 1;
            state.cast.dir = -1;
          }
          if (state.cast.power <= 0) {
            state.cast.power = 0;
            state.cast.dir = 1;
          }
        }
        consumePress();
        if (consumeRelease() && state.cast.power > 0.02) launchCast();
        break;
      }
      case "casting": {
        h.castT += dt;
        const t = Math.min(1, h.castT / CONFIG.CAST_SECONDS);
        h.x = lerp(h.fromX, h.targetX, t);
        h.y = lerp(CONFIG.ROD_Y, CONFIG.WATER_TOP, t) - Math.sin(t * Math.PI) * 90;
        if (t >= 1) {
          h.x = h.targetX;
          h.y = CONFIG.WATER_TOP;
          addSplash(h.x, CONFIG.WATER_TOP, 14, 150);
          addRipple(h.x, CONFIG.WATER_TOP);
          setPhase("sinking");
        }
        break;
      }
      case "sinking": {
        h.y = Math.min(h.targetY, h.y + CONFIG.SINK_SPEED * dt);
        consumePress();
        consumeRelease();
        if (h.y >= h.targetY - 0.5) setPhase("waiting");
        break;
      }
      case "waiting": {
        if (input.dy !== 0) {
          h.targetY = clamp(
            h.targetY + input.dy * CONFIG.DEPTH_SPEED * dt,
            CONFIG.WATER_TOP + 60,
            CONFIG.VH - 26
          );
        }
        if (input.dx !== 0) {
          h.targetX = clamp(
            h.targetX + input.dx * CONFIG.REEL_SPEED * dt,
            CONFIG.CAST_MIN_X - 120,
            CONFIG.CAST_MAX_X
          );
        }
        h.x = lerp(h.x, h.targetX, Math.min(1, dt * 6));
        h.y = lerp(h.y, h.targetY - (h.jigT > 0 ? 26 * (h.jigT / 0.32) : 0), Math.min(1, dt * 8));
        if (consumePress()) jig();
        consumeRelease();
        if (h.targetX <= CONFIG.CAST_MIN_X - 118) {
          state.cast.power = 0;
          state.cast.dir = 1;
          setPhase("aiming");
        }
        break;
      }
      case "biting": {
        state.bite.timer -= dt;
        h.y = h.targetY + Math.sin(state.time * 34) * 8;
        consumeRelease();
        if (consumePress()) {
          startReel(h.fish);
          break;
        }
        if (state.bite.timer <= 0) {
          const f = h.fish;
          loseFish(f ? f.species : null, "It got away\u2026", "Too slow on the strike", false);
        }
        break;
      }
      case "reeling": {
        const r = state.reel;
        const fish = h.fish;
        const s = fish.species;
        r.fightTime += dt;
        fish.bodyPhase += dt * (REEL_WRIGGLE_BODY_BASE + r.strain * REEL_WRIGGLE_BODY_STRAIN_MULT);
        fish.finPhase += dt * (REEL_WRIGGLE_FIN_BASE + r.strain * REEL_WRIGGLE_FIN_STRAIN_MULT);
        r.vel += (input.pressed ? CONFIG.REEL_LIFT : -CONFIG.REEL_GRAVITY) * dt;
        r.vel *= Math.pow(CONFIG.REEL_DAMP, dt * 60);
        r.marker += r.vel * dt;
        if (r.marker < 0) {
          r.marker = 0;
          r.vel *= -0.25;
        }
        if (r.marker > 1) {
          r.marker = 1;
          r.vel *= -0.25;
        }
        r.lungeIn -= dt;
        if (r.lungeIn <= 0) {
          r.lungeIn = s.lungeEvery * rand(0.8, 1.25);
          creatureTrait(r, s);
        }
        r.lungeT = Math.max(0, r.lungeT - dt);
        r.flash = Math.max(0, r.flash - dt);
        if (r.lungeT === 0) {
          r.zoneWidth = lerp(r.zoneWidth, r.baseWidth, Math.min(1, dt * 3));
          r.zoneSpeed = lerp(r.zoneSpeed, r.baseSpeed, Math.min(1, dt * 3));
        }
        r.zone += r.zoneDir * r.zoneSpeed * dt;
        const half = r.zoneWidth / 2;
        if (r.zone < half) {
          r.zone = half;
          r.zoneDir = 1;
        }
        if (r.zone > 1 - half) {
          r.zone = 1 - half;
          r.zoneDir = -1;
        }
        if (rng() < 0.6 * dt * (s.points >= 80 ? 2 : 1)) r.zoneDir *= -1;
        const inZone = Math.abs(r.marker - r.zone) <= half;
        state.effects.grip = Math.max(0, state.effects.grip - dt);
        r.inZoneT = inZone ? r.inZoneT + dt : 0;
        if (inZone) {
          r.progress = Math.min(1, r.progress + CONFIG.PROGRESS_RATE * r.pull * haulBonus(r) * dt);
          r.strain = Math.max(0, r.strain - CONFIG.STRAIN_RECOVER / r.grip * dt);
        } else if (state.effects.grip <= 0) {
          r.strain = Math.min(1, r.strain + CONFIG.STRAIN_RATE * r.grip * dt);
          if (r.strain > 0.01) r.neverStrained = false;
        }
        h.y = lerp(h.targetY, CONFIG.WATER_TOP + 30, r.progress);
        if (r.progress >= 1) {
          const mult = comboMult();
          const clean = r.neverStrained && !s.junk;
          const base = pointsFor(fish) * (fish.golden ? CONFIG.GOLDEN_MULT : 1);
          const pts = Math.round(base * (s.junk ? 1 : mult) * (clean ? CONFIG.CLEAN_CATCH_MULT : 1));
          const heavy = fish.sizeT > 0.82 ? "  \u2605 a monster of its kind" : "";
          const goldenTag = fish.golden ? "  \u2728 golden" : "";
          const title = s.junk ? "Junk!" : fish.golden ? "\u2728 Golden catch!" : fish.sizeT > 0.82 ? "Trophy catch!" : "Landed!";
          resolveCatch(
            s,
            true,
            title,
            s.junk ? s.name + " \u2014 " + fmtKg(fish.kg) + " of nothing" : s.name + "  \xB7  " + fmtKg(fish.kg) + "  \xB7  +" + pts + (mult > 1 ? "  (x" + mult + " combo)" : "") + (clean ? "  \u2713 clean catch" : "") + heavy + goldenTag,
            pts,
            fish.kg,
            clean,
            fish.golden,
            r.fightTime
          );
        } else if (r.strain >= 1 && !tryIronGrip()) {
          loseFish(
            s,
            "Line snapped!",
            fmtKg(fish.kg) + " of " + s.name + " \u2014 too much strain",
            true
          );
        }
        consumePress();
        consumeRelease();
        break;
      }
      case "resolving": {
        state.banner.t += dt;
        h.y = lerp(h.y, CONFIG.WATER_TOP - 40, Math.min(1, dt * 5));
        h.x = lerp(h.x, CONFIG.ROD_X, Math.min(1, dt * 5));
        consumePress();
        consumeRelease();
        if (state.banner.t >= CONFIG.BANNER_SECONDS) {
          state.banner = null;
          if (state.round.endPending || state.round.timeLeft <= 0) endRound();
          else {
            state.cast.power = 0;
            state.cast.dir = 1;
            setPhase("aiming");
          }
        }
        break;
      }
    }
    input.justPressed = false;
    input.justReleased = false;
    input.stepX = 0;
    input.stepY = 0;
  }

  // src/render-creatures.ts
  function idleFlinchK(f) {
    return Math.min(1, (f.flinchT || 0) / SPOOK_FLINCH_DURATION);
  }
  function crabDanceOffset(f) {
    const left = f.idleTicT || 0;
    if (f.species.shape !== "crab" || left <= 0) return 0;
    const elapsed = CRAB_DANCE_DURATION - left;
    const envelope = Math.sin(Math.PI * clamp(elapsed / CRAB_DANCE_DURATION, 0, 1));
    return Math.sin(elapsed * CRAB_DANCE_FREQ * Math.PI * 2) * CRAB_DANCE_AMP * envelope;
  }
  function swimPath(L, H, phase, amp, profile) {
    const N = 18;
    const waveAt = (t) => Math.sin(phase - t * 3.6) * amp * Math.pow(1 - t, 1.7);
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const t = i / N, x = (t - 0.5) * L, y = waveAt(t), hh = profile(t) * H;
      if (i === 0) ctx.moveTo(x, y - hh);
      else ctx.lineTo(x, y - hh);
    }
    for (let i = N; i >= 0; i--) {
      const t = i / N, x = (t - 0.5) * L, y = waveAt(t), hh = profile(t) * H;
      ctx.lineTo(x, y + hh);
    }
    ctx.closePath();
  }
  var PROFILE = {
    // Standard fish: widest just behind the head, tapering to a narrow peduncle.
    fish: (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.72) * (0.55 + 0.45 * t),
    // Marlin: long and slim, built for speed.
    marlin: (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.55)), 0.85) * 0.78,
    // Angler: almost all head, tapering to nothing.
    angler: (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.55) * (0.28 + 0.95 * Math.pow(t, 1.5)),
    // Shark: heavy through the shoulders, tapering to a pointed snout and a narrow tail.
    shark: (t) => Math.pow(Math.sin(Math.PI * t), 0.62) * (0.52 + 0.48 * Math.pow(t, 0.8))
  };
  function drawEye(x, y, r, blinking) {
    if (blinking) {
      ctx.strokeStyle = "#10131a";
      ctx.lineWidth = Math.max(1.4, r * 0.5);
      ctx.beginPath();
      ctx.moveTo(x - r, y);
      ctx.lineTo(x + r, y);
      ctx.stroke();
      return;
    }
    ctx.fillStyle = "#f6fbff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#10131a";
    ctx.beginPath();
    ctx.arc(x + r * 0.22, y, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawCreature(f, alpha, sizeOverride) {
    const s = f.species;
    const L = sizeOverride || s.length * (0.82 + 0.36 * (f.sizeT || 0));
    const H = L * 0.42;
    const body = f.bodyPhase !== void 0 ? f.bodyPhase : f.wobblePhase || 0;
    const fin = f.finPhase !== void 0 ? f.finPhase : body * 1.7;
    const blinking = (f.blinkT || 0) > 0;
    const ang = f.angle !== void 0 ? f.angle : f.dir < 0 ? Math.PI : 0;
    const flip = Math.cos(ang) < 0 ? -1 : 1;
    const flat = s.shape === "crab" || s.shape === "boot" || s.shape === "can" || s.shape === "jelly";
    const danceOffset = crabDanceOffset(f);
    const flinchK = idleFlinchK(f);
    ctx.save();
    ctx.translate(f.x + danceOffset, f.y);
    if (flat) {
      ctx.scale(flip, 1);
      if (s.shape === "jelly") ctx.rotate(f.idleSpin || 0);
    } else {
      ctx.rotate(ang);
      ctx.scale(1, flip);
    }
    if (flinchK > 0) ctx.scale(1 + flinchK * SPOOK_FLINCH_SCALE, 1 - flinchK * SPOOK_FLINCH_SCALE * 0.7);
    ctx.globalAlpha = alpha;
    if (f.golden) drawGoldenGlow(L, body, alpha);
    switch (s.shape) {
      case "fish": {
        const amp = H * 0.3;
        const tailY = Math.sin(body) * amp;
        const tailLean = Math.cos(body) * 0.55;
        ctx.fillStyle = s.accent;
        ctx.beginPath();
        ctx.moveTo(-L * 0.48, tailY);
        ctx.quadraticCurveTo(
          -L * 0.64,
          tailY - H * (0.68 + tailLean * 0.3),
          -L * 0.76,
          tailY - H * (0.55 + tailLean * 0.5)
        );
        ctx.lineTo(-L * 0.58, tailY);
        ctx.lineTo(-L * 0.76, tailY + H * (0.55 - tailLean * 0.5));
        ctx.quadraticCurveTo(-L * 0.64, tailY + H * (0.68 - tailLean * 0.3), -L * 0.48, tailY);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-L * 0.14, -H * 0.42);
        ctx.quadraticCurveTo(L * 0.02, -H * (1.02 + Math.sin(body * 0.9) * 0.08), L * 0.2, -H * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = s.color;
        swimPath(L, H, body, amp, PROFILE.fish);
        ctx.fill();
        if (s.id === "clown") {
          ctx.save();
          ctx.clip();
          ctx.fillStyle = s.accent;
          for (let i = 0; i < 3; i++) {
            const t = 0.34 + i * 0.21;
            const y = Math.sin(body - t * 3.6) * amp * Math.pow(1 - t, 1.7);
            ctx.save();
            ctx.translate((t - 0.5) * L, y);
            ctx.rotate(0.18);
            ctx.fillRect(-L * 0.035, -H, L * 0.07, H * 2);
            ctx.restore();
          }
          ctx.restore();
        }
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "rgba(0,0,0,0.16)";
        ctx.fillRect(-L, H * 0.1, L * 2, H);
        ctx.restore();
        ctx.fillStyle = s.accent;
        ctx.save();
        ctx.translate(L * 0.12, H * 0.18);
        ctx.rotate(0.5 + Math.sin(fin) * 0.45);
        ctx.beginPath();
        ctx.ellipse(0, L * 0.06, L * 0.1, L * 0.05, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawEye(L * 0.3, -H * 0.14, Math.max(2.4, L * 0.055), blinking);
        break;
      }
      case "marlin": {
        const amp = H * 0.34;
        const tailY = Math.sin(body) * amp;
        const lean = Math.cos(body) * 0.4;
        ctx.fillStyle = s.accent;
        ctx.beginPath();
        ctx.moveTo(-L * 0.42, tailY);
        ctx.quadraticCurveTo(-L * 0.6, tailY - H * 1, -L * 0.8, tailY - H * (1.05 + lean));
        ctx.quadraticCurveTo(-L * 0.58, tailY, -L * 0.8, tailY + H * (1.05 - lean));
        ctx.quadraticCurveTo(-L * 0.6, tailY + H * 1, -L * 0.42, tailY);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-L * 0.26, -H * 0.34);
        for (let i = 0; i <= 6; i++) {
          const t = i / 6, x = -L * 0.26 + t * L * 0.5;
          ctx.lineTo(x, -H * (0.34 + 1.15 * Math.sin(Math.PI * t)) - Math.sin(body * 1.4 + t * 3) * H * 0.1);
        }
        ctx.lineTo(L * 0.24, -H * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = s.color;
        swimPath(L, H, body, amp, PROFILE.marlin);
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = "rgba(220,238,255,0.30)";
        ctx.lineWidth = Math.max(2, L * 0.018);
        for (let i = 0; i < 5; i++) {
          const x = -L * 0.28 + i * L * 0.14;
          ctx.beginPath();
          ctx.moveTo(x, -H);
          ctx.lineTo(x - L * 0.05, H);
          ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = s.accent;
        ctx.lineWidth = Math.max(3, L * 0.032);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(L * 0.4, -H * 0.04);
        ctx.lineTo(L * 0.84, -H * 0.1);
        ctx.stroke();
        ctx.fillStyle = s.accent;
        ctx.save();
        ctx.translate(L * 0.06, H * 0.16);
        ctx.rotate(0.65 + Math.sin(fin * 0.8) * 0.3);
        ctx.beginPath();
        ctx.ellipse(0, L * 0.07, L * 0.13, L * 0.035, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawEye(L * 0.29, -H * 0.16, Math.max(2.4, L * 0.045), blinking);
        break;
      }
      case "puffer": {
        const p = 1 + (f.puff || 0) * 0.55;
        const r = L * 0.36 * p;
        const wob = Math.sin(body * 1.2) * L * 0.012;
        ctx.fillStyle = s.accent;
        ctx.save();
        ctx.translate(-r * 0.94, 0);
        ctx.rotate(Math.sin(body * 1.6) * 0.4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-L * 0.24, -H * 0.46);
        ctx.lineTo(-L * 0.14, 0);
        ctx.lineTo(-L * 0.24, H * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, r + wob, r - wob, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = s.accent;
        ctx.lineWidth = Math.max(2, L * 0.035);
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * Math.PI * 2 + Math.sin(body * 0.5) * 0.06;
          const r1 = r + L * (0.05 + (f.puff || 0) * 0.11);
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96);
          ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.stroke();
        }
        ctx.fillStyle = s.accent;
        [-1, 1].forEach((sgn) => {
          ctx.save();
          ctx.translate(r * 0.3, sgn * r * 0.52);
          ctx.rotate(sgn * (0.4 + Math.sin(fin * 1.6) * 0.5));
          ctx.beginPath();
          ctx.ellipse(0, 0, L * 0.09, L * 0.035, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        drawEye(r * 0.52, -r * 0.3, Math.max(2.6, L * 0.075), blinking);
        break;
      }
      case "squid": {
        const jet = f.jet || 0;
        const squeeze = 1 - jet * 0.22;
        ctx.strokeStyle = s.accent;
        ctx.lineWidth = Math.max(3, L * 0.05);
        ctx.lineCap = "round";
        for (let i = 0; i < 7; i++) {
          const off = (i - 3) * L * 0.055;
          const swing = Math.sin(body * 1.5 + i * 0.7) * L * 0.11 * (1 - jet * 0.6);
          const reach = L * (0.4 + jet * 0.22);
          ctx.beginPath();
          ctx.moveTo(-L * 0.22 + off * 0.3, off * 0.5);
          ctx.quadraticCurveTo(
            -L * 0.34 - reach * 0.4 + swing,
            off * 1.4 + swing,
            -L * 0.3 - reach + swing * 1.4,
            off * 2 + swing * 1.2
          );
          ctx.stroke();
        }
        ctx.fillStyle = s.accent;
        ctx.beginPath();
        ctx.moveTo(L * 0.1, -H * 0.3 * squeeze);
        ctx.quadraticCurveTo(L * 0.5, -H * (0.75 + Math.sin(fin) * 0.12), L * 0.46, H * 0.06);
        ctx.quadraticCurveTo(L * 0.3, -H * 0.1, L * 0.1, H * 0.22 * squeeze);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, L * 0.36 * (1 + jet * 0.1), H * 0.55 * squeeze, 0, 0, Math.PI * 2);
        ctx.fill();
        drawEye(-L * 0.13, H * 0.02, Math.max(2.8, L * 0.085), blinking);
        break;
      }
      case "crab": {
        const step = Math.sin(body * 2.2);
        ctx.strokeStyle = s.accent;
        ctx.lineWidth = Math.max(3, L * 0.055);
        ctx.lineCap = "round";
        for (let i = 0; i < 3; i++) {
          const lx = -L * 0.22 + i * L * 0.2;
          const ph = Math.sin(body * 2.2 + i * 1.1);
          ctx.beginPath();
          ctx.moveTo(lx, H * 0.18);
          ctx.quadraticCurveTo(
            lx - L * 0.12 + ph * L * 0.05,
            H * 0.42,
            lx - L * 0.16 + ph * L * 0.09,
            H * 0.66
          );
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(lx, H * 0.18);
          ctx.quadraticCurveTo(
            lx + L * 0.12 - ph * L * 0.05,
            H * 0.42,
            lx + L * 0.16 - ph * L * 0.09,
            H * 0.66
          );
          ctx.stroke();
        }
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.ellipse(0, step * L * 0.012, L * 0.4, H * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = s.accent;
        const snap = Math.abs(Math.sin(body * 1.1)) * 0.55;
        [-1, 1].forEach((sgn) => {
          ctx.save();
          ctx.translate(sgn * L * 0.44, -H * 0.12);
          ctx.rotate(sgn * (0.35 + snap));
          ctx.beginPath();
          ctx.ellipse(0, 0, L * 0.17, H * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.ellipse(L * 0.05, -H * 0.06, L * 0.1, H * 0.07, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = s.accent;
          ctx.restore();
        });
        [-1, 1].forEach((sgn) => {
          ctx.strokeStyle = s.accent;
          ctx.lineWidth = Math.max(2, L * 0.03);
          ctx.beginPath();
          ctx.moveTo(sgn * L * 0.11, -H * 0.18);
          ctx.lineTo(sgn * L * 0.13, -H * 0.42 - Math.sin(body + sgn) * L * 0.015);
          ctx.stroke();
          drawEye(
            sgn * L * 0.13,
            -H * 0.46 - Math.sin(body + sgn) * L * 0.015,
            Math.max(2.2, L * 0.055),
            blinking
          );
        });
        break;
      }
      case "angler": {
        const amp = H * 0.2;
        const glow = 0.55 + Math.sin(state.time * 3 + body) * 0.45;
        const tailY = Math.sin(body) * amp;
        ctx.fillStyle = s.accent;
        ctx.beginPath();
        ctx.moveTo(-L * 0.4, tailY);
        ctx.lineTo(-L * 0.62, tailY - H * (0.52 + Math.cos(body) * 0.2));
        ctx.lineTo(-L * 0.52, tailY);
        ctx.lineTo(-L * 0.62, tailY + H * (0.52 - Math.cos(body) * 0.2));
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = s.color;
        swimPath(L, H, body, amp, PROFILE.angler);
        ctx.fill();
        ctx.fillStyle = "#f4fbff";
        for (let i = 0; i < 7; i++) {
          const tx = L * 0.02 + i * L * 0.052;
          ctx.beginPath();
          ctx.moveTo(tx, H * 0.2);
          ctx.lineTo(tx + L * 0.026, H * 0.4);
          ctx.lineTo(tx + L * 0.052, H * 0.2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(2, L * 0.028);
        const lx = L * 0.52 + Math.sin(body * 0.8) * L * 0.05;
        const ly = -H * (1.05 + Math.cos(body * 0.8) * 0.1);
        ctx.beginPath();
        ctx.moveTo(L * 0.1, -H * 0.55);
        ctx.quadraticCurveTo(L * 0.4, -H * 1.55, lx, ly);
        ctx.stroke();
        ctx.save();
        ctx.globalAlpha = alpha * glow;
        ctx.fillStyle = s.accent;
        ctx.beginPath();
        ctx.arc(lx, ly, L * 0.085, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * glow * 0.26;
        ctx.beginPath();
        ctx.arc(lx, ly, L * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawEye(L * 0.22, -H * 0.24, Math.max(2.4, L * 0.055), blinking);
        break;
      }
      case "shark": {
        const hammerhead = s.id === "hammer";
        const amp = H * 0.22;
        const tailY = Math.sin(body) * amp;
        const lean = Math.cos(body) * 0.35;
        ctx.fillStyle = s.accent;
        ctx.beginPath();
        ctx.moveTo(-L * 0.42, tailY);
        ctx.quadraticCurveTo(-L * 0.58, tailY - H * 0.9, -L * 0.74, tailY - H * (1.35 + lean));
        ctx.quadraticCurveTo(-L * 0.56, tailY - H * 0.15, -L * 0.6, tailY);
        ctx.quadraticCurveTo(-L * 0.58, tailY + H * 0.5, -L * 0.68, tailY + H * (0.78 - lean));
        ctx.quadraticCurveTo(-L * 0.52, tailY + H * 0.3, -L * 0.42, tailY);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-L * 0.06, -H * 0.5);
        ctx.quadraticCurveTo(L * 0.02, -H * 1.7, L * 0.16, -H * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-L * 0.3, -H * 0.42);
        ctx.lineTo(-L * 0.24, -H * 0.82);
        ctx.lineTo(-L * 0.18, -H * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = s.color;
        swimPath(L, H, body, amp, PROFILE.shark);
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "rgba(240,246,252,0.55)";
        ctx.fillRect(-L, H * 0.16, L * 2, H);
        ctx.restore();
        ctx.strokeStyle = "rgba(20,28,38,0.45)";
        ctx.lineWidth = Math.max(1.6, L * 0.012);
        for (let i = 0; i < 5; i++) {
          const gx = L * 0.14 + i * L * 0.035;
          ctx.beginPath();
          ctx.moveTo(gx, -H * 0.2);
          ctx.lineTo(gx - L * 0.01, H * 0.16);
          ctx.stroke();
        }
        ctx.fillStyle = s.accent;
        ctx.save();
        ctx.translate(L * 0.1, H * 0.3);
        ctx.rotate(0.5 + Math.sin(fin * 0.5) * 0.12);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(L * 0.06, L * 0.2);
        ctx.lineTo(-L * 0.16, L * 0.06);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        if (hammerhead) {
          ctx.fillStyle = s.color;
          roundRect(L * 0.36, -H * 0.72, L * 0.13, H * 1.44, L * 0.05);
          ctx.fill();
          ctx.fillStyle = s.accent;
          ctx.beginPath();
          ctx.arc(L * 0.425, -H * 0.6, L * 0.028, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(L * 0.425, H * 0.6, L * 0.028, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#f4fbff";
          for (let i = 0; i < 5; i++) {
            const tx = L * 0.26 + i * L * 0.035;
            ctx.beginPath();
            ctx.moveTo(tx, H * 0.12);
            ctx.lineTo(tx + L * 0.016, H * 0.24);
            ctx.lineTo(tx + L * 0.034, H * 0.12);
            ctx.closePath();
            ctx.fill();
          }
          drawEye(L * 0.33, -H * 0.16, Math.max(2.2, L * 0.026), blinking);
        }
        break;
      }
      case "ray": {
        const flap = Math.sin(body * 0.9);
        const span = H * 2.5;
        ctx.fillStyle = s.color;
        [-1, 1].forEach((sgn) => {
          ctx.beginPath();
          ctx.moveTo(L * 0.16, sgn * H * 0.1);
          ctx.quadraticCurveTo(
            -L * 0.02,
            sgn * span * 0.55 + flap * sgn * H * 0.55,
            -L * 0.3,
            sgn * span * 0.42 + flap * sgn * H * 0.85
          );
          ctx.quadraticCurveTo(-L * 0.14, sgn * H * 0.28, -L * 0.2, sgn * H * 0.05);
          ctx.closePath();
          ctx.fill();
        });
        ctx.beginPath();
        ctx.ellipse(0, 0, L * 0.3, H * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = s.accent;
        for (let i = 0; i < 5; i++) {
          const a = i * 1.9;
          ctx.globalAlpha = alpha * 0.5;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * L * 0.14, Math.sin(a) * H * 0.26, L * 0.022, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(2, L * 0.018);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-L * 0.28, 0);
        ctx.quadraticCurveTo(-L * 0.52, flap * H * 0.3, -L * 0.74, flap * H * 0.55);
        ctx.stroke();
        ctx.fillStyle = s.accent;
        [-1, 1].forEach((sgn) => {
          ctx.beginPath();
          ctx.ellipse(L * 0.3, sgn * H * 0.2, L * 0.06, H * 0.1, sgn * 0.4, 0, Math.PI * 2);
          ctx.fill();
        });
        drawEye(L * 0.24, -H * 0.3, Math.max(2, L * 0.022), blinking);
        break;
      }
      case "jelly": {
        const pulse = Math.sin(body * 1.3);
        const rw = L * 0.36 * (1 + pulse * 0.14);
        const rh = L * 0.3 * (1 - pulse * 0.18);
        ctx.strokeStyle = s.accent;
        ctx.lineWidth = Math.max(1.6, L * 0.022);
        ctx.lineCap = "round";
        for (let i = 0; i < 7; i++) {
          const off = (i - 3) * rw * 0.26;
          const sway = Math.sin(body * 1.1 + i * 0.8) * L * 0.06;
          ctx.globalAlpha = alpha * 0.75;
          ctx.beginPath();
          ctx.moveTo(off, rh * 0.55);
          ctx.quadraticCurveTo(off + sway, rh * 1.5, off + sway * 1.6, rh * 2.4);
          ctx.stroke();
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.save();
        ctx.globalAlpha = alpha * 0.55;
        ctx.beginPath();
        ctx.ellipse(0, 0, rw, rh, 0, Math.PI, Math.PI * 2);
        ctx.lineTo(rw, rh * 0.35);
        ctx.quadraticCurveTo(0, rh * 0.85, -rw, rh * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = s.accent;
        ctx.lineWidth = Math.max(1.5, L * 0.02);
        ctx.globalAlpha = alpha * 0.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, rw, rh, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.accent;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.arc(i * rw * 0.38, -rh * 0.25, L * 0.025, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "boot": {
        ctx.rotate(Math.sin(body * 0.5) * 0.12);
        ctx.fillStyle = s.color;
        roundRect(-L * 0.3, -H * 0.9, L * 0.5, H * 1.6, 6);
        ctx.fill();
        roundRect(-L * 0.3, H * 0.3, L * 0.95, H * 0.4, 6);
        ctx.fill();
        ctx.fillStyle = s.accent;
        roundRect(-L * 0.32, H * 0.6, L * 1, H * 0.22, 4);
        ctx.fill();
        break;
      }
      case "can": {
        ctx.rotate(Math.sin(body * 0.4) * 0.16);
        ctx.fillStyle = s.color;
        roundRect(-L * 0.35, -H * 0.7, L * 0.7, H * 1.4, 5);
        ctx.fill();
        ctx.fillStyle = s.accent;
        ctx.fillRect(-L * 0.35, -H * 0.2, L * 0.7, H * 0.16);
        ctx.fillRect(-L * 0.35, H * 0.2, L * 0.7, H * 0.1);
        break;
      }
    }
    if (f.golden) drawGoldenSparkle(L, H, body, alpha);
    ctx.restore();
  }
  function drawGoldenGlow(L, phase, alpha) {
    const pulse = 0.5 + Math.sin(state.time * 3 + phase) * 0.5;
    const glowR = L * 0.95;
    const grad = ctx.createRadialGradient(0, 0, L * 0.1, 0, 0, glowR);
    grad.addColorStop(0, "rgba(255, 214, 90, " + (0.22 + pulse * 0.18).toFixed(3) + ")");
    grad.addColorStop(1, "rgba(255, 214, 90, 0)");
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function goldenGlint(sx, sy, r) {
    ctx.beginPath();
    ctx.moveTo(sx, sy - r);
    ctx.lineTo(sx + r * 0.28, sy - r * 0.28);
    ctx.lineTo(sx + r, sy);
    ctx.lineTo(sx + r * 0.28, sy + r * 0.28);
    ctx.lineTo(sx, sy + r);
    ctx.lineTo(sx - r * 0.28, sy + r * 0.28);
    ctx.lineTo(sx - r, sy);
    ctx.lineTo(sx - r * 0.28, sy - r * 0.28);
    ctx.closePath();
    ctx.fill();
  }
  function drawGoldenSparkle(L, H, phase, alpha) {
    const tw = Math.sin(state.time * 5 + phase) * 0.5 + 0.5;
    ctx.save();
    ctx.globalAlpha = alpha * (0.35 + tw * 0.65);
    ctx.fillStyle = "#fff3c4";
    goldenGlint(L * 0.05, -H * 0.5, L * 0.05);
    goldenGlint(-L * 0.15, H * 0.32, L * 0.035);
    ctx.restore();
  }
  var SHADOW_TINT = "8, 20, 32";
  function shadowAlpha(y) {
    const t = clamp((y - CONFIG.WATER_TOP) / (CONFIG.VH - CONFIG.WATER_TOP), 0, 1);
    return lerp(0.42, 0.17, t);
  }
  function drawShadow(f, alphaOverride, sizeOverride) {
    const s = f.species;
    const L = sizeOverride || s.length * (0.82 + 0.36 * (f.sizeT || 0));
    const H = L * 0.42;
    const body = f.bodyPhase || 0;
    const ang = f.angle !== void 0 ? f.angle : f.dir < 0 ? Math.PI : 0;
    const flip = Math.cos(ang) < 0 ? -1 : 1;
    const flat = s.shape === "crab" || s.shape === "boot" || s.shape === "can" || s.shape === "jelly";
    const danceOffset = crabDanceOffset(f);
    const flinchK = idleFlinchK(f);
    ctx.save();
    ctx.translate(f.x + danceOffset, f.y);
    if (flat) {
      ctx.scale(flip, 1);
      if (s.shape === "jelly") ctx.rotate(f.idleSpin || 0);
    } else {
      ctx.rotate(ang);
      ctx.scale(1, flip);
    }
    if (flinchK > 0) ctx.scale(1 + flinchK * SPOOK_FLINCH_SCALE, 1 - flinchK * SPOOK_FLINCH_SCALE * 0.7);
    const baseAlpha = alphaOverride !== void 0 ? alphaOverride : shadowAlpha(f.y);
    const shAlpha = f.phantom ? Math.min(0.8, baseAlpha * 1.9) : baseAlpha;
    ctx.fillStyle = alphaOverride !== void 0 ? "rgba(190, 226, 255, " + shAlpha + ")" : "rgba(" + SHADOW_TINT + ", " + shAlpha.toFixed(3) + ")";
    ctx.strokeStyle = ctx.fillStyle;
    if (f.golden) drawGoldenGlow(L, body, 1);
    const amp = H * 0.28;
    const tailY = Math.sin(body) * amp;
    switch (s.shape) {
      case "fish":
      case "marlin":
      case "shark":
      case "angler": {
        const prof = s.shape === "marlin" ? PROFILE.marlin : s.shape === "shark" ? PROFILE.shark : s.shape === "angler" ? PROFILE.angler : PROFILE.fish;
        ctx.beginPath();
        ctx.moveTo(-L * 0.44, tailY);
        ctx.lineTo(-L * 0.74, tailY - H * 0.85);
        ctx.lineTo(-L * 0.6, tailY);
        ctx.lineTo(-L * 0.74, tailY + H * 0.85);
        ctx.closePath();
        ctx.fill();
        if (s.shape === "shark" || s.shape === "marlin") {
          ctx.beginPath();
          ctx.moveTo(-L * 0.1, -H * 0.5);
          ctx.quadraticCurveTo(L * 0.01, -H * 1.55, L * 0.16, -H * 0.48);
          ctx.closePath();
          ctx.fill();
        }
        swimPath(L, H, body, amp, prof);
        ctx.fill();
        break;
      }
      case "puffer": {
        const r = L * 0.36 * (1 + (f.puff || 0) * 0.55);
        ctx.beginPath();
        ctx.moveTo(-r * 0.9, 0);
        ctx.lineTo(-r * 1.5, -H * 0.45);
        ctx.lineTo(-r * 1.3, 0);
        ctx.lineTo(-r * 1.5, H * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "squid": {
        ctx.lineWidth = Math.max(3, L * 0.05);
        ctx.lineCap = "round";
        for (let i = 0; i < 6; i++) {
          const off = (i - 2.5) * L * 0.06;
          const swing = Math.sin(body * 1.5 + i * 0.7) * L * 0.1;
          ctx.beginPath();
          ctx.moveTo(-L * 0.2, off * 0.5);
          ctx.quadraticCurveTo(-L * 0.42 + swing, off * 1.5, -L * 0.62 + swing, off * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.ellipse(0, 0, L * 0.36, H * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "ray": {
        const flapT = Math.sin(body * 0.9);
        [-1, 1].forEach((sgn) => {
          ctx.beginPath();
          ctx.moveTo(L * 0.16, sgn * H * 0.1);
          ctx.quadraticCurveTo(
            -L * 0.02,
            sgn * H * 1.35 + flapT * sgn * H * 0.5,
            -L * 0.3,
            sgn * H * 1.05 + flapT * sgn * H * 0.8
          );
          ctx.quadraticCurveTo(-L * 0.14, sgn * H * 0.28, -L * 0.2, sgn * H * 0.05);
          ctx.closePath();
          ctx.fill();
        });
        ctx.beginPath();
        ctx.ellipse(0, 0, L * 0.3, H * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "crab": {
        ctx.lineWidth = Math.max(3, L * 0.055);
        ctx.lineCap = "round";
        for (let i = 0; i < 3; i++) {
          const lx = -L * 0.22 + i * L * 0.2, ph = Math.sin(body * 2.2 + i * 1.1);
          ctx.beginPath();
          ctx.moveTo(lx, H * 0.18);
          ctx.lineTo(lx - L * 0.16 + ph * L * 0.08, H * 0.64);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(lx, H * 0.18);
          ctx.lineTo(lx + L * 0.16 - ph * L * 0.08, H * 0.64);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.ellipse(0, 0, L * 0.4, H * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        [-1, 1].forEach((sgn) => {
          ctx.beginPath();
          ctx.ellipse(sgn * L * 0.46, -H * 0.12, L * 0.16, H * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case "jelly": {
        const pulse = Math.sin(body * 1.3);
        const rw = L * 0.36 * (1 + pulse * 0.14), rh = L * 0.3 * (1 - pulse * 0.18);
        ctx.lineWidth = Math.max(1.8, L * 0.022);
        ctx.lineCap = "round";
        for (let i = 0; i < 6; i++) {
          const off = (i - 2.5) * rw * 0.28, sway = Math.sin(body * 1.1 + i * 0.8) * L * 0.06;
          ctx.beginPath();
          ctx.moveTo(off, rh * 0.5);
          ctx.quadraticCurveTo(off + sway, rh * 1.5, off + sway * 1.6, rh * 2.3);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.ellipse(0, 0, rw, rh, 0, Math.PI, Math.PI * 2);
        ctx.lineTo(rw, rh * 0.35);
        ctx.quadraticCurveTo(0, rh * 0.85, -rw, rh * 0.35);
        ctx.closePath();
        ctx.fill();
        break;
      }
      default: {
        ctx.rotate(Math.sin(body * 0.4) * 0.14);
        ctx.beginPath();
        ctx.ellipse(0, 0, L * 0.34, H * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
    ctx.restore();
  }
  function drawFish() {
    for (const f of state.fish) {
      if (CONFIG.HIDE_FISH) {
        drawShadow(f);
        if (f.mood === "interested") {
          const wob = Math.sin(state.time * 6 + f.bodyPhase) * 0.5 + 0.5;
          ctx.save();
          ctx.globalAlpha = 0.22 + wob * 0.16;
          ctx.strokeStyle = "#cfe9ff";
          ctx.lineWidth = 2;
          for (let i = 0; i < 2; i++) {
            const t = (state.time * 0.9 + i * 0.5) % 1;
            ctx.globalAlpha = 0.3 - t * 0.24;
            ctx.beginPath();
            ctx.ellipse(f.x, f.y, 16 + t * 34, 8 + t * 16, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
          text("!", f.x, f.y - 26, 22, "rgba(255,230,163,0.85)", "center", 800);
        } else if (f.mood === "spooked") {
          ctx.save();
          ctx.globalAlpha = 0.3;
          ctx.strokeStyle = "#ff9d9d";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(f.x, f.y, 22, 10, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          text("?", f.x, f.y - 24, 22, "rgba(255,140,140,0.8)", "center", 800);
        }
        continue;
      }
      if (f.mood === "interested") {
        ctx.save();
        ctx.globalAlpha = 0.32;
        ctx.strokeStyle = "#ffe6a3";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.species.length * 0.72 + Math.sin(state.time * 8) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        text("!", f.x, f.y - f.species.length * 0.8, 22, "rgba(255,230,163,0.9)", "center", 800);
      } else if (f.mood === "spooked") {
        text("?", f.x, f.y - f.species.length * 0.8, 22, "rgba(255,140,140,0.9)", "center", 800);
      }
      drawCreature(f, 1);
    }
  }
  function traceRodLine(tipX, tipY, cx, cy, endX, endY, amp) {
    ctx.beginPath();
    if (amp < 0.05) {
      ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo(cx, cy, endX, endY);
      return;
    }
    for (let i = 0; i <= LINE_VIBE_SEGMENTS; i++) {
      const t = i / LINE_VIBE_SEGMENTS, mt = 1 - t;
      const x = mt * mt * tipX + 2 * mt * t * cx + t * t * endX;
      const y = mt * mt * tipY + 2 * mt * t * cy + t * t * endY;
      const dx = 2 * mt * (cx - tipX) + 2 * t * (endX - cx);
      const dy = 2 * mt * (cy - tipY) + 2 * t * (endY - cy);
      const dlen = Math.hypot(dx, dy) || 1;
      const nx = -dy / dlen, ny = dx / dlen;
      const taper = Math.sin(Math.PI * t);
      const noise = Math.sin(state.time * LINE_VIBE_FREQ + t * 21.4) * 0.6 + Math.sin(state.time * LINE_VIBE_FREQ * 1.7 + t * 11.7) * 0.4;
      const off = amp * taper * noise;
      const px = x + nx * off, py = y + ny * off;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  }
  function drawLineAndHook() {
    const h = state.hook;
    const biting = state.phase === "biting";
    const inWater = state.phase === "sinking" || state.phase === "waiting" || state.phase === "biting";
    const bob = biting ? Math.sin(state.time * 30) * 6 : 0;
    const floatX = h.x, floatY = CONFIG.WATER_TOP + bob;
    const lineEndX = inWater ? floatX : h.x;
    const lineEndY = inWater ? floatY : h.y;
    const tip = getRodTip(state.rodBend);
    const lineDist = Math.hypot(lineEndX - tip.x, lineEndY - tip.y);
    const reach = clamp(lineDist * 0.35, 20, 90);
    const cx = tip.x + tip.dirX * reach;
    const cy = tip.y + tip.dirY * reach;
    const activeReel = state.phase === "reeling" ? state.reel : null;
    const strainT = activeReel ? clamp((activeReel.strain - LINE_VIBE_STRAIN_START) / (1 - LINE_VIBE_STRAIN_START), 0, 1) : 0;
    const vibeAmp = strainT * LINE_VIBE_MAX_AMP;
    ctx.strokeStyle = "rgba(4, 10, 18, 0.30)";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    traceRodLine(tip.x, tip.y, cx, cy, lineEndX, lineEndY, vibeAmp);
    ctx.stroke();
    ctx.strokeStyle = "rgba(232, 244, 255, 0.85)";
    ctx.lineWidth = 1.6;
    traceRodLine(tip.x, tip.y, cx, cy, lineEndX, lineEndY, vibeAmp);
    ctx.stroke();
    for (const p of state.pulses) {
      ctx.save();
      ctx.globalAlpha = (p.big ? 0.55 : 0.4) * (1 - p.t / 0.9);
      ctx.strokeStyle = p.big ? "#9df3bd" : "#ffe08a";
      ctx.lineWidth = p.big ? 5 : 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 20 + p.t * (p.big ? CHUM_RADIUS / 0.9 : 240), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (inWater) {
      const leaderGrad = ctx.createLinearGradient(floatX, floatY, h.x, h.y);
      leaderGrad.addColorStop(0, "rgba(232, 244, 255, 0.55)");
      leaderGrad.addColorStop(1, "rgba(232, 244, 255, 0.10)");
      ctx.strokeStyle = leaderGrad;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(floatX, floatY);
      ctx.lineTo(h.x, h.y);
      ctx.stroke();
      ctx.fillStyle = "#e34b4b";
      ctx.beginPath();
      ctx.arc(floatX, floatY - 8, 11, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#f6f6f6";
      ctx.beginPath();
      ctx.arc(floatX, floatY - 8, 11, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = "rgba(200, 240, 255, 0.30)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 2; i++) {
        const t = (state.time * 0.8 + i * 0.5) % 1;
        ctx.globalAlpha = 0.35 * (1 - t);
        ctx.beginPath();
        ctx.ellipse(floatX, floatY + 2, 16 + t * 46, 5 + t * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = h.jigT > 0 ? "#ffe08a" : "#9fd8ff";
    ctx.beginPath();
    ctx.ellipse(h.x, h.y - 2, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#dfe8f2";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(h.x, h.y + 10, 7, Math.PI * 0.15, Math.PI * 1.15);
    ctx.stroke();
    if (h.fish) {
      const reeling = state.phase === "reeling";
      const shape = {
        x: h.x - 10,
        y: h.y + 22,
        dir: -1,
        angle: Math.PI,
        species: h.fish.species,
        sizeT: h.fish.sizeT,
        bodyPhase: reeling ? h.fish.bodyPhase : state.time * BITE_WRIGGLE_BODY_RATE,
        finPhase: reeling ? h.fish.finPhase : state.time * BITE_WRIGGLE_FIN_RATE,
        puff: h.fish.puff,
        golden: h.fish.golden
      };
      if (!CONFIG.HIDE_FISH || reeling) drawCreature(shape, 1);
      else if (state.phase === "biting") drawShadow(shape);
    }
    if (biting) {
      const pulse = 0.6 + Math.sin(state.time * 12) * 0.4;
      ctx.save();
      ctx.globalAlpha = pulse;
      text(
        CONFIG.HIDE_FISH ? "SOMETHING\u2019S ON!" : "FISH ON!",
        h.x,
        CONFIG.WATER_TOP - 52,
        44,
        "#ffdf6b",
        "center",
        800
      );
      ctx.restore();
      const w = 220, x = h.x - w / 2, y = CONFIG.WATER_TOP - 38;
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      roundRect(x, y, w, 8, 4);
      ctx.fill();
      ctx.fillStyle = "#ffdf6b";
      roundRect(x, y, w * clamp(state.bite.timer / gear.reactWindow(), 0, 1), 8, 4);
      ctx.fill();
    }
  }

  // src/render-panels.ts
  var HOW_TO_PLAY = [
    {
      n: "1",
      head: "CAST",
      key: "hold SPACE, then let go",
      body: "The power bar sweeps left to right. Let go to drop your lure where the\nring shows \u2014 near the dock for small fry, far out for the big money."
    },
    {
      n: "2",
      head: "HUNT",
      key: "arrow keys / on-screen pad",
      body: "Steer the lure while it's down: \u25C0 \u25B6 reels it in and out, \u25B2 \u25BC changes depth.\nEach creature lives at its own depth and distance, so go to where yours is."
    },
    {
      n: "3",
      head: "JIG",
      key: "tap SPACE",
      body: "You cannot see what is down there. A twitch of the lure pulls nearby\ncreatures in \u2014 watch the water for a stirring ring and a \u201C!\u201D. Jig one that is\nalready coming, though, and you may spook it (\u201C?\u201D) and lose it."
    },
    {
      n: "4",
      head: "FIGHT",
      key: "hold and release SPACE",
      body: "Something bites \u2014 tap fast to set the hook. Only then do you see what\nyou caught. Hold to raise the yellow marker, release to let it fall,\nand keep it in the moving green zone. CATCH fills while you're on it,\nSTRAIN while you're off it \u2014 a full STRAIN bar snaps the line."
    }
  ];
  var HELP_FOOT = "M mutes  \xB7  L opens your logbook  \xB7  H opens this help any time \u2014 the round pauses";
  function howToPanelHeight() {
    let h = 82;
    HOW_TO_PLAY.forEach((st) => {
      h += 36 + st.body.split("\n").length * 21 + 16;
    });
    return h + 34;
  }
  function drawHowToPanel(x, y, w, titleText) {
    const h = howToPanelHeight();
    ctx.fillStyle = "rgba(6, 18, 34, 0.94)";
    roundRect(x, y, w, h, 20);
    ctx.fill();
    ctx.strokeStyle = "rgba(190, 233, 255, 0.30)";
    ctx.lineWidth = 2;
    roundRect(x, y, w, h, 20);
    ctx.stroke();
    text(titleText, x + w / 2, y + 42, 28, "#ffffff", "center", 800);
    let ly = y + 82;
    HOW_TO_PLAY.forEach((st) => {
      ctx.fillStyle = "rgba(120, 200, 255, 0.16)";
      ctx.beginPath();
      ctx.arc(x + 44, ly + 4, 17, 0, Math.PI * 2);
      ctx.fill();
      text(st.n, x + 44, ly + 11, 20, "#8fd4ff", "center", 800);
      text(st.head, x + 74, ly + 12, 22, "#ffffff", "left", 800);
      font(22, 800);
      text(
        "\u2014 " + st.key,
        x + 74 + ctx.measureText(st.head).width + 10,
        ly + 12,
        18,
        "#ffdf6b",
        "left",
        600
      );
      const lines = st.body.split("\n");
      lines.forEach((line, i) => {
        text(line, x + 74, ly + 36 + i * 21, 17, "rgba(216,232,246,0.88)", "left", 500);
      });
      ly += 36 + lines.length * 21 + 16;
    });
    text(HELP_FOOT, x + w / 2, y + h - 16, 16, "rgba(207,233,255,0.55)", "center", 500);
    return h;
  }
  function rosterCols() {
    const n = SPECIES.filter((s) => !s.junk).length;
    return clamp(Math.ceil(n / 4), 4, 6);
  }
  function rosterStep(cols) {
    return Math.min(118, 480 / (cols - 1));
  }
  function rosterCaptionY(cy, rowGap) {
    const n = SPECIES.filter((s) => !s.junk).length;
    const rows = Math.ceil(n / rosterCols());
    return cy + (rows - 1) * rowGap + 92;
  }
  function drawRoster(cx, cy, perRow, step, rowGap) {
    const shown = SPECIES.filter((s) => !s.junk).sort((a, b) => a.points - b.points);
    const cols = perRow || 7, sp = step || 92, rg = rowGap || 96;
    shown.forEach((s, i) => {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, shown.length - row * cols);
      const idx = i % cols;
      const x = cx - (inRow - 1) * sp / 2 + idx * sp;
      const y = cy + row * rg;
      drawCreature(
        {
          x,
          y,
          dir: 1,
          species: s,
          sizeT: 0.5,
          bodyPhase: state.time * 3 + i,
          finPhase: state.time * 5 + i,
          puff: 0
        },
        0.95,
        Math.min(58, s.length * 0.62)
      );
      text("~" + s.points, x, y + 34, 16, "#ffdf6b", "center", 700);
      text(s.tier, x, y + 50, 13, TIER_COLOR[s.tier], "center", 600);
      text(s.weight[0] + "\u2013" + s.weight[1] + "kg", x, y + 65, 12, "rgba(207,233,255,0.5)", "center", 500);
    });
    text(
      "heavier fish fight harder and pay more \u2014 weight is rolled per catch",
      cx,
      rosterCaptionY(cy, rg),
      17,
      "rgba(207,233,255,0.65)",
      "center",
      500
    );
  }
  function titleShopRect() {
    const cx = 46 + 660 + (CONFIG.VW - 46 - 660 - 46) / 2 + 8;
    const capY = rosterCaptionY(206, 88);
    return { x: cx - 124, y: capY + 114, w: 248, h: 40 };
  }
  function logbookTabRect(tab) {
    const w = 190, h = 34, gap = 14;
    const x = tab === "achievements" ? 56 + w + gap : 56;
    return { x, y: 98, w, h };
  }
  function drawTitle() {
    if (state.phase !== "ready") return;
    const enterE = clamp(state.titleEnterT / TITLE_ENTER_DURATION, 0, 1);
    const enter = enterE * enterE * (3 - 2 * enterE);
    ctx.save();
    ctx.globalAlpha = enter;
    ctx.translate(0, (1 - enter) * -TITLE_DROP_PX);
    ctx.fillStyle = "rgba(3, 10, 20, 0.72)";
    ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
    text("DOCKSIDE", 56, 82, 58, "#ffffff", "left", 800);
    text("a 90-second fishing mini-game", 56, 112, 21, "rgba(207,233,255,0.75)", "left", 500);
    const panelW = 660;
    drawHowToPanel(46, 134, panelW, "HOW TO PLAY");
    const cx = 46 + panelW + (CONFIG.VW - 46 - panelW - 46) / 2 + 8;
    text("WHAT MIGHT BE DOWN THERE", cx, 172, 24, "#ffffff", "center", 800);
    const rCols = rosterCols();
    drawRoster(cx, 206, rCols, rosterStep(rCols), 88);
    const capY = rosterCaptionY(206, 88);
    text(
      "You cannot see them swimming \u2014 you find out what you hooked when you pull.",
      cx,
      capY + 26,
      15,
      "rgba(207,233,255,0.62)",
      "center",
      500
    );
    text(
      "Land catches back to back for a combo, up to x" + CONFIG.COMBO_MAX + ".",
      cx,
      capY + 50,
      17,
      "#ffdf6b",
      "center",
      600
    );
    if (state.best > 0) text(
      "Best " + state.best + (state.heaviest > 0 ? "   \xB7   heaviest " + fmtKg(state.heaviest) : "") + (state.stats.bestCatchPoints > 0 ? "   \xB7   top catch " + state.stats.bestCatchPoints + " pts" : ""),
      cx,
      capY + 76,
      16,
      "#ffdf6b",
      "center",
      700
    );
    const pulse = 0.55 + Math.sin(state.time * 3) * 0.45;
    ctx.save();
    ctx.globalAlpha = pulse;
    text("Press SPACE or tap to start", cx, capY + 102, 24, "#ffffff", "center", 800);
    ctx.restore();
    const b = titleShopRect();
    ctx.fillStyle = "rgba(255, 223, 107, 0.12)";
    roundRect(b.x, b.y, b.w, b.h, 11);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 223, 107, 0.55)";
    ctx.lineWidth = 2;
    roundRect(b.x, b.y, b.w, b.h, 11);
    ctx.stroke();
    text("TACKLE SHOP", b.x + 16, b.y + 25, 17, "#ffdf6b", "left", 800);
    text("\u2605 " + state.coins, b.x + b.w - 34, b.y + 25, 15, "rgba(224,238,250,0.8)", "right", 700);
    text("S", b.x + b.w - 17, b.y + 25, 15, "rgba(255,223,107,0.6)", "center", 800);
    ctx.restore();
  }
  function drawGearIcon(kind, cx, cy, r, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(2, r * 0.16);
    ctx.lineCap = "round";
    switch (kind) {
      case "hook":
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(0, r * 0.1);
        ctx.arc(-r * 0.42, r * 0.1, r * 0.42, 0, Math.PI * 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.84, r * 0.1);
        ctx.lineTo(-r * 0.5, -r * 0.3);
        ctx.stroke();
        break;
      case "line":
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          for (let t = 0; t <= 10; t++) {
            const y = -r + t / 10 * r * 2;
            const x = Math.sin(t * 0.9 + i * 2) * r * 0.22 + i * r * 0.32;
            if (t === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        break;
      case "reel":
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3);
          ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      case "lure": {
        const g = 0.6 + Math.sin(state.time * 4) * 0.4;
        ctx.save();
        ctx.globalAlpha = g * 0.35;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.4, r * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "nerve":
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.5);
        ctx.lineTo(0, 0);
        ctx.lineTo(r * 0.42, r * 0.2);
        ctx.stroke();
        break;
      case "bait":
        ctx.beginPath();
        ctx.moveTo(r * 0.7, 0);
        ctx.quadraticCurveTo(0, -r * 0.7, -r * 0.5, 0);
        ctx.quadraticCurveTo(0, r * 0.7, r * 0.7, 0);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-r * 0.5, 0);
        ctx.lineTo(-r * 0.9, -r * 0.4);
        ctx.lineTo(-r * 0.86, r * 0.4);
        ctx.closePath();
        ctx.fill();
        break;
      case "chum":
        for (let i = 0; i < 7; i++) {
          const a = i * 2.4, rr = r * (0.25 + i % 3 * 0.28);
          ctx.beginPath();
          ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, r * 0.13, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case "trophy":
        ctx.beginPath();
        ctx.moveTo(-r * 0.5, -r * 0.7);
        ctx.lineTo(r * 0.5, -r * 0.7);
        ctx.quadraticCurveTo(r * 0.42, r * 0.25, 0, r * 0.35);
        ctx.quadraticCurveTo(-r * 0.42, r * 0.25, -r * 0.5, -r * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = Math.max(2, r * 0.13);
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, r * 0.4);
        ctx.lineTo(r * 0.2, r * 0.4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, r * 0.35);
        ctx.lineTo(0, r * 0.75);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.45, r * 0.85);
        ctx.lineTo(r * 0.45, r * 0.85);
        ctx.stroke();
        break;
      case "grip":
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.9);
        ctx.lineTo(r * 0.7, -r * 0.5);
        ctx.lineTo(r * 0.55, r * 0.45);
        ctx.lineTo(0, r * 0.9);
        ctx.lineTo(-r * 0.55, r * 0.45);
        ctx.lineTo(-r * 0.7, -r * 0.5);
        ctx.closePath();
        ctx.fill();
        break;
      case "haul":
        ctx.beginPath();
        ctx.moveTo(r * 0.25, -r * 0.95);
        ctx.lineTo(-r * 0.45, r * 0.12);
        ctx.lineTo(r * 0.02, r * 0.12);
        ctx.lineTo(-r * 0.22, r * 0.95);
        ctx.lineTo(r * 0.55, -r * 0.18);
        ctx.lineTo(r * 0.05, -r * 0.18);
        ctx.closePath();
        ctx.fill();
        break;
    }
    ctx.restore();
  }
  function drawSelGlow(r) {
    const pulse = 0.5 + Math.sin(state.time * SHOP_SEL_PULSE_SPEED) * 0.5;
    ctx.save();
    ctx.shadowColor = "#ffdf6b";
    ctx.shadowBlur = SHOP_SEL_GLOW_MIN + pulse * SHOP_SEL_GLOW_RANGE;
    ctx.strokeStyle = "rgba(255, 223, 107, " + (0.3 + pulse * 0.4).toFixed(2) + ")";
    ctx.lineWidth = 2;
    roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 16);
    ctx.stroke();
    ctx.restore();
  }
  function drawShop() {
    if (state.phase !== "shop") return;
    ctx.fillStyle = "rgba(3, 10, 20, 0.86)";
    ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
    text("TACKLE SHOP", CONFIG.VW / 2, 62, 38, "#ffffff", "center", 800);
    text(
      "Everything here is permanent and passive. Gear shifts your numbers; skills watch for a moment and act.",
      CONFIG.VW / 2,
      88,
      17,
      "rgba(207,233,255,0.7)",
      "center",
      500
    );
    const walletW = 300;
    ctx.fillStyle = "rgba(255, 223, 107, 0.10)";
    roundRect((CONFIG.VW - walletW) / 2, 102, walletW, 34, 17);
    ctx.fill();
    text("\u2605 " + state.coins + " coins", CONFIG.VW / 2, 126, 22, "#ffdf6b", "center", 800);
    if (state.earned > 0) {
      text(
        "+" + state.earned + " banked from that round",
        CONFIG.VW / 2 + walletW / 2 + 18,
        126,
        17,
        "rgba(124,232,164,0.9)",
        "left",
        600
      );
    }
    text("GEAR \u2014 always on", SHOP.gearX, SHOP.gearY - 12, 19, "rgba(207,233,255,0.75)", "left", 700);
    UPGRADES.forEach((u, i) => {
      const r = shopCardRect(i);
      const lv = lvl(u.id);
      const cost = upgradeCost(u.id);
      const maxed = cost === null;
      const afford = !maxed && state.coins >= cost;
      const sel = state.shopSel === i;
      ctx.fillStyle = maxed ? "rgba(124, 232, 164, 0.12)" : afford ? "rgba(10, 30, 52, 0.95)" : "rgba(10, 22, 36, 0.8)";
      roundRect(r.x, r.y, r.w, r.h, 14);
      ctx.fill();
      ctx.strokeStyle = sel ? "#ffdf6b" : maxed ? "rgba(124,232,164,0.5)" : "rgba(190,233,255,0.22)";
      ctx.lineWidth = sel ? 3 : 2;
      roundRect(r.x, r.y, r.w, r.h, 14);
      ctx.stroke();
      if (sel) drawSelGlow(r);
      const dim = afford || maxed ? 1 : 0.45;
      ctx.save();
      ctx.globalAlpha = dim;
      drawGearIcon(u.icon, r.x + 42, r.y + 52, 22, maxed ? "#7ce8a4" : "#8fd4ff");
      text(u.name, r.x + 78, r.y + 34, 21, "#ffffff", "left", 700);
      text(u.blurb, r.x + 78, r.y + 56, 15, "rgba(216,232,246,0.8)", "left", 500);
      text(
        lv > 0 ? u.detail(lv) : "not owned yet",
        r.x + 78,
        r.y + 78,
        15,
        lv > 0 ? "#7ce8a4" : "rgba(207,233,255,0.45)",
        "left",
        600
      );
      ctx.restore();
      for (let k = 0; k < MAX_LEVEL; k++) {
        ctx.fillStyle = k < lv ? "#7ce8a4" : "rgba(190,233,255,0.18)";
        roundRect(r.x + 78 + k * 20, r.y + 92, 14, 7, 3.5);
        ctx.fill();
      }
      if (maxed) {
        text("MAXED", r.x + r.w - 16, r.y + 108, 18, "#7ce8a4", "right", 800);
      } else {
        text(
          "\u2605 " + cost,
          r.x + r.w - 16,
          r.y + 108,
          20,
          afford ? "#ffdf6b" : "rgba(255,140,140,0.8)",
          "right",
          800
        );
        if (sel) {
          text(
            afford ? "SPACE to buy" : "not enough coins",
            r.x + r.w - 16,
            r.y + 30,
            15,
            afford ? "#ffdf6b" : "rgba(255,140,140,0.75)",
            "right",
            600
          );
        }
      }
    });
    text(
      "SKILLS \u2014 passive, they act on their own",
      SHOP.gearX,
      SHOP.skillY - 12,
      19,
      "rgba(207,233,255,0.75)",
      "left",
      700
    );
    SKILLS.forEach((k, i) => {
      const idx = UPGRADES.length + i;
      const r = shopCardRect(idx);
      const lv = skillLevel(k.id);
      const cost = skillCost(k.id);
      const maxed = cost === null;
      const afford = !maxed && state.coins >= cost;
      const sel = state.shopSel === idx;
      ctx.fillStyle = maxed ? "rgba(124, 232, 164, 0.12)" : afford ? "rgba(14, 26, 52, 0.95)" : "rgba(10, 22, 36, 0.8)";
      roundRect(r.x, r.y, r.w, r.h, 14);
      ctx.fill();
      ctx.strokeStyle = sel ? "#ffdf6b" : maxed ? "rgba(124,232,164,0.5)" : "rgba(160,190,255,0.28)";
      ctx.lineWidth = sel ? 3 : 2;
      roundRect(r.x, r.y, r.w, r.h, 14);
      ctx.stroke();
      if (sel) drawSelGlow(r);
      ctx.save();
      ctx.globalAlpha = afford || maxed ? 1 : 0.45;
      drawGearIcon(k.icon, r.x + 34, r.y + 52, 18, maxed ? "#7ce8a4" : "#c9a6ff");
      text("AUTO", r.x + 34, r.y + 86, 11, "rgba(201,166,255,0.8)", "center", 800);
      text(k.name, r.x + 62, r.y + 30, 18, "#ffffff", "left", 700);
      text(k.blurb, r.x + 62, r.y + 50, 13, "rgba(216,232,246,0.8)", "left", 500);
      text(
        lv > 0 ? k.detail(lv) : "not owned yet",
        r.x + 62,
        r.y + 70,
        13,
        lv > 0 ? "#7ce8a4" : "rgba(207,233,255,0.45)",
        "left",
        600
      );
      ctx.restore();
      for (let j = 0; j < SKILL_MAX_LEVEL; j++) {
        ctx.fillStyle = j < lv ? "#7ce8a4" : "rgba(190,233,255,0.18)";
        roundRect(r.x + 62 + j * 18, r.y + 80, 12, 6, 3);
        ctx.fill();
      }
      if (maxed) text("MAXED", r.x + r.w - 14, r.y + 100, 16, "#7ce8a4", "right", 800);
      else text(
        "\u2605 " + cost,
        r.x + r.w - 14,
        r.y + 100,
        18,
        afford ? "#ffdf6b" : "rgba(255,140,140,0.8)",
        "right",
        800
      );
    });
    if (state.shopSel >= UPGRADES.length && state.shopSel < CHANNEL_INDEX()) {
      const k = SKILLS[state.shopSel - UPGRADES.length];
      text(k.help, CONFIG.VW / 2, 690, 16, "rgba(224,238,250,0.9)", "center", 500);
    }
    const ch = shopCardRect(CHANNEL_INDEX());
    const chSel = state.shopSel === CHANNEL_INDEX();
    const chUnlocked = state.unlocks.channel;
    const chAfford = !chUnlocked && state.coins >= CONFIG.CHANNEL_COST;
    ctx.fillStyle = chUnlocked ? "rgba(124, 232, 164, 0.12)" : chAfford ? "rgba(10, 30, 52, 0.95)" : "rgba(10, 22, 36, 0.8)";
    roundRect(ch.x, ch.y, ch.w, ch.h, 16);
    ctx.fill();
    ctx.strokeStyle = chSel ? "#ffdf6b" : chUnlocked ? "rgba(124,232,164,0.5)" : "rgba(190,233,255,0.28)";
    ctx.lineWidth = chSel ? 3 : 2;
    roundRect(ch.x, ch.y, ch.w, ch.h, 16);
    ctx.stroke();
    if (chSel) drawSelGlow(ch);
    const chDim = chUnlocked || chAfford ? 1 : 0.5;
    ctx.save();
    ctx.globalAlpha = chDim;
    text("Deep Channel", ch.x + 20, ch.y + 26, 20, "#ffffff", "left", 800);
    text(
      "reveals four new creatures in the deepest water",
      ch.x + 20,
      ch.y + 47,
      13,
      "rgba(216,232,246,0.8)",
      "left",
      500
    );
    ctx.restore();
    if (chUnlocked) {
      text("UNLOCKED", ch.x + ch.w - 16, ch.y + 40, 18, "#7ce8a4", "right", 800);
    } else {
      text(
        "\u2605 " + CONFIG.CHANNEL_COST,
        ch.x + ch.w - 16,
        ch.y + 40,
        20,
        chAfford ? "#ffdf6b" : "rgba(255,140,140,0.8)",
        "right",
        800
      );
      if (chSel) {
        text(
          chAfford ? "SPACE to buy" : "not enough coins",
          ch.x + ch.w - 16,
          ch.y + 18,
          13,
          chAfford ? "#ffdf6b" : "rgba(255,140,140,0.75)",
          "right",
          600
        );
      }
    }
    const g = shopCardRect(GO_INDEX());
    const goSel = state.shopSel === GO_INDEX();
    ctx.fillStyle = goSel ? "rgba(124, 232, 164, 0.22)" : "rgba(10, 30, 52, 0.95)";
    roundRect(g.x, g.y, g.w, g.h, 16);
    ctx.fill();
    ctx.strokeStyle = goSel ? "#ffdf6b" : "rgba(190,233,255,0.28)";
    ctx.lineWidth = goSel ? 3 : 2;
    roundRect(g.x, g.y, g.w, g.h, 16);
    ctx.stroke();
    if (goSel) drawSelGlow(g);
    const pulse = goSel ? 0.7 + Math.sin(state.time * 5) * 0.3 : 1;
    ctx.save();
    ctx.globalAlpha = pulse;
    text("GO FISHING", g.x + g.w / 2, g.y + 43, 30, "#ffffff", "center", 800);
    ctx.restore();
    text(
      PROMPTS.shop + "   \xB7   L logbook (" + achievedCount() + "/" + ACHIEVEMENTS.length + ")",
      CONFIG.VW / 2,
      CONFIG.VH - 6,
      17,
      "rgba(207,233,255,0.6)",
      "center",
      500
    );
  }
  function drawHelp() {
    if (!state.helpOpen) return;
    ctx.fillStyle = "#04090f";
    ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
    const w = 720, h = howToPanelHeight();
    drawHowToPanel((CONFIG.VW - w) / 2, 40, w, "HOW TO PLAY");
    const tiers = ["Easy", "Fair", "Tricky", "Tough", "Brutal", "Monstrous"];
    text(
      "Difficulty rises with value and with weight:",
      CONFIG.VW / 2,
      40 + h + 40,
      17,
      "rgba(207,233,255,0.65)",
      "center",
      500
    );
    font(18, 700);
    let tw = 0;
    tiers.forEach((t) => {
      tw += ctx.measureText(t).width + 26;
    });
    let tx = CONFIG.VW / 2 - tw / 2;
    tiers.forEach((t) => {
      text(t, tx, 40 + h + 70, 18, TIER_COLOR[t], "left", 700);
      tx += ctx.measureText(t).width + 26;
    });
    const pulse = 0.55 + Math.sin(state.time * 3) * 0.45;
    ctx.save();
    ctx.globalAlpha = pulse;
    text("H or tap to close", CONFIG.VW / 2, CONFIG.VH - 16, 22, "#ffffff", "center", 700);
    ctx.restore();
  }

  // src/render-hud.ts
  function drawCastMeter() {
    if (state.phase !== "aiming") return;
    const p = state.cast.power;
    const w = 460, h = 26, x = (CONFIG.VW - w) / 2, y = CONFIG.VH - 150;
    ctx.fillStyle = "rgba(6, 18, 32, 0.7)";
    roundRect(x - 12, y - 40, w + 24, h + 66, 14);
    ctx.fill();
    text("CAST POWER", x + w / 2, y - 14, 20, "rgba(207,233,255,0.8)", "center", 700);
    ctx.fillStyle = "rgba(3, 12, 24, 0.9)";
    roundRect(x, y, w, h, 13);
    ctx.fill();
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "#7ce8a4");
    g.addColorStop(0.6, "#ffdf6b");
    g.addColorStop(1, "#ff7a5f");
    ctx.fillStyle = g;
    roundRect(x, y, Math.max(6, w * p), h, 13);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    roundRect(x + w * p - 3, y - 6, 6, h + 12, 3);
    ctx.fill();
    const tx = lerp(CONFIG.CAST_MIN_X, CONFIG.CAST_MAX_X, p);
    ctx.save();
    ctx.globalAlpha = 0.55 + Math.sin(state.time * 6) * 0.2;
    ctx.strokeStyle = "#ffdf6b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(tx, CONFIG.WATER_TOP + 6, 34, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([8, 10]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CONFIG.ROD_X, CONFIG.ROD_Y);
    ctx.quadraticCurveTo((CONFIG.ROD_X + tx) / 2, CONFIG.ROD_Y - 120, tx, CONFIG.WATER_TOP + 4);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  function drawSteerPad() {
    if (state.phase !== "waiting" && state.phase !== "sinking") return;
    const live = state.phase === "waiting";
    for (const b of PAD_BUTTONS) {
      const r = padRect(b);
      const active = b.dx !== 0 && input.dx === b.dx || b.dy !== 0 && input.dy === b.dy;
      ctx.fillStyle = active ? "rgba(120, 200, 255, 0.35)" : "rgba(8, 24, 40, 0.5)";
      roundRect(r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.strokeStyle = "rgba(190, 233, 255, 0.3)";
      ctx.lineWidth = 2;
      roundRect(r.x, r.y, r.w, r.h, 12);
      ctx.stroke();
      text(
        b.glyph,
        r.x + r.w / 2,
        r.y + r.h / 2 + 10,
        28,
        live ? "#cfe9ff" : "rgba(207,233,255,0.35)",
        "center",
        700
      );
    }
    const depth = Math.round((state.hook.targetY - CONFIG.WATER_TOP) / 10);
    const dist = Math.round((state.hook.targetX - CONFIG.ROD_X) / 10);
    const flip = state.hook.x > CONFIG.VW - 220;
    const side = flip ? -1 : 1;
    const align = flip ? "right" : "left";
    text(depth + " m deep", state.hook.x + 26 * side, state.hook.y + 4, 20, "rgba(207,233,255,0.75)", align, 600);
    text(dist + " m out", state.hook.x + 26 * side, state.hook.y + 26, 18, "rgba(207,233,255,0.5)", align, 500);
    if (state.hook.cooldown <= 0 && live) {
      ctx.save();
      ctx.globalAlpha = 0.5 + Math.sin(state.time * 4) * 0.3;
      text("TAP: jig", state.hook.x, state.hook.y - 26, 20, "#ffe08a", "center", 700);
      ctx.restore();
    }
  }
  function drawReelUI() {
    if (state.phase !== "reeling" || !state.reel) return;
    const r = state.reel;
    const fish = state.hook.fish;
    const barW = 74, barH = 380;
    const barX = CONFIG.VW - 260, barY = 190;
    const pX = barX + barW + 26;
    const sX = pX + 60;
    const panelX = barX - 30, panelW = sX + 20 + 30 - panelX;
    ctx.fillStyle = "rgba(6, 18, 32, 0.72)";
    roundRect(panelX, barY - 76, panelW, barH + 122, 18);
    ctx.fill();
    const sp = fish.species;
    const golden = fish.golden;
    text(
      (golden ? "\u2728 " : "") + sp.name,
      panelX + panelW / 2,
      barY - 50,
      21,
      golden ? "#ffdf6b" : "#cfe9ff",
      "center",
      700
    );
    text(fmtKg(fish.kg), panelX + panelW / 2, barY - 28, 20, "#ffffff", "center", 800);
    const pts = pointsFor(fish) * (golden ? CONFIG.GOLDEN_MULT : 1);
    text(
      sp.tier + "  \xB7  " + Math.round(pts) + " pts" + (golden ? "  (x" + CONFIG.GOLDEN_MULT + ")" : ""),
      panelX + panelW / 2,
      barY - 8,
      17,
      TIER_COLOR[sp.tier],
      "center",
      600
    );
    ctx.fillStyle = "rgba(3, 12, 24, 0.9)";
    roundRect(barX, barY, barW, barH, 12);
    ctx.fill();
    const zoneH = r.zoneWidth * barH;
    const zoneY = barY + barH - r.zone * barH - zoneH / 2;
    const inZone = Math.abs(r.marker - r.zone) <= r.zoneWidth / 2;
    ctx.fillStyle = inZone ? "rgba(120, 230, 160, 0.42)" : "rgba(120, 190, 230, 0.2)";
    roundRect(barX + 4, zoneY, barW - 8, zoneH, 10);
    ctx.fill();
    ctx.strokeStyle = inZone ? "#7ce8a4" : "rgba(160, 210, 240, 0.5)";
    ctx.lineWidth = 2;
    roundRect(barX + 4, zoneY, barW - 8, zoneH, 10);
    ctx.stroke();
    drawCreature({
      x: barX + barW / 2,
      y: zoneY + zoneH / 2,
      dir: 1,
      species: sp,
      bodyPhase: state.time * 12,
      finPhase: state.time * 16,
      puff: 1,
      golden
    }, 0.95, Math.min(56, sp.length * 0.6));
    const markY = barY + barH - r.marker * barH;
    ctx.fillStyle = "#ffdf6b";
    roundRect(barX - 8, markY - 7, barW + 16, 14, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(3, 12, 24, 0.9)";
    roundRect(pX, barY, 20, barH, 10);
    ctx.fill();
    ctx.fillStyle = "#7ce8a4";
    roundRect(pX, barY + barH * (1 - r.progress), 20, barH * r.progress, 10);
    ctx.fill();
    text("CATCH", pX + 10, barY + barH + 28, 15, "#7ce8a4", "center", 700);
    ctx.fillStyle = "rgba(3, 12, 24, 0.9)";
    roundRect(sX, barY, 20, barH, 10);
    ctx.fill();
    ctx.fillStyle = r.strain > 0.7 ? "#ff5f5f" : "#ffb454";
    roundRect(sX, barY + barH * (1 - r.strain), 20, barH * r.strain, 10);
    ctx.fill();
    text("STRAIN", sX + 10, barY + barH + 28, 15, r.strain > 0.7 ? "#ff8080" : "#ffb454", "center", 700);
    if (r.flash > 0) {
      ctx.save();
      ctx.globalAlpha = r.flash * 0.9;
      text("IT FIGHTS BACK!", CONFIG.VW / 2, 190, 40, "#ff9d5f", "center", 800);
      ctx.restore();
    }
    if (r.strain > 0.75) {
      ctx.save();
      ctx.globalAlpha = 0.3 + Math.sin(state.time * 18) * 0.2;
      ctx.fillStyle = "#ff3b3b";
      ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
      ctx.restore();
    }
  }
  function drawEffects() {
    for (const p of state.particles) {
      const a = clamp(p.life / p.max, 0, 1);
      if (p.ring) {
        ctx.globalAlpha = a * 0.75;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
        continue;
      }
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const u of state.popups) {
      ctx.globalAlpha = clamp(1 - u.t / u.life, 0, 1);
      text(u.text, u.x, u.y, 40, u.color, "center", 800);
    }
    ctx.globalAlpha = 1;
    if (state.ink > 0) {
      ctx.save();
      ctx.globalAlpha = state.ink * 0.8;
      ctx.fillStyle = "#150a22";
      ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
      ctx.restore();
    }
  }
  var CHIP = { x: 30, y: 278, w: 176, h: 38, gap: 6 };
  function chipRect(i) {
    return { x: CHIP.x, y: CHIP.y + i * (CHIP.h + CHIP.gap), w: CHIP.w, h: CHIP.h };
  }
  function skillStatus(k) {
    const lv = skillLevel(k.id);
    switch (k.id) {
      case "chum":
        return state.phase === "waiting" ? "chum in " + Math.max(0, Math.ceil(state.effects.chumIn)) + "s" : "ready";
      case "trophy":
        return "+" + Math.round(lv * 12) + "% weight";
      case "grip":
        return state.effects.saves + "/" + lv + " saves";
      case "haul": {
        if (state.phase !== "reeling" || !state.reel) return "on a clean run";
        const pct = Math.round((haulBonus(state.reel) - 1) * 100);
        return pct > 0 ? "+" + pct + "% momentum" : "build momentum";
      }
    }
    return "";
  }
  function drawSkillChips() {
    SKILLS.forEach((k, i) => {
      if (skillLevel(k.id) <= 0) return;
      const r = chipRect(i);
      const flash = state.skillFlash[k.id] || 0;
      const live = flash > 0;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = live ? "rgba(157, 243, 189, 0.40)" : "rgba(10, 26, 44, 0.7)";
      roundRect(r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = live ? "#7ce8a4" : "rgba(190,233,255,0.20)";
      ctx.lineWidth = live ? 2 : 1.5;
      roundRect(r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
      drawGearIcon(k.icon, r.x + 18, r.y + r.h / 2, 9, live ? "#9df3bd" : "#8fd4ff");
      text(k.name, r.x + 34, r.y + 15, 13, "#dceaf8", "left", 600);
      text(skillStatus(k), r.x + 34, r.y + 28, 11.5, "rgba(207,233,255,0.65)", "left", 500);
      ctx.restore();
    });
  }
  var CHAL_CHIP = { x: 30, y: 186, w: 176, h: 38, gap: 6 };
  function chalChipRect(i) {
    return { x: CHAL_CHIP.x, y: CHAL_CHIP.y + i * (CHAL_CHIP.h + CHAL_CHIP.gap), w: CHAL_CHIP.w, h: CHAL_CHIP.h };
  }
  function drawChallengeChips() {
    const list = state.session.challenges || [];
    list.forEach((c, i) => {
      const r = chalChipRect(i);
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = c.done ? "rgba(157, 243, 189, 0.22)" : "rgba(10, 26, 44, 0.7)";
      roundRect(r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = c.done ? "#7ce8a4" : "rgba(190,233,255,0.20)";
      ctx.lineWidth = 1.5;
      roundRect(r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
      text(
        c.done ? "\u2713" : "\u25CB",
        r.x + 18,
        r.y + r.h / 2 + 5,
        15,
        c.done ? "#7ce8a4" : "rgba(207,233,255,0.5)",
        "center",
        700
      );
      ctx.globalAlpha = c.done ? 0.65 : 0.95;
      text(
        c.text,
        r.x + 34,
        r.y + r.h / 2 + 5,
        12.5,
        c.done ? "rgba(207,233,255,0.55)" : "#dceaf8",
        "left",
        600
      );
      ctx.restore();
    });
  }
  function drawHUD() {
    if (state.phase === "ready" || state.phase === "shop") return;
    text("SCORE", 32, 48, 18, "rgba(207,233,255,0.6)", "left", 700);
    text(String(state.round.score), 32, 92, 46, "#ffffff", "left", 800);
    text("BEST " + state.best, 32, 122, 18, "rgba(207,233,255,0.55)", "left", 600);
    if (state.round.combo > 0) {
      const m = comboMult();
      const popE = clamp(state.comboPopT / COMBO_POP_DURATION, 0, 1);
      const scale = lerp(COMBO_POP_SCALE, 1, popE);
      ctx.save();
      ctx.globalAlpha = 0.75 + Math.sin(state.time * 5) * 0.25;
      ctx.translate(32, 158);
      ctx.scale(scale, scale);
      text("x" + m + " COMBO", 0, 0, 24, "#ffdf6b", "left", 800);
      ctx.restore();
    }
    const t = Math.max(0, Math.ceil(state.round.timeLeft));
    text("TIME", CONFIG.VW - 32, 48, 18, "rgba(207,233,255,0.6)", "right", 700);
    text(String(t), CONFIG.VW - 32, 92, 46, t <= 10 ? "#ff7a7a" : "#ffffff", "right", 800);
    text(
      (audio.muted ? "M unmute" : "M mute") + "   \xB7   H how to play   \xB7   L logbook",
      CONFIG.VW / 2,
      44,
      17,
      "rgba(207,233,255,0.45)",
      "center",
      600
    );
    drawSkillChips();
    drawChallengeChips();
    const prompt = PROMPTS[state.phase];
    if (prompt) {
      font(24, 600);
      const w = ctx.measureText(prompt).width + 44;
      ctx.fillStyle = "rgba(4, 14, 26, 0.55)";
      roundRect((CONFIG.VW - w) / 2, CONFIG.VH - 74, w, 44, 22);
      ctx.fill();
      text(prompt, CONFIG.VW / 2, CONFIG.VH - 44, 24, "#dceaf8", "center", 600);
    }
  }
  function wrapToWidth(str, maxW) {
    const words = str.split(" ");
    const lines = [];
    let cur = "";
    for (const word of words) {
      const test = cur ? cur + " " + word : word;
      if (cur && ctx.measureText(test).width > maxW) {
        lines.push(cur);
        cur = word;
      } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function drawBanner() {
    if (state.phase !== "resolving" || !state.banner) return;
    const b = state.banner;
    const t = clamp(b.t / 0.25, 0, 1);
    font(21, 500);
    const subMaxW = 600 - 60 - (b.species ? 110 : 0);
    const subLines = wrapToWidth(b.sub, subMaxW);
    const w = 600, h = Math.max(150, 94 + subLines.length * 24), x = (CONFIG.VW - w) / 2, y = 120 - (1 - t) * 30;
    ctx.save();
    ctx.globalAlpha = t;
    ctx.fillStyle = b.landed ? "rgba(14, 46, 34, 0.92)" : "rgba(48, 18, 22, 0.92)";
    roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = b.landed ? "#7ce8a4" : "#ff8080";
    ctx.lineWidth = 2;
    roundRect(x, y, w, h, 18);
    ctx.stroke();
    text(b.title, x + 30, y + 56, 38, b.landed ? "#9df3bd" : "#ff9d9d", "left", 800);
    subLines.forEach((line, i) => {
      text(line, x + 30, y + 90 + i * 24, 21, "rgba(230,240,250,0.85)", "left", 500);
    });
    if (b.species) {
      drawCreature(
        {
          x: x + w - 92,
          y: y + h / 2,
          dir: -1,
          species: b.species,
          bodyPhase: state.time * 10,
          finPhase: state.time * 14,
          puff: 0,
          golden: b.golden
        },
        b.landed ? 1 : 0.5,
        Math.min(104, b.species.length)
      );
    }
    ctx.restore();
  }

  // src/render.ts
  var LOGBOOK_BODY_TOP = 140;
  var LOGBOOK_BODY_BOTTOM = 700;
  var LOGBOOK_LEFT = 56;
  var LOGBOOK_RIGHT = CONFIG.VW - 56;
  function drawLogbookHeader() {
    const st = state.stats;
    text("LOGBOOK", 56, 62, 38, "#ffffff", "left", 800);
    text(
      st.catches + " landed  \xB7  " + st.lost + " lost  \xB7  " + st.rounds + " rounds fished",
      56,
      88,
      17,
      "rgba(207,233,255,0.7)",
      "left",
      500
    );
    const ses = state.session;
    const sessionLine = "   \xB7   this session: " + ses.catches + " landed, " + ses.points + " pts";
    font(17, 500);
    const totalsW = ctx.measureText(st.catches + " landed  \xB7  " + st.lost + " lost  \xB7  " + st.rounds + " rounds fished").width;
    text(sessionLine, 56 + totalsW, 88, 15, "rgba(124,232,164,0.9)", "left", 700);
    text(
      storageOK ? "session " + ses.n + "  \xB7  saved automatically" + (ses.lastPlayed ? "  \xB7  last visit " + fmtWhen(ses.lastPlayed) : "") : "STORAGE BLOCKED \u2014 this session will not be saved",
      CONFIG.VW - 56,
      88,
      15,
      storageOK ? "rgba(207,233,255,0.5)" : "#ff9d9d",
      "right",
      600
    );
    ["creatures", "achievements"].forEach((tab) => {
      const r = logbookTabRect(tab);
      const active = state.logTab === tab;
      ctx.fillStyle = active ? "rgba(255,223,107,0.14)" : "rgba(10,22,36,0.6)";
      roundRect(r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = active ? "#ffdf6b" : "rgba(190,233,255,0.22)";
      ctx.lineWidth = active ? 3 : 1.5;
      roundRect(r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
      text(
        tab === "creatures" ? "CREATURES" : "ACHIEVEMENTS",
        r.x + r.w / 2,
        r.y + r.h / 2 + 6,
        16,
        active ? "#ffdf6b" : "rgba(207,233,255,0.55)",
        "center",
        active ? 800 : 600
      );
    });
    const pulse = 0.55 + Math.sin(state.time * 3) * 0.45;
    ctx.save();
    ctx.globalAlpha = pulse;
    text("L or tap to close", CONFIG.VW - 56, 62, 19, "#ffffff", "right", 700);
    ctx.restore();
  }
  function drawLogbookCreatures() {
    const st = state.stats;
    const list = SPECIES.slice().sort((a, b) => {
      if (a.junk !== b.junk) return a.junk ? 1 : -1;
      return a.points - b.points;
    });
    const half = Math.ceil(list.length / 2);
    const groups = [list.slice(0, half), list.slice(half)];
    const gap = 28, colW = (LOGBOOK_RIGHT - LOGBOOK_LEFT - gap) / 2;
    const cols = [LOGBOOK_LEFT, LOGBOOK_LEFT + colW + gap];
    const rowsTop = LOGBOOK_BODY_TOP + 54, rowsBottom = LOGBOOK_BODY_BOTTOM - 6;
    const maxRows = Math.max(groups[0].length, groups[1].length);
    const rowH = Math.min(46, (rowsBottom - rowsTop) / Math.max(1, maxRows - 1));
    const iconCap = rowH * 1.05;
    groups.forEach((group, gi) => {
      const colX = cols[gi];
      ctx.fillStyle = "rgba(8, 22, 40, 0.85)";
      roundRect(colX, LOGBOOK_BODY_TOP, colW, LOGBOOK_BODY_BOTTOM - LOGBOOK_BODY_TOP, 16);
      ctx.fill();
      ctx.strokeStyle = "rgba(190,233,255,0.22)";
      ctx.lineWidth = 2;
      roundRect(colX, LOGBOOK_BODY_TOP, colW, LOGBOOK_BODY_BOTTOM - LOGBOOK_BODY_TOP, 16);
      ctx.stroke();
      text("CAUGHT", colX + 406, LOGBOOK_BODY_TOP + 30, 14, "rgba(207,233,255,0.55)", "center", 700);
      text("HEAVIEST", colX + 500, LOGBOOK_BODY_TOP + 30, 14, "rgba(207,233,255,0.55)", "center", 700);
      group.forEach((sp, i) => {
        const rec = st.species[sp.id] || { count: 0, heaviest: 0, kg: 0 };
        const got = rec.count > 0;
        const ry = rowsTop + i * rowH;
        const shape = {
          x: colX + 54,
          y: ry,
          dir: 1,
          species: sp,
          sizeT: 0.5,
          bodyPhase: state.time * 2 + i,
          finPhase: state.time * 3 + i,
          puff: 0
        };
        if (got) drawCreature(shape, 1, Math.min(iconCap, sp.length * 0.5));
        else drawShadow(shape, 0.22, Math.min(iconCap, sp.length * 0.5));
        text(
          got ? sp.name : "? ? ?",
          colX + 94,
          ry + 6,
          17,
          got ? "#ffffff" : "rgba(207,233,255,0.35)",
          "left",
          got ? 600 : 500
        );
        text(
          got ? String(rec.count) : "\u2014",
          colX + 406,
          ry + 6,
          17,
          got ? "#7ce8a4" : "rgba(207,233,255,0.3)",
          "center",
          700
        );
        text(
          got ? fmtKg(rec.heaviest) : "\u2014",
          colX + 500,
          ry + 6,
          16,
          got ? "#ffdf6b" : "rgba(207,233,255,0.3)",
          "center",
          600
        );
      });
    });
  }
  function drawLogbookAchievements(achievements) {
    const st = state.stats;
    const list = achievements || ACHIEVEMENTS;
    const stripTop = LOGBOOK_BODY_TOP, stripH = 140;
    const stripW = LOGBOOK_RIGHT - LOGBOOK_LEFT;
    ctx.fillStyle = "rgba(8, 22, 40, 0.85)";
    roundRect(LOGBOOK_LEFT, stripTop, stripW, stripH, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(190,233,255,0.22)";
    ctx.lineWidth = 2;
    roundRect(LOGBOOK_LEFT, stripTop, stripW, stripH, 16);
    ctx.stroke();
    text("PERSONAL RECORDS", LOGBOOK_LEFT + 22, stripTop + 28, 16, "rgba(207,233,255,0.6)", "left", 700);
    const rows = [
      ["Heaviest ever", st.heaviest > 0 ? st.heaviestName + "  " + fmtKg(st.heaviest) : "\u2014"],
      ["Total weight landed", fmtKg(st.totalKg)],
      ["Best round", String(st.bestRound)],
      ["Best combo", "x" + (st.bestCombo || 1)],
      ["Junk hauled up", String(st.junk)],
      ["Best single catch", st.bestCatchPoints > 0 ? st.bestCatchName + "  " + st.bestCatchPoints + " pts" : "\u2014"],
      ["Longest fight", st.longestFight > 0 ? st.longestFightName + "  " + st.longestFight.toFixed(1) + "s" : "\u2014"],
      ["Fastest clean catch", st.fastestClean > 0 ? st.fastestCleanName + "  " + st.fastestClean.toFixed(1) + "s" : "\u2014"]
    ];
    const gCols = 4, gGap = 16;
    const cellW = (stripW - 44 - (gCols - 1) * gGap) / gCols;
    const cellTop = stripTop + 44, cellH = (stripH - 44 - 12 - gGap) / 2;
    rows.forEach((r, i) => {
      const cx = LOGBOOK_LEFT + 22 + i % gCols * (cellW + gGap);
      const cy = cellTop + Math.floor(i / gCols) * (cellH + gGap);
      text(r[0], cx, cy + 14, 12, "rgba(207,233,255,0.55)", "left", 600);
      text(r[1], cx, cy + 36, 18, "#ffffff", "left", 700);
    });
    const gridTop = stripTop + stripH + 34, gridBottom = LOGBOOK_BODY_BOTTOM;
    text("ACHIEVEMENTS  " + list.filter((a) => state.achieved[a.id]).length + " / " + list.length, LOGBOOK_LEFT, gridTop - 14, 20, "#ffffff", "left", 800);
    const cols = 3, rowsN = Math.ceil(list.length / cols), gap = 10;
    const rowsTop = gridTop + 14;
    const ch = Math.min(60, (gridBottom - rowsTop - (rowsN - 1) * gap) / rowsN);
    const cw = (stripW - (cols - 1) * 12) / cols;
    list.forEach((a, i) => {
      const ax = LOGBOOK_LEFT + i % cols * (cw + 12);
      const ay = rowsTop + Math.floor(i / cols) * (ch + gap);
      const got = !!state.achieved[a.id];
      ctx.fillStyle = got ? "rgba(124, 232, 164, 0.14)" : "rgba(10, 22, 36, 0.7)";
      roundRect(ax, ay, cw, ch, 9);
      ctx.fill();
      ctx.strokeStyle = got ? "rgba(124,232,164,0.55)" : "rgba(190,233,255,0.14)";
      ctx.lineWidth = got ? 2 : 1.5;
      roundRect(ax, ay, cw, ch, 9);
      ctx.stroke();
      ctx.save();
      ctx.globalAlpha = got ? 1 : 0.45;
      text(
        got ? "\u2605" : "\u2606",
        ax + 20,
        ay + ch / 2 + 5,
        18,
        got ? "#ffdf6b" : "rgba(207,233,255,0.4)",
        "center",
        800
      );
      if (ch >= 40) {
        text(a.name, ax + 38, ay + ch / 2 - 8, 15, got ? "#ffffff" : "rgba(207,233,255,0.6)", "left", 700);
        text(a.desc, ax + 38, ay + ch / 2 + 11, 12, "rgba(216,232,246,0.7)", "left", 500);
      } else {
        text(a.name, ax + 38, ay + ch / 2 + 5, 14, got ? "#ffffff" : "rgba(207,233,255,0.6)", "left", 700);
      }
      ctx.restore();
    });
  }
  function drawLogbook() {
    if (!state.logOpen) return;
    ctx.fillStyle = "#04090f";
    ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
    drawLogbookHeader();
    if (state.logTab === "achievements") drawLogbookAchievements();
    else drawLogbookCreatures();
  }
  function drawUnlockToast() {
    if (!state.unlockQueue.length) return;
    const u = state.unlockQueue[0];
    const fade = Math.min(1, Math.min(u.t / 0.3, (3.4 - u.t) / 0.5));
    if (fade <= 0) return;
    const w = 400, h = 74, x = (CONFIG.VW - w) / 2, y = 128;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = "rgba(12, 42, 30, 0.95)";
    roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = "#7ce8a4";
    ctx.lineWidth = 2;
    roundRect(x, y, w, h, 14);
    ctx.stroke();
    text("\u2605", x + 32, y + 46, 26, "#ffdf6b", "center", 800);
    text(
      (u.kind === "challenge" ? "CHALLENGE \u2014 " : "ACHIEVEMENT \u2014 ") + u.a.name,
      x + 56,
      y + 32,
      17,
      "#9df3bd",
      "left",
      800
    );
    text(u.a.desc, x + 56, y + 54, 14, "rgba(224,238,250,0.85)", "left", 500);
    ctx.restore();
  }
  function drawGameOver() {
    if (state.phase !== "over") return;
    ctx.fillStyle = "rgba(3, 10, 20, 0.76)";
    ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
    const landed = state.round.catches.filter((c) => c.landed);
    let bestCatch = null;
    for (const c of landed) if (!bestCatch || c.points > bestCatch.points) bestCatch = c;
    const w = 640, h = 456, x = (CONFIG.VW - w) / 2, y = (CONFIG.VH - h) / 2 - 8;
    ctx.fillStyle = "rgba(8, 22, 40, 0.95)";
    roundRect(x, y, w, h, 22);
    ctx.fill();
    ctx.strokeStyle = "rgba(190, 233, 255, 0.35)";
    ctx.lineWidth = 2;
    roundRect(x, y, w, h, 22);
    ctx.stroke();
    text("TIME'S UP", CONFIG.VW / 2, y + 66, 46, "#ffffff", "center", 800);
    text("Final score", x + 44, y + 130, 22, "rgba(207,233,255,0.7)", "left", 500);
    text(String(state.round.score), x + w - 44, y + 134, 40, "#ffdf6b", "right", 800);
    text("Catches landed", x + 44, y + 184, 22, "rgba(207,233,255,0.7)", "left", 500);
    text(String(landed.length), x + w - 44, y + 186, 28, "#ffffff", "right", 700);
    let heaviest = null;
    for (const c of landed) if (!heaviest || (c.kg || 0) > (heaviest.kg || 0)) heaviest = c;
    text("Best catch", x + 44, y + 232, 22, "rgba(207,233,255,0.7)", "left", 500);
    text(
      bestCatch ? bestCatch.name + "  " + fmtKg(bestCatch.kg || 0) + "  (" + bestCatch.points + ")" : "\u2014",
      x + w - 44,
      y + 234,
      21,
      "#ffffff",
      "right",
      600
    );
    text("Heaviest ever", x + 44, y + 262, 20, "rgba(207,233,255,0.55)", "left", 500);
    text(
      state.heaviest > 0 ? state.heaviestName + "  " + fmtKg(state.heaviest) : "\u2014",
      x + w - 44,
      y + 263,
      19,
      "rgba(255,223,107,0.9)",
      "right",
      600
    );
    text("All-time best", x + 44, y + 288, 22, "rgba(207,233,255,0.7)", "left", 500);
    text(String(state.best), x + w - 44, y + 290, 28, "#ffffff", "right", 700);
    if (state.newRecord) {
      const pulse = 0.55 + Math.sin(state.time * 6) * 0.45;
      ctx.save();
      ctx.globalAlpha = pulse;
      text("\u2605 NEW RECORD \u2605", CONFIG.VW / 2, y + 388, 26, "#ffdf6b", "center", 800);
      ctx.restore();
    }
    const flyE = clamp(state.coinFlyT / COIN_FLY_DURATION, 0, 1);
    const flyEase = flyE * flyE * (3 - 2 * flyE);
    const shownCoins = Math.round(lerp(state.coins - state.earned, state.coins, flyEase));
    text("Coins banked", x + 44, y + 336, 22, "rgba(207,233,255,0.7)", "left", 500);
    text("+" + state.earned + "  (\u2605 " + shownCoins + " total)", x + w - 44, y + 338, 24, "#ffdf6b", "right", 700);
    if (flyE < 1) {
      const fx = x + w - 44, fy = y + 134, tx = x + w - 44, ty = y + 338;
      for (let i = 0; i < COIN_FLY_COUNT; i++) {
        const stagger = i * (0.5 / COIN_FLY_COUNT);
        const ti = clamp((flyE - stagger) / Math.max(1e-3, 1 - stagger), 0, 1);
        if (ti <= 0 || ti >= 1) continue;
        const e = ti * ti * (3 - 2 * ti);
        const cx = lerp(fx, tx, e) + Math.sin(e * Math.PI) * -60;
        const cy = lerp(fy, ty, e);
        ctx.save();
        ctx.globalAlpha = Math.sin(ti * Math.PI);
        text("\u2605", cx, cy, 22, "#ffdf6b", "center", 800);
        ctx.restore();
      }
    }
    const p2 = 0.55 + Math.sin(state.time * 3) * 0.45;
    ctx.save();
    ctx.globalAlpha = p2;
    text("Press SPACE or tap to spend it", CONFIG.VW / 2, y + h - 22, 26, "#ffffff", "center", 700);
    ctx.restore();
  }
  function drawPaused() {
    if (state.phase !== "paused") return;
    ctx.fillStyle = "rgba(3, 10, 20, 0.7)";
    ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
    text("PAUSED", CONFIG.VW / 2, CONFIG.VH / 2 - 10, 64, "#ffffff", "center", 800);
    text(
      "The clock stopped \u2014 click back in to keep fishing",
      CONFIG.VW / 2,
      CONFIG.VH / 2 + 40,
      24,
      "rgba(207,233,255,0.8)",
      "center",
      500
    );
  }
  function drawRotatePrompt() {
    if (!state.needsRotate) return;
    const W = canvas.width, H = canvas.height;
    const u = Math.min(W, H) / 100;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#05080f";
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H / 2 - u * 6);
    const t = Math.sin(state.time * 1.6) * 0.5 + 0.5;
    const ease = t * t * (3 - 2 * t);
    ctx.save();
    ctx.rotate(-ease * Math.PI / 2);
    ctx.strokeStyle = "#8fd4ff";
    ctx.lineWidth = Math.max(2, u * 0.7);
    ctx.lineJoin = "round";
    const pw = u * 17, ph = u * 30, r = u * 3;
    ctx.beginPath();
    ctx.moveTo(-pw / 2 + r, -ph / 2);
    ctx.arcTo(pw / 2, -ph / 2, pw / 2, ph / 2, r);
    ctx.arcTo(pw / 2, ph / 2, -pw / 2, ph / 2, r);
    ctx.arcTo(-pw / 2, ph / 2, -pw / 2, -ph / 2, r);
    ctx.arcTo(-pw / 2, -ph / 2, pw / 2, -ph / 2, r);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "rgba(143, 212, 255, 0.18)";
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(255, 223, 107, 0.9)";
    ctx.lineWidth = Math.max(2, u * 0.6);
    ctx.beginPath();
    ctx.arc(0, 0, u * 26, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
    const ax = Math.cos(Math.PI * 1.75) * u * 26, ay = Math.sin(Math.PI * 1.75) * u * 26;
    ctx.fillStyle = "rgba(255, 223, 107, 0.9)";
    ctx.beginPath();
    ctx.moveTo(ax + u * 2.4, ay - u * 1.2);
    ctx.lineTo(ax - u * 2, ay - u * 2.6);
    ctx.lineTo(ax - u * 0.6, ay + u * 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 " + u * 5.6 + "px ui-sans-serif, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("Turn your device", W / 2, H / 2 + u * 26);
    ctx.fillStyle = "rgba(207,233,255,0.75)";
    ctx.font = "500 " + u * 3.6 + "px ui-sans-serif, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("Dockside is played in landscape.", W / 2, H / 2 + u * 34);
    ctx.fillStyle = "rgba(124,232,164,0.85)";
    ctx.font = "600 " + u * 3.2 + "px ui-sans-serif, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("Your round is paused.", W / 2, H / 2 + u * 41);
  }
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#05080f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.offX, view.offY);
    ctx.save();
    if (state.shakeMag > 0.02) {
      ctx.translate(
        Math.sin(state.time * 53) * state.shakeMag,
        Math.cos(state.time * 47) * state.shakeMag
      );
    }
    drawSky();
    drawWater();
    drawFish();
    drawDock();
    drawLineAndHook();
    drawEffects();
    drawCastMeter();
    drawSteerPad();
    drawReelUI();
    drawHUD();
    drawBanner();
    drawTitle();
    drawGameOver();
    drawShop();
    drawUnlockToast();
    drawHelp();
    drawLogbook();
    drawPaused();
    drawRotatePrompt();
    ctx.restore();
  }

  // src/boot.ts
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(Math.max(1, window.innerWidth) * dpr);
    canvas.height = Math.floor(Math.max(1, window.innerHeight) * dpr);
    const scale = Math.min(canvas.width / CONFIG.VW, canvas.height / CONFIG.VH);
    view.scale = scale;
    view.offX = (canvas.width - CONFIG.VW * scale) / 2;
    view.offY = (canvas.height - CONFIG.VH * scale) / 2;
    const cssPerVirtual = scale / dpr;
    PAD.s = clamp(CONFIG.MIN_TOUCH_PX / cssPerVirtual, PAD.base, 118);
    PAD.y = CONFIG.VH - (PAD.s * 3 + PAD.gap * 2) - 26;
    state.needsRotate = window.innerHeight > window.innerWidth * 1.05;
  }
  function tryLockLandscape() {
    try {
      const o = window.screen && window.screen.orientation;
      if (o && o.lock) {
        const r = o.lock("landscape");
        if (r && r.catch) r.catch(() => {
        });
      }
    } catch (e) {
    }
  }
  function toVirtual(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    return {
      x: ((clientX - rect.left) * dpr - view.offX) / view.scale,
      y: ((clientY - rect.top) * dpr - view.offY) / view.scale
    };
  }
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", resize);
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      ensureAudio();
      if (!e.repeat) {
        input.pressed = true;
        input.justPressed = true;
      }
    } else if (e.code === "KeyS" && state.phase === "ready" && !state.helpOpen && !state.logOpen) {
      e.preventDefault();
      ensureAudio();
      openShop(false);
    } else if ((e.code === "ArrowLeft" || e.code === "ArrowRight") && state.logOpen) {
      e.preventDefault();
      state.logTab = state.logTab === "creatures" ? "achievements" : "creatures";
    } else if (e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      input.dy = -1;
      if (!e.repeat) input.stepY = -1;
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      e.preventDefault();
      input.dy = 1;
      if (!e.repeat) input.stepY = 1;
    } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
      e.preventDefault();
      input.dx = -1;
      if (!e.repeat) input.stepX = -1;
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      e.preventDefault();
      input.dx = 1;
      if (!e.repeat) input.stepX = 1;
    } else if (e.code === "KeyM") {
      audio.muted = !audio.muted;
    } else if (e.code === "KeyH" || e.code === "Slash") {
      state.helpOpen = !state.helpOpen;
      state.logOpen = false;
    } else if (e.code === "KeyL") {
      state.logOpen = !state.logOpen;
      state.helpOpen = false;
      if (state.logOpen) state.logTab = "creatures";
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") {
      input.pressed = false;
      input.justReleased = true;
    } else if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "ArrowDown" || e.code === "KeyS") input.dy = 0;
    else if (e.code === "ArrowLeft" || e.code === "KeyA" || e.code === "ArrowRight" || e.code === "KeyD") input.dx = 0;
  });
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    ensureAudio();
    tryLockLandscape();
    const v = toVirtual(e.clientX, e.clientY);
    input.px = v.x;
    input.py = v.y;
    if (state.logOpen) {
      const hit = ["creatures", "achievements"].find((tab) => {
        const r = logbookTabRect(tab);
        return v.x >= r.x && v.x <= r.x + r.w && v.y >= r.y && v.y <= r.y + r.h;
      });
      if (hit) state.logTab = hit;
      else {
        input.pressed = true;
        input.justPressed = true;
      }
      return;
    }
    if (state.helpOpen) {
      input.pressed = true;
      input.justPressed = true;
      return;
    }
    if (state.phase === "shop") {
      const card = shopCardAt(v.x, v.y);
      if (card >= 0) state.shopSel = card;
      input.pressed = true;
      input.justPressed = true;
      return;
    }
    if (state.phase === "ready") {
      const t = titleShopRect();
      input.hitTitleShop = v.x >= t.x && v.x <= t.x + t.w && v.y >= t.y && v.y <= t.y + t.h;
    }
    const b = padHit(v.x, v.y);
    if (b) {
      input.dx = b.dx || 0;
      input.dy = b.dy || 0;
      input.btn = 1;
      return;
    }
    input.pressed = true;
    input.justPressed = true;
  });
  window.addEventListener("pointerup", () => {
    if (input.btn) {
      input.dx = 0;
      input.dy = 0;
      input.btn = 0;
      return;
    }
    if (input.pressed) input.justReleased = true;
    input.pressed = false;
  });
  window.addEventListener("blur", () => {
    input.pressed = false;
    input.dx = 0;
    input.dy = 0;
    input.btn = 0;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      persist();
      if (state.phase !== "ready" && state.phase !== "over" && state.phase !== "paused") setPhase("paused");
    } else if (state.phase === "paused") {
      last = performance.now();
      setPhase(state.prevPhase);
    }
  });
  window.addEventListener("beforeunload", persist);
  window.addEventListener("pagehide", persist);
  var last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1e3, 0.05);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  plantLakebed();
  placeStars();
  placeClouds();
  placeCaustics();
  var save = loadSave();
  state.best = save.best;
  state.coins = save.coins;
  state.upgrades = save.upgrades;
  state.skills = save.skills;
  state.heaviest = save.heaviest;
  state.heaviestName = save.heaviestName;
  state.stats = save.stats;
  state.achieved = save.achieved;
  state.unlocks = save.unlocks;
  state.session.n = save.sessions + 1;
  state.session.started = Date.now();
  state.session.lastPlayed = save.lastPlayed;
  pickSessionChallenges();
  persist();
  stockLake();
  resize();
  requestAnimationFrame(frame);
})();
