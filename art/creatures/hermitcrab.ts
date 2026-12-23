import {T,C,mix,ss,grid,ball,limb,N} from "../kit";
import type {V,Creature} from "../kit";
const tag=<O extends T.Object3D>(o:O,k:number)=>{o.position.z+=10*k;return o};
// one-piece eyeball: pale ring, dark pupil, highlight (no inner outlines)
const eyeball=(at:V,r:number,px:number)=>grid(48,48,(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI;return[at[0]+r*Math.sin(b)*Math.cos(a),at[1]+r*Math.sin(b)*Math.sin(a),at[2]+r*Math.cos(b)]},(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI,x=Math.sin(b)*Math.cos(a),y=Math.sin(b)*Math.sin(a);if(b>1.6)return C("#fff6e2");if(Math.hypot(x-px-.2,y-.3)<.24)return C("#ffffff");return Math.hypot(x-px,(y-.02)*.9)<.55?C("#17111c"):C("#fff6e2")});
const O="#dc9a6e",OD="#b06a44";
function hermit(){const g=new T.Group();
 // coiled shell: a tube winding round an axis, growing from the tip to the opening
 const turns=4.6,grow=.29,end=.55,sh=new T.Group();
 const at=(u:number)=>{const th=(u-1)*turns*Math.PI*2+end,k=Math.exp(grow*(u-1)*turns*Math.PI*2/2.6);return{th,k}};
 sh.add(grid(520,40,(u,v)=>{const{th,k}=at(u),b=v*Math.PI*2,r=.235*k,R=.165*k+Math.cos(b)*r;return[R*Math.sin(th),-.62*k+Math.sin(b)*r*1.12,R*Math.cos(th)]},(u,v)=>{const{th}=at(u),b=v*Math.PI*2;
  const q=Math.sin(b),wob=.12*Math.sin(th*5);let c=mix("#d9c9a0","#b39a68",ss(.1,-1,q));if(q>-.42+wob&&q<.12+wob)c=C("#8c7446");if(q<-.8)c=C("#9c8250");if(q>.86)c=C("#5c4a30");return c}));
 sh.position.set(.21,.27,0);sh.rotation.set(.1,0,.0);const w=new T.Group();w.add(sh);w.rotation.z=.95;w.scale.setScalar(.84);w.position.set(-.17,.04,-.03);g.add(w);
 // legs
 for(let i=0;i<3;i++){const x=.1+i*.1,z=.16+.03*(2-i);g.add(tag(limb([[x-.02,-.13,z],[x+.06+i*.02,-.15,z+.03],[x+.1+i*.035,-.25,z+.03],[x+.09+i*.045,-.38,z+.02]],[.04,.044,.036,.012],t=>t>.82?C("#8a4a30"):t>.42&&t<.56?C("#f3dcbc"):mix(O,OD,.15)),1+i))}
 // body, eyes
 g.add(limb([[.08,-.08,.1],[.22,-.05,.16],[.36,-.01,.18]],[.09,.1,.07],(t,a)=>mix(O,"#f4d8b4",ss(.2,-.8,Math.sin(a)))));
 for(const[s,x]of[[-1,.29],[1,.42]] as [number,number][]){g.add(tag(limb([[x-.04,.0,.2+s*.02],[x-.01,.09,.21+s*.02],[x+.01,.15,.21+s*.02]],[.024,.021,.022],O),4));
  g.add(tag(eyeball([x+.012,.2,.21+s*.02],.06,.25),4))}
 // big claw in front
 const K=new T.Group();K.position.set(.03,-.03,0);g.add(K);const fc=(t:number)=>t>.75?C("#fff0d0"):mix(O,"#e6ae84",t);
 K.add(tag(limb([[.24,-.08,.24],[.33,-.12,.27],[.38,-.09,.28]],[.036,.036,.034],O),5));
 K.add(tag(limb([[.37,-.09,.28],[.43,-.065,.28],[.475,-.04,.28]],[.045,.072,.058],O),5));
 K.add(tag(limb([[.47,-.07,.28],[.54,-.06,.28],[.585,-.01,.28]],[.042,.034,.01],fc),5));
 K.add(tag(limb([[.45,-.005,.29],[.485,.07,.29],[.555,.1,.29]],[.036,.033,.01],fc),6));
 return g}
export default {id:"hermitcrab",len:30,ppl:60,make:hermit,rot:[.08,-.12,0],line:3,move:(x,y,z,ph)=>{const p=pose(x,y,z,ph);return[p[0]*1.18,p[1]*1.18,p[2]*1.18]}} as Creature;
function pose(x:number,y:number,z:number,ph:number):V{const k=Math.round(z/10);z-=10*k;
 if(k===0)return[x,y+.008*Math.sin(ph),z];
 if(k<=3){const w=ss(-.13,-.3,y),p=ph+k*2.1;return[x+Math.cos(p)*.035*w,y+Math.max(0,Math.sin(p))*.05*w,z]}
 if(k===4){const w=ss(.0,.15,y);return[x+.018*Math.sin(ph)*w,y+.008*Math.sin(ph),z]}
 const a=.09*Math.sin(ph+.8),r=(hx:number,hy:number,q:number)=>{const c=Math.cos(q),s=Math.sin(q),X=x-hx,Y=y-hy;x=hx+X*c-Y*s;y=hy+X*s+Y*c};
 if(k===6)r(.45,-.02,.02+.2*Math.sin(ph));r(.26,-.08,a);return[x,y,z]}
