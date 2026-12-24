import {T,C,mix,ss,cr,grid,ball,limb,fin,line,N} from "../kit";
import type {V,Creature,Move} from "../kit";
import {relight} from "../sharks";
/* The Sea Serpent, a giant oarfish: a very long silver ribbon with dark squiggles,
   a red fin down the whole back, a tall red crest and two thin red "oars". */
const BL=.98,X=(t:number)=>.5-BL*t;
const U=cr([[0,.014],[.008,.034],[.025,.05],[.06,.058],[.16,.056],[.4,.049],[.65,.037],[.85,.023],[.95,.012],[1,.003]]);
const D=cr([[0,.022],[.008,.032],[.025,.043],[.06,.052],[.16,.052],[.4,.045],[.65,.033],[.85,.02],[.95,.011],[1,.003]]);
const W=cr([[0,.008],[.025,.024],[.1,.03],[.5,.024],[.85,.012],[1,.002]]);
const surf=(t:number,a:number,k=1):V=>{const c=Math.cos(a),s=Math.sin(a);return[X(t),(c>0?U(t):D(t))*c*k,W(t)*Math.sign(s)*Math.pow(Math.abs(s),.7)*k]};
const rnd=(i:number,n:number)=>{const q=Math.sin(i*127.1+n*311.7)*43758.5;return q-Math.floor(q)};
/* short wavy dashes and dots, thickest on the front half */
const MARKS:number[][]=[];for(let i=0;i<34;i++)MARKS.push([X(.1+.024*i+.008*rnd(i,1)),(i%3-1)*.022+.012*(rnd(i,2)-.5)+.004,.012+.016*rnd(i,3),rnd(i,4)*6]);
const skin=(t:number,a:number)=>{const h=Math.cos(a),x=X(t),y=surf(t,a)[1];
 let c=mix("#dbe4ec","#8fa6bd",ss(.15,.85,h));c=mix(c,"#f6f9fa",ss(-.15,-.7,h));
 if(Math.sin(x*38+y*55)>.82&&Math.abs(h)<.6)c=mix(c,"#ffffff",.55);
 for(const m of MARKS){const dx=x-m[0]!;if(Math.abs(dx)<m[2]!*.6&&Math.abs(y-m[1]!-dx*.55-.006*Math.sin(dx*330+m[3]!))<.0046*(t<.6?1:.75)&&t<.88)c=C("#3b516b")}
 /* a few long wavy bands down the front */
 for(const at of[.33,.24,.14,.03,-.09])if(Math.abs(x-at-y*.5-.007*Math.sin(y*190+at*40))<.0048&&y>-.02&&Math.abs(h)<.92)c=mix(c,"#5d7690",.75);
 /* bluish face, small closed mouth and gill edge */
 if(t<.055)c=mix(c,"#6f87a2",ss(.055,.015,t)*.7);
 if(t<.04&&Math.abs(y-(-.006-(.5-x)*.7))<.0042)c=C("#26384c");
 if(t>.072&&Math.abs(x-(.402+.02*Math.pow(y/.04,2)))<.0034&&Math.abs(y)<.04)c=C("#5a718a");
 return c};
const RED="#c8252f",LIT="#ff6252";
/* the whole ribbon ripples from head to tail, the fin ripples twice as fast */
const move:Move=(x,y,z,p)=>{const k=ss(.42,-.5,x),w=Math.sin(x*8.5+p)*.03*k+Math.sin(x*4+p)*.006;
 const top=ss(.052,.075,y)*ss(.4,.3,x),low=ss(-.06,-.16,y)*ss(.15,.3,x);
 return[x+top*.007*Math.sin(x*75+p*2)+low*.022*Math.sin(p+y*16),y+w+low*.006*Math.sin(p+1),z+.035*k*Math.sin(x*8.5+p+1.6)]};
function make(){const g=new T.Group();
 g.add(relight(grid(520,120,(q,v)=>surf(Math.pow(q,1.3),v*Math.PI*2),(q,v)=>skin(Math.pow(q,1.3),v*Math.PI*2)),.3,.8,0,.08));
 g.add(fin(N(30,i=>{const t=.075+.915*i;return[X(t),U(t)*.86,0]}),N(34,i=>{const t=.068+.93*i;return[X(t)-.008,U(Math.min(1,t))+.032*ss(0,.05,i)*(1-.6*ss(.75,1,i)),0]}),RED,LIT,{rays:64,rim:"#e8383a"}));
 /* crest: long rays standing up off the head, each with a little flag */
 const ray=(t:number,len:number,back:number,tip:boolean)=>{const x=X(t),y=U(t)*.82,P:V[]=[[x,y,0],[x-back*.14,y+len*.52,0],[x-back*.48,y+len*.86,0],[x-back,y+len,0]];
  g.add(limb(P,[.0058,.005,.0042,.0036],RED,8,30));
  if(tip)g.add(ball([x-back-.008,y+len-.004,0],[.019,.009,.006],LIT,[0,0,-.55]))};
 ray(.016,.15,.075,true);ray(.028,.165,.1,true);ray(.04,.145,.115,true);ray(.052,.105,.11,false);ray(.065,.075,.095,false);
 g.add(fin([[X(.012),U(.012)*.85,0],[X(.04),U(.04)*.85,0],[X(.078),U(.078)*.85,0]],[[X(.014),U(.014)+.035,0],[X(.05),U(.05)+.064,0],[X(.1),U(.09)+.036,0]],RED,LIT,{rays:5}));
 for(const s of[-1,1]){
  /* the two long oars under the throat */
  const x=X(.085+.012*s),y=-D(.085)*.85,z=s*.014,P:V[]=[[x,y,z],[x-.012,y-.052,z+s*.012],[x-.045-.012*s,y-.1,z+s*.02],[x-.098-.024*s,y-.134,z+s*.022]];
  g.add(limb(P,[.0055,.0046,.004,.004],RED,8,34),ball([P[3]![0]-.012,P[3]![1]-.006,P[3]![2]],[.022,.0095,.006],LIT,[0,0,.45]));
  const p=surf(.11,s*2.05);
  g.add(fin([[p[0]+.008,p[1]+.008,p[2]],[p[0]-.008,p[1]-.008,p[2]]],[[p[0]-.012,p[1]+.012,p[2]+s*.01],[p[0]-.038,p[1]-.008,p[2]+s*.02],[p[0]-.022,p[1]-.022,p[2]+s*.014]],"#b9555c","#f08a80",{rays:4}));
  /* a round, quiet eye */
  const e=surf(.038,s*1.12,.95);
  g.add(ball(e,[.018,.017,.01],"#54697f"),ball([e[0],e[1],e[2]+s*.006],[.0135,.0125,.007],"#b9c6d2"),ball([e[0]+.002,e[1]-.001,e[2]+s*.011],[.0085,.0085,.0045],"#0b1017"),ball([e[0]+.0055,e[1]+.0035,e[2]+s*.015],.003,"#ffffff"));
  g.add(limb([[e[0]+.021,e[1]+.006,e[2]+s*.006],[e[0],e[1]+.016,e[2]+s*.011],[e[0]-.022,e[1]+.008,e[2]+s*.003]],[.003,.0055,.003],"#7a90a8",8,16));
  g.add(line(N(5,i=>surf(.004+.052*i,s*(.75+.25*i),1.03)),.0035,"#5a718a"))}
 return g}
export default {id:"sea_serpent",len:290,ppl:290,make,move,rot:[.03,-.13,0],line:5} as Creature;
