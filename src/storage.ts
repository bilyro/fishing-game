import { UPGRADES, SKILLS, MAX_LEVEL, SKILL_MAX_LEVEL, ACHIEVEMENTS, BOSS_IDS, SPECIES, blankStats, ROD_COSMETICS, LOCATIONS, PLACE_GOAL_IDS, TIRED_MAX } from "./config";
import { LOOKS } from "./rares";
import { state, HUD_SCALE_STEPS } from "./state";
import { HATS, COATS, PETS } from "./outfits";
import type { Outfit } from "./outfits";
import { clamp } from "./util";
import type { SaveData, HudScale } from "./types";
import { Preferences } from "@capacitor/preferences";

/* ------------------------------ STORAGE --------------------------------- */
// localStorage can throw outright (private mode, some file:// policies), so
// every access is guarded and failure just means "no best score this session".

export const SAVE_KEY = "fishing.save";
export const SAVE_VERSION = 2;        // bumped when the shape of the save changes
export let storageOK = true;
let loading = false;                 // while the old save is being fetched, a blank one must not be written over it

export function blankSave(): SaveData {
  const up: Record<string, number> = {};
  for (const u of UPGRADES) up[u.id] = 0;
  const sk: Record<string, number> = {};
  for (const k of SKILLS) sk[k.id] = 0;
  return { version: SAVE_VERSION, best: 0, coins: 0, upgrades: up, skills: sk,
           heaviest: 0, heaviestName: "", stats: blankStats(), achieved: {},
           sessions: 0, lastPlayed: 0, unlocks: { reef: false, channel: false, ice: false },
           settings: { colorblind: false, reduceShake: false, hudScale: 1, muteMusic: false, noVibration: false },
           rodCosmetic: ROD_COSMETICS[0]!.id,
           wardrobe: { owned: {}, hat: HATS[0]!.id, coat: COATS[0]!.id },
           pets: { owned: {}, out: "" }, daily: { day: "", got: 0, done: false }, trophies: {}, guided: false };
}

export async function loadSave(): Promise<SaveData> {
  loading = true;
  try { return await readSave(); } finally { loading = false; }
}

async function readSave(): Promise<SaveData> {
  const save = blankSave();
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(SAVE_KEY);
  } catch (e) { storageOK = false; }
  if (!raw) {
    // localStorage empty/unavailable — fall back to the native Preferences
    // mirror persist() also writes (see that function), which can survive
    // WebView storage getting reclaimed under pressure even when
    // localStorage didn't. Only reached when localStorage has nothing, so
    // this never adds latency to the common (localStorage-present) case —
    // and it's exactly the scenario persist()'s mirror write exists for.
    try {
      const pref = await Preferences.get({ key: SAVE_KEY });
      raw = pref.value;
      // The fallback just proved native storage is reachable and holds a
      // save, even though localStorage itself failed above — persist()'s
      // `if (!storageOK) return` guard would otherwise permanently no-op for
      // the rest of the session (including its own Preferences.set() mirror
      // write, which was just shown to work), silently losing every catch/
      // purchase/achievement made from here on. The JSON-parse try/catch
      // below is still free to set storageOK back to false itself if the
      // data this unlocked turns out to be corrupt.
      if (raw) storageOK = true;
    } catch (e) { /* Preferences unavailable (e.g. plain browser) — stay blank */ }
  }
  if (!raw) return save;
  try {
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
      const best = (D.bestAt && typeof D.bestAt === "object" ? D.bestAt : {}) as Record<string, unknown>, goals = (D.placeGoals && typeof D.placeGoals === "object" ? D.placeGoals : {}) as Record<string, unknown>;
      for (const l of LOCATIONS) {
        const v = best[l]; if (isPositiveFiniteNumber(v)) S.bestAt[l] = Math.floor(v);
        for (const id of PLACE_GOAL_IDS) if (goals[l + "-" + id] === true) S.placeGoals[l + "-" + id] = true;
      }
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
          const rec = S.species[sp.id]!, looks = (r.looks && typeof r.looks === "object" ? r.looks : {}) as Record<string, unknown>;
          if (isPositiveFiniteNumber(r.missed)) rec.missed = clamp(Math.floor(r.missed), 0, TIRED_MAX);
          for (const l of LOOKS) { const n = looks[l]; if (isPositiveFiniteNumber(n)) (rec.looks ??= {})[l] = Math.floor(n); }
        }
      }
    }
    if (d.achieved && typeof d.achieved === "object") {
      const ach = d.achieved as Record<string, unknown>;
      for (const a of ACHIEVEMENTS) if (ach[a.id]) save.achieved[a.id] = true;
    }
    if (isPositiveFiniteNumber(d.sessions)) save.sessions = Math.floor(d.sessions);
    if (isPositiveFiniteNumber(d.lastPlayed)) save.lastPlayed = d.lastPlayed;
    if (d.unlocks && typeof d.unlocks === "object") {
      const u = d.unlocks as Record<string, unknown>;
      if (u.channel) save.unlocks.channel = true;
      if (u.reef) save.unlocks.reef = true;
      if (u.ice) save.unlocks.ice = true;
    }
    if (d.settings && typeof d.settings === "object") {
      const s = d.settings as Record<string, unknown>;
      if (typeof s.colorblind === "boolean") save.settings.colorblind = s.colorblind;
      if (typeof s.reduceShake === "boolean") save.settings.reduceShake = s.reduceShake;
      if (typeof s.muteMusic === "boolean") save.settings.muteMusic = s.muteMusic;
      if (typeof s.noVibration === "boolean") save.settings.noVibration = s.noVibration;
      // Only one of the three known steps is accepted — never an arbitrary
      // number — so a hand-edited or stale-schema save can't hand render
      // code a scale it wasn't built to expect.
      if (typeof s.hudScale === "number" && HUD_SCALE_STEPS.includes(s.hudScale as HudScale)) {
        save.settings.hudScale = s.hudScale as HudScale;
      }
    }
    // The id must both match a defined cosmetic AND (for anything but the
    // neutral default, whose achievementId is null) have its achievement
    // already true in save.achieved — populated above, earlier in this same
    // function — so a hand-edited or stale-schema save can never grant a
    // cosmetic its achievement wasn't actually unlocked for. Falls back to
    // ROD_COSMETICS[0]'s id (already blankSave()'s default) otherwise.
    if (typeof d.rodCosmetic === "string") {
      const cosmetic = ROD_COSMETICS.find(c => c.id === d.rodCosmetic);
      if (cosmetic && (cosmetic.achievementId === null || save.achieved[cosmetic.achievementId])) {
        save.rodCosmetic = cosmetic.id;
      }
    }
    if (d.wardrobe && typeof d.wardrobe === "object") {
      const w = d.wardrobe as Record<string, unknown>, own = (w.owned && typeof w.owned === "object" ? w.owned : {}) as Record<string, unknown>;
      for (const o of [...HATS, ...COATS]) if (own[o.id] === true) save.wardrobe.owned[o.id] = true;
      // Only something that exists and was paid for can be worn.
      const worn = (list: readonly Outfit[], id: unknown): string =>
        list.find((o) => o.id === id && (!o.cost || save.wardrobe.owned[o.id]))?.id ?? list[0]!.id;
      save.wardrobe.hat = worn(HATS, w.hat); save.wardrobe.coat = worn(COATS, w.coat);
    }
    if (d.pets && typeof d.pets === "object") {
      const p = d.pets as Record<string, unknown>, own = (p.owned && typeof p.owned === "object" ? p.owned : {}) as Record<string, unknown>;
      for (const o of PETS) if (own[o.id] === true) save.pets.owned[o.id] = true;
      if (typeof p.out === "string" && PETS.some((o) => o.id === p.out && save.pets.owned[o.id])) save.pets.out = p.out;
    }
    if (d.daily && typeof d.daily === "object") {
      const g = d.daily as Record<string, unknown>;
      if (typeof g.day === "string" && /^\d{4}-\d\d-\d\d$/.test(g.day)) {
        save.daily = { day: g.day, got: isPositiveFiniteNumber(g.got) ? Math.floor(g.got) : 0, done: g.done === true };
      }
    }
    if (d.trophies && typeof d.trophies === "object") {
      const t = d.trophies as Record<string, unknown>;
      for (const id of BOSS_IDS) { const kg = t[id]; if (isPositiveFiniteNumber(kg)) save.trophies[id] = kg; }
    }
    // Anyone who has played before the guide existed does not need it.
    save.guided = typeof d.guided === "boolean" ? d.guided : save.stats.rounds > 0 || save.stats.catches > 0;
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
  if (!storageOK || loading) return;
  try {
    const json = JSON.stringify({
      version: SAVE_VERSION,
      best: state.best, coins: state.coins, upgrades: state.upgrades,
      skills: state.skills,
      heaviest: state.heaviest, heaviestName: state.heaviestName,
      stats: state.stats, achieved: state.achieved,
      sessions: state.session.n, lastPlayed: Date.now(),
      unlocks: state.unlocks,
      settings: state.settings,
      rodCosmetic: state.rodCosmetic,
      wardrobe: state.wardrobe,
      pets: state.pets, daily: state.daily, trophies: state.trophies, guided: state.guided
    });
    window.localStorage.setItem(SAVE_KEY, json);
    // Mirrored fire-and-forget write to native storage for extra on-device
    // durability margin (WebView storage can be reclaimed under pressure).
    // Not awaited and not a read path — awaiting here would make teardown
    // writes (beforeunload/pagehide) racy against WebView process death.
    void Preferences.set({ key: SAVE_KEY, value: json }).catch(() => {});
  } catch (e) { storageOK = false; }
}
