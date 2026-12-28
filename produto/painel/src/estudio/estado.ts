// Estado do estúdio. O painel só grava ajustes.json e notas.json; a receita do Claude nunca é alterada aqui.
import { create } from 'zustand';
import { api, type ErroApi } from '../api';
import { aoFecharApp } from '../video';
import { avisar } from '../comum/pecas';
import { agenda, ajustesVazios, aplicarAjustes, aplicarModelo, camadas, criarItem, lerCaminho, linhaDoTempo, opcoesValidas, padroesDoEstilo, type Cena, type Item, type ModeloDeCena, type Receita } from '../motor';
import type { Ajustes, MudancaItens, Nota, Notas, Voz } from '../tipos';

/** 'linha', 'destaque', 'etiqueta', 'imagem', 'forma' ou o id de um item livre. */
export type Alvo = string;
export type Valores = Record<string, unknown>;
type S = {
  id: string; base: Receita; semValores: Receita; receita: Receita; ajustes: Ajustes; passado: Ajustes[]; futuro: Ajustes[]; gesto: string;
  cena: string; alvo: Alvo | null; alvos: Alvo[]; editando: Alvo | null; t: number; tocando: boolean; aba: 'cena' | 'estilo' | 'video' | 'notas'; todas: boolean; segura: boolean; pondoNota: boolean;
  salvo: 'salvo' | 'salvando' | 'erro'; notas: Notas; notaAberta: string | null; choque: string[];
  grupo: string | null; somAberto: string | null; // o que a linha do tempo pediu para abrir à direita
};
export const useEstudio = create<S>(() => ({} as S));
const g = useEstudio.getState, s = useEstudio.setState;
const igual = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
/** Escolha de estilo não é edição de controle: o original de cada controle já é o do estilo escolhido. */
const doEstilo = (c: string) => /^estilo\.(animacao|desenho|ponto|base|opcoes\.)/.test(c);
const daCena = (c: string) => /^cenas\.[^.]+\.(estilo|junto|opcoes\.)/.test(c);
const montar = (base: Receita, ajustes: Ajustes) => ({ semValores: aplicarAjustes(base, { ...ajustes, valores: Object.fromEntries(Object.entries(ajustes.valores).filter(([c]) => doEstilo(c) || daCena(c))) }), receita: aplicarAjustes(base, ajustes) });

export function iniciar(id: string, base: Receita, ajustes: Ajustes | undefined, notas: Notas | undefined) {
  const a = { ...ajustesVazios(), ...ajustes } as Ajustes, m = montar(base, a), it = linhaDoTempo(m.receita).itens[0];
  s({ id, base, ajustes: a, ...m, passado: [], futuro: [], gesto: '', cena: it.cena.id, alvo: null, alvos: [], editando: null, t: descansoDe(it), tocando: false, aba: 'cena', todas: false, segura: false, pondoNota: false, salvo: 'salvo', notas: notas ?? { versao: 1, notas: [], livre: '' }, notaAberta: null, choque: [], grupo: null, somAberto: null }, true);
}
/** Receita nova do Claude: as edições da pessoa continuam por cima. Onde os dois mexeram, a pessoa decide. */
export function receberReceita(base: Receita) {
  const e = g(); if (igual(base, e.base)) return;
  const choque = Object.keys(e.ajustes.valores).filter((c) => { if (c.endsWith('.ordem')) return false; const n = lerCaminho(base, c); return n !== undefined && !igual(n, lerCaminho(e.base, c)) && !igual(n, e.ajustes.valores[c]); });
  const m = montar(base, e.ajustes), cena = m.receita.cenas.some((c) => c.id === e.cena) ? e.cena : m.receita.cenas[0].id;
  s({ base, ...m, cena, choque: [...new Set([...e.choque, ...choque])], t: Math.min(e.t, linhaDoTempo(m.receita).total - 0.001) });
}
export function resolverChoque(usarClaude: boolean) {
  const e = g(); if (usarClaude) { const valores = { ...e.ajustes.valores }; for (const c of e.choque) delete valores[c]; trocar({ ...e.ajustes, valores }, 'choque'); } s({ choque: [] });
}

// ---------- mudanças, desfazer e gravação ----------
let espera = 0, vez = 0, pendente = false;
function gravarLogo() { pendente = true; s({ salvo: 'salvando' }); clearTimeout(espera); espera = window.setTimeout(gravarJa, 400); }
export async function gravarJa() {
  if (!pendente) return; clearTimeout(espera); pendente = false; const n = ++vez, e = g();
  try { await api.gravar(e.id, 'ajustes.json', e.ajustes); if (n === vez && !pendente) s({ salvo: 'salvo' }); }
  catch (x) { if ((x as ErroApi).codigo === 'licenca') { pendente = true; s({ salvo: 'erro' }); avisar('erro', (x as Error).message); } else if (n === vez) { pendente = true; s({ salvo: 'erro' }); avisar('erro', `As edições ainda não foram gravadas: ${(x as Error).message}`); espera = window.setTimeout(gravarJa, 5000); } }
}
let fechou = false; aoFecharApp(() => { fechou = true; gravarJa(); gravarNotas(); });
addEventListener('beforeunload', (e) => { if (pendente && !fechou) { gravarJa(); e.preventDefault(); } });

function por(ajustes: Ajustes) { const e = g(), m = montar(e.base, ajustes), total = linhaDoTempo(m.receita).total, cena = m.receita.cenas.some((c) => c.id === e.cena) ? e.cena : m.receita.cenas[0].id; s({ ajustes, ...m, cena, t: Math.min(e.t, total - 0.001) }); gravarLogo(); }
function trocar(novo: Ajustes, gesto: string) { // o mesmo gesto, do começo ao fim, vale um único desfazer
  const e = g(); if (igual(novo, e.ajustes)) return;
  if (!gesto || gesto !== e.gesto) s({ passado: [...e.passado.slice(-199), e.ajustes], futuro: [] }); s({ gesto }); por(novo);
}
export const fecharGesto = () => s({ gesto: '' });
let contador = 0; export const novoGesto = (n: string) => `${n}#${++contador}`;
export function desfazer() { const e = g(), a = e.passado.at(-1); if (a) { s({ passado: e.passado.slice(0, -1), futuro: [...e.futuro, e.ajustes], gesto: '' }); por(a); } }
export function refazer() { const e = g(), a = e.futuro.at(-1); if (a) { s({ futuro: e.futuro.slice(0, -1), passado: [...e.passado, e.ajustes], gesto: '' }); por(a); } }
export const voltarAoOriginal = () => trocar(ajustesVazios() as Ajustes, 'original' + ++contador);
export function mudar(novos: Valores, gesto: string) {
  const e = g(), valores = { ...e.ajustes.valores };
  for (const [c, v] of Object.entries(novos)) if (igual(lerCaminho(e.semValores, c), v)) delete valores[c]; else valores[c] = v;
  trocar({ ...e.ajustes, valores }, gesto);
}
/** Grava a escolha dos três níveis. As edições feitas à mão continuam por cima. `base` muda quando as imagens vão ser refeitas. */
export function mudarEstilo(v: { estilo: string; desenho: string; opcoes: Record<string, string>; ponto?: string }, base?: string) {
  const e = g(), o = e.base.estilo, novo = v.estilo !== o.animacao, antes = novo ? padroesDoEstilo(v.estilo) : opcoesValidas(o.animacao, o.opcoes), b = base ?? e.receita.estilo.base, valores = Object.fromEntries(Object.entries(e.ajustes.valores).filter(([c]) => !doEstilo(c)));
  if (novo) valores['estilo.animacao'] = v.estilo; if (novo || v.desenho !== o.desenho) valores['estilo.desenho'] = v.desenho; if (b !== o.base) valores['estilo.base'] = b; if ((v.ponto ?? 'medio') !== o.ponto) valores['estilo.ponto'] = v.ponto ?? 'medio';
  for (const [k, x] of Object.entries(v.opcoes)) if (x !== antes[k]) valores[`estilo.opcoes.${k}`] = x;
  trocar({ ...e.ajustes, valores }, novoGesto('estilo'));
}
/** Um controle da cena pode valer para todas. `visivel` decide em quais ele faz sentido. */
export function mudarCena(campo: string, v: unknown, gesto: string, serve?: (c: Cena, i: number) => boolean) {
  const e = g(), cs = e.todas && serve ? e.receita.cenas.filter(serve) : [cenaAtual()]; mudar(Object.fromEntries(cs.map((c) => [`cenas.${c.id}.${campo}`, v])), gesto);
}

// ---------- itens livres e camadas ----------
const PARTE: Record<string, string> = { linha: 'texto', destaque: 'texto', etiqueta: 'etiqueta', imagem: 'imagem', forma: 'forma' };
export const ehItem = (a: Alvo | null): a is string => !!a && !(a in PARTE);
/** Na lista de camadas, frase e destaque são uma só: 'texto'. */
export const camadaDe = (a: Alvo) => PARTE[a] ?? a;
export const alvoDe = (camada: string): Alvo => (camada === 'texto' ? 'linha' : camada);
export const baseDe = (cena: string, a: Alvo) => (ehItem(a) ? `cenas.${cena}.itens.${a}` : `cenas.${cena}.partes.${PARTE[a]}`);
export const itemLivre = (a: Alvo | null, c = cenaAtual()): Item | undefined => (ehItem(a) ? c.itens.find((i) => i.id === a) : undefined);
export const NOMES_ALVO: Record<string, string> = { linha: 'Frase', destaque: 'Palavra em destaque', etiqueta: 'Etiqueta', imagem: 'Imagem', forma: 'Forma', texto: 'Texto principal' };
export const nomeDe = (a: Alvo, c = cenaAtual()) => { const i = itemLivre(a, c); return i ? i.nome || (i.tipo === 'texto' ? i.texto.slice(0, 24) || 'Texto' : i.tipo === 'imagem' ? 'Imagem' : 'Forma') : NOMES_ALVO[a] ?? a; };
export const vazia = (camada: string, c: Cena) => (camada === 'texto' ? !(c.texto.linha.trim() || c.texto.destaque.trim()) : camada === 'imagem' ? !c.imagem : camada === 'forma' ? c.forma.tipo === 'nenhuma' : camada === 'etiqueta' ? !c.etiqueta.trim() : false);
export const camadasDa = (c: Cena) => camadas(c).filter((x) => !vazia(x, c));

const idNovo = () => 'i' + Date.now().toString(36) + (++contador).toString(36);
const doAjuste = (a: Ajustes, cena: string): MudancaItens => a.itens?.[cena] ?? { novos: [], removidos: [] };
const comItens = (a: Ajustes, cena: string, m: MudancaItens): Ajustes => ({ ...a, itens: { ...a.itens, [cena]: m } });
export function adicionarItens(parciais: (Partial<Item> & { tipo: Item['tipo'] })[]) {
  const e = g(), novos = parciais.map((p) => criarItem({ ...p, id: idNovo() })), m = doAjuste(e.ajustes, e.cena), ordem = [...camadas(cenaAtual()), ...novos.map((n) => n.id)];
  const a = comItens(e.ajustes, e.cena, { ...m, novos: [...m.novos, ...novos] }); trocar({ ...a, valores: { ...a.valores, [`cenas.${e.cena}.ordem`]: ordem } }, novoGesto('item'));
  s({ alvo: novos.at(-1)!.id, alvos: novos.map((n) => n.id), aba: 'cena', editando: null, tocando: false }); return novos.map((n) => n.id);
}
let copiados: Item[] = [];
export function copiarItens() { copiados = g().alvos.map((a) => itemLivre(a)).filter(Boolean).map((i) => structuredClone(i!)); return copiados.length; }
export const colarItens = () => { if (copiados.length) adicionarItens(copiados.map((i) => ({ ...i, x: i.x + 40, y: i.y + 40 }))); };
export const duplicarSelecao = () => { if (copiarItens()) colarItens(); };
export function apagarSelecao() {
  const e = g(), c = cenaAtual(); let a = { ...e.ajustes, valores: { ...e.ajustes.valores } }; const p = `cenas.${c.id}.`;
  for (const alvo of e.alvos) {
    if (ehItem(alvo)) { const m = doAjuste(a, c.id), novo = m.novos.some((i) => i.id === alvo); a = comItens(a, c.id, novo ? { ...m, novos: m.novos.filter((i) => i.id !== alvo) } : { ...m, removidos: [...m.removidos, alvo] }); a.valores = Object.fromEntries(Object.entries(a.valores).filter(([k]) => !k.startsWith(`${p}itens.${alvo}.`))); }
    else if (alvo === 'imagem') a.valores[p + 'imagem'] = null; else if (alvo === 'forma') a.valores[p + 'forma.tipo'] = 'nenhuma'; else if (alvo === 'etiqueta') a.valores[p + 'etiqueta'] = ''; else { a.valores[p + 'texto.linha'] = ''; a.valores[p + 'texto.destaque'] = ''; }
  }
  if (a.valores[p + 'imagem'] === null) for (const k of Object.keys(a.valores)) if (k.startsWith(p + 'imagem.')) delete a.valores[k];
  trocar(a, novoGesto('apagar')); s({ alvo: null, alvos: [], editando: null });
}
/** Leva a camada para uma posição da ordem completa, do fundo para a frente. */
export function moverCamada(camada: string, passo: 1 | -1) {
  const c = cenaAtual(), todas = [...camadas(c)], vis = camadasDa(c), i = vis.indexOf(camada), vizinha = vis[i + passo]; if (!vizinha) return;
  todas.splice(todas.indexOf(camada), 1); todas.splice(todas.indexOf(vizinha) + (passo > 0 ? 1 : 0), 0, camada); mudar({ [`cenas.${c.id}.ordem`]: todas }, novoGesto('ordem'));
}
/** Itens criados aqui começam com i; os de modelo têm nome próprio e saem quando a pessoa troca de modelo. */
export function porModelo(modelo: ModeloDeCena) {
  const e = g(), antes = doAjuste(e.ajustes, e.cena), limpo = comItens(e.ajustes, e.cena, { ...antes, novos: antes.novos.filter((i) => /^i/.test(i.id)) }), fora = antes.novos.filter((i) => !/^i/.test(i.id)).map((i) => `cenas.${e.cena}.itens.${i.id}.`);
  limpo.valores = Object.fromEntries(Object.entries(e.ajustes.valores).filter(([k]) => !fora.some((f) => k.startsWith(f))));
  const m = aplicarModelo(montar(e.base, limpo).receita, e.cena, modelo), n = doAjuste(limpo, e.cena), a = comItens(limpo, e.cena, { ...n, novos: [...n.novos, ...m.novos] });
  trocar({ ...a, valores: { ...a.valores, ...m.valores } }, novoGesto('modelo')); irParaCena(e.cena);
}

// ---------- voz que chegou depois da montagem ----------
const raizDe = (id: string) => g().ajustes.cenas?.find((c) => c.id === id)?.copiaDe ?? id;
/** Cenas em que o áudio da pasta não é o que o vídeo usa. */
export const vozesNovas = (receita: Receita, vozes: Record<string, Voz>) => receita.cenas.filter((c) => { const v = vozes[raizDe(c.id)]; return v && (!c.voz || c.voz.arquivo !== v.arquivo || Math.abs(c.voz.duracao - v.duracao) > 0.02 || !igual(c.voz.palavras, v.palavras)); }).map((c) => c.id);
export function usarVozes(ids: string[], vozes: Record<string, Voz>) {
  const n: Valores = {}; for (const id of ids) { const c = g().receita.cenas.find((x) => x.id === id)!, v = vozes[raizDe(id)], inicio = c.voz?.inicio ?? 0.1; n[`cenas.${id}.voz`] = { arquivo: v.arquivo, duracao: v.duracao, inicio, palavras: v.palavras }; n[`cenas.${id}.duracao`] = Math.min(20, Math.max(c.duracao, +(inicio + v.duracao + 0.3).toFixed(1))); }
  mudar(n, novoGesto('voz')); irParaCena(g().cena);
}

// ---------- cenas ----------
type Lista = NonNullable<Ajustes['cenas']>;
const listaAtual = (): Lista => { const e = g(), a = e.ajustes.cenas ?? []; return e.receita.cenas.map((c) => a.find((x) => x.id === c.id) ?? { id: c.id }); };
function porLista(cenas: Lista) { const e = g(); trocar({ ...e.ajustes, cenas, conhecidas: e.base.cenas.map((c) => c.id) }, 'cenas' + ++contador); }
export function moverCena(id: string, para: number) { const l = listaAtual(), de = l.findIndex((c) => c.id === id); if (de < 0 || de === para || para < 0 || para >= l.length) return; const [c] = l.splice(de, 1); l.splice(para, 0, c); porLista(l); irParaCena(id); }
export function duplicarCena(id: string) {
  const l = listaAtual(), i = l.findIndex((c) => c.id === id), raiz = l[i].copiaDe ?? id, e = g(); let n = 2; const usados = new Set([...l.map((c) => c.id), ...e.base.cenas.map((c) => c.id), ...Object.keys(e.ajustes.valores).map((c) => c.split('.')[1])]); while (usados.has(`${raiz}-${n}`)) n++;
  const novo = `${raiz}-${n}`; l.splice(i + 1, 0, l[i].nova ? { id: novo, nova: true } : { id: novo, copiaDe: raiz });
  const valores = { ...e.ajustes.valores }; for (const [c, v] of Object.entries(e.ajustes.valores)) if (c.startsWith(`cenas.${id}.`)) valores[c.replace(`cenas.${id}.`, `cenas.${novo}.`)] = v;
  const itens = e.ajustes.itens?.[id] ? { ...e.ajustes.itens, [novo]: structuredClone(e.ajustes.itens[id]) } : e.ajustes.itens;
  trocar({ ...e.ajustes, valores, itens, cenas: l, conhecidas: e.base.cenas.map((c) => c.id) }, 'cenas' + ++contador); irParaCena(novo);
}
export function novaCena(modelo?: ModeloDeCena) {
  const l = listaAtual(), e = g(), i = l.findIndex((c) => c.id === e.cena), usados = new Set([...l, ...e.base.cenas].map((c) => c.id)); let n = 1; while (usados.has(`n${n}`)) n++;
  l.splice(i + 1, 0, { id: `n${n}`, nova: true }); porLista(l); irParaCena(`n${n}`); if (modelo) porModelo(modelo);
}
export function removerCena(id: string) { const l = listaAtual(); if (l.length < 2) return; const i = l.findIndex((c) => c.id === id); porLista(l.filter((c) => c.id !== id)); irParaCena(g().receita.cenas[Math.min(i, l.length - 2)].id); }
export const cenaAtual = () => { const e = g(); return e.receita.cenas.find((c) => c.id === e.cena)!; };
type Trecho = ReturnType<typeof linhaDoTempo>['itens'][number];
/** Momento em que tudo da cena já entrou: é onde se edita. */
export const descansoDe = (i: Trecho) => { const a = agenda(i.cena), ultimo = Math.max(0, ...a.tPalavras, ...a.tDestaques) + a.entrada + 0.1; return i.inicio + Math.min(i.cena.duracao - 0.05, Math.max(i.cena.duracao * 0.72, ultimo)); }; // com narração, a última palavra pode entrar bem no fim
export const itemDe = (id: string) => linhaDoTempo(g().receita).itens.find((i) => i.cena.id === id)!;
export const itemEm = (t: number) => { const it = linhaDoTempo(g().receita).itens; return it.findLast((i) => t >= i.inicio - 1e-6) ?? it[0]; };
export function irParaCena(id: string) { s({ cena: id, alvo: null, alvos: [], editando: null, tocando: false, t: descansoDe(itemDe(id)), gesto: '' }); }
export function irPara(t: number) { const total = linhaDoTempo(g().receita).total; t = Math.max(0, Math.min(total - 0.001, t)); const cena = itemEm(t).cena.id; s({ t, tocando: false, editando: null, ...(cena !== g().cena ? { cena, alvo: null, alvos: [] } : {}) }); }
export function selecionar(alvo: Alvo | null, somar = false) {
  const e = g(), tem = alvo && e.alvos.some((a) => camadaDe(a) === camadaDe(alvo)), alvos = !alvo ? [] : somar ? (tem ? e.alvos.filter((a) => camadaDe(a) !== camadaDe(alvo)) : [...e.alvos, alvo]) : [alvo];
  s({ alvo: somar ? alvos.at(-1) ?? null : alvo, alvos, editando: null, gesto: '', ...(alvo ? { aba: 'cena' as const } : {}) });
}
export const selecionarTudo = () => { const l = camadasDa(cenaAtual()).map(alvoDe); s({ alvos: l, alvo: l.at(-1) ?? null, editando: null, tocando: false }); };

// ---------- notas ----------
let esperaNotas = 0, notasPendentes = false;
export function gravarNotas() { if (!notasPendentes) return; notasPendentes = false; clearTimeout(esperaNotas); const e = g(); api.gravar(e.id, 'notas.json', { ...e.notas, notas: e.notas.notas.filter((n) => n.texto.trim()) }).catch((x) => { notasPendentes = true; avisar('erro', `As notas não foram gravadas: ${x.message}`); }); }
function porNotas(notas: Notas) { s({ notas }); notasPendentes = true; clearTimeout(esperaNotas); esperaNotas = window.setTimeout(gravarNotas, 500); }
/** t é contado a partir do início da cena, para a nota continuar certa quando a ordem muda. */
export function criarNota(x: number, y: number, alvo?: Nota['alvo'], texto = '') { const e = g(), n: Nota = { id: 'n' + Date.now().toString(36), cena: e.cena, t: +(e.t - itemDe(e.cena).inicio).toFixed(2), x: Math.round(x), y: Math.round(y), ...(alvo ? { alvo } : {}), texto, situacao: 'aberta' }; porNotas({ ...e.notas, notas: [...e.notas.notas, n] }); s({ pondoNota: false, aba: 'notas', notaAberta: n.id }); }
export const mudarNota = (id: string, x: Partial<Nota>) => porNotas({ ...g().notas, notas: g().notas.notas.map((n) => (n.id === id ? { ...n, ...x } : n)) });
export const apagarNota = (id: string) => porNotas({ ...g().notas, notas: g().notas.notas.filter((n) => n.id !== id) });
export const mudarLivre = (livre: string) => porNotas({ ...g().notas, livre });
/** O Claude só muda a situação. O texto que a pessoa está escrevendo agora não é trocado. */
export function receberNotas(d: Notas | undefined) { if (!d) return; const e = g(), sit = new Map(d.notas.map((n) => [n.id, n.situacao])); s({ notas: { ...e.notas, notas: e.notas.notas.map((n) => (sit.has(n.id) ? { ...n, situacao: sit.get(n.id)! } : n)) } }); }
export const contarPedidos = (n: Notas) => n.notas.filter((x) => x.situacao === 'aberta' && x.texto.trim()).length + (n.livre.trim() ? 1 : 0);
