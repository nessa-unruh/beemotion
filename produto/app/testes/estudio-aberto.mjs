// Abre o estúdio no Chrome, em um vídeo já montado, e testa quadros e exportação. uso: node testes/estudio-aberto.mjs <endereço> <pasta de fotos> [raiz video]
import { chromium } from 'playwright'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import path from 'node:path';
const [url, F, raiz, video] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('[console]', m.text().slice(0, 300))); p.on('pageerror', (e) => console.log('[erro]', e.message)); p.on('response', (r) => r.status() >= 400 && console.log('[http]', r.status(), new URL(r.url()).pathname));
await p.goto(url); await p.waitForTimeout(6000); await p.screenshot({ path: F + '/estudio.png' }); console.log((await p.locator('body').innerText()).slice(0, 600).replace(/\n+/g, ' | '));
if (raiz) { const env = { ...process.env, BEEMOTION_CONFIG: path.join(raiz, '.config-teste'), BEEMOTION_SEM_NAVEGADOR: '1' }; try { console.log((await promisify(execFile)(path.join(raiz, 'beemotion'), ['quadros', video, '0.3', '5', '12'], { env })).stdout); } catch (e) { console.log('quadros:', e.stderr); } }
await b.close();
