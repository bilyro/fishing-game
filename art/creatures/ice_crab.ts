import {T,C,mix,ss,grid,ball,limb,line,N} from "../kit";
import type {V,Creature} from "../kit";
// parts that move on their own are built at z+10*k; move() reads k and puts them back
const tag=<O extends T.Object3D>(o:O,k:number)=>{o.position.z+=10*k;return o};
// one-piece eyeball: pale ring, dark pupil, highlight (no inner outlines)
const eyeball=(at:V,r:number,px:number)=>grid(48,48,(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI;return[at[0]+r*Math.sin(b)*Math.cos(a),at[1]+r*Math.sin(b)*Math.sin(a),at[2]+r*Math.cos(b)]},(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI,x=Math.sin(b)*Math.cos(a),y=Math.sin(b)*Math.sin(a);if(b>1.6)return C("#fff6e2");if(Math.hypot(x-px-.2,y-.3)<.24)return C("#ffffff");return Math.hypot(x-px,(y-.02)*.9)<.55?C("#17111c"):C("#fff6e2")});
const TOP="#7cc0e6",DK="#3f79ad",LT="#ffffff";
const CL:[number,number,number,number][]=[[1,.43,.17,1.42],[-1,-.42,.15,1.08]]; // side, wrist x, y, size
function crab(){const g=new T.Group();
 // carapace: wide dome with a toothed rim
 const rim=(a:number)=>{const c=Math.cos(a),s=Math.sin(a),k=1+.07*Math.pow(Math.abs(Math.sin(a*8)),1.5)*ss(-.2,.2,s);return[.335*Math.sign(c)*Math.pow(Math.abs(c),.8)*k,.23*s*k] as [number,number]};
 const spots:[number,number,number][]=[[0,.42,.055],[.36,.3,.05],[-.36,.3,.05],[.62,.62,.04],[-.62,.62,.04],[.24,.78,.032],[-.24,.78,.032]];
 g.add(grid(160,40,(u,v)=>{const[x,z]=rim(u*Math.PI*2);return[x*v,.03+.21*Math.sqrt(1-v*v*.97)-.02*Math.pow(x*v/.33,2),z*v]},(u,v)=>{const a=u*Math.PI*2,x=Math.cos(a)*v,z=Math.sin(a)*v;let c=mix(TOP,DK,ss(.25,-.7,z)*.8);
  for(const[sx,sz,r]of spots)if(Math.hypot((x-sx)*.335,(z-sz)*.23)<r)c=C("#e6f7ff");if(v>.93)c=C("#d2eefb");return c}));
 // face and belly
 g.add(grid(80,30,(u,v)=>{const[x,z]=rim(u*Math.PI*2),k=Math.cos(v*Math.PI/2);return[x*.95*Math.pow(k,.7),.05-.2*Math.sin(v*Math.PI/2),z*.95*Math.pow(k,.6)]},(u,v)=>mix("#b9e0f3",LT,ss(.1,.5,v))));
 for(const s of[-1,1]){g.add(limb([[s*.035,.035,.225],[s*.045,-.03,.225],[s*.03,-.085,.19]],[.03,.034,.018],"#a9d6ee"));
  g.add(limb([[s*.1,.1,.17],[s*.12,.2,.2],[s*.13,.29,.2]],[.034,.028,.03],TOP));
  g.add(eyeball([s*.13,.33,.21],.072,-s*.1))}
 // legs
 for(const s of[-1,1])for(let i=0;i<4;i++){const kx=[.6,.56,.47,.33][i]!,ky=[.08,-.01,-.1,-.17][i]!,fx=[.72,.64,.51,.33][i]!,fy=[-.16,-.28,-.36,-.4][i]!,z=-.1+i*.055;
  g.add(tag(limb([[s*.2,-.04,z],[s*(.2+(kx-.2)*.55),ky*.6-.0,z],[s*kx,ky,z],[s*(kx+(fx-kx)*.75),(ky+fy)/2,z],[s*fx,fy,z]],[.04,.048,.044,.034,.01],t=>t>.86?C("#24507f"):t>.5&&t<.6?C("#e6f7ff"):mix(TOP,DK,i<2?.35:.05)),(s>0?1:5)+i))}
 // arms and claws
 CL.forEach(([s,wx,wy,k],i)=>{g.add(tag(limb([[s*.24,.0,.12],[s*.34,.0,.17],[s*.42,.07,.17],[wx,wy,.15]],[.04,.05,.046,.038],TOP),11+i));
  const q=()=>{const h=new T.Group();h.position.set(wx,wy,.15);h.scale.set(s*k,k,k);h.rotation.z=s*.12;return h},h=q(),d=q();
  const fcol=(t:number)=>t>.72?C("#24507f"):mix(TOP,"#93d0ee",t);
  h.add(limb([[0,.0,0],[.005,.06,0],[0,.115,0]],[.042,.079,.07],(t,a)=>mix(TOP,"#ffffff",ss(.0,-.9,Math.sin(a))*.0+ss(.5,0,t)*.35)));
  h.add(limb([[.035,.11,0],[.075,.175,.0],[.055,.24,0],[.0,.275,0]],[.052,.045,.032,.01],fcol));
  h.add(ball([.012,.062,.07],[.022,.018,.012],"#e6f7ff"));
  d.add(limb([[-.04,.105,.01],[-.085,.15,.01],[-.085,.205,.01],[-.05,.245,.01]],[.036,.034,.026,.009],fcol));
  g.add(tag(h,11+i),tag(d,13+i))});
 return g}
const rotAt=(x:number,y:number,hx:number,hy:number,a:number):[number,number]=>{const c=Math.cos(a),s=Math.sin(a);return[hx+(x-hx)*c-(y-hy)*s,hy+(x-hx)*s+(y-hy)*c]};
export default {id:"ice_crab",len:52,ppl:60,make:crab,rot:[.3,-.06,0],line:3,move:(x,y,z,ph)=>{const p=pose(x,y,z,ph);return[p[0]*.8,p[1]*.8,p[2]*.8]}} as Creature;
function pose(x:number,y:number,z:number,ph:number):V{const k=Math.round(z/10);z-=10*k;const bob=.012*Math.sin(ph*2);
 if(k===0)return[x,y+bob,z];
 if(k<=8){const s=Math.sign(x)||1,w=ss(.2,.5,Math.abs(x)*.6+Math.max(0,-y)*.8),p=ph+k*Math.PI*.9;return[x+Math.cos(p)*.04*w,y+bob*(1-w)+Math.max(0,Math.sin(p))*.06*w,z]}
 const i=(k-11)%2,[s,wx,wy,q]=CL[i]!;
 if(k>=13){const a=s*.12,hx=wx+(s*-.04*Math.cos(a)-.1*Math.sin(a))*q,hy=wy+(s*-.04*Math.sin(a)+.1*Math.cos(a))*q;[x,y]=rotAt(x,y,hx,hy,s*(.05+.22*Math.sin(ph+i*2.2)))}
 const w=ss(.24,.4,Math.abs(x)+Math.max(0,y));[x,y]=rotAt(x,y,s*.28,0,s*.07*Math.sin(ph+i*1.6)*w);return[x,y+bob,z]}
