// 2. RETRÔ ANOS 30: braços de borracha, tons de cinza, película gasta
const C2={dur:4,T:{ant:2.3,ring:2.5,land:3.1,iris:3.55},
sky(c){let g=c.createLinearGradient(0,0,0,1300);g.addColorStop(0,'#8b8b8b');g.addColorStop(.6,'#cfcfcf');g.addColorStop(1,'#efefef');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.filter='blur(26px)';for(let i=0;i<60;i++){c.fillStyle=`rgba(${rnd(i)>.5?'255,255,255':'70,70,70'},.11)`;c.fill(el(rnd(i+1)*W,rnd(i+2)*1200,60+rnd(i+3)*190,30+rnd(i+4)*70,rnd(i+5)))}c.filter='none'},
hills(c){const w=2160;[['#a9a9a9',1000,90,3],['#8a8a8a',1110,70,4]].forEach(([col,y,a,n],j)=>{const q=new Path2D();q.moveTo(0,1500);for(let x=0;x<=w;x+=20)q.lineTo(x,y-a*Math.sin(x/w*TAU*n+j)-a*.4*Math.sin(x/w*TAU*(n+3)));q.lineTo(w,1500);q.closePath();c.fillStyle=col;c.fill(q);c.save();c.clip(q);c.filter='blur(14px)';for(let i=0;i<70;i++){c.fillStyle=`rgba(${rnd(i+j)>.5?'255,255,255':'40,40,40'},.13)`;c.fill(el(rnd(i+7)*w,y-60+rnd(i+8)*330,30+rnd(i+9)*120,16+rnd(i+3)*40))}c.filter='none';c.restore();ln(c,q,4,'rgba(50,50,50,.55)');
  for(let i=0;i<9;i++){const x=(i+.3+rnd(i+j*9)*.5)*w/9,yy=y-a*Math.sin(x/w*TAU*n+j)-a*.4*Math.sin(x/w*TAU*(n+3))+16,s=.7+rnd(i+30)*.5;ln(c,sp([[x,yy],[x+3,yy-60*s]],false),9*s,'#4c4c4c');cel(c,sp([[x-34*s,yy-60*s],[x-26*s,yy-120*s],[x,yy-160*s],[x+30*s,yy-116*s],[x+36*s,yy-58*s],[x,yy-44*s]]),j?'#767676':'#959595',j?'#5a5a5a':'#7b7b7b',{lw:4,ink:'#444'})}})},
house(c,x,i,b,wake){const h=[430,520,390][i%3],w=[250,220,280][i%3],sq=1+b*.035,ln2='#161616',jm=wake?-Math.abs(Math.sin(wake*9))*46*Math.exp(-wake*1.6):0;
 at(c,x,1392+jm,Math.sin(b*2+i)*.02,(1/sq)*(wake?1-.05*Math.sin(wake*20)*Math.exp(-wake*3):1),sq*(wake?1+.12*Math.sin(wake*20)*Math.exp(-wake*3):1),()=>{
  const o={ink:ln2,lw:7,dx:-14};cel(c,sp([[w*.18,-h-40],[w*.34,-h-44],[w*.33,-h-170],[w*.19,-h-166]],true,.3),'#8d8d8d','#5f5f5f',o);
  cel(c,sp([[-w/2,0],[-w/2-12,-h*.5],[-w/2+4,-h],[w/2-4,-h],[w/2+12,-h*.5],[w/2,0]],true,.4),['#d9d9d9','#bdbdbd','#e6e6e6'][i%3],['#a2a2a2','#858585','#aeaeae'][i%3],o);
  cel(c,sp([[-w/2-44,-h+8],[0,-h-150],[w/2+44,-h+8],[0,-h+22]],true,.35),['#5b5b5b','#444','#6b6b6b'][i%3],['#383838','#2c2c2c','#454545'][i%3],o);
  for(let r=0;r<2;r++)for(let k=-2;k<3;k++)ln(c,sp([[k*38-10+r*18,-h-18-r*38],[k*38+4+r*18,-h-8-r*38],[k*38+18+r*18,-h-20-r*38]],false),4,'rgba(0,0,0,.5)');
  // janelas-olhos e porta-boca
  [-1,1].forEach(s=>{const ex=s*w*.22,ey=-h*.66,rx=w*.135,ry=h*.13*(wake?1.25:1);cel(c,el(ex,ey,rx,ry),wake?'#fff':'#4a4a4a',wake?'#e4e4e4':'#303030',o);if(wake){at(c,ex+4,ey+4,0,1,1,()=>{const p=new Path2D();p.moveTo(0,0);p.ellipse(0,0,rx*.5,ry*.62,0,-.25,TAU-1.1);p.closePath();c.fillStyle='#111';c.fill(p)})}else{cel(c,sp([[ex-rx*1.2,ey-ry*1.2],[ex+rx*1.2,ey-ry*1.2],[ex+rx*1.12,ey+ry*.45],[ex,ey+ry*.62],[ex-rx*1.12,ey+ry*.45]],true,.7),'#9a9a9a','#777',{...o,lw:6});for(let k=-1;k<2;k++)ln(c,sp([[ex+k*rx*.6,ey+ry*.5],[ex+k*rx*.75,ey+ry*.82]],false),5,ln2)}});
  const mh=wake?h*.2:h*.05+b*4;cel(c,sp([[-w*.15,-h*.32-mh*.4],[0,-h*.34-mh*.5],[w*.15,-h*.32-mh*.4],[w*.16,-h*.3+mh*.6],[0,-h*.28+mh],[-w*.16,-h*.3+mh*.6]]),'#151515','#151515',{...o,in:()=>{c.fillStyle='#a8a8a8';c.fill(el(0,-h*.28+mh,w*.1,mh*.55))}});
 });},
sun(c,t,b,up){at(c,848,668-up*14+b*9,Math.sin(t*3)*.05,1,1,()=>{const n=14;for(let i=0;i<n;i++){const a=i*TAU/n+t*.5,l=(i%2?210:180)+b*16+up*26;at(c,Math.cos(a)*l*.9,Math.sin(a)*l*.9,a+Math.PI/2,1,1,()=>cel(c,sp([[-20,34],[Math.sin(t*9+i)*7,-36-up*14],[20,34]],true,.6),'#f4f4f4','#c4c4c4',{lw:5,ink:'#2a2a2a',dx:-5}))}
 cel(c,el(0,0,132,132*(1+b*.03)),'#fafafa','#c9c9c9',{lw:7,ink:'#1b1b1b'});[-1,1].forEach(s=>{if(up){const p=new Path2D();p.moveTo(s*38,-22);p.ellipse(s*38,-22,17,34,0,-2.4,TAU-3.2);p.closePath();c.fillStyle='#111';c.fill(p)}else ln(c,sp([[s*38-24,-14],[s*38,-2],[s*38+24,-14]],false),8);c.fillStyle='rgba(120,120,120,.45)';c.fill(el(s*82,28,22,14))});
 cel(c,up?sp([[-46,24],[0,34],[46,24],[34,70],[0,84],[-34,70]]):el(0,46,15+b*6,17+b*8),'#141414','#141414',{lw:6,ink:'#111',in:()=>{c.fillStyle='#b5b5b5';if(up)c.fill(el(0,80,26,18))}})})},
glove(c,x,y,r,flip,open){at(c,x,y,r,flip*1.18,1.18,()=>{const o={lw:8,ink:'#0c0c0c',dx:-7};if(open){[[-.85,54],[-.25,68],[.35,64]].forEach(([a,l])=>{limb(c,sp([[Math.sin(a)*12,-Math.cos(a)*16],[Math.sin(a)*l,-Math.cos(a)*l],[Math.sin(a*1.1)*(l+20),-Math.cos(a*1.1)*(l+20)]],false),32,'#fff','#cdcdcd',8,'#0c0c0c')});limb(c,sp([[22,14],[54,4],[72,-14]],false),30,'#fff','#cdcdcd',8,'#0c0c0c')}else limb(c,sp([[-22,-14],[-38,-32],[-30,-50]],false),26,'#fff','#cdcdcd',8,'#0c0c0c');
 cel(c,sp([[-38,-22],[0,-38],[38,-20],[40,18],[8,36],[-32,26]]),'#fff','#cdcdcd',o);if(open){c.fillStyle='#fff';c.fill(el(2,-16,28,18))}else for(let i=0;i<2;i++)ln(c,sp([[2+i*18,-36],[6+i*18,-16]],false),5,'#0c0c0c');for(let i=-1;i<2;i++)ln(c,sp([[i*13,2],[i*12,18]],false),5,'#0c0c0c');cel(c,sp([[-30,30],[0,24],[30,30],[32,48],[0,54],[-32,48]]),'#fff','#bdbdbd',{...o,lw:7})})},
clock(c,t,o){const I='#0c0c0c',{sx,sy,rot,look,ring,wink,grin}=o,vib=ring?Math.sin(t*140)*7:0;at(c,vib,0,rot,sx,sy,()=>{
 // alça, sinos e martelo
 ln(c,sp([[-60,-215],[-46,-292],[0,-316],[46,-292],[60,-215]],false),26,I);ln(c,sp([[-60,-215],[-46,-292],[0,-316],[46,-292],[60,-215]],false),10,'#d2d2d2');
 const hm=ring?Math.sin(t*95)*42:Math.sin(t*TAU)*5;ln(c,sp([[0,-200],[hm*.6,-240],[hm,-262]],false),13,I);cel(c,el(hm,-266,20,17),'#777','#444',{lw:7,ink:I,dx:-5});
 [-1,1].forEach(s=>at(c,s*124,-196,s*(.6+(ring?Math.sin(t*120+s)*.1:0)),1,1,()=>{ln(c,sp([[0,40],[0,0]],false),18,I);cel(c,sp([[-88,6],[-76,-46],[-36,-84],[0,-90],[36,-84],[76,-46],[88,6],[0,18]],true,.9),'#d8d8d8','#6e6e6e',{lw:9,ink:I,dx:-20,dy:-8,in:()=>{c.fillStyle='rgba(255,255,255,.95)';c.fill(sp([[-54,-40],[-34,-66],[-20,-70],[-34,-34],[-46,-18]]))}});cel(c,el(0,-94,12),'#efefef','#999',{lw:6,ink:I,dx:-3})}));
 // caixa e mostrador
 cel(c,el(0,0,212,206),'#5d5d5d','#262626',{lw:10,ink:I,dx:-20,dy:-18,in:()=>ln(c,sp([[-178,-30],[-150,-110],[-86,-168]],false),13,'rgba(255,255,255,.85)')});
 cel(c,el(0,0,168,163),'#fbfbfb','#d0d0d0',{lw:8,ink:I,dx:14,dy:14});
 for(let i=0;i<12;i++){const a=i*TAU/12;if(i%3)c.fillStyle=I,c.fill(el(Math.sin(a)*146,-Math.cos(a)*141,6));else txt(c,['12','3','6','9'][i/3],Math.sin(a)*138,-Math.cos(a)*133+3,38,'Lime',I)}
 const L=look*20;
 // olhos em fatia de torta
 [-1,1].forEach(s=>{const x=s*41+L,y=-50,w=wink&&s>0;if(w)ln(c,sp([[x-32,y+8],[x,y-16],[x+34,y+10]],false),11,I);else{cel(c,el(x,y,37,56),'#fff','#fff',{lw:7,ink:I});const p=new Path2D(),px=x+look*9,py=y+9;p.moveTo(px,py);p.ellipse(px,py,22,36,0,-.35,TAU-1.15);p.closePath();c.fillStyle=I;c.fill(p)}
  const by=y-78-(o.brow||0);ln(c,sp([[x-26,by+(s<0?8:2)],[x,by-8],[x+26,by+(s<0?2:8)]],false),12,I)});
 // boca
 const m=grin;cel(c,sp([[-86+L,42],[0+L,58],[86+L,42],[66+L,62+m*46],[0+L,74+m*62],[-66+L,62+m*46]]),I,I,{lw:7,ink:I,in:()=>{c.fillStyle='#b9b9b9';c.fill(sp([[-50+L,100+m*44],[-22+L,66+m*30],[0+L,74+m*28],[24+L,66+m*30],[52+L,100+m*44],[0+L,150+m*40]]))}});[-1,1].forEach(s=>{ln(c,sp([[s*88+L,32],[s*92+L,44],[s*82+L,54]],false),7,I);c.fillStyle='rgba(120,120,120,.4)';c.fill(el(s*102+L,18,22,14))});
 // ponteiros-bigode com nariz
 const mt=ring?Math.sin(t*110)*.3:Math.sin(t*TAU*2)*.08;[-1,1].forEach(s=>at(c,L,22,s*(.16+mt),s,1,()=>{cel(c,sp([[4,-9],[52,-15],[84,-26],[122,-14],[88,4],[54,8],[4,9]],true,.8),I,I,{lw:4,ink:I});ln(c,sp([[24,-6],[58,-10]],false),4,'#8a8a8a')}));
 cel(c,el(L,12,27,23),'#3a3a3a',I,{lw:6,ink:I,dx:-5});c.fillStyle='#fff';c.fill(el(L-9,4,7,5,.4));
 // gravata
 at(c,0,212,0,1,1,()=>{cel(c,sp([[0,0],[-62,-30],[-70,28],[0,6],[70,28],[62,-30]],true,.5),'#f2f2f2','#a9a9a9',{lw:8,ink:I});cel(c,el(0,2,17,19),'#ddd','#888',{lw:7,ink:I,dx:-4});c.fillStyle='#222';[[-44,-4],[-34,12],[44,-4],[34,12]].forEach(p=>c.fill(el(...p,5)))})})},
shoe(c,x,y,r,s){at(c,x,y,r,s*1.15,1.15,()=>{cel(c,sp([[-46,8],[-44,-34],[-8,-46],[30,-36],[78,-30],[104,0],[88,26],[-34,28]]),'#2f2f2f','#101010',{lw:9,ink:'#0c0c0c',dx:-6,in:()=>ln(c,sp([[46,-20],[70,-16],[84,-4]],false),9,'rgba(255,255,255,.85)')});ln(c,sp([[-42,20],[20,23],[98,16]],false),7,'#d9d9d9');cel(c,el(-20,-44,28,15),'#fff','#bbb',{lw:7,ink:'#0c0c0c',dx:-4})})},
draw(c,t0){const T=this.T,t=Math.floor(t0*15+.001)/15,r=t-T.ring,ringing=r>=0&&t<T.land,beat=(1-Math.cos(t*TAU*2))/2,walk=t<T.ant;
 const scr=kf(t,[0,0],[T.ant,560,'lin'],[T.ant+.2,585,'out']);
 c.drawImage(layer('c2s',c=>this.sky(c)),0,0);const wk=r>=.06?r:0;
 this.sun(c,t,beat*2-1,wk?1:0);
 const hl=layer('c2h',c=>this.hills(c),2160,1500),ox=-(scr*.35)%2160;c.drawImage(hl,ox,0);c.drawImage(hl,ox+2160,0);
 // rua: calçada e casas com rosto
 const base=sp([[-80,1392],[1200,1392],[1200,2000],[-80,2000]],true,.01);c.fillStyle='#9d9d9d';c.fillRect(0,1385,W,600);
 for(let i=0;i<7;i++){const x=70+i*330-scr*.75;if(x>-250&&x<1330)this.house(c,x,i,Math.sin(t*TAU*2+i*.0)*(1),wk?Math.max(0,wk-.04*Math.abs(x-540)/330)||.001:0)}
 let g=c.createLinearGradient(0,1385,0,H);g.addColorStop(0,'#7d7d7d');g.addColorStop(.12,'#b8b8b8');g.addColorStop(1,'#5c5c5c');c.fillStyle=g;c.fillRect(0,1392,W,540);ln(c,sp([[-20,1392],[1100,1392]],false),8,'#1a1a1a');ln(c,sp([[-20,1452],[540,1456],[1100,1452]],false),6,'#2c2c2c');
 for(let i=0;i<16;i++){const x=((i*150-scr)%2400+2400)%2400-150;ln(c,sp([[x+20,1396],[x-6,1450]],false),5,'#3a3a3a')}
 for(let i=0;i<34;i++){const y=1490+Math.pow(rnd(i),1.4)*420,x=((rnd(i+50)*1500-scr*(1+(y-1450)/700))%1500+1500)%1500-200,s=.7+(y-1450)/330;ln(c,sp([[x,y],[x+22*s,y-9*s],[x+46*s,y]],false),4*s,'rgba(40,40,40,.55)')}
 // personagem
 const ph=t*TAU,bob=walk?-Math.abs(Math.sin(ph))*34:0;
 const jump=r>=0?-kf(r,[0,0],[.22,250,'out'],[.45,235,'io'],[T.land-T.ring,0,'in']):0;
 const sqy=walk?1+.07*Math.sin(ph*2-.6):kf(t,[T.ant,1],[T.ring-.02,.7,'out'],[T.ring+.08,1.24,'out'],[T.land-.08,1.12],[T.land+.04,.76,'out'],[T.land+.2,1.06,'io'],[T.land+.34,1]);
 const cx=540+(walk?Math.sin(ph)*16:0),gy=1662,hipY=gy-226+bob+jump+(1-sqy)*170,cy=hipY-200*sqy;
 const sh=1+jump/520;c.save();c.filter='blur(5px)';c.fillStyle='rgba(20,20,20,.55)';c.fill(el(cx,gy+30,230*sh,30*sh));c.restore();
 const I='#0c0c0c',hose=(p,w)=>{ln(c,p,w+12,I);ln(c,p,w*.16,'rgba(255,255,255,.0)');ln(c,p,w,'#1b1b1b');c.save();c.translate(-5,-4);ln(c,p,5,'rgba(255,255,255,.55)');c.restore()};
 // pernas
 [-1,1].forEach(s=>{const hp=[cx+s*66,hipY-34];let f,fr=0,mid;if(walk){const a=ph+(s>0?Math.PI:0);f=[cx+s*34+Math.cos(a)*150,gy-Math.max(0,Math.sin(a))*120];fr=Math.sin(a)>0?-.5*Math.cos(a)-.1:0;mid=[(hp[0]+f[0])/2+60+Math.max(0,Math.sin(a))*60,(hp[1]+f[1])/2+4]}
  else if(r<0){f=[cx+s*110,gy];mid=[cx+s*170,(hp[1]+gy)/2]}else if(ringing){const w=Math.sin(t*60+s)*34;f=[cx+s*(190)+w,gy+jump*.92-20+Math.cos(t*60)*20];fr=s*-.5;mid=[cx+s*210,hipY+60-w]}else{f=[cx+s*(s<0?120:176),gy];fr=s>0?-.45:0;mid=[cx+s*(s<0?170:100),(hp[1]+gy)/2]}
  hose(sp([hp,mid,[f[0]-(walk?16:s*16),f[1]-44]],false,1.1),24);this.shoe(c,f[0],f[1],fr,walk||s>0?1:-1)});
 // braços
 const arms=[-1,1].map(s=>{const a=[cx+s*190,cy+40];let h,m,rr_=0,op=false;if(walk){const u=Math.sin(ph+(s>0?0:Math.PI));h=[cx+s*250+u*70,cy+70-u*190];m=[cx+s*300,cy+130-u*60];rr_=u*.7+s*.5;op=u>.2}else if(r<0){h=[cx+s*170,cy+230];m=[cx+s*330,cy+160];rr_=Math.PI}
  else if(ringing){const w=Math.sin(t*70+s*2);h=[cx+s*350+w*40,cy-190+Math.cos(t*66+s)*70];m=[cx+s*330,cy+40+w*60];rr_=s*.6+w*.4;op=true}else{const w=Math.sin((t-T.land)*16)*20*Math.exp(-(t-T.land)*3);h=s<0?[cx-340,cy-170+w]:[cx+330,cy-60-w];m=s<0?[cx-330,cy+60]:[cx+300,cy+90];rr_=s*.75;op=true}return{a,h,m,rr_,op,s}});
 arms.filter(a=>a.s<0||!walk).forEach(a=>hose(sp([a.a,a.m,a.h],false,1.15),22));
 at(c,cx,cy,0,1.06,1.06,()=>this.clock(c,t,{sx:1/Math.sqrt(sqy),sy:sqy,rot:walk?Math.sin(ph)*.09:ringing?Math.sin(t*50)*.05:t>=T.land?-.07:0,look:walk?1:0,ring:ringing,wink:t>=T.land+.16,grin:walk?.35+.4*beat:ringing?1.25:.9,brow:ringing?22:walk?6*beat:10}));
 arms.forEach(a=>{if(a.s>0&&walk)hose(sp([a.a,a.m,a.h],false,1.15),22);this.glove(c,a.h[0],a.h[1],a.rr_,a.s,a.op)});
 // riscos de som
 if(ringing){for(let i=0;i<9;i++){const a=-Math.PI*(.27+.46*i/8),k=(Math.floor(t*15)+i)%2,r0=375+k*24,l=70+rnd(i+Math.floor(t*15))*70;ln(c,sp([[cx+Math.cos(a)*r0,cy-70+Math.sin(a)*r0],[cx+Math.cos(a)*(r0+l),cy-70+Math.sin(a)*(r0+l)]],false),13,'#0c0c0c');ln(c,sp([[cx+Math.cos(a)*r0,cy-70+Math.sin(a)*r0],[cx+Math.cos(a)*(r0+l),cy-70+Math.sin(a)*(r0+l)]],false),6,'#fff')}}
 if(t>=T.land+.16){const u=cl((t-T.land-.16)/.45),x=cx+150,y=cy-190,s=Math.sin(u*Math.PI)*70+4;at(c,x,y,u*1.2,1,1,()=>cel(c,poly([[0,-s],[s*.2,-s*.2],[s,0],[s*.2,s*.2],[0,s],[-s*.2,s*.2],[-s,0],[-s*.2,-s*.2]]),'#fff','#fff',{lw:6,ink:I}))}
 // letreiro
 const arch=(str,y,sz,R,sc=1,sp_=0)=>{c.save();c.font=`${sz}px Lime`;const ws=[...str].map(q=>c.measureText(q).width+sp_),tw=ws.reduce((a,b)=>a+b);let u=-tw/2;const L=[...str].map((q,i)=>{const a=(u+ws[i]/2)/R;u+=ws[i];return[q,540+Math.sin(a)*R,y+R-Math.cos(a)*R+Math.sin(t*TAU*2+i*.7)*5,a]});for(const p of[0,1])L.forEach(([q,x,yy,a])=>txt(c,q,x,yy,sz,'Lime',p?'#fff':I,{r:a,s:sc,st:p?0:30,sc:I}));c.restore()};
 if(t<T.ring)arch('Hora de acordar!',318,100,1500);else if(ringing)arch('TRRRIM!',330,200+Math.floor(t*15)%2*10,1300,kf(t,[T.ring,.6],[T.ring+.1,1.05,'out'],[T.ring+.2,1]));
 // íris
 const ir=t0<.4?kf(t0,[0,800],[.34,1250,'io']):kf(t0,[T.iris,1250],[T.iris+.4,330,'out']);if(ir<1240){const q=new Path2D();q.rect(-10,-10,W+20,H+20);const ix=t0<1?540:cx+20,iy=t0<1?900:cy-40;q.ellipse(ix,iy,ir,ir,0,0,TAU);c.fillStyle='#070707';c.fill(q,'evenodd')}},
post(c,t0){const f=Math.floor(t0*24),d=layer('c2p',()=>{}),p=d.getContext('2d');p.drawImage(c.canvas,0,0);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);
 // tremor da janela do projetor, halo e perda de nitidez
 const jx=(rnd(f)-.5)*5,jy=(rnd(f+40)-.5)*7+(rnd(f+90)>.94?14:0);c.filter='blur(1.1px) contrast(1.12) brightness(1.1)';c.drawImage(d,jx-8,jy-12,W+16,H+24);c.filter='blur(16px)';c.globalAlpha=.2;c.globalCompositeOperation='screen';c.drawImage(d,jx,jy);c.filter='none';c.globalAlpha=1;
 c.globalCompositeOperation='multiply';c.fillStyle='#f6e6c6';c.fillRect(0,0,W,H);c.globalCompositeOperation='lighten';c.fillStyle='#1d1710';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
 grain(c,Math.floor(t0*24)/30,30);grain(c,Math.floor(t0*24)/30+3,9,'screen');vig(c,.72,'12,8,4',560);
 c.fillStyle=`rgba(${rnd(f+3)>.5?'255,240,210':'0,0,0'},${rnd(f+4)*.07})`;c.fillRect(0,0,W,H);
 // riscos, poeira e fio
 for(let i=0;i<3;i++){const s=Math.floor(f/7)+i*31;if(rnd(s)>.35){const x=rnd(s+5)*W+(rnd(f+i)-.5)*5;c.fillStyle=rnd(s+2)>.4?'rgba(255,246,225,.32)':'rgba(10,8,5,.4)';c.fillRect(x,0,1.6+rnd(s+8)*1.8,H)}}
 for(let i=0;i<12;i++){const s=f*13+i;if(rnd(s)>.45){c.fillStyle=rnd(s+1)>.45?'rgba(255,248,230,.7)':'rgba(12,8,4,.7)';const x=rnd(s+2)*W,y=rnd(s+3)*H,z=1.5+rnd(s+4)*7;c.fill(sp([[x-z,y],[x,y-z*rnd(s+6)],[x+z,y+z*.4],[x+z*.2,y+z]]))}}
 if(rnd(Math.floor(f/5)+77)>.6){const s=Math.floor(f/5),x=200+rnd(s)*700,y=300+rnd(s+1)*1200;ln(c,sp([[x,y],[x+40,y-50*rnd(s+2)],[x+90,y+30],[x+120,y-30]],false),2.4,'rgba(12,8,4,.65)')}
 // cantos arredondados do fotograma
 const q=new Path2D();q.rect(-10,-10,W+20,H+20);q.roundRect(14+jx,14+jy,W-28,H-28,54);c.filter='blur(5px)';c.fillStyle='#060402';c.fill(q,'evenodd');c.filter='none'}};
