/* "Palavra": tipografia cinética, 1080x1920, 30 fps, 11 s. As letras são contornos, deformados ponto a ponto.
   T(k) = instante da batida k (120 BPM). Os verbos da narração caem em: pesa 1, gira 3, grita 5/6/7, corta 9, some 12, fica 17, virada 18. */
const W=1080,H=1920,CX=540,CY=960,FPS=30,DUR=11;
const C={k:'#0A0A0A',w:'#FFFFFF',r:'#E8152D',y:'#FFC800',b:'#1E3CFF',p:'#5A10D8',pd:'#2C0580'};
const T=k=>2/30+.5*k;
const cv=document.getElementById('c');let g=cv.getContext('2d',{alpha:false});
// ---------- tempo ----------
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),pr=(t,a,d)=>cl((t-a)/d),lerp=(a,b,x)=>a+(b-a)*x;
const out3=x=>1-(1-x)**3,out5=x=>1-(1-x)**5,in2=x=>x*x,in3=x=>x**3,io=x=>x<.5?4*x**3:1-(-2*x+2)**3/2;
const back=(x,s=1.9)=>1+(s+1)*(x-1)**3+s*(x-1)**2;
const mola=(u,f=5,d=9)=>u<0?0:Math.exp(-d*u)*Math.sin(2*Math.PI*f*u);       // oscilação amortecida
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
// ---------- letras ----------
function traco(c,fn){for(const p of c){for(let i=0;i<p.length;i+=2){const q=fn(p[i],p[i+1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.closePath()}}
const cache={};
function P2(f,ch){const k=f+ch;if(!cache[k]){const p=new Path2D();for(const c of GL[f].g[ch].c){for(let i=0;i<c.length;i+=2)i?p.lineTo(c[i],-c[i+1]):p.moveTo(c[i],-c[i+1]);p.closePath()}cache[k]=p}return cache[k]}
/** Letra rígida centrada em (x,y): s = corpo, r = giro, sx/sy = escala. */
function letra(f,ch,x,y,s,o={}){const G=GL[f],m=o.meio??(ch===ch.toUpperCase()?G.cap:G.x)/2;g.save();g.translate(x,y);if(o.r)g.rotate(o.r);g.scale(s*(o.sx??1),s*(o.sy??1));g.translate(-G.g[ch].w/2,m);g.fillStyle=o.cor||C.w;g.fill(P2(f,ch));g.restore()}
/** Posição do centro de cada letra (em corpo 1) e largura total. */
function linha(f,s,tr=0){let x=0;const L=[...s].map((ch,i)=>{const w=GL[f].g[ch].w,q={ch,i,x:x+w/2,w};x+=w+tr;return q}),w=x-tr;L.forEach(q=>q.x-=w/2);L.w=w;return L}
const LN={};const ln=(f,s,tr=0)=>LN[f+s+tr]??=linha(f,s,tr);
/** Letra esticada sem engordar as barras: só os trechos entre as barras crescem até a altura h. */
const ramp=(y,a,b)=>cl((y-a)/(b-a));
function alta(f,ch,x,base,s,h,o={}){const G=GL[f],e=h/s-G.cap,w=G.g[ch].w;
  const fy=ch==='A'?y=>y+e*ramp(y,.3,.62):y=>y+e*.5*(ramp(y,.14,.27)+ramp(y,.41,.55));
  g.beginPath();traco(G.g[ch].c,(px,py)=>{let X=(px-w/2)*s*(o.sx??1),Y=-fy(py)*s;if(o.w){[X,Y]=o.w(X,Y)}return[x+X,base+Y]});
  if(o.linha){g.lineWidth=o.linha;g.lineJoin='round';g.strokeStyle=o.cor;g.stroke()}else{g.fillStyle=o.cor||C.w;g.fill()}}
/** Palavra alta ocupando a largura larg, com altura por letra. */
function palta(s,x,base,larg,h,o={}){const L=ln('AC',s,.012),z=larg/L.w;for(const q of L)alta('AC',q.ch,x+q.x*z+(o.dx?.(q.i)??0),base+(o.dy?.(q.i)??0),z,typeof h==='function'?h(q.i):h,o)}
const bg=c=>{g.fillStyle=c;g.fillRect(-W*2,-H*2,W*5,H*5)};
const treme=(t,a)=>{const n=Math.floor(t*60);g.translate((rnd(n)-.5)*2*a,(rnd(n+99)-.5)*2*a)};

// ---------- 1. PESA ----------
function pesa(t){bg(C.k);const u=t-T(1),chao=1420,L=ln('AN','palavra',-.035),z=980/L.w,hx=GL.AN.cap*z;
  if(u>=0){g.translate(0,34*mola(u,6,8));treme(t,26*Math.exp(-11*u))}
  const esm=u<0?0:out5(pr(u,0,.1)),k=lerp(1,.17,esm)+(u>0?.07*mola(u-.05,5,9):0),lg=1+.13*esm;
  for(const q of L){const v=t+.1-.035*q.i,salto=u<0?-190*Math.exp(-7*Math.max(0,v))*Math.abs(Math.cos(9*v)):0;
    letra('AN',q.ch,CX+q.x*z*lg,chao+salto,z,{meio:0,sx:lg,sy:k})}
  const queda=in2(pr(t,T(1)-.2,.2));if(t<T(1)-.2)return;
  const topo=chao-hx*k*1.02,sai=in3(pr(t,1.0333-.1,.1))*950;
  const h=u<0?lerp(900,760,queda):760-170*Math.exp(-13*u)*Math.cos(26*u),lar=u<0?lerp(860,960,queda):980+60*Math.exp(-13*u);
  palta('PESA',CX,(u<0?lerp(-120,chao-hx*1.02,queda):topo)+sai,lar,h,{cor:C.w})}

// ---------- 2. GIRA ----------
function gira(t){bg(C.p);const a=1.0333,u=t-T(3);g.save();g.translate(CX,CY);
  if(u<0){const L=ln('AN','palavra',-.02),z=930/L.w,fecha=io(pr(t,1.3,.27));
    for(const q of L){const e=back(pr(t,a-.05+q.i*.025,.24),1.4),an=lerp(0,-Math.PI/2+(q.i-3)/7*2*Math.PI+2.6*fecha,fecha),R=300;
      const x=lerp(q.x*z,Math.cos(an)*R,fecha),y=lerp(0,Math.sin(an)*R,fecha);
      letra('AN',q.ch,x,y,z*Math.max(.05,e),{r:(1-e)*-3.6+fecha*(an+Math.PI/2),meio:.26})}
  }else{const z0=1+in3(pr(t,T(4)-.17,.17))*5;g.scale(z0,z0);
    const rot=-5.2*(1-Math.exp(-3.2*u))-1.5*u-in2(pr(t,T(4)-.25,.25))*1.4,N=86,s='gira';
    for(let i=0;i<N;i++){const ap=out3(pr(u,i*.0032,.16));if(ap<=0)continue;const R=235*Math.exp(i*.0205)*lerp(.35,1,ap),th=i*.262+rot;
      letra('AN',s[i%4],Math.cos(th)*R,Math.sin(th)*R,R*.40*ap,{r:th+Math.PI/2,meio:.26,cor:Math.floor(i/4)%2?C.k:C.y})}
    const L=ln('AN','gira',-.03),z=330/L.w,e=out5(pr(u,0,.42));g.rotate(-Math.PI*4*(1-e)+.10*Math.sin(u*7)*e);
    for(const q of L)letra('AN',q.ch,q.x*z,0,z*lerp(.3,1,e),{meio:.2})}
  g.restore()}

// ---------- 3. GRITA ----------
function grita(t){const onda=(i,a,f=11)=>a*Math.sin(t*2*Math.PI*f/2+i*1.7);
  if(t<T(5)){bg(C.r);const u=t-T(4),cresce=.35+.65*pr(t,T(4),.5);treme(t,5*cresce);
    palta('PALAVRA',CX,0,1000,i=>{const h=(210+(330*Math.abs(Math.sin(t*15+i*1.15))+120*rnd(i+Math.floor(t*15)))*cresce)*out3(pr(u,-.03+i*.03,.1))+8;return h},{cor:C.k,w:(x,y)=>[x,y*1+0],dy:i=>CY+(210+(330*Math.abs(Math.sin(t*15+i*1.15))+120*rnd(i+Math.floor(t*15)))*cresce)*out3(pr(u,-.03+i*.03,.1))/2});
  }else if(t<T(6)){const u=t-T(5);bg(C.r);treme(t,20*Math.exp(-8*u)+3);const e=back(pr(u,-.02,.15),3);
    const hh=i=>(330+38*i*out3(pr(u,.05,.3))+onda(i,40*Math.exp(-3*u)+16))*e;palta('GRITA',CX,0,720*e,hh,{cor:C.w,dy:i=>CY+hh(i)/2,w:(x,y)=>[x-y*.10*e,y]});
  }else if(t<T(7)){const u=t-T(6);bg(C.y);treme(t,26*Math.exp(-8*u)+4);const e=back(pr(u,-.02,.14),2.4),h=560;
    for(let n=3;n>=1;n--){const v=out5(pr(u,.02+n*.055,.2));if(!v)continue;for(const d of[-1,1]){const he=n=>h*(1-.24*n),hn=lerp(h,he(n),v);let ct=0;for(let j=1;j<=n;j++)ct+=(j===1?h:he(j-1))/2+he(j)/2+34;palta('GRITA',CX,CY+d*ct*v+hn/2,1010,hn,{cor:C.k,linha:7-n})}}
    g.save();g.fillStyle=C.y;g.fillRect(-60,CY-h/2*e-24,1200,h*e+48);g.restore();
    palta('GRITA',CX,CY+h/2*e,1010*e,i=>h*e+onda(i,20*Math.exp(-5*u)+4),{cor:C.k});
  }else{const u=t-T(7);bg(C.b);const zm=in3(pr(u,.17,.33)),z=Math.exp(zm*Math.log(26));treme(t,(34*Math.exp(-7*u)+5)*(1-zm));
    const L=ln('AC','GRITA',.012),lar=1330,ix=L[2].x*lar/L.w,e=back(pr(u,-.02,.13),2);
    g.translate(CX,CY);g.rotate(-.35*zm);g.scale(z,z);g.translate(-ix*lerp(.0,1,out3(pr(u,.12,.2))),0);
    const hh=i=>(1560+onda(i,70*Math.exp(-4*u)+12))*e;
    palta('GRITA',0,0,lar*e,hh,{cor:C.w,dy:i=>hh(i)/2,dx:i=>onda(i+3,9)*(1-zm)})}}

// ---------- 4. CORTA ----------
const CORTES=[{t:T(9.25),a:-.42,y:1010,m:[110,0]},{t:T(9.625),a:.62,y:930,m:[-120,0]},{t:T(10),a:-1.02,y:960,m:[0,1500]}];
function corta(t){bg(C.k);
  const base=()=>{bg(C.w);const L=ln('AN','palavra',-.035);const v=t<T(9)?0:1,z=980/L.w;
    if(!v){for(const q of L){const e=out5(pr(t,T(8)-.05+q.i*.022,.26)),dx=(1-e)*(700+90*q.i);
        for(const s of[-1,1]){g.save();g.beginPath();g.rect(-3000,s<0?-3000:CY,7000,s<0?3000+CY:3000);g.clip();letra('AN',q.ch,CX+q.x*z+s*dx,CY,z,{cor:C.k,meio:.26});g.restore()}}
    }else{const e=back(pr(t,T(9)-.03,.12),1.6);palta('CORTA',CX,CY+440*e,1010*e,880*e,{cor:C.k})}};
  const nivel=n=>{if(n<0)return base();const c=CORTES[n],u=t-c.t-.05;if(u<=0)return nivel(n-1);
    const e=n===2?in2(pr(u,0,.2)):out5(pr(u,0,.3)),cs=Math.cos(c.a),sn=Math.sin(c.a);
    for(const s of[-1,1]){g.save();const m=c.m[0]*e*s,k=c.m[1]*e*s;g.translate(cs*m-sn*k,sn*m+cs*k);
      g.beginPath();const p=(x,y)=>[CX+cs*x-sn*y,c.y+sn*x+cs*y],b=s*4000,o=-s*.6;[p(-4000,o),p(4000,o),p(4000,b),p(-4000,b)].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.clip();nivel(n-1);g.restore()}};
  nivel(2);
  for(const c of CORTES){const u=t-c.t+.03;if(u<0||u>.2)continue;const a=out3(pr(u,0,.08)),b=in2(pr(u,.06,.13));g.save();g.translate(CX,c.y);g.rotate(c.a);const x0=lerp(-1500,1500,b),x1=lerp(-1500,1500,a),e=15*(1-b);
    g.fillStyle=C.r;g.beginPath();g.moveTo(x0,0);g.lineTo(lerp(x0,x1,.6),-e);g.lineTo(x1,0);g.lineTo(lerp(x0,x1,.6),e);g.fill();g.restore()}}

// ---------- 5. SOME ----------
const FUGA=[[-900,-420,-2],[-500,-1250,1.5],[-950,260,-3],[180,-1300,2.2],[820,-900,-1.8],[950,-120,3],[980,420,2],[-900,700,-2.4],[-260,1200,1.6],[420,1250,-2],[1000,500,2.6]];
const fugaT=i=>6.20+.058*i+(i===10?.05:0);
function some(t){bg(C.k);const A=ln('FI','palavra'),B=ln('FI','some'),z=860/A.w;
  const des=(q,n,y,t0)=>{const e=out3(pr(t,t0+q.i*.028,.22));if(!e)return;let x=CX+q.x*z,yy=y+(1-e)*70,r=(1-e)*.35,s=z*lerp(.8,1,e),v=t-fugaT(n);const f=FUGA[n];
    const olha=cl(1-Math.abs(v+.05)/.07);x-=f[0]*.022*olha;yy-=f[1]*.014*olha;           // recua antes de correr
    if(v>0){const k=in2(pr(v,0,.24));x+=f[0]*k;yy+=f[1]*k;r+=f[2]*k;s*=1-.35*k;if(k>=1)return}
    g.globalAlpha*=e;letra('FI',q.ch,x,yy,s,{r,meio:.23});g.globalAlpha=ALFA};
  A.forEach(q=>des(q,q.i,850,5.33));B.forEach(q=>des(q,7+q.i,1110,T(12)-.04))}

// ---------- 6. FICA ----------
const VOZ={mas:7.07,tem:7.25,palavra:7.43,que:8.31,fica:8.567};
function fica(t){
  if(t<T(18)){bg(C.k);const z=lerp(134,152,pr(t,7,2.07));
    const pal=(s,x,y,t0,sai)=>{const L=ln('FI',s),e=out3(pr(t,t0-.03,.2)),o=1-pr(t,sai,.16);if(!e||!o)return;g.globalAlpha*=e*o;for(const q of L)letra('FI',q.ch,CX+(x+q.x)*z,y+(1-e)*26-(1-o)*30,z,{meio:.23});g.globalAlpha=ALFA};
    const a=ln('FI','mas').w,b=ln('FI','tem').w,c=ln('FI','palavra').w,sp=.26,tot=a+b+c+2*sp;
    pal('mas',-tot/2+a/2,CY,VOZ.mas,8.1);pal('tem',-tot/2+a+sp+b/2,CY,VOZ.tem,8.1);pal('palavra',tot/2-c/2,CY,VOZ.palavra,8.1);
    const q=ln('FI','que').w,f=ln('FI','fica').w,junta=q+f+sp;
    pal('que',-junta/2+q/2,CY,VOZ.que,8.86);const jx=lerp(junta/2-f/2,0,io(pr(t,8.84,.2)));pal('fica',jx,CY,VOZ.fica,99);
  }else{const u=t-T(18),n=Math.min(3,Math.floor((t+1e-6-T(18))/.5)),cor=[C.r,C.p,C.b,C.k][n],tom=['#A80A1D','#3A0896','#1024B8',C.k][n];bg(cor);
    if(n<3){const v=t-T(18+n),W5=['pesa','gira','grita','corta','some'],s0=250;                                  // tudo passa atrás; "fica" não se mexe
      for(let r=0;r<9;r++){const d=r%2?1:-1,L=ln('AN',Array.from({length:7},(_,i)=>W5[(i+r*2+n)%5]).join(''),.0);const des=d*(1500*out3(cl(v/.5))+500*v)*.62;
        const y=r*225+60;for(const q of L){const x=CX+q.x*s0+des-d*600;if(x>-200&&x<1280)letra('AN',q.ch,x,y,s0,{cor:tom,meio:.26})}}}
    const e=back(pr(u,-.02,.13),1.5),k=u<.115?e:1;palta('FICA',CX,CY+800*k,1010*k,Math.max(60,1600*k),{cor:C.w})}}

// ---------- quadro ----------
let ALFA=1;
function cena(t){return t<1.0333-1e-4?pesa:t<T(4)-1e-4?gira:t<T(8)-1e-4?grita:t<5.3-1e-4?corta:t<7.0-1e-4?some:fica}
const NS=16,OBT=.3,acc=document.createElement('canvas');acc.width=W;acc.height=H;const tela=g,tmp=acc.getContext('2d',{alpha:false});
/** Desenha o quadro f com borrão de movimento (NS amostras em OBT da duração do quadro). */
window.quadro=f=>{const t0=f/FPS,fn=cena(t0);
  for(let s=0;s<NS;s++){g=tmp;g.setTransform(1,0,0,1,0,0);g.globalAlpha=ALFA=1;fn(t0+s/NS*OBT/FPS);tela.globalAlpha=1/(s+1);tela.drawImage(acc,0,0)}
  tela.globalAlpha=1};
window.N=DUR*FPS;
