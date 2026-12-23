import {T,C,mix,ss,cr,grid,ball,limb,fin,N} from "../kit";
import type {V,Key,Creature} from "../kit";
const y0=.1,Rx=.4,Ry=.34;
const flat=(m:T.Mesh)=>{const o=m.material as any;o.emissive=C("#ffffff");o.emissiveIntensity=1.1;m.userData.halo=0;return m};
function make(){const g=new T.Group();
 // fine rim tentacles
 const n=26;for(let i=0;i<n;i++){const q=(i+.5)/n*Math.PI*2,x=Math.cos(q)*Rx*.95,z=Math.sin(q)*Rx*.95,l=.2+.13*Math.abs(Math.sin(i*2.3));if(z<-.1)continue;g.add(flat(limb([[x,y0-.01,z],[x*1.03,y0-l*.5,z],[x*.98,y0-l,z]],[.0115,.0115,.0115],i%2?"#f4f5fa":"#c4cbdf",8,20)))}
 // frilly mouth arms
 for(const[i,x,z]of[[0,-.15,.0],[1,.15,.0],[2,-.055,.1],[3,.065,.12]] as V[])g.add(flat(grid(110,12,(u,v)=>{const w=(.075*(1-u*.5))*(1+.42*Math.sin(u*34+i*2+(v>.5?1.6:0)));return[x*(.6+.5*u)+.035*Math.sin(u*7+i*1.7)+(v-.5)*2*w,y0+.04-u*(.56-(i<2?.1:0)),z+.02*Math.cos(v*Math.PI*2)]},(u,v)=>{const e=Math.abs(v-.5)*2;return e>.5?C("#faf7fc"):mix("#b9a9d0","#d8cce6",u)})));
 // bell
 const bell=grid(70,160,(u,w)=>{const t=u*Math.PI/2,q=w*Math.PI*2,k=1+.035*Math.cos(q*16)*ss(.8,1,u);return[Rx*Math.sin(t)*Math.cos(q)*k,y0+Ry*Math.cos(t)-.02*Math.cos(q*16)*ss(.8,1,u),Rx*Math.sin(t)*Math.sin(q)*k]},(u,w)=>{let c=mix("#eef0f7","#bac5dc",ss(.1,.8,u));const r=.5+.5*Math.cos(w*Math.PI*2*16);c=mix(c,"#f6f8fc",ss(.75,.95,r)*ss(.66,.8,u));if(u>.9)c=C("#f0f3fa");return c});bell.userData.alpha=.84;g.add(bell);
 // four-leaf clover, seen through the top
 const on=(p:number,q:number,k=1.03):V=>{const Y=.27+q,e=(Y-y0)/Ry;return[p,Y,Math.sqrt(Math.max(.01,1-e*e-p*p/Rx/Rx))*Rx*k]};
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,cx=Math.cos(a)*.108,cy=Math.sin(a)*.09;const f=grid(8,30,(u,w)=>on(cx+Math.cos(w*6.2832)*.05*u,cy+Math.sin(w*6.2832)*.043*u,1.02),()=>C("#e6cfe4"));f.userData.alpha=.9;g.add(f);
  g.add(flat(limb(N(14,k=>{const w=a+Math.PI+.75+k*(Math.PI*2-1.5);return on(cx+Math.cos(w)*.057,cy+Math.sin(w)*.049,1.05)}),[.011,.013,.011],"#b07fb4",12,40)))}
 return g}
const move=(x:number,y:number,z:number,ph:number):V=>{const w=ss(y0+Ry,y0+.02,y),d=Math.max(0,y0-y),s=1+w*(.115/(1+d*2.5))*Math.sin(ph-d*5),up=(y-y0>0?(y-y0)*-.13*Math.sin(ph):0);
 return[x*s+.045*ss(0,.4,d)*Math.sin(ph-d*9),y+up-.025*Math.cos(ph)+d*.09*Math.sin(ph-1),z*s]};
export default {id:"jelly",len:50,make,move,rot:[.3,0,0],line:2,ppl:56} as Creature;
