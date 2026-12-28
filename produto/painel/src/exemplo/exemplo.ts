// Vídeo de exemplo da tela de criação. Cada animação tem um tema próprio; as imagens foram feitas por código para este projeto.
import mulher from './mulher.webp'; import estatua from './estatua.webp'; import flor from './flor.webp'; import moeda from './moeda.webp'; import banco from './banco.webp'; import relogio from './relogio.webp';
import type { Pedido, Roteiro } from '../tipos';
import { historiaDe, imagemDaHistoria, pontosDaHistoria, roteiroDaHistoria, type NomeHistoria } from './historias';
import { desenhoDe, montarReceita, type Receita } from '../motor';
import { cenaDe } from '../estilo/amostras';

export const FOTOS = { mulher, estatua, flor, moeda, banco, relogio };
type Foto = keyof typeof FOTOS; export type Tema = { titulo: string; cenas: [string, string, Foto | null][] };
export const TEMAS = {
  autoria: { titulo: 'Comece hoje', cenas: [['Você não precisa de', 'permissão.', 'mulher'], ['Precisa de', 'tempo.', 'relogio'], ['E de uma ideia', 'que fique.', 'estatua'], ['Então comece', 'hoje.', 'mulher']] },
  discos: { titulo: 'Feira de discos', cenas: [['Sábado tem', 'feira de discos.', null], ['São mais de', 'mil vinis', null], ['Com troca e', 'som ao vivo.', null], ['Entrada', 'grátis.', null]] },
  juros: { titulo: 'Dinheiro parado', cenas: [['Dinheiro parado', 'encolhe.', 'moeda'], ['Todo mês,', 'um pouco.', 'relogio'], ['E o banco', 'agradece.', 'banco'], ['Faça render', 'agora.', 'moeda']] },
  primavera: { titulo: 'Coleção de primavera', cenas: [['Chegou a', 'primavera.', 'flor'], ['Cores que', 'vestem bem.', 'mulher'], ['Peças', 'únicas.', 'estatua'], ['Só até', 'domingo.', 'relogio']] },
} satisfies Record<string, Tema> as Record<'autoria' | 'discos' | 'juros' | 'primavera', Tema>;
const temaDe = (p: Pedido) => (p.estilo === 'colagem-grafica' ? TEMAS.primavera : p.estilo === 'poster-editorial' ? TEMAS.autoria : p.desenho === 'texto-formas' ? TEMAS.discos : TEMAS.juros);
export const roteiroDe = (t: Tema): Roteiro => ({ versao: 1, revisao: 1, titulo: t.titulo, cenas: t.cenas.map(([linha, destaque, imagem], i) => ({ id: `c${i + 1}`, fala: '', quem: 'narrador', linha, destaque, etiqueta: t.titulo, imagem, movimento: '', duracaoPrevista: 2.4 })) });

export const urlExemplo = (c: string) => c.startsWith('historia/') ? imagemDaHistoria(c.split('/')[1] as NomeHistoria, c.split('/')[2]) : FOTOS[c as Foto] ?? cenaDe(c.replace('desenho/', '')) ?? '';
export function receitaExemplo(p: Pedido): Receita {
  const h = historiaDe(p); if (h) { const r = roteiroDaHistoria(h), fim = r.cenas.at(-1)!; if (p.marca.arroba) fim.etiqueta = p.marca.arroba.slice(0, 34); if (p.marca.chamada) { fim.linha = ''; fim.destaque = p.marca.chamada.slice(0, 36); } return JSON.parse(JSON.stringify(montarReceita({ pedido: { ...p, voz: { modo: 'sem', quem: [] }, duracaoMedia: 12 }, roteiro: r, vozes: {}, imagens: [], personagens: pontosDaHistoria(h) })).replace(/"imagens\/([a-z0-9-]+)\.png"/g, (_, n) => `"historia/${h}/${n}"`)) as Receita; }
  const t = temaDe(p), r = roteiroDe(t), fim = r.cenas[3], d = desenhoDe(p.desenho);
  if (p.marca.arroba) fim.etiqueta = p.marca.arroba.slice(0, 34);
  if (p.marca.chamada) { fim.linha = ''; fim.destaque = p.marca.chamada.slice(0, 36); }
  // o nome do arquivo passa a ser o da foto, para a prévia só recarregar o que mudou. Desenho gerado usa a cena de amostra dele.
  const m = JSON.stringify(montarReceita({ pedido: { ...p, voz: { modo: 'sem', quem: [] }, duracaoMedia: 10 }, roteiro: r, vozes: {}, imagens: [] })).replace(/"imagens\/c(\d)\.png"/g, (_, n) => JSON.stringify(d.motor || d.id === 'foto-realista' ? t.cenas[+n - 1][2] : `desenho/${d.id}`));
  return JSON.parse(m) as Receita;
}
