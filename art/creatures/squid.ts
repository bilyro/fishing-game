import {T,C,mix,ss,cr,grid,ball,limb,fin,N} from "../kit";
import type {V,Key,Creature} from "../kit";
const hi="#d49c6a",dk="#8a4027",pale="#f6e6cf";
const R=cr([[0,0],[.03,.022],[.12,.045],[.3,.077],[.58,.114],[.8,.112],[1,.09]] as Key[]),X0=-.55,L=.58;
const sp=Array.from({length:46},(_,i)=>{const r=(n:number)=>{const q=Math.sin(i*91.7+n*217.3)*43758.5;return q-Math.floor(q)};return[.08+.9*r(1),r(2)*2-1,.014+.008*r(3)] as V});
function make(){const g=new T.Group();
 // fins: far one up, near one down
 for(const s of[1,-1])g.add(fin(N(5,i=>[X0+.015+.27*i,s*R((.015+.27*i)/L)*.7,s*-.02]),[[X0+.0,s*.012,s*-.02],[X0+.07,s*.11,s*-.03],[X0+.15,s*.21,s*-.035],[X0+.19,s*.2,s*-.035],[X0+.25,s*.13,s*-.03],[X0+.305,s*.07,s*-.02]],"#b8784e","#f0d3b2",{rays:9,sc:.02}));
 g.add(grid(140,80,(t,w)=>{const q=w*Math.PI*2,r=R(t);return[X0+t*L,r*Math.cos(q),r*Math.sin(q)]},(t,w)=>{const h=Math.cos(w*Math.PI*2);let c=mix(pale,hi,ss(-.6,-.2,h));c=mix(c,"#b26c44",ss(.35,.75,h));
  for(const p of sp){if(p[1]>-.5&&Math.hypot((t-p[0])*L,(h-p[1])*R(t))<p[2])c=C(dk)}if(t>.955)c=C("#f3dcc0");return c}));
 // head
 g.add(limb([[-.01,0,0],[.07,0,.005],[.14,-.002,0]],[.078,.08,.062],(t,q)=>mix(hi,"#bc7e52",ss(.4,.8,t))));
 // two long tentacles with clubs
 for(const[s,y,z]of[[1,.055,-.03],[-1,-.06,.05]] as V[]){const p:V[]=[[.13,s*.03,z],[.25,s*.075,z],[.38,s*.1+(s>0?.01:0),z],[.48,y+s*.075,z],[.56,y+s*.04,z],[.62,y+s*.05,z]];g.add(limb(p,[.029,.027,.026,.028,.052,.02],(t)=>t>.74?C(pale):C("#ecd2b4")))
  for(let i=0;i<3;i++)g.add(ball([.525+i*.028,y+s*.05,z+.03],.0125,"#a8664a"))}
 // eight arms (far row, near row)
 const A:[number,number,number,number,number][]=[[.05,.13,.36,-.05,.02],[.03,.075,.42,-.04,0],[.012,.02,.44,-.03,.01],[-.02,-.03,.42,-.03,0],[.035,.1,.37,.02,.0],[.01,.035,.4,.035,-.01],[-.015,-.045,.41,.04,-.01],[-.04,-.105,.36,.03,-.01]];
 A.forEach(([y0,y1,x1,z,c],i)=>g.add(limb([[.11,y0,z],[.2,y0*1.4+c,z],[(.2+x1)/2+.02,(y0+y1)/2*1.15,z],[x1,y1+c*1.6,z]],[.027,.026,.021,.009],(t,q)=>i<4?mix("#9a6040","#bc7e52",t):mix(hi,pale,ss(.5,1,t)))));
 // eye
 g.add(ball([.07,-.012,.06],[.056,.056,.03],dk));g.add(ball([.07,-.012,.075],[.045,.045,.03],"#ffe88f",[0,0,0],{emissive:"#ffffff",emissiveIntensity:1.1}));g.add(ball([.074,-.012,.095],[.028,.03,.022],"#120a18"));g.add(ball([.086,.004,.118],.012,"#ffffff",[0,0,0],{emissive:"#ffffff",emissiveIntensity:1.1}).translateX(0));
 g.children[g.children.length-1]!.userData.halo=0;
 g.traverse((o:any)=>{if(o.isMesh)o.userData.halo=0});return g}
const move=(x:number,y:number,z:number,ph:number):V=>{let Y=y,X=x;const r=x<X0+.31&&x>X0-.01?R((x-X0)/L):1,f=Math.max(0,Math.abs(y)-r);if(f>0)Y+=Math.sign(y)*f*.28*Math.sin(ph+(x-X0)*14)-f*.0;
 if(x>X0+.12&&x<.04)Y+=y*.09*Math.sin(ph)*ss(X0+.12,X0+.4,x)*ss(.04,-.02,x);
 const k=ss(.12,.6,x);Y+=k*(.05*Math.sin(ph-x*6)+.012*Math.sin(ph*1+y*30));X+=k*.03*Math.sin(ph);return[X,Y,z]};
export default {id:"squid",len:70,make,move,rot:[0,0,0],line:1.2} as Creature;
