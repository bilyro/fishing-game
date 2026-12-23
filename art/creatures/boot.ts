import {T,C,mix,ss,cr,grid,ball,limb,line,N} from "../kit";
import type {V,Key,Creature} from "../kit";
const tag=<O extends T.Object3D>(o:O,k:number)=>{o.position.z+=10*k;return o};
const LE="#a87446",LD="#74492c",LL="#cc9860";
// the upper is a stack of horizontal slices from the welt (y=-.3) to the cuff (y=.46)
const xl=cr([[-.32,-.36],[-.22,-.385],[-.08,-.36],[.08,-.325],[.3,-.355],[.46,-.375]] as Key[]);
const xr=cr([[-.32,.47],[-.24,.5],[-.16,.49],[-.09,.44],[-.03,.3],[.04,.12],[.14,.005],[.3,.0],[.46,.02]] as Key[]);
const zw=cr([[-.32,.16],[-.2,.165],[-.06,.135],[.1,.12],[.3,.14],[.46,.15]] as Key[]);
const P=(y:number,a:number,k=1):V=>{const l=xl(y),r=xr(y),m=(l+r)/2,h=(r-l)/2,c=Math.cos(a),s=Math.sin(a);return[m+h*k*Math.sign(c)*Math.pow(Math.abs(c),.9),y,zw(y)*k*Math.sign(s)*Math.pow(Math.abs(s),.75)]};
const on=(x:number,y:number,k=1.02):V=>{const l=xl(y),r=xr(y),m=(l+r)/2,h=(r-l)/2,c=Math.min(1,Math.max(-1,(x-m)/h));return P(y,Math.acos(Math.sign(c)*Math.pow(Math.abs(c),1/.9)),k)};
function boot(){const g=new T.Group();
 g.add(grid(110,90,(u,v)=>P(-.3+.76*u,v*Math.PI*2),(u,v)=>{const p=P(-.3+.76*u,v*Math.PI*2),[x,y]=p;let c=mix(LD,LE,ss(-.32,-.12,y));c=mix(c,LL,.55*ss(.1,.4,Math.sin(x*11+y*7)*Math.sin(y*13-x*5)));
  if(x>.235+.05*Math.cos(y*14))c=mix("#8a5a34",LL,ss(-.26,-.12,y));           // toe cap
  if(x<-.235-.3*Math.max(0,y+.02)&&y<.12)c=C("#85542f");                         // heel counter
  if(y>.39)c=C("#7c4d2c");return c}));
 // cuff and dark opening
 g.add(limb(N(25,i=>P(.455,i*Math.PI*2,1.0)),[.024,.024,.024],"#d6a56c",12,90));
 g.add(grid(40,10,(u,v)=>{const p=P(.455,u*Math.PI*2,1-v*.98);return[p[0],p[1]-.0-v*.03,p[2]]},(u,v)=>mix("#4a2c1e","#241512",v*1.5)));
 // seams
 g.add(line(N(9,i=>on(.225+.05*Math.cos((-.29+.17*i)*14),-.29+.17*i)),.012,"#5b3520"));
 // tongue and laces up the front
 g.add(limb([on(.12,-.02,1),on(.02,.08,1.03),on(-.01,.26,1.05),[.05,.45,.03],[.1,.53,.02]],[.03,.045,.05,.055,.035],"#c08a52"));
 for(let i=0;i<4;i++){const y=.33-i*.1,x=-.1+(i>2?.035:0),e=on(x,y,1.03);const f:V=[xr(y)+.02,y+.02,.03];
  g.add(line([e,[(e[0]+f[0])/2+.01,y+.012,(e[2]+f[2])/2+.05],f],.02,"#fbeecb"));g.add(ball(e,[.026,.026,.012],"#f0c860"))}
 g.add(tag(limb([[.03,.37,.06],[.1,.33,.1],[.12,.24,.1],[.105,.15,.12]],[.026,.031,.031,.034],"#f2e4c0"),2));
 // patch with stitches, and a hole
 g.add(grid(12,12,(u,v)=>on(-.3+.17*u+.02*v,.0+.17*v-.02*u,1.04),(u,v)=>(u<.14||u>.86||v<.14||v>.86)?C("#e6c288"):C("#5f8a94")));
 g.add(grid(30,6,(u,v)=>{const a=u*Math.PI*2,r=v*(1+.1*Math.sin(a*3+1));return on(.06+.07*r*Math.cos(a),-.17+.05*r*Math.sin(a),1.02)},(u,v)=>v>.8?C("#dcae74"):C("#2a1718")));
 // sole: heel to mid is fixed, the toe end hangs open
 const drop=(x:number)=>.125*Math.pow(ss(.16,.6,x)*1.3,1.2);
 const so=(y0:number,y1:number,c1:string,c2:string,k:number)=>grid(90,24,(u,v)=>{const a=u*Math.PI*2,q=v<.25?v*4:v>.75?(1-v)*4:1,p=P(-.3,a,k*q),y=v<.25?y1:v>.75?y0:y1+(y0-y1)*(v-.25)*2;return[p[0]+(p[0]>0?.02*q:0),y-drop(p[0]),p[2]]},(u,v)=>mix(c1,c2,ss(.3,.7,v)));
 g.add(tag(so(-.375,-.305,"#9c8268","#4a3630",1.03),1));
 g.add(grid(40,16,(u,v)=>{const a=u*Math.PI*2,q=v<.8?1:(1-v)*5;return[-.265+.135*Math.cos(a)*q,-.37-.075*Math.min(1,v/.8),.165*Math.sin(a)*q]},()=>C("#54362a")));
 g.add(grid(40,8,(u,v)=>{const a=u*Math.PI*2,p=P(-.298,a,.97*(1-v));return p},()=>C("#3a1c1c")));
 for(let i=0;i<4;i++)g.add(ball([.44-i*.055,-.318,.09+i*.018],[.009,.02,.009],"#f3e6c4"));
 // weed
 const W=(p:V[],r:number,c:string)=>g.add(tag(limb(p,[r*1.2,r*1.35,r*1.15,r*.6],(t)=>mix(c,"#a6e05a",ss(.4,1,t)*.6)),3));
 W([[-.3,.47,.12],[-.36,.36,.19],[-.33,.2,.2],[-.39,.03,.2]],.024,"#3fa050");W([[-.24,.48,.13],[-.24,.4,.19],[-.2,.31,.19],[-.225,.2,.2]],.021,"#56b84e");W([[-.33,.47,.05],[-.43,.4,.1],[-.45,.25,.1],[-.42,.13,.1]],.02,"#2f8a4c");
 return g}
export default {id:"boot",len:58,make:boot,rot:[.34,-.26,0],line:3,move:(x,y,z,ph)=>{const k=Math.round(z/10);z-=10*k;
 if(k===1)y-=.05*ss(.12,.5,x)*Math.sin(ph+.6);if(k===2){const w=ss(.34,.12,y);x+=.035*w*Math.sin(ph-1)}if(k===3){const w=ss(.46,.1,y);x+=.045*w*Math.sin(ph-(.46-y)*5)}
 const a=.055*Math.sin(ph),c=Math.cos(a),s=Math.sin(a);return[x*c-y*s,x*s+y*c+.018*Math.sin(ph+1.2),z]}} as Creature;
