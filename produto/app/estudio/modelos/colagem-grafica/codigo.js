// Funções do exemplo original de colagem. Não roda aqui: leia para ver papel, sombra, palavra que sobe, rasgo, rabisco, congelamento e peça montada em blocos.
// Recorte se move a 12 desenhos por segundo (q), câmera a 30. É isso que dá cara de papel animado à mão.
const C=document.getElementById('c'),X=C.getContext('2d'),W=1080,H=1920;
const OB='#191521',AM='#49354F',IV='#F2EBDD',LA='#A593B5',GO='#BCA174',DG='#8A6E3F';
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),L=(a,b,p)=>a+(b-a)*p,P=(t,a,d)=>cl((t-a)/d);
const eo=p=>1-Math.pow(1-p,5),eio=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,back=p=>{const c=1.7;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
const R=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const q=(t,f=12)=>Math.floor(t*f)/f;            // recortes em 12 qps, camera em 30
const I={};let WD=[],SG=[],DUR=1;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let PL,PD,PC,SH={};
function paper(base,amp,seed){const c=mk(W,H),g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,W,H);const d=g.getImageData(0,0,W,H),a=d.data;let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const n=mk(270,480),ng=n.getContext('2d'),nd=ng.createImageData(270,480);for(let i=0;i<nd.data.length;i+=4){const v=r()*255;nd.data[i]=nd.data[i+1]=nd.data[i+2]=v;nd.data[i+3]=255}ng.putImageData(nd,0,0);
 for(let i=0;i<a.length;i+=4){const v=(r()-.5)*amp;a[i]+=v;a[i+1]+=v;a[i+2]+=v}g.putImageData(d,0,0);g.globalCompositeOperation='soft-light';g.globalAlpha=.16;g.filter='blur(3px)';g.drawImage(n,0,0,W,H);g.filter='none';g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(let i=0;i<260;i++){g.strokeStyle=r()>.5?'rgba(90,70,60,.10)':'rgba(255,255,255,.12)';g.lineWidth=1+r();const x=r()*W,y=r()*H,b=r()*6.3,l=12+r()*46;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(b)*l*.5+r()*12,y+Math.sin(b)*l*.5,x+Math.cos(b)*l,y+Math.sin(b)*l);g.stroke()}return c}
const w=(i,p)=>{const n=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');const z=WD.find(x=>x[3]==i&&n(x[0]).startsWith(p));if(!z)throw Error('palavra '+i+p);return z[1]};
function im(n,x,y,h,rot=0,o={}){const i=I[n],s=h/i.height,{a=1,sh=.45,dx=16,dy=26,flip=1,ax=.5,ay=.5}=o;X.save();X.translate(x,y);X.rotate(rot);X.scale(s*flip,s);const u=-i.width*ax,v=-i.height*ay;
 if(sh){const z=SH[n];X.globalAlpha=sh*a;X.drawImage(z.c,u-z.p/z.k+dx/s*flip,v-z.p/z.k+dy/s,z.c.width/z.k,z.c.height/z.k)}X.globalAlpha=a;X.drawImage(i,u,v);X.restore()}
function vig(a=.5,cx=.5,cy=.45,col='12,9,18'){const g=X.createRadialGradient(W*cx,H*cy,300,W*cx,H*cy,1250);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(1,`rgba(${col},${a})`);X.fillStyle=g;X.fillRect(-200,-200,W+400,H+400)}
function glow(x,y,r,col,a){const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');X.save();X.globalAlpha=a;X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r);X.restore()}
const cx2=(z,x=0,y=0,r=0)=>{X.translate(W/2+x,H/2+y);X.scale(z,z);X.rotate(r);X.translate(-W/2,-H/2)};
const fit=(s,sz,f,tr)=>{X.letterSpacing=tr+'px';X.font=`${sz}px ${f}`;const m=X.measureText(s).width;return m>980?sz*980/m:sz};
// palavra: letras sobem de dentro de uma mascara, com pequeno giro
function wd(s,x,y,sz,f,col,t,t0,o={}){if(t<t0)return;const {al='c',tr=0,st=.028,a=1,sh=0}=o;X.save();sz=fit(s,sz,f,tr);X.font=`${sz}px ${f}`;X.fillStyle=col;X.textBaseline='alphabetic';X.letterSpacing=tr+'px';
 const ww=X.measureText(s).width;let x0=al=='c'?x-ww/2:al=='r'?x-ww:x;if(sh){X.shadowColor='rgba(12,9,18,.45)';X.shadowBlur=26;X.shadowOffsetY=10}
 for(let i=0;i<s.length;i++){const p=eo(P(t,t0+i*st,.42));if(p<=0)continue;const cw=X.measureText(s.slice(0,i)).width;X.save();X.globalAlpha=a*cl(p*2);X.translate(x0+cw,y+(1-p)*sz*.55);X.rotate((1-p)*.16);X.fillText(s[i],0,0);X.restore()}X.restore()}
function slam(s,x,y,sz,f,col,t,t0,o={}){if(t<t0)return;const p=eo(P(t,t0,.16));X.save();X.translate(x,y);X.rotate(o.r||0);const k=L(1.7,1,p);X.scale(k,k);X.globalAlpha=cl(p*2);sz=fit(s,sz,f,o.tr||0);X.font=`${sz}px ${f}`;X.fillStyle=col;X.textAlign='center';X.letterSpacing=(o.tr||0)+'px';X.shadowColor='rgba(12,9,18,.5)';X.shadowBlur=26;X.shadowOffsetY=10;X.fillText(s,0,0);X.restore()}
function line(pts,col,lw,p,rough=0){X.save();X.strokeStyle=col;X.lineWidth=lw;X.lineCap=X.lineJoin='round';let tot=0,ds=[];for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);ds.push(d);tot+=d}let rem=tot*p;X.beginPath();X.moveTo(...pts[0]);for(let i=1;i<pts.length&&rem>0;i++){const k=Math.min(1,rem/ds[i-1]);X.lineTo(L(pts[i-1][0],pts[i][0],k),L(pts[i-1][1],pts[i][1],k));rem-=ds[i-1]}X.stroke();X.restore()}
const scrib=(x,y,ww,h,n,sd)=>[...Array(n)].map((_,i)=>[x+ww*(i%2?1:0)+(R(sd+i)-.5)*30,y+h*i/(n-1)+(R(sd+i*3)-.5)*8]);
function torn(yf,pap,side,sd=1){ // folha com borda rasgada horizontal
 const e=[];for(let x=-60;x<=W+60;x+=14)e.push([x,yf+(R(sd+x)-.5)*22+Math.sin(x*.011+sd)*26]);const path=o=>{X.beginPath();X.moveTo(-80,side<0?-300:H+300);for(const[a,b]of e)X.lineTo(a,b+o*(R(a+sd*3)*.8+.5));X.lineTo(W+80,side<0?-300:H+300);X.closePath()};
 X.save();X.shadowColor='rgba(8,5,12,.6)';X.shadowBlur=40;X.shadowOffsetY=-side*14;X.fillStyle='#fffaf0';path(-side*16);X.fill();X.restore();X.save();path(0);X.clip();X.drawImage(pap,0,0);X.restore()}
function pp(poly,pap,o={}){ // poligono de papel
 X.save();X.beginPath();poly.forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.closePath();if(o.sh!==0){X.save();X.shadowColor='rgba(8,5,12,.5)';X.shadowBlur=o.b||24;X.shadowOffsetX=8;X.shadowOffsetY=14;X.fillStyle='#777';X.fill();X.restore()}X.clip();X.drawImage(pap,0,0);if(o.tint){X.fillStyle=o.tint;X.fillRect(0,0,W,H)}X.restore()}
const bgL=()=>{X.drawImage(PL,-90,-160,W+180,H+320);vig(.22,.5,.45,'73,53,79')},bgD=(y=.42,a=.85)=>{X.drawImage(PD,-90,-160,W+180,H+320);glow(W/2,H*y,1000,AM,a);vig(.7)};
const hit=(t,t0,a=16)=>{const p=t-t0;if(p<0||p>.4)return[0,0];const k=a*Math.pow(1-p/.4,2);return[(R(Math.floor(p*30)+3)-.5)*2*k,(R(Math.floor(p*30)+9)-.5)*2*k]};
// relogio de movimento: para na palavra "travada"
const stop=(t,tz)=>t<tz?t:tz;

// trono em 25 blocos que saem das maos e encaixam
const TR=(()=>{const y=[1,.905,.79,.69,.598,.511,.425,.34,.249,.174,0],o=[];for(let r=0;r<10;r++){const n=r<4?3:r<8?2:1;for(let k=0;k<n;k++){const j=n==1?[0,1]:n==2?(r%2?[0,.44,1]:[0,.57,1]):(r%2?[0,.3,.72,1]:[0,.38,.66,1]);o.push([j[k],y[r+1],j[k+1],y[r]])}}return o})();
const HT=(()=>{const f=u=>[16*Math.pow(Math.sin(u),3),-(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))],pts=[...Array(721)].map((_,i)=>f(i/720*6.28319)),ac=[0];for(let i=1;i<721;i++)ac.push(ac[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const n=17;return[...Array(n)].map((_,k)=>{const d=(k+.5)/n*ac[720],j=ac.findIndex(v=>v>=d);return[...pts[j],0]})})();
