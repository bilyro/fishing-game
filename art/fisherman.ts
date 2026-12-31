import { DirectionalLight, HemisphereLight, OrthographicCamera, Scene, WebGLRenderer } from "three";
import { Man } from "../src/three/man";
import { REST } from "../src/three/man-pose";
import type { ManPose } from "../src/three/man-pose";
import { trim } from "./photos";
import type { Photo } from "./photos";
/* Photographs the fisherman's 3D model (src/three/man.ts) for the wardrobe, his
   hands on his knees. "man_<coat>" is him bareheaded and "hat_<hat>" a hat as it
   sits on him, so one laid over the other shows any outfit. In his own units,
   measured from his boots.                                                      */

const PPL = 4, FINER = 3, W = 100, H = 150, MID = { x: 2, y: 66 }, LIFT = 500;
const POSE: ManPose = { ...REST, lean: 0.02, twist: -0.45, turn: -0.50, nod: 0.06, roll: 0, shut: 0, wonder: 0.15, mouth: 0, effort: 0,
  rodHand: { at: [15, 42, -11], axis: [0.2, 0, 1], up: [1, -0.2, 0] }, reelHand: { at: [15, 43, 7], axis: [-0.2, 0, 1], up: [1, -0.2, 0] } };
let gl: WebGLRenderer | null = null, man: Man | null = null;

export function portrait(id: string): Photo {
  const [kind, name] = id.split("_") as [string, string], hat = kind === "hat";
  if (!gl) { gl = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.setSize(W * PPL * FINER, H * PPL * FINER); gl.setClearColor(0, 0); }
  man ??= new Man(); man.dress(hat ? name : "straw", hat ? "check" : name); man.only(hat ? "hat" : "rest"); man.pose(POSE);
  const scene = new Scene(), sun = new DirectionalLight("#fff1d6", 2.3), cam = new OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -500, 500);
  sun.position.set(-420, 900, 620); scene.add(sun, new HemisphereLight("#eef8ff", "#7d8f86", 1.6), man.group);
  man.group.position.y = LIFT; cam.position.set(MID.x, MID.y + LIFT, 0); scene.updateMatrixWorld(true); sun.target.updateMatrixWorld();
  gl.render(scene, cam);
  const c = document.createElement("canvas"), x = c.getContext("2d")!; c.width = W * PPL; c.height = H * PPL;
  x.imageSmoothingQuality = "high"; x.drawImage(gl.domElement, 0, 0, c.width, c.height);
  const p = trim(id, c, PPL).photo;
  return { ...p, x: +(p.x + MID.x).toFixed(4), y: +(p.y + MID.y).toFixed(4) };
}
