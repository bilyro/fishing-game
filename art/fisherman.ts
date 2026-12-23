import {T,C,ball,limb,lathe,solid,bake,pixelate} from "./kit";
import type {V,Sheet} from "./kit";
/* The fisherman, sitting on his tackle box, in world units with his boots at
   y = 0. He is two pictures that share one origin: `seat` (box and legs) stays
   put while `fisherman` (everything above the hips) breathes, and leans back in
   a fight. His hands are empty: the game draws the rod through (32.5, 57.5). */
type G=T.Group;type Cloth=string|((t:number,a:number)=>T.Color);
const SKIN="#e6ae84",SHADE="#ad7150",CHEEK="#de9070",EYE="#15121a",HR=14;
const box=(at:V,s:V,c:string,rot:V=[0,0,0])=>{const m=solid(new T.BoxGeometry(...s),c);m.position.set(...at);m.rotation.set(...rot);return m};
const dome=(at:V,r:V,c:string,part=.5,tilt=.1)=>{const m=solid(new T.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI*part),c);m.scale.set(...r);m.position.set(...at);m.rotation.z=tilt;return m};
const band=(c:string,at:V,sc:V,h:number,tilt=.1,out=1.05)=>lathe([[.97,-h],[out,-h*.9],[out,h*.9],[.97,h]],c,at,[0,0,tilt],sc);
const visor=(at:V,s:V,c:string,tilt:number)=>{const m=solid(new T.CylinderGeometry(1,1,1,40,1,false,0,Math.PI),c);m.scale.set(...s);m.position.set(...at);m.rotation.z=tilt;return m};
const plaid=(a:string,b:string,c:string,n:number,m:number)=>(t:number,q:number)=>{const x=(t*n)%1<.26,y=(((q/(Math.PI*2))*m)%1+1)%1<.24;return C(x&&y?c:x||y?b:a)};
const lure=(g:G,at:V,c:string)=>{g.add(ball(at,[2.1,1.1,1],c,[0,0,.5]));g.add(limb([[at[0]-1.6,at[1]-1.2,at[2]+.6],[at[0]-2.4,at[1]-2.6,at[2]+.8]],[.45,.45],"#dfe6ea",6,5))};

/** cloth, its shaded side, cuffs, buttons and trim. The shirt has rolled sleeves and braces instead. */
interface Coat{a:Cloth;b:Cloth;cuff:string;trim:string;btn:string;shirt?:boolean}
const COAT:Record<string,Coat>={
 check:{a:plaid("#4f8acb","#386ba6","#274f80",9,10),b:plaid("#3d72ad","#2d5a8f","#21456f",8,7),cuff:"#8fb9e6",trim:"#6fa3dc",btn:"#e6c35a",shirt:true},
 green:{a:"#4f9d4c",b:"#34743b",cuff:"#ffe2a0",trim:"#2f6a37",btn:"#ffe2a0"},
 orange:{a:"#ef8a24",b:"#c9631a",cuff:"#ffe2a0",trim:"#c05c17",btn:"#ffe2a0"},
 red:{a:"#d8392f",b:"#a3231f",cuff:"#f4f0e6",trim:"#9c221e",btn:"#ffd23e"},
 royal:{a:"#7d45b8",b:"#56298a",cuff:"#ffd23e",trim:"#ffd23e",btn:"#ffd23e"}};

/** each is built round a head of radius `r` centred on the origin, facing +x */
const HAT:Record<string,(h:G,r:number)=>void>={
 straw(h,r){h.add(lathe([[0,1.5],[r*1.05,1.6],[r*1.5,.2],[r*1.8,-1.4],[r*1.8,-2.6],[r*1.4,-1.2],[0,-.4]],"#e9c46a",[-r*.1,r*.62,0],[0,0,.1]));
  for(const q of[1.25,1.5,1.7])h.add(lathe([[r*q-.4,(1.5-q)*7+1],[r*q+.4,(1.5-q)*7+1],[r*q+.4,(1.5-q)*7],[r*q-.4,(1.5-q)*7]],"#cda24a",[-r*.1,r*.62,0],[0,0,.1]));
  h.add(dome([-r*.1,r*.65,0],[r,r*.98,r*.97],"#f2d68a"));for(const y of[1.12,1.32]){const k=Math.sqrt(1-((y-.65)/.98)**2);h.add(band("#d8b45c",[-r*.13,r*y,0],[r*k,1,r*.97*k],.5,.1,1.02))}
  h.add(band("#3c6b4f",[-r*.12,r*.86,0],[r*.98,1,r*.95],2));h.add(limb([[r*.1,r*.8,r*.95],[-r*.15,r*1.2,r],[-r*.5,r*1.62,r*.95]],[.8,2.1,.5],"#e2574c",12,16,.5));lure(h,[r*.62,r*.92,r*.76],"#ffd34a")},
 cap(h,r){h.add(dome([0,r*.56,0],[r*1.1,r*.94,r*1.06],"#d3352c",.5,.08));h.add(band("#a82420",[0,r*.58,0],[r*1.07,1,r*1.03],1.3,.08));h.add(visor([r*.74,r*.6,0],[r*.92,1.7,r*1.02],"#a82420",-.06));
  for(const q of[.55,1.6,2.6])h.add(limb([[Math.cos(q)*r*1.09,r*.68,Math.sin(q)*r*1.05],[Math.cos(q)*r*.78,r*1.22,Math.sin(q)*r*.75],[0,r*1.5,0]],[.45,.45,.45],"#b02a23",6,14));h.add(ball([0,r*1.5,0],1.6,"#a82420"));
  for(const[q,w]of[[.1,2.2],[-.22,1.5]] as [number,number][])h.add(limb([[r*1.02,r*(.98+q),-r*.3],[r*.98,r*(.98+q),r*.42],[r*.62,r*(.98+q),r*.86]],[w*.5,w*.5,w*.4],"#ffd98a",8,14))},
 wool(h,r){h.add(dome([-r*.08,r*.52,0],[r*1.09,r*1.1,r*1.05],"#23657a"));h.add(band("#f4f0e6",[-r*.13,r*1.12,0],[r*.93,1,r*.9],1.7));
  for(let i=0;i<30;i++){const q=i/30*Math.PI*2,x=Math.cos(q),z=Math.sin(q);h.add(limb([[-r*.08+x*r*1.1,r*.54+x*1.4,z*r*1.06],[-r*.08+x*r*1.08,r*.8+x*1.4,z*r*1.04]],[r*.115,r*.115],i%2?"#3d93a6":"#2c7889",8,6))}
  h.add(ball([-r*.24,r*1.74,0],4,"#f7f3ea"))},
 captain(h,r){h.add(dome([-r*.08,r*1.2,0],[r*1.2,r*.58,r*1.14],"#fbf9f2",.55));h.add(band("#1c2b4a",[-r*.08,r*.9,0],[r*1.01,1,r*.97],3.4));h.add(band("#ffd23e",[-r*.08,r*.66,0],[r*1.03,1,r*.98],.8));
  h.add(visor([r*.84,r*.6,0],[r*.76,1.8,r*.66],"#121a2e",-.2));h.add(ball([r*1.0,r*1.02,r*.3],[1.8,3.2,3.2],"#ffd23e",[0,-.3,0]))},
 crown(h,r){h.add(dome([-r*.08,r*.75,0],[r*.92,r*.7,r*.88],"#b3243a"));const gold=band("#f5b81e",[-r*.08,r*.86,0],[r*1.02,1,r*.98],4);gold.userData.id=901;h.add(gold);h.add(band("#ffe07a",[-r*.08,r*.62,0],[r*1.05,1,r*1.01],1.1));
  const n=7;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.2,x=-r*.08+Math.cos(a)*r*1.05,z=Math.sin(a)*r*1.01,y=r*.86+Math.cos(a)*1.4;const c=solid(new T.ConeGeometry(6.8,9.5,4),"#f5b81e");c.userData.id=901;c.position.set(x-.5,y+6,z);h.add(c);h.add(ball([x-.8,y+10.6,z],1.7,"#fff0b0"));h.add(ball([x*1.05+.4,y,z*1.06],2,i%2?"#e2364a":"#3aa0e8"))}}
};

function head(hat:string,blink:boolean):G{const h=new T.Group(),r=HR,beard="#cfcac0",dark="#a6a096";
 const face=ball([0,0,0],[r,r*1.05,r*.96],SKIN),n=face.geometry.attributes.normal as T.BufferAttribute;for(let i=0;i<n.count;i++)if(n.getY(i)<-.12)n.setY(i,-.12);   // no shadow under the cheeks
 const same=(m:T.Mesh)=>{m.userData.id=900;h.add(m)};same(face);
 for(const z of[-1,1]){h.add(ball([-r*.08,-r*.06,z*r*.94],[r*.18,r*.26,r*.13],SKIN));h.add(ball([-r*.05,-r*.06,z*r*1.04],[r*.09,r*.15,r*.06],CHEEK));
  if(blink){same(ball([r*.83,r*.05,z*r*.41],[r*.15,r*.19,r*.2],SKIN));h.add(limb([[r*.97,-r*.04,z*r*.22],[r*.96,-r*.1,z*r*.42],[r*.8,-r*.03,z*r*.62]],[r*.045,r*.055,r*.045],"#7a4a34",10,14))}
  else{h.add(ball([r*.83,r*.05,z*r*.41],[r*.15,r*.21,r*.2],"#fffdf6"));h.add(ball([r*.955,r*.03,z<0?-r*.45:r*.35],[r*.07,r*.15,r*.125],"#5a7d3a"));h.add(ball([r,r*.03,z<0?-r*.445:r*.34],[r*.05,r*.095,r*.08],EYE));h.add(ball([r*1.03,r*.1,z<0?-r*.38:r*.41],[r*.03,r*.05,r*.05],"#ffffff"));
   h.add(limb([[r*.96,r*.2,z*r*.2],[r*.95,r*.29,z*r*.42],[r*.78,r*.19,z*r*.64]],[r*.045,r*.055,r*.045],SHADE,10,14))}
  h.add(limb([[r*.9,-r*.2,z*r*.32],[r*.86,-r*.24,z*r*.46],[r*.74,-r*.18,z*r*.62]],[r*.03,r*.04,r*.03],SHADE,8,10));
  h.add(limb([[r*.95,r*.42,z*r*.17],[r*.9,r*.5,z*r*.42],[r*.72,r*.41,z*r*.66]],[r*.09,r*.11,r*.054],"#d6d1c7",12,12));same(ball([r*.76,-r*.32,z*r*.54],[r*.13,r*.13,r*.19],CHEEK))}
 h.add(limb([[r*.94,r*.12,0],[r*1.02,-r*.1,0]],[r*.115,r*.17],SKIN,16,8));h.add(ball([r*1.02,-r*.14,0],[r*.21,r*.17,r*.19],"#d98463"));
 // hair
 const q=r*.97,hair="#c4bfb5";h.add(ball([-q*.2,q*.14,0],[q*1.02,q*1.05,q*1.03],hair));h.add(limb([[q*.16,q*.3,q*.96],[q*.18,-q*.05,q*.95],[q*.14,-q*.28,q*.9]],[q*.13,q*.11,q*.04],hair));
 for(const x of[-.35,-.62])h.add(limb([[x*q,q*.3,q],[x*q*1.1,-q*.1,q*.98],[x*q*1.05,-q*.5,q*.78]],[q*.03,q*.045,q*.03],"#9c968c",8,12));
 // beard, its strands, mouth and moustache
 for(const z of[-1,1])h.add(limb([[-r*.02,r*.12,z*r*.9],[r*.2,-r*.5,z*r*.84],[r*.6,-r*.9,z*r*.4]],[r*.18,r*.34,r*.34],beard));h.add(ball([r*.5,-r*.816,0],[r*.52,r*.4,r*.62],beard));
 for(const[x,z,a]of[[.98,.12,.62],[.9,.36,.7],[.66,.62,.6],[.36,.84,.35]] as V[]){const y=-r*a,L=r*.386;h.add(limb([[x*r,y,z*r],[x*r,y-L*.55,z*r*.86],[x*r*.92,y-L,z*r*.62]],[r*.035,r*.05,r*.03],dark,8,12))}
 h.add(limb([[r*.98,-r*.55,-r*.12],[r,-r*.57,r*.14]],[r*.05,r*.05],"#9a4a40",8,6));
 for(const z of[-1,1])h.add(limb([[r*1.08,-r*.28,z*r*.04],[r*1.03,-r*.4,z*r*.32],[r*.74,-r*.5,z*r*.7]],[r*.13,r*.16,r*.06],"#e6e2d9",14,14));
 HAT[hat]!(h,r);return h}

/** `down` is how far his chest has sunk while breathing; his hands stay on the rod. */
function top(hat:string,look:string,down=0,blink=false):G{const g=new T.Group(),b=new T.Group(),k=COAT[look]!,s=1.08,u=down;g.add(b);b.position.y=-down;
 b.add(limb([[-1,29,0],[1,40,0],[-1,60,0],[-1,67,0]],[11,13.4,10.4,6.2],k.a,64,60,s));
 if(k.shirt){
  b.add(limb([[-1,62,s*10.5],[3,52+u,s*13],[10,50.4+u,s*11.4]],[5.8,5.4,5],k.a,48,48));b.add(limb([[9,50.3+u,s*11.6],[25,51+u,6.4]],[3.9,3.4],SKIN));b.add(limb([[10.5,50.4+u,s*11.2],[13,50.5+u,s*10.3]],[5.4,5.3],k.cuff,24,4));
  b.add(limb([[-1,62,-s*10.5],[10,55+u,-14.4],[17,54.8+u,-12.6]],[5.8,5.3,4.8],k.b,48,48));b.add(limb([[15,54.7+u,-13.2],[33,58.3+u,-2.8]],[3.8,3.4],SKIN));b.add(limb([[16.6,54.8+u,-12.8],[19,55.2+u,-11.6]],[5.1,5],k.cuff,24,4));
  for(const z of[-1,1]){b.add(limb([[12,40,z*7.6],[11.4,52,z*8.6],[5,64.5,z*8.4],[-7,65.5,z*7]],[1.5,1.6,1.6,1.5],"#c2452f",10,18));b.add(box([12.6,42,z*7.6],[1.8,3.4,3.6],k.btn,[0,-.5*z,0]))}
  b.add(limb([[3,66.6,8],[8.4,64,5.4],[9.6,61,1]],[1.7,2.3,1.2],k.trim,12,10));
 }else{
  b.add(lathe([[13.2,0],[14.8,.4],[14.6,8],[13.2,13]],k.b as string,[-1,30,0],[0,0,0],[1,1,s]));b.add(lathe([[14.6,-1.2],[15.7,-1],[15.7,1],[14.6,1.2]],k.trim,[-1,32,0],[0,0,0],[1,1,s]));
  b.add(limb([[-1,62,s*10.5],[4,51+u,s*13.5],[24,51+u,7]],[6,5.6,4.4],k.a,48,48));b.add(limb([[-1,62,-s*10.5],[14,54+u,-14],[32,58+u,-3]],[6,5.4,4.3],k.b,48,48));
  b.add(limb([[21.4,51+u,7.6],[25,51.2+u,6.2]],[5.1,5.1],k.cuff,20,4));b.add(limb([[29.6,57.3+u,-4.6],[32,58+u,-3.4]],[4.8,4.8],k.cuff,20,4));
  b.add(limb([[13.6,34,2],[14.2,43,2],[12.4,52,2],[10,62,2]],[.8,.8,.8,.8],k.trim,8,20));for(const[x,y]of[[14.8,37],[14.6,44],[12.2,57]] as [number,number][])b.add(ball([x,y,5],1.3,k.btn));
  b.add(limb([[-8,67.4,-8.6],[-11,63.6,0],[-8,67.4,8.6]],[3.8,4.6,3.8],k.b));b.add(limb([[-7,67,9],[4,65.6,8],[10,61.6,3]],[2.6,2.9,1.6],k.trim,14,14));
 }
 for(const[x,y,z]of[[28.8,51.9,4.6],[36,58.6,-1.4]] as V[]){b.add(ball([x,y+u,z],[4.3,4,4],SKIN));b.add(limb([[x-1.8,y+2.6+u,z+2.4],[x+2.2,y+3+u,z+2.2]],[1.5,1.3],SKIN,10,6));for(const d of[-1.4,1.2])b.add(limb([[x+1.6,y+d-.4+u,z+3.6],[x+4,y+d+u,z+1.6]],[.42,.42],SHADE,6,5))}
 b.add(limb([[0,64,0],[1,74,0]],[5,4.6],SHADE));
 const h=head(hat,blink);h.position.set(1.5,83,0);h.rotation.y=-.36;b.add(h);return g}

function legs():G{const b=new T.Group(),W=6.2,boot="#5a402e",sole="#291b12",lace="#d9b776",wood="#74451f";
 for(const s of[-1,1]){const z=s*7.13,x=17;b.add(limb([[-5,31,s*6.2],[9,32,z],[x,27,z],[x,12,z]],[8,W+.6,W,W-.6],"#94744c"));
  b.add(limb([[x,15.5,z],[x,6,z]],[W+.7,W+.2],boot));b.add(ball([x+3.4,4.2,z],[9.2,4.6,5.6],boot));b.add(ball([x+3.4,1.5,z],[9.9,1.9,6.1],sole));b.add(box([x-3.6,1,z],[6,3,7],sole));
  b.add(lathe([[W+.4,-1.5],[W+1.9,-1.4],[W+1.9,1.4],[W+.4,1.5]],"#b08e62",[x,18.9,z]));
  b.add(limb([[x+5.6,9.6,z-4],[x+6.6,10,z],[x+5.6,9.6,z+4.2]],[.9,1,.9],lace,8,10));b.add(limb([[x+4.8,12.8,z-4],[x+5.4,13,z],[x+4.6,12.8,z+4.4]],[.8,.9,.8],lace,8,10))}
 b.add(box([18.6,29.6,9.4],[6,6,6],"#5f7fa3",[.1,-.5,-.7]));b.add(limb([[13,32,12.8],[17,33.8,12.8]],[.45,.45],"#efe3c0",6,6));
 b.add(box([-5,11,0],[27,22,25],"#b06f3f"));for(const y of[4,11,18])b.add(box([-5,y,0],[27.6,.9,25.6],wood));for(const x of[-16.5,6.5]){b.add(box([x,11,12.6],[3,22.4,1.6],"#8a5530"));for(const y of[3,19])b.add(ball([x,y,13.6],.9,"#d8c9a0"))}
 b.add(box([-5,23,0],[29,3,27],"#935a34"));b.add(box([-5,19.4,13.4],[4.4,5,1.6],"#e6c35a"));b.add(ball([-5,18.6,14.3],.9,"#4a3a1a"));return b}

const W=118,H=172,view={l:-34,r:51.7,t:123.2,b:-1.72};
const shot=(gs:G[]):Sheet=>({ppl:W/(view.r-view.l),cx:(view.l+view.r)/2,cy:(view.t+view.b)/2,frames:gs.map(g=>pixelate(bake(g).root,W,H,view,[.06,-.55,0],{line:1.3}))});
/** frames 0-3 breathe, frame 4 blinks */
export const fisherman=(hat:string,look:string):Sheet=>shot([[0],[.4],[.8],[.4],[0,1]].map(([down,shut])=>top(hat,look,down,!!shut)));
export const seat=():Sheet=>shot([legs()]);
