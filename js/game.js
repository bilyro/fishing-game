"use strict";(()=>{var lx=Object.defineProperty;var Qc=(n,e)=>()=>(n&&(e=n(n=0)),e);var Kd=(n,e)=>{for(var t in e)lx(n,t,{get:e[t],enumerable:!0})};var wr,Po,w1,T1,E1,md,Fs,Ki,Fg,Bg,gd,tC,A1,R1,C1,P1,_d,nC,kg,zg,xd,iC,Io=Qc(()=>{(function(n){n.Unimplemented="UNIMPLEMENTED",n.Unavailable="UNAVAILABLE"})(wr||(wr={}));Po=class extends Error{constructor(e,t,i){super(e),this.message=e,this.code=t,this.data=i}},w1=n=>{var e,t;return n?.androidBridge?"android":!((t=(e=n?.webkit)===null||e===void 0?void 0:e.messageHandlers)===null||t===void 0)&&t.bridge?"ios":"web"},T1=n=>{let e=n.CapacitorCustomPlatform||null,t=n.Capacitor||{},i=t.Plugins=t.Plugins||{},s=()=>e!==null?e.name:w1(n),r=()=>s()!=="web",o=d=>{let u=c.get(d);return!!(u?.platforms.has(s())||a(d))},a=d=>{var u;return(u=t.PluginHeaders)===null||u===void 0?void 0:u.find(g=>g.name===d)},l=d=>n.console.error(d),c=new Map,h=(d,u={})=>{let g=c.get(d);if(g)return console.warn(`Capacitor plugin "${d}" already registered. Cannot register plugins twice.`),g.proxy;let x=s(),v=a(d),_,f=async()=>(!_&&x in u?_=typeof u[x]=="function"?_=await u[x]():_=u[x]:e!==null&&!_&&"web"in u&&(_=typeof u.web=="function"?_=await u.web():_=u.web),_),b=(M,I)=>{var P,U;if(v){let k=v?.methods.find(O=>I===O.name);if(k)return k.rtype==="promise"?O=>t.nativePromise(d,I.toString(),O):(O,z)=>t.nativeCallback(d,I.toString(),O,z);if(M)return(P=M[I])===null||P===void 0?void 0:P.bind(M)}else{if(M)return(U=M[I])===null||U===void 0?void 0:U.bind(M);throw new Po(`"${d}" plugin is not implemented on ${x}`,wr.Unimplemented)}},R=M=>{let I,P=(...U)=>{let k=f().then(O=>{let z=b(O,M);if(z){let W=z(...U);return I=W?.remove,W}else throw new Po(`"${d}.${M}()" is not implemented on ${x}`,wr.Unimplemented)});return M==="addListener"&&(k.remove=async()=>I()),k};return P.toString=()=>`${M.toString()}() { [capacitor code] }`,Object.defineProperty(P,"name",{value:M,writable:!1,configurable:!1}),P},T=R("addListener"),A=R("removeListener"),E=(M,I)=>{let P=T({eventName:M},I),U=async()=>{let O=await P;A({eventName:M,callbackId:O},I)},k=new Promise(O=>P.then(()=>O({remove:U})));return k.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await U()},k},y=new Proxy({},{get(M,I){switch(I){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return v?E:T;case"removeListener":return A;default:return R(I)}}});return i[d]=y,c.set(d,{name:d,proxy:y,platforms:new Set([...Object.keys(u),...v?[x]:[]])}),y};return t.convertFileSrc||(t.convertFileSrc=d=>d),t.getPlatform=s,t.handleError=l,t.isNativePlatform=r,t.isPluginAvailable=o,t.registerPlugin=h,t.Exception=Po,t.DEBUG=!!t.DEBUG,t.isLoggingEnabled=!!t.isLoggingEnabled,t},E1=n=>n.Capacitor=T1(n),md=E1(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),Fs=md.registerPlugin,Ki=class{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(e,t){let i=!1;this.listeners[e]||(this.listeners[e]=[],i=!0),this.listeners[e].push(t);let r=this.windowListeners[e];r&&!r.registered&&this.addWindowListener(r),i&&this.sendRetainedArgumentsForEvent(e);let o=async()=>this.removeListener(e,t);return Promise.resolve({remove:o})}async removeAllListeners(){this.listeners={};for(let e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,t,i){let s=this.listeners[e];if(!s){if(i){let r=this.retainedEventArguments[e];r||(r=[]),r.push(t),this.retainedEventArguments[e]=r}return}s.forEach(r=>r(t))}hasListeners(e){var t;return!!(!((t=this.listeners[e])===null||t===void 0)&&t.length)}registerWindowListener(e,t){this.windowListeners[t]={registered:!1,windowEventName:e,pluginEventName:t,handler:i=>{this.notifyListeners(t,i)}}}unimplemented(e="not implemented"){return new md.Exception(e,wr.Unimplemented)}unavailable(e="not available"){return new md.Exception(e,wr.Unavailable)}async removeListener(e,t){let i=this.listeners[e];if(!i)return;let s=i.indexOf(t);this.listeners[e].splice(s,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){let t=this.retainedEventArguments[e];t&&(delete this.retainedEventArguments[e],t.forEach(i=>{this.notifyListeners(e,i)}))}},Fg=n=>encodeURIComponent(n).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),Bg=n=>n.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent),gd=class extends Ki{async getCookies(){let e=document.cookie,t={};return e.split(";").forEach(i=>{if(i.length<=0)return;let[s,r]=i.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");s=Bg(s).trim(),r=Bg(r).trim(),t[s]=r}),t}async setCookie(e){try{let t=Fg(e.key),i=Fg(e.value),s=e.expires?`; expires=${e.expires.replace("expires=","")}`:"",r=(e.path||"/").replace("path=",""),o=e.url!=null&&e.url.length>0?`domain=${e.url}`:"";document.cookie=`${t}=${i||""}${s}; path=${r}; ${o};`}catch(t){return Promise.reject(t)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(t){return Promise.reject(t)}}async clearCookies(){try{let e=document.cookie.split(";")||[];for(let t of e)document.cookie=t.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}},tC=Fs("CapacitorCookies",{web:()=>new gd}),A1=async n=>new Promise((e,t)=>{let i=new FileReader;i.onload=()=>{let s=i.result;e(s.indexOf(",")>=0?s.split(",")[1]:s)},i.onerror=s=>t(s),i.readAsDataURL(n)}),R1=(n={})=>{let e=Object.keys(n);return Object.keys(n).map(s=>s.toLocaleLowerCase()).reduce((s,r,o)=>(s[r]=n[e[o]],s),{})},C1=(n,e=!0)=>n?Object.entries(n).reduce((i,s)=>{let[r,o]=s,a,l;return Array.isArray(o)?(l="",o.forEach(c=>{a=e?encodeURIComponent(c):c,l+=`${r}=${a}&`}),l.slice(0,-1)):(a=e?encodeURIComponent(o):o,l=`${r}=${a}`),`${i}&${l}`},"").substr(1):null,P1=(n,e={})=>{let t=Object.assign({method:n.method||"GET",headers:n.headers},e),s=R1(n.headers)["content-type"]||"";if(typeof n.data=="string")t.body=n.data;else if(s.includes("application/x-www-form-urlencoded")){let r=new URLSearchParams;for(let[o,a]of Object.entries(n.data||{}))r.set(o,a);t.body=r.toString()}else if(s.includes("multipart/form-data")||n.data instanceof FormData){let r=new FormData;if(n.data instanceof FormData)n.data.forEach((a,l)=>{r.append(l,a)});else for(let a of Object.keys(n.data))r.append(a,n.data[a]);t.body=r;let o=new Headers(t.headers);o.delete("content-type"),t.headers=o}else(s.includes("application/json")||typeof n.data=="object")&&(t.body=JSON.stringify(n.data));return t},_d=class extends Ki{async request(e){let t=P1(e,e.webFetchExtra),i=C1(e.params,e.shouldEncodeUrlParams),s=i?`${e.url}?${i}`:e.url,r=await fetch(s,t),o=r.headers.get("content-type")||"",{responseType:a="text"}=r.ok?e:{};o.includes("application/json")&&(a="json");let l,c;switch(a){case"arraybuffer":case"blob":c=await r.blob(),l=await A1(c);break;case"json":l=await r.json();break;case"document":case"text":default:l=await r.text()}let h={};return r.headers.forEach((d,u)=>{h[u]=d}),{data:l,headers:h,status:r.status,url:r.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:"GET"}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:"POST"}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:"PUT"}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:"PATCH"}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:"DELETE"}))}},nC=Fs("CapacitorHttp",{web:()=>new _d});(function(n){n.Dark="DARK",n.Light="LIGHT",n.Default="DEFAULT"})(kg||(kg={}));(function(n){n.StatusBar="StatusBar",n.NavigationBar="NavigationBar"})(zg||(zg={}));xd=class extends Ki{async setStyle(){this.unavailable("not available for web")}async setAnimation(){this.unavailable("not available for web")}async show(){this.unavailable("not available for web")}async hide(){this.unavailable("not available for web")}},iC=Fs("SystemBars",{web:()=>new xd})});var Gg={};Kd(Gg,{PreferencesWeb:()=>yd});var yd,Vg=Qc(()=>{Io();yd=class extends Ki{constructor(){super(...arguments),this.group="CapacitorStorage"}async configure({group:e}){typeof e=="string"&&(this.group=e)}async get(e){return{value:this.impl.getItem(this.applyPrefix(e.key))}}async set(e){this.impl.setItem(this.applyPrefix(e.key),e.value)}async remove(e){this.impl.removeItem(this.applyPrefix(e.key))}async keys(){return{keys:this.rawKeys().map(t=>t.substring(this.prefix.length))}}async clear(){for(let e of this.rawKeys())this.impl.removeItem(e)}async migrate(){var e;let t=[],i=[],s="_cap_",r=Object.keys(this.impl).filter(o=>o.indexOf(s)===0);for(let o of r){let a=o.substring(s.length),l=(e=this.impl.getItem(o))!==null&&e!==void 0?e:"",{value:c}=await this.get({key:a});typeof c=="string"?i.push(a):(await this.set({key:a,value:l}),t.push(a))}return{migrated:t,existing:i}}async removeOld(){let e="_cap_",t=Object.keys(this.impl).filter(i=>i.indexOf(e)===0);for(let i of t)this.impl.removeItem(i)}get impl(){return window.localStorage}get prefix(){return this.group==="NativeStorage"?"":`${this.group}.`}rawKeys(){return Object.keys(this.impl).filter(e=>e.indexOf(this.prefix)===0)}applyPrefix(e){return this.prefix+e}}});var Q_={};Kd(Q_,{AppWeb:()=>Dd});var Dd,ex=Qc(()=>{Io();Dd=class extends Ki{constructor(){super(),this.handleVisibilityChange=()=>{let e={isActive:document.hidden!==!0};this.notifyListeners("appStateChange",e),document.hidden?this.notifyListeners("pause",null):this.notifyListeners("resume",null)},document.addEventListener("visibilitychange",this.handleVisibilityChange,!1)}exitApp(){throw this.unimplemented("Not implemented on web.")}async getInfo(){throw this.unimplemented("Not implemented on web.")}async getLaunchUrl(){return{url:""}}async getState(){return{isActive:document.hidden!==!0}}async minimizeApp(){throw this.unimplemented("Not implemented on web.")}async toggleBackButtonHandler(){throw this.unimplemented("Not implemented on web.")}async getAppLanguage(){return{value:navigator.language.split("-")[0].toLowerCase()}}}});var zo=0;function Jd(n){zo=(n||Date.now()%2147483647)>>>0}function wt(){return zo=zo*1664525+1013904223>>>0,zo/4294967296}var We=(n,e)=>n+wt()*(e-n),be=(n,e,t)=>n<e?e:n>t?t:n,qe=(n,e,t)=>n+(e-n)*t;function Zd(n){if(n[0]==="#")return[parseInt(n.slice(1,3),16),parseInt(n.slice(3,5),16),parseInt(n.slice(5,7),16)];let e=n.match(/\d+/g);return[+e[0],+e[1],+e[2]]}function gt(n,e,t){let[i,s,r]=Zd(n),[o,a,l]=Zd(e);return"rgb("+Math.round(qe(i,o,t))+","+Math.round(qe(s,a,t))+","+Math.round(qe(r,l,t))+")"}var N={SEED:0,VW:1280,VH:720,WATER_TOP:250,ROD_X:305,ROD_Y:188,ROUND_SECONDS:90,FISH_COUNT:12,DAY_SECONDS:240,SEASON_SECONDS:7200,CAST_MIN_X:400,CAST_MAX_X:1200,CHARGE_SPEED:1.15,CAST_SECONDS:.55,SINK_SPEED:330,DEPTH_SPEED:280,REEL_SPEED:210,DEFAULT_DEPTH:430,BITE_RADIUS:118,STRIKE_DISTANCE:34,INTEREST_DELAY:.55,REACT_WINDOW:1.15,NIGHT_BITE_BONUS:.12,JIG_RADIUS:230,JIG_COOLDOWN:.45,JIG_SPOOK_CHANCE:.28,SPOOK_SECONDS:2.2,PHANTOM_MIN_GAP:50,PHANTOM_MAX_GAP:90,PHANTOM_FLEE_RADIUS:320,PHANTOM_LIFETIME:30,STORM_MIN_GAP:150,STORM_MAX_GAP:280,STORM_MIN_DURATION:16,STORM_MAX_DURATION:28,STORM_BITE_BONUS:.1,STORM_FIGHT_MULT:1.2,STORM_FADE_RATE:.4,REEL_LIFT:3.4,REEL_GRAVITY:2.6,REEL_DAMP:.86,PROGRESS_RATE:.38,STRAIN_RATE:.42,STRAIN_RECOVER:.3,COMBO_STEP:.5,COMBO_MAX:4,CLEAN_CATCH_MULT:1.3,BANNER_SECONDS:1.9,MIN_TOUCH_PX:48,CHALLENGE_REWARD:40,CHANNEL_COST:900,REEF_COST:350,HIDE_FISH:!0,GOLDEN_CHANCE:.035,GOLDEN_MULT:2.2,JUNK_CHANCE:.1},$d="#8fe0a0",jd="#ffd873",Qd="#e0854a",ef="#cfe8f5",eh=.12,tf={spring:{Easy:1.1,Fair:1.06},summer:{Fair:1.05,Tricky:1.06},autumn:{Tough:1.08,Brutal:1.1},winter:{Easy:.9,Tough:1.06,Abyssal:1.1}},nf={day:{Easy:1.15,Fair:1.08,Tough:.9,Brutal:.82,Monstrous:.8,Abyssal:.85},night:{Easy:.85,Fair:.95,Tough:1.15,Brutal:1.25,Monstrous:1.3,Abyssal:1.2}},mn=[{id:"sardine",name:"Glass Sardine",shape:"fish",rarity:26,weight:[.05,.25],ptsPerKg:60,length:44,color:"#d8e6f2",accent:"#9ab5cc",speed:64,depth:[300,390],range:[.25,1],bitePower:.9,zoneWidth:.44,zoneSpeed:.07,pull:1.9,grip:.45,lungeEvery:999,trait:"none",tier:"Easy",junk:!1,location:"dock",points:0},{id:"minnow",name:"Silver Minnow",shape:"fish",rarity:20,weight:[.03,.15],ptsPerKg:70,length:34,color:"#c7d6e0",accent:"#7d94a8",speed:80,depth:[300,380],range:[.22,.85],bitePower:.95,zoneWidth:.46,zoneSpeed:.065,pull:2,grip:.4,lungeEvery:999,trait:"none",tier:"Easy",junk:!1,location:"dock",points:0},{id:"jelly",name:"Moon Jellyfish",shape:"jelly",rarity:12,weight:[.3,1.6],ptsPerKg:18,length:50,color:"#bfd8ff",accent:"#8ab4ee",speed:22,depth:[320,560],range:[.26,1],bitePower:.92,zoneWidth:.42,zoneSpeed:.075,pull:1.75,grip:.5,lungeEvery:999,trait:"none",tier:"Easy",junk:!1,location:"dock",points:0},{id:"crab",name:"Snapping Crab",shape:"crab",rarity:10,weight:[.4,2.6],ptsPerKg:14,length:52,color:"#e2664a",accent:"#a83a26",speed:26,depth:[672,690],range:[.2,1],bitePower:.85,zoneWidth:.37,zoneSpeed:.1,pull:1.5,grip:.65,lungeEvery:4.5,trait:"pinch",tier:"Easy",junk:!1,location:"dock",points:0},{id:"hermitcrab",name:"Hermit Crab",shape:"crab",rarity:11,weight:[.1,.6],ptsPerKg:20,length:30,color:"#d4a86a",accent:"#7a5a2e",speed:20,depth:[660,690],range:[.18,.8],bitePower:.9,zoneWidth:.42,zoneSpeed:.08,pull:1.7,grip:.55,lungeEvery:5.5,trait:"pinch",tier:"Easy",junk:!1,location:"dock",points:0},{id:"clown",name:"Coral Clownfish",shape:"fish",rarity:14,weight:[.15,.9],ptsPerKg:55,length:54,color:"#ff9438",accent:"#fff2e0",speed:76,depth:[330,450],range:[.28,.95],bitePower:.75,zoneWidth:.32,zoneSpeed:.135,pull:1.25,grip:.82,lungeEvery:3.8,trait:"none",tier:"Fair",junk:!1,location:"dock",points:0},{id:"trout",name:"Rainbow Trout",shape:"fish",rarity:11,weight:[.8,5],ptsPerKg:16,length:66,color:"#8fd0c8",accent:"#d76a8a",speed:88,depth:[340,500],range:[.28,1],bitePower:.7,zoneWidth:.29,zoneSpeed:.15,pull:1.12,grip:.9,lungeEvery:3.4,trait:"none",tier:"Fair",junk:!1,location:"dock",points:0},{id:"bluegill",name:"Bluegill",shape:"fish",rarity:13,weight:[.2,1.1],ptsPerKg:45,length:48,color:"#5fa0c8",accent:"#2c5a78",speed:70,depth:[330,460],range:[.27,.95],bitePower:.78,zoneWidth:.34,zoneSpeed:.125,pull:1.3,grip:.78,lungeEvery:4,trait:"none",tier:"Fair",junk:!1,location:"dock",points:0},{id:"cuttlefish",name:"Giant Cuttlefish",shape:"squid",rarity:10,weight:[.4,2.2],ptsPerKg:32,length:46,color:"#c98fd6",accent:"#6b3a80",speed:50,depth:[350,480],range:[.28,.9],bitePower:.72,zoneWidth:.3,zoneSpeed:.13,pull:1.15,grip:.8,lungeEvery:3.6,trait:"ink",tier:"Fair",junk:!1,location:"dock",points:0},{id:"puffer",name:"Spiny Pufferfish",shape:"puffer",rarity:9,weight:[.9,4.2],ptsPerKg:22,length:60,color:"#f2d06b",accent:"#8a6c1f",speed:44,depth:[400,540],range:[.32,1],bitePower:.62,zoneWidth:.26,zoneSpeed:.165,pull:1,grip:1,lungeEvery:3,trait:"inflate",tier:"Tricky",junk:!1,location:"reef",points:0},{id:"boxjelly",name:"Box Jellyfish",shape:"jelly",rarity:7,weight:[.5,2],ptsPerKg:26,length:46,color:"#c9f2e8",accent:"#5fb89e",speed:30,depth:[400,600],range:[.34,1],bitePower:.6,zoneWidth:.26,zoneSpeed:.16,pull:.95,grip:.98,lungeEvery:3.2,trait:"pinch",tier:"Tricky",junk:!1,location:"reef",points:0},{id:"stingray",name:"Stingray",shape:"ray",rarity:9,weight:[2,9],ptsPerKg:20,length:64,color:"#6b8f7a",accent:"#33473b",speed:58,depth:[380,520],range:[.3,.95],bitePower:.68,zoneWidth:.28,zoneSpeed:.14,pull:1.1,grip:.86,lungeEvery:3.6,trait:"glide",tier:"Tricky",junk:!1,location:"reef",points:0},{id:"eel",name:"Electric Eel",shape:"fish",rarity:8,weight:[.7,4.5],ptsPerKg:24,length:84,color:"#f2e14a",accent:"#3a3a1a",speed:56,depth:[420,560],range:[.34,1],bitePower:.58,zoneWidth:.255,zoneSpeed:.17,pull:.98,grip:1.02,lungeEvery:2.8,trait:"thrash",tier:"Tricky",junk:!1,location:"reef",points:0},{id:"squid",name:"Ink Squid",shape:"squid",rarity:7,weight:[1.5,9],ptsPerKg:15,length:70,color:"#b675d6",accent:"#5d2f7a",speed:70,depth:[470,620],range:[.4,1],bitePower:.52,zoneWidth:.225,zoneSpeed:.2,pull:.85,grip:1.1,lungeEvery:2.4,trait:"ink",tier:"Tough",junk:!1,location:"reef",points:0},{id:"reefshark",name:"Reef Shark",shape:"shark",rarity:5,weight:[12,45],ptsPerKg:4.6,length:118,color:"#8a9bab",accent:"#4a5866",speed:112,depth:[420,620],range:[.46,1],bitePower:.46,zoneWidth:.21,zoneSpeed:.205,pull:.8,grip:1.12,lungeEvery:2.3,trait:"lunge",tier:"Tough",junk:!1,location:"reef",points:0},{id:"tigershark",name:"Tiger Shark",shape:"shark",rarity:4.5,weight:[20,70],ptsPerKg:3.4,length:130,color:"#7a8a6a",accent:"#3a4530",speed:118,depth:[440,630],range:[.5,1],bitePower:.44,zoneWidth:.205,zoneSpeed:.208,pull:.78,grip:1.14,lungeEvery:2.2,trait:"lunge",tier:"Tough",junk:!1,location:"reef",points:0},{id:"marlin",name:"Blue Marlin",shape:"marlin",rarity:4,weight:[35,120],ptsPerKg:2.4,length:118,color:"#4d8fd6",accent:"#123b6b",speed:132,depth:[430,610],range:[.58,1],bitePower:.4,zoneWidth:.2,zoneSpeed:.21,pull:.78,grip:1.12,lungeEvery:2.3,trait:"lunge",tier:"Brutal",junk:!1,location:"channel",points:0},{id:"ray",name:"Manta Ray",shape:"ray",rarity:3,weight:[60,220],ptsPerKg:1.6,length:134,color:"#3f4f6b",accent:"#e6eef8",speed:74,depth:[500,670],range:[.5,1],bitePower:.42,zoneWidth:.195,zoneSpeed:.215,pull:.74,grip:1.14,lungeEvery:2.2,trait:"glide",tier:"Brutal",junk:!1,location:"channel",points:0},{id:"angler",name:"Lantern Angler",shape:"angler",rarity:2.5,weight:[6,26],ptsPerKg:16,length:96,color:"#3f5b6b",accent:"#a8f0d8",speed:38,depth:[600,690],range:[.62,1],bitePower:.34,zoneWidth:.19,zoneSpeed:.22,pull:.72,grip:1.16,lungeEvery:2.2,trait:"dark",tier:"Brutal",junk:!1,location:"channel",points:0},{id:"hammer",name:"Hammerhead Shark",shape:"shark",rarity:2.5,weight:[80,260],ptsPerKg:1.9,length:146,color:"#7d8fa0",accent:"#39434f",speed:124,depth:[470,660],range:[.58,1],bitePower:.34,zoneWidth:.19,zoneSpeed:.218,pull:.72,grip:1.16,lungeEvery:2.1,trait:"lunge",tier:"Brutal",junk:!1,location:"channel",points:0},{id:"white",name:"Great White Shark",shape:"shark",rarity:1,weight:[300,900],ptsPerKg:1.15,length:168,color:"#9aa7b3",accent:"#2f3944",speed:138,depth:[500,680],range:[.66,1],bitePower:.26,zoneWidth:.175,zoneSpeed:.225,pull:.64,grip:1.2,lungeEvery:1.9,trait:"lunge",tier:"Monstrous",junk:!1,location:"channel",points:0},{id:"lantern_ghost",name:"Ghost Lanternfish",shape:"fish",rarity:4,weight:[4,18],ptsPerKg:20,length:70,color:"#3fe0d0",accent:"#0d5c56",speed:50,depth:[660,690],range:[.9,1],bitePower:.55,zoneWidth:.22,zoneSpeed:.19,pull:.85,grip:1.05,lungeEvery:2.6,trait:"none",tier:"Abyssal",junk:!1,location:"channel",points:0},{id:"channel_squid",name:"Channel Squid",shape:"squid",rarity:3,weight:[10,40],ptsPerKg:12,length:80,color:"#8f4dff",accent:"#3a1a66",speed:60,depth:[665,695],range:[.91,1],bitePower:.45,zoneWidth:.2,zoneSpeed:.21,pull:.78,grip:1.12,lungeEvery:2.3,trait:"ink",tier:"Abyssal",junk:!1,location:"channel",points:0},{id:"void_ray",name:"Void Ray",shape:"ray",rarity:2,weight:[70,240],ptsPerKg:1.8,length:140,color:"#4a2f7a",accent:"#c9a6ff",speed:70,depth:[670,700],range:[.92,1],bitePower:.38,zoneWidth:.185,zoneSpeed:.222,pull:.7,grip:1.18,lungeEvery:2.1,trait:"glide",tier:"Abyssal",junk:!1,location:"channel",points:0},{id:"abyssal_leviathan",name:"Abyssal Leviathan",shape:"shark",rarity:.8,weight:[350,1e3],ptsPerKg:1.1,length:180,color:"#2a2f45",accent:"#7a3cff",speed:130,depth:[680,705],range:[.95,1],bitePower:.22,zoneWidth:.165,zoneSpeed:.23,pull:.6,grip:1.22,lungeEvery:1.8,trait:"lunge",tier:"Abyssal",junk:!1,location:"channel",points:0},{id:"damsel",name:"Azure Damselfish",shape:"fish",rarity:15,weight:[.05,.3],ptsPerKg:58,length:40,color:"#2f7fd6",accent:"#ffd23f",speed:72,depth:[300,400],range:[.24,.9],bitePower:.9,zoneWidth:.44,zoneSpeed:.072,pull:1.85,grip:.48,lungeEvery:999,trait:"none",tier:"Easy",junk:!1,location:"dock",points:0},{id:"seastar",name:"Painted Sea Star",shape:"crab",rarity:11,weight:[.1,.5],ptsPerKg:16,length:34,color:"#ff7aa8",accent:"#c23f74",speed:14,depth:[655,690],range:[.2,.85],bitePower:.92,zoneWidth:.46,zoneSpeed:.06,pull:1.7,grip:.5,lungeEvery:999,trait:"none",tier:"Easy",junk:!1,location:"dock",points:0},{id:"lionfish",name:"Firespine Lionfish",shape:"puffer",rarity:8,weight:[.4,2],ptsPerKg:34,length:42,color:"#ff5a3c",accent:"#1a1410",speed:40,depth:[380,520],range:[.3,.95],bitePower:.65,zoneWidth:.27,zoneSpeed:.15,pull:1.02,grip:.94,lungeEvery:3.2,trait:"inflate",tier:"Tricky",junk:!1,location:"reef",points:0},{id:"reefoctopus",name:"Reef Octopus",shape:"squid",rarity:7,weight:[.6,3],ptsPerKg:28,length:48,color:"#c2704a",accent:"#5a2f1a",speed:46,depth:[400,560],range:[.32,.95],bitePower:.63,zoneWidth:.265,zoneSpeed:.155,pull:1,grip:.96,lungeEvery:3.4,trait:"ink",tier:"Tricky",junk:!1,location:"reef",points:0},{id:"moray",name:"Coral Moray",shape:"fish",rarity:5.5,weight:[2,10],ptsPerKg:19,length:78,color:"#3a5a3a",accent:"#1c2e1c",speed:52,depth:[440,600],range:[.36,1],bitePower:.54,zoneWidth:.22,zoneSpeed:.202,pull:.82,grip:1.11,lungeEvery:2.3,trait:"thrash",tier:"Tough",junk:!1,location:"reef",points:0},{id:"napoleon",name:"Napoleon Wrasse",shape:"fish",rarity:2.5,weight:[25,90],ptsPerKg:3,length:110,color:"#3f7a8f",accent:"#e0955a",speed:66,depth:[460,640],range:[.55,1],bitePower:.36,zoneWidth:.195,zoneSpeed:.212,pull:.75,grip:1.13,lungeEvery:2.4,trait:"none",tier:"Brutal",junk:!1,location:"channel",points:0},{id:"boot",name:"Old Boot",shape:"boot",rarity:8,weight:[.6,1.8],ptsPerKg:0,length:58,color:"#6b5a4a",accent:"#3b2f24",speed:12,depth:[520,690],range:[.2,.85],bitePower:.98,zoneWidth:.48,zoneSpeed:.05,pull:2.2,grip:.3,lungeEvery:999,trait:"none",tier:"Easy",junk:!0,location:"dock",points:0},{id:"can",name:"Rusty Can",shape:"can",rarity:9,weight:[.2,.7],ptsPerKg:0,length:42,color:"#9aa3a8",accent:"#5c6468",speed:10,depth:[430,690],range:[.2,.9],bitePower:.98,zoneWidth:.48,zoneSpeed:.05,pull:2.2,grip:.3,lungeEvery:999,trait:"none",tier:"Easy",junk:!0,location:"dock",points:0}],sf={id:"phantom",shape:"shark",length:300,color:"#5c6a78",accent:"#232b33",speed:92,range:[0,1],depth:[380,630]},rf=1.7;function of(n){let e=n.weight[0]+(n.weight[1]-n.weight[0])*Math.pow(wt(),rf);return Math.round(e*100)/100}function af(n){let e=n.weight[1]-(n.weight[1]-n.weight[0])*Math.pow(wt(),rf);return Math.round(e*100)/100}var zs=n=>cx((n.kg-n.species.weight[0])/(n.species.weight[1]-n.species.weight[0]||1)),Go=.82;function cx(n){return n<0?0:n>1?1:n}var Vo=n=>n.species.junk?0:Math.max(1,Math.round(n.kg*n.species.ptsPerKg));function lf(n){let e=Math.max(0,Math.floor((Date.now()-n)/6e4));if(e<1)return"just now";if(e<60)return e+" min ago";let t=Math.floor(e/60);if(t<24)return t+(t===1?" hour ago":" hours ago");let i=Math.floor(t/24);return i+(i===1?" day ago":" days ago")}var gn=n=>n>=100?n.toFixed(0)+" kg":n>=10?n.toFixed(1)+" kg":n.toFixed(2)+" kg";for(let n of mn)n.points=n.junk?0:Math.max(1,Math.round((n.weight[0]+n.weight[1])/2*n.ptsPerKg));function cf(n,e){let t=mn.filter(r=>!r.junk&&r.location===n),i=0,s=0;for(let r of t)i+=r.rarity*r[e],s+=r.rarity;return i/s}var hx=1,hf=(()=>{let n={};for(let e of["dock","reef","channel"])n[e]=Math.min(.98,cf(e,"bitePower")*hx);return n})(),uf=(()=>{let n=mn.find(s=>s.junk).pull,e=s=>cf(s,"pull")/n,t=e("dock"),i={};for(let s of["dock","reef","channel"])i[s]=N.JUNK_CHANCE*Math.min(1,e(s)/t);return i})(),th=[500,950,1800,3400,6500],nh=.072,ih=.8946,sh=.104,rh=.128,df=.9192,oh=.144,ah=.056,ut=[{id:"hook",name:"Barbed Hook",icon:"hook",blurb:"Widens the green zone.",detail:n=>"+"+Math.round(n*nh*100)+"% target zone"},{id:"line",name:"Braided Line",icon:"line",blurb:"Line takes longer to snap.",detail:n=>"-"+Math.round((1-Math.pow(ih,n))*100)+"% strain"},{id:"reel",name:"Geared Reel",icon:"reel",blurb:"Fills the CATCH bar faster.",detail:n=>"+"+Math.round(n*sh*100)+"% reel speed"},{id:"lure",name:"Glow Lure",icon:"lure",blurb:"Noticed from further away.",detail:n=>"+"+Math.round(n*rh*100)+"% attract range"},{id:"nerve",name:"Steady Hands",icon:"nerve",blurb:"More time to set the hook.",detail:n=>"+"+(n*oh).toFixed(2)+"s to strike"},{id:"bait",name:"Live Bait",icon:"bait",blurb:"Wary catches bite more often.",detail:n=>"+"+Math.round(n*ah*100)+"% bite chance"}],Ci=th.length,lh=[220,420,800,1500,2800],ts=lh.length,en=[{id:"chum",name:"Chum Slick",icon:"chum",blurb:"Chums the water by itself.",detail:n=>"auto-chum every "+Ir[n-1]+"s",help:"Your lure releases chum on its own timer while it sits in the water \u2014 everything within a wide radius turns and comes, and nothing is spooked by it."},{id:"trophy",name:"Trophy Sense",icon:"trophy",blurb:"You hook the heavier ones.",detail:n=>"+"+Math.round(n*ch*100)+"% toward its top weight",help:"Whatever takes your lure comes in heavier than it otherwise would, pulled part of the way toward the top of its species range. More points, and a harder fight for them."},{id:"grip",name:"Iron Grip",icon:"grip",blurb:"Catches a line about to snap.",detail:n=>{let e=Wo[n-1];return e+" save"+(e>1?"s":"")+" per round"},help:"When STRAIN would break your line, it is caught instead \u2014 strain drops back and holds for a moment. A limited number of times per round, more at higher levels."},{id:"haul",name:"Power Haul",icon:"haul",blurb:"A clean run speeds you up.",detail:n=>"up to +"+Math.round(n*hh*100)+"% reel speed",help:"The longer you hold the marker inside the green zone without slipping out, the faster the CATCH bar fills. Leave the zone and the momentum is lost."}],Ho=520,Ir=[15,12,9,7,6],ff=2,pf=.55,mf=2.5,ch=.072,hh=.09,Wo=[1,1,2,2,3],Vn=[{id:"plain",name:"House Chum",tag:"no effect",blurb:"A balanced mix.",tierMult:{}},{id:"light",name:"Fry Flakes",tag:"Easy/Fair \u2191",blurb:"Draws the small and eager.",tierMult:{Easy:1.6,Fair:1.35,Tricky:1,Tough:.65,Brutal:.5,Monstrous:.4,Abyssal:.4}},{id:"heavy",name:"Blood & Bone",tag:"Tough+ \u2191",blurb:"Reeks of something bigger.",tierMult:{Easy:.6,Fair:.75,Tricky:1,Tough:1.5,Brutal:1.7,Monstrous:1.9,Abyssal:1.4}},{id:"gold",name:"Gold Flake",tag:"golden odds \u2191",blurb:"Something in it glints.",tierMult:{},goldMult:1.8}],gf=3.4,_f=2.6,xf=2.2,yf=.8,vf=1.05,bf=.45,Sf=.06,Mf=.9,wf=.18,Tf=.8,Ef=1.6,uh=.18,Af=1.35,Rf=.9,Cf=1.7,Pf=.8,If=1.2,Lf=1,Nf=.8,Df=1.2,Of=1.1,Uf=.16,Ff=.4,dh=.12,Bf=1.4,kf=.6,zf=1.45,Gf=1.3,Vf=.35,Hf=.9,Wf=.5,Xf=1.6,Yf=.45,qf=1.6,Kf=.35,Zf=1.3,Jf=1.3,$f=.75,jf=.6,Qf=.9,ep=.95,tp=.08,np=.06,Lr=.6,ip=5,sp=10,rp=.14,op=1.1,ap=.35,Nr=.22,lp=.22,cp=11,hp=15,up=15,dp=18,fp=14,pp=18,mp=1.55,gp=.35,_p=.9,fh=6,xp=6,yp=10,vp=5.5,ph=.5,bp=26,Sp=6,Mp=30,mh=.35,wp=.11,Tp=.05,Ep=5,gh=.35,Ap=3.2,_h=42,xh=22,Pi=[{id:"first",name:"First Blood",desc:"Land your first catch.",test:n=>n.catches>=1},{id:"two_five",name:"Making a Living",desc:"Land 25 catches.",test:n=>n.catches>=25},{id:"hundred",name:"Old Salt",desc:"Land 100 catches.",test:n=>n.catches>=100},{id:"collect",name:"Collector",desc:"Catch one of every creature.",test:n=>mn.filter(e=>!e.junk).every(e=>(n.species[e.id]?.count??0)>0)},{id:"sharks",name:"Shark Week",desc:"Land all three sharks.",test:n=>["reefshark","hammer","white"].every(e=>(n.species[e]?.count??0)>0)},{id:"trophy",name:"Trophy Hunter",desc:"Land one near the top of its range.",test:n=>n.trophies>=1},{id:"monster",name:"Bigger Boat",desc:"Land a Great White Shark.",test:n=>(n.species.white?.count??0)>0},{id:"heavy",name:"Heavyweight",desc:"Land something over 100 kg.",test:n=>n.heaviest>=100},{id:"quarter",name:"Good Day Out",desc:"Score 500 in a single round.",test:n=>n.bestRound>=500},{id:"payday",name:"Payday",desc:"Score 1500 in a single round.",test:n=>n.bestRound>=1500},{id:"combo",name:"On a Roll",desc:"Reach a x4 combo.",test:n=>n.bestCombo>=4},{id:"junk",name:"Rag and Bone",desc:"Haul up 10 pieces of junk.",test:n=>n.junk>=10},{id:"snapped",name:"That's Fishing",desc:"Lose 10 catches.",test:n=>n.lost>=10},{id:"tonne",name:"A Tonne of Fish",desc:"Land 1000 kg all told.",test:n=>n.totalKg>=1e3},{id:"geared",name:"Well Equipped",desc:"Max out any piece of gear.",test:()=>ut.some(n=>Rp(n.id)>=Ci)},{id:"tooled",name:"Tooled Up",desc:"Own all four skills.",test:()=>en.every(n=>Cp(n.id)>0)},{id:"cleanhand",name:"Clean Hands",desc:"Land 15 catches without the line ever straining.",test:n=>n.cleanCatches>=15},{id:"goldrush",name:"Gold Rush",desc:"Land a golden catch.",test:n=>n.goldenCatches>=1},{id:"midas",name:"Midas Touch",desc:"Land 10 golden catches.",test:n=>n.goldenCatches>=10},{id:"surgeon",name:"Surgeon's Hands",desc:"Land 50 catches without the line ever straining.",test:n=>n.cleanCatches>=50},{id:"abyss",name:"Into the Abyss",desc:"Catch all four creatures of the Deep Channel.",test:n=>["lantern_ghost","channel_squid","void_ray","abyssal_leviathan"].every(e=>(n.species[e]?.count??0)>0)},{id:"highroller",name:"High Roller",desc:"Land a single catch worth 500 points or more.",test:n=>n.bestCatchPoints>=500},{id:"marathon",name:"Marathon",desc:"Survive a fight lasting 15 seconds or more.",test:n=>n.longestFight>=15},{id:"ghoststory",name:"Ghost Story",desc:"Spook the Phantom 5 times.",test:n=>n.phantomsSpooked>=5},{id:"overachiever",name:"Overachiever",desc:"Complete 10 session challenges.",test:n=>n.challengesCompleted>=10},{id:"livewire",name:"Live Wire",desc:"Land an Electric Eel, the only thing in the lake that thrashes.",test:n=>(n.species.eel?.count??0)>0},{id:"stripes",name:"Earned Your Stripes",desc:"Land a Tiger Shark.",test:n=>(n.species.tigershark?.count??0)>0},{id:"fairshare",name:"Fair Share",desc:"Catch every Fair-tier creature.",test:n=>mn.filter(e=>e.tier==="Fair"&&!e.junk).every(e=>(n.species[e.id]?.count??0)>0)},{id:"trickyall",name:"Tricky Business",desc:"Catch every Tricky-tier creature.",test:n=>mn.filter(e=>e.tier==="Tricky"&&!e.junk).every(e=>(n.species[e.id]?.count??0)>0)},{id:"crabs",name:"Crab Legs",desc:"Land both crab species.",test:n=>["crab","hermitcrab"].every(e=>(n.species[e]?.count??0)>0)},{id:"rays",name:"Ray of Sunshine",desc:"Land both the Stingray and the Manta Ray.",test:n=>["stingray","ray"].every(e=>(n.species[e]?.count??0)>0)}],Gn=[{id:"classic",achievementId:null,name:"Classic",rodColor:"#d9a851",lineColor:"rgba(232, 244, 255, 0.85)"},{id:"predator",achievementId:"monster",name:"Predator",rodColor:"#6b7580",lineColor:"rgba(198, 214, 226, 0.85)"},{id:"gilded",achievementId:"goldrush",name:"Gilded",rodColor:"#e0b23e",lineColor:"rgba(255, 223, 107, 0.85)"},{id:"abyssal",achievementId:"abyss",name:"Abyssal",rodColor:"#4b2e6b",lineColor:"rgba(178, 137, 224, 0.80)"},{id:"crimson",achievementId:"highroller",name:"Crimson",rodColor:"#9c1f2e",lineColor:"rgba(255, 138, 138, 0.85)"},{id:"leviathan",achievementId:"tonne",name:"Leviathan",rodColor:"#2c4a5e",lineColor:"rgba(140, 205, 232, 0.85)"}];function Xo(n){return Gn.find(e=>e.id===n)||Gn[0]}var Rp=()=>0,Cp=()=>0;function Pp(n,e){Rp=n,Cp=e}function Yo(){return{rounds:0,catches:0,lost:0,junk:0,trophies:0,cleanCatches:0,totalKg:0,totalPoints:0,bestRound:0,bestCombo:0,heaviest:0,heaviestName:"",goldenCatches:0,bestCatchPoints:0,bestCatchName:"",longestFight:0,longestFightName:"",fastestClean:0,fastestCleanName:"",phantomsSpooked:0,challengesCompleted:0,species:{}}}var ux=["Tough","Brutal","Monstrous"],dx=["Brutal","Monstrous","Abyssal"],Ip=[{id:"catches3",text:"Land 3 catches",target:3,test:n=>n.catches>=3},{id:"catches6",text:"Land 6 catches",target:6,test:n=>n.catches>=6},{id:"score150",text:"Score 150 points this session",target:150,test:n=>n.points>=150},{id:"score400",text:"Score 400 points this session",target:400,test:n=>n.points>=400},{id:"tough",text:"Land a Tough-tier fish or harder",target:1,test:n=>ux.some(e=>(n.tierCatches[e]||0)>0)},{id:"brutal",text:"Land a Brutal-tier fish or harder",target:1,test:n=>dx.some(e=>(n.tierCatches[e]||0)>0)},{id:"variety2",text:"Catch 2 different species",target:2,test:n=>Object.keys(n.speciesSeen).length>=2},{id:"variety4",text:"Catch 4 different species",target:4,test:n=>Object.keys(n.speciesSeen).length>=4},{id:"heavy10",text:"Land a fish over 10 kg",target:10,test:n=>n.heaviest>=10},{id:"heavy50",text:"Land a fish over 50 kg",target:50,test:n=>n.heaviest>=50},{id:"kg20",text:"Land 20 kg of fish this session",target:20,test:n=>n.kg>=20},{id:"junker",text:"Reel in a piece of junk",target:1,test:n=>!!(n.speciesSeen.boot||n.speciesSeen.can)},{id:"rounds2",text:"Play 2 full rounds",target:2,test:n=>n.rounds>=2},{id:"rounds3",text:"Play 3 full rounds",target:3,test:n=>n.rounds>=3}],Lp=2,Np=9,Dp=5,Op=42,yh=.85,Up=.6,Fp=2,Bp=22,kp="#ffdf6b",vh=1.3,zp=20,Gp=55,bh=30,Vp=5,Hp=55,Wp=.35,Xp=.025;var Ii=[.85,1,1.2];Jd(N.SEED);var qo={ready:"Press SPACE or tap to start fishing",aiming:"HOLD to charge your cast \u2014 RELEASE to send it",casting:"Casting\u2026",sinking:"Line is sinking\u2026",waiting:"\u25C0 \u25B6 reel  \xB7  \u25B2 \u25BC depth  \xB7  TAP to jig the lure and pull fish in",biting:"STRIKE NOW!",reeling:"HOLD to pull up, RELEASE to let out \u2014 keep the marker on your catch",resolving:"",paused:"Paused \u2014 click back in to keep fishing",shop:"\u25C0 \u25B6 \u25B2 \u25BC choose  \xB7  SPACE buys  \xB7  pick GO FISHING to start  \xB7  Esc for title",over:"SPACE / tap to see the shop"},p={phase:"ready",prevPhase:"ready",time:0,fish:[],hook:{x:640,y:N.WATER_TOP,targetX:640,targetY:N.DEFAULT_DEPTH,fromX:N.ROD_X,fish:null,castT:0,jigT:0,cooldown:0},cast:{power:0,dir:1},reel:null,bite:{timer:0},banner:null,round:{timeLeft:N.ROUND_SECONDS,score:0,catches:[],endPending:!1,started:!1,combo:0},skills:{},skillUses:{},effects:{grip:0,saves:0,chumIn:0},best:0,heaviest:0,heaviestName:"",coins:0,upgrades:{},unlocks:{reef:!1,channel:!1},baitId:Vn[0].id,earned:0,shopSel:0,newRecord:!1,helpOpen:!1,logOpen:!1,logTab:"creatures",stats:Yo(),achieved:{},unlockQueue:[],session:{n:1,started:Date.now(),lastPlayed:0,rounds:0,catches:0,points:0,kg:0,heaviest:0,tierCatches:{},speciesSeen:{},challenges:[]},particles:[],popups:[],pulses:[],ink:0,needsRotate:!1,phantomIn:We(N.PHANTOM_MIN_GAP,N.PHANTOM_MAX_GAP),weather:"clear",weatherT:We(N.STORM_MIN_GAP,N.STORM_MAX_GAP),rainAlpha:0,titleEnterT:0,coinFlyT:999,comboPopT:999,shakeMag:0,rodBend:0,location:"dock",fishingMode:"auto",settings:{colorblind:!1,reduceShake:!1,hudScale:1,muteMusic:!1},rodCosmetic:"classic",settingsOpen:!1};function Vt(n){p.phase!==n&&(p.prevPhase=p.phase,p.phase=n,n==="ready"&&(p.titleEnterT=0),n==="over"&&(p.coinFlyT=0))}var Gs=()=>Math.min(N.COMBO_MAX,1+p.round.combo*N.COMBO_STEP),Ko=()=>p.fishingMode==="day"?.25:p.fishingMode==="night"?.75:p.time/N.DAY_SECONDS%1,Vs=()=>{let n=Ko();return n>.55&&n<.95},Dr=["dock","reef","channel"],fx=n=>n==="dock"||(n==="reef"?p.unlocks.reef:p.unlocks.channel);function qp(){let n=Dr.indexOf(p.location);for(let e=0;e<Dr.length;e++)if(n=(n+1)%Dr.length,fx(Dr[n]))return Dr[n];return p.location}var ys=()=>p.weather==="storm",Yp=[{name:"spring",tint:$d},{name:"summer",tint:jd},{name:"autumn",tint:Qd},{name:"winter",tint:ef}],px=()=>p.time/N.SEASON_SECONDS%1;function Zo(){let e=(px()%1+1)%1,t=Math.floor(e*4)%4,i=e*4%1,s=Yp[t],r=Yp[(t+1)%4],o=gt(s.tint,r.tint,i);return{name:s.name,tint:o,waterTint:o,t:i}}var Ht=document.getElementById("game"),m=Ht.getContext("2d");m.imageSmoothingEnabled=!0;m.imageSmoothingQuality="high";var _t={scale:1,offX:0,offY:0},mx={Easy:"#7ce8a4",Fair:"#b8e07c",Tricky:"#ffdf6b",Tough:"#ffb454",Brutal:"#ff7a5f",Monstrous:"#ff4d6d",Abyssal:"#a64dff"},gx={Easy:"#6ec6ff",Fair:"#2fa6a0",Tricky:"#e8c547",Tough:"#e08e2b",Brutal:"#c8592e",Monstrous:"#a8407a",Abyssal:"#5b3e99"};function Jo(n){return p.settings.colorblind?gx[n]:mx[n]}function _n(n,e){m.font=(e||600)+" "+n+'px ui-sans-serif, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'}function $o(n,e,t,i,s){if(_n(t,s),m.measureText(n).width<=e)return t;let r=Math.max(i,t*e/m.measureText(n).width);return _n(r,s),r}function Q(n,e,t,i,s,r,o){_n(i,o),m.fillStyle=s,m.textAlign=r||"left",m.textBaseline="alphabetic",m.fillText(n,e,t)}function Qn(n,e,t,i,s,r,o){_n(i,o),m.textAlign=r||"left",m.textBaseline="alphabetic",m.lineJoin="round",m.lineWidth=Math.max(3,i*.17),m.strokeStyle="rgba(4, 16, 30, 0.55)",m.strokeText(n,e,t),m.fillStyle=s,m.fillText(n,e,t)}function fe(n,e,t,i,s){m.beginPath(),m.moveTo(n+s,e),m.arcTo(n+t,e,n+t,e+i,s),m.arcTo(n+t,e+i,n,e+i,s),m.arcTo(n,e+i,n,e,s),m.arcTo(n,e,n+t,e,s),m.closePath()}function Sh(){let n=-_t.offX/_t.scale,e=-_t.offY/_t.scale,t=Ht.width/_t.scale,i=Ht.height/_t.scale;return{left:n,top:e,width:t,height:i,right:n+t,bottom:e+i}}function En(n){let e=Sh();m.fillStyle=n,m.fillRect(e.left-40,e.top-40,e.width+80,e.height+80)}var dl="188";var Rm=0,nu=1,Cm=2;var Cs=1,Pm=2,dr=3,Si=0,un=1,Xt=2,Ps=0,fr=1,Gi=2,iu=3,su=4,Im=5;var Is=100,Lm=101,Nm=102,Dm=103,Om=104,Um=200,Fm=201,Bm=202,km=203,ru=204,ou=205,zm=206,Gm=207,Vm=208,Hm=209,Wm=210,Xm=211,Ym=212,qm=213,Km=214,Pa=0,Ia=1,La=2,sr=3,Na=4,Da=5,Oa=6,Ua=7,fl=0,Zm=1,Jm=2,Mi=0,au=1,lu=2,cu=3,hu=4,uu=5,du=6,fu=7;var pu=300,Vi=301,us=302,uo=303,fo=304,Fa=1e3,pi=1001,Ba=1002,Tt=1003,pl=1004;var mu=1005;var hn=1006,$m=1007;var Ls=1008;var yn=1009,gu=1010,_u=1011,pr=1012,ml=1013,ri=1014,Ln=1015,oi=1016,gl=1017,_l=1018,Ns=1020,xu=35902,yu=35899,vu=1021,bu=1022,ai=1023,gi=1026,wi=1027,xl=1028,yl=1029,ds=1030,vl=1031;var bl=1033,po=33776,mo=33777,go=33778,_o=33779,Sl=35840,Ml=35841,wl=35842,Tl=35843,El=36196,Al=37492,Rl=37496,Cl=37488,Pl=37489,xo=37490,Il=37491,Ll=37808,Nl=37809,Dl=37810,Ol=37811,Ul=37812,Fl=37813,Bl=37814,kl=37815,zl=37816,Gl=37817,Vl=37818,Hl=37819,Wl=37820,Xl=37821,Yl=36492,ql=36494,Kl=36495,Zl=36283,Jl=36284,yo=36285,$l=36286;var Vr=2300,ka=2301,Ra=2302,Kh=2303,Zh=2400,Jh=2401,$h=2402;var jm=3200;var jl=0,Qm=1,Hi="",Cn="srgb",Hr="srgb-linear",Wr="linear",ct="srgb";var Ca=7680;var e0=519,t0=512,n0=513,i0=514,Su=515,s0=516,r0=517,Mu=518,wu=519,o0=35044;var Tu="300 es",Wn=2e3,rr=2001;function _x(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}var xx={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(xx.Float16Array=Float16Array);function yx(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Xr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function a0(){let n=Xr("canvas");return n.style.display="block",n}var Kp={},or=null;function Eu(...n){let e="THREE."+n.shift();or?or("log",e,...n):console.log(e,...n)}function l0(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function De(...n){n=l0(n);let e="THREE."+n.shift();if(or)or("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Be(...n){n=l0(n);let e="THREE."+n.shift();if(or)or("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function mi(...n){let e=n.join(" ");e in Kp||(Kp[e]=!0,De(...n))}function c0(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var h0={[Pa]:Pa,[La]:Oa,[Na]:Na,[sr]:Da,[Ia]:Ia,[Oa]:La,[Ua]:Ua,[Da]:sr},_i=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},rn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Mh=Math.PI/180,za=180/Math.PI;function vo(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(rn[n&255]+rn[n>>8&255]+rn[n>>16&255]+rn[n>>24&255]+"-"+rn[e&255]+rn[e>>8&255]+"-"+rn[e>>16&15|64]+rn[e>>24&255]+"-"+rn[t&63|128]+rn[t>>8&255]+"-"+rn[t>>16&255]+rn[t>>24&255]+rn[i&255]+rn[i>>8&255]+rn[i>>16&255]+rn[i>>24&255]).toLowerCase()}function tt(n,e,t){return Math.max(e,Math.min(t,n))}function vx(n,e){return(n%e+e)%e}function wh(n,e,t){return(1-t)*n+t*e}function Ql(n){return Math.pow(2,Math.floor(Math.log2(n)))}function Au(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function bx(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;let t=Au(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Sx(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;let t=Au(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var Lu=class Lu{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(tt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Lu.prototype.isVector2=!0;var Ve=Lu,xi=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],d=i[s+3],u=r[o+0],g=r[o+1],x=r[o+2],v=r[o+3];if(d!==v||l!==u||c!==g||h!==x){let _=l*u+c*g+h*x+d*v;_<0&&(u=-u,g=-g,x=-x,v=-v,_=-_);let f=1-a;if(_<.9995){let b=Math.acos(_),R=Math.sin(b);f=Math.sin(f*b)/R,a=Math.sin(a*b)/R,l=l*f+u*a,c=c*f+g*a,h=h*f+x*a,d=d*f+v*a}else{l=l*f+u*a,c=c*f+g*a,h=h*f+x*a,d=d*f+v*a;let b=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=b,c*=b,h*=b,d*=b}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],d=r[o],u=r[o+1],g=r[o+2],x=r[o+3];return e[t]=a*x+h*d+l*g-c*u,e[t+1]=l*x+h*u+c*d-a*g,e[t+2]=c*x+h*g+a*u-l*d,e[t+3]=h*x-a*d-l*u-c*g,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),d=a(r/2),u=l(i/2),g=l(s/2),x=l(r/2);switch(o){case"XYZ":this._x=u*h*d+c*g*x,this._y=c*g*d-u*h*x,this._z=c*h*x+u*g*d,this._w=c*h*d-u*g*x;break;case"YXZ":this._x=u*h*d+c*g*x,this._y=c*g*d-u*h*x,this._z=c*h*x-u*g*d,this._w=c*h*d+u*g*x;break;case"ZXY":this._x=u*h*d-c*g*x,this._y=c*g*d+u*h*x,this._z=c*h*x+u*g*d,this._w=c*h*d-u*g*x;break;case"ZYX":this._x=u*h*d-c*g*x,this._y=c*g*d+u*h*x,this._z=c*h*x-u*g*d,this._w=c*h*d+u*g*x;break;case"YZX":this._x=u*h*d+c*g*x,this._y=c*g*d+u*h*x,this._z=c*h*x-u*g*d,this._w=c*h*d-u*g*x;break;case"XZY":this._x=u*h*d-c*g*x,this._y=c*g*d-u*h*x,this._z=c*h*x+u*g*d,this._w=c*h*d+u*g*x;break;default:De("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=i+a+d;if(u>0){let g=.5/Math.sqrt(u+1);this._w=.25/g,this._x=(h-l)*g,this._y=(r-c)*g,this._z=(o-s)*g}else if(i>a&&i>d){let g=2*Math.sqrt(1+i-a-d);this._w=(h-l)/g,this._x=.25*g,this._y=(s+o)/g,this._z=(r+c)/g}else if(a>d){let g=2*Math.sqrt(1+a-i-d);this._w=(r-c)/g,this._x=(s+o)/g,this._y=.25*g,this._z=(l+h)/g}else{let g=2*Math.sqrt(1+d-i-a);this._w=(o-s)/g,this._x=(r+c)/g,this._y=(l+h)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(tt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Nu=class Nu{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Zp.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Zp.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),h=2*(a*t-r*s),d=2*(r*i-o*t);return this.x=t+l*c+o*d-a*h,this.y=i+l*h+a*c-r*d,this.z=s+l*d+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Th.copy(this).projectOnVector(e),this.sub(Th)}reflect(e){return this.sub(Th.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(tt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Nu.prototype.isVector3=!0;var B=Nu,Th=new B,Zp=new xi,Du=class Du{constructor(e,t,i,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],d=i[7],u=i[2],g=i[5],x=i[8],v=s[0],_=s[3],f=s[6],b=s[1],R=s[4],T=s[7],A=s[2],E=s[5],y=s[8];return r[0]=o*v+a*b+l*A,r[3]=o*_+a*R+l*E,r[6]=o*f+a*T+l*y,r[1]=c*v+h*b+d*A,r[4]=c*_+h*R+d*E,r[7]=c*f+h*T+d*y,r[2]=u*v+g*b+x*A,r[5]=u*_+g*R+x*E,r[8]=u*f+g*T+x*y,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],d=h*o-a*c,u=a*l-h*r,g=c*r-o*l,x=t*d+i*u+s*g;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/x;return e[0]=d*v,e[1]=(s*c-h*i)*v,e[2]=(a*i-s*o)*v,e[3]=u*v,e[4]=(h*t-s*l)*v,e[5]=(s*r-a*t)*v,e[6]=g*v,e[7]=(i*l-c*t)*v,e[8]=(o*t-i*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return mi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Eh.makeScale(e,t)),this}rotate(e){return mi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Eh.makeRotation(-e)),this}translate(e,t){return mi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Eh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Du.prototype.isMatrix3=!0;var ze=Du,Eh=new ze,Jp=new ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$p=new ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Mx(){let n={enabled:!0,workingColorSpace:Hr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ct&&(s.r=Fi(s.r),s.g=Fi(s.g),s.b=Fi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ct&&(s.r=ir(s.r),s.g=ir(s.g),s.b=ir(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Hi?Wr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Hr]:{primaries:e,whitePoint:i,transfer:Wr,toXYZ:Jp,fromXYZ:$p,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Cn},outputColorSpaceConfig:{drawingBufferColorSpace:Cn}},[Cn]:{primaries:e,whitePoint:i,transfer:ct,toXYZ:Jp,fromXYZ:$p,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Cn}}}),n}var et=Mx();function Fi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ir(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Hs,Ga=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Hs===void 0&&(Hs=Xr("canvas")),Hs.width=e.width,Hs.height=e.height;let s=Hs.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Hs}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Xr("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Fi(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Fi(t[i]/255)*255):t[i]=Fi(t[i]);return{data:t,width:e.width,height:e.height}}else return De("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},wx=0,ar=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:wx++}),this.uuid=vo(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Ah(s[o].image)):r.push(Ah(s[o]))}else r=Ah(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Ah(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ga.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(De("Texture: Unable to serialize Texture."),{})}var Tx=0,Rh=new B,xn=class n extends _i{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=pi,s=pi,r=hn,o=Ls,a=ai,l=yn,c=n.DEFAULT_ANISOTROPY,h=Hi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Tx++}),this.uuid=vo(),this.name="",this.source=new ar(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ve(0,0),this.repeat=new Ve(1,1),this.center=new Ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ze,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Rh).x}get height(){return this.source.getSize(Rh).y}get depth(){return this.source.getSize(Rh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){De(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){De(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==pu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Fa:e.x=e.x-Math.floor(e.x);break;case pi:e.x=e.x<0?0:1;break;case Ba:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Fa:e.y=e.y-Math.floor(e.y);break;case pi:e.y=e.y<0?0:1;break;case Ba:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};xn.DEFAULT_IMAGE=null;xn.DEFAULT_MAPPING=pu;xn.DEFAULT_ANISOTROPY=1;var Ou=class Ou{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=tt(e.w,-1,1);this.w=2*Math.acos(t);let i=Math.sqrt(1-t*t);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],g=l[5],x=l[9],v=l[2],_=l[6],f=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-v)<.01&&Math.abs(x-_)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+v)<.1&&Math.abs(x+_)<.1&&Math.abs(c+g+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let R=(c+1)/2,T=(g+1)/2,A=(f+1)/2,E=(h+u)/4,y=(d+v)/4,M=(x+_)/4;return R>T&&R>A?R<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(R),s=E/i,r=y/i):T>A?T<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(T),i=E/s,r=M/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=y/r,s=M/r),this.set(i,s,r,t),this}let b=Math.sqrt((_-x)*(_-x)+(d-v)*(d-v)+(u-h)*(u-h));return Math.abs(b)<.001&&(b=1),this.x=(_-x)/b,this.y=(d-v)/b,this.z=(u-h)/b,this.w=Math.acos((c+g+f-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this.w=tt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this.w=tt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Ou.prototype.isVector4=!0;var dt=Ou,Va=class extends _i{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:hn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new dt(0,0,e,t),this.scissorTest=!1,this.viewport=new dt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new xn({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:hn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=e,l.height=t,l.depth=i,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new ar(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Pn=class extends Va{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Yr=class extends xn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Tt,this.minFilter=Tt,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ha=class extends xn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Tt,this.minFilter=Tt,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var ul=class ul{constructor(e,t,i,s,r,o,a,l,c,h,d,u,g,x,v,_){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,h,d,u,g,x,v,_)}set(e,t,i,s,r,o,a,l,c,h,d,u,g,x,v,_){let f=this.elements;return f[0]=e,f[4]=t,f[8]=i,f[12]=s,f[1]=r,f[5]=o,f[9]=a,f[13]=l,f[2]=c,f[6]=h,f[10]=d,f[14]=u,f[3]=g,f[7]=x,f[11]=v,f[15]=_,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ul().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/Ws.setFromMatrixColumn(e,0).length(),r=1/Ws.setFromMatrixColumn(e,1).length(),o=1/Ws.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let u=o*h,g=o*d,x=a*h,v=a*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=g+x*c,t[5]=u-v*c,t[9]=-a*l,t[2]=v-u*c,t[6]=x+g*c,t[10]=o*l}else if(e.order==="YXZ"){let u=l*h,g=l*d,x=c*h,v=c*d;t[0]=u+v*a,t[4]=x*a-g,t[8]=o*c,t[1]=o*d,t[5]=o*h,t[9]=-a,t[2]=g*a-x,t[6]=v+u*a,t[10]=o*l}else if(e.order==="ZXY"){let u=l*h,g=l*d,x=c*h,v=c*d;t[0]=u-v*a,t[4]=-o*d,t[8]=x+g*a,t[1]=g+x*a,t[5]=o*h,t[9]=v-u*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let u=o*h,g=o*d,x=a*h,v=a*d;t[0]=l*h,t[4]=x*c-g,t[8]=u*c+v,t[1]=l*d,t[5]=v*c+u,t[9]=g*c-x,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let u=o*l,g=o*c,x=a*l,v=a*c;t[0]=l*h,t[4]=v-u*d,t[8]=x*d+g,t[1]=d,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=g*d+x,t[10]=u-v*d}else if(e.order==="XZY"){let u=o*l,g=o*c,x=a*l,v=a*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+v,t[5]=o*h,t[9]=g*d-x,t[2]=x*d-g,t[6]=a*h,t[10]=v*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ex,e,Ax)}lookAt(e,t,i){let s=this.elements;return An.subVectors(e,t),An.lengthSq()===0&&(An.z=1),An.normalize(),ns.crossVectors(i,An),ns.lengthSq()===0&&(Math.abs(i.z)===1?An.x+=1e-4:An.z+=1e-4,An.normalize(),ns.crossVectors(i,An)),ns.normalize(),jo.crossVectors(An,ns),s[0]=ns.x,s[4]=jo.x,s[8]=An.x,s[1]=ns.y,s[5]=jo.y,s[9]=An.y,s[2]=ns.z,s[6]=jo.z,s[10]=An.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],d=i[5],u=i[9],g=i[13],x=i[2],v=i[6],_=i[10],f=i[14],b=i[3],R=i[7],T=i[11],A=i[15],E=s[0],y=s[4],M=s[8],I=s[12],P=s[1],U=s[5],k=s[9],O=s[13],z=s[2],W=s[6],$=s[10],Y=s[14],te=s[3],q=s[7],ne=s[11],Me=s[15];return r[0]=o*E+a*P+l*z+c*te,r[4]=o*y+a*U+l*W+c*q,r[8]=o*M+a*k+l*$+c*ne,r[12]=o*I+a*O+l*Y+c*Me,r[1]=h*E+d*P+u*z+g*te,r[5]=h*y+d*U+u*W+g*q,r[9]=h*M+d*k+u*$+g*ne,r[13]=h*I+d*O+u*Y+g*Me,r[2]=x*E+v*P+_*z+f*te,r[6]=x*y+v*U+_*W+f*q,r[10]=x*M+v*k+_*$+f*ne,r[14]=x*I+v*O+_*Y+f*Me,r[3]=b*E+R*P+T*z+A*te,r[7]=b*y+R*U+T*W+A*q,r[11]=b*M+R*k+T*$+A*ne,r[15]=b*I+R*O+T*Y+A*Me,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],g=e[14],x=e[3],v=e[7],_=e[11],f=e[15],b=l*g-c*u,R=a*g-c*d,T=a*u-l*d,A=o*g-c*h,E=o*u-l*h,y=o*d-a*h;return t*(v*b-_*R+f*T)-i*(x*b-_*A+f*E)+s*(x*R-v*A+f*y)-r*(x*T-v*E+_*y)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-i*(r*h-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],g=e[11],x=e[12],v=e[13],_=e[14],f=e[15],b=t*a-i*o,R=t*l-s*o,T=t*c-r*o,A=i*l-s*a,E=i*c-r*a,y=s*c-r*l,M=h*v-d*x,I=h*_-u*x,P=h*f-g*x,U=d*_-u*v,k=d*f-g*v,O=u*f-g*_,z=b*O-R*k+T*U+A*P-E*I+y*M;if(z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let W=1/z;return e[0]=(a*O-l*k+c*U)*W,e[1]=(s*k-i*O-r*U)*W,e[2]=(v*y-_*E+f*A)*W,e[3]=(u*E-d*y-g*A)*W,e[4]=(l*P-o*O-c*I)*W,e[5]=(t*O-s*P+r*I)*W,e[6]=(_*T-x*y-f*R)*W,e[7]=(h*y-u*T+g*R)*W,e[8]=(o*k-a*P+c*M)*W,e[9]=(i*P-t*k-r*M)*W,e[10]=(x*E-v*T+f*b)*W,e[11]=(d*T-h*E-g*b)*W,e[12]=(a*I-o*U-l*M)*W,e[13]=(t*U-i*I+s*M)*W,e[14]=(v*R-x*A-_*b)*W,e[15]=(h*A-d*R+u*b)*W,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,d=a+a,u=r*c,g=r*h,x=r*d,v=o*h,_=o*d,f=a*d,b=l*c,R=l*h,T=l*d,A=i.x,E=i.y,y=i.z;return s[0]=(1-(v+f))*A,s[1]=(g+T)*A,s[2]=(x-R)*A,s[3]=0,s[4]=(g-T)*E,s[5]=(1-(u+f))*E,s[6]=(_+b)*E,s[7]=0,s[8]=(x+R)*y,s[9]=(_-b)*y,s[10]=(1-(u+v))*y,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let o=Ws.set(s[0],s[1],s[2]).length(),a=Ws.set(s[4],s[5],s[6]).length(),l=Ws.set(s[8],s[9],s[10]).length();r<0&&(o=-o),ei.copy(this);let c=1/o,h=1/a,d=1/l;return ei.elements[0]*=c,ei.elements[1]*=c,ei.elements[2]*=c,ei.elements[4]*=h,ei.elements[5]*=h,ei.elements[6]*=h,ei.elements[8]*=d,ei.elements[9]*=d,ei.elements[10]*=d,t.setFromRotationMatrix(ei),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,s,r,o,a=Wn,l=!1){let c=this.elements,h=2*r/(t-e),d=2*r/(i-s),u=(t+e)/(t-e),g=(i+s)/(i-s),x,v;if(l)x=r/(o-r),v=o*r/(o-r);else if(a===Wn)x=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===rr)x=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=g,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=Wn,l=!1){let c=this.elements,h=2/(t-e),d=2/(i-s),u=-(t+e)/(t-e),g=-(i+s)/(i-s),x,v;if(l)x=1/(o-r),v=o/(o-r);else if(a===Wn)x=-2/(o-r),v=-(o+r)/(o-r);else if(a===rr)x=-1/(o-r),v=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=g,c[2]=0,c[6]=0,c[10]=x,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};ul.prototype.isMatrix4=!0;var nt=ul,Ws=new B,ei=new nt,Ex=new B(0,0,0),Ax=new B(1,1,1),ns=new B,jo=new B,An=new B,jp=new nt,Qp=new xi,Bi=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],g=s[10];switch(t){case"XYZ":this._y=Math.asin(tt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,g),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-tt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,g),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(tt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,g),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-tt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,g),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(tt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,g));break;case"XZY":this._z=Math.asin(-tt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,g),this._y=0);break;default:De("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return jp.makeRotationFromQuaternion(e),this.setFromRotationMatrix(jp,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Qp.setFromEuler(this),this.setFromQuaternion(Qp,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Bi.DEFAULT_ORDER="XYZ";var qr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Rx=0,em=new B,Xs=new xi,Li=new nt,Qo=new B,Or=new B,Cx=new B,Px=new xi,tm=new B(1,0,0),nm=new B(0,1,0),im=new B(0,0,1),sm={type:"added"},Ix={type:"removed"},Ys={type:"childadded",child:null},Ch={type:"childremoved",child:null},Ph=!0,Ih=!0,Zt=class n extends _i{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Rx++}),this.uuid=vo(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new B,t=new Bi,i=new xi,s=new B(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new nt},normalMatrix:{value:new ze}}),this.matrix=new nt,this.matrixWorld=new nt,this.matrixAutoUpdate=Ph,this.matrixWorldAutoUpdate=Ih,this.matrixWorldNeedsUpdate=!1,this.layers=new qr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Xs.setFromAxisAngle(e,t),this.quaternion.multiply(Xs),this}rotateOnWorldAxis(e,t){return Xs.setFromAxisAngle(e,t),this.quaternion.premultiply(Xs),this}rotateX(e){return this.rotateOnAxis(tm,e)}rotateY(e){return this.rotateOnAxis(nm,e)}rotateZ(e){return this.rotateOnAxis(im,e)}translateOnAxis(e,t){return em.copy(e).applyQuaternion(this.quaternion),this.position.add(em.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(tm,e)}translateY(e){return this.translateOnAxis(nm,e)}translateZ(e){return this.translateOnAxis(im,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Li.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Qo.copy(e):Qo.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Or.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Li.lookAt(Or,Qo,this.up):Li.lookAt(Qo,Or,this.up),this.quaternion.setFromRotationMatrix(Li),s&&(Li.extractRotation(s.matrixWorld),Xs.setFromRotationMatrix(Li),this.quaternion.premultiply(Xs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Be("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(sm),Ys.child=e,this.dispatchEvent(Ys),Ys.child=null):Be("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ix),Ch.child=e,this.dispatchEvent(Ch),Ch.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Li.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Li.multiply(e.parent.matrixWorld)),e.applyMatrix4(Li),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(sm),Ys.child=e,this.dispatchEvent(Ys),Ys.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Or,e,Cx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Or,Px,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),d=o(e.shapes),u=o(e.skeletons),g=o(e.animations),x=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),u.length>0&&(i.skeletons=u),g.length>0&&(i.animations=g),x.length>0&&(i.nodes=x)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return mi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ph}static set DEFAULT_MATRIX_AUTO_UPDATE(e){mi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ph=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return mi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Ih}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){mi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Ih=e}};Zt.DEFAULT_UP=new B(0,1,0);var Wt=class extends Zt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Lx={type:"move"},lr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Wt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Wt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Wt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let v of e.hand.values()){let _=t.getJointPose(v,i),f=this._getHandJoint(c,v);_!==null&&(f.matrix.fromArray(_.transform.matrix),f.matrix.decompose(f.position,f.quaternion,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=_.radius),f.visible=_!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),g=.02,x=.005;c.inputState.pinching&&u>g+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=g-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Lx)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Wt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},u0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ti={h:0,s:0,l:0},vs={h:0,s:0,l:0};function Lh(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var we=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Cn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,et.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=et.workingColorSpace){return this.r=e,this.g=t,this.b=i,et.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=et.workingColorSpace){if(e=vx(e,1),t=tt(t,0,1),i=tt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=Lh(o,r,e+1/3),this.g=Lh(o,r,e),this.b=Lh(o,r,e-1/3)}return et.colorSpaceToWorking(this,s),this}setStyle(e,t=Cn){function i(r){r!==void 0&&parseFloat(r)<1&&De("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:De("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);De("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Cn){let i=u0[e.toLowerCase()];return i!==void 0?this.setHex(i,t):De("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Fi(e.r),this.g=Fi(e.g),this.b=Fi(e.b),this}copyLinearToSRGB(e){return this.r=ir(e.r),this.g=ir(e.g),this.b=ir(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Cn){return et.workingToColorSpace(on.copy(this),e),Math.round(tt(on.r*255,0,255))*65536+Math.round(tt(on.g*255,0,255))*256+Math.round(tt(on.b*255,0,255))}getHexString(e=Cn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=et.workingColorSpace){et.workingToColorSpace(on.copy(this),t);let i=on.r,s=on.g,r=on.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=et.workingColorSpace){return et.workingToColorSpace(on.copy(this),t),e.r=on.r,e.g=on.g,e.b=on.b,e}getStyle(e=Cn){et.workingToColorSpace(on.copy(this),e);let t=on.r,i=on.g,s=on.b;return e!==Cn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(ti),this.setHSL(ti.h+e,ti.s+t,ti.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(ti),e.getHSL(vs),ti.s===0&&(ti.h=vs.h),vs.s===0&&(vs.h=ti.h);let i=wh(ti.h,vs.h,t),s=wh(ti.s,vs.s,t),r=wh(ti.l,vs.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},on=new we;we.NAMES=u0;var Ts=class extends Zt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Bi,this.environmentIntensity=1,this.environmentRotation=new Bi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ni=new B,Ni=new B,Nh=new B,Di=new B,qs=new B,Ks=new B,rm=new B,Dh=new B,Oh=new B,Uh=new B,Fh=new dt,Bh=new dt,kh=new dt,Kr=class n{constructor(e=new B,t=new B,i=new B){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),ni.subVectors(e,t),s.cross(ni);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){ni.subVectors(s,t),Ni.subVectors(i,t),Nh.subVectors(e,t);let o=ni.dot(ni),a=ni.dot(Ni),l=ni.dot(Nh),c=Ni.dot(Ni),h=Ni.dot(Nh),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let u=1/d,g=(c*l-a*h)*u,x=(o*h-a*l)*u;return r.set(1-g-x,x,g)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Di)===null?!1:Di.x>=0&&Di.y>=0&&Di.x+Di.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,Di)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Di.x),l.addScaledVector(o,Di.y),l.addScaledVector(a,Di.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return Fh.setScalar(0),Bh.setScalar(0),kh.setScalar(0),Fh.fromBufferAttribute(e,t),Bh.fromBufferAttribute(e,i),kh.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Fh,r.x),o.addScaledVector(Bh,r.y),o.addScaledVector(kh,r.z),o}static isFrontFacing(e,t,i,s){return ni.subVectors(i,t),Ni.subVectors(e,t),ni.cross(Ni).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ni.subVectors(this.c,this.b),Ni.subVectors(this.a,this.b),ni.cross(Ni).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;qs.subVectors(s,i),Ks.subVectors(r,i),Dh.subVectors(e,i);let l=qs.dot(Dh),c=Ks.dot(Dh);if(l<=0&&c<=0)return t.copy(i);Oh.subVectors(e,s);let h=qs.dot(Oh),d=Ks.dot(Oh);if(h>=0&&d<=h)return t.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(i).addScaledVector(qs,o);Uh.subVectors(e,r);let g=qs.dot(Uh),x=Ks.dot(Uh);if(x>=0&&g<=x)return t.copy(r);let v=g*c-l*x;if(v<=0&&c>=0&&x<=0)return a=c/(c-x),t.copy(i).addScaledVector(Ks,a);let _=h*x-g*d;if(_<=0&&d-h>=0&&g-x>=0)return rm.subVectors(r,s),a=(d-h)/(d-h+(g-x)),t.copy(s).addScaledVector(rm,a);let f=1/(_+v+u);return o=v*f,a=u*f,t.copy(i).addScaledVector(qs,o).addScaledVector(Ks,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},yi=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(ii.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(ii.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=ii.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ii):ii.fromBufferAttribute(r,o),ii.applyMatrix4(e.matrixWorld),this.expandByPoint(ii);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ea.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ea.copy(i.boundingBox)),ea.applyMatrix4(e.matrixWorld),this.union(ea)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,ii),ii.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Ur),ta.subVectors(this.max,Ur),Zs.subVectors(e.a,Ur),Js.subVectors(e.b,Ur),$s.subVectors(e.c,Ur),!zh(Nx,Zs,Js,$s,ta)))return!1;is.subVectors(Js,Zs),ss.subVectors($s,Js),bs.subVectors(Zs,$s);let t=[0,-is.z,is.y,0,-ss.z,ss.y,0,-bs.z,bs.y,is.z,0,-is.x,ss.z,0,-ss.x,bs.z,0,-bs.x,-is.y,is.x,0,-ss.y,ss.x,0,-bs.y,bs.x,0];return zh(t,Zs,Js,$s,ta)?(na.crossVectors(is,ss),t=[na.x,na.y,na.z],zh(t,Zs,Js,$s,ta)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ii).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ii).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Oi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Oi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Oi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Oi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Oi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Oi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Oi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Oi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Oi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Oi=[new B,new B,new B,new B,new B,new B,new B,new B],ii=new B,ea=new yi,Zs=new B,Js=new B,$s=new B,is=new B,ss=new B,bs=new B,Ur=new B,ta=new B,na=new B,Ss=new B,Nx=[1,0,0,0,1,0,0,0,1];function zh(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Ss.fromArray(n,r);let a=s.x*Math.abs(Ss.x)+s.y*Math.abs(Ss.y)+s.z*Math.abs(Ss.z),l=e.dot(Ss),c=t.dot(Ss),h=i.dot(Ss);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Ft=new B,ia=new Ve,Dx=0,Pt=class extends _i{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Dx++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=o0,this.updateRanges=[],this.gpuType=Ln,this.version=0,this._normalizationScale=e!==void 0?Au(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)ia.fromBufferAttribute(this,t),ia.applyMatrix3(e),this.setXY(t,ia.x,ia.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Ft.fromBufferAttribute(this,t),Ft.applyMatrix3(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Ft.fromBufferAttribute(this,t),Ft.applyMatrix4(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Ft.fromBufferAttribute(this,t),Ft.applyNormalMatrix(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Ft.fromBufferAttribute(this,t),Ft.transformDirection(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):bx(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Sx(e,this.array)}};var Zr=class extends Pt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Jr=class extends Pt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var st=class extends Pt{constructor(e,t,i){super(new Float32Array(e),t,i)}},Ox=new yi,Fr=new B,Gh=new B,vi=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Ox.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Fr.subVectors(e,this.center);let t=Fr.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Fr,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Gh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Fr.copy(e.center).add(Gh)),this.expandByPoint(Fr.copy(e.center).sub(Gh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ux=0,Hn=new nt,Vh=new Zt,js=new B,Rn=new yi,Br=new yi,di=new B,sa=new B,ra=new B,Bt=class n extends _i{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ux++}),this.uuid=vo(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(_x(e)?Jr:Zr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new ze().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Hn.makeRotationFromQuaternion(e),this.applyMatrix4(Hn),this}rotateX(e){return Hn.makeRotationX(e),this.applyMatrix4(Hn),this}rotateY(e){return Hn.makeRotationY(e),this.applyMatrix4(Hn),this}rotateZ(e){return Hn.makeRotationZ(e),this.applyMatrix4(Hn),this}translate(e,t,i){return Hn.makeTranslation(e,t,i),this.applyMatrix4(Hn),this}scale(e,t,i){return Hn.makeScale(e,t,i),this.applyMatrix4(Hn),this}lookAt(e){return Vh.lookAt(e),Vh.updateMatrix(),this.applyMatrix4(Vh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(js).negate(),this.translate(js.x,js.y,js.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new st(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&De("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new yi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Be("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Rn.setFromBufferAttribute(r),this.morphTargetsRelative?(sa.addVectors(this.boundingBox.min,Rn.min),ra.addVectors(this.boundingBox.max,Rn.max),this.boundingBox.expandByPoint(sa),this.boundingBox.expandByPoint(ra)):(this.boundingBox.expandByPoint(Rn.min),this.boundingBox.expandByPoint(Rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Be('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new vi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Be("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(e){let i=this.boundingSphere.center;if(Rn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Br.setFromBufferAttribute(a),this.morphTargetsRelative?(sa.addVectors(Rn.min,Br.min),ra.addVectors(Rn.max,Br.max),Rn.expandByPoint(sa),Rn.expandByPoint(ra)):(Rn.expandByPoint(Br.min),Rn.expandByPoint(Br.max))}Rn.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)di.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(di));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)di.fromBufferAttribute(a,c),l&&(js.fromBufferAttribute(e,c),di.add(js)),s=Math.max(s,i.distanceToSquared(di))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Be('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Be("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new Pt(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)a[I]=new B,l[I]=new B;let h=new B,d=new B,u=new B,g=new Ve,x=new Ve,v=new Ve,_=new B,f=new B;function b(I,P,U){c[I]=c[P]=c[U]=1,h.fromBufferAttribute(i,I),d.fromBufferAttribute(i,P),u.fromBufferAttribute(i,U),g.fromBufferAttribute(r,I),x.fromBufferAttribute(r,P),v.fromBufferAttribute(r,U),d.sub(h),u.sub(h),x.sub(g),v.sub(g);let k=1/(x.x*v.y-v.x*x.y);isFinite(k)&&(_.copy(d).multiplyScalar(v.y).addScaledVector(u,-x.y).multiplyScalar(k),f.copy(u).multiplyScalar(x.x).addScaledVector(d,-v.x).multiplyScalar(k),a[I].add(_),a[P].add(_),a[U].add(_),l[I].add(f),l[P].add(f),l[U].add(f))}let R=this.groups;R.length===0&&(R=[{start:0,count:e.count}]);for(let I=0,P=R.length;I<P;++I){let U=R[I],k=U.start,O=U.count;for(let z=k,W=Math.min(e.count,k+O);z<W;z+=3)b(e.getX(z+0),e.getX(z+1),e.getX(z+2))}let T=new B,A=new B,E=new B,y=new B;function M(I){E.fromBufferAttribute(s,I),y.copy(E);let P=a[I];T.copy(P),T.sub(E.multiplyScalar(E.dot(P))).normalize(),T.lengthSq()===0&&(Math.abs(y.x)<.9?T.set(1,0,0):T.set(0,1,0),T.crossVectors(y,T).normalize()),A.crossVectors(y,P);let k=A.dot(l[I])<0?-1:1;o.setXYZW(I,T.x,T.y,T.z,k)}for(let I=0,P=i.count;I<P;++I)c[I]&&M(I);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Pt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,g=i.count;u<g;u++)i.setXYZ(u,0,0,0);let s=new B,r=new B,o=new B,a=new B,l=new B,c=new B,h=new B,d=new B;if(e)for(let u=0,g=e.count;u<g;u+=3){let x=e.getX(u+0),v=e.getX(u+1),_=e.getX(u+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,v),o.fromBufferAttribute(t,_),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(i,x),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,_),a.add(h),l.add(h),c.add(h),i.setXYZ(x,a.x,a.y,a.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(_,c.x,c.y,c.z)}else for(let u=0,g=t.count;u<g;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)di.fromBufferAttribute(e,t),di.normalize(),e.setXYZ(t,di.x,di.y,di.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,d=a.normalized,u=new c.constructor(l.length*h),g=0,x=0;for(let v=0,_=l.length;v<_;v++){a.isInterleavedBufferAttribute?g=l[v]*a.data.stride+a.offset:g=l[v]*h;for(let f=0;f<h;f++)u[x++]=c[g++]}return new Pt(u,h,d)}if(this.index===null)return De("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){let u=c[h],g=e(u,i);l.push(g)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let g=c[d];h.push(g.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,g=d.length;u<g;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Hh=new B,Fx=new B,Bx=new ze,si=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Hh.subVectors(i,t).cross(Fx.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(Hh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Bx.getNormalMatrix(e),s=this.coplanarPoint(Hh).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},kx=0,bi=class extends _i{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:kx++}),this.uuid=vo(),this.name="",this.type="Material",this.blending=fr,this.side=Si,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ru,this.blendDst=ou,this.blendEquation=Is,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new we(0,0,0),this.blendAlpha=0,this.depthFunc=sr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=e0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ca,this.stencilZFail=Ca,this.stencilZPass=Ca,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){De(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){De(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new we().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new si().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ve().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ve().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Ui=new B,Wh=new B,oa=new B,aa=new B,cr=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ui)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ui.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ui.copy(this.origin).addScaledVector(this.direction,t),Ui.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Wh.copy(e).add(t).multiplyScalar(.5),oa.copy(t).sub(e).normalize(),aa.copy(this.origin).sub(Wh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(oa),a=aa.dot(this.direction),l=-aa.dot(oa),c=aa.lengthSq(),h=Math.abs(1-o*o),d,u,g,x;if(h>0)if(d=o*l-a,u=o*a-l,x=r*h,d>=0)if(u>=-x)if(u<=x){let v=1/h;d*=v,u*=v,g=d*(d+o*u+2*a)+u*(o*d+u+2*l)+c}else u=r,d=Math.max(0,-(o*u+a)),g=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(o*u+a)),g=-d*d+u*(u+2*l)+c;else u<=-x?(d=Math.max(0,-(-o*r+a)),u=d>0?-r:Math.min(Math.max(-r,-l),r),g=-d*d+u*(u+2*l)+c):u<=x?(d=0,u=Math.min(Math.max(-r,-l),r),g=u*(u+2*l)+c):(d=Math.max(0,-(o*r+a)),u=d>0?r:Math.min(Math.max(-r,-l),r),g=-d*d+u*(u+2*l)+c);else u=o>0?-r:r,d=Math.max(0,-(o*u+a)),g=-d*d+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Wh).addScaledVector(oa,u),g}intersectSphere(e,t){if(e.radius<0)return null;Ui.subVectors(e.center,this.origin);let i=Ui.dot(this.direction),s=Ui.dot(Ui)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,o=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,o=(e.min.y-u.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(a=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Ui)!==null}intersectTriangle(e,t,i,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,d=e.x-o.x,u=e.y-o.y,g=e.z-o.z,x=t.x-o.x,v=t.y-o.y,_=t.z-o.z,f=i.x-o.x,b=i.y-o.y,R=i.z-o.z,T=Math.abs(l),A=Math.abs(c),E=Math.abs(h),y,M,I,P,U,k,O,z,W,$,Y,te;if(T>=A&&T>=E?(I=l,k=d,W=x,te=f,l>=0?(y=c,M=h,P=u,U=g,O=v,z=_,$=b,Y=R):(y=h,M=c,P=g,U=u,O=_,z=v,$=R,Y=b)):A>=E?(I=c,k=u,W=v,te=b,c>=0?(y=h,M=l,P=g,U=d,O=_,z=x,$=R,Y=f):(y=l,M=h,P=d,U=g,O=x,z=_,$=f,Y=R)):(I=h,k=g,W=_,te=R,h>=0?(y=l,M=c,P=d,U=u,O=x,z=v,$=f,Y=b):(y=c,M=l,P=u,U=d,O=v,z=x,$=b,Y=f)),I===0)return null;let q=y/I,ne=M/I,Me=1/I,Te=P-q*k,Je=U-ne*k,j=O-q*W,ye=z-ne*W,Ae=$-q*te,Ne=Y-ne*te,ve=Ae*ye-Ne*j,He=Te*Ne-Je*Ae,Ot=j*Je-ye*Te;if(s){if(ve<0||He<0||Ot<0)return null}else if((ve<0||He<0||Ot<0)&&(ve>0||He>0||Ot>0))return null;let Oe=ve+He+Ot;if(Oe===0)return null;let ht=Me*(ve*k+He*W+Ot*te);return(Oe>0?ht<0:ht>0)?null:this.at(ht/Oe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Xn=class extends bi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new we(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bi,this.combine=fl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},om=new nt,Ms=new cr,la=new vi,am=new B,ca=new B,ha=new B,ua=new B,lm=new B,cm=new B,hm=new B,da=new Ve,fa=new Ve,pa=new Ve,Xh=new dt,ma=new dt,um=new B,ga=new B,$e=class extends Zt{constructor(e=new Bt,t=new Xn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,i){let s=this.geometry,r=s.attributes[e],o=s.morphAttributes[e],a=s.morphTargetsRelative;i.fromBufferAttribute(r,t);let l=this.morphTargetInfluences;if(o&&l){ma.setScalar(0);for(let c=0,h=o.length;c<h;c++){let d=l[c];d!==0&&(Xh.fromBufferAttribute(o[c],t),a?ma.addScaledVector(Xh,d):ma.addScaledVector(Xh.sub(i),d))}i.add(ma)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),la.copy(i.boundingSphere),la.applyMatrix4(r),Ms.copy(e.ray).recast(e.near),!(la.containsPoint(Ms.origin)===!1&&(Ms.intersectSphere(la,am)===null||Ms.origin.distanceToSquared(am)>(e.far-e.near)**2))&&(om.copy(r).invert(),Ms.copy(e.ray).applyMatrix4(om),!(i.boundingBox!==null&&Ms.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ms)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,g=r.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,v=u.length;x<v;x++){let _=u[x],f=o[_.materialIndex],b=Math.max(_.start,g.start),R=Math.min(a.count,Math.min(_.start+_.count,g.start+g.count));for(let T=b,A=R;T<A;T+=3){let E=a.getX(T),y=a.getX(T+1),M=a.getX(T+2);s=_a(this,f,e,i,c,h,d,E,y,M),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=_.materialIndex,t.push(s))}}else{let x=Math.max(0,g.start),v=Math.min(a.count,g.start+g.count);for(let _=x,f=v;_<f;_+=3){let b=a.getX(_),R=a.getX(_+1),T=a.getX(_+2);s=_a(this,o,e,i,c,h,d,b,R,T),s&&(s.faceIndex=Math.floor(_/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let x=0,v=u.length;x<v;x++){let _=u[x],f=o[_.materialIndex],b=Math.max(_.start,g.start),R=Math.min(l.count,Math.min(_.start+_.count,g.start+g.count));for(let T=b,A=R;T<A;T+=3){let E=T,y=T+1,M=T+2;s=_a(this,f,e,i,c,h,d,E,y,M),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=_.materialIndex,t.push(s))}}else{let x=Math.max(0,g.start),v=Math.min(l.count,g.start+g.count);for(let _=x,f=v;_<f;_+=3){let b=_,R=_+1,T=_+2;s=_a(this,o,e,i,c,h,d,b,R,T),s&&(s.faceIndex=Math.floor(_/3),t.push(s))}}}};function zx(n,e,t,i,s,r,o,a){let l;if(e.side===un?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===Si,a),l===null)return null;ga.copy(a),ga.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(ga);return c<t.near||c>t.far?null:{distance:c,point:ga.clone(),object:n}}function _a(n,e,t,i,s,r,o,a,l,c){n.getVertexAttribute("position",a,ca),n.getVertexAttribute("position",l,ha),n.getVertexAttribute("position",c,ua);let h=zx(n,e,t,i,ca,ha,ua,um);if(h){let d=new B;Kr.getBarycoord(um,ca,ha,ua,d),s&&(n.getVertexAttribute("uv",a,da),n.getVertexAttribute("uv",l,fa),n.getVertexAttribute("uv",c,pa),h.uv=new Ve().addScaledVector(da,d.x).addScaledVector(fa,d.y).addScaledVector(pa,d.z)),r&&(n.getVertexAttribute("uv1",a,da),n.getVertexAttribute("uv1",l,fa),n.getVertexAttribute("uv1",c,pa),h.uv1=new Ve().addScaledVector(da,d.x).addScaledVector(fa,d.y).addScaledVector(pa,d.z)),o&&(n.getVertexAttribute("normal",a,lm),n.getVertexAttribute("normal",l,cm),n.getVertexAttribute("normal",c,hm),h.normal=new B().addScaledVector(lm,d.x).addScaledVector(cm,d.y).addScaledVector(hm,d.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new B,materialIndex:0};Kr.getNormal(ca,ha,ua,u.normal),h.face=u,h.barycoord=d}return h}var $r=class extends xn{constructor(e=null,t=1,i=1,s,r,o,a,l,c=Tt,h=Tt,d,u){super(null,o,a,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var jr=class extends Pt{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Qs=new nt,dm=new nt,xa=[],fm=new yi,Gx=new nt,kr=new $e,zr=new vi,hr=class extends $e{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new jr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Gx)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new yi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Qs),fm.copy(e.boundingBox).applyMatrix4(Qs),this.boundingBox.union(fm)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new vi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Qs),zr.copy(e.boundingSphere).applyMatrix4(Qs),this.boundingSphere.union(zr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=e*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(kr.geometry=this.geometry,kr.material=this.material,kr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),zr.copy(this.boundingSphere),zr.applyMatrix4(i),e.ray.intersectsSphere(zr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Qs),dm.multiplyMatrices(i,Qs),kr.matrixWorld=dm,kr.raycast(e,xa);for(let o=0,a=xa.length;o<a;o++){let l=xa[o];l.instanceId=r,l.object=this,t.push(l)}xa.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new jr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new $r(new Float32Array(s*this.count),s,this.count,xl,Ln));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;return r[l]=a,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ws=new vi,Vx=new Ve(.5,.5),ya=new B,os=class{constructor(e=new si,t=new si,i=new si,s=new si,r=new si,o=new si){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Wn,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],g=r[7],x=r[8],v=r[9],_=r[10],f=r[11],b=r[12],R=r[13],T=r[14],A=r[15];if(s[0].setComponents(c-o,g-h,f-x,A-b).normalize(),s[1].setComponents(c+o,g+h,f+x,A+b).normalize(),s[2].setComponents(c+a,g+d,f+v,A+R).normalize(),s[3].setComponents(c-a,g-d,f-v,A-R).normalize(),i)s[4].setComponents(l,u,_,T).normalize(),s[5].setComponents(c-l,g-u,f-_,A-T).normalize();else if(s[4].setComponents(c-l,g-u,f-_,A-T).normalize(),t===Wn)s[5].setComponents(c+l,g+u,f+_,A+T).normalize();else if(t===rr)s[5].setComponents(l,u,_,T).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ws.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ws.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ws)}intersectsSprite(e){ws.center.set(0,0,0);let t=Vx.distanceTo(e.center);return ws.radius=.7071067811865476+t,ws.applyMatrix4(e.matrixWorld),this.intersectsSphere(ws)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(ya.x=s.normal.x>0?e.max.x:e.min.x,ya.y=s.normal.y>0?e.max.y:e.min.y,ya.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ya)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},pm=new nt,Wa=class n{constructor(){this.coordinateSystem=Wn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];pm.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new os),i[s].setFromProjectionMatrix(pm,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new os),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var Xa=class extends bi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new we(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ya=new B,qa=new B,mm=new nt,Gr=new cr,va=new vi,Yh=new B,gm=new B,Ka=class extends Zt{constructor(e=new Bt,t=new Xa){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)Ya.fromBufferAttribute(t,s-1),qa.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=Ya.distanceTo(qa);e.setAttribute("lineDistance",new st(i,1))}else De("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),va.copy(i.boundingSphere),va.applyMatrix4(s),va.radius+=r,e.ray.intersectsSphere(va)===!1)return;mm.copy(s).invert(),Gr.copy(e.ray).applyMatrix4(mm);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=this.isLineSegments?2:1,h=i.index,u=i.attributes.position;if(h!==null){let g=Math.max(0,o.start),x=Math.min(h.count,o.start+o.count);for(let v=g,_=x-1;v<_;v+=c){let f=h.getX(v),b=h.getX(v+1),R=ba(this,e,Gr,l,f,b,v);R&&t.push(R)}if(this.isLineLoop){let v=h.getX(x-1),_=h.getX(g),f=ba(this,e,Gr,l,v,_,x-1);f&&t.push(f)}}else{let g=Math.max(0,o.start),x=Math.min(u.count,o.start+o.count);for(let v=g,_=x-1;v<_;v+=c){let f=ba(this,e,Gr,l,v,v+1,v);f&&t.push(f)}if(this.isLineLoop){let v=ba(this,e,Gr,l,x-1,g,x-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function ba(n,e,t,i,s,r,o){let a=n.geometry.attributes.position;if(Ya.fromBufferAttribute(a,s),qa.fromBufferAttribute(a,r),t.distanceSqToSegment(Ya,qa,Yh,gm)>i)return;Yh.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Yh);if(!(c<e.near||c>e.far))return{distance:c,point:gm.clone().applyMatrix4(n.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:n}}var _m=new B,xm=new B,Qr=class extends Ka{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)_m.fromBufferAttribute(t,s),xm.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+_m.distanceTo(xm);e.setAttribute("lineDistance",new st(i,1))}else De("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Za=class extends bi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new we(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ym=new nt,jh=new cr,Sa=new vi,Ma=new B,eo=class extends Zt{constructor(e=new Bt,t=new Za){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Sa.copy(i.boundingSphere),Sa.applyMatrix4(s),Sa.radius+=r,e.ray.intersectsSphere(Sa)===!1)return;ym.copy(s).invert(),jh.copy(e.ray).applyMatrix4(ym);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=i.index,d=i.attributes.position;if(c!==null){let u=Math.max(0,o.start),g=Math.min(c.count,o.start+o.count);for(let x=u,v=g;x<v;x++){let _=c.getX(x);Ma.fromBufferAttribute(d,_),vm(Ma,_,l,s,e,t,this)}}else{let u=Math.max(0,o.start),g=Math.min(d.count,o.start+o.count);for(let x=u,v=g;x<v;x++)Ma.fromBufferAttribute(d,x),vm(Ma,x,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function vm(n,e,t,i,s,r,o){let a=jh.distanceSqToPoint(n);if(a<t){let l=new B;jh.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var to=class extends xn{constructor(e=[],t=Vi,i,s,r,o,a,l,c,h){super(e,t,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var ki=class extends xn{constructor(e,t,i=ri,s,r,o,a=Tt,l=Tt,c,h=gi,d=1){if(h!==gi&&h!==wi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:d};super(u,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ar(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},no=class extends ki{constructor(e,t=ri,i=Vi,s,r,o=Tt,a=Tt,l,c=gi){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,i,s,r,o,a,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},io=class extends xn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Et=class n extends Bt{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],d=[],u=0,g=0;x("z","y","x",-1,-1,i,t,e,o,r,0),x("z","y","x",1,-1,i,t,-e,o,r,1),x("x","z","y",1,1,e,i,t,s,o,2),x("x","z","y",1,-1,e,i,-t,s,o,3),x("x","y","z",1,-1,e,t,i,s,r,4),x("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new st(c,3)),this.setAttribute("normal",new st(h,3)),this.setAttribute("uv",new st(d,2));function x(v,_,f,b,R,T,A,E,y,M,I){let P=T/y,U=A/M,k=T/2,O=A/2,z=E/2,W=y+1,$=M+1,Y=0,te=0,q=new B;for(let ne=0;ne<$;ne++){let Me=ne*U-O;for(let Te=0;Te<W;Te++){let Je=Te*P-k;q[v]=Je*b,q[_]=Me*R,q[f]=z,c.push(q.x,q.y,q.z),q[v]=0,q[_]=0,q[f]=E>0?1:-1,h.push(q.x,q.y,q.z),d.push(Te/y),d.push(1-ne/M),Y+=1}}for(let ne=0;ne<M;ne++)for(let Me=0;Me<y;Me++){let Te=u+Me+W*ne,Je=u+Me+W*(ne+1),j=u+(Me+1)+W*(ne+1),ye=u+(Me+1)+W*ne;l.push(Te,Je,ye),l.push(Je,j,ye),te+=6}a.addGroup(g,te,I),g+=te,u+=Y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var so=class n extends Bt{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],l=[],c=new B,h=new Ve;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=t;d++,u+=3){let g=i+d/t*s;c.x=e*Math.cos(g),c.y=e*Math.sin(g),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[u]/e+1)/2,h.y=(o[u+1]/e+1)/2,l.push(h.x,h.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new st(o,3)),this.setAttribute("normal",new st(a,3)),this.setAttribute("uv",new st(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},pt=class n extends Bt{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],u=[],g=[],x=0,v=[],_=i/2,f=0;b(),o===!1&&(e>0&&R(!0),t>0&&R(!1)),this.setIndex(h),this.setAttribute("position",new st(d,3)),this.setAttribute("normal",new st(u,3)),this.setAttribute("uv",new st(g,2));function b(){let T=new B,A=new B,E=0,y=(t-e)/i;for(let M=0;M<=r;M++){let I=[],P=M/r,U=P*(t-e)+e;for(let k=0;k<=s;k++){let O=k/s,z=O*l+a,W=Math.sin(z),$=Math.cos(z);A.x=U*W,A.y=-P*i+_,A.z=U*$,d.push(A.x,A.y,A.z),T.set(W,y,$).normalize(),u.push(T.x,T.y,T.z),g.push(O,1-P),I.push(x++)}v.push(I)}for(let M=0;M<s;M++)for(let I=0;I<r;I++){let P=v[I][M],U=v[I+1][M],k=v[I+1][M+1],O=v[I][M+1];(e>0||I!==0)&&(h.push(P,U,O),E+=3),(t>0||I!==r-1)&&(h.push(U,k,O),E+=3)}c.addGroup(f,E,0),f+=E}function R(T){let A=x,E=new Ve,y=new B,M=0,I=T===!0?e:t,P=T===!0?1:-1;for(let k=1;k<=s;k++)d.push(0,_*P,0),u.push(0,P,0),g.push(.5,.5),x++;let U=x;for(let k=0;k<=s;k++){let z=k/s*l+a,W=Math.cos(z),$=Math.sin(z);y.x=I*$,y.y=_*P,y.z=I*W,d.push(y.x,y.y,y.z),u.push(0,P,0),E.x=W*.5+.5,E.y=$*.5*P+.5,g.push(E.x,E.y),x++}for(let k=0;k<s;k++){let O=A+k,z=U+k;T===!0?h.push(z,z+1,O):h.push(z+1,z,O),M+=3}c.addGroup(f,M,T===!0?1:2),f+=M}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Jt=class n extends pt{constructor(e=1,t=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ro=class n extends Bt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],o=[];a(s),c(i),h(),this.setAttribute("position",new st(r,3)),this.setAttribute("normal",new st(r.slice(),3)),this.setAttribute("uv",new st(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(b){let R=new B,T=new B,A=new B;for(let E=0;E<t.length;E+=3)g(t[E+0],R),g(t[E+1],T),g(t[E+2],A),l(R,T,A,b)}function l(b,R,T,A){let E=A+1,y=[];for(let M=0;M<=E;M++){y[M]=[];let I=b.clone().lerp(T,M/E),P=R.clone().lerp(T,M/E),U=E-M;for(let k=0;k<=U;k++)k===0&&M===E?y[M][k]=I:y[M][k]=I.clone().lerp(P,k/U)}for(let M=0;M<E;M++)for(let I=0;I<2*(E-M)-1;I++){let P=Math.floor(I/2);I%2===0?(u(y[M][P+1]),u(y[M+1][P]),u(y[M][P])):(u(y[M][P+1]),u(y[M+1][P+1]),u(y[M+1][P]))}}function c(b){let R=new B;for(let T=0;T<r.length;T+=3)R.x=r[T+0],R.y=r[T+1],R.z=r[T+2],R.normalize().multiplyScalar(b),r[T+0]=R.x,r[T+1]=R.y,r[T+2]=R.z}function h(){let b=new B;for(let R=0;R<r.length;R+=3){b.x=r[R+0],b.y=r[R+1],b.z=r[R+2];let T=_(b)/2/Math.PI+.5,A=f(b)/Math.PI+.5;o.push(T,1-A)}x(),d()}function d(){for(let b=0;b<o.length;b+=6){let R=o[b+0],T=o[b+2],A=o[b+4],E=Math.max(R,T,A),y=Math.min(R,T,A);E>.9&&y<.1&&(R<.2&&(o[b+0]+=1),T<.2&&(o[b+2]+=1),A<.2&&(o[b+4]+=1))}}function u(b){r.push(b.x,b.y,b.z)}function g(b,R){let T=b*3;R.x=e[T+0],R.y=e[T+1],R.z=e[T+2]}function x(){let b=new B,R=new B,T=new B,A=new B,E=new Ve,y=new Ve,M=new Ve;for(let I=0,P=0;I<r.length;I+=9,P+=6){b.set(r[I+0],r[I+1],r[I+2]),R.set(r[I+3],r[I+4],r[I+5]),T.set(r[I+6],r[I+7],r[I+8]),E.set(o[P+0],o[P+1]),y.set(o[P+2],o[P+3]),M.set(o[P+4],o[P+5]),A.copy(b).add(R).add(T).divideScalar(3);let U=_(A);v(E,P+0,b,U),v(y,P+2,R,U),v(M,P+4,T,U)}}function v(b,R,T,A){A<0&&b.x===1&&(o[R]=b.x-1),T.x===0&&T.z===0&&(o[R]=A/2/Math.PI+.5)}function _(b){return Math.atan2(b.z,-b.x)}function f(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.detail)}};var lt=class n extends ro{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var oo=class n extends ro{constructor(e=1,t=0){let i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},Yn=class n extends Bt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,d=e/a,u=t/l,g=[],x=[],v=[],_=[];for(let f=0;f<h;f++){let b=f*u-o;for(let R=0;R<c;R++){let T=R*d-r;x.push(T,-b,0),v.push(0,0,1),_.push(R/a),_.push(1-f/l)}}for(let f=0;f<l;f++)for(let b=0;b<a;b++){let R=b+c*f,T=b+c*(f+1),A=b+1+c*(f+1),E=b+1+c*f;g.push(R,T,E),g.push(T,A,E)}this.setIndex(g),this.setAttribute("position",new st(x,3)),this.setAttribute("normal",new st(v,3)),this.setAttribute("uv",new st(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},ao=class n extends Bt{constructor(e=.5,t=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);let a=[],l=[],c=[],h=[],d=e,u=(t-e)/s,g=new B,x=new Ve;for(let v=0;v<=s;v++){for(let _=0;_<=i;_++){let f=r+_/i*o;g.x=d*Math.cos(f),g.y=d*Math.sin(f),l.push(g.x,g.y,g.z),c.push(0,0,1),x.x=(g.x/t+1)/2,x.y=(g.y/t+1)/2,h.push(x.x,x.y)}d+=u}for(let v=0;v<s;v++){let _=v*(i+1);for(let f=0;f<i;f++){let b=f+_,R=b,T=b+i+1,A=b+i+2,E=b+1;a.push(R,T,E),a.push(T,A,E)}}this.setIndex(a),this.setAttribute("position",new st(l,3)),this.setAttribute("normal",new st(c,3)),this.setAttribute("uv",new st(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var It=class n extends Bt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],d=new B,u=new B,g=[],x=[],v=[],_=[];for(let f=0;f<=i;f++){let b=[],R=f/i,T=o+R*a,A=e*Math.cos(T),E=Math.sqrt(e*e-A*A),y=0;f===0&&o===0?y=.5/t:f===i&&l===Math.PI&&(y=-.5/t);for(let M=0;M<=t;M++){let I=M/t,P=s+I*r;d.x=-E*Math.cos(P),d.y=A,d.z=E*Math.sin(P),x.push(d.x,d.y,d.z),u.copy(d).normalize(),v.push(u.x,u.y,u.z),_.push(I+y,1-R),b.push(c++)}h.push(b)}for(let f=0;f<i;f++)for(let b=0;b<t;b++){let R=h[f][b+1],T=h[f][b],A=h[f+1][b],E=h[f+1][b+1];(f!==0||o>0)&&g.push(R,T,E),(f!==i-1||l<Math.PI)&&g.push(T,A,E)}this.setIndex(g),this.setAttribute("position",new st(x,3)),this.setAttribute("normal",new st(v,3)),this.setAttribute("uv",new st(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var as=class n extends Bt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],d=[],u=new B,g=new B,x=new B;for(let v=0;v<=i;v++){let _=o+v/i*a;for(let f=0;f<=s;f++){let b=f/s*r;g.x=(e+t*Math.cos(_))*Math.cos(b),g.y=(e+t*Math.cos(_))*Math.sin(b),g.z=t*Math.sin(_),c.push(g.x,g.y,g.z),u.x=e*Math.cos(b),u.y=e*Math.sin(b),x.subVectors(g,u).normalize(),h.push(x.x,x.y,x.z),d.push(f/s),d.push(v/i)}}for(let v=1;v<=i;v++)for(let _=1;_<=s;_++){let f=(s+1)*v+_-1,b=(s+1)*(v-1)+_-1,R=(s+1)*(v-1)+_,T=(s+1)*v+_;l.push(f,b,T),l.push(b,R,T)}this.setIndex(l),this.setAttribute("position",new st(c,3)),this.setAttribute("normal",new st(h,3)),this.setAttribute("uv",new st(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function Ds(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(bm(s))s.isRenderTargetTexture?(De("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(bm(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function an(n){let e={};for(let t=0;t<n.length;t++){let i=Ds(n[t]);for(let s in i)e[s]=i[s]}return e}function bm(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Hx(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Ru(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:et.workingColorSpace}var d0={clone:Ds,merge:an},Wx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Xx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,kt=class extends bi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Wx,this.fragmentShader=Xx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ds(e.uniforms),this.uniformsGroups=Hx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new we().setHex(s.value);break;case"v2":this.uniforms[i].value=new Ve().fromArray(s.value);break;case"v3":this.uniforms[i].value=new B().fromArray(s.value);break;case"v4":this.uniforms[i].value=new dt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new ze().fromArray(s.value);break;case"m4":this.uniforms[i].value=new nt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ja=class extends kt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var zi=class extends bi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new we(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new we(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=jl,this.normalScale=new Ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bi,this.combine=fl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},$a=class extends bi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=jm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ja=class extends bi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function er(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function wa(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var ls=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Qa=class extends ls{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Zh,endingEnd:Zh}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Jh:r=e,a=2*t-i;break;case $h:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Jh:o=e,l=2*i-t;break;case $h:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,g=this._weightNext,x=(i-t)/(s-t),v=x*x,_=v*x,f=-u*_+2*u*v-u*x,b=(1+u)*_+(-1.5-2*u)*v+(-.5+u)*x+1,R=(-1-g)*_+(1.5+g)*v+.5*x,T=g*_-g*v;for(let A=0;A!==a;++A)r[A]=f*o[h+A]+b*o[c+A]+R*o[l+A]+T*o[d+A];return r}},el=class extends ls{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(i-t)/(s-t),d=1-h;for(let u=0;u!==a;++u)r[u]=o[c+u]*d+o[l+u]*h;return r}},tl=class extends ls{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},nl=class extends ls{interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,d=this.outTangents;if(!h||!d){let x=(i-t)/(s-t),v=1-x;for(let _=0;_!==a;++_)r[_]=o[c+_]*v+o[l+_]*x;return r}let u=a*2,g=e-1;for(let x=0;x!==a;++x){let v=o[c+x],_=o[l+x],f=g*u+x*2,b=d[f],R=d[f+1],T=e*u+x*2,A=h[T],E=h[T+1],y=qx(i,t,b,A,s);r[x]=f0(y,v,R,E,_)}return r}};function f0(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function Yx(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function qx(n,e,t,i,s){let r=(n-e)/(s-e);for(let o=0;o<8;o++){let a=f0(r,e,t,i,s)-n;if(Math.abs(a)<1e-10)break;let l=Yx(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var In=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=er(t,this.TimeBufferType),this.values=er(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:er(e.times,Array),values:er(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),wa(e.settings)&&(i.settings={inTangents:er(e.settings.inTangents,Array),outTangents:er(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new tl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new el(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Qa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new nl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Vr:t=this.InterpolantFactoryMethodDiscrete;break;case ka:t=this.InterpolantFactoryMethodLinear;break;case Ra:t=this.InterpolantFactoryMethodSmooth;break;case Kh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return De("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vr;case this.InterpolantFactoryMethodLinear:return ka;case this.InterpolantFactoryMethodSmooth:return Ra;case this.InterpolantFactoryMethodBezier:return Kh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;wa(this.settings)&&(Sm(this.settings.inTangents,e),Sm(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;wa(this.settings)&&(Mm(this.settings.inTangents,e),Mm(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Be("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Be("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){Be("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Be("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&yx(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Be("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Ra,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let d=a*i,u=d-i,g=d+i;for(let x=0;x!==i;++x){let v=t[d+x];if(v!==t[u+x]||v!==t[g+x]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let d=a*i,u=o*i;for(let g=0;g!==i;++g)t[u+g]=t[d+g]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,wa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Sm(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function Mm(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}In.prototype.ValueTypeName="";In.prototype.TimeBufferType=Float32Array;In.prototype.ValueBufferType=Float32Array;In.prototype.DefaultInterpolation=ka;var cs=class extends In{constructor(e,t,i){super(e,t,i)}};cs.prototype.ValueTypeName="bool";cs.prototype.ValueBufferType=Array;cs.prototype.DefaultInterpolation=Vr;cs.prototype.InterpolantFactoryMethodLinear=void 0;cs.prototype.InterpolantFactoryMethodSmooth=void 0;var il=class extends In{constructor(e,t,i,s){super(e,t,i,s)}};il.prototype.ValueTypeName="color";var sl=class extends In{constructor(e,t,i,s){super(e,t,i,s)}};sl.prototype.ValueTypeName="number";var rl=class extends ls{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)xi.slerpFlat(r,0,o,c-a,o,c,l);return r}},lo=class extends In{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new rl(this.times,this.values,this.getValueSize(),e)}};lo.prototype.ValueTypeName="quaternion";lo.prototype.InterpolantFactoryMethodSmooth=void 0;var hs=class extends In{constructor(e,t,i){super(e,t,i)}};hs.prototype.ValueTypeName="string";hs.prototype.ValueBufferType=Array;hs.prototype.DefaultInterpolation=Vr;hs.prototype.InterpolantFactoryMethodLinear=void 0;hs.prototype.InterpolantFactoryMethodSmooth=void 0;var ol=class extends In{constructor(e,t,i,s){super(e,t,i,s)}};ol.prototype.ValueTypeName="vector";var al=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let g=c[d],x=c[d+1];if(g.global&&(g.lastIndex=0),g.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},p0=new al,ll=class{constructor(e){this.manager=e!==void 0?e:p0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};ll.DEFAULT_MATERIAL_NAME="__DEFAULT";var co=class extends Zt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new we(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Es=class extends co{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Zt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new we(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},qh=new nt,wm=new B,Tm=new B,cl=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ve(512,512),this.mapType=yn,this.map=null,this.mapPass=null,this.matrix=new nt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new os,this._frameExtents=new Ve(1,1),this._viewportCount=1,this._viewports=[new dt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;wm.setFromMatrixPosition(e.matrixWorld),t.position.copy(wm),Tm.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Tm),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){qh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(qh,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===rr||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(qh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ta=new B,Ea=new xi,fi=new B,ho=class extends Zt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new nt,this.projectionMatrix=new nt,this.projectionMatrixInverse=new nt,this.coordinateSystem=Wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ta,Ea,fi),fi.x===1&&fi.y===1&&fi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ta,Ea,fi.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){let s=super.updateWorldMatrix(e,t,i);return this.matrixWorld.decompose(Ta,Ea,fi),fi.x===1&&fi.y===1&&fi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ta,Ea,fi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},rs=new B,Em=new Ve,Am=new Ve,cn=class extends ho{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=za*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Mh*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return za*2*Math.atan(Math.tan(Mh*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){rs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(rs.x,rs.y).multiplyScalar(-e/rs.z),rs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(rs.x,rs.y).multiplyScalar(-e/rs.z)}getViewSize(e,t){return this.getViewBounds(e,Em,Am),t.subVectors(Am,Em)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Mh*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var As=class extends ho{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Qh=class extends cl{constructor(){super(new As(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Rs=class extends co{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Zt.DEFAULT_UP),this.updateMatrix(),this.target=new Zt,this.shadow=new Qh}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var tr=-90,nr=1,ur=class extends Zt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new cn(tr,nr,e,t);s.layers=this.layers,this.add(s);let r=new cn(tr,nr,e,t);r.layers=this.layers,this.add(r);let o=new cn(tr,nr,e,t);o.layers=this.layers,this.add(o);let a=new cn(tr,nr,e,t);a.layers=this.layers,this.add(a);let l=new cn(tr,nr,e,t);l.layers=this.layers,this.add(l);let c=new cn(tr,nr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Wn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===rr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),g=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let _=!1;e.isWebGLRenderer===!0?_=e.state.buffers.depth.getReversed():_=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,g),e.xr.enabled=x,i.texture.needsPMREMUpdate=!0}},hl=class extends cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Cu="\\[\\]\\.:\\/",Kx=new RegExp("["+Cu+"]","g"),Pu="[^"+Cu+"]",Zx="[^"+Cu.replace("\\.","")+"]",Jx=/((?:WC+[\/:])*)/.source.replace("WC",Pu),$x=/(WCOD+)?/.source.replace("WCOD",Zx),jx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Pu),Qx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Pu),ey=new RegExp("^"+Jx+$x+jx+Qx+"$"),ty=["material","materials","bones","map"],Aa=["__proto__","constructor","prototype"],eu=class{constructor(e,t,i){let s=i||yt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},yt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Kx,"")}static parseTrackName(e){let t=ey.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);ty.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){De("PropertyBinding: No target node found for track: "+this.path+".");return}if(Aa.includes(i)||Aa.includes(t.objectIndex)||Aa.includes(s)||Aa.includes(r)){Be("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){Be("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Be("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Be("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Be("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Be("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Be("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Be("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;Be("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Be("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Be("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(o[r]===void 0){Be("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};yt.Composite=eu;yt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};yt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};yt.prototype.GetterByBindingType=[yt.prototype._getValue_direct,yt.prototype._getValue_array,yt.prototype._getValue_arrayElement,yt.prototype._getValue_toArray];yt.prototype.SetterByBindingTypeAndVersioning=[[yt.prototype._setValue_direct,yt.prototype._setValue_direct_setNeedsUpdate,yt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[yt.prototype._setValue_array,yt.prototype._setValue_array_setNeedsUpdate,yt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[yt.prototype._setValue_arrayElement,yt.prototype._setValue_arrayElement_setNeedsUpdate,yt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[yt.prototype._setValue_fromArray,yt.prototype._setValue_fromArray_setNeedsUpdate,yt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var jw=new Float32Array(1);var Uu=class Uu{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};Uu.prototype.isMatrix2=!0;var tu=Uu;function Iu(n,e,t,i){let s=ny(i);switch(t){case vu:return n*e;case xl:return n*e/s.components*s.byteLength;case yl:return n*e/s.components*s.byteLength;case ds:return n*e*2/s.components*s.byteLength;case vl:return n*e*2/s.components*s.byteLength;case bu:return n*e*3/s.components*s.byteLength;case ai:return n*e*4/s.components*s.byteLength;case bl:return n*e*4/s.components*s.byteLength;case po:case mo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case go:case _o:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ml:case Tl:return Math.max(n,16)*Math.max(e,8)/4;case Sl:case wl:return Math.max(n,8)*Math.max(e,8)/2;case El:case Al:case Cl:case Pl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Rl:case xo:case Il:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ll:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Nl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Dl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Ol:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Ul:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Fl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Bl:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case kl:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case zl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Gl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Vl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Hl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Wl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Xl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Yl:case ql:case Kl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Zl:case Jl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case yo:case $l:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ny(n){switch(n){case yn:case gu:return{byteLength:1,components:1};case pr:case _u:case oi:return{byteLength:2,components:1};case gl:case _l:return{byteLength:2,components:4};case ri:case ml:case Ln:return{byteLength:4,components:1};case xu:case yu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:dl}}));typeof window<"u"&&(window.__THREE__?De("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=dl);function U0(){let n=null,e=!1,t=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function iy(n){let e=new WeakMap;function t(l,c){let h=l.array,d=l.usage,u=h.byteLength,g=n.createBuffer();n.bindBuffer(c,g),n.bufferData(c,h,d),l.onUploadCallback();let x;if(h instanceof Float32Array)x=n.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)x=n.HALF_FLOAT;else if(h instanceof Uint16Array)x=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)x=n.SHORT;else if(h instanceof Uint32Array)x=n.UNSIGNED_INT;else if(h instanceof Int32Array)x=n.INT;else if(h instanceof Int8Array)x=n.BYTE;else if(h instanceof Uint8Array)x=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)x=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:g,type:x,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function i(l,c,h){let d=c.array,u=c.updateRanges;if(n.bindBuffer(h,l),u.length===0)n.bufferSubData(h,0,d);else{u.sort(s);let g=0;for(let x=1;x<u.length;x++){let v=u[g],_=u[x];_.start<=v.start+v.count+1?v.count=Math.max(v.count,_.start+_.count-v.start):(++g,u[g]=_)}u.length=g+1;for(let x=0,v=u.length;x<v;x++){let _=u[x];n.bufferSubData(h,_.start*d.BYTES_PER_ELEMENT,d,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(n.deleteBuffer(c.buffer),e.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let d=e.get(l);(!d||d.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:o,update:a}}var sy=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ry=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,oy=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ay=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ly=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,cy=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,hy=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,uy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,dy=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,fy=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,py=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,my=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,gy=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,_y=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,xy=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,yy=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,vy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,by=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Sy=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,My=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,wy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ty=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Ey=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Ay=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Ry=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Cy=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Py=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Iy=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ly=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ny="gl_FragColor = linearToOutputTexel( gl_FragColor );",Dy=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Oy=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Uy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Fy=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,By=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ky=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,zy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Gy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Vy=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Hy=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Wy=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Xy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Yy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,qy=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ky=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Zy=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Jy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,$y=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,jy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Qy=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ev=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,tv=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,nv=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,iv=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,sv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,rv=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,ov=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,av=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,cv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,hv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,uv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,dv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,fv=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,pv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,mv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,gv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,_v=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,xv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,yv=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,vv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Sv=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Mv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Tv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Ev=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Av=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Rv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Cv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Pv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Iv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Lv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Nv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Dv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ov=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Uv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Fv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Bv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,kv=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,zv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Gv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Vv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Hv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Wv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Xv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Yv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,qv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Kv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Zv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Jv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,$v=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,jv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Qv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,eb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,tb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,nb=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ib=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,sb=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ob=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ab=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,lb=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cb=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,hb=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ub=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,db=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,fb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,pb=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mb=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,gb=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,_b=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,xb=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yb=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vb=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bb=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Sb=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mb=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,wb=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Tb=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Eb=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ab=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Rb=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cb=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Pb=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ib=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Lb=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Nb=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Db=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ob=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ub=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ke={alphahash_fragment:sy,alphahash_pars_fragment:ry,alphamap_fragment:oy,alphamap_pars_fragment:ay,alphatest_fragment:ly,alphatest_pars_fragment:cy,aomap_fragment:hy,aomap_pars_fragment:uy,batching_pars_vertex:dy,batching_vertex:fy,begin_vertex:py,beginnormal_vertex:my,bsdfs:gy,iridescence_fragment:_y,bumpmap_pars_fragment:xy,clipping_planes_fragment:yy,clipping_planes_pars_fragment:vy,clipping_planes_pars_vertex:by,clipping_planes_vertex:Sy,color_fragment:My,color_pars_fragment:wy,color_pars_vertex:Ty,color_vertex:Ey,common:Ay,defaultnormal_vertex:Ry,displacementmap_pars_vertex:Cy,displacementmap_vertex:Py,emissivemap_fragment:Iy,emissivemap_pars_fragment:Ly,colorspace_fragment:Ny,colorspace_pars_fragment:Dy,envmap_fragment:Oy,envmap_common_pars_fragment:Uy,envmap_pars_fragment:Fy,envmap_pars_vertex:By,envmap_physical_pars_fragment:Zy,envmap_vertex:ky,fog_vertex:zy,fog_pars_vertex:Gy,fog_fragment:Vy,fog_pars_fragment:Hy,gradientmap_pars_fragment:Wy,lightmap_pars_fragment:Xy,lights_lambert_fragment:Yy,lights_lambert_pars_fragment:qy,lights_pars_begin:Ky,lights_toon_fragment:Jy,lights_toon_pars_fragment:$y,lights_phong_fragment:jy,lights_phong_pars_fragment:Qy,lights_physical_fragment:ev,lights_physical_pars_fragment:tv,lights_fragment_begin:nv,lights_fragment_maps:iv,lights_fragment_end:sv,lightprobes_pars_fragment:rv,logdepthbuf_fragment:ov,logdepthbuf_pars_fragment:av,logdepthbuf_pars_vertex:lv,logdepthbuf_vertex:cv,map_fragment:hv,map_pars_fragment:uv,map_particle_fragment:dv,map_particle_pars_fragment:fv,metalnessmap_fragment:pv,metalnessmap_pars_fragment:mv,morphinstance_vertex:gv,morphcolor_vertex:_v,morphnormal_vertex:xv,morphtarget_pars_vertex:yv,morphtarget_vertex:vv,normal_fragment_begin:bv,normal_fragment_maps:Sv,normal_pars_fragment:Mv,normal_pars_vertex:wv,normal_vertex:Tv,normalmap_pars_fragment:Ev,clearcoat_normal_fragment_begin:Av,clearcoat_normal_fragment_maps:Rv,clearcoat_pars_fragment:Cv,iridescence_pars_fragment:Pv,opaque_fragment:Iv,packing:Lv,premultiplied_alpha_fragment:Nv,project_vertex:Dv,dithering_fragment:Ov,dithering_pars_fragment:Uv,roughnessmap_fragment:Fv,roughnessmap_pars_fragment:Bv,shadowmap_pars_fragment:kv,shadowmap_pars_vertex:zv,shadowmap_vertex:Gv,shadowmask_pars_fragment:Vv,skinbase_vertex:Hv,skinning_pars_vertex:Wv,skinning_vertex:Xv,skinnormal_vertex:Yv,specularmap_fragment:qv,specularmap_pars_fragment:Kv,tonemapping_fragment:Zv,tonemapping_pars_fragment:Jv,transmission_fragment:$v,transmission_pars_fragment:jv,uv_pars_fragment:Qv,uv_pars_vertex:eb,uv_vertex:tb,worldpos_vertex:nb,background_vert:ib,background_frag:sb,backgroundCube_vert:rb,backgroundCube_frag:ob,cube_vert:ab,cube_frag:lb,depth_vert:cb,depth_frag:hb,distance_vert:ub,distance_frag:db,equirect_vert:fb,equirect_frag:pb,linedashed_vert:mb,linedashed_frag:gb,meshbasic_vert:_b,meshbasic_frag:xb,meshlambert_vert:yb,meshlambert_frag:vb,meshmatcap_vert:bb,meshmatcap_frag:Sb,meshnormal_vert:Mb,meshnormal_frag:wb,meshphong_vert:Tb,meshphong_frag:Eb,meshphysical_vert:Ab,meshphysical_frag:Rb,meshtoon_vert:Cb,meshtoon_frag:Pb,points_vert:Ib,points_frag:Lb,shadow_vert:Nb,shadow_frag:Db,sprite_vert:Ob,sprite_frag:Ub},Mo=class extends Pn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new to(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Et(5,5,5),r=new kt({name:"CubemapFromEquirect",uniforms:Ds(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:un,blending:Ps});r.uniforms.tEquirect.value=t;let o=new $e(s,r),a=t.minFilter;return t.minFilter===Ls&&(t.minFilter=hn),new ur(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}},nc=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new ur(1,10,null),this._boxMesh=new $e(new Et(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let i;return e.mapping===Vi||e.mapping===us?(this._cubemapMaterial===null&&(this._cubemapMaterial=g0(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=m0(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(t,0,i),t}render(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=g0(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=m0(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function ic(n,e,t){return new Mo(n,{minFilter:Ls,generateMipmaps:e,type:oi,colorSpace:Hr,depthBuffer:t})}function gr(n,e,t){return new kt({name:n,uniforms:e,vertexShader:Ke.cube_vert,fragmentShader:t,side:un,blending:Ps,depthTest:!1,depthWrite:!1})}function m0(n){return gr(n+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function g0(n){return gr(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Fb=256,_0=256,Bb=512,ku=class{constructor(e){this._cubeMapGenerator=new nc(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,i=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(Ql(6/r),16),Fb),a=Math.min(2*o,_0),l=2/a,c=2/o,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==o&&(i.dispose(),i=null),i===null&&(i=ic(o,!1,!1),i.texture.minFilter=hn);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=kb());let u=this._blurMaterial.uniforms;return u.envMap.value=d.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(d.width/a),u.sourceSize.value=a,u.radius.value=o>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===Vi||e.mapping===us?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Ql(s),_0),Bb);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=ic(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function kb(){return gr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var xe={common:{diffuse:{value:new we(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ze}},envmap:{envMap:{value:null},envMapRotation:{value:new ze},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ze},normalScale:{value:new Ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new we(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new we(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0},uvTransform:{value:new ze}},sprite:{diffuse:{value:new we(16777215)},opacity:{value:1},center:{value:new Ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}}},Ei={basic:{uniforms:an([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:Ke.meshbasic_vert,fragmentShader:Ke.meshbasic_frag},lambert:{uniforms:an([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new we(0)},envMapIntensity:{value:1}}]),vertexShader:Ke.meshlambert_vert,fragmentShader:Ke.meshlambert_frag},phong:{uniforms:an([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new we(0)},specular:{value:new we(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ke.meshphong_vert,fragmentShader:Ke.meshphong_frag},standard:{uniforms:an([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new we(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag},toon:{uniforms:an([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new we(0)}}]),vertexShader:Ke.meshtoon_vert,fragmentShader:Ke.meshtoon_frag},matcap:{uniforms:an([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:Ke.meshmatcap_vert,fragmentShader:Ke.meshmatcap_frag},points:{uniforms:an([xe.points,xe.fog]),vertexShader:Ke.points_vert,fragmentShader:Ke.points_frag},dashed:{uniforms:an([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ke.linedashed_vert,fragmentShader:Ke.linedashed_frag},depth:{uniforms:an([xe.common,xe.displacementmap]),vertexShader:Ke.depth_vert,fragmentShader:Ke.depth_frag},normal:{uniforms:an([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:Ke.meshnormal_vert,fragmentShader:Ke.meshnormal_frag},sprite:{uniforms:an([xe.sprite,xe.fog]),vertexShader:Ke.sprite_vert,fragmentShader:Ke.sprite_frag},background:{uniforms:{uvTransform:{value:new ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ke.background_vert,fragmentShader:Ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ze}},vertexShader:Ke.backgroundCube_vert,fragmentShader:Ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ke.cube_vert,fragmentShader:Ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ke.equirect_vert,fragmentShader:Ke.equirect_frag},distance:{uniforms:an([xe.common,xe.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ke.distance_vert,fragmentShader:Ke.distance_frag},shadow:{uniforms:an([xe.lights,xe.fog,{color:{value:new we(0)},opacity:{value:1}}]),vertexShader:Ke.shadow_vert,fragmentShader:Ke.shadow_frag}};Ei.physical={uniforms:an([Ei.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ze},clearcoatNormalScale:{value:new Ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ze},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ze},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ze},sheen:{value:0},sheenColor:{value:new we(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ze},transmissionSamplerSize:{value:new Ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ze},attenuationDistance:{value:0},attenuationColor:{value:new we(0)},specularColor:{value:new we(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ze},anisotropyVector:{value:new Ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ze}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag};var ec={r:0,b:0,g:0},zb=new nt,F0=new ze;F0.set(-1,0,0,0,1,0,0,0,1);function Gb(n,e,t,i,s,r){let o=new we(0),a=s===!0?0:1,l,c,h=null,d=0,u=null,g=new WeakMap,x=null;function v(A){let E=A.isScene===!0?A.background:null;if(E&&E.isTexture){let y=E.mapping;(y===Vi||y===us||y===uo||y===fo)&&A.backgroundBlurriness>0&&E.isPMREMTexture===!1?E=_(A):E=e.get(E)}return E}function _(A){let E=A.background,y=g.get(A);y===void 0&&(y={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){y.texture.removeEventListener("dispose",y.onTextureDispose),y.texture=null,y.renderTarget.dispose(),y.renderTarget=null}},g.set(A,y));let M=A.backgroundBlurriness;if(y.texture!==E||y.version!==E.pmremVersion||y.blurriness!==M){let I=E.image;if(!(I&&(E.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;x===null&&(x=new ku(n)),y.renderTarget=x.fromTexture(E,M,y.renderTarget),y.texture!==E&&(y.texture!==null&&y.texture.removeEventListener("dispose",y.onTextureDispose),E.addEventListener("dispose",y.onTextureDispose),y.texture=E),y.version=E.pmremVersion,y.blurriness=M}return y.renderTarget.texture}function f(A){let E=!1,y=v(A);y===null?R(o,a):y&&y.isColor&&(R(y,1),E=!0);let M=n.xr.getEnvironmentBlendMode();M==="additive"?t.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function b(A,E){let y=v(E);y&&y.isCubeTexture?(c===void 0&&(c=new $e(new Et(1,1,1),new kt({name:"BackgroundCubeMaterial",uniforms:Ds(Ei.backgroundCube.uniforms),vertexShader:Ei.backgroundCube.vertexShader,fragmentShader:Ei.backgroundCube.fragmentShader,side:un,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(M,I,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(zb.makeRotationFromEuler(E.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(F0),c.material.toneMapped=et.getTransfer(y.colorSpace)!==ct,(h!==y||d!==y.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,h=y,d=y.version,u=n.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new $e(new Yn(2,2),new kt({name:"BackgroundMaterial",uniforms:Ds(Ei.background.uniforms),vertexShader:Ei.background.vertexShader,fragmentShader:Ei.background.fragmentShader,side:Si,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=et.getTransfer(y.colorSpace)!==ct,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||d!==y.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,h=y,d=y.version,u=n.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function R(A,E){A.getRGB(ec,Ru(n)),t.buffers.color.setClear(ec.r,ec.g,ec.b,E,r)}function T(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),g=new WeakMap,x!==null&&(x.dispose(),x=null)}return{getClearColor:function(){return o},setClearColor:function(A,E=1){o.set(A),a=E,R(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(A){a=A,R(o,a)},render:f,addToRenderList:b,dispose:T}}function Vb(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=u(null),r=s,o=!1;function a(U,k,O,z,W){let $=!1,Y=d(U,z,O,k);r!==Y&&(r=Y,c(r.object)),$=g(U,z,O,W),$&&x(U,z,O,W),W!==null&&e.update(W,n.ELEMENT_ARRAY_BUFFER),($||o)&&(o=!1,T(U,k,O,z),W!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function l(){return n.createVertexArray()}function c(U){return n.bindVertexArray(U)}function h(U){return n.deleteVertexArray(U)}function d(U,k,O,z){let W=z.wireframe===!0,$=i[k.id];$===void 0&&($={},i[k.id]=$);let Y=U.isInstancedMesh===!0?U.id:0,te=$[Y];te===void 0&&(te={},$[Y]=te);let q=te[O.id];q===void 0&&(q={},te[O.id]=q);let ne=q[W];return ne===void 0&&(ne=u(l()),q[W]=ne),ne}function u(U){let k=[],O=[],z=[];for(let W=0;W<t;W++)k[W]=0,O[W]=0,z[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:O,attributeDivisors:z,object:U,attributes:{},index:null}}function g(U,k,O,z){let W=r.attributes,$=k.attributes,Y=0,te=O.getAttributes();for(let q in te)if(te[q].location>=0){let Me=W[q],Te=$[q];if(Te===void 0&&(q==="instanceMatrix"&&U.instanceMatrix&&(Te=U.instanceMatrix),q==="instanceColor"&&U.instanceColor&&(Te=U.instanceColor)),Me===void 0||Me.attribute!==Te||Te&&Me.data!==Te.data)return!0;Y++}return r.attributesNum!==Y||r.index!==z}function x(U,k,O,z){let W={},$=k.attributes,Y=0,te=O.getAttributes();for(let q in te)if(te[q].location>=0){let Me=$[q];Me===void 0&&(q==="instanceMatrix"&&U.instanceMatrix&&(Me=U.instanceMatrix),q==="instanceColor"&&U.instanceColor&&(Me=U.instanceColor));let Te={};Te.attribute=Me,Me&&Me.data&&(Te.data=Me.data),W[q]=Te,Y++}r.attributes=W,r.attributesNum=Y,r.index=z}function v(){let U=r.newAttributes;for(let k=0,O=U.length;k<O;k++)U[k]=0}function _(U){f(U,0)}function f(U,k){let O=r.newAttributes,z=r.enabledAttributes,W=r.attributeDivisors;O[U]=1,z[U]===0&&(n.enableVertexAttribArray(U),z[U]=1),W[U]!==k&&(n.vertexAttribDivisor(U,k),W[U]=k)}function b(){let U=r.newAttributes,k=r.enabledAttributes;for(let O=0,z=k.length;O<z;O++)k[O]!==U[O]&&(n.disableVertexAttribArray(O),k[O]=0)}function R(U,k,O,z,W,$,Y){Y===!0?n.vertexAttribIPointer(U,k,O,W,$):n.vertexAttribPointer(U,k,O,z,W,$)}function T(U,k,O,z){v();let W=z.attributes,$=O.getAttributes(),Y=k.defaultAttributeValues;for(let te in $){let q=$[te];if(q.location>=0){let ne=W[te];if(ne===void 0&&(te==="instanceMatrix"&&U.instanceMatrix&&(ne=U.instanceMatrix),te==="instanceColor"&&U.instanceColor&&(ne=U.instanceColor)),ne!==void 0){let Me=ne.normalized,Te=ne.itemSize,Je=e.get(ne);if(Je===void 0)continue;let j=Je.buffer,ye=Je.type,Ae=Je.bytesPerElement,Ne=ye===n.INT||ye===n.UNSIGNED_INT||ne.gpuType===ml;if(ne.isInterleavedBufferAttribute){let ve=ne.data,He=ve.isInterleavedBuffer===!0?ve.stride:ve.itemSize,Ot=ne.offset;if(ve.isInstancedInterleavedBuffer||ve.isInstancedBufferAttribute){for(let Oe=0;Oe<q.locationSize;Oe++)f(q.location+Oe,ve.meshPerAttribute);U.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ve.meshPerAttribute*ve.count)}else for(let Oe=0;Oe<q.locationSize;Oe++)_(q.location+Oe);n.bindBuffer(n.ARRAY_BUFFER,j);for(let Oe=0;Oe<q.locationSize;Oe++)R(q.location+Oe,Te/q.locationSize,ye,Me,He*Ae,(Ot+Te/q.locationSize*Oe)*Ae,Ne)}else{if(ne.isInstancedBufferAttribute){for(let ve=0;ve<q.locationSize;ve++)f(q.location+ve,ne.meshPerAttribute);U.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ne.meshPerAttribute*ne.count)}else for(let ve=0;ve<q.locationSize;ve++)_(q.location+ve);n.bindBuffer(n.ARRAY_BUFFER,j);for(let ve=0;ve<q.locationSize;ve++)R(q.location+ve,Te/q.locationSize,ye,Me,Te*Ae,Te/q.locationSize*ve*Ae,Ne)}}else if(Y!==void 0){let Me=Y[te];if(Me!==void 0)switch(Me.length){case 2:n.vertexAttrib2fv(q.location,Me);break;case 3:n.vertexAttrib3fv(q.location,Me);break;case 4:n.vertexAttrib4fv(q.location,Me);break;default:n.vertexAttrib1fv(q.location,Me)}}}}b()}function A(){I();for(let U in i){let k=i[U];for(let O in k){let z=k[O];for(let W in z){let $=z[W];for(let Y in $)h($[Y].object),delete $[Y];delete z[W]}}delete i[U]}}function E(U){if(i[U.id]===void 0)return;let k=i[U.id];for(let O in k){let z=k[O];for(let W in z){let $=z[W];for(let Y in $)h($[Y].object),delete $[Y];delete z[W]}}delete i[U.id]}function y(U){for(let k in i){let O=i[k];for(let z in O){let W=O[z];if(W[U.id]===void 0)continue;let $=W[U.id];for(let Y in $)h($[Y].object),delete $[Y];delete W[U.id]}}}function M(U){for(let k in i){let O=i[k],z=U.isInstancedMesh===!0?U.id:0,W=O[z];if(W!==void 0){for(let $ in W){let Y=W[$];for(let te in Y)h(Y[te].object),delete Y[te];delete W[$]}delete O[z],Object.keys(O).length===0&&delete i[k]}}}function I(){P(),o=!0,r!==s&&(r=s,c(r.object))}function P(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:P,dispose:A,releaseStatesOfGeometry:E,releaseStatesOfObject:M,releaseStatesOfProgram:y,initAttributes:v,enableAttribute:_,disableUnusedAttributes:b}}function Hb(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let u=0;for(let g=0;g<h;g++)u+=c[g];t.update(u,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Wb(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let y=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(y){return!(y!==ai&&i.convert(y)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(y){let M=y===oi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(y!==yn&&y!==Ln&&!M&&i.convert(y)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(y){if(y==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(De("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&De("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&De("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let g=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),_=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),b=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),R=n.getParameter(n.MAX_VARYING_VECTORS),T=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),E=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:g,maxVertexTextures:x,maxTextureSize:v,maxCubemapSize:_,maxAttributes:f,maxVertexUniforms:b,maxVaryings:R,maxFragmentUniforms:T,maxSamples:A,samples:E}}function Xb(n){let e=this,t=null,i=0,s=!1,r=!1,o=new si,a=new ze,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let g=d.length!==0||u||i!==0||s;return s=u,i=d.length,g},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,g){let x=d.clippingPlanes,v=d.clipIntersection,_=d.clipShadows,f=n.get(d);if(!s||x===null||x.length===0||r&&!_)r?h(null):c();else{let b=r?0:i,R=b*4,T=f.clippingState||null;l.value=T,T=h(x,u,R,g);for(let A=0;A!==R;++A)T[A]=t[A];f.clippingState=T,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(d,u,g,x){let v=d!==null?d.length:0,_=null;if(v!==0){if(_=l.value,x!==!0||_===null){let f=g+v*4,b=u.matrixWorldInverse;a.getNormalMatrix(b),(_===null||_.length<f)&&(_=new Float32Array(f));for(let R=0,T=g;R!==v;++R,T+=4)o.copy(d[R]).applyMatrix4(b,a),o.normal.toArray(_,T),_[T+3]=o.constant}l.value=_,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,_}}var x0=256,Yb=3,qb=20,B0=256,k0=16,Kb=3,Zb=new B,Jb=new we,sc=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new nc(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=Zb}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,g=l.autoClearDepth,x=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(Jb));let _=new ur(i,s,h);return _.position.copy(a),_.update(l,e),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=g,l.autoClearStencil=x,e.background=v,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(x0,Ql(e))}_fromTexture(e,t){e.mapping===Vi||e.mapping===us?this._setSize(e.image.length===0?x0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=ic(e,!1,!1),i=Math.log2(e)-Yb;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=ic(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=$b(),this._integrationMaterial=jb());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/k0);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-Kb)r.roughness.value=a,this._cubeMapGenerator.render(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(B0*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._cubeMapGenerator.render(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Qb());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}};function $b(){return gr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${B0}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function jb(){return gr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:k0}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Qb(){return gr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${qb}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function eS(n){let e=new WeakMap,t=new WeakMap,i=null;function s(u,g=!1){return u==null?null:g?o(u):r(u)}function r(u){if(u&&u.isTexture){let g=u.mapping;if(g===uo||g===fo)if(e.has(u)){let x=e.get(u).texture;return a(x,u.mapping)}else{let x=u.image;if(x&&x.height>0){let v=new Mo(x.height);return v.fromEquirectangularTexture(n,u),e.set(u,v),u.addEventListener("dispose",c),a(v.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let g=u.mapping,x=g===uo||g===fo,v=g===Vi||g===us;if(x||v){let _=t.get(u),f=_!==void 0?_.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==f)return i===null&&(i=new sc(n)),_=x?i.fromEquirectangular(u,_):i.fromCubemap(u,_),_.texture.pmremVersion=u.pmremVersion,t.set(u,_),_.texture;if(_!==void 0)return _.texture;{let b=u.image;return x&&b&&b.height>0||v&&b&&l(b)?(i===null&&(i=new sc(n)),_=x?i.fromEquirectangular(u):i.fromCubemap(u),_.texture.pmremVersion=u.pmremVersion,t.set(u,_),u.addEventListener("dispose",h),_.texture):null}}}return u}function a(u,g){return g===uo?u.mapping=Vi:g===fo&&(u.mapping=us),u}function l(u){let g=0,x=6;for(let v=0;v<x;v++)u[v]!==void 0&&g++;return g===x}function c(u){let g=u.target;g.removeEventListener("dispose",c);let x=e.get(g);x!==void 0&&(e.delete(g),x.dispose())}function h(u){let g=u.target;g.removeEventListener("dispose",h);let x=t.get(g);x!==void 0&&(t.delete(g),x.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function tS(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&mi("WebGLRenderer: "+i+" extension not supported."),s}}}function nS(n,e,t,i){let s={},r=new WeakMap,o=new FinalizationRegistry(x=>delete s[x]);function a(x){l(x.target)}function l(x){x.index!==null&&e.remove(x.index);for(let _ in x.attributes)e.remove(x.attributes[_]);x.removeEventListener("dispose",a),delete s[x.id],o.unregister(x);let v=r.get(x);v&&(e.remove(v),r.delete(x)),i.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function c(x,v){return s[v.id]!==void 0||(v.addEventListener("dispose",a),s[v.id]=new WeakRef(v),o.register(v,v.id,v),t.memory.geometries++),v}function h(x){let v=x.attributes;for(let _ in v)e.update(v[_],n.ARRAY_BUFFER)}function d(x){let v=x.index,_=x.attributes.position,f=0;if(_===void 0)return;let b=v!==null?v.count:_.count-1,R=_.count>=65535?Jr:Zr,T=new R(Math.ceil(b/3)*6,1),A=T.array;if(v!==null){let y=v.array;f=v.version;for(let M=0,I=0;M<b;M+=3){let P=y[M+0],U=y[M+1],k=y[M+2];A[I++]=P,A[I++]=U,A[I++]=U,A[I++]=k,A[I++]=k,A[I++]=P}}else{f=_.version;for(let y=0,M=0;y<b;y+=3){let I=y+0,P=y+1,U=y+2;A[M++]=I,A[M++]=P,A[M++]=P,A[M++]=U,A[M++]=U,A[M++]=I}}T.version=f;let E=r.get(x);E&&e.remove(E),r.set(x,T)}function u(x){let v=r.get(x);if(v){let _=x.index;_!==null&&v.version<_.version&&d(x)}else d(x);return r.get(x)}function g(){for(let x in s){let v=s[x].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:u,dispose:g}}function iS(n,e,t){let i;function s(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,u){n.drawElements(i,u,r,d*o),t.update(u,i,1)}function c(d,u,g){g!==0&&(n.drawElementsInstanced(i,u,r,d*o,g),t.update(u,i,g))}function h(d,u,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,r,d,0,g);let v=0;for(let _=0;_<g;_++)v+=u[_];t.update(v,i,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function sS(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:Be("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function rS(n,e,t){let i=new WeakMap,s=new dt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,u=i.get(a);if(u===void 0||u.count!==d){let I=function(){y.dispose(),i.delete(a),a.removeEventListener("dispose",I)};u!==void 0&&u.texture.dispose();let g=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,_=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],b=a.morphAttributes.color||[],R=0;g===!0&&(R=1),x===!0&&(R=2),v===!0&&(R=3);let T=a.attributes.position.count*R,A=1;T>e.maxTextureSize&&(A=Math.ceil(T/e.maxTextureSize),T=e.maxTextureSize);let E=new Float32Array(T*A*4*d),y=new Yr(E,T,A,d);y.type=Ln,y.needsUpdate=!0;let M=R*4;for(let P=0;P<d;P++){let U=_[P],k=f[P],O=b[P],z=T*A*4*P;for(let W=0;W<U.count;W++){let $=W*M;g===!0&&(s.fromBufferAttribute(U,W),E[z+$+0]=s.x,E[z+$+1]=s.y,E[z+$+2]=s.z,E[z+$+3]=0),x===!0&&(s.fromBufferAttribute(k,W),E[z+$+4]=s.x,E[z+$+5]=s.y,E[z+$+6]=s.z,E[z+$+7]=0),v===!0&&(s.fromBufferAttribute(O,W),E[z+$+8]=s.x,E[z+$+9]=s.y,E[z+$+10]=s.z,E[z+$+11]=O.itemSize===4?s.w:1)}}u={count:d,texture:y,size:new Ve(T,A)},i.set(a,u),a.addEventListener("dispose",I)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let g=0;for(let v=0;v<c.length;v++)g+=c[v];let x=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(n,"morphTargetBaseInfluence",x),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:r}}function oS(n,e,t,i,s){let r=new WeakMap;function o(c){let h=s.render.frame,d=c.geometry,u=e.get(c,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let g=c.skeleton;r.get(g)!==h&&(g.update(),r.set(g,h))}return u}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var aS={[au]:"LINEAR_TONE_MAPPING",[lu]:"REINHARD_TONE_MAPPING",[cu]:"CINEON_TONE_MAPPING",[hu]:"ACES_FILMIC_TONE_MAPPING",[du]:"AGX_TONE_MAPPING",[fu]:"NEUTRAL_TONE_MAPPING",[uu]:"CUSTOM_TONE_MAPPING"};function lS(n,e,t,i,s,r){let o=new Pn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Bt;h.setAttribute("position",new st([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new st([0,2,0,0,2,0],2));let d=new Ja({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new $e(h,d),g=new As(-1,1,1,-1,0,1),x=null,v=null,_=!1,f,b=null,R=[],T=!1,A=performance.now();this.setSize=function(E,y){o.setSize(E,y),a!==null&&a.setSize(E,y),l!==null&&l.setSize(E,y);for(let M=0;M<R.length;M++){let I=R[M];I.setSize&&I.setSize(E,y)}},this.setEffects=function(E){R=E,T=R.length>0&&R[0].isRenderPass===!0;let y=o.width,M=o.height;R.length>0&&a===null&&(a=new Pn(y,M,{type:oi,depthBuffer:!1,stencilBuffer:!1}),l=new Pn(y,M,{type:oi,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&R.some(P=>P.needsDepthTexture===!0);I!==(o.depthTexture!==null)&&(I===!0&&c===null&&(c=new ki(y,M),r===!0&&(c.format=wi,c.type=Ns)),o.dispose(),o.depthTexture=I?c:null,o.resolveDepthBuffer=I,o.storeMultisampledDepthBuffer=I);for(let P=0;P<R.length;P++){let U=R[P];U.setSize&&U.setSize(y,M),I&&U.needsDepthTexture===!0&&U.setDepthTexture&&U.setDepthTexture(c)}},this.begin=function(E,y){if(_||E.toneMapping===Mi&&R.length===0)return!1;if(b=y,y!==null){let M=y.width,I=y.height;(o.width!==M||o.height!==I)&&this.setSize(M,I)}return T===!1&&E.setRenderTarget(o),f=E.toneMapping,E.toneMapping=Mi,!0},this.hasRenderPass=function(){return T},this.end=function(E){E.toneMapping=f,_=!0;let y=performance.now(),M=(y-A)/1e3;A=y;let I=o,P=a;for(let U=0;U<R.length;U++){let k=R[U];k.enabled!==!1&&(k.render(E,P,I,M),k.needsSwap!==!1&&(I=P,P=P===a?l:a))}if(x!==E.outputColorSpace||v!==E.toneMapping){x=E.outputColorSpace,v=E.toneMapping,d.defines={},et.getTransfer(x)===ct&&(d.defines.SRGB_TRANSFER="");let U=aS[v];U&&(d.defines[U]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=I.texture,E.setRenderTarget(b),E.render(u,g),b=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var z0=new xn,G0=new ki(1,1),V0=new no(1),H0=new Yr,W0=new Ha,X0=new to,y0=[],v0=[],b0=new Float32Array(16),S0=new Float32Array(9),M0=new Float32Array(4);function _r(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=y0[s];if(r===void 0&&(r=new Float32Array(s),y0[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function Yt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function qt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function oc(n,e){let t=v0[e];t===void 0&&(t=new Int32Array(e),v0[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function cS(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function hS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;n.uniform2fv(this.addr,e),qt(t,e)}}function uS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Yt(t,e))return;n.uniform3fv(this.addr,e),qt(t,e)}}function dS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;n.uniform4fv(this.addr,e),qt(t,e)}}function fS(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Yt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),qt(t,e)}else{if(Yt(t,i))return;M0.set(i),n.uniformMatrix2fv(this.addr,!1,M0),qt(t,i)}}function pS(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Yt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),qt(t,e)}else{if(Yt(t,i))return;S0.set(i),n.uniformMatrix3fv(this.addr,!1,S0),qt(t,i)}}function mS(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Yt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),qt(t,e)}else{if(Yt(t,i))return;b0.set(i),n.uniformMatrix4fv(this.addr,!1,b0),qt(t,i)}}function gS(n,e){let t=this.cache;e=Number(e),t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function _S(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;n.uniform2iv(this.addr,e),qt(t,e)}}function xS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Yt(t,e))return;n.uniform3iv(this.addr,e),qt(t,e)}}function yS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;n.uniform4iv(this.addr,e),qt(t,e)}}function vS(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function bS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;n.uniform2uiv(this.addr,e),qt(t,e)}}function SS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Yt(t,e))return;n.uniform3uiv(this.addr,e),qt(t,e)}}function MS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;n.uniform4uiv(this.addr,e),qt(t,e)}}function ac(n){return n.version===0&&(n.compareFunction=wu,n.needsUpdate=!0),n}function wS(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=ac(G0):r=z0,t.setTexture2D(e||r,s)}function TS(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||W0,s)}function ES(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=ac(V0):r=X0,t.setTextureCube(e||r,s)}function AS(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||H0,s)}function RS(n){switch(n){case 5126:return cS;case 35664:return hS;case 35665:return uS;case 35666:return dS;case 35674:return fS;case 35675:return pS;case 35676:return mS;case 5124:case 35670:return gS;case 35667:case 35671:return _S;case 35668:case 35672:return xS;case 35669:case 35673:return yS;case 5125:return vS;case 36294:return bS;case 36295:return SS;case 36296:return MS;case 35678:case 36198:case 36298:case 36306:case 35682:return wS;case 35679:case 36299:case 36307:return TS;case 35680:case 36300:case 36308:case 36293:return ES;case 36289:case 36303:case 36311:case 36292:return AS}}function CS(n,e){n.uniform1fv(this.addr,e)}function PS(n,e){let t=_r(e,this.size,2);n.uniform2fv(this.addr,t)}function IS(n,e){let t=_r(e,this.size,3);n.uniform3fv(this.addr,t)}function LS(n,e){let t=_r(e,this.size,4);n.uniform4fv(this.addr,t)}function NS(n,e){let t=_r(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function DS(n,e){let t=_r(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function OS(n,e){let t=_r(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function US(n,e){n.uniform1iv(this.addr,e)}function FS(n,e){n.uniform2iv(this.addr,e)}function BS(n,e){n.uniform3iv(this.addr,e)}function kS(n,e){n.uniform4iv(this.addr,e)}function zS(n,e){n.uniform1uiv(this.addr,e)}function GS(n,e){n.uniform2uiv(this.addr,e)}function VS(n,e){n.uniform3uiv(this.addr,e)}function HS(n,e){n.uniform4uiv(this.addr,e)}function WS(n,e,t){let i=this.cache,s=e.length,r=oc(t,s);Yt(i,r)||(n.uniform1iv(this.addr,r),qt(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=ac(G0):o=z0;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function XS(n,e,t){let i=this.cache,s=e.length,r=oc(t,s);Yt(i,r)||(n.uniform1iv(this.addr,r),qt(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||W0,r[o])}function YS(n,e,t){let i=this.cache,s=e.length,r=oc(t,s);Yt(i,r)||(n.uniform1iv(this.addr,r),qt(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=ac(V0):o=X0;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function qS(n,e,t){let i=this.cache,s=e.length,r=oc(t,s);Yt(i,r)||(n.uniform1iv(this.addr,r),qt(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||H0,r[o])}function KS(n){switch(n){case 5126:return CS;case 35664:return PS;case 35665:return IS;case 35666:return LS;case 35674:return NS;case 35675:return DS;case 35676:return OS;case 5124:case 35670:return US;case 35667:case 35671:return FS;case 35668:case 35672:return BS;case 35669:case 35673:return kS;case 5125:return zS;case 36294:return GS;case 36295:return VS;case 36296:return HS;case 35678:case 36198:case 36298:case 36306:case 35682:return WS;case 35679:case 36299:case 36307:return XS;case 35680:case 36300:case 36308:case 36293:return YS;case 36289:case 36303:case 36311:case 36292:return qS}}var zu=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=RS(t.type)}},Gu=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=KS(t.type)}},Vu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},Fu=/(\w+)(\])?(\[|\.)?/g;function w0(n,e){n.seq.push(e),n.map[e.id]=e}function ZS(n,e,t){let i=n.name,s=i.length;for(Fu.lastIndex=0;;){let r=Fu.exec(i),o=Fu.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){w0(t,c===void 0?new zu(a,n,e):new Gu(a,n,e));break}else{let d=t.map[a];d===void 0&&(d=new Vu(a),w0(t,d)),t=d}}}var mr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);ZS(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};function T0(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var JS=37297,$S=0;function jS(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}var E0=new ze;function QS(n){et._getMatrix(E0,et.workingColorSpace,n);let e=`mat3( ${E0.elements.map(t=>t.toFixed(4))} )`;switch(et.getTransfer(n)){case Wr:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return De("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function A0(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+jS(n.getShaderSource(e),a)}else return r}function eM(n,e){let t=QS(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var tM={[au]:"Linear",[lu]:"Reinhard",[cu]:"Cineon",[hu]:"ACESFilmic",[du]:"AgX",[fu]:"Neutral",[uu]:"Custom"};function nM(n,e){let t=tM[e];return t===void 0?(De("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var tc=new B;function iM(){et.getLuminanceCoefficients(tc);let n=tc.x.toFixed(4),e=tc.y.toFixed(4),t=tc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function sM(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(So).join(`
`)}function rM(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function oM(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function So(n){return n!==""}function R0(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function C0(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var aM=/^[ \t]*#include +<([\w\d./]+)>/gm;function Hu(n){return n.replace(aM,lM)}function lM(n,e){let t=Ke[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Hu(t)}var cM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function P0(n){return n.replace(cM,hM)}function hM(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function I0(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var uM={[Cs]:"SHADOWMAP_TYPE_PCF",[dr]:"SHADOWMAP_TYPE_VSM"};function dM(n){return uM[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var fM={[us]:"ENVMAP_MODE_REFRACTION"};function pM(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":fM[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var mM={[fl]:"ENVMAP_BLENDING_MULTIPLY",[Zm]:"ENVMAP_BLENDING_MIX",[Jm]:"ENVMAP_BLENDING_ADD"};function gM(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":mM[n.combine]||"ENVMAP_BLENDING_NONE"}function _M(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=dM(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=pM(t),d=gM(t),u=sM(t),g=rM(r),x=s.createProgram(),v,_,f=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(So).join(`
`),v.length>0&&(v+=`
`),_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(So).join(`
`),_.length>0&&(_+=`
`)):(v=[I0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(So).join(`
`),_=[I0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Mi?"#define TONE_MAPPING":"",t.toneMapping!==Mi?Ke.tonemapping_pars_fragment:"",t.toneMapping!==Mi?nM("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ke.colorspace_pars_fragment,eM("linearToOutputTexel",t.outputColorSpace),iM(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(So).join(`
`)),o=Hu(o),o=R0(o,t),o=C0(o,t),a=Hu(a),a=R0(a,t),a=C0(a,t),o=P0(o),a=P0(a),t.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,v=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,_=["#define varying in",t.glslVersion===Tu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Tu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+_);let b=f+v+o,R=f+_+a,T=T0(s,s.VERTEX_SHADER,b),A=T0(s,s.FRAGMENT_SHADER,R);s.attachShader(x,T),s.attachShader(x,A),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function E(P){if(n.debug.checkShaderErrors){let U=s.getProgramInfoLog(x)||"",k=s.getShaderInfoLog(T)||"",O=s.getShaderInfoLog(A)||"",z=U.trim(),W=k.trim(),$=O.trim(),Y=!0,te=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(Y=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,T,A);else{let q=A0(s,T,"vertex"),ne=A0(s,A,"fragment");Be("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+z+`
`+q+`
`+ne)}else z!==""?De("WebGLProgram: Program Info Log:",z):(W===""||$==="")&&(te=!1);te&&(P.diagnostics={runnable:Y,programLog:z,vertexShader:{log:W,prefix:v},fragmentShader:{log:$,prefix:_}})}s.deleteShader(T),s.deleteShader(A),y=new mr(s,x),M=oM(s,x)}let y;this.getUniforms=function(){return y===void 0&&E(this),y};let M;this.getAttributes=function(){return M===void 0&&E(this),M};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(x,JS)),I},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=$S++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=T,this.fragmentShader=A,this}var xM=0,Wu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Xu(e),t.set(e,i)),i}},Xu=class{constructor(e){this.id=xM++,this.code=e,this.usedTimes=0}};function yM(n){return n===ds||n===xo||n===yo}function vM(n,e,t,i,s,r){let o=new qr,a=new Wu,l=new Set,c=[],h=new Map,d=i.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(y){return l.add(y),y===0?"uv":`uv${y}`}function x(y,M,I,P,U,k){let O=P.fog,z=U.geometry,W=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?P.environment:null,$=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,Y=e.get(y.envMap||W,$),te=u[y.type],q=i.precision;y.precision!==null&&(q=i.getMaxPrecision(y.precision),q!==y.precision&&De("WebGLProgram.getParameters:",y.precision,"not supported, using",q,"instead."));let ne=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,Me=ne!==void 0?ne.length:0,Te=0;z.morphAttributes.position!==void 0&&(Te=1),z.morphAttributes.normal!==void 0&&(Te=2),z.morphAttributes.color!==void 0&&(Te=3);let Je,j,ye,Ae;if(te){let ge=Ei[te];Je=ge.vertexShader,j=ge.fragmentShader}else{Je=y.vertexShader,j=y.fragmentShader;let ge=a.getVertexShaderStage(y),Ye=a.getFragmentShaderStage(y);a.update(y,ge,Ye),ye=ge.id,Ae=Ye.id}let Ne=n.getRenderTarget(),ve=n.state.buffers.depth.getReversed(),He=U.isInstancedMesh===!0,Ot=U.isBatchedMesh===!0,Oe=!!y.map,ht=!!y.matcap,vt=!!Y,je=vt&&Y.isPMREMTexture===!0,jt=!!y.aoMap,Rt=!!y.lightMap,Fn=!!y.bumpMap&&y.wireframe===!1,bt=!!y.normalMap,Jn=!!y.displacementMap,Qt=!!y.emissiveMap,Tn=!!y.metalnessMap,Bn=!!y.roughnessMap,kn=y.anisotropy>0,F=y.clearcoat>0,zn=y.diffuseRoughness>0,St=y.dispersion>0,Mt=y.retroreflectivity>0,ce=y.iridescence>0,zt=y.sheen>0,Ue=y.transmission>0,Ge=kn&&!!y.anisotropyMap,C=F&&!!y.clearcoatMap,S=F&&!!y.clearcoatNormalMap,G=F&&!!y.clearcoatRoughnessMap,ie=zn&&!!y.diffuseRoughnessMap,ee=ce&&!!y.iridescenceMap,ae=ce&&!!y.iridescenceThicknessMap,he=zt&&!!y.sheenColorMap,Z=zt&&!!y.sheenRoughnessMap,J=!!y.specularMap,le=!!y.specularColorMap,Ee=!!y.specularIntensityMap,L=Ue&&!!y.transmissionMap,K=Ue&&!!y.thicknessMap,se=!!y.gradientMap,oe=!!y.alphaMap,pe=y.alphaTest>0,me=!!y.alphaHash,Fe=!!y.extensions,re=Mi;y.toneMapped&&(Ne===null||Ne.isXRRenderTarget===!0)&&(re=n.toneMapping);let Xe=je?Y.isCompressedCubeTexture?Y.image[0].mipmaps:Y.mipmaps:null,Ie={shaderID:te,shaderType:y.type,shaderName:y.name,vertexShader:Je,fragmentShader:j,defines:y.defines,customVertexShaderID:ye,customFragmentShaderID:Ae,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:q,batching:Ot,batchingColor:Ot&&U._colorsTexture!==null,instancing:He,instancingColor:He&&U.instanceColor!==null,instancingMorph:He&&U.morphTexture!==null,outputColorSpace:Ne===null?n.outputColorSpace:Ne.isXRRenderTarget===!0?Ne.texture.colorSpace:et.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:Oe,matcap:ht,envMap:vt,envMapMode:vt&&Y.mapping,envMapPMREM:je,envMapMaxLod:je?Xe.length-1:null,envMapSize:je?Xe[0].width:null,aoMap:jt,lightMap:Rt,bumpMap:Fn,normalMap:bt,displacementMap:Jn,emissiveMap:Qt,normalMapObjectSpace:bt&&y.normalMapType===Qm,normalMapTangentSpace:bt&&y.normalMapType===jl,packedNormalMap:bt&&y.normalMapType===jl&&yM(y.normalMap.format),metalnessMap:Tn,roughnessMap:Bn,anisotropy:kn,anisotropyMap:Ge,clearcoat:F,clearcoatMap:C,clearcoatNormalMap:S,clearcoatRoughnessMap:G,diffuseRoughness:zn,diffuseRoughnessMap:ie,dispersion:St,retroreflection:Mt,iridescence:ce,iridescenceMap:ee,iridescenceThicknessMap:ae,sheen:zt,sheenColorMap:he,sheenRoughnessMap:Z,specularMap:J,specularColorMap:le,specularIntensityMap:Ee,transmission:Ue,transmissionMap:L,thicknessMap:K,gradientMap:se,opaque:y.transparent===!1&&y.blending===fr&&y.alphaToCoverage===!1,alphaMap:oe,alphaTest:pe,alphaHash:me,combine:y.combine,mapUv:Oe&&g(y.map.channel),aoMapUv:jt&&g(y.aoMap.channel),lightMapUv:Rt&&g(y.lightMap.channel),bumpMapUv:Fn&&g(y.bumpMap.channel),normalMapUv:bt&&g(y.normalMap.channel),displacementMapUv:Jn&&g(y.displacementMap.channel),emissiveMapUv:Qt&&g(y.emissiveMap.channel),metalnessMapUv:Tn&&g(y.metalnessMap.channel),roughnessMapUv:Bn&&g(y.roughnessMap.channel),anisotropyMapUv:Ge&&g(y.anisotropyMap.channel),clearcoatMapUv:C&&g(y.clearcoatMap.channel),clearcoatNormalMapUv:S&&g(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&g(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ie&&g(y.diffuseRoughnessMap.channel),iridescenceMapUv:ee&&g(y.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&g(y.iridescenceThicknessMap.channel),sheenColorMapUv:he&&g(y.sheenColorMap.channel),sheenRoughnessMapUv:Z&&g(y.sheenRoughnessMap.channel),specularMapUv:J&&g(y.specularMap.channel),specularColorMapUv:le&&g(y.specularColorMap.channel),specularIntensityMapUv:Ee&&g(y.specularIntensityMap.channel),transmissionMapUv:L&&g(y.transmissionMap.channel),thicknessMapUv:K&&g(y.thicknessMap.channel),alphaMapUv:oe&&g(y.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(bt||kn),vertexNormals:!!z.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!z.attributes.uv&&(Oe||oe),fog:!!O,useFog:y.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||z.attributes.normal===void 0&&bt===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ve,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:z.attributes.position!==void 0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:Me,morphTextureStride:Te,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbeGrids:k.filter(ge=>ge.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&I.length>0,shadowMapType:n.shadowMap.type,toneMapping:re,decodeVideoTexture:Oe&&y.map.isVideoTexture===!0&&et.getTransfer(y.map.colorSpace)===ct,decodeVideoTextureEmissive:Qt&&y.emissiveMap.isVideoTexture===!0&&et.getTransfer(y.emissiveMap.colorSpace)===ct,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Xt,flipSided:y.side===un,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Fe&&y.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Fe&&y.extensions.multiDraw===!0||Ot)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Ie.vertexUv1s=l.has(1),Ie.vertexUv2s=l.has(2),Ie.vertexUv3s=l.has(3),l.clear(),Ie}function v(y){let M=[];if(y.shaderID?M.push(y.shaderID):(M.push(y.customVertexShaderID),M.push(y.customFragmentShaderID)),y.defines!==void 0)for(let I in y.defines)M.push(I),M.push(y.defines[I]);return y.isRawShaderMaterial===!1&&(_(M,y),f(M,y)),M.push(y.customProgramCacheKey),M.join()}function _(y,M){y.push(M.precision),y.push(M.outputColorSpace),y.push(M.envMapMode),y.push(M.envMapPMREM),y.push(M.envMapMaxLod),y.push(M.envMapSize),y.push(M.mapUv),y.push(M.alphaMapUv),y.push(M.lightMapUv),y.push(M.aoMapUv),y.push(M.bumpMapUv),y.push(M.normalMapUv),y.push(M.displacementMapUv),y.push(M.emissiveMapUv),y.push(M.metalnessMapUv),y.push(M.roughnessMapUv),y.push(M.anisotropyMapUv),y.push(M.clearcoatMapUv),y.push(M.clearcoatNormalMapUv),y.push(M.clearcoatRoughnessMapUv),y.push(M.diffuseRoughnessMapUv),y.push(M.iridescenceMapUv),y.push(M.iridescenceThicknessMapUv),y.push(M.sheenColorMapUv),y.push(M.sheenRoughnessMapUv),y.push(M.specularMapUv),y.push(M.specularColorMapUv),y.push(M.specularIntensityMapUv),y.push(M.transmissionMapUv),y.push(M.thicknessMapUv),y.push(M.combine),y.push(M.fogExp2),y.push(M.sizeAttenuation),y.push(M.morphTargetsCount),y.push(M.numSunLights),y.push(M.numDirLights),y.push(M.numPointLights),y.push(M.numSpotLights),y.push(M.numSpotLightMaps),y.push(M.numHemiLights),y.push(M.numRectAreaLights),y.push(M.numSunLightShadows),y.push(M.numDirLightShadows),y.push(M.numPointLightShadows),y.push(M.numSpotLightShadows),y.push(M.numSpotLightShadowsWithMaps),y.push(M.numLightProbeGrids),y.push(M.shadowMapType),y.push(M.toneMapping),y.push(M.numClippingPlanes),y.push(M.numClipIntersection),y.push(M.depthPacking)}function f(y,M){o.disableAll(),M.instancing&&o.enable(0),M.instancingColor&&o.enable(1),M.instancingMorph&&o.enable(2),M.matcap&&o.enable(3),M.envMap&&o.enable(4),M.normalMapObjectSpace&&o.enable(5),M.normalMapTangentSpace&&o.enable(6),M.clearcoat&&o.enable(7),M.iridescence&&o.enable(8),M.alphaTest&&o.enable(9),M.vertexColors&&o.enable(10),M.vertexAlphas&&o.enable(11),M.vertexUv1s&&o.enable(12),M.vertexUv2s&&o.enable(13),M.vertexUv3s&&o.enable(14),M.vertexTangents&&o.enable(15),M.anisotropy&&o.enable(16),M.alphaHash&&o.enable(17),M.batching&&o.enable(18),M.dispersion&&o.enable(19),M.retroreflection&&o.enable(24),M.diffuseRoughness&&o.enable(25),M.batchingColor&&o.enable(20),M.gradientMap&&o.enable(21),M.packedNormalMap&&o.enable(22),M.vertexNormals&&o.enable(23),y.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),M.numLightProbeGrids>0&&o.enable(22),M.hasPositionAttribute&&o.enable(23),y.push(o.mask)}function b(y){let M=u[y.type],I;if(M){let P=Ei[M];I=d0.clone(P.uniforms)}else I=y.uniforms;return I}function R(y,M){let I=h.get(M);return I!==void 0?++I.usedTimes:(I=new _M(n,M,y,s),c.push(I),h.set(M,I)),I}function T(y){if(--y.usedTimes===0){let M=c.indexOf(y);c[M]=c[c.length-1],c.pop(),h.delete(y.cacheKey),y.destroy()}}function A(y){a.remove(y)}function E(){a.dispose()}return{getParameters:x,getProgramCacheKey:v,getUniforms:b,acquireProgram:R,releaseProgram:T,releaseShaderCache:A,programs:c,dispose:E}}function bM(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function SM(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function L0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function N0(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(u){let g=0;return u.isInstancedMesh&&(g+=2),u.isSkinnedMesh&&(g+=1),g}function a(u,g,x,v,_,f){let b=n[e];return b===void 0?(b={id:u.id,object:u,geometry:g,material:x,materialVariant:o(u),groupOrder:v,renderOrder:u.renderOrder,z:_,group:f},n[e]=b):(b.id=u.id,b.object=u,b.geometry=g,b.material=x,b.materialVariant=o(u),b.groupOrder=v,b.renderOrder=u.renderOrder,b.z=_,b.group=f),e++,b}function l(u,g,x,v,_,f,b){b.reversedDepth===!0&&(_=-_);let R=a(u,g,x,v,_,f);x.transmission>0?i.push(R):x.transparent===!0?s.push(R):t.push(R)}function c(u,g,x,v,_,f){let b=a(u,g,x,v,_,f);x.transmission>0?i.unshift(b):x.transparent===!0?s.unshift(b):t.unshift(b)}function h(u,g){t.length>1&&t.sort(u||SM),i.length>1&&i.sort(g||L0),s.length>1&&s.sort(g||L0)}function d(){for(let u=e,g=n.length;u<g;u++){let x=n[u];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function MM(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new N0,n.set(i,[o])):s>=r.length?(o=new N0,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function wM(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new B,color:new we};break;case"SpotLight":t={position:new B,direction:new B,color:new we,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new B,color:new we,distance:0,decay:0};break;case"HemisphereLight":t={direction:new B,skyColor:new we,groundColor:new we};break;case"RectAreaLight":t={color:new we,position:new B,halfWidth:new B,halfHeight:new B};break}return n[e.id]=t,t}}}function TM(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var EM=0;function AM(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function RM(n){let e=new wM,t=TM(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new B,r=new nt,o=new nt;function a(c){let h=0,d=0,u=0,g=0,x=0,v=0,_=0,f=0,b=0,R=0,T=0,A=0,E=0,y=0,M=0,I=0;c.sort(AM);for(let U=0,k=c.length;U<k;U++){let O=c[U],z=O.color,W=O.intensity,$=O.distance,Y=null;if(O.shadow&&O.shadow.map&&(O.shadow.map.texture.format===ds?Y=O.shadow.map.texture:Y=O.shadow.map.depthTexture||O.shadow.map.texture),O.isAmbientLight)h+=z.r*W,d+=z.g*W,u+=z.b*W;else if(O.isSunLight){let te=e.get(O);if(te.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let q=O.shadow,ne=t.get(O);ne.shadowIntensity=q.intensity,ne.shadowBias=q.bias,ne.shadowNormalBias=q.normalBias,ne.shadowRadius=q.radius,ne.shadowMapSize.copy(q.mapSize).multiply(q.getFrameExtents()),i.sunShadow[x]=ne,i.sunShadowMap[x]=Y;let Me=q.getViewportCount();for(let Te=0;Te<Me;Te++)i.sunShadowMatrix[v+Te]=q.getMatrix(Te),i.sunShadowCascade[v+Te]=q._cascadeData[Te];v+=Me,x++}i.sun[g]=te,g++}else if(O.isDirectionalLight){let te=e.get(O);if(te.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let q=O.shadow,ne=t.get(O);ne.shadowIntensity=q.intensity,ne.shadowBias=q.bias,ne.shadowNormalBias=q.normalBias,ne.shadowRadius=q.radius,ne.shadowMapSize=q.mapSize,i.directionalShadow[_]=ne,i.directionalShadowMap[_]=Y,i.directionalShadowMatrix[_]=O.shadow.matrix,A++}i.directional[_]=te,_++}else if(O.isSpotLight){let te=e.get(O);te.position.setFromMatrixPosition(O.matrixWorld),te.color.copy(z).multiplyScalar(W),te.distance=$,te.coneCos=Math.cos(O.angle),te.penumbraCos=Math.cos(O.angle*(1-O.penumbra)),te.decay=O.decay,i.spot[b]=te;let q=O.shadow;if(O.map&&(i.spotLightMap[M]=O.map,M++,q.updateMatrices(O),O.castShadow&&I++),i.spotLightMatrix[b]=q.matrix,O.castShadow){let ne=t.get(O);ne.shadowIntensity=q.intensity,ne.shadowBias=q.bias,ne.shadowNormalBias=q.normalBias,ne.shadowRadius=q.radius,ne.shadowMapSize=q.mapSize,i.spotShadow[b]=ne,i.spotShadowMap[b]=Y,y++}b++}else if(O.isRectAreaLight){let te=e.get(O);te.color.copy(z).multiplyScalar(W),te.halfWidth.set(O.width*.5,0,0),te.halfHeight.set(0,O.height*.5,0),i.rectArea[R]=te,R++}else if(O.isPointLight){let te=e.get(O);if(te.color.copy(O.color).multiplyScalar(O.intensity),te.distance=O.distance,te.decay=O.decay,O.castShadow){let q=O.shadow,ne=t.get(O);ne.shadowIntensity=q.intensity,ne.shadowBias=q.bias,ne.shadowNormalBias=q.normalBias,ne.shadowRadius=q.radius,ne.shadowMapSize=q.mapSize,ne.shadowCameraNear=q.camera.near,ne.shadowCameraFar=q.camera.far,i.pointShadow[f]=ne,i.pointShadowMap[f]=Y,i.pointShadowMatrix[f]=O.shadow.matrix,E++}i.point[f]=te,f++}else if(O.isHemisphereLight){let te=e.get(O);te.skyColor.copy(O.color).multiplyScalar(W),te.groundColor.copy(O.groundColor).multiplyScalar(W),i.hemi[T]=te,T++}}R>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=xe.LTC_FLOAT_1,i.rectAreaLTC2=xe.LTC_FLOAT_2):(i.rectAreaLTC1=xe.LTC_HALF_1,i.rectAreaLTC2=xe.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=u;let P=i.hash;(P.sunLength!==g||P.directionalLength!==_||P.pointLength!==f||P.spotLength!==b||P.rectAreaLength!==R||P.hemiLength!==T||P.numSunShadows!==x||P.numDirectionalShadows!==A||P.numPointShadows!==E||P.numSpotShadows!==y||P.numSpotMaps!==M)&&(i.sun.length=g,i.directional.length=_,i.spot.length=b,i.rectArea.length=R,i.point.length=f,i.hemi.length=T,i.sunShadow.length=x,i.sunShadowMap.length=x,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=E,i.pointShadowMap.length=E,i.pointShadowMatrix.length=E,i.spotShadow.length=y,i.spotShadowMap.length=y,i.spotLightMatrix.length=y+M-I,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=I,P.sunLength=g,P.directionalLength=_,P.pointLength=f,P.spotLength=b,P.rectAreaLength=R,P.hemiLength=T,P.numSunShadows=x,P.numDirectionalShadows=A,P.numPointShadows=E,P.numSpotShadows=y,P.numSpotMaps=M,i.version=EM++)}function l(c,h){let d=0,u=0,g=0,x=0,v=0,_=0,f=h.matrixWorldInverse;for(let b=0,R=c.length;b<R;b++){let T=c[b];if(T.isSunLight){let A=i.sun[d];A.direction.setFromMatrixPosition(T.matrixWorld),A.direction.transformDirection(f),d++}else if(T.isDirectionalLight){let A=i.directional[u];A.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(f),u++}else if(T.isSpotLight){let A=i.spot[x];A.position.setFromMatrixPosition(T.matrixWorld),A.position.applyMatrix4(f),A.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(f),x++}else if(T.isRectAreaLight){let A=i.rectArea[v];A.position.setFromMatrixPosition(T.matrixWorld),A.position.applyMatrix4(f),o.identity(),r.copy(T.matrixWorld),r.premultiply(f),o.extractRotation(r),A.halfWidth.set(T.width*.5,0,0),A.halfHeight.set(0,T.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),v++}else if(T.isPointLight){let A=i.point[g];A.position.setFromMatrixPosition(T.matrixWorld),A.position.applyMatrix4(f),g++}else if(T.isHemisphereLight){let A=i.hemi[_];A.direction.setFromMatrixPosition(T.matrixWorld),A.direction.transformDirection(f),_++}}}return{setup:a,setupView:l,state:i}}function D0(n){let e=new RM(n),t=[],i=[],s=[];function r(d){h.camera=d,t.length=0,i.length=0,s.length=0}function o(d){d.isLightProbeGrid?s.push(d):t.push(d)}function a(d){i.push(d)}function l(){e.setup(t),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){e.setupView(t,d)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function CM(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new D0(n),e.set(s,[a])):r>=o.length?(a=new D0(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var PM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,IM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,LM=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],NM=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],O0=new nt,bo=new B,Bu=new B;function DM(n,e,t){let i=new os,s=new Ve,r=new Ve,o=new dt,a=new $a,l=new ja,c={},h=t.maxTextureSize,d={[Si]:un,[un]:Si,[Xt]:Xt},u=new kt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ve},radius:{value:4}},vertexShader:PM,fragmentShader:IM}),g=u.clone();g.defines.HORIZONTAL_PASS=1;let x=new Bt;x.setAttribute("position",new Pt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new $e(x,u),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Cs;let f=this.type;this.render=function(E,y,M){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||E.length===0)return;this.type===Pm&&(De("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Cs);let I=n.getRenderTarget(),P=n.getActiveCubeFace(),U=n.getActiveMipmapLevel(),k=n.state;k.setBlending(Ps),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let O=f!==this.type;O&&y.traverse(function(z){z.material&&(Array.isArray(z.material)?z.material.forEach(W=>W.needsUpdate=!0):z.material.needsUpdate=!0)});for(let z=0,W=E.length;z<W;z++){let $=E[z],Y=$.shadow;if(Y===void 0){De("WebGLShadowMap:",$,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;s.copy(Y.mapSize);let te=Y.getFrameExtents();s.multiply(te),r.copy(Y.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/te.x),s.x=r.x*te.x,Y.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/te.y),s.y=r.y*te.y,Y.mapSize.y=r.y));let q=n.state.buffers.depth.getReversed();if(Y.camera._reversedDepth=q,Y.map===null||O===!0){if(Y.map!==null&&(Y.map.depthTexture!==null&&(Y.map.depthTexture.dispose(),Y.map.depthTexture=null),Y.map.dispose()),this.type===dr){if($.isPointLight){De("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}Y.map=new Pn(s.x,s.y,{format:ds,type:oi,minFilter:hn,magFilter:hn,generateMipmaps:!1}),Y.map.texture.name=$.name+".shadowMap",Y.map.depthTexture=new ki(s.x,s.y,Ln),Y.map.depthTexture.name=$.name+".shadowMapDepth",Y.map.depthTexture.format=gi,Y.map.depthTexture.compareFunction=null,Y.map.depthTexture.minFilter=Tt,Y.map.depthTexture.magFilter=Tt}else $.isPointLight?(Y.map=new Mo(s.x),Y.map.depthTexture=new no(s.x,ri)):(Y.map=new Pn(s.x,s.y),Y.map.depthTexture=new ki(s.x,s.y,ri)),Y.map.depthTexture.name=$.name+".shadowMap",Y.map.depthTexture.format=gi,this.type===Cs?(Y.map.depthTexture.compareFunction=q?Mu:Su,Y.map.depthTexture.minFilter=hn,Y.map.depthTexture.magFilter=hn):(Y.map.depthTexture.compareFunction=null,Y.map.depthTexture.minFilter=Tt,Y.map.depthTexture.magFilter=Tt);Y.camera.updateProjectionMatrix()}Y.map.isWebGLCubeRenderTarget!==!0&&(Y.map.width!==s.x||Y.map.height!==s.y)&&Y.map.setSize(s.x,s.y);let ne=Y.map.isWebGLCubeRenderTarget?6:Y.getViewportCount();$.isPointLight!==!0&&Y.updateMatrices($,M);let Me=Y.camera.layers.mask&4294967294?Y.camera.layers:M.layers;for(let Te=0;Te<ne;Te++){let Je=Y.getCamera(Te);if($.isPointLight){let j=Y.camera,ye=Y.matrix,Ae=$.distance||j.far;Ae!==j.far&&(j.far=Ae,j.updateProjectionMatrix()),bo.setFromMatrixPosition($.matrixWorld),j.position.copy(bo),Bu.copy(j.position),Bu.add(LM[Te]),j.up.copy(NM[Te]),j.lookAt(Bu),j.updateMatrixWorld(),ye.makeTranslation(-bo.x,-bo.y,-bo.z),O0.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),Y._frustum.setFromProjectionMatrix(O0,j.coordinateSystem,j.reversedDepth)}if(Y.map.isWebGLCubeRenderTarget)n.setRenderTarget(Y.map,Te),n.clear();else{Te===0&&(n.setRenderTarget(Y.map),n.clear());let j=Y.getViewport(Te);o.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),k.viewport(o)}i=Y.getFrustum(Te),T(y,M,Je,$,Me,this.type)}Y.isPointLightShadow!==!0&&this.type===dr&&b(Y,M),Y.needsUpdate=!1}f=this.type,_.needsUpdate=!1,n.setRenderTarget(I,P,U)};function b(E,y){let M=e.update(v);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,g.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,g.needsUpdate=!0),E.mapPass===null?E.mapPass=new Pn(s.x,s.y,{format:ds,type:oi}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),u.uniforms.shadow_pass.value=E.map.depthTexture,u.uniforms.resolution.value.set(E.map.width,E.map.height),u.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(y,null,M,u,v,null),g.uniforms.shadow_pass.value=E.mapPass.texture,g.uniforms.resolution.value.set(E.map.width,E.map.height),g.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(y,null,M,g,v,null)}function R(E,y,M,I){let P=null,U=M.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(U!==void 0)P=U;else if(P=M.isPointLight===!0?l:a,n.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let k=P.uuid,O=y.uuid,z=c[k];z===void 0&&(z={},c[k]=z);let W=z[O];W===void 0&&(W=P.clone(),z[O]=W,y.addEventListener("dispose",A)),P=W}if(P.visible=y.visible,P.wireframe=y.wireframe,I===dr?P.side=y.shadowSide!==null?y.shadowSide:y.side:P.side=y.shadowSide!==null?y.shadowSide:d[y.side],P.alphaMap=y.alphaMap,P.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,P.map=y.map,P.clipShadows=y.clipShadows,P.clippingPlanes=y.clippingPlanes,P.clipIntersection=y.clipIntersection,P.displacementMap=y.displacementMap,P.displacementScale=y.displacementScale,P.displacementBias=y.displacementBias,P.wireframeLinewidth=y.wireframeLinewidth,P.linewidth=y.linewidth,M.isPointLight===!0&&P.isMeshDistanceMaterial===!0){let k=n.properties.get(P);k.light=M}return P}function T(E,y,M,I,P,U){if(E.visible===!1)return;if(E.layers.test(P)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&U===dr)&&(!E.frustumCulled||E.intersectsFrustum(i))){E.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,E.matrixWorld);let z=e.update(E),W=E.material;if(Array.isArray(W)){let $=z.groups;for(let Y=0,te=$.length;Y<te;Y++){let q=$[Y],ne=W[q.materialIndex];if(ne&&ne.visible){let Me=R(E,ne,I,U);E.onBeforeShadow(n,E,y,M,z,Me,q),n.renderBufferDirect(M,null,z,Me,E,q),E.onAfterShadow(n,E,y,M,z,Me,q)}}}else if(W.visible){let $=R(E,W,I,U);E.onBeforeShadow(n,E,y,M,z,$,null),n.renderBufferDirect(M,null,z,$,E,null),E.onAfterShadow(n,E,y,M,z,$,null)}}let O=E.children;for(let z=0,W=O.length;z<W;z++)T(O[z],y,M,I,P,U)}function A(E){E.target.removeEventListener("dispose",A);for(let M in c){let I=c[M],P=E.target.uuid;P in I&&(I[P].dispose(),delete I[P])}}}function OM(n,e){function t(){let L=!1,K=new dt,se=null,oe=new dt(0,0,0,0);return{setMask:function(pe){se!==pe&&!L&&(n.colorMask(pe,pe,pe,pe),se=pe)},setLocked:function(pe){L=pe},setClear:function(pe,me,Fe,re,Xe){Xe===!0&&(pe*=re,me*=re,Fe*=re),K.set(pe,me,Fe,re),oe.equals(K)===!1&&(n.clearColor(pe,me,Fe,re),oe.copy(K))},reset:function(){L=!1,se=null,oe.set(-1,0,0,0)}}}function i(){let L=!1,K=!1,se=null,oe=null,pe=null;return{setReversed:function(me){if(K!==me){let Fe=e.get("EXT_clip_control");me?Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.ZERO_TO_ONE_EXT):Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.NEGATIVE_ONE_TO_ONE_EXT),K=me;let re=pe;pe=null,this.setClear(re)}},getReversed:function(){return K},setTest:function(me){me?ve(n.DEPTH_TEST):He(n.DEPTH_TEST)},setMask:function(me){se!==me&&!L&&(n.depthMask(me),se=me)},setFunc:function(me){if(K&&(me=h0[me]),oe!==me){switch(me){case Pa:n.depthFunc(n.NEVER);break;case Ia:n.depthFunc(n.ALWAYS);break;case La:n.depthFunc(n.LESS);break;case sr:n.depthFunc(n.LEQUAL);break;case Na:n.depthFunc(n.EQUAL);break;case Da:n.depthFunc(n.GEQUAL);break;case Oa:n.depthFunc(n.GREATER);break;case Ua:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}oe=me}},setLocked:function(me){L=me},setClear:function(me){pe!==me&&(pe=me,K&&(me=1-me),n.clearDepth(me))},reset:function(){L=!1,se=null,oe=null,pe=null,K=!1}}}function s(){let L=!1,K=null,se=null,oe=null,pe=null,me=null,Fe=null,re=null,Xe=null;return{setTest:function(Ie){L||(Ie?ve(n.STENCIL_TEST):He(n.STENCIL_TEST))},setMask:function(Ie){K!==Ie&&!L&&(n.stencilMask(Ie),K=Ie)},setFunc:function(Ie,ge,Ye){(se!==Ie||oe!==ge||pe!==Ye)&&(n.stencilFunc(Ie,ge,Ye),se=Ie,oe=ge,pe=Ye)},setOp:function(Ie,ge,Ye){(me!==Ie||Fe!==ge||re!==Ye)&&(n.stencilOp(Ie,ge,Ye),me=Ie,Fe=ge,re=Ye)},setLocked:function(Ie){L=Ie},setClear:function(Ie){Xe!==Ie&&(n.clearStencil(Ie),Xe=Ie)},reset:function(){L=!1,K=null,se=null,oe=null,pe=null,me=null,Fe=null,re=null,Xe=null}}}let r=new t,o=new i,a=new s,l={},c=new WeakMap,h={},d={},u={},g=new WeakMap,x=[],v=null,_=!1,f=null,b=null,R=null,T=null,A=null,E=null,y=null,M=new we(0,0,0),I=0,P=!1,U=null,k=null,O=null,z=null,W=null,$=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Y=!1,te=0,q=n.getParameter(n.VERSION);q.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(q)[1]),Y=te>=1):q.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),Y=te>=2);let ne=null,Me={},Te=n.getParameter(n.SCISSOR_BOX),Je=n.getParameter(n.VIEWPORT),j=new dt().fromArray(Te),ye=new dt().fromArray(Je);function Ae(L,K,se,oe){let pe=new Uint8Array(4),me=n.createTexture();n.bindTexture(L,me),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Fe=0;Fe<se;Fe++)L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY?n.texImage3D(K,0,n.RGBA,1,1,oe,0,n.RGBA,n.UNSIGNED_BYTE,pe):n.texImage2D(K+Fe,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,pe);return me}let Ne={};Ne[n.TEXTURE_2D]=Ae(n.TEXTURE_2D,n.TEXTURE_2D,1),Ne[n.TEXTURE_CUBE_MAP]=Ae(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ne[n.TEXTURE_2D_ARRAY]=Ae(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ne[n.TEXTURE_3D]=Ae(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ve(n.DEPTH_TEST),o.setFunc(sr),bt(!1),Jn(nu),ve(n.CULL_FACE),Rt(Ps);function ve(L){h[L]!==!0&&(n.enable(L),h[L]=!0)}function He(L){h[L]!==!1&&(n.disable(L),h[L]=!1)}function Ot(L,K){return L===n.FRAMEBUFFER?u[n.DRAW_FRAMEBUFFER]===K&&u[n.READ_FRAMEBUFFER]===K?!1:(n.bindFramebuffer(n.FRAMEBUFFER,K),u[n.DRAW_FRAMEBUFFER]=K,u[n.READ_FRAMEBUFFER]=K,!0):u[L]===K?!1:(n.bindFramebuffer(L,K),u[L]=K,!0)}function Oe(L){return L===n.FRAMEBUFFER&&(L=n.DRAW_FRAMEBUFFER),u[L]||null}function ht(L,K){let se=x,oe=!1;if(L){se=g.get(K),se===void 0&&(se=[],g.set(K,se));let pe=L.textures;if(se.length!==pe.length||se[0]!==n.COLOR_ATTACHMENT0){for(let me=0,Fe=pe.length;me<Fe;me++)se[me]=n.COLOR_ATTACHMENT0+me;se.length=pe.length,oe=!0}}else se[0]!==n.BACK&&(se[0]=n.BACK,oe=!0);oe&&n.drawBuffers(se)}function vt(L){return v!==L?(n.useProgram(L),v=L,!0):!1}let je={[Is]:n.FUNC_ADD,[Lm]:n.FUNC_SUBTRACT,[Nm]:n.FUNC_REVERSE_SUBTRACT};je[Dm]=n.MIN,je[Om]=n.MAX;let jt={[Um]:n.ZERO,[Fm]:n.ONE,[Bm]:n.SRC_COLOR,[ru]:n.SRC_ALPHA,[Wm]:n.SRC_ALPHA_SATURATE,[Vm]:n.DST_COLOR,[zm]:n.DST_ALPHA,[km]:n.ONE_MINUS_SRC_COLOR,[ou]:n.ONE_MINUS_SRC_ALPHA,[Hm]:n.ONE_MINUS_DST_COLOR,[Gm]:n.ONE_MINUS_DST_ALPHA,[Xm]:n.CONSTANT_COLOR,[Ym]:n.ONE_MINUS_CONSTANT_COLOR,[qm]:n.CONSTANT_ALPHA,[Km]:n.ONE_MINUS_CONSTANT_ALPHA};function Rt(L,K,se,oe,pe,me,Fe,re,Xe,Ie){if(L===Ps){_===!0&&(He(n.BLEND),_=!1);return}if(_===!1&&(ve(n.BLEND),_=!0),L!==Im){if(L!==f||Ie!==P){if((b!==Is||A!==Is)&&(n.blendEquation(n.FUNC_ADD),b=Is,A=Is),Ie)switch(L){case fr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Gi:n.blendFunc(n.ONE,n.ONE);break;case iu:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case su:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Be("WebGLState: Invalid blending: ",L);break}else switch(L){case fr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Gi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case iu:Be("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case su:Be("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Be("WebGLState: Invalid blending: ",L);break}R=null,T=null,E=null,y=null,M.set(0,0,0),I=0,f=L,P=Ie}return}pe=pe||K,me=me||se,Fe=Fe||oe,(K!==b||pe!==A)&&(n.blendEquationSeparate(je[K],je[pe]),b=K,A=pe),(se!==R||oe!==T||me!==E||Fe!==y)&&(n.blendFuncSeparate(jt[se],jt[oe],jt[me],jt[Fe]),R=se,T=oe,E=me,y=Fe),(re.equals(M)===!1||Xe!==I)&&(n.blendColor(re.r,re.g,re.b,Xe),M.copy(re),I=Xe),f=L,P=!1}function Fn(L,K){L.side===Xt?He(n.CULL_FACE):ve(n.CULL_FACE);let se=L.side===un;K&&(se=!se),bt(se),L.blending===fr&&L.transparent===!1?Rt(Ps):Rt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),o.setFunc(L.depthFunc),o.setTest(L.depthTest),o.setMask(L.depthWrite),r.setMask(L.colorWrite);let oe=L.stencilWrite;a.setTest(oe),oe&&(a.setMask(L.stencilWriteMask),a.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),a.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Tn(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?ve(n.SAMPLE_ALPHA_TO_COVERAGE):He(n.SAMPLE_ALPHA_TO_COVERAGE)}function bt(L){U!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),U=L)}function Jn(L){L!==Rm?(ve(n.CULL_FACE),L!==k&&(L===nu?n.cullFace(n.BACK):L===Cm?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):He(n.CULL_FACE),k=L}function Qt(L){L!==O&&(Y&&n.lineWidth(L),O=L)}function Tn(L,K,se){L?(ve(n.POLYGON_OFFSET_FILL),(z!==K||W!==se)&&(z=K,W=se,o.getReversed()&&(K=-K,se=-se),n.polygonOffset(K,se))):He(n.POLYGON_OFFSET_FILL)}function Bn(L){L?ve(n.SCISSOR_TEST):He(n.SCISSOR_TEST)}function kn(L){L===void 0&&(L=n.TEXTURE0+$-1),ne!==L&&(n.activeTexture(L),ne=L)}function F(L,K,se){se===void 0&&(ne===null?se=n.TEXTURE0+$-1:se=ne);let oe=Me[se];oe===void 0&&(oe={type:void 0,texture:void 0},Me[se]=oe),(oe.type!==L||oe.texture!==K)&&(ne!==se&&(n.activeTexture(se),ne=se),n.bindTexture(L,K||Ne[L]),oe.type=L,oe.texture=K)}function zn(){let L=Me[ne];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function St(){try{n.compressedTexImage2D(...arguments)}catch(L){Be("WebGLState:",L)}}function Mt(){try{n.compressedTexImage3D(...arguments)}catch(L){Be("WebGLState:",L)}}function ce(){try{n.texSubImage2D(...arguments)}catch(L){Be("WebGLState:",L)}}function zt(){try{n.texSubImage3D(...arguments)}catch(L){Be("WebGLState:",L)}}function Ue(){try{n.compressedTexSubImage2D(...arguments)}catch(L){Be("WebGLState:",L)}}function Ge(){try{n.compressedTexSubImage3D(...arguments)}catch(L){Be("WebGLState:",L)}}function C(){try{n.texStorage2D(...arguments)}catch(L){Be("WebGLState:",L)}}function S(){try{n.texStorage3D(...arguments)}catch(L){Be("WebGLState:",L)}}function G(){try{n.texImage2D(...arguments)}catch(L){Be("WebGLState:",L)}}function ie(){try{n.texImage3D(...arguments)}catch(L){Be("WebGLState:",L)}}function ee(L){return d[L]!==void 0?d[L]:n.getParameter(L)}function ae(L,K){d[L]!==K&&(n.pixelStorei(L,K),d[L]=K)}function he(L){j.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),j.copy(L))}function Z(L){ye.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),ye.copy(L))}function J(L,K){let se=c.get(K);se===void 0&&(se=new WeakMap,c.set(K,se));let oe=se.get(L);oe===void 0&&(oe=n.getUniformBlockIndex(K,L.name),n.uniformBlockBinding(K,oe,oe),se.set(L,oe))}function le(L,K,se){let pe=c.get(K).get(L);l[pe]!==se&&(n.bindBufferBase(n.UNIFORM_BUFFER,pe,se),l[pe]=se)}function Ee(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},d={},ne=null,Me={},u={},l={},g=new WeakMap,x=[],v=null,_=!1,f=null,b=null,R=null,T=null,A=null,E=null,y=null,M=new we(0,0,0),I=0,P=!1,U=null,k=null,O=null,z=null,W=null,j.set(0,0,n.canvas.width,n.canvas.height),ye.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ve,disable:He,bindFramebuffer:Ot,getBoundFramebuffer:Oe,drawBuffers:ht,useProgram:vt,setBlending:Rt,setMaterial:Fn,setFlipSided:bt,setCullFace:Jn,setLineWidth:Qt,setPolygonOffset:Tn,setScissorTest:Bn,activeTexture:kn,bindTexture:F,unbindTexture:zn,compressedTexImage2D:St,compressedTexImage3D:Mt,texImage2D:G,texImage3D:ie,pixelStorei:ae,getParameter:ee,updateUBOMapping:J,uniformBlockBinding:le,texStorage2D:C,texStorage3D:S,texSubImage2D:ce,texSubImage3D:zt,compressedTexSubImage2D:Ue,compressedTexSubImage3D:Ge,scissor:he,viewport:Z,reset:Ee}}function UM(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ve,h=new WeakMap,d=new Set,u,g=new WeakMap,x=new Set,v=new FinalizationRegistry(C=>x.delete(C)),_=!1;try{_=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(C,S){return _?new OffscreenCanvas(C,S):Xr("canvas")}function b(C,S,G){let ie=1,ee=Ge(C);if((ee.width>G||ee.height>G)&&(ie=G/Math.max(ee.width,ee.height)),ie<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let ae=Math.floor(ie*ee.width),he=Math.floor(ie*ee.height);u===void 0&&(u=f(ae,he));let Z=S?f(ae,he):u;return Z.width=ae,Z.height=he,Z.getContext("2d").drawImage(C,0,0,ae,he),De("WebGLRenderer: Texture has been resized from ("+ee.width+"x"+ee.height+") to ("+ae+"x"+he+")."),Z}else return"data"in C&&De("WebGLRenderer: Image in DataTexture is too big ("+ee.width+"x"+ee.height+")."),C;return C}function R(C){return C.type===Ln&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function T(C){n.generateMipmap(C)}function A(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function E(C,S,G,ie,ee,ae=!1){if(C!==null){if(n[C]!==void 0)return n[C];De("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let he;ie&&(he=e.get("EXT_texture_norm16"),he||De("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=S;if(S===n.RED&&(G===n.FLOAT&&(Z=n.R32F),G===n.HALF_FLOAT&&(Z=n.R16F),G===n.UNSIGNED_BYTE&&(Z=n.R8),G===n.UNSIGNED_SHORT&&he&&(Z=he.R16_EXT),G===n.SHORT&&he&&(Z=he.R16_SNORM_EXT)),S===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.R8UI),G===n.UNSIGNED_SHORT&&(Z=n.R16UI),G===n.UNSIGNED_INT&&(Z=n.R32UI),G===n.BYTE&&(Z=n.R8I),G===n.SHORT&&(Z=n.R16I),G===n.INT&&(Z=n.R32I)),S===n.RG&&(G===n.FLOAT&&(Z=n.RG32F),G===n.HALF_FLOAT&&(Z=n.RG16F),G===n.UNSIGNED_BYTE&&(Z=n.RG8),G===n.UNSIGNED_SHORT&&he&&(Z=he.RG16_EXT),G===n.SHORT&&he&&(Z=he.RG16_SNORM_EXT)),S===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.RG8UI),G===n.UNSIGNED_SHORT&&(Z=n.RG16UI),G===n.UNSIGNED_INT&&(Z=n.RG32UI),G===n.BYTE&&(Z=n.RG8I),G===n.SHORT&&(Z=n.RG16I),G===n.INT&&(Z=n.RG32I)),S===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),G===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),G===n.UNSIGNED_INT&&(Z=n.RGB32UI),G===n.BYTE&&(Z=n.RGB8I),G===n.SHORT&&(Z=n.RGB16I),G===n.INT&&(Z=n.RGB32I)),S===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),G===n.UNSIGNED_INT&&(Z=n.RGBA32UI),G===n.BYTE&&(Z=n.RGBA8I),G===n.SHORT&&(Z=n.RGBA16I),G===n.INT&&(Z=n.RGBA32I)),S===n.RGB&&(G===n.UNSIGNED_SHORT&&he&&(Z=he.RGB16_EXT),G===n.SHORT&&he&&(Z=he.RGB16_SNORM_EXT),G===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),S===n.RGBA){let J=ae?Wr:et.getTransfer(ee);G===n.FLOAT&&(Z=n.RGBA32F),G===n.HALF_FLOAT&&(Z=n.RGBA16F),G===n.UNSIGNED_BYTE&&(Z=J===ct?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT&&he&&(Z=he.RGBA16_EXT),G===n.SHORT&&he&&(Z=he.RGBA16_SNORM_EXT),G===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function y(C,S){let G;return C?S===null||S===ri||S===Ns?G=n.DEPTH24_STENCIL8:S===Ln?G=n.DEPTH32F_STENCIL8:S===pr&&(G=n.DEPTH24_STENCIL8,De("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===ri||S===Ns?G=n.DEPTH_COMPONENT24:S===Ln?G=n.DEPTH_COMPONENT32F:S===pr&&(G=n.DEPTH_COMPONENT16),G}function M(C,S){return R(C)===!0||C.isFramebufferTexture&&C.minFilter!==Tt&&C.minFilter!==hn?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function I(C){let S=new WeakRef(C);i.get(C).__ref=S,x.add(S),v.register(C,S,S)}function P(C){let S=i.get(C).__ref;S!==void 0&&(x.delete(S),v.unregister(S))}function U(C){O(C.target)}function k(C){z(C.target)}function O(C){C.removeEventListener("dispose",U),P(C),$(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&d.delete(C)}function z(C){C.removeEventListener("dispose",k),P(C),te(C)}function W(){for(let C of x){let S=C.deref();S!==void 0&&(S.isRenderTarget===!0?z(S):O(S))}x.clear(),d.clear()}function $(C){let S=i.get(C);if(S.__webglInit===void 0)return;let G=C.source,ie=g.get(G);if(ie){let ee=ie[S.__cacheKey];ee.usedTimes--,ee.usedTimes===0&&Y(C),Object.keys(ie).length===0&&g.delete(G)}i.remove(C)}function Y(C){let S=i.get(C);n.deleteTexture(S.__webglTexture);let G=C.source,ie=g.get(G);delete ie[S.__cacheKey],o.memory.textures--}function te(C){let S=i.get(C);S.__depthDisposeCallback&&S.__depthDisposeCallback();let G=C.depthTexture;if(G&&G.renderTarget===C&&O(G),C.isWebGLCubeRenderTarget)for(let ee=0;ee<6;ee++){if(Array.isArray(S.__webglFramebuffer[ee]))for(let ae=0;ae<S.__webglFramebuffer[ee].length;ae++)n.deleteFramebuffer(S.__webglFramebuffer[ee][ae]);else n.deleteFramebuffer(S.__webglFramebuffer[ee]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[ee])}else{if(Array.isArray(S.__webglFramebuffer))for(let ee=0;ee<S.__webglFramebuffer.length;ee++)n.deleteFramebuffer(S.__webglFramebuffer[ee]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let ee=0;ee<S.__webglColorRenderbuffer.length;ee++)S.__webglColorRenderbuffer[ee]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[ee]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let ie=C.textures;for(let ee=0,ae=ie.length;ee<ae;ee++){let he=i.get(ie[ee]);he.__webglTexture&&(n.deleteTexture(he.__webglTexture),o.memory.textures--),i.remove(ie[ee])}i.remove(C)}let q=0;function ne(){q=0}function Me(){return q}function Te(C){q=C}function Je(){let C=q;return C>=s.maxTextures&&De("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),q+=1,C}function j(C){let S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.mipmapsAutoUpdate),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function ye(C,S){let G=i.get(C);if(C.isVideoTexture&&zt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&G.__version!==C.version){let ie=C.image;if(ie===null)De("WebGLRenderer: Texture marked for update but no image data found.");else if(ie.complete===!1)De("WebGLRenderer: Texture marked for update but image is incomplete");else{Rt(G,C,S);return}}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+S)}function Ae(C,S){let G=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){Rt(G,C,S);return}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+S)}function Ne(C,S){let G=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){Rt(G,C,S);return}t.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+S)}function ve(C,S){let G=i.get(C);if(C.version>0&&G.__version!==C.version){Fn(G,C,S);return}t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+S)}let He={[Fa]:n.REPEAT,[pi]:n.CLAMP_TO_EDGE,[Ba]:n.MIRRORED_REPEAT},Ot={[Tt]:n.NEAREST,[pl]:n.NEAREST_MIPMAP_NEAREST,[mu]:n.NEAREST_MIPMAP_LINEAR,[hn]:n.LINEAR,[$m]:n.LINEAR_MIPMAP_NEAREST,[Ls]:n.LINEAR_MIPMAP_LINEAR},Oe={[t0]:n.NEVER,[wu]:n.ALWAYS,[n0]:n.LESS,[Su]:n.LEQUAL,[i0]:n.EQUAL,[Mu]:n.GEQUAL,[s0]:n.GREATER,[r0]:n.NOTEQUAL};function ht(C,S){let G=S.magFilter,ie=S.minFilter;if(S.type===Ln&&S.format!==gi&&S.format!==wi&&e.has("OES_texture_float_linear")===!1&&((G!==Tt||ie!==Tt&&ie!==pl)&&mi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=Tt,ie=ie!==Tt&&ie!==hn&&S.mipmaps.length>0?pl:Tt),n.texParameteri(C,n.TEXTURE_WRAP_S,He[S.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,He[S.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,He[S.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,Ot[G]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,Ot[ie]),S.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,Oe[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Tt||S.minFilter!==mu&&S.minFilter!==Ls||S.type===Ln&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let ee=e.get("EXT_texture_filter_anisotropic");n.texParameterf(C,ee.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function vt(C,S){let G=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",U),I(S));let ie=S.source,ee=g.get(ie);ee===void 0&&(ee={},g.set(ie,ee));let ae=j(S);if(ae!==C.__cacheKey){ee[ae]===void 0&&(ee[ae]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,G=!0),ee[ae].usedTimes++;let he=ee[C.__cacheKey];he!==void 0&&(ee[C.__cacheKey].usedTimes--,he.usedTimes===0&&Y(S)),C.__cacheKey=ae,C.__webglTexture=ee[ae].texture}return G}function je(C,S,G){return Math.floor(Math.floor(C/G)/S)}function jt(C,S,G,ie){let ae=C.updateRanges;if(ae.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,S.width,S.height,G,ie,S.data);else{ae.sort((Ee,L)=>Ee.start-L.start);let he=0;for(let Ee=1;Ee<ae.length;Ee++){let L=ae[he],K=ae[Ee],se=L.start+L.count,oe=je(K.start,S.width,4),pe=je(L.start,S.width,4);K.start<=se+1&&oe===pe&&je(K.start+K.count-1,S.width,4)===oe?L.count=Math.max(L.count,K.start+K.count-L.start):(++he,ae[he]=K)}ae.length=he+1;let Z=t.getParameter(n.UNPACK_ROW_LENGTH),J=t.getParameter(n.UNPACK_SKIP_PIXELS),le=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,S.width);for(let Ee=0,L=ae.length;Ee<L;Ee++){let K=ae[Ee],se=Math.floor(K.start/4),oe=Math.ceil(K.count/4),pe=se%S.width,me=Math.floor(se/S.width),Fe=oe,re=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,pe),t.pixelStorei(n.UNPACK_SKIP_ROWS,me),t.texSubImage2D(n.TEXTURE_2D,0,pe,me,Fe,re,G,ie,S.data)}C.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,Z),t.pixelStorei(n.UNPACK_SKIP_PIXELS,J),t.pixelStorei(n.UNPACK_SKIP_ROWS,le)}}function Rt(C,S,G){let ie=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(ie=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&(ie=n.TEXTURE_3D);let ee=vt(C,S),ae=S.source;t.bindTexture(ie,C.__webglTexture,n.TEXTURE0+G);let he=i.get(ae);if(ae.version!==he.__version||ee===!0){if(t.activeTexture(n.TEXTURE0+G),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let re=et.getPrimaries(et.workingColorSpace),Xe=S.colorSpace===Hi?null:et.getPrimaries(S.colorSpace),Ie=S.colorSpace===Hi||re===Xe?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ie)}t.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment);let J=b(S.image,!1,s.maxTextureSize);J=Ue(S,J);let le=r.convert(S.format,S.colorSpace),Ee=r.convert(S.type),L=E(S.internalFormat,le,Ee,S.normalized,S.colorSpace,S.isVideoTexture);ht(ie,S);let K,se=S.mipmaps,oe=S.isVideoTexture!==!0,pe=he.__version===void 0||ee===!0,me=ae.dataReady,Fe=M(S,J);if(S.isDepthTexture)L=y(S.format===wi,S.type),pe&&(oe?t.texStorage2D(n.TEXTURE_2D,1,L,J.width,J.height):t.texImage2D(n.TEXTURE_2D,0,L,J.width,J.height,0,le,Ee,null));else if(S.isDataTexture)if(se.length>0){oe&&pe&&t.texStorage2D(n.TEXTURE_2D,Fe,L,se[0].width,se[0].height);for(let re=0,Xe=se.length;re<Xe;re++)K=se[re],oe?me&&t.texSubImage2D(n.TEXTURE_2D,re,0,0,K.width,K.height,le,Ee,K.data):t.texImage2D(n.TEXTURE_2D,re,L,K.width,K.height,0,le,Ee,K.data);S.generateMipmaps=!1}else oe?(pe&&t.texStorage2D(n.TEXTURE_2D,Fe,L,J.width,J.height),me&&jt(S,J,le,Ee)):t.texImage2D(n.TEXTURE_2D,0,L,J.width,J.height,0,le,Ee,J.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){oe&&pe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Fe,L,se[0].width,se[0].height,J.depth);for(let re=0,Xe=se.length;re<Xe;re++)if(K=se[re],S.format!==ai)if(le!==null)if(oe){if(me)if(S.layerUpdates.size>0){let Ie=Iu(K.width,K.height,S.format,S.type);for(let ge of S.layerUpdates){let Ye=K.data.subarray(ge*Ie/K.data.BYTES_PER_ELEMENT,(ge+1)*Ie/K.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,re,0,0,ge,K.width,K.height,1,le,Ye)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,re,0,0,0,K.width,K.height,J.depth,le,K.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,re,L,K.width,K.height,J.depth,0,K.data,0,0);else De("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else oe?me&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,re,0,0,0,K.width,K.height,J.depth,le,Ee,K.data):t.texImage3D(n.TEXTURE_2D_ARRAY,re,L,K.width,K.height,J.depth,0,le,Ee,K.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{oe&&pe&&t.texStorage2D(n.TEXTURE_2D,Fe,L,se[0].width,se[0].height);for(let re=0,Xe=se.length;re<Xe;re++)K=se[re],S.format!==ai?le!==null?oe?me&&t.compressedTexSubImage2D(n.TEXTURE_2D,re,0,0,K.width,K.height,le,K.data):t.compressedTexImage2D(n.TEXTURE_2D,re,L,K.width,K.height,0,K.data):De("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):oe?me&&t.texSubImage2D(n.TEXTURE_2D,re,0,0,K.width,K.height,le,Ee,K.data):t.texImage2D(n.TEXTURE_2D,re,L,K.width,K.height,0,le,Ee,K.data)}else if(S.isDataArrayTexture)if(oe){if(pe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Fe,L,J.width,J.height,J.depth),me)if(S.layerUpdates.size>0){let re=Iu(J.width,J.height,S.format,S.type);for(let Xe of S.layerUpdates){let Ie=J.data.subarray(Xe*re/J.data.BYTES_PER_ELEMENT,(Xe+1)*re/J.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Xe,J.width,J.height,1,le,Ee,Ie)}S.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,J.width,J.height,J.depth,le,Ee,J.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,L,J.width,J.height,J.depth,0,le,Ee,J.data);else if(S.isData3DTexture)oe?(pe&&t.texStorage3D(n.TEXTURE_3D,Fe,L,J.width,J.height,J.depth),me&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,J.width,J.height,J.depth,le,Ee,J.data)):t.texImage3D(n.TEXTURE_3D,0,L,J.width,J.height,J.depth,0,le,Ee,J.data);else if(S.isFramebufferTexture){if(pe)if(oe)t.texStorage2D(n.TEXTURE_2D,Fe,L,J.width,J.height);else{let re=J.width,Xe=J.height;for(let Ie=0;Ie<Fe;Ie++)t.texImage2D(n.TEXTURE_2D,Ie,L,re,Xe,0,le,Ee,null),re>>=1,Xe>>=1}}else if(S.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){let re=n.canvas;if(re.getAttribute("content")!=="drawable"&&re.setAttribute("content","drawable"),J.hasAttribute("drawable")||J.setAttribute("drawable",""),J.parentNode!==re){re.appendChild(J),d.add(S),re.onpaint=Ye=>{let Ut=Ye.changedElements;for(let $n of d)Ut.includes($n.image)&&($n.needsUpdate=!0)},re.requestPaint();return}let Xe;try{Xe=re.getElementImageDefaultSize(J)}catch(Ye){if(Ye.name!=="InvalidStateError")throw Ye;re.requestPaint();return}let Ie=Math.ceil(Xe.width),ge=Math.ceil(Xe.height);if(Ie===0||ge===0)return;(pe||C.__width!==Ie||C.__height!==ge)&&(t.texImage2D(n.TEXTURE_2D,0,n.RGBA8,Ie,ge,0,n.RGBA,n.UNSIGNED_BYTE,null),C.__width=Ie,C.__height=ge),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,J,{width:Ie,height:ge}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(se.length>0){if(oe&&pe){let re=Ge(se[0]);t.texStorage2D(n.TEXTURE_2D,Fe,L,re.width,re.height)}for(let re=0,Xe=se.length;re<Xe;re++)K=se[re],oe?me&&t.texSubImage2D(n.TEXTURE_2D,re,0,0,le,Ee,K):t.texImage2D(n.TEXTURE_2D,re,L,le,Ee,K);S.generateMipmaps=!1}else if(oe){if(pe){let re=Ge(J);t.texStorage2D(n.TEXTURE_2D,Fe,L,re.width,re.height)}me&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,le,Ee,J)}else t.texImage2D(n.TEXTURE_2D,0,L,le,Ee,J);R(S)&&S.mipmapsAutoUpdate===!0&&T(ie),he.__version=ae.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Fn(C,S,G){if(S.image.length!==6)return;let ie=vt(C,S),ee=S.source;t.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+G);let ae=i.get(ee);if(ee.version!==ae.__version||ie===!0){t.activeTexture(n.TEXTURE0+G);let he=et.getPrimaries(et.workingColorSpace),Z=S.colorSpace===Hi?null:et.getPrimaries(S.colorSpace),J=S.colorSpace===Hi||he===Z?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,J);let le=S.isCompressedTexture||S.image[0].isCompressedTexture,Ee=S.image[0]&&S.image[0].isDataTexture,L=[];for(let ge=0;ge<6;ge++)!le&&!Ee?L[ge]=b(S.image[ge],!0,s.maxCubemapSize):L[ge]=Ee?S.image[ge].image:S.image[ge],L[ge]=Ue(S,L[ge]);let K=L[0],se=r.convert(S.format,S.colorSpace),oe=r.convert(S.type),pe=E(S.internalFormat,se,oe,S.normalized,S.colorSpace),me=S.isVideoTexture!==!0,Fe=ae.__version===void 0||ie===!0,re=ee.dataReady,Xe=M(S,K);ht(n.TEXTURE_CUBE_MAP,S);let Ie;if(S.isDepthTexture){if(pe=y(S.format===wi,S.type),Fe)if(me)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,pe,K.width,K.height);else for(let ge=0;ge<6;ge++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,pe,K.width,K.height,0,se,oe,null)}else if(le){me&&Fe&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Xe,pe,K.width,K.height);for(let ge=0;ge<6;ge++){Ie=L[ge].mipmaps;for(let Ye=0;Ye<Ie.length;Ye++){let Ut=Ie[Ye];S.format!==ai?se!==null?me?re&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye,0,0,Ut.width,Ut.height,se,Ut.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye,pe,Ut.width,Ut.height,0,Ut.data):De("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):me?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye,0,0,Ut.width,Ut.height,se,oe,Ut.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye,pe,Ut.width,Ut.height,0,se,oe,Ut.data)}}}else{if(Ie=S.mipmaps,me&&Fe){Ie.length>0&&Xe++;let ge=Ge(L[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Xe,pe,ge.width,ge.height)}for(let ge=0;ge<6;ge++)if(Ee){me?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,L[ge].width,L[ge].height,se,oe,L[ge].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,pe,L[ge].width,L[ge].height,0,se,oe,L[ge].data);for(let Ye=0;Ye<Ie.length;Ye++){let $n=Ie[Ye].image[ge].image;me?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye+1,0,0,$n.width,$n.height,se,oe,$n.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye+1,pe,$n.width,$n.height,0,se,oe,$n.data)}}else{me?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,se,oe,L[ge]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,pe,se,oe,L[ge]);for(let Ye=0;Ye<Ie.length;Ye++){let Ut=Ie[Ye];me?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye+1,0,0,se,oe,Ut.image[ge]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye+1,pe,se,oe,Ut.image[ge])}}}R(S)&&S.mipmapsAutoUpdate===!0&&T(n.TEXTURE_CUBE_MAP),ae.__version=ee.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function bt(C,S,G,ie,ee,ae){let he=r.convert(G.format,G.colorSpace),Z=r.convert(G.type),J=E(G.internalFormat,he,Z,G.normalized,G.colorSpace),le=i.get(S),Ee=i.get(G);if(Ee.__renderTarget=S,!le.__hasExternalTextures){let L=Math.max(1,S.width>>ae),K=Math.max(1,S.height>>ae);ee===n.TEXTURE_3D||ee===n.TEXTURE_2D_ARRAY?t.texImage3D(ee,ae,J,L,K,S.depth,0,he,Z,null):t.texImage2D(ee,ae,J,L,K,0,he,Z,null)}t.bindFramebuffer(n.FRAMEBUFFER,C),ce(S)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ie,ee,Ee.__webglTexture,0,Mt(S)):(ee===n.TEXTURE_2D||ee>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ee<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ie,ee,Ee.__webglTexture,ae),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Jn(C,S,G){if(n.bindRenderbuffer(n.RENDERBUFFER,C),S.depthBuffer){let ie=S.depthTexture,ee=ie&&ie.isDepthTexture?ie.type:null,ae=y(S.stencilBuffer,ee),he=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ce(S)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Mt(S),ae,S.width,S.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,Mt(S),ae,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,ae,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,he,n.RENDERBUFFER,C)}else{let ie=S.textures;for(let ee=0;ee<ie.length;ee++){let ae=ie[ee],he=r.convert(ae.format,ae.colorSpace),Z=r.convert(ae.type),J=E(ae.internalFormat,he,Z,ae.normalized,ae.colorSpace);ce(S)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Mt(S),J,S.width,S.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,Mt(S),J,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,J,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Qt(C,S,G){let ie=S.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ee=i.get(S.depthTexture);ee.__renderTarget=S;let ae=ie?S.depthTexture.image[0]:S.depthTexture.image;(!ee.__webglTexture||ae.width!==S.width||ae.height!==S.height)&&(ae.width=S.width,ae.height=S.height,S.depthTexture.needsUpdate=!0),ie?ve(S.depthTexture,0):ye(S.depthTexture,0);let he=ee.__webglTexture,Z=Mt(S),J=ie?n.TEXTURE_CUBE_MAP_POSITIVE_X+G:n.TEXTURE_2D,le=S.depthTexture.format===wi?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(S.depthTexture.format===gi)ce(S)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,J,he,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,le,J,he,0);else if(S.depthTexture.format===wi)ce(S)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,J,he,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,le,J,he,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Tn(C){let S=i.get(C),G=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){let ie=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),ie){let ee=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,ie.removeEventListener("dispose",ee)};ie.addEventListener("dispose",ee),S.__depthDisposeCallback=ee}S.__boundDepthTexture=ie}if(C.depthTexture&&!S.__autoAllocateDepthBuffer)if(G)for(let ie=0;ie<6;ie++)Qt(S.__webglFramebuffer[ie],C,ie);else C.texture.mipmaps.length>0?Qt(S.__webglFramebuffer[0],C,0):Qt(S.__webglFramebuffer,C,0);else if(G){S.__webglDepthbuffer=[];for(let ie=0;ie<6;ie++)if(t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[ie]),S.__webglDepthbuffer[ie]===void 0)S.__webglDepthbuffer[ie]=n.createRenderbuffer(),Jn(S.__webglDepthbuffer[ie],C,!1);else{let ee=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ae=S.__webglDepthbuffer[ie];n.bindRenderbuffer(n.RENDERBUFFER,ae),n.framebufferRenderbuffer(n.FRAMEBUFFER,ee,n.RENDERBUFFER,ae)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),Jn(S.__webglDepthbuffer,C,!1);else{let ee=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ae=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ae),n.framebufferRenderbuffer(n.FRAMEBUFFER,ee,n.RENDERBUFFER,ae)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Bn(C,S,G){let ie=i.get(C);S!==void 0&&bt(ie.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&Tn(C)}function kn(C){let S=C.texture,G=i.get(C),ie=i.get(S);C.addEventListener("dispose",k),I(C);let ee=C.textures,ae=C.isWebGLCubeRenderTarget===!0,he=ee.length>1;if(he||(ie.__webglTexture===void 0&&(ie.__webglTexture=n.createTexture()),ie.__version=S.version,o.memory.textures++),ae){G.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(S.mipmaps.length>0){G.__webglFramebuffer[Z]=[];for(let J=0;J<S.mipmaps.length;J++)G.__webglFramebuffer[Z][J]=n.createFramebuffer()}else G.__webglFramebuffer[Z]=n.createFramebuffer()}else{if(S.mipmaps.length>0){G.__webglFramebuffer=[];for(let Z=0;Z<S.mipmaps.length;Z++)G.__webglFramebuffer[Z]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(he)for(let Z=0,J=ee.length;Z<J;Z++){let le=i.get(ee[Z]);le.__webglTexture===void 0&&(le.__webglTexture=n.createTexture(),o.memory.textures++)}if(C.samples>0&&ce(C)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Z=0;Z<ee.length;Z++){let J=ee[Z];G.__webglColorRenderbuffer[Z]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[Z]);let le=r.convert(J.format,J.colorSpace),Ee=r.convert(J.type),L=E(J.internalFormat,le,Ee,J.normalized,J.colorSpace,C.isXRRenderTarget===!0),K=Mt(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,K,L,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Z,n.RENDERBUFFER,G.__webglColorRenderbuffer[Z])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),Jn(G.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ae){t.bindTexture(n.TEXTURE_CUBE_MAP,ie.__webglTexture),ht(n.TEXTURE_CUBE_MAP,S);for(let Z=0;Z<6;Z++)if(S.mipmaps.length>0)for(let J=0;J<S.mipmaps.length;J++)bt(G.__webglFramebuffer[Z][J],C,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,J);else bt(G.__webglFramebuffer[Z],C,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);R(S)?T(n.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),t.unbindTexture()}else if(he){for(let Z=0,J=ee.length;Z<J;Z++){let le=ee[Z],Ee=i.get(le),L=n.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(L=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(L,Ee.__webglTexture),ht(L,le),bt(G.__webglFramebuffer,C,le,n.COLOR_ATTACHMENT0+Z,L,0),R(le)&&T(L)}t.unbindTexture()}else{let Z=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(Z=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Z,ie.__webglTexture),ht(Z,S),S.mipmaps.length>0)for(let J=0;J<S.mipmaps.length;J++)bt(G.__webglFramebuffer[J],C,S,n.COLOR_ATTACHMENT0,Z,J);else bt(G.__webglFramebuffer,C,S,n.COLOR_ATTACHMENT0,Z,0);R(S)?T(Z):S.mipmaps.length>0&&n.texParameteri(Z,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&Tn(C)}function F(C){let S=C.textures;for(let G=0,ie=S.length;G<ie;G++){let ee=S[G];if(R(ee)&&ee.mipmapsAutoUpdate===!0){let ae=A(C),he=i.get(ee).__webglTexture;t.bindTexture(ae,he),T(ae),t.unbindTexture()}}}let zn=[];function St(C){if(C.samples>0){if(ce(C)===!1){let S=C.textures,G=C.width,ie=C.height,ee=n.COLOR_BUFFER_BIT,ae=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,he=i.get(C),Z=S.length>1;if(Z)for(let le=0;le<S.length;le++)t.bindFramebuffer(n.FRAMEBUFFER,he.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,he.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,he.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglFramebuffer);for(let le=0;le<S.length;le++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(ee|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(ee|=n.STENCIL_BUFFER_BIT)),Z){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,he.__webglColorRenderbuffer[le]);let Ee=i.get(S[le]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ee,0)}n.blitFramebuffer(0,0,G,ie,0,0,G,ie,ee,n.NEAREST),l===!0&&(zn.length=0,zn.push(n.COLOR_ATTACHMENT0+le),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&zn.push(ae),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,zn))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Z)for(let le=0;le<S.length;le++){t.bindFramebuffer(n.FRAMEBUFFER,he.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.RENDERBUFFER,he.__webglColorRenderbuffer[le]);let Ee=i.get(S[le]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,he.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.TEXTURE_2D,Ee,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){let S=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function Mt(C){return Math.min(s.maxSamples,C.samples)}function ce(C){let S=i.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function zt(C){let S=o.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function Ue(C,S){let G=C.colorSpace,ie=C.format,ee=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||G!==Hr&&G!==Hi&&(et.getTransfer(G)===ct?(ie!==ai||ee!==yn)&&De("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Be("WebGLTextures: Unsupported texture color space:",G)),S}function Ge(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Je,this.resetTextureUnits=ne,this.getTextureUnits=Me,this.setTextureUnits=Te,this.setTexture2D=ye,this.setTexture2DArray=Ae,this.setTexture3D=Ne,this.setTextureCube=ve,this.rebindTextures=Bn,this.setupRenderTarget=kn,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=St,this.setupDepthRenderbuffer=Tn,this.setupFrameBufferTexture=bt,this.useMultisampledRTT=ce,this.dispose=W}function FM(n,e){function t(i,s=Hi){let r,o=et.getTransfer(s);if(i===yn)return n.UNSIGNED_BYTE;if(i===gl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===_l)return n.UNSIGNED_SHORT_5_5_5_1;if(i===xu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===yu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===gu)return n.BYTE;if(i===_u)return n.SHORT;if(i===pr)return n.UNSIGNED_SHORT;if(i===ml)return n.INT;if(i===ri)return n.UNSIGNED_INT;if(i===Ln)return n.FLOAT;if(i===oi)return n.HALF_FLOAT;if(i===vu)return n.ALPHA;if(i===bu)return n.RGB;if(i===ai)return n.RGBA;if(i===gi)return n.DEPTH_COMPONENT;if(i===wi)return n.DEPTH_STENCIL;if(i===xl)return n.RED;if(i===yl)return n.RED_INTEGER;if(i===ds)return n.RG;if(i===vl)return n.RG_INTEGER;if(i===bl)return n.RGBA_INTEGER;if(i===po||i===mo||i===go||i===_o)if(o===ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===po)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===mo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===_o)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===po)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===mo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===go)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===_o)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Sl||i===Ml||i===wl||i===Tl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Sl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ml)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===wl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Tl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===El||i===Al||i===Rl||i===Cl||i===Pl||i===xo||i===Il)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===El||i===Al)return o===ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Rl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Cl)return r.COMPRESSED_R11_EAC;if(i===Pl)return r.COMPRESSED_SIGNED_R11_EAC;if(i===xo)return r.COMPRESSED_RG11_EAC;if(i===Il)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Ll||i===Nl||i===Dl||i===Ol||i===Ul||i===Fl||i===Bl||i===kl||i===zl||i===Gl||i===Vl||i===Hl||i===Wl||i===Xl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Ll)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Nl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Dl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ol)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ul)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Fl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Bl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===kl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===zl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Gl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Vl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Hl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Wl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Xl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Yl||i===ql||i===Kl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Yl)return o===ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===ql)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Kl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Zl||i===Jl||i===yo||i===$l)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Zl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Jl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===yo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===$l)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ns?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var BM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,kM=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Yu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new io(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new kt({vertexShader:BM,fragmentShader:kM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new $e(new Yn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},qu=class extends _i{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,d=null,u=null,g=null,x=null,v=typeof XRWebGLBinding<"u",_=new Yu,f={},b=t.getContextAttributes(),R=null,T=null,A=[],E=[],y=new Ve,M=null,I=null,P=new cn;P.viewport=new dt;let U=new cn;U.viewport=new dt;let k=[P,U],O=new hl,z=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let ye=A[j];return ye===void 0&&(ye=new lr,A[j]=ye),ye.getTargetRaySpace()},this.getControllerGrip=function(j){let ye=A[j];return ye===void 0&&(ye=new lr,A[j]=ye),ye.getGripSpace()},this.getHand=function(j){let ye=A[j];return ye===void 0&&(ye=new lr,A[j]=ye),ye.getHandSpace()};function $(j){let ye=E.indexOf(j.inputSource);if(ye===-1)return;let Ae=A[ye];Ae!==void 0&&(Ae.update(j.inputSource,j.frame,c||o),Ae.dispatchEvent({type:j.type,data:j.inputSource}))}function Y(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",Y),s.removeEventListener("inputsourceschange",te);for(let j=0;j<A.length;j++){let ye=E[j];ye!==null&&(E[j]=null,A[j].disconnect(ye))}z=null,W=null,_.reset();for(let j in f)delete f[j];if(e.setRenderTarget(R),g=null,u=null,d=null,s=null,T=null,Je.stop(),i.isPresenting=!1,e.setPixelRatio(M),e.setSize(y.width,y.height,!1),I!==null){let j=I.camera;j.fov=I.fov,j.zoom=I.zoom,j.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,i.isPresenting===!0&&De("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){a=j,i.isPresenting===!0&&De("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(j){c=j},this.getBaseLayer=function(){return u!==null?u:g},this.getBinding=function(){return d===null&&v&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(R=e.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",Y),s.addEventListener("inputsourceschange",te),b.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(y),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ae=null,Ne=null,ve=null;b.depth&&(ve=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ae=b.stencil?wi:gi,Ne=b.stencil?Ns:ri);let He={colorFormat:t.RGBA8,depthFormat:ve,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(He),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),T=new Pn(u.textureWidth,u.textureHeight,{format:ai,type:yn,depthTexture:new ki(u.textureWidth,u.textureHeight,Ne,void 0,void 0,void 0,void 0,void 0,void 0,Ae),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Ae={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};g=new XRWebGLLayer(s,t,Ae),s.updateRenderState({baseLayer:g}),e.setPixelRatio(1),e.setSize(g.framebufferWidth,g.framebufferHeight,!1),T=new Pn(g.framebufferWidth,g.framebufferHeight,{format:ai,type:yn,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1,storeMultisampledDepthBuffer:g.ignoreDepthValues===!1,storeMultisampledStencilBuffer:g.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Je.setContext(s),Je.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function te(j){for(let ye=0;ye<j.removed.length;ye++){let Ae=j.removed[ye],Ne=E.indexOf(Ae);Ne>=0&&(E[Ne]=null,A[Ne].disconnect(Ae))}for(let ye=0;ye<j.added.length;ye++){let Ae=j.added[ye],Ne=E.indexOf(Ae);if(Ne===-1){for(let He=0;He<A.length;He++)if(He>=E.length){E.push(Ae),Ne=He;break}else if(E[He]===null){E[He]=Ae,Ne=He;break}if(Ne===-1)break}let ve=A[Ne];ve&&ve.connect(Ae)}}function q(j,ye){ye===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(ye.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let ye=j.near,Ae=j.far;_.texture!==null&&(_.depthNear>0&&(ye=_.depthNear),_.depthFar>0&&(Ae=_.depthFar)),O.near=U.near=P.near=ye,O.far=U.far=P.far=Ae,(z!==O.near||W!==O.far)&&(s.updateRenderState({depthNear:O.near,depthFar:O.far}),z=O.near,W=O.far),O.layers.mask=j.layers.mask|6,P.layers.mask=O.layers.mask&-5,U.layers.mask=O.layers.mask&-3;let Ne=j.parent,ve=O.cameras;q(O,Ne);for(let He=0;He<ve.length;He++)q(ve[He],Ne);O.projectionMatrix.copy(P.projectionMatrix),O.projectionMatrixInverse.copy(P.projectionMatrixInverse),I===null&&j.isPerspectiveCamera&&(I={camera:j,fov:j.fov,zoom:j.zoom}),ne(j,O,Ne)};function ne(j,ye,Ae){Ae===null?j.matrix.copy(ye.matrixWorld):(j.matrix.copy(Ae.matrixWorld),j.matrix.invert(),j.matrix.multiply(ye.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(ye.projectionMatrix),j.projectionMatrixInverse.copy(ye.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=za*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(u===null&&g===null))return l},this.setFoveation=function(j){l=j,u!==null&&(u.fixedFoveation=j),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=j)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(O)},this.getCameraTexture=function(j){return f[j]};let Me=null;function Te(j,ye){if(h=ye.getViewerPose(c||o),x=ye,h!==null){let Ae=h.views;g!==null&&(e.setRenderTargetFramebuffer(T,g.framebuffer),e.setRenderTarget(T));let Ne=!1;Ae.length!==O.cameras.length&&(O.cameras.length=0,Ne=!0);for(let Oe=0;Oe<Ae.length;Oe++){let ht=Ae[Oe],vt=null;if(g!==null)vt=g.getViewport(ht);else{let jt=d.getViewSubImage(u,ht);vt=jt.viewport,Oe===0&&(e.setRenderTargetTextures(T,jt.colorTexture,jt.depthStencilTexture),e.setRenderTarget(T))}let je=k[Oe];je===void 0&&(je=new cn,je.layers.enable(Oe),je.viewport=new dt,k[Oe]=je),je.matrix.fromArray(ht.transform.matrix),je.matrix.decompose(je.position,je.quaternion,je.scale),je.projectionMatrix.fromArray(ht.projectionMatrix),je.projectionMatrixInverse.copy(je.projectionMatrix).invert(),je.viewport.set(vt.x,vt.y,vt.width,vt.height),Oe===0&&(O.matrix.copy(je.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),Ne===!0&&O.cameras.push(je)}let ve=s.enabledFeatures;if(ve&&ve.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){d=i.getBinding();let Oe=d.getDepthInformation(Ae[0]);Oe&&Oe.isValid&&Oe.texture&&_.init(Oe,s.renderState)}if(ve&&ve.includes("camera-access")&&v){e.state.unbindTexture(),d=i.getBinding();for(let Oe=0;Oe<Ae.length;Oe++){let ht=Ae[Oe].camera;if(ht){let vt=f[ht];vt||(vt=new io,f[ht]=vt);let je=d.getCameraImage(ht);vt.sourceTexture=je}}}}for(let Ae=0;Ae<A.length;Ae++){let Ne=E[Ae],ve=A[Ae];Ne!==null&&ve!==void 0&&ve.update(Ne,ye,c||o)}Me&&Me(j,ye),ye.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ye}),x=null}let Je=new U0;Je.setAnimationLoop(Te),this.setAnimationLoop=function(j){Me=j},this.dispose=function(){}}},zM=new nt,Y0=new ze;Y0.set(-1,0,0,0,1,0,0,0,1);function GM(n,e){function t(_,f){_.matrixAutoUpdate===!0&&_.updateMatrix(),f.value.copy(_.matrix)}function i(_,f){f.color.getRGB(_.fogColor.value,Ru(n)),f.isFog?(_.fogNear.value=f.near,_.fogFar.value=f.far):f.isFogExp2&&(_.fogDensity.value=f.density)}function s(_,f,b,R,T){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?r(_,f):f.isMeshLambertMaterial?(r(_,f),f.envMap&&(_.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(_,f),d(_,f)):f.isMeshPhongMaterial?(r(_,f),h(_,f),f.envMap&&(_.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(_,f),u(_,f),f.isMeshPhysicalMaterial&&g(_,f,T)):f.isMeshMatcapMaterial?(r(_,f),x(_,f)):f.isMeshDepthMaterial?r(_,f):f.isMeshDistanceMaterial?(r(_,f),v(_,f)):f.isMeshNormalMaterial?r(_,f):f.isLineBasicMaterial?(o(_,f),f.isLineDashedMaterial&&a(_,f)):f.isPointsMaterial?l(_,f,b,R):f.isSpriteMaterial?c(_,f):f.isShadowMaterial?(_.color.value.copy(f.color),_.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(_,f){_.opacity.value=f.opacity,f.color&&_.diffuse.value.copy(f.color),f.emissive&&_.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(_.map.value=f.map,t(f.map,_.mapTransform)),f.alphaMap&&(_.alphaMap.value=f.alphaMap,t(f.alphaMap,_.alphaMapTransform)),f.bumpMap&&(_.bumpMap.value=f.bumpMap,t(f.bumpMap,_.bumpMapTransform),_.bumpScale.value=f.bumpScale,f.side===un&&(_.bumpScale.value*=-1)),f.normalMap&&(_.normalMap.value=f.normalMap,t(f.normalMap,_.normalMapTransform),_.normalScale.value.copy(f.normalScale),f.side===un&&_.normalScale.value.negate()),f.displacementMap&&(_.displacementMap.value=f.displacementMap,t(f.displacementMap,_.displacementMapTransform),_.displacementScale.value=f.displacementScale,_.displacementBias.value=f.displacementBias),f.emissiveMap&&(_.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,_.emissiveMapTransform)),f.specularMap&&(_.specularMap.value=f.specularMap,t(f.specularMap,_.specularMapTransform)),f.alphaTest>0&&(_.alphaTest.value=f.alphaTest);let b=e.get(f),R=b.envMap,T=b.envMapRotation;R&&(_.envMap.value=R,_.envMapRotation.value.setFromMatrix4(zM.makeRotationFromEuler(T)).transpose(),R.isCubeTexture&&R.isRenderTargetTexture===!1&&_.envMapRotation.value.premultiply(Y0),_.reflectivity.value=f.reflectivity,_.ior.value=f.ior,_.refractionRatio.value=f.refractionRatio),f.lightMap&&(_.lightMap.value=f.lightMap,_.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,_.lightMapTransform)),f.aoMap&&(_.aoMap.value=f.aoMap,_.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,_.aoMapTransform))}function o(_,f){_.diffuse.value.copy(f.color),_.opacity.value=f.opacity,f.map&&(_.map.value=f.map,t(f.map,_.mapTransform))}function a(_,f){_.dashSize.value=f.dashSize,_.totalSize.value=f.dashSize+f.gapSize,_.scale.value=f.scale}function l(_,f,b,R){_.diffuse.value.copy(f.color),_.opacity.value=f.opacity,_.size.value=f.size*b,_.scale.value=R*.5,f.map&&(_.map.value=f.map,t(f.map,_.uvTransform)),f.alphaMap&&(_.alphaMap.value=f.alphaMap,t(f.alphaMap,_.alphaMapTransform)),f.alphaTest>0&&(_.alphaTest.value=f.alphaTest)}function c(_,f){_.diffuse.value.copy(f.color),_.opacity.value=f.opacity,_.rotation.value=f.rotation,f.map&&(_.map.value=f.map,t(f.map,_.mapTransform)),f.alphaMap&&(_.alphaMap.value=f.alphaMap,t(f.alphaMap,_.alphaMapTransform)),f.alphaTest>0&&(_.alphaTest.value=f.alphaTest)}function h(_,f){_.specular.value.copy(f.specular),_.shininess.value=Math.max(f.shininess,1e-4)}function d(_,f){f.gradientMap&&(_.gradientMap.value=f.gradientMap)}function u(_,f){_.metalness.value=f.metalness,f.metalnessMap&&(_.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,_.metalnessMapTransform)),_.roughness.value=f.roughness,f.roughnessMap&&(_.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,_.roughnessMapTransform)),f.envMap&&(_.envMapIntensity.value=f.envMapIntensity)}function g(_,f,b){_.ior.value=f.ior,f.diffuseRoughness>0&&(_.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(_.diffuseRoughnessMap.value=f.diffuseRoughnessMap,t(f.diffuseRoughnessMap,_.diffuseRoughnessMapTransform))),f.sheen>0&&(_.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),_.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(_.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,_.sheenColorMapTransform)),f.sheenRoughnessMap&&(_.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,_.sheenRoughnessMapTransform))),f.clearcoat>0&&(_.clearcoat.value=f.clearcoat,_.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(_.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,_.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(_.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,_.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(_.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,_.clearcoatNormalMapTransform),_.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===un&&_.clearcoatNormalScale.value.negate())),f.dispersion>0&&(_.dispersion.value=f.dispersion),f.retroreflectivity>0&&(_.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(_.iridescence.value=f.iridescence,_.iridescenceIOR.value=f.iridescenceIOR,_.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,_.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(_.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,_.iridescenceMapTransform)),f.iridescenceThicknessMap&&(_.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,_.iridescenceThicknessMapTransform))),f.transmission>0&&(_.transmission.value=f.transmission,_.transmissionSamplerMap.value=b.texture,_.transmissionSamplerSize.value.set(b.width,b.height),f.transmissionMap&&(_.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,_.transmissionMapTransform)),_.thickness.value=f.thickness,f.thicknessMap&&(_.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,_.thicknessMapTransform)),_.attenuationDistance.value=f.attenuationDistance,_.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(_.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(_.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,_.anisotropyMapTransform))),_.specularIntensity.value=f.specularIntensity,_.specularColor.value.copy(f.specularColor),f.specularColorMap&&(_.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,_.specularColorMapTransform)),f.specularIntensityMap&&(_.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,_.specularIntensityMapTransform))}function x(_,f){f.matcap&&(_.matcap.value=f.matcap)}function v(_,f){let b=e.get(f).light;_.referencePosition.value.setFromMatrixPosition(b.matrixWorld),_.nearDistance.value=b.shadow.camera.near,_.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function VM(n,e,t,i){let s={},r={};function o(b,R){let T=R.program;i.uniformBlockBinding(b,T,s[b.id])}function a(b,R){let T=s[b.id];T===void 0&&(x(b),T=l(b),s[b.id]=T,b.addEventListener("dispose",_));let A=R.program;i.updateUBOMapping(b,A);let E=e.render.frame;r[b.id]!==E&&(c(b),r[b.id]=E)}function l(b){let R=n.createBuffer(),T=b.__size,A=b.usage;return n.bindBuffer(n.UNIFORM_BUFFER,R),n.bufferData(n.UNIFORM_BUFFER,T,A),n.bindBuffer(n.UNIFORM_BUFFER,null),R}function c(b){let R=s[b.id],T=b.uniforms,A=b.__cache;n.bindBuffer(n.UNIFORM_BUFFER,R);for(let E=0,y=T.length;E<y;E++){let M=T[E];if(Array.isArray(M))for(let I=0,P=M.length;I<P;I++)h(M[I],E,I,A);else h(M,E,0,A)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(b,R,T,A){if(u(b,R,T,A)===!0){let E=b.__offset,y=b.value;if(Array.isArray(y)){let M=0;for(let I=0;I<y.length;I++){let P=y[I],U=v(P,!0);d(P,b.__data,M),M+=U.storage/Float32Array.BYTES_PER_ELEMENT}}else d(y,b.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,E,b.__data)}}function d(b,R,T){typeof b=="number"||typeof b=="boolean"?R[T]=b:b.isMatrix3?(R[T]=b.elements[0],R[T+1]=b.elements[1],R[T+2]=b.elements[2],R[T+3]=0,R[T+4]=b.elements[3],R[T+5]=b.elements[4],R[T+6]=b.elements[5],R[T+7]=0,R[T+8]=b.elements[6],R[T+9]=b.elements[7],R[T+10]=b.elements[8],R[T+11]=0):ArrayBuffer.isView(b)?R.set(b.subarray(0,R.length-T),T):b.toArray(R,T)}function u(b,R,T,A){let E=b.value,y=R+"_"+T;if(Array.isArray(E)){A[y]===void 0&&(A[y]=[]);let M=A[y],I=!1;for(let P=0;P<E.length;P++)g(E[P],M,P)===!0&&(I=!0);return I}return g(E,A,y)}function g(b,R,T){if(R[T]===void 0)return typeof b=="number"||typeof b=="boolean"?R[T]=b:ArrayBuffer.isView(b)?R[T]=b.slice():R[T]=b.clone(),!0;{let A=R[T];if(typeof b=="number"||typeof b=="boolean"){if(A!==b)return R[T]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(A.equals(b)===!1)return A.copy(b),!0}}return!1}function x(b){let R=b.uniforms,T=0,A=16;for(let y=0,M=R.length;y<M;y++){let I=Array.isArray(R[y])?R[y]:[R[y]];for(let P=0,U=I.length;P<U;P++){let k=I[P],O=Array.isArray(k.value)?k.value:[k.value],z=Array.isArray(R[y])||Array.isArray(k.value),W=T;for(let Y=0,te=O.length;Y<te;Y++){let q=O[Y],ne=v(q,z),Me=T%A,Te=Me%ne.boundary,Je=Me+Te;T+=Te,Je!==0&&A-Je<ne.storage&&(T+=A-Je),Y===0&&(W=T),T+=ne.storage}let $=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new $((T-W)/Float32Array.BYTES_PER_ELEMENT),k.__offset=W}}let E=T%A;return E>0&&(T+=A-E),b.__size=T,b.__cache={},this}function v(b,R){let T={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(T.boundary=4,T.storage=4):b.isVector2?(T.boundary=8,T.storage=8):b.isVector3||b.isColor?(T.boundary=16,T.storage=12):b.isVector4?(T.boundary=16,T.storage=16):b.isMatrix3?(T.boundary=16,T.storage=48):b.isMatrix4?(T.boundary=16,T.storage=64):b.isTexture?De("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(T.boundary=16,T.storage=b.byteLength):De("WebGLRenderer: Unsupported uniform value type.",b),R===!0&&(T.boundary=16,T.storage=Math.ceil(T.storage/16)*16),T}function _(b){let R=b.target;R.removeEventListener("dispose",_),n.deleteBuffer(s[R.id]),delete s[R.id],delete r[R.id]}function f(){for(let b in s)n.deleteBuffer(s[b]);s={},r={}}return{bind:o,update:a,dispose:f}}var HM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ti=null;function WM(){return Ti===null&&(Ti=new $r(HM,16,16,ds,oi),Ti.name="DFG_LUT",Ti.minFilter=hn,Ti.magFilter=hn,Ti.wrapS=pi,Ti.wrapT=pi,Ti.generateMipmaps=!1,Ti.needsUpdate=!0),Ti}var rc=class{constructor(e={}){let{canvas:t=a0(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:g=yn}=e;this.isWebGLRenderer=!0;let x;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=i.getContextAttributes().alpha}else x=o;let v=g,_=new Set([bl,vl,yl]),f=new Set([yn,ri,pr,Ns,gl,_l]),b=new Uint32Array(4),R=new Int32Array(4),T={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,E=null,y=[],M=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Mi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,U=!1,k=null,O=null,z=null,W=null;this._outputColorSpace=Cn;let $=0,Y=0,te=null,q=-1,ne=null,Me=new dt,Te=new dt,Je=null,j=new we(0),ye=0,Ae=t.width,Ne=t.height,ve=1,He=null,Ot=null,Oe=new dt(0,0,Ae,Ne),ht=new dt(0,0,Ae,Ne),vt=!1,je=new os,jt=new Wa,Rt=!1,Fn=!1,bt=new nt,Jn=new B,Qt=new dt,Tn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Bn=!1;function kn(){return te===null?ve:1}let F=i;function zn(w,D){return t.getContext(w,D)}let St,Mt,ce,zt,Ue,Ge,C,S,G,ie,ee,ae,he,Z,J,le,Ee,L,K,se,oe,pe,me;try{let w={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${dl}`),t.addEventListener("webglcontextlost",Xe,!1),t.addEventListener("webglcontextrestored",Ie,!1),t.addEventListener("webglcontextcreationerror",ge,!1),F===null){let D="webgl2";if(F=zn(D,w),F===null)throw zn(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Fe()}catch(w){throw t.removeEventListener("webglcontextlost",Xe,!1),t.removeEventListener("webglcontextrestored",Ie,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),Be("WebGLRenderer: "+w.message),w}function Fe(){St=new tS(F),St.init(),oe=new FM(F,St),Mt=new Wb(F,St,e,oe),ce=new OM(F,St),Mt.reversedDepthBuffer&&u&&ce.buffers.depth.setReversed(!0),O=F.createFramebuffer(),z=F.createFramebuffer(),W=F.createFramebuffer(),zt=new sS(F),Ue=new bM,Ge=new UM(F,St,ce,Ue,Mt,oe,zt),C=new eS(P),S=new iy(F),pe=new Vb(F,S),G=new nS(F,S,zt,pe),ie=new oS(F,G,S,pe,zt),L=new rS(F,Mt,Ge),J=new Xb(Ue),ee=new vM(P,C,St,Mt,pe,J),ae=new GM(P,Ue),he=new MM,Z=new CM(St),Ee=new Gb(P,C,ce,ie,x,l),le=new DM(P,ie,Mt),me=new VM(F,zt,Mt,ce),K=new Hb(F,St,zt),se=new iS(F,St,zt),zt.programs=ee.programs,P.capabilities=Mt,P.extensions=St,P.properties=Ue,P.renderLists=he,P.shadowMap=le,P.state=ce,P.info=zt}v!==yn&&(I=new lS(v,t.width,t.height,a,s,r));let re=new qu(P,F);this.xr=re,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let w=St.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=St.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return ve},this.setPixelRatio=function(w){w===void 0||w===ve||(ve=w,this.setSize(Ae,Ne,!1))},this.getSize=function(w){return w.set(Ae,Ne)},this.setSize=function(w,D,X=!0){if(re.isPresenting){De("WebGLRenderer: Can't change size while VR device is presenting.");return}Ae=w,Ne=D,t.width=Math.floor(w*ve),t.height=Math.floor(D*ve),X===!0&&(t.style.width=w+"px",t.style.height=D+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,w,D)},this.getDrawingBufferSize=function(w){return w.set(Ae*ve,Ne*ve).floor()},this.setDrawingBufferSize=function(w,D,X){Ae=w,Ne=D,ve=X,t.width=Math.floor(w*X),t.height=Math.floor(D*X),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,w,D)},this.setEffects=function(w){if(v===yn){Be("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let D=0;D<w.length;D++)if(w[D].isOutputPass===!0){De("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(Me)},this.getViewport=function(w){return w.copy(Oe)},this.setViewport=function(w,D,X,V){w.isVector4?Oe.set(w.x,w.y,w.z,w.w):Oe.set(w,D,X,V),ce.viewport(Me.copy(Oe).multiplyScalar(kn()).round())},this.getScissor=function(w){return w.copy(ht)},this.setScissor=function(w,D,X,V){w.isVector4?ht.set(w.x,w.y,w.z,w.w):ht.set(w,D,X,V),ce.scissor(Te.copy(ht).multiplyScalar(kn()).round())},this.getScissorTest=function(){return vt},this.setScissorTest=function(w){ce.setScissorTest(vt=w)},this.setOpaqueSort=function(w){He=w},this.setTransparentSort=function(w){Ot=w},this.getClearColor=function(w){return w.copy(Ee.getClearColor())},this.setClearColor=function(){Ee.setClearColor(...arguments)},this.getClearAlpha=function(){return Ee.getClearAlpha()},this.setClearAlpha=function(){Ee.setClearAlpha(...arguments)},this.clear=function(w=!0,D=!0,X=!0){let V=0;if(w){let H=!1;if(te!==null){let ue=te.texture.format;H=_.has(ue)}if(H){let ue=te.texture.type,Re=f.has(ue),de=Ee.getClearColor(),Se=Ee.getClearAlpha(),Le=de.r,ke=de.g,Qe=de.b;Re?(b[0]=Le,b[1]=ke,b[2]=Qe,b[3]=Se,F.clearBufferuiv(F.COLOR,0,b)):(R[0]=Le,R[1]=ke,R[2]=Qe,R[3]=Se,F.clearBufferiv(F.COLOR,0,R))}else V|=F.COLOR_BUFFER_BIT}D&&(V|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(V|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&F.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),k=w},this.dispose=function(){t.removeEventListener("webglcontextlost",Xe,!1),t.removeEventListener("webglcontextrestored",Ie,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),I!==null&&I.dispose(),Ee.dispose(),he.dispose(),Z.dispose(),Ge.dispose(),Ue.dispose(),C.dispose(),ie.dispose(),G.dispose(),pe.dispose(),me.dispose(),ee.dispose(),re.dispose(),re.removeEventListener("sessionstart",Bd),re.removeEventListener("sessionend",kd),gs.stop()};function Xe(w){w.preventDefault(),Eu("WebGLRenderer: Context Lost."),U=!0}function Ie(){Eu("WebGLRenderer: Context Restored."),U=!1;let w=zt.autoReset,D=le.enabled,X=le.autoUpdate,V=le.needsUpdate,H=le.type;Fe(),zt.autoReset=w,le.enabled=D,le.autoUpdate=X,le.needsUpdate=V,le.type=H}function ge(w){Be("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Ye(w){let D=w.target;D.removeEventListener("dispose",Ye),Ut(D)}function Ut(w){$n(w),Ue.remove(w)}function $n(w){let D=Ue.get(w).programs;D!==void 0&&(D.forEach(function(X){ee.releaseProgram(X)}),(w.isShaderMaterial||w.isNodeMaterial)&&ee.releaseShaderCache(w))}this.renderBufferDirect=function(w,D,X,V,H,ue){D===null&&(D=Tn);let Re=H.isMesh&&H.matrixWorld.determinantAffine()<0,de=rx(w,D,X,V,H);ce.setMaterial(V,Re);let Se=X.index,Le=1;if(V.wireframe===!0){if(Se=G.getWireframeAttribute(X),Se===void 0)return;Le=2}let ke=X.drawRange,Qe=X.attributes.position,Pe=ke.start*Le,Ze=(ke.start+ke.count)*Le;ue!==null&&(Pe=Math.max(Pe,ue.start*Le),Ze=Math.min(Ze,(ue.start+ue.count)*Le)),Se!==null?(Pe=Math.max(Pe,0),Ze=Math.min(Ze,Se.count)):Qe!=null&&(Pe=Math.max(Pe,0),Ze=Math.min(Ze,Qe.count));let Ct=Ze-Pe;if(Ct<0||Ct===1/0)return;pe.setup(H,V,de,X,Se);let mt,ft=K;if(Se!==null&&(mt=S.get(Se),ft=se,ft.setIndex(mt)),H.isMesh)V.wireframe===!0?(ce.setLineWidth(V.wireframeLinewidth*kn()),ft.setMode(F.LINES)):ft.setMode(F.TRIANGLES);else if(H.isLine){let nn=V.linewidth;nn===void 0&&(nn=1),ce.setLineWidth(nn*kn()),H.isLineSegments?ft.setMode(F.LINES):H.isLineLoop?ft.setMode(F.LINE_LOOP):ft.setMode(F.LINE_STRIP)}else H.isPoints?ft.setMode(F.POINTS):H.isSprite&&ft.setMode(F.TRIANGLES);if(H.isBatchedMesh)if(St.get("WEBGL_multi_draw"))ft.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let nn=H._multiDrawStarts,Ce=H._multiDrawCounts,ln=H._multiDrawCount,at=Se?S.get(Se).bytesPerElement:1,_s=Ue.get(V).currentProgram.getUniforms();for(let sn=0;sn<ln;sn++)_s.setValue(F,"_gl_DrawID",sn),ft.render(nn[sn]/at,Ce[sn])}else if(H.isInstancedMesh)ft.renderInstances(Pe,Ct,H.count);else if(X.isInstancedBufferGeometry){let nn=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Ce=Math.min(X.instanceCount,nn);ft.renderInstances(Pe,Ct,Ce)}else ft.render(Pe,Ct)};function Fd(w,D,X,V){k!==null&&w.isNodeMaterial&&k.setObject(V,w),Rt===!0&&J.setState(w,X,!1),w.transparent===!0&&w.side===Xt&&w.forceSinglePass===!1?(w.side=un,w.needsUpdate=!0,Pr(w,D,V),w.side=Si,w.needsUpdate=!0,Pr(w,D,V),w.side=Xt):Pr(w,D,V)}this.compile=function(w,D,X=null){X===null&&(X=w),k!==null&&k.renderStart(w,D,X),E=Z.get(X),E.init(D),M.push(E),X.traverseVisible(function(H){H.isLight&&H.layers.test(D.layers)&&(E.pushLight(H),H.castShadow&&E.pushShadow(H))}),w!==X&&w.traverseVisible(function(H){H.isLight&&H.layers.test(D.layers)&&(E.pushLight(H),H.castShadow&&E.pushShadow(H))}),E.setupLights(),k!==null&&k.updateLights(E.state.lightsArray),Fn=this.localClippingEnabled,Rt=J.init(this.clippingPlanes,Fn),Rt===!0&&J.setGlobalState(this.clippingPlanes,D),k!==null&&le.render(E.state.shadowsArray,X,D);let V=new Set;return w.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let ue=H.material;if(ue)if(Array.isArray(ue))for(let Re=0;Re<ue.length;Re++){let de=ue[Re];Fd(de,X,D,H),V.add(de)}else Fd(ue,X,D,H),V.add(ue)}),E=M.pop(),k!==null&&k.renderEnd(),V},this.compileAsync=function(w,D,X=null){let V=this.compile(w,D,X);return new Promise(H=>{function ue(){if(V.forEach(function(Re){let Se=Ue.get(Re).currentProgram;(Se===void 0||Se.isReady())&&V.delete(Re)}),V.size===0){H(w);return}setTimeout(ue,10)}St.get("KHR_parallel_shader_compile")!==null?ue():setTimeout(ue,10)})};let $c=null;function ix(w){$c&&$c(w)}function Bd(){gs.stop()}function kd(){gs.start()}let gs=new U0;gs.setAnimationLoop(ix),typeof self<"u"&&gs.setContext(self),this.setAnimationLoop=function(w){$c=w,re.setAnimationLoop(w),w===null?gs.stop():gs.start()},re.addEventListener("sessionstart",Bd),re.addEventListener("sessionend",kd),this.render=function(w,D){if(D!==void 0&&D.isCamera!==!0){Be("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;k!==null&&k.renderStart(w,D);let X=re.enabled===!0&&re.isPresenting===!0,V=I!==null&&(te===null||X)&&I.begin(P,te);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),re.enabled===!0&&re.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(re.cameraAutoUpdate===!0&&re.updateCamera(D),D=re.getCamera()),w.isScene===!0&&w.onBeforeRender(P,w,D,te),E=Z.get(w,M.length),E.init(D),E.state.textureUnits=Ge.getTextureUnits(),M.push(E),bt.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?jt.setFromArrayCamera(D):je.setFromProjectionMatrix(bt,Wn,D.reversedDepth),Fn=this.localClippingEnabled,Rt=J.init(this.clippingPlanes,Fn),A=he.get(w,y.length),A.init(),y.push(A),this.info.render.frame++,re.enabled===!0&&re.isPresenting===!0){let Re=P.xr.getDepthSensingMesh();Re!==null&&jc(Re,D,-1/0,P.sortObjects)}jc(w,D,0,P.sortObjects),A.finish(),k!==null&&k.updateLights(E.state.lightsArray),P.sortObjects===!0&&A.sort(He,Ot),Bn=re.enabled===!1||re.isPresenting===!1||re.hasDepthSensing()===!1,Bn&&Ee.addToRenderList(A,w),this.info.autoReset===!0&&this.info.reset(),Rt===!0&&J.beginShadows();let H=E.state.shadowsArray;if(le.render(H,w,D),Rt===!0&&J.endShadows(),(V&&I.hasRenderPass())===!1){let Re=A.opaque,de=A.transmissive;if(E.setupLights(),D.isArrayCamera){let Se=D.cameras;if(de.length>0)for(let Le=0,ke=Se.length;Le<ke;Le++){let Qe=Se[Le];Gd(Re,de,w,Qe)}Bn&&Ee.render(w);for(let Le=0,ke=Se.length;Le<ke;Le++){let Qe=Se[Le];zd(A,w,Qe,Qe.viewport)}}else de.length>0&&Gd(Re,de,w,D),Bn&&Ee.render(w),zd(A,w,D)}te!==null&&Y===0&&(Ge.updateMultisampleRenderTarget(te),Ge.updateRenderTargetMipmap(te)),V&&I.end(P),w.isScene===!0&&w.onAfterRender(P,w,D),pe.resetDefaultState(),q=-1,ne=null,M.pop(),M.length>0?(E=M[M.length-1],Ge.setTextureUnits(E.state.textureUnits),Rt===!0&&J.setGlobalState(P.clippingPlanes,E.state.camera)):E=null,y.pop(),y.length>0?A=y[y.length-1]:A=null,k!==null&&k.renderEnd()};function jc(w,D,X,V){if(w.visible===!1)return;if(w.layers.test(D.layers)){if(w.isGroup)X=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(D);else if(w.isLight)E.pushLight(w),w.castShadow&&E.pushShadow(w);else if(w.isSprite){let Re=D.isArrayCamera?jt:je;if(!w.frustumCulled||w.intersectsFrustum(Re)){V&&Qt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(bt);let de=ie.update(w),Se=w.material;Se.visible&&A.push(w,de,Se,X,Qt.z,null,D)}}else if(w.isMesh||w.isLine||w.isPoints){let Re=D.isArrayCamera?jt:je;if(!w.frustumCulled||w.intersectsFrustum(Re)){let de=ie.update(w),Se=w.material;if(V&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Qt.copy(w.boundingSphere.center)):(de.boundingSphere===null&&de.computeBoundingSphere(),Qt.copy(de.boundingSphere.center)),Qt.applyMatrix4(w.matrixWorld).applyMatrix4(bt)),Array.isArray(Se)){let Le=de.groups;for(let ke=0,Qe=Le.length;ke<Qe;ke++){let Pe=Le[ke],Ze=Se[Pe.materialIndex];Ze&&Ze.visible&&A.push(w,de,Ze,X,Qt.z,Pe,D)}}else Se.visible&&A.push(w,de,Se,X,Qt.z,null,D)}}}let ue=w.children;for(let Re=0,de=ue.length;Re<de;Re++)jc(ue[Re],D,X,V)}function zd(w,D,X,V){let{opaque:H,transmissive:ue,transparent:Re}=w;E.setupLightsView(X),Rt===!0&&J.setGlobalState(P.clippingPlanes,X),V&&ce.viewport(Me.copy(V)),H.length>0&&Bo(H,D,X),ue.length>0&&Bo(ue,D,X),Re.length>0&&Bo(Re,D,X),ce.buffers.depth.setTest(!0),ce.buffers.depth.setMask(!0),ce.buffers.color.setMask(!0),ce.setPolygonOffset(!1)}function Gd(w,D,X,V){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[V.id]===void 0){let Pe=St.has("EXT_color_buffer_half_float")||St.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[V.id]=new Pn(1,1,{generateMipmaps:!0,type:Pe?oi:yn,minFilter:Ls,samples:Math.max(4,Mt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:et.workingColorSpace})}let ue=E.state.transmissionRenderTarget[V.id],Re=V.viewport||Me;ue.setSize(Re.z*P.transmissionResolutionScale,Re.w*P.transmissionResolutionScale);let de=P.getRenderTarget(),Se=P.getActiveCubeFace(),Le=P.getActiveMipmapLevel();P.setRenderTarget(ue),P.getClearColor(j),ye=P.getClearAlpha(),ye<1&&P.setClearColor(16777215,.5),P.clear(),Bn&&Ee.render(X);let ke=P.toneMapping;P.toneMapping=Mi;let Qe=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),E.setupLightsView(V),Rt===!0&&J.setGlobalState(P.clippingPlanes,V),Bo(w,X,V),Ge.updateMultisampleRenderTarget(ue),Ge.updateRenderTargetMipmap(ue),St.has("WEBGL_multisampled_render_to_texture")===!1){let Pe=!1;for(let Ze=0,Ct=D.length;Ze<Ct;Ze++){let mt=D[Ze],{object:ft,geometry:nn,material:Ce,group:ln}=mt;if(Ce.side===Xt&&ft.layers.test(V.layers)){let at=Ce.side;Ce.side=un,Ce.needsUpdate=!0,Vd(ft,X,V,nn,Ce,ln),Ce.side=at,Ce.needsUpdate=!0,Pe=!0}}Pe===!0&&(Ge.updateMultisampleRenderTarget(ue),Ge.updateRenderTargetMipmap(ue))}P.setRenderTarget(de,Se,Le),P.setClearColor(j,ye),Qe!==void 0&&(V.viewport=Qe),P.toneMapping=ke}function Bo(w,D,X){let V=D.isScene===!0?D.overrideMaterial:null;for(let H=0,ue=w.length;H<ue;H++){let Re=w[H],{object:de,geometry:Se,group:Le}=Re,ke=Re.material;ke.allowOverride===!0&&V!==null&&(ke=V),de.layers.test(X.layers)&&Vd(de,D,X,Se,ke,Le)}}function Vd(w,D,X,V,H,ue){k!==null&&H.isNodeMaterial&&k.setObject(w,H),w.onBeforeRender(P,D,X,V,H,ue),w.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),H.onBeforeRender(P,D,X,V,w,ue),H.transparent===!0&&H.side===Xt&&H.forceSinglePass===!1?(H.side=un,H.needsUpdate=!0,P.renderBufferDirect(X,D,V,H,w,ue),H.side=Si,H.needsUpdate=!0,P.renderBufferDirect(X,D,V,H,w,ue),H.side=Xt):P.renderBufferDirect(X,D,V,H,w,ue),w.onAfterRender(P,D,X,V,H,ue)}function Hd(w){let D=0;for(let X of w)X.texture!==null&&D++;return D}function Pr(w,D,X){D.isScene!==!0&&(D=Tn);let V=Ue.get(w),H=E.state.lights,ue=E.state.shadowsArray,Re=H.state.version,de=ee.getParameters(w,H.state,ue,D,X,E.state.lightProbeGridArray),Se=ee.getProgramCacheKey(de),Le=V.programs;V.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?D.environment:null,V.fog=D.fog;let ke=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;V.envMap=C.get(w.envMap||V.environment,ke),V.envMapRotation=V.environment!==null&&w.envMap===null?D.environmentRotation:w.envMapRotation,Le===void 0&&(w.addEventListener("dispose",Ye),Le=new Map,V.programs=Le,V.programVariants=new Map);let Qe=Le.get(Se);if(Qe!==void 0){if(V.currentProgram===Qe&&V.lightsStateVersion===Re)return Xd(w,de),Qe}else de.uniforms=ee.getUniforms(w),k!==null&&w.isNodeMaterial&&k.build(w,X,de),w.onBeforeCompile(de,P),Qe=ee.acquireProgram(de,Se),Le.set(Se,Qe),V.uniforms=de.uniforms;let Pe=V.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Pe.clippingPlanes=J.uniform),Xd(w,de),V.needsLights=ax(w),V.lightsStateVersion=Re,V.needsLights&&(Pe.ambientLightColor.value=H.state.ambient,Pe.sunLights.value=H.state.sun,Pe.sunLightShadows.value=H.state.sunShadow,Pe.directionalLights.value=H.state.directional,Pe.directionalLightShadows.value=H.state.directionalShadow,Pe.spotLights.value=H.state.spot,Pe.spotLightShadows.value=H.state.spotShadow,Pe.rectAreaLights.value=H.state.rectArea,Pe.ltc_1.value=H.state.rectAreaLTC1,Pe.ltc_2.value=H.state.rectAreaLTC2,Pe.pointLights.value=H.state.point,Pe.pointLightShadows.value=H.state.pointShadow,Pe.hemisphereLights.value=H.state.hemi,Pe.sunShadowMatrix.value=H.state.sunShadowMatrix,Pe.sunShadowCascade.value=H.state.sunShadowCascade,Pe.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Pe.spotLightMatrix.value=H.state.spotLightMatrix,Pe.spotLightMap.value=H.state.spotLightMap,Pe.pointShadowMatrix.value=H.state.pointShadowMatrix),V.numLightProbeGrids=Hd(E.state.lightProbeGridArray),V.currentProgram=Qe,V.uniformsList=null,Qe}function sx(w,D,X,V,H){let ue=Ue.get(w),Re=ue.currentProgram.id+","+V+","+H,de=ue.programVariants.get(Re);return de===void 0?(de=Pr(w,D,X),ue.programVariants.set(Re,de)):(ue.currentProgram=de,ue.uniformsList=null,ue.outputColorSpace=V,ue.toneMapping=H),de}function Wd(w){if(w.uniformsList===null){let D=w.currentProgram.getUniforms();w.uniformsList=mr.seqWithValue(D.seq,w.uniforms)}return w.uniformsList}function Xd(w,D){let X=Ue.get(w);X.outputColorSpace=D.outputColorSpace,X.batching=D.batching,X.batchingColor=D.batchingColor,X.instancing=D.instancing,X.instancingColor=D.instancingColor,X.instancingMorph=D.instancingMorph,X.skinning=D.skinning,X.morphTargets=D.morphTargets,X.morphNormals=D.morphNormals,X.morphColors=D.morphColors,X.morphTargetsCount=D.morphTargetsCount,X.numClippingPlanes=D.numClippingPlanes,X.numIntersection=D.numClipIntersection,X.vertexAlphas=D.vertexAlphas,X.vertexTangents=D.vertexTangents,X.toneMapping=D.toneMapping}function rx(w,D,X,V,H){D.isScene!==!0&&(D=Tn),Ge.resetTextureUnits();let ue=D.fog,Re=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?D.environment:null,de=te===null?P.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:et.workingColorSpace,Se=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,Le=C.get(V.envMap||Re,Se),ke=V.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Qe=!!X.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Pe=!!X.morphAttributes.position,Ze=!!X.morphAttributes.normal,Ct=!!X.morphAttributes.color,mt=Mi;V.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(mt=P.toneMapping);let ft=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,nn=ft!==void 0?ft.length:0,Ce=Ue.get(V),ln=E.state.lights;if(Rt===!0&&(Fn===!0||w!==ne)){let xt=w===ne&&V.id===q;J.setState(V,w,xt)}let at=!1,_s=!1;V.version===Ce.__version?Ce.needsLights&&Ce.lightsStateVersion!==ln.state.version||H.isBatchedMesh&&Ce.batching===!1||!H.isBatchedMesh&&Ce.batching===!0||H.isBatchedMesh&&Ce.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&Ce.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&Ce.instancing===!1||!H.isInstancedMesh&&Ce.instancing===!0||H.isSkinnedMesh&&Ce.skinning===!1||!H.isSkinnedMesh&&Ce.skinning===!0||H.isInstancedMesh&&Ce.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Ce.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Ce.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Ce.instancingMorph===!1&&H.morphTexture!==null||Ce.envMap!==Le||V.fog===!0&&Ce.fog!==ue||Ce.numClippingPlanes!==void 0&&(Ce.numClippingPlanes!==J.numPlanes||Ce.numIntersection!==J.numIntersection)||Ce.vertexAlphas!==ke||Ce.vertexTangents!==Qe||Ce.morphTargets!==Pe||Ce.morphNormals!==Ze||Ce.morphColors!==Ct||Ce.morphTargetsCount!==nn||Ce.numLightProbeGrids!==Hd(E.state.lightProbeGridArray)?at=!0:(Ce.outputColorSpace!==de||Ce.toneMapping!==mt)&&(_s=!0):(at=!0,Ce.__version=V.version);let sn=Ce.currentProgram;(at===!0||_s===!0)&&(sn=_s===!0?sx(V,D,H,de,mt):Pr(V,D,H),k&&V.isNodeMaterial&&k.onUpdateProgram(V,sn,Ce));let ko=!1,es=!1,xs=!1,it=sn.getUniforms(),Kt=Ce.uniforms;if(ce.useProgram(sn.program)&&(ko=!0,es=!0,xs=!0),V.id!==q&&(q=V.id,es=!0),ko||ne!==w){ce.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),it.setValue(F,"projectionMatrix",w.projectionMatrix),it.setValue(F,"viewMatrix",w.matrixWorldInverse);let Gt=it.map.cameraPosition;Gt!==void 0&&Gt.setValue(F,Jn.setFromMatrixPosition(w.matrixWorld)),Mt.logarithmicDepthBuffer&&it.setValue(F,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&it.setValue(F,"isOrthographic",w.isOrthographicCamera===!0),ne!==w&&(ne=w,es=!0,xs=!0)}if(Ce.needsLights&&(ln.state.sunShadowMap.length>0&&it.setValue(F,"sunShadowMap",ln.state.sunShadowMap,Ge),ln.state.directionalShadowMap.length>0&&it.setValue(F,"directionalShadowMap",ln.state.directionalShadowMap,Ge),ln.state.spotShadowMap.length>0&&it.setValue(F,"spotShadowMap",ln.state.spotShadowMap,Ge),ln.state.pointShadowMap.length>0&&it.setValue(F,"pointShadowMap",ln.state.pointShadowMap,Ge)),H.isSkinnedMesh){it.setOptional(F,H,"bindMatrix"),it.setOptional(F,H,"bindMatrixInverse");let xt=H.skeleton;xt&&(xt.boneTexture===null&&xt.computeBoneTexture(),it.setValue(F,"boneTexture",xt.boneTexture,Ge))}H.isBatchedMesh&&(it.setOptional(F,H,"batchingTexture"),it.setValue(F,"batchingTexture",H._matricesTexture,Ge),it.setOptional(F,H,"batchingIdTexture"),it.setValue(F,"batchingIdTexture",H._indirectTexture,Ge),it.setOptional(F,H,"batchingColorTexture"),H._colorsTexture!==null&&it.setValue(F,"batchingColorTexture",H._colorsTexture,Ge));let jn=X.morphAttributes;if((jn.position!==void 0||jn.normal!==void 0||jn.color!==void 0)&&L.update(H,X,sn),(es||Ce.receiveShadow!==H.receiveShadow)&&(Ce.receiveShadow=H.receiveShadow,it.setValue(F,"receiveShadow",H.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&D.environment!==null&&(Kt.envMapIntensity.value=D.environmentIntensity),Kt.dfgLUT!==void 0&&(Kt.dfgLUT.value=WM()),es){if(it.setValue(F,"toneMappingExposure",P.toneMappingExposure),Ce.needsLights&&ox(Kt,xs),ue&&V.fog===!0&&ae.refreshFogUniforms(Kt,ue),ae.refreshMaterialUniforms(Kt,V,ve,Ne,E.state.transmissionRenderTarget[w.id]),Ce.needsLights&&Ce.numLightProbeGrids>0){let xt=T,Gt=0;for(let ui of E.state.lightProbeGridArray)ui.texture!==null&&(xt.textures[Gt]=ui.texture,xt.min[Gt]=ui.boundingBox.min,xt.max[Gt]=ui.boundingBox.max,xt.resolution[Gt]=ui.resolution,xt.intensity[Gt]=ui.intensity,Gt++);for(let ui in xt)xt[ui].length=Gt;Kt.probesSH.value=xt.textures,Kt.probesMin.value=xt.min,Kt.probesMax.value=xt.max,Kt.probesResolution.value=xt.resolution,Kt.probesIntensity.value=xt.intensity}mr.upload(F,Wd(Ce),Kt,Ge)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(mr.upload(F,Wd(Ce),Kt,Ge),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&it.setValue(F,"center",H.center),it.setValue(F,"modelViewMatrix",H.modelViewMatrix),it.setValue(F,"normalMatrix",H.normalMatrix),it.setValue(F,"modelMatrix",H.matrixWorld),V.uniformsGroups!==void 0){let xt=V.uniformsGroups;for(let Gt=0,ui=xt.length;Gt<ui;Gt++){let qd=xt[Gt];me.update(qd,sn),me.bind(qd,sn)}}return sn}function ox(w,D){w.ambientLightColor.needsUpdate=D,w.sunLights.needsUpdate=D,w.sunLightShadows.needsUpdate=D,w.directionalLights.needsUpdate=D,w.directionalLightShadows.needsUpdate=D,w.pointLights.needsUpdate=D,w.pointLightShadows.needsUpdate=D,w.spotLights.needsUpdate=D,w.spotLightShadows.needsUpdate=D,w.rectAreaLights.needsUpdate=D,w.hemisphereLights.needsUpdate=D}function ax(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return Y},this.getRenderTarget=function(){return te},this.setRenderTargetTextures=function(w,D,X){let V=Ue.get(w);V.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Ue.get(w.texture).__webglTexture=D,Ue.get(w.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:X,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,D){let X=Ue.get(w);X.__webglFramebuffer=D,X.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(w,D=0,X=0){te=w,$=D,Y=X;let V=null,H=!1,ue=!1;if(w){let de=Ue.get(w);if(de.__useDefaultFramebuffer!==void 0){ce.bindFramebuffer(F.FRAMEBUFFER,de.__webglFramebuffer),Me.copy(w.viewport),Te.copy(w.scissor),Je=w.scissorTest,ce.viewport(Me),ce.scissor(Te),ce.setScissorTest(Je),q=-1;return}else if(de.__webglFramebuffer===void 0)Ge.setupRenderTarget(w);else if(de.__hasExternalTextures)Ge.rebindTextures(w,Ue.get(w.texture).__webglTexture,Ue.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let ke=w.depthTexture;if(de.__boundDepthTexture!==ke){if(ke!==null&&Ue.has(ke)&&(w.width!==ke.image.width||w.height!==ke.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ge.setupDepthRenderbuffer(w)}}let Se=w.texture;(Se.isData3DTexture||Se.isDataArrayTexture||Se.isCompressedArrayTexture)&&(ue=!0);let Le=Ue.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Le[D])?V=Le[D][X]:V=Le[D],H=!0):w.samples>0&&Ge.useMultisampledRTT(w)===!1?V=Ue.get(w).__webglMultisampledFramebuffer:Array.isArray(Le)?V=Le[X]:V=Le,Me.copy(w.viewport),Te.copy(w.scissor),Je=w.scissorTest}else Me.copy(Oe).multiplyScalar(ve).round(),Te.copy(ht).multiplyScalar(ve).round(),Je=vt;if(X!==0&&(V=O),ce.bindFramebuffer(F.FRAMEBUFFER,V)&&ce.drawBuffers(w,V),ce.viewport(Me),ce.scissor(Te),ce.setScissorTest(Je),H){let de=Ue.get(w.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,de.__webglTexture,X)}else if(ue){let de=D;for(let Se=0;Se<w.textures.length;Se++){let Le=Ue.get(w.textures[Se]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Se,Le.__webglTexture,X,de)}}else if(w!==null&&X!==0){let de=Ue.get(w.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,de.__webglTexture,X)}q=-1};function Yd(w){let D=Ue.get(w);return(D.__readFormat!==w.format||D.__readType!==w.type)&&(D.__readFormat=w.format,D.__readType=w.type,D.__formatReadable=Mt.textureFormatReadable(w.format),D.__typeReadable=Mt.textureTypeReadable(w.type)),D}this.readRenderTargetPixels=function(w,D,X,V,H,ue,Re,de=0){if(!(w&&w.isWebGLRenderTarget)){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Se=Ue.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Re!==void 0&&(Se=Se[Re]),Array.isArray(Se)&&(Se=Se[0]),Se){let Le=ce.getBoundFramebuffer(F.READ_FRAMEBUFFER);ce.bindFramebuffer(F.READ_FRAMEBUFFER,Se);try{let ke=w.textures[de],Qe=ke.format,Pe=ke.type;w.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+de);let Ze=Yd(ke);if(Ze.__formatReadable===!1){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ze.__typeReadable===!1){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=w.width-V&&X>=0&&X<=w.height-H&&F.readPixels(D,X,V,H,oe.convert(Qe),oe.convert(Pe),ue)}finally{ce.bindFramebuffer(F.READ_FRAMEBUFFER,Le)}}},this.readRenderTargetPixelsAsync=async function(w,D,X,V,H,ue,Re,de=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Se=Ue.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Re!==void 0&&(Se=Se[Re]),Array.isArray(Se)&&(Se=Se[0]),Se)if(D>=0&&D<=w.width-V&&X>=0&&X<=w.height-H){let Le=ce.getBoundFramebuffer(F.READ_FRAMEBUFFER);ce.bindFramebuffer(F.READ_FRAMEBUFFER,Se);let ke=w.textures[de],Qe=ke.format,Pe=ke.type;w.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+de);let Ze=Yd(ke);if(Ze.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ze.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ct=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Ct),F.bufferData(F.PIXEL_PACK_BUFFER,ue.byteLength,F.STREAM_READ),F.readPixels(D,X,V,H,oe.convert(Qe),oe.convert(Pe),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),ce.bindFramebuffer(F.READ_FRAMEBUFFER,Le);let mt=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await c0(F,mt,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Ct),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ue),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Ct),F.deleteSync(mt),ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,D=null,X=0){let V=Math.pow(2,-X),H=Math.floor(w.image.width*V),ue=Math.floor(w.image.height*V),Re=D!==null?D.x:0,de=D!==null?D.y:0;Ge.setTexture2D(w,0),ce.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,X,0,0,Re,de,H,ue),ce.unbindTexture()},this.copyTextureToTexture=function(w,D,X=null,V=null,H=0,ue=0){let Re,de,Se,Le,ke,Qe,Pe,Ze,Ct,mt=w.isCompressedTexture?w.mipmaps[ue]:w.image;if(X!==null)Re=X.max.x-X.min.x,de=X.max.y-X.min.y,Se=X.isBox3?X.max.z-X.min.z:1,Le=X.min.x,ke=X.min.y,Qe=X.isBox3?X.min.z:0;else{let it=Math.pow(2,-H);Re=Math.floor(w.width*it),de=Math.floor(w.height*it),w.isDataArrayTexture?Se=mt.depth:w.isData3DTexture?Se=Math.floor(mt.depth*it):Se=1,Le=0,ke=0,Qe=0}V!==null?(Pe=V.x,Ze=V.y,Ct=V.z):(Pe=0,Ze=0,Ct=0);let ft=oe.convert(D.format),nn=oe.convert(D.type),Ce;D.isData3DTexture?(Ge.setTexture3D(D,0),Ce=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Ge.setTexture2DArray(D,0),Ce=F.TEXTURE_2D_ARRAY):(Ge.setTexture2D(D,0),Ce=F.TEXTURE_2D),ce.activeTexture(F.TEXTURE0),ce.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),ce.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),ce.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let ln=ce.getParameter(F.UNPACK_ROW_LENGTH),at=ce.getParameter(F.UNPACK_IMAGE_HEIGHT),_s=ce.getParameter(F.UNPACK_SKIP_PIXELS),sn=ce.getParameter(F.UNPACK_SKIP_ROWS),ko=ce.getParameter(F.UNPACK_SKIP_IMAGES);ce.pixelStorei(F.UNPACK_ROW_LENGTH,mt.width),ce.pixelStorei(F.UNPACK_IMAGE_HEIGHT,mt.height),ce.pixelStorei(F.UNPACK_SKIP_PIXELS,Le),ce.pixelStorei(F.UNPACK_SKIP_ROWS,ke),ce.pixelStorei(F.UNPACK_SKIP_IMAGES,Qe);let es=w.isDataArrayTexture||w.isData3DTexture,xs=D.isDataArrayTexture||D.isData3DTexture;if(w.isDepthTexture){let it=Ue.get(w),Kt=Ue.get(D),jn=Ue.get(it.__renderTarget),xt=Ue.get(Kt.__renderTarget);ce.bindFramebuffer(F.READ_FRAMEBUFFER,jn.__webglFramebuffer),ce.bindFramebuffer(F.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let Gt=0;Gt<Se;Gt++)es&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ue.get(w).__webglTexture,H,Qe+Gt),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ue.get(D).__webglTexture,ue,Ct+Gt)),F.blitFramebuffer(Le,ke,Le+Re,ke+de,Pe,Ze,Pe+Re,Ze+de,F.DEPTH_BUFFER_BIT,F.NEAREST);ce.bindFramebuffer(F.READ_FRAMEBUFFER,null),ce.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(H!==0||w.isRenderTargetTexture||Ue.has(w)){let it=Ue.get(w),Kt=Ue.get(D);ce.bindFramebuffer(F.READ_FRAMEBUFFER,z),ce.bindFramebuffer(F.DRAW_FRAMEBUFFER,W);for(let jn=0;jn<Se;jn++)es?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,it.__webglTexture,H,Qe+jn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,it.__webglTexture,H),xs?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Kt.__webglTexture,ue,Ct+jn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Kt.__webglTexture,ue),H!==0?F.blitFramebuffer(Le,ke,Le+Re,ke+de,Pe,Ze,Pe+Re,Ze+de,F.COLOR_BUFFER_BIT,F.NEAREST):xs?F.copyTexSubImage3D(Ce,ue,Pe,Ze,Ct+jn,Le,ke,Re,de):F.copyTexSubImage2D(Ce,ue,Pe,Ze,Le,ke,Re,de);ce.bindFramebuffer(F.READ_FRAMEBUFFER,null),ce.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else xs?w.isDataTexture||w.isData3DTexture?F.texSubImage3D(Ce,ue,Pe,Ze,Ct,Re,de,Se,ft,nn,mt.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(Ce,ue,Pe,Ze,Ct,mt.width,mt.height,Se,ft,mt.data):F.texSubImage3D(Ce,ue,Pe,Ze,Ct,Re,de,Se,ft,nn,mt):w.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,ue,Pe,Ze,Re,de,ft,nn,mt.data):w.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,ue,Pe,Ze,mt.width,mt.height,ft,mt.data):F.texSubImage2D(F.TEXTURE_2D,ue,Pe,Ze,Re,de,ft,nn,mt);ce.pixelStorei(F.UNPACK_ROW_LENGTH,ln),ce.pixelStorei(F.UNPACK_IMAGE_HEIGHT,at),ce.pixelStorei(F.UNPACK_SKIP_PIXELS,_s),ce.pixelStorei(F.UNPACK_SKIP_ROWS,sn),ce.pixelStorei(F.UNPACK_SKIP_IMAGES,ko),ue===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&F.generateMipmap(Ce),ce.unbindTexture()},this.initRenderTarget=function(w){Ue.get(w).__webglFramebuffer===void 0&&Ge.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Ge.setTextureCube(w,0):w.isData3DTexture?Ge.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Ge.setTexture2DArray(w,0):Ge.setTexture2D(w,0),ce.unbindTexture()},this.resetState=function(){$=0,Y=0,te=null,ce.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=et._getDrawingBufferColorSpace(e),t.unpackColorSpace=et._getUnpackColorSpace()}};var XM={top:"#2f6fb0",mid:"#69b6dd",bottom:"#eaf6ff"},q0={top:"#0d1b3a",mid:"#2a4a7a",bottom:"#e8935a"},YM={top:"#020611",mid:"#0a1830",bottom:"#16233f"},qM="#28323f",Ku="#020b14",K0={reef:{sky:"#2f6b52",water:"#1f9a7c",mix:.22},channel:{sky:"#2b3a6b",water:"#16234a",mix:.3}};function Z0(){return(Math.cos((Ko()-.25)*Math.PI*2)+1)/2}function wo(n,e,t){return{top:gt(n.top,e,t),mid:gt(n.mid,e,t),bottom:gt(n.bottom,e,t)}}function J0(n,e){let t=n<.5?YM:q0,i=n<.5?q0:XM,s=n<.5?n*2:(n-.5)*2,r={top:gt(t.top,i.top,s),mid:gt(t.mid,i.mid,s),bottom:gt(t.bottom,i.bottom,s)};r=wo(r,qM,p.rainAlpha*.5);let o=K0[p.location];return o&&(r=wo(r,o.sky,o.mix)),wo(r,e.tint,eh)}function $0(n,e){let t=1-n,i=p.rainAlpha,s={top:gt("#2f8fb8",Ku,be(t*.58+i*.22,0,1)),mid:gt("#17608c",Ku,be(t*.62+i*.22,0,1)),bottom:gt("#0a3150",Ku,be(t*.66+i*.15,0,1))},r=K0[p.location];return r&&(s=wo(s,r.water,r.mix)),wo(s,e.waterTint,eh*.7)}function j0(){let n=Ko(),e=n<.5?n/.5:(n-.5)/.5;return{x:130+1020*e,y:N.WATER_TOP-95-95*Math.sin(Math.PI*e),isSun:n<.5}}var qn=1100,Zu=200,Q0=9e3,lc=-470,Nt=n=>n-N.VW/2,Nn=n=>N.WATER_TOP-n;function eg(n,e,t){let i=-n.offX/n.scale,s=-n.offY/n.scale;return{left:i,top:s,right:i+e/n.scale,bottom:s+t/n.scale}}function tg(n,e,t){let i=Zu/qn;return{left:(Nt(n.left)-e)*i,right:(Nt(n.right)-e)*i,top:(Nn(n.top)-t)*i,bottom:(Nn(n.bottom)-t)*i}}function cc(n,e,t,i,s){let r=(qn-t)/qn;return{x:i+(n-i)*r,y:s+(e-s)*r}}function ng(n,e,t){return n>=t?-1/0:qn*(1-(e-t)/(n-t))}var uc=[{dpr:2,shadows:!0,decor:!0},{dpr:1.5,shadows:!0,decor:!0},{dpr:1,shadows:!0,decor:!0},{dpr:1,shadows:!1,decor:!0},{dpr:.75,shadows:!1,decor:!1}],KM=21,ig=1500,ZM=2e4,JM=.08,hc=class{constructor(){this.level=0;this.sum=0;this.frames=0;this.skip=30;this.baseline=null;this.settled=!1;this.good=0;this.ceiling=0;this.climbed=!1}sample(e){if(this.settled||e>250)return!1;if(this.skip>0)return this.skip--,!1;if(this.sum+=e,this.frames++,this.sum<ig)return!1;let t=this.sum/this.frames;if(this.sum=0,this.frames=0,t<=KM)return this.baseline=null,this.good+=ig,this.good<ZM||this.level<=this.ceiling?!1:(this.level--,this.good=0,this.skip=15,this.climbed=!0,!0);if(this.climbed&&(this.ceiling=this.level+1),this.climbed=!1,this.good=0,this.baseline&&this.level-this.baseline.level>=2){if(t>this.baseline.ms*(1-JM))return this.level=this.baseline.level,this.settled=!0,!0;this.baseline=null}return this.level>=uc.length-1?!1:(this.baseline||(this.baseline={level:this.level,ms:t}),this.level++,this.skip=15,!0)}};var dn={uTime:{value:0},uWaterTop:{value:new we},uWaterMid:{value:new we},uWaterBot:{value:new we},uView:{value:new dt(0,1,720,1)},uCaustic:{value:.3}},To=`
  uniform vec3 uWaterTop, uWaterMid, uWaterBot;
  uniform vec4 uView;
  vec3 waterAt() {
    float vy = ((uView.z - gl_FragCoord.y * uView.w) - uView.x) / uView.y;
    float t = clamp((vy - ${N.WATER_TOP}.0) / ${N.VH-N.WATER_TOP}.0, 0.0, 1.0);
    return t < 0.45 ? mix(uWaterTop, uWaterMid, t / 0.45) : mix(uWaterMid, uWaterBot, (t - 0.45) / 0.55);
  }
`,$M=`
  float caustic(vec2 p) {
    p *= 0.018;
    float a = sin(p.x * 2.1 + uTime * 0.7 + sin(p.y * 1.7 + uTime * 0.5) * 1.6);
    float b = sin(p.y * 2.4 - uTime * 0.6 + sin(p.x * 1.3 - uTime * 0.4) * 1.7);
    return pow(1.0 - abs(a + b) * 0.5, 5.0);
  }
`;function sg(n,e,t,i,s,r){Object.assign(n.uniforms,dn,e),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;
varying vec3 vWorld;
${i}`).replace("#include <begin_vertex>",`#include <begin_vertex>
${t}`).replace("#include <project_vertex>",`#include <project_vertex>
vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
      uniform float uTime, uCaustic;
      varying vec3 vWorld;
      ${To}
      ${$M}
      ${s?"uniform float uDark, uFade, uGolden, uInWater, uBoost; uniform vec3 uTintColor; varying float vGlow;":""}`).replace("#include <opaque_fragment>",`
      ${s}
      float under = ${s?"uInWater *":""} step(vWorld.y, 0.0);
      ${r?"outgoingLight += diffuseColor.rgb * caustic(vWorld.xz) * uCaustic * under;":""}
      float murk = 1.0 - exp(-max(70.0 - vWorld.z, 0.0) / 1000.0);
      outgoingLight = mix(outgoingLight, waterAt(), under * murk);
      ${s?"outgoingLight = mix(outgoingLight, waterAt(), uInWater * (1.0 - uFade));":""}
      #include <opaque_fragment>`)}function Eo(n={}){let e=new zi({vertexColors:!0,flatShading:!0,side:n.sway?Xt:Si});return e.onBeforeCompile=t=>sg(t,{},n.sway?`
      float bend = sin(uTime * 0.9 + position.x * 0.012 + position.z * 0.02) + 0.4 * sin(uTime * 1.7 + position.x * 0.03);
      transformed.x += bend * aMove.x;
      transformed.z += bend * aMove.x * 0.5;`:"",n.sway?"attribute vec3 aMove;":"","",!!n.caustics),e.customProgramCacheKey=()=>"scene"+(n.sway?"S":"")+(n.caustics?"C":""),e}function dc(){let n={uPhase:{value:0},uFlap:{value:0},uPuff:{value:0},uDark:{value:0},uTintColor:{value:new we("#04101c")},uFade:{value:1},uGolden:{value:0},uInWater:{value:1},uBoost:{value:0}},e=new zi({vertexColors:!0,flatShading:!0,side:Xt});return e.onBeforeCompile=t=>sg(t,n,`
      vGlow = aExtra.y;
      transformed *= 1.0 + uPuff * aExtra.x;
      float wave = sin(uPhase + position.x * 3.6);
      transformed.z += wave * aMove.x;
      transformed.y += wave * aMove.x * 0.22;
      transformed.y += sin(uFlap - abs(position.z) * 3.0) * aMove.y;
      transformed.z += sin(uPhase + (position.x + position.y) * 7.0 + position.z * 9.0) * aMove.z;
      transformed.y += cos(uPhase + (position.x + position.y) * 6.0 + position.z * 11.0) * aMove.z * 0.7;`,"attribute vec3 aMove; attribute vec2 aExtra; uniform float uPhase, uFlap, uPuff; varying float vGlow;",`
      outgoingLight += diffuseColor.rgb * uBoost;
      outgoingLight += diffuseColor.rgb * vGlow * (1.1 + 0.5 * sin(uTime * 3.0));
      vec3 shape = uTintColor * (0.7 + 0.9 * clamp(dot(outgoingLight, vec3(0.33)) / max(dot(diffuseColor.rgb, vec3(0.33)), 0.02), 0.0, 1.0));
      outgoingLight = mix(outgoingLight, outgoingLight * vec3(1.25, 0.95, 0.4) + vec3(0.42, 0.26, 0.03), uGolden * (0.55 + 0.2 * sin(uTime * 4.0)));
      outgoingLight = mix(outgoingLight, shape, uDark);`,!1),e.customProgramCacheKey=()=>"creature",{material:e,u:n}}function fc(){return new kt({transparent:!0,depthWrite:!1,blending:Gi,uniforms:{uColor:{value:new we},uAlpha:{value:.4}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`varying vec2 vUv; uniform vec3 uColor; uniform float uAlpha;
      void main() { float d = 1.0 - clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0); gl_FragColor = vec4(uColor * d * d * uAlpha, 1.0); }`})}function xr(n){let e=n>>>0;return(t=0,i=1)=>{e=e+1831565813>>>0;let s=Math.imul(e^e>>>15,1|e);return s=s+Math.imul(s^s>>>7,61|s)^s,t+((s^s>>>14)>>>0)/4294967296*(i-t)}}var rt=class{constructor(){this.pos=[];this.col=[];this.mov=[];this.ext=[]}add(e,t,i={}){let r=(e.index?e.toNonIndexed():e).getAttribute("position"),o=i.scale===void 0?[1,1,1]:typeof i.scale=="number"?[i.scale,i.scale,i.scale]:i.scale,a=new nt,l=i.rot??[0,0,0];a.makeScale(o[0],o[1],o[2]),a.premultiply(new nt().makeRotationX(l[0])),a.premultiply(new nt().makeRotationY(l[1])),a.premultiply(new nt().makeRotationZ(l[2]));let c=i.at??[0,0,0];a.premultiply(new nt().makeTranslation(c[0],c[1],c[2]));let h=[new B,new B,new B],d=new B,u=new we,g=e.userData.panels?6:3;for(let x=0;x+2<r.count;x+=3){for(let v=0;v<3;v++)h[v].fromBufferAttribute(r,x+v).applyMatrix4(a);if(x%g===0){d.set(0,0,0);for(let v=0;v<g;v++)d.add(new B().fromBufferAttribute(r,x+v).applyMatrix4(a));u.set(typeof t=="string"?t:t(d.multiplyScalar(1/g)))}for(let v of h)this.pos.push(v.x,v.y,v.z),this.col.push(u.r,u.g,u.b),this.mov.push(...i.move?i.move(v):[0,0,0]),this.ext.push(...typeof i.extra=="function"?i.extra(v):i.extra??[0,0])}return e.dispose(),this}fan(e,t,i={}){let s=[];for(let r=1;r+1<e.length;r++)s.push(...e[0],...e[r],...e[r+1]);return this.add(li(s),t,i)}build(){let e=li(this.pos);return e.setAttribute("color",new Pt(new Float32Array(this.col),3)),e.setAttribute("aMove",new Pt(new Float32Array(this.mov),3)),e.setAttribute("aExtra",new Pt(new Float32Array(this.ext),2)),e.computeVertexNormals(),e.computeBoundingBox(),e.computeBoundingSphere(),e}};function li(n){let e=new Bt;return e.setAttribute("position",new Pt(new Float32Array(n),3)),e}function $t(n,e=8){let t=(r,o)=>{let a=o/e*Math.PI*2+Math.PI/e,l=Math.cos(a);return[r.x,(r.y??0)+(l>0?l*r.up:l*r.down),(r.z??0)+Math.sin(a)*r.side]},i=[];for(let r=0;r+1<n.length;r++){let o=n[r],a=n[r+1];for(let l=0;l<e;l++){let c=t(o,l),h=t(o,l+1),d=t(a,l),u=t(a,l+1);i.push(...c,...h,...d,...h,...u,...d)}}for(let[r,o]of[[n[0],!1],[n[n.length-1],!0]]){let a=[r.x,r.y??0,r.z??0];for(let l=0;l<e;l++){let c=t(r,l),h=t(r,l+1);i.push(...a,...o?c:h,...o?h:c)}}let s=li(i);return s.userData.panels=!0,s}function vn(n,e,t,i=5){let s=[],r=n.map(a=>new B(...a)),o=r.map((a,l)=>{let c=r[Math.min(l+1,r.length-1)].clone().sub(r[Math.max(l-1,0)]).normalize(),h=new B(0,0,1);Math.abs(c.z)>.9&&h.set(0,1,0);let d=h.cross(c).normalize(),u=c.clone().cross(d),g=e+(t-e)*(l/(r.length-1));return Array.from({length:i},(x,v)=>{let _=v/i*Math.PI*2;return a.clone().addScaledVector(d,Math.cos(_)*g).addScaledVector(u,Math.sin(_)*g).toArray()})});for(let a=0;a+1<o.length;a++)for(let l=0;l<i;l++){let c=(l+1)%i,h=o[a][l],d=o[a][c],u=o[a+1][l],g=o[a+1][c];s.push(...h,...d,...u,...d,...g,...u)}return li(s)}var Ju=90,rg=-4200;function $u(n,e,t,i,s){let r=l=>t+(i-t)*Math.pow(l/e,2.2),o=(l,c)=>{let h=r(c),d=1500*(qn-h)/qn,u=-d+2*d*((l+(c%2?.5:0))/n);return[u,s(u,h),h]},a=[];for(let l=0;l<e;l++)for(let c=-1;c<n;c++){let h=o(c,l),d=o(c+1,l),u=o(c,l+1),g=o(c+1,l+1);l%2?a.push(...h,...d,...g,...h,...g,...u):a.push(...h,...d,...u,...d,...g,...u)}return a}var jM=`
  float waveY(vec2 p) {
    float a = 1.0 + uStorm * 1.5;
    return a * (2.6 * sin(p.x * 0.021 + uTime * 1.1) + 2.0 * sin(p.y * 0.034 - uTime * 0.9 + p.x * 0.008)
              + 1.3 * sin((p.x + p.y) * 0.052 + uTime * 1.9));
  }`,pc=class{constructor(e){this.group=new Wt;this.sun=new Rs("#ffffff",2);this.hemi=new Es("#ffffff","#446677",1);this.shaftGroup=new Wt;this.bodyMat=new Xn({color:"#fff"});this.hills=[];this.clouds=[];this.cloudMat=new Xn({vertexColors:!0});let t=xr(7);e.add(this.group,this.sun,this.sun.target,this.hemi),this.sky=new kt({depthTest:!1,depthWrite:!1,uniforms:{...dn,uTop:{value:new we},uMid:{value:new we},uBot:{value:new we}},vertexShader:"void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",fragmentShader:`${To}
        uniform vec3 uTop, uMid, uBot;
        void main() {
          float vy = ((uView.z - gl_FragCoord.y * uView.w) - uView.x) / uView.y;
          float t = clamp(vy / 165.0, 0.0, 1.0);
          gl_FragColor = vec4(t < 0.55 ? mix(uTop, uMid, t / 0.55) : mix(uMid, uBot, (t - 0.55) / 0.45), 1.0);
          #include <colorspace_fragment>
        }`});let i=new $e(new Yn(2,2),this.sky);i.frustumCulled=!1,i.renderOrder=-100;let s=new $e(new Yn(16e3,5e3),new kt({uniforms:{...dn},vertexShader:"void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`${To} void main() { gl_FragColor = vec4(waterAt(), 1.0);
#include <colorspace_fragment>
}`}));s.position.set(0,-2500,rg+200),this.stars=new kt({transparent:!0,depthWrite:!1,uniforms:{uTime:dn.uTime,uAlpha:{value:0},uSize:{value:2}},vertexShader:`uniform float uTime, uSize; attribute float aSeed; varying float vA;
        void main() { vA = 0.45 + 0.55 * sin(uTime * 1.6 + aSeed * 40.0);
          gl_PointSize = uSize * (0.8 + aSeed * 1.6); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`uniform float uAlpha; varying float vA;
        void main() { if (length(gl_PointCoord - 0.5) > 0.5) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, uAlpha * vA); }`});let r=[],o=[];for(let x=0;x<170;x++)r.push(t(-6500,6500),t(300,2600),-4600),o.push(t());let a=li(r);a.setAttribute("aSeed",new Pt(new Float32Array(o),1)),this.starMesh=new eo(a,this.stars),this.body=new $e(new so(150,18),this.bodyMat),this.haloMat=fc(),this.halo=new $e(new Yn(1500,1500),this.haloMat),this.buildHills(t),this.buildClouds(t),this.surface=new kt({transparent:!0,side:Xt,uniforms:{...dn,uStorm:{value:0},uSkyMid:{value:new we},uSkyBot:{value:new we},uSunDir:{value:new B},uSunColor:{value:new we}},vertexShader:`uniform float uTime, uStorm; varying vec3 vW; ${jM}
        void main() { vec3 p = position; p.y += waveY(p.xz) * clamp(1.0 + p.z / 5000.0, 0.2, 1.0);
          vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,fragmentShader:`uniform float uTime; uniform vec3 uSkyMid, uSkyBot, uSunDir, uSunColor; varying vec3 vW; ${To}
        void main() {
          vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.y < 0.0) n = -n;
          n = normalize(vec3(n.x * 1.6, n.y, n.z * 1.6));
          vec3 v = normalize(cameraPosition - vW);
          float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5);
          float far = clamp(-vW.z / 3600.0, 0.0, 1.0);
          vec3 col = mix(uWaterTop * 1.25, mix(uSkyMid, uSkyBot, far), clamp(0.08 + 0.62 * fres, 0.0, 0.78));
          col *= 0.86 + 0.32 * clamp(n.x * 2.0 + 0.5, 0.0, 1.0);
          float spec = pow(clamp(dot(reflect(-v, n), uSunDir), 0.0, 1.0), 40.0);
          col += uSunColor * spec * 0.55;
          col = mix(col, uSkyBot, far * far * 0.5);
          float lip = smoothstep(${Ju}.0 - 16.0, ${Ju}.0, vW.z);
          col = mix(col, uWaterTop * 1.6 + vec3(0.12, 0.17, 0.19), lip * 0.55);
          gl_FragColor = vec4(col, mix(0.86, 1.0, clamp(-vW.z / 700.0, 0.0, 1.0)));
          #include <colorspace_fragment>
        }`});let l=new $e(li($u(84,44,Ju,rg,()=>0)),this.surface);l.renderOrder=10,this.shafts=new kt({transparent:!0,depthWrite:!1,blending:Gi,side:Xt,uniforms:{uTime:dn.uTime,uColor:{value:new we},uAlpha:{value:.1}},vertexShader:"varying vec2 vUv; varying float vS; void main() { vUv = uv; vS = modelMatrix[3].x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`varying vec2 vUv; varying float vS; uniform vec3 uColor; uniform float uAlpha, uTime;
        void main() { float e = sin(vUv.x * 3.14159); float a = e * e * pow(vUv.y, 1.3) * uAlpha * (0.75 + 0.25 * sin(uTime * 0.6 + vS));
          gl_FragColor = vec4(uColor * a, 1.0); }`});for(let x=0;x<7;x++){let v=t(90,210),_=t(120,220),f=new Yn(v,640,1,1),b=f.getAttribute("position");for(let T=0;T<b.count;T++)b.getY(T)<0&&b.setX(T,b.getX(T)*2.1-_);let R=new $e(f,this.shafts);R.position.set(-760+x*270+t(-60,60),-322,t(-620,-170)),R.renderOrder=5,this.shaftGroup.add(R)}this.rain=new kt({transparent:!0,depthWrite:!1,uniforms:{uTime:dn.uTime,uAlpha:{value:0}},vertexShader:`uniform float uTime; attribute float aSpeed;
        void main() { vec3 p = position; float h = 900.0; float d = mod(uTime * aSpeed + p.y, h); 
          p.y = h - d + (uv.y * 26.0); p.x += (d - uv.y * 26.0) * -0.18 + 80.0; if (p.y < 0.0) p.y = 0.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,fragmentShader:"uniform float uAlpha; void main() { gl_FragColor = vec4(0.86, 0.93, 1.0, uAlpha); }"});let c=[],h=[],d=[];for(let x=0;x<420;x++){let v=t(-1500,1500),_=t(0,900),f=t(-900,60),b=t(700,1e3);c.push(v,_,f,v,_,f),h.push(0,0,0,1),d.push(b,b)}let u=li(c);u.setAttribute("uv",new Pt(new Float32Array(h),2)),u.setAttribute("aSpeed",new Pt(new Float32Array(d),1)),this.rainMesh=new Qr(u,this.rain),this.rainMesh.renderOrder=20,this.group.add(i,s,this.starMesh,this.halo,this.body,l,this.shaftGroup,this.rainMesh),this.group.traverse(x=>{x.frustumCulled=!1}),this.sun.position.set(-420,900,520),this.sun.target.position.set(0,-200,-150),this.sun.shadow.mapSize.set(1024,1024);let g=this.sun.shadow.camera;g.left=-1e3,g.right=1e3,g.top=620,g.bottom=-620,g.near=100,g.far=2400,this.sun.shadow.bias=-.002,this.sun.shadow.normalBias=2}buildHills(e){let t=(i,s,r,o,a,l)=>{let c=new rt;for(let d=-7e3;d<7e3;d+=o*e(.55,1)){let u=e(s,r),g=u*e(.85,1.25),x=6,v=[d,u,i],_=Array.from({length:x},(b,R)=>{let T=R/x*Math.PI*2+e(-.2,.2);return[d+Math.cos(T)*g,-30,i+Math.sin(T)*g*.6]}),f=_.map(b=>[qe(b[0],d,.55)+e(-20,20),u*e(.5,.66),qe(b[2],i,.55)]);for(let b=0;b<x;b++){let R=(b+1)%x;c.fan([_[b],f[b],f[R],_[R]],a),c.fan([f[b],v,f[R]],l&&u>(s+r)/2?l:a)}}let h=new $e(c.build(),QM());this.hills.push(h),this.group.add(h)};t(-4e3,210,520,430,"#8193b8","#e9f0fa"),t(-3300,70,215,270,"#4f6f78",null)}buildClouds(e){for(let t=0;t<5;t++){let i=new rt,s=5;for(let o=0;o<s;o++){let a=e(60,120)*(1-Math.abs(o-2)*.18);i.add(new lt(1,1),l=>l.y>0?"#ffffff":"#c9d6e6",{at:[(o-2)*105,e(-14,14),e(-20,20)],scale:[a*1.25,a*.55,a]})}let r=new $e(i.build(),this.cloudMat);this.clouds.push({mesh:r,x:e(-3200,3200),y:e(560,900),speed:e(9,20)}),this.group.add(r)}}update(e,t,i,s,r,o){let a=this.sky.uniforms;a.uTop.value.set(t.top),a.uMid.value.set(t.mid),a.uBot.value.set(t.bottom),dn.uWaterTop.value.set(i.top),dn.uWaterMid.value.set(i.mid),dn.uWaterBot.value.set(i.bottom);let l=1-e,c=p.rainAlpha;dn.uCaustic.value=.38*(1-.8*l)*(1-.6*c)*(p.location==="channel"?.25:1);let h=j0(),d=-4500,u=cc(Nt(h.x),Nn(h.y),d,s,r);this.body.position.set(u.x,u.y,d),this.halo.position.set(u.x,u.y,d+5),this.bodyMat.color.set(h.isSun?"#ffe9a8":"#dfe9ff"),this.haloMat.uniforms.uColor.value.set(h.isSun?"#ffb861":"#6f8fd0"),this.haloMat.uniforms.uAlpha.value=(h.isSun?.75:.45)*(1-c*.7);let g=1-Math.abs(e-.5)*2;this.sun.color.set("#9db8ff").lerp(new we("#fff1d6"),e).lerp(new we("#ffb27a"),g*.55),this.sun.intensity=qe(1,2.7,e)*(1-c*.45),this.hemi.color.set("#7f98cf").lerp(new we("#dff2ff"),e),this.hemi.groundColor.set("#1c2c40").lerp(new we("#6a7f78"),e),this.hemi.intensity=qe(.95,1.55,e),this.stars.uniforms.uAlpha.value=be(1-e*2,0,1)*(1-c*.8),this.stars.uniforms.uSize.value=2*o,this.starMesh.visible=this.stars.uniforms.uAlpha.value>.01;let x=this.surface.uniforms;x.uStorm.value=c,x.uSkyMid.value.set(t.mid),x.uSkyBot.value.set(t.bottom),x.uSunDir.value.set(u.x-s,Math.max(u.y,60),d).normalize(),x.uSunColor.value.set(h.isSun?"#ffd9a0":"#9fb8e8").multiplyScalar(1-c*.8),this.shafts.uniforms.uColor.value.set(h.isSun?"#bfe9ff":"#7fa0e0"),this.shafts.uniforms.uAlpha.value=qe(.05,.2,e)*(1-c*.7)*(p.location==="channel"?.35:1),this.rain.uniforms.uAlpha.value=.38*c,this.rainMesh.visible=c>.01;let v=new we(t.bottom),_=new we("#ffffff").multiplyScalar(qe(.16,1,e));this.hills.forEach((f,b)=>{let R=f.material;R.uniforms.uHaze.value.copy(v),R.uniforms.uMix.value=b===0?.5:.22,R.uniforms.uTint.value.copy(_)}),this.cloudMat.color.set(t.bottom).lerp(new we("#ffffff"),.45).multiplyScalar(qe(.4,1,e)*(1-c*.45));for(let f of this.clouds)f.mesh.position.set((f.x+p.time*f.speed+4200)%8400-4200,f.y,-3700-f.y*.4)}setDecor(e){this.shaftGroup.visible=e}};function QM(){return new kt({uniforms:{uHaze:{value:new we},uTint:{value:new we},uMix:{value:.4}},side:Xt,vertexShader:"attribute vec3 color; varying vec3 vC; varying vec3 vW; void main() { vC = color; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`varying vec3 vC, vW; uniform vec3 uHaze, uTint; uniform float uMix;
      void main() { vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.z < 0.0) n = -n;
        float l = 0.55 + 0.6 * clamp(dot(n, normalize(vec3(-0.6, 0.55, 0.5))), 0.0, 1.0);
        gl_FragColor = vec4(mix(vC * uTint * l, uHaze, clamp(uMix + 0.35 * (1.0 - clamp(vW.y / 300.0, 0.0, 1.0)), 0.0, 1.0)), 1.0);
        #include <colorspace_fragment>
      }`})}var fs=(n,e)=>lc+Math.sin(n*.011+e*.004)*6+Math.sin(e*.013-n*.006)*6*be(-e/200,0,3);var Qu=-165,e1={dock:["#c2a878","#8d8a63"],reef:["#ead9ae","#c9b58a"],channel:["#4a5570","#2d3548"]};function Ao(n,e,t,i,s,r,o,a){s>20&&(i=Math.min(i,Qu-s*1.6));let l=new lt(1,1),c=l.getAttribute("position"),h=e(1,9);for(let u=0;u<c.count;u++){let g=c.getX(u),x=c.getY(u),v=c.getZ(u),_=.86+.24*Math.sin(g*5*h+x*7+v*3*h);c.setXYZ(u,g*_,x*_,v*_)}let d=fs(t,i);n.add(l,u=>u.y>d+s*r*.55?a:gt(o,"#000000",e(0,.16)),{at:[t,d+s*r*.25,i],rot:[0,e(0,6),e(-.2,.2)],scale:[s*e(.9,1.4),s*r,s]})}function ed(n,e,t,i,s,r,o,a,l){let c=fs(e,t)-6,h=5,d=[],u=(g,x)=>{let v=g/h,_=s*(1-v)*(.75+.45*Math.sin(v*9))*x;return[e+r*v*v*i+Math.cos(o)*_,c+v*i,t+Math.sin(o)*_+Math.sin(v*5+o)*s*.7]};for(let g=0;g<h;g++){let x=u(g,-1),v=u(g,1),_=u(g+1,-1),f=u(g+1,1);d.push(...x,...v,..._,...v,...f,..._)}n.add(li(d),g=>gt(a,l,Math.min(1,Math.max(0,(g.y-c)/i))),{move:g=>[Math.pow(Math.max(0,(g.y-c)/i),1.6)*i*.075,0,0]})}function ju(n,e,t,i,s,r){let o=Math.round(e(4,8));s>45&&(i=Math.min(i,Qu-45));for(let a=0;a<o;a++)ed(n,t+e(-26,26),i+e(-22,22),s*e(.55,1),e(5,10),e(-.16,.16),e(0,3),r?"#9a6420":"#1f7a4d",r?"#e9b04a":"#7fdc7a")}function og(n,e,t,i,s,r){s>45&&(i=Math.min(i,Qu-s*.75));let o=(a,l,c,h,d,u)=>{let g=[a[0]+Math.sin(l)*c*h,a[1]+h,a[2]+Math.cos(l)*c*h];if(n.add(vn([a,g],d,d*.7,5),gt(r,"#ffffff",u===0?.35:0)),u>0)for(let x=0;x<3;x++)o(g,l+e(-1.4,1.4)+x*2.1,e(.4,.9),h*.62,d*.68,u-1)};o([t,fs(t,i)-5,i],e(0,6),.1,s*.45,s*.075,2)}function t1(n){let e=new rt,t=new rt;for(let s=0;s<16;s++)Ao(e,n,n(-1050,1050),n(-900,-230),n(34,95),n(.55,.9),"#87919a","#7f9a6a");for(let s=0;s<14;s++)Ao(e,n,n(-900,900),n(-190,40),n(6,15),.6,"#9aa0a2","#a9ab9d");for(let s=0;s<30;s++)ju(t,n,n(-1100,1100),n(-880,-190),n(130,300),n()<.35);for(let s=0;s<26;s++)ju(t,n,n(-900,900),n(-180,10),n(18,42),n()<.2);let i=$t([-1,-.7,0,.6,1].map(s=>({x:s*120,up:4,down:40*(1-s*s*.7),side:44*(1-Math.pow(Math.abs(s),3))+1})),8);return e.add(i,s=>Math.floor(s.y/9)%2?"#7a5638":"#6a4a30",{at:[330,fs(330,-420)+34,-420],rot:[.5,.5,.14]}),[e,t]}function n1(n){let e=new rt,t=new rt,i=["#ff6f91","#ff9f5a","#c77dff","#ffd166","#4fd1c5"],s=()=>i[Math.floor(n()*i.length)];for(let r=0;r<18;r++)Ao(e,n,n(-1050,1050),n(-900,-220),n(40,110),n(.6,1),"#a08f86",s());for(let r=0;r<24;r++)og(e,n,n(-1e3,1e3),n(-760,-190),n(70,170),s());for(let r=0;r<14;r++)og(e,n,n(-900,900),n(-170,20),n(16,32),s());for(let r=0;r<12;r++){let o=n(-1e3,1e3),a=n(-640,-260),l=fs(o,a),c=n(40,90),h=s();e.add(new pt(4,8,c,6),h,{at:[o,l+c/2,a]}),e.add(new pt(c*.8,c*.45,10,9),d=>d.y>l+c?gt(h,"#ffffff",.3):h,{at:[o,l+c,a],rot:[n(-.15,.15),0,n(-.15,.15)]})}for(let r=0;r<16;r++)ju(t,n,n(-1100,1100),n(-880,-200),n(90,210),!0);for(let r=0;r<22;r++){let o=n(-950,950),a=n(-420,10),l=s(),c=a>-235?n(12,26):n(34,64);for(let h=0;h<9;h++)ed(t,o+Math.cos(h)*c*.22,a+Math.sin(h)*c*.22,c,c*.09,Math.cos(h)*.55,h,l,gt(l,"#ffffff",.55))}return[e,t]}function i1(n){let e=new rt,t=new rt;for(let i=0;i<13;i++)Ao(e,n,n(-1250,1250),n(-900,-280),n(80,150),n(1,1.9),"#4d5878","#6a78a0");for(let i=0;i<12;i++)Ao(e,n,n(-900,900),n(-190,20),n(8,18),.8,"#55607c","#66729a");for(let i=0;i<26;i++){let s=n(-1e3,1e3),r=n(-560,-120),o=r>-210?n(12,24):n(26,66);e.add(new oo(1),i%3?"#7dfff0":"#c79bff",{at:[s,fs(s,r)+o*.55,r],rot:[n(-.35,.35),n(0,3),n(-.35,.35)],scale:[o*.24,o,o*.24]})}for(let i=0;i<9;i++){let s=n(-900,900),r=n(-420,-215);for(let o=0;o<6;o++)ed(t,s+n(-24,24),r+n(-16,16),n(40,100),5,n(-.1,.1),n(0,3),"#d8d2e6","#ff5470")}return[e,t]}var mc=class{constructor(){this.group=new Wt;this.sets={};this.current=null;this.extrasOn=!0;this.solidMat=Eo({caustics:!0});this.softMat=Eo({sway:!0})}show(e){this.current!==e&&(this.current&&(this.sets[this.current].all.visible=!1),this.sets[e]||(this.sets[e]=this.make(e)),this.sets[e].all.visible=!0,this.current=e,this.setExtras(this.extrasOn))}setExtras(e){this.extrasOn=e;for(let t of Object.values(this.sets))for(let i of t.extras)i.visible=e}make(e){let t=xr({dock:21,reef:34,channel:55}[e]),[i,s]=e1[e],r=new $e(new rt().add(li($u(56,34,620,-3900,fs)),d=>gt(i,s,.5+.5*Math.sin(d.x*.013+d.z*.019)*t(.5,1))).build(),this.solidMat),[o,a]={dock:t1,reef:n1,channel:i1}[e](t),l=new $e(o.build(),this.solidMat),c=new $e(a.build(),this.softMat);r.receiveShadow=!0,l.receiveShadow=!0,l.castShadow=!0;let h=new Wt;h.add(r,l,c);for(let d of[r,l,c])d.frustumCulled=!1;return this.group.add(h),{all:h,extras:[c]}}};var Os={x:255,y:N.ROD_Y-46};function gc(n){let e=N.ROD_X-Os.x,t=N.ROD_Y-Os.y,i=n*wp,s=Math.cos(i),r=Math.sin(i),o=e*s-t*r,a=e*r+t*s,l=Math.hypot(o,a)||1,c=1+n*Tp;return{x:Os.x+o*c,y:Os.y+a*c,dirX:o/l,dirY:a/l}}var bn=34,ag=Nt(196),Kn={x:40,y:58},s1=.1,ci=5,_c=12;function r1(){let n=new rt,e=xr(3),t=Nt(300),i=t-1500,s=74,r=-118;for(let l=t-12;l>i;l-=25)n.add(new Et(23,7,s-r+e(-6,8)),gt("#b98350","#7d5230",e(0,.75)),{at:[l,bn-3.5+e(-.8,.8),(s+r)/2+e(-3,3)],rot:[0,e(-.012,.012),0]});for(let l of[s-14,r+14])n.add(new Et(1500,11,9),"#6b4527",{at:[(i+t)/2,bn-13,l]});for(let l=t-26;l>i;l-=150)for(let c of[s-6,r+8]){let h=c>0?bn+5:bn+24,d=-500;n.add(new pt(8,10,h-d,7),u=>u.y<-4?"#4a5a3c":gt("#7a5030","#5c3a20",e()),{at:[l,(h+d)/2,c]}),n.add(new pt(9.5,9.5,5,7),"#d9cba8",{at:[l,h-4,c]})}let o=t-26,a=r+8;return n.add(new pt(3.4,4.6,92,6),"#4d3220",{at:[o,bn+64,a]}),n.add(new Et(22,3,3),"#4d3220",{at:[o+8,bn+106,a]}),n.add(new Jt(9,7,6),"#2f3742",{at:[o+16,bn+100,a]}),n.add(new pt(12,9,20,9),l=>l.y>bn+16?"#dfe8ee":"#7d95a6",{at:[Nt(262),bn+10,34]}),n.add(new Et(34,15,20),"#c2452f",{at:[Nt(120),bn+7.5,40],rot:[0,.3,0]}),n.add(new Et(35,5,21),"#e8e0cf",{at:[Nt(120),bn+17,40],rot:[0,.3,0]}),n.build()}function o1(){let n=new rt,e="#e6a883",t="#f08a24",i="#c96a14",s="#f3f1ea",r="#27566b",o="#4b3526",a="#36506a";for(let c of[-1,1])n.add(new pt(7,6.4,24,7),a,{at:[c*1.5,21,c*9]}),n.add(new pt(7.6,8,14,7),o,{at:[c*1.5,8,c*9]}),n.add(new Et(20,7,13),o,{at:[c*1.5+5,3.5,c*9]});n.add($t([{x:0,up:15,down:17,side:18},{x:14,up:16,down:18,side:19},{x:30,up:13,down:14,side:18},{x:38,up:7,down:8,side:9}],9),c=>c.y<36?i:t,{at:[0,30,0],rot:[0,0,Math.PI/2]}),n.add(new pt(18.6,18.6,4,9),"#5a3a22",{at:[1,39,0],scale:[.95,1,1]});let l=[Kn.x,Kn.y,0];n.add(vn([[2,62,17],[17,49,18],[Kn.x-13,Kn.y-7,4]],7,5.4,7),t),n.add(vn([[2,62,-17],[20,54,-14],[Kn.x-3,Kn.y-1,-3]],7,5.4,7),i),n.add(new lt(5.6,1),e,{at:[Kn.x-11,Kn.y-6,3]}),n.add(new lt(5.6,1),e,{at:l}),n.add(new lt(13,1),e,{at:[5,82,0],scale:[1,1.05,.95]}),n.add(new lt(3.6,1),"#d98a6a",{at:[19,82,0]}),n.add(new lt(12.5,1),s,{at:[9,72,0],scale:[.95,.98,1.02]}),n.add(new Et(4,3,15),s,{at:[17.4,77.6,0]});for(let c of[-1,1])n.add(new It(1.7,6,5),"#1b2128",{at:[16.4,86,c*5.4]}),n.add(new Et(2.4,1.8,6),s,{at:[16.8,90,c*5.4],rot:[c*.15,0,0]});return n.add(new pt(8.5,14.4,14,9),r,{at:[3,99,0],rot:[0,0,.08]}),n.add(new pt(14.8,14.8,5.5,9),"#3d7d95",{at:[4,92,0],rot:[0,0,.08]}),n.add(new lt(4.6,1),"#e9f1f4",{at:[2,108,0]}),n.build()}function a1(){return new rt().add(new lt(9.5,2),n=>n.y>.8?"#ef3f3a":n.y>-1.4?"#1d2530":"#fbfbf6").add(new pt(1.3,1.3,13,5),"#fbd24e",{at:[0,13,0]}).build()}function l1(){let n=new rt;n.add($t([{x:-11,up:1,down:1,side:1},{x:-5,up:5,down:5,side:5},{x:3,up:6,down:6,side:6},{x:10,up:2,down:2,side:2}],7),e=>e.y>2?"#ff5a3c":"#ffd84d",{rot:[0,0,Math.PI/2],at:[0,2,0]});for(let e of[-1,1])n.add(new It(1.7,6,5),"#10151c",{at:[2.4,7,e*4.6]});n.add(new as(6.4,1.1,5,12,Math.PI*1.25),"#e6edf3",{at:[-1,-14,0],rot:[0,0,Math.PI*.95]}),n.add(new pt(1,1,8,5),"#e6edf3",{at:[5.2,-10.5,0]});for(let e=0;e<6;e++)n.add(new Jt(1.5,14,3),e%2?"#fff3b0":"#ff9d5c",{at:[Math.cos(e)*3,-13,Math.sin(e)*3],rot:[.12*Math.sin(e),0,Math.PI+.12*Math.cos(e)]});return n.build()}var xc=class{constructor(){this.group=new Wt;this.rodGeo=new Bt;this.rodMat=new zi({flatShading:!0});let e=Eo(),t=new $e(r1(),e);this.angler=new $e(o1(),e),this.angler.position.set(ag,bn,0),this.float=new $e(a1(),e),this.lure=new $e(l1(),new zi({vertexColors:!0,flatShading:!0,emissive:"#3a2a10"})),t.castShadow=t.receiveShadow=this.angler.castShadow=this.angler.receiveShadow=!0,this.rodGeo.setAttribute("position",new Pt(new Float32Array((_c+1)*ci*3),3));let i=[];for(let l=0;l<_c;l++)for(let c=0;c<ci;c++){let h=l*ci+c,d=l*ci+(c+1)%ci;i.push(h,d,h+ci,d,d+ci,h+ci)}this.rodGeo.setIndex(i);let s=new $e(this.rodGeo,this.rodMat);s.frustumCulled=!1;let r=Nt(290),o=bn+91,a=-110;this.lamp=new $e(new lt(6.5,1),new Xn({color:"#ffd98a"})),this.lampGlow=new $e(new Yn(210,210),fc()),this.lamp.position.set(r,o,a),this.lampGlow.position.set(r,o,a),this.lampGlow.material.uniforms.uColor.value.set("#ff9c3a"),this.lampGlow.renderOrder=15,this.group.add(t,this.angler,s,this.float,this.lure,this.lamp,this.lampGlow)}update(e){let t=p.hook,i=p.time,s=-Math.sin(i*Wp*2.4)*Xp+p.rodBend*s1;this.angler.rotation.set(0,-.16,s),this.angler.scale.y=1+Math.sin(i*1.9)*.006;let r=Math.cos(s),o=Math.sin(s);this.updateRod(ag+Kn.x*r-Kn.y*o,bn+Kn.x*o+Kn.y*r),this.rodMat.color.set(Xo(p.rodCosmetic).rodColor);let a=1-e,l=.25+.75*a;this.lamp.material.color.set("#8a7a58").lerp(new we("#ffe2a0"),l),this.lampGlow.material.uniforms.uAlpha.value=.9*Math.max(0,a-.3)*(.9+.1*Math.sin(i*7));let c=p.phase==="sinking"||p.phase==="waiting"||p.phase==="biting",h=p.phase==="biting";this.float.visible=c,this.float.position.set(Nt(t.x),8-(h?Math.sin(i*30)*6:Math.sin(i*2.2)*2),0),this.float.rotation.set(0,0,h?Math.sin(i*21)*.35:Math.sin(i*1.6)*.12),p.phase==="ready"||p.phase==="shop"||p.phase==="over"?this.lure.position.set(Nt(N.ROD_X+3),26,0):this.lure.position.set(Nt(t.x),Nn(t.y),0),this.lure.rotation.set(0,t.jigT>0?i*14:i*.9,Math.sin(i*1.4)*.12)}updateRod(e,t){let i=gc(p.rodBend),s=Nt(Os.x),r=Nn(Os.y),o=Nt(i.x),a=Nn(i.y),l=this.rodGeo.getAttribute("position"),c=Math.hypot(s-e,r-t)||1,h=e-(s-e)/c*16,d=t-(r-t)/c*16;for(let u=0;u<=_c;u++){let g=u/_c,x=1-g,v=x*x*h+2*x*g*s+g*g*o,_=x*x*d+2*x*g*r+g*g*a,f=2*x*(s-h)+2*g*(o-s),b=2*x*(r-d)+2*g*(a-r),R=Math.hypot(f,b)||1,T=u<=2?3.4:2.3-1.5*g;for(let A=0;A<ci;A++){let E=A/ci*Math.PI*2,y=Math.cos(E)*T;l.setXYZ(u*ci+A,v-b/R*y,_+f/R*y,Math.sin(E)*T)}}l.needsUpdate=!0}};var Sn=(n,e)=>gt(n,"#ffffff",e),Wi=(n,e)=>gt(n,"#000000",e),Us=n=>e=>[n*Math.pow(be(.5-e.x,0,1.1),1.7),0,0];function vr(n,e,t,i,s,r=0,o="#f7fbff"){for(let a of[-1,1])n.add(new It(s,7,5),o,{at:[e,t,a*i],move:Us(r)}),n.add(new It(s*.62,6,5),"#0d1118",{at:[e+s*.28,t,a*(i+s*.52)],move:Us(r)})}function Dn(n,e){let t=new rt,i=Us(e.amp??.16),s=e.back??Wi(n.color,.18),r=e.belly??Sn(n.color,.5),o=e.fin??n.accent,a=-.3,l=.5,c=15,h=e.height/2,d=e.width/2,u=e.blunt??1.3,g=A=>e.long?Math.min(1,.25+A*2.4,.42+(1-A)*4.5):Math.pow(Math.sin(Math.PI*Math.pow(be(A,.02,.98),u)),.68),x=Array.from({length:c+1},(A,E)=>{let y=E/c,M=Math.max(g(y),y<.5?.24:.16);return{x:a+(l-a)*y,up:h*M,down:h*M*.95,side:d*M}}),v=A=>{let E=(A.x-a)/(l-a),y=A.y>h*.42?s:A.y<-h*.36?r:n.color;return e.pattern?e.pattern(E,A,y):y};t.add($t(x,10),v,{move:i});let _=e.tailSize??1,f=Math.max(.12,e.height*.55)*_,b=a+.03;e.tail==="fan"?t.fan([[b,0,0],[b-.1,f,0],[b-.2,f*.72,0],[b-.225,0,0],[b-.2,-f*.72,0],[b-.1,-f,0]],o,{move:i}):e.tail==="point"?t.fan([[b+.05,h*.3,0],[b-.21,0,0],[b+.05,-h*.3,0]],o,{move:i}):(t.fan([[b,.02,0],[b-.21,f,0],[b-.12,0,0]],o,{move:i}),t.fan([[b,-.02,0],[b-.12,0,0],[b-.21,-f,0]],Wi(o,.12),{move:i}));let R=e.dorsal??"sail";if(R==="ribbon")t.fan([[.26,h*.8,0],[.18,h*1.55,0],[-.1,h*1.7,0],[a,h*1,0],[a,0,0]],o,{move:i}),t.fan([[.02,-h*.8,0],[-.08,-h*1.45,0],[a,-h*.9,0],[a,0,0]],Wi(o,.1),{move:i});else{let A=R==="sail"?1:.55;t.fan([[.2,h*.8,0],[.09,h*(.95+.62*A),0],[-.08,h*(.9+.45*A),0],[-.21,h*.36,0],[0,h*.3,0]],o,{move:i}),t.fan([[0,-h*.85,0],[-.09,-h*(.9+.5*A),0],[-.2,-h*.32,0],[-.05,-h*.3,0]],Wi(o,.1),{move:i})}for(let A of[-1,1])t.fan([[.19,-h*.12,A*d*.92],[.05,-h*.05,A*(d+.09)],[.03,-h*.55,A*(d+.08)],[.13,-h*.42,A*d*.9]],Sn(o,.12),{move:E=>[i(E)[0],be((Math.abs(E.z)-d)/.09,0,1)*.035,0]});let T=e.eye??be(e.height*.1,.018,.042);return vr(t,.345,h*.24,d*Math.max(.35,g(.81))*.92,T,e.amp??.16),e.extra?.(t,i),t.build()}var lg=(n,e,t)=>(i,s,r)=>n.some(o=>Math.abs(i-o)<e)?t:r;function yr(n,e){let t=new rt,i=Us(.15),s=e.height/2,r=e.width/2,o=e.belly??"#eef3f6",a=[[-.36,.17],[-.26,.32],[-.12,.66],[.04,.95],[.16,1],[.28,.88],[.38,.62],[.46,.32],[.5,.06]];t.add($t(a.map(([c,h])=>({x:c,up:s*h,down:s*h*.85,side:r*h,y:c>.3?(c-.3)*.06:0})),10),c=>c.y<-s*.22?o:e.stripes&&c.y>-s*.1&&Math.sin(c.x*62)>.35?n.accent:c.y>s*.5?Wi(n.color,.14):n.color,{move:i}),t.fan([[-.33,.02,0],[-.42,.13,0],[-.5,.235,0],[-.445,.05,0],[-.42,0,0]],n.accent,{move:i}),t.fan([[-.33,-.01,0],[-.42,0,0],[-.47,-.125,0],[-.4,-.06,0]],n.accent,{move:i});let l=(c,h,d,u,g)=>{let x=[c-d*.62,h+u,0],v=[c+d*.5,h-.012,0],_=[c-d*.5,h-.02,0];t.fan([v,x,_,[c-d*.1,h-.02,g]],n.accent,{move:i}),t.fan([v,[c-d*.1,h-.02,-g],_,x],Wi(n.accent,.12),{move:i})};l(.07,s*.94,.17,.135,.016),l(-.235,s*.36,.07,.045,.008);for(let c of[-1,1]){t.fan([[.18,-s*.42,c*r*.8],[.05,-s*.42-.07,c*(r+.17)],[0,-s*.42-.075,c*(r+.17)],[.06,-s*.42,c*r*.8]],n.accent,{move:h=>[i(h)[0],be((Math.abs(h.z)-r)/.17,0,1)*.014,0]});for(let h=0;h<4;h++)t.add(new Et(.005,s*.62,.004),Wi(n.color,.55),{at:[.225+h*.022,0,c*r*(.985-h*.035)],rot:[0,0,-.18]})}if(e.hammer){t.add($t([{x:-.19,up:.018,down:.014,side:.036},{x:0,up:.034,down:.026,side:.052},{x:.19,up:.018,down:.014,side:.036}],8),c=>c.y<-.004?o:n.color,{at:[.455,.012,0],rot:[0,Math.PI/2,0]});for(let c of[-1,1])t.add(new It(.017,7,5),"#0d1118",{at:[.465,.015,c*.192]})}else vr(t,.375,s*.24,r*.6,.0135,0,e.glow??"#dfe7ec");if(e.teeth){t.add(new Et(.1,.012,r*1),"#5a1c24",{at:[.392,-s*.36,0],rot:[0,0,.14]});for(let c=0;c<6;c++)for(let h of[-1,1])t.add(new Jt(.007,.022,3),"#ffffff",{at:[.352+c*.017,-s*.36+c*.0022,h*r*(.54-c*.055)],rot:[Math.PI,0,0]})}if(e.spikes){for(let c=0;c<8;c++)t.add(new Jt(.012,.055,4),n.accent,{at:[.3-c*.075,s*(.98-Math.abs(c-2)*.12),0],rot:[0,0,.5],move:i,extra:[0,.8]});for(let c=0;c<9;c++)for(let h of[-1,1])t.add(new It(.01,5,4),e.glow??n.accent,{at:[.3-c*.065,-s*.05,h*r*(.95-Math.abs(c-2)*.095)],move:i,extra:[0,1]})}return t.build()}function hg(n){let e=new rt,t=Us(.13),i=.085,s=.055,r=[[-.34,.16],[-.22,.42],[-.05,.82],[.08,1],[.18,.9],[.26,.55],[.31,.22]];e.add($t(r.map(([a,l])=>({x:a,up:i*l,down:i*l,side:s*l})),10),a=>a.y<-i*.25?"#e8f1f8":a.y>i*.35?n.accent:Math.sin(a.x*58)>.62?Sn(n.color,.45):n.color,{move:t}),e.add(new Jt(.016,.21,6),n.accent,{at:[.4,.004,0],rot:[0,0,-Math.PI/2]});let o=[[.17,i*.75,0],[.13,i+.125,0],[.05,i+.105,0],[-.04,i+.07,0],[-.15,i+.03,0],[-.24,i*.35,0],[0,i*.4,0]];e.fan(o,gt(n.accent,n.color,.35),{move:t}),e.fan([[-.32,.01,0],[-.44,.15,0],[-.5,.2,0],[-.41,0,0]],n.accent,{move:t}),e.fan([[-.32,-.01,0],[-.41,0,0],[-.5,-.2,0],[-.44,-.15,0]],n.accent,{move:t});for(let a of[-1,1])e.fan([[.17,-.03,a*s*.85],[.02,-.1,a*(s+.08)],[.11,-.04,a*s*.9]],n.accent,{move:l=>[0,be((Math.abs(l.z)-s)/.08,0,1)*.02,0]});return vr(e,.235,.014,s*.6,.016),e.build()}function ug(n){let e=new rt,t=Us(.14),i="#4c6b7c",s=[[-.34,.03,.02],[-.22,.075,.05],[-.06,.17,.12],[.12,.235,.18],[.28,.22,.19],[.38,.13,.15]];e.add($t(s.map(([r,o,a])=>({x:r,up:o,down:o*.8,side:a})),10),r=>r.y>.09?i:r.y<-.09?Sn(n.color,.18):n.color,{move:t}),e.add(new lt(1,1),"#6d2436",{at:[.33,-.035,0],scale:[.1,.085,.135]}),e.add($t([{x:.1,up:.03,down:.05,side:.14},{x:.3,up:.022,down:.045,side:.17},{x:.45,up:.012,down:.02,side:.09}],8),n.color,{at:[0,-.13,0],rot:[0,0,.12]});for(let r=0;r<9;r++){let o=(r/8-.5)*2.5,a=.3+Math.cos(o)*.125,l=Math.sin(o)*.145;e.add(new Jt(.011,.075,4),"#f6fbff",{at:[a,-.055,l],rot:[0,0,.1]}),r%2&&e.add(new Jt(.01,.055,4),"#f6fbff",{at:[a-.01,.045,l*.95],rot:[Math.PI,0,0]})}e.fan([[-.31,0,0],[-.46,.13,0],[-.5,.05,0],[-.5,-.05,0],[-.46,-.13,0]],n.accent,{move:t}),e.fan([[0,.17,0],[-.1,.25,0],[-.22,.13,0],[-.2,.05,0]],n.accent,{move:t});for(let r of[-1,1])e.fan([[.06,-.03,r*.13],[-.08,.02,r*.24],[-.09,-.08,r*.23]],n.accent,{move:o=>[0,be((Math.abs(o.z)-.13)/.1,0,1)*.03,0]});return e.add(vn([[.16,.21,0],[.24,.36,0],[.38,.41,0],[.47,.33,0]],.011,.006,5),i),e.add(new lt(.036,1),n.accent,{at:[.475,.305,0],extra:[0,2.2]}),vr(e,.29,.125,.135,.028),e.build()}function td(n,e){if(e)return Dn(n,{height:.3,width:.17,fin:"#ffd9b8",back:"#b0301f",belly:"#ffd9c2",tail:"fan",dorsal:"low",pattern:(a,l,c)=>Math.sin(a*34)>.1?"#fff0e2":c,extra:(a,l)=>{for(let c=0;c<9;c++){let h=.24-c*.052;a.add(new Jt(.009,.26,4),d=>Math.sin(d.y*90)>0?"#ff5a3c":"#fff0e2",{at:[h,.24-Math.abs(c-3)*.012,0],rot:[0,0,.12+c*.09],move:l,extra:[.25,0]});for(let d of[-1,1])a.fan([[.16,-.02,d*.08],[.1-c*.045,.13-c*.045,d*(.28-c*.008)],[.08-c*.045,.1-c*.045,d*(.25-c*.008)]],c%2?"#ff5a3c":"#fff0e2",{move:u=>[0,be((Math.abs(u.z)-.08)/.2,0,1)*.02,0],extra:[.25,0]})}}});let t=new rt,i=.27,s=Us(.1);t.add(new lt(i,2),a=>a.y<-.07?"#fff8e2":a.y>.12&&Math.sin(a.x*40)*Math.cos(a.z*40)>.1?n.accent:n.color,{at:[.06,0,0],scale:[1.14,.92,.95],extra:[.5,0]});let r=new lt(1,1).getAttribute("position"),o=new Set;for(let a=0;a<r.count;a++){let l=new B().fromBufferAttribute(r,a).normalize(),c=l.toArray().map(x=>x.toFixed(2)).join();if(o.has(c)||l.x>.86)continue;o.add(c);let h=[.06+l.x*i*1.17,l.y*i*.95,l.z*i*.98],d=Math.atan2(l.y,Math.hypot(l.x,l.z))-Math.PI/2,u=Math.atan2(-l.z,l.x),g=new Jt(.015,.075,4);g.rotateZ(d),g.rotateY(u),t.add(g,n.accent,{at:h,extra:[.72,0]})}t.fan([[-.22,0,0],[-.4,.12,0],[-.44,0,0],[-.4,-.12,0]],n.accent,{move:s}),t.fan([[-.06,.24,0],[-.16,.33,0],[-.21,.17,0]],n.accent,{extra:[.5,0]});for(let a of[-1,1])t.fan([[.08,0,a*.24],[-.06,.06,a*.34],[-.06,-.08,a*.34]],n.accent,{move:l=>[0,be((Math.abs(l.z)-.24)/.1,0,1)*.04,0],extra:[.5,0]});t.add(new as(.032,.014,5,8),"#d99a5a",{at:[.365,-.03,0],rot:[0,Math.PI/2,0],extra:[.5,0]});for(let a of[-1,1])t.add(new It(.058,8,6),"#f7fbff",{at:[.245,.085,a*.165],extra:[.5,0]}),t.add(new It(.036,7,5),"#0d1118",{at:[.262,.087,a*.195],extra:[.5,0]});return t.build()}function Ro(n,e,t=!1){let i=new rt,s=e==="octopus"?8:9,r=e==="cuttle"?.24:e==="octopus"?.46:.4,o=e==="octopus"?.02:-.1,a=Sn(n.color,.35);if(e==="octopus")i.add(new lt(1,2),c=>Math.sin(c.x*50)*Math.cos(c.y*44)>.45?a:n.color,{at:[.27,.06,0],scale:[.23,.2,.19],rot:[0,0,.25]}),i.add(new lt(1,1),n.color,{at:[.08,0,0],scale:[.12,.11,.12]});else{let c=e==="cuttle"?.13:.105;i.add($t([[o,.62],[.02,.95],[.16,1],[.32,.72],[.43,.34],[.5,.04]].map(([d,u])=>({x:d,up:c*u,down:c*u,side:c*u*(e==="cuttle"?.75:.95)})),9),d=>e==="cuttle"&&Math.sin(d.x*60+d.y*14)>.35?n.accent:d.y<-c*.4?a:n.color);for(let d of[-1,1]){let u=g=>[0,be((Math.abs(g.z)-.04)/.16,0,1)*.035,0];e==="cuttle"?i.fan([[.18,0,d*.08],[.46,0,d*.05],[.36,0,d*.17],[.14,0,d*.19],[-.06,0,d*.14]],a,{move:u}):i.fan([[.24,0,d*.05],[.5,0,d*.015],[.4,0,d*.21],[.3,0,d*.17]],n.accent,{move:u})}i.add(new lt(1,1),n.color,{at:[o-.03,0,0],scale:[.075,.085,.09]})}for(let c=0;c<s;c++){let h=c/s*Math.PI*2,d=e!=="octopus"&&c%4===1?1.12:1,u=e==="octopus"?.09:.045,g=e==="octopus"?.21:.1,x=v=>[o-.03-r*d*v,Math.cos(h)*(u+g*Math.sin(v*2.2)),Math.sin(h)*(u+g*Math.sin(v*2.2))];i.add(vn([0,.25,.5,.75,1].map(x),e==="octopus"?.036:.019,.005,5),v=>c%2?n.accent:v.x<o-r*.7?a:n.color,{move:v=>[0,0,Math.pow(be((o-v.x)/r,0,1.2),1.4)*.055],extra:t?v=>[0,be((o-v.x)/r,0,1)]:[0,0]})}if(t)for(let c=0;c<6;c++)for(let h of[-1,1])i.add(new It(.011,5,4),"#e0c6ff",{at:[.02+c*.065,.015,h*(.103-Math.max(0,c-2)*.018)],extra:[0,1.6]});let l=e==="octopus"?.09:o-.02;return vr(i,l,e==="octopus"?.1:.015,e==="octopus"?.145:.075,.034),i.build()}function yc(n,e){let t=new rt,i=e==="sting"?.36:.52,s=e==="void"?"#7a55c0":"#eef2f4",r=l=>[0,Math.pow(be(Math.abs(l.z)/i,0,1),1.5)*(e==="sting"?.07:.15),0],o=l=>e==="sting"?[.4*Math.sqrt(1-l*l*.96),-.18*Math.sqrt(1-l*l*.9)]:[.3-.22*l-.14*l*l,-.16+.1*Math.sin(l*Math.PI)-.09*l*l],a=7;for(let l of[-1,1])for(let c=0;c<a;c++){let h=c/a,d=(c+1)/a,[u,g]=o(h),[x,v]=o(d),_=A=>.062*Math.pow(1-A,.8)+.004,f=(u+g)/2,b=(x+v)/2,R=l*i*h,T=l*i*d;for(let[A,E]of[[1,n.color],[-1,s]]){let y=_(h)*A*(A<0?.5:1),M=_(d)*A*(A<0?.5:1),I=P=>A<0?E:e==="sting"?Math.sin(P.x*55)*Math.cos(P.z*48)>.35?Sn(n.color,.35):n.color:Math.abs(P.z)>.1&&Math.abs(P.z)<.24&&P.x>.02?n.accent:n.color;t.fan([[u,0,R],[x,0,T],[b,M,T],[f,y,R]],I,{move:r,extra:e==="void"&&A>0?[0,.35]:[0,0]}),t.fan([[f,y,R],[b,M,T],[v,0,T],[g,0,R]],A<0?E:Wi(n.color,.12),{move:r})}}if(t.add(vn([[-.14,.01,0],[-.28,.012,0],[-.4,0,0],[-.5,.012,0]],.018,.004,5),Wi(n.color,.2),{move:l=>[be(-.14-l.x,0,1)*.16,0,0]}),e==="sting")t.add(new Jt(.007,.07,4),"#f0e6c8",{at:[-.33,.025,0],rot:[0,0,1.2]});else for(let l of[-1,1])t.add($t([{x:0,up:.02,down:.02,side:.016},{x:.12,up:.026,down:.012,side:.008}],5),n.accent,{at:[.29,-.004,l*.075],rot:[0,l*.16,-.12]});return vr(t,e==="sting"?.22:.27,.052,e==="sting"?.065:.098,.016,0,e==="void"?"#f0b0ff":"#f7fbff"),t.build()}function nd(n,e){let t=new rt,i=e?.23:.33,s=e?.42:.34,r=e?4:10,o=e?[[0,1],[.35,1.02],[.7,.9],[.92,.6],[1,.05]]:[[0,1],[.25,.98],[.55,.82],[.82,.5],[1,.04]];t.add($t(o.map(([l,c])=>({x:.05+s*l,up:i*c,down:i*c,side:i*c})),r),l=>l.y>.05+s*.72?Sn(n.color,.5):Math.sin(Math.atan2(l.z,l.x)*(e?4:8))>.4?n.accent:n.color,{rot:[0,0,Math.PI/2],extra:l=>[.55*be(1-(l.y-.05)/s,.2,1),.35]});for(let l=0;l<4;l++)t.add(new It(.045,6,5),Sn(n.accent,.4),{at:[Math.cos(l*1.57+.4)*i*.42,.05+s*.8,Math.sin(l*1.57+.4)*i*.42],extra:[.4,.8]});let a=e?8:10;for(let l=0;l<a;l++){let c=l/a*Math.PI*2+.3,h=i*(l%2?.86:.45),d=l%2?.46:.34;t.add(vn([0,.33,.66,1].map(u=>[Math.cos(c)*h*(1-u*.25),.06-d*u,Math.sin(c)*h*(1-u*.25)]),l%2?.012:.026,.004,4),l%2?n.accent:Sn(n.color,.3),{move:u=>[0,0,be((.06-u.y)/d,0,1)*.07],extra:[0,.25]})}return t.build()}function dg(n){let e=new rt;e.add($t([{x:-.27,up:.03,down:.04,side:.09},{x:-.15,up:.15,down:.08,side:.18},{x:.15,up:.15,down:.08,side:.18},{x:.27,up:.03,down:.04,side:.09}],9),t=>t.y<-.02?Sn(n.color,.45):t.y>.07?Sn(n.color,.12):n.color);for(let t of[-1,1]){for(let i=0;i<3;i++){let s=-.1+i*.085;e.add(vn([[t*.2,0,s],[t*.34,.06,s+.02],[t*.4,-.13,s+.04]],.02,.007,5),n.accent,{move:r=>[0,0,be((Math.abs(r.x)-.2)/.2,0,1)*.022]})}e.add(vn([[t*.2,.02,.12],[t*.34,.03,.18],[t*.38,.09,.21]],.026,.022,5),n.accent),e.add(new lt(1,1),n.color,{at:[t*.4,.14,.21],scale:[.075,.095,.05]}),e.add(new Jt(.03,.12,5),Sn(n.color,.25),{at:[t*.435,.245,.21],rot:[0,0,t*.28]}),e.add(new Jt(.022,.1,5),Sn(n.color,.25),{at:[t*.36,.235,.21],rot:[0,0,-t*.3]}),e.add(new pt(.01,.012,.09,5),n.accent,{at:[t*.075,.13,.13]}),e.add(new It(.03,7,5),"#f7fbff",{at:[t*.075,.185,.13]}),e.add(new It(.018,6,5),"#0d1118",{at:[t*.075,.187,.152]})}return e.build()}function c1(n){let e=new rt,t=0;for(let i=0;i<7;i++){let s=.21*Math.pow(.76,i);e.add(new lt(s,1),i%2?"#f0dcb8":n.color,{at:[-.1-.26*(1-Math.pow(.76,i)),.05+.42*(1-Math.pow(.76,i)),Math.sin(t)*s*.25]}),t+=1.3}e.add(new lt(1,1),"#e2704a",{at:[.13,-.05,0],scale:[.14,.09,.11]});for(let i of[-1,1]){for(let s=0;s<2;s++)e.add(vn([[.12-s*.1,-.07,i*.08],[.18-s*.12,-.03,i*.21],[.22-s*.14,-.18,i*.25]],.02,.007,5),"#c8552f",{move:()=>[0,0,.006]});e.add(new lt(1,1),"#f08a5c",{at:[.3,-.08,i*.1],scale:[.09,.055,.045]}),e.add(new pt(.008,.01,.1,5),"#e2704a",{at:[.2,.07,i*.045]}),e.add(new It(.026,7,5),"#f7fbff",{at:[.205,.125,i*.045]}),e.add(new It(.016,6,5),"#0d1118",{at:[.224,.127,i*.05]})}return e.build()}function h1(n){let e=new rt;for(let t=0;t<5;t++){let i=t/5*Math.PI*2+Math.PI/2;e.add($t([{x:0,up:.13,down:.13,side:.075},{x:.24,up:.085,down:.085,side:.05},{x:.47,up:.02,down:.02,side:.015}],7),s=>s.z>.03?Sn(n.color,.22):n.color,{rot:[0,0,i],move:s=>[0,0,Math.pow(Math.hypot(s.x,s.y)/.47,2)*.02]});for(let s=1;s<5;s++)e.add(new It(.022-s*.003,5,4),"#fff0c4",{at:[Math.cos(i)*s*.09,Math.sin(i)*s*.09,.075-s*.011]})}return e.build()}function fg(n){let e=new rt;e.add(new pt(.15,.14,.46,9),t=>t.y>.33?n.accent:n.color,{at:[-.14,.16,0]}),e.add(new pt(.115,.115,.02,9),"#17120d",{at:[-.14,.392,0]}),e.add($t([{x:-.3,up:.1,down:.09,side:.13},{x:.02,up:.15,down:.09,side:.14},{x:.24,up:.1,down:.09,side:.15},{x:.38,up:.03,down:.08,side:.09}],9),n.color,{at:[0,-.1,0]}),e.add(new Et(.66,.05,.27),n.accent,{at:[.04,-.2,0]}),e.add(new Et(.16,.05,.25),n.accent,{at:[-.21,-.245,0]});for(let t=0;t<4;t++)e.add(new Et(.03,.016,.15),"#d8c9a8",{at:[.012,.28-t*.085,0],rot:[.25*(t%2?1:-1),0,0]});return e.add(vn([[.1,.02,.1],[.16,.1,.17],[.12,.21,.18]],.018,.005,4),"#3f9a58"),e.build().scale(1.35,1.35,1.35)}function pg(n){let e=new rt;e.add(new pt(.25,.25,.68,12,4),t=>Math.abs(t.y)<.17?"#b8432f":Math.sin(t.x*31+t.y*23)>.72?"#8a5a34":n.color);for(let t of[-.34,.34])e.add(new as(.25,.018,5,12),"#d8dfe2",{at:[0,t,0],rot:[Math.PI/2,0,0]});return e.add(new pt(.23,.23,.02,12),"#c8d0d4",{at:[.09,.44,0],rot:[0,0,-.9]}),e.add(new pt(.225,.225,.01,12),"#23282b",{at:[0,.336,0]}),e.build()}var u1={sardine:n=>Dn(n,{height:.21,width:.1,back:"#5b86ad",belly:"#ffffff",pattern:(e,t,i)=>Math.abs(t.y-.03)<.02&&e<.8?"#8fd0ff":i}),minnow:n=>Dn(n,{height:.17,width:.09,back:"#6c8397",belly:"#ffffff",eye:.028}),clown:n=>Dn(n,{height:.36,width:.17,back:"#f07a1c",belly:"#ffb469",fin:"#ff8a28",tail:"fan",pattern:(e,t,i)=>lg([.24,.5,.78],.055,"#fffaf2")(e,t,lg([.24,.5,.78],.1,"#26211f")(e,t,i))}),trout:n=>Dn(n,{height:.25,width:.14,back:"#57866f",belly:"#f4ead8",fin:"#c98a6a",pattern:(e,t,i)=>Math.abs(t.y)<.035?n.accent:t.y>.05&&Math.sin(e*60+t.y*90)>.6?"#2d4a3f":i}),bluegill:n=>Dn(n,{height:.42,width:.15,back:"#2c5a78",belly:"#f2a04a",fin:"#2c5a78",tail:"fan",tailSize:.8,pattern:(e,t,i)=>t.y>-.05&&Math.sin(e*40)>.55?"#3a7598":e>.66&&e<.72&&t.y>0?"#15202a":i}),damsel:n=>Dn(n,{height:.38,width:.15,back:"#1c54b8",belly:"#5fb0ff",fin:"#ffd23f",tailSize:.8,pattern:(e,t,i)=>e<.16?"#ffd23f":i}),napoleon:n=>Dn(n,{height:.4,width:.2,blunt:1.7,back:"#2c5f78",belly:"#8fd0c0",fin:"#2f8f8a",tail:"fan",tailSize:.7,dorsal:"low",pattern:(e,t,i)=>e>.76&&Math.sin(t.y*90+t.x*50)>.3?n.accent:Math.sin(e*44)*Math.cos(t.y*40)>.6?"#69c0b0":i,extra:e=>{e.add(new lt(1,1),"#3f8aa0",{at:[.3,.135,0],scale:[.14,.105,.075]});for(let t of[-.022,.022])e.add(new Et(.05,.03,.1),"#e8a088",{at:[.475,t-.03,0]})}}),eel:n=>Dn(n,{height:.085,width:.07,long:!0,amp:.3,back:n.accent,belly:"#fff7b0",fin:n.accent,tail:"point",dorsal:"ribbon",eye:.015,pattern:(e,t,i)=>Math.sin(e*40)>.75&&t.y<.03?"#fffbe0":i,extra:(e,t)=>{for(let i=0;i<7;i++)for(let s of[-1,1])e.add(new It(.009,5,4),"#9ffcff",{at:[.3-i*.085,.005,s*.034],move:t,extra:[0,1.4]})}}),moray:n=>Dn(n,{height:.125,width:.09,long:!0,amp:.28,back:"#2c4a2c",belly:"#a8b86a",fin:"#54713a",tail:"point",dorsal:"ribbon",eye:.017,pattern:(e,t,i)=>Math.sin(e*52+t.y*30)*Math.cos(t.y*80+e*21)>.25?"#d2c26a":i,extra:e=>{e.add(new Et(.1,.012,.05),"#611f2a",{at:[.445,-.022,0]});for(let t=0;t<4;t++)for(let i of[-1,1])e.add(new Jt(.005,.022,3),"#ffffff",{at:[.415+t*.02,-.012,i*.021],rot:[Math.PI,0,0]})}}),lantern_ghost:n=>Dn(n,{height:.27,width:.14,back:"#0d5c56",belly:"#0b3d44",fin:"#7ffff0",eye:.05,pattern:(e,t,i)=>Math.sin(e*30)>.8?"#8ffff2":i,extra:(e,t)=>{for(let i=0;i<8;i++)for(let s of[-1,1])e.add(new It(.012,5,4),"#b8fff6",{at:[.32-i*.075,-.05+Math.abs(i-3)*.008,s*(.06-Math.abs(i-3)*.007)],move:t,extra:[0,2]})}}),jelly:n=>nd(n,!1),boxjelly:n=>nd(n,!0),crab:dg,hermitcrab:c1,seastar:h1,squid:n=>Ro(n,"squid"),channel_squid:n=>Ro(n,"squid",!0),cuttlefish:n=>Ro(n,"cuttle"),reefoctopus:n=>Ro(n,"octopus"),puffer:n=>td(n,!1),lionfish:n=>td(n,!0),stingray:n=>yc(n,"sting"),ray:n=>yc(n,"manta"),void_ray:n=>yc(n,"void"),reefshark:n=>yr(n,{height:.19,width:.15}),tigershark:n=>yr(n,{height:.22,width:.18,stripes:!0,teeth:!0}),hammer:n=>yr(n,{height:.19,width:.15,hammer:!0}),white:n=>yr(n,{height:.26,width:.22,teeth:!0}),abyssal_leviathan:n=>yr(n,{height:.27,width:.22,belly:"#454a6b",spikes:!0,teeth:!0,glow:"#d79bff"}),marlin:hg,angler:ug,boot:fg,can:pg},d1={fish:n=>Dn(n,{height:.28,width:.14}),jelly:n=>nd(n,!1),crab:dg,squid:n=>Ro(n,"squid"),puffer:n=>td(n,!1),ray:n=>yc(n,"manta"),shark:n=>yr(n,{height:.2,width:.16}),marlin:hg,angler:ug,boot:fg,can:pg},cg=new Map;function vc(n){let e=cg.get(n.id);return e||(e=(u1[n.id]??d1[n.shape])(n),cg.set(n.id,e)),e}var f1=null;function br(){return f1??(f1=Dn({id:"hidden",color:"#ffffff",accent:"#e8e8e8"},{height:.32,width:.17,dorsal:"low"}))}var p1=1.15,m1=-150,g1=30,mg=.38,_1=Math.PI*2,x1=new Set(["crab","seastar","jelly","boxjelly","can"]),gg=new Set(["crab","jelly","boot","can"]),id=(n,e)=>n.length*(.82+.36*e)*p1;function sd(n){return n.shape==="ray"?.85:n.id==="hammer"?.55:n.shape==="squid"?.35:.08}var bc=n=>x1.has(n.id),Sc=class{constructor(){this.group=new Wt;this.live=new Map;this.spare=[];this.nextSeed=1}update(e,t,i){for(let o of this.live.values())o.seen=!1;for(let o of p.fish){let a=o.mood!=="interested"&&o.mood!=="spooked";this.place(o,o,!N.HIDE_FISH,a,o.x,o.y,e,t,i)}let s=p.hook,r=p.phase==="reeling";if(s.fish&&(r||p.phase==="biting")){let o=s.fish,a=r||!N.HIDE_FISH,l=a&&(gg.has(o.species.shape)||bc(o.species)),c=id(o.species,o.sizeT),h=Math.PI+(l?0:r?.55+Math.sin(p.time*5)*.1:.3),d={x:0,y:0,dir:-1,angle:h,species:o.species,sizeT:o.sizeT,golden:o.golden,puff:o.puff,phantom:o.phantom,bodyPhase:r?o.bodyPhase:p.time*fp,finPhase:r?o.finPhase:p.time*pp},u=l?s.x:s.x-Math.cos(h)*c*.44,g=l?s.y+14+c*.3:s.y-Math.sin(h)*c*.44+8;this.place(o,d,a,!1,u,g,e,t,i)}else if(p.phase==="resolving"&&p.banner?.landed&&p.banner.species&&s.y<N.WATER_TOP+200){let o=p.banner.species,a=id(o,.5),l={x:0,y:0,dir:-1,angle:Math.PI+1.2,species:o,sizeT:.5,golden:p.banner.golden,bodyPhase:p.time*9,finPhase:p.time*12};this.place(p.banner,l,!0,!1,s.x+a*.16,s.y+a*.42,e,t,i)}for(let[o,a]of this.live)a.seen||(a.mesh.visible=!1,this.live.delete(o),this.spare.push(a))}take(e){let t=this.live.get(e);if(!t){if(t=this.spare.pop(),!t){let i=dc(),s=new $e(br(),i.material);s.rotation.order="YZX",s.castShadow=!0,s.frustumCulled=!1,t={mesh:s,mat:i,z:0,yaw:0,seed:0,seen:!0,fresh:!0},this.group.add(s)}t.seed=this.nextSeed++*2.399%(Math.PI*2),t.fresh=!0,this.live.set(e,t)}return t}place(e,t,i,s,r,o,a,l,c){let h=this.take(e),d=t.species,u=h.mat.u,g=p.time;h.seen=!0;let x=id(d,t.sizeT??.5),v=Nt(r),_=Nn(o),f=0;s&&(f=qe(m1,g1,.5+.5*Math.sin(g*.16+h.seed*3)),f=Math.max(f,Math.min(0,ng(_-x*.16,lc+10,c)))),h.z=h.fresh?f:qe(h.z,f,1-Math.exp(-a*(s?1.2:4)));let b=t.angle??(t.dir<0?Math.PI:0),R=Math.cos(b)<0,T=i&&bc(d),A=i&&gg.has(d.shape),E=T?Math.sin(g*.9+h.seed)*.3:R?mg-Math.PI:-mg;h.yaw=h.fresh?E:qe(h.yaw,E,1-Math.exp(-a*7)),h.fresh=!1;let y=0;if(i&&d.shape==="crab"&&(t.idleTicT||0)>0){let $=Lr-t.idleTicT;y=Math.sin($*sp*Math.PI*2)*ip*Math.sin(Math.PI*be($/Lr,0,1))}let M=cc(v+y,_,h.z,l,c),I=h.mesh;I.position.set(M.x,M.y,h.z);let P=A||T?d.shape==="jelly"?Math.sin(t.idleSpin||0)*.3:0:-Math.asin(be(Math.sin(b),-1,1));I.rotation.set((i?sd(d):.08)*Math.cos(h.yaw),h.yaw,P);let U=x*(qn-h.z)/qn,k=Math.min(1,(t.flinchT||0)/Nr)*lp;I.scale.set(U*(1+k),U*(1-k*.7),U*(1-k*.7)),I.geometry=i?vc(d):br(),u.uPhase.value=(t.bodyPhase||0)%_1,u.uFlap.value=(t.finPhase||0)%(Math.PI*2),u.uPuff.value=i&&t.puff||0,u.uGolden.value=t.golden?1:0,u.uDark.value=i?0:1,u.uBoost.value=i?.35:0;let O=be((o-N.WATER_TOP)/(N.VH-N.WATER_TOP),0,1),z=i?1:qe(.72,.48,O);t.phantom&&!i&&(z=Math.min(.92,z*1.6));let W=Math.max(-r,r-N.VW,0);z*=be(1-W/60,0,1),u.uFade.value=z,I.visible=z>.02}};var Mc=320,_g=new Map;function y1(n){let e=_g.get(n);return e||(e=new we(n.replace(/^rgba\(([^,]+,[^,]+,[^,]+),[^)]*\)$/,"rgb($1)")),_g.set(n,e)),e}var wc=class{constructor(){this.group=new Wt;this.drops=new hr(new lt(1,1),new Xn({transparent:!0,opacity:.9}),Mc);this.rings=new hr(new ao(.88,1,28).rotateX(-Math.PI/2),new Xn({transparent:!0,blending:Gi,depthWrite:!1,side:Xt}),Mc);this.at=new Zt;this.color=new we;for(let e of[this.drops,this.rings])e.frustumCulled=!1,e.count=0,e.setColorAt(0,this.color),this.group.add(e);this.drops.renderOrder=12,this.rings.renderOrder=11}update(){let e=0,t=0;for(let i of p.particles){let s=be(i.life/i.max,0,1);if(this.color.copy(y1(i.color)),i.ring){if(t>=Mc)continue;this.at.position.set(Nt(i.x),Nn(i.y)+5,0),this.at.scale.setScalar(i.r*1.5),this.at.updateMatrix(),this.rings.setMatrixAt(t,this.at.matrix),this.rings.setColorAt(t++,this.color.multiplyScalar(s*.8))}else{if(e>=Mc)continue;this.at.position.set(Nt(i.x),Nn(i.y),(i.max*9973%1-.5)*60),this.at.scale.setScalar(i.r*(.35+.75*Math.sqrt(s))),this.at.updateMatrix(),this.drops.setMatrixAt(e,this.at.matrix),this.drops.setColorAt(e++,this.color)}}for(let[i,s]of[[this.drops,e],[this.rings,t]])i.count=s,i.visible=s>0,i.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.needsUpdate=!0)}};var rd=8,xg=128,yg=256,v1=8,b1=12,S1=60,Sr=1.3,Tc=class{constructor(){this.shots=new Map;this.queue=new Map;this.scene=new Ts;this.cam=new As(-Sr/2,Sr/2,Sr/2,-Sr/2,.1,10);this.mat=dc();this.mesh=new $e(br(),this.mat.material);this.large=new Map;this.tick=0;let e=new Rs("#fff4e0",2.4);e.position.set(-1,2,2.5),this.scene.add(e,new Es("#e8f5ff","#6a8296",1.7),this.mesh),this.mesh.rotation.order="YZX",this.mesh.frustumCulled=!1,this.cam.position.set(0,0,4),this.mat.u.uInWater.value=0,this.mat.u.uTintColor.value=new we("#bee2ff")}get(e,t,i){let s=e?.id??"?",r=i>xg*1.25&&this.claimLarge(s+yg)?yg:xg,o=s+r,a=this.shots.get(o);a||this.shots.set(o,a=[]);let l=t/(Math.PI*2),c=Math.floor((l-Math.floor(l))*rd)%rd;return a[c]||this.queue.set(o+":"+c,{key:o,species:e,frame:c,size:r}),a[c]??a.find(Boolean)??null}claimLarge(e){if(!this.large.has(e)&&this.large.size>=b1){let t=[...this.large].find(([,i])=>this.tick-i>S1);if(!t)return!1;this.large.delete(t[0]),this.shots.delete(t[0])}return this.large.set(e,this.tick),!0}shoot(e){if(this.tick++,!this.queue.size)return;let t=e.domElement,i=e.getPixelRatio(),s=0;for(let[r,o]of this.queue){if(s++>=v1)break;this.queue.delete(r);let a=this.shots.get(o.key),l=Math.min(o.size,t.width,t.height);if(!a)continue;let c=o.species,h=this.mat.u,d=this.mesh;d.geometry=c?vc(c):br(),h.uDark.value=c?0:1,h.uPhase.value=h.uFlap.value=o.frame/rd*Math.PI*2;let u=c&&bc(c)?-.25:-.42;d.rotation.set(c?sd(c):.08,u,0);let g=d.geometry.boundingBox;d.position.set(0,-(g.min.y+g.max.y)/2,0),e.setViewport(0,0,l/i,l/i),e.setScissor(0,0,l/i,l/i),e.setScissorTest(!0),e.setClearColor(0,0),e.render(this.scene,this.cam);let x=document.createElement("canvas");x.width=x.height=l,x.getContext("2d").drawImage(t,0,t.height-l,l,l,0,0,l,l),a[o.frame]=x}e.setScissorTest(!1),e.setViewport(0,0,t.width/i,t.height/i)}};var od=class{constructor(e){this.renderer=e;this.scene=new Ts;this.camera=new cn;this.governor=new hc;this.world=new pc(this.scene);this.decor=new mc;this.dock=new xc;this.creatures=new Sc;this.effects=new wc;this.thumbs=new Tc;this.eyeX=0;this.eyeY=105;this.last=0;this.cssW=1;this.cssH=1;e.shadowMap.enabled=!0,e.shadowMap.type=Cs,this.camera.matrixAutoUpdate=!0,this.scene.add(this.decor.group,this.dock.group,this.creatures.group,this.effects.group),this.applyLevel()}resize(e,t){this.cssW=Math.max(1,e),this.cssH=Math.max(1,t),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,uc[this.governor.level].dpr)),this.renderer.setSize(this.cssW,this.cssH,!1)}applyLevel(){let e=uc[this.governor.level];this.world.sun.castShadow=e.shadows,this.world.setDecor(e.decor),this.decor.setExtras(e.decor),this.resize(this.cssW,this.cssH)}draw(e,t,i,s,r,o){let a=performance.now(),l=a-this.last,c=be(l/1e3,0,.05);if(this.last=a,this.thumbs.shoot(this.renderer),o)return;this.governor.sample(l)&&this.applyLevel();let h=p.hook,d=p.phase==="ready"||p.phase==="shop"||p.phase==="over",u=d?Math.sin(p.time*.16)*90:be((h.x-N.VW/2)/560,-1,1)*90,g=105-(d?0:be((h.y-N.WATER_TOP)/430,0,1)*25),x=1-Math.exp(-c*1.8);this.eyeX+=(u-this.eyeX)*x,this.eyeY+=(g-this.eyeY)*x;let v=tg(eg(e,t,i),this.eyeX,this.eyeY);this.camera.position.set(this.eyeX,this.eyeY,qn),this.camera.projectionMatrix.makePerspective(v.left,v.right,v.top,v.bottom,Zu,Q0),this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();let _=this.renderer.domElement,f=i/_.height;dn.uTime.value=p.time,dn.uView.value.set(e.offY,e.scale,i,f),this.decor.show(p.location),this.world.update(s,J0(s,r),$0(s,r),this.eyeX,this.eyeY,e.scale/f),this.dock.update(s),this.creatures.update(c,this.eyeX,this.eyeY),this.effects.update(),this.renderer.render(this.scene,this.camera)}},Co=null,ad=!1;function vg(n,e,t){try{Co=new od(new rc({canvas:n,antialias:!0,alpha:!0,powerPreference:"high-performance"}))}catch(i){return console.error(i),!1}return n.addEventListener("webglcontextlost",i=>{i.preventDefault(),ad=!0,n.style.visibility="hidden",e()}),n.addEventListener("webglcontextrestored",()=>{ad=!1,n.style.visibility="",t()}),!0}var Ec=()=>Co!==null,Ac=()=>ad,bg=(n,e)=>{Co?.resize(n,e)},Sg=(...n)=>{Co?.draw(...n)},Mg=(n,e,t)=>Co?.thumbs.get(n,e,t)??null;var _e={pressed:!1,justPressed:!1,justReleased:!1,hitTitleShop:!1,dx:0,dy:0,btn:0,px:0,py:0,stepX:0,stepY:0};function On(){return _e.justPressed?(_e.justPressed=!1,!0):!1}function Xi(){return _e.justReleased?(_e.justReleased=!1,!0):!1}function fn(n,e,t){return e>=n.x&&e<=n.x+n.w&&t>=n.y&&t<=n.y+n.h}var wg=window.matchMedia("(pointer: coarse)").matches,Mn={x:40,y:N.VH-214,s:74,gap:6,base:74},ld=[{id:"up",dx:0,dy:-1,cx:1,cy:0,glyph:"\u25B2"},{id:"down",dx:0,dy:1,cx:1,cy:2,glyph:"\u25BC"},{id:"left",dx:-1,dy:0,cx:0,cy:1,glyph:"\u25C0"},{id:"right",dx:1,dy:0,cx:2,cy:1,glyph:"\u25B6"}];function cd(n){return{x:Mn.x+n.cx*(Mn.s+Mn.gap),y:Mn.y+n.cy*(Mn.s+Mn.gap),w:Mn.s,h:Mn.s}}function Tg(n,e){if(p.phase!=="waiting"&&p.phase!=="sinking")return null;for(let t of ld){let i=cd(t);if(n>=i.x&&n<=i.x+i.w&&e>=i.y&&e<=i.y+i.h)return t}return null}var wn=n=>p.upgrades[n]||0,Ai={zoneWidth:n=>Math.min(.62,n*(1+nh*wn("hook"))),grip:n=>n*Math.pow(ih,wn("line")),pull:n=>n*(1+sh*wn("reel")),biteRadius:()=>N.BITE_RADIUS*(1+rh*wn("lure")),interestDelay:()=>N.INTEREST_DELAY*Math.pow(df,wn("lure")),reactWindow:()=>N.REACT_WINDOW+oh*wn("nerve"),bitePower:n=>Math.min(.98,n+ah*wn("bait")+(Vs()?N.NIGHT_BITE_BONUS:0)+(ys()?N.STORM_BITE_BONUS:0))},Rc=n=>wn(n)>=Ci?null:th[wn(n)],pn=n=>p.skills[n]||0,Cc=n=>pn(n)>=ts?null:lh[pn(n)],hd=()=>Vn.find(n=>n.id===p.baitId)??Vn[0];function Eg(n){let e=pn("haul");return e?1+Math.min(n.inZoneT/mf,1)*hh*e:1}Pp(wn,pn);var At={ctx:null,muted:!1};function Pc(){if(At.ctx){At.ctx.state==="suspended"&&At.ctx.resume();return}let n=window.AudioContext||window.webkitAudioContext;if(n)try{At.ctx=new n,M1()}catch{At.ctx=null}}function hi(n,e,t,i,s){if(!At.ctx||At.muted)return;let r=At.ctx.currentTime,o=At.ctx.createOscillator(),a=At.ctx.createGain();o.type=i,o.frequency.setValueAtTime(n,r),o.frequency.exponentialRampToValueAtTime(Math.max(40,e),r+t),a.gain.setValueAtTime(1e-4,r),a.gain.exponentialRampToValueAtTime(s,r+.015),a.gain.exponentialRampToValueAtTime(1e-4,r+t),o.connect(a).connect(At.ctx.destination),o.start(r),o.stop(r+t+.02)}var Ag=!1,ud=null,dd=null,Pg=.012,Ig=.006,Rg=.8;function M1(){if(Ag||!At.ctx)return;Ag=!0;let n=At.ctx,e=n.currentTime,t=n.createOscillator(),i=n.createGain();t.type="sine",t.frequency.setValueAtTime(55,e),i.gain.setValueAtTime(1e-4,e),t.connect(i).connect(n.destination),t.start(e),i.gain.linearRampToValueAtTime(Pg,e+2.5);let s=n.createOscillator(),r=n.createGain();s.type="triangle",s.frequency.setValueAtTime(82.5,e),r.gain.setValueAtTime(1e-4,e),s.connect(r).connect(n.destination),s.start(e),r.gain.linearRampToValueAtTime(Ig,e+2.5),ud=i,dd=r,Lg(),Ng()}function Lg(){if(At.ctx&&ud&&dd){let n=At.muted||p.settings.muteMusic,e=At.ctx.currentTime,t=n?1e-4:Pg,i=n?1e-4:Ig;ud.gain.linearRampToValueAtTime(t,e+Rg),dd.gain.linearRampToValueAtTime(i,e+Rg)}setTimeout(Lg,500)}var Cg=[392,440,494,587,659];function Ng(){let n=We(4e3,9e3);setTimeout(()=>{if(At.ctx&&!At.muted&&!p.settings.muteMusic){let e=Cg[Math.floor(wt()*Cg.length)];hi(e,e*.96,1.2,"sine",.02)}Ng()},n)}var Dg=()=>hi(240,620,.18,"sine",.05),fd=()=>hi(700,480,.06,"square",.03),Og=()=>{hi(420,760,.1,"triangle",.1),setTimeout(()=>hi(560,940,.1,"triangle",.09),90)},Yi=()=>{hi(660,660,.14,"sine",.1),setTimeout(()=>hi(880,880,.24,"sine",.09),110)},Ug=()=>hi(300,70,.28,"sawtooth",.1),Mr=()=>hi(180,120,.16,"sine",.05),pd=()=>hi(140,90,.12,"sawtooth",.05),qi=()=>hi(120,300,.14,"square",.06);Io();var vd=Fs("Preferences",{web:()=>Promise.resolve().then(()=>(Vg(),Gg)).then(n=>new n.PreferencesWeb)});var Ic="fishing.save",Hg=2,ps=!0;function I1(){let n={};for(let t of ut)n[t.id]=0;let e={};for(let t of en)e[t.id]=0;return{version:Hg,best:0,coins:0,upgrades:n,skills:e,heaviest:0,heaviestName:"",stats:Yo(),achieved:{},sessions:0,lastPlayed:0,unlocks:{reef:!1,channel:!1},settings:{colorblind:!1,reduceShake:!1,hudScale:1,muteMusic:!1},rodCosmetic:Gn[0].id}}async function Wg(){let n=I1(),e=null;try{e=window.localStorage.getItem(Ic)}catch{ps=!1}if(!e)try{e=(await vd.get({key:Ic})).value,e&&(ps=!0)}catch{}if(!e)return n;try{let t=JSON.parse(e);if(Zi(t.best)&&(n.best=Math.floor(t.best)),Zi(t.coins)&&(n.coins=Math.floor(t.coins)),Zi(t.heaviest)&&(n.heaviest=t.heaviest,n.heaviestName=typeof t.heaviestName=="string"?t.heaviestName.slice(0,40):""),t.upgrades&&typeof t.upgrades=="object"){let i=t.upgrades;for(let s of ut){let r=Number(i[s.id]);Number.isFinite(r)&&(n.upgrades[s.id]=be(Math.floor(r),0,Ci))}}if(t.skills&&typeof t.skills=="object"){let i=t.skills;for(let s of en){let r=Number(i[s.id]);Number.isFinite(r)&&(n.skills[s.id]=be(Math.floor(r),0,ts))}}if(t.stats&&typeof t.stats=="object"){let i=n.stats,s=t.stats;if(["rounds","catches","lost","junk","trophies","cleanCatches","totalKg","totalPoints","bestRound","bestCombo","heaviest","goldenCatches","bestCatchPoints","longestFight","fastestClean","phantomsSpooked","challengesCompleted"].forEach(r=>{let o=s[r];Zi(o)&&(i[r]=o)}),typeof s.heaviestName=="string"&&(i.heaviestName=s.heaviestName.slice(0,40)),typeof s.bestCatchName=="string"&&(i.bestCatchName=s.bestCatchName.slice(0,40)),typeof s.longestFightName=="string"&&(i.longestFightName=s.longestFightName.slice(0,40)),typeof s.fastestCleanName=="string"&&(i.fastestCleanName=s.fastestCleanName.slice(0,40)),s.species&&typeof s.species=="object"){let r=s.species;for(let o of mn){let a=r[o.id];a&&(i.species[o.id]={count:Zi(a.count)?Math.floor(a.count):0,heaviest:Zi(a.heaviest)?a.heaviest:0,kg:Zi(a.kg)?a.kg:0})}}}if(t.achieved&&typeof t.achieved=="object"){let i=t.achieved;for(let s of Pi)i[s.id]&&(n.achieved[s.id]=!0)}if(Zi(t.sessions)&&(n.sessions=Math.floor(t.sessions)),Zi(t.lastPlayed)&&(n.lastPlayed=t.lastPlayed),t.unlocks&&typeof t.unlocks=="object"){let i=t.unlocks;i.channel&&(n.unlocks.channel=!0),i.reef&&(n.unlocks.reef=!0)}if(t.settings&&typeof t.settings=="object"){let i=t.settings;typeof i.colorblind=="boolean"&&(n.settings.colorblind=i.colorblind),typeof i.reduceShake=="boolean"&&(n.settings.reduceShake=i.reduceShake),typeof i.muteMusic=="boolean"&&(n.settings.muteMusic=i.muteMusic),typeof i.hudScale=="number"&&Ii.includes(i.hudScale)&&(n.settings.hudScale=i.hudScale)}if(typeof t.rodCosmetic=="string"){let i=Gn.find(s=>s.id===t.rodCosmetic);i&&(i.achievementId===null||n.achieved[i.achievementId])&&(n.rodCosmetic=i.id)}}catch{ps=!1}return n}function Zi(n){return typeof n=="number"&&Number.isFinite(n)&&n>0}function Dt(){if(ps)try{let n=JSON.stringify({version:Hg,best:p.best,coins:p.coins,upgrades:p.upgrades,skills:p.skills,heaviest:p.heaviest,heaviestName:p.heaviestName,stats:p.stats,achieved:p.achieved,sessions:p.session.n,lastPlayed:Date.now(),unlocks:p.unlocks,settings:p.settings,rodCosmetic:p.rodCosmetic});window.localStorage.setItem(Ic,n),vd.set({key:Ic,value:n}).catch(()=>{})}catch{ps=!1}}function Xg(n){let e=p.stats.species,t=e[n];return t||(t={count:0,heaviest:0,kg:0},e[n]=t),t}function Lc(){for(let n of Pi){if(p.achieved[n.id])continue;let e=!1;try{e=!!n.test(p.stats)}catch{e=!1}e&&(p.achieved[n.id]=!0,p.unlockQueue.push({a:n,t:0}),Yi())}}var Yg=()=>Pi.filter(n=>p.achieved[n.id]).length;function qg(){let n=Ip.slice();for(let e=n.length-1;e>0;e--){let t=Math.floor(wt()*(e+1)),i=n[e];n[e]=n[t],n[t]=i}p.session.challenges=n.slice(0,2).map(e=>({id:e.id,text:e.text,target:e.target,test:e.test,done:!1}))}function Nc(){for(let n of p.session.challenges){if(n.done)continue;let e=!1;try{e=!!n.test(p.session)}catch{e=!1}e&&(n.done=!0,p.coins+=N.CHALLENGE_REWARD,p.stats.challengesCompleted++,Dt(),p.unlockQueue.push({kind:"challenge",a:{name:"Challenge complete",desc:n.text+"  \u2192  +"+N.CHALLENGE_REWARD+" coins"},t:0}),Yi())}}function Kg(n){let e=0;for(let i of n)e+=i.rarity;let t=wt()*e;for(let i of n)if(t-=i.rarity,t<=0)return i;return n[0]}function L1(){if(wt()<uf[p.location])return Kg(mn.filter(r=>r.junk));let n=mn.filter(r=>!r.junk&&r.location===p.location),e=hd(),t=tf[Zo().name],i=nf[Vs()?"night":"day"],s=n.map(r=>({s:r,rarity:r.rarity*(e.tierMult[r.tier]??1)*(t[r.tier]??1)*(i[r.tier]??1)}));return Kg(s).s}function Zg(n,e,t,i){let s=wt()<.5?-1:1,r=n[0]*N.VW,o=n[1]*N.VW,a=i?s===1?r-t-We(20,260):o+t+We(20,260):We(r,o),l=We(e[0],e[1]);return{dir:s,x:a,y:l}}function Jg(n,e,t){return{sizeT:0,x:n,y:e,angle:t===1?0:Math.PI,dir:t,burst:0,wanderX:n,wanderY:e,wanderT:We(.5,3),bodyPhase:We(0,Math.PI*2),finPhase:We(0,Math.PI*2),blink:We(2,7),blinkT:0,jet:0,mood:"roam",interestT:0,spookT:0,puff:0,flinchT:0,idleTicT:0,idleSpin:0}}function Dc(n){let e=L1(),t=!e.junk&&wt()<N.GOLDEN_CHANCE*(hd().goldMult??1),{dir:i,x:s,y:r}=Zg(e.range,e.depth,e.length,n),o={species:e,kg:t?af(e):of(e),golden:t,speed:e.speed*We(.82,1.18),cruise:e.speed*We(.82,1.18),...Jg(s,r,i)};return o.sizeT=zs(o),o.cruise*=1-.22*o.sizeT,o}function $g(){let n=sf,{dir:e,x:t,y:i}=Zg(n.range,n.depth,n.length,!0);return{species:n,phantom:!0,phantomLife:N.PHANTOM_LIFETIME,speed:n.speed,cruise:n.speed,...Jg(t,i,e)}}function Oc(){p.fish.length=0;for(let n=0;n<N.FISH_COUNT;n++)p.fish.push(Dc(!1))}function Tr(n,e,t,i){for(let s=0;s<t;s++)p.particles.push({x:n,y:e,vx:We(-i,i),vy:We(-i*1.4,-i*.3),life:We(.35,.8),max:.8,r:We(2,5),color:"#cfeeff"})}function Uc(n,e,t){for(let i=0;i<t;i++)p.particles.push({x:n+We(-14,14),y:e,vx:We(-8,8),vy:We(-70,-30),life:We(.5,1.1),max:1.1,r:We(1.5,4),color:"#bfe7ff",float:!0})}function Lo(n,e,t=1){for(let i=0;i<Lp;i++)p.particles.push({x:n,y:e,vx:0,vy:0,life:yh,max:yh,r:(Dp+i*Np)*t,color:"rgba(214, 241, 255, 0.85)",ring:!0})}function jg(n,e,t){for(let i=0;i<t;i++)p.particles.push({x:n+We(-16,16),y:e+We(-10,10),vx:We(-bh,bh),vy:We(-Gp,-zp),life:vh,max:vh,r:We(1.5,3.5),color:kp,float:!0})}var Fc=(n,e,t,i)=>{p.popups.push({x:n,y:e,text:t,color:i,t:0,life:1.4})};var ot={gearX:150,gearY:178,gearW:320,gearH:118,gapX:20,gapY:16,gearCols:3,skillY:462,skillW:236,skillH:118,skillCols:4},N1=()=>ut.length+en.length+3,Zn=()=>ut.length+en.length,Ji=()=>ut.length+en.length+1,$i=()=>ut.length+en.length+2;function D1(){let n=[];for(let e=0;e<ut.length;e+=ot.gearCols)n.push(Array.from({length:Math.min(ot.gearCols,ut.length-e)},(t,i)=>e+i));return n.push(en.map((e,t)=>ut.length+t)),n.push([Zn(),Ji(),$i()]),n}function ms(n){if(n===Zn()||n===Ji()||n===$i()){let e=n-Zn();return{x:ot.gearX+e*(ot.gearW+ot.gapX),y:596,w:ot.gearW,h:64}}if(n>=ut.length){let e=n-ut.length;return{x:ot.gearX+e*(ot.skillW+ot.gapX),y:ot.skillY,w:ot.skillW,h:ot.skillH}}return{x:ot.gearX+n%ot.gearCols*(ot.gearW+ot.gapX),y:ot.gearY+Math.floor(n/ot.gearCols)*(ot.gearH+ot.gapY),w:ot.gearW,h:ot.gearH}}function Qg(n,e){for(let t=0;t<N1();t++){let i=ms(t);if(n>=i.x&&n<=i.x+i.w&&e>=i.y&&e<=i.y+i.h)return t}return-1}function Bc(){if(!p.unlocks.reef)return Zn();if(!p.unlocks.channel)return Ji();let n=ut.findIndex(t=>(p.upgrades[t.id]||0)<Ci);if(n>=0)return n;let e=en.findIndex(t=>(p.skills[t.id]||0)<ts);return e>=0?ut.length+e:$i()}function e_(n,e){let t=D1(),i=0,s=0;if(t.forEach((r,o)=>{let a=r.indexOf(p.shopSel);a>=0&&(i=o,s=a)}),n&&(s=be(s+n,0,t[i].length-1)),e){let r=be(i+e,0,t.length-1),o=t[i].length>1?s/(t[i].length-1):0;s=Math.round(o*(t[r].length-1)),i=r}p.shopSel=t[i][s]}var O1=(n,e)=>n===e;function t_(n){let e=p.hook,t=Math.min(1,n*5);e.x=qe(e.x,N.ROD_X,t),e.y=qe(e.y,N.WATER_TOP-40,t)}function n_(){let n=p.round;n.timeLeft=N.ROUND_SECONDS,n.score=0,n.catches=[],n.endPending=!1,n.started=!0,n.combo=0,p.newRecord=!1,p.hook.x=N.ROD_X,p.hook.y=N.WATER_TOP-40,p.hook.targetX=640,p.hook.targetY=N.DEFAULT_DEPTH,p.hook.fish=null,p.hook.cooldown=0,p.hook.jigT=0,p.reel=null,p.banner=null,p.ink=0,p.popups.length=0,p.pulses.length=0,p.cast.power=0,p.cast.dir=1,p.phantomIn=We(N.PHANTOM_MIN_GAP,N.PHANTOM_MAX_GAP),U1(),Oc(),Vt("aiming")}function s_(){p.earned=p.round.score,p.coins+=p.earned,p.round.score>p.best&&(p.best=p.round.score,p.newRecord=!0),p.stats.rounds++,p.stats.bestRound=Math.max(p.stats.bestRound,p.round.score),p.session.rounds++,Lc(),Nc(),Dt(),p.hook.fish=null,p.reel=null,Vt("over")}function U1(){let n=p.effects;n.grip=0,n.saves=Wo[pn("grip")-1]??0,n.chumIn=pn("chum")?Ir[pn("chum")-1]:0}function F1(n){let e=pn("chum");if(!e||p.phase!=="waiting"||(p.effects.chumIn-=n,p.effects.chumIn>0))return;p.effects.chumIn=Ir[e-1];let t=p.hook;p.pulses.push({x:t.x,y:t.y,t:0,big:!0}),Uc(t.x,t.y,16);for(let i of p.fish)i.phantom||Math.hypot(t.x-i.x,t.y-i.y)>Ho||(i.mood="interested",i.interestT=0,i.spookT=0,i.burst=i.cruise*1.2);fd()}function B1(n){let e=pn("trophy");if(!e)return;let t=n.species;if(t.junk)return;let i=n.kg+(t.weight[1]-n.kg)*(ch*e);i<=n.kg||(n.kg=Math.round(i*100)/100,n.sizeT=zs(n))}function k1(){return p.effects.saves<=0?!1:(p.effects.saves--,p.effects.grip=ff,p.reel.strain=pf,p.reel.flash=.6,Fc(N.VW/2,250,"LINE HELD!","#9df3bd"),qi(),!0)}function kc(n){n||(p.earned=0),p.shopSel=Bc(),Vt("shop")}function z1(n){let e=Cc(n);return e===null||p.coins<e?(Mr(),!1):(p.coins-=e,p.skills[n]=pn(n)+1,n==="grip"&&(p.effects.saves=Wo[pn("grip")-1]??0),n==="chum"&&p.effects.chumIn<=0&&(p.effects.chumIn=Ir[pn("chum")-1]),Dt(),Yi(),!0)}function G1(n){let e=Rc(n);return e===null||p.coins<e?(Mr(),!1):(p.coins-=e,p.upgrades[n]=wn(n)+1,Dt(),Yi(),!0)}function V1(){return p.unlocks.reef||p.coins<N.REEF_COST?(Mr(),!1):(p.coins-=N.REEF_COST,p.unlocks.reef=!0,Dt(),Yi(),!0)}function H1(){return p.unlocks.channel||p.coins<N.CHANNEL_COST?(Mr(),!1):(p.coins-=N.CHANNEL_COST,p.unlocks.channel=!0,Dt(),Yi(),!0)}function W1(){let n=p.hook;n.fromX=N.ROD_X,n.targetX=qe(N.CAST_MIN_X,N.CAST_MAX_X,p.cast.power),n.targetY=N.DEFAULT_DEPTH,n.castT=0,n.y=N.ROD_Y,n.x=N.ROD_X,Dg(),Vt("casting")}function X1(){let n=p.hook;if(!(n.cooldown>0)){n.cooldown=N.JIG_COOLDOWN,n.jigT=.32,fd(),p.pulses.push({x:n.x,y:n.y,t:0}),Uc(n.x,n.y,4);for(let e of p.fish){if(e.mood==="spooked")continue;let t=Math.hypot(n.x-e.x,n.y-e.y);if(e.phantom){if(t>N.PHANTOM_FLEE_RADIUS)continue;O1(e.mood,"spooked")||p.stats.phantomsSpooked++,e.mood="spooked",e.spookT=N.SPOOK_SECONDS*2,e.flinchT=Nr,e.dir=e.x<n.x?-1:1,e.burst=e.cruise*2.5,pd();continue}t>N.JIG_RADIUS||(e.mood==="interested"?wt()<N.JIG_SPOOK_CHANCE&&(e.mood="spooked",e.spookT=N.SPOOK_SECONDS,e.flinchT=Nr,e.dir=e.x<n.x?-1:1,pd()):(e.mood="interested",e.interestT=0,e.dir=n.x>=e.x?1:-1))}}}function Y1(n,e,t,i,s,r,o,a,l){if(p.banner={title:t,sub:i,species:n,landed:e,t:0,kg:r,golden:a},e){p.round.score+=s,p.round.catches.push({speciesId:n.id,name:n.name,points:s,landed:!0,kg:r||0}),r>p.heaviest&&(p.heaviest=r,p.heaviestName=n.name);let c=p.stats,h=Xg(n.id);if(h.count++,h.kg+=r||0,(r||0)>h.heaviest&&(h.heaviest=r||0),c.catches++,c.totalKg+=r||0,c.totalPoints+=s,(r||0)>c.heaviest&&(c.heaviest=r||0,c.heaviestName=n.name),n.junk&&c.junk++,o&&c.cleanCatches++,a&&c.goldenCatches++,!n.junk&&zs({kg:r,species:n})>=Go&&c.trophies++,s>c.bestCatchPoints&&(c.bestCatchPoints=s,c.bestCatchName=n.name),l>c.longestFight&&(c.longestFight=l,c.longestFightName=n.name),o&&(!c.fastestClean||l<c.fastestClean)&&(c.fastestClean=l,c.fastestCleanName=n.name),s>0){let u=Gs();p.round.combo++;let g=Gs();g>u&&(p.comboPopT=0),c.bestCombo=Math.max(c.bestCombo,g),Fc(p.hook.x,N.WATER_TOP+40,"+"+s,"#ffe08a")}else p.round.combo=0;p.session.catches++,p.session.points+=s,p.session.kg+=r||0,p.session.tierCatches[n.tier]=(p.session.tierCatches[n.tier]||0)+1,p.session.speciesSeen[n.id]=!0,(r||0)>p.session.heaviest&&(p.session.heaviest=r||0);let d=qe(Up,Fp,zs({kg:r,species:n}));n.junk?(Tr(p.hook.x,N.WATER_TOP,Vp,Hp),Lo(p.hook.x,N.WATER_TOP,.6)):(Tr(p.hook.x,N.WATER_TOP,Math.round(18*d),Math.round(190*d)),Lo(p.hook.x,N.WATER_TOP,d)),a&&jg(p.hook.x,N.WATER_TOP,Bp),Yi(),Lc(),Nc(),Dt()}p.hook.fish=null,p.reel=null,Vt("resolving")}function i_(n,e,t,i){p.banner={title:e,sub:t,species:n,landed:!1,t:0},n&&(p.round.catches.push({speciesId:n.id,name:n.name,points:0,landed:!1}),p.round.combo=0,p.stats.lost++,Lc(),Nc(),Dt()),i?Ug():Mr(),Tr(p.hook.x,N.WATER_TOP,8,110),Lo(p.hook.x,N.WATER_TOP),p.hook.fish=null,p.reel=null,Vt("resolving")}function q1(n){let e=n.species,t=n.sizeT||0,i=ys()?N.STORM_FIGHT_MULT:1,s=Ai.zoneWidth(e.zoneWidth*(1-.1*t)),r=e.zoneSpeed*(1+.06*t)*i;p.reel={marker:.18,vel:0,zone:.5,zoneDir:wt()<.5?-1:1,zoneWidth:s,baseWidth:s,zoneSpeed:r,baseSpeed:r,pull:Ai.pull(e.pull*(1-.15*t)),grip:Ai.grip(e.grip*(1+.15*t)),progress:0,strain:0,inZoneT:0,lungeIn:e.lungeEvery,lungeT:0,flash:0,neverStrained:!0,fightTime:0},Vt("reeling")}function K1(n,e){switch(n.flash=.5,e.trait){case"lunge":n.zone=be(n.zone+(wt()<.5?-uh:uh),.08,.92),n.zoneSpeed=n.baseSpeed*Af,n.lungeT=Rf,qi(),p.shakeMag=Sp;break;case"inflate":n.zoneWidth=n.baseWidth*Cf,n.lungeT=Pf,qi();break;case"ink":p.ink=1,n.zoneSpeed=n.baseSpeed*If,n.lungeT=Lf,qi();break;case"dark":n.zoneWidth=n.baseWidth*Nf,n.zoneSpeed=n.baseSpeed*Df,n.lungeT=Of,qi();break;case"pinch":n.strain=Math.min(1,n.strain+Uf),n.lungeT=Ff,qi();break;case"thrash":n.zoneDir*=-1,n.zone=be(n.zone+(wt()<.5?-dh:dh),.08,.92),n.zoneSpeed=n.baseSpeed*Bf,n.lungeT=kf,qi();break;case"glide":n.zoneSpeed=n.baseSpeed*zf,n.lungeT=Gf,qi();break;default:n.zoneDir*=-1,n.lungeT=Vf;break}}function r_(n,e){let t=(e-n)%(Math.PI*2);return t>Math.PI&&(t-=Math.PI*2),t<-Math.PI&&(t+=Math.PI*2),t}function bd(n,e,t,i,s){let r=Math.atan2(i-n.y,t-n.x);n.angle+=be(r_(n.angle,r),-s*e,s*e),n.angle>Math.PI&&(n.angle-=Math.PI*2),n.angle<-Math.PI&&(n.angle+=Math.PI*2),n.dir=Math.cos(n.angle)<0?-1:1}function No(n,e){let i=Math.cos(n.angle)<0?Math.PI:0,s=be(r_(i,n.angle),-e,e);n.angle=i+s,n.angle>Math.PI&&(n.angle-=Math.PI*2),n.angle<-Math.PI&&(n.angle+=Math.PI*2),n.dir=Math.cos(n.angle)<0?-1:1}function Do(n){let e=n.species,t=e.range[0]*N.VW,i=e.range[1]*N.VW,s=n.x+Math.cos(n.angle)*We(180,460);n.wanderX=be(s+We(-160,160),t,i);let r=We(e.depth[0],e.depth[1]);n.wanderY=be(qe(n.y,r,.55)+We(-30,30),N.WATER_TOP+40,N.VH-24),n.wanderT=We(1.4,4),wt()<wf&&(n.burst=Math.max(n.burst,n.cruise*We(Tf,Ef)))}function Z1(n){let e=p.hook,t=p.phase==="waiting"||p.phase==="sinking";for(let i=p.fish.length-1;i>=0;i--){let s=p.fish[i],r=s.species;if(s.phantom&&(s.phantomLife-=n,s.phantomLife<=0)){p.fish.splice(i,1);continue}s.burst=Math.max(0,s.burst-s.cruise*1.6*n),s.speed=s.cruise+s.burst,s.jet=Math.max(0,s.jet-n*2.2);let o=s.speed/(r.speed||1);s.bodyPhase+=n*(3+o*5),s.finPhase+=n*(5+o*4),s.blinkT-=n,s.blinkT<=-.12&&(s.blink-=n,s.blink<=0&&(s.blinkT=.12,s.blink=We(2.5,8)));let a=r.shape==="puffer"&&s.mood==="roam"?rp*(.5+.5*Math.sin(p.time*op+s.bodyPhase)):0;s.puff=qe(s.puff,r.shape==="puffer"&&(s.mood==="spooked"||s.interestT>.1)?1:a,Math.min(1,n*5)),s.flinchT=Math.max(0,s.flinchT-n),s.idleTicT=Math.max(0,s.idleTicT-n);let l=1;if(s.mood==="spooked"){s.spookT-=n;let x=s.x+(s.x-e.x),v=s.y+(s.y-e.y)*.4;bd(s,n,x,v,gf),No(s,yf),l=2,s.spookT<=0&&(s.mood="roam",Do(s))}else if(s.mood==="interested"&&t){let x=Math.hypot(e.x-s.x,e.y-s.y)||1;if(bd(s,n,e.x,e.y,_f),No(s,vf),l=(.55+(e.jigT>0?.75:0))*(x<90?.7:1),s.interestT+=n,x<N.STRIKE_DISTANCE&&s.interestT>=Ai.interestDelay()){let v=r,_=v.junk?hf[p.location]:v.bitePower;if(wt()<Ai.bitePower(_)){let f=s;B1(f),e.fish=f,p.fish.splice(i,1),p.bite.timer=Ai.reactWindow(),Tr(e.x,e.y,6,70),Uc(e.x,e.y,6),Og(),Vt("biting");continue}s.mood="roam",s.interestT=0,s.burst=s.cruise*.9,Do(s)}s.interestT>6&&(s.mood="roam",Do(s))}else{s.mood="roam",s.interestT=0,s.wanderT-=n,(s.wanderT<=0||Math.hypot(s.wanderX-s.x,s.wanderY-s.y)<40)&&Do(s);let x=s.wanderX,v=s.wanderY;if(r.id==="sardine"){let _=0,f=0,b=0,R=0,T=0;for(let A of p.fish){if(A===s||A.species.id!==r.id||A.mood!=="roam")continue;let E=A.x-s.x,y=A.y-s.y,M=E*E+y*y;if(!(M>260*260)&&(_+=A.x,f+=A.y,b++,M<62*62)){let I=Math.sqrt(M)||1;R-=E/I*70,T-=y/I*70}}b>0&&(x=qe(x,_/b+R,.55),v=qe(v,f/b+T,.55))}bd(s,n,x,v,xf),No(s,bf),l=.85,!s.phantom&&p.phase==="waiting"&&Math.hypot(e.x-s.x,e.y-s.y)<Ai.biteRadius()&&(s.mood="interested",s.interestT=0)}let c=s.mood==="roam";r.shape==="crab"?(No(s,Sf),s.y=qe(s.y,be(s.y,r.depth[0],r.depth[1]),Math.min(1,n*4)),l*=Hf+Math.abs(Math.sin(s.bodyPhase*Xf))*Wf,c&&s.idleTicT<=0&&wt()<np*n&&(s.idleTicT=Lr)):r.shape==="squid"?(s.jet<=0&&wt()<n*1.6&&(s.jet=1),l*=Yf+s.jet*qf):r.shape==="jelly"?(No(s,Mf),l*=Kf+Math.max(0,Math.sin(s.bodyPhase*Jf))*Zf,c&&(s.idleSpin+=n*ap)):r.shape==="ray"?l*=$f+Math.abs(Math.sin(s.bodyPhase*Qf))*jf:r.shape==="shark"&&(l*=ep+Math.sin(s.bodyPhase)*tp);let h=s.speed*l;s.x+=Math.cos(s.angle)*h*n,s.y+=Math.sin(s.angle)*h*n,s.y=be(s.y,N.WATER_TOP+22,N.VH-18);let d=r.length+80,u=r.range[0]*N.VW-d,g=r.range[1]*N.VW+d;if(s.x<u||s.x>g){if(s.phantom){p.fish.splice(i,1);continue}s.mood==="spooked"||wt()<.5?p.fish[i]=Dc(!0):(s.x=be(s.x,u+4,g-4),Do(s),s.angle=Math.atan2(s.wanderY-s.y,s.wanderX-s.x))}}for(;p.fish.length<N.FISH_COUNT;)p.fish.push(Dc(!0))}function J1(n){for(let e=p.particles.length-1;e>=0;e--){let t=p.particles[e];if(t.life-=n,t.life<=0){p.particles.splice(e,1);continue}if(t.ring){t.r+=Op*n;continue}t.vy+=(t.float?-30:420)*n,t.x+=t.vx*n,t.y+=t.vy*n}for(let e=p.popups.length-1;e>=0;e--){let t=p.popups[e];t.t+=n,t.y-=42*n,t.t>=t.life&&p.popups.splice(e,1)}for(let e=p.pulses.length-1;e>=0;e--)p.pulses[e].t+=n,p.pulses[e].t>.9&&p.pulses.splice(e,1);F1(n),p.ink=Math.max(0,p.ink-n*.6),p.comboPopT+=n,p.shakeMag=Math.max(0,p.shakeMag-Mp*n),p.unlockQueue.length&&(p.unlockQueue[0].t+=n,p.unlockQueue[0].t>3.4&&p.unlockQueue.shift()),$1(n)}function $1(n){let e=p.reel,t=p.phase==="reeling"&&e?be(mh+e.strain*(1-mh),0,1):0;p.rodBend+=(t-p.rodBend)*Math.min(1,n*Ep)}function j1(n){p.round.started&&(p.phantomIn-=n,!(p.phantomIn>0)&&(p.phantomIn=We(N.PHANTOM_MIN_GAP,N.PHANTOM_MAX_GAP),!p.fish.some(e=>e.phantom)&&p.fish.push($g())))}function Q1(n){p.weatherT-=n,p.weatherT<=0&&(p.weather==="clear"?(p.weather="storm",p.weatherT=We(N.STORM_MIN_DURATION,N.STORM_MAX_DURATION),p.round.started&&Fc(N.VW/2,250,"A storm is rolling in...","#bcd6ff")):(p.weather="clear",p.weatherT=We(N.STORM_MIN_GAP,N.STORM_MAX_GAP)));let e=ys()?1:0;p.rainAlpha+=(e-p.rainAlpha)*Math.min(1,n*N.STORM_FADE_RATE)}function ew(n){p.round.started&&(p.round.timeLeft-=n,!(p.round.timeLeft>0)&&(p.round.timeLeft=0,p.phase==="reeling"||p.phase==="resolving"?p.round.endPending=!0:s_()))}function o_(n){if(p.time+=n,p.titleEnterT+=n,p.coinFlyT+=n,Q1(n),p.phase==="paused"){_e.justPressed=!1,_e.justReleased=!1;return}if(p.helpOpen){On()&&(p.helpOpen=!1),_e.justPressed=!1,_e.justReleased=!1;return}if(p.logOpen){On(),Xi();return}if(p.settingsOpen){On(),Xi();return}if(p.needsRotate){_e.justPressed=!1,_e.justReleased=!1;return}if(Z1(n),J1(n),p.phase==="ready"){On()&&(_e.hitTitleShop?(_e.hitTitleShop=!1,kc(!1)):n_()),_e.justPressed=!1,_e.justReleased=!1;return}if(p.phase==="over"){On()&&kc(!0),_e.justPressed=!1,_e.justReleased=!1;return}if(p.phase==="shop"){(_e.stepX||_e.stepY)&&(e_(_e.stepX,_e.stepY),_e.stepX=0,_e.stepY=0),On()&&(p.shopSel===$i()?n_():p.shopSel===Ji()?H1():p.shopSel===Zn()?V1():p.shopSel>=ut.length&&p.shopSel<Zn()?z1(en[p.shopSel-ut.length].id):G1(ut[p.shopSel].id)),_e.justPressed=!1,_e.justReleased=!1;return}ew(n),j1(n);let e=p.hook;switch(e.cooldown=Math.max(0,e.cooldown-n),e.jigT=Math.max(0,e.jigT-n),p.phase){case"aiming":{t_(n),_e.pressed&&(p.cast.power+=p.cast.dir*N.CHARGE_SPEED*n,p.cast.power>=1&&(p.cast.power=1,p.cast.dir=-1),p.cast.power<=0&&(p.cast.power=0,p.cast.dir=1)),On(),Xi()&&p.cast.power>.02&&W1();break}case"casting":{e.castT+=n;let t=Math.min(1,e.castT/N.CAST_SECONDS);e.x=qe(e.fromX,e.targetX,t),e.y=qe(N.ROD_Y,N.WATER_TOP,t)-Math.sin(t*Math.PI)*90,t>=1&&(e.x=e.targetX,e.y=N.WATER_TOP,Tr(e.x,N.WATER_TOP,14,150),Lo(e.x,N.WATER_TOP),Vt("sinking"));break}case"sinking":{e.y=Math.min(e.targetY,e.y+N.SINK_SPEED*n),On(),Xi(),e.y>=e.targetY-.5&&Vt("waiting");break}case"waiting":{_e.dy!==0&&(e.targetY=be(e.targetY+_e.dy*N.DEPTH_SPEED*n,N.WATER_TOP+60,N.VH-26)),_e.dx!==0&&(e.targetX=be(e.targetX+_e.dx*N.REEL_SPEED*n,N.CAST_MIN_X-120,N.CAST_MAX_X)),e.x=qe(e.x,e.targetX,Math.min(1,n*6)),e.y=qe(e.y,e.targetY-(e.jigT>0?26*(e.jigT/.32):0),Math.min(1,n*8)),On()&&X1(),Xi(),e.targetX<=N.CAST_MIN_X-118&&(p.cast.power=0,p.cast.dir=1,Vt("aiming"));break}case"biting":{if(p.bite.timer-=n,e.y=e.targetY+Math.sin(p.time*34)*8,Xi(),On()){q1(e.fish);break}if(p.bite.timer<=0){let t=e.fish;i_(t?t.species:null,"It got away\u2026","Too slow on the strike",!1)}break}case"reeling":{let t=p.reel,i=e.fish,s=i.species;t.fightTime+=n,i.bodyPhase+=n*(cp+t.strain*hp),i.finPhase+=n*(up+t.strain*dp),t.vel+=(_e.pressed?N.REEL_LIFT:-N.REEL_GRAVITY)*n,t.vel*=Math.pow(N.REEL_DAMP,n*60),t.marker+=t.vel*n,t.marker<0&&(t.marker=0,t.vel*=-.25),t.marker>1&&(t.marker=1,t.vel*=-.25),t.lungeIn-=n,t.lungeIn<=0&&(t.lungeIn=s.lungeEvery*We(.8,1.25),K1(t,s)),t.lungeT=Math.max(0,t.lungeT-n),t.flash=Math.max(0,t.flash-n),t.lungeT===0&&(t.zoneWidth=qe(t.zoneWidth,t.baseWidth,Math.min(1,n*3)),t.zoneSpeed=qe(t.zoneSpeed,t.baseSpeed,Math.min(1,n*3))),t.zone+=t.zoneDir*t.zoneSpeed*n;let r=t.zoneWidth/2;t.zone<r&&(t.zone=r,t.zoneDir=1),t.zone>1-r&&(t.zone=1-r,t.zoneDir=-1),wt()<.6*n*(s.points>=80?2:1)&&(t.zoneDir*=-1);let o=Math.abs(t.marker-t.zone)<=r;if(p.effects.grip=Math.max(0,p.effects.grip-n),t.inZoneT=o?t.inZoneT+n:0,o?(t.progress=Math.min(1,t.progress+N.PROGRESS_RATE*t.pull*Eg(t)*n),t.strain=Math.max(0,t.strain-N.STRAIN_RECOVER/t.grip*n)):p.effects.grip<=0&&(t.strain=Math.min(1,t.strain+N.STRAIN_RATE*t.grip*n),t.strain>.01&&(t.neverStrained=!1)),e.y=qe(e.targetY,N.WATER_TOP+30,t.progress),t.progress>=1){let a=Gs(),l=t.neverStrained&&!s.junk,c=Vo(i)*(i.golden?N.GOLDEN_MULT:1),h=Math.round(c*(s.junk?1:a)*(l?N.CLEAN_CATCH_MULT:1)),d=i.sizeT>=Go?"  \u2605 a monster of its kind":"",u=i.golden?"  \u2728 golden":"",g=s.junk?"Junk!":i.golden?"\u2728 Golden catch!":i.sizeT>=Go?"Trophy catch!":"Landed!";Y1(s,!0,g,s.junk?s.name+" \u2014 "+gn(i.kg)+" of nothing":s.name+"  \xB7  "+gn(i.kg)+"  \xB7  +"+h+(a>1?"  (x"+a+" combo)":"")+(l?"  \u2713 clean catch":"")+d+u,h,i.kg,l,i.golden,t.fightTime)}else t.strain>=1&&!k1()&&i_(s,"Line snapped!",gn(i.kg)+" of "+s.name+" \u2014 too much strain",!0);On(),Xi();break}case"resolving":{p.banner.t+=n,t_(n),On(),Xi(),p.banner.t>=N.BANNER_SECONDS&&(p.banner=null,p.round.endPending||p.round.timeLeft<=0?s_():(p.cast.power=0,p.cast.dir=1,Vt("aiming")));break}}_e.justPressed=!1,_e.justReleased=!1,_e.stepX=0,_e.stepY=0}function Er(n,e,t){c_(n,e,t,!0)}function l_(n,e,t){c_(n,e,t,!1)}function c_(n,e,t,i){let s=t*Sr,r=Mg(i?n.species:null,n.bodyPhase||0,s*_t.scale);m.save(),m.translate(n.x,n.y),n.golden&&h_(t,n.bodyPhase||0,e),r&&(n.dir<0&&m.scale(-1,1),m.globalAlpha*=e,m.drawImage(r,-s/2,-s/2,s,s)),m.restore()}function h_(n,e,t){let i=.5+Math.sin(p.time*3+e)*.5,s=n*.95,r=m.createRadialGradient(0,0,n*.1,0,0,s);r.addColorStop(0,"rgba(255, 214, 90, "+(.22+i*.18).toFixed(3)+")"),r.addColorStop(1,"rgba(255, 214, 90, 0)"),m.save(),m.globalAlpha*=t,m.fillStyle=r,m.beginPath(),m.arc(0,0,s,0,Math.PI*2),m.fill(),m.restore()}function u_(){for(let n of p.fish)if(n.golden&&(m.save(),m.translate(n.x,n.y),h_(n.species.length,n.bodyPhase,.8),m.restore()),n.mood==="interested"){m.save(),m.strokeStyle="#cfe9ff",m.lineWidth=2;for(let e=0;e<2;e++){let t=(p.time*.9+e*.5)%1;m.globalAlpha=.3-t*.24,m.beginPath(),m.ellipse(n.x,n.y,16+t*34,8+t*16,0,0,Math.PI*2),m.stroke()}m.restore(),Qn("!",n.x,n.y-26,22,"rgba(255,230,163,0.95)","center",800)}else n.mood==="spooked"&&(m.save(),m.globalAlpha=.3,m.strokeStyle="#ff9d9d",m.lineWidth=2,m.beginPath(),m.ellipse(n.x,n.y,22,10,0,0,Math.PI*2),m.stroke(),m.restore(),Qn("?",n.x,n.y-24,22,"rgba(255,140,140,0.95)","center",800))}function a_(n,e,t,i,s,r,o){if(m.beginPath(),o<.05){m.moveTo(n,e),m.quadraticCurveTo(t,i,s,r);return}for(let a=0;a<=xh;a++){let l=a/xh,c=1-l,h=c*c*n+2*c*l*t+l*l*s,d=c*c*e+2*c*l*i+l*l*r,u=2*c*(t-n)+2*l*(s-t),g=2*c*(i-e)+2*l*(r-i),x=Math.hypot(u,g)||1,v=-g/x,_=u/x,f=Math.sin(Math.PI*l),b=Math.sin(p.time*_h+l*21.4)*.6+Math.sin(p.time*_h*1.7+l*11.7)*.4,R=o*f*b,T=h+v*R,A=d+_*R;a===0?m.moveTo(T,A):m.lineTo(T,A)}}function d_(){let n=p.hook,e=p.phase==="biting",t=p.phase==="sinking"||p.phase==="waiting"||p.phase==="biting",i=e?Math.sin(p.time*30)*6:0,s=n.x,r=N.WATER_TOP+i,o=p.phase==="ready"||p.phase==="shop"||p.phase==="over",a=o?N.ROD_X+3:t?s:n.x,l=o?N.WATER_TOP-28:t?r:n.y,c=gc(p.rodBend),h=Math.hypot(a-c.x,l-c.y),d=Math.min(be(h*.35,20,90),h*.5),u=c.x+c.dirX*d,g=c.y+c.dirY*d,x=p.phase==="reeling"?p.reel:null,_=(x?be((x.strain-gh)/(1-gh),0,1):0)*Ap;m.strokeStyle="rgba(4, 10, 18, 0.30)",m.lineWidth=3.2,m.lineCap="round",a_(c.x,c.y,u,g,a,l,_),m.stroke(),m.strokeStyle=Xo(p.rodCosmetic).lineColor,m.lineWidth=1.6,a_(c.x,c.y,u,g,a,l,_),m.stroke();for(let f of p.pulses)m.save(),m.globalAlpha=(f.big?.55:.4)*(1-f.t/.9),m.strokeStyle=f.big?"#9df3bd":"#ffe08a",m.lineWidth=f.big?5:3,m.beginPath(),m.arc(f.x,f.y,20+f.t*(f.big?Ho/.9:240),0,Math.PI*2),m.stroke(),m.restore();if(t){let f=m.createLinearGradient(s,r,n.x,n.y);f.addColorStop(0,"rgba(232, 244, 255, 0.55)"),f.addColorStop(1,"rgba(232, 244, 255, 0.10)"),m.strokeStyle=f,m.lineWidth=1.3,m.beginPath(),m.moveTo(s,r),m.lineTo(n.x,n.y),m.stroke(),m.strokeStyle="rgba(200, 240, 255, 0.30)",m.lineWidth=2;for(let b=0;b<2;b++){let R=(p.time*.8+b*.5)%1;m.globalAlpha=.35*(1-R),m.beginPath(),m.ellipse(s,r+2,16+R*46,5+R*12,0,0,Math.PI*2),m.stroke()}m.globalAlpha=1}if(e){let f=.6+Math.sin(p.time*12)*.4;m.save(),m.globalAlpha=f,Qn(N.HIDE_FISH?"SOMETHING\u2019S ON!":"FISH ON!",n.x,N.WATER_TOP-52,44,"#ffdf6b","center",800),m.restore();let b=220,R=n.x-b/2,T=N.WATER_TOP-38;m.fillStyle="rgba(0,0,0,0.4)",fe(R,T,b,8,4),m.fill(),m.fillStyle="#ffdf6b",fe(R,T,b*be(p.bite.timer/Ai.reactWindow(),0,1),8,4),m.fill()}}function f_(){if(p.phase!=="aiming")return;let n=p.cast.power,e=460,t=26,i=(N.VW-e)/2,s=N.VH-150;m.fillStyle="rgba(6, 18, 32, 0.7)",fe(i-12,s-40,e+24,t+66,14),m.fill(),Q("CAST POWER",i+e/2,s-14,20,"rgba(207,233,255,0.8)","center",700),m.fillStyle="rgba(3, 12, 24, 0.9)",fe(i,s,e,t,13),m.fill();let r=m.createLinearGradient(i,0,i+e,0);r.addColorStop(0,"#7ce8a4"),r.addColorStop(.6,"#ffdf6b"),r.addColorStop(1,"#ff7a5f"),m.fillStyle=r,fe(i,s,Math.max(6,e*n),t,13),m.fill(),m.fillStyle="#ffffff",fe(i+e*n-3,s-6,6,t+12,3),m.fill();let o=qe(N.CAST_MIN_X,N.CAST_MAX_X,n);m.save(),m.globalAlpha=.55+Math.sin(p.time*6)*.2,m.strokeStyle="#ffdf6b",m.lineWidth=3,m.beginPath(),m.ellipse(o,N.WATER_TOP+6,34,11,0,0,Math.PI*2),m.stroke(),m.setLineDash([8,10]),m.lineWidth=2,m.beginPath(),m.moveTo(N.ROD_X,N.ROD_Y),m.quadraticCurveTo((N.ROD_X+o)/2,N.ROD_Y-120,o,N.WATER_TOP+4),m.stroke(),m.setLineDash([]),m.restore()}function p_(){if(p.phase!=="waiting"&&p.phase!=="sinking")return;let n=p.phase==="waiting";for(let o of ld){let a=cd(o),l=o.dx!==0&&_e.dx===o.dx||o.dy!==0&&_e.dy===o.dy;m.fillStyle=l?"rgba(120, 200, 255, 0.35)":"rgba(8, 24, 40, 0.5)",fe(a.x,a.y,a.w,a.h,12),m.fill(),m.strokeStyle="rgba(190, 233, 255, 0.3)",m.lineWidth=2,fe(a.x,a.y,a.w,a.h,12),m.stroke(),Q(o.glyph,a.x+a.w/2,a.y+a.h/2+10,28,n?"#cfe9ff":"rgba(207,233,255,0.35)","center",700)}let e=Math.round((p.hook.targetY-N.WATER_TOP)/10),t=Math.round((p.hook.targetX-N.ROD_X)/10),i=p.hook.x>N.VW-220,s=i?-1:1,r=i?"right":"left";Qn(e+" m deep",p.hook.x+26*s,p.hook.y+4,20,"rgba(225,241,255,0.95)",r,600),Qn(t+" m out",p.hook.x+26*s,p.hook.y+26,18,"rgba(225,241,255,0.8)",r,500),p.hook.cooldown<=0&&n&&(m.save(),m.globalAlpha=.5+Math.sin(p.time*4)*.3,Qn("TAP: jig",p.hook.x,p.hook.y-26,20,"#ffe08a","center",700),m.restore())}function tw(n){return p.settings.colorblind?n?"rgba(90, 190, 255, 0.42)":"rgba(230, 170, 60, 0.20)":n?"rgba(120, 230, 160, 0.42)":"rgba(120, 190, 230, 0.2)"}function nw(n){return p.settings.colorblind?n?"#5ac8fa":"rgba(230, 170, 60, 0.55)":n?"#7ce8a4":"rgba(160, 210, 240, 0.5)"}function iw(n){return p.settings.colorblind?n>.7?"#e64ac9":"#5ac8fa":n>.7?"#ff5f5f":"#ffb454"}function sw(n){return p.settings.colorblind?n>.7?"#f28ad9":"#5ac8fa":n>.7?"#ff8080":"#ffb454"}function rw(){return p.settings.colorblind?"#e64ac9":"#ff3b3b"}function m_(){if(p.phase!=="reeling")return;let n=Sh(),e=p.hook.x+20,t=p.hook.y+20,i=m.createRadialGradient(e,t,90,e,t,Math.max(420,n.width*.55));i.addColorStop(0,"rgba(3, 10, 20, 0)"),i.addColorStop(.45,"rgba(3, 10, 20, 0.34)"),i.addColorStop(1,"rgba(3, 10, 20, 0.60)"),En(i)}function g_(){if(p.phase!=="reeling"||!p.reel)return;let n=p.reel,e=p.hook.fish,t=74,i=380,s=360,r=190,o=s+t+26,a=o+60,l=s-30,c=a+20+30-l;m.fillStyle="rgba(6, 18, 32, 0.72)",fe(l,r-76,c,i+122,18),m.fill();let h=e.species,d=e.golden;Q((d?"\u2728 ":"")+h.name,l+c/2,r-50,21,d?"#ffdf6b":"#cfe9ff","center",700),Q(gn(e.kg),l+c/2,r-28,20,"#ffffff","center",800);let u=Vo(e)*(d?N.GOLDEN_MULT:1);Q(h.tier+"  \xB7  "+Math.round(u)+" pts"+(d?"  (x"+N.GOLDEN_MULT+")":""),l+c/2,r-8,17,Jo(h.tier),"center",600),m.fillStyle="rgba(3, 12, 24, 0.9)",fe(s,r,t,i,12),m.fill();let g=n.zoneWidth*i,x=r+i-n.zone*i-g/2,v=Math.abs(n.marker-n.zone)<=n.zoneWidth/2;m.fillStyle=tw(v),fe(s+4,x,t-8,g,10),m.fill(),m.strokeStyle=nw(v),m.lineWidth=2,fe(s+4,x,t-8,g,10),m.stroke(),Er({x:s+t/2,y:x+g/2,dir:1,species:h,bodyPhase:p.time*12,finPhase:p.time*16,puff:1,golden:d},.95,Math.min(56,h.length*.6));let _=r+i-n.marker*i;m.fillStyle="#ffdf6b",fe(s-8,_-7,t+16,14,7),m.fill(),m.fillStyle="rgba(3, 12, 24, 0.9)",fe(o,r,20,i,10),m.fill(),m.fillStyle="#7ce8a4",fe(o,r+i*(1-n.progress),20,i*n.progress,10),m.fill(),Q("CATCH",o+10,r+i+28,15,"#7ce8a4","center",700),m.fillStyle="rgba(3, 12, 24, 0.9)",fe(a,r,20,i,10),m.fill(),m.fillStyle=iw(n.strain),fe(a,r+i*(1-n.strain),20,i*n.strain,10),m.fill(),Q("STRAIN",a+10,r+i+28,15,sw(n.strain),"center",700),n.flash>0&&(m.save(),m.globalAlpha=n.flash*.9,Qn("IT FIGHTS BACK!",N.VW/2,190,40,"#ff9d5f","center",800),m.restore()),n.strain>.75&&(m.save(),m.globalAlpha=.3+Math.sin(p.time*18)*.2,En(rw()),m.restore())}function __(){for(let n of p.popups)m.globalAlpha=be(1-n.t/n.life,0,1),Qn(n.text,n.x,n.y,40,n.color,"center",800);m.globalAlpha=1,p.ink>0&&(m.save(),m.globalAlpha=p.ink*.8,En("#150a22"),m.restore())}var Ar={x:860,y:48,w:176,h:38,gap:6};function ow(n){return{x:Ar.x,y:Ar.y+n*(Ar.h+Ar.gap),w:Ar.w,h:Ar.h}}var aw=10;function lw(n,e,t){let i=$o(n,e,12.5*t,aw,600);if(m.measureText(n).width<=e)return{text:n,size:i};let s=n;for(;s.length>0&&m.measureText(s+"\u2026").width>e;)s=s.slice(0,-1);return{text:s+"\u2026",size:i}}function cw(){(p.session.challenges||[]).forEach((e,t)=>{let i=ow(t);m.save(),m.globalAlpha=.9,m.fillStyle=e.done?"rgba(157, 243, 189, 0.22)":"rgba(10, 26, 44, 0.7)",fe(i.x,i.y,i.w,i.h,10),m.fill(),m.strokeStyle=e.done?"#7ce8a4":"rgba(190,233,255,0.20)",m.lineWidth=1.5,fe(i.x,i.y,i.w,i.h,10),m.stroke(),Q(e.done?"\u2713":"\u25CB",i.x+18,i.y+i.h/2+5,15,e.done?"#7ce8a4":"rgba(207,233,255,0.5)","center",700),m.globalAlpha=e.done?.65:.95;let s=lw(e.text,i.w-34-10,p.settings.hudScale);Q(s.text,i.x+34,i.y+i.h/2+5,s.size,e.done?"rgba(207,233,255,0.55)":"#dceaf8","left",600),m.restore()})}function hw(n){let e=n.name,t=[e.charAt(0).toUpperCase()+e.slice(1)];return Vs()&&t.push("night \u2014 easier bites"),ys()&&t.push("storm \u2014 easier bites, harder fight"),t.join("   \xB7   ")}var Sd=46;function Md(){let n=p.settings.hudScale;_n(46*n,800);let e=m.measureText(String(p.round.score)).width;return{x:N.VW-32-e-12-Sd,y:56,w:Sd,h:Sd}}function ji(n,e,t,i,s,r,o){Qn(n,e,t,i*p.settings.hudScale,s,r,o)}function x_(n){if(p.phase==="ready"||p.phase==="shop")return;let e=p.settings.hudScale,t=48+44*e,i=t+30*e,s=i+36*e;if(ji("SCORE",N.VW-32,48,18,"rgba(225,241,255,0.85)","right",700),ji(String(p.round.score),N.VW-32,t,46,"#ffffff","right",800),ji("BEST "+p.best,N.VW-32,i,18,"rgba(207,233,255,0.55)","right",600),p.round.combo>0){let l=Gs(),c=be(p.comboPopT/gp,0,1),h=qe(mp,1,c);m.save(),m.globalAlpha=.75+Math.sin(p.time*5)*.25,m.translate(N.VW-32,s),m.scale(h,h),ji("x"+l+" COMBO",0,0,24,"#ffdf6b","right",800),m.restore()}let r=Math.max(0,Math.ceil(p.round.timeLeft)),o=48+44*e;ji("TIME",32,48,18,"rgba(225,241,255,0.85)","left",700),ji(String(r),32,o,46,r<=10?"#ff7a7a":"#ffffff","left",800),wg||ji((At.muted?"M unmute":"M mute")+"   \xB7   H how to play   \xB7   L logbook",N.VW/2,44,17,"rgba(225,241,255,0.8)","center",600),ji(hw(n),N.VW/2,66,14,"rgba(225,241,255,0.85)","center",600);{let l=Md();m.fillStyle="rgba(120,200,255,0.16)",fe(l.x,l.y,l.w,l.h,8),m.fill(),m.strokeStyle="rgba(143,212,255,0.5)",m.lineWidth=1.5,fe(l.x,l.y,l.w,l.h,8),m.stroke(),ji("\u{1F4D6}",l.x+l.w/2,l.y+l.h/2+8,22,"#8fd4ff","center",700)}cw();let a=qo[p.phase];if(a){let l=24*e;_n(l,600);let c=m.measureText(a).width+44;m.fillStyle="rgba(4, 14, 26, 0.55)",fe((N.VW-c)/2,N.VH-74,c,44,22),m.fill(),Q(a,N.VW/2,N.VH-44,l,"#dceaf8","center",600)}}function wd(n,e){let t=n.split(" "),i=[],s="";for(let r of t){let o=s?s+" "+r:r;s&&m.measureText(o).width>e?(i.push(s),s=r):s=o}return s&&i.push(s),i}function y_(){if(p.phase!=="resolving"||!p.banner)return;let n=p.banner,e=be(n.t/.25,0,1);_n(21,500);let t=540-(n.species?110:0),i=wd(n.sub,t),s=600,r=Math.max(150,94+i.length*24),o=(N.VW-s)/2,a=120-(1-e)*30;m.save(),m.globalAlpha=e,m.fillStyle=n.landed?"rgba(14, 46, 34, 0.92)":"rgba(48, 18, 22, 0.92)",fe(o,a,s,r,18),m.fill(),m.strokeStyle=n.landed?"#7ce8a4":"#ff8080",m.lineWidth=2,fe(o,a,s,r,18),m.stroke(),Q(n.title,o+30,a+56,38,n.landed?"#9df3bd":"#ff9d9d","left",800),i.forEach((l,c)=>{Q(l,o+30,a+90+c*24,21,"rgba(230,240,250,0.85)","left",500)}),n.species&&Er({x:o+s-92,y:a+r/2,dir:-1,species:n.species,bodyPhase:p.time*10,finPhase:p.time*14,puff:0,golden:n.golden},n.landed?1:.5,Math.min(104,n.species.length)),m.restore()}var E_=[{n:"1",head:"CAST",key:"hold SPACE, then let go",body:`The power bar sweeps left to right. Let go to drop your lure where the
ring shows \u2014 near the dock for small fry, far out for the big money.`},{n:"2",head:"HUNT",key:"arrow keys / on-screen pad",body:`Steer the lure while it's down: \u25C0 \u25B6 reels it in and out, \u25B2 \u25BC changes depth.
Each creature lives at its own depth and distance, so go to where yours is.`},{n:"3",head:"JIG",key:"tap SPACE",body:`You cannot see what is down there. A twitch of the lure pulls nearby
creatures in \u2014 watch the water for a stirring ring and a \u201C!\u201D. Jig one that is
already coming, though, and you may spook it (\u201C?\u201D) and lose it.`},{n:"4",head:"FIGHT",key:"hold and release SPACE",body:`Something bites \u2014 tap fast to set the hook. Only then do you see what
you caught. Hold to raise the yellow marker, release to let it fall,
and keep it in the moving green zone. CATCH fills while you're on it,
STRAIN while you're off it \u2014 a full STRAIN bar snaps the line.`}],uw="M mutes  \xB7  L opens your logbook  \xB7  H opens this help any time \u2014 the round pauses";function A_(){let n=82;return E_.forEach(e=>{n+=36+e.body.split(`
`).length*21+16}),n+34}function Ad(n,e,t,i){let s=A_();m.fillStyle="rgba(6, 18, 34, 0.94)",fe(n,e,t,s,20),m.fill(),m.strokeStyle="rgba(190, 233, 255, 0.30)",m.lineWidth=2,fe(n,e,t,s,20),m.stroke(),Q(i,n+t/2,e+42,28,"#ffffff","center",800);let r=e+82;return E_.forEach(o=>{m.fillStyle="rgba(120, 200, 255, 0.16)",m.beginPath(),m.arc(n+44,r+4,17,0,Math.PI*2),m.fill(),Q(o.n,n+44,r+11,20,"#8fd4ff","center",800),Q(o.head,n+74,r+12,22,"#ffffff","left",800),_n(22,800),Q("\u2014 "+o.key,n+74+m.measureText(o.head).width+10,r+12,18,"#ffdf6b","left",600);let a=o.body.split(`
`);a.forEach((l,c)=>{Q(l,n+74,r+36+c*21,17,"rgba(216,232,246,0.88)","left",500)}),r+=36+a.length*21+16}),Q(uw,n+t/2,e+s-16,16,"rgba(207,233,255,0.55)","center",500),s}var v_=360,dw=72,R_=20,fw=220,C_=10;function P_(){return{x:N.VW/2-v_/2,y:fw,w:v_,h:dw}}function Wc(){let n=P_();return{x:n.x,y:n.y+n.h+R_,w:n.w,h:n.h}}function Xc(){let n=Wc();return{x:n.x,y:n.y+n.h+R_,w:n.w,h:n.h}}var Un=64,b_=16,Oo=24;function pw(){let n=Xc();return n.y+n.h}function I_(){return pw()+Oo}function mw(){let n=Un*4+Oo*3;return N.VW/2-n/2}function Yc(){return{x:mw(),y:I_(),w:Un,h:Un}}function qc(){let n=Yc();return{x:n.x+Un+Oo,y:n.y,w:Un,h:Un}}function Kc(){let n=qc();return{x:n.x+Un+Oo,y:n.y,w:Un,h:Un}}function Rd(){let n=Kc();return{x:n.x+Un+Oo,y:n.y,w:Un,h:Un}}function gw(){return I_()+Un}function Cd(n,e){let t=e.shadowH??C_,i=e.radius??20;m.fillStyle=e.base,fe(n.x,n.y,n.w,n.h,i),m.fill();let s=n.h-t;m.fillStyle=e.face,fe(n.x,n.y,n.w,s,i),m.fill(),m.save(),fe(n.x,n.y,n.w,s,i),m.clip(),m.fillStyle=e.highlight??"rgba(255,255,255,0.30)",m.fillRect(n.x,n.y,n.w,s*.4),m.restore(),m.strokeStyle=e.border,m.lineWidth=3,fe(n.x,n.y,n.w,n.h,i),m.stroke()}function Td(n,e){Cd(n,{base:"#2a7a9e",face:"#4db8e8",border:"#1d5870"});let t=n.h-C_;Q(e,n.x+n.w/2,n.y+t/2+8,26,"#ffffff","center",800)}function zc(n,e){m.fillStyle="rgba(120,200,255,0.16)",fe(n.x,n.y,n.w,n.h,b_),m.fill(),m.strokeStyle="rgba(143,212,255,0.5)",m.lineWidth=2,fe(n.x,n.y,n.w,n.h,b_),m.stroke(),Q(e,n.x+n.w/2,n.y+n.h/2+9,28,"#8fd4ff","center",700)}var Qi=["howto","creatures","tank","achievements"],L_={howto:"HOW TO PLAY",creatures:"CREATURES",tank:"TANK",achievements:"ACHIEVEMENTS"};function Zc(n){return{x:56+Qi.indexOf(n)*204,y:98,w:190,h:34}}var Pd=116,S_=10;function N_(){return ot.gearX-Pd-20}function D_(n){let e=ot.gearY,i=(ot.skillY+ot.skillH-e-(Vn.length-1)*S_)/Vn.length;return{x:N_(),y:e+n*(i+S_),w:Pd,h:i}}function O_(n,e){for(let t=0;t<Vn.length;t++){let i=D_(t);if(n>=i.x&&n<=i.x+i.w&&e>=i.y&&e<=i.y+i.h)return t}return-1}function _w(n,e,t,i){return _n(t,i),wd(n,e)}function U_(){if(p.phase!=="ready")return;let n=be(p.titleEnterT/ph,0,1),e=n*n*(3-2*n);m.save(),m.globalAlpha=e,En(p.location==="reef"?"rgba(4, 16, 13, 0.42)":p.location==="channel"?"rgba(3, 8, 24, 0.42)":"rgba(3, 10, 20, 0.42)"),m.restore()}function F_(){if(p.phase!=="ready")return;let n=be(p.titleEnterT/ph,0,1),e=n*n*(3-2*n);m.save(),m.globalAlpha=e,m.translate(0,(1-e)*-bp);let t=N.VW/2;Q("DOCKSIDE",t,110,58,"#ffffff","center",800),Q("a 90-second fishing mini-game",t,142,21,"rgba(207,233,255,0.75)","center",500),Td(P_(),"\u25B6 PLAY");let i=p.location==="reef"?"\u25C0 THE REEF \u25B6":p.location==="channel"?"\u25C0 THE CHANNEL \u25B6":"\u25C0 THE DOCK \u25B6";Td(Wc(),i);let s=p.fishingMode==="day"?"\u25C0 DAY \u25B6":p.fishingMode==="night"?"\u25C0 NIGHT \u25B6":"\u25C0 AUTO \u25B6";Td(Xc(),s),zc(Yc(),"\u2753"),zc(qc(),"\u2699");let r=Kc();zc(r,"\u{1F392}"),Q("\u2605 "+p.coins,r.x+r.w/2,r.y+r.h+22,15,"#ffdf6b","center",700),zc(Rd(),"\u{1F4D6}");let o=gw()+48;Q("You cannot see them swimming \u2014 you find out what you hooked when you pull.",t,o,15,"rgba(207,233,255,0.62)","center",500),Q("Land catches back to back for a combo, up to x"+N.COMBO_MAX+".",t,o+30,17,"#ffdf6b","center",600),p.best>0&&Q("Best "+p.best+(p.heaviest>0?"   \xB7   heaviest "+gn(p.heaviest):"")+(p.stats.bestCatchPoints>0?"   \xB7   top catch "+p.stats.bestCatchPoints+" pts":""),t,o+60,16,"#ffdf6b","center",700),m.restore()}function M_(n,e,t,i,s){switch(m.save(),m.translate(e,t),m.strokeStyle=s,m.fillStyle=s,m.lineWidth=Math.max(2,i*.16),m.lineCap="round",n){case"hook":m.beginPath(),m.moveTo(0,-i),m.lineTo(0,i*.1),m.arc(-i*.42,i*.1,i*.42,0,Math.PI*.9),m.stroke(),m.beginPath(),m.moveTo(-i*.84,i*.1),m.lineTo(-i*.5,-i*.3),m.stroke();break;case"line":for(let r=-1;r<=1;r++){m.beginPath();for(let o=0;o<=10;o++){let a=-i+o/10*i*2,l=Math.sin(o*.9+r*2)*i*.22+r*i*.32;o===0?m.moveTo(l,a):m.lineTo(l,a)}m.stroke()}break;case"reel":m.beginPath(),m.arc(0,0,i*.82,0,Math.PI*2),m.stroke();for(let r=0;r<6;r++){let o=r/6*Math.PI*2;m.beginPath(),m.moveTo(Math.cos(o)*i*.3,Math.sin(o)*i*.3),m.lineTo(Math.cos(o)*i*.8,Math.sin(o)*i*.8),m.stroke()}m.beginPath(),m.arc(0,0,i*.2,0,Math.PI*2),m.fill();break;case"lure":{let r=.6+Math.sin(p.time*4)*.4;m.save(),m.globalAlpha=r*.35,m.beginPath(),m.arc(0,0,i,0,Math.PI*2),m.fill(),m.restore(),m.beginPath(),m.ellipse(0,0,i*.4,i*.62,0,0,Math.PI*2),m.fill();break}case"nerve":m.beginPath(),m.arc(0,0,i*.86,0,Math.PI*2),m.stroke(),m.beginPath(),m.moveTo(0,-i*.5),m.lineTo(0,0),m.lineTo(i*.42,i*.2),m.stroke();break;case"bait":m.beginPath(),m.moveTo(i*.7,0),m.quadraticCurveTo(0,-i*.7,-i*.5,0),m.quadraticCurveTo(0,i*.7,i*.7,0),m.closePath(),m.fill(),m.beginPath(),m.moveTo(-i*.5,0),m.lineTo(-i*.9,-i*.4),m.lineTo(-i*.86,i*.4),m.closePath(),m.fill();break;case"chum":for(let r=0;r<7;r++){let o=r*2.4,a=i*(.25+r%3*.28);m.beginPath(),m.arc(Math.cos(o)*a,Math.sin(o)*a,i*.13,0,Math.PI*2),m.fill()}m.globalAlpha=.4,m.beginPath(),m.arc(0,0,i*.95,0,Math.PI*2),m.stroke();break;case"trophy":m.beginPath(),m.moveTo(-i*.5,-i*.7),m.lineTo(i*.5,-i*.7),m.quadraticCurveTo(i*.42,i*.25,0,i*.35),m.quadraticCurveTo(-i*.42,i*.25,-i*.5,-i*.7),m.closePath(),m.fill(),m.lineWidth=Math.max(2,i*.13),m.beginPath(),m.moveTo(-i*.2,i*.4),m.lineTo(i*.2,i*.4),m.stroke(),m.beginPath(),m.moveTo(0,i*.35),m.lineTo(0,i*.75),m.stroke(),m.beginPath(),m.moveTo(-i*.45,i*.85),m.lineTo(i*.45,i*.85),m.stroke();break;case"grip":m.beginPath(),m.moveTo(0,-i*.9),m.lineTo(i*.7,-i*.5),m.lineTo(i*.55,i*.45),m.lineTo(0,i*.9),m.lineTo(-i*.55,i*.45),m.lineTo(-i*.7,-i*.5),m.closePath(),m.fill();break;case"haul":m.beginPath(),m.moveTo(i*.25,-i*.95),m.lineTo(-i*.45,i*.12),m.lineTo(i*.02,i*.12),m.lineTo(-i*.22,i*.95),m.lineTo(i*.55,-i*.18),m.lineTo(i*.05,-i*.18),m.closePath(),m.fill();break}m.restore()}function Rr(n){let e=.5+Math.sin(p.time*vp)*.5;m.save(),m.shadowColor="#ffdf6b",m.shadowBlur=xp+e*yp,m.strokeStyle="rgba(255, 223, 107, "+(.3+e*.4).toFixed(2)+")",m.lineWidth=2,fe(n.x-3,n.y-3,n.w+6,n.h+6,16),m.stroke(),m.restore()}function Id(){return{x:20,y:20,w:108,h:34}}function B_(){p.phase==="shop"&&En("rgba(3, 10, 20, 0.86)")}function k_(){if(p.phase!=="shop")return;let n=Id();m.fillStyle="rgba(10, 22, 36, 0.85)",fe(n.x,n.y,n.w,n.h,10),m.fill(),m.strokeStyle="rgba(190,233,255,0.30)",m.lineWidth=1.5,fe(n.x,n.y,n.w,n.h,10),m.stroke(),Q("\u25C0 BACK",n.x+n.w/2,n.y+n.h/2+6,15,"rgba(207,233,255,0.8)","center",700),Q("TACKLE SHOP",N.VW/2,62,38,"#ffffff","center",800),Q("Everything here is permanent and passive. Gear shifts your numbers; skills watch for a moment and act.",N.VW/2,88,17,"rgba(207,233,255,0.7)","center",500);let e=300;if(m.fillStyle="rgba(255, 223, 107, 0.10)",fe((N.VW-e)/2,102,e,34,17),m.fill(),Q("\u2605 "+p.coins+" coins",N.VW/2,126,22,"#ffdf6b","center",800),p.earned>0&&Q("+"+p.earned+" banked from that round",N.VW/2+e/2+18,126,17,"rgba(124,232,164,0.9)","left",600),Q("TACKLE BOX",N_()+Pd/2,ot.gearY-12,14,"rgba(207,233,255,0.75)","center",700),Vn.forEach((v,_)=>{let f=D_(_),b=p.baitId===v.id;m.fillStyle=b?"rgba(255, 223, 107, 0.14)":"rgba(10, 22, 36, 0.85)",fe(f.x,f.y,f.w,f.h,12),m.fill(),m.strokeStyle=b?"#ffdf6b":"rgba(190,233,255,0.22)",m.lineWidth=b?3:2,fe(f.x,f.y,f.w,f.h,12),m.stroke(),b&&Rr(f),Q(v.name,f.x+f.w/2,f.y+22,13,"#ffffff","center",700),_w(v.blurb,f.w-16,11,500).forEach((R,T)=>Q(R,f.x+f.w/2,f.y+39+T*13,11,"rgba(216,232,246,0.82)","center",500)),Q(v.tag,f.x+f.w/2,f.y+f.h-10,11,b?"#ffdf6b":"rgba(207,233,255,0.55)","center",700)}),Q("GEAR \u2014 always on",ot.gearX,ot.gearY-12,19,"rgba(207,233,255,0.75)","left",700),ut.forEach((v,_)=>{let f=ms(_),b=wn(v.id),R=Rc(v.id),T=R===null,A=!T&&p.coins>=R,E=p.shopSel===_;m.fillStyle=T?"rgba(124, 232, 164, 0.12)":A?"rgba(10, 30, 52, 0.95)":"rgba(10, 22, 36, 0.8)",fe(f.x,f.y,f.w,f.h,14),m.fill(),m.strokeStyle=E?"#ffdf6b":T?"rgba(124,232,164,0.5)":"rgba(190,233,255,0.22)",m.lineWidth=E?3:2,fe(f.x,f.y,f.w,f.h,14),m.stroke(),E&&Rr(f);let y=A||T?1:.45;m.save(),m.globalAlpha=y,M_(v.icon,f.x+42,f.y+52,22,T?"#7ce8a4":"#8fd4ff"),Q(v.name,f.x+78,f.y+34,21,"#ffffff","left",700),Q(v.blurb,f.x+78,f.y+56,15,"rgba(216,232,246,0.8)","left",500),Q(b>0?v.detail(b):"not owned yet",f.x+78,f.y+78,15,b>0?"#7ce8a4":"rgba(207,233,255,0.45)","left",600),m.restore();for(let M=0;M<Ci;M++)m.fillStyle=M<b?"#7ce8a4":"rgba(190,233,255,0.18)",fe(f.x+78+M*20,f.y+92,14,7,3.5),m.fill();T?Q("MAXED",f.x+f.w-16,f.y+108,18,"#7ce8a4","right",800):(Q("\u2605 "+R,f.x+f.w-16,f.y+108,20,A?"#ffdf6b":"rgba(255,140,140,0.8)","right",800),E&&Q(A?"SPACE to buy":"not enough coins",f.x+f.w-16,f.y+30,15,A?"#ffdf6b":"rgba(255,140,140,0.75)","right",600))}),Q("SKILLS \u2014 passive, they act on their own",ot.gearX,ot.skillY-12,19,"rgba(207,233,255,0.75)","left",700),en.forEach((v,_)=>{let f=ut.length+_,b=ms(f),R=pn(v.id),T=Cc(v.id),A=T===null,E=!A&&p.coins>=T,y=p.shopSel===f;m.fillStyle=A?"rgba(124, 232, 164, 0.12)":E?"rgba(14, 26, 52, 0.95)":"rgba(10, 22, 36, 0.8)",fe(b.x,b.y,b.w,b.h,14),m.fill(),m.strokeStyle=y?"#ffdf6b":A?"rgba(124,232,164,0.5)":"rgba(160,190,255,0.28)",m.lineWidth=y?3:2,fe(b.x,b.y,b.w,b.h,14),m.stroke(),y&&Rr(b),m.save(),m.globalAlpha=E||A?1:.45,M_(v.icon,b.x+34,b.y+52,18,A?"#7ce8a4":"#c9a6ff"),Q("AUTO",b.x+34,b.y+86,11,"rgba(201,166,255,0.8)","center",800),Q(v.name,b.x+62,b.y+30,18,"#ffffff","left",700),Q(v.blurb,b.x+62,b.y+50,13,"rgba(216,232,246,0.8)","left",500),Q(R>0?v.detail(R):"not owned yet",b.x+62,b.y+70,13,R>0?"#7ce8a4":"rgba(207,233,255,0.45)","left",600),m.restore();for(let M=0;M<ts;M++)m.fillStyle=M<R?"#7ce8a4":"rgba(190,233,255,0.18)",fe(b.x+62+M*18,b.y+80,12,6,3),m.fill();A?Q("MAXED",b.x+b.w-14,b.y+100,16,"#7ce8a4","right",800):Q("\u2605 "+T,b.x+b.w-14,b.y+100,18,E?"#ffdf6b":"rgba(255,140,140,0.8)","right",800)}),p.shopSel>=ut.length&&p.shopSel<Zn()){let v=en[p.shopSel-ut.length];Q(v.help,N.VW/2,690,16,"rgba(224,238,250,0.9)","center",500)}let t=ms(Zn()),i=p.shopSel===Zn(),s=p.unlocks.reef,r=!s&&p.coins>=N.REEF_COST;m.fillStyle=s?"rgba(124, 232, 164, 0.12)":r?"rgba(10, 30, 52, 0.95)":"rgba(10, 22, 36, 0.8)",fe(t.x,t.y,t.w,t.h,16),m.fill(),m.strokeStyle=i?"#ffdf6b":s?"rgba(124,232,164,0.5)":"rgba(190,233,255,0.28)",m.lineWidth=i?3:2,fe(t.x,t.y,t.w,t.h,16),m.stroke(),i&&Rr(t);let o=s||r?1:.5;if(m.save(),m.globalAlpha=o,Q("The Reef",t.x+20,t.y+26,20,"#ffffff","left",800),Q("unlocks The Reef \u2014 tougher mid-water catches",t.x+20,t.y+47,13,"rgba(216,232,246,0.8)","left",500),m.restore(),s)Q("UNLOCKED",t.x+t.w-16,t.y+18,18,"#7ce8a4","right",800);else{let v="\u2605 "+N.REEF_COST+(i?r?" \xB7 SPACE to buy":" \xB7 not enough coins":"");Q(v,t.x+t.w-16,t.y+18,20,r?"#ffdf6b":"rgba(255,140,140,0.8)","right",800)}let a=ms(Ji()),l=p.shopSel===Ji(),c=p.unlocks.channel,h=!c&&p.coins>=N.CHANNEL_COST;m.fillStyle=c?"rgba(124, 232, 164, 0.12)":h?"rgba(10, 30, 52, 0.95)":"rgba(10, 22, 36, 0.8)",fe(a.x,a.y,a.w,a.h,16),m.fill(),m.strokeStyle=l?"#ffdf6b":c?"rgba(124,232,164,0.5)":"rgba(190,233,255,0.28)",m.lineWidth=l?3:2,fe(a.x,a.y,a.w,a.h,16),m.stroke(),l&&Rr(a);let d=c||h?1:.5;if(m.save(),m.globalAlpha=d,Q("Deep Channel",a.x+20,a.y+26,20,"#ffffff","left",800),Q("unlocks the Deep Channel \u2014 the hardest catches",a.x+20,a.y+47,13,"rgba(216,232,246,0.8)","left",500),m.restore(),c)Q("UNLOCKED",a.x+a.w-16,a.y+18,18,"#7ce8a4","right",800);else{let v="\u2605 "+N.CHANNEL_COST+(l?h?" \xB7 SPACE to buy":" \xB7 not enough coins":"");Q(v,a.x+a.w-16,a.y+18,20,h?"#ffdf6b":"rgba(255,140,140,0.8)","right",800)}let u=ms($i()),g=p.shopSel===$i();m.fillStyle=g?"rgba(124, 232, 164, 0.22)":"rgba(10, 30, 52, 0.95)",fe(u.x,u.y,u.w,u.h,16),m.fill(),m.strokeStyle=g?"#ffdf6b":"rgba(190,233,255,0.28)",m.lineWidth=g?3:2,fe(u.x,u.y,u.w,u.h,16),m.stroke(),g&&Rr(u);let x=g?.7+Math.sin(p.time*5)*.3:1;m.save(),m.globalAlpha=x,Q("GO FISHING",u.x+u.w/2,u.y+43,30,"#ffffff","center",800),m.restore();{let v=Bc(),_=ms(v);m.save(),m.strokeStyle="rgba(120,200,255,0.65)",m.lineWidth=2,m.setLineDash([6,4]),fe(_.x-4,_.y-4,_.w+8,_.h+8,18),m.stroke(),m.restore();let f=v===Zn()?"The Reef":v===Ji()?"Deep Channel":v===$i()?"":v<ut.length?ut[v].name:en[v-ut.length]?.name??"";f&&Q("\u2605 "+f,N.VW/2,152,13,"#8fd4ff","center",700)}Q(qo.shop+"   \xB7   L logbook ("+Yg()+"/"+Pi.length+")",N.VW/2,N.VH-6,17,"rgba(207,233,255,0.6)","center",500)}function z_(){p.helpOpen&&En("#04090f")}function G_(){if(!p.helpOpen)return;let n=720,e=A_();Ad((N.VW-n)/2,40,n,"HOW TO PLAY");let t=["Easy","Fair","Tricky","Tough","Brutal","Monstrous"];Q("Difficulty rises with value and with weight:",N.VW/2,40+e+40,17,"rgba(207,233,255,0.65)","center",500),_n(18,700);let i=0;t.forEach(o=>{i+=m.measureText(o).width+26});let s=N.VW/2-i/2;t.forEach(o=>{Q(o,s,40+e+70,18,Jo(o),"left",700),s+=m.measureText(o).width+26});let r=.55+Math.sin(p.time*3)*.45;m.save(),m.globalAlpha=r,Q("H or tap to close",N.VW/2,N.VH-16,22,"#ffffff","center",700),m.restore()}var Cr=32,V_=90,Ed=64,H_=18,w_=4,xw=Ed*w_+H_*(w_-1),yw=24,vw=30,T_=32;function Ld(){let e=Cr+V_+xw+yw+vw+Cr;return{x:(N.VW-640)/2,y:(N.VH-e)/2-8,w:640,h:e}}function Bs(n){let e=Ld(),t=e.y+Cr+V_;return{x:e.x+T_,y:t+n*(Ed+H_),w:e.w-T_*2,h:Ed}}function Ri(n){let e=Bs(n),t=110,i=36;return{x:e.x+e.w-40-t,y:e.y+(e.h-i)/2,w:t,h:i}}var bw={.85:"SMALL",1:"NORMAL",1.2:"LARGE"};function Hc(n){let e=Bs(2),t=90,i=36,s=10,r=t*Ii.length+s*(Ii.length-1);return{x:e.x+e.w-40-r+n*(t+s),y:e.y+(e.h-i)/2,w:t,h:i}}function Nd(){let n=Ld();return{x:n.x+n.w-44-20,y:n.y+20,w:44,h:34}}function Gc(n,e,t){let i=t?.label??(e?"ON":"OFF"),s=t?.onFill??"rgba(124, 232, 164, 0.20)",r=t?.onColor??"#7ce8a4",o=t?.size??15;m.fillStyle=e?s:"rgba(255,255,255,0.08)",fe(n.x,n.y,n.w,n.h,n.h/2),m.fill(),m.strokeStyle=e?r:"rgba(207,233,255,0.35)",m.lineWidth=1.5,fe(n.x,n.y,n.w,n.h,n.h/2),m.stroke(),Q(i,n.x+n.w/2,n.y+n.h/2+5,o,e?r:"#ffffff","center",800)}var Sw=11;function Mw(n,e){return $o(n,e,14,Sw,500)}function Vc(n,e,t,i){let s=Bs(n);m.fillStyle="rgba(255,255,255,0.05)",fe(s.x,s.y,s.w,s.h,14),m.fill(),m.strokeStyle="rgba(190,233,255,0.16)",m.lineWidth=1.5,fe(s.x,s.y,s.w,s.h,14),m.stroke(),Q(e,s.x+22,s.y+26,17,"#ffffff","left",700);let r=Mw(t,i);Q(t,s.x+22,s.y+47,r,"rgba(216,232,246,0.75)","left",500)}function W_(){p.settingsOpen&&En("rgba(3, 10, 20, 0.76)")}function X_(){if(!p.settingsOpen)return;let n=Ld();m.fillStyle="rgba(8, 22, 40, 0.95)",fe(n.x,n.y,n.w,n.h,22),m.fill(),m.strokeStyle="rgba(190, 233, 255, 0.35)",m.lineWidth=2,fe(n.x,n.y,n.w,n.h,22),m.stroke();let e=n.x+n.w/2;Q("\u2699 SETTINGS",e,n.y+Cr+30,34,"#ffffff","center",800),Q("Accessibility options \u2014 saved automatically",e,n.y+Cr+58,16,"rgba(207,233,255,0.6)","center",500);let t=Nd();m.fillStyle="rgba(255,255,255,0.08)",fe(t.x,t.y,t.w,t.h,10),m.fill(),m.strokeStyle="rgba(207,233,255,0.4)",m.lineWidth=1.5,fe(t.x,t.y,t.w,t.h,10),m.stroke(),Q("\u2715",t.x+t.w/2,t.y+t.h/2+6,18,"#ffffff","center",800);let i=22,s=12;Vc(0,"COLORBLIND-SAFE COLORS","Swaps the tier and reel colors for a colorblind-safe palette.",Ri(0).x-(Bs(0).x+i)-s),Gc(Ri(0),p.settings.colorblind),Vc(1,"REDUCE SCREEN SHAKE","Dampens the camera shake from a big fish's lunge during a fight.",Ri(1).x-(Bs(1).x+i)-s),Gc(Ri(1),p.settings.reduceShake),Vc(2,"HUD TEXT SIZE","Scales the score, timer, and prompt text.",Hc(0).x-(Bs(2).x+i)-s),Ii.forEach((o,a)=>{let l=Hc(a),c=p.settings.hudScale===o;Gc(l,c,{label:bw[o],onFill:"rgba(255, 223, 107, 0.18)",onColor:"#ffdf6b",size:13})}),Vc(3,"MUTE MUSIC","Silences the background music \u2014 catch and game sound effects still play.",Ri(3).x-(Bs(3).x+i)-s),Gc(Ri(3),p.settings.muteMusic);let r=.55+Math.sin(p.time*3)*.45;m.save(),m.globalAlpha=r,Q("Esc or \u2715 to close",e,n.y+n.h-Cr+4,20,"#ffffff","center",700),m.restore()}var ww=.15,tn=140,Uo=700,Lt=56,Fo=N.VW-56;function Tw(){let n=p.stats;Q("LOGBOOK",56,62,38,"#ffffff","left",800),Q(n.catches+" landed  \xB7  "+n.lost+" lost  \xB7  "+n.rounds+" rounds fished",56,88,17,"rgba(207,233,255,0.7)","left",500);let e=p.session,t="   \xB7   this session: "+e.catches+" landed, "+e.points+" pts";_n(17,500);let i=m.measureText(n.catches+" landed  \xB7  "+n.lost+" lost  \xB7  "+n.rounds+" rounds fished").width;Q(t,56+i,88,15,"rgba(124,232,164,0.9)","left",700),Q(ps?"session "+e.n+"  \xB7  saved automatically"+(e.lastPlayed?"  \xB7  last visit "+lf(e.lastPlayed):""):"STORAGE BLOCKED \u2014 this session will not be saved",N.VW-56,88,15,ps?"rgba(207,233,255,0.5)":"#ff9d9d","right",600),Qi.forEach(r=>{let o=Zc(r),a=p.logTab===r;m.fillStyle=a?"rgba(255,223,107,0.14)":"rgba(10,22,36,0.6)",fe(o.x,o.y,o.w,o.h,10),m.fill(),m.strokeStyle=a?"#ffdf6b":"rgba(190,233,255,0.22)",m.lineWidth=a?3:1.5,fe(o.x,o.y,o.w,o.h,10),m.stroke(),Q(L_[r],o.x+o.w/2,o.y+o.h/2+6,16,a?"#ffdf6b":"rgba(207,233,255,0.55)","center",a?800:600)});let s=.55+Math.sin(p.time*3)*.45;m.save(),m.globalAlpha=s,Q("L or tap to close",N.VW-56,62,19,"#ffffff","right",700),m.restore()}function Ew(){let n=p.stats,e=mn.slice().sort((x,v)=>x.junk!==v.junk?x.junk?1:-1:x.points-v.points),t=Math.ceil(e.length/2),i=[e.slice(0,t),e.slice(t)],s=28,r=(Fo-Lt-s)/2,o=[Lt,Lt+r+s],a=Math.max(i[0].length,i[1].length),l=tn+42,c=Uo-6,h=.65,d=Math.min(46,(c-l)/(a-1+2*h)),u=l+h*d,g=d*1.05;i.forEach((x,v)=>{let _=o[v];m.fillStyle="rgba(8, 22, 40, 0.85)",fe(_,tn,r,Uo-tn,16),m.fill(),m.strokeStyle="rgba(190,233,255,0.22)",m.lineWidth=2,fe(_,tn,r,Uo-tn,16),m.stroke(),Q("CAUGHT",_+406,tn+30,14,"rgba(207,233,255,0.55)","center",700),Q("HEAVIEST",_+500,tn+30,14,"rgba(207,233,255,0.55)","center",700),x.forEach((f,b)=>{let R=n.species[f.id]||{count:0,heaviest:0,kg:0},T=R.count>0,A=u+b*d,E={x:_+54,y:A,dir:1,species:f,sizeT:.5,bodyPhase:p.time*2+b,finPhase:p.time*3+b,puff:0};T?Er(E,1,be(f.length*.5,g*.8,g)):l_(E,.3,be(f.length*.5,g*.8,g)),Q(T?f.name:"? ? ?",_+94,A+6,17,T?"#ffffff":"rgba(207,233,255,0.35)","left",T?600:500),Q(T?String(R.count):"\u2014",_+406,A+6,17,T?"#7ce8a4":"rgba(207,233,255,0.3)","center",700),Q(T?gn(R.heaviest):"\u2014",_+500,A+6,16,T?"#ffdf6b":"rgba(207,233,255,0.3)","center",600)})})}var K_=64,Y_=10;function Z_(){return{top:tn+140,w:Fo-Lt}}function J_(n){let{top:e,w:t}=Z_(),i=Gn.length,s=(t-(i-1)*Y_)/i;return{x:Lt+n*(s+Y_),y:e+20,w:s,h:K_-24}}function $_(n,e){for(let t=0;t<Gn.length;t++){let i=Gn[t];if(!(!i.achievementId||!!p.achieved[i.achievementId]))continue;let r=J_(t);if(n>=r.x&&n<=r.x+r.w&&e>=r.y&&e<=r.y+r.h)return t}return-1}function Aw(){let{top:n}=Z_();Q("ROD COLOR",Lt+22,n+14,12,"rgba(207,233,255,0.5)","left",700),Gn.forEach((e,t)=>{let i=J_(t),s=!e.achievementId||!!p.achieved[e.achievementId],r=p.rodCosmetic===e.id;m.save(),s||(m.globalAlpha=.45),m.fillStyle=r?"rgba(255,223,107,0.14)":"rgba(10,22,36,0.6)",fe(i.x,i.y,i.w,i.h,10),m.fill(),m.strokeStyle=r?"#ffdf6b":"rgba(190,233,255,0.22)",m.lineWidth=r?3:1.5,fe(i.x,i.y,i.w,i.h,10),m.stroke(),m.beginPath(),m.arc(i.x+i.w/2,i.y+15,8,0,Math.PI*2),m.fillStyle=s?e.rodColor:"rgba(150,160,172,0.5)",m.fill(),Q(s?e.name:"\u{1F512}",i.x+i.w/2,i.y+i.h-7,12,s?r?"#ffdf6b":"rgba(207,233,255,0.8)":"rgba(207,233,255,0.45)","center",600),m.restore()})}function Rw(n){let e=p.stats,t=n||Pi,i=tn,s=140,r=s+K_,o=Fo-Lt;m.fillStyle="rgba(8, 22, 40, 0.85)",fe(Lt,i,o,r,16),m.fill(),m.strokeStyle="rgba(190,233,255,0.22)",m.lineWidth=2,fe(Lt,i,o,r,16),m.stroke(),Q("PERSONAL RECORDS",Lt+22,i+28,16,"rgba(207,233,255,0.6)","left",700);let a=[["Heaviest ever",e.heaviest>0?e.heaviestName+"  "+gn(e.heaviest):"\u2014"],["Total weight landed",gn(e.totalKg)],["Best round",String(e.bestRound)],["Best combo","x"+(e.bestCombo||1)],["Junk hauled up",String(e.junk)],["Best single catch",e.bestCatchPoints>0?e.bestCatchName+"  "+e.bestCatchPoints+" pts":"\u2014"],["Longest fight",e.longestFight>0?e.longestFightName+"  "+e.longestFight.toFixed(1)+"s":"\u2014"],["Fastest clean catch",e.fastestClean>0?e.fastestCleanName+"  "+e.fastestClean.toFixed(1)+"s":"\u2014"]],l=4,c=16,h=(o-44-(l-1)*c)/l,d=i+44,u=(s-44-12-c)/2;a.forEach((A,E)=>{let y=Lt+22+E%l*(h+c),M=d+Math.floor(E/l)*(u+c);Q(A[0],y,M+14,12,"rgba(207,233,255,0.55)","left",600),Q(A[1],y,M+36,18,"#ffffff","left",700)}),Aw();let g=i+r+34,x=Uo;Q("ACHIEVEMENTS  "+t.filter(A=>p.achieved[A.id]).length+" / "+t.length,Lt,g-14,20,"#ffffff","left",800);let v=3,_=Math.ceil(t.length/v),f=10,b=g+14,R=Math.min(60,(x-b-(_-1)*f)/_),T=(o-(v-1)*12)/v;t.forEach((A,E)=>{let y=Lt+E%v*(T+12),M=b+Math.floor(E/v)*(R+f),I=!!p.achieved[A.id];m.fillStyle=I?"rgba(124, 232, 164, 0.14)":"rgba(10, 22, 36, 0.7)",fe(y,M,T,R,9),m.fill(),m.strokeStyle=I?"rgba(124,232,164,0.55)":"rgba(190,233,255,0.14)",m.lineWidth=I?2:1.5,fe(y,M,T,R,9),m.stroke(),m.save(),m.globalAlpha=I?1:.45,Q(I?"\u2605":"\u2606",y+20,M+R/2+5,18,I?"#ffdf6b":"rgba(207,233,255,0.4)","center",800),R>=40?(Q(A.name,y+38,M+R/2-8,15,I?"#ffffff":"rgba(207,233,255,0.6)","left",700),Q(A.desc,y+38,M+R/2+11,12,"rgba(216,232,246,0.7)","left",500)):Q(A.name,y+38,M+R/2+5,14,I?"#ffffff":"rgba(207,233,255,0.6)","left",700),m.restore()})}function Cw(){let n=p.stats,e=mn.filter(a=>(n.species[a.id]?.count||0)>0).sort((a,l)=>a.points-l.points),t=Fo-Lt,i=Uo-tn;if(m.fillStyle="rgba(8, 22, 40, 0.85)",fe(Lt,tn,t,i,16),m.fill(),m.strokeStyle="rgba(190,233,255,0.22)",m.lineWidth=2,fe(Lt,tn,t,i,16),m.stroke(),e.length===0){Q("? ? ?",Lt+t/2,tn+i/2-14,30,"rgba(207,233,255,0.32)","center",700),Q("nothing swims here yet \u2014 land your first catch to fill the tank",Lt+t/2,tn+i/2+20,16,"rgba(207,233,255,0.45)","center",500);return}let s=30,r=Math.min(50,(i-2*s)/e.length),o=Lt+t/2;m.save(),m.beginPath(),fe(Lt,tn,t,i,16),m.clip(),e.forEach((a,l)=>{let c=be(a.length*.62,38,120)/2,h=l*2.399,d=.06+(a.speed||1)*.006,u=p.time*d+h,g=Math.max(6,t/2-s-c),x=Math.max(2,Math.min(16,r/2-c)),v=tn+s+r*(l+.5),_=o+Math.sin(u)*g,f=v+Math.sin(u*.6+h)*x,b=Math.cos(u)>=0?1:-1;Er({x:_,y:f,dir:b,species:a,sizeT:.5,bodyPhase:p.time*2+l,finPhase:p.time*3+l,puff:0},1,c*2)}),m.restore()}function Pw(){Ad(Lt+(Fo-Lt-720)/2,tn,720,"HOW TO PLAY")}function Iw(){p.logOpen&&En("#04090f")}function Lw(){p.logOpen&&(Tw(),p.logTab==="howto"?Pw():p.logTab==="achievements"?Rw():p.logTab==="tank"?Cw():Ew())}function Nw(){if(!p.unlockQueue.length)return;let n=p.unlockQueue[0],e=Math.min(1,Math.min(n.t/.3,(3.4-n.t)/.5));if(e<=0)return;let t=400,i=74,s=(N.VW-t)/2,r=128;m.save(),m.globalAlpha=e,m.fillStyle="rgba(12, 42, 30, 0.95)",fe(s,r,t,i,14),m.fill(),m.strokeStyle="#7ce8a4",m.lineWidth=2,fe(s,r,t,i,14),m.stroke(),Q("\u2605",s+32,r+46,26,"#ffdf6b","center",800),Q((n.kind==="challenge"?"CHALLENGE \u2014 ":"ACHIEVEMENT \u2014 ")+n.a.name,s+56,r+32,17,"#9df3bd","left",800),Q(n.a.desc,s+56,r+54,14,"rgba(224,238,250,0.85)","left",500),m.restore()}function Dw(){let n=null;for(let e of p.round.catches)e.landed&&(!n||e.points>n.points)&&(n=e);return n}function Ow(){let n=Dw(),e=640,t=560,i=(N.VW-e)/2,s=(N.VH-t)/2-8;return{x:i,y:s,w:e,h:t,bestCatch:n}}function Uw(){if(p.phase!=="over")return;let n=p.round.catches.filter(g=>g.landed),e=Ow(),t=e.bestCatch,{x:i,y:s,w:r,h:o}=e,a=m.createLinearGradient(0,s,0,s+o);a.addColorStop(0,"#0d2135"),a.addColorStop(1,"#04101c"),m.fillStyle=a,fe(i,s,r,o,22),m.fill(),m.strokeStyle="rgba(190, 233, 255, 0.35)",m.lineWidth=2,fe(i,s,r,o,22),m.stroke(),m.strokeStyle="rgba(190, 233, 255, 0.14)",m.lineWidth=1,m.beginPath(),m.moveTo(i+44,s+240),m.lineTo(i+r-44,s+240),m.stroke(),m.beginPath(),m.moveTo(i+44,s+380),m.lineTo(i+r-44,s+380),m.stroke(),m.shadowColor="rgba(124,232,255,0.35)",m.shadowBlur=18,Q("TIME'S UP",N.VW/2,s+70,46,"#ffffff","center",800),m.shadowBlur=0,Q("Final score",i+44,s+150,22,"rgba(207,233,255,0.7)","left",500),m.shadowColor="rgba(255,223,107,0.45)",m.shadowBlur=18,Q(String(p.round.score),i+r-44,s+154,40,"#ffdf6b","right",800),m.shadowBlur=0,Q("Catches landed",i+44,s+210,22,"rgba(207,233,255,0.7)","left",500),Q(String(n.length),i+r-44,s+212,28,"#ffffff","right",700);let l=null;for(let g of n)(!l||(g.kg||0)>(l.kg||0))&&(l=g);if(Q("\u{1F41F} Best catch",i+44,s+280,22,"rgba(207,233,255,0.7)","left",500),Q(t?t.name+"  "+gn(t.kg||0)+"  ("+t.points+")":"\u2014",i+r-44,s+282,21,"#ffffff","right",600),Q("Heaviest ever",i+44,s+316,20,"rgba(207,233,255,0.55)","left",500),Q(p.heaviest>0?p.heaviestName+"  "+gn(p.heaviest):"\u2014",i+r-44,s+317,19,"rgba(255,223,107,0.9)","right",600),Q("All-time best",i+44,s+348,22,"rgba(207,233,255,0.7)","left",500),Q(String(p.best),i+r-44,s+350,28,"#ffffff","right",700),p.newRecord){let g=.55+Math.sin(p.time*6)*.45;m.save(),m.globalAlpha=g,Q("\u2605 NEW RECORD \u2605",N.VW/2,s+484,26,"#ffdf6b","center",800),m.restore()}let c=be(p.coinFlyT/_p,0,1),h=c*c*(3-2*c),d=Math.round(qe(p.coins-p.earned,p.coins,h));if(Cd({x:i+34,y:s+400,w:r-68,h:48},{base:"#b98a1c",face:"#ffdf6b",border:"#7a5510",radius:14}),Q("\u{1FA99} Coins banked",i+44,s+430,22,"#12202f","left",600),Q("+"+p.earned+"  (\u2605 "+d+" total)",i+r-44,s+432,24,"#12202f","right",800),c<1){let g=i+r-44,x=s+154,v=i+r-44,_=s+424;for(let f=0;f<fh;f++){let b=f*(.5/fh),R=be((c-b)/Math.max(.001,1-b),0,1);if(R<=0||R>=1)continue;let T=R*R*(3-2*R),A=qe(g,v,T)+Math.sin(T*Math.PI)*-60,E=qe(x,_,T);m.save(),m.globalAlpha=Math.sin(R*Math.PI),Q("\u2605",A,E,22,"#ffdf6b","center",800),m.restore()}}let u=.55+Math.sin(p.time*3)*.45;m.save(),m.globalAlpha=u,Q("Press SPACE or tap to spend it",N.VW/2,s+o-30,26,"#ffffff","center",700),m.restore()}function Fw(){p.phase==="paused"&&(Q("PAUSED",N.VW/2,N.VH/2-10,64,"#ffffff","center",800),Q("The clock stopped \u2014 click back in to keep fishing",N.VW/2,N.VH/2+40,24,"rgba(207,233,255,0.8)","center",500))}function Bw(){if(!p.needsRotate)return;let n=Ht.width,e=Ht.height,t=Math.min(n,e)/100;m.setTransform(1,0,0,1,0,0),m.fillStyle="#05080f",m.fillRect(0,0,n,e),m.save(),m.translate(n/2,e/2-t*6);let i=Math.sin(p.time*1.6)*.5+.5,s=i*i*(3-2*i);m.save(),m.rotate(-s*Math.PI/2),m.strokeStyle="#8fd4ff",m.lineWidth=Math.max(2,t*.7),m.lineJoin="round";let r=t*17,o=t*30,a=t*3;m.beginPath(),m.moveTo(-r/2+a,-o/2),m.arcTo(r/2,-o/2,r/2,o/2,a),m.arcTo(r/2,o/2,-r/2,o/2,a),m.arcTo(-r/2,o/2,-r/2,-o/2,a),m.arcTo(-r/2,-o/2,r/2,-o/2,a),m.closePath(),m.stroke(),m.fillStyle="rgba(143, 212, 255, 0.18)",m.fill(),m.restore(),m.strokeStyle="rgba(255, 223, 107, 0.9)",m.lineWidth=Math.max(2,t*.6),m.beginPath(),m.arc(0,0,t*26,Math.PI*1.15,Math.PI*1.75),m.stroke();let l=Math.cos(Math.PI*1.75)*t*26,c=Math.sin(Math.PI*1.75)*t*26;m.fillStyle="rgba(255, 223, 107, 0.9)",m.beginPath(),m.moveTo(l+t*2.4,c-t*1.2),m.lineTo(l-t*2,c-t*2.6),m.lineTo(l-t*.6,c+t*2.2),m.closePath(),m.fill(),m.restore(),m.textAlign="center",m.fillStyle="#ffffff",m.font="800 "+t*5.6+"px ui-sans-serif, -apple-system, 'Segoe UI', Roboto, sans-serif",m.fillText("Turn your device",n/2,e/2+t*26),m.fillStyle="rgba(207,233,255,0.75)",m.font="500 "+t*3.6+"px ui-sans-serif, -apple-system, 'Segoe UI', Roboto, sans-serif",m.fillText("Dockside is played in landscape.",n/2,e/2+t*34),m.fillStyle="rgba(124,232,164,0.85)",m.font="600 "+t*3.2+"px ui-sans-serif, -apple-system, 'Segoe UI', Roboto, sans-serif",m.fillText("Your round is paused.",n/2,e/2+t*41)}function ks(n){m.save(),m.beginPath(),m.rect(0,0,N.VW,N.VH),m.clip(),n(),m.restore()}function kw(){p.phase==="over"&&En("rgba(3, 10, 20, 0.76)")}function zw(){p.phase==="paused"&&En("rgba(3, 10, 20, 0.7)")}function j_(){if(m.setTransform(1,0,0,1,0,0),m.clearRect(0,0,Ht.width,Ht.height),!Ec()){q_("This game needs 3D graphics","Your browser has WebGL turned off or does not support it.","Turn on hardware acceleration, or try another browser.");return}if(Ac()){q_("One moment\u2026","Your device paused the graphics. The round is on hold until they return.");return}let n=p.settings.reduceShake?p.shakeMag*ww:p.shakeMag,e=n>.02?n:0,t={scale:_t.scale,offX:_t.offX+Math.sin(p.time*53)*e*_t.scale,offY:_t.offY+Math.cos(p.time*47)*e*_t.scale},i=Zo();Sg(t,Ht.width,Ht.height,Z0(),i,p.logOpen||p.helpOpen),m.save(),m.setTransform(t.scale,0,0,t.scale,t.offX,t.offY),ks(()=>{u_()}),U_(),B_(),m_(),ks(()=>{d_(),f_(),p_()}),__(),g_(),ks(()=>{x_(i),y_(),F_()}),kw(),ks(()=>{Uw(),k_(),Nw()}),z_(),W_(),ks(()=>{G_(),X_()}),Iw(),ks(()=>{Lw()}),zw(),ks(()=>{Fw()}),m.restore(),Bw()}function q_(n,...e){m.fillStyle="#05080f",m.fillRect(0,0,Ht.width,Ht.height),m.setTransform(_t.scale,0,0,_t.scale,_t.offX,_t.offY),Q(n,N.VW/2,330,40,"#ffffff","center",800),e.forEach((t,i)=>Q(t,N.VW/2,376+i*32,22,"rgba(207,233,255,0.8)","center",500))}Io();var Od=Fs("App",{web:()=>Promise.resolve().then(()=>(ex(),Q_)).then(n=>new n.AppWeb)});var tx=document.getElementById("safe-area-probe");function Ud(){let n=window.devicePixelRatio||1;Ht.width=Math.floor(Math.max(1,window.innerWidth)*n),Ht.height=Math.floor(Math.max(1,window.innerHeight)*n),bg(window.innerWidth,window.innerHeight);let e=tx&&getComputedStyle(tx),t=(e&&parseFloat(e.paddingTop)||0)*n,i=(e&&parseFloat(e.paddingRight)||0)*n,s=(e&&parseFloat(e.paddingBottom)||0)*n,r=(e&&parseFloat(e.paddingLeft)||0)*n,o=Math.max(1,Ht.width-r-i),a=Math.max(1,Ht.height-t-s),l=Math.min(o/N.VW,a/N.VH);_t.scale=l,_t.offX=r+(o-N.VW*l)/2,_t.offY=t+(a-N.VH*l)/2;let c=l/n;Mn.s=be(N.MIN_TOUCH_PX/c,Mn.base,140),Mn.y=N.VH-(Mn.s*3+Mn.gap*2)-26,p.needsRotate=window.innerHeight>window.innerWidth*1.05}function Gw(){try{let n=window.screen&&window.screen.orientation;if(n&&n.lock){let e=n.lock("landscape");e&&e.catch&&e.catch(()=>{})}}catch{}}function Vw(n,e){let t=Ht.getBoundingClientRect(),i=window.devicePixelRatio||1;return{x:((n-t.left)*i-_t.offX)/_t.scale,y:((e-t.top)*i-_t.offY)/_t.scale}}window.addEventListener("resize",Ud);window.addEventListener("orientationchange",Ud);window.addEventListener("keydown",n=>{if(n.code==="Space")n.preventDefault(),Pc(),!n.repeat&&!p.settingsOpen&&(_e.pressed=!0,_e.justPressed=!0);else if(n.code==="KeyS"&&p.phase==="ready"&&!p.helpOpen&&!p.logOpen&&!p.settingsOpen)n.preventDefault(),Pc(),kc(!1);else if(n.code==="KeyC"&&p.phase==="ready"&&!p.helpOpen&&!p.logOpen)n.preventDefault(),p.settingsOpen=!p.settingsOpen;else if(n.code==="Escape"&&p.settingsOpen)n.preventDefault(),p.settingsOpen=!1;else if(n.code==="Escape"&&p.phase==="shop")n.preventDefault(),Vt("ready");else if((n.code==="ArrowLeft"||n.code==="ArrowRight")&&p.logOpen){n.preventDefault();let e=Qi.indexOf(p.logTab),t=n.code==="ArrowRight"?1:-1;p.logTab=Qi[(e+t+Qi.length)%Qi.length]}else n.code==="ArrowUp"||n.code==="KeyW"?(n.preventDefault(),_e.dy=-1,n.repeat||(_e.stepY=-1)):n.code==="ArrowDown"||n.code==="KeyS"?(n.preventDefault(),_e.dy=1,n.repeat||(_e.stepY=1)):n.code==="ArrowLeft"||n.code==="KeyA"?(n.preventDefault(),_e.dx=-1,n.repeat||(_e.stepX=-1)):n.code==="ArrowRight"||n.code==="KeyD"?(n.preventDefault(),_e.dx=1,n.repeat||(_e.stepX=1)):n.code==="KeyM"?At.muted=!At.muted:(n.code==="KeyH"||n.code==="Slash")&&!p.settingsOpen?(p.helpOpen=!p.helpOpen,p.logOpen=!1):n.code==="KeyL"&&!p.settingsOpen&&(p.logOpen=!p.logOpen,p.helpOpen=!1,p.logOpen&&(p.logTab="creatures"))});window.addEventListener("keyup",n=>{n.code==="Space"?(_e.pressed=!1,_e.justReleased=!0):n.code==="ArrowUp"||n.code==="KeyW"||n.code==="ArrowDown"||n.code==="KeyS"?_e.dy=0:(n.code==="ArrowLeft"||n.code==="KeyA"||n.code==="ArrowRight"||n.code==="KeyD")&&(_e.dx=0)});Ht.addEventListener("pointerdown",n=>{n.preventDefault(),Pc(),Gw();let e=Vw(n.clientX,n.clientY);if(_e.px=e.x,_e.py=e.y,p.logOpen){let i=Qi.find(s=>{let r=Zc(s);return fn(r,e.x,e.y)});if(i){p.logTab=i;return}if(p.logTab==="achievements"){let s=$_(e.x,e.y);if(s>=0){p.rodCosmetic=Gn[s].id,Dt();return}}p.logTab!=="tank"&&(p.logOpen=!1);return}if(p.helpOpen){_e.pressed=!0,_e.justPressed=!0;return}if(p.settingsOpen){let i=Nd();if(fn(i,e.x,e.y)){p.settingsOpen=!1;return}let s=Ri(0);if(fn(s,e.x,e.y)){p.settings.colorblind=!p.settings.colorblind,Dt();return}let r=Ri(1);if(fn(r,e.x,e.y)){p.settings.reduceShake=!p.settings.reduceShake,Dt();return}for(let a=0;a<Ii.length;a++){let l=Hc(a);if(fn(l,e.x,e.y)){p.settings.hudScale=Ii[a],Dt();return}}let o=Ri(3);if(fn(o,e.x,e.y)){p.settings.muteMusic=!p.settings.muteMusic,Dt();return}return}if(p.phase==="shop"){let i=Id();if(fn(i,e.x,e.y)){Vt("ready");return}let s=O_(e.x,e.y);if(s>=0){p.baitId=Vn[s].id;return}let r=Qg(e.x,e.y);r>=0&&(p.shopSel=r),_e.pressed=!0,_e.justPressed=!0;return}if(p.phase==="ready"){let i=Yc();if(fn(i,e.x,e.y)){p.helpOpen=!0;return}let s=qc();if(fn(s,e.x,e.y)){p.settingsOpen=!0;return}let r=Wc();if(fn(r,e.x,e.y)){p.location=qp();return}let o=Xc();if(fn(o,e.x,e.y)){p.fishingMode=p.fishingMode==="auto"?"day":p.fishingMode==="day"?"night":"auto";return}let a=Kc();_e.hitTitleShop=fn(a,e.x,e.y);let l=Rd();if(fn(l,e.x,e.y)){p.logOpen=!0,p.logTab="creatures";return}}if(p.phase!=="ready"){let i=Md();if(fn(i,e.x,e.y)){p.logOpen=!0,p.logTab="creatures";return}}let t=Tg(e.x,e.y);if(t){_e.dx=t.dx||0,_e.dy=t.dy||0,_e.btn=1;return}_e.pressed=!0,_e.justPressed=!0});window.addEventListener("pointerup",()=>{if(_e.btn){_e.dx=0,_e.dy=0,_e.btn=0;return}_e.pressed&&(_e.justReleased=!0),_e.pressed=!1});window.addEventListener("blur",()=>{_e.pressed=!1,_e.dx=0,_e.dy=0,_e.btn=0});document.addEventListener("visibilitychange",()=>{document.hidden?(Dt(),p.phase!=="ready"&&p.phase!=="over"&&p.phase!=="paused"&&Vt("paused")):p.phase==="paused"&&(Jc=performance.now(),Vt(p.prevPhase))});window.addEventListener("beforeunload",Dt);window.addEventListener("pagehide",Dt);Od.addListener("backButton",()=>{p.settingsOpen?p.settingsOpen=!1:p.helpOpen?p.helpOpen=!1:p.logOpen?p.logOpen=!1:p.phase==="shop"?Vt("ready"):Od.minimizeApp()});var Jc=performance.now();function nx(n){let e=Math.max(0,Math.min((n-Jc)/1e3,.05));Jc=n;try{Ec()&&!Ac()&&o_(e),j_()}catch(t){console.error(t)}requestAnimationFrame(nx)}vg(document.getElementById("world"),Dt,()=>{Jc=performance.now()});Oc();Ud();requestAnimationFrame(nx);Wg().then(n=>{p.best=n.best,p.coins=n.coins,p.upgrades=n.upgrades,p.skills=n.skills,p.heaviest=n.heaviest,p.heaviestName=n.heaviestName,p.stats=n.stats,p.achieved=n.achieved,p.unlocks=n.unlocks,p.settings=n.settings,p.rodCosmetic=n.rodCosmetic,p.session.n=n.sessions+1,p.session.started=Date.now(),p.session.lastPlayed=n.lastPlayed,qg(),Dt()});})();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)

three/build/three.core.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
