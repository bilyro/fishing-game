import {T,C,mix,ss,cr,line,N} from "../kit"; import type {V,Key,Creature} from "../kit"; import {body,eyes,ridge,tail,side} from "../icefish";
function make(){const g=new T.Group();const up:Key[]=[[0,.02],[.05,.045],[.14,.085],[.26,.115],[.45,.095],[.7,.055],[.92,.032],[1,.034]],dn:Key[]=[[0,.02],[.05,.05],[.14,.09],[.26,.11],[.45,.085],[.7,.048],[.92,.03],[1,.032]],sd:Key[]=[[0,.02],[.1,.055],[.28,.068],[.6,.036],[1,.01]],u=cr(up),d=cr(dn);
 const {surf}=body(g,up,dn,sd,(t,h)=>{const bar=t>.28&&t<.95&&h>-.35&&Math.abs(((t-.28)/.13+.12*h)%1-.5)<.2;if(t>.19&&t<.225&&h<.35&&h>-.75)return C("#f58aa0");if(bar)return mix("#7f9fd6","#5b78bd",ss(-.2,.8,h));return mix("#ffffff","#bfe3f5",ss(-.4,.7,h))});
 ridge(g,u,1,.22,.42,[.02,.1,.11,.08,.02],.3,"#8fb4e6","#e4f5ff",4);ridge(g,u,1,.47,.9,[.02,.085,.08,.07,.05,.01],.35,"#9cc4ea","#eefaff",9);ridge(g,d,-1,.5,.9,[.01,.06,.06,.05,.01],.35,"#b9daf2","#ffffff",7);tail(g,.034,.16,.12,.08,"#8fb4e6","#e4f5ff",5);side(g,surf,.25,1.75,.17,.13,"#8fb4e6","#eefaff",5);
 for(const s of[-1,1])g.add(line(N(7,i=>surf(.015+.115*i,s*(1.78+.1*i),1.03) as V),.006,"#50689c"));
 eyes(g,surf,.12,1.02,.052,"#ffe08a");return g}
export default {id:"crystal_icefish",len:78,make,rot:[.05,-.22,0]} as Creature;
