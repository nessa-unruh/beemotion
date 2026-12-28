// 1. CARTOON ARTICULADO
const C1={dur:4,T:{gole:1.42,trem:2.02,grito:2.4},
bg(c){ // cozinha torta de madrugada
 const wall=c.createLinearGradient(0,0,W,H*.8);wall.addColorStop(0,'#3f6f8f');wall.addColorStop(1,'#2b4a72');c.fillStyle=wall;c.fillRect(0,0,W,H);
 // papel de parede listrado
 c.globalAlpha=.13;c.fillStyle='#bfe3e0';for(let i=0;i<12;i++)c.fill(poly([[i*100-30,0],[i*100+18,0],[i*98+40,1330],[i*98-8,1330]]));c.globalAlpha=1;
 const I='#1b2342',o={ink:I,lw:7,dx:-12,dy:-10};
 // azulejo
 c.save();c.beginPath();c.rect(0,980,W,350);c.clip();for(let y=0;y<4;y++)for(let x=0;x<12;x++){c.fillStyle=(x+y)%2?'#6fa8ac':'#5b94a1';c.fill(rr(x*96-20+(y%2)*4,985+y*88,90,82,9));c.fillStyle='rgba(255,255,255,.13)';c.fill(rr(x*96-12+(y%2)*4,992+y*88,34,9,5))}c.restore();
 // janela
 cel(c,sp([[372,330],[735,300],[752,560],[742,812],[388,820],[364,570]],true,.35),'#d9925f','#a9623f',o);
 const wq=sp([[404,366],[704,340],[716,560],[708,776],[416,784],[398,570]],true,.35);c.save();c.clip(wq);let g=c.createLinearGradient(0,340,0,790);g.addColorStop(0,'#46468c');g.addColorStop(.5,'#c56b8d');g.addColorStop(1,'#ffb56b');c.fillStyle=g;c.fillRect(380,320,360,480);
 c.fillStyle='#fff3c9';for(let i=0;i<9;i++)c.fill(el(410+rnd(i)*290,360+rnd(i+20)*130,2+rnd(i+40)*3));c.fill(el(640,430,34));c.fillStyle='#6a5597';c.fill(el(626,422,30));
 c.fillStyle='#5a3f78';[[400,90,120],[480,70,170],[540,96,95],[628,60,150],[680,80,110]].forEach(([x,w,h])=>c.fillRect(x,790-h,w,h));c.fillStyle='#ffd77e';for(let i=0;i<14;i++)if(rnd(i+3)>.4)c.fillRect(412+(i%7)*42,690+Math.floor(i/7)*44,12,16);c.restore();ln(c,wq,7,I);
 ln(c,sp([[556,352],[562,570],[560,782]],false),22,I);ln(c,sp([[556,352],[562,570],[560,782]],false),10,'#d9925f');ln(c,sp([[400,570],[560,562],[714,558]],false),22,I);ln(c,sp([[400,570],[560,562],[714,558]],false),10,'#d9925f');
 // geladeira
 cel(c,sp([[-60,430],[190,405],[262,430],[285,900],[280,1440],[-60,1460]],true,.3),'#a8d3c2','#6ea397',o);ln(c,sp([[-20,760],[130,752],[282,756]],false,1),7,I);
 [[600,120],[800,210]].forEach(([y,h])=>{cel(c,sp([[222,y],[246,y],[250,y+h],[226,y+h]],true,.6),'#eef4e6','#9fb8b2',{...o,lw:6,dx:-6})});
 cel(c,poly([[60,520],[160,508],[168,640],[70,650]]),'#ffe7a3','#e0b765',{...o,lw:5});c.strokeStyle='#a35a3a';c.lineWidth=5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(80,548+i*24);c.lineTo(148-i*8,541+i*24);c.stroke()}cel(c,el(112,512,13),'#ff5a4e','#b9302f',{...o,lw:5,dx:-4});cel(c,el(80,860,24),'#ffb23d','#c9742a',{...o,lw:5});
 // armário, bancada e cafeteira
 cel(c,sp([[800,360],[1140,330],[1140,800],[812,790]],true,.25),'#e58a4c','#a9532f',o);ln(c,sp([[838,404],[1110,384],[1110,752],[846,746]],true,.25),6,'#8b4227');cel(c,el(862,680,14),'#ffe1a0','#c78b3d',{...o,lw:5});
 cel(c,sp([[760,1130],[1140,1112],[1140,1184],[764,1186]],true,.3),'#f3e2c4','#c2a27f',o);cel(c,sp([[790,1186],[1140,1184],[1140,1460],[800,1450]],true,.2),'#d97a43','#9b4a2c',o);ln(c,sp([[826,1226],[1110,1222],[1110,1424],[832,1418]],true,.2),6,'#8b4227');
 cel(c,sp([[902,900],[1040,892],[1066,1000],[1076,1118],[876,1122],[890,1000]],true,.6),'#d64545','#8f2533',o);cel(c,sp([[930,970],[1020,966],[1036,1090],[918,1092]],true,.7),'#5a2c2a','#341a24',{...o,lw:6});c.fillStyle='rgba(255,255,255,.4)';c.fill(sp([[938,985],[950,984],[946,1070],[934,1070]],true,.7));c.fillStyle='#ffd34d';c.fill(el(1046,936,7));
 // rodapé e chão em xadrez com perspectiva
 c.fillStyle='#22345a';c.fillRect(0,1452,W,34);const fy=[1484,1540,1622,1740,1940];for(let r=0;r<4;r++)for(let i=-8;i<9;i++){const x=(k,y)=>W/2+k*(70+(y-1484)*.42)*1.35;c.fillStyle=(i+r)&1?'#e9c9a0':'#9c4f49';c.fill(poly([[x(i,fy[r]),fy[r]],[x(i+1,fy[r]),fy[r]],[x(i+1,fy[r+1]),fy[r+1]],[x(i,fy[r+1]),fy[r+1]]]))}
 g=c.createLinearGradient(0,1480,0,H);g.addColorStop(0,'rgba(30,26,72,.62)');g.addColorStop(.5,'rgba(30,26,72,.12)');g.addColorStop(1,'rgba(30,26,72,.5)');c.fillStyle=g;c.fillRect(0,1484,W,H);
 // sombra ambiente e luz quente da luminária
 c.fillStyle='rgba(24,24,74,.38)';c.fillRect(0,0,W,H);c.globalCompositeOperation='soft-light';g=c.createRadialGradient(540,900,60,540,1000,820);g.addColorStop(0,'rgba(255,214,130,1)');g.addColorStop(1,'rgba(255,190,100,0)');c.fillStyle=g;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'},
burst(c,t){const k=t-this.T.grito;c.fillStyle='#ffc21f';c.fillRect(0,0,W,H);c.save();c.translate(540,1000);c.rotate(k*.55);for(let i=0;i<18;i++){const a=i*TAU/18,w=.1+.012*Math.sin(k*40+i*3);c.fillStyle=i%2?'#ff6a1f':'#ff8a1c';c.fill(poly([[0,0],[Math.cos(a-w)*1700,Math.sin(a-w)*1700],[Math.cos(a+w)*1700,Math.sin(a+w)*1700]]))}c.restore();
 let g=c.createRadialGradient(540,980,80,540,980,720);g.addColorStop(0,'rgba(255,250,205,1)');g.addColorStop(.45,'rgba(255,236,120,.75)');g.addColorStop(1,'rgba(255,190,40,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.fillStyle='rgba(190,30,40,.5)';for(let y=0;y<34;y++)for(let x=0;x<20;x++){const px=x*58+(y%2)*29,py=y*58,d=Math.hypot(px-540,(py-980)*.75),r=(d-430)/36;if(r>1)c.fill(el(px,py,Math.min(r,17)))}},
hand(c,x,y,r,flip,open,col,sh){at(c,x,y,r,flip*1.12,1.12,()=>{if(open){[[-.95,46],[-.4,62],[.12,64],[.62,52]].forEach(([a,l],i)=>{limb(c,sp([[Math.sin(a)*14,-Math.cos(a)*18],[Math.sin(a)*l*1.02,-Math.cos(a)*l],[Math.sin(a*1.12)*(l+26),-Math.cos(a*1.12)*(l+26)]],false),24,col,sh,8)});limb(c,sp([[22,10],[52,2],[74,-16]],false),25,col,sh,8);cel(c,sp([[-34,-24],[0,-34],[34,-20],[36,16],[10,34],[-26,26]]),col,sh,{lw:8,dx:-7});c.fillStyle=col;c.fill(el(0,-18,27,17));}
  else{cel(c,sp([[-36,-30],[0,-40],[34,-28],[38,14],[10,36],[-30,26]]),col,sh,{lw:9,dx:-8});for(let i=0;i<3;i++)ln(c,sp([[-24+i*20,-34],[-22+i*20,-14]],false),6)}})},
man(c,t){const T=this.T,S='#f6ae7f',SS='#d57a5e',I='#1d1220',k=t-T.grito,scr=k>=0,wob=Math.sin(t*3.1);
 const ex=scr?E.el(cl(k/.55)):0,tr=t>T.trem&&!scr?pr(t,T.trem,.3,'in'):0,q=scr?Math.sin(k*75)*7*Math.exp(-k*.7)+Math.sin(k*46)*5:tr*Math.sin(t*150)*9;
 const J=scr?250*ex+Math.sin(k*38)*20:kf(t,[T.gole-.1,0],[T.gole+.1,18],[T.trem,6]);
 const B=scr?ex+.06*Math.sin(k*50):0,sq=scr?1+.13*ex:kf(t,[0,1],[T.trem,1],[T.trem+.3,.8,'out']);
 const lift=kf(t,[T.gole-.22,0],[T.gole+.08,1,'out'],[T.trem-.08,1],[T.trem+.1,.42]),tilt=kf(t,[T.gole-.05,0],[T.gole+.2,1,'io'],[T.trem-.12,1],[T.trem,0]);
 const jump=scr?-Math.abs(Math.sin(k*15))*60*cl(k*5):0,slump=scr||t>T.gole?kf(t,[T.gole-.2,1],[T.gole+.1,.2]):1;
 // sombra no chão
 c.fillStyle=scr?'rgba(150,40,10,.45)':'rgba(16,12,40,.5)';c.fill(el(545,1672,270-jump*-.9,34));
 const G=scr?1.03-.12*cl(ex):1.03;at(c,540+q,1662+jump,0,(1/Math.sqrt(sq))*G,sq*G,()=>{
  const hip=[wob*8*slump,-262],sway=scr?Math.sin(k*30)*.05:wob*.035*slump+.03*slump,run=k*34;
  // pernas
  [-1,1].forEach(s=>{const h=[hip[0]+s*62,hip[1]+30];let f=[s*88,-26],fr=0;if(scr){const p=run+(s>0?Math.PI:0);f=[s*70+Math.cos(p)*120,-62-Math.max(0,Math.sin(p))*110];fr=Math.sin(p)*.5}
   const[kn,ft]=ik(h,f,118,118,s>0?-1:1),leg=sp([h,kn,ft],false,.75);limb(c,leg,40,S,SS,9);
   for(let i=0;i<5;i++){const u=i/5,x=lerp(kn[0],ft[0],u*.8),y=lerp(kn[1],ft[1],u*.8);ln(c,sp([[x+s*16,y],[x+s*(32+rnd(i)*6),y+9]],false),4)}
   at(c,ft[0],ft[1],fr,s,1,()=>{cel(c,sp([[-42,-16],[-12,-40],[34,-34],[84,-14],[96,14],[60,27],[-34,27]]),'#4fc3b5','#2a8a8c',{lw:9});ln(c,sp([[-40,14],[20,17],[94,12]],false),6);cel(c,el(30,-34,24,20),'#fff4e0','#d9bfa8',{lw:7,dx:-6})})});
  at(c,hip[0],hip[1],sway,1,1,()=>{
   // braço esquerdo (atrás)
   const shL=[-112,-262],shR=[112,-262],breathe=Math.sin(t*3.1)*5*slump;
   const arm=(sh,hd,s,b,open,hr)=>{const[e,h]=ik(sh,hd,150,150,b),a=Math.atan2(h[1]-e[1],h[0]-e[0]);limb(c,sp([sh,e,h],false,.95),38,S,SS,9);this.hand(c,h[0],h[1],hr??a+Math.PI/2,s,open,S,SS)};
   const lh=scr?[-330+Math.sin(k*41)*46,-560+Math.cos(k*47)*60]:[-196+wob*7,14+breathe];if(!scr)arm(shL,lh,-1,1,false,Math.PI);
   // tronco
   const by=breathe,torso=sp([[-86,-292],[0,-306],[86,-292],[128,-240],[140,-120],[176+by,-20],[150,64],[0,84],[-150,64],[-176-by,-20],[-140,-120],[-128,-240]]);
   cel(c,torso,S,SS,{in:()=>{const sh=sp([[-70,-330],[-58,-250],[0,-206],[58,-250],[70,-330],[104,-330],[108,-240],[190,-120],[215,-10],[150,14],[0,28],[-150,14],[-215,-10],[-190,-120],[-108,-240],[-104,-330]],true,.7);cel(c,sh,'#fbf3e2','#cdb8c0',{lw:7,dx:-26,dy:-10});c.fillStyle='rgba(166,98,40,.5)';c.fill(sp([[24,-90],[48,-96],[56,-70],[44,-40],[30,-52]]));c.fill(el(50,-20,9,12));ln(c,sp([[-120,-60],[-80,-46],[-50,-52]],false),5,'#a58c9a');ln(c,sp([[120,-90],[88,-72]],false),5,'#a58c9a')}});
   ln(c,sp([[-8,46],[2,54],[12,46]],false),7);for(let i=0;i<7;i++){const x=-32+i*11;ln(c,sp([[x,-236+Math.abs(i-3)*-5],[x+5,-222+Math.abs(i-3)*-5],[x+1,-212+Math.abs(i-3)*-5]],false),4,'#3a1f2b')}
   // cueca
   const bx=sp([[-158,42],[0,66],[158,42],[170,110],[150,160],[40,158],[0,128],[-40,158],[-150,160],[-170,110]],true,.75);cel(c,bx,'#e8433f','#a3243c',{in:()=>{c.fillStyle='#ffe3c2';[[-110,92],[-46,112],[20,96],[88,116],[136,88],[-140,140],[60,150],[-80,146]].forEach(([x,y],i)=>at(c,x,y,(i%3-1)*.3,.9,.9,()=>c.fill(sp([[0,-6],[9,-15],[19,-6],[0,17],[-19,-6],[-9,-15]],true,.8))))}});ln(c,sp([[-158,60],[0,84],[158,60]],false),6);
   if(scr){arm(shL,lh,-1,1,true,-.5+Math.sin(k*41)*.5);arm(shR,[330+Math.cos(k*43)*46,-560+Math.sin(k*39)*60],1,-1,true,.5+Math.cos(k*43)*.5)}
   const mx=lerp(176,58,lift)+tr*Math.sin(t*130)*8,my=lerp(-62+wob*6,-290,lift),mr=-tilt*.95+(1-lift)*(.06+wob*.05),el2=[lerp(232,262,lift),lerp(-150,-176,lift)],h2=[mx+50,my+8];
   const armR=()=>limb(c,sp([shR,[lerp(180,190,lift),lerp(-226,-262,lift)],el2,h2],false,.95),38,S,SS,9);if(!scr)armR();
   // pescoço e cabeça
   const hd=scr?[0,-330]:[lerp(26,4,1-slump),-292+slump*22],hr=scr?Math.sin(k*33)*.06:slump*.1+wob*.04*slump-tilt*.24+kf(t,[.9,0],[1.12,.1],[1.3,0]);
   limb(c,sp([[0,-280],[hd[0]*.5,-306],[hd[0],hd[1]-20]],false),66,S,SS,9);
   at(c,hd[0],hd[1],hr,1.12,1.12,()=>this.head(c,t,J,B,scr,k,slump,tilt,tr));
   // braço direito com a caneca
   const mug=(x,y,r)=>at(c,x,y,r,1.1,1.1,()=>{const h=new Path2D();h.ellipse(52,0,27,30,0,-1.7,1.7);ln(c,h,30,I);ln(c,h,14,'#ffd34d');cel(c,sp([[-52,-54],[52,-54],[50,20],[40,56],[-40,56],[-50,20]],true,.5),'#ffd34d','#dc8a26',{lw:9});cel(c,el(0,-54,52,14),'#5b2b22','#3a1719',{lw:8});c.fillStyle='#e8433f';c.fill(el(-4,6,17));c.fillStyle='#fff';c.fill(el(-9,0,5))});
   if(scr){const m=k;mug(150+m*620,-430-m*1500+m*m*1700,m*13);for(let i=0;i<9;i++){const a=-1.2+i*.22,v=520+rnd(i)*500,x=130+Math.cos(a)*v*m*1.1,y=-430+Math.sin(a)*v*m*1.6+m*m*1500;cel(c,el(x,y,15+rnd(i+5)*15,(15+rnd(i+5)*15)*1.2),'#7a3b26','#4b1f1c',{lw:7,dx:-5})}}
   else{mug(mx,my,mr);if(lift>.05){limb(c,sp([el2,h2],false),38,S,SS,9);c.save();c.beginPath();c.rect(214,-900,600,1200);c.clip();const u=sp([shR,[lerp(180,190,lift),lerp(-226,-262,lift)],el2,h2],false,.95);ln(c,u,38,SS);c.translate(-3.8,-3);ln(c,u,28,S);c.restore()}this.hand(c,h2[0],h2[1],-1.2+mr,1,false,S,SS);
    // vapor
    if(!tilt)for(let i=0;i<3;i++){const u=(t*.55+i/3)%1,x=mx-24+i*24;c.save();c.globalAlpha=Math.sin(u*Math.PI)*.75;ln(c,sp([[x,my-86-u*70],[x+16*Math.sin(t*4+i*2),my-116-u*78],[x-12*Math.sin(t*4+i),my-150-u*90],[x+8,my-180-u*100]],false),11*(1-u*.4),'#fff3dc');c.restore()}}
  })})},
head(c,t,J,B,scr,k,slump,tilt,tr){const S='#f6ae7f',SS='#d57a5e',I='#1d1220',up=scr?1:0;
 // orelhas
 [-1,1].forEach(s=>{const w=scr?Math.sin(k*44)*.25:0;at(c,s*158,-206,s*(.1+w),s,1,()=>{cel(c,sp([[-8,-40],[28,-52],[52,-22],[42,22],[8,40]]),S,SS,{dx:-8});ln(c,sp([[12,-26],[32,-16],[22,12]],false),6,'#a34d45')});
  if(scr&&k<1.6)for(let i=0;i<6;i++){const u=(k*2.6+i/6)%1,x=s*(215+u*220),y=-215+Math.sin(i*2+k*9)*12-u*40,r=16+u*42;c.save();c.globalAlpha=1-u*.8;cel(c,el(x,y,r,r*.85),'#fffdf2','#f1d9b0',{lw:7,dx:-6});c.restore()}});
 // cabelo
 for(let i=0;i<4;i++){const x=-42+i*27,b=[x,-418+Math.abs(i-1.5)*6];if(scr){const l=150+rnd(i)*60,w=Math.sin(k*50+i)*9;ln(c,sp([b,[x*1.25-13+w,b[1]-l*.33],[x*1.5+15-w,b[1]-l*.66],[x*1.8+w,b[1]-l]],false,.4),12)}else{const w=Math.sin(t*3+i*.6)*7;ln(c,sp([b,[x+10,b[1]-46],[x+44+w,b[1]-58],[x+72+w,b[1]-26]],false),11)}}
 const j=J,skull=sp([[-12,-432],[92,-414],[142,-335],[137,-244],[164,-150],[174,-62+j*.3],[150+up*6,-4+j*.72],[104,32+j],[0,50+j],[-108,32+j],[-154-up*6,-4+j*.72],[-178,-62+j*.3],[-166,-150],[-140,-244],[-146,-335],[-104,-412]]);
 cel(c,skull,S,SS,{dx:-20,in:()=>{c.fillStyle='rgba(92,86,122,.42)';c.fill(sp([[-190,-118],[-120,-96],[-62,-128],[0,-104],[62,-128],[120,-96],[190,-118],[200,60+j],[0,100+j],[-200,60+j]]));c.fillStyle='rgba(50,40,76,.6)';for(let i=0;i<90;i++){const x=rnd(i)*320-160,y=-92+rnd(i+200)*(130+j);c.fill(el(x,y,2.6))}
   c.fillStyle='rgba(255,226,180,.55)';c.fill(sp([[-108,-380],[-60,-400],[-80,-352],[-116,-318]]))}});
 // tufos laterais
 [-1,1].forEach(s=>{const f=scr?1.5:1;for(let i=0;i<4;i++)ln(c,sp([[s*140,-300+i*20],[s*(160*(.9+f*.1)),-306+i*21-up*20],[s*(168+f*14),-292+i*22-up*46]],false),12)});
 // boca
 if(scr){const m=sp([[-104,-66],[0,-86],[104,-66],[128,30],[104,j-34],[0,j+14],[-104,j-34],[-128,30]]);cel(c,m,'#5c1023','#5c1023',{lw:10,in:()=>{const tw=Math.sin(k*46)*16;cel(c,sp([[-80,j+30],[-84,j-60],[-34+tw,j-128],[4+tw,j-108],[40+tw,j-130],[84,j-60],[80,j+30]]),'#ff6f7f','#cf3d5b',{lw:7});ln(c,sp([[2+tw,j-104],[0,j-30]],false),6,'#a82a48');c.fillStyle='#fffaf0';ln(c,sp([[0,-96],[tw*.4,10]],false),30,I);ln(c,sp([[0,-96],[tw*.4,8]],false),16,'#ff6f7f');const top=sp([[-120,-100],[120,-100],[106,-26],[60,-14],[0,-20],[-60,-14],[-106,-26]],true,.6);cel(c,top,'#fffaf0','#d8cbd2',{lw:7});for(let i=-2;i<3;i++)ln(c,sp([[i*36,-96],[i*37,-18]],false),5,'#8d7787')}})}
 else{const pu=cl(tilt*2),w=lerp(74,30,pu),y=-24+tr*Math.sin(t*140)*5;if(pu>.3)cel(c,sp([[-w,y-14],[0,y-28],[w,y-14],[w+4,y+12],[0,y+24],[-w-4,y+12]]),'#d76b63','#a34350',{lw:8,dx:-6});else{const sp1=t<1.3?Math.max(0,Math.sin(t*15))*[0,1][+(t>.14&&t<1.3)]*20:0;cel(c,sp([[-w,y+12],[-30,y-6-sp1*.3],[24,y-5-sp1*.3],[w,y+16],[26,y+6+sp1],[-30,y+7+sp1]]),'#5c1023','#5c1023',{lw:9});ln(c,sp([[-w-12,y+2],[-w,y+14],[-w-2,y+26]],false),7);ln(c,sp([[w+12,y+6],[w,y+18],[w+2,y+30]],false),7);ln(c,sp([[-26,y+38+sp1],[4,y+43+sp1],[30,y+37+sp1]],false),7,'#9a4f52')}}
 // olhos
 const lid=scr?0:kf(t,[0,.62],[.5,.7],[.62,1],[.74,.62],[1.2,.72],[1.5,.95],[2,.9],[2.05,.1,'out']),tw=!scr&&t<2?Math.max(0,Math.sin(t*24))*.1*(nz(t*3)>0):0;
 [[-60,-262,64],[58,-268,58]].forEach(([x,y,r],i)=>{const h=r*(1+B*.95),yy=y-B*62,rx=r*(1+B*.14),e=el(x*(1+B*.12),yy,rx,h),X=x*(1+B*.12);
  if(!scr){ln(c,sp([[x-r*.9,y+r*.75],[x,y+r*1.28],[x+r*.9,y+r*.75]],false),17,'#a9648a');ln(c,sp([[x-r*.6,y+r*1.28],[x+4,y+r*1.55],[x+r*.62,y+r*1.24]],false),6,'#9a4f52')}
  cel(c,e,'#fffdf4','#cfc4dc',{dx:-10,in:()=>{if(scr)for(let v=0;v<7;v++){const a=v*.9+i,p=a=>[X+Math.cos(a)*rx,yy+Math.sin(a)*h],m=(f,a)=>[X+Math.cos(a)*rx*f,yy+Math.sin(a)*h*f];ln(c,sp([p(a),m(.78,a+.1),m(.66,a-.06),m(.5,a+.08)],false,.5),4,'#e0393f')}
   const pr_=scr?11+3*Math.sin(k*50):tr?9:20,px=X+(scr?Math.sin(k*52+i)*5:10-20*slump*.3),py=yy+(scr?14:tr?0:r*.38);c.fillStyle=I;c.fill(el(px,py,pr_));if(!scr&&!tr){c.fillStyle='#fff';c.fill(el(px-7,py-8,6))}
   const L=cl(lid+tw*(i?1:0));if(L>.02){const ly=yy-h+2*h*L;const lp=sp([[X-r*1.4,yy-h*1.6],[X+r*1.4,yy-h*1.6],[X+r*1.3,ly+(i?-6:8)],[X,ly+8],[X-r*1.3,ly+(i?10:-4)]],true,.6);cel(c,lp,'#cf8a86','#a9607a',{lw:8})}}})});
 // sobrancelha única
 const by=scr?-505-B*60+Math.sin(k*40)*12:lerp(-342,-350,tilt)-tr*26,q=scr?-34:16,br=sp([[-132,by+q],[-70,by-16],[0,by+(scr?-20:14)],[66,by-18],[130,by+q-4]],false);ln(c,br,38,I);for(let i=0;i<13;i++){const x=-126+i*21,y=by+(Math.abs(i-6)>4?q*.7:-6)-10;ln(c,sp([[x,y],[x+(i-6)*2,y-9-rnd(i)*7]],false),8)}
 // nariz
 const nw=scr?Math.sin(k*42)*12:Math.sin(t*3.1-.6)*4;cel(c,sp([[-34,-226],[10,-238],[40,-214],[70+nw,-160],[58+nw,-104],[4+nw,-84],[-54+nw,-106],[-66+nw,-158]]),'#ff8d72','#cf5358',{dx:-14,lw:10});c.fillStyle='rgba(255,240,220,.8)';c.fill(el(-26+nw,-160,13,19,.4));ln(c,sp([[-30+nw,-104],[-16+nw,-96],[-6+nw,-104]],false),6);ln(c,sp([[14+nw,-103],[24+nw,-96],[36+nw,-106]],false),6);
 if(tr||scr)for(let i=0;i<4;i++){const s=i%2?1:-1,u=((t*3.3+i*.27)%1);c.save();c.globalAlpha=1-u;at(c,s*(200+u*90),-370+i*18-u*50+u*u*120,s*.6,1.2,1.2,()=>cel(c,sp([[0,-22],[13,6],[0,18],[-13,6]]),'#9fe3ff','#4fa8dc',{lw:6,dx:-4}));c.restore()}},
draw(c,t){const T=this.T,k=t-T.grito,scr=k>=0;c.save();
 const z=scr?1.2-.17*E.out5(cl(k/.35))+k*.02:kf(t,[0,1.02],[T.gole,1.08],[T.trem,1.12],[T.grito,1.3,'in']),sh=scr?26*Math.exp(-k*3)+3:0,f=Math.floor(t*30);
 c.translate(540+(rnd(f)-.5)*2*sh,960+(rnd(f+70)-.5)*2*sh);c.scale(z,z);if(scr)c.rotate((rnd(f+7)-.5)*.03*Math.exp(-k*3));c.translate(-540,scr?-985:lerp(-960,-1000,cl((z-1.02)/.28)));
 if(scr){at(c,540,985,0,1.12,1.12,()=>{c.translate(-540,-985);this.burst(c,t)})}else{c.drawImage(layer('c1bg',c=>{c.filter='blur(1.6px)';c.drawImage(layer('c1bg0',c=>this.bg(c)),0,0)}),-4,-4,W+8,H+8);
  // luminária e cone de luz
  const a=Math.sin(t*1.7)*.035;at(c,540,-20,a,1,1,()=>{const g=c.createLinearGradient(0,180,0,1500);g.addColorStop(0,'rgba(255,226,150,.42)');g.addColorStop(1,'rgba(255,214,130,0)');c.fillStyle=g;c.fill(poly([[-90,190],[90,190],[430,1560],[-430,1560]]));ln(c,sp([[0,-60],[0,120]],false),8,'#1b2342');cel(c,sp([[-24,104],[24,104],[60,150],[128,204],[0,222],[-128,204],[-60,150]],true,.6),'#e8433f','#8f2533',{lw:8,ink:'#1b2342'});c.fillStyle='#fff2b8';c.fill(el(0,206,92,13))});
  if(t>T.trem){const p=pr(t,T.trem,.38,'in');c.fillStyle=`rgba(20,8,50,${p*.5})`;c.fillRect(-200,-200,1500,2400)}}
 this.man(c,t);c.restore();
 if(scr&&k<.03){c.fillStyle='rgba(255,255,240,.55)';c.fillRect(0,0,W,H)}
 if(!scr)vig(c,.62,'14,10,46',480);
 // legenda
 const F='Titan',cap=[[0,.5,'Só um'],[.47,1.5,'cafezinho…']];cap.forEach(([a,b,s],i)=>{if(t>=a&&t<b){const p=i?E.back(cl((t-a)/.18)):1;txt(c,s,540,335,i?148:138,F,i?'#ffd34d':'#fff8e8',{s:.7+.3*p,st:26,sh:'rgba(0,0,0,.5)',r:Math.sin(t*3)*.015-.02})}});
 if(scr){const p=E.el(cl(k/.6)),s='ACORDEI!';c.font='400 196px Titan';const ws=[...s].map(x=>c.measureText(x).width),tw=ws.reduce((a,b)=>a+b);let x=540-tw/2;[...s].forEach((h,i)=>{const jx=(rnd(f*3+i)-.5)*9,jy=(rnd(f*5+i)-.5)*12-Math.sin(i/7*Math.PI)*34;txt(c,h,x+ws[i]/2+jx,330+jy,196,F,'#fffdf0',{s:Math.max(.2,p),st:34,r:(i-3.5)*.035,sc:'#7a0f2a'});x+=ws[i]});x=540-tw/2;[...s].forEach((h,i)=>{const jx=(rnd(f*3+i)-.5)*9,jy=(rnd(f*5+i)-.5)*12-Math.sin(i/7*Math.PI)*34;txt(c,h,x+ws[i]/2+jx,330+jy,196,F,'#fffdf0',{s:Math.max(.2,p),r:(i-3.5)*.035});x+=ws[i]})}
 grain(c,t,9)}};
