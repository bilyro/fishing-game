import { AdditiveBlending, Color, DoubleSide, FrontSide, MeshLambertMaterial, ShaderMaterial, Vector4 } from "three";
import type { WebGLProgramParametersWithUniforms } from "three";
import { CONFIG } from "../config";

/* ------------------------------ MATERIALS --------------------------------
   Everything is a flat-shaded Lambert material. Below the waterline a shared
   patch fades it into the same water gradient the backdrop is painted with,
   so distance reads as murk and nothing ever ends at a visible edge.       */

export const shared = {
  uTime:    { value: 0 },
  uWaterTop: { value: new Color() },
  uWaterMid: { value: new Color() },
  uWaterBot: { value: new Color() },
  /** offY, scale and canvas height of the 2D layer, then its pixels per GL pixel. */
  uView:    { value: new Vector4(0, 1, 720, 1) },
  uCaustic: { value: 0.3 }
};

export const WATER_GLSL = /* glsl */`
  uniform vec3 uWaterTop, uWaterMid, uWaterBot;
  uniform vec4 uView;
  vec3 waterAt() {
    float vy = ((uView.z - gl_FragCoord.y * uView.w) - uView.x) / uView.y;
    float t = clamp((vy - ${CONFIG.WATER_TOP}.0) / ${CONFIG.VH - CONFIG.WATER_TOP}.0, 0.0, 1.0);
    return t < 0.45 ? mix(uWaterTop, uWaterMid, t / 0.45) : mix(uWaterMid, uWaterBot, (t - 0.45) / 0.55);
  }
`;

const CAUSTIC_GLSL = /* glsl */`
  float caustic(vec2 p) {
    p *= 0.018;
    float a = sin(p.x * 2.1 + uTime * 0.7 + sin(p.y * 1.7 + uTime * 0.5) * 1.6);
    float b = sin(p.y * 2.4 - uTime * 0.6 + sin(p.x * 1.3 - uTime * 0.4) * 1.7);
    return pow(1.0 - abs(a + b) * 0.5, 5.0);
  }
`;

type Uniforms = Record<string, { value: unknown }>;

function patch(shader: WebGLProgramParametersWithUniforms, own: Uniforms, vertexMove: string, vertexHead: string,
               tint: string, caustics: boolean): void {
  Object.assign(shader.uniforms, shared, own);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", `#include <common>\nuniform float uTime;\nvarying vec3 vWorld;\n${vertexHead}`)
    .replace("#include <begin_vertex>", `#include <begin_vertex>\n${vertexMove}`)
    .replace("#include <project_vertex>",
      "#include <project_vertex>\nvWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", `#include <common>
      uniform float uTime, uCaustic;
      varying vec3 vWorld;
      ${WATER_GLSL}
      ${CAUSTIC_GLSL}
      ${tint ? "uniform float uDark, uFade, uGolden, uInWater, uBoost; uniform vec3 uTintColor; varying float vGlow;" : ""}`)
    .replace("#include <opaque_fragment>", `
      ${tint}
      float under = ${tint ? "uInWater *" : ""} step(vWorld.y, 0.0);
      ${caustics ? "outgoingLight += diffuseColor.rgb * caustic(vWorld.xz) * uCaustic * under;" : ""}
      float murk = 1.0 - exp(-max(70.0 - vWorld.z, 0.0) / 1000.0);
      outgoingLight = mix(outgoingLight, waterAt(), under * murk);
      ${tint ? "outgoingLight = mix(outgoingLight, waterAt(), uInWater * (1.0 - uFade));" : ""}
      #include <opaque_fragment>`);
}

/** Rocks, lakebed, dock, plants. `sway` bends points by their aMove.x weight. */
export function sceneMaterial(o: { sway?: boolean; caustics?: boolean } = {}): MeshLambertMaterial {
  const m = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: o.sway ? DoubleSide : FrontSide });
  m.onBeforeCompile = (s) => patch(s, {}, o.sway ? `
      float bend = sin(uTime * 0.9 + position.x * 0.012 + position.z * 0.02) + 0.4 * sin(uTime * 1.7 + position.x * 0.03);
      transformed.x += bend * aMove.x;
      transformed.z += bend * aMove.x * 0.5;` : "", o.sway ? "attribute vec3 aMove;" : "", "", !!o.caustics);
  m.customProgramCacheKey = () => "scene" + (o.sway ? "S" : "") + (o.caustics ? "C" : "");
  return m;
}

export interface CreatureUniforms {
  uPhase: { value: number }; uFlap: { value: number }; uPuff: { value: number };
  /** 1 = hidden silhouette, 0 = true colours. */
  uDark: { value: number }; uTintColor: { value: Color };
  /** 1 = solid, 0 = dissolved into the water. */
  uFade: { value: number };
  uGolden: { value: number }; uInWater: { value: number }; uBoost: { value: number };
}

export interface CreatureMaterial { material: MeshLambertMaterial; u: CreatureUniforms; }

export function creatureMaterial(): CreatureMaterial {
  const u: CreatureUniforms = {
    uPhase: { value: 0 }, uFlap: { value: 0 }, uPuff: { value: 0 }, uDark: { value: 0 },
    uTintColor: { value: new Color("#04101c") }, uFade: { value: 1 }, uGolden: { value: 0 },
    uInWater: { value: 1 }, uBoost: { value: 0 }
  };
  const material = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide });
  material.onBeforeCompile = (s) => patch(s, u as unknown as Uniforms, `
      vGlow = aExtra.y;
      transformed *= 1.0 + uPuff * aExtra.x;
      float wave = sin(uPhase + position.x * 3.6);
      transformed.z += wave * aMove.x;
      transformed.y += wave * aMove.x * 0.22;
      transformed.y += sin(uFlap - abs(position.z) * 3.0) * aMove.y;
      transformed.z += sin(uPhase * 1.2 + (position.x + position.y) * 7.0 + position.z * 9.0) * aMove.z;
      transformed.y += cos(uPhase * 1.0 + (position.x + position.y) * 6.0 + position.z * 11.0) * aMove.z * 0.7;`,
    "attribute vec3 aMove; attribute vec2 aExtra; uniform float uPhase, uFlap, uPuff; varying float vGlow;", `
      outgoingLight += diffuseColor.rgb * uBoost;
      outgoingLight += diffuseColor.rgb * vGlow * (1.1 + 0.5 * sin(uTime * 3.0));
      vec3 shape = uTintColor * (0.7 + 0.9 * clamp(dot(outgoingLight, vec3(0.33)) / max(dot(diffuseColor.rgb, vec3(0.33)), 0.02), 0.0, 1.0));
      outgoingLight = mix(outgoingLight, outgoingLight * vec3(1.25, 0.95, 0.4) + vec3(0.42, 0.26, 0.03), uGolden * (0.55 + 0.2 * sin(uTime * 4.0)));
      outgoingLight = mix(outgoingLight, shape, uDark);`, false);
  material.customProgramCacheKey = () => "creature";
  return { material, u };
}

/** A soft round glow for a flat quad: sun, moon and lantern. */
export function glowMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uColor: { value: new Color() }, uAlpha: { value: 0.4 } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 vUv; uniform vec3 uColor; uniform float uAlpha;
      void main() { float d = 1.0 - clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0); gl_FragColor = vec4(uColor * d * d * uAlpha, 1.0); }`
  });
}
