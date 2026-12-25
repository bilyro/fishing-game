import {T,C,mix,ss,cr,line,N} from "../kit"; import type {V,Key,Creature} from "../kit"; import {body,eyes,ridge,tail,side,dots} from "../icefish";
function make(){const g=new T.Group();const up:Key[]=[[0,.012],[.05,.02],[.13,.03],[.2,.06],[.34,.084],[.6,.082],[.8,.056],[.93,.032],[1,.034]],dn:Key[]=[[0,.014],[.05,.026],[.13,.042],[.2,.062],[.34,.084],[.6,.08],[.8,.052],[.93,.032],[1,.034]],sd:Key[]=[[0,.02],[.1,.036],[.3,.05],[.7,.038],[1,.01]],u=cr(up),d=cr(dn);
 const {surf}=body(g,up,dn,sd,(t,h,x,y)=>{if(h<-.5)return C("#f3f0d2");if(t>.2&&t<.95&&h<.72&&dots(x,y,.062,.036,.0125))return C("#e9e79a");if(h>.62)return C("#35522f");return mix("#8fa04a","#4d7238",ss(-.45,.5,h))});
 ridge(g,u,1,.7,.87,[.01,.105,.115,.02],.35,"#7a6a2c","#d9813a",5);ridge(g,d,-1,.72,.87,[.01,.09,.09,.01],.35,"#a0642c","#ea9a4c",4);tail(g,.034,.17,.135,.35,"#8a5a2a","#e58a40",6);side(g,surf,.24,2.2,.1,.07,"#a0642c","#ea9a4c",0);
 for(const s of[-1,1]){g.add(line(N(7,i=>surf(.012+.12*i,s*1.72,1.03) as V),.006,"#263a22"))}
 eyes(g,surf,.155,1.02,.026,"#ffd95a");return g}
export default {id:"northern_pike",len:112,make,rot:[.06,-.2,0]} as Creature;
