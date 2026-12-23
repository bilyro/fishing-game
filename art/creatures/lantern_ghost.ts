import {T,C,mix,ss,cr,grid,solid,ball,limb,fishBase,fin,line,N,BL} from "../kit";
import type {V,Creature,Move} from "../kit";
import {swim} from "../kit";
const x=(t:number)=>.5-BL*t,G="#e4ffd0";
const eye=(g:T.Group,surf:(t:number,a:number)=>V,t:number,a:number,r:number,iris:string,f=.24)=>{for(const s of[-1,1]){const p=surf(t,a*s),z=(k:number)=>p[2]+s*r*k;
 g.add(ball([p[0],p[1],z(0)],[r,r,r*.5],iris),ball([p[0]+r*f,p[1],z(.42)],[r*.56,r*.6,r*.2],"#07090c"),ball([p[0]+r*(f+.28),p[1]+r*.34,z(.62)],[r*.24,r*.24,r*.1],"#ffffff"))}};
function make(){const g=new T.Group();
 const al=(o:any,v:number)=>{o.traverse((m:any)=>{if(m.isMesh)m.userData.alpha=v});return o};
 const UP=[[0,.03],[.02,.07],[.08,.115],[.2,.145],[.36,.14],[.6,.09],[.85,.042],[1,.036]] as [number,number][],DN=[[0,.03],[.02,.06],[.08,.1],[.2,.135],[.36,.135],[.6,.08],[.85,.04],[1,.034]] as [number,number][],u=cr(UP),d=cr(DN);
 const {surf}=fishBase({up:UP,dn:DN,sd:[[0,.02],[.02,.045],[.08,.075],[.2,.09],[.36,.082],[.6,.05],[.85,.022],[1,.01]],
  col:(t,h)=>{const X=BL*t,y=h>0?h*u(t):h*d(t);let c=mix("#dcfff6","#46f5e2",ss(-.8,.0,h));c=mix(c,"#179a9c",ss(.35,.95,h));
   if(t>.27){if(t>.44&&Math.abs(y-.012)<.0135)return C("#f0fffa");const q=((X+Math.abs(y)*.55)/.062)%1;if(q<.34&&Math.abs(h)<.72&&t<.86)return C("#a4fff0")}return c}},g);
 al(g,.86);
 const f1="#35d3cc",f2="#b8fff4",F=(b:V[],e:V[],r:number)=>g.add(al(fin(b,e,f1,f2,{rays:r,sc:.2}),.72));
 F(N(4,i=>[x(.36+.24*i),u(.36+.24*i)*.9,0]),[[x(.35),u(.35),0],[x(.42),u(.42)+.1,0],[x(.55),u(.55)+.15,0],[x(.86),u(.6)+.15,0],[x(.68),u(.6)+.06,0],[x(.64),u(.64),0]],9);
 F(N(4,i=>[x(.56+.24*i),-d(.56+.24*i)*.9,0]),[[x(.55),-d(.55),0],[x(.64),-d(.64)-.1,0],[x(.98),-d(.8)-.17,0],[x(.82),-d(.8)-.05,0],[x(.84),-d(.84),0]],9);
 F([[x(.96),.036,0],[x(.98),0,0],[x(.96),-.034,0]],[[x(.99),.045,0],[x(1.14),.14,0],[x(1.36),.2,0],[x(1.2),.06,0],[x(1.12),0,0],[x(1.2),-.06,0],[x(1.36),-.2,0],[x(1.14),-.14,0],[x(.99),-.043,0]],16);
 for(const s of[-1,1]){const p=surf(.36,s*1.62);F([[p[0],p[1]+.02,p[2]*.95],[p[0]-.01,p[1]-.03,p[2]*.95]],[[p[0]-.04,p[1]+.03,p[2]+s*.03],[p[0]-.14,p[1]+.035,p[2]+s*.08],[p[0]-.24,p[1]+.02,p[2]+s*.09],[p[0]-.1,p[1]-.025,p[2]+s*.05]],6);
  for(let i=0;i<8;i++){const b=ball(surf(.13+.1*i,s*(2.12-.03*i),1.07),.021-.0009*i,G,[0,0,0],{emissive:"#7dffe0",emissiveIntensity:1.2});b.userData.halo=3;g.add(b)}
  g.add(line(N(7,i=>surf(.012+.15*i,s*(1.95+.12*i),1.03)),.011,"#0b4f55"))}
 eye(g,surf,.14,1.12,.066,"#fdfff0",.12);return g}
export default {id:"lantern_ghost",len:70,make,move:(x,y,z,p)=>swim(.3,.25,3.4)(x,y,z*.75,p)} as Creature;
