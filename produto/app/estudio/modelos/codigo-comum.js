// Biblioteca de desenho: canvas 1080x1920, tudo função do tempo
const W=1080,H=1920,TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const E={lin:x=>x,out:x=>1-Math.pow(1-x,3),out5:x=>1-Math.pow(1-x,5),in:x=>x*x*x,io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,
 back:(x,s=1.8)=>1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2),
 el:x=>x<=0?0:x>=1?1:Math.pow(2,-9*x)*Math.sin((x*9-.75)*TAU/3)+1, hold:x=>x<1?0:1};
const pr=(t,a,d,e='out')=>E[e](cl((t-a)/d));
// kf(t,[t0,v0],[t1,v1,'ease'],...)
function kf(t,...k){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const a=k[i-1],b=k[i];return lerp(a[1],b[1],E[b[2]||'io']((t-a[0])/(b[0]-a[0])))}return k[k.length-1][1]}
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const nz=(x,s=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(rnd(i+s*57),rnd(i+1+s*57),u)*2-1};
function sp(p,closed=true,k=1){const q=new Path2D(),n=p.length,g=i=>closed?p[(i+n)%n]:p[cl(i,0,n-1)];q.moveTo(...p[0]);
 for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),m=k/6;q.bezierCurveTo(b[0]+(c[0]-a[0])*m,b[1]+(c[1]-a[1])*m,c[0]-(d[0]-b[0])*m,c[1]-(d[1]-b[1])*m,c[0],c[1])}if(closed)q.closePath();return q}
const el=(x,y,a,b=a,r=0)=>{const q=new Path2D();q.ellipse(x,y,Math.abs(a),Math.abs(b),r,0,TAU);return q};
const rr=(x,y,w,h,r)=>{const q=new Path2D();q.roundRect(x,y,w,h,r);return q};
const poly=p=>{const q=new Path2D();p.forEach((a,i)=>i?q.lineTo(...a):q.moveTo(...a));q.closePath();return q};
function at(c,x,y,r,sx,sy,f){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);f();c.restore()}
// forma com luz/sombra chapada e contorno
function cel(c,q,base,shade,o={}){const{dx=-16,dy=-14,lw=9,ink='#1d1220',hi}=o;c.save();c.clip(q);c.fillStyle=shade||base;c.fill(q);
 if(shade){c.translate(dx,dy);c.fillStyle=base;c.fill(q);c.translate(-dx,-dy)}
 if(hi){c.save();c.translate(dx*-.9,dy*-.9);const r=new Path2D();r.rect(-3000,-3000,6000,6000);r.addPath(q);c.fillStyle=hi;c.fill(r,'evenodd');c.restore()}
 if(o.in)o.in();c.restore();if(lw){c.strokeStyle=ink;c.lineJoin=c.lineCap='round';c.lineWidth=lw;c.stroke(q);c.save();c.translate(1.5,2.5);c.lineWidth=lw*.8;c.stroke(q);c.restore()}}
function ln(c,q,w,col='#1d1220'){c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(q)}
// membro: curva com contorno
function limb(c,q,w,base,shade,lw=9,ink='#1d1220'){ln(c,q,w+lw*2,ink);ln(c,q,w,shade||base);if(shade){c.save();c.translate(-w*.1,-w*.08);ln(c,q,w*.74,base);c.restore()}}
function ik(a,b,l1,l2,s=1){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,m=l1+l2-1;if(d>m){b=[a[0]+dx/d*m,a[1]+dy/d*m];dx=b[0]-a[0];dy=b[1]-a[1];d=m}
 const A=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),g=Math.atan2(dy,dx)+A*s;return[[a[0]+Math.cos(g)*l1,a[1]+Math.sin(g)*l1],b]}
const mk=(w=W,h=H)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return k};
const cache={};function layer(n,f,w=W,h=H){if(!cache[n]){cache[n]=mk(w,h);f(cache[n].getContext('2d'))}return cache[n]}
function grainTile(n,a,sz=512){return layer('g'+n+sz,c=>{const d=c.createImageData(sz,sz);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=a}c.putImageData(d,0,0)},sz,sz)}
function grain(c,t,a=16,mode='overlay'){const g=grainTile(0,255,512),k=Math.floor(t*30);c.save();c.globalAlpha=a/100;c.globalCompositeOperation=mode;const ox=-rnd(k)*500,oy=-rnd(k+9)*500;for(let y=oy;y<H;y+=512)for(let x=ox;x<W;x+=512)c.drawImage(g,x,y);c.restore()}
function vig(c,a=.45,col='20,8,30',r0=520){const g=c.createRadialGradient(W/2,H*.48,r0,W/2,H*.48,1180);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(1,`rgba(${col},${a})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
function txt(c,s,x,y,sz,font,col,o={}){c.save();c.translate(x,y);if(o.r)c.rotate(o.r);if(o.s)c.scale(o.s,o.sy||o.s);c.globalAlpha*=o.a??1;c.font=`${o.w||400} ${sz}px ${font}`;c.textAlign=o.al||'center';c.textBaseline='middle';if(o.ls)c.letterSpacing=o.ls+'px';
 if(o.sh){c.shadowColor=o.sh;c.shadowBlur=sz*.13;c.shadowOffsetY=sz*.05}if(o.st){c.lineJoin='round';c.lineWidth=o.st;c.strokeStyle=o.sc||'#1d1220';c.strokeText(s,0,0)}c.fillStyle=col;c.fillText(s,0,0);c.restore()}
