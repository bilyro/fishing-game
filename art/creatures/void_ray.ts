import {T,C,mix,ss,cr,grid,ball,limb,N} from "../kit";
import type {V,Creature} from "../kit";
const SPAN=.6,cl=(x:number)=>Math.max(0,x);
// scythe wings with a scalloped trailing edge
const L=cr([[0,.4],[.1,.375],[.2,.3],[.35,.25],[.55,.2],[.75,.08],[.9,-.12],[1,-.36]]),R0=cr([[0,-.2],[.15,-.2],[.35,-.1],[.6,-.1],[.8,-.17],[1,-.375]]);
const R=(q:number)=>{const f=q*3.6%1;return q>.1&&q<.95?R0(q)-.075*Math.pow(Math.abs(f*2-1),1.5)*ss(.1,.25,q)*(1-ss(.85,.95,q))+.02:R0(q)};
const H=cr([[0,.105],[.12,.095],[.25,.06],[.5,.034],[.8,.018],[1,.006]]);
const top=(x:number,z:number)=>{const q=Math.min(1,Math.abs(z)/SPAN),m=(L(q)+R(q))/2,h=(L(q)-R(q))/2;return H(q)*Math.sqrt(cl(1-((x-m)/h)**2))};
const G="#c9a6ff",lit=(m:T.Mesh,c:string,h:number)=>{const k=m.material as any;k.emissive=C(c);k.emissiveIntensity=1.1;m.userData.halo=h;return m};
function make(){const g=new T.Group();
 g.add(grid(320,220,(u,v)=>{const s=Math.sin((u-.5)*Math.PI),q=Math.abs(s),a=v*Math.PI*2,m=(L(q)+R(q))/2,h=(L(q)-R(q))/2,y=Math.sin(a);return[m+h*Math.cos(a),H(q)*y*(y>0?1:.55),s*SPAN]},(u,v)=>{
  const s=Math.sin((u-.5)*Math.PI),q=Math.abs(s),a=v*Math.PI*2,m=(L(q)+R(q))/2,h=(L(q)-R(q))/2,x=m+h*Math.cos(a),z=Math.abs(s*SPAN);
  if(Math.sin(a)<0)return mix("#8a5fd0","#5a3a96",ss(.2,.9,q));
  let c=mix("#5b3a98","#432a78",ss(.0,.75,q));c=mix(c,"#7a45b8",.7*Math.exp(-(((x-.06)/.1)**2+((z-.24)/.12)**2)));
  c=mix(c,"#2c1a58",.9*(1-ss(.02,.05,z))*(1-ss(.14,.24,x)));return c}));
 for(const s of[-1,1]){
  const P=(x:number,z:number,o=.012):V=>[x,top(x,s*z)+o,s*z];
  // glowing leading and trailing edges
  g.add(lit(limb(N(16,i=>{const q=.24+.76*i;return[L(q)-.004,0.004,s*q*SPAN] as V}),[.009,.013,.012,.007],()=>C(G),10,90),"#a56bff",4));
  g.add(lit(limb(N(40,i=>{const q=.2+.78*i;return[R(q),0,s*q*SPAN] as V}),[.006,.008,.008,.006],()=>C("#9a6cf0"),8,140),"#8a55f0",0));
  // constellation
  const st:[number,number,number][]=[[.2,.1,.017],[.1,.19,.022],[.15,.3,.015],[.03,.37,.02],[-.04,.25,.015],[-.09,.11,.018],[-.09,.47,.014]];
  for(const[i,j]of[[0,1],[1,2],[2,3],[3,6],[1,4],[4,5]])g.add(lit(limb(N(5,t=>P(st[i!]![0]+(st[j!]![0]-st[i!]![0])*t,st[i!]![1]+(st[j!]![1]-st[i!]![1])*t,.006)),[.006,.006],()=>C("#8f63d8"),8,20),G,0));
  for(const[x,z,r]of st)g.add(lit(ball(P(x,z),[r,r*.7,r],"#f6ecff"),G,3));
  // curled horns
  g.add(limb([[.33,.0,s*.1],[.42,.01,s*.15],[.51,.03,s*.15],[.56,.07,s*.1]],[.042,.034,.022,.009],t=>mix("#5b3a98","#a077e6",ss(.4,1,t)),20,30,.7));
  g.add(lit(ball([.31,.045,s*.115],[.028,.024,.024],"#fff2b8"),"#ffd9ff",3));
  // twin ribbon tails
  g.add(limb([[-.17,.0,s*.03],[-.32,.02,s*.07],[-.5,.02,s*.09],[-.72,.03,s*.17]],[.034,.022,.017,.008],t=>mix("#5b3a98","#8f63d8",t),14,50));
  g.add(lit(ball([-.73,.03,s*.175],[.034,.02,.02],"#f0deff"),G,4));
 }
 return g}
export default {id:"void_ray",len:140,make,rot:[.95,-.42,.03],sat:1.2,move:(x,y,z,ph)=>{const k=cl(-.2-x),q=x<-.4?0:Math.min(1,Math.abs(z)/SPAN),w=Math.pow(q,1.4),an=Math.sin(ph-q*1.4+x*.8),d=.2*w*an;return[x-.03*w*Math.cos(ph),y+d+.01*w-.02*Math.sin(ph-.3)*(1-w)+.16*k*Math.sin(ph+x*5),z*(1-.45*d*d/Math.max(.05,q*q)*.8)+.16*k*Math.sin(ph+x*6)*(1-w)]}} as Creature;
