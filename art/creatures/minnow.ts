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
 const up:Key[]=[[0,.012],[.03,.056],[.1,.1],[.25,.142],[.42,.142],[.62,.1],[.82,.058],[.94,.046],[1,.048]],dn:Key[]=[[0,.012],[.03,.05],[.1,.095],[.25,.142],[.42,.15],[.62,.105],[.82,.055],[.94,.044],[1,.048]],sd:Key[]=[[0,.006],[.03,.022],[.1,.04],[.25,.055],[.42,.055],[.62,.04],[.82,.022],[1,.008]];
 const u=cr(up),d=cr(dn),{surf}=fishBase({up,dn,sd,col:(t,h)=>{const x=.5-.8*t,y=h>0?h*u(t):h*d(t);
  let c=C("#dfe2dc");if(h>.66)c=C("#6b6a48");else if(h>.36)c=C("#a9a888");else if(h<-.3)c=C("#ffffff");
  if((x<.26||x>.41)&&Math.abs(y-.001)<.029)c=C("#3a3a30");else if(y>.029&&y<.055)c=C("#d9d2a0");
  if(x>.4&&seg(x,y,[.5,-.035],[.42,-.05])<.012)c=C("#5b4650");
  return c}},g);
 const a="#e6d3aa",b="#d99a6c";
 g.add(fin(f3([[.07,.1],[-.02,.08],[-.12,.05]]),f3([[.07,.13],[0,.25],[-.09,.2],[-.12,.1]]),a,b,{rays:0}));
 g.add(fin(f3([[-.08,-.09],[-.14,-.07],[-.2,-.05]]),f3([[-.07,-.1],[-.12,-.2],[-.2,-.15],[-.22,-.06]]),a,b,{rays:0}));
 g.add(fin(f3([[-.27,.044],[-.285,0],[-.27,-.044]]),f3([[-.29,.05],[-.38,.15],[-.47,.17],[-.45,.07],[-.41,0],[-.45,-.07],[-.47,-.17],[-.38,-.15],[-.29,-.05]]),a,b,{rays:0}));
 for(const s of[-1,1]){const p=surf(.4,s*2.2);g.add(fin([[p[0],p[1]+.018,p[2]*.95],[p[0],p[1]-.018,p[2]*.95]],[[p[0]-.03,p[1]+.015,p[2]+s*.03],[p[0]-.12,p[1]-.02,p[2]+s*.06],[p[0]-.1,p[1]-.07,p[2]+s*.06],[p[0]-.02,p[1]-.045,p[2]+s*.02]],a,b,{rays:0}));
  const z=s*0.076;g.add(dot(.335,.02,z,.074,"#ffffff"),dot(.342,.02,z+s*.004,.046,"#0a1220"))}
 return g}
export default {id:"minnow",len:34,make,rot:[-.18,-.1,0],move:beat(.32,-.28)} as Creature;
