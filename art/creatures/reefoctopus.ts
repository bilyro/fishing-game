import {T,C,mix,ss,cr,grid,ball,limb,fin,N} from "../kit";
import type {V,Key,Creature} from "../kit";
const hi="#b2552f",mid="#96452a",dk="#55211a",pale="#f0d6b8";
const n3=(x:number,y:number,z:number)=>Math.sin(x*31+1.7*Math.sin(y*23+1))+Math.sin(y*37+1.5*Math.sin(x*27+z*20));
const skin=(x:number,y:number,z:number)=>{const n=n3(x,y,z);return n>.75?C("#da9c68"):n<-.6?C("#6f2b1b"):C(hi)};
const ARMS:{p:V[];s:number;r:number}[]=[
 {p:[[.04,.02,-.07],[.2,.02,-.08],[.33,.09,-.08],[.41,.2,-.08],[.36,.28,-.08],[.29,.23,-.08]],s:1,r:.04},
 {p:[[-.06,.0,-.07],[-.24,.03,-.08],[-.4,.0,-.08],[-.5,-.1,-.08],[-.45,-.19,-.08],[-.38,-.14,-.08]],s:1,r:.042},
 {p:[[.0,-.04,-.05],[.0,-.2,-.05],[.03,-.34,-.05],[.09,-.45,-.05],[.18,-.46,-.05],[.19,-.4,-.05]],s:1,r:.044},
 {p:[[.06,-.01,.0],[.23,-.07,.0],[.39,-.06,.0],[.5,.02,.0],[.47,.11,.0],[.4,.08,.0]],s:1,r:.046},
 {p:[[-.06,-.03,.0],[-.22,-.1,.0],[-.36,-.18,.0],[-.42,-.3,.0],[-.35,-.38,.0],[-.29,-.31,.0]],s:1,r:.048},
 {p:[[.05,-.04,.06],[.19,-.17,.07],[.34,-.21,.07],[.47,-.17,.07],[.48,-.08,.07],[.41,-.09,.07]],s:1,r:.05},
 {p:[[-.03,-.05,.06],[-.13,-.19,.07],[-.21,-.33,.07],[-.2,-.45,.07],[-.1,-.47,.07],[-.08,-.39,.07]],s:1,r:.05},
 {p:[[.02,-.05,.09],[.08,-.2,.1],[.19,-.31,.1],[.32,-.35,.1],[.4,-.28,.1],[.33,-.23,.1]],s:1,r:.052}];
function make(){const g=new T.Group();
 for(const{p,s,r}of ARMS){const cv=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)));g.add(limb(p,[r,r*.9,r*.76,r*.6,r*.45,r*.28],(t,a)=>{const q=cv.getPoint(t);return p[0]![2]<-.02?mix(skin(q.x,q.y,0),"#5e261a",.35):skin(q.x,q.y,Math.sin(a)*.05)}));
  for(let i=0;i<9;i++){const t=.2+i*.09,q=cv.getPoint(t),d=cv.getTangent(t),R=r*(1-.72*t);const m=ball([q.x-d.y*s*R*.45,q.y+d.x*s*R*.45,q.z+R*.95],.0185-.005*t,pale);g.add(m)}}
 // web, head, mantle
 g.add(ball([.0,-.0,.02],[.125,.09,.1],hi));
 const body=(at:V,r:V,rz:number)=>{const e=new T.Euler(0,0,rz),v=new T.Vector3();g.add(grid(70,60,(u,w)=>{const th=u*Math.PI,q=w*Math.PI*2;v.set(r[0]*Math.sin(th)*Math.cos(q),r[1]*Math.cos(th),r[2]*Math.sin(th)*Math.sin(q)).applyEuler(e);return[at[0]+v.x,at[1]+v.y,at[2]+v.z]},(u,w)=>{const th=u*Math.PI,q=w*Math.PI*2;return skin(at[0]+r[0]*Math.sin(th)*Math.cos(q),at[1]+r[1]*Math.cos(th),0)}))};
 body([-.13,.24,0],[.165,.21,.15],.62);body([.015,.085,.02],[.115,.12,.115],.3);
 // eye on a raised brow
 g.add(ball([.045,.135,.1],[.07,.066,.05],hi));g.add(ball([.05,.135,.13],[.05,.046,.03],"#ffeb9a",[0,0,0],{emissive:"#ffffff",emissiveIntensity:1.1}));g.add(limb([[.022,.137,.165],[.052,.135,.168],[.082,.137,.165]],[.013,.017,.013],"#160a08"));
 g.add(limb([[-.01,.178,.13],[.045,.2,.14],[.1,.18,.13]],[.014,.018,.012],dk));
 // siphon
 g.add(limb([[-.06,.05,.12],[-.09,.02,.15]],[.03,.024],"#cf8658"));
 g.traverse((o:any)=>{if(o.isMesh)o.userData.halo=0});return g}
const move=(x:number,y:number,z:number,ph:number):V=>{const ox=x,oy=y+.0,d=Math.hypot(ox,oy),m=1-ss(-.02,.1,y)*ss(.24,.15,x)*ss(-.42,-.3,x),an=m*ss(.08,.5,d)*.2*Math.sin(ph-d*7+Math.atan2(oy,ox)*2);
 const c=Math.cos(an),s=Math.sin(an);let X=ox*c-oy*s,Y=ox*s+oy*c;const h=ss(.12,.3,y)*ss(.12,.0,x);X+=h*(x+.05)*.07*Math.sin(ph);Y+=h*(y-.1)*.08*Math.sin(ph);return[X,Y,z]};
export default {id:"reefoctopus",len:48,make,move,rot:[0,0,0],line:1.2,ppl:56} as Creature;
