import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { BIG_KG, DAILY_GOALS, dailyCatch, dailyChest, dailyNow, dateKey, goalFor, tickGoals } from "../src/daily";
import { CONFIG, DAILY_REWARD, SPECIES } from "../src/config";
import { state, setPhase } from "../src/state";
import type { GoalId } from "../src/daily";

const sp = (id: string) => SPECIES.find((s) => s.id === id)!;
const DAY = 86400000, START = new Date(2026, 0, 1, 12).getTime();
/** The first noon on or after `START` whose goal is `id`. */
const dayOf = (id: GoalId): number => {
  let t = START;
  while (goalFor(dateKey(new Date(t))).id !== id) t += DAY;
  return t;
};
/** Does whatever today's goal asks, many times over. */
function play(): void {
  for (let i = 0; i < 10; i++) dailyCatch(sp("trout"), 4, true, 500);
  dailyChest();
}
function reset(): void { state.daily = { day: "", got: 0, done: false }; state.coins = 0; state.unlockQueue = []; state.guide = null; }

test("one goal a day, the same all day, and all of them come round", () => {
  assert.equal(goalFor("2026-12-24"), goalFor("2026-12-24"));
  const ids = new Set<string>();
  for (let i = 0, last = ""; i < 60; i++) {
    const id = goalFor(dateKey(new Date(START + i * DAY))).id;
    assert.notEqual(id, last); ids.add(last = id);
  }
  assert.equal(ids.size, DAILY_GOALS.length);
});

test("every goal can be done with only the Dock", () => {
  assert.equal(sp("trout").location, "dock");
  assert.ok(SPECIES.some((s) => s.location === "dock" && !s.junk && s.weight[1] > BIG_KG + 1));
});

test("each goal pays once", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: START });
  for (const g of DAILY_GOALS) {
    reset(); t.mock.timers.setTime(dayOf(g.id));
    play(); play();
    assert.deepEqual([state.daily.done, state.daily.got, state.coins], [true, g.target, DAILY_REWARD], g.id);
    assert.equal(state.unlockQueue.length, 1);
  }
});

test("progress counts, junk does not, and the next day starts clean", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: dayOf("eight") });
  reset();
  for (let i = 0; i < 5; i++) dailyCatch(sp("sardine"), 0.2, false, 10);
  dailyCatch(sp("boot"), 1, false, 10);
  assert.equal(dailyNow().got, 5);
  t.mock.timers.setTime(dayOf("eight") + DAY);
  assert.deepEqual([dailyNow().got, dailyNow().done], [0, false]);
});

test("midnight during play moves on to the new day's goal", (t) => {
  const noon = dayOf("chest"), late = new Date(noon); late.setHours(23, 59, 59);
  t.mock.timers.enable({ apis: ["Date"], now: late.getTime() });
  reset(); dailyChest();
  assert.equal(state.coins, DAILY_REWARD);
  t.mock.timers.setTime(late.getTime() + 2000);
  assert.equal(dailyNow().done, false);
  play();
  assert.ok(state.daily.day > dateKey(late));
});

test("a clock put back never pays for the same or an earlier day", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: dayOf("chest") + 30 * DAY * DAILY_GOALS.length });
  reset(); dailyChest();
  const paid = state.coins, day = state.daily.day;
  for (const back of [0, 1]) {
    t.mock.timers.setTime(dayOf("chest") + 30 * DAY * DAILY_GOALS.length - back * DAY);
    play();
    assert.deepEqual([state.coins, state.daily.day, dailyNow().done], [paid, day, true]);
  }
});

test("nothing counts in the guided round", () => {
  reset(); state.guide = { step: "reel", t: 0 };
  play();
  assert.deepEqual([state.daily.got, state.coins], [0, 0]);
  state.guide = null;
});

test("the goal pills fade out, and come back for news", () => {
  setPhase("aiming"); state.goalsT = CONFIG.GOALS_SECONDS; state.weather = "clear";
  const run = (s: number): void => { for (let i = 0; i < s * 60; i++) tickGoals(1 / 60); };
  run(7); assert.equal(state.goalsT, 0);
  state.weather = "storm"; run(1);
  assert.ok(state.goalsT > 0 && state.goalsT <= CONFIG.GOALS_NEWS_SECONDS);
  run(5); state.weather = "clear"; run(0.1);
  assert.equal(state.goalsT, 0);                        // a storm ending is not news
  state.session.catches++; setPhase("resolving"); run(5);
  assert.equal(state.goalsT, CONFIG.GOALS_NEWS_SECONDS); // waits until they can be seen
});

test("a clock that was years ahead does not stop the goal once it is put right", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: dayOf("chest") });
  for (const day of ["2099-06-02", "9999-99-99"]) {
    state.daily = { day, got: 9e9, done: true };
    const d = dailyNow();
    assert.deepEqual([d.day, d.got, d.done], [dateKey(), 0, false]);
    const coins = state.coins;
    dailyChest(); dailyChest();
    assert.equal(state.coins - coins, DAILY_REWARD);
  }
});
