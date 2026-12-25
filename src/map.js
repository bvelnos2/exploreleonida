function LeoMap(cv,src,db,onPick,look,art){
let ctx=cv.getContext("2d"),tone=null,quiet=0;let shown=document.createElement("canvas"),night=null;
let W=0,H=0,dpr=1,cx=505,cy=510,z=8,A=0,stops=[],home=null,legs=[],hi=null,step=null,dots=[],field=null,level=0,groups=[],moved_=null,sel=null,raf=0,late=0,snap=null;
const TOWN=[["Vice City",470,505],["Vice Beach",563,500],["Key Lento",437,697],["Port Gellhorn",306,392],["Ambrosia",416,381],["Waning Sands",503,384],["Hamlet",428,612],["Watson Bay",352,617],["Capri",292,506],["Mount Kalaga",372,290]];
const HOOD=[["Downtown",489,516],["Tequesta",481,544],["Bayside",499,481],["Crosstown",487,470],["Stockyard",501,454],["Decor District",504,442],["Little Cuba",472,512],["Rockridge",468,486],["Salton",470,532],["Southside",455,578],["Airport",449,543],["Port of Vice City",526,526],["Ocean Beach",563,490],["Washington Beach",558,446],["Catalan Key",506,573],["Gloriana Key",533,571],["Starfish Island",541,498],["Leaf Links",530,436],["La Perle",478,458],["Waxman Island",522,494],["Tequesta Retreat",507,546]];
const WATER=[["Gulf of Leonida",222,560,0],["Atlantic Ocean",606,430,0],["Lake Leonida",450,362,1.5],["Lake Tallaloko",458,289,2.5],["Capri Sound",272,482,2.5],["Bobcat Bight",286,556,2.5],["Partridge Bay",445,233,3],["Bocamar Bay",295,372,4],["Peregrine Bay",478,640,3],["Wetman Bay",375,664,5]];
const dark=()=>{if(tone!=null)return tone;if(night!=null)return night;const m=getComputedStyle(document.body).backgroundColor.match(/\d+/g);return night=!!m&&+m[0]+ +m[1]+ +m[2]<380};
// the longest straight bit of each street carries its name
const street=[];
src.net.edges.forEach(e=>{if(e[2]>3)return;const g=e[4],q=64,P=[];let x=0,y=0;for(let i=0;i<g.length;i+=2){x+=g[i];y+=g[i+1];P.push([x/q,y/q])}
if(e[3]>=0){let b=[0];for(let i=0;i<P.length-1;i++)for(let j=i+1;j<Math.min(P.length,i+4);j++){const d=Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1]);let bow=0;for(let k=i+1;k<j;k++)bow=Math.max(bow,Math.abs((P[k][0]-P[i][0])*(P[j][1]-P[i][1])-(P[k][1]-P[i][1])*(P[j][0]-P[i][0]))/(d||1));if(d>b[0]&&bow<.12)b=[d,P[i],P[j]]}if(b[0])street.push([src.net.names[e[3]],b[0],(b[1][0]+b[2][0])/2,(b[1][1]+b[2][1])/2,Math.atan2(b[2][1]-b[1][1],b[2][0]-b[1][0]),e[2]])}});street.sort((a,b)=>b[1]-a[1]);
const pt=(x,y)=>{const c=Math.cos(A),s=Math.sin(A),a=(x-cx)*z,b=(y-cy)*z;return[W/2+a*c-b*s,H/2+a*s+b*c]};
const inv=(X,Y)=>{const c=Math.cos(A),s=Math.sin(A),a=X-W/2,b=Y-H/2;return[cx+(a*c+b*s)/z,cy+(b*c-a*s)/z]};
// the drawing happens in a worker. Where that isn't allowed, the same code runs here in small steps
const raw=new Map,keys=new Set(src.tiles.map(t=>t.join("_"))),need=k=>{if(raw.has(k))return raw.get(k);const p=src.load(k);raw.set(k,p);p.then(o=>{if(local)local.add(k,o);if(bg)bg.postMessage({k,o})},()=>{raw.delete(k);if(local)local.add(k);if(bg)bg.postMessage({k})}).then(()=>full());return p};
let local=null,bg=null,busy=false,again=false,tick=0,PADDING=.18;const here=()=>{if(!local){local=Scene(src,k=>raw.has(k)?raw.get(k).then(o=>{local.add(k,o);full()}):need(k))}return local};
const view=()=>({cx,cy,z,A,W,H,dpr,night:dark(),pad:PADDING}),same=v=>v.cx==cx&&v.cy==cy&&v.z==z&&v.A==A;
const done=(img,s,v)=>{if(shown.close)shown.close();shown=img;snap=s;busy=false;raf||(raf=requestAnimationFrame(paint));if(again||!same(v))return bg?redraw():full();if(field&&moved_)moved_()};
try{const{coarse,hw,detail,tiles,net}=src,code=`const PAL=${JSON.stringify(PAL)};${Scene};let S,cv;onmessage=({data:d})=>{if(d.src){S=Scene(d.src,k=>postMessage({k}));cv=new OffscreenCanvas(1,1);cv.getContext("2d");postMessage({up:1})}else if(d.k)S.add(d.k,d.o);else{const p=S.plan(cv,d.v);let r;do r=p.next();while(!r.done);const img=cv.transferToImageBitmap();postMessage({img,s:r.value,v:d.v},[img])}}`,url=URL.createObjectURL(new Blob([code],{type:"text/javascript"}));
bg=new Worker(url);let up=false;const drop=()=>{if(!bg)return;bg.terminate();bg=null;busy=false;redraw()};bg.onerror=e=>{e.preventDefault();drop()};setTimeout(()=>up||drop(),6000);
bg.onmessage=({data:d})=>{if(d.up)up=true;else if(d.k){if(raw.has(d.k))raw.get(d.k).then(o=>bg&&bg.postMessage({k:d.k,o}));else need(d.k)}else if(bg)done(d.img,d.s,d.v)};
bg.postMessage({src:{coarse,hw,detail,tiles,net:{edges:net.edges.filter(e=>e[2]<4).map(e=>[0,0,e[2],0,e[4]])}}})}catch(e){bg=null}
function redraw(){late=0;if(!W)return;if(busy){again=true;return}busy=true;again=false;const v=view();if(bg){bg.postMessage({v});return}
if(P.size&&snap){busy=false;late=setTimeout(redraw,120);return}
const cv=document.createElement("canvas"),p=here().plan(cv,v);cancelAnimationFrame(tick);const step=()=>{let r;for(let i=0;i<3;i++){r=p.next();if(r.done)return done(cv,r.value,v)}tick=requestAnimationFrame(step)};step()}
const full=()=>{night=null;again=true;clearTimeout(late);late=setTimeout(redraw,bg?60:180)};
const rank=p=>art.of.get(p.i)[1]*10-p.q;let used=[];const free=b=>{if(tone!=null&&(b[0]<2||b[1]<2||b[2]>W-2||b[3]>H-2))return false;if(b[2]<0||b[0]>W||b[3]<0||b[1]>H||used.some(o=>o[0]<b[2]&&o[2]>b[0]&&o[1]<b[3]&&o[3]>b[1]))return false;used.push(b);return true};
const F="Figtree,sans-serif";
const wide=new Map,span=(t,f)=>{const k=f+t;let w=wide.get(k);if(w==null){ctx.font=f+" "+F;wide.set(k,w=ctx.measureText(t).width)}return w},words=new Map;
function print(t,f,c,wet,w,h){const ink=wet?c.wtxt:c.txt,edge=wet?c.wh:c.halo,id=f+t+ink+edge+dpr;let v=words.get(id);if(!v){v=document.createElement("canvas");const b=Math.ceil(w)+10,e=Math.ceil(h*1.5)+8;v.width=Math.ceil(b*dpr);v.height=Math.ceil(e*dpr);v.b=b;v.e=e;const g=v.getContext("2d");g.scale(dpr,dpr);g.translate(b/2,e/2);g.font=f+" "+F;g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=wet?3:4;g.strokeStyle=edge;g.strokeText(t,0,0);g.fillStyle=ink;g.fillText(t,0,0);if(words.size>500)words.clear();words.set(id,v)}return v}
function label(t,x,y,f,c,pad=4,a=0,wet=0){const w=span(t,f),h=parseFloat(f.match(/([\d.]+)px/)[1]),ew=Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a)),eh=Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a));if(tone==null){if(x<0||y<0||x>W||y>H)return;const m=6+ew/2,q=6+eh/2;if(a){if(x<m||x>W-m||y<q||y>H-q)return}else{x=Math.max(m,Math.min(W-m,x));y=Math.max(q,Math.min(H-q,y))}}
if(!free([x-ew/2-pad,y-eh/2-pad,x+ew/2+pad,y+eh/2+pad]))return false;const v=print(t,f,c,wet,w,h);if(a){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(v,-v.b/2,-v.e/2,v.b,v.e);ctx.restore()}else{const q=n=>Math.round(n*dpr)/dpr;ctx.drawImage(v,q(x-v.b/2),q(y-v.e/2),v.b,v.e)}return true}
// a name that would cover something moves up or down a little
const named=(t,x,y,f,c)=>{for(const d of z<3?[0,-13,13]:[0,-22,22,-40,40])if(label(t,x,y+d,f,c))return};
const SIGN=/^(I|US|SR|CR)-(\d+[A-Z]?)$/;
function sign(t,x,y,c){const[,k,n]=t.match(SIGN);ctx.font="800 12px "+F;const w=Math.max(24,ctx.measureText(n).width+14),h=20;if(!free([x-w/2-3,y-h/2-3,x+w/2+3,y+h/2+3]))return false;ctx.beginPath();if(k=="I"){ctx.moveTo(x-w/2,y-h/2+1);ctx.quadraticCurveTo(x-w/4,y-h/2-2.5,x,y-h/2+1);ctx.quadraticCurveTo(x+w/4,y-h/2-2.5,x+w/2,y-h/2+1);ctx.quadraticCurveTo(x+w/2+1,y+h*.3,x,y+h/2+2);ctx.quadraticCurveTo(x-w/2-1,y+h*.3,x-w/2,y-h/2+1);ctx.closePath()}else ctx.roundRect(x-w/2,y-h/2,w,h,k=="US"?[4,4,9,9]:10);const deep=k=="I";ctx.fillStyle=deep?"#4a2a86":"#fff";ctx.strokeStyle=deep?"#fff":"#2a1238";ctx.lineWidth=deep?2:1.6;ctx.lineJoin="round";ctx.stroke();ctx.fill();ctx.fillStyle=deep?"#fff":"#2a1238";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(n,x,y+.5);return true}
// browsing: the best places get their own tag, everything else is counted in a circle
const NEAR=s=>s<1.7?58:s<3.4?50:s<7?44:s<13?40:s<26?34:24,stamps=new Map;
const HEAT=[[200,0,3,20],[50,0,2,17],[10,0,1,14],[0,0,0,11.5]],heat=n=>HEAT.find(h=>n>=h[0]);
// sights, food and nights out come before crime and errands
const LATE=new Set(["meet","hunt","thrill","crime"]);let rest=[];
const worth=p=>p.q-(LATE.has(look(p).g)?2:0),one=p=>({x:p.x,y:p.y,a:[p]});
// zoom at which a place earns its own tag. Scenery waits until you're close
const EARN={do:2.4,in:5.6,look:11},due=p=>Math.max(EARN[look(p).u],art.of.has(p.i)?[0,0,2.4,8][art.of.get(p.i)[1]]:0);
function pick(s){if(!field.sorted)field.sorted=field.filter(p=>p.z!=2&&(!/Station/.test(p.n)||!src.detail.stop.some(t=>Math.hypot(t[1]-p.x,t[2]-p.y)<1.6))).sort((a,b)=>(field.art?0:(look(a).u=="look")-(look(b).u=="look"))||(art.of.has(b.i)-art.of.has(a.i))||(art.of.has(a.i)?rank(a)-rank(b):worth(b)-worth(a)));
const all=field.art,least=s<3.4?9:s<13?5:4,gap=(all?s<3?30:36:s<3?56:62)/s,g=new Map,tags=[],left=[];
for(const p of field.sorted){const a=art.of.get(p.i),i=Math.floor(p.x/gap),j=Math.floor(p.y/gap);let ok=all||s>=due(p)&&(a||worth(p)>=least);for(let u=-1;u<2&&ok;u++)for(let v=-1;v<2&&ok;v++)for(const o of g.get((i+u)*4096+j+v)||[])if(Math.hypot(o.x-p.x,o.y-p.y)<gap){ok=false;break}
if(!ok){left.push(p);continue}const k=i*4096+j;(g.get(k)||g.set(k,[]).get(k)).push(p);tags.push(one(p))}return[tags,left]}
// a grid, so each circle only checks its neighbors
function cells(w,L){const g=new Map,at=(x,y)=>Math.floor(x/w)*8192+Math.floor(y/w),G={add(o){const k=at(o.x,o.y),l=g.get(k);l?l.push(o):g.set(k,[o])},near(x,y){const o=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=g.get(at(x,y)+i*8192+j);if(l)o.push(...l)}return o}};if(L)L.forEach(G.add);return G}
function bunch(list,s){const r=NEAR(s)/s,g=new Map,key=(a,b)=>a*4096+b;for(const p of list){const k=key(Math.floor(p.x/r),Math.floor(p.y/r));(g.get(k)||g.set(k,[]).get(k)).push(p)}
const seen=new Set,out=[];for(const p of list){if(seen.has(p))continue;const a=[],i=Math.floor(p.x/r),j=Math.floor(p.y/r);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(const o of g.get(key(i+u,j+v))||[])if(!seen.has(o)&&Math.hypot(o.x-p.x,o.y-p.y)<=r){seen.add(o);a.push(o)}
out.push({x:a.reduce((t,o)=>t+o.x,0)/a.length,y:a.reduce((t,o)=>t+o.y,0)/a.length,a})}
// circles that would still touch become one
out.sort((a,b)=>b.a.length-a.a.length);const keep=[],G=cells(48/s);for(const q of out){const o=G.near(q.x,q.y).find(k=>Math.hypot(k.x-q.x,k.y-q.y)*s<heat(k.a.length)[3]+heat(q.a.length)[3]+5);if(o)o.a.push(...q.a);else{keep.push(q);G.add(q)}}return keep}
// slide circles off the tags beside them, never far from where they belong
function part(tags,rings,s){const far=s<1.7?44:32,T=cells(50/s,tags);for(const q of rings){q.u=q.x;q.v=q.y;q.r=heat(q.a.length)[3]}
for(let t=0;t<14;t++){const G=cells(48/s,rings);let still=true;for(const q of rings){const x0=q.x,y0=q.y,off=(x,y,r,k)=>{let dx=(q.x-x)*s,dy=(q.y-y)*s,d=Math.hypot(dx,dy);if(d>=r)return;if(d<.01){dx=0;dy=1;d=1}const m=(r-d)*k/d/s;q.x+=dx*m;q.y+=dy*m};
for(const g of T.near(q.x,q.y))off(g.x,g.y-12/s,q.r+15,1);if(home){off(home.x,home.y-25/s,q.r+18,1);off(home.x,home.y-6/s,q.r+7,1)}if(s<2.5)for(const[t,x,y]of TOWN)for(let e=-1;e<2;e++)off(x+e*t.length*2.6/s,y,q.r+9,1);for(const o of G.near(q.x,q.y))if(o!=q)off(o.x,o.y,q.r+o.r+3,.5);
const d=Math.hypot(q.x-q.u,q.y-q.v)*s;if(d>far){q.x=q.u+(q.x-q.u)*far/d;q.y=q.v+(q.y-q.v)*far/d}if(Math.hypot(q.x-x0,q.y-y0)*s>.3)still=false}if(still)break}}
let fan=null;
function open(g){const xs=g.a.map(o=>o.x),ys=g.a.map(o=>o.y),wide=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))*60;if(wide>=40&&z<50||z<14)return fit(g.a.map(o=>[o.x,o.y]),60,wide<40?30:Math.max(z*1.9,8));
const n=g.a.length,R=Math.max(27,n*4.6)/z;groups=groups.filter(o=>o!=g&&!o.leg);if(fan)groups.push(fan);fan=g;g.a.forEach((p,i)=>{const t=i/n*2*Math.PI-Math.PI/2;groups.push({x:g.x+Math.cos(t)*R,y:g.y+Math.sin(t)*R+10/z,a:[p],leg:[g.x,g.y]})});req()}
function gather(){level=Math.round(Math.log2(z)*2);const s=2**(level/2);rest=[];fan=null;const kept=field.kept||(field.kept=new Map);if(kept.has(level)){[groups,rest]=kept.get(level);return}sortOut(s);kept.set(level,[groups,rest])}
function sortOut(s){if(field.art){[groups,rest]=pick(s);return}const[tags,left]=field.big?pick(s):[[],field],rings=[],T=cells(26/s,tags);
for(const q of bunch(left,s))if(q.a.length>1)rings.push(q);else if(field.big&&s<due(q.a[0])||T.near(q.x,q.y).some(g=>Math.hypot(g.x-q.x,g.y-q.y)*s<24))rest.push(q.a[0]);else tags.push(q);
part(tags,rings,s);
const G=cells(48/s),out=[];for(const q of rings){const o=G.near(q.x,q.y).find(k=>Math.hypot(k.x-q.x,k.y-q.y)*s<=k.r+q.r-3);if(!o){out.push(q);G.add(q);continue}o.a.push(...q.a);o.r=heat(o.a.length)[3]}
groups=[...out,...tags]}
const INK="#1d1526";
function tag(k,tint,x,y,n,on){const id=k+tint+n+dpr+(on?1:0),w=n+10,h=n+16;if(!stamps.has(id)){const v=document.createElement("canvas");v.width=Math.ceil(w*dpr);v.height=Math.ceil(h*dpr);const g=v.getContext("2d");g.scale(dpr,dpr);const a=5,b=5,q=n*.3,t=n*.19,s=new Path2D;s.moveTo(a+q,b);s.arcTo(a+n,b,a+n,b+n,q);s.arcTo(a+n,b+n,a,b+n,q);s.lineTo(a+n/2+t,b+n);s.lineTo(a+n/2,b+n+t);s.lineTo(a+n/2-t,b+n);s.arcTo(a,b+n,a,b,q);s.arcTo(a,b,a+n,b,q);s.closePath();g.lineJoin="round";if(on){g.lineWidth=6.5;g.strokeStyle="#ffc53d";g.stroke(s)}g.lineWidth=3;g.strokeStyle=INK;g.stroke(s);g.fillStyle=tint;g.fill(s);const e=n*.7;g.translate(a+(n-e)/2,b+(n-e)/2);art.paint(g,k,e,INK,tint,0);stamps.set(id,v)}ctx.drawImage(stamps.get(id),x-w/2,y-5-n*1.19,w,h)}
function ring(n,c,x,y){const[,,l,r]=heat(n),[f,k]=c.heat[l],t=n>999?(n/1000).toFixed(1)+"k":n,id="o"+t+c.ring+dpr,w=2*r+8;if(!stamps.has(id)){const v=document.createElement("canvas");v.width=v.height=Math.ceil(w*dpr);const g=v.getContext("2d");g.scale(dpr,dpr);g.translate(w/2,w/2);g.beginPath();g.arc(0,0,r,0,7);g.strokeStyle=c.ring;g.lineWidth=2.6;g.stroke();g.fillStyle=f;g.fill();g.fillStyle=k;g.font=`800 ${n>199?14:n>9?13:12}px ${F}`;g.textAlign="center";g.textBaseline="middle";g.fillText(t,0,.5);stamps.set(id,v)}ctx.drawImage(stamps.get(id),x-w/2,y-w/2,w,w)}
const flag=(p,x,y)=>{const l=look(p);tag(l.k,l.c,x,y,side(),l.on)},spot=(x,y,c,s=2.8)=>{ctx.beginPath();ctx.roundRect(x-s,y-s,2*s,2*s,1.6);ctx.strokeStyle=INK;ctx.lineWidth=2.2;ctx.stroke();ctx.fillStyle=c;ctx.fill()},area=(x,y,n=side())=>[x-n/2-1,y-n*1.2-1,x+n/2+1,y+1];
const pics=art?db.P.filter(p=>art.of.has(p.i)).map(p=>[p,...art.of.get(p.i)]).sort((a,b)=>a[2]-b[2]||b[0].q-a[0].q):[],side=()=>z<3?17:z<6?18:z<12?20:z<26?22:26;
let shownArt=[];const havens=[];db.P.forEach(p=>{if(p.k=="marina"&&!havens.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<3))havens.push(p)});
function sights(c){shownArt=[];if(field)return;const big=new Set(stops.map(s=>s.i));if(sel)big.add(sel);for(const[p,k,t]of pics){if(z<due(p)||big.has(p.i))continue;const[x,y]=pt(p.x,p.y);if(!free(area(x,y)))continue;flag(p,x,y);shownArt.push([p,x,y,t])}
if(z>11&&z<60)for(const p of havens){if(big.has(p.i))continue;const[x,y]=pt(p.x,p.y);if(!free(area(x,y)))continue;flag(p,x,y);shownArt.push([p,x,y,4])}}
function crowd(c){if(Math.round(Math.log2(z)*2)!=level)gather();const near=[];for(const p of rest){const[x,y]=pt(p.x,p.y);if(x<0||y<0||x>W||y>H||p.i==sel)continue;spot(x,y,look(p).c)}for(const g of groups){const[x,y]=pt(g.x,g.y);if(x<-30||y<-30||x>W+30||y>H+30)continue;if(g.a.length==1){const p=g.a[0];if(p.i==sel)continue;if(g.leg){const q=pt(...g.leg);ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(x,y-9);ctx.strokeStyle=INK;ctx.lineWidth=1.6;ctx.stroke()}ctx.globalAlpha=look(p).dim?.5:1;flag(p,x,y);ctx.globalAlpha=1;near.push([p,x,y])}
else{const n=g.a.length,r=heat(n)[3];ring(n,c,x,y);used.push([x-r-2,y-r-2,x+r+2,y+r+2])}}
return near}
function pin(x,y,t,col,ink,big){const r=big?17:14;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-r*.5,y-r*.8,x-r,y-r*1.1,x-r,y-r*1.8);ctx.arc(x,y-r*1.8,r,Math.PI,0);ctx.bezierCurveTo(x+r,y-r*1.1,x+r*.5,y-r*.8,x,y);ctx.closePath();ctx.fillStyle=col;ctx.strokeStyle=INK;ctx.lineWidth=3.4;ctx.stroke();ctx.fill();if(t.length>2){const e=r*1.35;ctx.save();ctx.translate(x-e/2,y-r*1.8-e/2);art.paint(ctx,t,e,ink,col,0);ctx.restore();return}ctx.fillStyle=ink;ctx.textAlign="center";ctx.textBaseline="middle";ctx.font=`800 ${big?17:15}px ${F}`;ctx.fillText(t,x,y-r*1.75)}
// routes: drop tiny wiggles, then round the corners
const tidy=new WeakMap,ease=P=>{let o=tidy.get(P);if(o)return o;const keep=new Set([0,P.length-1]),st=[[0,P.length-1]];while(st.length){const[a,b]=st.pop();let m=.11,k=0;const dx=P[b][0]-P[a][0],dy=P[b][1]-P[a][1],l=dx*dx+dy*dy;for(let i=a+1;i<b;i++){const u=l?Math.max(0,Math.min(1,((P[i][0]-P[a][0])*dx+(P[i][1]-P[a][1])*dy)/l)):0,d=Math.hypot(P[i][0]-P[a][0]-u*dx,P[i][1]-P[a][1]-u*dy);if(d>m){m=d;k=i}}if(k){keep.add(k);st.push([a,k],[k,b])}}o=P.filter((_,i)=>keep.has(i));tidy.set(P,o);return o};
const trace=P=>{const L=ease(P).map(p=>pt(p[0],p[1])),n=L.length;ctx.beginPath();L.forEach((q,i)=>{if(!i)return ctx.moveTo(q[0],q[1]);if(i==n-1)return ctx.lineTo(q[0],q[1]);const a=L[i-1],b=L[i+1],la=Math.hypot(a[0]-q[0],a[1]-q[1])||1,lb=Math.hypot(b[0]-q[0],b[1]-q[1])||1,r=Math.min(la/2,lb/2,z*.3+3);ctx.lineTo(q[0]+(a[0]-q[0])*r/la,q[1]+(a[1]-q[1])*r/la);ctx.quadraticCurveTo(q[0],q[1],q[0]+(b[0]-q[0])*r/lb,q[1]+(b[1]-q[1])*r/lb)})};
function paint(){raf=0;if(!W||!snap)return;const c=PAL[dark()?"d":"l"];ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=c.sea;ctx.fillRect(0,0,W,H);
const k=z/snap.z,o=pt(snap.cx,snap.cy);ctx.save();ctx.translate(o[0],o[1]);ctx.rotate(A-snap.A);ctx.scale(k,k);ctx.drawImage(shown,-snap.w/2,-snap.h/2,snap.w,snap.h);ctx.restore();
used=field&&W<700?[[0,0,W,112],[W-58,176,W,328],[W/2-92,H-66,W/2+92,H]]:tone==null?[[W-58,0,W,212]]:[];ctx.lineCap=ctx.lineJoin="round";
legs.forEach((g,i)=>{const soft=hi!=null&&hi!=i;ctx.globalAlpha=soft?.35:1;for(const p of g.parts){const solid=p.by=="drive"||p.by=="bus"||p.by=="taxi";trace(p.path);ctx.setLineDash(solid?[]:p.by=="walk"?[1,8]:[10,7]);ctx.strokeStyle=c.case;ctx.lineWidth=solid?9:7;if(p.by!="walk")ctx.stroke();ctx.strokeStyle={bus:"#0b7a80",rail:"#7b3fb0",ferry:"#0b7a80"}[p.by]||c.route;ctx.lineWidth=5;ctx.stroke()}});ctx.setLineDash([]);ctx.globalAlpha=1;
const near=stops.map(s=>pt(s.x,s.y));near.forEach(p=>used.push([p[0]-18,p[1]-48,p[0]+18,p[1]+4]));
for(const d of dots){const[x,y]=pt(d.x,d.y);if(art&&art.of.has(d.i)&&z>=[0,2.2,5.5,11][art.of.get(d.i)[1]]||x<-9||y<-9||x>W+9||y>H+9)continue;z>9?tag(look(d).k,look(d).c,x,y,18):spot(x,y,look(d).c)}
const lone=field?crowd(c):[];lone.forEach(([p,x,y])=>used.push(area(x,y)));if(home){const p=pt(home.x,home.y);used.push([p[0]-16,p[1]-46,p[0]+16,p[1]+4]);pin(p[0],p[1],"house",dark()?"#fff":"#2a1238",dark()?INK:"#fff")}
stops.map((s,i)=>[s,i]).reverse().forEach(([s,i])=>pin(near[i][0],near[i][1],String(s.num||i+1),sel==s.i?"#ffc53d":"#ff7fb0",INK,sel==s.i));
if(sel&&!stops.some(s=>s.i==sel)){const s=db.byId.get(sel);if(s){const p=pt(s.x,s.y);pin(p[0],p[1],look(s).k,"#ffc53d",INK,1);if(field){label(s.n,p[0],p[1]+13,"700 14px",c,2)}}}
if(step){const p=pt(step.at[0],step.at[1]);ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(step.h+A+Math.PI/2);ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(12,13);ctx.lineTo(0,6);ctx.lineTo(-12,13);ctx.closePath();ctx.fillStyle="#ffc53d";ctx.strokeStyle="#2a1238";ctx.lineWidth=3;ctx.lineJoin="round";ctx.stroke();ctx.fill();ctx.restore();used.push([p[0]-18,p[1]-18,p[0]+18,p[1]+18])}
stops.forEach((s,i)=>{if(z>7&&!quiet)label(s.n.length>28?s.n.slice(0,27)+"…":s.n,near[i][0],near[i][1]+14,"700 14px",c,2)});
if(z>3.4&&z<16)label("Grassrivers",...pt(389,636),"italic 700 16px",{...c,txt:dark()?"#a9bf90":"#64773f"});
if(z<11)TOWN.forEach(l=>named(l[0],...pt(l[1],l[2]),`800 ${z<2?13:17}px`,c));
WATER.forEach(l=>{if(z>l[3]&&z<16)label(l[0],...pt(l[1],l[2]),`italic 600 ${z<2?13:16}px`,c,4,0,1)});
if(z>5&&z<34)HOOD.forEach(l=>named(l[0],...pt(l[1],l[2]),"700 14px",{...c,txt:c.soft}));
sights(c);if(z>7&&!quiet)shownArt.forEach(([p,x,y,t])=>{if(z>[0,7,10,14,20][t])label(p.n,x,y+10,"700 13px",c,1)});
if(z>15)for(const[n,x,y]of src.detail.stop){const p=pt(x,y);label(n,p[0],p[1]+15,"600 12px",{...c,txt:c.soft},1)}
if(z>11){for(const[p,x,y]of lone)if(z>24||p.q>3||z>17&&p.q>2)label(p.n.length>30?p.n.slice(0,29)+"…":p.n,x,y+10,"600 13px",c,1)}
if(z>9)dots.forEach(d=>{if(z>22||d.q>3&&z>13){const p=pt(d.x,d.y);label(d.n,p[0],p[1]+15,"600 13px",c,1)}});
if(z>12){const at={};ctx.font=`600 13px ${F}`;for(const s of street){if(s[1]*z<34)break;const p=pt(s[2],s[3]);if(p[0]<0||p[1]<0||p[0]>W||p[1]>H)continue;if(!SIGN.test(s[0])&&span(s[0],"600 13px")>s[1]*z*1.5)continue;const l=at[s[0]]||(at[s[0]]=[]);if(l.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<(SIGN.test(s[0])?330:230)))continue;if(SIGN.test(s[0])){if(sign(s[0],p[0],p[1],c))l.push(p);continue}let a=s[4]+A;while(a>Math.PI/2)a-=Math.PI;while(a<-Math.PI/2)a+=Math.PI;l.push(p);label(s[0],p[0],p[1],"600 12.5px",{...c,txt:c.soft},3,a)}}
else if(z>1.4)src.routes.forEach(r=>SIGN.test(r[0])?sign(r[0],...pt(r[1],r[2]),c):label(r[0],...pt(r[1],r[2]),"700 13px",c,8))}
const req=()=>{raf||(raf=requestAnimationFrame(paint));const s=snap;if(!s)return;const r=z/s.z,o=pt(s.cx,s.cy),out=Math.abs(o[0]-W/2)>s.px*.85||Math.abs(o[1]-H/2)>s.py*.85;clearTimeout(late);late=setTimeout(redraw,bg?30:180)};
const clamp=()=>{z=Math.max(.8,Math.min(60,z));cx=Math.max(230,Math.min(640,cx));cy=Math.max(210,Math.min(770,cy))};
const zoom=(f,x=W/2,y=H/2)=>{const u=inv(x,y);z*=f;clamp();const v=inv(x,y);cx+=u[0]-v[0];cy+=u[1]-v[1];clamp();req()};
const size=()=>{const r=cv.getBoundingClientRect();if(!r.width||!r.height)return;const first=!W;W=r.width;H=r.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;if(first&&pending)pending();full()};
let pending=null;const P=new Map();let moved=0,pd=0;const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const pan=(dx,dy)=>{const u=inv(0,0),v=inv(dx,dy);cx-=v[0]-u[0];cy-=v[1]-u[1];clamp();req()};
cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,pos(e));if(P.size==1)moved=0;pd=0});
cv.addEventListener("pointermove",e=>{if(!P.has(e.pointerId))return;const a=P.get(e.pointerId),b=pos(e);if(P.size==1){pan(b[0]-a[0],b[1]-a[1]);moved+=Math.hypot(b[0]-a[0],b[1]-a[1])}P.set(e.pointerId,b);if(P.size==2){moved=99;const[p,s]=[...P.values()],d=Math.hypot(p[0]-s[0],p[1]-s[1]);if(pd)zoom(d/pd,(p[0]+s[0])/2,(p[1]+s[1])/2);pd=d}});
const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);pd=0;if(e.type=="pointerup"&&moved<7&&!P.size){const[x,y]=pos(e);let b=[24];stops.forEach(s=>{const p=pt(s.x,s.y),d=Math.hypot(p[0]-x,p[1]-24-y);if(d<b[0])b=[d,s.i]});if(field){let u=[26];for(const g of groups){const p=pt(g.x,g.y),d=Math.hypot(p[0]-x,p[1]-(g.a.length<2?side()*.7:0)-y);if(d<u[0])u=[d,g]}if(u[0]>7)for(const p of rest){const q=pt(p.x,p.y),d=Math.hypot(q[0]-x,q[1]-y);if(d<7&&d<u[0])u=[d,{a:[p]}]}if(u[1]){if(u[1].a.length>1)return open(u[1]),0;b=[0,u[1].a[0].i]}else{u=[16];for(const p of rest){const q=pt(p.x,p.y),d=Math.hypot(q[0]-x,q[1]-y);if(d<u[0])u=[d,p]}if(u[1])b=[0,u[1].i]}}
if(!b[1])shownArt.forEach(([p,X,Y])=>{const d=Math.hypot(X-x,Y-side()*.7-y);if(d<b[0])b=[d,p.i]});
if(!b[1])dots.forEach(s=>{const p=pt(s.x,s.y),d=Math.hypot(p[0]-x,p[1]-(z>9?12:0)-y);if(d<b[0])b=[d,s.i]});onPick(b[1]||null)}};
cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
cv.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0022),...pos(e))},{passive:false});
cv.addEventListener("keydown",e=>{const k={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(k){e.preventDefault();pan(...k)}else if(e.key=="+"||e.key=="=")zoom(1.4);else if(e.key=="-")zoom(1/1.4)});
new ResizeObserver(size).observe(cv);new MutationObserver(full).observe(document.documentElement,{attributes:true});matchMedia("(prefers-color-scheme:dark)").addEventListener("change",()=>setTimeout(full,50));document.fonts&&document.fonts.ready.then(()=>{wide.clear();words.clear();stamps.clear();raf||paint()});
const when=f=>{const r=cv.getBoundingClientRect();if(r.width&&(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1))size();if(W)f();else pending=f};
const fit=(ps,pad=50,max=20)=>when(()=>{if(!ps.length)return;A=0;let a=1e9,b=1e9,c=-1e9,d=-1e9;ps.forEach(p=>{a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])});const phone=field&&W<700,t=phone?140:26,u=phone?50:0;if(phone)pad=26;z=Math.min((W-pad*2-(phone?0:48))/Math.max(c-a,1),(H-pad*2-t-u)/Math.max(d-b,1),max);clamp();cx=(a+c)/2+(phone?0:24/z);cy=(b+d)/2-(t-u)/2/z;req()});
// small route sketch for tour cards
function mini(cv,ps){const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;const S=here();const r=Math.min(2,devicePixelRatio||1);cv.width=w*r;cv.height=h*r;const x=cv.getContext("2d"),c=PAL[dark()?"d":"l"];let a=1e9,b=1e9,d=-1e9,e=-1e9;ps.forEach(p=>{a=Math.min(a,p.x);d=Math.max(d,p.x);b=Math.min(b,p.y);e=Math.max(e,p.y)});
const k=Math.min((w-70)/Math.max(d-a,6),(h-50)/Math.max(e-b,6),9),X=(a+d)/2,Y=(b+e)/2;x.fillStyle=c.sea;x.fillRect(0,0,cv.width,cv.height);x.setTransform(k*r,0,0,k*r,(w/2-X*k)*r,(h/2-Y*k)*r);
for(const n of["w0","w1","w2","w3","land","h0","h1","urb","park","sand"]){x.fillStyle=n[0]=="w"?c.w[n[1]]:c[n];if(S.coarse[n])x.fill(S.coarse[n],"evenodd")}
x.lineCap=x.lineJoin="round";if(k>2){x.strokeStyle=c.road;x.lineWidth=1/k;x.stroke(S.major[2]);if(k>5)x.stroke(S.major[1])}x.strokeStyle=c.hw;x.lineWidth=2/k;x.stroke(S.major[3]);
x.beginPath();ps.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.strokeStyle=c.route;x.lineWidth=3/k;x.setLineDash([.1/k,6/k]);x.stroke();x.setLineDash([]);
ps.forEach((p,i)=>{x.beginPath();x.arc(p.x,p.y,(i?5:7)/k,0,7);x.fillStyle=i?c.route:"#ffc53d";x.strokeStyle="#fff";x.lineWidth=3/k;x.stroke();x.fill()})}
// a picture of any part of the map, drawn off screen
const loaded=async k=>{for(let i=0;i<3;i++)try{const o=await need(k);if(!here().tiles.get(k))here().add(k,o);return}catch(e){}};
async function shot(o){const{w,h,s,pts,max=20}=o,[t,r,b,l]=o.pad;let a=1e9,e=1e9,c=-1e9,d=-1e9;pts.forEach(p=>{a=Math.min(a,p[0]);c=Math.max(c,p[0]);e=Math.min(e,p[1]);d=Math.max(d,p[1])});const Z=Math.max(.8,Math.min((w-l-r)/Math.max(c-a,.5),(h-t-b)/Math.max(d-e,.5),max)),X=(a+c)/2+(r-l)/2/Z,Y=(e+d)/2+(b-t)/2/Z;
if(Z>=3.4){const R=Math.hypot(w,h)/2/Z;await Promise.all([...keys].filter(k=>{const[i,j]=k.split("_").map(Number);return!(i*64>X+R||i*64+64<X-R||j*64>Y+R||j*64+64<Y-R)}).map(loaded))}
const old=[ctx,W,H,dpr,cx,cy,z,A,stops,home,legs,hi,step,dots,field,sel,PADDING,shown,snap],n=document.createElement("canvas");n.width=Math.round(w*s);n.height=Math.round(h*s);let pr;
try{ctx=n.getContext("2d");W=w;H=h;dpr=s;cx=X;cy=Y;z=Z;A=0;stops=o.stops||[];home=o.home||null;legs=o.legs||[];hi=step=field=sel=null;dots=[];PADDING=0;tone=!!o.night;quiet=o.quiet||0;{const off=document.createElement("canvas"),p=here().plan(off,view());let q;do q=p.next();while(!q.done);shown=off;snap=q.value;paint()}pr=(x,y)=>[w/2+(x-X)*Z,h/2+(y-Y)*Z]}
finally{[ctx,W,H,dpr,cx,cy,z,A,stops,home,legs,hi,step,dots,field,sel,PADDING,shown,snap]=old;tone=null;quiet=0;req()}
return{canvas:n,pt:pr}}
return{mini,shot,browse(l,f){field=l;if(l)l.kept=null,l.big=!!art&&l.length>1500,l.art=!!art&&l.length>0&&l.every(p=>art.of.has(p.i));moved_=f;level=1e9;sel=null;req()},fit(ps,m,pad){fit(ps.map(o=>[o.x,o.y]),pad||44,m)},get cam(){return[cx,cy,z]},set cam(c){when(()=>{A=0;[cx,cy,z]=c;clamp();req()})},
sees(o){const p=pt(o.x,o.y);return p[0]>=0&&p[1]>=0&&p[0]<=W&&p[1]<=H},set(s,h,l){if(field&&(!home||!h||home.x!=h.x||home.y!=h.y)){field.kept=null;level=1e9}stops=s;home=h;legs=l;hi=null;step=null;req()},dots(d){dots=d;req()},select(i){sel=i;req()},
fitDay(){hi=null;step=null;if(!home)return;const P=stops.map(s=>[s.x,s.y]),h=[home.x,home.y],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),wide=Math.max(8,...P.map(p=>far(p,P[0])));if(!P.length||Math.min(...P.map(p=>far(p,h)))<wide*.6)P.push(h);fit(P)},
fitLeg(i){hi=i;step=null;fit(legs[i].parts.flatMap(p=>p.path),44,26)},
follow(i,s,turn){when(()=>{hi=i;step=s;cx=s.at[0];cy=s.at[1];z=Math.max(24,Math.min(z,34));A=turn?-s.h-Math.PI/2:0;clamp();req()})},
go(o,q=18){when(()=>{A=0;z=Math.max(z,q);cx=o.x;cy=o.y+(field&&W<700?50/z:0);clamp();req()})},zoom,north(){A=0;req()},get angle(){return A}}}
