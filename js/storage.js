"use strict";

/* ------------------------------ STORAGE --------------------------------- */
// localStorage can throw outright (private mode, some file:// policies), so
// every access is guarded and failure just means "no best score this session".

const SAVE_KEY = "fishing.save";
const SAVE_VERSION = 2;        // bumped when the shape of the save changes
let storageOK = true;

function blankSave() {
  const up = {};
  for (const u of UPGRADES) up[u.id] = 0;
  const sk = {};
  for (const k of SKILLS) sk[k.id] = 0;
  return { version: SAVE_VERSION, best: 0, coins: 0, upgrades: up, skills: sk,
           heaviest: 0, heaviestName: "", stats: blankStats(), achieved: {},
           sessions: 0, lastPlayed: 0, unlocks: { channel: false } };
}

function loadSave() {
  const save = blankSave();
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return save;
    const d = JSON.parse(raw);
    if (Number.isFinite(d.best) && d.best > 0) save.best = Math.floor(d.best);
    if (Number.isFinite(d.coins) && d.coins > 0) save.coins = Math.floor(d.coins);
    if (Number.isFinite(d.heaviest) && d.heaviest > 0) {
      save.heaviest = d.heaviest;
      save.heaviestName = typeof d.heaviestName === "string" ? d.heaviestName.slice(0, 40) : "";
    }
    if (d.upgrades) {
      for (const u of UPGRADES) {
        const lv = Number(d.upgrades[u.id]);
        if (Number.isFinite(lv)) save.upgrades[u.id] = clamp(Math.floor(lv), 0, MAX_LEVEL);
      }
    }
    if (d.skills) {
      for (const k of SKILLS) {
        const lv = Number(d.skills[k.id]);
        if (Number.isFinite(lv)) save.skills[k.id] = clamp(Math.floor(lv), 0, SKILL_MAX_LEVEL);
      }
    }
    if (d.stats) {                      // copy field by field; never trust the blob wholesale
      const S = save.stats, D = d.stats;
      ["rounds","catches","lost","junk","trophies","cleanCatches","totalKg","totalPoints",
       "bestRound","bestCombo","heaviest","goldenCatches",
       "bestCatchPoints","longestFight","fastestClean",
       "phantomsSpooked","challengesCompleted"].forEach(function (k) {
        if (Number.isFinite(D[k]) && D[k] > 0) S[k] = D[k];
      });
      if (typeof D.heaviestName === "string") S.heaviestName = D.heaviestName.slice(0, 40);
      if (typeof D.bestCatchName === "string") S.bestCatchName = D.bestCatchName.slice(0, 40);
      if (typeof D.longestFightName === "string") S.longestFightName = D.longestFightName.slice(0, 40);
      if (typeof D.fastestCleanName === "string") S.fastestCleanName = D.fastestCleanName.slice(0, 40);
      if (D.species) {
        for (const sp of SPECIES) {
          const r = D.species[sp.id];
          if (!r) continue;
          S.species[sp.id] = {
            count:    Number.isFinite(r.count)    && r.count    > 0 ? Math.floor(r.count) : 0,
            heaviest: Number.isFinite(r.heaviest) && r.heaviest > 0 ? r.heaviest : 0,
            kg:       Number.isFinite(r.kg)       && r.kg       > 0 ? r.kg : 0
          };
        }
      }
    }
    if (d.achieved) {
      for (const a of ACHIEVEMENTS) if (d.achieved[a.id]) save.achieved[a.id] = true;
    }
    if (Number.isFinite(d.sessions) && d.sessions > 0) save.sessions = Math.floor(d.sessions);
    if (Number.isFinite(d.lastPlayed) && d.lastPlayed > 0) save.lastPlayed = d.lastPlayed;
    if (d.unlocks && d.unlocks.channel) save.unlocks.channel = true;
  } catch (e) { storageOK = false; }   // unreadable or blocked — play on with a blank save
  return save;
}

/* Write the whole save. Called on every event that changes anything worth keeping
   — a catch, a loss, an unlock, a purchase, the end of a round — and again when
   the page is hidden or closed. Nothing is left sitting in memory waiting for a
   round to finish, because a round that never finishes used to lose everything
   earned in it. Each call is one small synchronous write on a discrete event, so
   it never lands in a per-frame path.                                          */
function persist() {
  if (!storageOK) return;
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({
      version: SAVE_VERSION,
      best: state.best, coins: state.coins, upgrades: state.upgrades,
      skills: state.skills,
      heaviest: state.heaviest, heaviestName: state.heaviestName,
      stats: state.stats, achieved: state.achieved,
      sessions: state.session.n, lastPlayed: Date.now(),
      unlocks: state.unlocks
    }));
  } catch (e) { storageOK = false; }
}

/* ---- gear effects: every read of a tunable goes through one of these ---- */

const lvl = id => state.upgrades[id] || 0;

const gear = {
  zoneWidth:  w => Math.min(0.62, w * (1 + 0.09 * lvl("hook"))),
  grip:       g => g * Math.pow(0.87, lvl("line")),
  pull:       p => p * (1 + 0.13 * lvl("reel")),
  biteRadius: () => CONFIG.BITE_RADIUS * (1 + 0.16 * lvl("lure")),
  interestDelay: () => CONFIG.INTEREST_DELAY * Math.pow(0.90, lvl("lure")),
  reactWindow:   () => CONFIG.REACT_WINDOW + 0.18 * lvl("nerve"),
  bitePower:  b => Math.min(0.98, b + 0.07 * lvl("bait") + (isNight() ? CONFIG.NIGHT_BITE_BONUS : 0))
};

const upgradeCost = id => lvl(id) >= MAX_LEVEL ? null : UPGRADE_COSTS[lvl(id)];
