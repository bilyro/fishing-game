import {T,ball,fishBase,fin,N,cr} from "./kit";
import type {V,Key} from "./kit";
/* Helpers for the fish of the Frozen Lake. */
export type P=[number,number];
export const X=(t:number)=>.5-.8*t;
export const f3=(p:P[],z=0):V[]=>p.map(q=>[q[0],q[1],z]);
/** a round calm eye on both sides */
export function eyes(g:T.Group,surf:any,t:number,a:number,r:number,ring="#ffe08a"){for(const s of[-1,1]){const p=surf(t,a*s) as V,z=(k:number)=>p[2]+s*r*k;
 g.add(ball([p[0],p[1],z(0)],[r,r,r*.5],ring),ball([p[0]+r*.12,p[1],z(.42)],[r*.5,r*.54,r*.2],"#0a1018"),ball([p[0]+r*.42,p[1]+r*.36,z(.62)],[r*.27,r*.27,r*.1],"#ffffff"))}}
export function body(g:T.Group,up:Key[],dn:Key[],sd:Key[],col:(t:number,h:number,x:number,y:number)=>T.Color){const u=cr(up),d=cr(dn);return fishBase({up,dn,sd,col:(t,h)=>col(t,h,X(t),h>0?h*u(t):h*d(t))},g)}
/** fin along the back (side 1) or belly (side -1), from t0 to t1; `h` gives its height along the way */
export function ridge(g:T.Group,f:(t:number)=>number,side:1|-1,t0:number,t1:number,h:number[],lean:number,a:string,b:string,rays=6){const n=h.length;
 g.add(fin(N(6,i=>{const t=t0+(t1-t0)*i;return[X(t),side*f(t)*.86,0]}),h.map((q,i)=>{const t=t0+(t1-t0)*i/(n-1);return[X(t)-q*lean,side*(f(t)+q),0]as V}),a,b,{rays}))}
export function tail(g:T.Group,w:number,l:number,h:number,fork:number,a:string,b:string,rays=6){const x=X(.97);
 g.add(fin(f3([[x,w],[x-.012,0],[x,-w]]),f3([[x-.02,w*1.15],[x-l*.55,h*.8],[x-l,h],[x-l*.97,h*.5],[x-l*(1-fork),0],[x-l*.97,-h*.5],[x-l,-h],[x-l*.55,-h*.8],[x-.02,-w*1.15]]),a,b,{rays}))}
export function side(g:T.Group,surf:any,t:number,a:number,l:number,drop:number,c1:string,c2:string,rays=3){for(const s of[-1,1]){const p=surf(t,s*a) as V;
 g.add(fin([[p[0]+.004,p[1]+.02,p[2]*.94],[p[0],p[1]-.02,p[2]*.94]],[[p[0]-.02,p[1]+.02,p[2]+s*.02],[p[0]-l,p[1]-drop*.35,p[2]+s*.05],[p[0]-l*.9,p[1]-drop,p[2]+s*.06],[p[0]-l*.2,p[1]-drop*.75,p[2]+s*.02]],c1,c2,{rays}))}}
/** loose rows of spots over the whole flank */
export const dots=(x:number,y:number,sx:number,sy:number,r:number)=>{const row=Math.round(y/sy),q=x/sx+(row%2?.5:0),c=Math.round(q);return Math.hypot((q-c)*sx+.012*Math.sin(c*5+row*3),(y/sy-row)*sy+.006*Math.sin(c*9+row))<r*(.8+.35*Math.sin(c*7.3+row*4.1))};
