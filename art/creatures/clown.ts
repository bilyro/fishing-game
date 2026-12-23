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
 const up:Key[]=[[0,.02],[.03,.066],[.1,.12],[.22,.175],[.4,.205],[.58,.185],[.76,.115],[.9,.074],[1,.07]],dn:Key[]=[[0,.02],[.03,.06],[.1,.11],[.22,.16],[.4,.19],[.58,.17],[.76,.108],[.9,.072],[1,.07]],sd:Key[]=[[0,.01],[.03,.03],[.1,.052],[.22,.07],[.4,.076],[.58,.064],[.76,.042],[.9,.024],[1,.012]];
 const u=cr(up),d=cr(dn),{surf}=fishBase({up,dn,sd,col:(t,h)=>{const x=.5-.8*t,y=h>0?h*u(t):h*d(t);
  let c=C("#ff7a1a");if(h>.66)c=C("#f0600c");else if(h<-.5)c=C("#ffa040");
  for(const[m,w,b]of[[.205,.036,.03],[-.06,.036,.02],[-.275,.024,0]] as V[]){const k=Math.abs(x-m-b*(1-h*h));if(k<w+.02)c=C("#1a1420");if(k<w)c=C("#ffffff")}
  if(seg(x,y,[.5,-.02],[.435,-.045])<.011)c=C("#7a2408");
  return c}},g);
 const up1=(x:number)=>u((.5-x)/.8),dn1=(x:number)=>d((.5-x)/.8),O="#ff7a1a",O2="#ffa63e",rim="#1a1420";
 g.add(fin(N(6,i=>{const x=.17-.4*i;return[x,up1(x)*.88,0] as V}),f3([[.19,.19],[.12,.27],[.03,.285],[-.05,.255],[-.13,.29],[-.23,.25],[-.25,.16],[-.22,.1]]),O,O2,{rays:0,rim}));
 g.add(fin(N(4,i=>{const x=-.02-.2*i;return[x,-dn1(x)*.88,0] as V}),f3([[-.01,-.19],[-.07,-.29],[-.18,-.27],[-.25,-.19],[-.21,-.1]]),O,O2,{rays:0,rim}));
 g.add(fin(f3([[-.28,.065],[-.29,0],[-.28,-.065]]),f3([[-.3,.075],[-.4,.15],[-.49,.12],[-.52,0],[-.49,-.12],[-.4,-.15],[-.3,-.075]]),O,O2,{rays:0,rim}));
 g.add(fin(f3([[.14,-.15],[.07,-.17]],.03),f3([[.15,-.17],[.1,-.29],[.0,-.3],[.03,-.18]],.04),O,O2,{rays:0,rim}));
 for(const s of[-1,1]){const p=surf(.4,s*1.85);g.add(fin([[p[0],p[1]+.04,p[2]*.95],[p[0],p[1]-.04,p[2]*.95]],[[p[0]-.03,p[1]+.07,p[2]+s*.03],[p[0]-.14,p[1]+.05,p[2]+s*.07],[p[0]-.15,p[1]-.05,p[2]+s*.07],[p[0]-.04,p[1]-.08,p[2]+s*.03]],O,O2,{rays:0,rim}));
  const z=s*0.084;g.add(dot(.36,.045,z,.06,"#ffffff"),dot(.366,.045,z+s*.004,.031,"#0d0a14"))}
 return g}
export default {id:"clown",len:54,make,rot:[-.18,-.1,0],move:beat(.22,-.29)} as Creature;
