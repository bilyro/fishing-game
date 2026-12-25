import { Group } from "three";
import { CONFIG, BITE_WRIGGLE_BODY_RATE, BITE_WRIGGLE_FIN_RATE, CRAB_DANCE_AMP, CRAB_DANCE_DURATION, CRAB_DANCE_FREQ,
         SPOOK_FLINCH_DURATION, SPOOK_FLINCH_SCALE } from "../config";
import { state } from "../state";
import { runPose } from "../runs";
import { jumpPose } from "../jumps";
import { movePose } from "../moves";
import { featPose, featSeen } from "../feats";
import { bossDepth, isBoss } from "../bosses";
import { clamp, lerp } from "../util";
import type { AnySpecies, CreatureDrawable } from "../types";
import { BED_Y, EYE_Z, backLimit, placeOnRay, toWorldX, toWorldY } from "./projection";
import { Sprite, frameAt, pictureFor, puffScale, turnToward } from "./sprites";
import { ART } from "./art-data";

/* ------------------------------ CREATURES --------------------------------
   Puts a picture on every creature in the lake. The rules move them on a flat
   plane; here each one also drifts nearer and further, always along the
   eye's own ray, so it looks exactly where the rules say it is. Depth is
   only for show and closes to zero as soon as a creature takes an interest. */

const SIZE = 1.15;
export const BACK = -150;            // how far behind the plane a creature may drift
const FRONT = 30;
const BEHIND_CATCH = -12;             // the nearest any other fish comes while one is on the line
const FRONTAL = new Set(["crab", "ice_crab", "seastar", "jelly", "boxjelly"])   // drawn from the front, so they never turn round;
const LEVEL = new Set(["crab", "jelly", "boot", "can"]);

export const creatureLength = (s: AnySpecies, sizeT: number): number => s.length * (0.82 + 0.36 * sizeT) * SIZE;

interface Body { art: Sprite; z: number; face: number; seed: number; seen: boolean; fresh: boolean; }

export class Creatures {
  readonly group = new Group();
  private live = new Map<object, Body>();
  private spare: Body[] = [];
  private nextSeed = 1;

  update(dt: number, eyeX: number, eyeY: number): void {
    for (const b of this.live.values()) b.seen = false;
    const h = state.hook, reeling = state.phase === "reeling";
    const front = reeling || state.phase === "resolving" ? BEHIND_CATCH : FRONT;
    for (const f of state.fish) {
      const calm = f.mood !== "interested" && f.mood !== "spooked";
      this.place(f, f, !CONFIG.HIDE_FISH, calm, f.x, f.y, dt, eyeX, eyeY, front);
    }

    if (h.fish && (reeling || state.phase === "biting")) {
      const f = h.fish, shown = reeling || !CONFIG.HIDE_FISH;
      const level = shown && LEVEL.has(f.species.shape);
      const pose = runPose() ?? jumpPose() ?? movePose() ?? featPose(), grow = pose?.grow ?? 1, L = creatureLength(f.species, f.sizeT) * grow;
      // The lure is in its mouth, and the line pulls it up and toward the rod.
      // A giant hangs closer to level, or its tail would reach the bed.
      const boss = isBoss(f.species);
      const heading = pose ? pose.angle : Math.PI + (level ? 0 : reeling ? (boss ? 0.22 : 0.55) + Math.sin(state.time * 5) * 0.10 : boss ? 0.1 : 0.3);
      const shape: CreatureDrawable = {
        x: 0, y: 0, dir: -1, angle: heading, species: f.species, sizeT: f.sizeT, golden: f.golden, puff: reeling ? 1 : f.puff, phantom: f.phantom,   // a pufferfish fights blown up
        bodyPhase: reeling ? f.bodyPhase : state.time * BITE_WRIGGLE_BODY_RATE,
        finPhase: reeling ? f.finPhase : state.time * BITE_WRIGGLE_FIN_RATE
      };
      const x = level ? h.x : h.x - Math.cos(heading) * L * 0.44, y = level ? h.y + 16 + L * 0.36 : h.y - Math.sin(heading) * L * 0.44 + 8;
      this.place(f, shape, shown, false, x, boss ? bossDepth(f.species, y) : y, dt, eyeX, eyeY, FRONT, grow);
    } else if (state.phase === "resolving" && state.banner?.landed && !state.banner.boss && state.banner.species && h.y < CONFIG.WATER_TOP + 200) {
      // The catch swings up out of the water on the line.
      const s = state.banner.species, L = creatureLength(s, 0.5);
      const shape: CreatureDrawable = { x: 0, y: 0, dir: -1, angle: Math.PI + 1.2, species: s, sizeT: 0.5, golden: state.banner.golden,
                                        bodyPhase: state.time * 9, finPhase: state.time * 12 };
      this.place(state.banner, shape, true, false, h.x + L * 0.16, h.y + L * 0.42, dt, eyeX, eyeY);
    }

    for (const [key, b] of this.live) if (!b.seen) { b.art.mesh.visible = false; this.live.delete(key); this.spare.push(b); }
  }

  private take(key: object): Body {
    let b = this.live.get(key);
    if (!b) {
      b = this.spare.pop();
      if (!b) {
        b = { art: new Sprite(false), z: 0, face: 1, seed: 0, seen: true, fresh: true };
        this.group.add(b.art.mesh);
      }
      b.seed = (this.nextSeed++ * 2.399) % (Math.PI * 2); b.fresh = true;
      this.live.set(key, b);
    }
    return b;
  }

  private place(key: object, f: CreatureDrawable, shown: boolean, roams: boolean, vx: number, vy: number, dt: number, eyeX: number, eyeY: number, front = FRONT, grow = 1): void {
    const b = this.take(key), s = f.species, u = b.art.u, t = state.time;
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
    const want = left && !frontal ? -1 : 1;
    b.face = b.fresh ? want : turnToward(b.face, want, 1 - Math.exp(-dt * 7));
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
    b.art.place(id, frameAt(f.bodyPhase || 0, ART[id]!.n), p.x, p.y, b.z, k, b.face, tilt, 1 + flinch);

    u.uGolden.value = f.golden ? 1 : 0;
    u.uDark.value = shown ? 0 : 1;
    const deep = clamp((vy - CONFIG.WATER_TOP) / (CONFIG.VH - CONFIG.WATER_TOP), 0, 1);
    let fade = shown ? 1 : lerp(0.82, 0.66, deep);
    if (f.phantom && !shown) fade = Math.min(0.92, fade * 1.6);
    // Creatures wander a little past the playable width; dissolve them there.
    // A giant is long: it is still half in the lake when its middle has left.
    const over = Math.max(-vx, vx - CONFIG.VW, 0), slack = isBoss(s) ? L * 0.4 : 0;
    fade *= clamp(1 - (over - slack) / 60, 0, 1);
    if (key === state.hook.fish) fade *= featSeen();
    u.uFade.value = fade;
    if (fade <= 0.02) b.art.mesh.visible = false;
  }
}
