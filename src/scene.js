const PAL={
l:{count:"#7a2f9c",light:["rgba(120,50,150,.035)","rgba(98,42,132,.52)","rgba(94,38,128,.92)"],sea:"#8fbfcd",w:["#9dc8d4","#abd1db","#b9dae2","#c6e1e7"],coast:"#fffdf8",land:"#f8f5ee",h0:"#f3efe5",h1:"#eeeadf",h2:"#e8e3d6",urb:"#efedf1",park:"#d5e2ca",pool:"#b9dae2",sand:"#f3ead2",bld:"#d9dae4",shade:"#c6c8d4",road:"#ffffff",edge:"#dcd9e0",lot:"#fbf9f9",dirt:"#eee4d0",dedge:"#d9ccb4",trail:"#b5a48b",hw:"#f6e6bd",hwe:"#d8c698",rail:"#b9b1bf",wall:"#c3c5d2",open:"#eedfdf",owall:"#cdb3b3",marsh:"#cfdcc1",reed:"#aab795",fair:"#c2d6b1",bunk:"#f3ead2",deck:"#d3c6ca",under:"rgba(20,70,95,.18)",pier:"#fffdf8",pierE:"#c4b3ae",mark:"#b9adbf",pad:"#ffffff",padE:"#a795b3",mule:"#c08fa6",central:"#8c9dc0",airport:"#86ab99",ferry:"#ffffff",txt:"#2a1c38",soft:"#5f586e",wtxt:"#ffffff",wh:"rgba(60,105,122,.6)",halo:"#fffcf6",route:"#cf1d68",case:"#ffffff"},
d:{count:"#ffcf8f",light:["rgba(255,150,90,.04)","rgba(255,212,148,.52)","rgba(255,226,176,.95)"],sea:"#122a3d",w:["#163347","#1b3d52","#22495f","#2a566d"],coast:"#3b6478",land:"#262033",h0:"#2c253a",h1:"#332b43",h2:"#3b324d",urb:"#2e273d",park:"#2b3636",pool:"#2a566d",sand:"#3f383a",bld:"#41374f",shade:"#1b1626",road:"#62587a",edge:"#211b2d",lot:"#554c6b",dirt:"#4f474e",dedge:"#2a2230",trail:"#7f7068",hw:"#8a7857",hwe:"#40372a",rail:"#857a96",wall:"#51465f",open:"#574452",owall:"#7d6474",marsh:"#303f37",reed:"#5f7353",fair:"#3c5243",bunk:"#5f5344",deck:"#7d7192",under:"rgba(4,10,18,.45)",pier:"#6f6484",pierE:"#261f34",mark:"#9d92b0",pad:"#332b43",padE:"#b3a5c6",mule:"#b27c96",central:"#7c8bb5",airport:"#6d9583",ferry:"#9ccbd9",txt:"#f4eaf9",soft:"#c5b7d2",wtxt:"#a8cfdb",wh:"rgba(10,28,42,.7)",halo:"#1d1728",route:"#ff6ea6",case:"#1a1424"}};
// land, water, roads and buildings. Runs in a worker so moving the map stays smooth
function Scene(src,ask){
const ROUND={w0:.6,w1:.6,w2:.6,w3:.5,land:.4,h0:.9,h1:.9,h2:.9,urb:.3,park:.3,sand:.35,bld:0,dock:0,ln:.12,pool:.12,road:.22,dirt:.22,lot:.3,open:0,marsh:1.2,fair:.5,bunk:.2};
function shape(rings,q,r){const p=new Path2D;for(const g of rings){const n=g.length/2,X=new Float32Array(n),Y=new Float32Array(n);let x=0,y=0;for(let i=0;i<n;i++){x+=g[2*i];y+=g[2*i+1];X[i]=x/q;Y[i]=y/q}
for(let i=0;i<=n;i++){const k=i%n,a=(k+n-1)%n,b=(k+1)%n,la=Math.hypot(X[a]-X[k],Y[a]-Y[k])||1,lb=Math.hypot(X[b]-X[k],Y[b]-Y[k])||1,ta=Math.min(.5,r/la),tb=Math.min(.5,r/lb),ex=X[k]+(X[b]-X[k])*tb,ey=Y[k]+(Y[b]-Y[k])*tb;if(!i){p.moveTo(ex,ey);continue}p.lineTo(X[k]+(X[a]-X[k])*ta,Y[k]+(Y[a]-Y[k])*ta);p.quadraticCurveTo(X[k],Y[k],ex,ey)}p.closePath()}return p}
const D=src.detail,runs=(L,q,skip=0)=>L.map(g=>{const p=new Path2D,b=[1e9,1e9,-1e9,-1e9];let x=0,y=0;for(let i=skip;i<g.length;i+=2){x+=g[i];y+=g[i+1];const u=x/q,v=y/q;i>skip?p.lineTo(u,v):p.moveTo(u,v);b[0]=Math.min(b[0],u);b[1]=Math.min(b[1],v);b[2]=Math.max(b[2],u);b[3]=Math.max(b[3],v)}return{p,b,w:g[0]/64}}),
spans=runs(D.bridge,64,1),piers=runs(D.pier,64),boat=runs([D.ferry],64)[0].p,metro=Object.entries(D.metro).map(([k,L])=>[k,runs(L.map(l=>l[2]),32)]),marsh=D.marsh.map(l=>shape(l,64,1.2)),course=shape(D.course,64,1),fair=shape(D.fair,64,.5),bunk=shape(D.bunk,64,.2),reeds=new Path2D,strips=new Path2D,pads=new Path2D,aitch=new Path2D;
{let x=0,y=0;for(let i=0;i<D.reed.length;i+=2){x+=D.reed[i];y+=D.reed[i+1];const u=x/16,v=y/16;reeds.moveTo(u-.2,v-.2);reeds.lineTo(u-.05,v);reeds.moveTo(u,v-.32);reeds.lineTo(u,v);reeds.moveTo(u+.2,v-.2);reeds.lineTo(u+.05,v)}
D.strip.forEach(s=>{strips.moveTo(s[0],s[1]);strips.lineTo(s[2],s[3])});for(let i=0;i<D.pad.length;i+=2){const u=D.pad[i]/32,v=D.pad[i+1]/32;pads.moveTo(u+.32,v);pads.arc(u,v,.32,0,7);aitch.moveTo(u-.11,v-.15);aitch.lineTo(u-.11,v+.15);aitch.moveTo(u+.11,v-.15);aitch.lineTo(u+.11,v+.15);aitch.moveTo(u-.11,v);aitch.lineTo(u+.11,v)}}
const build=(o,q)=>{const r={};for(const k in o)if(o[k].length)r[k]=shape(o[k],q,ROUND[k]);return r};
const lineOf=L=>{const p=new Path2D;L.forEach(g=>{let x=0,y=0;for(let i=0;i<g.length;i+=2){x+=g[i];y+=g[i+1];i?p.lineTo(x/32,y/32):p.moveTo(x/32,y/32)}});return p},rails=lineOf(src.coarse.rails),trails=lineOf(src.coarse.trails);
const{rails:_r,trails:_t,...land}=src.coarse,coarse=build(land,16),tiles=new Map(src.tiles.map(t=>[t.join("_"),null]));
// highways: smooth ribbons, one shape for the whole state
const ways=src.hw.map(g=>{const n=g.length/3,X=new Float32Array(n),Y=new Float32Array(n),V=new Float32Array(n),p=new Path2D;let x=0,y=0,v=0,b=[1e9,1e9,-1e9,-1e9];for(let i=0;i<n;i++){x+=g[3*i];y+=g[3*i+1];v+=g[3*i+2];X[i]=x/128;Y[i]=y/128;V[i]=v/256;b=[Math.min(b[0],X[i]),Math.min(b[1],Y[i]),Math.max(b[2],X[i]),Math.max(b[3],Y[i])]}
const L=[],M=[];for(let i=0;i<n;i++){const a=Math.max(0,i-1),c=Math.min(n-1,i+1),d=Math.hypot(X[c]-X[a],Y[c]-Y[a])||1,u=-(Y[c]-Y[a])/d*V[i],w=(X[c]-X[a])/d*V[i];L.push([X[i]+u,Y[i]+w]);M.push([X[i]-u,Y[i]-w])}
const side=(a,go)=>{go?p.lineTo(a[0][0],a[0][1]):p.moveTo(a[0][0],a[0][1]);for(let i=1;i<n-1;i++)p.quadraticCurveTo(a[i][0],a[i][1],(a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2);p.lineTo(a[n-1][0],a[n-1][1])};side(L);side(M.reverse(),1);p.closePath();return{p,b}});
const major=[new Path2D,new Path2D,new Path2D,new Path2D];
src.net.edges.forEach(e=>{if(e[2]>3)return;const g=e[4],p=major[e[2]];let x=0,y=0;for(let i=0;i<g.length;i+=2){x+=g[i];y+=g[i+1];i?p.lineTo(x/64,y/64):p.moveTo(x/64,y/64)}});
const mix=(a,b,k)=>"rgb("+[1,3,5].map(i=>{const n=c=>parseInt(c.slice(i,i+2),16);return Math.round(n(a)+(n(b)-n(a))*k)})+")";
function*plan(off,{cx,cy,z,A,W,H,dpr,night,pad,xy}){const ox=off.getContext("2d"),c=PAL[night?"d":"l"],px=W*pad,py=H*pad,w=W+2*px,h=H+2*py;off.width=w*dpr;off.height=h*dpr;ox.fillStyle=c.sea;ox.fillRect(0,0,off.width,off.height);
const s=z*dpr,co=Math.cos(A)*s,si=Math.sin(A)*s;ox.setTransform(co,si,-si,co,(w/2)*dpr-cx*co+cy*si,(h/2)*dpr-cx*si-cy*co);
const R=Math.hypot(w,h)/2/z,fine=z>=3.4,sets=[];let gap=!fine;if(fine)for(const k of tiles.keys()){const[a,b]=k.split("_").map(Number);if(a*64>cx+R||a*64+64<cx-R||b*64>cy+R||b*64+64<cy-R)continue;const t=tiles.get(k);if(t)sets.push(t);else{if(t===null){tiles.set(k,0);ask(k)}gap=true}}
const put=function*(L,ks){for(const k of ks){yield;ox.fillStyle=k[0]=="w"?c.w[k[1]]:c[k];for(const t of L)if(t[k])ox.fill(t[k],"evenodd")}};
const line=function*(L,k,col,px){yield;ox.strokeStyle=col;ox.lineWidth=px/z;for(const t of L)if(t[k])ox.stroke(t[k])};
const ground=function*(L){yield*put(L,["w0","w1","w2","w3"]);yield*line(L,"land",c.coast,z<5?2:3);yield*put(L,["land"]);if(z>1.5&&cx+R>300&&cx-R<470&&cy+R>445&&cy-R<690)for(const t of L)if(t.land){ox.save();ox.clip(t.land,"evenodd");yield;marsh.forEach((l,i)=>{ox.fillStyle=mix(c.land,c.marsh,(i+1)/marsh.length*.8);ox.fill(l,"evenodd")});ox.restore()}yield*put(L,["h0","h1","h2"]);if(cx+R>450&&cx-R<510&&cy+R>315&&cy-R<380){ox.fillStyle=c.park;for(const t of L)if(t.land){ox.save();ox.clip(t.land,"evenodd");ox.fill(course);ox.restore()}}yield*put(L,["urb","park","sand"])};
ox.lineCap=ox.lineJoin="round";
if(gap){yield*ground([coarse]);const far=z<1.6?[2]:z<3?[1,2]:[0,1,2],wide=k=>Math.max([.8,1.2,1.8][k]/z,[.16,.36,.6][k]);
if(z>1.6)for(const k of far){ox.strokeStyle=c.edge;ox.lineWidth=wide(k)+1.2/z;ox.stroke(major[k]);yield}
for(const k of far){ox.strokeStyle=c.road;ox.lineWidth=wide(k);ox.stroke(major[k]);yield}
}
if(sets.length){yield*ground(sets);
const inn=l=>l.filter(o=>o.b[0]<cx+R&&o.b[2]>cx-R&&o.b[1]<cy+R&&o.b[3]>cy-R),wet=cx+R>300&&cx-R<470&&cy+R>445&&cy-R<690;
yield;if(wet&&z>8){ox.strokeStyle=c.reed;ox.lineWidth=Math.max(1/z,.05);ox.stroke(reeds)}
if(z>5){ox.fillStyle=c.fair;ox.fill(fair);ox.fillStyle=c.bunk;ox.fill(bunk)}
yield;if(z>8){const L=inn(piers),a=Math.max(1.6/z,.1);ox.strokeStyle=c.pierE;ox.lineWidth=a+1.6/z;for(const o of L)ox.stroke(o.p);ox.strokeStyle=c.pier;ox.lineWidth=a;for(const o of L)ox.stroke(o.p)}
yield;if(z>5){const L=inn(spans),e=(z>14?4:z>9?3:2.2)/z,u=co/(z*dpr),v=si/(z*dpr),q=z>14?3:z>9?1.8:1.1;ox.lineCap="butt";ox.save();ox.translate(q*(u+v)/z,q*(u-v)/z);ox.strokeStyle=c.under;for(const o of L){ox.lineWidth=o.w+e;ox.stroke(o.p)}ox.restore();ox.strokeStyle=c.deck;for(const o of L){ox.lineWidth=o.w+e;ox.stroke(o.p)}ox.lineCap="round"}
// trails are dotted, dirt roads are tan, paved roads are white and go on top
yield;if(z>8){ox.lineCap="round";ox.strokeStyle=c.trail;ox.lineWidth=Math.max(1.5/z,.05);const g=Math.max(4.5/z,.13);ox.setLineDash([g*.55,g]);ox.stroke(trails);ox.setLineDash([])}
if(z>6)yield*line(sets,"dirt",c.dedge,z>18?2:1.2);yield*put(sets,["dirt"]);if(z>7)yield*line(sets,"road",c.edge,z>18?2.4:1.6);yield*put(sets,["road","lot"]);
yield;if(z>13){ox.save();const q=[1.6,2.2],a=co/(z*dpr),b=si/(z*dpr);ox.translate((q[0]*a+q[1]*b)/z,(q[1]*a-q[0]*b)/z);ox.fillStyle=c.shade;for(const t of sets)if(t.bld)ox.fill(t.bld,"evenodd");ox.restore()}
if(z>8)for(const t of sets)if(t.dock){ox.fillStyle=c.coast;ox.fill(t.dock)}
if(z>4.6)yield*put(sets,["bld"]);if(z>7)yield*put(sets,["open"]);if(z>13){yield*line(sets,"bld",c.wall,1);yield*line(sets,"open",c.owall,1.2)}ox.fillStyle=c.pool;for(const t of sets)if(t.pool)ox.fill(t.pool,"evenodd");
if(z>6){ox.lineCap="butt";ox.strokeStyle=c.mark;ox.lineWidth=Math.max(1.2/z,.1);ox.setLineDash([1.1,.8]);ox.stroke(strips);ox.setLineDash([]);ox.lineCap="round"}
yield;if(z>14){ox.fillStyle=c.pad;ox.fill(pads);ox.strokeStyle=c.padE;ox.lineWidth=.055;ox.stroke(pads);ox.stroke(aitch)}}
yield;{const see=ways.filter(w=>w.b[0]<cx+R&&w.b[2]>cx-R&&w.b[1]<cy+R&&w.b[3]>cy-R),fat=Math.max((z<2?.2:z<4?.4:z<7?.5:.1)/z,z<24?.08:0),rim=(z>14?2:z<4?1.1:1.5)/z;ox.lineJoin="round";ox.strokeStyle=c.hwe;ox.lineWidth=fat+rim;for(const w of see)ox.stroke(w.p);yield;ox.fillStyle=ox.strokeStyle=c.hw;ox.lineWidth=fat;for(const w of see){ox.fill(w.p);ox.stroke(w.p)}}
yield;if(z>5.5){const w=Math.max(1.4/z,.1);ox.lineCap="round";ox.strokeStyle=c.rail;ox.lineWidth=w;ox.stroke(rails);if(z>9){ox.lineCap="butt";ox.lineWidth=Math.max(5.5/z,.26);const g=Math.max(9/z,.42);ox.setLineDash([1.3/z,g]);ox.stroke(rails);ox.setLineDash([]);ox.lineCap="round"}}
yield;if(z>4){const w=Math.max(z<8?2.2/z:3/z,.13);for(const[k,L]of metro){ox.strokeStyle=c.halo;ox.lineWidth=w+1.8/z;for(const o of L)ox.stroke(o.p);ox.strokeStyle=c[k];ox.lineWidth=w;for(const o of L)ox.stroke(o.p)}
ox.strokeStyle=c.ferry;ox.lineWidth=2.2/z;ox.setLineDash([.1/z,6/z]);ox.stroke(boat);ox.setLineDash([])}
if(z>8)for(const[,x,y,k]of D.stop){ox.beginPath();ox.arc(x,y,(z>14?5:3.6)/z,0,7);ox.fillStyle=c.case;ox.strokeStyle=c[k]||c.rail;ox.lineWidth=(z>14?2.8:2.2)/z;ox.fill();ox.stroke()}
yield;if(xy)lights(ox,xy,c,{cx,cy,z,A,w,h,dpr,night});
return{cx,cy,z,A,px,py,w,h}}
// one small light per place, so busy streets glow
function lights(ox,xy,c,{cx,cy,z,A,w,h,dpr,night}){const r=(z<1.5?.95:z<3?1.25:z<8?1.7:2.6)*(xy.length<1200?1.7:xy.length<2400?1.35:1),R=r*4+1,n=Math.ceil(2*R*dpr),v=typeof OffscreenCanvas=="function"?new OffscreenCanvas(n,n):Object.assign(document.createElement("canvas"),{width:n,height:n}),g=v.getContext("2d"),dot=(e,f)=>{g.fillStyle=f;g.beginPath();g.arc(n/2,n/2,e*dpr,0,7);g.fill()};dot(r*4,c.light[0]);dot(r,c.light[z>8||xy.length<1200?2:1]);
ox.save();ox.setTransform(1,0,0,1,0,0);if(night)ox.globalCompositeOperation="lighter";const u=Math.cos(A)*z,q=Math.sin(A)*z;for(let i=0;i<xy.length;i+=2){const a=xy[i]-cx,b=xy[i+1]-cy,x=(a*u-b*q+w/2)*dpr,y=(a*q+b*u+h/2)*dpr;if(x>-n&&y>-n&&x<w*dpr+n&&y<h*dpr+n)ox.drawImage(v,x-n/2,y-n/2)}ox.restore()}
return{plan,coarse,major,tiles,add(k,o){tiles.set(k,o?build(o,64):null)}}}
