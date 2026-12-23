import {T,C,ball,limb,solid,bake,pixelate} from "./kit";
import type {V,Sheet} from "./kit";
/* What the fisherman holds and hangs in the water. The rod is drawn straight,
   its butt at the origin and its tip ring at x = 115; three/dock.ts bends the
   picture along the real rod. The reel hangs from the origin, and so does the
   worm, by the ring of its hook. */
type G=T.Group;
interface Look{grip:string;groove:string;shaft:string;wrap:string;metal:string;face:string;hub:string;knob:string}
/** one for every ROD_COSMETICS entry in src/config.ts */
const LOOK:Record<string,Look>={
 classic:{grip:"#d8ab74",groove:"#b78650",shaft:"#b5602a",wrap:"#c2342c",metal:"#d8a63c",face:"#f0cd6a",hub:"#8a5f1c",knob:"#5a3420"},
 predator:{grip:"#3a424c",groove:"#272d35",shaft:"#78848f",wrap:"#2b3038",metal:"#aab6c0",face:"#dfe8ee",hub:"#4a545e",knob:"#1b1f26"},
 gilded:{grip:"#8a4a2a",groove:"#693519",shaft:"#efbe3a",wrap:"#fff0b0",metal:"#e6b030",face:"#ffe07a",hub:"#a87414",knob:"#fff6d8"},
 abyssal:{grip:"#2c1d45",groove:"#1c1230",shaft:"#6a429c",wrap:"#c39af0",metal:"#8f78b8",face:"#d6c4f2",hub:"#4b2e6b",knob:"#6fe0d8"},
 crimson:{grip:"#3a2320",groove:"#241412",shaft:"#b3243a",wrap:"#ffd3c4",metal:"#d8a63c",face:"#f0cd6a",hub:"#7d1826",knob:"#7d1826"},
 leviathan:{grip:"#1f3442",groove:"#14232d",shaft:"#33708f",wrap:"#9adcf2",metal:"#8fb0c0",face:"#dcf0f6",hub:"#2c4a5e",knob:"#f0a24a"}};
const LEN=115;
const cyl=(at:V,r:number,d:number,c:string)=>{const m=solid(new T.CylinderGeometry(r,r,d,40),c);m.position.set(...at);m.rotation.x=Math.PI/2;return m};
const ring=(at:V,r:number,t:number,c:string,arc=Math.PI*2,turn=0)=>{const m=solid(new T.TorusGeometry(r,t,12,40,arc),c);m.position.set(...at);m.rotation.z=turn;return m};

function rodShape(k:Look):G{const g=new T.Group(),seg=(a:number,b:number,r0:number,r1:number,c:string)=>g.add(limb([[a*LEN,0,0],[(a+b)/2*LEN,0,0],[b*LEN,0,0]],[r0,(r0+r1)/2,r1],c,14,20));
 seg(.015,.31,2.8,2.5,k.grip);for(const t of[.055,.1,.145,.19,.235])seg(t,t+.007,2.85,2.8,k.groove);seg(0,.02,3,3,k.hub);seg(.275,.335,2.7,2.4,k.metal);
 seg(.335,.995,1.85,.9,k.shaft);for(const t of[.35,.372,.394])seg(t,t+.011,2,1.95,k.wrap);
 for(const t of[.48,.62,.75,.87]){const r=2.6-1.3*t;seg(t-.015,t+.015,2-t*.7,2-t*.7,k.wrap);g.add(ring([t*LEN,-(r+1.3),1],r,.62,k.metal))}
 g.add(ring([LEN,0,.5],1.5,.7,k.metal));return g}

function reelShape(k:Look,turn:number):G{const g=new T.Group(),r=6.6,y=-8.8;g.add(limb([[0,-1,0],[0,-4,0]],[1.6,1.6],k.metal,10,5));g.add(cyl([0,y,0],r,6,k.metal));g.add(cyl([0,y,2],r*.82,4.6,k.face));
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3+turn;g.add(cyl([Math.cos(a)*r*.54,y+Math.sin(a)*r*.54,4],r*.14,1.2,k.hub))}
 g.add(ring([0,y,4.2],r*.82,.5,k.metal));const a=turn-.7,x1=Math.cos(a)*r*.7,y1=Math.sin(a)*r*.7;g.add(limb([[0,y,5.4],[x1,y+y1,5.6]],[1.1,1],k.hub,10,6));g.add(ball([0,y,5.4],1.5,k.hub));g.add(ball([x1*1.1,y+y1*1.1,7],1.9,k.knob));return g}

const STEEL="#cdd6de";
function wormShape(ph:number):G{const g=new T.Group(),r=6.4,yb=-3;g.position.set(-3,-20,0);
 g.add(limb([[3,17,0],[3,yb,0]],[1.25,1.25],STEEL,12,8));g.add(ring([3-r,yb,0],r,1.25,STEEL,Math.PI,Math.PI));g.add(limb([[3-2*r,yb,0],[2.8-2*r,yb+r,0]],[1.25,.45],STEEL,10,6));g.add(limb([[3.2-2*r,yb+r*.75,0],[3-2*r+r*.55,yb+r*.3,0]],[.75,.4],STEEL,8,5));g.add(ring([3,18.6,0],1.8,.8,STEEL));
 const skin=(t:number)=>C(t>.3&&t<.42?"#f2a08f":(t*20%1)<.28?"#b9564f":"#dd7a70");
 // Both ends wave about; the middle stays on the hook.
 const pts:V[]=[[9,12,3],[4,14,3.4],[-1.5,9,3],[5.5,4,3.4],[6,-2,3],[1,-5,3.4],[-5,-13,3],[-11,-10,3],[-14,-4,3.4],[-10,1,3],[-13,5,3]],loose=[1,.35,.1,0,0,0,.15,.3,.55,.85,1.2];
 g.add(limb(pts.map(([x,y,z],i)=>[x+Math.sin(ph+i*.9)*2*loose[i]!,y+Math.cos(ph+i*.7)*1.7*loose[i]!,z]),[1.6,2.7,2.9,3,3,2.9,2.8,2.6,2.4,2,1.2],skin,18,110));return g}

const shot=(gs:G[],ppl:number,l:number,r:number,t:number,b:number,line:number):Sheet=>{const w=Math.round((r-l)*ppl),h=Math.round((t-b)*ppl);
 return{ppl,cx:(l+r)/2,cy:(t+b)/2,frames:gs.map(g=>pixelate(bake(g).root,w,h,{l,r:l+w/ppl,t,b:t-h/ppl},[0,0,0],{line}))}};
const turns=(n:number,f:(a:number)=>G)=>Array.from({length:n},(_,i)=>f(i/n*Math.PI*2));
export const rod=(id:string):Sheet=>shot([rodShape(LOOK[id]!)],1.9,-5,121,6,-9,.9);
export const reel=(id:string):Sheet=>shot(turns(8,(a)=>reelShape(LOOK[id]!,-a)),1.9,-10,10,3,-18,.9);
export const worm=():Sheet=>shot(turns(8,wormShape),2.2,-24,14,3,-44,1.1);
