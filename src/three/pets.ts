import { CylinderGeometry, Group, Mesh, MeshBasicMaterial } from "three";
import { petFrame, petLift, petPose } from "../pets";
import { isNight, state } from "../state";
import { DECK_Y } from "./dock";
import { toWorldX } from "./projection";
import { Sprite } from "./sprites";

/* ------------------------------- THE PET ---------------------------------
   Whoever is out sits on the boards behind the fisherman.                  */

const PET_X = toWorldX(155), PET_Z = 6;        // between the red tackle box and his seat

export class PetSprite {
  readonly group = new Group();
  private pet = new Sprite(true);
  private shadow: Mesh;

  constructor() {
    // A flat picture throws no proper shadow, so an unseen body does it, as for him.
    this.shadow = new Mesh(new CylinderGeometry(7, 11, 28, 8), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    this.shadow.castShadow = true;
    this.shadow.position.set(PET_X, DECK_Y + 14, 0);
    this.group.add(this.shadow, this.pet.mesh);
  }

  update(): void {
    const id = state.pets.out;
    this.group.visible = !!id;
    if (!id) return;
    const pose = petPose({ phase: state.phase, prevPhase: state.prevPhase, banner: state.banner, night: isNight() });
    this.pet.place("pet_" + id, petFrame(pose, state.time), PET_X, DECK_Y + petLift(pose, state.time), PET_Z, 1, 1, 0);
  }
}
