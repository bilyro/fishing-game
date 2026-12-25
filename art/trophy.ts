import {T,solid,sheet,still} from "./kit";
import type {Creature,V} from "./kit";
/* The trophy board on the dock, drawn at one art pixel to one lake unit. The mounted
   pictures of the giants are made by photos.ts. */
const box=(w:number,h:number,d:number,c:string,at:V)=>{const m=solid(new T.BoxGeometry(w,h,d),c,{roughness:.85});m.position.set(...at);return m};
/* 74 pixels to a unit; the origin is where the legs meet the deck */
const board:Creature={id:"trophy_board",len:74,ppl:74,rot:[0,0,0],line:4,move:still,make:()=>{const g=new T.Group(),W=1,low=.17,high=1.34;
 for(const s of[-1,1])g.add(box(.085,high,.06,"#6b4527",[s*.36,high/2,-.08]));
 for(let i=0;i<7;i++){const h=(high-low)/7;g.add(box(W-.06,h+.006,.05,i%2?"#8f5f37":"#a06c40",[0,low+h*(i+.5),0]))}
 for(const s of[-1,1])g.add(box(.055,high-low,.08,"#5c3a20",[s*(W/2-.028),(low+high)/2,.02]));
 g.add(box(W,.05,.09,"#5c3a20",[0,low,.03]),box(W+.02,.075,.1,"#54341c",[0,high+.02,.03]),box(W+.02,.02,.1,"#c08a52",[0,high+.064,.06]));
 return g}};
export const draw=(_name:string)=>sheet(board,1);
