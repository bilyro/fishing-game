import {T,C,mix,ss,cr,grid,ball,limb,fin,N} from "../kit";
import type {V,Creature} from "../kit";
const SPAN=.42,cl=(x:number)=>Math.max(0,x);
const L=(q:number)=>.14+.35*Math.pow(cl(1-Math.pow(q,1.55)),.8),R=(q:number)=>.14-.36*Math.pow(cl(1-Math.pow(q,1.9)),.75);
const H=cr([[0,.12],[.18,.105],[.36,.055],[.6,.034],[.85,.022],[1,.008]]);
const top=(x:number,z:number)=>{const q=Math.min(1,Math.abs(z)/SPAN),m=(L(q)+R(q))/2,h=(L(q)-R(q))/2;return H(q)*Math.sqrt(cl(1-((x-m)/h)**2))};
const SPOTS:[number,number,number][]=[[.13,.0,.026],[.0,.09,.027],[.0,-.09,.027],[-.1,.0,.025],[.19,.16,.027],[.19,-.16,.027],[.07,.2,.03],[.07,-.2,.03],[-.08,.17,.025],[-.08,-.17,.025],[.16,.28,.026],[.16,-.28,.026],[.05,.3,.022],[.05,-.3,.022],[.3,.17,.02],[.3,-.17,.02]];
function make(){const g=new T.Group();
 g.add(grid(220,200,(u,v)=>{const s=Math.sin((u-.5)*Math.PI),q=Math.abs(s),a=v*Math.PI*2,m=(L(q)+R(q))/2,h=(L(q)-R(q))/2,y=Math.sin(a);return[m+h*Math.cos(a),H(q)*y*(y>0?1:.45),s*SPAN]},(u,v)=>{
  const s=Math.sin((u-.5)*Math.PI),q=Math.abs(s),a=v*Math.PI*2,m=(L(q)+R(q))/2,h=(L(q)-R(q))/2,x=m+h*Math.cos(a),z=s*SPAN;
  if(Math.sin(a)<0)return C("#f3ecd2");
  const e=Math.min((1-q)*SPAN*.8,h*(1-Math.abs(Math.cos(a))));
  let c=mix("#bd9f60","#977b4a",ss(0,.7,q));c=mix(c,"#6d5733",.75*(1-ss(.03,.07,Math.abs(z)))*(1-ss(.1,.22,x)));
  for(const p of SPOTS){const d=Math.hypot(x-p[0],z-p[1]);if(d<p[2]+.013)c=C("#4c3e2a");if(d<p[2])c=C("#3fa0f0")}
  if(e<.026)c=C("#dcc78e");return c}));
 for(const s of[-1,1]){
  g.add(fin([[-.13,.0,s*.03],[-.12,.0,s*.12]],[[-.24,0,s*.03],[-.28,0,s*.08],[-.25,0,s*.14],[-.15,0,s*.15]],"#977b4a","#c6ad74",{rays:4,out:[0,1,0]}));
  const x=.3,z=s*.078,y=top(x,z);
  g.add(ball([x-.01,y-.004,z],[.05,.04,.042],"#a88c54"));
  g.add(ball([x+.012,y+.024,z+.012],[.036,.034,.034],"#ffd75a"));g.add(ball([x+.024,y+.044,z+.022],[.02,.02,.02],"#0b0f12"));
 }
 g.add(limb([[-.18,.015,0],[-.32,.03,0],[-.48,.03,0],[-.64,.02,0],[-.78,.03,0]],[.045,.036,.031,.027,.014],t=>t<.35?C("#977b4a"):Math.sin(t*34)>0?C("#62a9e0"):C("#6d5733")));
 g.add(limb([[-.34,.04,0],[-.41,.12,0],[-.52,.19,0]],[.032,.029,.012],()=>C("#fff6d8"),12,14));
 return g}
export default {id:"stingray",len:64,make,rot:[.85,-.38,.02],move:(x,y,z,ph)=>{const w=Math.pow(Math.min(1,Math.abs(z)/SPAN),1.6),k=Math.pow(cl(-.12-x),1.3);return[x,y+.095*w*Math.sin(ph+x*9)+.02*Math.sin(ph)*k,z*(1-.03*w)+.26*k*Math.sin(ph+x*6)]}} as Creature;
