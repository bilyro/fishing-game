import {T,C,mix,ss,cr,grid,ball,limb,fin,N} from "../kit";
import type {V,Key,Creature} from "../kit";
// modelled directly in the view plane: back tilted towards the viewer, skirt fin all round
const cx=-.17,a=.31,b=.185,hi="#bd8c62",dk="#5c3826",pale="#ecdabc",flat={emissive:"#ffffff",emissiveIntensity:1.1},lit=(m:T.Mesh)=>{m.userData.halo=0;return m};
const el=(x:number)=>Math.sqrt(Math.max(0,1-Math.pow((x-cx)/a,2)));
function make(){const g=new T.Group();
 // skirt
 g.add(grid(150,10,(u,v)=>{const q=(u*2-1)*2.72,k=.9+v*.1,tp=.2+.8*ss(2.72,1.75,Math.abs(q));return[cx-(a*k+.07*v*tp)*Math.cos(q),(b*k+.08*v*tp)*Math.sin(q),-.035]},(u,v)=>v>.72?C("#d9f0e6"):mix("#8f684a","#63b5ae",ss(.2,.7,v))));
 // mantle
 g.add(grid(120,80,(t,w)=>{const x=cx-a+t*(a*1.93),e=el(x),q=w*Math.PI*2;return[x,b*e*Math.cos(q),.13*e*Math.sin(q)]},(t,w)=>{const x=cx-a+t*(a*1.93),h=Math.cos(w*Math.PI*2);
  let c=mix(hi,pale,ss(-.45,-.85,h));const s=Math.sin((x+.075*h*h+.012*Math.sin(h*7))*62);c=mix(c,dk,ss(.05,.2,s)*ss(-.8,-.6,h));return c}));
 // head
 g.add(limb([[.06,.0,.0],[.15,0,.01],[.24,-.005,.01]],[.115,.105,.075],(t,q)=>mix(hi,"#9f7350",ss(.3,.7,Math.sin(t*13)))));
 // arms
 const A:[number,number,number,number][]=[[.055,.135,.43,-.03],[.025,.05,.5,.0],[-.012,-.03,.51,.03],[-.05,-.12,.45,.0]];
 for(const[y0,y1,x1,z]of A)g.add(limb([[.2,y0,z],[.3,y0*1.25,z+.015],[(.3+x1)/2+.02,(y0+y1)/2+(y1>0?.02:-.01),z+.015],[x1,y1,z]],[.038,.037,.031,.017],(t)=>mix(t>.75?pale:hi,dk,ss(.2,.5,Math.sin(t*20+y0*30))*.75*ss(.85,.7,t))));
 // eyes
 g.add(ball([.165,.088,-.03],[.038,.036,.03],"#7c4e36"));
 g.add(ball([.17,-.035,.085],[.078,.062,.03],"#7c4e36"));g.add(lit(ball([.17,-.035,.1],[.066,.0415,.03],"#ffe58a",[0,0,0],flat)));
 // W pupil: a bar with three upward points, spaced two pixels apart
 const px=1/56,ink=(x:number,y:number,w:number,h:number)=>{const m=ball([0,0,0],1,"#1a100c",[0,0,0],flat);m.geometry=new T.BoxGeometry(w,h,.01);m.position.set(x,y,.14);m.scale.set(1,1,1);g.add(lit(m))},ex=.17,ey=-.036;
 ink(ex,ey-px*.5,px*5,px);for(const k of[-2,0,2])ink(ex+k*px,ey+px*.5,px,px);
 return g}
const move=(x:number,y:number,z:number,ph:number):V=>{const r=Math.hypot((x-cx)/a,y/b),q=Math.abs(Math.atan2(y/b,-(x-cx)/a)),f=Math.max(0,r-.97)*ss(.16,.1,x);
 let X=x,Y=y;if(f>0){const w=Math.sin(q*9-ph)*.14*f;X+=(x-cx)*w*1.1;Y+=y*w*2.2}
 const k=ss(.26,.5,x);Y+=k*.03*Math.sin(ph-x*9+y*14);X+=k*.014*Math.sin(ph+y*25);return[X,Y,z]};
export default {id:"cuttlefish",len:46,make,move,rot:[0,0,0],line:1.2,ppl:56} as Creature;
