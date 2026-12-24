import {T,C,mix,ss,cr,fishBase,fin,ball,limb,grid,N,sheet,swim} from "./kit";
import type {V,Key,Creature,Move,Sheet} from "./kit";
/* What a hidden creature's family looks like (drawn pale, the game darkens it).
   A family tells what kind of creature it is, never which. */
const c="#dfe6ea",o={rays:0,sc:0},col=()=>C(c);
/* parts that move on their own are built at z+10*k; move() reads k and puts them back */
const tag=<O extends T.Object3D>(x:O,k:number)=>{x.position.z+=10*k;return x};
const body=(g:T.Group,up:Key[],dn:Key[],sd:Key[])=>{fishBase({up,dn,sd,col},g);return{u:cr(up),d:cr(dn),x:(t:number)=>.5-.8*t}};
const tail=(g:T.Group,x:number,h:number,fork:number)=>g.add(fin([[x+.02,.03,0],[x,0,0],[x+.02,-.03,0]],[[x,.04,0],[x-.15,h,0],[x-.2,h,0],[x-fork,0,0],[x-.2,-h,0],[x-.15,-h,0],[x,-.04,0]],c,c,o));

/* crab-like: a low dome walking on jointed legs, claws up in front */
function crawler(){const g=new T.Group();g.add(ball([0,.04,0],[.3,.17,.2],c));
 for(const s of[-1,1])for(let i=0;i<3;i++){const x=s*(.16+i*.08);g.add(tag(limb([[x*.8,.02,0],[s*(.34+i*.08),.06-i*.07,0],[s*(.38+i*.07),-.2-i*.02,0]],[.05,.045,.014],c),(s>0?1:4)+i))}
 for(const s of[-1,1]){g.add(limb([[s*.16,.12,.05],[s*.3,.2,.05],[s*.33,.28,.05]],[.045,.04,.05],c));
  g.add(ball([s*.33,.36,.05],[.085,.1,.05],c));g.add(limb([[s*.28,.38,.06],[s*.23,.46,.06],[s*.27,.5,.06]],[.035,.025,.008],c));
  g.add(limb([[s*.08,.16,.1],[s*.09,.29,.1]],[.022,.03],c))}
 return g}
const walk:Move=(x,y,z,p)=>{const k=Math.round(z/10);if(!k)return[x,y+.012*Math.sin(p*2),z];z-=10*k;const w=ss(.2,.42,Math.abs(x)),q=p*2+k*Math.PI*.9;return[x+Math.cos(q)*.035*w,y+Math.max(0,Math.sin(q))*.07*w,z]};

/* ray: wide wings and a whip tail, seen a little from above */
function ray(){const g=new T.Group(),cl=(x:number)=>Math.max(0,x);
 const L=(q:number)=>.1+.3*Math.pow(cl(1-Math.pow(q,1.4)),.9),R=(q:number)=>.1-.3*Math.pow(cl(1-Math.pow(q,1.8)),.8);
 g.add(grid(120,100,(u,v)=>{const s=Math.sin((u-.5)*Math.PI),q=Math.abs(s),a=v*Math.PI*2,m=(L(q)+R(q))/2,h=(L(q)-R(q))/2;return[m+h*Math.cos(a),.07*Math.pow(1-q,1.4)*Math.sin(a),s*.52]},col));
 g.add(limb([[-.16,0,0],[-.4,0,0],[-.62,0,0],[-.85,0,0]],[.04,.022,.016,.008],c));return g}
const flap:Move=(x,y,z,p)=>{const w=Math.pow(Math.min(1,Math.abs(z)/.52),1.4),k=Math.max(0,-.14-x);return[x,y+.2*w*Math.sin(p)+.2*k*Math.sin(p+x*7),z]};

/* eel-like: a long ribbon that winds */
function long(){const g=new T.Group(),up:Key[]=[[0,.012],[.06,.045],[.2,.062],[.6,.05],[1,.006]];
 g.add(grid(200,60,(u,v)=>{const a=v*Math.PI*2,h=cr(up)(u);return[.6-1.4*u,h*Math.cos(a),h*.8*Math.sin(a)]},col));
 g.add(fin(N(10,i=>[.34-.93*i,cr(up)(.19+.66*i)*.7,0]),N(10,i=>[.34-.95*i,cr(up)(.19+.66*i)+.035*(1-i*.7),0]),c,c,o));return g}
const wind:Move=(x,y,z,p)=>{const a=.03+.11*ss(.5,-.5,x);return[x,y+a*Math.sin(x*8+p),z]};

/* squid-like: a pointed mantle, fins at the tip, arms trailing behind */
function arms(){const g=new T.Group();
 g.add(limb([[.5,0,0],[.32,0,0],[.1,0,0],[-.06,0,0]],[.012,.11,.13,.09],c));
 for(const s of[-1,1])g.add(fin([[.47,s*.02,0],[.28,s*.1,0]],[[.46,s*.04,0],[.34,s*.25,0],[.24,s*.12,0]],c,c,o));
 g.add(ball([-.07,0,0],[.09,.1,.09],c));
 for(let i=0;i<5;i++){const y=(i-2)*.042;g.add(limb([[-.1,y*.8,0],[-.28,y*1.5,0],[-.44,y*1.9,0],[-.6,y*2.6,0]],[.03,.022,.017,.008],c))}return g}
const trail:Move=(x,y,z,p)=>{const w=ss(-.08,-.55,x);return[x,y+.06*w*Math.sin(p+x*9+y*20),z]};

/* tall-bodied fish: clowns, puffers and the like */
function deep(){const g=new T.Group(),{u,d,x}=body(g,[[0,.02],[.1,.12],[.3,.22],[.55,.23],[.8,.12],[1,.05]],[[0,.02],[.1,.1],[.3,.2],[.55,.21],[.8,.11],[1,.05]],[[0,.01],[.3,.09],[.7,.05],[1,.012]]);
 g.add(fin(N(7,i=>[x(.2+.65*i),u(.2+.65*i)*.85,0]),N(7,i=>[x(.18+.72*i)-.02,u(.2+.65*i)+.09*Math.sin(Math.PI*Math.min(.95,i+.15)),0]),c,c,o));
 g.add(fin(N(4,i=>[x(.6+.24*i),-d(.6+.24*i)*.85,0]),[[x(.6),-d(.6),0],[x(.74),-d(.72)-.1,0],[x(.87),-d(.86),0]],c,c,o));
 g.add(fin([[x(.97),.05,0],[x(.98),0,0],[x(.97),-.05,0]],[[x(1),.06,0],[x(1.2),.17,0],[x(1.24),0,0],[x(1.2),-.17,0],[x(1),-.06,0]],c,c,o));return g}

/* hunter: long and lean, one tall fin, a high curved tail */
function hunter(){const g=new T.Group(),{u,d,x}=body(g,[[0,.008],[.08,.05],[.25,.092],[.45,.1],[.7,.055],[1,.02]],[[0,.008],[.08,.04],[.25,.08],[.45,.085],[.7,.045],[1,.02]],[[0,.008],[.25,.06],[.6,.045],[1,.01]]);
 g.add(fin([[x(.32),u(.32)*.8,0],[x(.52),u(.52)*.8,0]],[[x(.33),u(.33),0],[x(.48),u(.45)+.21,0],[x(.54),u(.5)+.2,0],[x(.52),u(.52),0]],c,c,o));
 g.add(fin([[x(.3),-d(.3)*.7,.02],[x(.42),-d(.42)*.7,.02]],[[x(.32),-d(.32),.03],[x(.55),-d(.5)-.15,.06],[x(.46),-d(.45),.03]],c,c,o));
 g.add(fin([[x(.98),.025,0],[x(.99),0,0],[x(.98),-.02,0]],[[x(1),.03,0],[x(1.2),.2,0],[x(1.32),.27,0],[x(1.16),0,0],[x(1.24),-.13,0],[x(1),-.03,0]],c,c,o));return g}

const mk=(id:string,make:()=>T.Group,move:Move|undefined,ppl:number,rot:V=[-.1,-.1,0],line=99)=>({id,len:60,make,move,rot,line,ppl}) as Creature;
const LIST:Record<string,()=>Creature>={
 sh_crawler:()=>mk("sh_crawler",crawler,walk,62,[.15,-.1,0]),
 sh_ray:()=>mk("sh_ray",ray,flap,135,[.75,-.3,0]),
 sh_long:()=>mk("sh_long",long,wind,60),
 sh_arms:()=>mk("sh_arms",arms,trail,60),sh_deep:()=>mk("sh_deep",deep,swim(),66),
 sh_hunter:()=>mk("sh_hunter",hunter,swim(),135),
};
export const draw=(name:string):Sheet=>sheet(LIST[name]!());
