import {T,C,mix,ss,cr,grid,solid,ball,limb,fishBase,fin,line,N,BL} from "../kit";
import type {V,Creature,Move} from "../kit";
const LEN=1.26,X=(t:number)=>.5-LEN*t;
const amp=(x:number)=>.03+.1*ss(.35,-.4,x),cy=(x:number,p:number)=>amp(x)*Math.sin(x*6.2+p+.6);
const wave:Move=(x,y,z,p)=>{const q=Math.min(x,.24),s=(cy(q+.01,p)-cy(q-.01,p))/.02*(x>.24?.45:1),n=Math.hypot(1,s);
 if(x>.2&&y<-.06)y+=.012*Math.sin(p)*ss(.2,.45,x);return[x-y*s/n,cy(q,p)+(x-q)*s+y/n,z+.03*Math.sin(x*6.2+p+1.8)]};
const eye=(g:T.Group,surf:(t:number,a:number)=>V,t:number,a:number,r:number,iris:string,f=.24)=>{for(const s of[-1,1]){const p=surf(t,a*s),z=(k:number)=>p[2]+s*r*k;
 g.add(ball([p[0],p[1],z(0)],[r,r,r*.5],iris),ball([p[0]+r*f,p[1],z(.42)],[r*.56,r*.6,r*.2],"#07090c"),ball([p[0]+r*(f+.28),p[1]+r*.34,z(.62)],[r*.24,r*.24,r*.1],"#ffffff"))}};
function make(){const g=new T.Group();
 const u=cr([[0,.004],[.012,.03],[.05,.052],[.1,.085],[.18,.125],[.3,.12],[.55,.1],[.8,.06],[1,.01]]),d=cr([[0,.004],[.012,.014],[.05,.016],[.1,.03],[.17,.105],[.26,.13],[.5,.105],[.8,.055],[1,.01]]),w=cr([[0,.004],[.012,.024],[.05,.042],[.1,.056],[.18,.078],[.3,.08],[.55,.066],[.8,.036],[1,.006]]);
 const surf=(t:number,a:number,k=1):V=>{const c=Math.cos(a);return[X(t),(c>0?u(t):d(t))*c*k,w(t)*Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.5)*k]};
 const r=(i:number,n:number)=>{const q=Math.sin(i*127.1+n*311.7)*43758.5;return q-Math.floor(q)};
 const S:number[][]=[];for(let i=0;i<22;i++)for(let j=0;j<5;j++)S.push([.15+.039*i+(j%2)*.02+.012*(r(i*7+j,1)-.5),.5+.56*j+.22*(r(i*7+j,2)-.5),.013+.007*r(i*7+j,3)]);
 const skin=(t:number,a:number)=>{const h=Math.cos(a),b=Math.abs(a>Math.PI?a-2*Math.PI:a);let c=mix("#cfca62","#95a03c",ss(-.85,-.1,h));c=mix(c,"#636f2c",ss(.35,.95,h));for(const s of S)if(Math.hypot((t-s[0]!)*LEN,(b-s[1]!)*.1)<s[2]!*(1-.3*t))return C("#a7ad4e");return c};
 g.add(grid(420,180,(q,v)=>surf(Math.pow(q,1.4),v*Math.PI*2),(q,v)=>skin(Math.pow(q,1.4),v*Math.PI*2)));
 g.add(fin(N(12,i=>[X(.15+.84*i),u(.15+.84*i)*.88,0]),N(14,i=>{const t=.14+.85*i;return[X(t),u(Math.min(1,t))+.088*ss(0,.12,i)*(1-.97*ss(.55,1,i)),0]}),"#5c682a","#aeb350",{rays:30,rim:"#c6c66a"}));
 g.add(fin(N(8,i=>[X(.52+.47*i),-d(.52+.47*i)*.88,0]),N(9,i=>{const t=.5+.49*i;return[X(t),-d(Math.min(1,t))-.045*ss(0,.2,i)*(1-.97*ss(.55,1,i)),0]}),"#6c7832","#aeb350",{rays:18,rim:"#c6c66a"}));
 g.add(limb([[X(.17),-.07,0],[X(.1),-.105,0],[X(.045),-.122,0],[X(.012),-.118,0]],[.05,.036,.026,.02],(t,a)=>mix("#95a03c","#cfca62",ss(-.2,.8,-Math.cos(a)*-1))));
 g.add(ball([X(.105),-.05,0],[.075,.05,.036],"#8c1f33"));
 for(const s of[-1,1]){for(let i=0;i<5;i++){const t=.016+.021*i;const c=solid(new T.ConeGeometry(.0105,.045,8),"#ffffff");c.rotation.x=Math.PI;c.position.set(X(t),-d(t)*.7-.016,s*w(t)*.8);g.add(c);
   if(i<4){const e=solid(new T.ConeGeometry(.0105,.042,8),"#ffffff");e.position.set(X(t+.012),-.085,s*.018);g.add(e)}}
  g.add(ball(surf(.2,s*1.75),[.017,.02,.008],"#2e3416"))}
 eye(g,surf,.07,.95,.034,"#ffd23c");return g}
export default {id:"moray",len:78,make,move:wave} as Creature;
