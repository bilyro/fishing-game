import { AdditiveBlending, Color, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, MeshBasicMaterial, Object3D, RingGeometry } from "three";
import { state } from "../state";
import { clamp } from "../util";
import { toWorldX, toWorldY } from "./projection";

/* Splash drops, bubbles and surface rings, read straight from the same
   particle list the rules fill in. */

const MAX = 320;

/** Particle colours are CSS strings, some with an alpha 3D colours cannot take. */
const solids = new Map<string, Color>();
function solid(css: string): Color {
  let c = solids.get(css);
  if (!c) {
    c = new Color(css.replace(/^rgba\(([^,]+,[^,]+,[^,]+),[^)]*\)$/, "rgb($1)"));
    solids.set(css, c);
  }
  return c;
}

export class Effects {
  readonly group = new Group();
  private drops = new InstancedMesh(new IcosahedronGeometry(1, 1), new MeshBasicMaterial({ transparent: true, opacity: 0.9 }), MAX);
  private rings = new InstancedMesh(new RingGeometry(0.88, 1, 28).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, forceSinglePass: true }), MAX);
  private at = new Object3D();
  private color = new Color();

  constructor() {
    for (const m of [this.drops, this.rings]) { m.frustumCulled = false; m.count = 0; m.setColorAt(0, this.color); this.group.add(m); }
    this.drops.renderOrder = 12; this.rings.renderOrder = 11;
  }

  update(): void {
    let d = 0, r = 0;
    for (const p of state.particles) {
      const a = clamp(p.life / p.max, 0, 1);
      this.color.copy(solid(p.color));
      if (p.ring) {
        if (r >= MAX) continue;
        this.at.rotation.z = 0; this.at.position.set(toWorldX(p.x), toWorldY(p.y) + 5, 0);
        this.at.scale.setScalar(p.r * 1.5);
        this.at.updateMatrix();
        this.rings.setMatrixAt(r, this.at.matrix);
        this.rings.setColorAt(r++, this.color.multiplyScalar(a * 0.8));
      } else {
        if (d >= MAX) continue;
        this.at.position.set(toWorldX(p.x), toWorldY(p.y), (((p.max * 9973) % 1) - 0.5) * 60);
        const size = p.r * (0.35 + 0.75 * Math.sqrt(a)), long = p.float ? 1 : 1 + Math.min(1.2, Math.hypot(p.vx, p.vy) / 260);
        this.at.scale.set(size * long, size / Math.sqrt(long), size / Math.sqrt(long)); this.at.rotation.z = p.float ? 0 : Math.atan2(-p.vy, p.vx);
        this.at.updateMatrix();
        this.drops.setMatrixAt(d, this.at.matrix);
        this.drops.setColorAt(d++, this.color);
      }
    }
    for (const [m, n] of [[this.drops, d], [this.rings, r]] as const) {
      m.count = n; m.visible = n > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
}
