import {T,C,mix,ss,cr,grid,ball,limb,fin,N} from "../kit";
import type {V,Creature} from "../kit";
const SPAN=.66,cl=(x:number)=>Math.max(0,x);
const L=cr([[0,.36],[.12,.355],[.2,.31],[.32,.27],[.5,.215],[.7,.1],[.88,-.06],[1,-.2]]),R=cr([[0,-.24],[.12,-.235],[.25,-.16],[.45,-.07],[.65,-.055],[.85,-.12],[1,-.215]]);
const H=cr([[0,.105],[.12,.095],[.25,.062],[.5,.034],[.8,.018],[1,.006]]);
const top=(x:number,z:number)=>{const q=Math.min(1,Math.abs(z)/SPAN),m=(L(q)+R(q))/2,h=(L(q)-R(q))/2;return H(q)*Math.sqrt(cl(1-((x-m)/h)**2))};
function make(){const g=new T.Group();
 g.add(grid(300,220,(u,v)=>{const s=Math.sin((u-.5)*Math.PI),q=Math.abs(s),a=v*Math.PI*2,m=(L(q)+R(q))/2,h=(L(q)-R(q))/2,y=Math.sin(a);return[m+h*Math.cos(a),H(q)*y*(y>0?1:.55),s*SPAN]},(u,v)=>{
  const s=Math.sin((u-.5)*Math.PI),q=Math.abs(s),a=v*Math.PI*2,m=(L(q)+R(q))/2,h=(L(q)-R(q))/2,x=m+h*Math.cos(a),z=Math.abs(s*SPAN);
  if(Math.sin(a)<0){let c=C("#eef1f4");if(q>.8||(x-R(q)<.03&&q>.2))c=C("#6c727c");for(let i=0;i<5;i++)if(Math.abs(x-(.17-i*.045)-.1*(z-.1))<.009&&z>.07&&z<.16)c=C("#4a4e56");return c}
  let c=mix("#41464f","#2d3139",ss(.1,.8,q));c=mix(c,"#1d2027",.8*(1-ss(.02,.05,z))*(1-ss(.16,.26,x)));
  // white shoulder hooks
  const f=.235-1.0*(z-.08)*.35,b=f-.1+.32*Math.abs(z-.17);if(z>.065&&z<.33&&x<f&&x>b)c=C("#f2f7ff");
  if(x-R(q)<.018&&q>.15)c=C("#6c727b");if(L(q)-x<.026&&q>.2&&q<.88)c=C("#eef1f4");if(q>.9)c=C("#181a20");return c}));
 for(const s of[-1,1]){
  g.add(limb([[.31,.0,s*.125],[.4,.0,s*.15],[.48,-.015,s*.135],[.53,-.035,s*.1]],[.045,.042,.034,.014],t=>t>.66?C("#eef1f4"):C("#353a42"),24,30,.6));
  g.add(ball([.29,.025,s*.145],[.034,.03,.026],"#dfe9f7"));g.add(ball([.297,.032,s*.158],[.02,.02,.018],"#0a0d14"));
 }
 g.add(grid(40,8,(u,v)=>{const z=(u-.5)*.23;return[.362+.016*Math.sin(v*Math.PI)-.1*z*z,-.06+.085*v,z]},(u,v)=>v<.36?C("#eef1f4"):C("#10131f")));
 g.add(fin([[-.14,.05,0],[-.22,.02,0]],[[-.17,.1,0],[-.24,.1,0],[-.25,.03,0]],"#2d3139","#1d2027",{rays:0}));
 g.add(limb([[-.2,.0,0],[-.36,.01,0],[-.52,.005,0],[-.7,.015,0]],[.03,.016,.012,.008],()=>C("#23262d")));
 return g}
export default {id:"ray",len:134,make,sat:1.25,rot:[.95,-.45,.03],move:(x,y,z,ph)=>{const q=Math.min(1,Math.abs(z)/SPAN),w=Math.pow(q,1.45),an=Math.sin(ph-q*1.1+x*.8),d=.21*w*an,k=cl(-.2-x);return[x-.03*w*Math.cos(ph),y+d+.01*w-.025*Math.sin(ph-.3)*(1-w)+.12*k*Math.sin(ph-1.5),z*(1-.55*d*d/Math.max(.05,q*q)*.8)+.1*k*Math.sin(ph+x*4)]}} as Creature;
