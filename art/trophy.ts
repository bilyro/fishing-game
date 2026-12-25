import {T,C,solid,limb,sheet,still} from "./kit";
import type {Creature,Move,V} from "./kit";
import whiskers from "./creatures/old_whiskers";
import bruno from "./creatures/big_bruno";
import serpent from "./creatures/sea_serpent";
import frostback from "./creatures/old_frostback";
/* The trophy board on the dock and the little mounted pictures of the giants,
   drawn at one art pixel to one lake unit. */
const box=(w:number,h:number,d:number,c:string,at:V)=>{const m=solid(new T.BoxGeometry(w,h,d),c,{roughness:.85});m.position.set(...at);return m};
/* 74 pixels to a unit; the origin is where the legs meet the deck */
const board:Creature={id:"trophy_board",len:74,ppl:74,rot:[0,0,0],line:4,move:still,make:()=>{const g=new T.Group(),W=1,low=.17,high=1.34;
 for(const s of[-1,1])g.add(box(.085,high,.06,"#6b4527",[s*.36,high/2,-.08]));
 for(let i=0;i<7;i++){const h=(high-low)/7;g.add(box(W-.06,h+.006,.05,i%2?"#8f5f37":"#a06c40",[0,low+h*(i+.5),0]))}
 for(const s of[-1,1])g.add(box(.055,high-low,.08,"#5c3a20",[s*(W/2-.028),(low+high)/2,.02]));
 g.add(box(W,.05,.09,"#5c3a20",[0,low,.03]),box(W+.02,.075,.1,"#54341c",[0,high+.02,.03]),box(W+.02,.02,.1,"#c08a52",[0,high+.064,.06]));
 return g}};
/** pale mount behind a picture; kept out of the pose by sitting far back */
const mount=()=>[box(1.14,.43,.02,"#4a2e18",[0,0,-.62]),box(1.09,.38,.02,"#ead9ae",[0,0,-.58])];
const rope=(g:T.Group,pts:V[],r:number,c:string)=>g.add(limb(pts,[r,r,r*.8],c,8,30));
const POSE:Record<string,{f:Creature;s:number;y:number;x:number;move?:(x:number,y:number)=>[number,number];extra?:(g:T.Group)=>void}>={
 old_whiskers:{f:whiskers,s:.96,y:.02,x:-.03,extra:g=>{for(const s of[1]){rope(g,[[.47,-.008,.2*s],[.52,-.06,.2],[.44,-.135,.2],[.28,-.165,.2]],.011,"#4c4a30")}}},
 big_bruno:{f:bruno,s:.74,y:-.008,x:.015},
 sea_serpent:{f:serpent,s:.95,y:.008,x:-.005,move:(x,y)=>[x,y+.052*Math.sin(x*10.5+.6)]},
 old_frostback:{f:frostback,s:.8,y:-.02,x:.055}
};
export function draw(name:string){
 if(name==="trophy_board")return sheet(board,1);
 const p=POSE[name.slice(7)]!;
 const move:Move=(x,y,z)=>{if(z<-.4)return[x,y,z];const q=p.move?.(x,y)??[x,y];return[q[0]*p.s+p.x,q[1]*p.s+p.y,z]};
 return sheet({id:name,len:56,ppl:56,rot:[0,0,0],line:6,move,make:()=>{const g=p.f.make();p.extra?.(g);g.add(...mount());return g}},1);
}
