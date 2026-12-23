import * as T from "three";
export { T };
/* The drawing kit: helpers for sculpting a figure, and `sheet`, which turns the
   sculpture into pixel art. See README.md. (`st` and `flat` pick between looks
   that were tried early on; only "B" is used.) */
export type V=[number,number,number]; type Key=[number,number];
export const st="B" as "A"|"B"|"C";
export const flat=st==="C";
export const C=(c:string)=>new T.Color(c); export const mix=(a:string|T.Color,b:string|T.Color,t:number)=>new T.Color(a as any).lerp(new T.Color(b as any),Math.min(1,Math.max(0,t)));
export const ss=(a:number,b:number,x:number)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const cr=(k:Key[])=>(x:number)=>{let i=0;while(i<k.length-2&&x>k[i+1]![0])i++;const p=k[i]!,q=k[i+1]!,o=k[i-1]??p,r=k[i+2]??q,h=q[0]-p[0],t=Math.min(1,Math.max(0,(x-p[0])/h));
 const m0=i?(q[1]-o[1])/(q[0]-o[0]):(q[1]-p[1])/h,m1=k[i+2]?(r[1]-p[1])/(r[0]-p[0]):(q[1]-p[1])/h,a=t*t*t,b=t*t;return (2*a-3*b+1)*p[1]+(a-2*b+t)*h*m0+(3*b-2*a)*q[1]+(a-b)*h*m1};
export const mat=(o:any={})=>new T.MeshStandardMaterial({vertexColors:true,flatShading:flat,side:T.DoubleSide,roughness:st==="A"?.62:st==="B"?.42:.8,metalness:0,envMapIntensity:st==="B"?.7:.45,...o});
export function grid(nu:number,nv:number,f:(u:number,v:number)=>V,c:(u:number,v:number)=>T.Color,m:any={}):T.Mesh{
 const p:number[]=[],k:number[]=[],ix:number[]=[];
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){p.push(...f(i/nu,j/nv));const q=c(i/nu,j/nv);k.push(q.r,q.g,q.b)}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
 let g:any=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(k,3));g.setIndex(ix);
 if(flat){g=g.toNonIndexed();const q=g.attributes.color;for(let i=0;i<q.count;i+=6){let r=0,s=0,t=0;for(let j=0;j<6;j++){r+=q.getX(i+j)/6;s+=q.getY(i+j)/6;t+=q.getZ(i+j)/6}for(let j=0;j<6;j++)q.setXYZ(i+j,r,s,t)}}
 g.computeVertexNormals();
 if(!flat){const n=g.attributes.normal;for(let i=0;i<=nu;i++){const a=i*(nv+1),b=a+nv;if(Math.hypot(p[a*3]!-p[b*3]!,p[a*3+1]!-p[b*3+1]!,p[a*3+2]!-p[b*3+2]!)<1e-5){const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}}
 const me=new T.Mesh(g,mat(m));me.castShadow=me.receiveShadow=true;return me}
export const solid=(g:T.BufferGeometry,c:string,m:any={})=>{const me=new T.Mesh(g,mat({vertexColors:false,color:c,...m}));me.castShadow=me.receiveShadow=true;return me};
export const ball=(at:V,r:V|number,c:string,rot:V=[0,0,0],m:any={})=>{const me=solid(flat?new T.IcosahedronGeometry(1,1):new T.SphereGeometry(1,40,28),c,m);me.position.set(...at);const q=typeof r==="number"?[r,r,r]:r;me.scale.set(q[0]!,q[1]!,q[2]!);me.rotation.set(...rot);return me};
export function limb(pts:V[],rs:number[],c:string|((t:number,a:number)=>T.Color),n=flat?6:28,seg=flat?Math.max(2,pts.length):36,sq=1){
 const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),r=cr(rs.map((x,i)=>[i/(rs.length-1),x] as Key));const col=typeof c==="string"?()=>C(c):c;
 const K=flat?1:7,TT=seg+2*K;return grid(TT,n,(u,v)=>{const i=Math.round(u*TT);let s=(i-K)/seg,e=1,ov=0;if(i<K||i>TT-K){const q=(i<K?K-i:i-TT+K)/K*Math.PI/2;e=flat?.55:Math.cos(q);ov=(i<K?-1:1)*Math.sin(q)*(flat?.35:.9);if(flat)e=0;s=i<K?0:1}
  const o=cv.getPoint(s),d=cv.getTangent(s),k=Math.abs(d.z)>.9?new T.Vector3(0,1,0):new T.Vector3(0,0,1);const a=k.clone().cross(d).normalize(),b=d.clone().cross(a),w=v*Math.PI*2,R=r(s)*e;
  return o.addScaledVector(d,ov*r(s)).addScaledVector(a,Math.cos(w)*R).addScaledVector(b,Math.sin(w)*R*sq).toArray() as V},(u,v)=>col(u,v*Math.PI*2))}
export const lathe=(p:[number,number][],c:string,at:V=[0,0,0],rot:V=[0,0,0],sc:V=[1,1,1])=>{const me=solid(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),flat?9:48),c);me.position.set(...at);me.rotation.set(...rot);me.scale.set(...sc);return me};

/* ---------- fish ---------- */
export interface F{up:Key[];dn:Key[];sd:Key[];col:(t:number,h:number,a:number)=>T.Color;jaw?:number}
export const BL=.8;
export function fishBase(f:F,g:T.Group){const u=cr(f.up),d=cr(f.dn),s=cr(f.sd);
 const surf=(t:number,a:number,k=1):V=>{const c=Math.cos(a);let x=.5-BL*t;if(f.jaw)x+=f.jaw*(-c)*Math.max(0,1-t/.22);return[x,(c>0?u(t)*c:d(t)*c)*k,s(t)*Math.sin(a)*k]};
 const tt=(q:number)=>Math.pow(q,1.5);
 g.add(grid(flat?13:460,flat?10:260,(q,v)=>surf(tt(q),v*Math.PI*2+(flat?Math.PI/10:0)),(q,v)=>{const a=v*Math.PI*2+(flat?Math.PI/10:0);return f.col(tt(q),Math.cos(a),a)}));return{surf,u,d,s}}
/** fin between a base curve and an outer edge, puffed for thickness */
export function fin(base:V[],edge:V[],c1:string,c2:string,o:{th?:number;rays?:number;sc?:number;rim?:string;out?:V}={}){
 const B=new T.CatmullRomCurve3(base.map(p=>new T.Vector3(...p))),Ee=new T.CatmullRomCurve3(edge.map(p=>new T.Vector3(...p)),false,"catmullrom",flat?0:.5),g=new T.Group();
 const th=(o.th??(st==="A"?.018:st==="B"?.005:.006)),ry=o.rays??(st==="B"?16:st==="A"?0:0),out=o.out??[0,0,1];
 for(const s of[-1,1])g.add(grid(flat?Math.max(3,edge.length):st==="B"?96:48,flat?1:16,(u,v)=>{const b=B.getPoint(u),e=Ee.getPoint(u);const sc=1-(o.sc??(st==="B"?.045:0))*Math.abs(Math.sin(u*Math.PI*ry/2))*v;b.lerp(e,v*sc);const k=s*th*Math.sqrt(Math.max(0,1-v*v))*Math.sqrt(Math.max(0,Math.sin(Math.PI*Math.min(.98,Math.max(.02,u)))))+ (ry?s*.0012*Math.cos(u*Math.PI*ry*2):0);return[b.x+out[0]*k,b.y+out[1]*k,b.z+out[2]*k]},
  (u,v)=>{let c=mix(c1,c2,v);if(ry)c=mix(c,"#000000",.22*Math.pow(.5+.5*Math.cos(u*Math.PI*ry*2),4)*v);if(o.rim&&v>.84)c=C(o.rim);return c},st==="B"?{transparent:false,roughness:.5}:{}));return g}
export function eye(g:T.Group,surf:any,t:number,a:number,r:number,iris:string){for(const s of[-1,1]){const p=surf(t,a*s) as V;const e=new T.Group();e.position.set(p[0],p[1],p[2]-s*r*(st==="A"?.25:.55));
  const zz=(z:number)=>s*z;
  if(st==="B"){e.add(ball([0,0,0],[r,r,r*.92],iris,[0,0,0],{roughness:.12}));e.add(ball([r*.03,0,zz(r*.55)],[r*.62,r*.62,r*.5],"#07090c",[0,0,0],{roughness:.05}));e.add(ball([r*.25,r*.3,zz(r*.93)],r*.12,"#fff"))}
  else if(st==="A"){e.add(ball([0,0,0],r,"#ffffff",[0,0,0],{roughness:.25}));e.add(ball([r*.22,0,zz(r*.5)],[r*.62,r*.66,r*.58],"#1a1f2b",[0,0,0],{roughness:.15}));e.add(ball([r*.46,r*.3,zz(r*.98)],r*.17,"#fff"))}
  else{e.add(ball([0,0,zz(r*.2)],[r,r,r*.6],"#f4f7f8"));e.add(ball([r*.15,0,zz(r*.62)],[r*.62,r*.62,r*.4],"#11161d"))}
  e.rotation.x=-s*(Math.PI/2-a)*.5;g.add(e)}}
export const line=(pts:V[],r:number,c:string)=>limb(pts,[r*.5,r,r*.5],c,flat?4:8,14);
export const N=(n:number,f:(i:number)=>V)=>Array.from({length:n},(_,i)=>f(i/(n-1)));
export const sc=(k:Key[],m:number):Key[]=>k.map(([a,b])=>[a,b*m]);
export const scale=(t:number,a:number)=>st==="B"?.5+.5*Math.sin(t*190+(Math.floor(a*14)%2)*Math.PI)*Math.sin(a*44):0;
export function finish(c:T.Color,t:number,h:number,a:number,amt=.13){if(st==="B"){c=mix(c,"#0b1a24",ss(.2,1,h)*.38);c=mix(c,"#ffffff",ss(.1,.9,-h)*.35);if(t>.2)c=mix(c,"#081018",amt*scale(t,a))}else if(st==="A"){c=mix(c,"#ffffff",ss(.2,1,-h)*.28)}return c}

let H:any;export function halo(){if(H)return H;const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d")!,q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,"rgba(255,255,255,.9)");q.addColorStop(.3,"rgba(255,255,255,.3)");q.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=q;x.fillRect(0,0,128,128);return H=new T.CanvasTexture(c)}
/* ---------- sculpt -> pixel art ---------- */
const SS=6,R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:true});R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NoToneMapping;R.setPixelRatio(1);
interface Baked{m:T.Mesh;base:Float32Array}
export function bake(g:T.Group):{root:T.Group;parts:Baked[]}{g.updateMatrixWorld(true);const root=new T.Group(),parts:Baked[]=[];g.traverse((o:any)=>{if(!o.isMesh)return;const q=o.geometry.clone().applyMatrix4(o.matrixWorld);const m=new T.Mesh(q,o.material);m.userData=o.userData;root.add(m);parts.push({m,base:q.attributes.position.array.slice()})});return{root,parts}}
type RGB=[number,number,number];
const lum=(c:number[])=>.3*c[0]!+.59*c[1]!+.11*c[2]!;
function shoot(root:T.Group,w:number,h:number,view:{l:number;r:number;t:number;b:number},rot:V){
 const sc=new T.Scene();sc.add(root);root.rotation.set(...rot);const cam=new T.OrthographicCamera(view.l,view.r,view.t,view.b,-1000,1000);R.setSize(w*SS,h*SS,false);const cv=document.createElement("canvas");cv.width=w*SS;cv.height=h*SS;const cx=cv.getContext("2d",{willReadFrequently:true})!;
 const grab=()=>{R.render(sc,cam);cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(R.domElement,0,0);return cx.getImageData(0,0,cv.width,cv.height).data};
 const ms:any[]=[];root.traverse((o:any)=>o.isMesh&&ms.push(o));const keep=ms.map(m=>m.material);R.setClearColor(0,0);
 ms.forEach((m,i)=>m.material=new T.MeshBasicMaterial({vertexColors:keep[i].vertexColors,color:keep[i].color,side:T.DoubleSide}));const A=grab();
 const gid=ms.map((m,i)=>m.userData.id??i+1);ms.forEach((m,i)=>m.material=new T.MeshBasicMaterial({color:new T.Color().setRGB((gid[i]&255)/255,((gid[i]>>8)&255)/255,0,T.SRGBColorSpace),side:T.DoubleSide}));const I=grab();
 const s1=new T.DirectionalLight("#fff",2.6);s1.position.set(.55,.95,.75);const s2=new T.HemisphereLight("#fff","#555",.75);sc.add(s1,s2);ms.forEach((m,i)=>m.material=new T.MeshLambertMaterial({color:"#fff",side:T.DoubleSide,emissive:keep[i].emissiveIntensity>1?"#fff":"#000"}));const L=grab();sc.remove(s1,s2);
 ms.forEach((m,i)=>m.material=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:"varying float z;void main(){vec4 p=modelViewMatrix*vec4(position,1.);z=p.z;gl_Position=projectionMatrix*p;}",fragmentShader:`varying float z;void main(){gl_FragColor=vec4(vec3(clamp(z/${(view.r-view.l).toFixed(3)}+.5,0.,1.)),1.);}`}));const Z=grab();
 const glow=new Map<number,number[]>(),alpha=new Map<number,number>();ms.forEach((m,i)=>{if(keep[i].emissiveIntensity>1){const c=new T.Color(keep[i].emissive);c.convertLinearToSRGB();glow.set(gid[i],[c.r*255,c.g*255,c.b*255,m.userData.halo??4])}if(m.userData.alpha!=null)alpha.set(gid[i],m.userData.alpha)});ms.forEach((m,i)=>m.material=keep[i]);sc.remove(root);return{A,I,L,Z,glow,alpha}}
export function pixelate(root:T.Group,w:number,h:number,view:any,rot:V,o:{sat?:number;line?:number}={}){const{A,I,L,Z,glow,alpha}=shoot(root,w,h,view,rot),W=w*SS,out=new Uint8ClampedArray(w*h*4);const id=new Int32Array(w*h),zz=new Float32Array(w*h),col:(number[]|null)[]=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const cnt=new Map<number,number>();let cov=0;for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){const q=((y*SS+j)*W+x*SS+i)*4;if(A[q+3]!>128){cov++;const k=I[q]!+I[q+1]!*256;cnt.set(k,(cnt.get(k)??0)+1)}}
  if(cov<SS*SS*.42){col.push(null);continue}let best=0,bn=0;for(const[k,n]of cnt)if(n>bn){bn=n;best=k}
  // dominant colour family inside the block, so markings stay crisp
  const px:number[][]=[];let l=0,z=0;for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){const q=((y*SS+j)*W+x*SS+i)*4;if(A[q+3]!>128&&I[q]!+I[q+1]!*256===best){px.push([A[q]!,A[q+1]!,A[q+2]!]);l+=L[q]!;z+=Z[q]!}}
  let bi=0,bs=-1;for(let a=0;a<px.length;a+=2){let n=0;for(const p of px)if(Math.abs(p[0]!-px[a]![0]!)+Math.abs(p[1]!-px[a]![1]!)+Math.abs(p[2]!-px[a]![2]!)<54)n++;if(n>bs){bs=n;bi=a}}
  const f=px.filter(p=>Math.abs(p[0]!-px[bi]![0]!)+Math.abs(p[1]!-px[bi]![1]!)+Math.abs(p[2]!-px[bi]![2]!)<54);const c=[0,1,2].map(k=>f.reduce((a,p)=>a+p[k]!,0)/f.length);
  l/=px.length*255;id[y*w+x]=best;zz[y*w+x]=z/px.length;const lv=l<.36?0:l<.58?1:l<.83?2:l<.965?3:4;col.push([...c,lv])}
 const at=(x:number,y:number)=>x<0||y<0||x>=w||y>=h?null:col[y*w+x]!;const sat=o.sat??1.12;
 const ramp=[[.45,.47,.60],[.70,.71,.78],[.89,.89,.91],[1.02,1.0,.96],[1.2,1.16,1.04]];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=at(x,y);if(!c)continue;const pid=id[y*w+x]!;if(glow.has(pid)){const q=(y*w+x)*4;for(let i=0;i<3;i++)out[q+i]=Math.round(c[i]!/10)*10;out[q+3]=255;continue}let lv=c[3]!;let k=[0,1,2].map(i=>c[i]!*ramp[lv]![i]!);const m=lum(k);k=k.map(v=>m+(v-m)*sat);if(lv===4)k=k.map(v=>v+14);
  const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a!,y+b!]);const edge=nb.some(([a,b])=>!at(a!,b!));
  const step=!edge&&nb.some(([a,b])=>id[b!*w+a!]!==id[y*w+x]&&zz[b!*w+a!]!-zz[y*w+x]!>(o.line??2.2));
  if(edge)k=[k[0]!*.26+10,k[1]!*.22+8,k[2]!*.30+22];else if(step)k=[k[0]!*.62,k[1]!*.56,k[2]!*.68];
  const q=(y*w+x)*4;for(let i=0;i<3;i++)out[q+i]=Math.round(k[i]!/10)*10;out[q+3]=edge?255:Math.round(255*(alpha.get(pid)??1))}
 if(glow.size)for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(at(x,y))continue;let b=0,g:number[]|null=null;for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const X=x+i,Y=y+j;if(!at(X,Y))continue;const e=glow.get(id[Y*w+X]!);if(!e||!e[3])continue;const k=1-Math.hypot(i,j)/(e[3]!+1);if(k>b){b=k;g=e}}if(g&&b>0){const q=(y*w+x)*4;for(let i=0;i<3;i++)out[q+i]=g[i]!;out[q+3]=Math.round(Math.ceil(b*4)/4*120)}}
 return new ImageData(out,w,h)}
/** moves a point for animation phase ph (0..2PI); return the new [x,y,z] */
export type Move=(x:number,y:number,z:number,ph:number)=>V;
export const swim=(amp=.34,from=.42,waves=3.2):Move=>(x,y,z,ph)=>{const k=Math.pow(Math.max(0,from-x),1.6),an=Math.sin(ph-(from-x)*waves)*k*amp;return[x+Math.abs(an)*.12,y,z+an]};
export const still:Move=(x,y,z)=>[x,y,z];
export interface Creature{id:string;len:number;make:()=>T.Group;move?:Move;rot?:V;line?:number;sat?:number;ppl?:number}
export interface Sheet{frames:ImageData[];ppl:number;cx:number;cy:number}
/** `frames` pictures of one swim, and where their middle is relative to the model's origin */
export function sheet(c:Creature,frames=8):Sheet{const{root,parts}=bake(c.make()),mv=c.move??swim(),rot=c.rot??[.1,-.28,0],ppl=c.ppl??Math.max(46,c.len*.93);
 const pose=(f:number)=>{const ph=f/frames*Math.PI*2;for(const p of parts){const a=p.m.geometry.attributes.position as any,b=p.base;for(let i=0;i<b.length;i+=3){const q=mv(b[i]!,b[i+1]!,b[i+2]!,ph);a.array[i]=q[0];a.array[i+1]=q[1];a.array[i+2]=q[2]}a.needsUpdate=true}};
 const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)),v=new T.Vector3(),bx=new T.Box3();
 for(let f=0;f<frames;f++){pose(f);for(const p of parts){const a=p.m.geometry.attributes.position as any;for(let i=0;i<a.count;i++)bx.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(m))}}
 const pad=(6)/ppl,w=Math.ceil((bx.max.x-bx.min.x+pad*2)*ppl),h=Math.ceil((bx.max.y-bx.min.y+pad*2)*ppl),cx=(bx.max.x+bx.min.x)/2,cy=(bx.max.y+bx.min.y)/2,view={l:cx-w/ppl/2,r:cx+w/ppl/2,t:cy+h/ppl/2,b:cy-h/ppl/2};
 if(w>420||h>420)throw new Error(c.id+" is too big: "+w+"x"+h+" px; body should be about 1 unit long");
 return{ppl,cx,cy,frames:Array.from({length:frames},(_,i)=>i).map(f=>{pose(f);for(const p of parts)p.m.geometry.computeVertexNormals();return pixelate(root,w,h,view,rot,{line:c.line??3,sat:c.sat})})}}
