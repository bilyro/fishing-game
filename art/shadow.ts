import {T,C,fishBase,fin,N,cr} from "./kit";
import type {Creature,Key} from "./kit";
/* Every hidden creature wears this one shape, so nothing gives away what is
   about to bite. Drawn pale: the game darkens it. */
const make=()=>{const g=new T.Group(),up:Key[]=[[0,.01],[.05,.05],[.18,.105],[.38,.135],[.6,.105],[.85,.045],[1,.038]],dn:Key[]=[[0,.01],[.05,.045],[.18,.1],[.38,.13],[.6,.1],[.85,.043],[1,.038]],sd:Key[]=[[0,.01],[.18,.06],[.4,.07],[.7,.045],[1,.012]];
 const c="#dfe6ea",u=cr(up),d=cr(dn),x=(t:number)=>.5-.8*t;fishBase({up,dn,sd,col:()=>C(c)},g);const o={rays:0,sc:0};
 g.add(fin(N(5,i=>[x(.32+.32*i),u(.32+.32*i)*.85,0]),[[x(.31),u(.31),0],[x(.45),u(.42)+.1,0],[x(.62),u(.6)+.07,0],[x(.67),u(.67),0]],c,c,o));
 g.add(fin(N(4,i=>[x(.62+.16*i),-d(.62+.16*i)*.85,0]),[[x(.61),-d(.61),0],[x(.72),-d(.7)-.075,0],[x(.8),-d(.8),0]],c,c,o));
 g.add(fin([[x(.97),.036,0],[x(.98),0,0],[x(.97),-.036,0]],[[x(1),.045,0],[x(1.18),.15,0],[x(1.25),.155,0],[x(1.17),0,0],[x(1.25),-.155,0],[x(1.18),-.15,0],[x(1),-.045,0]],c,c,o));
 g.add(fin([[x(.3),-d(.3)*.8,.02],[x(.4),-d(.4)*.8,.02]],[[x(.31),-d(.31),.03],[x(.46),-d(.46)-.07,.05],[x(.45),-d(.45)+.02,.03]],c,c,o));return g};
export const shadow={id:"shadow",len:60,make,rot:[-.1,-.1,0],line:99,ppl:56} as Creature;
/** the same shape with finer pixels, for big creatures */
export const shadowBig={...shadow,id:"shadow_big",ppl:140} as Creature;
