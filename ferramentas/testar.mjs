// Testes da página compilada. Uso: node ferramentas/testar.mjs [pasta] [pasta das capturas]
import { chromium } from 'playwright'; import { readFileSync, mkdirSync } from 'node:fs'; import { servir } from './servir.mjs';
const pasta = process.argv[2] ?? 'dist', fotos = process.argv[3]; if (fotos) mkdirSync(fotos, { recursive: true });
const sv = await servir(pasta, 0), U = `http://127.0.0.1:${sv.address().port}/`, axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const so = process.env.SO?.split(','), vai = (n) => !so || so.includes(n); // SO=telas,demo,form,video roda só essas partes
let ruins = 0; const ok = (n, v, d = '') => { if (!v) ruins++; console.log(v ? 'ok   ' : 'FALHA', n, d); };
const paginas = ['index.html', 'venda.html', 'lista.html', 'privacidade.html', 'criar-conta.html', 'entrar.html', 'recuperar-senha.html', 'compra.html', 'obrigado.html', 'conta.html'].filter((p) => { try { readFileSync(`${pasta}/${p}`); return true; } catch { return false; } });
if (vai('telas')) for (const p of paginas.filter((x) => !process.env.PAG || process.env.PAG.split(',').includes(x))) for (const [w, h] of [[320, 640], [390, 844], [820, 1180], [1440, 900]]) {
  const x = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900, bypassCSP: false }), g = await x.newPage(), erros = [];
  g.on('pageerror', (e) => erros.push(String(e))); g.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  await g.goto(U + p, { waitUntil: 'load' });
  ok(`${p} ${w} sem rolagem lateral`, await g.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const largos = await g.evaluate(() => [...document.querySelectorAll('main *, header *, footer *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.leque,.anatomia ol,.estilos ul,svg,.isca,.so-leitor,.pilha,[aria-hidden=true],img[alt=""]') && (r.right > innerWidth + 1 || r.left < -1); }).map((e) => e.tagName + '.' + e.className).slice(0, 4)); ok(`${p} ${w} nada cortado`, !largos.length, largos.join());
  if (w === 390 || w === 1440) { const cdp = await x.newCDPSession(g); await cdp.send('Runtime.evaluate', { expression: axe }); const v = await g.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }).then((r) => r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`))); ok(`${p} ${w} acessibilidade (axe)`, !v.length, v.join('\n      ')); }
  ok(`${p} ${w} sem erro no console`, !erros.length, erros.slice(0, 3).join('\n      '));
  if (fotos) { await g.evaluate(async () => { for (const i of document.images) { i.loading = 'eager'; await i.decode().catch(() => {}); } }); await g.evaluate(() => scrollTo(0, 0)); await g.waitForTimeout(1800); await g.screenshot({ path: `${fotos}/${p.replace('.html', '')}-${w}-topo.png` }); await g.screenshot({ path: `${fotos}/${p.replace('.html', '')}-${w}.png`, fullPage: true }); }
  await x.close();
}
if (vai('demo')) { // comparação e leque da abertura
  for (const w of [390, 1280]) { const x = await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' }), g = await x.newPage(); await g.goto(U); const r = g.locator('.ringue'); await r.scrollIntoViewIfNeeded(); const larg = () => g.evaluate(() => getComputedStyle(document.querySelector('.ringue')).getPropertyValue('--x').trim());
    const c = await r.boundingBox(); await g.mouse.click(c.x + c.width * 0.85, c.y + c.height * 0.6); ok(`comparação ${w}: arrastar move a divisória`, parseFloat(await larg()) > 75, await larg()); await g.keyboard.press('Home'); ok(`comparação ${w}: teclado leva até o fim`, parseFloat(await larg()) === 0, await larg());
    await g.evaluate(() => scrollTo(0, 0)); const nome = () => g.locator('.nome span:not([hidden])').textContent(), a = await nome(); await g.click('[data-ir="1"]'); const n = await nome(); ok(`leque ${w}: próximo troca o vídeo`, a !== n, `${a} > ${n}`); await g.click('[data-ir="-1"]'); ok(`leque ${w}: anterior volta`, (await nome()) === a);
    await g.locator('.estilos ul').scrollIntoViewIfNeeded(); await g.click('[data-rolar="1"]'); await g.waitForTimeout(500); ok(`galeria ${w}: a seta rola`, (await g.evaluate(() => document.querySelector('.estilos ul').scrollLeft)) > 100); if (w > 860) ok(`anatomia ${w}: cinco quadros inteiros`, await g.evaluate(() => { const o = document.querySelector('.anatomia ol'); return o.scrollWidth <= o.clientWidth; })); await x.close(); }
  const x = await b.newContext({ viewport: { width: 1280, height: 900 } }), g = await x.newPage(); await g.goto(U); await g.locator('.estilos ul').scrollIntoViewIfNeeded(); await g.mouse.move(5, 5); await g.waitForTimeout(1500); ok('galeria: anda sozinha', (await g.evaluate(() => document.querySelector('.estilos ul').scrollLeft)) > 10); await x.close();
}
if (vai('form')) { // formulário, com o back-end simulado
  const x = await b.newContext({ viewport: { width: 390, height: 844 } }), g = await x.newPage(); let corpo, status = 202; await g.route('**/v1/lista-de-espera', (r) => { corpo = r.request().postDataJSON(); return r.fulfill({ status, body: '{}' }); });
  await g.goto(U); if (!(await g.$('#ficha')) && paginas.includes('lista.html')) await g.goto(U + 'lista.html'); if (await g.$('#ficha')) { const ret = () => g.textContent('.retorno');
    await g.click('#ficha button'); ok('formulário: campos vazios avisam', (await g.locator('#ficha small:not(:empty)').count()) === 4); ok('formulário: aceite começa desmarcado', !(await g.isChecked('#consentimento')));
    await g.fill('#email', 'teste@exemplo.com'); await g.check('#pagaClaude-sim', { force: true }); await g.check('#computador-windows', { force: true }); await g.check('#consentimento'); 
    if (!(await g.getAttribute('#ficha', 'data-api'))) { await g.click('#ficha button'); ok('formulário: sem back-end, diz que nada foi enviado', /Nada foi enviado/.test(await ret())); }
    await g.evaluate(() => (document.querySelector('#ficha').dataset.api = location.origin)); status = 500; await g.click('#ficha button'); await g.waitForFunction(() => /Não conseguimos/.test(document.querySelector('.retorno').textContent)); ok('formulário: erro do servidor aparece e os dados ficam', (await g.inputValue('#email')) === 'teste@exemplo.com');
    status = 202; await g.click('#ficha button'); await g.waitForFunction(() => /Pronto/.test(document.querySelector('.retorno').textContent)); ok('formulário: envio aceito', corpo.consentimento === true && corpo.pagaClaude === 'sim' && corpo.computador === 'windows' && corpo.site === '', JSON.stringify(corpo)); }
  await x.close();
}
if (vai('video')) { // vídeos: tocam sozinhos sem som, um por vez com som, e o botão pausa todos
  const x = await b.newContext({ viewport: { width: 390, height: 844 } }), g = await x.newPage(); await g.goto(U); await g.waitForTimeout(2000);
  const v = () => g.evaluate(() => [...document.querySelectorAll('video')].map((v) => ({ t: v.currentTime, toca: !v.paused, som: !v.muted }))), h264 = await g.evaluate(() => document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"'));
  if (!h264) console.log('pulado: este Chromium não tem H.264'); else { let l = await v(); ok('vídeo: só o do centro toca no celular, sem som', l.filter((i) => i.toca).length === 1 && l[0].t > 0 && !l.some((i) => i.som)); await g.click('[data-ouvir]'); await g.waitForTimeout(500); l = await v(); ok('vídeo: o botão liga o som e volta ao início', l[0].som && l[0].toca && l[0].t < 2); await g.click('.mesa .pausa'); ok('vídeo: pausa todos', !(await v()).some((i) => i.toca)); await g.click('.mesa .pausa'); ok('vídeo: volta a tocar', (await v())[0].toca);
    await g.locator('.estilos li button').first().click(); await g.waitForTimeout(500); l = await v(); ok('vídeo: som em um por vez', l.filter((i) => i.som).length === 1 && !l[0].som); const e = await g.evaluate(() => Promise.all([...new Set([...document.querySelectorAll('video')].flatMap((v) => [v.src, v.dataset.capa ?? v.poster]))].map((s) => fetch(s, { method: 'HEAD' }).then((r) => r.ok && s)))); ok('vídeo: todos os arquivos existem', e.every(Boolean), String(e.length)); }
  await x.close();
}
await b.close(); sv.close(); console.log(ruins ? `${ruins} falha(s)` : 'Tudo certo'); process.exit(ruins ? 1 : 0);
