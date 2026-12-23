import {T,C,cr,mix,ss,ball,fishBase,fin,N} from "../kit";
import type {V,Key,Creature} from "../kit";
type P=[number,number];
/** crisp disc for eyes, tilted to the light so white stays white */
const dot=(x:number,y:number,z:number,r:number,c:string)=>ball([x,y,z],[r,r,.006],c,[-.12,0,0]);
const f3=(p:P[],z=0):V[]=>p.map(q=>[q[0],q[1],z]);
const seg=(x:number,y:number,a:P,b:P)=>{const dx=b[0]-a[0],dy=b[1]-a[1],k=Math.min(1,Math.max(0,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-dx*k,y-a[1]-dy*k)};
/** tail beat that keeps the body full length; root = x where the tail fin starts */
const beat=(amp:number,root:number,from=.2)=>(x:number,y:number,z:number,ph:number):V=>{const k=Math.pow(Math.max(0,from-x),1.5),q=ph-(from-x)*2.6,s=Math.sin(q)*k*amp;let X=x;if(x<root)X=root+(x-root)*(1-.2*(.5-.5*Math.cos(ph*2-1)));
 const fl=Math.max(0,Math.abs(z)-.09)*Math.sin(ph*2)*.6;return[X,y+Math.sin(q)*k*.05+fl-s*.18,z+s]};
function make(){const g=new T.Group();
 const up:Key[]=[[0,.012],[.03,.044],[.1,.082],[.24,.124],[.42,.142],[.62,.118],[.82,.068],[.93,.054],[1,.058]],dn:Key[]=[[0,.012],[.03,.042],[.1,.085],[.24,.13],[.42,.148],[.62,.12],[.82,.064],[.93,.052],[1,.058]],sd:Key[]=[[0,.006],[.03,.022],[.1,.04],[.24,.056],[.42,.06],[.62,.048],[.82,.028],[1,.01]];
 const sp:P[]=[[.27,.075],[.2,.1],[.15,.062],[.1,.11],[.05,.07],[0,.11],[-.05,.068],[-.1,.095],[-.14,.05],[-.19,.07],[-.24,.035],[.33,.055]];
 const u=cr(up),d=cr(dn),{surf}=fishBase({up,dn,sd,col:(t,h)=>{const x=.5-.8*t,y=h>0?h*u(t):h*d(t);
  let c=C("#8b9a63");if(h>.7)c=C("#5b6a42");else if(h<-.62)c=C("#f6f6f0");else if(h<-.24)c=C("#dfe2d6");
  if(h>=-.24&&h<.2&&x<.41)c=C(h<-.02?"#d2808a":"#da9a9e");
  for(const s of sp)if(Math.max(Math.abs(x-s[0]),Math.abs(y-s[1]))<.016)c=C("#262b1e");
  if(seg(x,y,[.5,-.012],[.42,-.035])<.009)c=C("#55402e");
  return c}},g);
 const a="#9a8f68",b="#cfc098",up1=(x:number)=>u((.5-x)/.8),dn1=(x:number)=>d((.5-x)/.8);
 g.add(fin(N(4,i=>{const x=.1-.17*i;return[x,up1(x)*.88,0] as V}),f3([[.11,.14],[.05,.25],[-.05,.225],[-.09,.13]]),"#7d8655","#b7b98a",{rays:5}));
 g.add(fin(f3([[-.17,.075],[-.2,.065],[-.22,.058]]),f3([[-.17,.09],[-.2,.13],[-.245,.12],[-.23,.06]]),a,b,{rays:0}));
 g.add(fin(N(4,i=>{const x=-.1-.1*i;return[x,-dn1(x)*.88,0] as V}),f3([[-.09,-.11],[-.13,-.205],[-.2,-.17],[-.21,-.07]]),a,b,{rays:0}));
 g.add(fin(f3([[.07,-.12],[.01,-.12]],.03),f3([[.07,-.13],[.02,-.215],[-.06,-.2],[-.01,-.12]],.04),a,b,{rays:0}));
 g.add(fin(f3([[-.27,.052],[-.285,0],[-.27,-.052]]),f3([[-.29,.06],[-.38,.135],[-.465,.155],[-.45,.07],[-.425,0],[-.45,-.07],[-.465,-.155],[-.38,-.135],[-.29,-.06]]),"#7d8655","#b7b98a",{rays:6}));
 for(const s of[-1,1]){const p=surf(.31,s*2.25);g.add(fin([[p[0],p[1]+.018,p[2]*.95],[p[0],p[1]-.018,p[2]*.95]],[[p[0]-.03,p[1]+.015,p[2]+s*.03],[p[0]-.14,p[1]-.025,p[2]+s*.06],[p[0]-.12,p[1]-.075,p[2]+s*.06],[p[0]-.02,p[1]-.045,p[2]+s*.02]],a,b,{rays:0}));
  const z=s*0.070;g.add(dot(.375,.03,z,.042,"#ffd95a"),dot(.38,.03,z+s*.004,.026,"#0a1210"))}
 return g}
export default {id:"trout",len:66,make,rot:[-.18,-.1,0],move:beat(.26,-.28)} as Creature;
