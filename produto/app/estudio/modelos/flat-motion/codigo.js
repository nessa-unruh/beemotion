// 4. FLAT MOTION: um círculo que vira sol, relógio, café e ponto final. 120 BPM, viradas a cada 1 s
const C4={dur:4,G:'#0f3d3a',C:'#fff0d9',R:'#ff5230',Y:'#ffbe1a',P:'#ffb0c4',B:'#2f5dff',
sub:t=>8,
clouds(c,x,y,s,col){c.fillStyle=col;at(c,x,y,0,s,s,()=>{c.fill(rr(-150,-28,300,56,28));c.fill(rr(-70,-76,190,56,28));c.fill(rr(40,20,170,46,23))})},
word(c,t,s,y,sz,t0,t1,col,o={}){if(t<t0||t>t1+.2)return;c.save();c.font=`800 ${sz}px Unb`;c.letterSpacing='-6px';const ws=[...s].map(h=>c.measureText(h).width),tw=ws.reduce((a,b)=>a+b);let x=540-tw/2;c.beginPath();c.rect(-200,y-sz*.72,1500,sz*1.32);c.clip();[...s].forEach((h,i)=>{const a=pr(t,t0+i*.026,.3,'out5'),b=pr(t,t1+i*.012,.18,'in');txt(c,h,x+ws[i]/2,y+(1-a)*sz*1.3*(o.first&&0||1)-b*sz*1.4,sz,'Unb',col,{w:800});x+=ws[i]});c.restore();return tw},
s1(c,t){const u=pr(t,-.12,.85,'out');c.fillStyle='#ffb0c4';c.fillRect(0,0,W,H);
 // anéis do céu
 const sy=lerp(1330,900,u);[['#ff9fb6',760],['#ff8a9f',560],['#ff7a78',390]].forEach(([k,r],i)=>{c.fillStyle=k;c.fill(el(540,sy,r*(.75+.25*pr(t,-.05+i*.06,.6,'back'))))});
 c.fillStyle=this.Y;const g=pr(t,.8,.2,'in');c.fill(el(540,sy,235+g*1400));if(g<=0||1){}
 if(t<.98){this.clouds(c,lerp(-60,210,E.out(cl(t+.25))),700,1.15,this.C);this.clouds(c,lerp(1150,880,E.out(cl(t+.2))),940,.95,this.C);
 // pássaros
 [[300,560],[400,500],[800,610]].forEach(([x,y],i)=>{const f=Math.sin(t*16+i)*22;c.save();c.translate(x+t*70,y-t*30);ln(c,sp([[-42,-f],[-20,-14],[0,6],[20,-14],[42,-f]],false,.9),11,this.G);c.restore()});
 // colinas com listras
 const H1=(y,a,ph,col,st)=>{const q=new Path2D();q.moveTo(-20,H+20);for(let x=-20;x<=1100;x+=20)q.lineTo(x,y+Math.sin(x/1080*Math.PI*1.4+ph)*-a);q.lineTo(1100,H+20);q.closePath();c.fillStyle=col;c.fill(q);if(st){c.save();c.clip(q);for(let i=0;i<9;i++){const p=new Path2D();for(let x=-20;x<=1100;x+=20){const Y=y+70+i*74+Math.sin(x/1080*Math.PI*1.4+ph)*-a*(1-i*.06);x<0?p.moveTo(x,Y):p.lineTo(x,Y)}ln(c,p,14,st)}c.restore()}};
 const up=i=>(1-pr(t,-.25+i*.07,.55,'out5'))*420+pr(t,.72+(2-i)*.03,.26,'in')*900;
 H1(1300+up(0),150,.2,this.R);const tree=(x,y,s,k)=>at(c,x,y,Math.sin(t*4+x)*.02,s,s*E.back(cl((t+.05-k*.06)/.35)),()=>{c.fillStyle=this.G;c.fillRect(-9,-70,18,80);c.fillStyle=k%2?this.B:'#1b6b60';if(k%3==0)c.fill(el(0,-150,72,96));else c.fill(poly([[0,-280],[76,-60],[-76,-60]]))});
 tree(170,1240+up(0),1,1);tree(270,1215+up(0),.75,3);tree(900,1230+up(0),1.05,2);
 H1(1480+up(1),120,2.3,this.B,'#4a73ff');
 at(c,790,1420+up(1),0,1,1,()=>{c.fillStyle=this.C;c.fillRect(-90,-120,180,150);c.fillStyle=this.R;c.fill(poly([[-116,-120],[0,-218],[116,-120]]));c.fillStyle=this.Y;c.fill(rr(-60,-90,48,48,4));c.fill(rr(14,-90,48,48,4));c.fillStyle=this.G;c.fill(rr(-24,-36,48,70,[24,24,0,0]))});
 H1(1650+up(2),90,4.6,this.G,'#1a524d')}
 this.word(c,t,'Acorda.',400,178,-.3,.74,this.G)},
s2(c,t){const k=t-1,out=pr(t,1.8,.22,'in');c.fillStyle=this.Y;c.fillRect(0,0,W,H);
 for(let i=0;i<16;i++){const a=i*TAU/16+k*.35,r0=560,l=1200*pr(k,-.05,.4,'out');c.fillStyle='#ffcf52';c.fill(poly([[540+Math.cos(a-.09)*r0*.2,960+Math.sin(a-.09)*r0*.2],[540+Math.cos(a-.09)*l,960+Math.sin(a-.09)*l],[540+Math.cos(a+.09)*l,960+Math.sin(a+.09)*l],[540+Math.cos(a+.09)*r0*.2,960+Math.sin(a+.09)*r0*.2]]))}
 const s=E.back(cl(k/.32),2.1)*(1-out*.0),j=k>.5&&k<.85?Math.sin(k*95)*.05:0;at(c,540,1070,j,s*.97,s*.97,()=>{
  // pés e sinos
  c.fillStyle=this.G;[-1,1].forEach(q=>{at(c,q*210,300,q*-.5,1,1,()=>c.fill(rr(-26,-40,52,130,26)));at(c,q*225,-300,q*.68,1,1,()=>{const h=new Path2D();h.arc(0,0,130,Math.PI,0);h.closePath();c.fillStyle=this.R;c.fill(h);c.fillStyle=this.G;c.fill(rr(-14,-160,28,40,14))})});c.fillStyle=this.G;c.fill(rr(-20,-430,40,90,20));c.fill(rr(-62+(j?Math.sin(k*95)*30:0),-452,124,44,22));
  c.fillStyle=this.G;c.fill(el(0,0,365));c.fillStyle=this.C;c.fill(el(0,0,302));const w=new Path2D();const a=pr(k,.12,.42,'io');w.moveTo(0,0);w.arc(0,0,302,-Math.PI/2,-Math.PI/2+a*TAU*7/12);w.closePath();c.fillStyle=this.P;c.fill(w);
  for(let i=0;i<12;i++){const p=E.back(cl((k-.06-i*.022)/.18));at(c,Math.sin(i*TAU/12)*254,-Math.cos(i*TAU/12)*254,i*TAU/12,p,p,()=>{c.fillStyle=this.G;c.fill(i%3?el(0,0,11):rr(-11,-26,22,52,11))})}
  const hh=a*TAU*7/12,mm=a*TAU*3;at(c,0,0,hh,1,1,()=>{c.fillStyle=this.R;c.fill(rr(-19,-160,38,180,19))});at(c,0,0,mm,1,1,()=>{c.fillStyle=this.G;c.fill(rr(-14,-222,28,245,14))});c.fillStyle=this.Y;c.fill(el(0,0,24))});
 if(k>.5&&k<.9)[-1,1].forEach(q=>{for(let i=0;i<3;i++){const p=new Path2D(),r=90+i*62;p.arc(540+q*330,720,r,q>0?-1.15:Math.PI-.2,q>0?.2:Math.PI+1.15);c.save();c.globalAlpha=1;ln(c,p,20*Math.sin(cl((k-.5-i*.04)/.34)*Math.PI),this.R);c.restore()}});
 this.word(c,t,'7h00',372,200,1.04,1.76,this.G);
 if(out>0){c.fillStyle=this.R;c.fill(el(540,1070,out*1500))}},
s3(c,t){const k=t-2,out=pr(t,2.8,.2,'in');c.fillStyle=this.R;c.fillRect(0,0,W,H);
 // toalha em xadrez chapado
 c.fillStyle='#ff6a48';for(let i=0;i<6;i++){c.fillRect(i*216-40,0,96,H)}c.fillStyle='rgba(255,140,105,.55)';for(let i=0;i<10;i++)c.fillRect(0,i*216-20,W,96);
 const cy=1020,s=E.back(cl((k+.02)/.3),2),rot=(1-pr(k,-.02,.55,'out5'))*-2.2;
 // sombra chapada longa
 c.save();c.globalAlpha=1;c.fillStyle='#d93b1d';for(let i=0;i<1;i++){const L=130*s;c.save();c.translate(540,cy);const q=new Path2D();const r=392*s,a=Math.PI/4;q.arc(0,0,r,a+Math.PI/2,a-Math.PI/2+TAU*0,true);q.arc(L,L,r,a-Math.PI/2,a+Math.PI/2);q.closePath();c.fill(el(L,L,r));c.fill(poly([[Math.cos(a+Math.PI/2)*r,Math.sin(a+Math.PI/2)*r],[Math.cos(a-Math.PI/2)*r,Math.sin(a-Math.PI/2)*r],[L+Math.cos(a-Math.PI/2)*r,L+Math.sin(a-Math.PI/2)*r],[L+Math.cos(a+Math.PI/2)*r,L+Math.sin(a+Math.PI/2)*r]]));c.restore()}c.restore();
 at(c,540,cy,rot,s,s,()=>{c.fillStyle=this.C;c.fill(el(0,0,392));c.fillStyle='#f4d9b6';c.fill(el(0,0,318));
  // colher
  const sp1=pr(k,.18,.35,'back');at(c,0,0,-.75,1,1,()=>{c.fillStyle=this.Y;c.fill(rr(-17,300-60*sp1+0,34,60+190*sp1,17));c.fill(el(0,300,50,70))});
  at(c,0,0,-.62,1,1,()=>{c.fillStyle=this.B;const h=new Path2D();h.roundRect(170,-62,190*pr(k,.12,.3,'back')+20,124,62);h.roundRect(210,-24,100*pr(k,.12,.3,'back')+6,48,24);c.fill(h,'evenodd')});
  c.fillStyle=this.B;c.fill(el(0,0,258));c.fillStyle='#1f45d1';const m=new Path2D();m.arc(0,0,258,-.2,Math.PI-1.2);m.arc(-24,-24,258,Math.PI-1.1,-.3,true);c.fill(m);c.fillStyle='#5a2417';c.fill(el(0,0,214));
  // creme girando que vira coração
  const h=pr(k,.34,.3,'back'),q=1-pr(k,.3,.2,'io');if(q>0)for(let i=0;i<3;i++){const p=new Path2D();for(let j=0;j<=30;j++){const a=j/30*3.4+i*TAU/3+k*13,r=20+j/30*160*cl(k*6);j?p.lineTo(Math.cos(a)*r,Math.sin(a)*r):p.moveTo(Math.cos(a)*r,Math.sin(a)*r)}c.save();ln(c,p,30*q,this.C);c.restore()}
  if(h>0)at(c,0,0,-rot*1,h,h,()=>{const H2=z=>{const p=new Path2D();p.moveTo(0,118*z);p.bezierCurveTo(-190*z,-6*z,-128*z,-138*z,-54*z,-118*z);p.bezierCurveTo(-22*z,-110*z,-4*z,-84*z,0,-66*z);p.bezierCurveTo(4*z,-84*z,22*z,-110*z,54*z,-118*z);p.bezierCurveTo(128*z,-138*z,190*z,-6*z,0,118*z);p.closePath();return p};c.fillStyle='#c9804e';c.fill(H2(1.12));c.fillStyle=this.C;c.fill(H2(.94));c.fillStyle='#c9804e';c.fill(H2(.5));c.fillStyle=this.C;c.fill(H2(.3))})});
 // croissant e biscoitos entrando pelas bordas
 const a=pr(k,.14,.4,'back');at(c,lerp(-260,150,a),1570,-.4+k*.12,1.15,1.15,()=>{const q=new Path2D();q.arc(0,0,170,Math.PI*1.02,Math.PI*1.98);q.quadraticCurveTo(80,-60,0,-62);q.quadraticCurveTo(-80,-60,-170,0);q.closePath();c.fillStyle='#f7a928';c.fill(q);c.save();c.clip(q);c.fillStyle='#cf6f12';[-1.05,-.52,0,.52,1.05].forEach(r=>at(c,0,0,r,1,1,()=>c.fill(poly([[-10,-190],[10,-190],[16,-30],[-16,-30]]))));c.restore()});
 at(c,lerp(1340,965,pr(k,.2,.4,'back')),650,k*.7,1,1,()=>{c.fillStyle=this.P;c.fill(el(0,0,122));c.fillStyle=this.C;for(let i=0;i<9;i++){const g=i*2.4,r=20+i*10;at(c,Math.cos(g)*r,Math.sin(g)*r,g,1,1,()=>c.fill(rr(-16,-5,32,11,5)))}c.fillStyle='#ff6a48';c.fill(el(0,0,1))});
 this.word(c,t,'Café.',400,210,2.03,2.76,this.C);
 if(out>0){c.fillStyle=this.G;c.fill(el(540,cy,out*1500))}},
tile(c,i,x,y,z,k){const Q=[[this.R,this.C],[this.B,this.P],[this.Y,this.G],[this.P,this.R],[this.C,this.B],[this.G,this.Y]],n=Math.floor(rnd(i*3+1)*6),[a,b]=Q[n],m=Math.floor(rnd(i*7+2)*7),h=z/2,r=Math.floor(rnd(i+9)*4)*Math.PI/2+pr(k,.3+rnd(i+4)*.45,.3,'io')*Math.PI/2;at(c,x,y,0,1,1,()=>{c.beginPath();c.rect(-h-.5,-h-.5,z+1,z+1);c.clip();c.fillStyle=a;c.fillRect(-h-1,-h-1,z+2,z+2);c.rotate(r);c.fillStyle=b;const p=new Path2D();
  if(m==0){p.moveTo(-h,-h);p.arc(-h,-h,z,0,Math.PI/2);p.closePath();c.fill(p);c.fillStyle=a;c.fill(el(-h,-h,h))}else if(m==1){c.fill(el(0,0,h*.78));c.fillStyle=a;c.fill(el(0,0,h*.34))}else if(m==2)c.fill(poly([[-h,h],[h,h],[-h,-h]]));else if(m==3){p.arc(0,-h,h,0,Math.PI);c.fill(p);const q=new Path2D();q.arc(0,0,h,0,Math.PI);c.fill(q)}
  else if(m==4){for(let j=0;j<4;j++)c.fillRect(-h,-h+j*z/4,z,z/8)}else if(m==5){c.fill(sp([[0,-h*.8],[h*.22,-h*.22],[h*.8,0],[h*.22,h*.22],[0,h*.8],[-h*.22,h*.22],[-h*.8,0],[-h*.22,-h*.22]],true,.2))}else{[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v])=>c.fill(el(u*h*.5,v*h*.5,h*.34)))}})},
s4(c,t){const k=t-3;c.fillStyle=this.G;c.fillRect(0,0,W,H);const z=216;for(let r=0;r<9;r++)for(let q=0;q<5;q++){const i=r*5+q,x=q*z+h_,y=r*z+h_-12,d=Math.hypot(x-540,y-960)/1100,p=pr(k,-.13+d*.26,.26,'back');if(p<=0||(r>=3&&r<=5))continue;at(c,x,y,(1-p)*.6,p,p,()=>this.tile(c,i,0,0,z,k))}
 // faixa central com ícones do dia e palavra final
 const w=1;c.fillStyle=this.G;c.fillRect(540-540*w,636,1080*w,648);
 const tw=(c.font='800 250px Unb',c.letterSpacing='-6px',c.measureText('Bora').width);c.letterSpacing='0px';
 const bx=540-tw/2-34;c.save();c.beginPath();c.rect(0,780,W,360);c.clip();let x=bx;[...'Bora'].forEach((h,i)=>{c.font='800 250px Unb';c.letterSpacing='-6px';const ww=c.measureText(h).width;c.letterSpacing='0px';const a=pr(k,-.08+i*.03,.34,'out5');txt(c,h,x+ww/2,960+(1-a)*330,250,'Unb',this.C,{w:800});x+=ww});c.restore();
 // o círculo volta como ponto final, quicando
 const px=x+34,py=1013,b=kf(k,[0,-900],[.42,0,'in'],[.55,-120,'out'],[.68,0,'in'],[.74,-26,'out'],[.8,0,'in']),sq=1+(Math.exp(-Math.pow((k-.42)/.03,2))+.6*Math.exp(-Math.pow((k-.68)/.03,2)))*.45;c.fillStyle=this.Y;if(k>.12)c.fill(el(px,py+b+(sq-1)*30,36*sq,36/sq))},
draw(c,t){t=Math.min(t,3.99);const h=t<.99?1:t<2?2:t<3?3:4;this['s'+h](c,t)},post(c,t){grain(c,t,5)}};
const h_=108;
