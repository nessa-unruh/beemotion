// Desenha por codigo (raymarching) as imagens de teste, com fundo verde liso.
import {chromium} from 'playwright'; import fs from 'fs'; import http from 'http';
const nomes=['relogio','rolo','trigo','forno','pao','croissant'];const N=+(process.argv[2]||1100),T=100;
const so=process.argv[3]?.split(',');
const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end('<canvas></canvas>')}).listen(4998);
const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage();await pg.goto('http://127.0.0.1:4998');
const fs_=fs.readFileSync(new URL('./imagens.glsl',import.meta.url),'utf8');
for(const [i,n] of nomes.entries()){ if(so&&!so.includes(n))continue; const t0=Date.now();
const d=await pg.evaluate(async({fs_,i,N,T})=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});
const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x};
const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,fs_));g.linkProgram(p);g.useProgram(p);
g.uniform2f(g.getUniformLocation(p,'uRes'),N,N);g.uniform1i(g.getUniformLocation(p,'uObj'),i);g.viewport(0,0,N,N);g.enable(g.SCISSOR_TEST);
for(let y=0;y<N;y+=T)for(let x=0;x<N;x+=T){g.scissor(x,y,T,T);g.drawArrays(g.TRIANGLES,0,3);g.finish();}
return c.toDataURL('image/png')},{fs_,i,N,T});
fs.writeFileSync(new URL(`../teste/imagens/${n}.png`,import.meta.url),Buffer.from(d.split(',')[1],'base64'));console.log(n,Date.now()-t0,'ms');}
await b.close();srv.close();
