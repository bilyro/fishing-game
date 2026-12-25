import { Group } from "three";
import { BOSS_IDS } from "../config";
import { state } from "../state";
import { DECK_Y } from "./dock";
import { toWorldX } from "./projection";
import { Sprite } from "./sprites";
import { ART } from "./art-data";

/* ------------------------------- TROPHIES --------------------------------
   The board at the end of the dock with a picture of every giant landed.
   There is no board until there is something to hang on it.               */

const BOARD_X = 47.5;                    // it spans virtual x 10 to 85
const Z = 2;
const MIDDLE = 56, STEP = 28;            // the pictures' height above the deck, and their spacing
const PER_UNIT = 56;                      // a mounted picture is 56 lake units to its own unit
const ROOM = 3;                          // more than this many hang a little smaller

export class Trophies {
  readonly group = new Group();
  private board = new Sprite(true);
  private pictures = BOSS_IDS.map(() => new Sprite(true));

  constructor() { this.group.add(this.board.mesh, ...this.pictures.map((p) => p.mesh)); }

  update(): void {
    const got = BOSS_IDS.filter((id) => state.trophies[id]), x = toWorldX(BOARD_X);
    for (const s of [this.board, ...this.pictures]) s.mesh.visible = false;
    if (!got.length) return;
    this.board.place("trophy_board", 0, x, DECK_Y, Z, ART.trophy_board!.ppl, 1, 0);
    const k = Math.min(1, (ROOM + 0.1) / got.length);
    got.forEach((id, i) => {
      const picture = "trophy_" + id;
      this.pictures[i]!.place(picture, 0, x, DECK_Y + MIDDLE + ((got.length - 1) / 2 - i) * STEP * k, Z + 1, PER_UNIT * k, 1, 0);
    });
  }
}
