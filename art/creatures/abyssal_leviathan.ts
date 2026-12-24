import {T,C,mix,ss,cr,grid,ball,limb,N} from "../kit";
import type {V,Creature} from "../kit";
import {F,glow,bright,relight,loft} from "../sharks";
type K=[number,number][];
const VI="#a35cff",HOT="#e6c4ff",INK="#171433";
function make(){const g=new T.Group(),top="#4a5290",dark="#30376a",pale="#8f8fd0",mem="#5a3fae",edge="#8a55f0";
 // arched serpent spine: s 0 = neck .. 1 = tail root
 const cv=new T.CatmullRomCurve3(([[.27,.0,0],[.14,.035,0],[-.02,.05,0],[-.18,.01,0],[-.33,-.055,0],[-.46,-.05,0],[-.56,.02,0]] as V[]).map(p=>new T.Vector3(...p)));
 const ru=cr([[0,.112],[.15,.135],[.32,.128],[.52,.096],[.72,.06],[.88,.034],[1,.024]]),rz=cr([[0,.1],[.15,.118],[.32,.11],[.52,.08],[.72,.05],[.88,.028],[1,.016]]);
 const NP=13,saw=(s:number)=>{const q=s*NP;return q-Math.floor(q)};
 const at=(s:number,a:number,k=1):V=>{const p=cv.getPoint(s),t=cv.getTangent(s),b=1.035-.075*saw(s);return[p.x-t.y*-1*Math.cos(a)*0+(-(-t.y))*Math.cos(a)*ru(s)*k*b*1,p.y+(-t.x)*Math.cos(a)*ru(s)*k*b,rz(s)*Math.sin(a)*k*b]};
 g.add(relight(grid(390,90,(s,v)=>at(s,v*Math.PI*2),(s,v)=>{const h=Math.cos(v*Math.PI*2),q=saw(s);if(h<-.42)return C(q<.22?"#6c69b4":pale);if(q<.16)return C("#1f2450");if(q<.34)return C("#6b74bd");return C(h>.55?dark:top)}),.3,.6));
 // head: one smooth closed shape, the mouth only a line
 const X0=.5,X1=.2,TOP:K=[[0,-.012],[.05,.024],[.2,.055],[.45,.088],[.7,.122],[1,.128]],BOT:K=[[0,-.03],[.05,-.06],[.2,-.082],[.5,-.1],[1,-.112]],WID:K=[[0,.012],[.06,.045],[.3,.075],[.6,.095],[1,.106]];
 const ht=cr(TOP),hb=cr(BOT),hw=cr(WID),on=(x:number,y:number,s:number,o=.004):V=>{const q=(X0-x)/(X0-X1),m=(ht(q)+hb(q))/2,r=(ht(q)-hb(q))/2,k=Math.max(-1,Math.min(1,(y-m)/r));return[x,y,s*(hw(q)*Math.sqrt(1-k*k)+o)]};
 g.add(relight(loft(X0,X1,TOP,BOT,WID,(_s,h)=>C(h>.5?dark:h<-.5?pale:top)),.3,.6));
 for(const s of[-1,1]){
  g.add(limb(([[.494,-.024],[.44,-.03],[.38,-.036],[.325,-.044],[.295,-.058]] as K).map(([x,y])=>on(x,y,s)),[.004,.0075,.0075,.004],INK,10,36));
  // eye under a heavy brow
  const ex=.345,ey=.034,r=.029,z=on(ex,ey,s,-.006)[2];
  g.add(ball([ex,ey,z],[r*1.22,r*1.2,.016],INK));g.add(glow(ball([ex,ey,z+s*.012],[r,r,.014],"#c98bff"),VI,2));g.add(ball([ex+.006,ey,z+s*.024],[r*.34,r*.8,.01],INK));g.add(bright(ball([ex+.014,ey+.013,z+s*.035],[r*.27,r*.27,.008],"#ffffff")));
  g.add(limb([on(ex+r*1.9,ey+r*.25,s),on(ex+r*.5,ey+r*.95,s,.014),on(ex-r*1.7,ey+r*1.5,s,.006)],[r*.3,r*.55,r*.25],dark,12,24));
  // gill lines
  for(let i=0;i<4;i++){const q=.1+i*.043;g.add(glow(limb(N(9,j=>at(q+.02*Math.sin(j*Math.PI),s*(1.0+1.05*j),1.02)),[.003,.0068,.003],VI,8,24),VI,0))}
  // lateral chevrons, one per plate, fading in size toward the tail
  for(let i=4;i<NP;i++){const q=(i+.62)/NP,m=1-i/NP*.45,w=.024*m,a=1.25;g.add(glow(limb([at(q+w,s*(a-.34),1.03),at(q-w*.6,s*a,1.03),at(q+w,s*(a+.34),1.03)],[.004*m,.0082*m,.004*m],i%2?VI:"#c98bff",8,24),VI,0))}
  // ragged pectoral
  const p=at(.27,s*2.0),fa=s>0?mem:"#3b2c7c",e:V[]=[[.05,-.01,.0],[0,-.1,.06],[-.05,-.175,.1],[-.085,-.225,.12],[-.09,-.155,.1],[-.135,-.18,.1],[-.12,-.11,.07],[-.165,-.12,.06],[-.13,-.055,.03],[-.09,-.01,0]];
  g.add(F([[p[0]+.055,p[1]+.01,p[2]*.88],[p[0]-.075,p[1]+.01,p[2]*.88]],e.map(q=>[p[0]+q[0],p[1]+q[1],p[2]+s*q[2]] as V),fa,s>0?edge:"#5a3fae",{out:[0,.3,.95]}))
 }
 // ragged dorsal sail with glowing spine tips
 const sail=(a:number,b:number,H:number,n:number)=>{const pk:V[]=[],e:V[]=[],q0=at(a,0,.9);e.push(q0);for(let i=0;i<n;i++){const q=a+(b-a)*(i+.35)/n,h=H*Math.pow(Math.sin(Math.PI*(.28+.66*i/n)),1),r=at(q,0,1),v=at(q+(b-a)*.62/n,0,1);const tip:V=[r[0]-h*.55,r[1]+h,0];pk.push(tip);e.push(tip);e.push([v[0]-h*.2,v[1]+h*.36,0])}e.push(at(b,0,.9));
  g.add(F(N(24,i=>at(a+(b-a)*i,0,.85)),e,mem,edge));for(let i=0;i<n;i++){const q=a+(b-a)*(i+.35)/n,r=at(q,0,.95),t=pk[i]!;g.add(limb([r,[(r[0]+t[0])/2+.006,(r[1]+t[1])/2,0],t],[.0085,.006,.003],"#262b57"));g.add(glow(ball(t,.0095,HOT),VI,4))}};
 sail(.2,.58,.17,5);sail(.64,.86,.075,3);
 // horned crown
 for(const s of[-1,1])g.add(limb([[.265,.1,s*.05],[.235,.185,s*.062],[.15,.25,s*.066]],[.021,.014,.004],s>0?"#b9b4ee":"#7f7cc0"));
 // torn crescent tail
 g.add(F([[-.545,.035,0],[-.56,.015,0],[-.55,-.005,0]],[[-.55,.04,0],[-.6,.13,0],[-.67,.235,0],[-.68,.15,0],[-.72,.165,0],[-.69,.085,0],[-.735,.07,0],[-.66,.02,0],[-.7,-.02,0],[-.66,-.035,0],[-.69,-.09,0],[-.645,-.075,0],[-.64,-.145,0],[-.59,-.07,0],[-.55,-.01,0]],mem,edge));
 g.add(glow(ball([-.668,.232,0],.0095,HOT),VI,4));g.add(glow(ball([-.64,-.143,0],.0095,HOT),VI,4));
 return g}
const move=(x:number,y:number,z:number,ph:number):V=>{const k=Math.pow(Math.max(0,.2-x),1.15);return[x,y+.09*k*Math.sin(ph+x*6),z+.16*k*Math.sin(ph+x*6-1.2)]};
export default {id:"abyssal_leviathan",len:180,make,move,rot:[.08,-.3,0]} as Creature;
