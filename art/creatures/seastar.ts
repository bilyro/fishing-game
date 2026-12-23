import {T,C,mix,ss,grid,ball} from "../kit";
import type {V,Creature} from "../kit";
const A5=Math.PI*2/5;
const RM=.53;
/** distance from the centre to the edge in direction a (arm 0 points up) */
const edge=(a:number)=>{let q=((a%A5)+A5*1.5)%A5-A5/2;q=Math.abs(q);// plump tapering arm: half-width w(r) falls towards a round tip
 let lo=.05,hi=RM;const wd=(r:number)=>r>=RM?0:(.2-.235*r)*Math.sqrt(Math.max(0,1-Math.pow(r/RM,7)))+.012*0;for(let i=0;i<26;i++){const m=(lo+hi)/2,x=m*Math.cos(q),y=m*Math.sin(q);if(y<wd(x))lo=m;else hi=m}return lo};
const H=.125;
const zAt=(r:number,a:number)=>{const s=Math.min(1,r/edge(a));return H*(1-.45*r/RM)*Math.sqrt(1-s*s)};
function star(){const g=new T.Group();
 g.add(grid(720,60,(u,v)=>{const a=u*Math.PI*2,e=edge(a),r=e*Math.sin(v*Math.PI/2);return[Math.sin(a)*r,Math.cos(a)*r,zAt(r,a)]},(u,v)=>{const a=u*Math.PI*2,e=edge(a),r=e*Math.sin(v*Math.PI/2),q=((a%A5)+A5*1.5)%A5-A5/2,x=r*Math.cos(q),y=Math.abs(r*Math.sin(q));
  const inner=(.2-.235*x)*.52;let c=C("#5f3b7a");if(y<inner&&x<RM*.93)c=C("#9c6eb4");
  if(x+y*.9>.415)c=C("#b68cc8");
  if(r<.1)c=C("#c6a2d2");if(r<.1&&r>.075)c=C("#5a3874");return c}));
 g.add(grid(200,8,(u,v)=>{const a=u*Math.PI*2,r=edge(a)*v;return[Math.sin(a)*r,Math.cos(a)*r,-.03*(1-v)]},()=>C("#4e3066")));
 const bead=(r:number,a:number,s:number,c="#f0e6ee")=>g.add(ball([Math.sin(a)*r,Math.cos(a)*r,zAt(r,a)+s*.2],[s,s,s*.8],c));
 for(let i=0;i<5;i++){for(let j=0;j<4;j++)bead(.16+j*.092,i*A5,.031-j*.002)}
 bead(0,0,.04);return g}
export default {id:"seastar",len:34,make:star,rot:[-.12,-.18,.12],line:6,move:(x,y,z,ph)=>{const r=Math.hypot(x,y),a=Math.atan2(x,y),w=ss(.1,.55,r),b=.24*w*Math.sin(ph+a*2),A=a+b,R=r*(1-.05*w*(1+Math.sin(ph+a*2+1)));return[Math.sin(A)*R,Math.cos(A)*R,z+.09*w*Math.sin(ph+a*2+1.3)]}} as Creature;
