import {T,C,mix,ss,cr} from "../kit"; import type {Key,Creature} from "../kit"; import {body,eyes,ridge,tail,side} from "../icefish";
function make(){const g=new T.Group();const up:Key[]=[[0,.01],[.05,.045],[.2,.088],[.45,.1],[.75,.062],[1,.034]],dn:Key[]=[[0,.012],[.05,.05],[.2,.1],[.45,.112],[.75,.06],[1,.032]],sd:Key[]=[[0,.008],[.1,.04],[.4,.055],[1,.012]],u=cr(up),d=cr(dn);
 const {surf}=body(g,up,dn,sd,(t,h)=>h>.5?C("#4f86a8"):h>.2?C("#8cc3dc"):h>-.02&&t>.2?C("#ffffff"):h>-.5?C("#d3e6ef"):C("#f7fcff"));
 ridge(g,u,1,.42,.6,[0,.12,.1,.02],.4,"#8cc3dc","#d3e6ef",4);ridge(g,d,-1,.62,.8,[0,.075,.05,.01],.4,"#a9cfe0","#e8f4f9",3);tail(g,.035,.19,.15,.5,"#6ba4c2","#b9dcea",4);side(g,surf,.27,2,.1,.05,"#a9cfe0","#e8f4f9",0);eyes(g,surf,.12,1.3,.056,"#ffe08a");return g}
export default {id:"frost_smelt",len:36,make} as Creature;
