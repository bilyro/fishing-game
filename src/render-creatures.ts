import { ctx, roundRect, text, getRodTip } from "./render-scene";
import {
  CONFIG, CHUM_RADIUS,
  SPOOK_FLINCH_DURATION, SPOOK_FLINCH_SCALE,
  CRAB_DANCE_DURATION, CRAB_DANCE_FREQ, CRAB_DANCE_AMP,
  BITE_WRIGGLE_BODY_RATE, BITE_WRIGGLE_FIN_RATE,
  LINE_VIBE_STRAIN_START, LINE_VIBE_MAX_AMP, LINE_VIBE_FREQ, LINE_VIBE_SEGMENTS,
  currentRodCosmetic
} from "./config";
import { state } from "./state";
import { gear } from "./gear";
import { clamp, lerp } from "./util";
import { creatureSpriteReady, creatureSpriteImage } from "./creature-sprites";
import { JIG_SPRITE, jigSpriteReady, FLOAT_SPRITE, floatSpriteReady } from "./assets";
import type { CreatureDrawable, AnySpecies, Species } from "./types";

/* --- idle personality tells: pure computations read by both drawCreature()
   and drawShadow() (the silhouette view used while HIDE_FISH is on), so a
   fidget or a flinch reads the same whether or not the creature is revealed.
   See config.ts's "IDLE PERSONALITY & REACTION TUNING" banner and the fields
   that drive them, set in updateFish()/jig(), update.ts. --- */

// 1 at the instant a spook transition fires, decaying to 0 — an exaggerated
// startle layered on top of the sustained bolt-away steering.
function idleFlinchK(f: CreatureDrawable): number {
  return Math.min(1, (f.flinchT || 0) / SPOOK_FLINCH_DURATION);
}

// A crab's occasional sideways shuffle/dance step: a short lateral offset that
// fades in and out over the tic's lifetime, so it never pops at the edges.
// Only drawCreature()'s full-color reveal calls this — drawShadow()'s generic
// hidden-state silhouette deliberately doesn't, or the dance itself would be
// a species tell (see generic-swim-silhouette).
function crabDanceOffset(f: CreatureDrawable): number {
  const left = f.idleTicT || 0;
  if (f.species.shape !== "crab" || left <= 0) return 0;
  const elapsed = CRAB_DANCE_DURATION - left;
  const envelope = Math.sin(Math.PI * clamp(elapsed / CRAB_DANCE_DURATION, 0, 1));
  return Math.sin(elapsed * CRAB_DANCE_FREQ * Math.PI * 2) * CRAB_DANCE_AMP * envelope;
}

/* --- creature art: one branch per silhouette, all drawn with plain shapes --- */

/* A body is a spine running tail (t=0) → nose (t=1) with a travelling sine wave
   pushed through it. The wave amplitude grows toward the tail, so the head stays
   steady and the back half does the swimming — which is what reads as "alive".
   `profile(t)` gives the half-height at each station, and is what makes a marlin
   a marlin and an angler an angler.                                            */
function swimPath(L: number, H: number, phase: number, amp: number, profile: (t: number) => number): void {
  const N = 18;
  const waveAt = (t: number) => Math.sin(phase - t * 3.6) * amp * Math.pow(1 - t, 1.7);
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {                       // upper edge, tail → nose
    const t = i / N, x = (t - 0.5) * L, y = waveAt(t), hh = profile(t) * H;
    if (i === 0) ctx.moveTo(x, y - hh); else ctx.lineTo(x, y - hh);
  }
  for (let i = N; i >= 0; i--) {                       // lower edge, nose → tail
    const t = i / N, x = (t - 0.5) * L, y = waveAt(t), hh = profile(t) * H;
    ctx.lineTo(x, y + hh);
  }
  ctx.closePath();
}

const PROFILE: Record<"fish" | "marlin" | "angler" | "shark", (t: number) => number> = {
  // Standard fish: widest just behind the head, tapering to a narrow peduncle.
  fish:   t => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.72) * (0.55 + 0.45 * t),
  // Marlin: long and slim, built for speed.
  marlin: t => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.55)), 0.85) * 0.78,
  // Angler: almost all head, tapering to nothing.
  angler: t => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.55) * (0.28 + 0.95 * Math.pow(t, 1.5)),
  // Shark: heavy through the shoulders, tapering to a pointed snout and a narrow tail.
  shark:  t => Math.pow(Math.sin(Math.PI * t), 0.62) * (0.52 + 0.48 * Math.pow(t, 0.8))
};

function drawEye(x: number, y: number, r: number, blinking: boolean): void {
  if (blinking) {
    ctx.strokeStyle = "#10131a";
    ctx.lineWidth = Math.max(1.4, r * 0.5);
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.stroke();
    return;
  }
  ctx.fillStyle = "#f6fbff";
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#10131a";
  ctx.beginPath(); ctx.arc(x + r * 0.22, y, r * 0.52, 0, Math.PI * 2); ctx.fill();
}

/* Whole-image idle bob for image-based species (fish-sprite-fallback-system)
   — a static sprite can't do the per-vertex swim wave the procedural shapes
   use, so this reuses the same body phase as a simple bob + lean instead,
   enough to read as "alive" without needing per-species animation frames.
   The outer transform (position, heading rotation/flip, flinch, dance,
   spin) is already applied by the caller before this runs, so this only
   needs to place the square sprite centered at the origin. */
function drawCreatureSprite(id: string, L: number, body: number): void {
  const img = creatureSpriteImage(id);
  const bobY = Math.sin(body) * L * 0.05;
  const lean = Math.cos(body) * 0.05;
  ctx.save();
  ctx.translate(0, bobY);
  ctx.rotate(lean);
  ctx.drawImage(img, -L / 2, -L / 2, L, L);
  ctx.restore();
}

/* `length` sets the on-screen bounding box, but for sprite-backed species the
   actual silhouette only fills some fraction of that square canvas, and that
   fraction varies by species' source art — so equal `length` alone doesn't
   guarantee equal visible size (measured directly, swim-shadow-scaling: e.g.
   marlin/tigershark read visibly smaller than shorter species like angler/
   napoleon despite a longer configured `length`). `visualScale` (config.ts,
   set only on the handful of species actually measured to need it) corrects
   for that, applied identically here and in drawShadow() so a species' shadow
   and its full-color reveal are always the same size — never derived
   separately, or they could silently drift apart. */
function effectiveL(s: AnySpecies, sizeT: number): number {
  const visualScale = (s as Species).visualScale ?? 1;
  return s.length * (0.82 + 0.36 * sizeT) * visualScale;
}

export function drawCreature(f: CreatureDrawable, alpha: number, sizeOverride?: number): void {
  const s = f.species;
  const L = sizeOverride || effectiveL(s, f.sizeT || 0);
  const H = L * 0.42;
  const body = f.bodyPhase !== undefined ? f.bodyPhase : (f.wobblePhase || 0);
  const fin  = f.finPhase !== undefined ? f.finPhase : body * 1.7;
  const blinking = (f.blinkT || 0) > 0;

  // Heading-based orientation. The art is drawn nose-at-+x, so rotating by the
  // heading alone points it the right way; the vertical mirror is only there to
  // stop a left-swimming creature from appearing belly-up.
  // (Rotating by ang+PI instead would point the nose backwards — it swims tail
  // first — which is exactly what that mistake looks like on screen.)
  const ang = (f.angle !== undefined) ? f.angle : (f.dir < 0 ? Math.PI : 0);
  const flip = Math.cos(ang) < 0 ? -1 : 1;
  const flat = (s.shape === "crab" || s.shape === "boot" || s.shape === "can" || s.shape === "jelly");

  const danceOffset = crabDanceOffset(f);
  const flinchK = idleFlinchK(f);

  ctx.save();
  ctx.translate(f.x + danceOffset, f.y);
  if (flat) {
    ctx.scale(flip, 1);                // bottom dwellers and junk never pitch
    if (s.shape === "jelly") ctx.rotate(f.idleSpin || 0);   // slow ambient drift-spin
  } else {
    ctx.rotate(ang); ctx.scale(1, flip);
  }
  if (flinchK > 0) ctx.scale(1 + flinchK * SPOOK_FLINCH_SCALE, 1 - flinchK * SPOOK_FLINCH_SCALE * 0.7);
  ctx.globalAlpha = alpha;

  if (f.golden) drawGoldenGlow(L, body, alpha);

  if (creatureSpriteReady(s.id)) {
    drawCreatureSprite(s.id, L, body);
  } else {
  switch (s.shape) {
    case "fish": {
      const amp = H * 0.30;
      const tailY = Math.sin(body) * amp;
      const tailLean = Math.cos(body) * 0.55;

      ctx.fillStyle = s.accent;
      ctx.beginPath();                                   // caudal fin, follows the tail
      ctx.moveTo(-L * 0.48, tailY);
      ctx.quadraticCurveTo(-L * 0.64, tailY - H * (0.68 + tailLean * 0.3),
                           -L * 0.76, tailY - H * (0.55 + tailLean * 0.5));
      ctx.lineTo(-L * 0.58, tailY);
      ctx.lineTo(-L * 0.76, tailY + H * (0.55 - tailLean * 0.5));
      ctx.quadraticCurveTo(-L * 0.64, tailY + H * (0.68 - tailLean * 0.3), -L * 0.48, tailY);
      ctx.closePath(); ctx.fill();

      ctx.beginPath();                                   // dorsal fin
      ctx.moveTo(-L * 0.14, -H * 0.42);
      ctx.quadraticCurveTo(L * 0.02, -H * (1.02 + Math.sin(body * 0.9) * 0.08), L * 0.20, -H * 0.40);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = s.color;
      swimPath(L, H, body, amp, PROFILE.fish); ctx.fill();

      if (s.id === "clown") {                            // three bands, bent by the wave
        ctx.save(); ctx.clip();
        ctx.fillStyle = s.accent;
        for (let i = 0; i < 3; i++) {
          const t = 0.34 + i * 0.21;
          const y = Math.sin(body - t * 3.6) * amp * Math.pow(1 - t, 1.7);
          ctx.save();
          ctx.translate((t - 0.5) * L, y);
          ctx.rotate(0.18);
          ctx.fillRect(-L * 0.035, -H, L * 0.07, H * 2);
          ctx.restore();
        }
        ctx.restore();
      }

      ctx.save(); ctx.clip();                            // belly shading
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(-L, H * 0.10, L * 2, H);
      ctx.restore();

      ctx.fillStyle = s.accent;                          // pectoral fin, fluttering
      ctx.save();
      ctx.translate(L * 0.12, H * 0.18);
      ctx.rotate(0.5 + Math.sin(fin) * 0.45);
      ctx.beginPath(); ctx.ellipse(0, L * 0.06, L * 0.10, L * 0.05, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      drawEye(L * 0.30, -H * 0.14, Math.max(2.4, L * 0.055), blinking);
      break;
    }

    case "marlin": {
      const amp = H * 0.34;
      const tailY = Math.sin(body) * amp;
      const lean = Math.cos(body) * 0.4;

      ctx.fillStyle = s.accent;
      ctx.beginPath();                                   // scythe tail
      ctx.moveTo(-L * 0.42, tailY);
      ctx.quadraticCurveTo(-L * 0.60, tailY - H * 1.0, -L * 0.80, tailY - H * (1.05 + lean));
      ctx.quadraticCurveTo(-L * 0.58, tailY, -L * 0.80, tailY + H * (1.05 - lean));
      ctx.quadraticCurveTo(-L * 0.60, tailY + H * 1.0, -L * 0.42, tailY);
      ctx.closePath(); ctx.fill();

      ctx.beginPath();                                   // sail fin, rippling
      ctx.moveTo(-L * 0.26, -H * 0.34);
      for (let i = 0; i <= 6; i++) {
        const t = i / 6, x = -L * 0.26 + t * L * 0.50;
        ctx.lineTo(x, -H * (0.34 + 1.15 * Math.sin(Math.PI * t)) - Math.sin(body * 1.4 + t * 3) * H * 0.10);
      }
      ctx.lineTo(L * 0.24, -H * 0.34);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = s.color;
      swimPath(L, H, body, amp, PROFILE.marlin); ctx.fill();

      ctx.save(); ctx.clip();                            // pale flank stripes
      ctx.strokeStyle = "rgba(220,238,255,0.30)"; ctx.lineWidth = Math.max(2, L * 0.018);
      for (let i = 0; i < 5; i++) {
        const x = -L * 0.28 + i * L * 0.14;
        ctx.beginPath(); ctx.moveTo(x, -H); ctx.lineTo(x - L * 0.05, H); ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = s.accent; ctx.lineWidth = Math.max(3, L * 0.032);
      ctx.lineCap = "round";
      ctx.beginPath();                                   // bill
      ctx.moveTo(L * 0.40, -H * 0.04); ctx.lineTo(L * 0.84, -H * 0.10); ctx.stroke();

      ctx.fillStyle = s.accent;                          // pectoral
      ctx.save();
      ctx.translate(L * 0.06, H * 0.16);
      ctx.rotate(0.65 + Math.sin(fin * 0.8) * 0.3);
      ctx.beginPath(); ctx.ellipse(0, L * 0.07, L * 0.13, L * 0.035, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      drawEye(L * 0.29, -H * 0.16, Math.max(2.4, L * 0.045), blinking);
      break;
    }

    case "puffer": {
      const p = 1 + (f.puff || 0) * 0.55;
      const r = L * 0.36 * p;
      const wob = Math.sin(body * 1.2) * L * 0.012;

      ctx.fillStyle = s.accent;                          // tail
      ctx.save();
      ctx.translate(-r * 0.94, 0);
      ctx.rotate(Math.sin(body * 1.6) * 0.4);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-L * 0.24, -H * 0.46);
      ctx.lineTo(-L * 0.14, 0); ctx.lineTo(-L * 0.24, H * 0.46);
      ctx.closePath(); ctx.fill();
      ctx.restore();

      ctx.fillStyle = s.color;                           // slightly squashy body
      ctx.beginPath();
      ctx.ellipse(0, 0, r + wob, r - wob, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = s.accent; ctx.lineWidth = Math.max(2, L * 0.035);
      for (let i = 0; i < 14; i++) {                     // spines lift as it inflates
        const a = (i / 14) * Math.PI * 2 + Math.sin(body * 0.5) * 0.06;
        const r1 = r + L * (0.05 + (f.puff || 0) * 0.11);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }

      ctx.fillStyle = s.accent;                          // busy little pectorals
      [-1, 1].forEach((sgn) => {
        ctx.save();
        ctx.translate(r * 0.30, sgn * r * 0.52);
        ctx.rotate(sgn * (0.4 + Math.sin(fin * 1.6) * 0.5));
        ctx.beginPath(); ctx.ellipse(0, 0, L * 0.09, L * 0.035, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      drawEye(r * 0.52, -r * 0.30, Math.max(2.6, L * 0.075), blinking);
      break;
    }

    case "squid": {
      const jet = f.jet || 0;
      const squeeze = 1 - jet * 0.22;                    // mantle contracts on a pulse
      ctx.strokeStyle = s.accent;
      ctx.lineWidth = Math.max(3, L * 0.05);
      ctx.lineCap = "round";
      for (let i = 0; i < 7; i++) {                      // tentacles trail and curl
        const off = (i - 3) * L * 0.055;
        const swing = Math.sin(body * 1.5 + i * 0.7) * L * 0.11 * (1 - jet * 0.6);
        const reach = L * (0.40 + jet * 0.22);
        ctx.beginPath();
        ctx.moveTo(-L * 0.22 + off * 0.3, off * 0.5);
        ctx.quadraticCurveTo(-L * 0.34 - reach * 0.4 + swing, off * 1.4 + swing,
                             -L * 0.30 - reach + swing * 1.4, off * 2.0 + swing * 1.2);
        ctx.stroke();
      }
      ctx.fillStyle = s.accent;
      ctx.beginPath();                                   // mantle fins
      ctx.moveTo(L * 0.10, -H * 0.30 * squeeze);
      ctx.quadraticCurveTo(L * 0.50, -H * (0.75 + Math.sin(fin) * 0.12), L * 0.46, H * 0.06);
      ctx.quadraticCurveTo(L * 0.30, -H * 0.10, L * 0.10, H * 0.22 * squeeze);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, L * 0.36 * (1 + jet * 0.10), H * 0.55 * squeeze, 0, 0, Math.PI * 2);
      ctx.fill();

      drawEye(-L * 0.13, H * 0.02, Math.max(2.8, L * 0.085), blinking);
      break;
    }

    case "crab": {
      const step = Math.sin(body * 2.2);
      ctx.strokeStyle = s.accent; ctx.lineWidth = Math.max(3, L * 0.055); ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {                      // legs paddle out of phase
        const lx = -L * 0.22 + i * L * 0.2;
        const ph = Math.sin(body * 2.2 + i * 1.1);
        ctx.beginPath();
        ctx.moveTo(lx, H * 0.18);
        ctx.quadraticCurveTo(lx - L * 0.12 + ph * L * 0.05, H * 0.42,
                             lx - L * 0.16 + ph * L * 0.09, H * 0.66);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(lx, H * 0.18);
        ctx.quadraticCurveTo(lx + L * 0.12 - ph * L * 0.05, H * 0.42,
                             lx + L * 0.16 - ph * L * 0.09, H * 0.66);
        ctx.stroke();
      }
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.ellipse(0, step * L * 0.012, L * 0.4, H * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = s.accent;                          // claws open and close
      const snap = Math.abs(Math.sin(body * 1.1)) * 0.55;
      [-1, 1].forEach((sgn) => {
        ctx.save();
        ctx.translate(sgn * L * 0.44, -H * 0.12);
        ctx.rotate(sgn * (0.35 + snap));
        ctx.beginPath(); ctx.ellipse(0, 0, L * 0.17, H * 0.22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.ellipse(L * 0.05, -H * 0.06, L * 0.10, H * 0.07, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = s.accent;
        ctx.restore();
      });
      [-1, 1].forEach((sgn) => {                   // eyes on stalks
        ctx.strokeStyle = s.accent; ctx.lineWidth = Math.max(2, L * 0.03);
        ctx.beginPath();
        ctx.moveTo(sgn * L * 0.11, -H * 0.18);
        ctx.lineTo(sgn * L * 0.13, -H * 0.42 - Math.sin(body + sgn) * L * 0.015);
        ctx.stroke();
        drawEye(sgn * L * 0.13, -H * 0.46 - Math.sin(body + sgn) * L * 0.015,
                Math.max(2.2, L * 0.055), blinking);
      });
      break;
    }

    case "angler": {
      const amp = H * 0.20;
      const glow = 0.55 + Math.sin(state.time * 3 + body) * 0.45;
      const tailY = Math.sin(body) * amp;

      ctx.fillStyle = s.accent;
      ctx.beginPath();                                   // small ragged tail
      ctx.moveTo(-L * 0.40, tailY);
      ctx.lineTo(-L * 0.62, tailY - H * (0.52 + Math.cos(body) * 0.2));
      ctx.lineTo(-L * 0.52, tailY);
      ctx.lineTo(-L * 0.62, tailY + H * (0.52 - Math.cos(body) * 0.2));
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = s.color;
      swimPath(L, H, body, amp, PROFILE.angler); ctx.fill();

      ctx.fillStyle = "#f4fbff";                         // jaw full of teeth
      for (let i = 0; i < 7; i++) {
        const tx = L * 0.02 + i * L * 0.052;
        ctx.beginPath();
        ctx.moveTo(tx, H * 0.20); ctx.lineTo(tx + L * 0.026, H * 0.40);
        ctx.lineTo(tx + L * 0.052, H * 0.20);
        ctx.closePath(); ctx.fill();
      }

      ctx.strokeStyle = s.color;                         // lantern on a whipping stalk
      ctx.lineWidth = Math.max(2, L * 0.028);
      const lx = L * 0.52 + Math.sin(body * 0.8) * L * 0.05;
      const ly = -H * (1.05 + Math.cos(body * 0.8) * 0.10);
      ctx.beginPath();
      ctx.moveTo(L * 0.10, -H * 0.55);
      ctx.quadraticCurveTo(L * 0.40, -H * 1.55, lx, ly);
      ctx.stroke();
      ctx.save();
      ctx.globalAlpha = alpha * glow;
      ctx.fillStyle = s.accent;
      ctx.beginPath(); ctx.arc(lx, ly, L * 0.085, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = alpha * glow * 0.26;
      ctx.beginPath(); ctx.arc(lx, ly, L * 0.30, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      drawEye(L * 0.22, -H * 0.24, Math.max(2.4, L * 0.055), blinking);
      break;
    }

    case "shark": {
      const hammerhead = s.id === "hammer";
      const amp = H * 0.22;                              // sharks swim from the tail, stiff up front
      const tailY = Math.sin(body) * amp;
      const lean = Math.cos(body) * 0.35;

      ctx.fillStyle = s.accent;
      ctx.beginPath();                                   // crescent caudal fin, upper lobe long
      ctx.moveTo(-L * 0.42, tailY);
      ctx.quadraticCurveTo(-L * 0.58, tailY - H * 0.9, -L * 0.74, tailY - H * (1.35 + lean));
      ctx.quadraticCurveTo(-L * 0.56, tailY - H * 0.15, -L * 0.60, tailY);
      ctx.quadraticCurveTo(-L * 0.58, tailY + H * 0.5, -L * 0.68, tailY + H * (0.78 - lean));
      ctx.quadraticCurveTo(-L * 0.52, tailY + H * 0.3, -L * 0.42, tailY);
      ctx.closePath(); ctx.fill();

      ctx.beginPath();                                   // the fin everyone knows
      ctx.moveTo(-L * 0.06, -H * 0.5);
      ctx.quadraticCurveTo(L * 0.02, -H * 1.7, L * 0.16, -H * 0.48);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();                                   // second dorsal
      ctx.moveTo(-L * 0.30, -H * 0.42);
      ctx.lineTo(-L * 0.24, -H * 0.82); ctx.lineTo(-L * 0.18, -H * 0.42);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = s.color;
      swimPath(L, H, body, amp, PROFILE.shark); ctx.fill();

      ctx.save(); ctx.clip();                            // pale underside
      ctx.fillStyle = "rgba(240,246,252,0.55)";
      ctx.fillRect(-L, H * 0.16, L * 2, H);
      ctx.restore();

      ctx.strokeStyle = "rgba(20,28,38,0.45)";           // gill slits
      ctx.lineWidth = Math.max(1.6, L * 0.012);
      for (let i = 0; i < 5; i++) {
        const gx = L * 0.14 + i * L * 0.035;
        ctx.beginPath(); ctx.moveTo(gx, -H * 0.20); ctx.lineTo(gx - L * 0.01, H * 0.16); ctx.stroke();
      }

      ctx.fillStyle = s.accent;                          // pectoral fins
      ctx.save();
      ctx.translate(L * 0.10, H * 0.30);
      ctx.rotate(0.5 + Math.sin(fin * 0.5) * 0.12);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(L * 0.06, L * 0.20); ctx.lineTo(-L * 0.16, L * 0.06);
      ctx.closePath(); ctx.fill();
      ctx.restore();

      if (hammerhead) {                                  // the head bar, seen edge-on
        ctx.fillStyle = s.color;
        roundRect(L * 0.36, -H * 0.72, L * 0.13, H * 1.44, L * 0.05); ctx.fill();
        ctx.fillStyle = s.accent;
        ctx.beginPath(); ctx.arc(L * 0.425, -H * 0.60, L * 0.028, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(L * 0.425,  H * 0.60, L * 0.028, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = "#f4fbff";                       // teeth
        for (let i = 0; i < 5; i++) {
          const tx = L * 0.26 + i * L * 0.035;
          ctx.beginPath();
          ctx.moveTo(tx, H * 0.12); ctx.lineTo(tx + L * 0.016, H * 0.24);
          ctx.lineTo(tx + L * 0.034, H * 0.12);
          ctx.closePath(); ctx.fill();
        }
        drawEye(L * 0.33, -H * 0.16, Math.max(2.2, L * 0.026), blinking);
      }
      break;
    }


    case "ray": {
      // Seen from slightly above: two wings beating out of phase with the body.
      const flap = Math.sin(body * 0.9);
      const span = H * 2.5;
      ctx.fillStyle = s.color;
      [-1, 1].forEach((sgn) => {
        ctx.beginPath();
        ctx.moveTo(L * 0.16, sgn * H * 0.10);
        ctx.quadraticCurveTo(-L * 0.02, sgn * span * 0.55 + flap * sgn * H * 0.55,
                             -L * 0.30, sgn * span * 0.42 + flap * sgn * H * 0.85);
        ctx.quadraticCurveTo(-L * 0.14, sgn * H * 0.28, -L * 0.20, sgn * H * 0.05);
        ctx.closePath(); ctx.fill();
      });
      ctx.beginPath();                                   // body
      ctx.ellipse(0, 0, L * 0.30, H * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = s.accent;                          // pale spots
      for (let i = 0; i < 5; i++) {
        const a = i * 1.9;
        ctx.globalAlpha = alpha * 0.5;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * L * 0.14, Math.sin(a) * H * 0.26, L * 0.022, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;                         // whip tail
      ctx.lineWidth = Math.max(2, L * 0.018); ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-L * 0.28, 0);
      ctx.quadraticCurveTo(-L * 0.52, flap * H * 0.30, -L * 0.74, flap * H * 0.55);
      ctx.stroke();
      ctx.fillStyle = s.accent;                          // cephalic lobes
      [-1, 1].forEach((sgn) => {
        ctx.beginPath();
        ctx.ellipse(L * 0.30, sgn * H * 0.20, L * 0.06, H * 0.10, sgn * 0.4, 0, Math.PI * 2);
        ctx.fill();
      });
      drawEye(L * 0.24, -H * 0.30, Math.max(2, L * 0.022), blinking);
      break;
    }

    case "jelly": {
      // Bell pulses; tentacles lag behind the pulse.
      const pulse = Math.sin(body * 1.3);
      const rw = L * 0.36 * (1 + pulse * 0.14);
      const rh = L * 0.30 * (1 - pulse * 0.18);

      ctx.strokeStyle = s.accent;
      ctx.lineWidth = Math.max(1.6, L * 0.022); ctx.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const off = (i - 3) * rw * 0.26;
        const sway = Math.sin(body * 1.1 + i * 0.8) * L * 0.06;
        ctx.globalAlpha = alpha * 0.75;
        ctx.beginPath();
        ctx.moveTo(off, rh * 0.55);
        ctx.quadraticCurveTo(off + sway, rh * 1.5, off + sway * 1.6, rh * 2.4);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.save(); ctx.globalAlpha = alpha * 0.55;        // translucent bell
      ctx.beginPath();
      ctx.ellipse(0, 0, rw, rh, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(rw, rh * 0.35);
      ctx.quadraticCurveTo(0, rh * 0.85, -rw, rh * 0.35);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = s.accent; ctx.lineWidth = Math.max(1.5, L * 0.02);
      ctx.globalAlpha = alpha * 0.8;
      ctx.beginPath(); ctx.ellipse(0, 0, rw, rh, 0, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.accent;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * rw * 0.38, -rh * 0.25, L * 0.025, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "boot": {
      ctx.rotate(Math.sin(body * 0.5) * 0.12);           // tumbles gently in the current
      ctx.fillStyle = s.color;
      roundRect(-L * 0.3, -H * 0.9, L * 0.5, H * 1.6, 6); ctx.fill();
      roundRect(-L * 0.3, H * 0.3, L * 0.95, H * 0.4, 6); ctx.fill();
      ctx.fillStyle = s.accent;
      roundRect(-L * 0.32, H * 0.6, L * 1.0, H * 0.22, 4); ctx.fill();
      break;
    }

    case "can": {
      ctx.rotate(Math.sin(body * 0.4) * 0.16);
      ctx.fillStyle = s.color;
      roundRect(-L * 0.35, -H * 0.7, L * 0.7, H * 1.4, 5); ctx.fill();
      ctx.fillStyle = s.accent;
      ctx.fillRect(-L * 0.35, -H * 0.2, L * 0.7, H * 0.16);
      ctx.fillRect(-L * 0.35, H * 0.2, L * 0.7, H * 0.1);
      break;
    }
  }
  }

  if (f.golden) drawGoldenSparkle(L, H, body, alpha);

  ctx.restore();
}

/* Shared golden tell: a soft pulsing halo (cheap behind either the silhouette or
   the fully-rendered creature) plus, once revealed, a couple of twinkling glints.
   Warm enough to notice, subtle enough not to read as a number on the fish. */
function drawGoldenGlow(L: number, phase: number, alpha: number): void {
  const pulse = 0.5 + Math.sin(state.time * 3 + phase) * 0.5;
  const glowR = L * 0.95;
  const grad = ctx.createRadialGradient(0, 0, L * 0.1, 0, 0, glowR);
  grad.addColorStop(0, "rgba(255, 214, 90, " + (0.22 + pulse * 0.18).toFixed(3) + ")");
  grad.addColorStop(1, "rgba(255, 214, 90, 0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function goldenGlint(sx: number, sy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(sx, sy - r); ctx.lineTo(sx + r * 0.28, sy - r * 0.28);
  ctx.lineTo(sx + r, sy); ctx.lineTo(sx + r * 0.28, sy + r * 0.28);
  ctx.lineTo(sx, sy + r); ctx.lineTo(sx - r * 0.28, sy + r * 0.28);
  ctx.lineTo(sx - r, sy); ctx.lineTo(sx - r * 0.28, sy - r * 0.28);
  ctx.closePath(); ctx.fill();
}

function drawGoldenSparkle(L: number, H: number, phase: number, alpha: number): void {
  const tw = Math.sin(state.time * 5 + phase) * 0.5 + 0.5;
  ctx.save();
  ctx.globalAlpha = alpha * (0.35 + tw * 0.65);
  ctx.fillStyle = "#fff3c4";
  goldenGlint(L * 0.05, -H * 0.5, L * 0.05);
  goldenGlint(-L * 0.15, H * 0.32, L * 0.035);
  ctx.restore();
}

/* A shadow keeps the mystery but not the secret that something is there. It is
   the same silhouette and the same swimming motion as the real creature, flattened
   to one dark tone with no eye, no colour and no markings — so you can read size
   and rough shape, and a big one circling is genuinely unnerving, but you still
   cannot name it until it is on the line. Fades with depth. */
const SHADOW_TINT = "8, 20, 32";

function shadowAlpha(y: number): number {
  const t = clamp((y - CONFIG.WATER_TOP) / (CONFIG.VH - CONFIG.WATER_TOP), 0, 1);
  return lerp(0.42, 0.17, t);
}

export function drawShadow(f: CreatureDrawable, alphaOverride?: number, sizeOverride?: number): void {
  const s = f.species;
  const L = sizeOverride || effectiveL(s, f.sizeT || 0);
  const H = L * 0.42;
  const body = f.bodyPhase || 0;
  const ang = f.angle !== undefined ? f.angle : (f.dir < 0 ? Math.PI : 0);
  const flip = Math.cos(ang) < 0 ? -1 : 1;

  const flinchK = idleFlinchK(f);

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(ang); ctx.scale(1, flip);
  if (flinchK > 0) ctx.scale(1 + flinchK * SPOOK_FLINCH_SCALE, 1 - flinchK * SPOOK_FLINCH_SCALE * 0.7);
  // In the water the shadow fades with depth; in a UI panel the caller passes its
  // own alpha, because panel coordinates have nothing to do with how deep it swims.
  const baseAlpha = alphaOverride !== undefined ? alphaOverride : shadowAlpha(f.y);
  // The Phantom reads as unmistakably bigger AND darker — not just another shadow.
  const shAlpha = f.phantom ? Math.min(0.8, baseAlpha * 1.9) : baseAlpha;
  ctx.fillStyle = alphaOverride !== undefined
    ? "rgba(190, 226, 255, " + shAlpha + ")"
    : "rgba(" + SHADOW_TINT + ", " + shAlpha.toFixed(3) + ")";
  ctx.strokeStyle = ctx.fillStyle;

  if (f.golden) drawGoldenGlow(L, body, 1);

  // Deliberately ONE shared, generic silhouette for every species (see
  // generic-swim-silhouette's design.md) — a hidden/swimming fish must not be
  // identifiable by shape, or by a species-specific motion tell either (no
  // crabDanceOffset() here, unlike drawCreature()'s reveal). Size is the only
  // signal, already governed by effectiveL() above. Tapered body + tail via
  // the same swimPath() technique drawCreature() uses for fish/marlin/shark/
  // angler, but always PROFILE.fish (the plainest of the four) and never a
  // dorsal fin — both would be shape-tells, exactly what this silhouette
  // exists to avoid (see fish-shaped-swim-silhouette's design.md). No extra
  // idle wobble either: swimPath()'s own traveling wave already reads as
  // "alive" on its own, same as it does for drawCreature().
  const amp = H * 0.28;
  const tailY = Math.sin(body) * amp;
  ctx.beginPath();
  ctx.moveTo(-L * 0.44, tailY);
  ctx.lineTo(-L * 0.74, tailY - H * 0.85);
  ctx.lineTo(-L * 0.60, tailY);
  ctx.lineTo(-L * 0.74, tailY + H * 0.85);
  ctx.closePath(); ctx.fill();
  swimPath(L, H, body, amp, PROFILE.fish); ctx.fill();

  ctx.restore();
}

export function drawFish(): void {
  for (const f of state.fish) {
    if (CONFIG.HIDE_FISH) {
      drawShadow(f);

      // A creature that has noticed the lure stirs the water. You can read that
      // something is coming, and roughly where — never what it is.
      if (f.mood === "interested") {
        const wob = Math.sin(state.time * 6 + f.bodyPhase) * 0.5 + 0.5;
        ctx.save();
        ctx.globalAlpha = 0.22 + wob * 0.16;
        ctx.strokeStyle = "#cfe9ff";
        ctx.lineWidth = 2;
        for (let i = 0; i < 2; i++) {
          const t = (state.time * 0.9 + i * 0.5) % 1;
          ctx.globalAlpha = (0.30 - t * 0.24);
          ctx.beginPath();
          ctx.ellipse(f.x, f.y, 16 + t * 34, 8 + t * 16, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        text("!", f.x, f.y - 26, 22, "rgba(255,230,163,0.85)", "center", 800);
      } else if (f.mood === "spooked") {
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = "#ff9d9d"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, 22, 10, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        text("?", f.x, f.y - 24, 22, "rgba(255,140,140,0.8)", "center", 800);
      }
      continue;
    }

    if (f.mood === "interested") {
      ctx.save();
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = "#ffe6a3"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.species.length * 0.72 + Math.sin(state.time * 8) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      text("!", f.x, f.y - f.species.length * 0.8, 22, "rgba(255,230,163,0.9)", "center", 800);
    } else if (f.mood === "spooked") {
      text("?", f.x, f.y - f.species.length * 0.8, 22, "rgba(255,140,140,0.9)", "center", 800);
    }
    drawCreature(f, 1);
  }
}

// Fixed on-screen size for the jig+hook sprite (process-jig-sprite) — kept
// close to the native 14x38 pixel grid's own aspect ratio (see design.md)
// rather than scaled with any live game value, so nearest-neighbor pixel art
// never shimmers frame to frame. JIG_SPRITE_ANCHOR_FRAC is the fraction down
// the sprite's own height where the body/hook junction sits (measured off
// the source art's transparent padding) — see drawLineAndHook() for why that
// has to line up with h.y.
const JIG_SPRITE_W = 18;
const JIG_SPRITE_H = 49;
const JIG_SPRITE_ANCHOR_FRAC = 0.56;

// Fixed on-screen size for the float/bobber sprite (process-float-sprite),
// same fixed-size-not-scaled reasoning as the jig above. The sprite's own
// round "ball" doesn't fill its full height — there's a separate eyelet/peg
// drawn a few pixels above it — so FLOAT_SPRITE_BALL_CENTER_FRAC is where
// the ball's own center sits within the sprite's height (measured off the
// source art), which is what has to land on the old (floatX, floatY - 8)
// anchor for the leader line and ripple rings (still keyed off floatY
// directly) to stay put.
const FLOAT_SPRITE_W = 22;
const FLOAT_SPRITE_H = 23;
const FLOAT_SPRITE_BALL_CENTER_FRAC = 0.547;

/* Traces the rod-tip-to-lineEnd curve into the current path — a plain
   quadratic when the line is calm, or a jittered polyline that samples the
   same quadratic and nudges each point sideways when under strain. Both ends
   of the jitter taper to exactly zero, so however loud the vibration gets,
   the path still starts precisely at the rod tip (on its own tangent) and
   ends precisely at lineEndX/Y — no kink, just a live line in between. */
function traceRodLine(
  tipX: number, tipY: number, cx: number, cy: number,
  endX: number, endY: number, amp: number
): void {
  ctx.beginPath();
  if (amp < 0.05) {
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo(cx, cy, endX, endY);
    return;
  }
  for (let i = 0; i <= LINE_VIBE_SEGMENTS; i++) {
    const t = i / LINE_VIBE_SEGMENTS, mt = 1 - t;
    const x = mt * mt * tipX + 2 * mt * t * cx + t * t * endX;
    const y = mt * mt * tipY + 2 * mt * t * cy + t * t * endY;
    const dx = 2 * mt * (cx - tipX) + 2 * t * (endX - cx);
    const dy = 2 * mt * (cy - tipY) + 2 * t * (endY - cy);
    const dlen = Math.hypot(dx, dy) || 1;
    const nx = -dy / dlen, ny = dx / dlen;             // unit normal, for a sideways jitter
    const taper = Math.sin(Math.PI * t);               // 0 at both ends — no kink at the tip
    const noise = Math.sin(state.time * LINE_VIBE_FREQ + t * 21.4) * 0.6 +
                  Math.sin(state.time * LINE_VIBE_FREQ * 1.7 + t * 11.7) * 0.4;
    const off = amp * taper * noise;
    const px = x + nx * off, py = y + ny * off;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
}

export function drawLineAndHook(): void {
  const h = state.hook;
  const biting = state.phase === "biting";
  const inWater = (state.phase === "sinking" || state.phase === "waiting" || state.phase === "biting");

  // Underwater, the line runs to a float sitting on the surface, not straight
  // to the lure — a short leader continues from the float down to the hook.
  // That's what a real bobber rig looks like, and it's why the float used to
  // read as a separate object: nothing actually drew between it and the lure.
  const bob = biting ? Math.sin(state.time * 30) * 6 : 0;
  const floatX = h.x, floatY = CONFIG.WATER_TOP + bob;
  const lineEndX = inWater ? floatX : h.x;
  const lineEndY = inWater ? floatY : h.y;

  // The rod tip itself may be bent by fight tension (state.rodBend, eased in
  // update.ts) — read the same live tip/tangent the rod is actually drawn
  // with (render-scene.ts's getRodTip) so the line never drifts from it.
  const tip = getRodTip(state.rodBend);

  // The control point sits along the tip's own tangent, a fraction of the
  // way to the line's end, so it leaves the tip on the rod's own tangent
  // instead of kinking off in some unrelated direction — then bends to reach it.
  const lineDist = Math.hypot(lineEndX - tip.x, lineEndY - tip.y);
  const reach = clamp(lineDist * 0.35, 20, 90);
  const cx = tip.x + tip.dirX * reach;
  const cy = tip.y + tip.dirY * reach;

  // Line vibration: a fast, subtle jitter that grows as STRAIN nears the snap
  // threshold and disappears once it's low (or nothing is hooked at all).
  const activeReel = state.phase === "reeling" ? state.reel : null;
  const strainT = activeReel
    ? clamp((activeReel.strain - LINE_VIBE_STRAIN_START) / (1 - LINE_VIBE_STRAIN_START), 0, 1)
    : 0;
  const vibeAmp = strainT * LINE_VIBE_MAX_AMP;

  // A soft dark under-stroke first, so the thin bright line on top stays
  // readable against both the pale sky and the dark hills.
  ctx.strokeStyle = "rgba(4, 10, 18, 0.30)";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  traceRodLine(tip.x, tip.y, cx, cy, lineEndX, lineEndY, vibeAmp);
  ctx.stroke();

  // Cosmetic-only: the pale main line stroke follows the same selected
  // ROD_COSMETICS entry as the rod itself (drawDock(), render-scene.ts), so
  // the two always change together. The dark under-stroke just above stays
  // fixed — it exists purely for legibility against sky/water, not as part
  // of the cosmetic.
  ctx.strokeStyle = currentRodCosmetic(state.rodCosmetic).lineColor;
  ctx.lineWidth = 1.6;
  traceRodLine(tip.x, tip.y, cx, cy, lineEndX, lineEndY, vibeAmp);
  ctx.stroke();

  // Jig pulses
  for (const p of state.pulses) {
    ctx.save();
    ctx.globalAlpha = (p.big ? 0.55 : 0.4) * (1 - p.t / 0.9);
    ctx.strokeStyle = p.big ? "#9df3bd" : "#ffe08a";
    ctx.lineWidth = p.big ? 5 : 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 20 + p.t * (p.big ? CHUM_RADIUS / 0.9 : 240), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (inWater) {
    // Leader: float straight down to the lure, fading out with depth so it
    // doesn't read as a second rigid rod through the water.
    const leaderGrad = ctx.createLinearGradient(floatX, floatY, h.x, h.y);
    leaderGrad.addColorStop(0, "rgba(232, 244, 255, 0.55)");
    leaderGrad.addColorStop(1, "rgba(232, 244, 255, 0.10)");
    ctx.strokeStyle = leaderGrad;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(floatX, floatY);
    ctx.lineTo(h.x, h.y);
    ctx.stroke();

    // Float/bobber (process-float-sprite) — pixel-art sprite in place of the
    // old two-arc primitive, aligned so the sprite's own ball center lands
    // exactly where the old arcs' shared center was.
    if (floatSpriteReady()) {
      ctx.drawImage(FLOAT_SPRITE, floatX - FLOAT_SPRITE_W / 2,
                    (floatY - 8) - FLOAT_SPRITE_H * FLOAT_SPRITE_BALL_CENTER_FRAC,
                    FLOAT_SPRITE_W, FLOAT_SPRITE_H);
    } else {
      ctx.fillStyle = "#e34b4b";
      ctx.beginPath(); ctx.arc(floatX, floatY - 8, 11, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#f6f6f6";
      ctx.beginPath(); ctx.arc(floatX, floatY - 8, 11, 0, Math.PI); ctx.fill();
    }

    ctx.strokeStyle = "rgba(200, 240, 255, 0.30)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const t = (state.time * 0.8 + i * 0.5) % 1;
      ctx.globalAlpha = 0.35 * (1 - t);
      ctx.beginPath();
      ctx.ellipse(floatX, floatY + 2, 16 + t * 46, 5 + t * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Lure + hook (process-jig-sprite) — pixel-art sprite in place of the old
  // ellipse+arc primitive. JIG_SPRITE_ANCHOR_FRAC is where the body/hook
  // junction sits within the sprite's own height (measured empirically off
  // the source art), so h.y — which the physics/fish-attach code already
  // treats as that junction — lines up with the drawn sprite instead of
  // drifting from it.
  if (jigSpriteReady()) {
    ctx.drawImage(JIG_SPRITE, h.x - JIG_SPRITE_W / 2, h.y - JIG_SPRITE_H * JIG_SPRITE_ANCHOR_FRAC,
                  JIG_SPRITE_W, JIG_SPRITE_H);
  } else {
    ctx.fillStyle = h.jigT > 0 ? "#ffe08a" : "#9fd8ff";
    ctx.beginPath(); ctx.ellipse(h.x, h.y - 2, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#dfe8f2"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(h.x, h.y + 10, 7, Math.PI * 0.15, Math.PI * 1.15); ctx.stroke();
  }

  // The catch is a shadow the instant it takes the lure — enough to judge its size
  // while you decide to strike — and is revealed in full only once you start pulling.
  if (h.fish) {
    // While reeling, the wriggle rides h.fish.bodyPhase/finPhase directly — those
    // now advance with live STRAIN in update()'s "reeling" case (REEL_WRIGGLE_*,
    // config.ts), so more tension visibly reads as more struggle. Before the
    // hook is set there is no strain yet, so the bite-shake keeps a flat rate.
    const reeling = state.phase === "reeling";
    const shape: CreatureDrawable = { x: h.x - 10, y: h.y + 22, dir: -1, angle: Math.PI,
                    species: h.fish.species, sizeT: h.fish.sizeT,
                    bodyPhase: reeling ? h.fish.bodyPhase : state.time * BITE_WRIGGLE_BODY_RATE,
                    finPhase: reeling ? h.fish.finPhase : state.time * BITE_WRIGGLE_FIN_RATE,
                    puff: h.fish.puff, golden: h.fish.golden };
    if (!CONFIG.HIDE_FISH || reeling) drawCreature(shape, 1);
    else if (state.phase === "biting") drawShadow(shape);
  }

  if (biting) {
    const pulse = 0.6 + Math.sin(state.time * 12) * 0.4;
    ctx.save(); ctx.globalAlpha = pulse;
    text(CONFIG.HIDE_FISH ? "SOMETHING’S ON!" : "FISH ON!",
         h.x, CONFIG.WATER_TOP - 52, 44, "#ffdf6b", "center", 800);
    ctx.restore();
    const w = 220, x = h.x - w / 2, y = CONFIG.WATER_TOP - 38;
    ctx.fillStyle = "rgba(0,0,0,0.4)"; roundRect(x, y, w, 8, 4); ctx.fill();
    ctx.fillStyle = "#ffdf6b";
    roundRect(x, y, w * clamp(state.bite.timer / gear.reactWindow(), 0, 1), 8, 4); ctx.fill();
  }
}
