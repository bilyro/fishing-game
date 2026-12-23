import {T,C,mix,ss,cr,grid,solid,ball,limb,fishBase,fin,line,N,BL} from "../kit";
import type {V,Creature,Move} from "../kit";
import {swim} from "../kit";
const x=(t:number)=>.5-BL*t;
const eye=(g:T.Group,surf:(t:number,a:number)=>V,t:number,a:number,r:number,iris:string,f=.24)=>{for(const s of[-1,1]){const p=surf(t,a*s),z=(k:number)=>p[2]+s*r*k;
 g.add(ball([p[0],p[1],z(0)],[r,r,r*.5],iris),ball([p[0]+r*f,p[1],z(.42)],[r*.56,r*.6,r*.2],"#07090c"),ball([p[0]+r*(f+.28),p[1]+r*.34,z(.62)],[r*.24,r*.24,r*.1],"#ffffff"))}};
function make(){const g=new T.Group();
 const UP=[[0,.02],[.02,.045],[.05,.082],[.08,.15],[.12,.215],[.18,.268],[.25,.288],[.32,.268],[.4,.235],[.5,.225],[.7,.16],[.88,.085],[1,.075]] as [number,number][],DN=[[0,.02],[.02,.045],[.07,.085],[.16,.14],[.3,.19],[.48,.2],[.68,.15],[.88,.08],[1,.072]] as [number,number][],u=cr(UP),d=cr(DN);
 const {surf}=fishBase({up:UP,dn:DN,sd:[[0,.015],[.02,.035],[.07,.06],[.16,.095],[.3,.115],[.5,.105],[.7,.07],[.88,.035],[1,.015]],
  col:(t,h)=>{const X=BL*t,y=h>0?h*u(t):h*d(t);let c=mix("#b4d4a4","#4f9f8c",ss(-.95,-.25,h));c=mix(c,"#2f6f98",ss(.25,.95,h));
   if(t<.31-.05*h*h){const m=Math.sin(X*105+1.9*Math.sin(y*62+X*20)+y*50);return m>.35?C("#27557f"):c}
   const R=.05,row=Math.floor(y/R+50),q=((X/.056+(row%2)*.5)%1+1)%1,v=y/R+50-row-.5;
   if(t<.93){const k=Math.hypot((q-.3)*1.0,v*1.05);if(k>.5&&q>.4)return mix(c,"#28606a",.72);if(k<.27)return mix(c,"#c0dc9c",.38)}return c}},g);
 const f1="#2f7c86",f2="#82bb98",rim="#c4c670";
 g.add(fin(N(10,i=>[x(.3+.58*i),u(.3+.58*i)*.9,0]),[[x(.28),u(.28),0],[x(.33),u(.33)+.05,0],[x(.45),u(.45)+.065,0],[x(.6),u(.6)+.075,0],[x(.76),u(.76)+.1,0],[x(.93),u(.9)+.13,0],[x(.99),u(.95)+.11,0],[x(.9),u(.9)+.01,0]],f1,f2,{rays:30,rim}));
 g.add(fin(N(7,i=>[x(.56+.32*i),-d(.56+.32*i)*.9,0]),[[x(.54),-d(.54),0],[x(.6),-d(.6)-.06,0],[x(.76),-d(.76)-.095,0],[x(.93),-d(.9)-.12,0],[x(.98),-d(.95)-.1,0],[x(.9),-d(.9),0]],f1,f2,{rays:20,rim}));
 g.add(fin([[x(.96),.072,0],[x(.98),0,0],[x(.96),-.07,0]],[[x(.99),.085,0],[x(1.13),.15,0],[x(1.23),.12,0],[x(1.265),0,0],[x(1.23),-.12,0],[x(1.13),-.15,0],[x(.99),-.082,0]],f1,f2,{rays:18,rim}));
 for(const s of[-1,1]){const p=surf(.36,s*1.85);g.add(fin([[p[0],p[1]+.045,p[2]*.95],[p[0]-.01,p[1]-.045,p[2]*.95]],[[p[0]-.02,p[1]+.06,p[2]+s*.03],[p[0]-.13,p[1]+.095,p[2]+s*.09],[p[0]-.2,p[1]+.01,p[2]+s*.1],[p[0]-.14,p[1]-.085,p[2]+s*.09],[p[0]-.02,p[1]-.06,p[2]+s*.03]],"#4f9a88","#b0d08e",{rays:11}));
  g.add(fin([[x(.34),-d(.34)*.92,s*.03],[x(.42),-d(.42)*.92,s*.03]],[[x(.34),-d(.34)-.02,s*.035],[x(.44),-d(.44)-.1,s*.05],[x(.53),-d(.5)-.07,s*.05],[x(.45),-d(.45),s*.035]],f1,f2,{rays:8,rim}))}
 const lip=(y0:number,y1:number,r:number)=>g.add(limb(N(9,i=>{const a=(i*2-1)*1.35;return[.45+.048*Math.cos(a),y0+(y1-y0)*Math.cos(a),.052*Math.sin(a)]}),[r*.6,r*1.1,r*1.2,r*1.1,r*.6],"#8dbac2"));
 g.add(ball([.465,-.018,0],[.05,.022,.045],"#5a1524"));lip(-.005,.022,.026);lip(-.04,-.055,.027);
 eye(g,surf,.17,1.33,.038,"#ffe45a");return g}
export default {id:"napoleon",len:110,make,move:(x,y,z,p)=>swim(.24,.2,3)(x+.075*ss(.115,.225,y)*ss(.12,.36,x),y,z*.8,p)} as Creature;
