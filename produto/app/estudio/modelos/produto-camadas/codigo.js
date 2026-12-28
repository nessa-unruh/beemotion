// Código do exemplo original de produto em camadas, em HTML e CSS. Não roda aqui: leia para ver câmera, foco, mola de abertura, queda de camada e migalhas.
// ls: cada camada tem fy (altura fechada), ay (altura aberta) e giro. mola abre, potência de 2,4 fecha com pressa. Nomes e textos foram trocados.
const C=BRAND.cores,F="'Lilita One'";
const WS=s=>TL.words.filter(w=>w[3]===s).map(w=>w[1]);
const HK=WS(0),RB=WS(1),GO=WS(2),GR=WS(3),CO=WS(4),CT=WS(6);
const CUT=[0,2.5,6.5,11,16,20,21.5,26];
const BX=540,CHAO=1480;
/* ---------- peças ---------- */
const L=(n,W,fy,ay,r=0,x={})=>({n,W,fy,ay,r,...x});
const DIM={pao_base:[1542,403],barbecue_camada:[1610,358],blend_160g:[1452,513],bacon_fatias:[1682,366],cream_cheese_camada:[1505,384],cebola_crispy:[1681,395],pao_topo:[1516,589],...(window.DIM2||{})};
const BASE=()=>L('pao_base',770,1377,1405,0),TOPO=(fy=865,ay=385)=>L('pao_topo',770,fy,ay,3);
const BUR={
 pa:{img:'pa_b',w:920,h:749,ls:[BASE(),L('barbecue_camada',730,1285,1270,-1.2),L('blend_160g',745,1220,1115,1.5),L('bacon_fatias',900,1105,930,-2.5),L('cream_cheese_camada',745,1070,775,2),L('cebola_crispy',850,995,615,-2),TOPO()]},
 pb:{img:'pb',w:860,h:757,ls:[BASE(),L('blend_160g',745,1250,1210,1.2),L('gorgonzola_camada',830,1130,1000,-1.5),L('geleia_bacon',800,1040,720,1.5),TOPO(870,420)]},
 pc:{img:'pc',w:960,h:650,ls:[BASE(),L('blend_160g',745,1262,1262,0),L('cebola_caramelizada',800,1165,1165,1),L('bacon_fatias',900,1125,1125,-2),L('blend_160g',745,1035,1035,0),L('cheddar_derretido',800,985,985,1),TOPO(765,765)]},
 pd:{img:'pd',w:900,h:720,ls:[BASE(),L('barbecue_camada',730,1290,1290,1.2),L('blend_160g',745,1220,1165,-1.5),L('cheddar_derretido',780,1140,1015,1.5),L('bacon_fatias',900,1065,850,-2.5),L('mucarela_empanada',745,985,665,2),TOPO(845,385)]}};
const grupo=k=>{const b=BUR[k];return `<div id="g_${k}" class="abs" style="inset:0;display:none">
 ${b.ls.map((l,i)=>{const h=l.W*DIM[l.n][1]/DIM[l.n][0];l.h=h;return `<img id="${k}${i}" class="abs" src="${asset(l.n+'.png')}" style="left:${BX-l.W/2}px;top:${-h/2}px;width:${l.W}px;height:${h}px">`}).join('')}
 <div id="${k}H" class="abs" style="left:${BX-b.w/2}px;top:${CHAO+14-b.h}px;width:${b.w}px;height:${b.h}px;transform-origin:50% 98%"><img id="${k}I" src="${asset(b.img+'.png')}" style="width:100%;height:100%"><div id="${k}Z" class="abs" style="inset:0;-webkit-mask:url(${asset(b.img+'.png')}) 0 0/100% 100%;mix-blend-mode:screen"></div></div></div>`};
/* ---------- fundos minimalistas: gradiente + textura + um elemento gráfico ---------- */
const FUN={
 preto:{g:'radial-gradient(ellipse 95% 62% at 50% 56%,#3a2f1d 0%,#1d1a15 46%,#0e0d0c 100%)',tx:.55},
 amar:{g:'radial-gradient(ellipse 100% 64% at 50% 54%,#FFD94D 0%,#FFC400 46%,#F0A000 100%)',tx:.5},
 mad:{g:'radial-gradient(ellipse 100% 64% at 50% 56%,#B4683C 0%,#8A4B2A 45%,#4A2412 100%)',tx:.6}};
const fundo=(id,k)=>`<div id="${id}" class="abs" style="inset:0;display:none;background:${FUN[k].g}"><div class="abs" style="inset:-60px;background:url(${asset('textura.jpg')}) 0 0/1200px 2040px;mix-blend-mode:${k==='preto'?'overlay':'soft-light'};opacity:${k==='preto'?.7:.75}"></div></div>`;
const disco=(id,g,d=960,y=1010)=>`<div id="${id}" class="abs" style="left:${540-d/2}px;top:${y-d/2}px;width:${d}px;height:${d}px;border-radius:50%;background:${g};overflow:hidden"><div class="abs" style="inset:0;background:url(${asset('textura.jpg')}) 0 0/1100px;mix-blend-mode:soft-light;opacity:.8"></div></div>`;
/* anel de texto que gira em volta do disco */
const anel=(id,txt,r,cor,y=1010,fs=46)=>`<svg id="${id}" class="abs" style="left:${540-r-70}px;top:${y-r-70}px;overflow:visible" width="${2*r+140}" height="${2*r+140}"><defs><path id="${id}p" d="M ${r+70},${70} a ${r},${r} 0 1,1 -0.1,0"/></defs><text font-family="Lilita One" font-size="${fs}" fill="${cor}" textLength="${(2*Math.PI*r-6).toFixed(0)}" lengthAdjust="spacing"><textPath href="#${id}p">${txt}</textPath></text></svg>`;
const faixa=(id,t,y,fs,css)=>`<div id="${id}" class="abs" style="left:0;top:${y}px;white-space:nowrap;font:400 ${fs}px/1 ${F};${css}">${(t+' × ').repeat(8)}</div>`;
const corre=(id,t,v)=>{const e=q(id),w=e._w||(e._w=e.scrollWidth/8);e.style.transform=`translateX(${v>0?-w+((t*v)%w):-((t*-v)%w)}px)`};
const xis=(id,n,cor)=>`<div id="${id}">${[...Array(n)].map((_,i)=>`<div class="abs xz" style="font:400 100px/1 ${F};color:${cor}">×</div>`).join('')}</div>`;
function andaX(id,t,cam,op=1,cx=540,cy=1000){[...q(id).children].forEach((e,i)=>{seed=i*77+13;const a=i/q(id).children.length*6.283+rnd()*.5,R=560+rnd()*330,z=.4+rnd()*.9,s=(.75+rnd()*1.25)*z,x=cx+Math.cos(a)*R*.86,y=cy+Math.sin(a)*R*1.15+Math.sin(t*1.1+i)*22;e.style.transform=`translate(${x-30-cam.x*z}px,${y-50-cam.y*z}px) rotate(${t*(i%2?26:-20)+i*40}deg) scale(${s*(1+(cam.s-1)*z)})`;e.style.opacity=op;e.style.filter=z>1?`blur(${(z-1)*9}px)`:''})}
/* ---------- textos ---------- */
const txt=(id,h,y,fs,css='')=>`<div id="${id}" class="abs c" style="top:${y}px;font:400 ${fs}px/.92 ${F};white-space:nowrap;${css}">${h}</div>`;
const selo=(id,h,esc)=>`<div id="${id}" class="abs c" style="top:1345px;opacity:0"><span style="display:inline-block;padding:20px 44px 28px;border-radius:22px;background:${esc?C.preto:C.amarelo};color:${esc?'#fff':C.preto};font:400 104px/1 ${F};white-space:nowrap;box-shadow:0 18px 40px rgba(0,0,0,.35)">${h}</span></div>`;
function entraSelo(id,t,a,b,g=-2){const p=P(t,a-.08,a+.2),s=ei(P(t,b-.18,b-.05));q(id).style.opacity=p>0&&s<1?1-s:0;q(id).style.transform=`translateY(${(1-eo5(p))*90-s*50}px) rotate(${g*(1+(1-eo5(p))*2)}deg) scale(${lerp(.7,1,back(p,1.6))})`}
function entraT(id,t,a,b,de=1.3){const p=P(t,a-.08,a+.24),s=ei(P(t,b-.22,b));q(id).style.opacity=p>0&&s<1?Math.min(1,p*3)*(1-s):0;q(id).style.transform=`translateY(${(1-eo5(p))*40-s*60}px) scale(${lerp(de,1,eo5(p))*(1+s*.12)})`}
const mola=(p,k=3.2,f=1.5)=>p<=0?0:p>=1?1:1-Math.exp(-k*2.2*p)*Math.cos(f*Math.PI*2*p)*(1-p);
/* ---------- partículas ---------- */
const MG=[];for(let i=0;i<110;i++){seed=i*17+3;const a=-Math.PI*(.04+.92*rnd()),z=rnd(),v=(520+1350*rnd())*(.6+.9*z);MG.push({x:(rnd()-.5)*640,y:-rnd()*560,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:(2.2+8*rnd()*rnd())*(.6+1.5*z),z,rot:rnd()*6,vr:(rnd()-.5)*16,c:rnd(),lasca:rnd()<.16,n:3+Math.floor(rnd()*3),k:[rnd(),rnd(),rnd(),rnd(),rnd(),rnd()]})}
const PAL={crosta:[[222,150,62],[176,96,32],[92,42,20]],molho:[[150,30,14],[110,20,10],[190,60,25]],ched:[[255,178,30],[245,150,10],[200,100,20]]};
function migalhas(cx,dt,cam,frente,pal='crosta',lasca=null,q0=1){if(dt<0||dt>1.8)return;const g=2300;
 MG.forEach((m,idx)=>{if(idx/110>q0||(m.z>.62)!==frente)return;const ar=Math.exp(-1.3*dt),X=BX+m.x+m.vx*(1-ar)/1.3,Y=CHAO-60+m.y+m.vy*(1-ar)/1.3+.4*g*dt*dt;if(Y>2100)return;
  const px=540+(X-540-cam.x)*cam.s,py=960+(Y-960-cam.y)*cam.s,s=m.s*cam.s;cx.save();cx.translate(px,py);cx.rotate(m.rot+m.vr*dt);cx.globalAlpha=1-P(dt,1.4,1.8);
  const b=Math.max(0,(m.z-.8)*26);if(b>1)cx.filter=`blur(${b.toFixed(1)}px)`;
  if(m.lasca&&lasca&&q(lasca)){const im=q(lasca),W=s*13;cx.drawImage(im,-W/2,-W*.45,W,W*im.naturalHeight/im.naturalWidth)}
  else{const T=PAL[pal],c=m.c<.55?T[0]:m.c<.8?T[1]:T[2];const gr=cx.createLinearGradient(-s,-s,s,s);gr.addColorStop(0,`rgb(${c.map(v=>Math.min(255,v*1.35)|0)})`);gr.addColorStop(1,`rgb(${c.map(v=>v*.5|0)})`);cx.fillStyle=gr;cx.beginPath();
   if(pal==='molho')cx.ellipse(0,0,s*1.3,s*.9,0,0,7);else for(let k=0;k<m.n+3;k++){const an=k/(m.n+3)*6.283,r=s*(.6+.6*m.k[k%6]);cx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}cx.fill()}
  cx.restore()})}
function brasas(cx,t,f,x0=540,y0=1050,n=60){for(let i=0;i<n;i++){seed=i*51+9;const per=.7+rnd()*1.1,u=((t+rnd()*3)%per)/per,a=-Math.PI*(.15+.7*rnd()),v=300+500*rnd(),x=x0+(rnd()-.5)*560+Math.cos(a)*v*u*.7,y=y0+Math.sin(a)*v*u+Math.sin(u*9+i)*14;cx.globalAlpha=f*(1-u)*.95;cx.fillStyle=u<.3?'#ffe9a8':u<.6?'#ffa733':'#e2501a';cx.beginPath();cx.arc(x,y,(1.4+3.4*rnd())*(1-u*.5),0,7);cx.fill()}cx.globalAlpha=1}
/* ---------- câmera ---------- */
const trilhaCam=(t,K)=>{if(t<=K[0][0])return K[0].slice(1,4);for(let i=0;i<K.length-1;i++){const A=K[i],B=K[i+1];if(t>=A[0]&&t<B[0]){const p=(B[4]||eio)(P(t,A[0],B[0]));return [1,2,3].map(j=>lerp(A[j],B[j],p))}}return K[K.length-1].slice(1,4)};
const lin=x=>x,cor=(y)=>y-900;
/* instantes de impacto do vídeo inteiro: [tempo, força] */
const GRa=12.27,GRb=13.0,GRt=15.5;
const IMP=[[.5,1],[6.0,1],[10.5,.8],[11.35,.75],[GRa,.7],[GRb,.85],[GRt,.9],[19.5,.9]];
function tremor(t,c){for(const [i,f] of IMP){const k=t-i;if(k>0&&k<.45){const e=Math.exp(-9*k)*f;c.y+=Math.sin(k*62)*17*e;c.x+=Math.cos(k*49)*8*e;c.s*=1+.028*e}}return c}
/* aplica pose nas camadas; pose(i,l) -> {x,y,r,b,s,br,o} ou null */
function pinta(k,pose){BUR[k].ls.forEach((l,i)=>{const e=q(k+i),p=pose&&pose(i,l);if(!p||p.o===0){e.style.display='none';return}e.style.display='block';e.style.opacity=p.o===undefined?1:p.o;
 e.style.transform=`translate(${p.x||0}px,${p.y}px) rotate(${p.r||0}deg) scale(${p.sx||p.s||1},${p.sy||p.s||1})`;const b=p.b||0,br=p.br||1;e.style.filter=(br!==1?`brightness(${br.toFixed(3)})`:'')+(b>.5?` blur(${b.toFixed(1)}px)`:' drop-shadow(0 20px 14px rgba(20,6,0,.42))')})}
function heroi(k,on,u=9,luz=true){q(k+'H').style.display=on?'block':'none';if(!on)return;const sq=u<1?Math.exp(-10*u)*Math.cos(u*34)*.06:0;q(k+'H').style.transform=`scale(${1+sq},${1-sq})`;const g=lerp(-30,130,eio(P(u,.25,1.5)));q(k+'Z').style.background=luz&&g>-30&&g<130?`linear-gradient(105deg,transparent ${g-16}%,rgba(255,232,185,.4) ${g}%,transparent ${g+16}%)`:'none'}
const foco=(i,f,at)=>i===f?{b:0,br:1,s:1+.05*at}:{b:Math.min(9,2.5+Math.abs(i-f)*3)*at,br:1-.16*at,s:1};
const boia=(t,i,a)=>[Math.sin(t*2.3+i*1.1)*7*a,Math.sin(t*1.6+i)*1.1*a];

/* ============ CENAS ============ */
const CENAS=[
/* 1. gancho */{g:'pa',f:'f0',cam:t=>{let s=lerp(1.5,1,eo5(P(t,0,.55)))*lerp(1,1.07,eio(P(t,.5,2.3))),y=lerp(-230,0,eo5(P(t,0,.55)));const k=ei(P(t,2.2,2.5));return {x:0,y:y+150*k,s:s*lerp(1,2.7,k)}},
 anim(t,c){const land=t>=.5;heroi('pa',land,t-.5);pinta('pa',land?null:(i,l)=>{const p=P(t,-.62+i*.03,.16+i*.05);return{x:(1-p)*(i%2?70:-60),y:l.fy-(1-p*p)*(360+i*235),r:(1-p)*(i%2?-13:11),b:(1-p)*(i>4?7:3)}});
  const d=back(P(t,.44,.8),1.5),k=ei(P(t,2.2,2.5));q('d0').style.transform=`translateY(${-c.y*.5}px) scale(${d*(1+(c.s-1)*.7)})`;q('d0').style.opacity=t>.44?1:0;
  q('an0').style.transform=`rotate(${t*16}deg) scale(${lerp(.8,1,eo5(P(t,.55,1)))*(1+(c.s-1)*.7)})`;q('an0').style.opacity=P(t,.55,.8)*(1-k);andaX('x0',t,c,P(t,.5,.8)*(1-k));
  [...document.querySelectorAll('.hw')].forEach((e,i)=>{const p=P(t,HK[i]-.09,HK[i]+.2);e.style.opacity=p>0?1:0;e.style.transform=`translateY(${(1-eo5(p))*54}px) scale(${lerp(1.14,1,eo5(p))})`});
  const o=ei(P(t,2.2,2.42));q('hk').style.opacity=1-o;q('hk').style.transform=`scale(${1+o*.5})`}},
/* 2. Produto A: abre em camadas */{g:'pa',f:'f1',cam:t=>{const A=[RB[2]-.42,0,0,1],l=BUR.pa.ls,u=t-2.5;if(t<A[0])return{x:0,y:lerp(120,0,eo5(P(u,0,.5))),s:lerp(2.1,1,eo5(P(u,0,.5)))};
   const v=trilhaCam(t,[A,[RB[2]+.08,18,cor(l[4].ay),1.42],[RB[4]-.18,-14,cor(l[4].ay)+10,1.47,lin],[RB[4]+.2,-26,cor(l[3].ay),1.42],[RB[6]-.18,14,cor(l[3].ay)+8,1.46,lin],[RB[6]+.22,22,cor(l[5].ay),1.42],[5.7,-6,cor(l[5].ay)+10,1.48,lin],[6.04,0,0,1],[6.5,0,0,1.04,eo]]);return{x:v[0],y:v[1],s:v[2]}},
 anim(t,c){const ab=RB[2]-.42,fe=6,fc=t<ab||t>=fe;heroi('pa',fc,t>=fe?t-fe:9);const f=t<RB[4]-.05?4:t<RB[6]-.05?3:5,at=t<ab+.15||t>5.72?0:clamp((c.s-1.12)/.25);
  pinta('pa',fc?null:(i,l)=>{const a=t<5.74?mola(P(t,ab+i*.018,ab+i*.018+.85)):1-Math.pow(P(t,5.74,fe),2.4),[fl,fr]=boia(t,i,a);return{y:lerp(l.fy,l.ay,a)+fl,r:l.r*a+fr,...foco(i,f,at)}});
  corre('m1a',t,90);corre('m1b',t,-90);corre('m1c',t,90);['m1a','m1b','m1c'].forEach(m=>q(m).style.opacity=1-.55*clamp((c.s-1)/.4));andaX('x1',t,c);
  t<5.98?entraT('t1',t,RB[0],ab+.15):entraT('t1',t,6.04,99);entraSelo('s1a',t,RB[2],RB[4]);entraSelo('s1b',t,RB[4],RB[6],2);entraSelo('s1c',t,RB[6],5.86)}},
/* 3. Produto B: monta de baixo para cima, com maçarico no queijo */{g:'pb',f:'f2',cam:t=>{const l=BUR.pb.ls,v=trilhaCam(t,[[6.5,0,-120,1.55],[6.95,0,0,1,eo5],[GO[1]-.38,0,0,1.03,lin],[GO[1]+.12,20,cor(l[2].ay)+30,1.45],[GO[4]-.18,-20,cor(l[2].ay)+20,1.56,lin],[GO[4]+.2,0,cor(l[3].ay)+40,1.38],[10.1,0,cor(l[3].ay)+60,1.42,lin],[10.5,0,0,1],[11,0,0,1.05,eo]]);return{x:v[0],y:v[1],s:v[2]}},
 anim(t,c){const ab=GO[1]-.4,fe=10.5,fc=t<ab||t>=fe;heroi('pb',fc,t>=fe?t-fe:t-6.7);q('pbI').style.filter=t<7?`brightness(${lerp(.04,1,eo(P(t,6.55,6.85)))})`:'none';
  const gj=GO[4]-.12,f=t<gj?2:3,at=t<ab+.15||t>10.2?0:clamp((c.s-1.12)/.25);
  pinta('pb',fc?null:(i,l)=>{const a=t<10.22?mola(P(t,ab+i*.02,ab+i*.02+.8)):1-Math.pow(P(t,10.22,fe),2.4),[fl,fr]=boia(t,i,a);let y=lerp(l.fy,l.ay,a)+fl;if(i===3)y-=(1-mola(P(t,gj,gj+.6)))*900*(t>ab+.3?1:P(t,ab,ab+.3));if(i===4)y-=(t<gj+.1?700*P(t,ab,ab+.35):700*(1-eo5(P(t,gj+.1,gj+.75))));
   const o=foco(i,f,at);if(i===2){const q0=P(t,GO[2]-.3,GO[2]+.6);o.br=lerp(1.06,1,q0)+.16*Math.sin(Math.PI*q0)*(1+.2*Math.sin(t*50))}return{y,r:l.r*a+fr,...o}});
  const d=t<ab+.3?back(P(t,6.55,6.95),1.4)*(1-ei(P(t,ab-.05,ab+.25))):back(P(t,10.34,10.7),1.4);q('d2').style.transform=`translateY(${-c.y*.5}px) scale(${d*(1+(c.s-1)*.6)})`;andaX('x2',t,c);
  /* chama varre o queijo da direita para a esquerda */
  const fa=GO[2]-.5,fb=GO[4]-.2,tx=lerp(230,860,eio(P(t,fa,fb)))+Math.sin(t*61)*5,on=P(t,fa,fa+.14)*(1-P(t,fb-.12,fb));q('ch').style.opacity=on;q('ch').style.transform=`translate(${tx-1092}px,${955-332+Math.sin(t*47)*4}px) rotate(${15+Math.sin(t*5)*2}deg) scale(${1+.05*Math.sin(t*73)},${1.25+.12*Math.sin(t*57)})`;q('cg').style.opacity=on*(.8+.2*Math.sin(t*44));q('cg').style.transform=`translate(${tx-400}px,${955-260}px)`;q('_br')[1]=540+(tx-540-c.x)*c.s;q('_br')[0]=on;
  t<10.4?entraT('t2',t,GO[0],ab+.1):entraT('t2',t,10.54,99);entraSelo('s2a',t,GO[1],GO[2]);entraSelo('s2b',t,GO[2],GO[4],2);entraSelo('s2c',t,GO[4],10.4)}},
/* 4. Produto C: dois blends caem, 160 vira 320 */{g:'pc',f:'f3',cam:t=>{const v=trilhaCam(t,[[11,0,0,1.12],[11.35,0,0,1,eo],[12.0,0,0,1.02,lin],[12.3,0,40,1.06],[14.35,0,30,1.08,lin],[GR[7]+.15,-10,cor(BUR.pc.ls[5].fy)+60,1.5],[15.2,14,cor(BUR.pc.ls[5].fy)+70,1.58,lin],[15.5,0,0,1],[16,0,0,1.05,eo]]);return{x:v[0],y:v[1],s:v[2]}},
 anim(t,c){const sai=11.98,fe=GRt,fc=(t<sai&&t>=11)||t>=fe,b=BUR.pc.ls;heroi('pc',fc,t>=fe?t-fe:t-11.35);if(t<11.35)q('pcH').style.transform=`translateY(${-(1-Math.pow(P(t,10.98,11.35),1.8))*1500}px) rotate(${(1-P(t,10.98,11.35))*7}deg)`;
  /* chegada de cada camada */const ch=[0,GRa,12.72,12.86,GRb,GR[7]+.1,fe];
  pinta('pc',fc?null:(i,l)=>{if(i===0)return{y:l.fy};const sob=P(t,sai,sai+.22);if(t<sai+.22&&i>0)return{y:l.fy-ei(sob)*1700,r:sob*(i%2?-10:8)};const dur=i===6?.42:i===5?.45:.32,p=P(t,ch[i]-dur,ch[i]);if(p<=0)return null;const u=t-ch[i],sq=u>0&&u<.5?Math.exp(-11*u)*Math.cos(u*36)*.09:0;const at=clamp((c.s-1.12)/.3);
    if(i===5){const m=eo(P(u,0,.5));return{y:l.fy-(1-Math.pow(p,1.8))*1300-(1-m)*18,sx:lerp(.86,1,m)*(1+sq),sy:lerp(.7,1.04,m)*(1-sq),r:l.r}}
    return{y:l.fy-(1-Math.pow(p,1.8))*1500,r:(1-p)*(i%2?-12:12)+l.r,sx:1+sq,sy:1-sq,b:i<4?at*3:0}});
  corre('m3a',t,100);corre('m3b',t,-100);andaX('x3',t,c);entraT('t3',t,GR[0],12.12);
  const n=t<GRb?160:Math.round(lerp(160,320,eo(P(t,GRb,GRb+.4))));q('nn').textContent=n;const np=t<GRb?P(t,GRa,GRa+.25):1,pu=t>=GRb?Math.exp(-7*(t-GRb))*.16:0,so=ei(P(t,GR[7]-.3,GR[7]-.05)),vo=P(t,15.5,15.75);
  q('ng').style.opacity=t<15.5?(np>0?1-so:0):Math.min(1,vo*3);q('ng').style.transform=`translateY(${-so*120}px) scale(${(t<15.5?lerp(1.5,1,eo5(np)):lerp(1.3,1,eo5(vo)))*(1+pu)})`;
  entraSelo('s3a',t,GR[2],GR[5]);entraSelo('s3b',t,GR[6],15.42,2)}},
/* 5. Produto D */{g:'pd',f:'f4',cam:t=>{const l=BUR.pd.ls,v=trilhaCam(t,[[16,-300,0,1.25],[16.4,0,0,1,eo5],[CO[2]-.36,0,0,1.03,lin],[CO[2]+.14,24,cor(l[5].ay),1.42],[CO[4]-.18,-22,cor(l[5].ay)+12,1.5,lin],[CO[4]+.2,-20,cor(l[4].ay),1.42],[19.2,20,cor(l[4].ay)+30,1.48,lin],[19.5,0,0,1],[20,0,0,1.05,eo]]);return{x:v[0],y:v[1],s:v[2]}},
 anim(t,c){const ab=CO[2]-.4,fe=19.5,fc=t<ab||t>=fe;heroi('pd',fc,t>=fe?t-fe:t-16.3);const e=eo5(P(t,15.98,16.4));if(t<ab)q('pdH').style.transform=`translateX(${(1-e)*1000}px) rotate(${(1-e)*24}deg)`;
  const f=t<CO[4]-.05?5:4,at=t<ab+.15||t>19.24?0:clamp((c.s-1.12)/.25);
  pinta('pd',fc?null:(i,l)=>{const a=t<19.24?mola(P(t,ab+i*.018,ab+i*.018+.85)):1-Math.pow(P(t,19.24,fe),2.4),[fl,fr]=boia(t,i,a);return{x:(i%2?46:-46)*a*(1-at*.6),y:lerp(l.fy,l.ay,a)+fl,r:l.r*a*1.6+fr,...foco(i,f,at)}});
  const d=back(P(t,16.05,16.45),1.4);q('d4').style.transform=`translateY(${-c.y*.5}px) scale(${d*(1+(c.s-1)*.6)})`;q('an4').style.transform=`rotate(${-t*16}deg) scale(${lerp(.8,1,d)*(1+(c.s-1)*.6)})`;q('an4').style.opacity=clamp(d);andaX('x4',t,c);
  /* respingo de barbecue atravessa o quadro na palavra */
  const u=t-(CO[6]-.12);q('rs').style.opacity=u>0&&u<.62?1-P(u,.42,.62):0;q('rs').style.transform=`translate(${lerp(-760,240,eo(P(u,0,.6)))}px,${-Math.sin(P(u,0,.6)*Math.PI)*120+P(u,.3,.62)*160}px) rotate(${lerp(-16,14,P(u,0,.6))}deg) scale(${lerp(.8,1.12,P(u,0,.6))})`;
  t<19.4?entraT('t4',t,CO[0],ab+.1):entraT('t4',t,19.54,99);entraSelo('s4a',t,CO[2],CO[4]);entraSelo('s4b',t,CO[4],CO[6],2);entraSelo('s4c',t,CO[6],19.42)}},
]; // depois: os produtos juntos em grade, a pergunta e a chamada parada
