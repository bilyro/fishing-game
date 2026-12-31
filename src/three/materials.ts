import { AdditiveBlending, Color, DoubleSide, FrontSide, MeshLambertMaterial, ShaderMaterial, Vector4 } from "three";
import type { Texture, WebGLProgramParametersWithUniforms } from "three";
import { CONFIG } from "../config";

/* ------------------------------ MATERIALS --------------------------------
   Scenery is flat-shaded Lambert; creatures are pictures with their own patch. Below the waterline a shared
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
               tint: string, caustics: boolean, gain = 1): void {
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
      ${tint ? "uniform float uDark, uFade, uGolden, uInWater, uLit; uniform vec3 uTintColor;" : ""}`)
    .replace("#include <opaque_fragment>", `
      ${tint}
      ${gain === 1 ? "" : `outgoingLight *= ${gain.toFixed(2)};`}
      float under = ${tint ? "uInWater *" : ""} step(vWorld.y, 0.0);
      ${caustics ? "outgoingLight += diffuseColor.rgb * caustic(vWorld.xz) * uCaustic * under;" : ""}
      float murk = 1.0 - exp(-max(70.0 - vWorld.z, 0.0) / 1000.0);
      outgoingLight = mix(outgoingLight, waterAt(), under * murk);
      ${tint ? "outgoingLight = mix(outgoingLight, waterAt(), uInWater * (1.0 - uFade));" : ""}
      #include <opaque_fragment>`);
}

/** Rocks, lakebed, dock, plants. `sway` bends points by their aMove.x weight; `smooth` is for the fisherman: rounded, and as bright as the pictures round him. */
export function sceneMaterial(o: { sway?: boolean; caustics?: boolean; smooth?: boolean } = {}): MeshLambertMaterial {
  const m = new MeshLambertMaterial({ vertexColors: true, flatShading: !o.smooth, side: o.sway || o.smooth ? DoubleSide : FrontSide });
  m.onBeforeCompile = (s) => patch(s, {}, o.sway ? `
      float bend = sin(uTime * 0.9 + position.x * 0.012 + position.z * 0.02) + 0.4 * sin(uTime * 1.7 + position.x * 0.03);
      transformed.x += bend * aMove.x;
      transformed.z += bend * aMove.x * 0.5;` : "", o.sway ? "attribute vec3 aMove;" : "", "", !!o.caustics, o.smooth ? 1.25 : 1);
  m.customProgramCacheKey = () => "scene" + (o.smooth ? "M" : "") + (o.sway ? "S" : "") + (o.caustics ? "C" : "");
  return m;
}

export interface SpriteUniforms {
  uMap: { value: Texture | null };
  /** Frame width and height in pixels, which frame, and how many there are. */
  uSheet: { value: Vector4 };
  /** 1 = hidden silhouette, 0 = true colours. */
  uDark: { value: number }; uTintColor: { value: Color };
  /** 1 = solid, 0 = dissolved into the water. */
  uFade: { value: number };
  uGolden: { value: number }; uInWater: { value: number }; uLit: { value: number };
}

export const spriteUniforms = (): SpriteUniforms => ({
  uMap: { value: null }, uSheet: { value: new Vector4(1, 1, 0, 1) }, uDark: { value: 0 },
  uTintColor: { value: new Color("#04101c") }, uFade: { value: 1 }, uGolden: { value: 0 },
  uInWater: { value: 1 }, uLit: { value: 0 }
});

/** Turns a Lambert material into one that shows a frame of pixel art. */
export function patchSprite(material: MeshLambertMaterial, u: SpriteUniforms, lit: boolean): void {
  u.uLit.value = lit ? 1 : 0;
  u.uInWater.value = lit ? 0 : 1;
  material.onBeforeCompile = (s) => {
    patch(s, u as unknown as Uniforms, "vSheet = uv;", "varying vec2 vSheet;", `
      outgoingLight = mix(diffuseColor.rgb, outgoingLight * 1.2, uLit);
      vec3 shape = uTintColor * (0.7 + 0.5 * dot(diffuseColor.rgb, vec3(0.33)));
      outgoingLight = mix(outgoingLight, outgoingLight * vec3(1.25, 0.95, 0.4) + vec3(0.42, 0.26, 0.03), uGolden * (0.55 + 0.2 * sin(uTime * 4.0)));
      shape = mix(shape, waterAt() * 1.35 + vec3(0.05, 0.10, 0.12), rim * 0.55);
      outgoingLight = mix(outgoingLight, shape, uDark);`, false);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vSheet; uniform sampler2D uMap; uniform vec4 uSheet; float rim;")
      // Blends only across the seam between two art pixels, so they look crisp
      // at any size or angle without shimmering.
      .replace("#include <map_fragment>", `
        vec2 px = vSheet * uSheet.xy, wide = max(fwidth(px), 1e-4), seam = floor(px + 0.5);
        px = clamp(seam + clamp((px - seam) / wide, -0.5, 0.5), vec2(0.5), uSheet.xy - 0.5);
        vec4 art = texture2D(uMap, vec2((px.x + uSheet.z * uSheet.x) / (uSheet.x * uSheet.w), px.y / uSheet.y));
        if (art.a < 0.02) discard;
        // The outermost pixel of the picture: a pale edge keeps a shadow readable in dark water.
        rim = 0.0;
        for (int i = 0; i < 4; i++) {
          vec2 q = px + (i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0));
          bool out_ = q.x < 0.0 || q.y < 0.0 || q.x > uSheet.x || q.y > uSheet.y;
          float a = out_ ? 0.0 : texture2D(uMap, vec2((q.x + uSheet.z * uSheet.x) / (uSheet.x * uSheet.w), q.y / uSheet.y)).a;
          rim = max(rim, 1.0 - a);
        }
        diffuseColor = sRGBTransferEOTF(vec4(art.rgb / art.a, art.a));`);
  };
  material.customProgramCacheKey = () => "sprite";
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
