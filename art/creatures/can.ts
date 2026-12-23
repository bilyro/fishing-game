import {T,C,mix,ss,grid,ball,limb,N} from "../kit";
import type {V,Creature} from "../kit";
const R=.285,L=.64;
function can(){const g=new T.Group(),q=new T.Group();
 const nz=(a:number,y:number)=>Math.sin(a*3+y*9)+Math.sin(a*5.3-y*14+1)*.7+Math.sin(a*2.1+y*23+2)*.5;
 const rad=(y:number)=>{const lab=y>-.2&&y<.17;return R+(lab?.004:.012*Math.sin((y+.32)*Math.PI*2/.086))};
 // wall: bare ridged tin at both ends, a torn label in the middle
 g.add(grid(200,150,(u,v)=>{const a=u*Math.PI*2,y=-L/2+L*v,r=rad(y);return[Math.sin(a)*r,y,Math.cos(a)*r]},(u,v)=>{let a=u*Math.PI*2;if(a>Math.PI)a-=Math.PI*2;const y=-L/2+L*v;
  const top=.165+.022*Math.sin(a*9)+.016*Math.sin(a*17),tear=a>.42+.1*Math.sin(y*30)&&y>-.02+.35*(1.2-a)*.5+.03*Math.sin(a*20),lab=y>-.195+.012*Math.sin(a*13)&&y<top&&!tear;
  if(lab){if(y>.09)return C("#f3e3bd");if(y<-.13)return C("#f3e3bd");const X=a*R+.05,Y=Math.abs(y+.02);if(Math.hypot(X/.085,Y/.052)<1||(X<-.06&&X>-.135&&Y<(-X-.05)*.75))return C(Math.hypot(X-.045,y+.005)<.014?"#5a2430":"#ffd98a");return C(nz(a,y)>1.45?"#e58a78":"#cf4f4a")}
  let c=mix("#7d8b93","#c6d2d6",.5+.5*Math.sin((y+.32)*Math.PI*2/.086));const n=nz(a,y);if(n>.75||y<-.285)c=C("#b5602c");if(n>1.3)c=C("#8a3f20");return c}));
 // rims, inside, base
 const ring=(y:number,r:number,w:number,c:string)=>g.add(limb(N(33,i=>[Math.sin(i*Math.PI*2)*r,y,Math.cos(i*Math.PI*2)*r]),[w,w,w],c,12,110));
 ring(L/2,R+.006,.02,"#dfe8ea");ring(-L/2,R+.004,.02,"#9a5530");
 g.add(grid(80,20,(u,v)=>{const a=u*Math.PI*2,r=(R-.012)*(v>.8?(1-v)*5:1);return[Math.sin(a)*r,L/2-.5*Math.min(1,v/.8),Math.cos(a)*r]},(u,v)=>mix("#8a5236","#2a1a20",v*2.2)));
 g.add(grid(60,4,(u,v)=>{const a=u*Math.PI*2;return[Math.sin(a)*R*v,-L/2,Math.cos(a)*R*v]},()=>C("#7b4a30")));
 // lid: a flat disc as wide as the can, still joined at the back rim and bent over; a few teeth on the cut edge
 const lid=new T.Group(),teeth=[-2.0,-1.35,-.6,.15,.75,1.5,2.1];
 lid.add(grid(260,30,(u,v)=>{const a=u*Math.PI*2,sa=a>Math.PI?a-Math.PI*2:a;let j=0;for(const t of teeth)j=Math.max(j,.055*(1-Math.abs(sa-t)/.13));const r=(R+j*ss(.8,1,v))*v;return[Math.sin(a)*r,0,R-.022+Math.cos(a)*r]},(u,v)=>{const a=u*Math.PI*2,x=Math.sin(a)*v,z=Math.cos(a)*v;
  if(Math.hypot((x-.62)/.26,(z-.55)/.4)<1||Math.hypot((x+.3)/.24,(z-.12)/.2)<1)return C("#8f4a24");if(v>.88)return C("#a0aebe");if(v>.56&&v<.74)return C("#4c576a");return C(v<.56?"#74829a":"#8593a8")}));
 lid.position.set(0,L/2+.012,-R);lid.rotation.x=-2.95;g.add(lid);
 q.add(g);g.rotation.set(.45,0,0);const z=new T.Group();z.add(q);q.rotation.z=-.42;return z}
export default {id:"can",len:42,make:can,rot:[0,0,0],line:4,move:(x,y,z,ph)=>{const a=.11*Math.sin(ph),c=Math.cos(a),s=Math.sin(a),X=x+a*-.12,Y=y+.36;return[X*c-Y*s,X*s+Y*c-.36+.01*Math.cos(ph*2),z]}} as Creature;
