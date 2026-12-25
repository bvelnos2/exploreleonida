// k: [label, group, minutes, best hours, roleplay 0-1, needs a door, plural]
const CATS={
eat:["Restaurant","food",16,[11,22],.5,1],cafe:["Cafe","food",10,[6,16],.5,1],fast:["Fast food","food",8,[10,27],.2,1],street:["Street food","food",6,[10,24],.3,0],
bar:["Bar","night",15,[16,28],.6,0],club:["Club","night",22,[21,29],.5,1],
gym:["Gym","fit",14,[6,21],.1,1],salon:["Salon","fit",10,[9,20],.4,1],spa:["Spa","fit",12,[9,19],1,1],meditate:["Meditation","fit",10,[5,20],0,0],tattoo:["Tattoo parlor","shop",9,[11,23],.4,1],
inside:["Interior","work",18,[8,24],1,1],hidden:["Hidden interior","work",15,[0,24],.9,1],
office:["Office","work",22,[8,18],1,1],hotel:["Hotel","work",16,[8,24],.9,1],home:["Residence","work",12,[8,22],1,1],civic:["Public building","work",10,[8,18],.9,1],
shop:["Shop","shop",10,[10,21],.3,1],mall:["Mall or market","shop",14,[10,21],.5,1],car:["Cars","shop",10,[9,20],.5,1],errand:["Errand","shop",6,[7,24],.4,1],
golf:["Golf","play",38,[7,17],.2,0],minigolf:["Mini golf","play",22,[9,21],.1,0],pool:["Pool table","play",14,[14,28],.2,1],arcade:["Arcade","play",9,[10,27],.1,1],hoop:["Basketball","play",11,[8,21],.1,0],sport:["Sports court","play",10,[8,19],.7,0],
race:["Race","thrill",15,[9,26],0,0],drone:["Drone course","thrill",10,[8,19],0,0],thrill:["Shooting range","thrill",12,[9,19],0,0],jump:["Parachute jump","thrill",9,[8,19],0,0],
beach:["Beach","out",18,[8,19],.6,0],nature:["Nature","out",15,[6,20],.5,0],fish:["Fishing","out",20,[5,20],.1,0],marina:["Marina","out",15,[7,20],.6,0],zoo:["Animals","out",28,[9,18],.4,0],
sight:["Landmark","sight",12,[8,21],.6,0],art:["Art","sight",9,[9,20],.7,0],arena:["Stadium","sight",15,[9,22],.8,1],show:["Venue","sight",13,[13,24],.9,1],ride:["Travel","sight",13,[7,22],.8,0],
odd:["Odd find","odd",11,[8,27],.4,0],puzzle:["Puzzle","odd",12,[0,24],0,0],quest:["Side mission","odd",20,[0,24],.2,0],
meet:["Encounter","meet",9,[0,24],.5,0],wild:["Wildlife","out",14,[5,20],0,0],stunt:["Stunt","thrill",6,[7,20],0,0],guns:["Gun shop","shop",8,[8,22],.1,1],garage:["Garage","shop",5,[0,24],.1,0],
bank:["Bank job","crime",14,[9,19],0,1],smash:["Smash and grab","crime",10,[10,22],0,1],gang:["Gang operation","crime",16,[0,24],0,0],safe:["Safe","crime",7,[0,24],0,1],fence:["Fence","crime",5,[0,24],.1,0],
treasure:["Hidden stash","hunt",8,[0,24],0,0],dive:["Dive site","hunt",15,[7,19],0,0],collect:["Collectible","hunt",6,[0,24],0,0],ridefind:["Rare vehicle","hunt",8,[0,24],0,0]};
// what you can do at a place: "do" has an activity, "in" is open to walk around, "look" is only scenery
const DOING=new Set("eat cafe fast street bar club gym salon meditate tattoo shop car errand golf minigolf pool arcade hoop race drone thrill jump stunt fish dive zoo puzzle quest meet wild guns garage bank smash gang safe fence treasure collect ridefind".split(" ")),ROAM=new Set(["inside","hidden","home","nature","beach","mall","marina"]);
const NOTE={eat:"Counter food and drinks. The game has no sit-down meals, and some dining rooms stay locked.",show:"No shows and no tickets. Good for photos and roleplay.",sport:"No game to play here.",art:"Nothing to do but look. Good for photos.",look:"Nothing to play here that we know of. Good for photos and roleplay.",in:"Open to walk around. No activity that we know of."};
const RACE=["do","Races run here. Look for the race markers."],SHUT=["look","The casino is closed. You can't go in or gamble."],FILM=["look","You can't go in or watch a movie here. Good for photos and roleplay."],WHEEL=["do","Most players report riding it, usually in the daytime. Look for a cabin door."];
const KNOWN={"landmark-001":RACE,"landmark-004":RACE,"landmark-022":RACE,"landmark-063":SHUT,L1829:SHUT,L2030:SHUT,"v-spire-theatre":FILM,"v-beacon-theater":FILM,"v-trinity-theater":["look","A theater front. You can't go in or see a show."],L3658:["look","No movies. You can walk the lot and find a stunt jump."],L902:["look","No movies that we know of. You can walk right up to it."],"waink-landmark-019":WHEEL,"landmark-016":WHEEL,"waink-landmark-014":["look","Closed and fenced off. The old wheel doesn't run."],"waink-curiosity-068":["look","The old wheel doesn't run."],"waink-landmark-016":["look","No reports of anyone riding it. Scan it with WAiNK from the ground."],"waink-curiosity-013":["look","Only the sign is left. Scan it with WAiNK."],"landmark-073":["in","Open to walk around. It isn't one of the playable courses."],"mini-golf-001":["look","Listed as a course, but players report it's abandoned."],"waink-landmark-018":["in","Walk the team store, the halls and the court. No games to watch."],"landmark-010":["in","Walk the team store, the halls and the court. No games to watch."],"v-fort-acid":["do","A bar with a stage for metal shows and a pool."],"food-and-drink-002":["do","Order drinks, shoot pool, play the arcade cabinet. There's a stage for the band."],"v-shoreline-amphitheater":["look","No concerts that we know of. You can walk in and look around."],"waink-landmark-004":["look","No concerts. You can walk right in."]};
const useOf=o=>{const k=KNOWN[o.i];if(k)return k;if(o.k=="sport"&&/tennis/i.test(o.n))return["look","Tennis was cut from the game. The courts are just courts."];if(o.z!=1&&o.k=="ride"&&!/Airfield|Airstrip|Airport$|Helipad|Seaplane/.test(o.n))return["do","Catch a ride here."];if(o.z!=1&&(DOING.has(o.k)||/supermarket/i.test(o.n)))return["do",NOTE[o.k]||""];if(/Helipad/.test(o.n))return["look","A place to land. No helicopter is waiting for you."];if(o.z!=1&&(o.ac||o.e||ROAM.has(o.k)||o.k=="ride"))return["in",o.ac?"":NOTE.in];return["look",/^waink-/.test(o.i)?"Scan it with WAiNK and take a photo. Nothing else here that we know of.":NOTE[o.k]||NOTE.look]};
const GROUPS={food:"Food and drink",fit:"Gyms and self-care",work:"Interiors to explore",night:"Nightlife",shop:"Shopping",play:"Games and sport",out:"Outdoors and water",sight:"Sights and art",odd:"Secrets and puzzles",meet:"Strange encounters",hunt:"Treasure and collecting",thrill:"Races, stunts and thrills",crime:"Robberies and crime"};
// ch: story chapter, areas: home turf (empty is everywhere), fav: what suits this part of the story
const CITY=["ob","wb","dt","tq","by","ct","sy","lc","sl","ss","is"];
const HOMES={
jason:["Jason's house","Key Lento",438.4,684.9,{ch:1,areas:["kl","gr","hm","wt"],role:"local",fav:{fish:2,marina:1.7,dive:1.7,beach:1.4,bar:1.5,treasure:1.3,inside:.6,odd:1.3},t:"You're Jason, just getting started in the Keys. Lucia isn't free to roam yet, so days stay around the Keys, the Grassrivers and Hamlet."}],
star:["Starlet Motel","Near Port Gellhorn",344.7,403.8,{ch:2,areas:["pg","kg","am","ws","cp","gr","hm","wt","kl"],role:"local",fav:{race:1.6,thrill:1.6,odd:1.5,meet:1.4,nature:1.5,wild:1.3,meditate:1.3,quest:1.6,inside:.6},t:"Lying low up north. You start the chapter as Lucia, and Jason joins later on. Vice City can wait until Chapter 3."}],
bay:["Bayside Apartments 201","Bayside",497.2,473.9,{ch:3,areas:[],role:"creator",fav:{art:1.6,cafe:1.3,street:1.3,smash:1.5,bank:1.3,ridefind:1.3,club:1.3},t:"New in Vice City. The whole state is yours now, along with street races, jewelry stores and small banks."}],
y:["Y Hotel, Room 701","Washington Beach",574.5,462.5,{ch:4,areas:[],role:"tourist",fav:{beach:1.8,club:1.6,inside:1.4,shop:1.3,salon:1.3,bar:1.3},t:"A suite by the ocean. Beach days, late nights, and bank vaults by the end of the chapter."}],
peg:["Pegassi Residences penthouse","Tequesta Retreat",511.4,541.1,{ch:5,areas:[],role:"fixer",fav:{inside:1.5,golf:1.6,marina:1.4,car:1.5,club:1.2},t:"Top of the building, end of the story. Everything is open."}]};
const M=32;
function Engine(db,nav){
const P=db.p,byId=new Map(P.map(p=>[p.i,p]));
const turf=op=>op.roam||!(op.turf&&op.turf.length)?null:op.turf;
// can this player do this stop at this point in the story?
const open=(o,op)=>!(o.z==2||op.real&&useOf(o)[0]=="look"||o.own||(o.l||1)>(op.ch||5)||o.lx&&o.lx<(op.ch||5)||o.j&&op.who=="lucia"||turf(op)&&!op.turf.includes(o.a));
const straight=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let slow=1;
const est=(a,b)=>{const m=straight(a,b)*M;return m<230?m*1.2/156:m*1.4/13/60*(slow>1?.8:1)+(slow>1?2.6:.7)};
const far=o=>o.wa||nav.sn(o).d>9,water=o=>!!o.wa;
const LING={linger:1.45,steady:1.1,quick:.75};
const stay=(o,op)=>Math.max(4,Math.round(CATS[o.k][2]*LING[op.pace]));
const inH=(h,[a,b])=>{h=((h%24)+24)%24;return(h>=a&&h<=b)||(h+24>=a&&h+24<=b)};
const fitH=(h,w)=>inH(h,w)?1:(inH(h-1.5,w)||inH(h+1.5,w))?.45:.12;
const DUO={gym:1.2,pool:1.4,minigolf:1.7,golf:1.3,club:1.5,bar:1.2,eat:1.3,salon:1.3,shop:1.2,beach:1.6,nature:1.4,zoo:1.6,marina:1.2,hoop:1.2,show:1.3,ride:1.3};
// how willing this character is to go through a locked door
const RISK=[.01,.5,1.3];
const fits=(o,b)=>b[1].some(k=>k[0]=="#"?(o.tg||"").split(" ").includes(k.slice(1)):k==o.k);
const part=(o,L,last)=>L.beats?L.beats.findIndex((b,i)=>i>last&&i<last+3&&fits(o,b)):-1;
// line up the stops with the story beats, in order
function beats(list,L){let last=-1;return list.map(o=>{const j=part(o,L||{},last);if(j<0)return null;last=j;return L.beats[j]})}
function weight(o,op){const L=op.life||{},c=CATS[o.k],g=c[1];let w=op.like.length?(op.like.includes(g)||o.e&&op.like.includes("work")?1:.05):(L.grp&&L.grp[g]||(QUIET[g]??.6));w*=((op.fav&&op.fav[o.k])||1)*((L.fav||0)[o.k]||1);if(o.tg&&L.tags)w*=1.5*Math.max(...o.tg.split(" ").map(t=>L.tags[t]||1));if(o.ac&&"bcg".includes(o.ac)&&o.k!="gang")w*=Math.max(RISK[L.risk||0],op.like.some(x=>["work","odd","crime"].includes(x))?.5:0)*(o.ac=="g"?.4:1);w*=[0,.3,.75,1.15,1.6,2.3][o.q];
const r=c[4];w*=op.mix=="role"?.25+1.3*r:op.mix=="play"?1.4-1.15*r:1;if(o.e)w*=op.mix=="play"?1.1:1.8;
if(op.who=="both")w*=DUO[o.k]||.9;if(op.who=="jason"&&o.k=="salon"&&/barber|cutz|fade/i.test(o.n))w*=1.7;if(op.who=="lucia"&&o.k=="salon"&&/beauty|wexler|onyx|belle|clair/i.test(o.n))w*=1.7;
if(["errand","civic"].includes(o.k))w*=.18;if(o.k=="ridefind"&&!(L.fav||0).ridefind)w*=.6;if(/^LPL|^Reactor/.test(o.n))w*=.01;if(op.seen&&op.seen.includes(o.i))w*=.35;return w}
const QUIET={crime:.012,hunt:.12,meet:.3};
const isFood=o=>CATS[o.k][1]=="food";
const mealFit=(o,h)=>{h%=24;const b=h>=5&&h<11,l=h>=11&&h<17,d=h>=17&&h<23,k=o.k;return(b?{cafe:3,fast:.6,street:.5,eat:/waffle|diner|pantry/i.test(o.n)?3:.7}:l?{eat:2.2,cafe:1.6,fast:1,street:1.1}:d?{eat:3.2,fast:.6,street:.5,cafe:.3}:{fast:2,street:1.6,eat:1,cafe:.3})[k]*[0,.4,.8,1.2,1.5,2][o.q]};
function pick(list,rnd){let t=0;list.sort((a,b)=>b[0]-a[0]);const L=list.slice(0,9);for(const l of L)t+=l[0];let r=rnd()*t;for(const l of L)if((r-=l[0])<=0)return l[1];return L[0]&&L[0][1]}
function once(op,rnd,keep){const home=op.home,budget=op.mins,lock=keep.filter(Boolean);
const inA=o=>!op.areas.length||op.areas.includes(o.a),Q=P.filter(o=>open(o,op));
let C;if(lock.length){C={x:0,y:0};lock.forEach(o=>{C.x+=o.x/lock.length;C.y+=o.y/lock.length})}else{
 const c=Q.filter(o=>inA(o)&&(o.q>2||CATS[o.k][1]=="crime"&&op.like.includes("crime"))&&!far(o)).map(o=>[weight(o,op)*(op.areas.length?1:Math.exp(-straight(o,home)/45))*(.3+rnd()),o]);C=pick(c,rnd)}
if(!C)return null;
const dense=Q.reduce((s,o)=>s+(straight(o,C)<30&&o.q>1),0),R=(dense>45?30:dense>18?55:110)*(op.how=="transit"?1.6:1);
const pool=Q.filter(o=>straight(o,C)<R&&(inA(o)||isFood(o)||o.k=="gym"));
const wide=Q.filter(o=>straight(o,C)<R*2.2);
let cur=home,t=0,out=[],used=new Set(lock.map(o=>o.i)),cats={},grp={},gymD=lock.some(o=>o.k=="gym"),lastMeal=op.start%24<9?op.start-4.2:op.start-2.4,score=0,beat=-1;const LF=op.life||{};
for(let step=0;step<14;step++){let o=keep[step];const left=budget-t;
 if(!o){if(lock.some((l,i)=>keep.indexOf(l)>step)&&left<18)o=null;
 const h=op.start+(t+4)/6,H=h%24;let need=null;
 if(op.meals&&h-lastMeal>4.6&&(H<22.5&&H>6))need="meal";else if(op.gym&&!gymD&&H>6&&H<21&&(step>=1||budget<60||rnd()<.35))need="gym";
 const src=need?wide:pool;let L=[];
 for(const p of src){if(used.has(p.i))continue;const c=CATS[p.k],tr=est(cur,p),st=stay(p,op);if(t+tr+st+(op.back?est(p,home)*.9:0)>budget+4)continue;
  const at=op.start+(t+tr)/6;let w;
  if(need=="meal"){if(!isFood(p))continue;w=mealFit(p,at)}
  else if(need=="gym"){if(p.k!="gym")continue;w=[0,.1,.35,1,1.5,2][p.q]}
  else{if(p.k=="gym"&&gymD||isFood(p)&&(LF.food?h-lastMeal<.6:h-lastMeal<3||op.meals))continue;w=weight(p,op)*sights(p,op,tr)*fitH(at,c[3])*Math.pow(.32,cats[p.k]||0)*Math.pow(.62,grp[c[1]]||0);if(far(p))w*=(op.like.includes("out")||op.like.includes("hunt"))&&op.like.length<4?.4:op.ch==1&&!op.like.length?.12:p.wa?.003:.04}
  const j=part(p,LF,beat);if(LF.beats)w*=j<0?(CATS[p.k][1]=="thrill"&&!op.like.length?.12:.4):3.6/(1+.7*(j-beat-1));
  w*=Math.exp(-tr/((need?3.2:2.6)*(slow>1?1.7:1)));if(slow>1&&straight(cur,p)*M<400)w*=.45;L.push([w,p])}
 if(!L.length){if(need=="meal"){lastMeal=h;continue}if(need=="gym"){gymD=1;continue}if(keep.slice(step+1).some(Boolean)){continue}break}
 o=pick(L,rnd);const w=L.find(l=>l[1]==o)[0];score+=Math.log(1+w*4)}
 const bj=part(o,LF,beat);if(bj>=0){beat=bj;score+=.45}
 const tr=est(cur,o);t+=tr+stay(o,op);out.push(o);used.add(o.i);cats[o.k]=(cats[o.k]||0)+1;const g=CATS[o.k][1];grp[g]=(grp[g]||0)+1;if(isFood(o))lastMeal=op.start+t/6;if(o.k=="gym")gymD=1;score-=tr*.09;cur=o}
if(!out.length)return null;score/=Math.pow(out.length,.35);score+=Object.keys(grp).length*.28;if(op.gym&&!out.some(o=>o.k=="gym"))score-=1.2;if(op.meals&&budget>45&&!out.some(isFood))score-=1.5;return{score,out}}
function schedule(op,out){let t=0,cur=op.home,travel=0,m=0;const o={skip:op.skip},go=(a,b,n)=>{const L=nav.options(a,b,o),k=(op.modes||{})[a.i+">"+b.i],mode=L.includes(k)?k:nav.choose(a,b,op.how,o,n);return{...nav.leg(a,b,mode,o),mode,opts:L,a,b}};
const stops=out.map((p,i)=>{const r=go(cur,p,i);t+=r.min;travel+=r.min;m+=r.m;const at=t,s=stay(p,op);t+=s;cur=p;return{o:p,r,at,s,clock:op.start+at/6}});
let back=null;if(out.length&&op.back){back=go(cur,op.home,out.length);travel+=back.min;m+=back.m;t+=back.min}return{stops,back,total:t,travel,m,end:op.start+t/6}}
const sights=(p,op,far)=>useOf(p)[0]!="look"?1:op.real?0:Math.exp(-Math.max(0,far-1.5)*.45);
function plan(op,keep=[],rnd=Math.random){slow=op.how=="transit"?2:1;let best=null;for(let i=0;i<36;i++){const r=once(op,rnd,keep);if(r&&(!best||r.score>best.score))best=r}if(!best)return[];
let out=best.out;const K=new Set(keep.filter(Boolean).map(o=>o.i));for(let g=0;g<5&&out.length>1&&schedule(op,out).total>op.mins*1.05+4;g++){let j=-1;for(let i=out.length-1;i>=0;i--)if(!K.has(out[i].i)&&!(isFood(out[i])&&out.filter(isFood).length<2)&&out[i].k!="gym"){j=i;break}if(j<0)break;out=out.filter((_,i)=>i!=j)}
return out.map(o=>o.i)}
function swap(op,ids,i,rnd=Math.random){const o=byId.get(ids[i]),bt=beats(ids.map(x=>byId.get(x)),op.life)[i],a=i?byId.get(ids[i-1]):op.home,b=byId.get(ids[i+1])||a,s=schedule(op,ids.map(x=>byId.get(x))).stops[i],food=isFood(o);let L=[];
for(const p of P){if(!open(p,op)||ids.includes(p.i)||(op.no||[]).includes(p.i))continue;const d=straight(p,a)+straight(p,b);if(d>130||far(p))continue;let w;if(food){if(!isFood(p))continue;w=mealFit(p,s.clock)}else if(o.k=="gym"){if(p.k!="gym")continue;w=p.q}else{if(isFood(p)||p.k=="gym")continue;w=weight(p,op)*sights(p,op,d*.05)*fitH(s.clock,CATS[p.k][3]);if(ids.some(x=>byId.get(x).k==p.k))w*=.4;if(op.areas.length&&!op.areas.includes(p.a))w*=.2;if(bt&&fits(p,bt))w*=4}
L.push([w*Math.exp(-d/26),p])}const r=pick(L,rnd);return r?r.i:null}
const near=(o,f,k,r=60)=>P.filter(p=>p!=o&&f(p)&&straight(p,o)<r).map(p=>[straight(p,o)*M,p]).sort((a,b)=>a[0]-b[0]).slice(0,k);
const DIR=["east","southeast","south","southwest","west","northwest","north","northeast"];
const bearing=(a,b)=>DIR[(Math.round(Math.atan2(b.y-a.y,b.x-a.x)/(Math.PI/4))+8)%8];
const mark=o=>near(o,p=>p.n!=o.n&&p.q>2&&!/^(Slinger|Mid|Nola|Fishing|Pool|Arcade|Book|Drone|Zenith)|bar$/i.test(p.n)&&["sight","inside","hidden","show","club","mall","gym","eat","marina","shop","zoo","home"].includes(p.k),1,22)[0];
// worth a detour: different kinds of things, closest and best first
function around(o,op,skip,n=3){const L=P.filter(p=>!skip.has(p.i)&&p.n!=o.n&&(p.d||p.r||p.q>3)&&p.q>1&&open(p,op)&&water(p)==water(o)&&!["errand","garage","civic","hoop"].includes(p.k)&&straight(p,o)<45).map(p=>[(p.q+(p.h?1:0)+(p.d&&p.d.length>50?.7:0)+({odd:1,puzzle:1,quest:1.2,meet:.6,art:.5,eat:.6,dive:1}[p.k]||0))*Math.exp(-straight(p,o)/14),p]).sort((a,b)=>b[0]-a[0]),g={},r=[];
for(const[,p]of L){const k=CATS[p.k][1];if(g[k]||r.some(x=>straight(x[1],p)<.6))continue;g[k]=1;r.push([straight(p,o)*M,p]);if(r.length==n)break}return r}
return{P,byId,open,beats,around,far,plan,swap,schedule,stay,near,mark,bearing,water,isFood,straight,weight}}
if(typeof module!="undefined")module.exports={Engine,CATS,GROUPS,HOMES,M};
