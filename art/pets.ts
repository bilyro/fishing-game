import {T,C,mix,ball,limb,solid,bake,pixelate} from "./kit";
import type {V,Sheet} from "./kit";
/* The animals that keep the fisherman company, in his own world units and at his
   pixel size, so they stand beside him true to life. Feet at y = 0, facing +x.
   Every pet has the same frames in the same order (see PET_FRAMES in src/pets.ts):
   0-3 breathe, 4 blink, 5-6 its little habit, 7 head tilted, 8-9 looking up,
   10-11 happy, 12 sad, 13-14 asleep. */

/** How one frame differs from sitting still. */
interface Pose { br?:number; shut?:boolean; up?:number; tilt?:number; low?:number; tail?:number; ear?:number; wing?:number; joy?:boolean; sleep?:boolean; }
const POSES:Pose[]=[
 {br:0},{br:.5},{br:1},{br:.5},{shut:true},{tail:1,ear:.5},{tail:2,ear:1},{tilt:1},
 {up:1,tail:.6},{up:1,br:1,tail:1.4},{joy:true,up:.6,tail:1,wing:1},{joy:true,up:.3,tail:2,wing:.35},
 {low:1},{sleep:true,shut:true,br:0},{sleep:true,shut:true,br:1}];

type G=T.Group;
/** An ellipsoid whose colour depends on where on it you are: `c` gets the point on a unit ball. */
function blob(at:V,r:V,c:(x:number,y:number,z:number)=>string|T.Color,rot:V=[0,0,0],id?:number):T.Mesh{
 const g=new T.SphereGeometry(1,48,36),p=g.attributes.position as T.BufferAttribute,k:number[]=[];
 for(let i=0;i<p.count;i++){const q=c(p.getX(i),p.getY(i),p.getZ(i)),o=typeof q==="string"?C(q):q;k.push(o.r,o.g,o.b)}
 g.setAttribute("color",new T.Float32BufferAttribute(k,3));
 const m=solid(g,"#ffffff",{vertexColors:true,roughness:.6});m.position.set(...at);m.scale.set(...r);m.rotation.set(...rot);if(id)m.userData.id=id;return m}
const same=<M extends T.Mesh>(m:M,id:number):M=>{m.userData.id=id;return m};
const group=(at:V,rot:V=[0,0,0])=>{const g=new T.Group();g.position.set(...at);g.rotation.set(...rot);return g};
/** A leaf-shaped ear or wing tip: a squashed cone. */
const cone=(at:V,r:number,h:number,c:string,rot:V,flat=.45)=>{const m=solid(new T.ConeGeometry(r,h,20),c,{roughness:.7});m.position.set(...at);m.rotation.set(...rot);m.scale.set(flat,1,1);return m};
/** An open eye with one glint, or a soft closed line. `n` points out of the face. */
function eye(h:G,at:V,r:number,shut:boolean,lid:string){const[,y,z]=at,s=Math.sign(z),x=at[0]-(s<0?.7:0);   // the far eye sits back, inside the outline
 if(shut){h.add(limb([[x-.1,y+.2,z-s*1.3],[x+.2,y-.5,z],[x-.5,y+.1,z+s*1.1]],[.45,.6,.45],lid,8,14));return}
 h.add(ball([x,y,z],[r*.9,r*1.15,r],"#140f12",[0,0,0],{roughness:.15}));
 h.add(ball([x+r*.75,y+r*.55,z+s*r*.15],r*.42,"#ffffff"))}

/* ------------------------------ GINGER CAT ------------------------------- */
const CAT={fur:"#e88a2e",dark:"#b95d17",pale:"#ffe2b0",pink:"#e8948a",chin:"#f2bd78",nose:"#c9606a"};
/** tabby bars, by how far along or round the body */
const bars=(v:number,gap:number)=>(((v/gap)%1)+1)%1<.34?CAT.dark:CAT.fur;

function catHead(p:Pose):G{const h=new T.Group(),low=p.low??0,shut=!!p.shut;
 h.add(blob([0,0,0],[7.3,6.6,7.3],(x,y,z)=>{const front=x>.35;if(front&&y<-.22)return y<-.62?CAT.chin:CAT.pale;
  if(y>.45&&Math.abs(Math.abs(z)-.3)<.11||y>.55&&Math.abs(z)<.08)return CAT.dark;if(x<.55&&y>-.35&&Math.abs(Math.abs(y-.05)-.22)<.07&&Math.abs(z)>.72)return CAT.dark;return CAT.fur},[0,0,0],910));
 for(const s of[-1,1]){h.add(same(blob([5.6,-2.3,s*1.9],[2.4,2,2.5],()=>CAT.pale),910));
  const flat=low*.9,tw=s>0?(p.ear??0)*.45:0,x=-1-low,y=5.8-low*1.6;
  const e=group([x,y,s*4.6],[s*(.3+flat*.7),0,.02+tw+flat*.8-(p.up??0)*.1]);
  e.add(cone([0,2.4,0],3.5,7,CAT.fur,[0,0,0],.6));e.add(cone([1.5,1.9,0],2.1,4.6,CAT.pink,[0,0,0],.45));h.add(e);
  eye(h,[6.35,.5,s*3],1.25,shut,"#7a3a10");
  if(low&&!shut)h.add(limb([[6.6,1.9,s*1.6],[7.1,1.6,s*3.1],[6.2,1.5,s*4.6]],[.7,.8,.6],CAT.fur,8,12))}
 h.add(ball([7.6,-1.2,0],[.9,.75,1.2],CAT.nose));
 return h}

function cat(p:Pose):G{const g=new T.Group(),br=p.br??0,low=p.low??0,tail=p.tail??0;
 const coat=(x:number,y:number,z:number)=>bars(x*1.0+y*.35,.52);
 if(p.sleep){ // curled up, chin on paws, tail round the front
  g.add(blob([-2.5,7+br*.35,0],[13.5,7.4+br*.45,10],(x,y,z)=>y<-.45?CAT.pale:bars(x+Math.abs(z)*.25,.4),[0,0,.04],911));
  for(const s of[-1,1])g.add(blob([10.5,1.8,s*3.3+1],[3.8,1.9,2.3],()=>CAT.pale));
  const h=catHead(p);h.position.set(8,9.6+br*.15,4);h.rotation.set(.14,-.75,-.14);g.add(h);
  g.add(limb([[-13,5,0],[-12,2.6,8],[-3,2.3,11],[6,2.2,10.5]],[3,2.7,2.5,2.3],(t)=>C(t>.86?CAT.pale:(t*6)%1<.35?CAT.dark:CAT.fur),24,40));return g}
 g.add(blob([-4.5,9,0],[9.6,9.4,8],coat,[0,0,.15],911));
 g.add(same(limb([[-4,9,0],[0,15,0],[3,21-low,0],[5,23-low*2,0]],[8.6,7.4+br*.45,6.2+br*.4,4.6],(t)=>C(bars(t*2.2,.5)),32,44),911));
 g.add(blob([6-low*.2,17-low*.8,.6],[3.6+br*.3,6.6,5],()=>CAT.pale,[0,0,-.36],911));
 for(const s of[-1,1]){
  g.add(blob([-3.8,7.2,s*5.3],[7.6,6.8,3.8],(x,y)=>bars(x*.8+y*.5,.55),[0,0,.3],911));
  g.add(limb([[-6,3,s*6.4],[1.5,1.8,s*6.8]],[2.4,2],CAT.fur,16,10));g.add(blob([2,1.8,s*6.8],[2.8,1.9,2.2],()=>CAT.pale));
  g.add(limb([[4,17-low,s*3.2],[6.2,9,s*3.4],[6.6,2.4,s*3.4]],[3,2.3,2.1],(t)=>C(t>.72?CAT.pale:bars(t*2,.5)),16,20));
  g.add(blob([7.6,1.6,s*3.5],[3,1.8,2.3],()=>CAT.pale))}
 const h=catHead(p),up=p.up??0;h.position.set(5.6+low*2.4,28.2+br*.3-low*5.2,0);
 h.rotation.set((p.tilt??0)*-.38,p.tilt?-.55:-.34,up*.5-low*.42);g.add(h);
 // the tail lies round the feet, lifts its tip for a flick, and stands up when pleased
 const col=(t:number)=>C(t>.86?CAT.pale:(t*6)%1<.35?CAT.dark:CAT.fur);
 if(p.joy)g.add(limb([[-10,5,0],[-15,12,1],[-13,22,1],[-13+tail*2.4,31,1]],[2.8,2.6,2.4,2.2],col,24,44));
 else g.add(limb([[-11,5,0],[-12,2.4,7],[-5,2.2,10.5],[2,2.3+tail*1.7,10.5],[3-tail*1.8,2.6+tail*4.6,10]],[2.8,2.6,2.4,2.3,2],col,24,44));
 return g}

/* ------------------------------ BROWN DOG -------------------------------- */
const DOG={fur:"#9a5b2c",dark:"#5e3418",pale:"#f6d599",tan:"#c98d52",collar:"#c9382f"};
function dogHead(p:Pose):G{const h=new T.Group(),low=p.low??0,shut=!!p.shut,up=p.up??0;
 h.add(blob([0,0,0],[7,6.6,6.8],(x,y,z)=>x>.45&&y<-.1||x>.6&&Math.abs(z)<.12?DOG.pale:DOG.fur,[0,0,0],920));
 // the muzzle
 h.add(same(limb([[3.5,-2,0],[8,-2.4,0],[10.6,-2.3,0]],[4,3.1,2.4],(t,a)=>C(Math.cos(a-Math.PI/2)<-.45?DOG.tan:DOG.pale),24,32),920));
 h.add(ball([12.6,-1.3,0],[1.9,1.6,2.1],"#1b1211",[0,0,0],{roughness:.25}));
 for(const s of[-1,1]){
  const flick=s>0?(p.ear??0):0,lift=up*.75+flick*.6-low*.55,joy=p.joy?.35:0;
  const e=group([-.6-low*.6,4.8,s*5],[s*(.35-lift*.15+low*.35),0,.1+low*.55]);
  // folded terrier ears: a short root, then a flap that falls forward unless pricked up
  e.add(limb([[0,0,0],[-.2,3+lift,s*.4]],[2.6,2.2],DOG.dark,12,8));
  const k=Math.min(1,Math.max(0,lift+joy));
  e.add(limb([[-.2,3+lift,s*.4],[1+1.6*(1-k),3.8+k*3.4,s*.9],[3.4-k*2.6,1.2+k*7,s*1.3]],[2.4,1.9,.7],DOG.dark,14,16,.55));h.add(e);
  eye(h,[6.45,.9,s*3.35],1.2,shut,"#3a2010");
  h.add(limb([[5.4,3.2+up*.5,s*2.1],[6,3.6+up*.5-low*.2,s*3.3],[4.8,3+up*.5-low*.9,s*4.8]],[.55,.75,.5],DOG.tan,8,10))}
 return h}

function dog(p:Pose):G{const g=new T.Group(),br=p.br??0,low=p.low??0,tail=p.tail??0;
 const collar=(at:V,tilt:number)=>{const m=solid(new T.TorusGeometry(5.4,1.15,10,40),DOG.collar);m.position.set(...at);m.rotation.set(Math.PI/2,tilt,0);g.add(m)};
 if(p.sleep){ // flat out, chin between the paws
  g.add(blob([-4,7.4+br*.35,0],[12.5,7.6+br*.5,8.4],(x,y)=>y<-.5?DOG.pale:x<-.1&&y>.5?DOG.dark:DOG.fur,[0,0,.05],921));
  for(const s of[-1,1]){g.add(blob([-6,4.5,s*6.6],[6.4,4.8,3.2],()=>DOG.fur,[0,0,.2],921));g.add(blob([0,1.8,s*7.4],[4,1.9,2.2],()=>DOG.pale));
   g.add(limb([[3,4,s*4],[12,2,s*4.4]],[2.9,2.3],DOG.fur,20,12));g.add(blob([12.8,1.9,s*4.4],[2.8,2,2.4],()=>DOG.pale))}
  const h=dogHead(p);h.position.set(6,9.4+br*.2,1.5);h.rotation.set(.1,-.42,-.3);g.add(h);
  g.add(limb([[-14,7,0],[-17,3,3],[-13,2,8]],[2.5,2.1,1.3],DOG.fur,16,20));return g}
 g.add(blob([-5,9,0],[9.4,9,7.6],(x,y)=>y>.55&&x<.3?DOG.dark:DOG.fur,[0,0,.2],921));
 g.add(same(limb([[-4.5,9,0],[0,16,0],[3,23-low,0],[4.6,27-low*2.2,0]],[8.2,8+br*.5,6+br*.3,4.6],(t,a)=>C(Math.cos(a-Math.PI/2)<-.55&&t<.8?DOG.dark:DOG.fur),32,44),921));
 g.add(blob([6.2-low*.3,18.6-low,.6],[3.8+br*.3,7,5.2],()=>DOG.pale,[0,0,-.34],921));
 for(const s of[-1,1]){
  g.add(blob([-4,7,s*5.4],[7.4,6.4,3.6],()=>DOG.fur,[0,0,.35],921));
  g.add(limb([[-6,3,s*6.6],[1,1.8,s*7]],[2.6,2.1],DOG.fur,16,10));g.add(blob([1.8,1.8,s*7],[3,1.9,2.3],()=>DOG.pale));
  g.add(limb([[3.8,19-low,s*3.5],[6.6,11,s*3.7],[7,2.4,s*3.7]],[3.2,2.5,2.2],(t)=>C(t>.55?DOG.pale:DOG.fur),16,20));
  g.add(blob([8.2,1.7,s*3.8],[3.1,1.9,2.4],()=>DOG.pale))}
 collar([4.4,25.6-low*2,0],.45+low*.4);g.add(ball([9.6-low*.3,22.4-low*3,2.4],1.5,"#ffd23e"));
 const h=dogHead(p),up=p.up??0;h.position.set(5.4+low*2,32+br*.3-low*6,0);
 h.rotation.set((p.tilt??0)*-.4,p.tilt?-.42:-.3,up*.36-low*.45);g.add(h);
 // the tail wags up and back; flat on the boards when he is sorry
 const a=low?-1:tail===1?.55:tail===2?-.35:p.joy?.4:.05,up2=low?2.5:1;
 g.add(limb(low?[[-11,6,0],[-15,2.4,2],[-17,2,7]]:[[-12,8,0],[-16,12+a*2,.5],[-15.6+a*5,19*up2+Math.abs(a)*-2,1]],[2.7,2.1,1.2],(t)=>C(t>.8?DOG.pale:DOG.fur),16,22));
 return g}

/* ------------------------------ WHITE DUCK ------------------------------- */
const DUCK={white:"#fbfaf4",shade:"#dfe2e4",bill:"#f5a11e",dark:"#d8770f",foot:"#ef8e1c"};
function duckHead(p:Pose):G{const h=new T.Group(),shut=!!p.shut,low=p.low??0;
 h.add(blob([0,0,0],[5.8,5.4,5.2],()=>DUCK.white,[0,0,0],930));
 h.add(blob([6.4,-1.1,0],[4.4,1.55,2.9],()=>DUCK.bill,[0,0,-.1]));h.add(blob([6,-2.3,0],[3.6,.9,2.3],()=>DUCK.dark,[0,0,-.14-(p.joy?.12:0)]));
 for(const s of[-1,1]){h.add(ball([8.4,-.3,s*1.1],.45,"#b4620c"));eye(h,[3.7,1.3,s*3.95],1.05,shut,"#4a4f66");
  if(low&&!shut)h.add(limb([[4.6,2.7,s*3],[4.2,2.6,s*4.4],[2.8,2.5,s*5]],[.7,.8,.6],DUCK.white,8,12))}
 return h}

function duck(p:Pose):G{const g=new T.Group(),br=p.br??0,low=p.low??0,wing=p.wing??0,tail=p.tail??0,sleep=!!p.sleep;
 const y=sleep?8:13;
 g.add(blob([-2.5,y+br*.25,0],[12,7.6+br*.4,8],(x,yy)=>yy<-.55?DUCK.shade:DUCK.white,[0,0,.1],931));
 // tail end, which waggles
 g.add(same(limb([[-10,y+1,0],[-14,y+3.4,(tail===1?1:tail===2?-1:0)*2.4],[-16.6,y+6.6+(tail?.8:0),(tail===1?1:tail===2?-1:0)*4]],[4.6,2.8,.7],DUCK.white,16,20,.8),931));
 for(const s of[-1,1]){const w=group([1,y+2.6+wing*1.6,s*6.6],[-s*wing*.7,s*wing*.15,-wing*.75]);
  w.add(blob([-5.4,-1,s*.6],[8.8,4.6,2.2],(x,yy)=>x<-.35&&yy<.1||yy<-.6?DUCK.shade:DUCK.white,[0,0,.14]));
  w.add(limb([[-7,-3.4,s*2],[-12,-1.4,s*1.6],[-15.4,1.6,s*.6]],[1.2,1,.4],DUCK.shade,10,14));g.add(w)}
 if(!sleep)for(const s of[-1,1]){const x=s>0?-1.8:1.6;g.add(limb([[x-1,8,s*3.4],[x,1.4,s*3.6]],[1.5,1.25],DUCK.foot,12,8));
  g.add(blob([x+2.4,.9,s*3.8],[4,1,2.6],()=>DUCK.foot));}
 else g.add(blob([4,1,4],[3.6,1,2.4],()=>DUCK.foot));
 if(sleep){ // settled on the boards, head drawn down onto its chest
  g.add(same(limb([[4,y+1,0],[8,y+4,0],[7.4,y+7,0]],[6,4.6,4],DUCK.white,24,24),930));
  const h=duckHead(p);h.position.set(7.6,y+9.4+br*.4,0);h.rotation.set(0,-.4,-.22);g.add(h);return g}
 const h=duckHead(p),up=p.up??0,hx=8.6+low*3.4-up*.6,hy=29+up*2.6+br*.3-low*8;
 g.add(same(limb([[4,13,0],[8.2+low,18-low,0],[6.6+low*2.4,23-low*3+up,0],[hx-.6,hy-1,0]],[6.2,3.9,3.3,3.5],DUCK.white,32,36),930));
 h.position.set(hx,hy,0);h.rotation.set((p.tilt??0)*-.5,p.tilt?-.6:-.3,up*.42-low*.55);g.add(h);return g}

/* ------------------------------- PENGUIN --------------------------------- */
const PEN={back:"#2b3550",deep:"#1d2438",white:"#f8f6ee",gold:"#f7c13c",beak:"#f08a1c",foot:"#ee8722"};
const FACING=.55;   // the belly is turned this far from +x toward the viewer
const front=(x:number,z:number)=>x*Math.cos(FACING)+z*Math.sin(FACING);
function penHead(p:Pose):G{const h=new T.Group(),shut=!!p.shut;
 h.add(blob([0,0,0],[7,6.8,6.8],(x,y,z)=>{const f=front(x,z),side=Math.abs(-x*Math.sin(FACING)+z*Math.cos(FACING));
  if(f>.3&&y<.42-Math.max(0,.3-side)*1.1&&y>-.9)return PEN.white;if(y<-.72&&f>-.2)return PEN.gold;return y>.6?PEN.deep:PEN.back},[0,0,0],940));
 h.add(limb([[5.4,-1.2,.6],[9,-1.8,.8],[11.6,-2.6,.9]],[2.1,1.35,.35],PEN.beak,16,12,.8));
 h.add(limb([[5.6,-2.7,.7],[8,-3,.8],[9.6,-3.1,.9]],[1,.65,.25],"#c96a10",10,10,.7));
 for(const s of[-1,1]){const a=FACING+s*.52,r=6.55,at:V=[Math.cos(a)*r,.8,Math.sin(a)*r*.98];
  if(shut)h.add(limb([[at[0]+Math.sin(a)*1.3,at[1]+.2,at[2]-Math.cos(a)*1.3],[at[0]+.35,at[1]-.6,at[2]+.3],[at[0]-Math.sin(a)*1.3,at[1]+.2,at[2]+Math.cos(a)*1.3]],[.45,.6,.45],"#4a4f66",8,14));
  else{h.add(ball(at,[1.05,1.35,1.05],"#140f12",[0,-a,0],{roughness:.15}));h.add(ball([at[0]*1.14,at[1]+.6,at[2]*1.14+.1],.5,"#ffffff"))}
  if(p.low&&!shut)h.add(limb([[Math.cos(a-.25)*7,2.4,Math.sin(a-.25)*7],[Math.cos(a)*7.2,2.1,Math.sin(a)*7.2],[Math.cos(a+.25)*7,1.6,Math.sin(a+.25)*7]],[.7,.8,.6],PEN.white,8,12))}
 return h}

function penguin(p:Pose):G{const g=new T.Group(),br=p.br??0,low=p.low??0,wing=p.wing??0,tail=p.tail??0;
 const skin=(x:number,y:number,z:number)=>{const f=front(x,z);return f>.34-Math.max(0,-y)*.12&&y<.8?PEN.white:PEN.back};
 const flipper=(at:V,s:number,rot:V)=>{const w=group(at,rot);w.add(limb([[0,0,0],[-.4,-6,s*1.6],[-1.2,-12.6,s*1.8]],[2.4,2.9,1],(t,a)=>C(PEN.deep),18,18,.45));g.add(w)};
 if(p.sleep){ // flat on its belly, chin down
  g.add(blob([-3.5,7.6+br*.4,0],[13,7.6+br*.45,9],(x,y,z)=>y<-.2+(z>0?.1:0)?PEN.white:PEN.back,[0,0,.08],941));
  g.add(limb([[-14,5,0],[-18.4,2.6,0]],[2.6,.5],PEN.deep,10,12));
  for(const s of[-1,1]){flipper([0,10+br*.3,s*8.2],s,[s*-.25,0,-1.25]);g.add(blob([-13,1.2,s*4],[3.6,1.2,2.4],()=>PEN.foot))}
  const h=penHead(p);h.position.set(7.6,8.4+br*.2,.8);h.rotation.set(0,-.12,-.16);g.add(h);return g}
 g.add(same(limb([[-1,6,0],[-.6,13,0],[0,21,0],[.8,27-low,0],[1.6,31-low*2,0]],[7.4,10.4+br*.35,9.2+br*.35,6.6,5.6],
   (t,a)=>{const f=front(Math.sin(a),-Math.cos(a));return C(t<.95&&front(Math.cos(a-Math.PI/2),Math.sin(a-Math.PI/2))>.36?PEN.white:PEN.back)},40,64),941));
 g.add(limb([[-7,7,0],[-12,2.6,0]],[3,.6],PEN.deep,10,12));
 for(const s of[-1,1]){const lift=s>0?wing+(tail===1?.3:tail===2?.55:0):wing+(tail===2?.2:0);
  flipper([-.6,24.5-low,s*8.2],s,[-s*(.12+lift*1.15-low*.06),0,-lift*.15-(tail?.05:0)]);
  const x=s>0?3:1.6;g.add(blob([x+1.6,1.3,s*4.4],[4.6,1.35,3],()=>PEN.foot));
  for(const d of[-1.7,0,1.7])g.add(ball([x+5.4-Math.abs(d)*.35,1,s*4.4+d],[1.5,.9,.85],PEN.foot))}
 const h=penHead(p),up=p.up??0;h.position.set(2+low*2,35.4+br*.3-low*4.6,0);
 h.rotation.set((p.tilt??0)*-.42,0,up*.34-low*.5);g.add(h);return g}

const MAKE:Record<string,(p:Pose)=>G>={cat,dog,duck,penguin};
/* The man's pixel size, so a pet's pixels match his. */
const PPL=118/85.7,W=64,H=76,view={l:-W/PPL/2,r:W/PPL/2,t:(H-4)/PPL,b:-4/PPL};
/* a touch under the sculpted size, to fit the boards between the tackle box and his seat */
const sized=(g:G)=>{const all=new T.Group();g.scale.setScalar(.9);all.add(g);return all};
export function draw(name:string):Sheet{const make=MAKE[name.slice(4)]!;
 return{ppl:PPL,cx:0,cy:(view.t+view.b)/2,frames:POSES.map(p=>pixelate(bake(sized(make(p))).root,W,H,view,[.07,-.5,0],{line:1.6}))}}
