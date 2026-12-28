// 3. EXPLICATIVO COM BONEQUINHOS: traço de caneta que respira + cor fora do registro
const C3={dur:4,I:'#23242c',P:'#fbf5e6',Y:'#ffc93c',R:'#ff5b45',B:'#7fb2ff',K:'#8b5232',f:0,
j(p,s,a=3){return p.map(([x,y],i)=>[x+(rnd(this.f*7+i*3+s*31)-.5)*a*2,y+(rnd(this.f*11+i*5+s*17)-.5)*a*2])},
circ:(x,y,a,b=a,n=11,r=0)=>[...Array(n)].map((_,i)=>{const u=i/n*TAU+r;return[x+Math.cos(u)*a,y+Math.sin(u)*b]}),
box(x,y,w,h){const p=[],n=3;for(let i=0;i<n;i++)p.push([x+w*i/n,y]);for(let i=0;i<n;i++)p.push([x+w,y+h*i/n]);for(let i=0;i<n;i++)p.push([x+w-w*i/n,y+h]);for(let i=0;i<n;i++)p.push([x,y+h-h*i/n]);return p},
len:p=>p.slice(1).reduce((a,q,i)=>a+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0)*1.12,
s(c,p,col,o={}){const{w=9,k=1,seed=1,closed=true,dx=9,dy=8,p:prog=1,a=2.4,ink=this.I}=o;if(prog<=0)return;const q=sp(this.j(p,seed,a),closed,k);
 if(col){c.save();c.globalAlpha*=cl(prog*2-.6);c.translate(dx,dy);c.fillStyle=col;c.fill(sp(this.j(p,seed+9,a*.6),closed,k));c.restore()}
 c.save();if(prog<1){const L=this.len(closed?[...p,p[0]]:p);c.setLineDash([L*prog,99999])}if(w)ln(c,q,w,ink);if(w)ln(c,sp(this.j(p,seed+4,a*.8),closed,k),w*.45,ink);c.restore()},
l(c,p,o={}){this.s(c,p,null,{closed:false,...o})},
paper(c){c.fillStyle=C3.P;c.fillRect(0,0,W,H);c.fillStyle='rgba(90,110,150,.2)';for(let y=30;y<H;y+=54)for(let x=27;x<W;x+=54)c.fill(el(x,y,2.6));c.filter='blur(30px)';for(let i=0;i<30;i++){c.fillStyle=`rgba(${rnd(i)>.5?'255,255,255':'200,165,110'},.05)`;c.fill(el(rnd(i+3)*W,rnd(i+6)*H,90+rnd(i+1)*170,70+rnd(i+2)*140))}c.filter='none'},
person(c,t){const b=Math.sin(t*7)*5,sip=kf(t,[0,.55],[.2,1,'out'],[.44,1],[.62,0]),no=t>.52&&t<1.02?Math.sin((t-.52)*27)*.13:0,sh=kf(t,[.92,0],[1.08,1,'back'],[1.7,1]);
 at(c,318,1470,0,1.13,1.13,()=>{c.fillStyle='rgba(60,60,90,.13)';c.fill(el(6,12,190,24));
 // pernas
 [-1,1].forEach(s=>{this.l(c,[[s*42,-170],[s*48+(s*sh*8),-90],[s*52,-8]],{w:13,seed:s+3});this.s(c,[[s*52-22,-14],[s*52+s*14,-26],[s*52+s*56,-4],[s*52+s*46,10],[s*52-20,8]],this.I,{w:8,dx:2,dy:2,seed:s+6})});
 // braço esquerdo
 const al=[[-92,-330],[-168+sh*10,-262],[lerp(-150,-226,sh),lerp(-176,-338,sh)]];this.l(c,al,{w:13,seed:12});this.s(c,this.circ(...al[2],21,20,7),'#fff',{seed:13,w:8,dx:0,dy:0});
 if(sh>.2)[-.9,-.3,.3].forEach((a,i)=>this.l(c,[[al[2][0]+Math.sin(a)*20,al[2][1]-Math.cos(a)*20],[al[2][0]+Math.sin(a)*42*sh,al[2][1]-Math.cos(a)*42*sh]],{w:8,seed:14+i}));
 // blusa
 this.s(c,[[-70,-372],[0,-388],[70,-372],[102,-320],[112,-220],[100,-160],[0,-148],[-100,-160],[-112,-220],[-102,-320]],this.R,{seed:2,w:10});for(let i=0;i<3;i++)this.l(c,[[-84,-300+i*46],[0,-288+i*46],[84,-300+i*46]],{w:6,seed:20+i,ink:'#fff2dd'});
 // cabeça
 at(c,0,-372+b*.5-sh*0,no-.03+sh*.09,1,1,()=>{this.s(c,[[-168,-190],[-150,-300],[-70,-350],[30,-352],[130,-308],[170,-200],[176,-96],[140,-40],[110,-150],[-110,-150],[-142,-40],[-176,-96]],'#5a4334',{seed:33,w:10});this.s(c,this.circ(0,-150,150,142,12),'#ffe3c9',{seed:3,w:10,dx:7,dy:5});
  this.s(c,[[-146,-170],[-128,-262],[-40,-302],[70,-290],[140,-230],[148,-176],[90,-214],[30,-246],[-20,-214],[-80,-196]],'#5a4334',{seed:4,w:9,dx:3,dy:2});this.s(c,this.circ(8,-350,54,48,8),'#5a4334',{seed:5,w:9,dx:4,dy:3});
  const bl=t>1.32&&t<1.42;[-1,1].forEach(s=>{const x=s*52+8,y=-138;if(sip>.75||bl)this.l(c,[[x-17,y],[x,y+9],[x+17,y]],{w:9,seed:6+s});else{c.fillStyle=this.I;c.fill(el(x+(t<.9?5:3),y,11,15))}this.l(c,[[x-22,y-42-(sh*12)+(t>.52&&t<1?s*-6+8:0)],[x+20,y-44-(sh*14)+(t>.52&&t<1?s*6+8:0)]],{w:8,seed:8+s});c.fillStyle='rgba(255,91,69,.32)';c.fill(el(s*92+6,-94,24,15))});
  if(sip<.6)this.l(c,sh>.4?[[-26,-70],[0,-80],[30,-68]]:[[-22,-76],[4,-72],[30,-76]],{w:9,seed:7})});
 // caneca
 const hx=lerp(lerp(150,236,sh),76,sip),hy=lerp(lerp(-250,-330,sh),-430,sip),ar=[[92,-330],[lerp(190,168,sip),lerp(-262,-300,sip)],[hx+24,hy+20]];this.l(c,ar,{w:13,seed:15});at(c,hx,hy,-sip*.55+sh*.06,1.12,1.12,()=>{this.l(c,[[40,-30],[78,-26],[74,18],[40,20]],{w:9,seed:40});this.s(c,[[-46,-48],[0,-44],[46,-48],[42,40],[0,48],[-42,40]],'#fff',{seed:41,w:9,k:.6,dx:0,dy:0});this.s(c,this.circ(0,-47,45,11,9),this.K,{seed:42,w:7,dx:0,dy:0});this.s(c,[[-2,8],[-16,-8],[-2,-4],[12,-8]],this.R,{seed:43,w:0,dx:0,dy:4})});this.s(c,this.circ(hx+38,hy+22,21,22,7),'#ffe3c9',{seed:16,w:8,dx:0,dy:0});
 if(sip<.5)for(let i=0;i<2;i++){const u=(t*1.1+i*.5)%1;c.save();c.globalAlpha=Math.sin(u*Math.PI)*.8;this.l(c,[[hx-14+i*26,hy-80-u*30],[hx-26+i*26,hy-112-u*30],[hx-4+i*26,hy-140-u*30],[hx-16+i*26,hy-172-u*30]],{w:7,seed:50+i});c.restore()}
 })},
batt(c,t){const p=pr(t,.02,.3,'out'),pop=E.back(cl((t-.0)/.3)),x=822,y=1130,q=t>.94;at(c,x+(q?Math.sin((t-.94)*60)*14*Math.exp(-(t-.94)*7):0),y,.06+(q?.05:0),.7+.22*pop,.7+.22*pop,()=>{
 this.s(c,this.box(-52,-242,104,46),this.I,{seed:60,k:.4,w:8,dx:0,dy:0});this.s(c,this.box(-125,-196,250,420),'#fff',{seed:61,k:.35,w:12,dx:0,dy:0});
 const n=q?kf(t,[.94,3],[1.25,0,'in']):Math.min(3,1+Math.floor(t*6));for(let i=0;i<3;i++){const v=cl(n-i);if(v>0){c.save();c.globalAlpha=v;this.s(c,this.box(-94,112-i*126,188,92),i==0||q?this.R:this.Y,{seed:62+i,k:.35,w:0,dx:0,dy:0});c.restore()}}
 this.s(c,[[22,-120],[-64,34],[-8,30],[-28,144],[66,-24],[8,-20]],'#fff',{seed:66,k:0,w:10,dx:0,dy:0});
 const a=pr(t,.98,.16,'io'),b=pr(t,1.14,.16,'io');this.l(c,[[-190,-230],[-60,-70],[60,70],[200,236]],{w:32,seed:68,p:a,ink:this.R,a:4});this.l(c,[[190,-236],[70,-60],[-60,80],[-196,230]],{w:32,seed:69,p:b,ink:this.R,a:4})});
 if(t<.95)for(let i=0;i<5;i++){const a=-2.5+i*.47,k=Math.floor(t*8+i)%2*14;this.l(c,[[x+Math.cos(a)*(250+k),y-30+Math.sin(a)*(300+k)],[x+Math.cos(a)*(296+k),y-30+Math.sin(a)*(350+k)]],{w:10,seed:70+i,ink:'#e8a100'})}},
room(c,t){const k=t-1.78,fy=1480,slam=2.36,sl=pr(t,slam-.14,.15,'in'),jolt=t>slam?Math.exp(-(t-slam)*9)*Math.sin((t-slam)*70):0;
 c.fillStyle='#ffe9b8';c.fillRect(-300,-300,W+600,H+600);c.fillStyle='rgba(190,120,20,.2)';for(let y=30;y<H;y+=54)for(let x=27;x<W;x+=54)c.fill(el(x,y,2.6));
 // chão e ondinhas do cérebro
 c.fillStyle='#f7cf7e';c.fillRect(-300,fy,W+600,900);this.l(c,[[-60,fy],[300,fy-5],[700,fy+4],[1150,fy]],{w:11,seed:80});
 [[90,820],[210,1010],[420,760],[60,1200]].forEach(([x,y],i)=>this.l(c,[[x-44,y],[x-20,y-24],[x+4,y],[x+28,y+22],[x+52,y-4]],{w:8,seed:81+i,ink:'#eab54f'}));for(let i=0;i<5;i++)this.l(c,[[70+i*210,fy+70+(i%2)*60],[130+i*210,fy+66+(i%2)*60]],{w:8,seed:90+i,ink:'#d99f3b'});
 // porta
 const dx=625,dw=330,dh=640;at(c,dx+dw/2+jolt*9,fy,jolt*.012,1,1,()=>{
  this.s(c,this.box(-dw/2-34,-dh-34,dw+68,dh+34),'#c9793f',{seed:100,k:.3,w:11,dx:5,dy:4});this.s(c,this.box(-dw/2,-dh,dw,dh),'#fff6cf',{seed:101,k:.3,w:9,dx:0,dy:0});
  // interior: lampada acesa
  c.save();c.globalAlpha=1-sl;this.l(c,[[0,-dh+8],[0,-dh+120]],{w:7,seed:102});this.s(c,this.circ(0,-dh+168,42,46,9),this.Y,{seed:103,w:8,dx:0,dy:0});c.restore();
  // folha da porta girando (perspectiva)
  const o=1-sl,x1=lerp(dw/2,-dw/2-0,o>0?lerp(1,-.36,o):1),h1=o*58,hx=dw/2,d=[[hx,-dh],[(hx+x1)/2,-dh-h1/2],[x1,-dh-h1],[x1,(-dh)/2],[x1,h1*.6],[(hx+x1)/2,h1*.3],[hx,0]];if(o<1||1){this.s(c,d,'#e8965a',{seed:104,k:.15,w:11,dx:0,dy:0});const m=(u,v)=>[lerp(hx,x1,u),lerp(-dh-h1*u,h1*.6*u,v)];this.l(c,[m(.16,.08),m(.84,.08),m(.84,.42),m(.16,.42),m(.16,.08)],{w:7,seed:105,k:.1,ink:'#9c5226'});this.l(c,[m(.16,.55),m(.84,.55),m(.84,.92),m(.16,.92),m(.16,.55)],{w:7,seed:106,k:.1,ink:'#9c5226'});this.s(c,this.circ(...m(.88,.5),17,17,7),this.Y,{seed:107,w:7,dx:0,dy:0})}
  this.s(c,this.box(-132,-dh-132,264,78),'#fff',{seed:108,k:.3,w:9,dx:0,dy:0});txt(c,'CÉREBRO',2,-dh-92,58,'Gochi',this.I,{r:-.01})});
 if(t>slam&&t<slam+.45)for(let i=0;i<7;i++){const a=Math.PI*(.75+i*.085),u=cl((t-slam)/.3),r0=70+u*90;this.l(c,[[dx+10+Math.cos(a)*r0,1130+Math.sin(a)*r0*2.2],[dx+10+Math.cos(a)*(r0+70*(1-u)+4),1130+Math.sin(a)*(r0+70*(1-u)+4)*2.2]],{w:11,seed:110+i})}
 // cadeado
 const lk=E.back(cl((t-2.62)/.2),2.4);if(t>2.62)this.l(c,[[dx+4,902],[dx+90,930],[dx+165,938]],{w:13,seed:123,p:pr(t,2.56,.1)}),this.l(c,[[dx+326,902],[dx+240,930],[dx+165,938]],{w:13,seed:124,p:pr(t,2.56,.1)}),at(c,dx+165,968,Math.sin((t-2.62)*22)*.3*Math.exp(-(t-2.62)*5),lk*1.4,lk*1.4,()=>{this.l(c,[[-26,-24],[-26,-66],[0,-84],[26,-66],[26,-24]],{w:13,seed:120});this.s(c,this.box(-46,-26,92,78),this.Y,{seed:121,k:.4,w:10,dx:3,dy:3});c.fillStyle=this.I;c.fill(el(0,6,9));c.fillRect(-4,8,8,20)});
 // sono: bichinho com touca
 const st=kf(t,[1.78,20],[3.06,268,'lin']),w=t<3.06,sb=w?Math.abs(Math.sin(t*11))*20:0,kn=t>3.16?Math.max(0,Math.sin((t-3.16)*24))*(t<3.8?1:0):0,bump=t>3.06?Math.exp(-(t-3.06)*7)*Math.sin((t-3.06)*36):0;
 c.fillStyle='rgba(120,70,10,.2)';c.fill(el(st+8,fy+14,130-sb,17));at(c,st+bump*10,fy-sb,w?Math.sin(t*11)*.07:bump*.05,1.2*(1+bump*.06),1.2*(1-bump*.06),()=>{
  [-1,1].forEach(s=>{const u=w?Math.sin(t*11+(s>0?0:Math.PI)):0;this.l(c,[[s*42,-50],[s*46+u*16,-6+Math.min(0,-u*8)]],{w:13,seed:130+s});this.s(c,[[s*46+u*16-22,-8],[s*46+u*16+14,-18],[s*46+u*16+44,-2],[s*46+u*16+34,8],[s*46+u*16-20,8]],this.I,{w:7,seed:133+s,dx:0,dy:0})});
  this.s(c,[[-112,-60],[-122,-170],[-92,-262],[0,-298],[92,-262],[122,-170],[112,-60],[60,-40],[0,-46],[-60,-40]],this.B,{seed:140,w:11});
  // touca
  const sw=Math.sin(t*11-1)*10;this.s(c,[[-108,-250],[-70,-330],[10,-372],[-70,-398+sw],[-150,-372+sw],[-178,-318+sw],[-150,-336+sw],[-98,-346]],'#3e63c8',{seed:141,w:0,dx:4,dy:4});this.s(c,[[-104,-252],[-62,-344],[8,-376],[72,-338],[104,-252],[0,-286]],'#3e63c8',{seed:142,w:10,dx:4,dy:4});this.l(c,[[8,-376],[-70,-400+sw],[-150,-374+sw],[-180,-318+sw]],{w:10,seed:144});this.l(c,[[-62,-344],[-104,-348+sw*.5],[-172,-310+sw]],{w:9,seed:145});this.s(c,this.circ(-182,-296+sw,27,26,8),'#fff',{seed:143,w:9,dx:0,dy:0});this.s(c,[[-112,-262],[0,-296],[112,-262],[112,-232],[0,-264],[-112,-232]],'#fff',{seed:146,w:9,dx:0,dy:0});
  // rosto
  const aw=t>3.1;[-1,1].forEach(s=>{const x=s*36+20,y=-184;if(aw){this.s(c,this.circ(x,y,20,24,8),'#fff',{seed:150+s,w:7,dx:0,dy:0});c.fillStyle=this.I;c.fill(el(x+7,y+2,8,10));this.l(c,[[x-18,y-38+s*7],[x+18,y-38-s*7]],{w:8,seed:155+s})}else this.l(c,[[x-20,y],[x,y+11],[x+20,y]],{w:9,seed:150+s});c.fillStyle='rgba(255,91,130,.35)';c.fill(el(s*70+18,-148,20,13))});this.s(c,this.circ(20,aw?-128:-134,aw?17:12,aw?9:11,8),this.I,{seed:158,w:5,dx:0,dy:0});
  // braços e travesseiro
  this.l(c,[[92,-150],[132,lerp(-120,-170,kn)],[lerp(128,186,aw?1:0),lerp(-88,-196+kn*26,aw?1:0)]],{w:13,seed:160});if(aw)this.s(c,this.circ(188+kn*6,-198+kn*26,19,19,7),this.B,{seed:161,w:8,dx:0,dy:0});this.s(c,[[-150,-140],[-96,-150],[-44,-138],[-38,-86],[-46,-44],[-98,-50],[-150,-40],[-156,-88]],'#fff',{seed:162,w:9,dx:0,dy:0});this.l(c,[[-96,-150],[-122,-112],[-70,-86]],{w:12,seed:163})});
 if(w)for(let i=0;i<3;i++){const u=(t*.9+i/3)%1;const zx=st+40+u*90+i*16,zy=fy-450-u*130,r=15+u*15;c.save();c.globalAlpha=Math.sin(u*Math.PI);this.l(c,[[zx-r,zy-r],[zx+r,zy-r],[zx-r,zy+r],[zx+r,zy+r]],{w:9,k:0,seed:165+i,ink:'#3e63c8',a:1.5});c.restore()}
 if(kn>.4)[0,1,2].forEach(i=>this.l(c,[[st+262,fy-296+i*32-30],[st+290+i%2*12,fy-314+i*42-34]],{w:8,seed:170+i}));
 // grão de café: segurança
 const bt=t-2.04,by=bt<0?-1500:kf(bt,[0,-1500],[.2,0,'in']),bs=bt>.2?1-.28*Math.exp(-(bt-.2)*11)*Math.cos((bt-.2)*34):1.14,cr=pr(t,2.62,.2,'back');if(bt>0)at(c,815,fy+34+by,0,1.28*(2-bs),1.28*bs,()=>{c.fillStyle='rgba(120,70,10,.22)';c.fill(el(4,10,140,18));
  [-1,1].forEach(s=>{this.l(c,[[s*46,-60],[s*54,-8]],{w:14,seed:180+s});this.s(c,[[s*54-20,-10],[s*54+s*16,-22],[s*54+s*48,-2],[s*54+s*38,9],[s*54-18,9]],this.I,{w:7,seed:183+s,dx:0,dy:0})});
  this.s(c,[[-60,-62],[-116,-130],[-120,-230],[-72,-316],[0,-340],[72,-316],[120,-230],[116,-130],[60,-62],[0,-48]],this.K,{seed:190,w:11});this.l(c,[[6,-338],[24,-316],[-4,-292],[10,-272]],{w:9,seed:191,ink:'#4b2614'});this.l(c,[[-88,-268],[-70,-296],[-46,-312]],{w:9,seed:192,ink:'#c08a62'});
  // óculos e boca
  this.s(c,[[-82,-240],[-12,-244],[-18,-200],[-50,-190],[-78,-204]],this.I,{seed:193,k:.7,w:8,dx:0,dy:0});this.s(c,[[12,-244],[82,-240],[78,-204],[50,-190],[18,-200]],this.I,{seed:194,k:.7,w:8,dx:0,dy:0});this.l(c,[[-14,-234],[14,-234]],{w:9,seed:195});this.l(c,[[-64,-230],[-50,-212]],{w:6,seed:196,ink:'#fff'});this.l(c,[[34,-230],[48,-212]],{w:6,seed:197,ink:'#fff'});this.l(c,t>3.3?[[-20,-156],[8,-152],[34,-168]]:[[-24,-158],[0,-162],[26,-156]],{w:9,seed:198});
  // braços: abertos na chegada, cruzados depois
  const A=(s,m,h)=>this.l(c,[[s*108,-150],m,h],{w:14,seed:200+s});if(cr<.02){[-1,1].forEach(s=>{A(s,[s*160,-150],[s*(s<0?205:176),-206]);this.s(c,this.circ(s*(s<0?205:176),-208,20,20,7),this.K,{seed:205+s,w:8,dx:0,dy:0})})}else{A(-1,[lerp(-160,-122,cr),-98],[lerp(-190,54,cr),lerp(-206,-116,cr)]);A(1,[lerp(160,122,cr),-94],[lerp(176,-52,cr),lerp(-206,-104,cr)]);this.s(c,this.circ(lerp(-190,58,cr),lerp(-206,-118,cr),20,19,7),this.K,{seed:206,w:8,dx:0,dy:0});this.s(c,this.circ(lerp(176,-56,cr),lerp(-206,-104,cr),20,19,7),this.K,{seed:207,w:8,dx:0,dy:0})}});
 if(bt>.2&&bt<.5){const u=(bt-.2)/.3;[-1,1].forEach(s=>this.s(c,this.circ(815+s*(150+u*90),fy+10-u*16,26*(1-u)+4,20*(1-u)+4,8),'#fff',{w:8,seed:210+s,dx:0,dy:0}))}},
line(c,t,y,ws,g=34){c.font='400 100px Gochi';const w=ws.map(q=>{c.font=`400 ${q.z}px Gochi`;return c.measureText(q.s).width+(q.bg?44:0)}),tw=w.reduce((a,b)=>a+b)+g*(ws.length-1);const F=Math.min(1,930/tw);c.save();c.translate(540,y);c.scale(F,F);c.translate(-540,-y);let x=540-tw/2;ws.forEach((q,i)=>{const X=x+w[i]/2;if(q.bg&&t>q.t-.04){const p=pr(t,q.t-.04,.15,'io'),a=x,b=x+w[i],h=q.z*.46;c.save();c.beginPath();c.rect(a-14,y-120,(w[i]+28)*p,240);c.clip();c.fillStyle=q.bg;c.fill(sp(this.j([[a,y-h*1.22],[X,y-h*1.22-6],[b,y-h*1.22],[b+6,y+h-2],[X,y+h+4],[a-4,y+h]],3,2),true,.4));c.restore()}this.word(c,t,q.s,X,y-4,q.z,q.t+(q.bg?.05:0),{col:q.bg?'#fff':q.col});x+=w[i]+g});c.restore()},
word(c,t,s,x,y,sz,t0,o={}){if(t<t0-.04)return;const p=E.back(cl((t-t0+.04)/.17),2.2);txt(c,s,x,y+(1-p)*26,sz,'Gochi',o.col||this.I,{s:.6+.4*p,r:(o.r||0)+(rnd(this.f+x)-.5)*.012,al:'center'})},
draw(c,t){this.f=Math.floor(t*8);const z0=1.62,z=pr(t,z0,.4,'io');
 if(z<1){const s=1+Math.pow(z,2.2)*7,hx=318,hy=882;c.save();c.translate(lerp(hx,540,z),lerp(hy,960,z));c.scale(s,s);c.translate(-hx,-hy);c.drawImage(layer('c3p',c=>this.paper(c)),0,0);this.l(c,[[60,1482],[400,1476],[760,1485],[1010,1478]],{w:9,seed:77});this.person(c,t);this.batt(c,t);
  if(z<.35){c.save();c.globalAlpha=1-z/.35;this.line(c,t,318,[{s:'O café',z:138,t:-.2},{s:'não',z:138,t:.54,bg:this.R},{s:'te dá',z:138,t:.68}]);this.line(c,t,472,[{s:'energia',z:178,t:.98}]);const u=pr(t,1.12,.3,'io');this.l(c,[[290,566],[450,556],[620,568],[800,554]],{w:13,seed:78,p:u,ink:this.Y});c.restore()}c.restore()}
 if(z>0){c.save();const R=Math.pow(z,2.4)*1500;const q=new Path2D();const cx=lerp(318,540,z),cy=lerp(882,960,z);if(z<1){const p=sp(this.circ(cx,cy,R,R,12));c.save();c.clip(p)}else c.save();
  const cam=1+.05*cl((t-2)/2);c.translate(540,1100);c.scale(cam*(.8+.2*z),cam*(.8+.2*z));c.translate(-540,-1100);this.room(c,t);c.restore();if(z<1)ln(c,sp(this.circ(cx,cy,R,R,12)),12,this.I);
  this.line(c,t,318,[{s:'Ele só',z:138,t:1.91},{s:'tranca',z:150,t:2.34,bg:this.R}]);this.line(c,t,474,[{s:'a porta',z:138,t:2.64},{s:'pro sono',z:138,t:3.12,col:'#2f55bd'}]);c.restore()}
 grain(c,this.f/30,7,'multiply')}};
