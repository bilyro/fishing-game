import {T,C,mix,ss,cr,grid,ball,limb,fin,N} from "../kit";
import type {V,Creature,Move} from "../kit";
import {relight} from "../sharks";
/* Big Bruno, a goliath grouper: a massive deep body, thick tail stalk and rounded
   fins, tawny yellow-brown with darker bars and a scatter of small dark spots. */
const BL=.83,X=(t:number)=>.5-BL*t;
const U=cr([[0,.012],[.02,.04],[.07,.084],[.14,.128],[.24,.168],[.37,.188],[.5,.176],[.65,.135],[.8,.082],[.9,.067],[1,.07]]);
const D=cr([[0,.02],[.02,.05],[.07,.086],[.14,.12],[.24,.152],[.37,.168],[.5,.158],[.65,.12],[.8,.076],[.9,.064],[1,.066]]);
const W=cr([[0,.015],[.02,.045],[.07,.078],[.14,.105],[.24,.125],[.37,.125],[.5,.108],[.65,.075],[.8,.04],[.9,.027],[1,.014]]);
const surf=(t:number,a:number,k=1):V=>{const c=Math.cos(a),s=Math.sin(a);return[X(t),(c>0?U(t):D(t))*c*k,W(t)*Math.sign(s)*Math.pow(Math.abs(s),.8)*k]};
const rnd=(i:number,j:number,n:number)=>{const q=Math.sin(i*127.1+j*311.7+n*74.7)*43758.5;return q-Math.floor(q)};
/** small round spots on a loose grid; `gap` sets how far apart */
const spot=(x:number,y:number,gap:number,r:number,keep:number)=>{const i=Math.floor(x/gap),j=Math.floor(y/gap);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const I=i+a,J=j+b;if(rnd(I,J,0)>keep)continue;if(Math.hypot(x-(I+.2+.6*rnd(I,J,1))*gap,y-(J+.2+.6*rnd(I,J,2))*gap)<r*(.75+.5*rnd(I,J,3)))return true}return false};
/** 0..1 inside one of the slanting, ragged dark bars */
const bar=(x:number,y:number)=>{const q=x+.2*y+.014*Math.sin(y*43+x*17)+.008*Math.sin(y*97-x*31);let m=0;
 for(const[at,w]of[[.19,.033],[.02,.042],[-.15,.038],[-.29,.028]] as const)m=Math.max(m,ss(w+.012,w-.008,Math.abs(q-at)));return m};
const near=(x:number,y:number,p:number[][])=>{let m=9;for(let i=0;i<p.length-1;i++){const a=p[i]!,b=p[i+1]!,dx=b[0]!-a[0]!,dy=b[1]!-a[1]!,k=Math.min(1,Math.max(0,((x-a[0]!)*dx+(y-a[1]!)*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-a[0]!-dx*k,y-a[1]!-dy*k))}return m};
const MOUTH=[[.5,.002],[.462,-.012],[.418,-.035],[.372,-.064],[.35,-.078]];
const skin=(t:number,a:number)=>{const h=Math.cos(a),x=X(t),y=surf(t,a)[1];
 let c=mix("#be964e","#80652f",ss(.1,.9,h));c=mix(c,"#d8bf86",ss(-.3,-.85,h));
 const mot=Math.sin(x*61+2*Math.sin(y*49))+Math.sin(y*71-x*23+Math.sin(x*87));
 if(mot>.85)c=mix(c,"#d3b264",.55);else if(mot<-1.1)c=mix(c,"#6b5228",.5);
 if(x<.27)c=mix(c,"#4a3214",bar(x,y)*(h<-.6?.4:.86));
 /* the dark band running back from the eye */
 if(near(x,y,[[.375,.05],[.32,.02],[.27,-.018]])<.016)c=mix(c,"#573e1d",.6);
 if(spot(x,y,x>.22?.033:.047,x>.22?.0082:.0092,x>.22?.62:.45)&&h>-.55)c=mix(c,"#2f210f",.88);
 const m=near(x,y,MOUTH);if(m<.0062)c=C("#2e1f10");else if(m<.02&&x>.36)c=mix(c,y<-.02&&x<.47?"#c9a96c":"#a5824a",.85);
 /* cheek plate edge */
 if(near(x,y,[[.315,.11],[.255,.055],[.232,-.015],[.256,-.085],[.305,-.125]])<.0055)c=mix(c,"#38260f",.75);
 if(near(x,y,[[.37,-.052],[.31,-.03],[.268,-.038]])<.004)c=mix(c,"#38260f",.55);
 return c};
const F1="#7a5a2c",F2="#c29a55",RIM="#4a3416";
/** speckle a fin like the body */
const speck=<O extends T.Object3D>(o:O):O=>{o.traverse((m:any)=>{const c=m.geometry?.attributes.color,p=m.geometry?.attributes.position;if(!c)return;for(let i=0;i<p.count;i++)if(spot(p.getX(i),p.getY(i),.036,.0085,.55))c.setXYZ(i,...C("#38260f").toArray() as V)});return o};
const move:Move=(x,y,z,p)=>{const k=Math.pow(Math.max(0,.16-x),1.5),an=Math.sin(p-(.16-x)*3.4)*k*.27;
 let Y=y,Z=z+an;if(Math.abs(z)>.135&&x>-.02){const f=(Math.abs(z)-.135)*9;Y+=Math.sin(p*1+(x*11))*.035*f}
 return[x+Math.abs(an)*.14,Y,Z]};
function make(){const g=new T.Group();
 g.add(relight(grid(440,260,(q,v)=>surf(Math.pow(q,1.3),v*Math.PI*2),(q,v)=>skin(Math.pow(q,1.3),v*Math.PI*2)),.3,.9,0,.1));
 /* one long back fin: low spines in front, a round soft lobe behind */
 g.add(speck(fin(N(12,i=>{const t=.27+.55*i;return[X(t),U(t)*.9,0]}),[[X(.25),U(.25),0],[X(.29),U(.29)+.048,0],[X(.33),U(.33)+.033,0],[X(.37),U(.37)+.058,0],[X(.41),U(.41)+.038,0],[X(.46),U(.46)+.056,0],[X(.51),U(.51)+.04,0],[X(.58),U(.57)+.075,0],[X(.67),U(.65)+.105,0],[X(.76),U(.73)+.095,0],[X(.83),U(.81)+.05,0],[X(.83),U(.83),0]],F1,F2,{rays:26,rim:RIM})));
 g.add(speck(fin(N(6,i=>{const t=.63+.19*i;return[X(t),-D(t)*.88,0]}),[[X(.62),-D(.62),0],[X(.67),-D(.66)-.07,0],[X(.75),-D(.74)-.094,0],[X(.83),-D(.81)-.062,0],[X(.83),-D(.83),0]],F1,F2,{rays:12,rim:RIM})));
 g.add(speck(fin([[X(.965),.068,0],[X(1),0,0],[X(.965),-.064,0]],[[X(.99),.083,0],[X(1.08),.122,0],[X(1.17),.098,0],[X(1.21),0,0],[X(1.17),-.098,0],[X(1.08),-.12,0],[X(.99),-.079,0]],F1,F2,{rays:16,rim:RIM})));
 for(const s of[-1,1]){const p=surf(.345,s*1.95),o=.024;
  g.add(speck(fin([[p[0]+.006,p[1]+.04,p[2]*.96],[p[0]-.006,p[1]-.035,p[2]*.96]],[[p[0]-.025,p[1]+.064,p[2]+s*o],[p[0]-.1,p[1]+.052,p[2]+s*.06],[p[0]-.14,p[1]-.012,p[2]+s*.07],[p[0]-.11,p[1]-.078,p[2]+s*.062],[p[0]-.03,p[1]-.068,p[2]+s*o]],"#94713a","#d4ae64",{rays:12,rim:"#6a4b20",th:.008})));
  g.add(speck(fin([[X(.33),-D(.33)*.9,s*.035],[X(.4),-D(.4)*.9,s*.035]],[[X(.335),-D(.34)-.02,s*.042],[X(.4),-D(.4)-.072,s*.058],[X(.47),-D(.45)-.052,s*.058],[X(.45),-D(.45),s*.042]],F1,F2,{rays:7,rim:RIM})));
  /* thick closed lips */
  g.add(limb([[.503,.012,s*.008],[.478,.002,s*.046],[.442,-.013,s*.07],[.405,-.037,s*.087],[.368,-.064,s*.098]],[.009,.0115,.012,.01,.005],"#a98a50",12,36));
  g.add(limb([[.498,-.018,s*.008],[.47,-.027,s*.042],[.432,-.043,s*.066],[.395,-.063,s*.084],[.366,-.078,s*.097]],[.013,.015,.015,.012,.005],"#c3a468",12,36));
  g.add(ball(surf(.05,s*.62,1.0),.0065,"#2f210f"));
  /* a small quiet eye high up, under a brow */
  const e=surf(.13,s*.98,.985);
  g.add(ball([e[0],e[1],e[2]],[.03,.028,.018],"#4f3817"),ball([e[0],e[1],e[2]+s*.009],[.022,.0205,.013],"#d9a83c"),ball([e[0]+.003,e[1]-.001,e[2]+s*.019],[.013,.013,.007],"#0c0a06"),ball([e[0]+.009,e[1]+.006,e[2]+s*.027],.0048,"#ffffff"));
  g.add(limb([[e[0]+.035,e[1]+.012,e[2]+s*.008],[e[0]+.002,e[1]+.028,e[2]+s*.014],[e[0]-.036,e[1]+.017,e[2]+s*.002]],[.006,.011,.006],"#7a5b2b",8,20))}
 return g}
export default {id:"big_bruno",len:215,ppl:185,make,move,rot:[.08,-.27,0],line:4} as Creature;
