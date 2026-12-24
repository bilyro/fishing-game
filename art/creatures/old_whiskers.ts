import {T,C,mix,ss,cr,grid,ball,limb,fin,N} from "../kit";
import type {V,Creature,Move} from "../kit";
import {relight} from "../sharks";
/* Old Whiskers, a giant wels catfish: broad flat head, long barbels, small calm eyes,
   marbled olive skin over a pale belly and a very long fin underneath. */
const BL=.9,X=(t:number)=>.5-BL*t;
const U=cr([[0,.012],[.012,.026],[.04,.038],[.11,.056],[.2,.082],[.3,.104],[.45,.096],[.62,.072],[.8,.048],[.92,.033],[1,.028]]);
const D=cr([[0,.012],[.012,.03],[.04,.046],[.11,.072],[.2,.102],[.3,.112],[.45,.098],[.62,.068],[.8,.044],[.92,.031],[1,.028]]);
const W=cr([[0,.02],[.012,.058],[.04,.084],[.11,.104],[.2,.102],[.3,.085],[.45,.06],[.62,.036],[.8,.02],[1,.007]]);
/* the head is squashed flat and wide: a squarish cross section that rounds off toward the tail */
const surf=(t:number,a:number,k=1):V=>{const c=Math.cos(a),s=Math.sin(a),p=.55+.45*ss(.1,.5,t);
 return[X(t),(c>0?U(t):D(t))*Math.sign(c)*Math.pow(Math.abs(c),p)*k,W(t)*Math.sign(s)*Math.pow(Math.abs(s),p)*k]};
const noise=(x:number,y:number)=>Math.sin(x*61+y*43+2.2*Math.sin(y*71-x*29))+Math.sin(x*37-y*89+1.9*Math.sin(x*53+y*17))+.7*Math.sin(x*131+y*113+Math.sin(x*67));
const near=(x:number,y:number,p:number[][])=>{let m=9;for(let i=0;i<p.length-1;i++){const a=p[i]!,b=p[i+1]!,dx=b[0]!-a[0]!,dy=b[1]!-a[1]!,k=Math.min(1,Math.max(0,((x-a[0]!)*dx+(y-a[1]!)*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-a[0]!-dx*k,y-a[1]!-dy*k))}return m};
const skin=(t:number,a:number)=>{const h=Math.cos(a),x=X(t),p=surf(t,a),y=p[1];
 let c=mix("#77795a","#3f4a35",ss(-.1,.75,h));
 const n=noise(x,y+p[2]*.4);if(n>.8)c=mix(c,"#252d20",.66);else if(n<-1.15)c=mix(c,"#9f9d74",.5);
 const belly=ss(-.22,-.58,h+.12*noise(x*1.3,y*1.6));c=mix(c,"#ece4c2",belly);
 if(h<-.2&&h>-.6&&noise(x*2.1,y*2)>1.3)c=mix(c,"#5d5c44",.6);
 /* the wide closed mouth, the pale lower lip under it and the gill edge */
 const mouth=[[.5,.002],[.466,-.008],[.42,-.012],[.392,-.02]];
 if(near(x,y,mouth)<.0036)c=C("#34321f");else if(x>.39&&y<-.014&&near(x,y,mouth)<.022)c=C("#d6cca2");
 if(near(x,y,[[.34,.052],[.315,.01],[.322,-.035],[.352,-.07]])<.0048)c=mix(c,"#141a10",.75);
 return c};
/* barbels trail and sway on their own, so they are tagged by sitting far out in z */
const move:Move=(x,y,z,p)=>{const k=Math.pow(Math.max(0,.3-x),1.55),an=Math.sin(p-(.3-x)*4.4)*k*.21;
 let Y=y,Z=z+an;if(x>.22&&Math.abs(z)>.108){const f=Math.min(1,(Math.abs(z)-.108)*14);Y+=Math.sin(p-(.52-x)*9)*.02*f}
 return[x+Math.abs(an)*.1,Y,Z]};
function make(){const g=new T.Group();
 g.add(relight(grid(440,240,(q,v)=>surf(Math.pow(q,1.35),v*Math.PI*2),(q,v)=>skin(Math.pow(q,1.35),v*Math.PI*2)),.25,.9,0,.12));
 const f1="#4a4c37",f2="#8d8660",rim="#2f3324";
 /* tiny dorsal fin far forward */
 g.add(fin(N(3,i=>[X(.29+.04*i),U(.29+.04*i)*.86,0]),[[X(.28),U(.28),0],[X(.31),U(.31)+.048,0],[X(.345),U(.35)+.042,0],[X(.39),U(.39),0]],f1,f2,{rays:4,rim}));
 /* the long fin underneath, running all the way to the tail */
 g.add(fin(N(14,i=>{const t=.5+.49*i;return[X(t),-D(t)*.82,0]}),N(15,i=>{const t=.49+.52*i;return[X(t)-.012*i,-D(Math.min(1,t))-.052*ss(0,.14,i)*(1-.5*ss(.82,1,i)),0]}),"#5a5a40","#a39b70",{rays:30,rim}));
 g.add(fin([[X(.965),.028,0],[X(1),0,0],[X(.965),-.028,0]],[[X(.99),.038,0],[X(1.05),.062,0],[X(1.098),.045,0],[X(1.111),0,0],[X(1.098),-.05,0],[X(1.05),-.068,0],[X(.98),-.046,0]],f1,f2,{rays:11,rim}));
 for(const s of[-1,1]){const p=surf(.215,s*2.25);
  g.add(fin([[p[0]+.02,p[1]+.008,p[2]*.9],[p[0]-.04,p[1],p[2]*.9]],[[p[0]+.01,p[1]-.012,p[2]+s*.012],[p[0]-.05,p[1]-.045,p[2]+s*.045],[p[0]-.105,p[1]-.058,p[2]+s*.052],[p[0]-.115,p[1]-.03,p[2]+s*.04],[p[0]-.075,p[1]-.002,p[2]+s*.012]],f1,f2,{rays:8,rim,th:.008}));
  const q=surf(.46,s*2.65);
  g.add(fin([[q[0]+.02,q[1]+.008,q[2]],[q[0]-.025,q[1]+.006,q[2]]],[[q[0]+.012,q[1]-.012,q[2]+s*.008],[q[0]-.035,q[1]-.052,q[2]+s*.022],[q[0]-.075,q[1]-.043,q[2]+s*.022],[q[0]-.06,q[1]-.006,q[2]+s*.006]],f1,f2,{rays:6,rim}));
  /* two very long whiskers from the upper lip, two little pairs on the chin */
  const col=(t:number)=>mix("#5a5a3e","#c4ba8c",t);
  g.add(limb([[.466,-.006,s*.07],[.487,-.012,s*.105],[.462,-.036,s*.14],[.39,-.078,s*.175],[.29,-.126,s*.185],[.18,-.146,s*.18],[.08,-.128,s*.175]],[.0125,.0115,.01,.0085,.007,.0055,.004],col,10,60));
  g.add(limb([[.43,-.045,s*.05],[.428,-.085,s*.068],[.4,-.122,s*.08],[.365,-.134,s*.084]],[.008,.006,.0048,.0032],col,8,30));
  g.add(limb([[.385,-.06,s*.058],[.372,-.092,s*.072],[.342,-.115,s*.08]],[.007,.005,.0032],col,8,24));
  g.add(ball(surf(.022,s*.8,.97),.005,"#20241a"));
  /* a small old eye, high on the head, under a heavy lid */
  const e=surf(.085,s*1.02,.99);
  g.add(ball([e[0],e[1],e[2]],[.0225,.0205,.014],"#2a2d1e"),ball([e[0]+.001,e[1],e[2]+s*.007],[.0165,.0155,.01],"#c9a648"),ball([e[0]+.003,e[1]-.001,e[2]+s*.015],[.0095,.0095,.005],"#0a0c0a"),ball([e[0]+.007,e[1]+.004,e[2]+s*.021],.0036,"#ffffff"));
  g.add(limb([[e[0]+.026,e[1]+.005,e[2]+s*.008],[e[0]+.002,e[1]+.016,e[2]+s*.014],[e[0]-.028,e[1]+.007,e[2]+s*.004]],[.004,.0065,.004],"#39422f",8,20))}
 return g}
export default {id:"old_whiskers",len:230,ppl:205,make,move,rot:[.16,-.27,0],line:4} as Creature;
