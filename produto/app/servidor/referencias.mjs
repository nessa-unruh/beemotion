// Biblioteca de referências: cada uma é uma pasta em referencias/<id>/ com o original, as medidas, os quadros e a ficha.
import fsp from 'node:fs/promises';
import path from 'node:path';
import { Erro, apelido, gravar, gravarJson, lerJson, pastaDe, renomear } from './pasta.mjs';

const VIDEO = /\.(mp4|mov|webm)$/i, MIDIA = /\.(mp4|mov|webm|png|jpe?g|webp)$/i, NOME = /^[\p{L}\p{N}][\p{L}\p{N} ()_.,&+-]{0,120}$/u;
export const DA_MEDICAO = [{ re: /^(medidas|trecho-pronto)\.json$/, max: 2e6 }, { re: /^(miniatura|folha|geral-\d)\.jpg$/, max: 10e6 }, { re: /^trechos\/[\d.]+-[\d.]+-\d\.jpg$/, max: 10e6 }, { re: /^quadros\/\d{1,3}\.jpg$/, max: 10e6 }];

async function novaPasta(raiz, nome) {
  await fsp.mkdir(path.join(raiz, 'referencias'), { recursive: true });
  for (let n = 1; n < 1000; n++) { const id = apelido(nome) + (n > 1 ? '-' + n : ''); try { await fsp.mkdir(pastaDe(raiz, id, 'referencias')); return id; } catch (e) { if (e.code !== 'EEXIST') throw e; } }
  throw new Erro(409, 'nome_repetido', 'Já há muitas referências com esse nome.');
}
async function criar(raiz, nome, guardar) {
  if (!NOME.test(nome) || !MIDIA.test(nome) || nome.includes('..')) throw new Erro(400, 'nome_invalido', 'Envie vídeo MP4, MOV ou WebM, ou imagem PNG, JPG ou WebP.');
  const ext = path.extname(nome).toLowerCase(), limpo = nome.slice(0, -ext.length).trim(), id = await novaPasta(raiz, limpo), base = pastaDe(raiz, id, 'referencias');
  try { await guardar(path.join(base, 'original' + ext)); await gravarJson(path.join(base, 'dados.json'), { id, nome: limpo, tipo: VIDEO.test(ext) ? 'video' : 'imagem', arquivo: 'original' + ext, criadoEm: new Date().toISOString() }); } catch (e) { await fsp.rm(base, { recursive: true, force: true }); throw e; }
  return { id, nome: limpo };
}
export const enviarReferencia = (raiz, nome, fluxo) => criar(raiz, nome, (a) => gravar(a, fluxo, 2e9));

/** Arquivo solto que a pessoa arrastou para a pasta também vira referência. */
async function recolherSoltos(raiz) {
  const dir = path.join(raiz, 'referencias');
  for (const d of await fsp.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (!d.isFile() || d.name.startsWith('.') || !MIDIA.test(d.name)) continue; const de = path.join(dir, d.name), s = await fsp.stat(de).catch(() => null);
    if (s && Date.now() - s.mtimeMs > 3000) await criar(raiz, NOME.test(d.name) ? d.name : 'referencia' + path.extname(d.name), (a) => renomear(de, a)).catch(() => {}); // ainda sendo copiado: fica para a próxima
  }
}

export async function lerReferencia(raiz, id) {
  const base = pastaDe(raiz, id, 'referencias'), d = await lerJson(path.join(base, 'dados.json')); if (!d) throw new Erro(404, 'nao_encontrado', `A referência ${id} não existe.`);
  const [medidas, ficha, leitura, pedido, feito] = await Promise.all(['medidas', 'ficha', 'leitura', 'pedido-trecho', 'trecho-pronto'].map((n) => lerJson(path.join(base, n + '.json')).catch(() => null)));
  return { ...d, id, situacao: ficha ? 'pronta' : medidas?.erro ? 'erro' : medidas ? 'medida' : 'medindo', miniatura: medidas && !medidas.erro ? 'miniatura.jpg' : null, medidas, ficha, leitura, pedidoTrecho: pedido && pedido.em !== feito?.em ? pedido : null, trechoPronto: feito };
}
export async function listarReferencias(raiz) {
  await recolherSoltos(raiz); const l = [];
  for (const d of await fsp.readdir(path.join(raiz, 'referencias'), { withFileTypes: true }).catch(() => [])) if (d.isDirectory() && !d.name.startsWith('.')) try { l.push(await lerReferencia(raiz, d.name)); } catch {}
  return l.sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
}
export async function renomearReferencia(raiz, id, nome) {
  nome = String(nome ?? '').trim().slice(0, 120); if (!nome) throw new Erro(400, 'sem_nome', 'Informe o nome.'); const base = pastaDe(raiz, id, 'referencias'), { ficha } = await lerReferencia(raiz, id);
  await gravarJson(path.join(base, 'dados.json'), { ...(await lerJson(path.join(base, 'dados.json'))), nome }); if (ficha) await gravarJson(path.join(base, 'ficha.json'), { ...ficha, nome }); return { id, nome };
}
/** As três cores que o painel usa, tiradas das medidas: a mais clara, a mais escura e a mais viva. */
function tresCores(cores) {
  const l = cores.map((h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return { h, luz: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2], vivo: Math.max(...c) - Math.min(...c) }; }), por = (k, s) => [...l].sort((a, b) => s * (b[k] - a[k]))[0].h, papel = por('luz', 1), tinta = por('luz', -1);
  return { papel, tinta, destaque: [...l].sort((a, b) => b.vivo - a.vivo).find((x) => x.h !== papel && x.h !== tinta)?.h ?? por('vivo', 1) };
}
/** Junta o texto escrito pelo Claude com os números medidos. O Claude não digita medida. */
export async function gravarFicha(raiz, id, { nome, descricao, estilo, regras = [] }) {
  const r = await lerReferencia(raiz, id), m = r.medidas; if (!m || m.erro) throw new Erro(409, 'sem_medidas', m?.erro || 'A referência ainda não foi medida. Abra o estúdio e espere alguns segundos.');
  const ficha = { nome: nome || r.nome, descricao, paleta: m.paleta?.length ? tresCores(m.paleta) : null, cores: m.paleta ?? [], cortes: m.cortes?.length ?? 0, duracaoMedia: m.duracaoMedia ?? null, bpm: m.bpm ?? null, estilo, regras, miniatura: 'miniatura.jpg', em: new Date().toISOString() };
  const base = pastaDe(raiz, id, 'referencias'); await gravarJson(path.join(base, 'ficha.json'), ficha); if (nome) await renomearReferencia(raiz, id, nome); return ficha;
}
