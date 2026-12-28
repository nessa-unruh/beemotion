// Aplica estilo, desenho e opções à receita. A montagem usa na criação e as edições usam ao trocar: é a mesma conta nos dois casos.
import { corDe, ItemEsquema, MAXIMOS, type Receita } from './receita';
import { contraste } from './catalogo';
import { sorteio } from './tempo';
import { desenhoDe, estiloDe, idDoDesenho, opcoesValidas, padroesDoEstilo, TAMANHOS, type Contexto, type Opcoes } from '../estilos';

const matiz = (hex: string, graus: number) => { // mesma força da cor de destaque, em outro matiz
  const n = parseInt(hex.slice(1), 16), [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2; let h = d ? (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 20;
  h = (h + graus) % 360; const s = Math.max(0.62, d ? d / (1 - Math.abs(2 * l - 1)) : 0), L = Math.min(0.66, Math.max(0.5, l)), a = s * Math.min(L, 1 - L), f = (k: number) => { const q = (k + h / 30) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(q - 3, 9 - q, 1)))).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`;
};
function contexto(r: Receita, i: number): Contexto {
  const c = r.cenas[i], arquivos = [...new Set(r.cenas.slice(i).concat(r.cenas.slice(0, i)).flatMap((x) => (x.imagem ? [x.imagem.arquivo] : [])))];
  return { r, c, i, primeira: i === 0, ultima: i === r.cenas.length - 1 && i > 0, opcoes: r.estilo.opcoes, desenho: r.estilo.desenho, letras: c.texto.destaque.length, imagens: arquivos, sorte: (n) => sorteio(r.semente * 17 + i * 389 + n * 53)(), cor: (n) => corDe(r.paleta, n), contraste,
    item: (grupo, d) => { let n = 1; while (c.itens.some((x) => x.id === `e-${grupo}-${n}`)) n++; const x = ItemEsquema.safeParse({ ...d, id: `e-${grupo}-${n}` }); if (!x.success) throw new Error(`Item do estilo inválido: ${x.error.message}`); if (c.itens.length < MAXIMOS.itens) c.itens.push(x.data); },
    limpar: (grupo) => { c.itens = c.itens.filter((x) => !x.id.startsWith(`e-${grupo}-`)); } };
}
function tratar(r: Receita) { const d = desenhoDe(r.estilo.desenho), ponto = TAMANHOS[r.estilo.ponto] ?? 12; for (const c of r.cenas) { if (c.imagem) Object.assign(c.imagem, { tratamento: d.tratamento, ponto }); for (const i of c.itens) if (i.tipo === 'imagem' && i.id.startsWith('e-')) Object.assign(i, { tratamento: d.tratamento, ponto }); } }
const extras = (r: Receita) => { while (r.paleta.extras.length < 2) r.paleta.extras.push(matiz(r.paleta.destaque, r.paleta.extras.length ? 48 : 165)); };

/** Veste o vídeo inteiro com um estilo. Conteúdo, voz e duração ficam como estão; itens da pessoa também. */
export function vestir(r: Receita, estilo: string, desenho?: string, opcoes?: Opcoes) {
  const e = estiloDe(estilo); r.estilo.animacao = e.id as Receita['estilo']['animacao']; r.estilo.desenho = idDoDesenho(desenho ?? e.desenhoPadrao); r.estilo.opcoes = opcoesValidas(e.id, opcoes); r.estilo.bordas = 'rasgado'; r.estilo.sombra = 1; r.audio.musica = e.trilha; extras(r);
  if (r.estilo.desenho === 'texto-formas' && !e.desenhosRecomendados.includes('texto-formas')) r.estilo.desenho = e.desenhoPadrao;
  r.cenas.forEach((c, i) => { c.itens = c.itens.filter((x) => !x.id.startsWith('e-')); Object.assign(c.texto, { modo: 'padrao', realce: 'nenhum', pulso: 1, balanco: 1, cor: 'auto', corDestaque: 'auto' }); c.partes.imagem.oculto = false; if (c.imagem) Object.assign(c.imagem, { cobrir: false, veu: 0, contorno: 0 }); const x = contexto(r, i); e.base(x); for (const o of e.opcoes) e.regras[o.id](x, r.estilo.opcoes[o.id]); });
  tratar(r); return r;
}
/** Troca só o que mudou, sem desfazer o que o Claude refinou no resto. */
export function trocarEstilo(r: Receita, m: { animacao?: string; desenho?: string; ponto?: string; opcoes?: Opcoes }) {
  if (m.ponto) r.estilo.ponto = m.ponto as 'medio'; const novo = m.animacao && estiloDe(m.animacao).id !== r.estilo.animacao; if (novo) return vestir(r, m.animacao!, m.desenho, { ...padroesDoEstilo(m.animacao!), ...m.opcoes });
  const e = estiloDe(r.estilo.animacao), antes = opcoesValidas(e.id, r.estilo.opcoes), agora = opcoesValidas(e.id, { ...antes, ...m.opcoes }), mudou = e.opcoes.filter((o) => antes[o.id] !== agora[o.id]); if (m.desenho) { const d = idDoDesenho(m.desenho); if (d !== 'texto-formas' || e.desenhosRecomendados.includes(d)) r.estilo.desenho = d; }
  if (mudou.length) extras(r); r.estilo.opcoes = agora; r.cenas.forEach((_, i) => { const x = contexto(r, i); if (m.desenho) { e.aoDesenhar?.(x); if (e.id === 'tipografia-animada') e.regras.fundo(x, agora.fundo); } for (const o of mudou) e.regras[o.id](x, agora[o.id]); if (mudou.some((o) => ['visual', 'composicao'].includes(o.id))) e.regras.bordas?.(x, agora.bordas); });
  if (m.desenho || m.ponto || mudou.length) tratar(r); return r;
}
