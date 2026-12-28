// Exporta pelo arquivo compilado (file://), como a pessoa faria, e grava MP4 e medições.
// uso: node ferramentas/exportar.mjs saida.mp4 [ajustes.json]
import {chromium} from 'playwright'; import fs from 'fs'; import path from 'path';
const [,,saida,aj]=process.argv; const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1366,height:768},acceptDownloads:true});p.on('pageerror',e=>console.log('[e]',e.message));
await p.goto('file://'+path.resolve(import.meta.dirname,'../dist/index.html'));await p.waitForFunction('window.painel?.pronto');
if(aj){await p.setInputFiles('input[type=file]',aj);await p.waitForTimeout(500);}
await p.click('text=Exportar MP4');await p.waitForFunction('window.ultimaExportacao||document.querySelector("dialog h2")?.textContent.includes("falhou")',null,{timeout:280000});
if(await p.locator('dialog h2').textContent()!=='MP4 pronto')throw Error(await p.locator('dialog').textContent());
console.log(JSON.stringify(await p.evaluate('window.ultimaExportacao'),null,1));await p.screenshot({path:saida.replace('.mp4','-tela.png')});
const [d]=await Promise.all([p.waitForEvent('download'),p.click('text=Baixar MP4')]);await d.saveAs(saida);await b.close();
