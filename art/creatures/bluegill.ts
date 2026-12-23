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
 const up:Key[]=[[0,.014],[.03,.06],[.1,.15],[.25,.245],[.42,.285],[.62,.262],[.8,.155],[.92,.075],[1,.066]],dn:Key[]=[[0,.014],[.03,.055],[.1,.13],[.25,.22],[.42,.265],[.62,.245],[.8,.145],[.92,.073],[1,.066]],sd:Key[]=[[0,.008],[.03,.03],[.1,.056],[.25,.08],[.42,.086],[.62,.066],[.82,.034],[1,.01]];
 const u=cr(up),d=cr(dn),{surf}=fishBase({up,dn,sd,col:(t,h)=>{const x=.5-.8*t,y=h>0?h*u(t):h*d(t);
  let c=mix("#a89c60","#7c7444",ss(.1,.5,h));if(h>.7)c=C("#4f4a30");else if(h<-.25)c=C("#dcc07c");
  for(let i=0;i<5;i++){const m=.13-i*.092;if(Math.abs(x-m-.03*h*h)<.022&&h>-.7)c=C("#3e3826")}
  const o=Math.hypot((x-.2)/.17,(y+.24)/.15);if(o<1)c=C(y<-.185?"#e2a052":"#c96f2c");
  if(x>.24&&y<-.03&&y>-.17)c=C("#6488a6");if(seg(x,y,[.4,-.07],[.24,-.08])<.012)c=C("#98bcd2");
  if(seg(x,y,[.5,-.004],[.43,-.03])<.013)c=C("#1c3448");
  return c}},g);
 const a="#5c5438",b="#a89c6c",up1=(x:number)=>u((.5-x)/.8),dn1=(x:number)=>d((.5-x)/.8);
 const bs=N(6,i=>{const x=.2-.4*i;return[x,up1(x)*.88,0] as V});
 // spiny front half: saw-tooth, then a taller soft lobe
 g.add(fin(bs.slice(0,4),f3([[.25,.23],[.21,.36],[.16,.31],[.11,.42],[.06,.335],[.01,.44],[-.04,.345],[-.08,.32]]),a,"#98895a",{rays:0,sc:0}));
 g.add(fin(bs.slice(3),f3([[-.03,.27],[-.08,.42],[-.19,.4],[-.27,.27],[-.21,.13]]),a,b,{rays:5}));
 g.add(fin(N(4,i=>{const x=.0-.2*i;return[x,-dn1(x)*.88,0] as V}),f3([[.01,-.25],[-.05,-.36],[-.17,-.35],[-.25,-.24],[-.2,-.12]]),a,b,{rays:5}));
 g.add(fin(f3([[-.27,.06],[-.285,0],[-.27,-.06]]),f3([[-.29,.07],[-.38,.17],[-.49,.19],[-.48,.09],[-.45,0],[-.48,-.09],[-.49,-.19],[-.38,-.17],[-.29,-.07]]),a,b,{rays:6}));
 g.add(fin(f3([[.16,-.2],[.09,-.22]],.03),f3([[.17,-.22],[.09,-.35],[.02,-.33],[.06,-.23]],.04),"#c96f2c","#d8a868",{rays:0}));
 for(const s of[-1,1]){const p=surf(.42,s*1.85);g.add(fin([[p[0],p[1]+.025,p[2]*.95],[p[0],p[1]-.025,p[2]*.95]],[[p[0]-.04,p[1]+.04,p[2]+s*.03],[p[0]-.2,p[1]+.01,p[2]+s*.07],[p[0]-.16,p[1]-.06,p[2]+s*.07],[p[0]-.03,p[1]-.05,p[2]+s*.03]],"#a89660","#d4c498",{rays:0}));
  g.add(dot(.185,.05,s*.083,.056,"#27333f"),dot(.195,.05,s*.09,.042,"#0c1626"));
  const z=s*0.090;g.add(dot(.35,.045,z,.056,"#ffe9a8"),dot(.355,.045,z+s*.004,.033,"#0a1220"))}
 return g}
export default {id:"bluegill",len:48,make,rot:[-.18,-.1,0],move:beat(.26,-.28)} as Creature;
