import { UPGRADES, SKILLS, MAX_LEVEL, SKILL_MAX_LEVEL, ACHIEVEMENTS, SPECIES, blankStats } from "./config";
import { state } from "./state";
import { clamp } from "./util";
import type { SaveData } from "./types";

/* ------------------------------ STORAGE --------------------------------- */
// localStorage can throw outright (private mode, some file:// policies), so
// every access is guarded and failure just means "no best score this session".

export const SAVE_KEY = "fishing.save";
export const SAVE_VERSION = 2;        // bumped when the shape of the save changes
export let storageOK = true;

export function blankSave(): SaveData {
  const up: Record<string, number> = {};
  for (const u of UPGRADES) up[u.id] = 0;
  const sk: Record<string, number> = {};
  for (const k of SKILLS) sk[k.id] = 0;
  return { version: SAVE_VERSION, best: 0, coins: 0, upgrades: up, skills: sk,
           heaviest: 0, heaviestName: "", stats: blankStats(), achieved: {},
           sessions: 0, lastPlayed: 0, unlocks: { channel: false } };
}

export function loadSave(): SaveData {
  const save = blankSave();
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return save;
    // The one trust boundary in the whole game: whatever is in localStorage
    // could be anything (an older save schema, a hand-edited value, garbage
    // from another origin's dev tools). Every field below is re-validated
    // before it is allowed anywhere near live state.
    const d = JSON.parse(raw) as Record<string, unknown>;
    if (isPositiveFiniteNumber(d.best)) save.best = Math.floor(d.best);
    if (isPositiveFiniteNumber(d.coins)) save.coins = Math.floor(d.coins);
    if (isPositiveFiniteNumber(d.heaviest)) {
      save.heaviest = d.heaviest;
      save.heaviestName = typeof d.heaviestName === "string" ? d.heaviestName.slice(0, 40) : "";
    }
    if (d.upgrades && typeof d.upgrades === "object") {
      const up = d.upgrades as Record<string, unknown>;
      for (const u of UPGRADES) {
        const lv = Number(up[u.id]);
        if (Number.isFinite(lv)) save.upgrades[u.id] = clamp(Math.floor(lv), 0, MAX_LEVEL);
      }
    }
    if (d.skills && typeof d.skills === "object") {
      const sk = d.skills as Record<string, unknown>;
      for (const k of SKILLS) {
        const lv = Number(sk[k.id]);
        if (Number.isFinite(lv)) save.skills[k.id] = clamp(Math.floor(lv), 0, SKILL_MAX_LEVEL);
      }
    }
    if (d.stats && typeof d.stats === "object") {              // copy field by field; never trust the blob wholesale
      const S = save.stats, D = d.stats as Record<string, unknown>;
      (["rounds","catches","lost","junk","trophies","cleanCatches","totalKg","totalPoints",
       "bestRound","bestCombo","heaviest","goldenCatches",
       "bestCatchPoints","longestFight","fastestClean",
       "phantomsSpooked","challengesCompleted"] as const).forEach((k) => {
        const v = D[k];
        if (isPositiveFiniteNumber(v)) S[k] = v;
      });
      if (typeof D.heaviestName === "string") S.heaviestName = D.heaviestName.slice(0, 40);
      if (typeof D.bestCatchName === "string") S.bestCatchName = D.bestCatchName.slice(0, 40);
      if (typeof D.longestFightName === "string") S.longestFightName = D.longestFightName.slice(0, 40);
      if (typeof D.fastestCleanName === "string") S.fastestCleanName = D.fastestCleanName.slice(0, 40);
      if (D.species && typeof D.species === "object") {
        const dSpecies = D.species as Record<string, unknown>;
        for (const sp of SPECIES) {
          const r = dSpecies[sp.id] as Record<string, unknown> | undefined;
          if (!r) continue;
          S.species[sp.id] = {
            count:    isPositiveFiniteNumber(r.count)    ? Math.floor(r.count) : 0,
            heaviest: isPositiveFiniteNumber(r.heaviest) ? r.heaviest : 0,
            kg:       isPositiveFiniteNumber(r.kg)       ? r.kg : 0
          };
        }
      }
    }
    if (d.achieved && typeof d.achieved === "object") {
      const ach = d.achieved as Record<string, unknown>;
      for (const a of ACHIEVEMENTS) if (ach[a.id]) save.achieved[a.id] = true;
    }
    if (isPositiveFiniteNumber(d.sessions)) save.sessions = Math.floor(d.sessions);
    if (isPositiveFiniteNumber(d.lastPlayed)) save.lastPlayed = d.lastPlayed;
    if (d.unlocks && typeof d.unlocks === "object" && (d.unlocks as Record<string, unknown>).channel) {
      save.unlocks.channel = true;
    }
  } catch (e) { storageOK = false; }   // unreadable or blocked — play on with a blank save
  return save;
}

function isPositiveFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v) && v > 0;
}

/* Write the whole save. Called on every event that changes anything worth keeping
   — a catch, a loss, an unlock, a purchase, the end of a round — and again when
   the page is hidden or closed. Nothing is left sitting in memory waiting for a
   round to finish, because a round that never finishes used to lose everything
   earned in it. Each call is one small synchronous write on a discrete event, so
   it never lands in a per-frame path.                                          */
export function persist(): void {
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
