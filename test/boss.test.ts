import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { bossOf, rollBoss, summonBoss, tickBoss } from "../src/bosses";
import { BOSSES, BOSS_AFTER, BOSS_BEFORE_END, BOSS_CHANCE, BOSS_IDS, BOSS_PRIZES, BOSS_SPEED_MAX, BOSS_STAY, CONFIG, SPECIES, speciesById } from "../src/config";
import { dateKey } from "../src/daily";
import { input } from "../src/input";
import { setPhase, state } from "../src/state";
import { loadSave, persist, SAVE_KEY } from "../src/storage";
import { quitRound, resolveCatch, startRound, update } from "../src/update";
import { initSeed } from "../src/util";
import { odds } from "./bot";
import type { Location } from "../src/types";

const PLACES: Location[] = ["dock", "reef", "channel", "ice"];
const boss = () => state.fish.find((f) => (BOSS_IDS as readonly string[]).includes(f.species.id));
const run = (seconds: number) => { for (let i = 0; i < seconds * 60; i++) update(1 / 60); };

test("one giant for each place, apart from SPECIES but found by id", () => {
  assert.deepEqual(BOSSES.map((b) => b.id), [...BOSS_IDS]);
  assert.deepEqual(BOSSES.map((b) => b.location), PLACES);
  for (const b of BOSSES) {
    assert.ok(!SPECIES.some((s) => s.id === b.id));
    assert.equal(speciesById(b.id), b);
    assert.ok(b.points > 0 && b.length > Math.max(...SPECIES.map((s) => s.length)));
  }
});

test("about one round in three has one, never early, late or in the guided round", () => {
  initSeed(5);
  let n = 0;
  for (let i = 0; i < 4000; i++) {
    const at = rollBoss();
    if (at === null) continue;
    n++;
    assert.ok(at >= BOSS_AFTER && at <= CONFIG.ROUND_SECONDS - BOSS_BEFORE_END);
  }
  assert.ok(Math.abs(n / 4000 - BOSS_CHANCE) < 0.03, "share " + n / 4000);
  state.guide = { step: "cast", t: 0 };
  for (let i = 0; i < 200; i++) assert.equal(rollBoss(), null);
  startRound(); state.guide = { step: "cast", t: 0 };
  state.round.bossAt = 0; state.round.timeLeft = 60; tickBoss(1);
  assert.equal(boss(), undefined);
  state.guide = null;
});

test("it arrives once, when due, then swims off", () => {
  for (const loc of PLACES) {
    state.location = loc; startRound(); setPhase("aiming");
    state.round.bossAt = 30;
    state.round.timeLeft = CONFIG.ROUND_SECONDS - 29; tickBoss(0.1);
    assert.equal(boss(), undefined);
    state.round.timeLeft = CONFIG.ROUND_SECONDS - 31; tickBoss(0.1);
    assert.equal(boss()!.species.id, bossOf(loc).id);
    assert.ok(state.popups.some((p) => p.text === "SOMETHING HUGE IS HERE!"));
    tickBoss(1); assert.equal(state.fish.filter((f) => f === boss()).length, 1);
    state.round.timeLeft = 1000;
    run(BOSS_STAY - 2); assert.ok(boss(), "still here");
    run(60); assert.equal(boss(), undefined, "gone");
  }
  state.location = "dock";
});

test("it does not arrive in the last seconds", () => {
  startRound(); state.round.bossAt = 30; state.round.timeLeft = BOSS_BEFORE_END - 1;
  tickBoss(0.1);
  assert.equal(boss(), undefined);
});

test("jigging never scares it", () => {
  startRound(); setPhase("waiting");
  const f = summonBoss();
  for (let i = 0; i < 40; i++) {
    f.x = state.hook.x + 200; f.y = state.hook.y; f.mood = "interested";
    state.hook.cooldown = 0; input.justPressed = true; update(1 / 600);
    assert.notEqual(f.mood, "spooked");
  }
});

const hook = () => {
  startRound(); state.weather = "clear"; state.weatherT = 1e9;
  const f = summonBoss();
  state.fish.splice(state.fish.indexOf(f), 1);
  state.hook.fish = f; state.bite.timer = 1; setPhase("biting");
  return f;
};

test("the round clock waits for the fight, and losing costs only the fight", () => {
  hook(); state.round.timeLeft = 0.5; state.round.combo = 3;
  const lost = state.stats.lost, coins = state.coins;
  run(0.5); assert.equal(state.round.timeLeft, 0.5, "while it bites");
  input.justPressed = true; update(1 / 60);
  assert.equal(state.phase, "reeling");
  run(0.6); assert.equal(state.round.timeLeft, 0.5, "while it fights");
  for (let i = 0; i < 60 * 30 && state.phase === "reeling"; i++) { state.reel!.marker = state.reel!.zone > 0.5 ? 0 : 1; state.reel!.vel = 0; update(1 / 60); }
  assert.equal(state.banner!.title, "It got away");
  assert.deepEqual([state.round.combo, state.stats.lost, state.coins, state.round.bonus], [3, lost, coins, 0]);
});

test("three rounds with two runs, the zone never near the marker's speed", () => {
  for (const b of BOSSES) {
    state.location = b.location; hook(); state.weather = "storm";
    input.justPressed = true; update(1 / 60);
    let runs = 0;
    for (let i = 0; i < 60 * 40 && state.phase === "reeling"; i++) {
      const r = state.reel!;
      r.marker = r.zone; r.vel = 0;
      update(1 / 60);
      if (state.reel) { runs = state.reel.boss!.runs; assert.ok(state.reel.zoneSpeed <= BOSS_SPEED_MAX + 1e-9); }
    }
    assert.equal(runs, 2);
    assert.ok(state.banner!.landed);
  }
  state.location = "dock";
});

test("landing pays coins every time, keeps the heaviest, and both are saved", async () => {
  state.trophies = {};
  state.daily = { day: dateKey(), got: 0, done: true };                   // on some dates a giant meets the goal of the day, and that pays too
  for (const b of BOSSES) {
    state.location = b.location; startRound();
    const purse = state.coins;
    resolveCatch(b, true, "Giant landed!", "", 100, b.weight[0] + 20, false, false, 20);
    assert.deepEqual(state.banner!.boss, { prize: BOSS_PRIZES[b.location], record: true });
    resolveCatch(b, true, "Giant landed!", "", 100, b.weight[0] + 5, false, false, 20);
    assert.deepEqual(state.banner!.boss, { prize: BOSS_PRIZES[b.location], record: false });
    assert.equal(state.coins - purse, 2 * BOSS_PRIZES[b.location]);       // paid at once, not at the end of the round
    assert.equal(state.round.bonus, 0);
    assert.equal(state.trophies[b.id], b.weight[0] + 20);
    assert.equal(state.stats.species[b.id], undefined, "not in the fish records");
    const before = state.coins, earned = state.round.score + state.round.bonus;
    quitRound();
    assert.equal(state.coins - before, earned);
  }
  persist();
  assert.deepEqual((await loadSave()).trophies, state.trophies);
  window.localStorage.setItem(SAVE_KEY, JSON.stringify({ trophies: { old_whiskers: -2, big_bruno: "x", nobody: 9 } }));
  assert.deepEqual((await loadSave()).trophies, {});
  state.location = "dock";
});

test("a decent player with no gear can beat each giant, but not every time", () => {
  for (const b of BOSSES) {
    const bare = odds(b.id, 120), geared = odds(b.id, 120, 3);
    assert.ok(bare.win > 0.3 && bare.win < 0.7, b.id + " " + bare.win);
    assert.ok(bare.seconds > 15 && bare.seconds < 25, b.id + " " + bare.seconds);
    assert.ok(geared.win > 0.75 && geared.win > bare.win + 0.15, b.id + " geared " + geared.win);
  }
  state.location = "dock"; state.upgrades = {};
});

test("it takes the bait when the lure is brought close", () => {
  for (let i = 0; i < 20; i++) {
    state.location = PLACES[i % 3]!; initSeed(i + 1); startRound(); setPhase("waiting");
    state.round.chestIn = null;
    const f = summonBoss();
    state.fish.length = 0; state.fish.push(f);
    state.hook.x = state.hook.targetX = 700; state.hook.y = state.hook.targetY = f.y - 60;
    f.x = 1000; f.angle = Math.PI;
    for (let n = 0; n < 60 * 15 && state.phase === "waiting"; n++) { state.fish = state.fish.filter((o) => o === f); update(1 / 60); }
    assert.equal(state.phase, "biting");
    assert.equal(state.hook.fish, f);
  }
  state.location = "dock";
});
