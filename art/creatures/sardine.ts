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
 const up:Key[]=[[0,.006],[.03,.036],[.1,.066],[.25,.1],[.42,.112],[.62,.094],[.82,.052],[.94,.034],[1,.036]],dn:Key[]=[[0,.006],[.03,.036],[.1,.072],[.25,.115],[.42,.13],[.62,.104],[.82,.05],[.94,.032],[1,.036]],sd:Key[]=[[0,.004],[.03,.016],[.1,.03],[.25,.044],[.42,.046],[.62,.036],[.82,.02],[1,.008]];
 const u=cr(up),d=cr(dn),{surf}=fishBase({up,dn,sd,col:(t,h)=>{const x=.5-.8*t,y=h>0?h*u(t):h*d(t);
  let c=C("#e2e8ec");if(y>.077||h>.8)c=C("#2f5f7c");else if(y>.056||h>.68)c=C("#5d95ab");else if(h>-.22)c=C("#c2d2da");else c=C("#f6fbff");
  for(let i=0;i<5;i++)if(Math.max(Math.abs(x-.206+i*.0874),Math.abs(y-.015))<.0215)c=C("#26404f");
  if(seg(x,y,[.27,.06],[.285,-.05])<.011)c=C("#8197a3");
  if(seg(x,y,[.5,-.012],[.43,-.03])<.012)c=C("#3d5260");
  return c}},g);
 const a="#93a9b3",b="#d8e2e6";
 g.add(fin(f3([[.1,.09],[.03,.09],[-.05,.08]]),f3([[.11,.1],[.05,.2],[-.02,.16],[-.07,.1]]),a,b,{rays:0}));
 g.add(fin(f3([[-.1,-.07],[-.16,-.05],[-.22,-.03]]),f3([[-.09,-.08],[-.13,-.14],[-.19,-.09],[-.23,-.05]]),a,b,{rays:0}));
 g.add(fin(f3([[-.27,.032],[-.285,0],[-.27,-.032]]),f3([[-.29,.04],[-.4,.15],[-.5,.19],[-.45,.08],[-.4,0],[-.45,-.08],[-.5,-.19],[-.4,-.15],[-.29,-.04]]),"#768f9b",b,{rays:0}));
 for(const s of[-1,1]){const p=surf(.33,s*2.1);g.add(fin([[p[0],p[1]+.016,p[2]*.95],[p[0],p[1]-.016,p[2]*.95]],[[p[0]-.03,p[1]+.01,p[2]+s*.03],[p[0]-.12,p[1]-.02,p[2]+s*.05],[p[0]-.1,p[1]-.055,p[2]+s*.05],[p[0]-.02,p[1]-.04,p[2]+s*.02]],a,b,{rays:0}));
  const z=s*0.064;g.add(dot(.365,.015,z,.05,"#ffffff"),dot(.368,.015,z+s*.004,.031,"#0b1626"))}
 return g}
export default {id:"sardine",len:44,make,rot:[-.18,-.1,0],move:beat(.3,-.28)} as Creature;
