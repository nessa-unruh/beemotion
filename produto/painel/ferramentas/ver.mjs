// Abre um vídeo do estúdio de teste e fotografa. uso: node ferramentas/ver.mjs <url> <saida> [passos.mjs]
import { chromium } from 'playwright';
const [url, saida, passos] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
await p.addInitScript(() => { localStorage['beemotion.guia.criacao'] = localStorage['beemotion.guia.estudio'] = 'true'; });
p.on('pageerror', (e) => console.log('ERRO', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
await p.goto(url); await p.waitForTimeout(6000); await p.screenshot({ path: saida + '-1.png' });
if (passos) await (await import(passos)).default(p, saida);
await b.close();
