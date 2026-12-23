import {T,C,mix,ss,ball,limb,fishBase,fin,line,N,BL} from "../kit";
import type {V,Key,Creature} from "../kit";
const RED="#b4542f",WH="#faecd8",DK="#4a1c14";
const flat0=(m:T.Mesh)=>{return m};
const band=(n:number,o=0)=>(t:number)=>{const f=(t*n+o)%1;return f<.5?C(RED):f<.88?C(WH):C(DK)};
function make(){const g=new T.Group();
 const up:Key[]=[[0,.02],[.03,.05],[.1,.095],[.22,.15],[.4,.17],[.6,.135],[.8,.08],[.92,.056],[1,.055]],dn:Key[]=[[0,.03],[.03,.055],[.1,.095],[.22,.135],[.4,.15],[.6,.12],[.8,.07],[.92,.05],[1,.05]],sd:Key[]=[[0,.02],[.03,.045],[.1,.075],[.22,.1],[.4,.105],[.6,.08],[.8,.045],[.92,.025],[1,.014]];
 const{surf,u,d}=fishBase({up,dn,sd,col:(t,h)=>{const k=t+.03*h*h,f=(k*7.2+.25)%1;let c=f<.5?C(RED):f<.6?C(DK):f<.9?C(WH):C(DK);if(t<.1)c=C(RED);if(h<-.8)c=mix(c,"#f0dcc4",.6);return c}},g);
 const x=(t:number)=>.5-BL*t;
 // tall separate dorsal spines
 for(let i=0;i<7;i++){const q=i/6,t=.22+.44*q,l=.24+.12*Math.sin(Math.PI*(q*.8+.15)),b:V=[x(t),u(t)*.9,0],lean=.05+.2*q;
  g.add(flat0(limb([b,[b[0]-lean*.35,b[1]+l*.55,0],[b[0]-lean,b[1]+l,0]],[.027,.026,.018],band(2.6,i%2*.3),10,24)))}
 g.add(fin(N(4,i=>[x(.26+.38*i),u(.26+.38*i)*.9,0]),N(5,i=>[x(.26+.42*i)-.02,u(.26+.38*i)+.04,0]),"#8f4028",RED,{rays:0}));
 g.add(fin(N(3,i=>[x(.7+.17*i),u(.7+.17*i)*.9,0]),[[x(.7),u(.7),0],[x(.78),u(.7)+.11,0],[x(.95),u(.8)+.1,0],[x(.92),u(.9),0]],RED,"#e4c29a",{rays:6}));
 g.add(fin(N(3,i=>[x(.68+.17*i),-d(.68+.17*i)*.9,0]),[[x(.68),-d(.68),0],[x(.78),-d(.7)-.12,0],[x(.95),-d(.8)-.09,0],[x(.92),-d(.9),0]],RED,"#e4c29a",{rays:6}));
 g.add(fin([[x(.97),.05,0],[x(.99),0,0],[x(.97),-.05,0]],[[x(1),.06,0],[x(1.15),.12,0],[x(1.26),.1,0],[x(1.29),0,0],[x(1.26),-.1,0],[x(1.15),-.12,0],[x(1),-.055,0]],RED,"#e4c29a",{rays:8}));
 for(const s of[-1,1]){const p=surf(.34,s*1.9);
  for(let i=0;i<6;i++){const q=i/5,an=2.75+q*1.6,l=.42-.1*Math.abs(q-.45),dx=Math.cos(an),dy=Math.sin(an);
   g.add(flat0(limb([[p[0],p[1]+.03-.06*q,p[2]*.9],[p[0]+dx*l*.5,p[1]+dy*l*.5+.02,p[2]+s*.13],[p[0]+dx*l,p[1]+dy*l-.02,p[2]+s*.17]],[.022,.028,.019],band(2.4,i*.4),10,26)))}
  const w=N(8,i=>{const an=2.75+i*1.75;return[p[0]+Math.cos(an)*.2,p[1]+Math.sin(an)*.2,p[2]+s*.085] as V});
  g.add(fin([[p[0],p[1]+.03,p[2]*.9],[p[0],p[1]-.03,p[2]*.9]],w,"#6a2c1c","#8f4028",{rays:0}));
  const e=surf(.13,s*1.05);const br=(m:T.Mesh,c:string)=>{const k=m.material as any;k.emissive=C(c);k.emissiveIntensity=1.1;m.userData.halo=0;return m};
  g.add(ball([e[0],e[1],e[2]],[.066,.066,.022],DK));g.add(br(ball([e[0],e[1],e[2]+s*.008],[.052,.052,.026],"#fff0a0"),"#fff0a0"));
  g.add(br(ball([e[0]+.008,e[1]-.002,e[2]+s*.02],[.034,.036,.022],"#140c10"),"#140c10"));g.add(br(ball([e[0]+.026,e[1]+.018,e[2]+s*.05],[.016,.016,.01],"#ffffff"),"#ffffff"));
  g.add(flat0(limb([[e[0],e[1]+.04,e[2]],[e[0]+.02,e[1]+.09,e[2]],[e[0]+.01,e[1]+.14,e[2]]],[.026,.024,.016],()=>C(RED),8,12)));
  g.add(line(N(6,i=>surf(.02+.09*i,s*(1.75+.25*i),1.03)),.01,DK))}
 return g}
export default {id:"lionfish",len:42,ppl:60,line:1.7,make,rot:[.08,-.3,0],move:(x,y,z,ph)=>{const k=Math.pow(Math.max(0,.0-x),1.5),r=Math.max(0,Math.abs(z)-.11),h=Math.max(0,y-.16);return[x-r*.5*Math.sin(ph)-h*.16*Math.sin(ph+x*4),y+r*.6*Math.sin(ph+x*3),z+(Math.abs(z)>.12?0:Math.sin(ph+x*4)*k*.4)]}} as Creature;
