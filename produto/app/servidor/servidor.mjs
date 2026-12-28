// Servidor local do Beemotion. Só aceita o próprio computador, com código de sessão, e só mexe na pasta do estúdio.
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { Erro, criarVideo, gravar, lerJson, lerVideo, limiteDoPainel, listarBiblioteca, listarVideos, pastaDe, resolver, revDe, telaDoVideo } from './pasta.mjs';
import { manter } from './laudo.mjs';
import { arquivoSessao, gravarEnv, gravarPrivado, lerEnv } from './config.mjs';
import * as voz from './voz.mjs';
import { montar } from './motor.mjs';
import * as proj from './projetos.mjs';
import * as refs from './referencias.mjs';
import { criarHistorico } from './historico.mjs';
import { criarEsperas } from './esperas.mjs';

const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', ico: 'image/x-icon', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', wasm: 'application/wasm', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', webm: 'audio/webm', mp4: 'video/mp4', mov: 'video/quicktime', md: 'text/plain; charset=utf-8', txt: 'text/plain; charset=utf-8' };
const tipo = (a) => TIPOS[path.extname(a).slice(1).toLowerCase()] || 'application/octet-stream';
// 'wasm-unsafe-eval' serve só ao codificador AAC de reserva. Nada é carregado de fora, exceto amostras de voz.
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self' data:; media-src 'self' blob: data: https://storage.googleapis.com https://*.elevenlabs.io; connect-src 'self' blob: data:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const igual = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(b).digest());
const LEITURA_BLOQUEADA = /(^|\/)(\.env|\.~)/;

export async function iniciar({ raiz, pastaApp, painel = path.join(pastaApp, 'painel'), versao = '0.0.0', porta = 4747, permissoes = () => ({ criar_editar: true, exportar: true }), aoAbrir, escolherPasta, aviso = () => {} }) {
  raiz = path.resolve(raiz);
  for (const d of ['videos', 'referencias']) await fsp.mkdir(path.join(raiz, d), { recursive: true });
  const sessao = randomBytes(24).toString('base64url'), ouvintes = new Set();
  const emitir = (tipoEvento, d) => { const t = JSON.stringify({ tipo: tipoEvento, ...d }); for (const r of ouvintes) r.write(`event: ${tipoEvento}\ndata: ${t}\n\n${tipoEvento === 'mudou' ? `data: ${t}\n\n` : ''}`); };

  const historico = criarHistorico(raiz, aviso); await historico.iniciar();

  const esperas = criarEsperas((video, espera) => emitir('espera', { video, espera }));

  // ---------- vigia da pasta ----------
  const espera = new Map();
  const mudou = (col, rel) => {
    const p = rel.split(path.sep), [id, ...resto] = p, chave = `${col}/${rel}`;
    if (!id || p.some((x) => x.startsWith('.'))) return;
    clearTimeout(espera.get(chave));
    espera.set(chave, setTimeout(async () => {
      espera.delete(chave); const s = await fsp.stat(path.join(raiz, col, rel)).catch(() => null);
      if (s?.isDirectory() && resto.length) return;
      const caminho = resto.join('/'), rev = s?.isFile() ? revDe(s) : null;
      if (col === 'referencias') return emitir('referencia', { id, caminho });
      emitir('mudou', { video: id, caminho, rev }); if (caminho) historico.viu(id, caminho, rev);
    }, 80));
  };
  const vigias = []; for (const col of ['videos', 'referencias']) try { vigias.push(vigiar(path.join(raiz, col), (n) => mudou(col, n), (e) => aviso('A vigia da pasta parou: ' + e.message))); } catch (e) { aviso('Sem vigia da pasta: ' + e.message); }

  // ---------- respostas ----------
  const cab = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'cache-control': 'no-store', 'cross-origin-resource-policy': 'same-origin' };
  const json = (res, d, http = 200) => { const b = JSON.stringify(d); res.writeHead(http, { ...cab, 'content-type': TIPOS.json, 'content-length': Buffer.byteLength(b) }); res.end(b); };
  const corpoJson = async (req, max = 5e6) => {
    const l = []; let n = 0; for await (const b of req) { if ((n += b.length) > max) throw new Erro(413, 'arquivo_grande', 'O pedido passa do tamanho permitido.'); l.push(b); }
    if (!n) return {}; try { return JSON.parse(Buffer.concat(l).toString('utf8')); } catch { throw new Erro(400, 'json_invalido', 'O pedido não é um JSON válido.'); }
  };
  async function enviarArquivo(req, res, arq, extra = {}) {
    const s = await fsp.stat(arq).catch(() => null); if (!s?.isFile()) throw new Erro(404, 'nao_encontrado', 'Arquivo não encontrado.');
    const etag = `"${revDe(s)}"`, h = { ...cab, 'cache-control': 'no-cache', 'content-type': tipo(arq), etag, 'accept-ranges': 'bytes', ...extra };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); return res.end(); }
    let de = 0, ate = s.size - 1, cod = 200; const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
    if (m && (m[1] || m[2])) {
      if (m[1]) { de = +m[1]; if (m[2]) ate = Math.min(ate, +m[2]); } else de = Math.max(0, s.size - +m[2]);
      if (de > ate) { res.writeHead(416, { ...h, 'content-range': `bytes */${s.size}` }); return res.end(); }
      cod = 206; h['content-range'] = `bytes ${de}-${ate}/${s.size}`;
    }
    h['content-length'] = s.size ? ate - de + 1 : 0; res.writeHead(cod, h);
    if (req.method === 'HEAD' || !s.size) return res.end();
    fs.createReadStream(arq, { start: de, end: ate }).on('error', () => res.destroy()).pipe(res);
  }

  // ---------- rotas ----------
  async function api(req, res, url) {
    const comId = (x, y) => (x === 'videos' && y !== 'zip') || x === 'referencias', m = req.method, p = url.pathname.split('/').slice(2).map((x) => { try { return decodeURIComponent(x); } catch { throw new Erro(400, 'caminho_invalido', 'Caminho inválido.'); } }), [a, b, c, ...resto] = p, rota = `${m} ${a}${b ? '/' + (comId(a, b) ? ':id' : b) : ''}${c ? '/' + c : ''}`;
    if (m !== 'GET' && m !== 'HEAD' && !/^(abrir|encerrar|pasta)$/.test(a) && !/abrir-pasta$/.test(rota)) { // licença vencida ainda abre e exporta o que estava pronto
      const lic = permissoes(), saida = rota === 'PUT videos/:id/arquivo' && resto[0] === 'saida';
      if (saida ? !lic.exportar : !lic.criar_editar) throw new Erro(403, 'licenca', 'A sua licença não permite isso agora. Veja a situação na sua conta.');
    }
    switch (rota) {
      case 'GET estado': {
        const claude = (await lerJson(path.join(raiz, '.beemotion', 'claude.json')).catch(() => null)) ?? {}, chave = !!lerEnv().ELEVENLABS_API_KEY, marcado = (x) => (['ok', 'falta'].includes(claude[x]) ? claude[x] : 'nao-verificado');
        return json(res, { versao, pasta: raiz, node: process.version, chaveVoz: chave, claude: { visto: claude.visto }, conexoes: { pasta: 'ok', claude: claude.visto ? 'ok' : 'nao-verificado', chrome: marcado('chrome'), chatgpt: marcado('chatgpt'), voz: chave ? 'ok' : 'falta' }, painelAberto: ouvintes.size > 0 });
      }
      case 'GET videos': return json(res, await listarVideos(raiz));
      case 'POST videos': return json(res, await criarVideo(raiz, await corpoJson(req)), 201);
      case 'GET videos/:id': return json(res, { ...(await lerVideo(raiz, b)), espera: esperas.ver(b) });
      case 'GET videos/:id/espera': {
        await lerVideo(raiz, b); res.writeHead(200, { ...cab, 'content-type': 'text/plain; charset=utf-8' }); return esperas.entrar(b, res, url.searchParams.get('ate') ?? undefined);
      }
      case 'POST videos/:id/espera': {
        const { estado } = await corpoJson(req); if (!['entregue', 'venceu'].includes(estado)) throw new Erro(400, 'uso', 'Estado: entregue ou venceu.');
        await lerVideo(raiz, b); esperas.terminar(b, estado); return json(res, { ok: true });
      }
      case 'PATCH videos/:id': return json(res, await proj.renomearVideo(raiz, b, (await corpoJson(req)).titulo));
      case 'DELETE videos/:id': return json(res, await proj.paraLixeira(raiz, b));
      case 'POST videos/:id/duplicar': return json(res, await proj.duplicarVideo(raiz, b), 201);
      case 'POST videos/zip': return json(res, await proj.importarZip(raiz, req), 201);
      case 'GET videos/:id/zip': {
        const z = await proj.zipDoVideo(raiz, b); res.writeHead(200, { ...cab, 'content-type': 'application/zip', 'content-disposition': `attachment; filename="${b}.zip"` }); z.on('error', () => res.destroy()).pipe(res); return;
      }
      case 'POST videos/:id/status': { const { etapa, rotulo, estado, alvo, feito, total } = await corpoJson(req); return json(res, await historico.status(b, { etapa, rotulo, ...(estado && { estado }), ...(alvo && { alvo }), ...(feito !== undefined && { feito }), ...(total !== undefined && { total }) })); }
      case 'GET lixeira': return json(res, await proj.listarLixeira(raiz));
      case 'POST lixeira/restaurar': { const x = await corpoJson(req); return json(res, await proj.restaurar(raiz, x.item, x.colecao)); }
      case 'POST pasta': {
        if (!escolherPasta) throw new Erro(501, 'so_no_aplicativo', 'Nesta versão, a pasta do estúdio é a pasta em que você descompactou o Beemotion. A escolha de pasta existe no aplicativo instalado.');
        const nova = await escolherPasta(); return json(res, nova ? { pasta: nova } : { cancelado: true });
      }
      case 'GET videos/:id/arquivo': case 'HEAD videos/:id/arquivo': {
        const cam = resto.join('/'); if (LEITURA_BLOQUEADA.test(cam)) throw new Erro(403, 'caminho_nao_permitido', 'Arquivo não permitido.');
        return enviarArquivo(req, res, await resolver(raiz, b, cam), { 'content-security-policy': "default-src 'none'; sandbox" });
      }
      case 'PUT videos/:id/arquivo': {
        const cam = resto.join('/'), max = limiteDoPainel(cam), arq = await resolver(raiz, b, cam), se = req.headers['if-match'];
        await fsp.access(pastaDe(raiz, b)).catch(() => { throw new Erro(404, 'video_inexistente', `O vídeo ${b} não existe.`); });
        if (se) { const s = await fsp.stat(arq).catch(() => null); if (!s || se.replace(/^W\//, '').replaceAll('"', '') !== revDe(s)) throw new Erro(412, 'mudou_no_disco', 'O arquivo mudou no disco depois que o painel o leu.'); }
        historico.painelGravou(b, cam); const grava = async () => {
          const r = cam.endsWith('.json') ? await gravar(arq, JSON.stringify(await corpoJson(req, max), null, 2) + '\n') : await gravar(arq, req, max);
          const irmaos = /^imagens\//.test(cam) ? ['.png', '.jpg', '.jpeg', '.webp'] : /^marca\//.test(cam) ? ['.png', '.svg', '.webp'] : /^audio\/trilha\./.test(cam) ? ['.mp3', '.m4a', '.wav'] : []; for (const e of irmaos) { const outro = arq.replace(/\.\w+$/, e); if (outro !== arq) await fsp.rm(outro, { force: true }); } // uma imagem por cena, um logo e uma trilha por vídeo
          return r;
        }, rev = await (cam.startsWith('imagens/') ? manter(raiz, b, grava) : grava());
        return json(res, { rev });
      }
      case 'POST videos/:id/voz': {
        if (resto[0] === 'estimar') return json(res, await voz.estimar(raiz, b, (await corpoJson(req)).cenas));
        const x = await corpoJson(req); let andamento = historico.status(b, { etapa: 'voz', rotulo: 'Gerando a voz', alvo: 'voz' });
        try {
          const r = await voz.gerarVoz(raiz, b, x.cenas, { refazer: x.refazer === true, aviso: (feito, total, cena) => { emitir('voz', { video: b, feito, total, cena }); andamento = historico.status(b, { etapa: 'voz', rotulo: 'Gerando a voz', alvo: `${cena}.voz`, feito, total }); } });
          await andamento; await historico.status(b, { etapa: 'voz', rotulo: 'Voz pronta', alvo: 'voz', estado: 'concluida' }); return json(res, r);
        } catch (e) { await andamento.catch(() => {}); await historico.status(b, { etapa: 'voz', rotulo: e.message, alvo: 'voz', estado: 'erro' }).catch(() => {}); throw e; }
      }
      case 'POST videos/:id/gravacao': { const x = await corpoJson(req); return json(res, await voz.registrarGravacao(raiz, b, x.cena, x.arquivo)); }
      case 'POST videos/:id/montar': return json(res, await montar(pastaApp, raiz, b, (await corpoJson(req)).refazer === true));
      case 'POST videos/:id/abrir-pasta': {
        const x = await corpoJson(req), arq = x.caminho ? await resolver(raiz, b, x.caminho) : path.dirname(await resolver(raiz, b, 'pedido.json')), s = await fsp.stat(arq).catch(() => null);
        if (!s) throw new Erro(404, 'nao_encontrado', 'Pasta não encontrada.'); abrirPasta(arq, s.isDirectory()); return json(res, { ok: true });
      }
      case 'GET voz': return json(res, await voz.situacao());
      case 'GET voz/vozes': return json(res, { vozes: await voz.vozes() });
      case 'POST voz/salvas': { const x = await corpoJson(req); return json(res, { salvas: await voz.salvarVoz(x.id, x.nome, x.salva !== false) }); }
      case 'POST voz/chave': case 'PUT voz/chave': {
        const chave = String((await corpoJson(req)).chave ?? '').trim(); if (!/^[\w-]{16,200}$/.test(chave)) throw new Erro(400, 'chave_invalida', 'Isto não parece uma chave do ElevenLabs.');
        await voz.conferirChave(chave); await gravarEnv({ ELEVENLABS_API_KEY: chave }); return json(res, { configurada: true });
      }
      case 'DELETE voz/chave': await gravarEnv({ ELEVENLABS_API_KEY: null }); return json(res, { configurada: false });
      case 'POST voz/conferir': return json(res, await voz.conferirVozes((await corpoJson(req)).vozes));
      case 'GET estilos': case 'GET mascotes': return json(res, await listarBiblioteca(raiz, a));
      case 'GET referencias': return json(res, await refs.listarReferencias(raiz));
      case 'POST referencias': return json(res, await refs.enviarReferencia(raiz, url.searchParams.get('nome') ?? '', req), 201);
      case 'GET referencias/:id': return json(res, await refs.lerReferencia(raiz, b));
      case 'PATCH referencias/:id': return json(res, await refs.renomearReferencia(raiz, b, (await corpoJson(req)).nome));
      case 'DELETE referencias/:id': return json(res, await proj.paraLixeira(raiz, b, 'referencias'));
      case 'GET referencias/:id/arquivo': case 'HEAD referencias/:id/arquivo': {
        const cam = resto.join('/'); if (LEITURA_BLOQUEADA.test(cam)) throw new Erro(403, 'caminho_nao_permitido', 'Arquivo não permitido.');
        return enviarArquivo(req, res, await resolver(raiz, b, cam, 'referencias'), { 'content-security-policy': "default-src 'none'; sandbox" });
      }
      case 'PUT referencias/:id/arquivo': { // só o medidor, que roda na página do estúdio
        const cam = resto.join('/'), r = refs.DA_MEDICAO.find((x) => x.re.test(cam)); if (!r) throw new Erro(403, 'caminho_nao_permitido', `O painel não pode gravar ${cam}.`);
        await refs.lerReferencia(raiz, b); const arq = await resolver(raiz, b, cam, 'referencias'); return json(res, { rev: cam.endsWith('.json') ? await gravar(arq, JSON.stringify(await corpoJson(req, r.max), null, 2) + '\n') : await gravar(arq, req, r.max) });
      }
      case 'POST abrir': {
        const { video } = await corpoJson(req); if (video) await lerVideo(raiz, video);
        const havia = ouvintes.size > 0; emitir('abrir', { video: video ?? null }); await aoAbrir?.(video ?? null); return json(res, { painelAberto: havia });
      }
      case 'POST encerrar': json(res, { ok: true }); setTimeout(() => fechar().then(() => process.env.BEEMOTION_SERVIDOR_AVULSO && process.exit(0)), 50); return;
      case 'GET eventos': {
        res.writeHead(200, { ...cab, 'content-type': 'text/event-stream; charset=utf-8', connection: 'keep-alive' }); res.write('retry: 1500\n: ligado\n\n'); ouvintes.add(res);
        const pulso = setInterval(() => res.write(': pulso\n\n'), 20000); req.on('close', () => { clearInterval(pulso); ouvintes.delete(res); }); return;
      }
      default: throw new Erro(404, 'rota_inexistente', 'Chamada desconhecida.');
    }
  }

  async function estatico(req, res, url) {
    if (!['GET', 'HEAD'].includes(req.method)) throw new Erro(405, 'metodo', 'Método não permitido.');
    let rel; try { rel = decodeURIComponent(url.pathname); } catch { throw new Erro(400, 'caminho_invalido', 'Caminho inválido.'); }
    if (rel === '/' || rel === '/index.html') {
      if (!igual(url.searchParams.get('s') ?? '', sessao)) { res.writeHead(403, { ...cab, 'content-type': TIPOS.html, 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'" }); return res.end('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Beemotion</title><body style="font:16px system-ui;max-width:34em;margin:15vh auto;padding:0 1em"><h1>Abra pelo atalho do Beemotion</h1><p>Este endereço venceu ou foi aberto sem o código de sessão. Feche esta aba e abra o Beemotion pelo atalho, ou peça ao Claude: “abra o estúdio”.</p>'); }
      let h; try { h = await fsp.readFile(path.join(painel, 'index.html'), 'utf8'); } catch { throw new Erro(503, 'painel_ausente', 'O painel não está neste pacote do Beemotion.'); }
      const meta = `<meta name="sessao" content="${sessao}">`; h = /<meta name="sessao"[^>]*>/.test(h) ? h.replace(/<meta name="sessao"[^>]*>/, meta) : h.replace(/<head[^>]*>/, (x) => x + meta);
      h = h.replace('</head>', '<script type="module" src="/medidor.js"></script></head>');
      res.writeHead(200, { ...cab, 'content-type': TIPOS.html, 'content-security-policy': CSP }); return res.end(h);
    }
    if (rel === '/medidor.js' || rel === '/medir.js') return enviarArquivo(req, res, path.join(pastaApp, rel.slice(1)), { 'content-security-policy': CSP });
    const arq = path.resolve(painel, '.' + path.posix.normalize(rel)); if (!arq.startsWith(path.resolve(painel) + path.sep) || rel.includes('\\')) throw new Erro(404, 'nao_encontrado', 'Arquivo não encontrado.');
    return enviarArquivo(req, res, arq, { 'content-security-policy': CSP });
  }

  const servidor = http.createServer(async (req, res) => {
    try {
      const { port } = servidor.address(), hosts = [`127.0.0.1:${port}`, `localhost:${port}`];
      if (!hosts.includes(req.headers.host)) throw new Erro(403, 'host', 'Endereço não permitido.'); // barra DNS rebinding
      if (req.headers.origin && !hosts.some((h) => req.headers.origin === 'http://' + h)) throw new Erro(403, 'origem', 'Origem não permitida.');
      if (req.headers['sec-fetch-site'] === 'cross-site' && req.url.startsWith('/api/')) throw new Erro(403, 'origem', 'Origem não permitida.');
      const url = new URL(req.url, 'http://127.0.0.1');
      if (!url.pathname.startsWith('/api/')) return await estatico(req, res, url);
      const s = req.headers['x-sessao'] || req.headers['x-beemotion-sessao'] || (['GET', 'HEAD'].includes(req.method) ? url.searchParams.get('s') : '');
      if (!s || !igual(s, sessao)) throw new Erro(401, 'sessao', 'A sessão venceu. Abra o Beemotion de novo pelo atalho.');
      await api(req, res, url);
    } catch (e) {
      if (!(e instanceof Erro)) aviso(e.stack ?? String(e));
      if (res.headersSent) return res.destroy();
      const cheio = e.code === 'ENOSPC';
      json(res, { erro: e instanceof Erro ? e.message : cheio ? 'O disco está cheio.' : 'Erro interno do servidor local.', codigo: e.codigo ?? (cheio ? 'disco_cheio' : 'interno') }, e.http ?? 500);
      if (!req.complete) req.resume();
    }
  });
  servidor.requestTimeout = 0; // MP4 grande pode levar minutos em disco lento
  const ouvir = (p) => new Promise((ok, ruim) => { servidor.once('error', ruim); servidor.listen({ port: p, host: '127.0.0.1', exclusive: true }, () => { servidor.off('error', ruim); ok(); }); });
  for (const p of porta ? [...Array(10).keys()].map((i) => porta + i).concat(0) : [0]) try { await ouvir(p); break; } catch (e) { if (!['EADDRINUSE', 'EACCES'].includes(e.code) || p === 0) throw e; }
  const { port } = servidor.address(), url = `http://127.0.0.1:${port}/?s=${sessao}`, arqSessao = arquivoSessao(raiz);
  await gravarPrivado(arqSessao, JSON.stringify({ porta: port, sessao, pid: process.pid, raiz }));
  let fechado; const fechar = () => (fechado ??= (async () => {
    for (const v of vigias) v.close(); esperas.fechar(); for (const t of espera.values()) clearTimeout(t); for (const r of ouvintes) r.end();
    if ((await lerJson(arqSessao).catch(() => null))?.sessao === sessao) await fsp.rm(arqSessao, { force: true });
    servidor.closeAllConnections(); await new Promise((r) => servidor.close(r));
  })());
  return { porta: port, sessao, url, raiz, emitir, fechar, urlDo: async (video) => url + (await telaDoVideo(raiz, video).catch(() => '')) };
}

/** Vigia recursiva. No Linux, a do Node perde o arquivo depois da primeira troca atômica, então lá se vigia pasta por pasta. */
function vigiar(base, avisar, falhou) {
  if (process.platform !== 'linux') return fs.watch(base, { recursive: true }, (_, n) => n && avisar(String(n))).on('error', falhou);
  const abertas = new Map();
  const entrar = (rel, nova) => {
    const dir = path.join(base, rel); if (abertas.has(rel)) return;
    try {
      abertas.set(rel, fs.watch(dir, (_, n) => { if (!n) return; const r = path.join(rel, String(n)); avisar(r); try { if (fs.statSync(path.join(base, r)).isDirectory()) entrar(r, true); } catch { abertas.get(r)?.close(); abertas.delete(r); } }).on('error', () => abertas.delete(rel)));
      for (const d of fs.readdirSync(dir, { withFileTypes: true })) { const r = path.join(rel, d.name); if (d.isDirectory()) entrar(r, nova); else if (nova) avisar(r); }
    } catch (e) { if (!rel) throw e; }
  };
  entrar('', false); return { close: () => { for (const v of abertas.values()) v.close(); abertas.clear(); } };
}

function abrirPasta(arq, pasta) {
  const [cmd, args] = process.platform === 'win32' ? ['explorer.exe', pasta ? [arq] : [`/select,${arq}`]] : process.platform === 'darwin' ? ['open', pasta ? [arq] : ['-R', arq]] : ['xdg-open', [pasta ? arq : path.dirname(arq)]];
  spawn(cmd, args, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref();
}

/** Procura um servidor já aberto para a mesma pasta. */
export async function localizar(raiz) {
  const d = await lerJson(arquivoSessao(raiz)).catch(() => null); if (!d) return null;
  const chamar = async (metodo, rota, corpo) => {
    const r = await fetch(`http://127.0.0.1:${d.porta}/api/${rota}`, { method: metodo, headers: { 'x-sessao': d.sessao, ...(corpo && { 'content-type': 'application/json' }) }, body: corpo && JSON.stringify(corpo) }), j = await r.json();
    if (!r.ok) throw new Erro(r.status, j.codigo, j.erro); return j;
  };
  try { const e = await chamar('GET', 'estado'); return { ...d, versao: e.versao, estado: e, chamar, url: `http://127.0.0.1:${d.porta}/?s=${d.sessao}` }; } catch { return null; }
}
