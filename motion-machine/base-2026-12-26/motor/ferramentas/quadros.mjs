import {chromium} from 'playwright'; import fs from 'fs';
const [,,saida,escala,...ts]=process.argv; const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();p.on('console',m=>console.log('[c]',m.text().slice(0,400)));p.on('pageerror',e=>console.log('[e]',e.message));
await p.goto('http://127.0.0.1:5199/laboratorio.html');await p.waitForFunction('window.lab');
const r=await p.evaluate(async({e,ts})=>{const L=lab;await L.carregarFontes();const im=await L.carregarImagens();const c=document.createElement('canvas');const t0=performance.now();const m=await L.Motor.criar(c,e,im);m.definirReceita(L.Receita.parse(L.base));m.terminar();const mont=performance.now()-t0;const o=[],ms=[];for(const t of ts){const a=performance.now();m.desenhar(+t);m.terminar();ms.push(Math.round(performance.now()-a));o.push(c.toDataURL('image/jpeg',.9))}return{o,ms,mont}},{e:+escala,ts});
console.log('montagem',r.mont|0,'ms/quadro',r.ms.join(' '));r.o.forEach((d,i)=>fs.writeFileSync(`${saida}/${String(i).padStart(3,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64')));await b.close();
