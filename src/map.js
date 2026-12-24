function LeoMap(cv,src,db,onPick,look){
let ctx=cv.getContext("2d"),tone=null,quiet=0;const off=document.createElement("canvas"),ox=off.getContext("2d");
let W=0,H=0,dpr=1,cx=505,cy=510,z=8,A=0,stops=[],home=null,legs=[],hi=null,step=null,dots=[],field=null,level=0,groups=[],moved_=null,sel=null,raf=0,late=0,snap=null;
const PAL={
l:{sea:"#1f7da6",w:["#2d90b2","#46a8be","#63bdca","#82d0d4"],coast:"#fffaf0",land:"#fbf0d3",h0:"#f7e8c4",h1:"#f2deb3",h2:"#ebd2a0",urb:"#f5e4da",park:"#e2e0b0",pool:"#82d0d4",sand:"#ffd98a",bld:"#dcb9b6",shade:"#c39a9c",road:"#ffffff",edge:"#e2ccc5",lot:"#f3edf1",dirt:"#ecce98",dedge:"#c79f63",trail:"#a5733f",hw:"#ffab4f",hwe:"#e0822b",rail:"#8f8196",wall:"#c79fa0",txt:"#3d2150",wtxt:"#0d5c6c",halo:"#fff8ec",route:"#cf1d68",case:"#ffffff"},
d:{sea:"#0d2e4a",w:["#113853","#164460","#1c516e","#286985"],coast:"#3f7f97",land:"#2f2645",h0:"#372d50",h1:"#41355d",h2:"#4e406d",urb:"#392c52",park:"#35453f",pool:"#286985",sand:"#6b5437",bld:"#5d4a7d",shade:"#1f1631",road:"#7f6fa3",edge:"#2a1f40",lot:"#6b5c8d",dirt:"#7d6455",dedge:"#33233a",trail:"#c9a27a",hw:"#d18a45",hwe:"#7a4a22",rail:"#a79db8",wall:"#6f5b90",txt:"#f8ecff",wtxt:"#a9dcea",halo:"#20132f",route:"#ff6ea6",case:"#1d1030"}};
const TOWN=[["Vice City",470,505],["Vice Beach",563,500],["Key Lento",437,697],["Port Gellhorn",306,392],["Ambrosia",416,381],["Waning Sands",503,384],["Hamlet",428,612],["Watson Bay",352,617],["Capri",292,506],["Mount Kalaga",372,290]];
const HOOD=[["Downtown",489,516],["Tequesta",481,544],["Bayside",499,481],["Crosstown",487,470],["Stockyard",501,454],["Decor District",504,442],["Little Cuba",472,512],["Rockridge",468,486],["Salton",470,532],["Southside",455,578],["Airport",449,543],["Port of Vice City",526,526],["Ocean Beach",563,490],["Washington Beach",558,446],["Catalan Key",506,573],["Gloriana Key",533,571],["Starfish Island",541,498],["Leaf Links",530,436],["La Perle",478,458],["Waxman Island",522,494],["Tequesta Retreat",507,546]];
const WATER=[["Gulf of Leonida",222,560,0],["Atlantic Ocean",606,430,0],["Lake Leonida",450,362,1.5],["Lake Tallaloko",458,289,2.5],["Capri Sound",272,482,2.5],["Bobcat Bight",286,556,2.5],["Partridge Bay",445,233,3],["Bocamar Bay",295,372,4],["Peregrine Bay",478,640,3],["Wetman Bay",375,664,5]];
const dark=()=>{if(tone!=null)return tone;const m=getComputedStyle(document.body).backgroundColor.match(/\d+/g);return m&&+m[0]+ +m[1]+ +m[2]<380};
const ROUND={w0:.6,w1:.6,w2:.6,w3:.5,land:.4,h0:.9,h1:.9,h2:.9,urb:.3,park:.3,sand:.35,bld:0,dock:0,ln:.12,pool:.12,road:.22,dirt:.22,lot:.3,hw:.45,rail:.3};
function shape(rings,q,r){const p=new Path2D;for(const g of rings){const n=g.length/2,X=new Float32Array(n),Y=new Float32Array(n);let x=0,y=0;for(let i=0;i<n;i++){x+=g[2*i];y+=g[2*i+1];X[i]=x/q;Y[i]=y/q}
for(let i=0;i<=n;i++){const k=i%n,a=(k+n-1)%n,b=(k+1)%n,la=Math.hypot(X[a]-X[k],Y[a]-Y[k])||1,lb=Math.hypot(X[b]-X[k],Y[b]-Y[k])||1,ta=Math.min(.5,r/la),tb=Math.min(.5,r/lb),ex=X[k]+(X[b]-X[k])*tb,ey=Y[k]+(Y[b]-Y[k])*tb;if(!i){p.moveTo(ex,ey);continue}p.lineTo(X[k]+(X[a]-X[k])*ta,Y[k]+(Y[a]-Y[k])*ta);p.quadraticCurveTo(X[k],Y[k],ex,ey)}p.closePath()}return p}
const build=(o,q)=>{const r={};for(const k in o)if(o[k].length)r[k]=shape(o[k],q,ROUND[k]);return r};
const lineOf=L=>{const p=new Path2D;L.forEach(g=>{let x=0,y=0;for(let i=0;i<g.length;i+=2){x+=g[i];y+=g[i+1];i?p.lineTo(x/32,y/32):p.moveTo(x/32,y/32)}});return p},rails=lineOf(src.coarse.rails),trails=lineOf(src.coarse.trails);delete src.coarse.rails;delete src.coarse.trails;
const coarse=build(src.coarse,16),tiles=new Map(src.tiles.map(t=>[t.join("_"),null]));
const need=k=>{if(tiles.get(k)!==null)return;tiles.set(k,0);src.load(k).then(o=>{tiles.set(k,build(o,64));full()}).catch(()=>tiles.set(k,null))};
// highways: smooth ribbons, one shape for the whole state
const ways=src.hw.map(g=>{const n=g.length/3,X=new Float32Array(n),Y=new Float32Array(n),V=new Float32Array(n),p=new Path2D;let x=0,y=0,v=0,b=[1e9,1e9,-1e9,-1e9];for(let i=0;i<n;i++){x+=g[3*i];y+=g[3*i+1];v+=g[3*i+2];X[i]=x/128;Y[i]=y/128;V[i]=v/256;b=[Math.min(b[0],X[i]),Math.min(b[1],Y[i]),Math.max(b[2],X[i]),Math.max(b[3],Y[i])]}
const L=[],M=[];for(let i=0;i<n;i++){const a=Math.max(0,i-1),c=Math.min(n-1,i+1),d=Math.hypot(X[c]-X[a],Y[c]-Y[a])||1,u=-(Y[c]-Y[a])/d*V[i],w=(X[c]-X[a])/d*V[i];L.push([X[i]+u,Y[i]+w]);M.push([X[i]-u,Y[i]-w])}
const side=(a,go)=>{go?p.lineTo(a[0][0],a[0][1]):p.moveTo(a[0][0],a[0][1]);for(let i=1;i<n-1;i++)p.quadraticCurveTo(a[i][0],a[i][1],(a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2);p.lineTo(a[n-1][0],a[n-1][1])};side(L);side(M.reverse(),1);p.closePath();return{p,b}});
const major=[new Path2D,new Path2D,new Path2D,new Path2D],street=[];
src.net.edges.forEach(e=>{if(e[2]>3)return;const g=e[4],q=64,p=major[e[2]],P=[];let x=0,y=0;for(let i=0;i<g.length;i+=2){x+=g[i];y+=g[i+1];P.push([x/q,y/q]);i?p.lineTo(x/q,y/q):p.moveTo(x/q,y/q)}
if(e[3]>=0){let b=[0];for(let i=0;i<P.length-1;i++)for(let j=i+1;j<Math.min(P.length,i+4);j++){const d=Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1]);let bow=0;for(let k=i+1;k<j;k++)bow=Math.max(bow,Math.abs((P[k][0]-P[i][0])*(P[j][1]-P[i][1])-(P[k][1]-P[i][1])*(P[j][0]-P[i][0]))/(d||1));if(d>b[0]&&bow<.12)b=[d,P[i],P[j]]}if(b[0])street.push([src.net.names[e[3]],b[0],(b[1][0]+b[2][0])/2,(b[1][1]+b[2][1])/2,Math.atan2(b[2][1]-b[1][1],b[2][0]-b[1][0]),e[2]])}});street.sort((a,b)=>b[1]-a[1]);
const pt=(x,y)=>{const c=Math.cos(A),s=Math.sin(A),a=(x-cx)*z,b=(y-cy)*z;return[W/2+a*c-b*s,H/2+a*s+b*c]};
const inv=(X,Y)=>{const c=Math.cos(A),s=Math.sin(A),a=X-W/2,b=Y-H/2;return[cx+(a*c+b*s)/z,cy+(b*c-a*s)/z]};
let PADDING=.18;
function base(){late=0;if(!W)return;const c=PAL[dark()?"d":"l"],px=W*PADDING,py=H*PADDING,w=W+2*px,h=H+2*py;off.width=w*dpr;off.height=h*dpr;ox.fillStyle=c.sea;ox.fillRect(0,0,off.width,off.height);
const s=z*dpr,co=Math.cos(A)*s,si=Math.sin(A)*s;ox.setTransform(co,si,-si,co,(w/2)*dpr-cx*co+cy*si,(h/2)*dpr-cx*si-cy*co);
const R=Math.hypot(w,h)/2/z,fine=z>=3.4,sets=[];let gap=!fine;if(fine)for(const k of tiles.keys()){const[a,b]=k.split("_").map(Number);if(a*64>cx+R||a*64+64<cx-R||b*64>cy+R||b*64+64<cy-R)continue;const t=tiles.get(k);if(t)sets.push(t);else{need(k);gap=true}}
const put=(L,ks)=>{for(const k of ks){ox.fillStyle=k[0]=="w"?c.w[k[1]]:c[k];for(const t of L)if(t[k])ox.fill(t[k],"evenodd")}};
const line=(L,k,col,px)=>{ox.strokeStyle=col;ox.lineWidth=px/z;for(const t of L)if(t[k])ox.stroke(t[k])};
const ground=L=>{put(L,["w0","w1","w2","w3"]);line(L,"land",c.coast,z<5?2:3);put(L,["land","h0","h1","h2","urb","park","sand"])};
ox.lineCap=ox.lineJoin="round";
if(gap){ground([coarse]);const far=z<1.6?[2]:z<3?[1,2]:[0,1,2],wide=k=>Math.max([.8,1.2,1.8][k]/z,[.16,.36,.6][k]);
if(z>1.6)for(const k of far){ox.strokeStyle=c.edge;ox.lineWidth=wide(k)+1.2/z;ox.stroke(major[k])}
for(const k of far){ox.strokeStyle=c.road;ox.lineWidth=wide(k);ox.stroke(major[k])}
}
if(sets.length){ground(sets);
// trails are dotted, dirt roads are tan, paved roads are white and go on top
if(z>8){ox.lineCap="round";ox.strokeStyle=c.trail;ox.lineWidth=Math.max(1.5/z,.05);const g=Math.max(4.5/z,.13);ox.setLineDash([g*.55,g]);ox.stroke(trails);ox.setLineDash([])}
if(z>6)line(sets,"dirt",c.dedge,z>18?2:1.2);put(sets,["dirt"]);if(z>7)line(sets,"road",c.edge,z>18?2.4:1.6);put(sets,["road","lot"]);
if(z>13){ox.save();const q=[1.6,2.2],a=co/(z*dpr),b=si/(z*dpr);ox.translate((q[0]*a+q[1]*b)/z,(q[1]*a-q[0]*b)/z);ox.fillStyle=c.shade;for(const t of sets)if(t.bld)ox.fill(t.bld,"evenodd");ox.restore()}
if(z>8)for(const t of sets)if(t.dock){ox.fillStyle=c.coast;ox.fill(t.dock)}
if(z>4.6)put(sets,["bld"]);if(z>13)line(sets,"bld",c.wall,1);ox.fillStyle=c.pool;for(const t of sets)if(t.pool)ox.fill(t.pool,"evenodd")}
{const see=ways.filter(w=>w.b[0]<cx+R&&w.b[2]>cx-R&&w.b[1]<cy+R&&w.b[3]>cy-R),fat=Math.max((z<2?.5:z<4?.9:z<7?1:.2)/z,z<24?.08:0),rim=(z>14?2.4:1.8)/z;ox.lineJoin="round";ox.strokeStyle=c.hwe;ox.lineWidth=fat+rim;for(const w of see)ox.stroke(w.p);ox.fillStyle=ox.strokeStyle=c.hw;ox.lineWidth=fat;for(const w of see){ox.fill(w.p);ox.stroke(w.p)}}
if(z>5.5){const w=Math.max(1.4/z,.1);ox.lineCap="round";ox.strokeStyle=c.rail;ox.lineWidth=w;ox.stroke(rails);if(z>9){ox.lineCap="butt";ox.lineWidth=Math.max(5.5/z,.26);const g=Math.max(9/z,.42);ox.setLineDash([1.3/z,g]);ox.stroke(rails);ox.setLineDash([]);ox.lineCap="round"}}
snap={cx,cy,z,A,px,py,w,h};paint();if(field&&moved_)moved_()}
const full=()=>{clearTimeout(late);late=setTimeout(()=>requestAnimationFrame(base),0)};
let used=[];const free=b=>{if(tone!=null&&(b[0]<2||b[1]<2||b[2]>W-2||b[3]>H-2))return false;if(b[2]<0||b[0]>W||b[3]<0||b[1]>H||used.some(o=>o[0]<b[2]&&o[2]>b[0]&&o[1]<b[3]&&o[3]>b[1]))return false;used.push(b);return true};
const F="Figtree,sans-serif";
function label(t,x,y,f,c,pad=4,a=0,wet=0){ctx.font=f+" "+F;const w=ctx.measureText(t).width,h=parseInt(f.match(/(\d+)px/)[1]),ew=Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a)),eh=Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a));if(!free([x-ew/2-pad,y-eh/2-pad,x+ew/2+pad,y+eh/2+pad]))return;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.textAlign="center";ctx.textBaseline="middle";if(!wet){ctx.lineWidth=4;ctx.lineJoin="round";ctx.strokeStyle=c.halo;ctx.strokeText(t,0,0)}ctx.fillStyle=wet?c.wtxt:c.txt;ctx.fillText(t,0,0);ctx.restore()}
const SIGN=/^(I|US|SR|CR)-(\d+[A-Z]?)$/;
function sign(t,x,y,c){const[,k,n]=t.match(SIGN);ctx.font="800 12px "+F;const w=Math.max(24,ctx.measureText(n).width+14),h=20;if(!free([x-w/2-3,y-h/2-3,x+w/2+3,y+h/2+3]))return false;ctx.beginPath();if(k=="I"){ctx.moveTo(x-w/2,y-h/2+1);ctx.quadraticCurveTo(x-w/4,y-h/2-2.5,x,y-h/2+1);ctx.quadraticCurveTo(x+w/4,y-h/2-2.5,x+w/2,y-h/2+1);ctx.quadraticCurveTo(x+w/2+1,y+h*.3,x,y+h/2+2);ctx.quadraticCurveTo(x-w/2-1,y+h*.3,x-w/2,y-h/2+1)}else ctx.roundRect(x-w/2,y-h/2,w,h,k=="US"?[4,4,9,9]:10);ctx.closePath();const deep=k=="I";ctx.fillStyle=deep?"#4a2a86":"#fff";ctx.strokeStyle=deep?"#fff":"#2a1238";ctx.lineWidth=deep?2:1.6;ctx.lineJoin="round";ctx.stroke();ctx.fill();ctx.fillStyle=deep?"#fff":"#2a1238";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(n,x,y+.5);return true}
// browsing: nearby places share one bubble until there's room to show them apart
const NEAR=s=>s<5?46:s<12?38:32,SPLIT=26,stamps=new Map;
function gather(){level=Math.round(Math.log2(z)*2);const s=2**(level/2);if(s>=SPLIT){groups=field.map(p=>({x:p.x,y:p.y,a:[p]}));return}const r=NEAR(s)/s,g=new Map,key=(a,b)=>a*4096+b;for(const p of field){const k=key(Math.floor(p.x/r),Math.floor(p.y/r));(g.get(k)||g.set(k,[]).get(k)).push(p)}
const seen=new Set;groups=[];for(const p of field){if(seen.has(p))continue;const a=[],i=Math.floor(p.x/r),j=Math.floor(p.y/r);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(const o of g.get(key(i+u,j+v))||[])if(!seen.has(o)&&Math.hypot(o.x-p.x,o.y-p.y)<=r){seen.add(o);a.push(o)}
let x=0,y=0;const n={};a.forEach(o=>{x+=o.x;y+=o.y;const c=look(o).g;n[c]=(n[c]||0)+1});groups.push({x:x/a.length,y:y/a.length,a,n})}
// bubbles that would still touch become one
groups.sort((a,b)=>b.a.length-a.a.length);const keep=[];for(const q of groups){const o=keep.find(k=>Math.hypot(k.x-q.x,k.y-q.y)*s<(k.a.length>99?40:34));if(!o){keep.push(q);continue}o.a.push(...q.a);for(const c in q.n)o.n[c]=(o.n[c]||0)+q.n[c]}
groups=keep;groups.forEach(q=>{const[c,m]=Object.entries(q.n).sort((c,d)=>d[1]-c[1])[0];q.g=m>=q.a.length*.6?c:""})}
function stamp(o){const l=look(o),k=l.g+dpr+(l.dim?"-":"")+(l.on?"+":"");if(!stamps.has(k)){const c=document.createElement("canvas"),n=30;c.width=c.height=n*dpr;const x=c.getContext("2d");x.scale(dpr,dpr);x.beginPath();x.arc(15,15,12,0,7);x.fillStyle=l.c;x.fill();x.lineWidth=l.on?3.4:2.2;x.strokeStyle=l.on?"#ffc53d":"#fff";x.stroke();x.translate(15,15);x.scale(.6,.6);x.translate(-12,-12);x.lineCap=x.lineJoin="round";x.lineWidth=2.7;x.strokeStyle="#fff";x.stroke(new Path2D(l.i));stamps.set(k,c)}return stamps.get(k)}
function crowd(c){if(Math.round(Math.log2(z)*2)!=level)gather();const near=[];for(const g of groups){const[x,y]=pt(g.x,g.y);if(x<-30||y<-30||x>W+30||y>H+30)continue;if(g.a.length==1){const p=g.a[0];if(p.i==sel)continue;ctx.globalAlpha=look(p).dim?.5:1;ctx.drawImage(stamp(p),x-15,y-15,30,30);ctx.globalAlpha=1;near.push([p,x,y])}
else{const n=g.a.length,r=n>99?21:n>9?17:14;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle="#2a1238";ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle=g.g?look.c(g.g):"#8a6a9c";ctx.stroke();ctx.lineWidth=1.2;ctx.strokeStyle="#fff";ctx.beginPath();ctx.arc(x,y,r+2.2,0,7);ctx.stroke();ctx.fillStyle="#fff";ctx.font=`800 ${n>99?14:13}px ${F}`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(n>999?(n/1000).toFixed(1)+"k":n,x,y+.5);used.push([x-r-2,y-r-2,x+r+2,y+r+2])}}
return near}
function pin(x,y,t,col,ink,big){const r=big?17:14;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-r*.5,y-r*.8,x-r,y-r*1.1,x-r,y-r*1.8);ctx.arc(x,y-r*1.8,r,Math.PI,0);ctx.bezierCurveTo(x+r,y-r*1.1,x+r*.5,y-r*.8,x,y);ctx.closePath();ctx.fillStyle=col;ctx.strokeStyle="#fff";ctx.lineWidth=2.5;ctx.stroke();ctx.fill();ctx.fillStyle=ink;ctx.textAlign="center";ctx.textBaseline="middle";ctx.font=`800 ${big?17:15}px ${F}`;ctx.fillText(t,x,y-r*1.75)}
// routes: drop tiny wiggles, then round the corners
const tidy=new WeakMap,ease=P=>{let o=tidy.get(P);if(o)return o;const keep=new Set([0,P.length-1]),st=[[0,P.length-1]];while(st.length){const[a,b]=st.pop();let m=.11,k=0;const dx=P[b][0]-P[a][0],dy=P[b][1]-P[a][1],l=dx*dx+dy*dy;for(let i=a+1;i<b;i++){const u=l?Math.max(0,Math.min(1,((P[i][0]-P[a][0])*dx+(P[i][1]-P[a][1])*dy)/l)):0,d=Math.hypot(P[i][0]-P[a][0]-u*dx,P[i][1]-P[a][1]-u*dy);if(d>m){m=d;k=i}}if(k){keep.add(k);st.push([a,k],[k,b])}}o=P.filter((_,i)=>keep.has(i));tidy.set(P,o);return o};
const trace=P=>{const L=ease(P).map(p=>pt(p[0],p[1])),n=L.length;ctx.beginPath();L.forEach((q,i)=>{if(!i)return ctx.moveTo(q[0],q[1]);if(i==n-1)return ctx.lineTo(q[0],q[1]);const a=L[i-1],b=L[i+1],la=Math.hypot(a[0]-q[0],a[1]-q[1])||1,lb=Math.hypot(b[0]-q[0],b[1]-q[1])||1,r=Math.min(la/2,lb/2,z*.3+3);ctx.lineTo(q[0]+(a[0]-q[0])*r/la,q[1]+(a[1]-q[1])*r/la);ctx.quadraticCurveTo(q[0],q[1],q[0]+(b[0]-q[0])*r/lb,q[1]+(b[1]-q[1])*r/lb)})};
function paint(){raf=0;if(!W||!snap)return;const c=PAL[dark()?"d":"l"];ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=c.sea;ctx.fillRect(0,0,W,H);
const k=z/snap.z,o=pt(snap.cx,snap.cy);ctx.save();ctx.translate(o[0],o[1]);ctx.rotate(A-snap.A);ctx.scale(k,k);ctx.drawImage(off,-snap.w/2,-snap.h/2,snap.w,snap.h);ctx.restore();
used=[];ctx.lineCap=ctx.lineJoin="round";
legs.forEach((g,i)=>{const soft=hi!=null&&hi!=i;ctx.globalAlpha=soft?.35:1;for(const p of g.parts){const solid=p.by=="drive"||p.by=="bus"||p.by=="taxi";trace(p.path);ctx.setLineDash(solid?[]:p.by=="walk"?[1,8]:[10,7]);ctx.strokeStyle=c.case;ctx.lineWidth=solid?9:7;if(p.by!="walk")ctx.stroke();ctx.strokeStyle={bus:"#0b7a80",rail:"#7b3fb0",ferry:"#0b7a80"}[p.by]||c.route;ctx.lineWidth=5;ctx.stroke()}});ctx.setLineDash([]);ctx.globalAlpha=1;
const near=stops.map(s=>pt(s.x,s.y));near.forEach(p=>used.push([p[0]-18,p[1]-48,p[0]+18,p[1]+4]));
for(const d of dots){const[x,y]=pt(d.x,d.y);if(x<-9||y<-9||x>W+9||y>H+9)continue;ctx.beginPath();ctx.arc(x,y,z>13?7:z>5?5.5:4,0,7);ctx.fillStyle=d.c;ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=1.6;ctx.stroke()}
const lone=field?crowd(c):[];if(home){const p=pt(home.x,home.y);used.push([p[0]-16,p[1]-46,p[0]+16,p[1]+4]);pin(p[0],p[1],"H","#2a1238","#fff")}
stops.map((s,i)=>[s,i]).reverse().forEach(([s,i])=>pin(near[i][0],near[i][1],s.num||i+1,sel==s.i?"#ffc53d":c.route,sel==s.i||dark()?"#2a1238":"#fff",sel==s.i));
if(sel&&!stops.some(s=>s.i==sel)){const s=db.byId.get(sel);if(s){const p=pt(s.x,s.y);pin(p[0],p[1],field?"":"+","#ffc53d","#2a1238",1);if(field){ctx.save();ctx.translate(p[0],p[1]-30);ctx.scale(.8,.8);ctx.translate(-12,-12);ctx.lineWidth=2.6;ctx.strokeStyle="#2a1238";ctx.stroke(new Path2D(look(s).i));ctx.restore();label(s.n,p[0],p[1]+13,"700 14px",c,2)}}}
if(step){const p=pt(step.at[0],step.at[1]);ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(step.h+A+Math.PI/2);ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(12,13);ctx.lineTo(0,6);ctx.lineTo(-12,13);ctx.closePath();ctx.fillStyle="#ffc53d";ctx.strokeStyle="#2a1238";ctx.lineWidth=3;ctx.lineJoin="round";ctx.stroke();ctx.fill();ctx.restore();used.push([p[0]-18,p[1]-18,p[0]+18,p[1]+18])}
stops.forEach((s,i)=>{if(z>7&&!quiet)label(s.n.length>28?s.n.slice(0,27)+"…":s.n,near[i][0],near[i][1]+14,"700 14px",c,2)});
if(z<11)TOWN.forEach(l=>label(l[0],...pt(l[1],l[2]),`800 ${z<2?14:18}px`,c));
WATER.forEach(l=>{if(z>l[3]&&z<16)label(l[0],...pt(l[1],l[2]),`italic 600 ${z<2?13:16}px`,c,4,0,1)});
if(z>5&&z<34)HOOD.forEach(l=>label(l[0],...pt(l[1],l[2]),"800 15px",c));
if(z>11){lone.forEach(([p,x,y])=>used.push([x-13,y-13,x+13,y+13]));for(const[p,x,y]of lone)if(z>24||p.q>3||z>17&&p.q>2)label(p.n.length>30?p.n.slice(0,29)+"…":p.n,x,y+22,"600 13px",c,1)}
if(z>9)dots.forEach(d=>{if(z>22||d.q>3&&z>13){const p=pt(d.x,d.y);label(d.n,p[0],p[1]+15,"600 13px",c,1)}});
if(z>12){const at={};ctx.font=`600 13px ${F}`;for(const s of street){if(s[1]*z<34)break;const p=pt(s[2],s[3]);if(p[0]<0||p[1]<0||p[0]>W||p[1]>H)continue;if(!SIGN.test(s[0])&&ctx.measureText(s[0]).width>s[1]*z*1.5)continue;const l=at[s[0]]||(at[s[0]]=[]);if(l.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<230))continue;if(SIGN.test(s[0])){if(sign(s[0],p[0],p[1],c))l.push(p);continue}let a=s[4]+A;while(a>Math.PI/2)a-=Math.PI;while(a<-Math.PI/2)a+=Math.PI;l.push(p);label(s[0],p[0],p[1],"600 13px",c,3,a)}}
else if(z>1.4)src.routes.forEach(r=>SIGN.test(r[0])?sign(r[0],...pt(r[1],r[2]),c):label(r[0],...pt(r[1],r[2]),"700 13px",c,8))}
const req=()=>{raf||(raf=requestAnimationFrame(paint));const s=snap;if(!s)return;const r=z/s.z,o=pt(s.cx,s.cy),out=Math.abs(o[0]-W/2)>s.px*.85||Math.abs(o[1]-H/2)>s.py*.85;clearTimeout(late);late=setTimeout(()=>requestAnimationFrame(base),out||r>1.6||r<.75?45:130)};
const clamp=()=>{z=Math.max(.8,Math.min(60,z));cx=Math.max(230,Math.min(640,cx));cy=Math.max(210,Math.min(770,cy))};
const zoom=(f,x=W/2,y=H/2)=>{const u=inv(x,y);z*=f;clamp();const v=inv(x,y);cx+=u[0]-v[0];cy+=u[1]-v[1];clamp();req()};
const size=()=>{const r=cv.getBoundingClientRect();if(!r.width||!r.height)return;const first=!W;W=r.width;H=r.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;if(first&&pending)pending();base()};
let pending=null;const P=new Map();let moved=0,pd=0;const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const pan=(dx,dy)=>{const u=inv(0,0),v=inv(dx,dy);cx-=v[0]-u[0];cy-=v[1]-u[1];clamp();req()};
cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,pos(e));if(P.size==1)moved=0;pd=0});
cv.addEventListener("pointermove",e=>{if(!P.has(e.pointerId))return;const a=P.get(e.pointerId),b=pos(e);if(P.size==1){pan(b[0]-a[0],b[1]-a[1]);moved+=Math.hypot(b[0]-a[0],b[1]-a[1])}P.set(e.pointerId,b);if(P.size==2){moved=99;const[p,s]=[...P.values()],d=Math.hypot(p[0]-s[0],p[1]-s[1]);if(pd)zoom(d/pd,(p[0]+s[0])/2,(p[1]+s[1])/2);pd=d}});
const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);pd=0;if(e.type=="pointerup"&&moved<7&&!P.size){const[x,y]=pos(e);let b=[24];stops.forEach(s=>{const p=pt(s.x,s.y),d=Math.hypot(p[0]-x,p[1]-24-y);if(d<b[0])b=[d,s.i]});if(field){let u=[26];for(const g of groups){const p=pt(g.x,g.y),d=Math.hypot(p[0]-x,p[1]-y);if(d<u[0])u=[d,g]}if(u[1]){if(u[1].a.length>1)return fit(u[1].a.map(o=>[o.x,o.y]),60,Math.max(z*1.9,8)),0;b=[0,u[1].a[0].i]}}
if(!b[1])dots.forEach(s=>{const p=pt(s.x,s.y),d=Math.hypot(p[0]-x,p[1]-y);if(d<b[0])b=[d,s.i]});onPick(b[1]||null)}};
cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
cv.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0022),...pos(e))},{passive:false});
cv.addEventListener("keydown",e=>{const k={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(k){e.preventDefault();pan(...k)}else if(e.key=="+"||e.key=="=")zoom(1.4);else if(e.key=="-")zoom(1/1.4)});
new ResizeObserver(size).observe(cv);new MutationObserver(full).observe(document.documentElement,{attributes:true});matchMedia("(prefers-color-scheme:dark)").addEventListener("change",()=>setTimeout(full,50));document.fonts&&document.fonts.ready.then(()=>raf||paint());
const when=f=>{const r=cv.getBoundingClientRect();if(r.width&&(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1))size();if(W)f();else pending=f};
const fit=(ps,pad=50,max=20)=>when(()=>{if(!ps.length)return;A=0;let a=1e9,b=1e9,c=-1e9,d=-1e9;ps.forEach(p=>{a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])});const phone=field&&W<700,t=phone?140:26,u=phone?50:0;if(phone)pad=26;z=Math.min((W-pad*2-(phone?0:48))/Math.max(c-a,1),(H-pad*2-t-u)/Math.max(d-b,1),max);clamp();cx=(a+c)/2+(phone?0:24/z);cy=(b+d)/2-(t-u)/2/z;req()});
// small route sketch for tour cards
function mini(cv,ps){const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;const r=Math.min(2,devicePixelRatio||1);cv.width=w*r;cv.height=h*r;const x=cv.getContext("2d"),c=PAL[dark()?"d":"l"];let a=1e9,b=1e9,d=-1e9,e=-1e9;ps.forEach(p=>{a=Math.min(a,p.x);d=Math.max(d,p.x);b=Math.min(b,p.y);e=Math.max(e,p.y)});
const k=Math.min((w-70)/Math.max(d-a,6),(h-50)/Math.max(e-b,6),9),X=(a+d)/2,Y=(b+e)/2;x.fillStyle=c.sea;x.fillRect(0,0,cv.width,cv.height);x.setTransform(k*r,0,0,k*r,(w/2-X*k)*r,(h/2-Y*k)*r);
for(const n of["w0","w1","w2","w3","land","h0","h1","urb","park","sand"]){x.fillStyle=n[0]=="w"?c.w[n[1]]:c[n];if(coarse[n])x.fill(coarse[n],"evenodd")}
x.lineCap=x.lineJoin="round";if(k>2){x.strokeStyle=c.road;x.lineWidth=1/k;x.stroke(major[2]);if(k>5)x.stroke(major[1])}x.strokeStyle=c.hw;x.lineWidth=2/k;x.stroke(major[3]);
x.beginPath();ps.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.strokeStyle=c.route;x.lineWidth=3/k;x.setLineDash([.1/k,6/k]);x.stroke();x.setLineDash([]);
ps.forEach((p,i)=>{x.beginPath();x.arc(p.x,p.y,(i?5:7)/k,0,7);x.fillStyle=i?c.route:"#ffc53d";x.strokeStyle="#fff";x.lineWidth=3/k;x.stroke();x.fill()})}
// a picture of any part of the map, drawn off screen
const loaded=async k=>{for(let i=0;i<200;i++){const t=tiles.get(k);if(t)return;if(t===null)need(k);await new Promise(r=>setTimeout(r,50))}};
async function shot(o){const{w,h,s,pts,max=20}=o,[t,r,b,l]=o.pad;let a=1e9,e=1e9,c=-1e9,d=-1e9;pts.forEach(p=>{a=Math.min(a,p[0]);c=Math.max(c,p[0]);e=Math.min(e,p[1]);d=Math.max(d,p[1])});const Z=Math.max(.8,Math.min((w-l-r)/Math.max(c-a,.5),(h-t-b)/Math.max(d-e,.5),max)),X=(a+c)/2+(r-l)/2/Z,Y=(e+d)/2+(b-t)/2/Z;
if(Z>=3.4){const R=Math.hypot(w,h)/2/Z;await Promise.all([...tiles.keys()].filter(k=>{const[i,j]=k.split("_").map(Number);return!(i*64>X+R||i*64+64<X-R||j*64>Y+R||j*64+64<Y-R)}).map(loaded))}
const old=[ctx,W,H,dpr,cx,cy,z,A,stops,home,legs,hi,step,dots,field,sel,PADDING],n=document.createElement("canvas");n.width=Math.round(w*s);n.height=Math.round(h*s);let pr;
try{ctx=n.getContext("2d");W=w;H=h;dpr=s;cx=X;cy=Y;z=Z;A=0;stops=o.stops||[];home=o.home||null;legs=o.legs||[];hi=step=field=sel=null;dots=[];PADDING=0;tone=!!o.night;quiet=o.quiet||0;base();pr=(x,y)=>[w/2+(x-X)*Z,h/2+(y-Y)*Z]}
finally{[ctx,W,H,dpr,cx,cy,z,A,stops,home,legs,hi,step,dots,field,sel,PADDING]=old;tone=null;quiet=0;snap=null;full()}
return{canvas:n,pt:pr}}
return{mini,shot,browse(l,f){field=l;moved_=f;level=1e9;sel=null;req()},fit(ps,m,pad){fit(ps.map(o=>[o.x,o.y]),pad||44,m)},get cam(){return[cx,cy,z]},set cam(c){when(()=>{A=0;[cx,cy,z]=c;clamp();req()})},
sees(o){const p=pt(o.x,o.y);return p[0]>=0&&p[1]>=0&&p[0]<=W&&p[1]<=H},set(s,h,l){stops=s;home=h;legs=l;hi=null;step=null;req()},dots(d){dots=d;req()},select(i){sel=i;req()},
fitDay(){hi=null;step=null;if(!home)return;const P=stops.map(s=>[s.x,s.y]),h=[home.x,home.y],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),wide=Math.max(8,...P.map(p=>far(p,P[0])));if(!P.length||Math.min(...P.map(p=>far(p,h)))<wide*.6)P.push(h);fit(P)},
fitLeg(i){hi=i;step=null;fit(legs[i].parts.flatMap(p=>p.path),44,26)},
follow(i,s,turn){when(()=>{hi=i;step=s;cx=s.at[0];cy=s.at[1];z=Math.max(24,Math.min(z,34));A=turn?-s.h-Math.PI/2:0;clamp();req()})},
go(o,q=18){when(()=>{A=0;z=Math.max(z,q);cx=o.x;cy=o.y+(field&&W<700?50/z:0);clamp();req()})},zoom,north(){A=0;req()},get angle(){return A}}}
