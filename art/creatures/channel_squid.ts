import {T,C,mix,ss,cr,grid,ball,limb,fin,N} from "../kit";
import type {V,Key,Creature} from "../kit";
// deep-sea hooked squid: huge ear fins, webbed arms, light organs
const hi="#8f4dff",dk="#3a1a66",mid="#6a2fd0",pale="#d9b0ff",G="#9dfbff";
const R=cr([[0,0],[.03,.035],[.12,.07],[.35,.118],[.65,.145],[.88,.138],[1,.12]] as Key[]),X0=-.52,L=.5;
const lamp=(at:V,r:number,h=0,c=G)=>{const m=ball(at,r,c,[0,0,0],{emissive:c,emissiveIntensity:1.1});m.userData.halo=h;return m};
// arms: end height, end x, hook direction
const A:{p:V[];r:number}[]=[];
for(const s of[1,-1])for(const[k,y,x,z]of[[0,.29,.36,-.05],[1,.2,.44,.0],[2,.115,.49,.03],[3,.035,.52,.05]] as [number,number,number,number][])A.push({r:.032-.002*k,p:[[.08,s*(.075-.018*k),z],[.2,s*(y*.55+.012),z],[x-.08,s*(y*.92),z],[x,s*(y+.012),z],[x+.018,s*(y+.05),z],[x-.03,s*(y+.066),z]]});
function make(){const g=new T.Group();
 const cv=A.map(a=>new T.CatmullRomCurve3(a.p.map(q=>new T.Vector3(...q)))),ord=[0,1,2,3,7,6,5,4];
 // web between neighbouring arms, scalloped
 for(let i=0;i<7;i++){const a=cv[ord[i]!]!,b=cv[ord[i+1]!]!;g.add(grid(30,14,(u,v)=>{const t=u*(.62-.2*Math.sin(v*Math.PI)),q=a.getPoint(t).lerp(b.getPoint(t),v);return[q.x,q.y,-.07]},(u,v)=>mix("#4b1f96",u>.86?"#e58bff":"#a24be0",ss(.2,.9,u))))}
 A.forEach((a,i)=>{g.add(limb(a.p,[a.r,a.r*.95,a.r*.8,a.r*.66,a.r*.55,a.r*.35],(t)=>mix(hi,pale,ss(.55,.95,t))));
  const m=cv[i]!;for(const t of[.3,.52]){const q=m.getPoint(t);if(i%4!==3||t>.4)g.add(lamp([q.x,q.y,q.z+.05],.0135))}
  const e=a.p[5]!;g.add(lamp([e[0]-.008,e[1],e[2]+.03],.022,3))});
 // ear fins
 for(const s of[1,-1])g.add(fin(N(6,i=>[X0+.05+.36*i,s*R((.05+.36*i)/L)*.75,-.03]),[[X0+.03,s*.08,-.03],[X0-.03,s*.22,-.05],[X0+.03,s*.36,-.06],[X0+.17,s*.42,-.06],[X0+.32,s*.36,-.06],[X0+.4,s*.24,-.05],[X0+.42,s*.13,-.03]],"#5a26b8","#b56bff",{rays:11,sc:.03,rim:"#f0a0ff"}));
 // mantle
 g.add(grid(140,80,(t,w)=>{const q=w*Math.PI*2,r=R(t);return[X0+t*L,r*Math.cos(q),r*Math.sin(q)]},(t,w)=>{const h=Math.cos(w*Math.PI*2);let c=mix("#c07bff",hi,ss(-.8,-.3,h));c=mix(c,"#5d24c4",ss(.3,.75,h));if(t>.95)c=C(pale);return c}));
 // head
 g.add(limb([[-.03,0,0],[.05,0,.01],[.12,0,0]],[.1,.1,.085],()=>C("#7c3bec")));
 // light organs along the mantle
 for(let i=0;i<6;i++){const t=.17+i*.14,r=R(t);g.add(lamp([X0+t*L,r*.42,r*.92],.0155));if(i>0)g.add(lamp([X0+(t-.06)*L,-r*.36,r*.93],.0155))}
 // eye
 g.add(ball([.045,-.005,.08],[.07,.07,.03],dk));g.add(lamp([.045,-.005,.1],.054));g.add(lamp([.052,-.005,.13],.032,0,"#1a0838"));g.add(lamp([.066,.014,.165],.0135,0,"#ffffff"));
 return g}
const move=(x:number,y:number,z:number,ph:number):V=>{let X=x,Y=y;if(z<-.02&&x<X0+.44){const r=R(Math.max(0,Math.min(1,(x-X0)/L)))*.8,f=Math.max(0,Math.abs(y)-r);Y=Math.sign(y)*(Math.abs(y)-f*(.2+.24*Math.sin(ph-(x-X0)*3)));X-=f*.22*Math.cos(ph)}
 const k=ss(.1,.5,x);Y+=y*k*.26*Math.sin(ph+1)+k*.018*Math.sin(ph-x*9);X-=k*.04*Math.sin(ph+1);return[X,Y,z]};
export default {id:"channel_squid",len:80,make,move,rot:[0,0,0],line:1.2} as Creature;
