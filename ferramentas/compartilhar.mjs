// Gera public/og.png (1200x630) a partir da própria página, com a marca ativa.
import { chromium } from 'playwright'; import { servir } from './servir.mjs';
const s = await servir('dist', 0), b = await chromium.launch({ executablePath: process.env.CHROMIUM }), g = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await g.goto(`http://127.0.0.1:${s.address().port}/`); await g.addStyleTag({ content: '.revisao,.topo,.sub,.acoes,.mesa,.falta{display:none!important}.abertura>.faixa{padding-top:44px!important}h1{font-size:84px!important}.leque{--l:270px!important;margin-top:36px!important}' });
await g.waitForTimeout(500); await g.screenshot({ path: 'public/og.png' }); await b.close(); s.close();
