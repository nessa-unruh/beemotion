/* "Silêncio": cenas desenhadas no canvas do motor. Mundo 1080x1920; câmera com planos (k = proximidade). */
const DUR_=30.5, X0=28, Y0=340;                       // canto da imagem do Nestor (1024x1536) no mundo
const CX=x=>X0+x, CY=y=>Y0+y;
const ruido=(t,s=0)=>Math.sin(t*31.7+s*9)*.5+Math.sin(t*53.3+s*4)*.3+Math.sin(t*87.1+s)*.2;
const assenta=(x,f=3.2,d=7)=>x<0?0:Math.exp(-d*x)*Math.cos(f*2*Math.PI*x);         // 1 -> 0 com sobra
const suave=x=>x*x*(3-2*x);
/* versões desfocadas, uma vez só */
const BL={};
function borrada(n,r,esc=.5,filtro=''){const k=n+r+filtro;if(BL[k])return BL[k];const i=IM[n],m=r*2.5,c=document.createElement('canvas');c.width=Math.ceil((i.width+2*m)*esc);c.height=Math.ceil((i.height+2*m)*esc);const g=c.getContext('2d');g.filter=`blur(${r*esc}px) ${filtro}`;g.drawImage(i,m*esc,m*esc,i.width*esc,i.height*esc);return BL[k]={c,m,w:i.width+2*m,h:i.height+2*m}}
/* câmera */
let K={x:540,y:960,z:1,r:0,tx:0,ty:0};
function plano(k,f,g=bx){const z=1+(K.z-1)*k;g.save();g.translate(540+K.tx*k,960+K.ty*k);g.rotate(K.r*Math.PI/180);g.scale(z,z);g.translate(-(540+(K.x-540)*k),-(960+(K.y-960)*k));f(g);g.restore()}
function sacode(lt,t0,a=22,d=.6){const x=lt-t0;if(x<0||x>d)return;const e=a*Math.exp(-7*x);K.tx+=e*Math.sin(x*71);K.ty+=e*Math.cos(x*59);K.r+=e*.03*Math.sin(x*47)}
/* sala */
function sala(t,{buraco=false,blur=0,k=.82,quadro=0,semQuadro=false}={}){const S=1.32;plano(k,g=>{const n='sala_limpa',w=1024*S,h=1536*S,x=540-w/2,y=960-h/2;
  if(blur){const b=borrada(n,blur,.35);g.drawImage(b.c,x-b.m*S,y-b.m*S,b.w*S,b.h*S)}else g.drawImage(IM[n],x,y,w,h);
  if(buraco){const e=S,im=blur?borrada('buraco',blur,.35):null,X=x+507*S,Y=y+690*S+20;im?g.drawImage(im.c,X-im.w*e/2,Y-im.h*e/2,im.w*e,im.h*e):g.drawImage(IM.buraco,X-IM.buraco.width*e/2,Y-IM.buraco.height*e/2,IM.buraco.width*e,IM.buraco.height*e)}
  if(!buraco&&!semQuadro){const q=blur?borrada('quadro',blur,.5):null,qx=x+(335+178)*S,qy=y+397*S;g.save();g.translate(qx,qy);g.rotate(quadro*Math.PI/180);g.shadowColor='rgba(8,16,22,.6)';g.shadowBlur=26*K.z;g.shadowOffsetY=16*K.z;g.shadowOffsetX=12*K.z;
   q?g.drawImage(q.c,(-178-q.m)*S,-q.m*S,q.w*S,q.h*S):g.drawImage(IM.quadro,-178*S,0,356*S,222*S);g.restore()}})}
/* feixe de sol e poeira no ar */
function sol(t,a=1){bx.save();bx.globalCompositeOperation='screen';for(const [o,w,al] of [[0,210,.13],[330,150,.09]]){const g=bx.createLinearGradient(0,300,900,1500);g.addColorStop(0,`rgba(255,190,96,${al*a})`);g.addColorStop(1,'rgba(255,170,70,0)');bx.fillStyle=g;const s=Math.sin(t*.7+o)*14;bx.beginPath();bx.moveTo(-60,140+o+s);bx.lineTo(-60,140+o+w+s);bx.lineTo(1140,1250+o+w*2.1);bx.lineTo(1140,1250+o);bx.fill()}
 for(let i=0;i<46;i++){const x=(hash(i*5+1)*1180+t*(6+hash(i)*16))%1180-50,y=((hash(i*5+2)*1700-t*(5+hash(i*3)*18))%1700+1700)%1700+80,r=1.4+hash(i*5+3)*3.4;bx.fillStyle=`rgba(255,214,150,${a*(.12+.42*Math.abs(Math.sin(t*.9+i*2)))})`;bx.beginPath();bx.arc(x,y,r,0,7);bx.fill()}bx.restore()}
function sombraChao(g,x,y,w,h,a){g.save();g.translate(x,y);g.scale(1,h/w);const s=g.createRadialGradient(0,0,0,0,0,w/2);s.addColorStop(0,`rgba(28,10,2,${a})`);s.addColorStop(.6,`rgba(28,10,2,${a*.55})`);s.addColorStop(1,'rgba(28,10,2,0)');g.fillStyle=s;g.beginPath();g.arc(0,0,w/2,0,7);g.fill();g.restore()}
/* desenho com corpo mole: fatias horizontais, pé fixo. base = y (na imagem) que não se move */
function mole(g,im,x,y,s,{base,sy=1,sx=1,incl=0,resp=0,peito=.45,onda=0,t=0,flip=false}={}){const w=im.width,h=im.height,F=6;g.save();g.translate(x,y);if(flip)g.scale(-1,1);const sup=(b,yy)=>clamp((b-yy)/b);
 let ant=null;const pos=yy=>{const u=sup(base,yy);const dy=yy<base?(base-yy)*(sy-1):0;return yy-dy-resp*7*suave(clamp(u*1.6))};
 for(let yy=0;yy<h;yy+=F){const hh=Math.min(F+1,h-yy),u=sup(base,yy),a=pos(yy),b=pos(yy+F),larg=1+(1-sy)*.55*Math.sin(Math.min(1,u*1.3)*Math.PI)*(yy<base?1:0)+resp*.012*Math.exp(-Math.pow((yy/h-peito)/.12,2)),lw=w*larg*sx,dx=incl*u*u+onda*Math.sin(yy*.02+t*24)*u;
  g.drawImage(im,0,yy,w,hh,(-w/2+dx-(lw-w)/2)*s,a*s,lw*s,(b-a)*s+1.1)}g.restore()}
/* Nestor: lista de poses [t,nome,força]. Encolhe antes da troca, passa do ponto depois */
function nestor(lt,poses,{k=1,resp=1,rit=2.2,tremor=0,pulo=0,semSombra=false,luz=''}={}){let i=0;poses.forEach((p,j)=>{if(lt>=p[0])i=j});const [t0,nome,f=1]=poses[i],nx=poses[i+1],u=lt-t0,v=nx?nx[0]-lt:9,fx_=nx?(nx[2]??1):0;
 let sy=1+(i||f>1?.085*f*assenta(u):0);if(v<.1&&fx_>.3)sy-=.075*fx_*suave(1-v/.1);sy+=tremor*.02*ruido(lt,3);
 const incl=(i?9*f*assenta(u,2.4,6)*(i%2?1:-1):0)+Math.sin(lt*rit*.5)*3+tremor*9*ruido(lt,1);
 plano(k,g=>{if(!semSombra){sombraChao(g,540,CY(1262),900,120,.62);sombraChao(g,540,CY(1314),420,60,.5)}
  const amassa=1+.018*(i?f:0)*assenta(u,3,8);g.save();g.translate(CX(512),CY(1250));g.scale(1/amassa,amassa);g.translate(-CX(512),-CY(1250));g.filter=luz||'none';g.drawImage(IM.poltrona_vazia,X0,Y0);g.restore();
  g.save();g.filter=luz||'none';mole(g,IM['p_'+nome],CX(512),Y0-pulo,1,{base:nome.startsWith('03')?960:850,sy,incl,resp:resp*(.5+.5*Math.sin(lt*rit)),peito:.47,t:lt});g.restore()})}
/* boneco em pé */
function boneco(n,x,pe,s,{k=1,sy=1,incl=0,flip=false,onda=0,t=0,blur=0,resp=0,rot=0,sombra=.5,base,luz=''}={}){const bases={vizinha_furadeira:1330,vizinha_vergonha:1330,vizinho_trombone:1385,vizinho_vergonha:1385,cachorro_latindo:1325,cachorro_sentado:1228,turma_dormindo:850};const b=base??bases[n];
 plano(k,g=>{if(sombra)sombraChao(g,x,pe,560*s,90*s,sombra);let im=IM[n];g.save();if(rot){g.translate(x,pe);g.rotate(rot*Math.PI/180);g.translate(-x,-pe)}
  if(blur||luz){const q=borrada(n,blur||.01,blur?.5:1,luz);im=q.c;const e=q.w/im.width;mole(g,im,x,pe-(b+q.m)*s,s*e,{base:(b+q.m)/e,sy,incl:incl/e,onda:onda/e,t,flip,resp})}
  else mole(g,im,x,pe-b*s,s,{base:b,sy,incl,onda,t,flip,resp});g.restore()})}
/* tijolos e poeira */
function tijolos(lt,t0,{x,y,n=16,v=900,vx=0,g:G=1900,esc=.5,dur=1.6,k=1.1,lento=1,sem=3}={}){const u=(lt-t0)*lento;if(u<0||u>dur)return;plano(k,g=>{for(let i=0;i<n;i++){const h=j=>hash(i*17+j+sem*31),a=-Math.PI/2+(h(1)-.5)*2.7,vv=v*(.35+.8*h(2)),z=1+u*(h(3)*1.7),px=x+(h(6)-.5)*120+(Math.cos(a)*vv+vx)*u,py=y+(h(7)-.5)*160+Math.sin(a)*vv*u+G*u*u*.5,im=IM['tj'+(i%8)],s=esc*(.25+.75*h(4))*z;g.save();g.translate(px,py);g.rotate(u*(h(5)-.5)*14+i);g.globalAlpha=clamp((dur-u)/.25);g.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);g.restore()}})}
function po(lt,t0,{x,y,s=1,dur=1.2,cres=1.1,a=1,k=1.05,rot=0,sobe=0}={}){const u=(lt-t0)/dur;if(u<0||u>1)return;plano(k,g=>{const e=s*(.35+cres*eo(u));g.save();g.translate(x,y-sobe*u);g.rotate(rot+u*.35);g.globalAlpha=a*Math.min(1,u*14)*Math.pow(1-u,1.3);g.drawImage(IM.poeira,-627*e,-627*e,1254*e,1254*e);g.restore()})}
function frente(k=1.55,a=1){plano(k,g=>{const b=borrada('frente',11,.4);g.globalAlpha=a;const S=1.18;g.drawImage(b.c,540-512*S-b.m*S,1960-1465*S-b.m*S,b.w*S,b.h*S)})}
function escurece(a,c='6,10,18'){bx.fillStyle=`rgba(${c},${a})`;bx.fillRect(0,0,1080,1920)}
/* texto: palavras que chegam por baixo, sombra macia. linhas: [[ [palavra,t], ... ], corpo, y, cor] */
function texto(lt,linhas,{fim=99,cai=0,sac=0,x=540,rot=0}={}){fx.save();fx.textBaseline='alphabetic';for(const [ps,corpo,y,cor] of linhas){fx.font=`400 ${corpo}px Cap`;const esp=corpo*.24,L=ps.map(p=>fx.measureText(p[0]).width),tot=L.reduce((a,b)=>a+b,0)+esp*(ps.length-1);let cx=x-tot/2;ps.forEach(([w,t0],i)=>{const p=P(lt,t0-.04,t0+.18),out=P(lt,fim-.14,fim);const c=cx+L[i]/2;cx+=L[i]+esp;if(p<=0||out>=1)return;const e=back(p,1.9);let dx=0,dy=(1-eo5(p))*30-out*22,r=0;
   if(cai&&lt>cai){const u=lt-cai,h=hash(i+corpo);dy+=-520*u*(.6+h)+2700*u*u;dx=((h-.5)*500+(c-540)*2.6+(i%2?260:-260))*u;r=(h-.5)*7*u}
   if(sac){dx+=sac*ruido(lt+i,i);dy+=sac*ruido(lt*1.1+i,i+4)}
   fx.save();fx.translate(c+dx,y+dy);fx.rotate(r+rot*Math.PI/180);const s=lerp(.72,1,e);fx.scale(s,s);fx.globalAlpha=Math.min(1,p*3)*(1-out);fx.textAlign='center';fx.shadowColor='rgba(12,6,2,.62)';fx.shadowBlur=30;fx.shadowOffsetY=8;fx.fillStyle=cor;fx.fillText(w,0,0);fx.shadowBlur=8;fx.shadowOffsetY=3;fx.fillText(w,0,0);fx.restore()})}fx.restore()}
const cr=C.creme,mo=C.mostarda;
const cam=(x,y,z,r=0)=>{K={x,y,z,r,tx:0,ty:0}};
const entre=(lt,a,b,x,y,c=eio)=>lerp(x,y,c(P(lt,a,b)));

/* ---- produto ---- */
const PARTES=[['parte_almofada','Almofada macia',620,626],['parte_alto_falante','Alto-falante',612,623],['parte_placa','Placa com microfone',612,620],['parte_concha','Concha externa',616,620]];
function nivel(n,b){const L=[0,7,16,30];let i=0;while(i<2&&b>L[i+1])i++;return [L[i],L[i+1],clamp((b-L[i])/(L[i+1]-L[i]))]}
function peca(g,n,x,y,s,b,al=1,rot=0){const [a,c,f]=nivel(n,b);const d=(r,o)=>{if(o<=0)return;g.globalAlpha=o;if(!r)g.drawImage(IM[n],-627*s,-627*s,1254*s,1254*s);else{const q=borrada(n,r,.4);g.drawImage(q.c,(-627-q.m)*s,(-627-q.m)*s,q.w*s,q.h*s)}};g.save();g.translate(x,y);g.rotate(rot*Math.PI/180);if(b<5){g.shadowColor='rgba(10,4,0,.5)';g.shadowBlur=60;g.shadowOffsetY=34}d(a,al);g.shadowColor='transparent';d(c,al*f);g.restore()}
function etiqueta(lt,ts){let i=-1;ts.forEach((x,j)=>{if(lt>=x[0])i=j});if(i<0||!ts[i][1])return;const u=lt-ts[i][0],p=back(P(u,0,.2),1.8);bx.save();bx.translate(540,1450);bx.rotate((-3+4*assenta(u,2.5,8)*(i%2?1:-1))*Math.PI/180);bx.scale(lerp(.6,1,p),lerp(.6,1,p));bx.font='400 74px Cap';const w=bx.measureText(ts[i][1]).width+92;bx.shadowColor='rgba(0,0,0,.45)';bx.shadowBlur=34;bx.shadowOffsetY=14;bx.fillStyle=C.mostarda;bx.beginPath();bx.roundRect(-w/2,-66,w,126,30);bx.fill();bx.shadowColor='transparent';bx.fillStyle=C.tinta;bx.textAlign='center';bx.textBaseline='middle';bx.fillText(ts[i][1],0,0);bx.restore()}
function raiosLuz(x,y,t,a){bx.save();bx.globalCompositeOperation='screen';bx.translate(x,y);for(let i=0;i<14;i++){const an=-Math.PI/2+(i-6.5)*.2+Math.sin(t*1.3+i)*.05,l=900+300*Math.sin(t*2+i*3),w=.035+.03*hash(i);const g=bx.createRadialGradient(0,0,10,0,0,l);g.addColorStop(0,`rgba(255,214,110,${a*.6})`);g.addColorStop(1,'rgba(255,180,60,0)');bx.fillStyle=g;bx.beginPath();bx.moveTo(0,0);bx.lineTo(Math.cos(an-w)*l,Math.sin(an-w)*l);bx.lineTo(Math.cos(an+w)*l,Math.sin(an+w)*l);bx.fill()}const g=bx.createRadialGradient(0,0,0,0,0,560);g.addColorStop(0,`rgba(255,225,140,${a})`);g.addColorStop(.35,`rgba(255,190,80,${a*.4})`);g.addColorStop(1,'rgba(255,170,60,0)');bx.fillStyle=g;bx.fillRect(-1200,-1900,2400,3800);bx.restore()}
function brilhos(lt,t0,x,y){const u=lt-t0;if(u<0||u>1)return;fx.save();for(let i=0;i<26;i++){const a=hash(i*3)*6.283,v=(380+hash(i*3+1)*620)*eo(P(u,0,.9)),s=(10+hash(i*3+2)*22)*(1-u);fx.save();fx.translate(x+Math.cos(a)*v,y+Math.sin(a)*v+u*u*160);fx.rotate(i+u*3);fx.fillStyle=i%3?C.mostarda:C.creme;fx.globalAlpha=1-u;fx.beginPath();for(let q=0;q<8;q++){const r=q%2?s*.3:s;fx.lineTo(Math.cos(q*Math.PI/4)*r,Math.sin(q*Math.PI/4)*r)}fx.fill();fx.restore()}fx.restore()}
function ondas(lt,x,y,a,cor='255,241,216'){bx.save();for(let i=0;i<4;i++){const u=((lt*2.2+i/4)%1);bx.strokeStyle=`rgba(${cor},${a*(1-u)})`;bx.lineWidth=18*(1-u)+3;bx.beginPath();bx.ellipse(x,y,160+760*u,150+700*u,0,0,7);bx.stroke()}bx.restore()}

const VIDEO={D:DUR_,notype:1,scenes:[
/* 0 · gancho */
{t0:0,blur:[[1.32,1.75,7]],
 bg(t,lt){cam(entre(lt,0,1.2,505,530),entre(lt,0,1.25,900,835),entre(lt,0,1.3,1.5,1.2,suave));K.z+=.16*eo(P(lt,1.38,1.6));K.y-=60*eo(P(lt,1.38,1.6));const rum=P(lt,.55,1.3);K.tx+=rum*5*ruido(lt*1.3,1);K.ty+=rum*5*ruido(lt*1.2,2);sacode(lt,1.36,34,.7);
  const q=lt<1.36?rum*(5*ruido(lt,5)-6*rum):-13+16*assenta(lt-1.36,2,3)*.6;
  sala(t,{quadro:q});
  const b=P(lt,1.34,1.43);if(b>0)plano(.93,g=>{const v=lt>1.43?1:0,x=lerp(-560,95,eo(b))+v*5*ruido(lt*3,1),y=CY(72)+v*5*ruido(lt*3,2);g.save();g.translate(x,y);const gi=Math.floor(t*30)%2?1:-1;g.translate(0,0);const S=.5;g.drawImage(IM.broca,0,0,430,1254,0,-627*S,430*S,1254*S);g.scale(1,gi);g.drawImage(IM.broca,428,0,826,1254,428*S-1,-627*S,826*S,1254*S);g.restore()});
  nestor(lt,[[0,'01_dormindo',0],[.2,'02_ronco',.45],[.78,'01_dormindo',.35],[1.06,'02_ronco',.4],[1.42,'03_susto',2.1]],{rit:5,pulo:lt>1.42?46*Math.sin(clamp((lt-1.42)/.42)*Math.PI):0,tremor:lt>1.42?1:rum*.4});
  tijolos(lt,1.36,{x:130,y:CY(90),n:16,v:760,vx:20,esc:.24});po(lt,1.35,{x:120,y:CY(90),s:.6,dur:.8});po(lt,1.4,{x:220,y:CY(40),s:.36,dur:.7,rot:2});
  if(rum>0)plano(1.05,g=>{for(let i=0;i<30;i++){const u=(lt*1.4+hash(i))%1;g.fillStyle=`rgba(235,220,200,${rum*.7*(1-u)})`;g.fillRect(150+hash(i*3)*800,430+u*u*700,3+hash(i)*5,3+hash(i+9)*5)}});
  sol(t,1);frente()},
 fx(lt){texto(lt,[[[['O',-.2],['seu',-.2],['Nestor',-.2]],84,300,cr],[[['só',.12],['queria',.26],['dormir.',.44]],104,428,mo]],{cai:1.38})}},
/* 1 · close */
{t0:2.12,nocut:1,blur:[[0,.16,6]],
 bg(t,lt,D){cam(540,960,1);sala(t,{blur:22,k:.5,semQuadro:true});escurece(.25);const z=lerp(1.2,1.42,eo5(P(lt,0,.22)))+.1*lt;K.z=z;K.tx=9*ruido(lt*1.6,1);K.ty=9*ruido(lt*1.5,2);K.r=-3+5*lt+1.2*ruido(lt,6);
  plano(1,g=>mole(g,IM.nestor_13_close,540,960-768*1.02+70,1.02,{base:1536,sy:1+.03*assenta(lt,4,5)+.008*ruido(lt*1.4,2),incl:10*ruido(lt*1.2,3),onda:2.4,t}));
  tijolos(lt,-.12,{x:40,y:300,n:9,v:600,vx:260,esc:.36,k:1.5,sem:8});po(lt,-.1,{x:60,y:420,s:.9,dur:1,k:1.4});
  bx.save();bx.globalCompositeOperation='overlay';bx.fillStyle=`rgba(255,120,40,.12)`;bx.fillRect(0,0,1080,1920);bx.restore()}},
/* 2 · os três barulhos */
{t0:3.0,nocut:1,blur:[[0,.25,7],[1.2,1.5,7],[2.4,2.75,6]],
 bg(t,lt){const A=lt<1.25?0:lt<2.45?1:2;cam(lerp(lerp(430,690,eo5(P(lt,1.25,1.6))),540,eo5(P(lt,2.45,2.8))),950,lerp(1.13,.95,suave(P(lt,2.4,2.9)))+.02*Math.sin(lt*3));K.r=lerp(lerp(-2.4,2.4,eo5(P(lt,1.25,1.6))),0,eo5(P(lt,2.45,2.8)));sacode(lt,.12,26);sacode(lt,1.37,26);sacode(lt,2.66,22);K.tx+=4*ruido(lt,1);K.ty+=4*ruido(lt,2);
  sala(t,{quadro:-9+5*ruido(lt*.8,3),blur:5});
  nestor(lt,[[0,'04_travesseiro',1.2],[1.25,'04_travesseiro',1.5],[2.5,'04_travesseiro',1.5],[3.55,'05_grito',1.2]],{tremor:1.1,rit:9});sol(t,.8);
  const a=back(P(lt,.0,.26),1.5),bt=Math.abs(Math.sin(lt*19));boneco('vizinha_furadeira',lerp(-560,185,a)+5*ruido(lt*2.5,1),1905,1.06,{k:1.22,rot:lerp(-16,-3,a)+1.2*ruido(lt*2,2),sy:1+.012*ruido(lt*3,5),onda:2,t,sombra:.4});
  po(lt,.1,{x:420,y:1100,s:.45,dur:.8,k:1.2});
  if(lt>1.22){const b=back(P(lt,1.25,1.5),1.5),s=Math.max(0,Math.sin((lt-1.45)*9.5));boneco('vizinho_trombone',lerp(1660,800,b),1925,.94,{k:1.22,flip:true,rot:lerp(16,2,b)-5*s,sy:1+.045*s,incl:-16*s,sombra:.4});
   if(lt>1.5)plano(1.22,g=>{for(let i=0;i<4;i++){const u=((lt-1.5)*1.3+i*.25)%1,x=330-u*260+i*30,y=900-u*420;g.save();g.translate(x,y);g.rotate(Math.sin(u*9+i)*.4);g.globalAlpha=Math.sin(u*Math.PI)*.95;g.fillStyle=i%2?C.mostarda:C.creme;g.font='400 170px DejaVu Sans';g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=14;g.fillText(i%2?'♪':'♫',0,0);g.restore()}})}
  if(lt>2.4){const u=lt-2.45,p=P(u,0,.3),c=u>.3?((u-.3)%.34)/.34:0,ar=u>.3?Math.sin(c*Math.PI)*70:0;boneco('cachorro_latindo',540+14*Math.sin(u*9),lerp(2900,1915,eo(p))-ar,.72,{k:1.35,sy:1+.09*Math.sin(c*Math.PI)-.07*(c<.14&&u>.3?1:0),rot:6*Math.sin(u*9),sombra:.35})}},
 fx(lt){texto(lt,[[[['A',.1],['furadeira.',.16]],132,372,cr]],{fim:1.24,sac:5});texto(lt,[[[['O',1.36],['trombone.',1.42]],132,372,mo]],{fim:2.44,sac:2});texto(lt,[[[['O',2.54],['cachorro!',2.6]],132,372,cr]],{fim:3.75,sac:2})}},
/* 3 · grito */
{t0:6.75,nocut:1,blur:[[0,.2,7]],
 bg(t,lt){cam(540,entre(lt,0,.2,900,850,eo5),lerp(1.1,1.52,eo5(P(lt,0,.22)))+.08*lt);K.tx=13*ruido(lt*1.6,1);K.ty=13*ruido(lt*1.5,2);K.r=1.6*ruido(lt,4);
  sala(t,{quadro:-14+9*ruido(lt,3),blur:9});ondas(lt,540,880,.34);
  nestor(lt,[[-1,'05_grito',0],[0,'05_grito',1.8]],{tremor:1.8});
  boneco('vizinha_furadeira',20+7*ruido(lt*2.5,1),1980,1.1,{k:1.25,blur:7,rot:-7,onda:3,t,sombra:0});boneco('vizinho_trombone',1090,1990,1.05,{k:1.25,blur:7,flip:true,rot:6+4*Math.sin(lt*19),sombra:0});sol(t,.6)},
 fx(lt){const s=lerp(1.7,1,eo5(P(lt,0,.2)));fx.save();fx.translate(540,372);fx.scale(s,s);fx.translate(-540,-372);texto(lt,[[[['SILÊNCIO!',.04]],186,430,mo]],{sac:11,rot:-3});fx.restore()}},
/* 4 · a caixa */
{t0:7.8,nocut:1,blur:[[0,.12,5],[.5,.62,14],[.62,.8,20],[.8,.95,7],[2.7,3.1,5]],
 bg(t,lt,D){const zz=P(lt,2.05,3.1);cam(540,lerp(entre(lt,0,2,1010,960),CY(760),suave(P(lt,1.7,2.6))),1.06+.1*P(lt,0,2)+.5*suave(P(lt,1.75,2.7))+2.6*ei(P(lt,2.6,3.12)));sacode(lt,.76,30,.6);
  sala(t,{quadro:-8+2*Math.sin(lt*2.4)*Math.exp(-lt)});
  nestor(lt,[[-1,'04_travesseiro',0],[.4,'08_maos',.6],[.76,'06_caixa',2],[1.95,'07_caixa_aberta',1.1]],{rit:lt<.7?8:3});
  if(lt<.78&&lt>.5)plano(1,g=>{const p=P(lt,.5,.77);g.save();g.translate(CX(514),lerp(-420,CY(752),p*p));g.rotate((1-p)*.35);g.drawImage(IM.caixa,-130,-113);g.restore()});
  po(lt,.76,{x:360,y:CY(860),s:.32,dur:.7,sobe:60});po(lt,.76,{x:740,y:CY(860),s:.32,dur:.7,sobe:60,rot:2});sol(t,1);
  const l=P(lt,1.95,2.25)*(.72+.1*Math.sin(lt*9));if(l>0){const z=K.z;raiosLuz(540+(CX(508)-K.x)*z,960+(CY(725)-K.y)*z,t,l)}frente(1.55,1-P(lt,1.8,2.3));
  const f=ei(P(lt,2.75,3.15));if(f){bx.fillStyle=`rgba(255,226,150,${f})`;bx.fillRect(0,0,1080,1920)}},
 fx(lt){texto(lt,[[[['Até',.86],['que',.93],['chegou',1.0]],84,300,cr],[[['uma',1.16],['caixa.',1.28]],150,440,mo]],{fim:1.95})}},
/* 5 · produto */
{t0:10.95,nocut:1,blur:[[0,.2,4],[1.02,1.6,7],[2.28,2.6,8],[3.28,3.6,8],[4.38,4.7,8],[5.35,5.85,8]],
 bg(t,lt){const ent=P(lt,.95,1.35),sai=P(lt,5.4,5.62);
  cam(540,lerp(CY(640),CY(660),P(lt,0,1)),1.36+.05*lt);sala(t,{blur:lt<1?9:22,semQuadro:lt>1});
  if(lt<1.3){nestor(lt,[[-1,'08_maos',0],[.05,'08_maos',1.2]],{rit:3});sol(t,1)}
  const e=suave(ent);if(e>0){escurece(.62*e,'30,12,4');bx.save();const g=bx.createRadialGradient(540,900,0,540,900,1050);g.addColorStop(0,`rgba(255,150,46,${.8*e})`);g.addColorStop(.55,`rgba(214,84,26,${.6*e})`);g.addColorStop(1,'rgba(40,10,4,0)');bx.fillStyle=g;bx.fillRect(0,0,1080,1920);bx.restore();raios(t,'#FFC766',.075*e,{cy:900,rot:5})}
  /* fone inteiro: sobe da caixa, gira e vem para a câmera */
  const abre=back(P(lt,1.25,1.72),1.25),fecha=ei(P(lt,5.42,5.62)),ab=abre*(1-fecha);
  if(lt<1.36||lt>5.6){let s,x=540,y,sx=1,r=0;if(lt<1.36){const p=eo(P(lt,0,.5));s=lerp(.12,.3,back(P(lt,0,.45),1.6));y=960+(CY(700)-K.y)*K.z-130*p-14*Math.sin(lt*5);sx=1-.3*(1-eo(P(lt,0,.7)));s=lerp(s,.86,eio(P(lt,.88,1.3)));y=lerp(y,900,eio(P(lt,.88,1.3)));r=8*Math.sin(lt*4)*(1-ent);bx.globalAlpha=1-P(lt,1.27,1.36)}
   else{const u=lt-5.6;s=.8*(1+.16*assenta(u,3.4,7));y=890-10*Math.sin(u*3);r=-6*assenta(u,2.4,6)-3;
    const f=P(lt,5.98,6.25);s=lerp(s,.27,ei(f));y=lerp(y,760,ei(f))}
   bx.save();bx.translate(x,y);bx.rotate(r*Math.PI/180);bx.scale(s*sx,s);bx.shadowColor='rgba(20,6,0,.55)';bx.shadowBlur=70;bx.shadowOffsetY=50;bx.drawImage(IM.fone_inteiro,-627,-627);bx.restore();bx.globalAlpha=1}
  /* partes: a câmera corre pela pilha, e só a da vez fica nítida */
  if(ab>0.002&&lt<5.62){const T=[1.6,2.4,3.4,4.5,5.42];let foco=0;for(let i=1;i<4;i++)foco+=eio(P(lt,T[i]-.1,T[i]+.16));const aprox=eio(P(lt,1.3,1.62)),z=lerp(.62,1.12,aprox)*(1-.42*fecha)*(1+.03*Math.sin(lt*.9)),passo=690*ab;foco=lerp(1.5,foco,aprox*(1-fecha));const viva=lt*2.1;
   for(let i=3;i>=0;i--){const d=i-foco,y=900+d*passo*z*-1+Math.sin(viva+i*1.7)*9*ab,x=540+d*92*z*ab+Math.cos(viva*.8+i)*6,b=clamp(Math.abs(d)*26*aprox*(1-fecha),0,30);bx.save();if(Math.abs(d)>.5&&aprox>.5&&!fecha)bx.filter=`brightness(${lerp(1,.62,clamp(Math.abs(d)-.3))})`;peca(bx,PARTES[i][0],x,y,z*.98,b,Math.min(1,abre*5),d*-5*ab+2*Math.sin(viva*.7+i));bx.restore()}
   if(lt<5.42)etiqueta(lt,[[1.66,PARTES[0][1]],[2.42,PARTES[1][1]],[3.42,PARTES[2][1]],[4.52,PARTES[3][1]]])}
  const fl=lt>5.6?Math.exp(-(lt-5.6)*13)*.75:lt<.35?1-P(lt,0,.3):0;if(fl>.01){bx.fillStyle=`rgba(255,232,170,${fl})`;bx.fillRect(0,0,1080,1920)}},
 fx(lt){brilhos(lt,5.6,540,890)}},
/* 6 · ele põe o fone */
{t0:17.2,nocut:1,blur:[[0,.3,6],[.85,1.05,5]],
 bg(t,lt){const s=suave(P(lt,1.0,1.7));cam(520,lerp(830,790,P(lt,0,2)),1.34+.06*lt);sacode(lt,.98,14,.5);sala(t,{blur:lerp(4,14,s)>9?14:4});
  nestor(lt,[[-1,'08_maos',0],[.2,'09_colocando',1.5],[.98,'10_paz',1.5]],{rit:lt>1?1.7:4});sol(t,1);
  if(lt<.24){const p=ei(P(lt,0,.22));bx.save();bx.translate(lerp(540,520,p),lerp(740,560,p));bx.scale(lerp(.62,.34,p),lerp(.62,.34,p));bx.rotate(-.2*(1-p));bx.drawImage(IM.fone_inteiro,-627,-627);bx.restore()}
  if(s){const g=bx.createRadialGradient(540,760,260,540,860,1150);g.addColorStop(0,'rgba(10,20,44,0)');g.addColorStop(1,`rgba(8,16,40,${.72*s})`);bx.fillStyle=g;bx.fillRect(0,0,1080,1920)}},
 fx(lt){texto(lt,[[[['E',1.22],['o',1.32],['mundo…',1.44]],112,372,cr]],{fim:2.36})}},
/* 7 · close da paz */
{t0:19.5,nocut:1,
 bg(t,lt,D){cam(540,960,1);sala(t,{blur:22,k:.5,semQuadro:true});escurece(.42,'8,14,38');sol(t,1.1);K.z=1+.07*suave(P(lt,0,D));K.y=950;K.r=-1.2+lt*.8;plano(1,g=>mole(g,IM.nestor_14_close_paz,540,-14,1.29,{base:1536,resp:.8+.8*Math.sin(lt*2.3),peito:.6,incl:7*Math.sin(lt*1.15),t}));
  const g=bx.createLinearGradient(0,1150,0,1920);g.addColorStop(0,'rgba(10,14,34,0)');g.addColorStop(1,'rgba(10,14,34,.75)');bx.fillStyle=g;bx.fillRect(0,1150,1080,770)},
 fx(lt){texto(lt,[[[['calou.',.18]],210,1555,mo]],{fim:1.3})}},
/* 8 · a parede cai, sem som */
{t0:20.85,nocut:1,blur:[[.28,.8,7]],
 bg(t,lt){cam(540,entre(lt,.0,3.1,960,930),entre(lt,0,.5,1.12,1.0,eo)+.035*lt);const pre=P(lt,0,.3);K.tx+=pre*(lt<.32?6:0)*ruido(lt*1.6,1);sacode(lt,.32,30,.9);const caiu=lt>.36;
  sala(t,{buraco:caiu,quadro:-8-30*ei(pre)});
  if(caiu){const v=P(lt,.75,1.15);if(v>0){const L=lt-.9;boneco('vizinha_vergonha',178,1575,.94,{k:.92,resp:.5+.5*Math.sin(lt*3),incl:4*Math.sin(lt*1.7),sy:1+.03*assenta(L,2.5,5),flip:false,sombra:.45});boneco('vizinho_vergonha',868,1580,.97,{k:.92,flip:true,resp:.5+.5*Math.sin(lt*2.6+1),incl:-5*Math.sin(lt*1.5),sy:1+.03*assenta(L,2.2,5),sombra:.45})}}
  tijolos(lt,.33,{x:540,y:CY(330),n:34,v:1250,esc:.62,k:.95,lento:.8,dur:1.7,sem:5});
  po(lt,.32,{x:540,y:CY(300),s:1.35,dur:2.0,cres:1.2,k:.94});po(lt,.36,{x:200,y:CY(620),s:.9,dur:2.1,k:.96,rot:1.5});po(lt,.36,{x:890,y:CY(620),s:.9,dur:2.1,k:.96,rot:3});po(lt,.34,{x:540,y:CY(40),s:1,dur:1.7,k:.95,rot:4});
  nestor(lt,[[0,'10_paz',0]],{rit:1.7});
  if(lt>.9){const p=P(lt,1.0,1.3);boneco('cachorro_sentado',900,1800,.44,{k:1.12,rot:0,sy:lerp(.7,1,back(p,2)),incl:16*Math.sin(Math.max(0,lt-1.6)*2),sombra:.5*p})}
  tijolos(lt,.34,{x:60,y:CY(320),n:6,v:900,vx:-420,esc:.55,k:1.4,lento:.75,dur:1.5,sem:9});tijolos(lt,.34,{x:1030,y:CY(320),n:6,v:900,vx:420,esc:.55,k:1.4,lento:.75,dur:1.5,sem:12});sol(t,1.2);
  const e=1-P(lt,.9,1.6)*.5;const g=bx.createRadialGradient(540,900,350,540,900,1200);g.addColorStop(0,'rgba(8,16,40,0)');g.addColorStop(1,`rgba(8,16,40,${.5*e})`);bx.fillStyle=g;bx.fillRect(0,0,1080,1920)},
 fx(lt){texto(lt,[[[['A',1.05],['parede',1.13],['caiu.',1.25]],104,316,cr]],{fim:3.2});texto(lt,[[[['Ele',1.95],['nem',2.05],['viu.',2.17]],138,452,mo]],{fim:3.2})}},
/* 9 · espia */
{t0:24.05,nocut:1,
 bg(t,lt){cam(540,960,1.02+.05*lt);sala(t,{buraco:true,blur:22,k:.5});escurece(.2,'8,14,38');K.r=1.4-lt;plano(1,g=>mole(g,IM.nestor_15_close_espia,540,-14,1.29,{base:1536,sy:1+.02*assenta(lt,3,6),incl:5*Math.sin(lt*2),resp:.5,t}));sol(t,.8)}},
/* 10 · levanta a concha: tudo volta */
{t0:24.85,nocut:1,blur:[[.12,.4,6],[1.3,1.6,6]],
 bg(t,lt){const on=lt>.16&&lt<1.34;cam(540,935,1.04+(on?.05*eo5(P(lt,.16,.3)):0));sacode(lt,.16,24);if(on){K.tx+=8*ruido(lt*1.6,1);K.ty+=8*ruido(lt*1.5,2);K.r=.9*ruido(lt,7)}
  sala(t,{buraco:true});const s=Math.max(0,Math.sin((lt-.2)*11));
  if(on){boneco('vizinha_furadeira',150+6*ruido(lt*2.5,1),1590,.98,{k:.92,onda:2.4,t,rot:-2,sy:1+.03*assenta(lt-.16)});boneco('vizinho_trombone',850,1590,.98,{k:.92,flip:true,rot:-6*s,sy:1+.05*s,incl:-14*s})}
  else{boneco('vizinha_vergonha',178,1575,.94,{k:.92,resp:.5,sy:1-.04*assenta(lt-1.34,3,6)});boneco('vizinho_vergonha',868,1580,.97,{k:.92,flip:true,resp:.5,sy:1-.04*assenta(lt-1.34,3,6)})}
  if(on)ondas(lt,540,760,.2);
  nestor(lt,[[-1,'11_espia',0],[.14,'12_levanta',1.5],[1.32,'10_paz',1.6]],{rit:lt<1.3?7:1.8,tremor:on?1.2:0});
  if(on){const c=((lt-.16)%.32)/.32;boneco('cachorro_latindo',905,1800-60*Math.sin(c*Math.PI),.46,{k:1.12,flip:true,sy:1+.08*Math.sin(c*Math.PI)})}else boneco('cachorro_sentado',900,1800,.44,{k:1.12,sy:1+.05*assenta(lt-1.34)});
  po(lt,.16,{x:200,y:700,s:.4,dur:.8,k:.95});sol(t,1)}},
/* 11 · todos de fone */
{t0:26.95,nocut:1,
 bg(t,lt,D){cam(540,entre(lt,0,2.6,1010,965,suave),entre(lt,0,2.6,1.14,1.0,suave)+.012*lt);sala(t,{buraco:true});
  nestor(lt,[[-1,'10_paz',0]],{rit:1.6});
  boneco('turma_dormindo',545,1815,.86,{k:1.13,resp:.7+.7*Math.sin(lt*1.6+.6),incl:3*Math.sin(lt*.8),sombra:0,sy:1});
  sol(t,.7);
  bx.save();bx.globalCompositeOperation='multiply';const g=bx.createLinearGradient(0,0,0,1920);g.addColorStop(0,'rgb(88,98,158)');g.addColorStop(.55,'rgb(186,160,176)');g.addColorStop(1,'rgb(214,178,160)');bx.globalAlpha=.62;bx.fillStyle=g;bx.fillRect(0,0,1080,1920);bx.restore();
  bx.save();bx.globalCompositeOperation='screen';const h=bx.createRadialGradient(560,960,0,560,960,560);h.addColorStop(0,'rgba(255,190,100,.20)');h.addColorStop(1,'rgba(255,170,80,0)');bx.fillStyle=h;bx.fillRect(0,0,1080,1920);bx.restore();
  const f=P(lt,0,.45);if(f<1)escurece(1-suave(f),'8,10,24')},
 fx(lt){texto(lt,[[[['Shhh.',.95]],210,400,mo]],{});
  fx.save();fx.font='400 74px Cap';fx.fillStyle=C.creme;fx.textAlign='center';for(let i=0;i<3;i++){const u=((lt-.9)*.42+i/3);if(u<0||(lt-.9)*.42+i/3<i/3||lt<1.1)continue;const w=u%1;fx.save();fx.globalAlpha=Math.sin(w*Math.PI)*.85*P(lt,1.1,1.5);fx.translate(700+w*150+20*Math.sin(w*7+i),760-w*250);fx.rotate(.25*Math.sin(w*6+i));fx.scale(.55+w*.75,.55+w*.75);fx.fillText('z',0,0);fx.restore()}fx.restore()}}
]};
