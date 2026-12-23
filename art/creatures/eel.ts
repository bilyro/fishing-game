import {T,C,mix,ss,cr,grid,solid,ball,limb,fishBase,fin,line,N,BL} from "../kit";
import type {V,Creature,Move} from "../kit";
const LEN=1.22,X=(t:number)=>.5-LEN*t,G="#c8fbff";
const amp=(x:number)=>.022+.085*ss(.5,-.35,x),cy=(x:number,p:number)=>amp(x)*Math.sin(x*7.2+p);
/* sparks are modelled at z=10*k: each group k flashes in its own frames, otherwise it hides inside the body */
const wave:Move=(x,y,z,p)=>{const k=Math.round(z/10);if(k>0){z-=10*k;if(Math.sin(p+k*2.1)<-.1){y*=.05;z=0}}
 const s=(cy(x+.01,p)-cy(x-.01,p))/.02,n=Math.hypot(1,s);return[x-y*s/n,cy(x,p)+y/n,z+.03*Math.sin(x*7.2+p+1.3)]};
const eye=(g:T.Group,surf:(t:number,a:number)=>V,t:number,a:number,r:number,iris:string,f=.24)=>{for(const s of[-1,1]){const p=surf(t,a*s),z=(k:number)=>p[2]+s*r*k;
 g.add(ball([p[0],p[1],z(0)],[r,r,r*.5],iris),ball([p[0]+r*f,p[1],z(.42)],[r*.56,r*.6,r*.2],"#07090c"),ball([p[0]+r*(f+.28),p[1]+r*.34,z(.62)],[r*.24,r*.24,r*.1],"#ffffff"))}};
function make(){const g=new T.Group();
 const u=cr([[0,0],[.012,.026],[.05,.055],[.12,.075],[.25,.088],[.5,.083],[.75,.055],[.92,.024],[1,.006]]),d=cr([[0,0],[.012,.03],[.05,.056],[.12,.078],[.25,.092],[.5,.08],[.75,.046],[.92,.018],[1,.006]]),w=cr([[0,0],[.012,.035],[.05,.062],[.12,.074],[.25,.08],[.5,.072],[.75,.045],[1,.006]]);
 const surf=(t:number,a:number,k=1):V=>{const c=Math.cos(a);return[X(t),(c>0?u(t):d(t))*c*k,w(t)*Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.5)*k]};
 g.add(grid(420,160,(q,v)=>surf(Math.pow(q,1.4),v*Math.PI*2),(q,v)=>{const t=Math.pow(q,1.4),h=Math.cos(v*Math.PI*2);
  let c=mix("#dd7c44","#77706a",ss(-.75,-.2,h));c=mix(c,"#5c5652",ss(.3,.75,h));
  const e=t<.13?.8:.72-.5*Math.pow(.5+.5*Math.sin(t*46),1.5);return h>e?C("#3b3735"):c}));
 g.add(fin(N(12,i=>[X(.2+.78*i),-d(.2+.78*i)*.85,0]),N(14,i=>{const t=.19+.8*i;return[X(t)-.012,-d(Math.min(1,t))-.062*ss(0,.14,i)*(1-.97*ss(.6,1,i)),0]}),"#6a625e","#9a918a",{rays:34,rim:"#2b2624"}));
 for(const s of[-1,1]){const p=surf(.17,s*1.85);g.add(fin([[p[0],p[1]+.02,p[2]*.95],[p[0]-.005,p[1]-.025,p[2]*.95]],[[p[0]-.02,p[1]+.028,p[2]+s*.02],[p[0]-.075,p[1]+.018,p[2]+s*.05],[p[0]-.11,p[1]-.02,p[2]+s*.05],[p[0]-.07,p[1]-.05,p[2]+s*.045],[p[0]-.012,p[1]-.035,p[2]+s*.02]],"#5f5854","#968d86",{rays:5}));
  g.add(line(N(7,i=>surf(.008+.075*i,s*(1.75+.25*Math.sin(i*3)),1.04)),.008,"#2b2220"));
  for(let i=0;i<9;i++)g.add(ball(surf(.24+.072*i,s*1.62,.98),[.015-.0006*i,.015-.0006*i,.008],G,[0,0,0],{emissive:G,emissiveIntensity:1.2}))}
 const zig=(k:number,t:number,up:number)=>{const y0=up>0?u(t)*.8:-d(t)*.8-.05,P:V[]=[[X(t),y0,0],[X(t)-.045,y0+up*.07,0],[X(t)+.02,y0+up*.085,0],[X(t)-.035,y0+up*.17,0]];
  for(let i=0;i<3;i++)g.add(limb([P[i]!,P[i+1]!].map(p=>[p[0],p[1],p[2]+10*k] as V),[.0105,.0095],G,8,4));};
 zig(1,.27,1);zig(2,.5,1);zig(3,.72,1);
 g.traverse((o:any)=>{if(o.isMesh&&o.position.z===0&&o.geometry.attributes.position.getZ(0)>5){o.material.emissive=C(G);o.material.emissiveIntensity=1.2;o.userData.halo=2}});
 eye(g,surf,.075,1.0,.03,"#ffffff");return g}
export default {id:"eel",len:84,make,move:wave} as Creature;
