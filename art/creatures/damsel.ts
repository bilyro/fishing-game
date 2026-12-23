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
 const up:Key[]=[[0,.03],[.03,.09],[.1,.15],[.25,.205],[.42,.215],[.62,.185],[.8,.105],[.92,.062],[1,.06]],dn:Key[]=[[0,.03],[.03,.08],[.1,.14],[.25,.195],[.42,.215],[.62,.185],[.8,.1],[.92,.06],[1,.06]],sd:Key[]=[[0,.01],[.03,.03],[.1,.052],[.25,.072],[.42,.076],[.62,.06],[.82,.032],[1,.01]];
 const u=cr(up),d=cr(dn),{surf}=fishBase({up,dn,sd,col:(t,h)=>{const x=.5-.8*t,y=h>0?h*u(t):h*d(t);
  let c=C("#1f7df0");if(h>.62)c=C("#1557cf");else if(h<-.45)c=C("#4fb4ff");
  if(x<-.13-.1*Math.abs(h)+.03)c=C("#ffd62e");
  // cyan scale flecks
  for(let r=0;r<3;r++)for(let i=0;i<4;i++){const X=.13-i*.085-(r%2)*.042,Y=.085-r*.075;if(X>-.12&&Math.abs(x-X)<.022&&Math.abs(y-Y)<.012)c=C("#5fe0ff")}
  if(seg(x,y,[.4,.12],[.47,.03])<.014)c=C("#5fe0ff");
  if(seg(x,y,[.5,-.015],[.44,-.035])<.013)c=C("#0c2766");
  return c}},g);
 const up1=(x:number)=>u((.5-x)/.8),dn1=(x:number)=>d((.5-x)/.8),B="#1b62dc",Y="#ffd62e",Y2="#fff07a";
 g.add(fin(N(6,i=>{const x=.2-.42*i;return[x,up1(x)*.88,0] as V}),f3([[.22,.19],[.14,.27],[.02,.3],[-.1,.31],[-.24,.3],[-.27,.2],[-.22,.1]]),B,"#2f9bff",{rays:0}));
 g.add(fin(f3([[.18,.2],[.12,.235],[.02,.26],[-.1,.27],[-.2,.26]]),f3([[.19,.215],[.13,.285],[.02,.315],[-.1,.325],[-.26,.31]]),B,"#4fa6ff",{rays:0,th:.012}));
 g.add(fin(N(4,i=>{const x=.02-.24*i;return[x,-dn1(x)*.88,0] as V}),f3([[.03,-.21],[-.03,-.29],[-.14,-.3],[-.25,-.27],[-.26,-.17],[-.22,-.1]]),B,"#4fa6ff",{rays:0}));
 g.add(fin(f3([[-.27,.055],[-.285,0],[-.27,-.055]]),f3([[-.29,.065],[-.38,.16],[-.5,.18],[-.47,.08],[-.43,0],[-.47,-.08],[-.5,-.18],[-.38,-.16],[-.29,-.065]]),Y,Y2,{rays:5}));
 g.add(fin(f3([[.17,-.17],[.1,-.19]],.03),f3([[.18,-.19],[.1,-.32],[.04,-.3],[.07,-.2]],.04),B,"#4fa6ff",{rays:0}));
 for(const s of[-1,1]){const p=surf(.36,s*1.8);g.add(fin([[p[0],p[1]+.03,p[2]*.95],[p[0],p[1]-.03,p[2]*.95]],[[p[0]-.03,p[1]+.05,p[2]+s*.03],[p[0]-.14,p[1]+.03,p[2]+s*.07],[p[0]-.14,p[1]-.05,p[2]+s*.07],[p[0]-.03,p[1]-.06,p[2]+s*.03]],B,"#4fa6ff",{rays:0}));
  const z=s*0.084;g.add(dot(.35,.04,z,.056,"#ffffff"),dot(.356,.04,z+s*.004,.034,"#07102a"))}
 return g}
export default {id:"damsel",len:40,make,rot:[-.18,-.1,0],move:beat(.26,-.28)} as Creature;
