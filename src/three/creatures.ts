import { Group, Mesh } from "three";
import { CONFIG, BITE_WRIGGLE_BODY_RATE, BITE_WRIGGLE_FIN_RATE, CRAB_DANCE_AMP, CRAB_DANCE_DURATION, CRAB_DANCE_FREQ,
         SPOOK_FLINCH_DURATION, SPOOK_FLINCH_SCALE } from "../config";
import { state } from "../state";
import { clamp, lerp } from "../util";
import type { AnySpecies, CreatureDrawable } from "../types";
import { BED_Y, EYE_Z, backLimit, placeOnRay, toWorldX, toWorldY } from "./projection";
import { creatureGeometry, hiddenGeometry } from "./creature-models";
import { creatureMaterial } from "./materials";
import type { CreatureMaterial } from "./materials";

/* ------------------------------ CREATURES --------------------------------
   Puts a model on every creature in the lake. The rules move them on a flat
   plane; here each one also drifts nearer and further, always along the
   eye's own ray, so it looks exactly where the rules say it is. Depth is
   only for show and closes to zero as soon as a creature takes an interest. */

const SIZE = 1.15;
export const BACK = -150;            // how far behind the plane a creature may drift
const FRONT = 30;
const TURN_IN = 0.38;                // a swimming creature's nose turns slightly toward the viewer
const PHASE_WRAP = Math.PI * 20;
const FRONTAL = new Set(["crab", "seastar", "jelly", "boxjelly", "can"]);
const LEVEL = new Set(["crab", "jelly", "boot", "can"]);

export const creatureLength = (s: AnySpecies, sizeT: number): number => s.length * (0.82 + 0.36 * sizeT) * SIZE;

/** How far a model leans to show its best side. */
export function displayRoll(s: AnySpecies): number {
  return s.shape === "ray" ? 0.85 : s.id === "hammer" ? 0.55 : s.shape === "squid" ? 0.35 : 0.08;
}
export const facesViewer = (s: AnySpecies): boolean => FRONTAL.has(s.id);

interface Body { mesh: Mesh; mat: CreatureMaterial; z: number; yaw: number; seed: number; seen: boolean; fresh: boolean; }

export class Creatures {
  readonly group = new Group();
  private live = new Map<object, Body>();
  private spare: Body[] = [];
  private nextSeed = 1;

  update(dt: number, eyeX: number, eyeY: number): void {
    for (const b of this.live.values()) b.seen = false;
    for (const f of state.fish) {
      const calm = f.mood !== "interested" && f.mood !== "spooked";
      this.place(f, f, !CONFIG.HIDE_FISH, calm, f.x, f.y, dt, eyeX, eyeY);
    }

    const h = state.hook, reeling = state.phase === "reeling";
    if (h.fish && (reeling || state.phase === "biting")) {
      const f = h.fish, shown = reeling || !CONFIG.HIDE_FISH;
      const level = shown && (LEVEL.has(f.species.shape) || facesViewer(f.species));
      const L = creatureLength(f.species, f.sizeT);
      // The lure is in its mouth, and the line pulls it up and toward the rod.
      const heading = Math.PI + (level ? 0 : reeling ? 0.55 + Math.sin(state.time * 5) * 0.10 : 0.3);
      const shape: CreatureDrawable = {
        x: 0, y: 0, dir: -1, angle: heading, species: f.species, sizeT: f.sizeT, golden: f.golden, puff: f.puff, phantom: f.phantom,
        bodyPhase: reeling ? f.bodyPhase : state.time * BITE_WRIGGLE_BODY_RATE,
        finPhase: reeling ? f.finPhase : state.time * BITE_WRIGGLE_FIN_RATE
      };
      const x = level ? h.x : h.x - Math.cos(heading) * L * 0.44, y = level ? h.y + 14 + L * 0.3 : h.y - Math.sin(heading) * L * 0.44 + 8;
      this.place(f, shape, shown, false, x, y, dt, eyeX, eyeY);
    } else if (state.phase === "resolving" && state.banner?.landed && state.banner.species && h.y < CONFIG.WATER_TOP + 200) {
      // The catch swings up out of the water on the line.
      const s = state.banner.species, L = creatureLength(s, 0.5);
      const shape: CreatureDrawable = { x: 0, y: 0, dir: -1, angle: Math.PI + 1.2, species: s, sizeT: 0.5, golden: state.banner.golden,
                                        bodyPhase: state.time * 9, finPhase: state.time * 12 };
      this.place(state.banner, shape, true, false, h.x + L * 0.16, h.y + L * 0.42, dt, eyeX, eyeY);
    }

    for (const [key, b] of this.live) if (!b.seen) { b.mesh.visible = false; this.live.delete(key); this.spare.push(b); }
  }

  private take(key: object): Body {
    let b = this.live.get(key);
    if (!b) {
      b = this.spare.pop();
      if (!b) {
        const mat = creatureMaterial(), mesh = new Mesh(hiddenGeometry(), mat.material);
        mesh.rotation.order = "YZX";
        mesh.castShadow = true; mesh.frustumCulled = false;
        b = { mesh, mat, z: 0, yaw: 0, seed: 0, seen: true, fresh: true };
        this.group.add(mesh);
      }
      b.seed = (this.nextSeed++ * 2.399) % (Math.PI * 2); b.fresh = true;
      this.live.set(key, b);
    }
    return b;
  }

  private place(key: object, f: CreatureDrawable, shown: boolean, roams: boolean, vx: number, vy: number, dt: number, eyeX: number, eyeY: number): void {
    const b = this.take(key), s = f.species, u = b.mat.u, t = state.time;
    b.seen = true;
    const L = creatureLength(s, f.sizeT ?? 0.5), x = toWorldX(vx), y = toWorldY(vy);

    let z = 0;
    if (roams) {
      z = lerp(BACK, FRONT, 0.5 + 0.5 * Math.sin(t * 0.16 + b.seed * 3));
      z = Math.max(z, Math.min(0, backLimit(y - L * 0.16, BED_Y + 10, eyeY)));
    }
    b.z = b.fresh ? z : lerp(b.z, z, 1 - Math.exp(-dt * (roams ? 1.2 : 4)));

    const ang = f.angle ?? (f.dir < 0 ? Math.PI : 0), left = Math.cos(ang) < 0;
    const frontal = shown && facesViewer(s), level = shown && LEVEL.has(s.shape);
    const yaw = frontal ? Math.sin(t * 0.9 + b.seed) * 0.3 : left ? TURN_IN - Math.PI : -TURN_IN;
    b.yaw = b.fresh ? yaw : lerp(b.yaw, yaw, 1 - Math.exp(-dt * 7));
    b.fresh = false;

    let dance = 0;
    if (shown && s.shape === "crab" && (f.idleTicT || 0) > 0) {
      const e = CRAB_DANCE_DURATION - f.idleTicT!;
      dance = Math.sin(e * CRAB_DANCE_FREQ * Math.PI * 2) * CRAB_DANCE_AMP * Math.sin(Math.PI * clamp(e / CRAB_DANCE_DURATION, 0, 1));
    }
    const p = placeOnRay(x + dance, y, b.z, eyeX, eyeY);
    const m = b.mesh;
    m.position.set(p.x, p.y, b.z);
    const pitch = level || frontal ? (s.shape === "jelly" ? Math.sin(f.idleSpin || 0) * 0.3 : 0) : -Math.asin(clamp(Math.sin(ang), -1, 1));
    m.rotation.set((shown ? displayRoll(s) : 0.08) * Math.cos(b.yaw), b.yaw, pitch);

    // Size is what a player reads off a shape, so it never changes with depth.
    const k = L * (EYE_Z - b.z) / EYE_Z, flinch = Math.min(1, (f.flinchT || 0) / SPOOK_FLINCH_DURATION) * SPOOK_FLINCH_SCALE;
    m.scale.set(k * (1 + flinch), k * (1 - flinch * 0.7), k * (1 - flinch * 0.7));
    m.geometry = shown ? creatureGeometry(s) : hiddenGeometry();

    u.uPhase.value = (f.bodyPhase || 0) % PHASE_WRAP;
    u.uFlap.value = (f.finPhase || 0) % (Math.PI * 2);
    u.uPuff.value = shown ? f.puff || 0 : 0;
    u.uGolden.value = f.golden ? 1 : 0;
    u.uDark.value = shown ? 0 : 1;
    u.uBoost.value = shown ? 0.35 : 0;
    const deep = clamp((vy - CONFIG.WATER_TOP) / (CONFIG.VH - CONFIG.WATER_TOP), 0, 1);
    let fade = shown ? 1 : lerp(0.72, 0.48, deep);
    if (f.phantom && !shown) fade = Math.min(0.92, fade * 1.6);
    // Creatures wander a little past the playable width; dissolve them there.
    const over = Math.max(-vx, vx - CONFIG.VW, 0);
    fade *= clamp(1 - over / 60, 0, 1);
    u.uFade.value = fade;
    m.visible = fade > 0.02;
  }
}
