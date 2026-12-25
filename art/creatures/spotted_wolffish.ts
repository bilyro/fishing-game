import {T,C,mix,ss,cr,line,N} from "../kit"; import type {V,Key,Creature} from "../kit"; import {body,eyes,ridge,tail,side,dots} from "../icefish";
function make(){const g=new T.Group();const up:Key[]=[[0,.045],[.03,.085],[.1,.118],[.2,.12],[.4,.095],[.7,.055],[.93,.028],[1,.026]],dn:Key[]=[[0,.04],[.03,.078],[.1,.1],[.2,.108],[.4,.088],[.7,.05],[.93,.026],[1,.026]],sd:Key[]=[[0,.045],[.08,.085],[.2,.08],[.5,.05],[1,.01]],u=cr(up),d=cr(dn);
 const {surf}=body(g,up,dn,sd,(t,h,x,y)=>{if(t>.2&&h<.85&&h>-.55&&dots(x,y,.085,.055,.0175))return C("#27304f");if(h<-.6)return C("#dfe3ee");return mix("#9aa9cf","#6277a8",ss(-.5,.7,h))});
 ridge(g,u,1,.18,.96,[.01,.07,.08,.08,.075,.07,.05,.01],.2,"#4f6296","#8d9fcb",16);ridge(g,d,-1,.48,.95,[.01,.05,.055,.05,.01],.2,"#4f6296","#8d9fcb",9);tail(g,.028,.11,.075,-.12,"#4f6296","#8d9fcb",5);side(g,surf,.22,1.95,.14,.14,"#4f6296","#a9b8dc",5);
 for(const s of[-1,1])g.add(line(N(8,i=>surf(.012+.1*i,s*(1.62+.16*Math.sin(i*3)),1.03) as V),.008,"#2b3558"));
 eyes(g,surf,.075,.86,.032,"#ffe9a8");return g}
export default {id:"spotted_wolffish",len:98,make,rot:[.08,-.26,0]} as Creature;
