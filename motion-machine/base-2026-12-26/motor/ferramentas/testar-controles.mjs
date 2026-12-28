// Percorre TODOS os controles do painel e confirma que cada valor altera imagem ou som.
import {chromium} from 'playwright'; import fs from 'fs';
const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('[e]',e.message));
await p.goto('http://127.0.0.1:5199/laboratorio.html');await p.waitForFunction('window.lab');
const r=await p.evaluate(async()=>{const L=lab;await L.carregarFontes();const im=await L.carregarImagens(),W=162,H=288,base=L.Receita.parse(L.base);
 const cv=document.createElement('canvas'),m=await L.Motor.criar(cv,.15,im);const g=Object.assign(document.createElement('canvas'),{width:W,height:H}).getContext('2d',{willReadFrequently:true});
 const foto=t=>{m.desenhar(t);g.drawImage(cv,0,0,W,H);return g.getImageData(0,0,W,H).data};
 const dif=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-b[i]);return s/(W*H*3)};
 const ts=[.1,.25,.45,.8,1.6];const ref=new Map();m.definirReceita(base);const som0=L.gerarSom(base).canais[0];
 const det=foto(1.7).slice();const determinismo=dif(det,foto(1.7));
 const lista=[],falhas=[],ler=(o,c)=>c.split('.').reduce((x,k)=>x[k],o);
 const testar=(k,caminho,ini,atual,sit)=>{const vals=k.tipo==='faixa'?k.lim.filter(v=>v!==atual):k.tipo==='opcoes'?k.ops.filter(v=>v!==atual):k.tipo==='cor'?['#2266dd']:['Oi'];
  for(const v of vals){m.definirReceita(sit);const antes=ts.map(t=>foto(ini+t).slice()),r2=L.aplicarAjustes(sit,{[caminho]:v});const a=performance.now();m.definirReceita(r2);m.desenhar(ini+1.6);m.terminar();const ms=performance.now()-a;let d=0;ts.forEach((t,i)=>d=Math.max(d,dif(antes[i],foto(ini+t))));
   let s=0;if(d<.05){const x=L.gerarSom(sit).canais[0],y=L.gerarSom(r2).canais[0];for(let i=0;i<Math.min(x.length,y.length);i++)s=Math.max(s,Math.abs(x[i]-y[i]))}
   const ok=d>=.05||s>.01;lista.push({controle:k.id,valor:v,imagem:+d.toFixed(2),som:+s.toFixed(3),ms:Math.round(ms),ok});if(!ok)falhas.push(k.id+'='+v)}};
 for(const k of L.DO_VIDEO)testar(k,k.campo,0,ler(base,k.campo),base);
 for(const k of L.DA_CENA){let i=base.cenas.findIndex((c,j)=>j>0&&(!k.visivel||k.visivel(c)));const c=base.cenas[i];const ini=base.cenas.slice(0,i).reduce((s,c)=>s+c.duracao,0);testar(k,`cenas.${c.id}.${k.campo}`,ini,ler(c,k.campo),base)}
 // prévia (escala 0,5) contra o motor na resolução do arquivo
 const c1=document.createElement('canvas'),c2=document.createElement('canvas'),A=await L.Motor.criar(c1,.5,im),B=await L.Motor.criar(c2,1,im);A.definirReceita(base);B.definirReceita(base);const esc=[];const G=()=>Object.assign(document.createElement('canvas'),{width:270,height:480}).getContext('2d',{willReadFrequently:true});const x=G(),y=G();
 for(const t of [1,2.7,4,6.6,9.2,11,13]){A.desenhar(t);B.desenhar(t);x.drawImage(c1,0,0,270,480);y.drawImage(c2,0,0,270,480);const p=x.getImageData(0,0,270,480).data,q=y.getImageData(0,0,270,480).data;let e=0;for(let i=0;i<p.length;i++)e+=(p[i]-q[i])**2;esc.push(+(10*Math.log10(65025/(e/(270*480*3)))).toFixed(1))}
 return{determinismo,total:lista.length,controles:new Set(lista.map(l=>l.controle)).size,falhas,msMax:Math.max(...lista.map(l=>l.ms)),previaVsCheia_dB:esc,lista}});
const {lista,...res}=r;console.log(res);console.log(lista.sort((a,b)=>b.ms-a.ms).slice(0,6));fs.mkdirSync('medicoes',{recursive:true});fs.writeFileSync('medicoes/controles.json',JSON.stringify(r,null,1));await b.close();
