import {T,C,mix,ss,cr} from "../kit"; import type {Key,Creature} from "../kit"; import {body,eyes,ridge,tail,side,dots} from "../icefish";
function make(){const g=new T.Group();const up:Key[]=[[0,.014],[.04,.05],[.14,.098],[.32,.138],[.55,.122],[.8,.066],[.93,.05],[1,.054]],dn:Key[]=[[0,.014],[.04,.05],[.14,.1],[.32,.142],[.55,.124],[.8,.064],[.93,.05],[1,.054]],sd:Key[]=[[0,.008],[.1,.045],[.35,.06],[.7,.04],[1,.012]],u=cr(up),d=cr(dn);
 const {surf}=body(g,up,dn,sd,(t,h,x,y)=>{if(t<.2&&h>-.1)return h>.55?C("#28505a"):C("#4a7f83");if(h<-.72)return C("#ffd9b0");if(h<-.12)return mix("#ff7a2e","#e8482a",ss(-.7,-.15,h));if(t>.22&&t<.93&&h<.8&&dots(x,y,.075,.05,.0125))return C("#ffc9c2");return h>.55?C("#28505a"):C("#3f7680")});
 ridge(g,u,1,.4,.6,[0,.14,.12,.03],.3,"#28505a","#5b9298",5);ridge(g,u,1,.8,.86,[0,.05,.03],.9,"#e8482a","#ff9a55",0);ridge(g,d,-1,.66,.82,[.01,.11,.08,.01],.4,"#f25a2a","#fff3e4",3);ridge(g,d,-1,.48,.58,[.01,.09,.03],.7,"#f25a2a","#fff3e4",0);
 tail(g,.052,.2,.165,.28,"#c9502f","#ff9a55",6);side(g,surf,.26,2.15,.15,.09,"#f25a2a","#fff3e4",0);eyes(g,surf,.11,1.3,.05);return g}
export default {id:"arctic_char",len:68,make,rot:[-.1,-.14,0]} as Creature;
