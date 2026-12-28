// Acesso à pasta do estúdio: caminhos seguros, gravação atômica e leitura dos vídeos.
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';
import { entregaDe, liberado } from './laudo.mjs';

export class Erro extends Error {
  constructor(http, codigo, mensagem) { super(mensagem); this.http = http; this.codigo = codigo; }
}

const ID = /^[a-z0-9][a-z0-9-]{0,89}$/;
const RESERVADOS = /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i; // nomes que o Windows não permite
export const JSONS = ['pedido', 'roteiro', 'aprovacao', 'imagens', 'video', 'ajustes', 'notas', 'mudancas', 'status', 'historico', 'revisao', 'pontos', 'laudo'];
const IMAGEM = /\.(png|jpe?g|webp)$/i;

// O que o painel pode gravar. O resto da pasta é do Claude.
const DO_PAINEL = [
  { re: /^(pedido|aprovacao|ajustes|notas|mudancas)\.json$/, max: 5e6 },
  { re: /^imagens\/[a-z0-9][\w-]*\.(png|jpe?g|webp)$/i, max: 40e6 },
  { re: /^audio\/[a-z0-9][\w-]*\.(mp3|wav|m4a|webm|json)$/i, max: 300e6 },
  { re: /^fontes\/[a-z0-9][\w-]*\.(woff2?|ttf|otf)$/i, max: 30e6 },
  { re: /^musica\/[a-z0-9][\w-]*\.(mp3|wav|m4a)$/i, max: 300e6 },
  { re: /^marca\/logo\.(png|svg|webp)$/i, max: 20e6 },
  { re: /^anexos\/ref-\d{1,2}\.(png|jpe?g|webp)$/i, max: 40e6 },
  { re: /^produto\/foto-\d\.(png|jpe?g|webp)$/i, max: 40e6 },
  { re: /^revisao\/\d{1,4}\.jpg$/, max: 10e6 },
  { re: /^revisao\/(quadros|perto|trocas|imagens)-\d{1,3}\.jpg$/, max: 10e6 },
  { re: /^revisao\/erro\.json$/, max: 1e5 },
  { re: /^revisao\/(pronta|assinaturas)\.json$/, max: 20e6 },
  { re: /^saida\/[a-z0-9][\w-]*\.(mp4|png|jpg)$/i, max: 4e9 },
];
export function limiteDoPainel(caminho) {
  const r = DO_PAINEL.find((x) => x.re.test(caminho));
  if (!r) throw new Erro(403, 'caminho_nao_permitido', `O painel não pode gravar ${caminho}.`);
  return r.max;
}

export function conferirCaminho(caminho) {
  const partes = String(caminho).split('/');
  const ruim = (p) => !p || p === '.' || p === '..' || /[\\:*?"<>|\u0000-\u001f]/.test(p) || /[. ]$/.test(p) || RESERVADOS.test(p);
  if (partes.length > 6 || partes.some(ruim)) throw new Erro(400, 'caminho_invalido', 'Caminho inválido.');
  return partes;
}

export const colecao = (c) => { if (c !== 'videos' && c !== 'referencias') throw new Erro(400, 'colecao_invalida', 'Coleção inválida.'); return c; };
export const pastaDe = (raiz, id, col = 'videos') => {
  if (!ID.test(id) || RESERVADOS.test(id)) throw new Erro(400, 'video_invalido', 'Identificador inválido.');
  return path.join(raiz, colecao(col), id);
};

/** Resolve um caminho dentro do vídeo ou da referência e recusa atalhos que levem para fora dele. */
export async function resolver(raiz, id, caminho, col = 'videos') {
  const base = pastaDe(raiz, id, col), partes = conferirCaminho(caminho);
  let real;
  try { real = await fsp.realpath(base); } catch { throw new Erro(404, 'video_inexistente', `${col === 'videos' ? 'O vídeo' : 'A referência'} ${id} não existe.`); }
  const alvo = path.join(real, ...partes);
  // sobe até o primeiro ancestral que existe e confere onde ele está de verdade
  for (let p = alvo; ; p = path.dirname(p)) {
    let r; try { r = await fsp.realpath(p); } catch { if (p === real) break; continue; }
    if (r !== real && !r.startsWith(real + path.sep)) throw new Erro(403, 'fora_da_pasta', 'O caminho sai da pasta permitida.');
    break;
  }
  return alvo;
}

export const revDe = (s) => `${s.size.toString(36)}-${Math.floor(s.mtimeMs).toString(36)}`;

// Antivírus, OneDrive e o próprio navegador podem segurar o arquivo por instantes no Windows.
export async function renomear(de, para) {
  for (let i = 0; ; i++) {
    try { return await fsp.rename(de, para); } catch (e) {
      if (i >= 8 || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e;
      await new Promise((r) => setTimeout(r, 40 * 2 ** Math.min(i, 5)));
    }
  }
}

/** Grava em arquivo temporário e troca no fim. Aceita texto, Buffer ou fluxo. */
export async function gravar(arquivo, conteudo, max = Infinity) {
  await fsp.mkdir(path.dirname(arquivo), { recursive: true });
  const tmp = path.join(path.dirname(arquivo), `.~${path.basename(arquivo)}.${randomBytes(4).toString('hex')}`);
  try {
    if (typeof conteudo === 'string' || Buffer.isBuffer(conteudo)) await fsp.writeFile(tmp, conteudo);
    else {
      let n = 0;
      const conta = new Transform({ transform(b, _, ok) { n += b.length; ok(n > max ? new Erro(413, 'arquivo_grande', 'O arquivo passa do tamanho permitido.') : null, b); } });
      await pipeline(conteudo, conta, fs.createWriteStream(tmp));
    }
    await renomear(tmp, arquivo);
    return revDe(await fsp.stat(arquivo));
  } catch (e) { await fsp.rm(tmp, { force: true }).catch(() => {}); throw e; }
}
export const gravarJson = (arquivo, v) => gravar(arquivo, JSON.stringify(v, null, 2) + '\n');

/** Lê um JSON. Ausente devolve null. O Claude pode estar gravando, então tenta de novo antes de acusar erro. */
export async function lerJson(arquivo) {
  for (let i = 0; ; i++) {
    let t; try { t = await fsp.readFile(arquivo, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
    try { return JSON.parse(t.replace(/^\uFEFF/, '')); } catch (e) {
      if (i >= 3) throw new Erro(422, 'json_invalido', `${path.basename(arquivo)} não é um JSON válido: ${e.message}`);
      await new Promise((r) => setTimeout(r, 60));
    }
  }
}

export const apelido = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || 'video';

export async function criarVideo(raiz, pedido) {
  const titulo = String(pedido?.titulo || pedido?.nome || pedido?.tema || '').trim();
  if (!titulo) throw new Erro(400, 'sem_titulo', 'Informe o tema ou o título do vídeo.');
  const d = new Date(), dia = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await fsp.mkdir(path.join(raiz, 'videos'), { recursive: true });
  for (let n = 1; n < 100; n++) {
    const id = `${dia}-${apelido(titulo)}${n > 1 ? '-' + n : ''}`, pasta = pastaDe(raiz, id);
    try { await fsp.mkdir(pasta); } catch (e) { if (e.code === 'EEXIST') continue; throw e; }
    for (const s of ['imagens', 'audio', 'revisao', 'saida']) await fsp.mkdir(path.join(pasta, s));
    const { nome, ...resto } = pedido;
    await gravarJson(path.join(pasta, 'pedido.json'), { versao: 1, exigeRevisao: true, ...resto, id, titulo: titulo.slice(0, 120), criadoEm: d.toISOString() });
    return { id };
  }
  throw new Erro(409, 'nome_repetido', 'Já há muitos vídeos com esse nome hoje.');
}

const listar = async (p) => (await fsp.readdir(p, { withFileTypes: true }).catch(() => [])).filter((x) => x.isFile() && !x.name.startsWith('.')).map((x) => x.name).sort();

export async function lerVideo(raiz, id) {
  const base = await resolver(raiz, id, 'pedido.json').then(path.dirname), v = { id, erros: [] };
  for (const n of JSONS) try { const j = await lerJson(path.join(base, n + '.json')); if (j !== null) v[n === 'imagens' ? 'imagensJson' : n] = j; } catch (e) { v.erros.push({ arquivo: n + '.json', erro: e.message }); }
  v.imagens = (await listar(path.join(base, 'imagens'))).filter((n) => IMAGEM.test(n)).map((n) => 'imagens/' + n);
  v.fontes = (await listar(path.join(base, 'fontes'))).filter((n) => /\.(woff2?|ttf|otf)$/i.test(n)).map((n) => 'fontes/' + n);
  v.logo = (await listar(path.join(base, 'marca'))).filter((n) => /^logo\.(png|svg|webp)$/i.test(n)).map((n) => 'marca/' + n)[0] ?? null;
  v.vozes = {};
  for (const n of await listar(path.join(base, 'audio'))) if (n.endsWith('.json')) try { v.vozes[n.slice(0, -5)] = await lerJson(path.join(base, 'audio', n)); } catch (e) { v.erros.push({ arquivo: 'audio/' + n, erro: e.message }); }
  v.trilha = (await listar(path.join(base, 'audio'))).filter((n) => /^trilha\.(mp3|m4a|wav)$/i.test(n)).map((n) => 'audio/' + n)[0] ?? null;
  v.musicas = (await listar(path.join(base, 'musica'))).filter((n) => /\.(mp3|m4a|wav)$/i.test(n)).map((n) => 'musica/' + n);
  v.saidas = (await listar(path.join(base, 'saida'))).filter((n) => /\.mp4$/i.test(n)).map((n) => 'saida/' + n);
  v.etapa = v.saidas.length ? 'pronto' : v.video ? 'estudio' : v.aprovacao?.aprovado && v.roteiro && v.aprovacao.versaoRoteiro === v.roteiro.revisao ? 'producao' : v.roteiro ? 'roteiro' : 'pedido';
  v.entrega = await entregaDe(raiz, v); if (v.etapa === 'estudio' && !liberado(v.entrega)) v.etapa = 'revisao';
  return v;
}

/** O que a pessoa decidiu no painel sobre a versão atual do roteiro: aprovar ou pedir mudanças. Vale o que veio por último. */
export function decisaoDoRoteiro(v) {
  const r = v.roteiro?.revisao; if (r === undefined) return null;
  const a = v.aprovacao?.aprovado && v.aprovacao.versaoRoteiro === r ? v.aprovacao : null, m = v.mudancas?.texto && v.mudancas.versaoRoteiro === r ? v.mudancas : null;
  if (m && (!a || (Date.parse(m.em) || 0) > (Date.parse(a.em) || 0))) return { tipo: 'mudancas', versao: r, texto: m.texto, em: m.em };
  return a ? { tipo: 'aprovado', versao: r, em: a.em } : null;
}

export async function listarVideos(raiz) {
  const nomes = (await fsp.readdir(path.join(raiz, 'videos'), { withFileTypes: true }).catch(() => [])).filter((d) => d.isDirectory() && ID.test(d.name)).map((d) => d.name);
  const l = await Promise.all(nomes.map(async (id) => {
    const base = pastaDe(raiz, id), v = await lerVideo(raiz, id).catch(() => null); if (!v) return null;
    const datas = await Promise.all((await listar(base)).map((n) => fsp.stat(path.join(base, n)).then((s) => s.mtimeMs, () => 0)));
    return { id, titulo: v.roteiro?.titulo || v.pedido?.titulo || id, etapa: v.etapa, alteradoEm: new Date(Math.max(0, ...datas)).toISOString() };
  }));
  return l.filter(Boolean).sort((a, b) => b.alteradoEm.localeCompare(a.alteradoEm));
}

/** Lista uma biblioteca (estilos, mascotes): subpastas e arquivos de primeiro nível. */
export async function listarBiblioteca(raiz, nome) {
  const base = path.join(raiz, nome), itens = [];
  for (const d of await fsp.readdir(base, { withFileTypes: true }).catch(() => [])) {
    if (d.name.startsWith('.')) continue;
    const dados = d.isDirectory() ? await lerJson(path.join(base, d.name, 'ficha.json')).catch(() => null) : d.name.endsWith('.json') ? await lerJson(path.join(base, d.name)).catch(() => null) : null;
    itens.push({ nome: d.name, tipo: d.isDirectory() ? 'pasta' : 'arquivo', dados });
  }
  return itens;
}

/** Endereço da tela certa do painel para a etapa do vídeo. */
export async function telaDoVideo(raiz, id) {
  if (!id) return ''; const { etapa } = await lerVideo(raiz, id);
  return `#/v/${id}/${{ producao: 'imagens', estudio: 'estudio', pronto: 'estudio', pedido: 'pedido' }[etapa] ?? 'roteiro'}`;
}
