import { DirectionalLight, HemisphereLight, OrthographicCamera, Scene, WebGLRenderer } from "three";
import { Pet } from "../src/three/pets";
import { petWish } from "../src/three/pet-pose";
import { trim } from "./photos";
import type { Photo } from "./photos";
/* Photographs the pets' 3D models (src/three/pets.ts) for the shop, looking at
   you: once with open eyes and once with them shut, side by side. "pet_<id>",
   in the pet's own units, measured from the boards it sits on.               */

const PPL = 7, FINER = 3, W = 78, H = 66, MID = { x: -2, y: 22 }, LIFT = 500;
let gl: WebGLRenderer | null = null;

export function mugshot(id: string): Photo {
  const kind = id.slice(4), pet = new Pet(kind), look = petWish({ kind, pose: "idle", time: 1, look: { x: 300, y: 0 }, busy: false });
  if (!gl) { gl = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.setSize(W * PPL * FINER, H * PPL * FINER); gl.setClearColor(0, 0); }
  const scene = new Scene(), sun = new DirectionalLight("#fff1d6", 2.3), cam = new OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -500, 500);
  sun.position.set(-420, 900, 620); scene.add(sun, new HemisphereLight("#eef8ff", "#7d8f86", 1.6), pet.group);
  pet.group.position.y = LIFT; cam.position.set(MID.x, MID.y + LIFT, 0);
  const shots = [0, 1].map((shut) => {
    pet.pose({ ...look, turn: -0.95, nod: 0.05, mouth: kind === "dog" ? 0.8 : 0, shut }, 0, 0, 0, -0.55); scene.updateMatrixWorld(true); sun.target.updateMatrixWorld(); gl!.render(scene, cam);
    const c = document.createElement("canvas"), x = c.getContext("2d")!; c.width = W * PPL; c.height = H * PPL;
    x.imageSmoothingQuality = "high"; x.drawImage(gl!.domElement, 0, 0, c.width, c.height); return c;
  });
  const { photo: p, left, top } = trim(id, shots[0]!, PPL), both = document.createElement("canvas"), x = both.getContext("2d")!; both.width = p.w * 2; both.height = p.h;
  shots.forEach((c, i) => x.drawImage(c, left, top, p.w, p.h, i * p.w, 0, p.w, p.h));
  return { ...p, n: 2, x: +(p.x + MID.x).toFixed(4), y: +(p.y + MID.y).toFixed(4), webp: both.toDataURL("image/webp", 0.86).split(",")[1]! };
}
