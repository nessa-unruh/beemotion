// Ferramenta de linha de comando do Beemotion. O atalho e o Claude usam este mesmo arquivo.
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { iniciar, localizar } from '../servidor/servidor.mjs';
import { Erro, criarVideo, decisaoDoRoteiro, gravarJson, lerJson, lerVideo, listarVideos, resolver, gravar, telaDoVideo } from '../servidor/pasta.mjs';
import * as voz from '../servidor/voz.mjs';
import { montar, nucleo } from '../servidor/motor.mjs';
import { conferir, conferirLeitura, conferirParecer } from './formatos.mjs';
import { impressao, LIMITE_DE_RODADAS, registrar } from '../servidor/laudo.mjs';
import { gravarStatus } from '../servidor/historico.mjs';
import { gravarFicha, lerReferencia, listarReferencias } from '../servidor/referencias.mjs';

const VERSAO = typeof __VERSAO__ === 'string' ? __VERSAO__ : '0.0.0-dev';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const APP = process.env.BEEMOTION_APP || AQUI, RAIZ = path.resolve(process.env.BEEMOTION_RAIZ || process.cwd());
const AJUDA = `Beemotion ${VERSAO}

  abrir [video]                       abre o estúdio, já no vídeo indicado
  estado                              mostra pasta, painel, voz e motor
  videos                              lista os vídeos
  novo "titulo"                       cria a pasta de um vídeo
  conferir <video>                    confere os arquivos e diz o que falta
  esperar <video>                     espera a pessoa aprovar o roteiro ou pedir mudanças no painel
                                      [--minutos N] limite da espera, padrão 115
  status <video> --etapa E --rotulo "R" [--estado em_andamento|concluida|erro] [--alvo A] [--feito N --total N]
  imagem <video> <nome> [arquivo]     guarda uma imagem de imagens.json: c1, c1-fundo, ator-<id>, ator-<id>-<pose>,
                                      produto-<parte> ou <cena>-<item>.
                                      Sem arquivo, usa o download mais recente
                                      [--desde MINUTOS] idade máxima do download, padrão 5
  voz <video> [cenas...]              gera a voz das falas novas ou alteradas  [--estimar] [--refazer]
  vozes [busca]                       vozes da conta no ElevenLabs. As que a pessoa salvou vêm primeiro
  gravacao <video> <cena> <arquivo>   usa uma gravação da pessoa
  montar <video> [--refazer]          cria video.json a partir do roteiro, das imagens e da voz
  modelo <video> <cena> <modelo>      aplica um modelo de cena. Sem modelo, lista os que existem
  quadros <video> [segundos...]       pede quadros ao estúdio aberto e espera ficarem prontos.
                                      Sem segundos, em vídeo de cenas, traz o vídeo inteiro em folhas
                                      [--trecho 3.2-4.1] [--por-segundo 12] quadros seguidos, em folha
                                      [--recorte x,y,largura] amplia uma parte do quadro
  revisar <video>                     prepara a revisão: quadros seguidos do vídeo, trocas, cenas de perto e imagens.
                                      Da segunda vez em diante, só o que mudou  [--tudo]
  parecer <video>                     registra revisao/parecer.json. Só o agente revisor usa
  som <video> <nome> "descrição"      gera um efeito no ElevenLabs  [--segundos N] [--repete]
  musica <video> "descrição"          gera a trilha no ElevenLabs   [--segundos N], padrão: o tamanho do vídeo
  referencias                         lista a biblioteca de referências
  referencia <id>                     espera a leitura do arquivo e mostra medidas e folhas com o vídeo todo
  trecho <id> <de> <ate>              quadros seguidos de um trecho da referência  [--por-segundo 12]
  leitura <id>                        confere referencias/<id>/leitura.json
  ficha <id> --descricao "D" --estilo E [--nome "N"] [--regras "a | b | c"]
                                      transforma a referência em estilo salvo
  conexao <chrome|chatgpt> <ok|falta> registra o que foi conferido
  encerrar                            fecha o servidor local`;

const args = [], op = {};
for (let i = 3; i < process.argv.length; i++) { const x = process.argv[i]; if (!x.startsWith('--')) { args.push(x); continue; } const [k, v] = x.slice(2).split(/=(.*)/s), prox = process.argv[i + 1]; op[k] = v ?? (['estimar', 'refazer', 'repete', 'tudo', 'sem-navegador'].includes(k) || prox === undefined || prox.startsWith('--') ? true : process.argv[++i]); }
const dizer = (x) => console.log(typeof x === 'string' ? x : JSON.stringify(x, null, 1).replace(/\[[^\[\]{}]*\]/g, (l) => (l.length < 4000 ? l.replace(/\s*\n\s*/g, ' ') : l)));
const precisa = (n, uso) => { if (args.length < n) throw new Erro(400, 'uso', 'Uso: ' + uso); };
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function marcarClaude(extra = {}) { // o Claude Code define CLAUDECODE nos comandos que executa
  if (!process.env.CLAUDECODE && !Object.keys(extra).length) return;
  const a = path.join(RAIZ, '.beemotion', 'claude.json'); await gravarJson(a, { ...(await lerJson(a).catch(() => ({}))), ...(process.env.CLAUDECODE && { visto: new Date().toISOString() }), ...extra });
}
async function status(id, d) { // com o estúdio aberto, só ele grava o andamento: evita duas gravações ao mesmo tempo
  const s = await localizar(RAIZ); return s ? s.chamar('POST', `videos/${id}/status`, d) : gravarStatus(RAIZ, id, d);
}

function navegador() {
  if (process.platform !== 'win32') return null;
  const b = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean);
  return ['Google\\Chrome\\Application\\chrome.exe', 'Microsoft\\Edge\\Application\\msedge.exe'].flatMap((x) => b.map((y) => path.join(y, x))).find((x) => fs.existsSync(x)) ?? null;
}
function abrirNavegador(url) {
  if (op['sem-navegador'] || process.env.BEEMOTION_SEM_NAVEGADOR) return;
  const exe = navegador(), [c, a] = exe ? [exe, [url]] : process.platform === 'win32' ? ['rundll32.exe', ['url.dll,FileProtocolHandler', url]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
  spawn(c, a, { detached: true, stdio: 'ignore' }).on('error', () => dizer('Abra este endereço no Chrome: ' + url)).unref();
}

async function abrir(video) {
  if (video) await lerVideo(RAIZ, video);
  let s = await localizar(RAIZ);
  if (s && s.versao !== VERSAO && !process.env.BEEMOTION_EXE) { await s.chamar('POST', 'encerrar', {}).catch(() => {}); await dormir(400); s = null; } // atualizou com o servidor antigo ligado
  if (!s) {
    const exe = process.env.BEEMOTION_EXE;
    if (exe) { const env = { ...process.env }; delete env.ELECTRON_RUN_AS_NODE; spawn(exe, video ? ['--video=' + video] : [], { detached: true, stdio: 'ignore', env }).unref(); }
    else {
      fs.mkdirSync(path.join(RAIZ, '.beemotion'), { recursive: true }); const saida = fs.openSync(path.join(RAIZ, '.beemotion', 'partida.log'), 'w'); // se não abrir, o motivo fica aqui
      spawn(process.execPath, [fileURLToPath(import.meta.url), 'servir'], { detached: true, windowsHide: true, stdio: ['ignore', saida, saida], cwd: RAIZ, env: { ...process.env, BEEMOTION_RAIZ: RAIZ, BEEMOTION_APP: APP } }).unref();
    }
    for (let i = 0; i < 100 && !s; i++) { await dormir(150); s = await localizar(RAIZ); }
    if (!s) throw new Erro(500, 'nao_abriu', 'O estúdio não abriu em 15 segundos. O motivo pode estar em .beemotion/partida.log.');
    if (!exe) abrirNavegador(s.url + (await telaDoVideo(RAIZ, video)));
  } else { const r = await s.chamar('POST', 'abrir', { video }); if (!r.painelAberto && !process.env.BEEMOTION_EXE) abrirNavegador(s.url + (await telaDoVideo(RAIZ, video))); }
  dizer(`Estúdio aberto${video ? ' em ' + video : ''}.`);
}

async function servir() {
  process.env.BEEMOTION_SERVIDOR_AVULSO = '1'; // sem painel aberto por 30 minutos, encerra sozinho
  if (await localizar(RAIZ)) return dizer('O servidor já está aberto.');
  const registro = path.join(RAIZ, '.beemotion', 'servidor.log'); fs.mkdirSync(path.dirname(registro), { recursive: true });
  try { if (fs.statSync(registro).size > 1e6) fs.rmSync(registro); } catch {}
  const s = await iniciar({ raiz: RAIZ, pastaApp: APP, versao: VERSAO, porta: +(process.env.BEEMOTION_PORTA ?? 4747), aviso: (x) => fs.appendFileSync(registro, `${new Date().toISOString()} ${x}\n`) });
  let parado = 0; setInterval(async () => { const e = await (await fetch(`http://127.0.0.1:${s.porta}/api/estado`, { headers: { 'x-sessao': s.sessao } })).json().catch(() => ({})); parado = e.painelAberto ? 0 : parado + 1; if (parado >= 30) { await s.fechar(); process.exit(0); } }, 60000).unref();
  for (const x of ['SIGINT', 'SIGTERM']) process.on(x, () => s.fechar().then(() => process.exit(0)));
  dizer(`Servidor em 127.0.0.1:${s.porta}`);
}

const MAGIA = [['png', (b) => b.readUInt32BE(0) === 0x89504e47], ['jpg', (b) => b.readUInt16BE(0) === 0xffd8], ['webp', (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP']];
async function medidas(b, t) {
  if (t === 'png') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (t === 'jpg') { for (let i = 2; i < b.length - 9; ) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += m === 0xff ? 1 : 2 + b.readUInt16BE(i + 2); } }
  if (t === 'webp') { const f = b.toString('latin1', 12, 16); if (f === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (f === 'VP8 ') return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]; if (f === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 16383) + 1, ((n >>> 14) & 16383) + 1]; } }
  return [0, 0];
}
async function downloadRecente(minutos) {
  const pasta = process.env.BEEMOTION_DOWNLOADS || path.join(os.homedir(), 'Downloads');
  for (let i = 0; i < 40; i++) {
    const nomes = await fsp.readdir(pasta).catch(() => { throw new Erro(404, 'sem_downloads', `Não achei a pasta ${pasta}. Informe o arquivo da imagem.`); });
    const l = (await Promise.all(nomes.filter((n) => /\.(png|jpe?g|webp|crdownload)$/i.test(n)).map(async (n) => ({ n, m: (await fsp.stat(path.join(pasta, n)).catch(() => ({ mtimeMs: 0 }))).mtimeMs })))).filter((x) => Date.now() - x.m < minutos * 60000).sort((a, b) => b.m - a.m);
    if (l[0] && !l[0].n.endsWith('.crdownload')) return path.join(pasta, l[0].n);
    if (!l.length) throw new Erro(404, 'sem_download_recente', `Nenhuma imagem chegou em ${pasta} nos últimos ${minutos} minutos.`);
    await dormir(500); // ainda baixando
  }
  throw new Erro(408, 'download_incompleto', 'O download não terminou em 20 segundos.');
}
async function imagem(id, cena, origem) {
  const v = await lerVideo(RAIZ, id); if (!/^[a-z][a-z0-9-]{0,60}$/.test(cena)) throw new Erro(400, 'cena_invalida', 'Nome de imagem inválido.');
  const arq = origem ? path.resolve(origem) : await downloadRecente(+(op.desde ?? 5)), b = await fsp.readFile(arq).catch(() => { throw new Erro(404, 'nao_encontrado', `Não achei ${arq}.`); });
  const t = b.length > 32 && MAGIA.find(([, f]) => f(b))?.[0]; if (!t) throw new Erro(422, 'imagem_invalida', `${path.basename(arq)} não é PNG, JPG ou WebP.`);
  const [w, h] = await medidas(b, t), rel = `imagens/${cena}.${t}`; await gravar(await resolver(RAIZ, id, rel), b);
  for (const e of ['png', 'jpg', 'jpeg', 'webp']) if (e !== t) await fsp.rm(await resolver(RAIZ, id, `imagens/${cena}.${e}`), { force: true });
  const item = v.imagensJson?.itens?.find((i) => i.cena === cena); if (item) { item.arquivo = rel; delete item.refazer; await gravarJson(await resolver(RAIZ, id, 'imagens.json'), v.imagensJson); }
  if (v.video) { // a extensão pode ter mudado: troca na cena e nos itens livres que usam a mesma imagem
    let mudou = false; for (const c of v.video.cenas ?? []) for (const o of [c.imagem, ...(c.itens ?? [])]) if (o?.arquivo && o.arquivo !== rel && (o.arquivo.replace(/\.\w+$/, '') === `imagens/${cena}` || (o === c.imagem && c.id === cena))) { o.arquivo = rel; mudou = true; }
    const mesma = (a) => typeof a === 'string' && a !== rel && a.replace(/\.\w+$/, '') === `imagens/${cena}`; // personagem, pose, parte do produto e cenário
    for (const o of [...(v.video.personagens ?? []).flatMap((p) => [p, ...(p.poses ?? [])]), ...(v.video.produto?.camadas ?? [])]) if (mesma(o.arquivo)) { o.arquivo = rel; mudou = true; } for (const c of v.video.cenas ?? []) if (mesma(c.cenario)) { c.cenario = rel; mudou = true; }
    if (mudou) await gravarJson(await resolver(RAIZ, id, 'video.json'), v.video);
  }
  dizer({ gravada: rel, origem: arq, largura: w, altura: h, ...(Math.min(w, h) < 800 && { aviso: 'Imagem pequena para o tamanho do vídeo.' }) });
}

/** Lê junto o que só interessa a vídeo de cenas: código, sons, erro do último desenho e leitura das referências. */
async function lerTudo(id) {
  const v = await lerVideo(RAIZ, id), cam = (a) => resolver(RAIZ, id, a), cod = await cam('cenas.js'); v.codigoCenas = await fsp.readFile(cod, 'utf8').catch(() => null); v.sons = (await fsp.readdir(await cam('audio')).catch(() => [])).map((n) => 'audio/' + n);
  v.amostra = await lerJson(await cam('amostra.json')).catch((x) => (x?.code === 'ENOENT' || x?.status === 404 ? null : {}));
  const err = await cam('revisao/erro.json'), [q, c] = await Promise.all([err, cod].map((a) => fsp.stat(a).then((s) => s.mtimeMs, () => 0))); if (q > c) { const d = await lerJson(err).catch(() => null); if (d?.erro) v.erroCenas = d; }
  v.leituras = {}; for (const r of v.pedido?.referencias ?? []) { const f = await lerReferencia(RAIZ, r.id).catch(() => null); if (!f || f.tipo !== 'video') { v.leituras[r.id] = []; continue; } if (f.leitura) v.leituras[r.id] = conferirLeitura(f.leitura, f.medidas); } return v;
}
/** Espera a decisão da pessoa no painel. A conexão com o servidor mostra a ela que o Claude está aqui; a decisão vem do arquivo, então a espera sobrevive se o Beemotion for fechado e aberto. */
async function esperar(id) {
  const minutos = op.minutos ? numero(op.minutos) : 115, fim = Date.now() + minutos * 60000; if (!(minutos > 0)) throw new Erro(400, 'uso', 'Uso: esperar <video> [--minutos 115]');
  if (!(await lerVideo(RAIZ, id)).roteiro) throw new Erro(409, 'sem_roteiro', 'Escreva o roteiro antes de esperar a aprovação.');
  let ligada = false, trocada = false, tentar = 0; const corte = new AbortController();
  const ligar = async () => {
    ligada = true; const s = await localizar(RAIZ); if (!s) return;
    const r = await fetch(`http://127.0.0.1:${s.porta}/api/videos/${id}/espera?ate=${encodeURIComponent(new Date(fim).toISOString())}`, { headers: { 'x-sessao': s.sessao }, signal: corte.signal }), le = r.body.pipeThrough(new TextDecoderStream()).getReader();
    for (let x; !(x = await le.read()).done; ) if (x.value.includes('substituida')) trocada = true;
  };
  const avisar = async (estado) => { const s = await localizar(RAIZ); await s?.chamar('POST', `videos/${id}/espera`, { estado }).catch(() => {}); corte.abort(); };
  while (Date.now() < fim) {
    const d = decisaoDoRoteiro(await lerVideo(RAIZ, id));
    if (d) {
      await avisar('entregue');
      return dizer(d.tipo === 'aprovado' ? { decisao: 'aprovado', revisao: d.versao, proximo: 'Siga a etapa aprovado da skill estudio agora.' } : { decisao: 'mudancas', revisao: d.versao, pedido: d.texto, proximo: 'Siga a etapa mudancas da skill estudio agora e espere de novo.' });
    }
    if (trocada) return dizer({ decisao: null, motivo: 'Outra conversa assumiu a espera deste vídeo. Pare aqui, sem continuar o vídeo.' });
    if (!ligada && Date.now() >= tentar) { tentar = Date.now() + 3000; ligar().catch(() => {}).finally(() => { ligada = false; }); }
    await dormir(700);
  }
  await avisar('venceu'); dizer({ decisao: null, motivo: 'O tempo de espera acabou. O painel já avisou a pessoa. Pare aqui: quando ela escrever continuar, rode conferir.' });
}
const numero = (x) => +String(x).replace(',', '.');
async function quadros(id, tempos) {
  const v = await lerVideo(RAIZ, id), cenas = v.video?.motor === 'cenas'; let folha = false;
  if (cenas && !tempos.length) { folha = true; const n = await nucleo(APP), tl = n.tempoCenas(n.ajustarCenas(v.video, v.ajustes)), [de, ate] = typeof op.trecho === 'string' ? op.trecho.split('-').map(numero) : [0, tl.total], ps = op['por-segundo'] ? numero(op['por-segundo']) : op.trecho ? 12 : Math.min(2, 96 / tl.total); if (!(ate > de) || !(ps > 0)) throw new Erro(400, 'uso', 'Uso: --trecho 3.2-4.1 --por-segundo 12'); for (let i = 0, t = de + (op.trecho ? 0 : 0.5 / ps); t < Math.min(ate, tl.total) && i < 96; i++, t = de + (i + (op.trecho ? 0 : 0.5)) / ps) tempos.push(+t.toFixed(3)); } if (!v.video) throw new Erro(409, 'sem_receita', 'Monte o vídeo antes: montar ' + id);
  const s = await localizar(RAIZ); if (!s?.estado.painelAberto) throw new Erro(409, 'estudio_fechado', `Abra o estúdio antes: abrir ${id}`);
  if (!tempos.length) { let t = 0; const n = await nucleo(APP).catch(() => null), it = n?.linhaDoTempo?.(v.video)?.itens; v.video.cenas.forEach((c, i) => { const de = it?.[i]?.inicio ?? t; tempos.push(+(de + c.duracao * 0.72).toFixed(2)); t += c.duracao; }); tempos.unshift(0.3); }
  if (tempos.some((x) => !(x >= 0))) throw new Erro(400, 'uso', 'Os tempos são em segundos, com ponto: 0.3 2.1'); if (tempos.length > (folha ? 96 : 60)) throw new Erro(400, 'uso', 'Peça no máximo 60 quadros por vez.');
  const recorte = typeof op.recorte === 'string' ? op.recorte.split(',').map(Number) : null; if (recorte && (folha || recorte.length !== 3 || recorte.some((x) => !(x >= 0)) || recorte[2] < 60)) throw new Erro(400, 'uso', 'Uso: quadros <video> 3.2 --recorte x,y,largura, em pixels do quadro');
  const pasta = path.dirname(await resolver(RAIZ, id, 'revisao/pedido.json')); await fsp.mkdir(pasta, { recursive: true });
  for (const n of await fsp.readdir(pasta)) if (/^\d+\.jpg$|^erro\.json$/.test(n)) await fsp.rm(path.join(pasta, n));
  await s.chamar('POST', 'abrir', { video: id }); await dormir(700);
  await gravarJson(path.join(pasta, 'pedido.json'), { tempos, folha, ...(recorte && { recorte }), em: new Date().toISOString() });
  const saem = folha ? Array.from({ length: Math.ceil(tempos.length / 24) }) : tempos, falta = () => saem.map((_, i) => i + 1).filter((n) => !fs.existsSync(path.join(pasta, n + '.jpg')));
  for (let i = 0; i < 240 && falta().length; i++) { await dormir(500); const d = await lerJson(path.join(pasta, 'erro.json')).catch(() => null); if (d?.erro) throw new Erro(422, 'erro_no_desenho', `cenas.js${d.linha ? ', linha ' + d.linha : ''}${d.cena ? ', cena ' + d.cena : ''}: ${d.erro}`); }
  const f = falta(); if (f.length) throw new Erro(504, 'sem_quadros', `O estúdio não entregou os quadros ${f.join(', ')} em dois minutos. Confira se a janela está aberta e visível.`);
  if (folha) return dizer({ folhas: saem.map((_, i) => ({ arquivo: `videos/${id}/revisao/${i + 1}.jpg`, de: tempos[i * 24], ate: tempos[Math.min(tempos.length, (i + 1) * 24) - 1] })) });
  dizer({ quadros: tempos.map((t, i) => ({ arquivo: `videos/${id}/revisao/${i + 1}.jpg`, t })) });
}

/** Quadros seguidos do vídeo inteiro para o agente revisor. O estúdio desenha e compara com a rodada anterior: volta só o que mudou, com as vizinhanças. */
async function revisar(id) {
  const v = await lerTudo(id); if (v.video?.motor !== 'cenas') throw new Erro(409, 'sem_cenas', 'A revisão é para vídeo de cenas já montado.');
  const q = conferir(v, await nucleo(APP).catch(() => null)), graves = q.erros.filter((x) => !x.startsWith('revisão:')); if (graves.length || q.faltam.imagens.length) throw new Erro(422, 'antes_da_revisao', `Corrija antes de revisar: ${[...graves, ...q.faltam.imagens.map((x) => 'falta a imagem ' + x)].slice(0, 6).join(' | ')}`);
  const i = await impressao(RAIZ, id); if (v.laudo?.impressao === i.total && v.laudo.rodadas.at(-1)?.aprovado && !op.tudo) return dizer({ aprovado: true, motivo: 'Esta versão já foi aprovada pelo revisor.' });
  const s = await localizar(RAIZ); if (!s?.estado.painelAberto) throw new Erro(409, 'estudio_fechado', `Abra o estúdio antes: abrir ${id}`);
  const pasta = path.dirname(await resolver(RAIZ, id, 'revisao/pedido.json')), em = new Date().toISOString(), ultima = v.laudo?.rodadas?.at(-1), so = !!ultima && !op.tudo;
  await fsp.mkdir(pasta, { recursive: true }); for (const n of await fsp.readdir(pasta)) if (/^(quadros|perto|trocas|imagens)-\d+\.jpg$|^(erro|pronta|parecer|rodada)\.json$/.test(n)) await fsp.rm(path.join(pasta, n));
  await status(id, { etapa: 'revisao', rotulo: 'Separando os quadros para a revisão' }); await s.chamar('POST', 'abrir', { video: id }); await dormir(700);
  await gravarJson(path.join(pasta, 'pedido.json'), { tipo: 'revisao', porSegundo: 10, soMudou: so, imagens: Object.keys(i.imagens).filter((n) => !so || v.laudo.imagens?.[n] !== i.imagens[n]), em });
  let p; for (let k = 0; k < 1200 && p?.em !== em; k++) { await dormir(500); const d = await lerJson(path.join(pasta, 'erro.json')).catch(() => null); if (d?.erro) throw new Erro(422, 'erro_no_desenho', `cenas.js${d.linha ? ', linha ' + d.linha : ''}${d.cena ? ', cena ' + d.cena : ''}: ${d.erro}`); p = await lerJson(path.join(pasta, 'pronta.json')).catch(() => null); }
  if (p?.em !== em) throw new Erro(504, 'sem_quadros', 'O estúdio não entregou os quadros em dez minutos. Confira se a janela está aberta e visível.');
  const rodada = { rodada: (v.laudo?.rodadas?.length ?? 0) + 1, impressao: i.total, soMudou: so, quadros: p.quadros, segundos: p.segundos, cenas: p.cenas, folhas: p.folhas, trocasBruscas: p.trocas, ...(ultima && !ultima.aprovado && { defeitosAnteriores: ultima.defeitos }) };
  await gravarJson(path.join(pasta, 'rodada.json'), { ...rodada, imagens: i.imagens });
  dizer({ rodada: rodada.rodada, quadros: p.quadros, folhas: p.folhas.length, proximo: `Chame o agente revisor com "Vídeo: ${id}" e nada mais. Não diga o que você acha do vídeo nem o que corrigiu.` });
}
/** Quem registra é o agente revisor. O gancho de .claude/settings.json barra a conversa principal e deixa a marca de que foi ele. */
const MARCA = () => path.join(RAIZ, '.beemotion', 'revisor.json');
async function parecer(id) {
  const base = path.dirname(await resolver(RAIZ, id, 'revisao/rodada.json')), rodada = await lerJson(path.join(base, 'rodada.json')).catch(() => null), d = await lerJson(path.join(base, 'parecer.json')).catch((x) => { throw new Erro(422, 'parecer', `revisao/parecer.json: ${x.code === 'ENOENT' ? 'o arquivo não existe' : x.message}`); });
  if (!rodada) throw new Erro(409, 'sem_rodada', `Prepare a revisão antes: revisar ${id}`); const erros = conferirParecer(d, rodada); if (erros.length) { dizer({ registrado: false, erros }); process.exitCode = 2; return; }
  if ((await impressao(RAIZ, id)).total !== rodada.impressao) throw new Erro(409, 'mudou', 'O vídeo mudou durante a revisão. Rode revisar de novo.');
  const m = await lerJson(MARCA()).catch(() => null), r = await registrar(RAIZ, id, rodada, d, !!m && Date.now() - Date.parse(m.em) < 60000);
  await fsp.rename(path.join(base, 'assinaturas.json'), path.join(base, 'assinadas.json')).catch(() => {}); // a próxima rodada compara com a última que foi julgada
  const defeitos = r.defeitos.filter((x) => x.gravidade === 'reprova').length, fim = !r.aprovado && r.seguidas >= LIMITE_DE_RODADAS;
  await status(id, { etapa: 'revisao', rotulo: r.aprovado ? 'Aprovado na revisão quadro a quadro' : `A revisão encontrou ${defeitos} ${defeitos === 1 ? 'defeito' : 'defeitos'}`, estado: r.aprovado || fim ? 'concluida' : 'em_andamento' });
  dizer({ registrado: true, aprovado: r.aprovado, defeitos, ...(!r.aprovado && { reprovacoesSeguidas: r.seguidas, limite: LIMITE_DE_RODADAS }), ...(r.teimosas.length && { trocarEncenacao: r.teimosas }), ...(fim && { fim: 'Limite de rodadas. Pare de corrigir e conte à pessoa o que sobrou.' }) });
}
/** Gancho PreToolUse: recebe a chamada pela entrada e só deixa passar a do agente revisor. */
async function vigia() {
  let t = ''; for await (const p of process.stdin) t += p; let d; try { d = JSON.parse(t); } catch { return; } // sem entrada, não barra: o parecer fica registrado como não separado
  if (d.agent_type === 'revisor') return gravarJson(MARCA(), { em: new Date().toISOString() });
  dizer({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: 'Quem fez o vídeo não registra a aprovação. Chame o agente revisor com o identificador do vídeo; ele olha os quadros e registra.' } });
}

/** Voz gerada depois da montagem: atualiza as cenas de video.json e aumenta a duração quando a fala não cabe. */
async function vozNoVideo(id, cenas) {
  const v = await lerVideo(RAIZ, id), mudou = [], maiores = []; if (!v.video) return {};
  for (const c of v.video.cenas ?? []) {
    const a = v.vozes[c.id], fala = v.roteiro?.cenas?.find((x) => x.id === c.id)?.fala?.trim(); if (!a || a.texto !== fala || (cenas.length && !cenas.includes(c.id))) continue;
    if (c.voz && c.fala === fala && c.voz.arquivo === a.arquivo && c.voz.duracao === a.duracao && JSON.stringify(c.voz.palavras) === JSON.stringify(a.palavras)) continue;
    const inicio = c.voz?.inicio ?? (c.transicao?.tipo === 'corte' ? 0.1 : +((c.transicao?.duracao ?? 0.4) * 0.55).toFixed(2)), minimo = Math.min(20, Math.ceil((inicio + a.duracao + 0.3) * 10) / 10);
    c.voz = { arquivo: a.arquivo, duracao: a.duracao, inicio, palavras: a.palavras }; c.fala = fala; mudou.push(c.id); if (c.duracao < minimo) { c.duracao = minimo; maiores.push(c.id); }
  }
  if (mudou.length) await gravarJson(await resolver(RAIZ, id, 'video.json'), v.video);
  return { atualizadasNoVideo: mudou, cenasAumentadas: maiores };
}

const comandos = {
  abrir: () => abrir(args[0]), servir,
  async estado() { const s = await localizar(RAIZ), m = await nucleo(APP).then(() => true, () => false); dizer({ versao: VERSAO, pasta: RAIZ, node: process.version, servidor: s ? 'aberto' : 'fechado', painel: s?.estado.painelAberto ? 'aberto' : 'fechado', motor: m ? 'ok' : 'ausente', voz: await voz.situacao(), conexoes: s?.estado.conexoes }); },
  async videos() { dizer(await listarVideos(RAIZ)); },
  async novo() { precisa(1, 'novo "titulo"'); dizer(await criarVideo(RAIZ, { titulo: args.join(' '), tema: args.join(' ') })); },
  async conferir() { precisa(1, 'conferir <video>'); const r = conferir(await lerTudo(args[0]), await nucleo(APP).catch(() => null)); dizer(r); if (r.erros.length) process.exitCode = 2; },
  async esperar() { precisa(1, 'esperar <video> [--minutos 115]'); await esperar(args[0]); },
  async status() {
    precisa(1, 'status <video> --etapa E --rotulo "R"'); if (!op.etapa || !op.rotulo) throw new Erro(400, 'uso', 'Informe --etapa e --rotulo.'); if (op.estado && !['em_andamento', 'concluida', 'erro'].includes(op.estado)) throw new Erro(400, 'uso', 'Estado: em_andamento, concluida ou erro.');
    const { etapa, rotulo, estado, alvo, feito, total } = op; await status(args[0], { etapa, rotulo, ...(estado && { estado }), ...(alvo && { alvo }), ...(feito && { feito: +feito }), ...(total && { total: +total }) }); dizer('ok');
  },
  async imagem() { precisa(2, 'imagem <video> <cena> [arquivo]'); await imagem(...args); },
  async voz() {
    precisa(1, 'voz <video> [cenas...]'); const [id, ...cenas] = args; if (op.estimar) return dizer(await voz.estimar(RAIZ, id, cenas));
    const s = await localizar(RAIZ); if (!s) await status(id, { etapa: 'voz', rotulo: 'Gerando a voz', alvo: 'voz' });
    try { // com o estúdio aberto, quem gera é ele: evita dois pedidos cobrando a mesma fala
      const r = s ? await s.chamar('POST', `videos/${id}/voz`, { cenas, refazer: !!op.refazer }) : await voz.gerarVoz(RAIZ, id, cenas, { refazer: !!op.refazer });
      if (!s) await status(id, { etapa: 'voz', rotulo: 'Voz pronta', alvo: 'voz', estado: 'concluida' }); dizer({ ...r, ...(await vozNoVideo(id, cenas)) });
    } catch (e) { if (!s) await status(id, { etapa: 'voz', rotulo: e.message, alvo: 'voz', estado: 'erro' }); throw e; }
  },
  async vozes() { const b = args.join(' ').toLowerCase(), l = (await voz.vozes()).map((v) => ({ id: v.id, nome: v.nome, salva: v.salva || undefined, idioma: v.idioma, sotaque: v.sotaque, genero: v.genero, idade: v.idade, estilo: v.estilo })), q = b ? l.filter((v) => Object.values(v).join(' ').toLowerCase().includes(b)) : l; console.log(q.slice(0, 80).map((v) => JSON.stringify(v)).join('\n') || 'Nenhuma voz com essa busca.'); },
  async gravacao() {
    precisa(3, 'gravacao <video> <cena> <arquivo>'); const [id, cena, arq] = args, ext = path.extname(arq).slice(1).toLowerCase(), rel = `audio/${cena}.${ext}`;
    if (!/^[a-z][a-z0-9-]{0,30}$/.test(cena) || !['mp3', 'wav', 'm4a', 'webm'].includes(ext)) throw new Erro(400, 'uso', 'Envie MP3, WAV, M4A ou WebM.');
    await voz.duracaoDe(path.resolve(arq)); await gravar(await resolver(RAIZ, id, rel), fs.createReadStream(path.resolve(arq))); const g = await voz.registrarGravacao(RAIZ, id, cena, rel); dizer({ ...g, ...(await vozNoVideo(id, [cena])) });
  },
  async montar() { precisa(1, 'montar <video>'); const { receita, avisos, codigo } = await montar(APP, RAIZ, args[0], !!op.refazer); dizer({ gravado: 'video.json', ...(codigo && { 'cenas.js': codigo }), cenas: receita.cenas.length, segundos: +receita.cenas.reduce((n, c) => n + c.duracao, 0).toFixed(2), avisos }); },
  async modelo() {
    precisa(1, 'modelo <video> <cena> <modelo>'); const n = await nucleo(APP), [id, cena, m] = args; if (!m) return dizer(n.MODELOS_DE_CENA);
    const v = await lerVideo(RAIZ, id); if (!v.video) throw new Erro(409, 'sem_receita', 'Monte o vídeo antes: montar ' + id); const r = n.aplicarAjustes(v.video), c = r.cenas.find((x) => x.id === cena);
    if (!c || !n.MODELOS_DE_CENA.some((x) => x.id === m)) throw new Erro(400, 'uso', `Cenas: ${r.cenas.map((x) => x.id).join(', ')}. Modelos: ${n.MODELOS_DE_CENA.map((x) => x.id).join(', ')}.`);
    const { valores, novos } = n.aplicarModelo(r, cena, m), nova = n.aplicarAjustes(r, { valores, itens: { [cena]: { novos, removidos: [] } } }); await gravarJson(await resolver(RAIZ, id, 'video.json'), nova); dizer({ cena: nova.cenas.find((x) => x.id === cena) });
  },
  async quadros() { precisa(1, 'quadros <video> [segundos...]'); await quadros(args[0], args.slice(1).map((x) => +String(x).replace(',', '.'))); },
  async revisar() { precisa(1, 'revisar <video>'); await revisar(args[0]); }, async parecer() { precisa(1, 'parecer <video>'); await parecer(args[0]); }, vigia,
  async som() { precisa(3, 'som <video> <nome> "descrição" [--segundos N]'); const [id, n, ...tx] = args; dizer(await voz.gerarEfeito(RAIZ, id, n, tx.join(' '), { segundos: op.segundos ? numero(op.segundos) : undefined, repete: !!op.repete })); },
  async musica() { precisa(2, 'musica <video> "descrição" [--segundos N]'); const [id, ...tx] = args, v = await lerVideo(RAIZ, id), s = op.segundos ? numero(op.segundos) : (v.video ?? v.roteiro)?.cenas?.reduce((q, c) => q + (c.duracao ?? c.duracaoPrevista), 0) ?? 30; dizer(await voz.gerarMusica(RAIZ, id, tx.join(' '), Math.max(3, s))); },
  async trecho() {
    precisa(3, 'trecho <id> <de> <ate> [--por-segundo 12]'); const [id, a, b] = args, de = numero(a), ate = numero(b), porSegundo = Math.min(30, numero(op['por-segundo'] ?? 12)), r = await lerReferencia(RAIZ, id); if (r.tipo !== 'video') throw new Erro(400, 'uso', 'Só vídeo tem trecho.'); if (!(ate > de) || de < 0 || !(porSegundo > 0)) throw new Erro(400, 'uso', 'Informe começo e fim em segundos: trecho <id> 3.2 4.6');
    if ((ate - de) * porSegundo > 48.5) throw new Erro(400, 'uso', `São ${Math.round((ate - de) * porSegundo)} quadros e o limite é 48. Encurte o trecho ou diminua --por-segundo.`); const s = await localizar(RAIZ); if (!s?.estado.painelAberto) await abrir();
    const em = new Date().toISOString(); await gravarJson(await resolver(RAIZ, id, 'pedido-trecho.json', 'referencias'), { de, ate, porSegundo, em }); let f; for (let i = 0; i < 120 && f?.em !== em; i++) { await dormir(500); f = (await lerReferencia(RAIZ, id)).trechoPronto; }
    if (f?.em !== em) throw new Erro(504, 'sem_quadros', 'O estúdio não entregou o trecho em um minuto. Confira se a janela está aberta.'); if (f.erro) throw new Erro(422, 'trecho', f.erro); dizer({ folhas: f.folhas.map((x) => `referencias/${id}/${x}`), de, ate, porSegundo });
  },
  async leitura() { precisa(1, 'leitura <id>'); const r = await lerReferencia(RAIZ, args[0]); if (!r.leitura) throw new Erro(404, 'sem_leitura', `Escreva referencias/${args[0]}/leitura.json.`); const erros = conferirLeitura(r.leitura, r.medidas); dizer({ erros, cenas: r.leitura.cenas?.length }); if (erros.length) process.exitCode = 2; },
  async referencias() { dizer((await listarReferencias(RAIZ)).map(({ id, nome, tipo, situacao, ficha }) => ({ id, nome, tipo, situacao, descricao: ficha?.descricao }))); },
  async referencia() {
    precisa(1, 'referencia <id>'); await listarReferencias(RAIZ); let r = await lerReferencia(RAIZ, args[0]);
    if (!r.medidas) { const s = await localizar(RAIZ); if (!s?.estado.painelAberto) await abrir(); for (let i = 0; i < 360 && !r.medidas; i++) { await dormir(500); r = await lerReferencia(RAIZ, args[0]); } } // quem mede é a página do estúdio
    if (!r.medidas || r.medidas.erro) throw new Erro(504, 'sem_medidas', r.medidas?.erro || 'O estúdio não terminou de medir em três minutos. Confira se a janela está aberta.');
    const { quadros, geral, ...medidas } = r.medidas; if (geral?.length) return dizer({ id: r.id, nome: r.nome, tipo: r.tipo, medidas, folhas: geral.map((x) => `referencias/${r.id}/${x}`), leitura: r.leitura ? 'pronta' : `falta: escreva referencias/${r.id}/leitura.json`, ficha: r.ficha }); dizer({ id: r.id, nome: r.nome, tipo: r.tipo, medidas, folha: `referencias/${r.id}/folha.jpg`, quadros: quadros.map((q) => ({ arquivo: `referencias/${r.id}/${q.arquivo}`, t: q.t })), ficha: r.ficha });
  },
  async ficha() {
    precisa(1, 'ficha <id> --descricao "D" --estilo E'); const n = await nucleo(APP).catch(() => null), estilos = n?.OPCOES.estilo ?? []; if (typeof op.descricao !== 'string' || !estilos.includes(op.estilo)) throw new Erro(400, 'uso', 'Informe --descricao e --estilo. Estilos: ' + estilos.join(', '));
    dizer(await gravarFicha(RAIZ, args[0], { nome: typeof op.nome === 'string' ? op.nome : undefined, descricao: op.descricao.slice(0, 600), estilo: op.estilo, regras: String(op.regras ?? '').split('|').map((x) => x.trim()).filter(Boolean).slice(0, 12) }));
  },
  async conexao() { precisa(2, 'conexao <chrome|chatgpt> <ok|falta>'); if (!['chrome', 'chatgpt'].includes(args[0]) || !['ok', 'falta'].includes(args[1])) throw new Erro(400, 'uso', 'Uso: conexao <chrome|chatgpt> <ok|falta>'); await marcarClaude({ [args[0]]: args[1] }); dizer('ok'); },
  async encerrar() { const s = await localizar(RAIZ); if (s) await s.chamar('POST', 'encerrar', {}); dizer(s ? 'Estúdio fechado.' : 'O estúdio já estava fechado.'); },
};

const nome = process.argv[2] ?? 'ajuda';
if (!Object.hasOwn(comandos, nome)) { dizer(AJUDA); process.exitCode = ['ajuda', '--ajuda', '--help', '-h'].includes(nome) ? 0 : 1; }
else try { if (nome !== 'servir' && nome !== 'vigia') await marcarClaude(); await comandos[nome](); if (nome === 'esperar') process.exit(); } catch (e) { console.error(e instanceof Erro ? `${e.message} [${e.codigo}]` : e.stack); process.exitCode = 1; }
