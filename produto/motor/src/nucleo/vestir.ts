// Aplica estilo, desenho e opções à receita. A montagem usa na criação e as edições usam ao trocar: é a mesma conta nos dois casos.
import { corDe, ItemEsquema, MAXIMOS, OPCOES, PersonagemEsquema, type Receita } from './receita';
import { contraste } from './catalogo';
import { sorteio } from './tempo';
import { desenhoDe, estiloDe, idDoDesenho, opcoesValidas, padroesDoEstilo, TAMANHOS, type Contexto, type Opcoes } from '../estilos'; import { juntar } from '../estilos/pecas'; import { combinar } from '../estilos/combinacao';

const matiz = (hex: string, graus: number) => { // mesma força da cor de destaque, em outro matiz
  const n = parseInt(hex.slice(1), 16), [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2; let h = d ? (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 20;
  const g0 = (h + graus) % 360; h = g0 > 64 && g0 < 152 ? (h + 318) % 360 : g0; const s = Math.min(0.76, Math.max(0.6, d ? d / (1 - Math.abs(2 * l - 1)) : 0)), L = Math.min(0.64, Math.max(0.5, l)), a = s * Math.min(L, 1 - L), f = (k: number) => { const q = (k + h / 30) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(q - 3, 9 - q, 1)))).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`;
};
/** Estilo que vale na cena, e as opções dele. */
export const estiloDaCena = (r: Receita, c: Receita['cenas'][number]) => { const e = estiloDe(c.estilo ?? r.estilo.animacao); return { e, principal: e.id === r.estilo.animacao, opcoes: opcoesValidas(e.id, { ...(e.id === r.estilo.animacao ? r.estilo.opcoes : {}), ...c.opcoes }) }; };
const desenhoDaCena = (r: Receita, c: Receita['cenas'][number]) => { const { e } = estiloDaCena(r, c), d = r.estilo.desenho, livre = e.desenhosRecomendados.includes('texto-formas'); return livre && e.id !== r.estilo.animacao && !c.imagem ? 'texto-formas' : d === 'texto-formas' && !livre ? e.desenhoPadrao : d; };
const ACOES = ['acenar', 'falar', 'apontar', 'comemorar', 'pensar', 'pular'];
const chato = (s: string) => s.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[^a-z0-9 ]/g, '');
function contexto(r: Receita, i: number): Contexto {
  const c = r.cenas[i], { principal, opcoes, e } = estiloDaCena(r, c), alvo = c.imagem?.arquivo ?? r.cenas.find((x) => x.imagem)?.imagem?.arquivo ?? r.personagens[0]?.arquivo, N = +(opcoes['quantidade-de-camadas'] ?? 5), arquivos = [...new Set(r.cenas.slice(i).concat(r.cenas.slice(0, i)).flatMap((x) => (x.imagem ? [x.imagem.arquivo] : [])))];
  return { r, c, i, primeira: i === 0, ultima: i === r.cenas.length - 1 && i > 0, opcoes, desenho: desenhoDaCena(r, c), principal, duracao: c.duracao, fatias: !r.produto.camadas.length,
    camadas: r.produto.camadas.length ? r.produto.camadas : alvo ? Array.from({ length: N }, (_, k) => ({ arquivo: alvo, nome: '', beneficio: '', numero: '', preco: '', largura: 1, recorte: { topo: (N - 1 - k) / N, base: k / N, esq: 0, dir: 0 } })) : [],
    ditos: c.atores.length > 0, atores: c.atores.length ? c.atores.filter((a) => r.personagens.some((p) => p.id === a.id)) : (c.imagem && r.personagens.some((p) => p.arquivo === c.imagem!.arquivo) ? [r.personagens.find((p) => p.arquivo === c.imagem!.arquivo)!] : []).concat(r.personagens).filter((p, k, l) => l.indexOf(p) === k).map((p, k) => ({ id: p.id, acao: ACOES[(i + k * 2) % ACOES.length], pose: '' })),
    acabamento: (d) => { Object.assign(principal ? r.estilo : c.acabamento, d); if (principal) for (const k of Object.keys(d)) (c.acabamento as any)[k] = null; }, dito: (t) => { const w = chato(t).split(' ').filter((z) => z.length > 2), p = c.voz?.palavras.find((q) => w.includes(chato(q.texto))); return p ? +(c.voz!.inicio + p.de).toFixed(2) : null; }, ids: (g) => c.itens.filter((z) => z.id.startsWith(`e-${g}-`)).map((z) => z.id), letras: c.texto.destaque.length, imagens: arquivos, sorte: (n) => sorteio(r.semente * 17 + i * 389 + n * 53)(), cor: (n) => corDe(r.paleta, n), contraste,
    item: (grupo, d) => { let n = 1; while (c.itens.some((x) => x.id === `e-${grupo}-${n}`)) n++; const x = ItemEsquema.safeParse({ ...d, id: `e-${grupo}-${n}` }); if (!x.success) throw new Error(`Item do estilo inválido: ${x.error.message}`); if (c.itens.length < MAXIMOS.itens) c.itens.push(x.data); },
    limpar: (grupo) => { c.itens = c.itens.filter((x) => !x.id.startsWith(`e-${grupo}-`)); } };
}
function tratar(r: Receita) { const ponto = TAMANHOS[r.estilo.ponto] ?? 12; for (const c of r.cenas) { const d = desenhoDe(desenhoDaCena(r, c)); if (c.imagem) Object.assign(c.imagem, { tratamento: d.tratamento, ponto }); for (const i of c.itens) if (i.tipo === 'imagem' && i.id.startsWith('e-')) Object.assign(i, { tratamento: d.tratamento, ponto }); } }
const extras = (r: Receita) => { while (r.paleta.extras.length < 2) r.paleta.extras.push(matiz(r.paleta.destaque, r.paleta.extras.length ? 48 : 165)); };

/** Estilos de personagem: a imagem de cada cena vira personagem quando o roteiro não disse quem são. */
const PEDE_ATOR = ['cartoon-articulado', 'animacao-classica'];
function elenco(r: Receita) { if (r.personagens.length || !r.cenas.some((c) => PEDE_ATOR.includes(c.estilo ?? r.estilo.animacao) || c.junto.includes('personagem'))) return; [...new Set(r.cenas.flatMap((c) => (c.imagem ? [c.imagem.arquivo] : [])))].slice(0, 8).forEach((arquivo, k) => r.personagens.push(PersonagemEsquema.parse({ id: `p${k + 1}`, arquivo }))); }
function vestirCena(r: Receita, i: number) {
  const c = r.cenas[i]; c.itens = c.itens.filter((x) => !x.id.startsWith('e-')); Object.assign(c.texto, { modo: 'padrao', realce: 'nenhum', pulso: 1, balanco: 1, cor: 'auto', corDestaque: 'auto', sombra: 0, x: 60, largura: 960, tamanho: 1 }); c.partes.imagem.oculto = false; c.acabamento = { grao: null, sombra: null, bordas: null }; c.cadencia = 'lisa'; c.fantasma = ''; c.textura = 'nenhuma'; Object.assign(c.iluminacao, { tipo: 'nenhuma', forca: 1, x: 540, y: 1080, filtro: 'nenhum' });
  if (c.imagem) Object.assign(c.imagem, { cobrir: false, veu: 0, contorno: 0, sombra: 'auto', desfoque: 0, moldura: 'nenhuma', rotacao: 0, recorte: { topo: 0, base: 0, esq: 0, dir: 0 } }); const { e } = estiloDaCena(r, c), x = contexto(r, i); e.base(x); for (const o of e.opcoes) e.regras[o.id](x, x.opcoes[o.id]); for (const j of c.junto) juntar(x, j); if (r.estilo.combinacao) combinar(x);
}
/** Veste o vídeo inteiro: o estilo principal dá paleta, fontes, desenho e acabamento, e cada cena pode usar outro estilo. Conteúdo, voz, duração e itens da pessoa ficam como estão. */
export function vestir(r: Receita, estilo: string, desenho?: string, opcoes?: Opcoes) {
  const e = estiloDe(estilo); r.estilo.animacao = e.id as Receita['estilo']['animacao']; r.estilo.desenho = idDoDesenho(desenho ?? e.desenhoPadrao); r.estilo.opcoes = opcoesValidas(e.id, opcoes); r.estilo.bordas = 'rasgado'; r.estilo.sombra = 1; r.audio.musica = e.trilha; extras(r);
  if (r.estilo.desenho === 'texto-formas' && !e.desenhosRecomendados.includes('texto-formas')) r.estilo.desenho = e.desenhoPadrao;
  elenco(r); r.cenas.forEach((_, i) => vestirCena(r, i)); tratar(r); return r;
}
/** Troca só o que mudou, sem desfazer o que o Claude refinou no resto. */
export function trocarEstilo(r: Receita, m: { animacao?: string; desenho?: string; ponto?: string; opcoes?: Opcoes; cenas?: Record<string, { estilo?: string | null; opcoes: Opcoes; junto?: string[] }> }) {
  const outras = new Set<number>(), so = new Map<number, Opcoes>(); r.cenas.forEach((c, i) => { const q = m.cenas?.[c.id]; if (!q) return; const antes = estiloDaCena(r, c).e.id, a = JSON.stringify(c.junto); if (q.estilo !== undefined) { const id = q.estilo && estiloDe(q.estilo).id; c.estilo = id && id !== (m.animacao ?? r.estilo.animacao) ? (id as Receita['estilo']['animacao']) : null; } if (q.junto) c.junto = q.junto.filter((j) => (OPCOES.junto as readonly string[]).includes(j)) as typeof c.junto; if (estiloDaCena(r, c).e.id !== antes) { c.opcoes = {}; outras.add(i); } if (JSON.stringify(c.junto) !== a) outras.add(i); if (Object.keys(q.opcoes).length) so.set(i, q.opcoes); });
  if (m.ponto) r.estilo.ponto = m.ponto as 'medio'; const novo = m.animacao && estiloDe(m.animacao).id !== r.estilo.animacao; if (novo) { so.forEach((o, i) => Object.assign(r.cenas[i].opcoes, o)); return vestir(r, m.animacao!, m.desenho, { ...padroesDoEstilo(m.animacao!), ...m.opcoes }); }
  const e = estiloDe(r.estilo.animacao), antes = r.cenas.map((c) => estiloDaCena(r, c).opcoes); if (m.desenho) { const d = idDoDesenho(m.desenho); if (d !== 'texto-formas' || e.desenhosRecomendados.includes(d)) r.estilo.desenho = d; }
  r.estilo.opcoes = opcoesValidas(e.id, { ...r.estilo.opcoes, ...m.opcoes }); so.forEach((o, i) => Object.assign(r.cenas[i].opcoes, o)); extras(r); elenco(r);
  r.cenas.forEach((c, i) => {
    const { e: s, opcoes: agora } = estiloDaCena(r, c), mudou = s.opcoes.filter((o) => antes[i][o.id] !== agora[o.id]); if (outras.has(i) || (mudou.length && (c.junto.length || r.estilo.combinacao))) { vestirCena(r, i); return; }
    const x = contexto(r, i); if (m.desenho) { s.aoDesenhar?.(x); if (s.id === 'tipografia-animada') s.regras.fundo(x, agora.fundo); } for (const o of mudou) s.regras[o.id](x, agora[o.id]); if (mudou.some((o) => ['visual', 'composicao'].includes(o.id))) s.regras.bordas?.(x, agora.bordas);
  }); tratar(r); return r;
}

const semEscolhas = (r: Receita) => JSON.stringify(r, (k, v) => (k === 'opcoes' || k === 'junto' ? undefined : v));
/** Diz se a mudança altera alguma coisa neste vídeo. O painel não mostra opção que não muda nada, como "3 personagens" em história com dois. */
export function mudaAlgo(r: Receita, m: Parameters<typeof trocarEstilo>[1], antes = semEscolhas(trocarEstilo(structuredClone(r), {}))) { return semEscolhas(trocarEstilo(structuredClone(r), m)) !== antes; }
