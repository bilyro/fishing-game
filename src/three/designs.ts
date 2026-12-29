import type { Design } from "./fishkit";
import { small } from "./fish/small";
import { reef } from "./fish/reef";
import { deep } from "./fish/deep";
import { sharks } from "./fish/sharks";
import { giants } from "./fish/giants";
import { flat } from "./fish/flat";
import { squids } from "./fish/squids";
import { shore } from "./fish/shore";
import { things } from "./fish/things";

/* -------------------------------- DESIGNS --------------------------------
   What every creature looks like, and the plain shapes hidden ones wear.
   Each family has a file of its own in fish/.                              */

export const DESIGNS: Record<string, Design> = { ...small(), ...reef(), ...deep(), ...sharks(), ...giants(), ...flat(), ...squids(), ...shore(), ...things() };
