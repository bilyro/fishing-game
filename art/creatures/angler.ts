import {T,C,cr,ball,limb,fin,swim,N} from "../kit";
import type {V,Creature} from "../kit";
import {X,body,glow,bright} from "../sharks";
/* After the humpback anglerfish: a dark brown ball with a trapdoor mouth, a
   small pale eye, a rod on its snout and pale ragged fans set far back. */
function make(){const g=new T.Group(),top="#6a4a3a",dark="#432e27",low="#80604f",lipc="#9c7763",cream="#f3e8c6",gap=.016;
 const lip=cr([[.27,-.175],[.32,-.1],[.38,-.035],[.44,.012],[.5,.045]]),x0=.27;
 const {surf,u,d}=body([[0,.02],[.01,.075],[.05,.13],[.15,.2],[.3,.248],[.44,.235],[.58,.165],[.7,.105],[.85,.07],[1,.062]],[[0,.02],[.01,.08],[.05,.165],[.15,.255],[.3,.318],[.44,.3],[.58,.205],[.7,.112],[.85,.066],[1,.056]],[[0,.02],[.01,.075],[.05,.135],[.15,.205],[.3,.25],[.44,.235],[.58,.16],[.7,.098],[.85,.06],[1,.032]],
  (x,y,t,u)=>{let c=C(y>u(t)*.5?dark:y<-.17+.02*Math.sin(x*22)?low:top);
   // folds of loose skin behind the jaw and down the flank
   const r=Math.hypot(x-.36,(y+.02)*.86);if(y<.08&&x<.3&&Math.abs(r-.225)<.0065)c=C(dark);if(y<.03&&y>-.2&&x<.2&&Math.abs(r-.33)<.0055)c=C(dark);
   // tiny prickles
   const a=Math.round(x*17),b=Math.round(y*17),q=Math.abs(Math.sin(a*12.9+b*78.2)*43758.5)%1;if(q>.8&&x<.3&&Math.hypot(x-a/17-.012*(q-.9)*9,y-b/17)<.0062)c=C("#c9a88a");
   if(x>x0&&Math.abs(y-lip(x)-gap*.5)<gap*Math.min(1,(x-x0)*14))c=C("#1d0f12");return c},g,.2);
 const skin=(x:number,y:number,q:number):V=>{const t=Math.max(.004,(.5-x)/.8),e=y>0?u(t):d(t);return surf(t,q*Math.acos(Math.max(-1,Math.min(1,y/e))))},R=.02;
 // the lower jaw closes upward, like a trapdoor
 const side=(q:number)=>N(8,i=>{const x=x0+(.462-x0)*i,p=skin(x,lip(x)-gap*.5-R*.9,q);return[p[0]+.014*i*i,p[1],p[2]+q*.003]});
 g.add(limb([...side(1),[.516,lip(.5)-gap*.5-R*.8,0],...side(-1).reverse()],[R*.4,R*.85,R,R,R,R,R*.85,R*.4],lipc,14,120));
 // small pale eye
 const e=surf(.175,.88),r=.03;g.add(ball(e,[r*1.35,r*1.3,r*.5],dark),ball([e[0],e[1],e[2]+r*.25],[r,r,r*.5],"#cfe3e0"),ball([e[0]+r*.1,e[1],e[2]+r*.6],[r*.56,r*.56,r*.3],"#15161c"),bright(ball([e[0]+r*.34,e[1]+r*.34,e[2]+r*.85],r*.27,"#ffffff")));
 // pale fans set far back
 const O={rays:9,sc:.13},c1="#a98a66";
 for(const q of[-1,1]){const p=surf(.6,q*1.62);g.add(fin([[p[0]+.004,p[1]+.036,p[2]*.95],[p[0]-.004,p[1]-.036,p[2]*.95]],[[p[0]-.02,p[1]+.085,p[2]+q*.03],[p[0]-.1,p[1]+.095,p[2]+q*.07],[p[0]-.15,p[1]+.01,p[2]+q*.09],[p[0]-.11,p[1]-.075,p[2]+q*.07],[p[0]-.025,p[1]-.075,p[2]+q*.03]],c1,cream,O))}
 g.add(fin(N(4,i=>[X(.6+.32*i),u(.6+.32*i)*.86,0]),[[X(.58),u(.6)+.02,0],[X(.62),u(.62)+.125,0],[X(.76),u(.74)+.165,0],[X(.9),u(.88)+.115,0],[X(.95),u(.92),0]],c1,cream,{rays:13,sc:.13}));
 g.add(fin(N(3,i=>[X(.78+.14*i),-d(.78+.14*i)*.86,0]),[[X(.77),-d(.78)-.01,0],[X(.84),-d(.82)-.1,0],[X(.95),-d(.92)-.075,0],[X(.95),-d(.92),0]],c1,cream,{rays:5,sc:.13}));
 g.add(fin([[X(.97),.056,0],[X(.985),0,0],[X(.97),-.05,0]],[[X(1.02),.085,0],[X(1.14),.15,0],[X(1.27),.1,0],[X(1.31),0,0],[X(1.27),-.095,0],[X(1.14),-.14,0],[X(1.02),-.075,0]],c1,cream,{rays:11,sc:.13}));
 // the rod stands straight up from the snout and carries a small lit club
 const b=surf(.055,0);g.add(limb([[b[0]-.01,b[1]-.02,0],[b[0]+.0,b[1]+.1,0],[b[0]+.03,b[1]+.22,0],[b[0]+.075,b[1]+.32,0]],[.014,.0105,.0095,.012],dark));g.add(glow(ball([b[0]+.088,b[1]+.345,0],[.031,.042,.031],"#e9fff4",[0,0,-.35]),"#8ff5d2",7));
 return g}
export default {id:"angler",len:96,ppl:112,make,rot:[.06,-.34,0],move:swim(.2,.18,3)} as Creature;
