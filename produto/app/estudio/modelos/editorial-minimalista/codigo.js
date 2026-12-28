const W=1080,H=1920,cv=document.getElementById('c'),out=cv.getContext('2d'),sub=new OffscreenCanvas(W,H),c=sub.getContext('2d');
const INK='#2b130b',KEY='#a8401f',DISC='#d9804f',cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),pr=(t,a,d)=>cl((t-a)/d),mix=(a,b,k)=>a+(b-a)*k;
const o5=x=>1-(1-x)**5,o3=x=>1-(1-x)**3,io=x=>x<.5?8*x**4:1-8*(1-x)**4,ios=x=>x*x*(3-2*x),back=x=>1+2.0*(x-1)**3+1.0*(x-1)**2;
const im={};let T,E;
const img=(k,x,y,s,sp)=>{ // recorte com sombra suave (sombra guardada em 1/4 com margem sp)
  const i=im[k],h=im[k+'_s'];c.drawImage(h,x-sp*s+10,y-sp*s+26,h.width*4*s,h.height*4*s);c.drawImage(i,x,y,i.width*s,i.height*s)};
const disc=(x,y,r,col)=>{c.save();c.shadowColor='rgba(120,50,22,.28)';c.shadowBlur=46;c.shadowOffsetY=18;c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fill();c.restore()};
const arc=(x,y,r,a,k,w=2.6,col=INK,al=.8)=>{if(k<=0)return;c.save();c.globalAlpha*=al;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.arc(x,y,r,a,a+Math.PI*2*k);c.stroke();c.restore()};
// palavras de uma linha entram uma a uma: sobem 34px, saem do desfoque
function line(ws,cx,y,px,t,{font='G',col=INK,gap=.25,pop=0}={}){c.font=`${px}px ${font}`;const g=px*gap,w=ws.map(q=>c.measureText(q[0]).width);let x=cx-(w.reduce((a,b)=>a+b,0)+g*(ws.length-1))/2;
  ws.forEach((q,i)=>{const k=pr(t,q[1]-.07,.36);if(k>0){c.save();c.globalAlpha*=ios(cl(k*1.7));const e=o5(k);c.translate(x+w[i]/2,y+(1-e)*(pop?60:34));if(pop){const s=mix(.86,1,e);c.scale(s,s)}
    if(k<.5)c.filter=`blur(${((.5-k)*14).toFixed(1)}px)`;if(pop){c.shadowColor='rgba(120,50,22,.25)';c.shadowBlur=22;c.shadowOffsetY=9}c.textAlign='center';c.fillStyle=col;c.fillText(q[0],0,0);c.restore()}x+=w[i]+g})}
// linha do cheiro: caminho amostrado
function poly(P,n=40){const q=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],d=P[i+1],e=P[Math.min(P.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,f=k=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t*t+(3*b[k]-a[k]-3*d[k]+e[k])*t*t*t);q.push([f(0),f(1)])}}q.push(P[P.length-1]);let L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));return{q,L,len:L[L.length-1]}}
function draw(p,a,b,w,col,dot,case_){a=cl(a)*p.len;b=cl(b)*p.len;if(b<=a)return;const s=[];for(let i=0;i<p.q.length;i++)if(p.L[i]>=a&&p.L[i]<=b)s.push(p.q[i]);if(s.length<2)return;
  c.save();c.lineCap=c.lineJoin='round';const go=(w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();s.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()};if(case_)go(w+7,case_);go(w,col);if(dot){const e=s[s.length-1];c.fillStyle=col;c.beginPath();c.arc(e[0],e[1],dot,0,7);c.fill()}c.restore()}
const S2=[1200,250],G=[120,640,.95],N2=[S2[0]+G[0]+72*G[2],S2[1]+G[1]+630*G[2]];
const steam=poly([[520,985],[548,900],[498,815],[560,735],[700,690],[860,730],[930,850],[850,930],[770,850],[850,745],[1010,760],[1120,980],[1190,1300],[1260,1480],[N2[0]-6,N2[1]]]);
const M=[165,572,.92],hx=x=>M[0]+x*M[2],hy=y=>M[1]+y*M[2],CC=[hx(590),hy(535)],CR=172;
const smell=poly([[-30,1330],[60,1255],[130,1262],[hx(82),hy(640)],[hx(190),hy(672)],[hx(300),hy(655)],[CC[0]-CR*.93,CC[1]+CR*.38]]);
function scene1(t){const e=o5(pr(t,-.12,.9)),fl=Math.sin(t*1.7)*6;
  disc(540,1140,400*mix(.72,1,e),DISC);arc(540,1140,452,-2.2,o3(pr(t,.1,1.1))*.8);
  c.save();c.translate(540,1160+fl+(1-e)*150);c.rotate((1-e)*-.12+Math.sin(t*1.1)*.008);const s=mix(.62,.715,e);img('bolo',-627*s,-645*s,s,90);c.restore();
  line([['Um',T.um]],540,392,92,t);line([['CHEIRO',T.cheiro]],540,588,226,t,{col:KEY,pop:1})}
function scene2(t,txt=1){const e=back(pr(t,E.p1+.25,1.0)),br=Math.sin((t-E.p1)*2.2)*5;
  disc(650,1330,470*mix(.8,1,o5(pr(t,E.p1+.2,1))),DISC);arc(650,1330,530,-2.6,o3(pr(t,E.p1+.45,1.1))*.62);
  c.save();c.translate(0,(1-e)*170-Math.abs(br));img('menina',G[0],G[1],G[2],90);c.restore();
  if(txt>0){c.save();c.globalAlpha*=txt;line([['E',T.e],['você',T.voce],['tem',T.tem]],540,372,84,t);
    const k=ios(pr(t,T.sete-.34,.36)),n=Math.round(mix(40,7,k));
    if(t>T.sete-.36){c.save();c.font='330px G';c.textAlign='center';c.fillStyle=KEY;c.globalAlpha*=pr(t,T.sete-.36,.14)*(k<1?.55:1);c.shadowColor='rgba(120,50,22,.25)';c.shadowBlur=22;c.shadowOffsetY=9;c.fillText(n,232,646);c.restore()}
    line([['ANOS',T.anos]],610,640,196,t,{col:KEY,pop:1});line([['de',T.de],['novo',T.novo]],610,752,112,t,{font:'I',gap:.2});c.restore()}}
function frame(t){
  const bx=-60-14*Math.sin(t*.35),by=-90-t*5;c.globalAlpha=1;c.drawImage(im.bg,bx,by);
  c.save();c.translate(-40,1960);c.rotate(Math.sin(t*.9)*.022);c.drawImage(im.folha,-60,-1230,1456,1300);c.restore();
  const p1=io(pr(t,E.p1,E.d1)),z=pr(t,E.p2,E.d2);
  if(z<=0){ // mundo continuo: a camera segue a linha do cheiro
    c.save();c.translate(-S2[0]*p1,-S2[1]*p1);
    if(p1<1)scene1(t);
    if(p1>0){c.save();c.translate(...S2);scene2(t);c.restore()}
    const k=mix(o3(pr(t,.35,.95))*.60,1,io(pr(t,E.p1-.05,E.d1+.12)));draw(steam,mix(0,.62,p1),k,4,INK,9);
    c.restore();return}
  // recuo: a menina vira a lembranca dentro da cabeca da mulher adulta
  const S0=1130/CR,e=io(z),S1=Math.exp(mix(Math.log(S0),0,e)),S=S1*(1+.035*ios(pr(t,E.p2+E.d2-.35,3.4))),f=(S1-1)/(S0-1),px=mix(CC[0],540,f),py=mix(CC[1],960,f);
  c.save();c.translate(px,py);c.scale(S,S);c.translate(-CC[0],-CC[1]);
  img('mulher',hx(-20),hy(-20),M[2]/1.5,120);c.restore();
  const R=CR*S,pu=o5(pr(t,T.memoria-.04,.5)),R2=R*(1+.05*Math.sin(Math.PI*pr(t,T.memoria-.04,.6)));
  c.save();c.beginPath();c.arc(px,py,R2,0,7);c.clip();const q=S/S0*mix(1,2.05,e);
  c.translate(px,py);c.scale(q,q);c.translate(-mix(540,560,e),-mix(960,1130,e));c.drawImage(im.bg,-700,-1300,2500,4600);
  c.translate(0,0);c.drawImage(im.bg,bx,by);scene2(t,1-pr(t,E.p2+.1,.25));
  const kk=1-pr(t,E.p2,.3);if(kk>0){c.globalAlpha=kk;c.translate(-S2[0],-S2[1]);draw(steam,.62,1,4,INK,9)}c.restore();
  arc(px,py,R2,0,1,7,'#fff6ee',1);
  // linha entra pelo nariz e chega na lembranca
  const a=pr(t,T.olfato-.1,T.caminho-T.olfato+.1),b=pr(t,T.caminho+.1,T.memoria-T.caminho-.12);
  c.save();c.translate(px,py);c.scale(S,S);c.translate(-CC[0],-CC[1]);draw(smell,0,.47*ios(a)+.53*ios(b),5,KEY,10,a>=1?null:null);
  if(b>0)draw(smell,.46,.47+.53*ios(b),6,'#e2713c',11,'rgba(255,246,238,.95)');c.restore();
  [[214,.0],[262,.12],[322,.24]].forEach(([r,d],i)=>arc(px,py,mix(CR,r,o5(pr(t,T.memoria+d-.03,.7))),-2.5+i*.7,pr(t,T.memoria+d-.03,.05)*mix(.35,.92-.16*i,o3(pr(t,T.memoria+d,.9))),3,'#ffe9da',.85-.2*i));
  line([['O',T.o],['olfato',T.olfato],['tem',T.tem2],['um',T.um2],['caminho',T.caminho]],540,318,72,t);
  line([['quase',T.quase],['direto',T.direto]],400,408,96,t,{font:'I',gap:.2});line([['até',T.ate],['a',T.a]],738,404,72,t);
  line([['MEMÓRIA',T.memoria]],540,612,186,t,{col:KEY,pop:1})}
window.seek=(t,n=5)=>{const mv=(t>E.p1-.05&&t<E.p1+E.d1+.1)||(t>E.p2-.05&&t<E.p2+E.d2+.1)||t<.5;const hot=(t>E.p1+.2&&t<E.p1+E.d1-.15)||(t>E.p2+.2&&t<E.p2+E.d2-.2);n=hot?16:mv?6:1;for(let i=0;i<n;i++){frame(t+(i/n)*.5/30);out.globalAlpha=1/(i+1);out.drawImage(sub,0,0)}out.globalAlpha=1;return cv.toDataURL('image/jpeg',.96)};
window.boot=async()=>{T=TL.w;E={p1:T.e-.42,d1:.95,p2:T.o-.62,d2:1.0};await Promise.all(['G','I'].map(f=>document.fonts.load('80px '+f)));for(const[k,f]of Object.entries({bg:'bg',folha:'folha',bolo:'bolo',bolo_s:'bolo_s',menina:'menina',menina_s:'menina_s',mulher:'mulher',mulher_s:'mulher_s'})){const b=await(await fetch(f+'.png')).blob();im[k]=await createImageBitmap(b)}return 1};
