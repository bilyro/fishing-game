import {T,C,mix,ss,cr,grid,ball,limb,N} from "../kit";
import type {V,Creature} from "../kit";
import {F,glow,bright,relight,tooth,loft} from "../sharks";
const VI="#a35cff",HOT="#e6c4ff";
function make(){const g=new T.Group(),top="#4a5290",dark="#30376a",pale="#8f8fd0",mem="#5a3fae",edge="#8a55f0";
 // arched serpent spine: s 0 = neck .. 1 = tail root
 const cv=new T.CatmullRomCurve3(([[.27,.0,0],[.14,.035,0],[-.02,.05,0],[-.18,.01,0],[-.33,-.055,0],[-.46,-.05,0],[-.56,.02,0]] as V[]).map(p=>new T.Vector3(...p)));
 const ru=cr([[0,.112],[.15,.135],[.32,.128],[.52,.096],[.72,.06],[.88,.034],[1,.024]]),rz=cr([[0,.1],[.15,.118],[.32,.11],[.52,.08],[.72,.05],[.88,.028],[1,.016]]);
 const NP=13,saw=(s:number)=>{const q=s*NP;return q-Math.floor(q)};
 const at=(s:number,a:number,k=1):V=>{const p=cv.getPoint(s),t=cv.getTangent(s),b=1.035-.075*saw(s);return[p.x-t.y*-1*Math.cos(a)*0+(-(-t.y))*Math.cos(a)*ru(s)*k*b*1,p.y+(-t.x)*Math.cos(a)*ru(s)*k*b,rz(s)*Math.sin(a)*k*b]};
 g.add(relight(grid(390,90,(s,v)=>at(s,v*Math.PI*2),(s,v)=>{const h=Math.cos(v*Math.PI*2),q=saw(s);if(h<-.42)return C(q<.22?"#6c69b4":pale);if(q<.16)return C("#1f2450");if(q<.34)return C("#6b74bd");return C(h>.55?dark:top)}),.3,.6));
 // skull and jaws
 const sk=relight(loft(.5,.2,[[0,.03],[.1,.062],[.35,.09],[.62,.13],[1,.13]],[[0,.014],[.1,.0],[.5,-.004],[1,-.05]],[[0,.02],[.1,.05],[.5,.09],[1,.105]],(s,h)=>C(h>.45?dark:h<-.5?pale:top)),.3,.6,.04);g.add(sk);
 g.add(loft(.42,.17,[[0,.0],[1,.02]],[[0,-.03],[.45,-.085],[1,-.09]],[[0,.03],[.4,.07],[1,.09]],s=>mix("#c02a78","#2a0830",ss(.05,.7,s))));
 g.add(relight(loft(.455,.17,[[0,-.1],[.1,-.104],[.5,-.088],[.78,-.045],[1,-.03]],[[0,-.108],[.1,-.13],[.5,-.142],[1,-.12]],[[0,.014],[.1,.044],[.5,.08],[1,.1]],(s,h)=>C(h>.2?top:h>-.35?dark:pale)),.3,.6,-.1));
 for(const s of[-1,1]){
  const U=[[.485,.05],[.462,.034],[.435,.044],[.405,.03],[.375,.038],[.345,.026],[.318,.026]];for(const[x,l]of U){const k=(.5-x!)/.3;g.add(tooth([x!,.012-.01*k,s*(.03+.075*Math.sqrt(k))],[.05,-1,0],l!,l!>.04?.014:.0105,"#f6f0ff"))}
  const D=[[.44,.05],[.412,.032],[.382,.04],[.35,.028],[.32,.024]];for(const[x,l]of D){const k=(.455-x!)/.285;g.add(tooth([x!,-.108+.035*k,s*(.03+.07*Math.sqrt(k))],[.1,1,0],l!,l!>.045?.0125:.0095,"#f6f0ff"))}
  // eye
  g.add(ball([.345,.062,s*.077],[.033,.027,.02],"#171433"));g.add(glow(ball([.347,.061,s*.09],[.023,.017,.016],VI),VI,3));g.add(bright(ball([.35,.063,s*.103],[.011,.011,.009],"#ffffff")));
  g.add(limb([[.4,.074,s*.06],[.35,.1,s*.078],[.29,.112,s*.085]],[.008,.014,.006],dark));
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
const move=(x:number,y:number,z:number,ph:number):V=>{const k=Math.pow(Math.max(0,.2-x),1.15);const j=ss(.2,.42,x)*ss(-.03,-.09,y);return[x,y+.09*k*Math.sin(ph+x*6)-.01*j*(1+Math.sin(ph)),z+.16*k*Math.sin(ph+x*6-1.2)]};
export default {id:"abyssal_leviathan",len:180,make,move,rot:[.08,-.3,0]} as Creature;
