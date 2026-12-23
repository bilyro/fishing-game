import {T,C,mix,ss,solid,ball,limb,fishBase,fin,N,BL} from "../kit";
import type {V,Key,Creature} from "../kit";
const BIG=true;
const up:Key[]=BIG?[[0,.05],[.03,.12],[.1,.22],[.25,.34],[.45,.4],[.65,.34],[.8,.2],[.9,.09],[1,.05]]:[[0,.045],[.03,.075],[.1,.13],[.22,.195],[.4,.215],[.6,.18],[.78,.11],[.9,.062],[1,.05]];
const dn:Key[]=BIG?[[0,.05],[.03,.12],[.1,.24],[.25,.38],[.45,.44],[.65,.37],[.8,.2],[.9,.08],[1,.045]]:[[0,.045],[.03,.075],[.1,.135],[.22,.205],[.4,.235],[.6,.19],[.78,.1],[.9,.052],[1,.045]];
const sd:Key[]=BIG?[[0,.05],[.03,.12],[.1,.22],[.25,.34],[.45,.39],[.65,.32],[.8,.17],[.9,.06],[1,.02]]:[[0,.045],[.03,.075],[.1,.13],[.22,.175],[.4,.185],[.6,.14],[.78,.07],[.9,.035],[1,.016]];
const SP:[number,number,number][]=[[.46,1.12,.036],[.67,1.2,.034],[.34,1.42,.026],[.87,1.2,.026],[.19,.2,.026]];
const HD=BIG?.09:.0;
function make(){const g=new T.Group();
 const{surf,u,d}=fishBase({up,dn,sd,col:(t,h,a)=>{const b=a>Math.PI?2*Math.PI-a:a,m=BIG?.36:.2;let c=mix("#d0ae7c","#e4cda2",1-ss(-.1,.6,h));if(h<-.22+.05*Math.sin(t*22))c=mix("#fffaf0","#ecdcc2",1-ss(-.95,-.45,h));
  for(const[p,w,e]of[[.36,.075,.62],[.57,.07,.5],[.77,.05,.45]] as V[])if(h>e+.35*((t-p)/w)**2)c=C("#70492c");
  if(h>-.15)for(const[p,q,r]of SP)if(Math.hypot((t-p)*BL,(b-q)*m)<r*(BIG?1.45:1.2))c=C("#38281e");return c}},g);
 const x=(t:number)=>.5-BL*t,F1="#b7a67a",F2="#ddd0a4";
 // spines
 const n=BIG?64:34;for(let i=0;i<n;i++){const j=i>>1,jj=(j+.5)/(n/2),a=BIG?Math.PI*((j*.618+.03)%1):Math.PI*((j*.7549+.31)%1),t=BIG?.1+.74*jj:.3+.5*((j*.5698+.17)%1),s=i%2?1:-1;if(!BIG&&a<.8&&t<.5)continue;if(t<.33&&a>.45&&a<2.1)continue;if(t>.38&&t<.62&&a>1.35&&a<2.1)continue;const q=surf(t,s*a),e=.004,q1=surf(t+e,s*a),q2=surf(t,s*a+e);
  const nn=new T.Vector3(q1[0]-q[0],q1[1]-q[1],q1[2]-q[2]).cross(new T.Vector3(q2[0]-q[0],q2[1]-q[1],q2[2]-q[2])).normalize();if(nn.dot(new T.Vector3(q[0]-.14,q[1],q[2]))<0)nn.negate();
  if(!BIG)nn.add(new T.Vector3(-1.5,0,0)).normalize();const l=BIG?.15:.085;
  const c=solid(new T.CylinderGeometry(BIG?.009:.006,BIG?.036:.026,l,10),BIG?"#f2e8d2":"#f2e8d2");c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),nn);c.position.set(q[0]+nn.x*l*.42,q[1]+nn.y*l*.42,q[2]+nn.z*l*.42);g.add(c)}
 const k=BIG?.72:1;
 g.add(fin([[x(.76),u(.76)*.9,0],[x(.88),u(.88)*.9,0]],[[x(.75),u(.76)+.02,0],[x(.84),u(.8)+.12*k,0],[x(.95),u(.88)+.11*k,0],[x(.93),u(.9)+.01,0]],F1,F2,{rays:6}));
 g.add(fin([[x(.78),-d(.78)*.9,0],[x(.88),-d(.88)*.9,0]],[[x(.77),-d(.78)-.02,0],[x(.86),-d(.82)-.1*k,0],[x(.96),-d(.88)-.08*k,0],[x(.93),-d(.9)-.01,0]],F1,F2,{rays:6}));
 g.add(fin([[x(.97),.05,0],[x(.99),0,0],[x(.97),-.045,0]],[[x(1),.06,0],[x(1.12),.12*k,0],[x(1.22),.09*k,0],[x(1.24),0,0],[x(1.22),-.09*k,0],[x(1.12),-.12*k,0],[x(1),-.055,0]],F1,F2,{rays:8}));
 for(const s of[-1,1]){const p=surf(BIG?.42:.4,s*1.75);g.add(fin([[p[0],p[1]+.05*k,p[2]*.97],[p[0]-.005,p[1]-.05*k,p[2]*.97]],[[p[0]-.03,p[1]+.09*k,p[2]+s*.04],[p[0]-.13*k,p[1]+.09*k,p[2]+s*.09],[p[0]-.16*k,p[1],p[2]+s*.1],[p[0]-.13*k,p[1]-.09*k,p[2]+s*.09],[p[0]-.03,p[1]-.09*k,p[2]+s*.04]],F1,F2,{rays:7}));
  const e=surf(BIG?.13:.15,s*(BIG?1.22:1.1)),r=BIG?.078:.066;
  g.add(ball([e[0],e[1],e[2]-s*r*.4],[r,r,r*.8],"#ffffff"));g.add(ball([e[0]+.006,e[1],e[2]+s*r*.12],[r*(BIG?.48:.58),r*(BIG?.48:.58),r*.5],"#12202c"));g.add(ball([e[0]+.022,e[1]+.022,e[2]+s*r*.6],.014,"#ffffff")) }
 // beak
 g.add(ball([BIG?.525:.5,.022,0],[.042,.032,.05],"#fff6e2"));g.add(ball([BIG?.52:.495,-.026,0],[.04,.03,.047],"#f2dcae"));g.add(ball([BIG?.54:.51,-.002,0],[.034,.011,.052],"#5a2f1a"));
 return g}
export default {id:"puffer_big",len:60,make,rot:[.08,-.3,0],move:(x,y,z,ph)=>{const k=Math.pow(Math.max(0,-.16-x),1.3),an=Math.sin(ph+x*4)*k*.75;const f=x<.2?Math.max(0,Math.abs(z)-(BIG?.4:.19)):0;return[x-f*.5*Math.sin(ph*2),y+f*.7*Math.cos(ph*2),z+an]}} as Creature;
