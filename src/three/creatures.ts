import { Group } from "three";
import { CONFIG, BITE_WRIGGLE_BODY_RATE, BITE_WRIGGLE_FIN_RATE, CRAB_DANCE_AMP, CRAB_DANCE_DURATION, CRAB_DANCE_FREQ,
         SPOOK_FLINCH_DURATION, SPOOK_FLINCH_SCALE } from "../config";
import { state } from "../state";
import { mouth } from "../rod";
import { runPose } from "../runs";
import { jumpPose } from "../jumps";
import { movePose } from "../moves";
import { featPose, featSeen } from "../feats";
import { bossDepth, isBoss } from "../bosses";
import { clamp, lerp } from "../util";
import { BOSSES, SPECIES } from "../config";
import type { AnySpecies, CreatureDrawable, Location, Species } from "../types";
import { LOOKS } from "../rares";
import { BED_Y, EYE_Z, backLimit, placeOnRay, toWorldX, toWorldY } from "./projection";
import { FishModel, isMade, keepOnly, make, start } from "./model";
import { DESIGNS } from "./designs";
import { SHADOWS, pictureFor, puffScale } from "./looks";
import { newGait, styleOf, swim } from "./swim";
import type { Gait } from "./swim";
import type { Texture } from "three";

/* ------------------------------ CREATURES --------------------------------
   Puts a model on every creature in the lake. The rules move them on a flat
   plane; here each one also drifts nearer and further, always along the
   eye's own ray, so it looks exactly where the rules say it is. Depth is
   only for show and closes to zero as soon as a creature takes an interest. */

const SIZE = 1.15;
export const BACK = -150;            // how far behind the plane a creature may drift
const FRONT = 30;
const BEHIND_CATCH = -12;             // the nearest any other fish comes while one is on the line
const FRONTAL = new Set(["crab", "ice_crab", "seastar", "jelly", "boxjelly"]);   // seen from the front, so they never turn round
const LEVEL = new Set(["crab", "jelly", "boot", "can"]);
/** Where the line holds, if not at the front end of the body: under a bill or a hammer, a crab's shell, the top of a bell, a sneaker's ankle. */
const MOUTH: Record<string, [number, number]> = {
  marlin: [0.29, -0.012], hammer: [0.4, -0.03], angler: [0.45, -0.05], reefoctopus: [0.3, 0.02], jelly: [0, 0.3], boxjelly: [0, 0.57],
  crab: [0, 0.09], ice_crab: [0, 0.1], hermitcrab: [0.12, 0.08], seastar: [0, 0.42], boot: [-0.2, 0.2], can: [0, 0.24]
};

export const creatureLength = (s: AnySpecies, sizeT: number): number => s.length * (0.82 + 0.36 * sizeT) * SIZE;

/** A fish you have landed before swims in its own colours; any other is a dark shape, and junk always is. */
export const isKnown = (f: { species: AnySpecies; phantom?: boolean }): boolean =>
  !f.phantom && !(f.species as Species).junk && !!state.stats.species[f.species.id]?.count;

/** While the round is stopped the lake stands still, as the rules do. */
const held = (): boolean => state.phase === "paused" || state.logOpen || state.settingsOpen || state.needsRotate;

interface Body { model: FishModel | null; beat: number; z: number; gait: Gait | null; seed: number; seen: boolean; fresh: boolean; }

export class Creatures {
  readonly group = new Group();
  private live = new Map<object, Body>();
  private spare: Body[] = [];
  private nextSeed = 1;

  update(dt: number, eyeX: number, eyeY: number): void {
    for (const b of this.live.values()) b.seen = false;
    mouth.on = false;
    const h = state.hook, reeling = state.phase === "reeling";
    const front = reeling || state.phase === "resolving" ? BEHIND_CATCH : FRONT;
    for (const f of state.fish) {
      const calm = f.mood !== "interested" && f.mood !== "spooked";
      this.place(f, f, !CONFIG.HIDE_FISH || isKnown(f), calm, f.x, f.y, dt, eyeX, eyeY, front);
    }

    if (h.fish && (reeling || state.phase === "biting")) {
      const f = h.fish, shown = reeling || !CONFIG.HIDE_FISH || isKnown(f);
      const level = shown && LEVEL.has(f.species.shape);
      const pose = runPose() ?? jumpPose() ?? movePose() ?? featPose(), grow = pose?.grow ?? 1, L = creatureLength(f.species, f.sizeT) * grow;
      // The lure is in its mouth, and the line pulls it up and toward the rod.
      // A giant hangs closer to level, or its tail would reach the bed.
      const boss = isBoss(f.species);
      const heading = pose ? pose.angle : Math.PI + (level ? 0 : reeling ? (boss ? 0.22 : 0.55) + Math.sin(state.time * 5) * 0.10 : boss ? 0.1 : 0.3);
      const shape: CreatureDrawable = {
        x: 0, y: 0, dir: -1, angle: heading, species: f.species, sizeT: f.sizeT, look: f.look, puff: reeling ? 1 : f.puff, phantom: f.phantom,   // a pufferfish fights blown up
        bodyPhase: reeling ? f.bodyPhase : state.time * BITE_WRIGGLE_BODY_RATE,
        finPhase: reeling ? f.finPhase : state.time * BITE_WRIGGLE_FIN_RATE
      };
      const x = level ? h.x : h.x - Math.cos(heading) * L * 0.44, y = level ? h.y + 16 + L * 0.36 : h.y - Math.sin(heading) * L * 0.44 + 8;
      this.place(f, shape, shown, false, x, boss ? bossDepth(f.species, y) : y, dt, eyeX, eyeY, FRONT, grow);
    } else if (state.phase === "resolving" && state.banner?.landed && !state.banner.boss && state.banner.species && h.y < CONFIG.WATER_TOP + 200) {
      // The catch swings up out of the water on the line.
      const s = state.banner.species, L = creatureLength(s, 0.5);
      const shape: CreatureDrawable = { x: 0, y: 0, dir: -1, angle: Math.PI + 1.2, species: s, sizeT: 0.5, look: state.banner.look,
                                        bodyPhase: state.time * 9, finPhase: state.time * 12 };
      this.place(state.banner, shape, true, false, h.x + L * 0.16, h.y + L * 0.42, dt, eyeX, eyeY);
    }

    for (const [key, b] of this.live) if (!b.seen) { if (b.model) b.model.mesh.visible = false; this.live.delete(key); this.spare.push(b); }
  }

  private place_: Location | null = null;
  private todo: AnySpecies[] = [];

  /** Does a bit more of one creature of this place that is not ready yet, so none stutters when it turns up.
      True while there may be more. */
  prepare(upload: (t: Texture) => void): boolean {
    const loc = state.location;
    if (loc !== this.place_) {
      this.place_ = loc;
      this.todo = [...SPECIES.filter((s) => s.junk || s.location === loc), ...BOSSES.filter((s) => s.location === loc)];
      const keep = new Set<string>(SHADOWS);
      for (const s of this.todo) for (const puff of [0, 1]) keep.add(pictureFor(s, true, puff));
      keepOnly(keep);
      for (const b of this.spare) if (b.model && !keep.has(b.model.id)) this.drop(b);
    }
    for (const s of this.todo) for (const id of [pictureFor(s, false), pictureFor(s, true), pictureFor(s, true, 1)]) {
      if (!isMade(id)) { if (start(id, s.length)) upload(make(id, s.length).tex); return true; }
    }
    this.todo = [];
    return false;
  }

  /** Where the line goes in: the same bends as the model's shader (three/model.ts), for the one point at its lips. */
  private findMouth(m: FishModel, eyeX: number, eyeY: number): void {
    const row = m.d.body[m.d.body.length - 1], at = MOUTH[m.id] ?? (row && [row[0] - 0.012, (row[1] + row[2]) / 2]);
    if (!at) return;
    const { uYaw, uWave, uPose } = m.mesh.material.uniforms, tail: number = uYaw!.value.x, b: number = uYaw!.value.y - tail, w = uWave!.value, o = uPose!.value, [px, py] = at;
    const s = px + 0.5, d = 1 - s, yaw = tail + b * s, mid = tail + b / 2, even = Math.abs(b) < 0.01, side = w.y * (0.12 + 0.88 * d * d) * Math.sin(w.x - w.z * d), off = side + py * Math.sin(o.y);
    const X = (even ? (s - 0.5) * Math.cos(yaw) : (Math.sin(yaw) - Math.sin(mid)) / b) - off * Math.sin(yaw), Y0 = py * Math.cos(o.y) + side * w.w * 0.35 + o.x * d * d;
    const Z0 = (even ? (s - 0.5) * Math.sin(yaw) : (Math.cos(mid) - Math.cos(yaw)) / b) + off * Math.cos(yaw), Y = Y0 * Math.cos(o.z) - Z0 * Math.sin(o.z), Z = Z0 * Math.cos(o.z) + Y0 * Math.sin(o.z);
    const { position: p, scale: k, rotation: r } = m.mesh, c = Math.cos(r.z), n = Math.sin(r.z), near = EYE_Z / (EYE_Z - p.z - Z * k.z);
    mouth.x = eyeX + (p.x + X * k.x * c - Y * k.y * n - eyeX) * near + CONFIG.VW / 2;
    mouth.y = CONFIG.WATER_TOP - eyeY - (p.y + X * k.x * n + Y * k.y * c - eyeY) * near;
    mouth.on = true;
  }

  private drop(b: Body): void {
    if (!b.model) return;
    this.group.remove(b.model.mesh); b.model.mesh.material.dispose(); b.model = null;
  }

  private take(key: object): Body {
    let b = this.live.get(key);
    if (!b) {
      b = this.spare.pop();
      if (!b) {
        b = { model: null, beat: 0, z: 0, gait: null, seed: 0, seen: true, fresh: true };
      }
      b.seed = (this.nextSeed++ * 2.399) % (Math.PI * 2); b.beat = b.seed; b.fresh = true; b.gait = null;
      this.live.set(key, b);
    }
    return b;
  }

  private place(key: object, f: CreatureDrawable, shown: boolean, roams: boolean, vx: number, vy: number, dt: number, eyeX: number, eyeY: number, front = FRONT, grow = 1): void {
    const b = this.take(key), s = f.species, t = state.time;
    b.seen = true;
    const L = creatureLength(s, f.sizeT ?? 0.5) * grow, x = toWorldX(vx), y = toWorldY(vy);

    let z = 0;
    if (roams) {
      z = lerp(BACK, FRONT, 0.5 + 0.5 * Math.sin(t * 0.16 + b.seed * 3));
      z = Math.max(z, Math.min(0, backLimit(y - L * 0.16, BED_Y + 10, eyeY)));
    }
    b.z = b.fresh ? z : lerp(b.z, z, 1 - Math.exp(-dt * (roams ? 1.2 : 4)));
    b.z = Math.min(b.z, front);        // never shows: a creature looks the same at any depth

    const ang = f.angle ?? (f.dir < 0 ? Math.PI : 0), left = Math.cos(ang) < 0;
    const frontal = shown && FRONTAL.has(s.id), level = (shown || s.shape === "crab") && LEVEL.has(s.shape);
    b.fresh = false;

    let dance = 0;
    if (shown && s.shape === "crab" && (f.idleTicT || 0) > 0) {
      const e = CRAB_DANCE_DURATION - f.idleTicT!;
      dance = Math.sin(e * CRAB_DANCE_FREQ * Math.PI * 2) * CRAB_DANCE_AMP * Math.sin(Math.PI * clamp(e / CRAB_DANCE_DURATION, 0, 1));
    }
    const p = placeOnRay(x + dance, y, b.z, eyeX, eyeY);
    const tilt = level ? (s.shape === "jelly" ? Math.sin(f.idleSpin || 0) * 0.3 : Math.sin(t * 0.9 + b.seed) * 0.06)
                       : -Math.asin(clamp(Math.sin(ang), -1, 1));

    // Size is what a player reads off a shape, so it never changes with depth.
    const puff = shown ? f.puff || 0 : 0;
    const k = L * (EYE_Z - b.z) / EYE_Z * puffScale(s, puff), flinch = Math.min(1, (f.flinchT || 0) / SPOOK_FLINCH_DURATION) * SPOOK_FLINCH_SCALE;
    const id = pictureFor(s, shown, puff);
    const style = styleOf(s, id), onLine = key === state.hook.fish || key === state.banner, stiff = style === "still" || style === "crab";
    // Never quite side-on: a little of its front shows, and how much slowly changes.
    const wander = (0.24 + 0.24 * Math.sin(t * 0.7 + b.seed * 2)) * (stiff ? 0.6 : 1) * (onLine ? 0.3 : 1);
    const show = wander + (DESIGNS[id]!.turn ?? 0), yaw = left && !frontal ? Math.PI - show : show, step = held() ? 0 : dt;
    const g = b.gait ??= newGait(b.seed, yaw, tilt);
    const bend = swim(g, { style, length: s.length, seed: b.seed, yaw, tilt, effort: f.speed && f.cruise ? f.speed / f.cruise : 1, fight: onLine ? state.reel?.strain ?? 0.3 : null }, step);

    if (b.model?.id !== id) { this.drop(b); b.model = new FishModel(id, s.length); this.group.add(b.model.mesh); }
    const { mesh, d } = b.model!, u = mesh.material.uniforms, half = (g.yawHead + g.yawTail) / 2;
    b.beat += step * (style === "shark" ? 2 : 5 + 7 * (1 - Math.min(1, bend.side / 0.17)));      // side fins work hardest while it glides
    u.uBeat!.value = b.beat;
    u.uYaw!.value.set(g.yawTail, g.yawHead, 0, 0);
    if (d.top) {                       // a flat one leans over, so its back shows, and beats its wings
      u.uWave!.value.set(g.phase, 0.01, bend.wave, bend.rise);
      u.uPose!.value.set(bend.bow, Math.cos(half) * 0.82, 0.13 + 0.55 * Math.sin(half) ** 2, 1);
      u.uFlap!.value = (d.flap ?? 0.5) * (0.15 + 0.85 * g.power);
    } else {
      if (style === "long") u.uWave!.value.set(g.phase, bend.side * 1.5, bend.wave, 1.6);
      else u.uWave!.value.set(g.phase, bend.side * 0.8, bend.wave, bend.rise);
      u.uPose!.value.set(bend.bow, Math.cos(half) * 0.08 + (g.yawHead - g.yawTail) * 0.24, 0.13, 1);
    }
    const size = k * 1.02 * (d.size ?? 1) * (1 + flinch * 0.5);
    mesh.rotation.z = tilt * Math.cos(half);
    mesh.position.set(p.x, p.y + bend.lift * k, b.z);
    mesh.scale.set(size * bend.wide, size * bend.tall, size * bend.wide);

    if (onLine) this.findMouth(b.model!, eyeX, eyeY);

    u.uLook!.value = f.look ? LOOKS.indexOf(f.look) + 1 : 0;
    u.uDark!.value = shown ? 0 : state.location === "channel" ? 2 : 1;
    const deep = clamp((vy - CONFIG.WATER_TOP) / (CONFIG.VH - CONFIG.WATER_TOP), 0, 1);
    let fade = shown ? 1 : lerp(0.82, 0.66, deep);
    if (f.phantom && !shown) fade = Math.min(0.92, fade * 1.6);
    // Creatures wander a little past the playable width; dissolve them there.
    // A giant is long: it is still half in the lake when its middle has left.
    const over = Math.max(-vx, vx - CONFIG.VW, 0), slack = isBoss(s) ? L * 0.4 : 0;
    fade *= clamp(1 - (over - slack) / 60, 0, 1);
    if (key === state.hook.fish) fade *= featSeen();
    u.uFade!.value = fade;
    mesh.visible = fade > 0.02;
  }
}
