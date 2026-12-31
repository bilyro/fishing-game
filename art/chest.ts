import {T,N,ball,limb,solid,bake,pixelate} from "./kit";
import type {V,Sheet} from "./kit";
/* The treasure chest, about one unit wide, with its foot at y = 0. */
const wood="#a8622f",wood2="#8a4a22",iron="#e2ab3a";
const slab=(g:T.Group,s:V,at:V,c:string,rot:V=[0,0,0])=>{const m=solid(new T.BoxGeometry(...s),c);m.position.set(...at);m.rotation.set(...rot);g.add(m)};
function lid(){const g=new T.Group();
 const m=solid(new T.CylinderGeometry(.3,.3,1,28,1,false,0,Math.PI),wood);m.rotation.z=Math.PI/2;m.scale.set(.85,1,1);g.add(m);
 for(const x of[-.4,.4])g.add(limb(N(9,t=>[x,Math.sin(t*Math.PI)*.265,Math.cos(t*Math.PI)*.31]),[.055,.055],iron,8,24));
 slab(g,[1.02,.05,.62],[0,.01,0],wood2);return g}
/** `k` 0 to 1 swings the lid up on its hinge; null is the chest shut. */
function make(k:number|null){const g=new T.Group(),open=k!==null,a=1.15*(k??0);
 slab(g,[1,.42,.6],[0,.21,0],wood);for(const y of[.14,.28])slab(g,[1.01,.018,.61],[0,y,0],wood2);
 for(const x of[-.4,.4])slab(g,[.1,.44,.63],[x,.215,0],iron);slab(g,[1.03,.05,.63],[0,.415,0],iron);
 const l=lid();l.position.set(0,.44+Math.sin(a)*.3,-.3+Math.cos(a)*.3);l.rotation.x=-a;g.add(l);
 if(open){for(let i=0;i<46;i++){const a=i*2.399,r=Math.sqrt(i/46);g.add(ball([Math.cos(a)*r*.42,.46+(1-r)*.16,Math.sin(a)*r*.22],[.062,.034,.062],i%3?"#ffcf3a":"#ffe98c",[Math.sin(i)*.7,0,Math.cos(i*2)*.7]))}
  g.add(ball([.2,.58,.12],.06,"#e2364a"));g.add(ball([-.22,.56,.14],.055,"#3aa0e8"))}
 slab(g,[.16,.18,.06],[0,open?.4-.07*Math.min(1,k!*3):.4,.32],"#ffd75e");slab(g,[.04,.08,.05],[0,open?.39-.07*Math.min(1,k!*3):.39,.34],"#43290a");
 return g}
const W=66,H=62,view={l:-.64,r:.64,t:1.12,b:-.08};
const LID=[.12,.3,.5,.7,.86,1.06,1];                  // it swings a little past, and settles
export const chest=(open:boolean):Sheet=>({ppl:W/(view.r-view.l),cx:0,cy:(view.t+view.b)/2,
 frames:(open?LID:[null]).map(k=>pixelate(bake(make(k)).root,W,H,view,[.3,-.35,0],{line:.02}))});
