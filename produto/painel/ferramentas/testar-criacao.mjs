// Criação com produto e imagens enviadas, no servidor do aplicativo. Uso: node ferramentas/testar-criacao.mjs <pasta do app> [pasta das capturas]
import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path';
const app = path.resolve(process.argv[2]), FOTOS = process.argv[3] ?? '/tmp/capturas', RAIZ = '/tmp/beemotion-criacao', AQUI = new URL('..', import.meta.url).pathname; fs.rmSync(RAIZ, { recursive: true, force: true }); fs.mkdirSync(FOTOS, { recursive: true });
const s = await (await import(path.join(app, 'servidor/servidor.mjs'))).iniciar({ raiz: RAIZ, pastaApp: app, painel: AQUI + 'dist', porta: 4873, aviso: console.log });
const b = await chromium.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), cx = await b.newContext({ viewport: { width: 1366, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] }), p = await cx.newPage(), erros = []; p.setDefaultTimeout(8000); p.on('pageerror', (e) => erros.push(e.message));
await p.addInitScript(() => { localStorage['beemotion.guia.criacao'] = 'true'; });
const conf = (n, v) => { console.log(v ? 'ok   ' : 'FALHA', n); if (!v) process.exitCode = 1; }, foto = (n, l) => (l ?? p).screenshot({ path: `${FOTOS}/${n}.png` }), IM = (n) => AQUI + 'src/exemplo/' + n;
try {
  await p.goto(s.url); await p.getByRole('link', { name: 'Novo vídeo' }).click(); await p.getByLabel('Tema', { exact: true }).fill('Vizinho barulhento');
  conf('sem divulgar nada, o pedido já segue', await p.getByRole('button', { name: 'Revisar e copiar' }).isEnabled());
  await p.getByRole('button', { name: /^Animação \+ produto/ }).click(); conf('combinação pede descrição', await p.getByRole('button', { name: 'Revisar e copiar' }).isDisabled());
  await foto('c-1-vazio', p.locator('[data-alvo=tema]'));
  await p.getByLabel('Descreva').fill('Fone sem fio que corta o barulho');
  const envia = p.locator('[data-alvo=refs] input[type=file]'); await envia.setInputFiles(IM('relogio.webp')); await envia.setInputFiles(IM('banco.webp'));
  await p.locator('#nota-0').fill('foto de cima'); await p.locator('#papel-1').selectOption('estilo'); await p.locator('#nota-1').fill('usar só a cor');
  await foto('c-2-refs', p.locator('[data-alvo=refs]')); await foto('c-3-tema', p.locator('[data-alvo=tema]'));
  await p.setViewportSize({ width: 390, height: 844 }); await foto('c-4-celular', p.locator('[data-alvo=refs]')); await p.setViewportSize({ width: 1366, height: 900 });
  await p.getByRole('button', { name: 'Revisar e copiar' }).click(); await foto('c-5-revisao'); await p.getByRole('button', { name: 'Copiar pedido' }).click(); await p.waitForTimeout(1200);
  const id = fs.readdirSync(RAIZ + '/videos')[0], v = `${RAIZ}/videos/${id}`, j = JSON.parse(fs.readFileSync(v + '/pedido.json', 'utf8')), t = await p.locator('textarea').last().inputValue().catch(() => ''); console.log(JSON.stringify({ promovido: j.promovido, anexos: j.anexos, combinacao: j.combinacao }), '\n' + t);
  conf('arquivos na pasta', fs.existsSync(v + '/anexos/ref-1.webp') && fs.existsSync(v + '/anexos/ref-2.webp')); conf('papel e nota', j.anexos[0].papel === 'produto' && j.anexos[1].nota === 'usar só a cor'); conf('foto do produto na combinação', j.combinacao.fotos.join() === 'anexos/ref-1.webp' && j.combinacao.produto === j.promovido.descricao); conf('aparência', j.promovido.aparencia === 'real'); conf('sem erro na página', !erros.length); if (erros.length) console.log(erros);
} catch (e) { console.log('FALHA', e.message); await foto('c-erro'); process.exitCode = 1; }
await b.close(); await s.fechar(); process.exit();
