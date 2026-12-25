import {T,C,mix,ss,cr,fin,limb,solid,line,N} from "../kit"; import type {V,Key,Creature} from "../kit"; import {body,eyes,ridge,side,X} from "../icefish"; import {glow} from "../sharks";
/* The frozen lake's giant: a very old sturgeon with ice grown along its back. */
function make(){const g=new T.Group();const up:Key[]=[[0,.012],[.05,.022],[.12,.05],[.2,.086],[.32,.112],[.5,.1],[.72,.06],[.9,.03],[1,.026]],dn:Key[]=[[0,.01],[.05,.018],[.12,.04],[.2,.07],[.32,.092],[.5,.084],[.72,.05],[.9,.026],[1,.022]],sd:Key[]=[[0,.012],[.08,.04],[.2,.078],[.35,.088],[.6,.06],[.85,.028],[1,.012]],u=cr(up),d=cr(dn);
 const {surf}=body(g,up,dn,sd,(t,h)=>{if(h<-.42)return C("#eef4fa");if(t>.215&&t<.235&&h<.6)return C("#1f3350");const n=Math.sin(t*70+h*9)+Math.sin(t*41-h*17);let c=mix("#6f8fb5","#2d4a73",ss(-.35,.6,h));if(n>1.35)c=mix(c,"#a9c6e2",.5);return c});
 const gem=(p:V,r:number,h:number,lean:number,c:string)=>{const m=solid(new T.ConeGeometry(r,h,4),c);m.position.set(p[0]-lean*h*.3,p[1]+h*.32,p[2]);m.rotation.z=lean;g.add(glow(m,c,0))};
 for(let i=0;i<13;i++){const t=.215+i*.056,k=Math.sin(Math.PI*Math.min(1,(i+2)/15)),h=(.05+.085*k)*(i%2?.72:1);gem([X(t),u(t)*.93,0],.026*(.6+.6*k),h,.35,i%2?"#d9f8ff":"#8fe3ff")}
 for(const s of[-1,1])for(let i=0;i<14;i++){const t=.27+i*.048,p=surf(t,s*1.5) as V,m=solid(new T.OctahedronGeometry(1),"#dff0fb");m.scale.set(.016,.0135,.008);m.position.set(p[0],p[1],p[2]);g.add(m)}
 ridge(g,u,1,.8,.9,[.01,.085,.08,.01],.7,"#2d4a73","#7fa8d0",5);ridge(g,d,-1,.8,.9,[.01,.065,.05,.01],.7,"#2d4a73","#7fa8d0",3);
 const x=X(.97);g.add(upperTail(x));side(g,surf,.27,2.15,.17,.1,"#35557f","#a9d4ee",6);side(g,surf,.7,2.3,.08,.055,"#35557f","#a9d4ee",3);
 for(const s of[-1,1]){g.add(limb([[X(.1),-.03,s*.02],[X(.11),-.07,s*.03],[X(.15),-.1,s*.034]],[.008,.0065,.004],"#dfeaf4",8,20));g.add(limb([[X(.13),-.04,s*.03],[X(.145),-.075,s*.045],[X(.185),-.1,s*.05]],[.008,.0065,.004],"#dfeaf4",8,20));
  g.add(line(N(5,i=>surf(.15+.05*i,s*(2.25-.1*i),1.03) as V),.006,"#1f3350"))}
 eyes(g,surf,.155,1.15,.019,"#bff6ff");return g}
/* a sturgeon's tail: the upper half is much the longer */
const upperTail=(x:number)=>fin([[x,.026,0],[x-.012,0,0],[x,-.022,0]],[[x-.02,.03,0],[x-.12,.11,0],[x-.25,.22,0],[x-.265,.205,0],[x-.16,.05,0],[x-.12,-.01,0],[x-.13,-.1,0],[x-.105,-.105,0],[x-.02,-.028,0]],"#2d4a73","#7fa8d0",{rays:7});
export default {id:"old_frostback",len:250,ppl:205,make,rot:[.1,-.24,0],line:3} as Creature;
