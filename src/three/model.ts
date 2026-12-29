import { BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, ShaderMaterial, Vector4 } from "three";
import { DESIGNS } from "./designs";
import { CY, H, PX, Parts, W, curve, paint } from "./fishkit";
import type { Design } from "./fishkit";
import { WATER_GLSL, shared } from "./materials";

/* ------------------------------ FISH MODELS ------------------------------
   Turns a design into a body that bends, and paints it.                    */

const uvOf = (x: number, y: number): [number, number] => [(x * PX + W / 2) / W, 1 - (CY - y * PX) / H];

function build(d: Design): BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], kind: number[] = [], hinge: number[] = [], loc: number[] = [], idx: number[] = [];
  const put = (p: number[], n: number[], t: number[], k: number, h = [0, 0, 0], l = [0, 0, 0, 0]) => { pos.push(...p); nor.push(...n); uv.push(...t); kind.push(k); hinge.push(...h); loc.push(...l); return pos.length / 3 - 1; };
  const zs = d.top ? 0.35 / d.top : 1, U = (x: number, y: number, z: number) => d.top ? uvOf(x, z * zs) : uvOf(x, y);
  // Fins on the middle line: one sheet through the whole painting.
  if (!d.top && d.body.length) { const nx = 48, ny = 20, o = pos.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = -0.62 + 1.24 * i / nx, y = -0.35 + 0.7 * j / ny; const e = curve(d.body, Math.max(d.body[0]![0], Math.min(d.body[d.body.length - 1]![0], x))), on = x > d.body[0]![0] + 0.03 && x < d.body[d.body.length - 1]![0]; put([x, y, 0], [0, 0, 1], uvOf(x, y), 1, [0, 0, 0], on ? [e[1] - 0.004, e[2] + 0.004, 1, 0] : [0, 0, 0, 0]); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
  // The body: rings along the spine, a little sharper above and below than an ellipse.
  if (d.body.length) { const n = 64, m = 28, o = pos.length / 3, x0 = d.body[0]![0], x1 = d.body[d.body.length - 1]![0];
    const at = (i: number, j: number) => { const s = i / n, x = x0 + (x1 - x0) * (1 - (1 - s) ** 1.35), [, t, b, w] = curve(d.body, x), a = j / m * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), mid = (t + b) / 2; return d.top ? [x, mid + (t - b) / 2 * Math.sign(q) * Math.abs(q) ** 2.1, w * c] : [x, mid + (t - b) / 2 * q, w * Math.sign(c) * Math.abs(c) ** 1.18]; };
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const p = at(i, j), a = at(Math.min(n, i + 0.5), j), b = at(Math.max(0, i - 0.5), j), c = at(i, j + 0.5), e = at(i, j - 0.5);
      const u = a.map((v, k) => v - b[k]!), v = c.map((q, k) => q - e[k]!), N = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!], l = Math.hypot(...N) || 1, sg = (N[1]! * (p[1]! - (curve(d.body, p[0]!)[1] + curve(d.body, p[0]!)[2]) / 2) + N[2]! * p[2]!) < 0 ? -1 : 1;
      put(p, i === n ? [1, 0, 0] : N.map((q) => q / l * sg), U(p[0]!, d.top ? p[1]! : p[1]! * 0.95 + (curve(d.body, p[0]!)[1] + curve(d.body, p[0]!)[2]) * 0.025, p[2]!), 0); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  // Eyes: domes set into the head.
  if (d.eye) for (const sd of [-1, 1]) { const E = d.eye, o = pos.length / 3, [, t, b, w] = curve(d.body, E.x), v = (E.y - (t + b) / 2) / ((t - b) / 2), z = w * Math.sqrt(Math.max(0, 1 - v * v)) ** 1.18, n = 8, m = 20;
    const tilt = Math.asin(Math.max(-0.9, Math.min(0.9, v))) * 0.55;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const a = i / n * 1.45, q = j / m * Math.PI * 2, e = [Math.sin(a) * Math.cos(q), Math.sin(a) * Math.sin(q), Math.cos(a)];
      const y = e[1]! * Math.cos(tilt) + e[2]! * Math.sin(tilt), zz = e[2]! * Math.cos(tilt) - e[1]! * Math.sin(tilt);
      put([E.x + e[0]! * E.r, E.y + y * E.r, sd * (z - E.r * 0.28 + zz * E.r * 0.62)], [e[0]!, y, sd * zz], [0, 0], 3, [0, 0, 0], [e[0]!, e[1]!, e[2]!, sd]); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  // Side fins, one each side, on a hinge.
  for (const f of d.pair) for (const sd of [-1, 1]) { const o = pos.length / 3, n = 10, m = 6;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const s = i / n, t = j / m; put([f.x, f.y, f.z * sd], [0, 1, 0], [f.at[0] + (f.at[2] - f.at[0]) * s, f.at[1] + (f.at[3] - f.at[1]) * t].map((q, k) => k ? 1 - q / H : q / W), 2, [f.back, f.droop, f.beat], [s * f.long, (t - 0.5) * f.wide, s, sd]); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  if (d.parts) { const P = new Parts(); d.parts(P); const o = pos.length / 3; const all = (to: number[], from: number[]) => { for (const q of from) to.push(q); }; all(pos, P.pos); all(nor, P.nor); all(hinge, P.col); all(loc, P.sway); for (let i = 0; i < P.pos.length / 3; i++) { uv.push(0, 0); kind.push(4); } for (const i of P.idx) idx.push(o + i); }
  const g = new BufferGeometry(); const A = (n: string, a: number[], k: number) => g.setAttribute(n, new Float32BufferAttribute(a, k));
  A("position", pos, 3); A("normal", nor, 3); A("uv", uv, 2); A("aKind", kind, 1); A("aHinge", hinge, 3); A("aLocal", loc, 4); g.setIndex(idx); return g;
}

const VERT = /* glsl */`
  attribute float aKind; attribute vec3 aHinge; attribute vec4 aLocal;
  uniform vec4 uYaw, uWave; uniform vec4 uPose; uniform float uTime, uBeat, uFlap, uTop; varying vec3 vCol; varying float vGlow, vUnder;   // uPose: bow, lean, pitch, spread
  varying vec2 vUv; varying vec3 vN, vWorld, vEye; varying float vKind, vThin; varying vec2 vAt;
  void main() {
    vUv = uv; vKind = aKind; vEye = aLocal.xyz; vThin = 0.0;
    vec3 p = position, n = normal; vAt = position.xy; vCol = aHinge; vGlow = 0.0; vUnder = uTop * step(normal.y, -0.02) * step(aKind, 0.5);
    if (aKind > 3.5) { p.y += aLocal.x * sin(uBeat + aLocal.z); p.z += aLocal.y * cos(uBeat * 0.83 + aLocal.z); vGlow = aLocal.w; }
    if (uTop > 0.5) { float q = abs(p.z), w_ = sin(uWave.x - q * 2.4); p.y += uFlap * q * q * w_; n = normalize(n - vec3(0.0, 0.0, sign(p.z) * uFlap * 2.0 * q * w_ * n.y)); }
    if (aKind > 1.5 && aKind < 2.5) {
      float sd = aLocal.w, tip = aLocal.z, th = aHinge.y + aHinge.z * uPose.w * sin(uBeat + (sd > 0.0 ? 0.0 : 0.5) - tip * 1.1);
      vec3 outw = vec3(0.0, sin(th), cos(th) * sd), along = normalize(vec3(-sin(aHinge.x), 0.0, 0.0) + outw * cos(aHinge.x)), fwd = normalize(vec3(cos(aHinge.x), 0.0, 0.0) + outw * sin(aHinge.x));
      p += along * aLocal.x + fwd * aLocal.y; n = normalize(cross(along, fwd)); if (n.y < 0.0) n = -n; vThin = 1.0;
    }
    if (aKind > 0.5 && aKind < 1.5) { p.z += 0.010 * sin(uTime * 5.0 + p.x * 26.0) * smoothstep(0.06, 0.24, abs(p.y)) + 0.030 * sin(uWave.x - uWave.z * 1.25 - abs(p.y) * 6.0) * smoothstep(-0.34, -0.52, p.x) * uWave.y * 6.0; vThin = 1.0; }
    if (aKind < 0.5) p.z *= 1.0 + 0.055 * sin(uTime * 3.2) * smoothstep(0.12, 0.24, p.x) * smoothstep(0.40, 0.28, p.x);   // it breathes
    float s = p.x + 0.5, d = 1.0 - s, c = 0.5, b = uYaw.y - uYaw.x, yaw = uYaw.x + b * s, mid = uYaw.x + b * c; bool straight = abs(b) < 0.01;
    float along_ = straight ? (s - c) * cos(yaw) : (sin(yaw) - sin(mid)) / b, deep = straight ? (s - c) * sin(yaw) : (cos(mid) - cos(yaw)) / b;
    float grows = 0.12 + 0.88 * d * d, at = uWave.x - uWave.z * d, side = uWave.y * grows * sin(at), slope = uWave.y * (1.76 * d * sin(at) - grows * uWave.z * cos(at));
    float cl = cos(uPose.y), sl = sin(uPose.y), off = side + p.z * cl + p.y * sl, up = p.y * cl - p.z * sl;
    vec3 P = vec3(along_ - off * sin(yaw), up + side * uWave.w * 0.35 + uPose.x * d * d, deep + off * cos(yaw));
    float cp = cos(uPose.z), sp = sin(uPose.z); P.yz = vec2(P.y * cp - P.z * sp, P.z * cp + P.y * sp);
    float look = yaw - atan(slope) * 0.85; vec3 across = vec3(-sin(look), 0.0, cos(look));
    vec3 N = n.x * vec3(cos(look), 0.0, sin(look)) + n.y * (vec3(0.0, cl, 0.0) + across * sl) + n.z * (across * cl - vec3(0.0, sl, 0.0));
    N.yz = vec2(N.y * cp - N.z * sp, N.z * cp + N.y * sp);
    vec2 t = normalize(modelMatrix[0].xy); vN = vec3(N.x * t.x - N.y * t.y, N.x * t.y + N.y * t.x, N.z);
    vec4 w = modelMatrix * vec4(P, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG = /* glsl */`
  precision highp float; uniform sampler2D uMap; uniform float uTime, uCaustic, uScaly, uFade, uLook, uAlpha, uDark; varying vec3 vCol; varying float vGlow, vUnder; uniform vec3 uIris;
  varying vec2 vUv; varying vec3 vN, vWorld, vEye; varying float vKind, vThin; varying vec2 vAt; ${WATER_GLSL}
  float caustic(vec2 p) { p *= 0.018; float a = sin(p.x * 2.1 + uTime * 0.7 + sin(p.y * 1.7 + uTime * 0.5) * 1.6), b = sin(p.y * 2.4 - uTime * 0.6 + sin(p.x * 1.3 - uTime * 0.4) * 1.7); return pow(1.0 - abs(a + b) * 0.5, 5.0); }
  vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
  void main() {
    vec3 n = normalize(vN), L = normalize(vec3(-0.32, 0.86, 0.40)); if (vThin > 0.5 && n.z < 0.0) n = -n;
    if (uFade < 0.99 && vThin < 0.5 && n.z < -0.05) discard;      // see-through: its far side must not show
    vec3 col; float a = 1.0;
    if (vKind > 3.5) {
      vec3 own = lin(vCol); float day = dot(n, L) * 0.5 + 0.5; col = own * mix(vec3(0.46, 0.56, 0.68), vec3(1.16, 1.12, 1.05), smoothstep(0.10, 0.92, day));
      col += own * caustic(vWorld.xz * 1.6 + vWorld.y) * max(n.y, 0.0) * 0.55; col += vec3(0.16) * pow(max(dot(n, normalize(vec3(-0.2, 0.6, 0.9))), 0.0), 18.0); col = mix(col, own * 1.25, vGlow);
    } else if (vKind > 2.5) {
      float r = length(vEye.xy); col = r < 0.50 ? vec3(0.012, 0.012, 0.02) : r < 0.86 ? uIris * (0.75 + 0.5 * smoothstep(0.86, 0.5, r)) : vec3(0.02, 0.02, 0.03);
      col *= 0.65 + 0.5 * max(dot(n, L), 0.0); col += vec3(0.95) * smoothstep(0.17, 0.12, length(vEye.xy - vec2(0.20, 0.30))) + vec3(0.25) * smoothstep(0.10, 0.06, length(vEye.xy - vec2(-0.2, -0.25)));
    } else {
      if (vKind > 0.5 && vKind < 1.5 && vEye.z > 0.98 && vAt.y < vEye.x && vAt.y > vEye.y) discard;
      vec4 t = texture2D(uMap, vUv); if (t.a < 0.35) discard; a = smoothstep(0.35, 0.75, t.a); col = lin(t.rgb); col = mix(col, vec3(0.80, 0.82, 0.84), vUnder * 0.85);
      if (vKind < 0.5 && uScaly > 0.0) {      // rows of small scales, each catching a little light on its rim
        vec2 g = vAt * vec2(46.0, 60.0); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 f = fract(g) - vec2(0.5, 0.5); float e = smoothstep(0.30, 0.52, length(f * vec2(1.0, 0.95) + vec2(-0.12, 0.0)));
        float where = smoothstep(0.30, 0.20, vAt.x) * smoothstep(-0.36, -0.28, vAt.x); col *= 1.0 - 0.20 * e * uScaly * where; }
      float day = dot(n, L) * 0.5 + 0.5; col *= mix(vec3(0.46, 0.56, 0.68), vec3(1.16, 1.12, 1.05), smoothstep(0.10, 0.92, day));
      if (vThin > 0.5) col = col * 1.04 + lin(t.rgb) * 0.10;                       // light comes through a fin
      col += lin(t.rgb) * caustic(vWorld.xz * 1.6 + vWorld.y) * max(n.y, 0.0) * 0.55;
      col = mix(col, waterAt(), 0.28 * pow(1.0 - abs(n.z), 3.0) * (1.0 - vThin));
    }
    // A rare colour: light and dark stay, its own colours nearly go. tinted() in sprites.ts does the same to its photo.
    if (uLook > 0.5) {
      float lum = pow(dot(max(col, 0.0), vec3(0.3, 0.55, 0.15)), 0.4545); bool eye = vKind > 2.5 && vKind < 3.5;
      if (uLook < 1.5) { vec3 gold = mix(mix(vec3(0.10, 0.034, 0.003), vec3(0.80, 0.36, 0.022), smoothstep(0.0, 0.62, lum)), vec3(1.0, 0.86, 0.40), smoothstep(0.55, 1.0, lum)); col = mix(col, gold * (1.0 + 0.18 * sin(uTime * 4.0 + vAt.x * 7.0)), 0.94); }
      else if (uLook < 2.5) { vec3 pale = mix(mix(vec3(0.42, 0.20, 0.19), vec3(0.93, 0.76, 0.72), smoothstep(0.0, 0.55, lum)), vec3(1.0, 0.97, 0.95), smoothstep(0.5, 1.0, lum)); col = eye ? mix(vec3(0.62, 0.02, 0.05), vec3(1.0), smoothstep(0.7, 1.0, lum)) : mix(col, pale, 0.95); }
      else if (uLook < 3.5) { if (!eye) { vec3 night = mix(mix(vec3(0.003, 0.003, 0.014), vec3(0.050, 0.028, 0.19), smoothstep(0.0, 0.7, lum)), vec3(0.46, 0.34, 1.0), smoothstep(0.6, 1.0, lum)); col = mix(col, night, 0.95) + vec3(0.20, 0.13, 0.75) * pow(1.0 - abs(n.z), 2.0) * (1.0 - vThin); } }
      else if (!eye) { vec3 hue = 0.5 + 0.5 * cos(6.2832 * (vAt.x * 1.15 + vAt.y * 0.7 - uTime * 0.12 + vec3(0.0, 0.3333, 0.6667))); col = mix(col, pow(hue, vec3(1.6)) * (0.16 + 0.95 * lum) + 0.10 * lum * lum, 0.88); }
    }
    // Hidden: a dark shape, a little paler where it turns away, so it reads in dark water.
    vec3 dark = vec3(0.0012, 0.0052, 0.0116) * (0.7 + 0.5 * dot(col, vec3(0.33)));
    dark = mix(dark, waterAt() * 1.35 + vec3(0.05, 0.10, 0.12), 0.5 * pow(1.0 - abs(n.z), 2.5) * (1.0 - vThin)); 
    // Over the Deep Channel's black rocks it is the pale one: a dim, cold blue, lighter along its back.
    vec3 pale = vec3(0.115, 0.31, 0.41) * (0.72 + 0.45 * n.y * (1.0 - vThin)) + vec3(0.10, 0.22, 0.26) * pow(1.0 - abs(n.z), 2.0) * (1.0 - vThin);
    col = mix(col, mix(dark, pale, step(1.5, uDark)), min(uDark, 1.0));
    float murk = 1.0 - exp(-max(70.0 - vWorld.z, 0.0) / 1000.0); col = mix(col, waterAt(), step(vWorld.y, 0.0) * murk);
    gl_FragColor = vec4(col, a * uFade * uAlpha);
    #include <colorspace_fragment>
  }`;

interface Made { geo: BufferGeometry; tex: CanvasTexture; }
const made = new Map<string, Made>();
const FINE = 100;                       // longer creatures are painted finer

export const isMade = (id: string): boolean => made.has(id);

/** Builds and paints a creature, once. `length` is its length in the lake. */
export function make(id: string, length: number): Made {
  let m = made.get(id);
  if (!m) {
    const d = DESIGNS[id]!, tex = new CanvasTexture(paint(d, length > FINE ? 1 : 0.5));
    tex.colorSpace = NoColorSpace; tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter; tex.anisotropy = 8;
    made.set(id, m = { geo: build(d), tex });
  }
  return m;
}

/** Gives back the memory of every creature but these. */
export function keepOnly(ids: ReadonlySet<string>): void {
  for (const [id, m] of made) if (!ids.has(id)) { m.geo.dispose(); m.tex.dispose(); made.delete(id); }
}

/** One creature in the lake. */
export class FishModel {
  readonly d: Design;
  readonly mesh: Mesh<BufferGeometry, ShaderMaterial>;
  constructor(readonly id: string, length: number) {
    const p = make(id, length), d = this.d = DESIGNS[id]!;
    this.mesh = new Mesh(p.geo, new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, forceSinglePass: true, transparent: true, depthWrite: true,
      uniforms: { ...shared, uMap: { value: p.tex }, uYaw: { value: new Vector4() }, uWave: { value: new Vector4() }, uPose: { value: new Vector4() }, uBeat: { value: 0 }, uScaly: { value: d.scaly }, uFade: { value: 1 }, uLook: { value: 0 }, uDark: { value: 0 }, uAlpha: { value: d.alpha ?? 1 }, uIris: { value: d.eyeColor }, uFlap: { value: 0 }, uTop: { value: d.top ? 1 : 0 } } }));
    this.mesh.frustumCulled = false;
  }
}
