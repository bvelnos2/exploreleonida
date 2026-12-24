// QR codes: byte mode, low error correction, so the squares stay big, up to version 15
function QR(text){
const data=[...new TextEncoder().encode(text)],EC=[0,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22],NB=[0,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6];
const raw=v=>{let r=(16*v+128)*v+64;if(v>1){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r};
let v=1;const room=v=>(raw(v)>>3)-EC[v]*NB[v],head=v=>v<10?12:20;while(v<16&&room(v)*8<head(v)+data.length*8)v++;if(v>15)return null;
const bits=[],push=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>i&1)};push(4,4);push(data.length,v<10?8:16);data.forEach(b=>push(b,8));
const cap=room(v)*8;push(0,Math.min(4,cap-bits.length));while(bits.length%8)bits.push(0);for(let p=236;bits.length<cap;p^=236^17)push(p,8);
const bytes=[];for(let i=0;i<bits.length;i+=8)bytes.push(bits.slice(i,i+8).reduce((a,b)=>a<<1|b,0));
const mul=(a,b)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>7)*285;z^=(b>>i&1)*a}return z};
const ec=EC[v],gen=Array(ec).fill(0);gen[ec-1]=1;for(let i=0,r=1;i<ec;i++,r=mul(r,2))for(let j=0;j<ec;j++){gen[j]=mul(gen[j],r);if(j+1<ec)gen[j]^=gen[j+1]}
const rem=d=>{const r=Array(ec).fill(0);for(const b of d){const f=b^r.shift();r.push(0);gen.forEach((g,i)=>r[i]^=mul(g,f))}return r};
const total=raw(v)>>3,nb=NB[v],shortN=nb-total%nb,len=Math.floor(total/nb),blocks=[];for(let i=0,k=0;i<nb;i++){const d=bytes.slice(k,k+len-ec+(i<shortN?0:1));k+=d.length;const e=rem(d);if(i<shortN)d.push(null);blocks.push([...d,...e])}
const out=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach(b=>b[i]!=null&&out.push(b[i]));
const n=v*4+17,M=Array.from({length:n},()=>Array(n).fill(0)),fix=M.map(r=>r.map(()=>0)),set=(x,y,b)=>{M[y][x]=b?1:0;fix[y][x]=1};
for(let i=0;i<n;i++){set(6,i,i%2==0);set(i,6,i%2==0)}
for(const[cx,cy]of[[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=Math.max(Math.abs(x),Math.abs(y)),X=cx+x,Y=cy+y;if(X>=0&&Y>=0&&X<n&&Y<n)set(X,Y,d!=2&&d!=4)}
if(v>1){const k=Math.floor(v/7)+2,st=Math.ceil((v*4+4)/(k*2-2))*2,P=[6];for(let p=n-7;P.length<k;p-=st)P.splice(1,0,p);P.forEach((a,i)=>P.forEach((b,j)=>{if(!i&&!j||!i&&j==k-1||i==k-1&&!j)return;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(a+x,b+y,Math.max(Math.abs(x),Math.abs(y))!=1)}))}
const form=m=>{let d=8|m,r=d;for(let i=0;i<10;i++)r=r<<1^(r>>9)*1335;const b=(d<<10|r)^21522,g=i=>b>>i&1;for(let i=0;i<6;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));for(let i=0;i<8;i++)set(n-1-i,8,g(i));for(let i=8;i<15;i++)set(8,n-15+i,g(i));set(8,n-8,1)};
form(0);if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>11)*7973;const b=v<<12|r;for(let i=0;i<18;i++){const a=n-11+i%3,c=Math.floor(i/3);set(a,c,b>>i&1);set(c,a,b>>i&1)}}
let i=0;for(let r=n-1;r>0;r-=2){if(r==6)r=5;for(let k=0;k<n;k++)for(let j=0;j<2;j++){const x=r-j,y=(r+1&2)==0?n-1-k:k;if(!fix[y][x]&&i<out.length*8){M[y][x]=out[i>>3]>>(7-(i&7))&1;i++}}}
const MASK=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
const flip=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!fix[y][x]&&!MASK[m](x,y))M[y][x]^=1};
const score=()=>{let s=0,on=0;for(const g of[(a,b)=>M[a][b],(a,b)=>M[b][a]])for(let a=0;a<n;a++){let run=1,row="";for(let b=0;b<n;b++){row+=g(a,b);if(b&&g(a,b)==g(a,b-1)){run++;if(run==5)s+=3;else if(run>5)s++}else run=1}for(let k=0;k<n-10;k++){const w=row.substr(k,11);if(w=="10111010000"||w=="00001011101")s+=40}}
for(let y=0;y<n;y++)for(let x=0;x<n;x++){on+=M[y][x];if(x<n-1&&y<n-1&&M[y][x]==M[y][x+1]&&M[y][x]==M[y+1][x]&&M[y][x]==M[y+1][x+1])s+=3}return s+Math.floor(Math.abs(on/n/n*20-10))*10};
let best=[1e9];for(let m=0;m<8;m++){flip(m);form(m);const s=score();if(s<best[0])best=[s,m];flip(m)}flip(best[1]);form(best[1]);return M}
