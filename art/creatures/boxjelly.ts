import {T,C,mix,ss,cr,grid,ball,limb,fin,N} from "../kit";
import type {V,Key,Creature} from "../kit";
const y0=.12,W=.215,Hh=.4,yaw=.5;
const flat=(m:T.Mesh,h=0)=>{const o=m.material as any;o.emissive=C("#d8ecff");o.emissiveIntensity=1.1;m.userData.halo=h;return m};
const turn=(x:number,y:number,z:number):V=>[x*Math.cos(yaw)+z*Math.sin(yaw),y,-x*Math.sin(yaw)+z*Math.cos(yaw)];
const sq=(q:number)=>Math.pow(Math.pow(Math.abs(Math.cos(q)),6)+Math.pow(Math.abs(Math.sin(q)),6),-1/6);
function make(){const g=new T.Group();
 const bell=grid(110,320,(u,w)=>{const t=u*Math.PI/2,q=w*Math.PI*2,d=Math.pow(Math.pow(Math.sin(t),4)+Math.pow(Math.cos(t),4),-.25),k=ss(.62,1,u)*Math.pow(Math.abs(Math.sin(2*q)),7),r=W*Math.sin(t)*d*sq(q)*(1+.2*k);return turn(r*Math.cos(q),y0+Hh*Math.cos(t)*d-.135*k,r*Math.sin(q))},(u,w)=>{const q=w*Math.PI*2,f=((q+Math.PI/4)%(Math.PI/2))/(Math.PI/2),e=Math.min(f,1-f);
  let c=mix("#e4f1fb","#a6cbe6",ss(.2,.9,u));const m=Math.abs(f-.5);if(u>.52&&u<.86&&m<.13)c=C("#f8fcff");if(e<.075&&u>.3)c=C("#f4faff");if(u>.93)c=C("#5c84a8");return c});bell.userData.alpha=.84;g.add(bell);
 // sense organs, one on each visible face
 for(const[x,z]of[[0,1],[-1,0],[1,0]] as [number,number][])g.add(ball(turn(x*W*1.02,y0+.085,z*W*1.02),.024,"#2a4058"));
 // tentacle clusters streaming from the drawn-out corners
 let n=0;for(const[sx,sz]of[[-1,-1],[1,-1],[1,1],[-1,1]] as [number,number][]){const e=turn(sx*W*1.05,y0-.135,sz*W*1.05);
  for(let i=0;i<4;i++){const o=(i-1.5)*.036,l=.42+.13*Math.abs(Math.sin(n*1.9+1));n++;const x=e[0]+o*.45,y=e[1]+.022;g.add(flat(limb([[x,y,e[2]+(i%2)*.02],[x+o*.5+.02*Math.sin(n),y-l*.33,e[2]],[x+o*.9-.024*Math.sin(n),y-l*.66,e[2]],[x+o*1.1+.02*Math.sin(n*2),y-l,e[2]]],[.0135,.0125,.0115],i%2?"#f6fbff":"#a6caea",8,44),2))}}
 return g}
const move=(x:number,y:number,z:number,ph:number):V=>{const w=ss(y0+Hh,y0,y),d=Math.max(0,y0-.08-y),s=1+w*.13/(1+d*3)*Math.sin(ph-d*4);return[x*s+.05*ss(0,.45,d)*Math.sin(ph-d*10),y-(y>y0?(y-y0)*.13*Math.sin(ph):0)-.02*Math.cos(ph)+d*.08*Math.sin(ph-1),z*s]};
export default {id:"boxjelly",len:46,make,move,rot:[.24,0,0],line:2,ppl:56} as Creature;
