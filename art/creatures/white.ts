import {ss} from "../kit";
import type {Creature} from "../kit";
import {shark} from "../sharks";
/* The big one: a dark navy hunter with a hard yellow eye. */
export default {id:"white",len:168,ppl:135,make:()=>shark({top:"#34557c",dark:"#1f3658",fin:"#2b4a70",fin2:"#1f3658",far:"#1c2f4b",gill:"#16263e",ink:"#1a1420",
 up:[[0,.006],[.02,.034],[.07,.078],[.16,.13],[.3,.172],[.42,.17],[.58,.12],[.76,.056],[.92,.028],[1,.025]],dn:[[0,.006],[.02,.024],[.07,.056],[.16,.098],[.3,.134],[.42,.134],[.58,.096],[.76,.044],[.92,.024],[1,.022]],sd:[[0,.008],[.02,.032],[.07,.066],[.16,.1],[.3,.13],[.42,.13],[.58,.092],[.76,.05],[.92,.032],[1,.018]],
 edge:(x,t)=>-.012+Math.abs(((x*8+10)%1)-.5)*.05-.03*ss(.5,1,t),eye:{t:.14,h:1.05,r:.024,ring:"#ffd34d",brow:true},mouth:"teeth",dorsal:.21,tail:1.12,pec:1.25}).g} as Creature;
