const D=12.0,R=document.getElementById('R'),w=i=>W[i][1],we=i=>W[i][2];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,a,d)=>cl((t-a)/d),L=(a,b,k)=>a+(b-a)*k;
const eo=k=>1-Math.pow(1-k,4),ei=k=>k*k*k,eio=k=>k<.5?8*k**4:1-Math.pow(-2*k+2,4)/2,es=k=>k*k*(3-2*k);
const bk=k=>1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2);
const wob=(t,s,f=1)=>Math.sin(t*1.7*f+s)*.6+Math.sin(t*2.9*f+s*2.3)*.4;
let UP=[];
function sc(a,b,z){const s=document.createElement('div');s.className='sc';s.style.zIndex=z;R.append(s);const c=document.createElement('div');c.className='cam';s.append(c);const tw=document.createElement('div');tw.className='sc';tw.style.zIndex=9;const tx=document.createElement('div');tx.className='cam';tw.append(tx);s.append(tw);const o={s,c,tx,a,b};UP.push(t=>{o.on=t>=a&&t<b;s.style.display=o.on?'block':'none'});return o}
// elemento: x,y = centro no palco, z = profundidade
function el(S,html,f,par){const d=document.createElement('div');d.className='e c';d.innerHTML='<div>'+html+'</div>';(par||S.c).append(d);const i=d.firstChild;
 UP.push(t=>{if(!S.on)return;const v=f(t);if(!v||v.o===0){d.style.display='none';return}d.style.display='block';
 d.style.transform=`translate3d(${v.x}px,${v.y}px,${v.z||0}px) rotateX(${v.rx||0}deg) rotateY(${v.ry||0}deg) rotateZ(${v.r||0}deg) scale(${v.s??1})`;
 i.style.opacity=v.o??1;const fl=[];if(v.b>.3)fl.push(`blur(${v.b.toFixed(2)}px)`);if(v.br!=null)fl.push(`brightness(${v.br})`);if(v.f)fl.push(v.f);i.style.filter=fl.join(' ')||'none';if(v.fn)v.fn(i)});return d}
const cam=(S,f)=>UP.push(t=>{if(!S.on)return;const v=f(t);S.tx.style.transform=S.c.style.transform=`translateZ(${v.z||0}px) rotateX(${v.rx||0}deg) rotateY(${v.ry||0}deg) rotateZ(${v.r||0}deg) scale(${v.s||1}) translate3d(${-(v.x||0)}px,${-(v.y||0)}px,0)`});
const img=(f,wd,st='')=>`<img src="img/${f}" style="width:${wd}px;${st}">`;
// palavra que entra na fala
const T=(S,txt,cls,size,i,x,y,z,o={})=>el(S,`<span class="${cls}" style="font-size:${size}px;${o.css||''}">${txt}</span>`,t=>{const t0=(typeof i=='number'&&i<W.length&&!o.abs?w(i):i)-.05;if(t<t0)return;const k=eo(p(t,t0,o.d||.32)),q=o.out?ei(p(t,o.out,.22)):0;
 return{x:x+(o.dx||0)*(1-k)+wob(t,x)*3,y:y+(o.dy??34)*(1-k)-q*60,z,r:o.r||0,s:(o.s0?L(o.s0,1,k):L(.9,1,k)),o:cl(p(t,t0,.13))*(1-q),b:(1-k)*(o.bl??14)+q*14}},o.par||S.tx);
const ov=(S,css,f)=>{const d=document.createElement('div');d.className='ov';d.style.cssText+=css;S.s.append(d);if(f)UP.push(t=>{if(S.on)f(d,t)});return d};
const vig='background:radial-gradient(ellipse 75% 62% at 50% 46%,transparent 35%,rgba(8,3,1,.82) 100%);';
const smoke=(S,k,wd,f)=>el(S,img(`fum${k}.png`,wd),f);

// ---------- 1. PORTA VISCONTI ----------
const c1=w(2)-.16;const S1=sc(0,c1,1);
{const dive=t=>ei(p(t,1.72,c1-1.72));
cam(S1,t=>{const a=eo(p(t,-.12,1.3)),d=dive(t);return{y:L(-150,30,a)+d*150+wob(t,1)*4,x:-d*170+wob(t,2)*4,z:L(120,0,a)+t*26+d*1330,r:wob(t,3)*.25-d*2}});
el(S1,img('porta.jpg',1640,'filter:brightness(.64) contrast(1.35) sepia(.25)'),t=>({x:600,y:960,z:0}));
// escuro alem da porta aberta
el(S1,'<div style="width:300px;height:800px;background:radial-gradient(ellipse 50% 50%,#050302 45%,transparent 72%)"></div>',t=>({x:284,y:1137,z:1,o:.55+.45*dive(t)}));
const y=470;
T(S1,'Paris,','w',150,0,330,y,190,{});
el(S1,`<span class="w r" style="font:italic 900 330px AI;font-stretch:80%;letter-spacing:-.05em"></span>`,t=>{const t0=w(1)-.05;if(t<t0)return;const n=Math.min(4,1+Math.floor((t-t0)/.16)),k=eo(p(t,t0,.35));return{x:560,y:y+215+wob(t,5)*3,z:190,s:L(1.12,1,k),b:(1-k)*12,fn:i=>{i.firstChild.innerHTML=[...'1911'].map((c,j)=>`<span style="opacity:${j<n?1:0}">${c}</span>`).join('')}}},S1.tx);
el(S1,'<div style="height:11px;width:640px;background:#fbf3e4;box-shadow:0 4px 14px #000"></div>',t=>{const k=eo(p(t,w(1)+.25,.45));return k?{x:560,y:y+365,z:190,fn:i=>{i.style.clipPath=`inset(0 ${100-k*100}% 0 0)`}}:null},S1.tx);
el(S1,'<span class="s" style="display:inline-block;width:640px;text-align:left"></span>',t=>{const s='21 de agosto, 7h da manhã',n=Math.floor((t-.62)/.028);return n>0?{x:570,y:y+425,z:190,fn:i=>{i.firstChild.textContent=s.slice(0,n)}}:null},S1.tx);
smoke(S1,1,2500,t=>{const k=es(p(t,-.25,1.25));return k<1?{x:380,y:L(760,-560,k),z:260,s:1+k*.4,o:1-p(t,.6,.4)}:null});
smoke(S1,2,2300,t=>{const k=es(p(t,-.3,1.35));return k<1?{x:760,y:L(1250,-300,k),z:330,r:20,s:1+k*.4,o:1-p(t,.6,.45)}:null});
smoke(S1,0,2200,t=>({x:900-t*70,y:1650+t*40,z:200,o:.5}));smoke(S1,1,2000,t=>({x:60+t*60,y:1780,z:260,r:180,o:.55}));
ov(S1,vig);ov(S1,'background:#050302',(d,t)=>d.style.opacity=ei(p(t,c1-.2,.18)))}

// ---------- 2. PAREDE REAL + MONA LISA ----------
const c2=w(7)-.14;
const PW=1440,k0=PW/640,HX=295*k0,HY=402*k0; // centro dos ganchos
function parede(S,z=0){el(S,img('parede.jpg',PW*1.7,'filter:brightness(.35) blur(8px)'),t=>({x:540,y:900,z:z-60})); // foto real em 3 planos
 el(S,img('parede.jpg',PW),t=>({x:540+PW/2-HX,y:900+PW*2661/1920/2-HY,z}));
 el(S,img('mold_e.jpg',128*k0,'box-shadow:14px 18px 40px #000'),t=>({x:540-HX+64*k0,y:900-HY+(244+167)*k0,z:z+46}));
 el(S,img('mold_d.jpg',180*k0,'box-shadow:-14px 18px 40px #000'),t=>({x:540-HX+(460+90)*k0,y:900-HY+(244+164)*k0,z:z+46}));}
const luz='background:radial-gradient(ellipse 46% 34% at 50% 45%,rgba(255,196,110,.30),rgba(255,170,80,.08) 55%,transparent 75%);mix-blend-mode:screen;';
const sombra='background:radial-gradient(ellipse 62% 47% at 50% 45%,transparent 30%,rgba(7,3,1,.9) 100%);';
{const S2=sc(c1,c2,2),off=w(4)-.06;
cam(S2,t=>{const a=eo(p(t,c1,1.0)),d=ei(p(t,c2-.2,.2));return{z:L(-200,-10,a)+(t-c1)*42+d*620,y:wob(t,1)*5,x:wob(t,4)*6,ry:L(5,0,a)+wob(t,6)*1.2,rx:wob(t,8)*.6,r:wob(t,2)*.35}});
parede(S2);
el(S2,img('mona.jpg',500,'box-shadow:0 34px 50px rgba(0,0,0,.8),0 6px 10px #000'),t=>{const sw=Math.sin((t-c1)*7)*Math.exp(-(t-c1)*3)*3,g=t-off;if(g<0)return{x:540,y:900,z:40,r:sw};const k=p(g,0,.5),q=ei(k);if(k>=1)return;return{x:540+L(0,1250,q)-Math.sin(Math.min(1,g/.16)*Math.PI)*24,y:900-Math.sin(k*Math.PI*.6)*150,z:40+Math.pow(k,1.4)*560,r:eo(cl(g/.2))*-9+q*46,ry:-q*35,b:Math.pow(k,2)*13}});
// contorno a giz e poeira
el(S2,'<svg width=520 height=730><rect x=12 y=12 width=496 height=706 fill=none stroke="#e0201b" stroke-width=7 stroke-dasharray="26 15"/></svg>',t=>{const k=eo(p(t,off+.38,.55));return k?{x:540,y:900,z:42,fn:i=>i.style.clipPath=`inset(0 0 ${100-k*100}% 0)`}:null});
for(let i=0;i<26;i++)el(S2,`<div style="width:${3+i%4*2}px;height:${3+i%4*2}px;border-radius:9px;background:#ffe7bd"></div>`,t=>{const g=t-off-.05;return g>0?{x:540+Math.sin(i*7.1)*260+g*(i%5-2)*26,y:900+Math.cos(i*3.7)*330+g*g*60+g*30,z:70+i%6*30,o:cl(.8-g*.5),b:i%3}:null});
T(S2,'A Mona Lisa','w',128,2,540,410,170,{});
T(S2,'some','w r',300,4,540,850,190,{s0:1.7,dy:0,bl:26,d:.28});
T(S2,'do Louvre','w',128,5,540,1345,170,{});
T(S2,'foto real da parede, 1911','s',38,off+.62,540,1445,170,{abs:1});
ov(S2,luz,(d,t)=>{const a=t-c1;d.style.opacity=a<.05?.3:a<.1?1:a<.15?.35:1});ov(S2,sombra);ov(S2,'background:#050302',(d,t)=>d.style.opacity=1-p(t,c1,.14))}

// ---------- 3. PICASSO ----------
const c3=w(12)-.14;
{const S3=sc(c2,c3,3);
cam(S3,t=>{const a=eo(p(t,c2,.8)),d=ei(p(t,c3-.2,.2));return{z:L(260,0,a)+(t-c2)*34+d*500,y:L(-260,0,a)+wob(t,1)*5,x:wob(t,3)*6,r:L(5,-1.5,a)+(t-c2)*.8,rx:4}});
el(S3,img('mesa.jpg',1900),()=>({x:540,y:960,z:-260}));
const F=(f,wd,x,y,r,z,dl,st='')=>el(S3,`<div class=foto>${img(f,wd,st)}</div>`,t=>{const k=eo(p(t,c2-.1+dl,.5));return{x,y:y+(1-k)*-160,z:z+(1-k)*420,r:r+(1-k)*14,b:(1-k)*8,br:.62}});
F('mapa.jpg',900,820,1500,9,-250,0,'filter:sepia(.5)');F('parede_foto.jpg',520,150,520,-9,-220,.02);F('porta.jpg',470,960,520,8,-200,.05,'filter:contrast(1.2) brightness(.9)');F('atelie.jpg',600,190,1330,6,-170,.09);
smoke(S3,2,1500,t=>({x:1000-t*8,y:1500,z:-100,o:.55}));smoke(S3,1,1500,t=>({x:60+t*8,y:1130,z:-120,o:.4}));
el(S3,img('picasso.png',1010,'filter:drop-shadow(0 22px 34px rgba(0,0,0,.8))'),t=>{const k=eo(p(t,c2+.12,.62));return{x:L(1500,600,k),y:1360+wob(t,2)*4,z:70,r:L(6,0,k),b:(1-k)*18}});
smoke(S3,0,1900,t=>({x:420+(t-c2)*50,y:1870,z:170,o:.85}));
T(S3,'A polícia interroga','w',104,7,540,330,150,{css:''});
T(S3,'até','w',104,10,250,462,150,{});
T(S3,'Picasso','w r',238,11,560,600,170,{s0:1.5,dy:0,bl:22,d:.28});
el(S3,`<div style="position:relative">${img('rasgo1.png',700)}<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:46px SE;color:#1b120c;padding-top:8px">Pablo Picasso, 29 anos</div></div>`,t=>{const t0=w(11)-.08,k=eo(p(t,t0,.4));return t>t0?{x:520,y:1395,z:200,r:-4,b:(1-k)*5,fn:i=>i.style.clipPath=`inset(-20px ${100-k*102}% -20px 0)`}:null},S3.tx);
ov(S3,vig);
ov(S3,'mix-blend-mode:soft-light;',(d,t)=>{const x=50+Math.sin((t-c2)*2.6)*13;d.style.background=`radial-gradient(ellipse 48% 44% at ${x}% 46%,rgba(255,214,150,.75),transparent 75%)`});}

// ---------- 4a. MAPA ----------
const c4=w(18)-.14;const A=[1199,2596],B=[2490,1872],MW=3520,MH=3740;
{const S4=sc(c3,c4,4);const pos=t=>eio(p(t,c3+.16,.98));
const at=k=>{const a=Math.sin(k*Math.PI)*-170;return[L(A[0],B[0],k)+a*.45,L(A[1],B[1],k)+a]};
cam(S4,t=>{const k=pos(t),[x,y]=at(k),a=eo(p(t,c3,.6)),d=ei(p(t,c4-.16,.16));return{x:x-540+60*(1-k),y:y-960-250,z:L(520,120,a)+(t-c3)*40-Math.sin(k*Math.PI)*180+d*420,rx:L(14,38,a),r:L(-14,-5,a)+k*9}});
el(S4,img('mapa.jpg',MW,'filter:brightness(.85) contrast(1.15) saturate(.8)'),()=>({x:MW/2,y:MH/2,z:0}));
const pts=[...Array(61).keys()].map(i=>at(i/60).join(',')).join(' ');
el(S4,`<svg width=${MW} height=${MH} style="overflow:visible"><polyline points="${pts}" fill=none stroke="#e0201b" stroke-width=13 stroke-linecap=round pathLength=1 stroke-dasharray=1 style="filter:drop-shadow(0 7px 6px rgba(0,0,0,.7))"/></svg>`,t=>({x:MW/2,y:MH/2,z:6,fn:i=>i.querySelector('polyline').style.strokeDashoffset=1-pos(t)}));
const pin=(P,t0)=>el(S4,'<div style="width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff7a6d,#c8140f 60%,#7a0806);box-shadow:0 0 0 16px rgba(224,32,27,.28),12px 26px 20px rgba(0,0,0,.7)"></div>',t=>{const k=bk(p(t,t0,.3));return t>t0?{x:P[0],y:P[1],z:14,s:k}:null});
pin(A,c3+.02);pin(B,c3+.98);
const pla=(P,s,t0,dx,dy)=>el(S4,`<div style="font:40px SE;background:#efe3c6;color:#1b120c;padding:14px 22px 8px;box-shadow:0 14px 24px rgba(0,0,0,.7)">${s}</div>`,t=>{const k=eo(p(t,t0,.3));return k?{x:P[0]+dx,y:P[1]+dy,z:30,r:-4,o:k,s:L(.8,1,k)}:null});
pla(A,'Museu do Louvre',c3+.05,-40,95);pla(B,'Rue de l’Hôpital-Saint-Louis',c3+.92,-30,105);
// quadro em pe viajando pela linha
el(S4,img('mona.jpg',190,'box-shadow:0 30px 34px rgba(0,0,0,.75)'),t=>{const k=pos(t),[x,y]=at(k);return{x,y:y-20,z:250+Math.abs(Math.sin(k*Math.PI*3))*26,rx:-50,r:-(L(-14,-5,1)+k*9)+Math.sin(k*20)*3}});
ov(S4,vig);ov(S4,'background:linear-gradient(rgb(8,3,1) 0%,rgb(8,3,1) 9%,rgba(8,3,1,.86) 17%,rgba(8,3,1,.72) 34%,transparent 52%)');
const H={par:null};const hud=document.createElement('div');hud.className='cam';hud.style.zIndex=9;S4.s.append(hud);
T(S4,'Ela passou','w',112,12,540,330,0,{par:hud});
el(S4,'<span class="w r" style="font-size:300px"><span style="font:italic 900 330px AI;font-stretch:80%;letter-spacing:-.04em">2</span> anos</span>',t=>{const t0=w(14)-.05;if(t<t0)return;const k=eo(p(t,t0,.3));return{x:540,y:530,s:L(1.5,1,k),b:(1-k)*22,o:cl(p(t,t0,.1))}},hud);
T(S4,'no quarto','w',112,16,540,722,0,{par:hud});}

// ---------- 4b/5a. JORNAL ----------
const c5=w(24)-.14;
{const S5=sc(c4,c5,5),JW=1500,JH=JW*2799/1920,q=JW/1280;
const O=[JW/2,JH/2],fx=(X,Y)=>[X*q-O[0]+540,Y*q-O[1]+960];
const [px,py]=fx(645,1105),m=w(21)-.2; // retrato -> quadrinhos
const [gx,gy]=fx(823,575);
cam(S5,t=>{const a=eo(p(t,c4,.6)),b=eio(p(t,m,.62)),d=ei(p(t,c5-.16,.16));return{x:L(px,gx,b)-540+wob(t,1)*5,y:L(L(py-200,py-70,a),gy+60,b)-960,z:L(-500,60,a)+(t-c4)*46+b*330+d*700,r:L(-12,-3.5,a)+b*6,rx:L(24,6,a),ry:wob(t,3)*1.4}});
el(S5,img('mesa.jpg',3600),()=>({x:540,y:900,z:-80}));
el(S5,img('jornal.jpg',JW,'filter:brightness(.82) contrast(1.08);box-shadow:0 30px 80px #000'),t=>{const k=eo(p(t,c4-.08,.42));return{x:540,y:960,z:(1-k)*600,r:(1-k)*-8,b:(1-k)*7}});
// retrato salta do papel (mesma posicao da pagina)
el(S5,img('peruggia.png',550*q,'filter:drop-shadow(0 26px 26px rgba(0,0,0,.7))'),t=>{const k=eo(p(t,c4+.3,.45));const[x,y]=fx(645,1115);return t>c4+.3?{x,y:y-k*22,z:k*95,s:1+k*.04}:null});
el(S5,`<svg width=900 height=900 style="overflow:visible"><path d="M470 60 C150 40 40 260 60 480 C80 760 300 860 500 835 C760 800 860 600 835 400 C810 170 640 50 400 78" fill=none stroke="#e0201b" stroke-width=15 stroke-linecap=round pathLength=1 stroke-dasharray=1 /></svg>`,t=>{const k=es(p(t,w(20)-.1,.45));return k?{x:px,y:py,z:40,s:.93,fn:i=>i.querySelector('path').style.strokeDashoffset=1-k}:null});
// lente sobre "un cadre qui gene"
const lens=t=>eo(p(t,m+.42,.45));
el(S5,`<svg width=1200 height=1300 style="overflow:visible"><polygon points="" fill="rgba(224,32,27,.42)"/><rect x=505 y=0 width=150 height=0 fill=none stroke="#e0201b" stroke-width=5 /></svg>`,t=>{const k=lens(t);return k?{x:gx,y:gy,z:20,o:k*.0}:null});
el(S5,`<div style="width:${222*q}px;height:${322*q}px;border:9px solid #e0201b;border-radius:34px;box-shadow:0 0 0 3000px rgba(10,4,2,.6),0 0 40px rgba(224,32,27,.8)"></div>`,t=>{const k=lens(t);return k?{x:gx,y:gy,z:22,s:L(1.35,1,k),o:k}:null});
ov(S5,vig);ov(S5,'background:linear-gradient(rgba(8,3,1,.9) 0%,rgba(8,3,1,.78) 26%,transparent 42%)');
const hud=document.createElement('div');hud.className='cam';hud.style.zIndex=9;S5.s.append(hud);const oo=m+.05;
T(S5,'de um','w',104,c4+.02,300,345,0,{abs:1,par:hud,out:oo});
T(S5,'vidraceiro','w r',196,20,540,480,0,{par:hud,s0:1.5,dy:0,bl:22,d:.28,out:oo});
el(S5,`<div style="position:relative">${img('rasgo3.png',800)}<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:50px SE;color:#1b120c;padding-top:8px">Vincenzo Peruggia</div></div>`,t=>{const t0=w(20)+.25,k=eo(p(t,t0,.35)),o=ei(p(t,oo,.2));return t>t0?{x:540,y:1440+o*300,r:3,o:1-o,b:o*8,fn:i=>i.style.clipPath=`inset(-20px ${100-k*102}% -20px 0)`}:null},hud);
T(S5,'que tinha','w',112,21,540,345,0,{par:hud});
T(S5,'trabalhado','w r',186,23,540,490,0,{par:hud,s0:1.4,dy:0,bl:22,d:.28});
T(S5,'reconstituição do jornal Excelsior, 1913','s',37,m+.6,540,1470,0,{abs:1,par:hud});}

// ---------- 5b. DE VOLTA A PAREDE ----------
{const S6=sc(c5,D+1,6);
cam(S6,t=>{const a=eo(p(t,c5,.9));return{z:L(170,-10,a)+(t-c5)*40,x:wob(t,4)*6,y:wob(t,1)*5,ry:L(-4,0,a)+wob(t,6)*1,r:wob(t,2)*.3}});
parede(S6);
el(S6,img('mona.jpg',500,'box-shadow:0 34px 50px rgba(0,0,0,.8),0 6px 10px #000'),t=>{const k=eo(p(t,c5-.02,.42)),g=t-c5-.34,sw=g>0?Math.sin(g*9)*Math.exp(-g*3.2)*5:0;return{x:L(-500,540,k),y:L(1150,900,k),z:L(620,40,k),r:L(-40,0,k)+sw,b:(1-k)*16}});
T(S6,'no','w',128,24,250,1330,170,{});
T(S6,'museu.','w r',250,25,590,1420,190,{s0:1.5,dy:0,bl:22,d:.28});
ov(S6,luz);ov(S6,sombra);
ov(S6,'',(d,t)=>{const k=es(p(t,D-.75,.7));d.style.background=`radial-gradient(ellipse ${L(120,34,k)}% ${L(100,24,k)}% at 50% 42%,transparent 40%,rgba(5,2,1,${.96*k}) 100%)`})}

// ---------- acabamento ----------
const G=[0,1,2,3].map(k=>{const d=document.createElement('div');d.style.cssText=`position:absolute;inset:0;z-index:50;background:url(img/grao${k}.jpg);mix-blend-mode:soft-light;opacity:.34`;document.body.append(d);return d});
const P=[...Array(22).keys()].map(i=>{const d=document.createElement('div');d.style.cssText=`position:absolute;z-index:49;width:${3+i%4*2}px;height:${3+i%4*2}px;border-radius:50%;background:#ffe9c4;filter:blur(${1+i%3}px)`;document.body.append(d);return d});
window.seek=t=>{for(const u of UP)u(t);const g=Math.floor(t*15)%4;G.forEach((d,k)=>d.style.display=k==g?'block':'none');P.forEach((d,i)=>{const x=(i*197+t*(14+i%5*9))%1120-20,y=(i*331-t*(20+i%7*8)+4000)%1960-20;d.style.transform=`translate(${x}px,${y}px)`;d.style.opacity=.16+.3*Math.abs(Math.sin(i+t*1.3))});return 0};
window.cuts=[c1,c2,c3,c4,c5];
window.ready=(async()=>{await Promise.all(['italic 800 50px PI','italic 900 50px PI','italic 900 50px AI','50px SE'].map(f=>document.fonts.load(f)));await Promise.all([...document.images].map(i=>i.decode().catch(()=>console.error('img',i.src))));seek(0)})();
