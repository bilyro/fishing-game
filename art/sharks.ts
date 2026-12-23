import {T,C,mix,ss,cr,grid,solid,ball,limb,fishBase,N,BL} from "./kit";
import type {V,Creature} from "./kit";
type K=[number,number][];
/* Helpers shared by the sharks, the leviathan and the angler. */
export const X=(t:number)=>.5-BL*t;
/** geometry whose under-side catches bounce light, so pale bellies stay white instead of purple */
class Lit extends T.BufferGeometry{computeVertexNormals(){super.computeVertexNormals();const q=this.userData.lit;if(!q)return;const p=this.attributes.position!,n=this.attributes.normal!;let s=0;for(let i=0;i<p.count;i+=7)s+=n.getY(i)*(p.getY(i)-q.cy)+n.getZ(i)*p.getZ(i);s=s<0?-1:1;
 for(let i=0;i<p.count;i++){let x=n.getX(i)*s,y=n.getY(i)*s,z=n.getZ(i)*s;if(y<.6){const w=Math.min(1,(.6-y)*1.3);if(y<0)y*=1-(1-q.k)*w;y+=q.up*w;if(z>-.35){z+=q.z*w;x+=.4*w}}const l=Math.hypot(x,y,z)||1;n.setXYZ(i,x/l*s,y/l*s,z/l*s)}}}
export function relight<O extends T.Object3D>(o:O,k=.12,z=1.1,cy=0,up=.1):O{o.traverse((m:any)=>{if(!m.isMesh)return;const g=new Lit();g.copy(m.geometry);g.userData={lit:{k,z,cy,up}};m.geometry=g});return o}
/** recolour by position */
export function paint<O extends T.Object3D>(o:O,f:(x:number,y:number,z:number,c:T.Color)=>T.Color):O{o.traverse((m:any)=>{const c=m.geometry?.attributes.color,p=m.geometry?.attributes.position;if(!c)return;for(let i=0;i<p.count;i++){const q=f(p.getX(i),p.getY(i),p.getZ(i),new T.Color(c.getX(i),c.getY(i),c.getZ(i)));c.setXYZ(i,q.r,q.g,q.b)}});return o}
export const glow=(m:T.Mesh,c:string,halo=4)=>{const o:any=m.material;o.emissive=new T.Color(c);o.emissiveIntensity=1.1;m.userData.halo=halo;return m};
/** flat full-bright, no halo (teeth, eye glints) */
export const bright=(m:T.Mesh)=>glow(m,"#ffffff",0);
/** smooth fin, meshed finely so painted tips and bars stay crisp */
export const F=(b:V[],e:V[],c1:string,c2:string,o:{th?:number;out?:V}={})=>{const B=new T.CatmullRomCurve3(b.map(p=>new T.Vector3(...p))),E=new T.CatmullRomCurve3(e.map(p=>new T.Vector3(...p)),false,"catmullrom",.5),g=new T.Group(),out=o.out??[0,0,1];
 for(const s of[-1,1])g.add(grid(110,56,(u,v)=>{const p=B.getPoint(u).lerp(E.getPoint(u),v),k=s*(o.th??.01)*Math.sqrt(Math.max(0,1-v*v))*Math.sqrt(Math.sin(Math.PI*Math.min(.98,Math.max(.02,u))));return[p.x+out[0]*k,p.y+out[1]*k,p.z+out[2]*k]},(_,v)=>mix(c1,c2,v)));return g};
/** lofted body; colour is chosen by side-view position (x,y) */
export function body(up:K,dn:K,sd:K,col:(x:number,y:number,t:number,u:any)=>T.Color,g:T.Group,up2=.22){const u=cr(up),d=cr(dn),q=new T.Group(),r=fishBase({up,dn,sd,col:(t,h)=>col(X(t),h>0?h*u(t):h*d(t),t,u)},q);g.add(relight(q,.12,1.1,0,up2));return r}
/** tooth: flat bright cone from p along v */
export const tooth=(p:V,v:V,l:number,r:number,c="#ffffff")=>{const d=new T.Vector3(...v).normalize(),m=solid(new T.ConeGeometry(r,l,5),c);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);m.position.set(p[0]+d.x*l*.45,p[1]+d.y*l*.45,p[2]+d.z*l*.45);return bright(m)};
/** lower jaw / mouth filler: elliptical loft between a top line and a bottom line */
export const loft=(x0:number,x1:number,top:K,bot:K,wid:K,col:(s:number,h:number)=>T.Color)=>{const a=cr(top),b=cr(bot),w=cr(wid);return grid(60,48,(s,v)=>{const q=v*Math.PI*2,A=a(s),B=b(s);return[x0+(x1-x0)*s,(A+B)/2+(A-B)/2*Math.cos(q),w(s)*Math.sin(q)]},(s,v)=>col(s,Math.cos(v*Math.PI*2)))};
/** round eye with a pale ring and a glint */
export function sharkEye(g:T.Group,p:V,r:number,ring:string,iris:string,pupil=.6){for(const s of[-1,1]){const z=p[2]*s;g.add(ball([p[0],p[1],z-s*r*.5],[r*1.35,r*1.3,r*.7],ring));g.add(ball([p[0],p[1],z],[r,r,r*.6],iris));if(pupil<1)g.add(ball([p[0]+r*.1,p[1],z+s*r*.4],[r*pupil,r*pupil,r*.5],"#07090c"));g.add(bright(ball([p[0]+r*.38,p[1]+r*.38,z+s*r*1.1],r*.42,"#ffffff")))}}

/** crescent of small gill slits; true where the skin should be dark */
export const gills=(x:number,y:number,t0:number,n:number,step:number,w:number,lo:number,hi:number)=>{for(let i=0;i<n;i++)if(Math.abs(x-(X(t0)-i*step-.012*Math.cos((y+.01)*20)))<w&&y<hi-i*.004&&y>lo+i*.003)return true;return false};

/** what makes one shark differ from another */
export interface Shark{top:string;dark:string;bot?:string;fin:string;fin2:string;far:string;tip?:string;gill:string;ink:string;
 up:K;dn:K;sd:K;edge:(x:number,t:number)=>number;mark?:(x:number,y:number,t:number)=>string|null;
 eye?:{t:number;h:number;r:number;ring:string;brow?:boolean};mouth:"line"|"teeth";dorsal:number;tail:number;pec:number}
/** a side-on shark: body, fins, gills, mouth and eyes */
export function shark(o:Shark){const g=new T.Group(),bot=o.bot??"#fffaf0";
 const {surf,u,d}=body(o.up,o.dn,o.sd,(x,y,t,u)=>{let c=C(y>u(t)*.58?o.dark:y>o.edge(x,t)?o.top:bot);const m=o.mark?.(x,y,t);if(m)c=C(m);if(gills(x,y,.29,4,.02,.0044,-.05,.036))c=C(o.gill);return c},g,.2);
 const tip=(f:T.Object3D,k:(x:number,y:number)=>number)=>o.tip?paint(f,(x,y,_z,c)=>k(x,y)>0?C(o.tip!):c):f;
 const D=o.dorsal,b=u(.4),q=o.tail;
 g.add(tip(F(N(5,i=>[X(.34+.2*i),u(.34+.2*i)*.85,0]),[[X(.33),u(.34)-.008,0],[X(.41),b+.5*D,0],[X(.51),b+D,0],[X(.555),b+D*.985,0],[X(.545),u(.48)+.42*D,0],[X(.6),u(.58)-.004,0]],o.fin,o.fin2),(_x,y)=>y-b-D*.66));
 g.add(F(N(3,i=>[X(.74+.06*i),u(.74+.06*i)*.8,0]),[[X(.73),u(.73),0],[X(.81),u(.78)+.05,0],[X(.86),u(.84)+.004,0]],o.fin,o.fin2));
 g.add(F(N(3,i=>[X(.74+.06*i),-d(.74+.06*i)*.8,0]),[[X(.73),-d(.73),0],[X(.82),-d(.78)-.05,0],[X(.86),-d(.84)-.002,0]],o.fin,o.fin2));
 const tx=(a:number)=>X(.97+(a-.97)*q);
 g.add(tip(F([[X(.95),.026,0],[X(1),0,0],[X(.95),-.022,0]],[[X(.97),.03,0],[tx(1.08),.12*q,0],[tx(1.21),.23*q,0],[tx(1.25),.225*q,0],[tx(1.18),.09*q,0],[tx(1.12),.0,0],[tx(1.14),-.085*q,0],[tx(1.185),-.175*q,0],[tx(1.145),-.18*q,0],[tx(1.04),-.09*q,0],[X(.97),-.028,0]],o.fin,o.fin2),(_x,y)=>Math.max(y-.16*q,-y-.125*q)));
 for(const s of[-1,1]){const p=surf(.36,s*2.0),r=surf(.64,s*2.3),a=s>0?o.fin:o.far,k=o.pec;
  g.add(tip(F([[p[0]+.055,p[1],p[2]*.9],[p[0]-.055,p[1]-.002,p[2]*.9]],[[p[0]+.05,p[1]-.01,p[2]+s*.01],[p[0]-.02*k,p[1]-.075*k,p[2]+s*.08],[p[0]-.095*k,p[1]-.14*k,p[2]+s*.13],[p[0]-.13*k,p[1]-.138*k,p[2]+s*.125],[p[0]-.09*k,p[1]-.045*k,p[2]+s*.03]],a,a,{out:[0,.4,.9]}),(_x,y)=>p[1]-y-.1*k));
  g.add(F([[r[0]+.03,r[1],r[2]*.8],[r[0]-.03,r[1],r[2]*.8]],[[r[0]+.025,r[1]-.005,r[2]],[r[0]-.04,r[1]-.06,r[2]+s*.02],[r[0]-.06,r[1]-.01,r[2]]],a,a));
  const path=(l:[number,number][],w:number,c:string,dz=.003)=>g.add(limb(l.map(([t,h])=>{const m=surf(t,s*h);return[m[0],m[1],m[2]+s*dz]as V}),[w*.8,w,w,w*.7],c,10,30));
  if(o.mouth==="line"){path([[.05,2.15],[.1,2.05],[.16,1.97],[.215,2.12]],.007,o.ink)}
  if(o.mouth==="teeth"){path([[.045,2.18],[.1,2.12],[.17,2.05],[.235,1.86]],.021,"#2a0f1c");for(let i=0;i<5;i++){const t=.06+.033*i,m=surf(t,s*(2.13-.012*i*i*.6));g.add(tooth([m[0],m[1]+.02,m[2]+s*.016],[0,-1,0],.05,.0175))}}}
 if(o.eye){const e=o.eye,p=surf(e.t,e.h);sharkEye(g,p,e.r,e.ring,"#11131a",1);if(e.brow)for(const s of[-1,1])g.add(limb([[p[0]+e.r*1.9,p[1]+e.r*.35,s*(p[2]+.006)],[p[0],p[1]+e.r*1.15,s*(p[2]+.012)],[p[0]-e.r*1.9,p[1]+e.r*1.5,s*p[2]]],[e.r*.35,e.r*.62,e.r*.35],o.dark,12,20))}
 return{g,surf,u,d}}
