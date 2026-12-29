import {T,C,ball,limb,solid,bake,pixelate} from "./kit";
import type {V,Sheet} from "./kit";
/* What the fisherman holds and hangs in the water. The rod is drawn straight,
   its butt at the origin and its tip ring at x = 115; three/dock.ts bends the
   picture along the real rod. The reel hangs from the origin, and so does
   each bait, by the ring of its hook. */
type G=T.Group;
interface Look{grip:string;groove:string;shaft:string;wrap:string;metal:string;face:string;hub:string;knob:string}
/** one for every ROD_COSMETICS entry in src/config.ts */
const LOOK:Record<string,Look>={
 classic:{grip:"#d8ab74",groove:"#b78650",shaft:"#b5602a",wrap:"#c2342c",metal:"#d8a63c",face:"#f0cd6a",hub:"#8a5f1c",knob:"#5a3420"},
 predator:{grip:"#3a424c",groove:"#272d35",shaft:"#78848f",wrap:"#2b3038",metal:"#aab6c0",face:"#dfe8ee",hub:"#4a545e",knob:"#1b1f26"},
 gilded:{grip:"#8a4a2a",groove:"#693519",shaft:"#efbe3a",wrap:"#fff0b0",metal:"#e6b030",face:"#ffe07a",hub:"#a87414",knob:"#fff6d8"},
 abyssal:{grip:"#2c1d45",groove:"#1c1230",shaft:"#6a429c",wrap:"#c39af0",metal:"#8f78b8",face:"#d6c4f2",hub:"#4b2e6b",knob:"#6fe0d8"},
 crimson:{grip:"#3a2320",groove:"#241412",shaft:"#b3243a",wrap:"#ffd3c4",metal:"#d8a63c",face:"#f0cd6a",hub:"#7d1826",knob:"#7d1826"},
 leviathan:{grip:"#1f3442",groove:"#14232d",shaft:"#33708f",wrap:"#9adcf2",metal:"#8fb0c0",face:"#dcf0f6",hub:"#2c4a5e",knob:"#f0a24a"},
 frost:{grip:"#4f7fa8",groove:"#3a6288",shaft:"#c4ecfa",wrap:"#4fb8e6",metal:"#e4f6fd",face:"#ffffff",hub:"#6aa9cf",knob:"#ff8a4a"},
 harbor:{grip:"#c99a62",groove:"#a57a45",shaft:"#2f8f5b",wrap:"#f2efe0",metal:"#d8a63c",face:"#f6dc8c",hub:"#1f5e3c",knob:"#c2342c"},
 coral:{grip:"#f0d6b0",groove:"#d0ac80",shaft:"#ff7a5c",wrap:"#35c8c0",metal:"#f4b8a0",face:"#fff0e0",hub:"#c8483a",knob:"#35c8c0"},
 starlight:{grip:"#1c1a4a",groove:"#11102f",shaft:"#7a5cff",wrap:"#8df0ff",metal:"#a9a2e8",face:"#e8e4ff",hub:"#3a2c9a",knob:"#8df0ff"},
 aurora:{grip:"#24465e",groove:"#183244",shaft:"#3fe0b0",wrap:"#c87aff",metal:"#c4f4ec",face:"#f4fffc",hub:"#2a8a8c",knob:"#c87aff"}};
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
const hook=(g:G,x:number,y:number,yb:number,r:number,t=1.25)=>{g.add(limb([[x,y,0],[x,yb,0]],[t,t],STEEL,12,8));g.add(ring([x-r,yb,0],r,t,STEEL,Math.PI,Math.PI));g.add(limb([[x-2*r,yb,0],[x-.2-2*r,yb+r,0]],[t,.45],STEEL,10,6));g.add(limb([[x+.2-2*r,yb+r*.75,0],[x-2*r+r*.55,yb+r*.3,0]],[.75,.4],STEEL,8,5));g.add(ring([x,y+1.6,0],1.8,.8,STEEL))};
function wormShape(ph:number):G{const g=new T.Group(),r=6.4,yb=-3;g.position.set(-3,-20,0);
 hook(g,3,17,yb,r);
 const skin=(t:number)=>C(t>.3&&t<.42?"#f2a08f":(t*20%1)<.28?"#b9564f":"#dd7a70");
 // Both ends wave about; the middle stays on the hook.
 const pts:V[]=[[9,12,3],[4,14,3.4],[-1.5,9,3],[5.5,4,3.4],[6,-2,3],[1,-5,3.4],[-5,-13,3],[-11,-10,3],[-14,-4,3.4],[-10,1,3],[-13,5,3]],loose=[1,.35,.1,0,0,0,.15,.3,.55,.85,1.2];
 g.add(limb(pts.map(([x,y,z],i)=>[x+Math.sin(ph+i*.9)*2*loose[i]!,y+Math.cos(ph+i*.7)*1.7*loose[i]!,z]),[1.6,2.7,2.9,3,3,2.9,2.8,2.6,2.4,2,1.2],skin,18,110));return g}


/** A fly tied from feathers: its wings beat. */
function flyShape(ph:number):G{const g=new T.Group(),beat=Math.sin(ph);g.position.set(-1,-18,0);hook(g,1,15,-3,5.6,1.15);
 g.add(limb([[1,12,0],[1,4,0],[1,-3,0]],[2.4,3.4,1.9],(t)=>C((t*7%1)<.36?"#e6b94a":"#3a5a34"),18,40));
 for(let i=0;i<13;i++){const a=i/12*Math.PI*1.25-Math.PI*.12;g.add(limb([[1,10.4,1.4],[1+Math.cos(a)*6.4,10.4-Math.abs(Math.sin(a))*3.2,1.6+(i%2)],[1+Math.cos(a)*11,9.4-Math.abs(Math.sin(a))*9+beat*.8,2]],[.9,.9,.35],i%3?"#c2542c":"#f0a24a",8,12))}
 for(const s of[-1,1])g.add(limb([[1,9.6,2.6],[1+s*(5+beat*1.6),3+beat*1.4,3.4],[1+s*(7.4+beat*3.4),-6+beat*3.4,3]],[1.4,3,.8],s>0?"#7fc4e0":"#a8dcee",14,18,.4));
 for(const s of[-1,0,1])g.add(limb([[1,-3,1],[1+s*2.6,-10,1.4],[1+s*5.4+Math.cos(ph+s)*1.2,-15,1]],[.9,.8,.3],"#c2542c",8,10));g.add(ball([1,13,1],2.9,"#2a2a30"));g.add(ball([2,13.8,3.4],.9,"#ffffff"));return g}

/** A shrimp: its whiskers, legs and tail wave. */
function shrimpShape(ph:number):G{const g=new T.Group(),kick=Math.sin(ph);g.position.set(-4,-20,0);hook(g,4,17,-3,6.6,1.2);const tx=-1.6-kick*.6,ty=-9.6+kick*1.3;
 g.add(limb([[2,14,3],[7.6,9,3.4],[8.4,1,3.6],[5,-6+kick*.4,3.6],[tx,ty,3.2]],[3.2,4.9,4.7,3.7,2],(t)=>C((t*8%1)<.24?"#c9542e":"#f59a62"),26,60));
 for(const s of[-.5,.15,.8])g.add(ball([tx-4.8-Math.cos(s)*1.2,ty-1.2+s*(4.6+kick*.8),3],[4.4,1.6,1],"#e2632f",[0,0,-s*.75]));
 for(let i=0;i<5;i++){const t=i/4,x=4.6-t*1.2-Math.abs(t-.4)*2,y=8-t*13;g.add(limb([[x,y,5],[x-4.6,y-2.8+Math.sin(ph-i*1.1)*1.5,5]],[1,.5],"#ffc79a",8,8))}
 g.add(limb([[1,15,3.4],[-5,18.4,3.4]],[1.3,.4],"#e2632f",10,8));for(const s of[0,1]){const w=Math.sin(ph+s*.9);g.add(limb([[1,13.4,4],[-6,12-s*4+w*.5,4],[-13+w*.6,4-s*6+w,4],[-15+w*2,-3-s*5+w,4]],[.7,.65,.6,.4],"#ffc79a",8,24))}g.add(ball([1.4,13.2,6],1.5,"#14121a"));return g}

/** A gold spinner: the blade turns about its wire. */
function spinnerShape(ph:number):G{const g=new T.Group();g.scale.setScalar(.9);g.position.set(0,-18,0);g.add(ring([0,18.4,0],1.8,.8,STEEL));g.add(limb([[0,17,0],[0,-12,0]],[.9,.9],STEEL,10,8));g.add(ball([0,14.4,0],2.3,"#e2432f"));
 const q=new T.Group();q.rotation.y=ph;g.add(q);q.add(limb([[.8,11.6,1.6],[1.6,6,2.4],[2,0,2.4],[1.2,-7.4,1.8]],[1.2,5.2,6.6,1.6],(_,a)=>{const c=Math.cos(a);return C(c>.55?"#c98a1c":c>.1?"#f2bf3a":c>-.35?"#fff2b0":c>-.7?"#e8ad2c":"#b97a16")},40,50,.4));
 g.add(ball([0,-10,0],2.3,"#e2432f"));
 for(const s of[-1,1])g.add(limb([[0,-13,2],[0,-18,2],[s*1.7,-21.4,2],[s*4.6,-21,2],[s*5.3,-17.6,2]],[.95,.9,.95,.85,.4],STEEL,10,20));
 for(const[a,c]of[[-.5,"#e2432f"],[.5,"#e2432f"],[-.2,"#fff3d6"],[.2,"#f06a4a"]] as [number,string][])g.add(limb([[0,-11,3],[a*8,-17,3.4],[a*13+Math.sin(ph+a*3)*1.2,-23,3]],[1.3,2.1,.5],c,10,14));return g}

const shot=(gs:G[],ppl:number,l:number,r:number,t:number,b:number,line:number):Sheet=>{const w=Math.round((r-l)*ppl),h=Math.round((t-b)*ppl);
 return{ppl,cx:(l+r)/2,cy:(t+b)/2,frames:gs.map(g=>pixelate(bake(g).root,w,h,{l,r:l+w/ppl,t,b:t-h/ppl},[0,0,0],{line}))}};
const turns=(n:number,f:(a:number)=>G)=>Array.from({length:n},(_,i)=>f(i/n*Math.PI*2));
export const rod=(id:string):Sheet=>shot([rodShape(LOOK[id]!)],1.9,-5,121,6,-9,.9);
export const reel=(id:string):Sheet=>shot(turns(8,(a)=>reelShape(LOOK[id]!,-a)),1.9,-10,10,3,-18,.9);
const bait=(f:(a:number)=>G)=>():Sheet=>shot(turns(8,f),2.2,-26,20,3,-48,1.1);
export const worm=bait(wormShape),fly=bait(flyShape),shrimp=bait(shrimpShape),spinner=bait(spinnerShape);
