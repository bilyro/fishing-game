import {T,ball,limb,lathe,solid,bake,pixelate} from "./kit";
import type {V,Sheet} from "./kit";
/* The fisherman, in world units with his boots at y = 0. His hands are empty:
   the game draws the rod through (32.5, 57.5). */
function man(rodUp=0,bob=0,blink=false){const g=new T.Group(),skin="#e0a27c",coat="#ef8a24",coat2="#c9631a",wad="#33506b",boot="#5a3522",w="#f4f0e6";
 for(const s of[-1,1]){g.add(limb([[-3,4.5,s*10],[5,4.6,s*10.4],[14,3.6,s*10.8]],[5.2,5.6,4.2],boot));g.add(limb([[-1,6,s*10],[-1,13,s*9.6]],[6.8,7],boot));g.add(limb([[-1,13,s*9.6],[0,34,s*8.4]],[7.2,9.6],wad));g.add(limb([[-1,12.4,s*9.6],[-1,14.4,s*9.6]],[7.8,7.8],"#8a5a38",24,4))}
 const b=new T.Group();b.position.y=bob;g.add(b);
 b.add(limb([[0,47,0],[0,50,0],[-1,56,0],[-1,65,0],[-1,71,0]],[17.2,17,16,14.5,7],coat,40,50,1.24));
 b.add(lathe([[0,30.5],[17.4,30],[18.4,30.6],[18,37],[16.8,38]],coat2,[0,0,0],[0,0,0],[1,1,1.24]));
 b.add(limb([[17.2,40,1],[16.6,49,1],[13.6,61,1]],[1.1,1.1,1],coat2,10,10,1.5));for(const y of[42,50,58])b.add(ball([18-(y-36)*.12,y,3.4],1.5,"#ffe2a0"));
 for(const s of[-1,1]){const p=solid(new T.BoxGeometry(2.6,9,10),coat2);p.position.set(13.6,41,s*12.5);p.rotation.y=-s*.75;b.add(p)}
 b.add(limb([[-9,68,-10],[-15,64,0],[-9,68,10]],[5,7,5],coat2));                                   // hood
 b.add(limb([[-1,64,18],[5,50,22],[24,49+rodUp,6]],[7.6,7,5.4],coat));b.add(limb([[-1,64,-18],[14,55,-19],[33,57+rodUp,-3]],[7.6,7,5.4],coat2));
 b.add(limb([[23,49+rodUp,6.6],[25.5,49.2+rodUp,5]],[6.2,6.2],"#ffe2a0",20,4));
 b.add(ball([29.5,50.5+rodUp,3.5],[5,4.8,4.6],skin));b.add(ball([37.5,58.5+rodUp,-1],[5,4.8,4.6],skin));
 const h=new T.Group();h.position.set(2,72,0);b.add(h);
 h.add(ball([0,14,0],[13.6,14,12.6],skin));h.add(ball([-1,12.5,12.4],[2.6,4,1.8],"#c98463"));
 h.add(ball([14.6,12.6,0],[4.4,3.9,3.9],"#dd6a55"));for(const s of[-1,1]){h.add(ball([10.6,9.8,s*7],[3.2,2.8,3.6],"#e08268"));
  if(s<0)continue;if(blink)h.add(ball([12.6,15.4,6.4],[1.6,.9,3],"#8a5238"));else{h.add(ball([12,15.9,6.8],[1.8,3.1,3.1],"#fbf7ee"));h.add(ball([13.6,15.7,5.9],[1.5,2.4,1.6],"#1a1620"))}h.add(limb([[13.6,19.4,3.4],[13.4,20.6,6.6],[10.4,19.4,10.2]],[1.2,1.7,1],w,10,12))}
 h.add(limb([[2,10,11],[5,1,10],[9,-8,4]],[4.4,6.6,4.5],w));h.add(limb([[2,10,-11],[5,1,-10],[9,-8,-4]],[4.4,6.6,4.5],w));h.add(ball([7.6,1.4,0],[9,10,11],w));h.add(ball([10.5,-7,0],[6,8.4,6.6],w));
 h.add(ball([8.6,-1.5,8.6],[3.6,7,2.6],"#d2d5da",[.2,0,.2]));h.add(ball([14.4,-3.4,3.2],[2.4,6.6,2.4],"#d9dbe0",[0,0,.12]));
 for(const s of[-1,1])h.add(limb([[14.6,8.8,s*.6],[14.4,6.8,s*5],[10,5.4,s*10]],[2.2,2.9,1],"#ffffff",12,14));
 const cap=solid(new T.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI*.55),"#23657a");cap.scale.set(14.6,15.5,13.8);cap.position.set(-1,24,0);cap.rotation.z=.12;h.add(cap);
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2;h.add(limb([[-1+Math.cos(a)*14.6,22-Math.cos(a)*-1.6,Math.sin(a)*13.8],[-1+Math.cos(a)*14.4,28-Math.cos(a)*-1.6,Math.sin(a)*13.4]],[2.2,2.2],i%2?"#3d93a6":"#2f7f93",8,6))}
 h.add(ball([-3.4,41,0],4.4,"#f4f0e6"));
 return g}
const W=74,H=111,view={l:-32,r:49.2,t:120.2,b:-1.6};
/** frames 0-3 breathe, frame 4 blinks */
export const fisherman=():Sheet=>({ppl:W/(view.r-view.l),cx:(view.l+view.r)/2,cy:(view.t+view.b)/2,
 frames:[[0,0],[.5,-.4],[1,-.8],[.5,-.4],[0,0,1]].map(([up,bob,shut])=>pixelate(bake(man(up,bob,!!shut)).root,W,H,view,[.06,-.55,0],{line:1.6}))});
