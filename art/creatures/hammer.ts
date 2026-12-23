import {T,C,ss,swim,grid,ball} from "../kit";
import type {V,Creature} from "../kit";
import {bright,relight,shark} from "../sharks";
/* Bronze with dark fin tips. The near end of the hammer comes toward us with its eye on the tip. */
function make(){const top="#a3946f",dark="#7a6c4e",bot="#fffaf0";
 const {g}=shark({top,dark,bot,fin:"#94855f",fin2:"#7d6f50",far:"#655a41",tip:"#3c3527",gill:"#5b5039",ink:"#40382a",mouth:"line",
  up:[[0,.03],[.04,.05],[.12,.084],[.27,.126],[.4,.13],[.56,.1],[.75,.052],[.92,.028],[1,.025]],dn:[[0,.03],[.04,.044],[.12,.07],[.27,.105],[.4,.11],[.56,.082],[.75,.042],[.92,.024],[1,.022]],sd:[[0,.04],[.04,.054],[.12,.076],[.27,.102],[.4,.104],[.56,.078],[.75,.046],[.92,.028],[1,.016]],
  edge:(_x,t)=>-.02+.014*ss(.5,.95,t),dorsal:.22,tail:1.05,pec:1});
 const W=.235,H=new T.Group(),fx=(q:number)=>.56-.045*q*q-.02*Math.pow(Math.sin(q*Math.PI*1.5),2)*(1-q*q),bx=(q:number)=>.375+.03*q*q;
 H.add(grid(140,56,(m,v)=>{const q=Math.sin((m*2-1)*Math.PI/2),e=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(q),6))),a=v*Math.PI*2,x0=(fx(q)+bx(q))/2,R=(fx(q)-bx(q))/2;return[x0+R*Math.cos(a)*(.5+.5*e),Math.sin(a)*.042*(1+.35*Math.exp(-q*q*7))*(.4+.6*e),q*W]},
  (_m,v)=>C(Math.sin(v*Math.PI*2)<-.3?bot:Math.cos(v*Math.PI*2)<-.5?dark:top)));
 // only the near eye: the far one would just peek over the edge
 const k=.042,l=new T.Vector3(.1,.2,1).normalize(),p:V=[.5,.004,W-k*.35],at=(d:number,x=0,y=0):V=>[p[0]+l.x*k*d+x,p[1]+l.y*k*d+y,p[2]+l.z*k*d];
 H.add(ball(p,k,"#fff8e6"),ball(at(.5),k*.66,"#11131a"),bright(ball(at(1.02,k*.15,k*.2),k*.24,"#ffffff")));
 H.rotation.x=.34;g.add(relight(H,.3,.2));return g}
export default {id:"hammer",len:146,ppl:118,make,move:swim(.3),rot:[.14,-.3,0]} as Creature;
