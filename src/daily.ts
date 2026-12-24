import { DAILY_REWARD, CONFIG } from "./config";
import { state, isNight, isStorm } from "./state";
import { persist } from "./storage";
import { sfxCoins } from "./audio";
import type { Species } from "./types";

/* ------------------------------ DAILY GOAL --------------------------------
   One goal a calendar day, chosen by the date itself, so only the progress is
   saved. Every goal can be done at the Dock, so buying a place during the day
   never changes it. No streaks, nothing lost by missing a day.
   Also here: how long the goal pills stay up during a round.               */

export type GoalId = "trout" | "eight" | "clean" | "big" | "chest" | "score";
export interface DailyGoal { id: GoalId; text: string; target: number; }

export const DAILY_GOALS: readonly DailyGoal[] = [
  { id: "trout", text: "Land a Rainbow Trout",   target: 1 },
  { id: "eight", text: "Land 8 fish",            target: 8 },
  { id: "clean", text: "Land 3 clean catches",   target: 3 },
  { id: "big",   text: "Land a fish over 3 kg",  target: 1 },
  { id: "chest", text: "Open a treasure chest",  target: 1 },
  { id: "score", text: "Score 400 in one round", target: 400 }
];
export const BIG_KG = 3;

/** The player's own date, as 2026-12-24. */
export const dateKey = (d = new Date()): string =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

const dayNumber = (day: string): number => { const [y, m, d] = day.split("-").map(Number); return Date.UTC(y!, m! - 1, d!) / 86400000; };
/** The same all day, and a different one the next: 5 steps through all six. */
export function goalFor(day: string): DailyGoal {
  return DAILY_GOALS[(dayNumber(day) * 5) % DAILY_GOALS.length]!;
}

/** Where today's goal stands. A clock put back a day, as when flying west, keeps
    the later day, so no day pays twice. Further off, the saved day was a mistake. */
export function dailyNow(today = dateKey()): { day: string; goal: DailyGoal; got: number; done: boolean } {
  const s = state.daily, fresh = !s.day || today > s.day || dayNumber(s.day) - dayNumber(today) > 1;
  const day = fresh ? today : s.day, goal = goalFor(day);
  return { day, goal, got: fresh ? 0 : Math.min(s.got, goal.target), done: !fresh && s.done };
}

function advance(id: GoalId, next: (got: number) => number): void {
  if (state.guide) return;                           // the guided round is only for learning
  const d = dailyNow();
  if (d.goal.id !== id || d.done) return;
  const got = Math.min(d.goal.target, next(d.got)), done = got >= d.goal.target;
  if (got === d.got && d.day === state.daily.day) return;
  state.daily = { day: d.day, got, done };
  if (done) {
    state.coins += DAILY_REWARD;
    state.unlockQueue.push({ kind: "challenge", a: { name: "Daily goal done", desc: d.goal.text + "  →  +" + DAILY_REWARD + " coins" }, t: 0 });
    sfxCoins();
  }
  persist();
}

/** Call for everything landed, after the score is added. */
export function dailyCatch(s: Species, kg: number, clean: boolean, roundScore: number): void {
  advance("score", (got) => Math.max(got, roundScore));
  if (s.junk) return;
  advance("eight", (got) => got + 1);
  if (s.id === "trout") advance("trout", () => 1);
  if (clean) advance("clean", (got) => got + 1);
  if (kg > BIG_KG) advance("big", () => 1);
}
export const dailyChest = (): void => advance("chest", () => 1);

/* ---- the goal pills ---- */

/** Things that only go up when there is news. */
const news = (): number[] => [
  state.session.catches, state.session.challenges.filter((c) => c.done).length,
  state.daily.got, +isStorm(), +isNight()
];
let seen = news();

/** Brings the pills back for a moment when a goal moves, or a storm or the night begins. */
export function tickGoals(dt: number): void {
  const now = news();
  if (now.some((v, i) => v > seen[i]!)) state.goalsT = Math.max(state.goalsT, CONFIG.GOALS_NEWS_SECONDS);
  seen = now;
  // Time only passes while they are on screen.
  if (state.phase !== "reeling" && state.phase !== "resolving") state.goalsT = Math.max(0, state.goalsT - dt);
}
