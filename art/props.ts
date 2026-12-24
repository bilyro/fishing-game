import {T,N,ball,limb,lathe,solid,bake,pixelate} from "./kit";
import type {V,Sheet} from "./kit";
/* The things on the deck, in the fisherman's world units with their foot at
   y = 0, drawn at his pixel size so the two belong together. */
type G=T.Group;
const box=(g:G,s:V,at:V,c:string,rot:V=[0,0,0])=>{const m=solid(new T.BoxGeometry(...s),c);m.position.set(...at);m.rotation.set(...rot);g.add(m);return m};

/** A red box standing open: its lid leans back and a tray holds a few lures. */
function tacklebox():G{const g=new T.Group(),red="#d0432f",dark="#9c2c22",cream="#f1e6cc",steel="#d5dde2";
 box(g,[32,13,19],[0,6.5,0],red);box(g,[32.6,2.4,19.6],[0,1.2,0],dark);box(g,[32.6,1.6,19.6],[0,9.6,0],cream);
 for(const x of[-15.4,15.4])box(g,[2,13.4,19.8],[x,6.7,0],dark);
 const lid=new T.Group();lid.position.set(0,13,-9.5);lid.rotation.x=-.32;g.add(lid);
 box(lid,[32,13,3],[0,6.5,-1],red);box(lid,[27,9,1],[0,6.5,1],"#5b2420");box(lid,[32.6,2,4],[0,12.6,-1],cream);
 box(g,[29,1.4,16],[0,13.2,0],"#4a2320");for(const x of[-5,5.5])box(g,[.9,2.6,15],[x,14.4,0],cream);
 // the lures: a yellow plug, a red and white float, a silver spoon
 g.add(ball([-10,15.8,3],[4.6,2.4,2.4],"#ffc82e",[0,.2,.12]));g.add(ball([-13,16.4,3.6],.8,"#15121a"));
 g.add(ball([0,16.6,2],3.1,"#f7f3ea"));g.add(ball([0,18,2],[2.8,2,2.8],"#e2364a"));g.add(limb([[0,19,2],[0,23,2]],[.7,.6],"#ffd23e",8,6));
 g.add(ball([10.5,15.4,3],[4.4,1.6,2.6],steel,[0,-.5,.1]));g.add(limb([[13.6,15,5],[15,13.6,9.8],[14.4,11.4,10.2]],[.45,.45,.45],steel,6,8));
 box(g,[5,4,1.2],[0,9,10],"#ffd75e");return g}

/** A galvanised pail with water in it and its handle resting upright. */
function bucket():G{const g=new T.Group(),tin="#a9bcc8",band="#d9e6ee",shade="#7590a2";
 g.add(lathe([[0,0],[8.8,0],[9.2,1.4],[11.8,20],[10.8,20.6],[10.2,19]],tin));
 for(const[y,r]of[[2.2,9.4],[13.5,11]] as [number,number][])g.add(lathe([[r-.3,y-1],[r+.6,y-.8],[r+.8,y+.8],[r,y+1]],shade));
 g.add(lathe([[11.2,19.4],[12.6,20],[12.4,21.6],[11,21.4]],band));
 g.add(lathe([[0,17.6],[10.4,18]],"#2d6f9a"));g.add(ball([-3,18.2,3],[4,.3,1.4],"#9fd8f0",[0,.3,0]));
 for(const s of[-1,1])g.add(ball([s*11.6,18,0],[1.7,2.2,1.7],shade));
 g.add(limb(N(9,t=>[-Math.cos(t*Math.PI)*11.8,18+Math.sin(t*Math.PI)*13,-Math.sin(t*Math.PI)*3]),[.75,.75],"#5f7482",8,28));
 g.add(limb([[-4,30.6,-2.6],[4,30.6,-2.6]],[1.8,1.8],"#a8622f",10,8));return g}

/** The lantern hangs from the post's arm; `lit` gives the glass its own light. */
function lantern(lit:boolean):G{const g=new T.Group(),iron="#2f3a46";
 const glass=solid(new T.CylinderGeometry(6.4,5.2,11.5,12),lit?"#ffd36a":"#c9b886",lit?{emissive:"#ffd36a",emissiveIntensity:2}:{roughness:.15});g.add(glass);
 const flame=solid(new T.SphereGeometry(1,20,14),lit?"#fff6cf":"#e8d7a0",lit?{emissive:"#fff6cf",emissiveIntensity:2}:{});flame.scale.set(2.3,3.8,2.3);flame.position.set(0,-.6,5.6);g.add(flame);
 g.add(lathe([[0,11.6],[2,11.2],[3,9.4],[8.4,6.6],[8.6,5.4],[0,5.6]],iron));g.add(lathe([[0,-5.4],[6.2,-5.4],[6.6,-7.4],[3,-8.6],[0,-8.8]],iron));
 for(const a of[-1.15,.05,1.25,2.6,-2.4])g.add(limb([[Math.sin(a)*6.6,5.6,Math.cos(a)*6.6],[Math.sin(a)*5.5,-5.6,Math.cos(a)*5.5]],[.62,.62],iron,6,4));
 g.add(limb(N(9,t=>[Math.cos(t*Math.PI*2)*2.4,13+Math.sin(t*Math.PI*2)*2.4,0]),[.55,.55],iron,6,20));g.position.set(23,93,0);return g}

function lamp():G{const g=new T.Group(),wood="#6e4526",wood2="#523219",iron="#2f3a46";
 g.add(limb([[0,0,0],[.6,40,0],[-.4,80,0],[0,112,0]],[4.4,3.9,3.5,3.2],(t,a)=>new T.Color(Math.sin(a*3+t*9)>.55?wood2:wood),24,30));
 box(g,[12,5,12],[0,2.5,0],wood2);box(g,[8,3,8],[0,113,0],wood2);g.add(ball([0,116,0],3,wood));
 g.add(limb([[0,108,0],[13,110.5,0],[23,109.5,0]],[2,1.8,1.6],wood,12,16));g.add(limb([[1,92,0],[8,101,0],[18,109,0]],[1.2,1.2,1.2],wood2,10,14));
 for(const y of[14,88])g.add(lathe([[4,y-1.4],[5,y-1.2],[5,y+1.2],[4,y+1.4]],iron));
 g.add(lantern(false));return g}

/** A white ring with red quarters, a rope round it and a short hanger. */
function lifering():G{const g=new T.Group();
 for(let i=0;i<8;i++){const m=solid(new T.TorusGeometry(10,3.8,14,12,Math.PI/4),i%2?"#f4f0e6":"#e2463a");m.rotation.z=i*Math.PI/4+Math.PI/8;g.add(m)}
 g.add(limb(N(33,t=>{const a=t*Math.PI*2,r=13.6+Math.abs(Math.sin(a*2))*1.6;return[Math.cos(a)*r,Math.sin(a)*r,1.5]}),[.6,.6],"#d9b776",6,64));
 g.add(limb([[-2.5,19,0],[0,10.5,4],[2.5,19,0]],[.7,.7,.7],"#d9b776",6,12));return g}

const PPL=118/85.7;
function shot(g:G,l:number,r:number,t:number,b:number,rot:V):Sheet{const w=Math.round((r-l)*PPL),h=Math.round((t-b)*PPL),view={l,r,t,b};
 return{ppl:PPL,cx:(l+r)/2,cy:(t+b)/2,frames:[pixelate(bake(g).root,w,h,view,rot,{line:1.3})]}}

export function draw(name:string):Sheet{
 if(name==="prop_tacklebox")return shot(tacklebox(),-24,24,36,-8,[.28,-.42,0]);
 if(name==="prop_bucket")return shot(bucket(),-18,18,38,-8,[.28,-.35,0]);
 if(name==="prop_lifering")return shot(lifering(),-19,19,23,-19,[0,-.2,0]);
 const g=new T.Group();g.add(name==="prop_lamp"?lamp():lantern(true));
 return shot(g,-14,38,122,-6,[.06,-.3,0])}
