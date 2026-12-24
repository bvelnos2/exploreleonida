const LINES={
mule:["Mule City Line","Metromover",[["Crosstown",491.8,480.7],["Vice City Arts Center",494.5,488.1],["Courthouse",492.4,500.5],["Vice Civic Center",486.1,509.1],["Downtown",495.7,511.9],["Catalan Blvd",499.4,519.4],["Downtown South",485.3,524.4],["Tequesta North",486.3,537.3],["Tequesta",483.7,550.2],["Peacock Bay",472.4,558.7]]],
central:["Central Line","Metro",[["Fleeca Field",464.2,474.9],["Vice City Central",464.2,519.5],["Vice Civic Center",486.1,509.1]]],
airport:["Mule Airport Line","Metromover",[["Vice City Central",463.4,521.1],["Airport Village",443,507.3],["Airport Terminal",445.1,536.2]]],
amloco:["Amloco Railway","Train",[["Vice City Central",464.9,519],["Port Gellhorn",305.9,399.5],["Ambrosia",440.6,395.9],["Draper Island",283.7,360],["Waning Sands",511.2,389.4],["Millport",488.7,318.1],["Grayson",340.5,300.3],["Capri",308.1,496.1],["Mariana County",375.4,571.1]]]};
const FERRY=[["Waxman Island",532.9,511.6],["Dalton Island",569.1,540.8]];
function Nav(net,stops,marks){
const q=net.q,U=32,E=net.edges,NN=net.nodes,nE=E.length,V=[7,12,15,27,5],inc=Array.from({length:NN.length/2},()=>[]),pts=[],len=[],brg=[];
const ang=(p,r)=>{let a=r?p[p.length-1]:p[0],i=1,b;do{b=r?p[p.length-1-i]:p[i];i++}while(i<p.length&&Math.hypot(b[0]-a[0],b[1]-a[1])<.7);return Math.atan2(b[1]-a[1],b[0]-a[0])};
E.forEach((e,i)=>{const g=e[4],p=[];let x=0,y=0,l=0;for(let j=0;j<g.length;j+=2){x+=g[j];y+=g[j+1];p.push([x/q,y/q]);if(j)l+=Math.hypot(g[j],g[j+1])}pts.push(p);len.push(l/q*U);brg.push([ang(p,0),ang(p,1)]);inc[e[0]].push(2*i);inc[e[1]].push(2*i+1)});
const comp=new Int32Array(inc.length).fill(-1);let main=0;{let best=0,c=0;for(let s=0;s<inc.length;s++){if(comp[s]>=0)continue;const st=[s];comp[s]=c;let n=0;while(st.length){const u=st.pop();n++;for(const h of inc[u]){const e=E[h>>1],v=h&1?e[0]:e[1];if(comp[v]<0)comp[v]=c,st.push(v)}}if(n>best)best=n,main=c;c++}}
const C=4,grid=new Map();pts.forEach((p,i)=>{if(comp[E[i][0]]!=main)return;for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j];for(let x=Math.floor(Math.min(a[0],b[0])/C);x<=Math.floor(Math.max(a[0],b[0])/C);x++)for(let y=Math.floor(Math.min(a[1],b[1])/C);y<=Math.floor(Math.max(a[1],b[1])/C);y++){const k=x*1000+y;grid.has(k)||grid.set(k,[]);grid.get(k).push([i,j])}}});
function snap(x,y){const gx=Math.floor(x/C),gy=Math.floor(y/C),L=new Map();let w0=1e9;for(let r=0;r<14&&(r-1)*C<=w0+1.5;r++)for(let a=gx-r;a<=gx+r;a++)for(let c=gy-r;c<=gy+r;c++){if(Math.max(Math.abs(a-gx),Math.abs(c-gy))!=r)continue;for(const[i,j]of grid.get(a*1000+c)||[]){if(E[i][2]==3)continue;const p=pts[i][j-1],s=pts[i][j],dx=s[0]-p[0],dy=s[1]-p[1],l=dx*dx+dy*dy||1e-9,u=Math.max(0,Math.min(1,((x-p[0])*dx+(y-p[1])*dy)/l)),X=p[0]+u*dx,Y=p[1]+u*dy,d=Math.hypot(x-X,y-Y),w=d+(E[i][2]==4?7:E[i][2]?0:1.1);if(!L.has(i)||w<L.get(i).w)L.set(i,{w,d,i,j,p:[X,Y]});if(w<w0)w0=w}}
return[...L.values()].sort((a,b)=>a.w-b.w).filter(b=>b.w<w0+3).slice(0,5).map(b=>{let s=0;const p=pts[b.i];for(let j=1;j<b.j;j++)s+=Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]);b.s=(s+Math.hypot(b.p[0]-p[b.j-1][0],b.p[1]-p[b.j-1][1]))*U;return b})}
const sns=o=>o._n||(o._n=snap(o.x,o.y)),sn=o=>sns(o)[0]||{d:99};
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<=-Math.PI)a+=2*Math.PI;return a};
const defl=(h,g)=>wrap(brg[g>>1][g&1]-(brg[h>>1][h&1?0:1]+Math.PI));
const endOf=h=>h&1?E[h>>1][0]:E[h>>1][1];
function search(A,B,walk){const D=new Float64Array(2*nE).fill(1e18),pr=new Int32Array(2*nE).fill(-1),v=i=>walk?(E[i][2]==3?.4:2.7):V[E[i][2]],h=[];
const push=x=>{h.push(x);let i=h.length-1;while(i){const p=i-1>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;for(let i=0;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[i][0]<=h[c][0])break;[h[c],h[i]]=[h[i],h[c]];i=c}}return t};
if(A.i==B.i)return{hs:[A.s<=B.s?2*A.i:2*A.i+1],m:Math.abs(A.s-B.s),s:Math.abs(A.s-B.s)/v(A.i)};
D[2*A.i]=(len[A.i]-A.s)/v(A.i);D[2*A.i+1]=A.s/v(A.i);push([D[2*A.i],2*A.i]);push([D[2*A.i+1],2*A.i+1]);let best=1e18,bh=-1;
while(h.length){const[d,u]=pop();if(d>=best)break;if(d>D[u])continue;const n=endOf(u),L=inc[n],ku=E[u>>1][2]==3;let hw=0;for(const g of L)hw+=E[g>>1][2]==3;
for(const g of L){if(g>>1==u>>1)continue;const i=g>>1,a=Math.abs(defl(u,g));if(!walk&&a>2.75)continue;if(!walk&&(E[i][2]==3)!=ku&&hw>1&&a>.9)continue;const c=d+(walk?0:a>1.8?7:a>.7?3.5:0);
if(i==B.i){const t=c+(g&1?len[i]-B.s:B.s)/v(i);if(t<best){best=t;bh=g;pr[g]=u}continue}const t=c+len[i]/v(i);if(t<D[g]){D[g]=t;pr[g]=u;push([t,g])}}}
if(bh<0)return null;const hs=[bh];let g=pr[bh];while(g>=0){hs.push(g);g=pr[g]}hs.reverse();let m=0;hs.forEach((g,k)=>{const i=g>>1;m+=k==0?(g&1?A.s:len[i]-A.s):k==hs.length-1?(g&1?len[i]-B.s:B.s):len[i]});return{hs,m,s:best}}
const cut=(i,s0,s1)=>{const p=pts[i],o=[];let s=0;const at=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];for(let j=1;j<p.length;j++){const l=Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1])*U;if(s+l>=s0&&!o.length)o.push(at(p[j-1],p[j],l?(s0-s)/l:0));if(o.length&&s+l<s1)o.push(p[j]);if(s+l>=s1-1e-6){o.push(at(p[j-1],p[j],l?(s1-s)/l:0));break}s+=l}return o};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const DIR=["east","southeast","south","southwest","west","northwest","north","northeast"],comps=a=>DIR[(Math.round(a/(Math.PI/4))+8)%8],ORD=["","first","second","third","fourth"];
const nm=i=>E[i][3]<0?"":net.names[E[i][3]];
const mg=new Map();marks.forEach(p=>{const k=Math.floor(p.x/4)*1000+Math.floor(p.y/4);mg.has(k)||mg.set(k,[]);mg.get(k).push(p)});
const by=(x,y,not)=>{let b=[2.6];for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)for(const p of mg.get((Math.floor(x/4)+a)*1000+Math.floor(y/4)+c)||[]){if(not.includes(p.i))continue;const d=Math.hypot(p.x-x,p.y-y);if(d<b[0])b=[d,p]}return b[1]};
function road(a,b,walk){let A=sn(a),B=sn(b);if(A.d>9||B.d>9)return null;let r=search(A,B,walk);const cost=(r,A,B)=>r?r.m+(A.w+B.w)*U*3:1e18,air=Math.hypot(a.x-b.x,a.y-b.y)*U;
if(cost(r,A,B)>air*2+350)for(const X of sns(a))for(const Y of sns(b)){if(X==A&&Y==B)continue;const t=search(X,Y,walk);if(cost(t,X,Y)<cost(r,A,B)*.85)r=t,A=X,B=Y}
if(!r)return null;
const H=r.hs,seg=H.map((g,k)=>{const i=g>>1,f=k==0,l=k==H.length-1;let s0=0,s1=len[i];if(f&&l)[s0,s1]=[Math.min(A.s,B.s),Math.max(A.s,B.s)];else if(f)g&1?s1=A.s:s0=A.s;else if(l)g&1?s0=B.s:s1=B.s;const p=cut(i,s0,s1);if(g&1)p.reverse();return{g,i,p,m:s1-s0}});
const path=[],steps=[];let cur=null,left=0,right=0,last=nm(seg[0].i);const used=[a.i,b.i],W=walk?"Walk":"Drive";
const say=(t,s,p,h)=>{cur={t,s,m:0,at:p,h};steps.push(cur);left=right=0};
seg.forEach((s,k)=>{const n=nm(s.i),hw=E[s.i][2]==3,q0=s.p[0],q1=s.p.find(z=>Math.hypot(z[0]-q0[0],z[1]-q0[1])>.5)||s.p[s.p.length-1],hd=Math.atan2(q1[1]-q0[1],q1[0]-q0[0]);
if(!k)say("go",`${W} ${comps(hd)}${n?" on "+n:""}`,q0,hd);
else{const P=seg[k-1],d=defl(P.g,s.g),ad=Math.abs(d),pn=nm(P.i),ph=E[P.i][2]==3,nd=endOf(P.g),L=inc[nd].filter(g=>g>>1!=P.i),sd=d<0?"left":"right";let l=0,rt=0,fork=0;for(const g of L){if(!E[g>>1][2]&&g!=s.g)continue;const z=defl(P.g,g);if(z<-.6&&z>-2.6)l=1;if(z>.6&&z<2.6)rt=1;if(g!=s.g&&Math.abs(z)<.6)fork=1}left+=l;right+=rt;
const lm=by(q0[0],q0[1],used),at=lm?` by ${lm.n}`:"",on=n&&(n!=last||ad<.7)?" onto "+n:"";if(n)last=n;
if(hw&&!ph)say("ramp",n?`Join ${n}`:"Join the highway",q0,hd);
else if(!hw&&ph)say(d<0?"sl":"sr",`Leave the highway${on}`,q0,hd);
else if(hw&&ph){if(n&&pn&&n!=pn)say(d<0?"sl":"sr",`Keep ${sd} for ${n}`,q0,hd)}
else if(ad>.72){const c=d<0?left:right,o=c>1&&c<5?ORD[c]:"";say(ad>2.2?(d<0?"ul":"ur"):(d<0?"l":"r"),(ad>2.2?`Turn sharp ${sd}`:o?`Take the ${o} ${sd}`:`Turn ${sd}`)+on+at,q0,hd);if(lm)used.push(lm.i)}
else if(ad>.38&&fork)say(d<0?"sl":"sr",`Bear ${sd}${on}`,q0,hd);
else if(n&&pn&&n!=pn&&cur.m>40&&!seg.slice(k,k+9).some(z=>nm(z.i)==pn))say("go",`Continue on ${n}`,q0,hd);
else if(n&&!pn&&!/ on(to)? /.test(cur.s)&&!hw&&cur.m<25)cur.s=cur.s.replace(/( by .*)?$/,m=>` onto ${n}${m}`)}
cur.m+=s.m;path.push(...(k?s.p.slice(1):s.p))});
for(let k=1;k<steps.length;k++)if(steps[k].t=="go"&&steps[k].m<30){steps[k-1].m+=steps[k].m;steps.splice(k--,1)}
for(let k=0;k<steps.length-1;k++)if(steps[k].m<16&&k&&"lr".includes(steps[k].t)){steps[k].s+=`, then ${steps[k+1].s[0].toLowerCase()+steps[k+1].s.slice(1)}`;steps[k].m+=steps[k+1].m;steps[k].h=steps[k+1].h;steps.splice(k+1,1)}
const z=path[path.length-1],y=path[path.length-2]||z,cr=(z[0]-y[0])*(b.y-z[1])-(z[1]-y[1])*(b.x-z[0]),off=Math.hypot(b.x-z[0],b.y-z[1])*U;
steps.push({t:"end",s:off<8?`${cap(b.n)} is here`:`${cap(b.n)} is on the ${cr>0?"right":"left"}${off>45?`, about ${Math.round(off/10)*10} m from the road`:""}`,m:0,at:[b.x,b.y],h:Math.atan2(b.y-z[1],b.x-z[0])});
const ex=(A.d+B.d)*U;return{by:walk?"walk":"drive",m:r.m+ex,min:walk?(r.m+ex)/2.7/60:r.s/60+ex/3/60+.4,path:[[a.x,a.y],...path,[b.x,b.y]],steps}}
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)*U,cache=new Map(),pt=(n,x,y,i)=>({n,x,y,i:i||"t"+x+y});
const S=stops.map(s=>pt(`the ${s[0]} stop`,s[1],s[2])),FE=FERRY.map(f=>pt(`the ${f[0]} terminal`,f[1],f[2])),RL=Object.values(LINES).map(l=>[l[0],l[1],l[2].map(s=>pt(s[0]+' station',s[1],s[2]))]);
const close=(L,o)=>L.reduce((b,s)=>{const d=D(s,o);return d<b[0]?[d,s]:b},[1e9]);
const line=(a,b)=>[[a.x,a.y],[b.x,b.y]];
const foot=(a,b)=>D(a,b)<14?null:road(a,b,1)||{by:"walk",m:D(a,b)*1.2,min:D(a,b)*1.2/162,path:line(a,b),steps:[{t:"go",s:`Walk ${comps(Math.atan2(b.y-a.y,b.x-a.x))} to ${b.n}`,m:D(a,b),at:[a.x,a.y],h:Math.atan2(b.y-a.y,b.x-a.x)}]};
const isHome=o=>o.i[0]=="h"&&o.i[1]=="-",reach=(o,m,far)=>isHome(o)?far:m;
const access=(a,b)=>{const w=foot(a,b);if(!w||w.min<6||!isHome(a)&&!isHome(b))return w;const r=road(a,b);if(!r)return w;const s=r.steps.map(x=>({...x}));if(isHome(a))s[s.length-1].s=`Park near ${b.n}`;else s[0].s=`Pick up your car. ${s[0].s}`;return{...r,steps:s}};
const wrapUp=(by,parts)=>{parts=parts.filter(Boolean);return{by,parts,m:parts.reduce((s,p)=>s+p.m,0),min:parts.reduce((s,p)=>s+p.min,0)}};
function ride(by,A,B,t,skip,label){const r=by=="bus"?road(A,B):null,m=r?r.m:D(A,B)*1.15,v={bus:10,rail:19,ferry:8}[by],w={bus:1.4,rail:1.3,ferry:.6}[by];
const h=Math.atan2(B.y-A.y,B.x-A.x),at=[A.x,A.y];return{by,m,min:w+(skip?.6:m/v/60),path:r?r.path:line(A,B),steps:[{t:by,s:label,m,at,h},{t:by,s:t,m:0,at:[B.x,B.y],h}]}}
function leg(a,b,mode,o={}){const k=[a.i,b.i,mode,o.skip?1:0].join();if(cache.has(k))return cache.get(k);const d=D(a,b);let r=null;
if(mode=="walk")r=wrapUp("walk",[foot(a,b)]);
if(mode=="drive"){const t=d<14?foot(a,b):road(a,b,0);if(t)r=wrapUp("drive",[t])}
if(mode=="bus"){const[da,A]=close(S,a),[db,B]=close(S,b);if(da<reach(a,650,2600)&&db<reach(b,650,2600)&&A!=B&&D(A,B)>350)r=wrapUp("bus",[access(a,A),ride("bus",A,B,`Get off at ${B.n}`,o.skip,`Catch any city bus at ${A.n}. ${o.skip?`Sit down, choose Skip Journey and pick ${B.n}`:`Ride toward ${B.n}`}`),access(B,b)])}
if(mode=="rail"){let z=null;for(const[n,ty,L]of RL){const[da,A]=close(L,a),[db,B]=close(L,b);if(A==B||da>reach(a,900,3000)||db>reach(b,900,3000))continue;if(!z||da+db<z[0])z=[da+db,n,A,B]}if(z){const[,n,A,B]=z;r=wrapUp("rail",[access(a,A),ride("rail",A,B,`Get off at ${B.n}`,o.skip,`Take the ${n} from ${A.n} to ${B.n}`),access(B,b)])}}
if(mode=="ferry"){const[da,A]=close(FE,a),[db,B]=close(FE,b);if(A!=B&&da<1300&&db<1300&&d>700)r=wrapUp("ferry",[foot(a,A),ride("ferry",A,B,`Get off at ${B.n}`,o.skip,`Take the $50 ferry from ${A.n} to ${B.n}`),foot(B,b)])}
if(mode=="taxi"){const t=road(a,b,0);if(t)r=wrapUp("taxi",[{by:"taxi",m:t.m,min:1.2+(o.skip?.5:t.min),path:t.path,steps:[{t:"taxi",s:`Call Paradise Taxi or RydeMe and ask for ${b.n}`,m:t.m,at:[a.x,a.y],h:0},{t:"end",s:`Get out at ${b.n}`,m:0,at:[b.x,b.y],h:0}]}])}
if(mode=="boat")r=wrapUp("boat",[{by:"boat",m:d,min:d/18/60+2,path:line(a,b),steps:[{t:"boat",s:`Take a boat or helicopter ${comps(Math.atan2(b.y-a.y,b.x-a.x))} to ${b.n}`,m:d,at:[a.x,a.y],h:Math.atan2(b.y-a.y,b.x-a.x)}]}]);
cache.set(k,r);return r}
const options=(a,b,o)=>{const d=D(a,b),L=[];if(d<1800)L.push("walk");L.push("drive","bus","rail","ferry","taxi");const z=L.filter(m=>leg(a,b,m,o));if(sn(a).d>9||sn(b).d>9)return["boat"];return z.length?z:["boat"]};
function choose(a,b,how,o,n=0){const d=D(a,b),L=options(a,b,o);if(L[0]=="boat")return"boat";if(d<230&&L.includes("walk"))return"walk";if(how=="car"||how=="mix"&&n%2==0)return L.includes("drive")?"drive":L[0];
if(d<400&&L.includes("walk"))return"walk";const T=L.filter(m=>m=="bus"||m=="rail").map(m=>[leg(a,b,m,o).min*(m=="rail"?.8:1),m]).sort((x,y)=>x[0]-y[0]);if(T.length&&(T[0][0]<11||how!="transit"))return T[0][1];return how=="mix"&&L.includes("drive")?"drive":L.includes("taxi")?"taxi":L[0]}
return{leg,options,choose,road,snap,sn,pts,E,len,names:net.names,main:i=>comp[E[i][0]]==main}}
if(typeof module!="undefined")module.exports={Nav,LINES};
