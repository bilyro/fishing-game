import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Color, DirectionalLight, DoubleSide,
  Group, HemisphereLight, IcosahedronGeometry, LineSegments, Mesh, MeshBasicMaterial, PlaneGeometry, Points,
  Scene, ShaderMaterial, Vector3
} from "three";
import { state } from "../state";
import type { Location } from "../types";
import { clamp, lerp } from "../util";
import type { Stops } from "../palette";
import { skyBody } from "../palette";
import { BED_Y, EYE_Z, placeOnRay, toWorldX, toWorldY } from "./projection";
import { GeoBuilder, fromTriangles, makeRandom } from "./geo";
import { Horizon } from "./horizon";
import { WATER_GLSL, glowMaterial, shared } from "./materials";

/* -------------------------------- WORLD ----------------------------------
   Sky, sun and moon, clouds, the far shore, the water surface, the murky backdrop
   behind the lake, light shafts, rain, snow, northern lights
   and the lights.                      */

export const FRONT_Z = 90;             // where the lake is cut open toward the viewer
const BACK_Z = -4200;
const SNOW_TOP = 700, SNOW_CALM = 330, SNOW_STORM = 1500;     // where snow starts, and how many flakes

/** A ground-hugging grid that widens with distance, so it always fills the view. */
export function trapezoid(cols: number, rows: number, front: number, back: number, y: (x: number, z: number) => number): number[] {
  const zAt = (r: number) => front + (back - front) * Math.pow(r / rows, 2.2);
  const at = (c: number, r: number): [number, number, number] => {
    const z = zAt(r), half = 1500 * (EYE_Z - z) / EYE_Z;
    const x = -half + 2 * half * ((c + (r % 2 ? 0.5 : 0)) / cols);
    return [x, y(x, z), z];
  };
  const out: number[] = [];
  for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
    const a = at(c, r), b = at(c + 1, r), d = at(c, r + 1), e = at(c + 1, r + 1);
    if (r % 2) out.push(...a, ...b, ...e, ...a, ...e, ...d);
    else out.push(...a, ...b, ...d, ...b, ...e, ...d);
  }
  return out;
}

const WAVES = /* glsl */`
  float waveY(vec2 p) {
    float a = 1.0 + uStorm * 1.5;
    return a * (2.6 * sin(p.x * 0.021 + uTime * 1.1) + 2.0 * sin(p.y * 0.034 - uTime * 0.9 + p.x * 0.008)
              + 1.3 * sin((p.x + p.y) * 0.052 + uTime * 1.9));
  }`;

export class World {
  readonly group = new Group();
  readonly sun = new DirectionalLight("#ffffff", 2);
  private hemi = new HemisphereLight("#ffffff", "#446677", 1);
  private sky: ShaderMaterial;
  private surface: ShaderMaterial;
  private shafts: ShaderMaterial;
  private rain: ShaderMaterial;
  private stars: ShaderMaterial;
  private rainMesh: LineSegments;
  private snow: ShaderMaterial;
  private snowMesh: Points;
  private starMesh: Points;
  private shaftGroup = new Group();
  private body: Mesh;
  private halo: Mesh;
  private bodyMat = new MeshBasicMaterial({ color: "#fff" });
  private haloMat: ShaderMaterial;
  private horizon: Horizon;
  private clouds: { mesh: Mesh; x: number; y: number; speed: number }[] = [];
  private cloudMat = new MeshBasicMaterial({ vertexColors: true });

  constructor(scene: Scene) {
    const rnd = makeRandom(7);
    scene.add(this.group, this.sun, this.sun.target, this.hemi);

    // Sky: one full-screen gradient behind everything.
    this.sky = new ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { ...shared, uTop: { value: new Color() }, uMid: { value: new Color() }, uBot: { value: new Color() }, uAurora: { value: 0 } },
      vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `${WATER_GLSL}
        uniform vec3 uTop, uMid, uBot; uniform float uTime, uAurora;
        void main() {
          float vy = ((uView.z - gl_FragCoord.y * uView.w) - uView.x) / uView.y;
          float t = clamp(vy / 165.0, 0.0, 1.0);
          gl_FragColor = vec4(t < 0.55 ? mix(uTop, uMid, t / 0.55) : mix(uMid, uBot, (t - 0.55) / 0.45), 1.0);
          // Northern lights: three curtains, bright along the hem, green fading up to violet.
          if (uAurora > 0.0) {
            float X = gl_FragCoord.x * uView.w / uView.y / 1000.0; vec3 glow = vec3(0.0);
            for (int i = 0; i < 3; i++) {
              float f = float(i), hem = 118.0 - f * 44.0 + 30.0 * sin(X * (3.1 + f) + f * 2.1 + uTime * 0.12) + 13.0 * sin(X * 8.3 + f * 4.0 - uTime * 0.2);
              float d = hem - vy, tall = 85.0 + 30.0 * sin(X * 5.0 + f);
              float ray = 0.62 + 0.38 * sin(X * 95.0 + 5.0 * sin(X * 11.0 + f) + uTime * 0.5) * sin(X * 37.0 + f * 3.0);
              float a = d > 0.0 ? exp(-d / tall * 2.2) : exp(d / 5.0);
              glow += mix(vec3(0.10, 0.95, 0.50), vec3(0.42, 0.20, 0.95), clamp(d / tall, 0.0, 1.0)) * a * ray * (0.55 + 0.45 * sin(X * 2.3 + f * 1.9)) * (0.75 - f * 0.17);
            }
            gl_FragColor.rgb += glow * uAurora;
          }
          #include <colorspace_fragment>
        }`
    });
    const sky = new Mesh(new PlaneGeometry(2, 2), this.sky);
    sky.frustumCulled = false; sky.renderOrder = -100;

    // The murk behind everything underwater.
    const murk = new Mesh(new PlaneGeometry(16000, 5000), new ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `${WATER_GLSL} void main() { gl_FragColor = vec4(waterAt(), 1.0);\n#include <colorspace_fragment>\n}`
    }));
    murk.position.set(0, -2500, BACK_Z + 200);

    this.stars = new ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: shared.uTime, uAlpha: { value: 0 }, uSize: { value: 2 } },
      vertexShader: `uniform float uTime, uSize; attribute float aSeed; varying float vA;
        void main() { vA = 0.45 + 0.55 * sin(uTime * 1.6 + aSeed * 40.0);
          gl_PointSize = uSize * (0.8 + aSeed * 1.6); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uAlpha; varying float vA;
        void main() { if (length(gl_PointCoord - 0.5) > 0.5) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, uAlpha * vA); }`
    });
    const starPos: number[] = [], starSeed: number[] = [];
    for (let i = 0; i < 170; i++) { starPos.push(rnd(-6500, 6500), rnd(300, 2600), -4600); starSeed.push(rnd()); }
    const starGeo = fromTriangles(starPos);
    starGeo.setAttribute("aSeed", new BufferAttribute(new Float32Array(starSeed), 1));
    this.starMesh = new Points(starGeo, this.stars);

    this.body = new Mesh(new CircleGeometry(150, 18), this.bodyMat);
    this.haloMat = glowMaterial();
    this.halo = new Mesh(new PlaneGeometry(1500, 1500), this.haloMat);

    this.horizon = new Horizon(rnd);
    this.group.add(this.horizon.group);
    this.buildClouds(rnd);

    this.surface = new ShaderMaterial({
      transparent: true, side: DoubleSide, forceSinglePass: true,
      uniforms: {
        ...shared, uStorm: { value: 0 }, uSkyMid: { value: new Color() }, uSkyBot: { value: new Color() },
        uSunDir: { value: new Vector3() }, uSunColor: { value: new Color() }
      },
      vertexShader: `uniform float uTime, uStorm; varying vec3 vW; ${WAVES}
        void main() { vec3 p = position; p.y += waveY(p.xz) * clamp(1.0 + p.z / 5000.0, 0.2, 1.0);
          vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float uTime; uniform vec3 uSkyMid, uSkyBot, uSunDir, uSunColor; varying vec3 vW; ${WATER_GLSL}
        void main() {
          vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.y < 0.0) n = -n;
          n = normalize(vec3(n.x * 1.6, n.y, n.z * 1.6));
          vec3 v = normalize(cameraPosition - vW);
          float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5);
          float far = clamp(-vW.z / 3600.0, 0.0, 1.0);
          vec3 col = mix(uWaterTop * 1.25, mix(uSkyMid, uSkyBot, far), clamp(0.08 + 0.62 * fres, 0.0, 0.78));
          col *= 0.86 + 0.32 * clamp(n.x * 2.0 + 0.5, 0.0, 1.0);
          float spec = pow(clamp(dot(reflect(-v, n), uSunDir), 0.0, 1.0), 40.0);
          col += uSunColor * spec * 0.55;
          col = mix(col, uSkyBot, far * far * 0.5);
          float lip = smoothstep(${FRONT_Z}.0 - 16.0, ${FRONT_Z}.0, vW.z);
          col = mix(col, uWaterTop * 1.6 + vec3(0.12, 0.17, 0.19), lip * 0.55);
          gl_FragColor = vec4(col, mix(0.86, 1.0, clamp(-vW.z / 700.0, 0.0, 1.0)));
          #include <colorspace_fragment>
        }`
    });
    const surface = new Mesh(fromTriangles(trapezoid(84, 44, FRONT_Z, BACK_Z, () => 0)), this.surface);
    surface.renderOrder = 10;

    this.shafts = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, forceSinglePass: true,
      uniforms: { uTime: shared.uTime, uColor: { value: new Color() }, uAlpha: { value: 0.1 } },
      vertexShader: "varying vec2 vUv; varying float vS; void main() { vUv = uv; vS = modelMatrix[3].x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec2 vUv; varying float vS; uniform vec3 uColor; uniform float uAlpha, uTime;
        void main() { float e = sin(vUv.x * 3.14159); float a = e * e * pow(vUv.y, 1.3) * uAlpha * (0.75 + 0.25 * sin(uTime * 0.6 + vS));
          gl_FragColor = vec4(uColor * a, 1.0); }`
    });
    for (let i = 0; i < 7; i++) {
      const w = rnd(90, 210), slant = rnd(120, 220);
      const g = new PlaneGeometry(w, 640, 1, 1), p = g.getAttribute("position");
      for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) p.setX(k, p.getX(k) * 2.1 - slant);
      const m = new Mesh(g, this.shafts);
      m.position.set(-760 + i * 270 + rnd(-60, 60), -322, rnd(-620, -170));
      m.renderOrder = 5;
      this.shaftGroup.add(m);
    }

    this.rain = new ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: shared.uTime, uAlpha: { value: 0 } },
      vertexShader: `uniform float uTime; attribute float aSpeed;
        void main() { vec3 p = position; float h = 900.0; float d = mod(uTime * aSpeed + p.y, h); 
          p.y = h - d + (uv.y * 26.0); p.x += (d - uv.y * 26.0) * -0.18 + 80.0; if (p.y < 0.0) p.y = 0.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: "uniform float uAlpha; void main() { gl_FragColor = vec4(0.86, 0.93, 1.0, uAlpha); }"
    });
    const rp: number[] = [], ruv: number[] = [], rs: number[] = [];
    for (let i = 0; i < 420; i++) {
      const x = rnd(-1500, 1500), y = rnd(0, 900), z = rnd(-900, 60), sp = rnd(700, 1000);
      rp.push(x, y, z, x, y, z); ruv.push(0, 0, 0, 1); rs.push(sp, sp);
    }
    const rg: BufferGeometry = fromTriangles(rp);
    rg.setAttribute("uv", new BufferAttribute(new Float32Array(ruv), 2));
    rg.setAttribute("aSpeed", new BufferAttribute(new Float32Array(rs), 1));
    this.rainMesh = new LineSegments(rg, this.rain);
    this.rainMesh.renderOrder = 20;

    this.snow = new ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: shared.uTime, uSize: { value: 1 }, uWind: { value: 0 } },
      vertexShader: `uniform float uTime, uSize, uWind; attribute float aSeed; varying float vA;
        void main() { vec3 p = position; float d = mod(uTime * (26.0 + 30.0 * aSeed) + p.y, ${SNOW_TOP}.0);
          p.y = ${SNOW_TOP}.0 - d; p.x += sin(uTime * 0.8 + aSeed * 40.0) * 26.0 - d * (0.18 + 0.7 * uWind) + 60.0 + 260.0 * uWind;
          vA = p.y < 4.0 ? 0.0 : 0.9;
          gl_PointSize = uSize * (3.0 + 4.5 * aSeed); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: "varying float vA; void main() { float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, vA * smoothstep(0.5, 0.25, r)); }"
    });
    const flakePos: number[] = [], flakeSeed: number[] = [], fall = makeRandom(31);
    for (let i = 0; i < SNOW_STORM; i++) { flakePos.push(fall(-1500, 1500), fall(0, SNOW_TOP), fall(-900, 100)); flakeSeed.push(fall()); }
    const flakes = fromTriangles(flakePos);
    flakes.setAttribute("aSeed", new BufferAttribute(new Float32Array(flakeSeed), 1));
    this.snowMesh = new Points(flakes, this.snow);
    this.snowMesh.renderOrder = 21;

    this.group.add(sky, murk, this.starMesh, this.halo, this.body, surface, this.shaftGroup, this.rainMesh, this.snowMesh);
    this.group.traverse((o) => { o.frustumCulled = false; });

    this.sun.position.set(-420, 900, 520);
    this.sun.target.position.set(0, -200, -150);
    this.sun.shadow.mapSize.set(1024, 1024);
    const c = this.sun.shadow.camera;
    c.left = -1000; c.right = 1000; c.top = 620; c.bottom = -620; c.near = 100; c.far = 2400;
    this.sun.shadow.bias = -0.002;
    this.sun.shadow.normalBias = 2;
  }

  private buildClouds(rnd: (a?: number, b?: number) => number): void {
    for (let i = 0; i < 5; i++) {
      const b = new GeoBuilder(), n = 5;
      for (let k = 0; k < n; k++) {
        const s = rnd(60, 120) * (1 - Math.abs(k - 2) * 0.18);
        b.add(new IcosahedronGeometry(1, 1), (c) => (c.y > 0 ? "#ffffff" : "#c9d6e6"),
              { at: [(k - 2) * 105, rnd(-14, 14), rnd(-20, 20)], scale: [s * 1.25, s * 0.55, s] });
      }
      const mesh = new Mesh(b.build(), this.cloudMat);
      this.clouds.push({ mesh, x: rnd(-3200, 3200), y: rnd(560, 900), speed: rnd(9, 20) });
      this.group.add(mesh);
    }
  }

  update(dn: number, sky: Stops, water: Stops, eyeX: number, eyeY: number, pixelSize: number): void {
    const u = this.sky.uniforms;
    u.uTop!.value.set(sky.top); u.uMid!.value.set(sky.mid); u.uBot!.value.set(sky.bottom);
    shared.uWaterTop.value.set(water.top); shared.uWaterMid.value.set(water.mid); shared.uWaterBot.value.set(water.bottom);
    const night = 1 - dn, storm = state.rainAlpha, ice = state.location === "ice";
    u.uAurora!.value = ice ? 0.75 * clamp(1 - dn * 2.2, 0, 1) * (1 - storm * 0.8) : 0;
    shared.uCaustic.value = 0.38 * (1 - 0.8 * night) * (1 - 0.6 * storm) * (state.location === "channel" ? 0.25 : 1);

    const b = skyBody(), bz = -4500;
    const p = placeOnRay(toWorldX(b.x), toWorldY(b.y), bz, eyeX, eyeY);
    this.body.position.set(p.x, p.y, bz); this.halo.position.set(p.x, p.y, bz + 5);
    this.bodyMat.color.set(b.isSun ? "#ffe9a8" : "#dfe9ff");
    this.haloMat.uniforms.uColor!.value.set(b.isSun ? "#ffb861" : "#6f8fd0");
    this.haloMat.uniforms.uAlpha!.value = (b.isSun ? 0.75 : 0.45) * (1 - storm * 0.7);

    // One light: warm and high by day, cool and dim by night, always from the front left.
    const dusk = 1 - Math.abs(dn - 0.5) * 2;
    this.sun.color.set("#9db8ff").lerp(new Color("#fff1d6"), dn).lerp(new Color("#ffb27a"), dusk * 0.55);
    this.sun.intensity = lerp(1.0, 2.7, dn) * (1 - storm * 0.45);
    this.hemi.color.set("#7f98cf").lerp(new Color("#dff2ff"), dn);
    this.hemi.groundColor.set("#1c2c40").lerp(new Color("#6a7f78"), dn);
    this.hemi.intensity = lerp(0.95, 1.55, dn);

    this.stars.uniforms.uAlpha!.value = clamp(1 - dn * 2, 0, 1) * (1 - storm * 0.8);
    this.stars.uniforms.uSize!.value = 2 * pixelSize;
    this.starMesh.visible = this.stars.uniforms.uAlpha!.value > 0.01;

    const s = this.surface.uniforms;
    s.uStorm!.value = storm;
    s.uSkyMid!.value.set(sky.mid); s.uSkyBot!.value.set(sky.bottom);
    s.uSunDir!.value.set(p.x - eyeX, Math.max(p.y, 60), bz).normalize();
    s.uSunColor!.value.set(b.isSun ? "#ffd9a0" : "#9fb8e8").multiplyScalar(1 - storm * 0.8);

    this.shafts.uniforms.uColor!.value.set(b.isSun ? "#bfe9ff" : "#7fa0e0");
    this.shafts.uniforms.uAlpha!.value = lerp(0.05, 0.20, dn) * (1 - storm * 0.7) * (state.location === "channel" ? 0.35 : 1);
    this.rain.uniforms.uAlpha!.value = 0.38 * storm;
    this.rainMesh.visible = storm > 0.01 && !ice;
    this.snowMesh.visible = ice;                        // on the Frozen Lake it always snows, and a storm brings more
    this.snowMesh.geometry.setDrawRange(0, Math.round(lerp(SNOW_CALM, SNOW_STORM, storm)));
    this.snow.uniforms.uSize!.value = pixelSize; this.snow.uniforms.uWind!.value = storm;

    this.horizon.update(state.location, new Color(sky.bottom), dn, state.time);
    // The channel's clouds hang dark and heavy.
    this.cloudMat.color.set(sky.bottom).lerp(new Color("#ffffff"), state.location === "channel" ? 0.05 : 0.45).multiplyScalar(lerp(0.4, 1, dn) * (1 - storm * 0.45));
    for (const c of this.clouds) {
      c.mesh.position.set(((c.x + state.time * c.speed + 4200) % 8400) - 4200, c.y, -3700 - c.y * 0.4);
    }
  }

  /** Builds a little more of a far shore ahead of time; false when it is ready. */
  prepare(loc: Location): boolean { return this.horizon.prepare(loc); }

  setDecor(on: boolean): void { this.shaftGroup.visible = on; }
}

export const bedHeight = (x: number, z: number): number =>
  BED_Y + Math.sin(x * 0.011 + z * 0.004) * 6 + Math.sin(z * 0.013 - x * 0.006) * 6 * clamp(-z / 200, 0, 3);

