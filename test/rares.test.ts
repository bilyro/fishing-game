import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { ACHIEVEMENTS, BOSSES, CHALLENGES, HARD_TIERS, LOCATIONS, PLACE_GOAL_COINS, PLACE_GOAL_IDS, SPECIES, TIRED_MAX, blankStats, speciesById } from "../src/config";
import { LOOKS, RARE, lookFor, looksOf, lookMult } from "../src/rares";
import { PLACE_CATCHES, checkPlaceGoals, mastered, placeGoals } from "../src/mastery";
import { checkSessionChallenges, visitGoals } from "../src/achievements";
import { isKnown } from "../src/three/creatures";
import { state } from "../src/state";
import { goTo, loseFish, resolveCatch, startRound } from "../src/update";
import { spawnFish } from "../src/spawn";
import { loadSave, persist } from "../src/storage";
import { fight } from "./bot";
import type { Look, Species } from "../src/types";

const sp = (id: string): Species => speciesById(id) as Species;
function fresh(loc: "dock" | "reef" | "channel" | "ice" = "dock"): void {
  state.stats = blankStats(); state.trophies = {}; state.coins = 0; state.unlockQueue = []; state.achieved = {}; state.guided = true; state.location = loc;
  state.session.speciesSeen = {}; state.session.bestAt = {}; startRound(); state.fish = [];
}
const land = (id: string, look: Look | null = null, points = 10): void => resolveCatch(sp(id), true, "", "", points, 1, false, look, 5);

test("each rare colour turns up about as often as it says", () => {
  const seen: Record<string, number> = {}, n = 100000;
  for (let i = 0; i < n; i++) { const l = lookFor((i + 0.5) / n) ?? "usual"; seen[l] = (seen[l] ?? 0) + 1; }
  for (const l of LOOKS) assert.ok(Math.abs(seen[l]! / n - RARE[l].chance) < 1e-4, l);
  assert.ok(seen.usual! / n > 0.9);
  assert.equal(lookMult(null), 1); for (const l of LOOKS) assert.ok(lookMult(l) > 1);
});

test("junk is never rare", () => { for (let i = 0; i < 400; i++) assert.equal(spawnFish(true, sp("boot")).look, null); });

test("the logbook counts each colour, and says when one is new", () => {
  fresh(); land("trout", "albino"); assert.equal(state.banner!.newLook, true);
  land("trout", "albino"); assert.equal(state.banner!.newLook, false);
  land("trout", "golden"); land("trout");
  assert.deepEqual(looksOf(state.stats.species.trout), ["golden", "albino"]);
  assert.equal(state.stats.species.trout!.looks!.albino, 2); assert.equal(state.stats.goldenCatches, 1);
});

test("a fish shows its colours once caught; junk and strangers stay dark", () => {
  fresh(); assert.equal(isKnown({ species: sp("trout") }), false);
  land("trout"); land("boot");
  assert.equal(isKnown({ species: sp("trout") }), true); assert.equal(isKnown({ species: sp("clown") }), false); assert.equal(isKnown({ species: sp("boot") }), false);
  assert.equal(isKnown({ species: sp("trout"), phantom: true }), false);
});

test("a fish that got away is easier next time, until one is landed", () => {
  fresh("channel");
  const wins = (missed: number): number => { let n = 0; for (let i = 0; i < 50; i++) { state.stats.species.white = { count: 0, kg: 0, heaviest: 0, missed }; if (fight("white", i * 7919).won) n++; } return n / 50; };
  const first = wins(0), last = wins(TIRED_MAX); assert.ok(first < 0.45 && last > first + 0.2 && last < 0.95, first + " to " + last); state.stats = blankStats();
  for (let i = 0; i < TIRED_MAX + 3; i++) loseFish(sp("white"), "", "", false);
  assert.equal(state.stats.species.white!.missed, TIRED_MAX); assert.match(state.banner!.sub, /easier/);
  land("white"); assert.equal(state.stats.species.white!.missed, 0);
});

test("a lost giant is not counted as a fish", () => { fresh(); loseFish(BOSSES[0]!, "", "", false); assert.deepEqual(state.stats.species, {}); });

test("every place goal can be reached, and pays once", () => {
  for (const loc of LOCATIONS) {
    fresh(loc);
    assert.deepEqual(placeGoals(loc).map((g) => g.id), [...PLACE_GOAL_IDS]); assert.ok(placeGoals(loc).every((g) => !g.done && g.have === 0));
    const boss = BOSSES.find((b) => b.location === loc)!;
    for (const s of SPECIES) if (!s.junk && s.location === loc) state.stats.species[s.id] = { count: PLACE_CATCHES, kg: 1, heaviest: s.weight[1], looks: { golden: 1 } };
    state.stats.bestAt[loc] = 1e6; state.trophies[boss.id] = 1;
    checkPlaceGoals(loc); checkPlaceGoals(loc);
    assert.equal(state.coins, PLACE_GOAL_COINS[loc] * 6); assert.ok(mastered(loc)); assert.equal(state.unlockQueue.length, 6);
    assert.ok(ACHIEVEMENTS.find((a) => a.id === "master_" + loc)!.test(state.stats));
    for (const o of LOCATIONS) if (o !== loc) assert.equal(mastered(o), false);
  }
});

test("each place has visit goals of its own that can be done there", () => {
  for (const loc of LOCATIONS) for (const c of CHALLENGES[loc]) {
    const s = { ...state.session, speciesSeen: {} as Record<string, number>, bestAt: {} };
    assert.equal(c.test(s), false, c.id);
    for (const f of SPECIES) if (f.location === loc || f.junk) s.speciesSeen[f.id] = 9;
    s.bestAt = { [loc]: 99999 }; assert.equal(c.test(s), true, c.id);
  }
  assert.ok(HARD_TIERS.includes("Abyssal"));
});

test("visit goals change with the place, are kept, and pay once", () => {
  fresh("reef"); const two = state.session.challenges; assert.equal(two.length, 2);
  goTo("channel"); assert.notDeepEqual(state.session.challenges, two); goTo("reef"); assert.equal(state.session.challenges, two);
  for (const f of SPECIES) state.session.speciesSeen[f.id] = 9; state.session.bestAt = { reef: 99999 };
  checkSessionChallenges(); checkSessionChallenges(); assert.equal(state.coins, 200); visitGoals("dock");
});

test("shark and deep awards want every one of them", () => {
  const a = (id: string) => ACHIEVEMENTS.find((x) => x.id === id)!.goal!(blankStats())[1];
  assert.equal(a("sharks"), SPECIES.filter((s) => s.shape === "shark").length); assert.equal(a("abyss"), SPECIES.filter((s) => s.location === "channel").length);
});

test("colours, lost fights and place goals are saved, and nonsense is not", async () => {
  fresh(); land("trout", "rainbow", 700); loseFish(sp("clown"), "", "", false);
  let s = (await loadSave()).stats;
  assert.equal(s.species.trout!.looks!.rainbow, 1); assert.equal(s.species.clown!.missed, 1); assert.equal(s.bestAt.dock, 700); assert.equal(s.placeGoals["dock-score"], true);
  state.stats.species.trout = { count: 1, kg: 1, heaviest: 1, missed: 900, looks: { golden: -4, plaid: 3 } as never }; state.stats.placeGoals = { "moon-find": true, "dock-find": "yes" } as never; persist();
  s = (await loadSave()).stats;
  assert.equal(s.species.trout!.missed, TIRED_MAX); assert.equal(s.species.trout!.looks, undefined); assert.deepEqual(s.placeGoals, {});
});
