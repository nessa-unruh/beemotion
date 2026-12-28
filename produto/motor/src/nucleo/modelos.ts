// Modelos de cena: composições prontas. Mudam a posição do que existe e acrescentam itens, sem apagar conteúdo.
import { criarItem, type Item, type Receita } from './receita';
export const MODELOS_DE_CENA = [
  { id: 'padrao', nome: 'Título em cima', descricao: 'Texto no topo e imagem embaixo' },
  { id: 'texto-embaixo', nome: 'Título embaixo', descricao: 'Imagem no alto e texto na parte de baixo' },
  { id: 'imagem-grande', nome: 'Imagem dominante', descricao: 'Imagem enorme e texto curto por cima' },
  { id: 'so-texto', nome: 'Só texto', descricao: 'Palavra gigante, sem imagem' },
  { id: 'citacao', nome: 'Citação', descricao: 'Frase centralizada com aspas grandes' },
  { id: 'lista', nome: 'Lista', descricao: 'Título e três itens que entram em sequência' },
  { id: 'numero', nome: 'Número', descricao: 'Um número enorme com explicação' },
  { id: 'comparar', nome: 'Antes e depois', descricao: 'Duas metades com rótulos' },
  { id: 'legenda', nome: 'Legenda falada', descricao: 'Imagem no centro e a fala acompanhando a voz' },
  { id: 'chamada', nome: 'Chamada final', descricao: 'Título e botão que pulsa' },
] as const;
export type ModeloDeCena = (typeof MODELOS_DE_CENA)[number]['id'];

/** Devolve o que gravar em ajustes: `valores` por caminho e `novos` itens da cena. */
export function aplicarModelo(r: Receita, cenaId: string, modelo: ModeloDeCena): { valores: Record<string, unknown>; novos: Item[] } {
  const c = r.cenas.find((x) => x.id === cenaId); if (!c) return { valores: {}, novos: [] };
  const v: Record<string, unknown> = {}, novos: Item[] = [], por = (k: string, x: unknown) => { v[`cenas.${cenaId}.${k}`] = x; }, usados = new Set(c.itens.map((i) => i.id));
  const item = (d: Parameters<typeof criarItem>[0]) => { let id = d.id, n = 2; while (usados.has(id)) id = `${d.id}-${n++}`; usados.add(id); novos.push(criarItem({ ...d, id })); };
  const texto = (y: number, alt: number, modo = 'padrao', tam = 1) => { por('texto.x', 60); por('texto.y', y); por('texto.alturaMax', alt); por('texto.modo', modo); por('texto.tamanho', tam); por('partes.texto.oculto', false); }, imagem = (x: number, y: number, e: number) => { if (c.imagem) { por('imagem.x', x); por('imagem.y', y); por('imagem.escala', e); por('partes.imagem.oculto', false); } }, forma = (tipo: string, tam = 800) => { por('forma.tipo', tipo); por('forma.tamanho', tam); por('forma.dx', 0); por('forma.dy', 0); };
  const esconder = () => { if (c.imagem) por('partes.imagem.oculto', true); por('forma.tipo', 'nenhuma'); };
  switch (modelo) {
    case 'padrao': texto(374, 480); imagem(540, 1380, 0.94); break;
    case 'texto-embaixo': texto(1010, 400); imagem(540, 700, 0.72); if (c.forma.tipo !== 'nenhuma') forma(c.forma.tipo, 640); break;
    case 'imagem-grande': texto(374, 300, 'padrao', 0.8); imagem(540, 1200, 1.45); por('forma.tipo', 'nenhuma'); break;
    case 'so-texto': esconder(); texto(480, 900, 'gigante'); break;
    case 'citacao': esconder(); texto(700, 620); item({ id: 'aspas', tipo: 'texto', texto: '“', x: 190, y: 560, tamanho: 420, largura: 400, modo: 'bloco', cor: 'destaque', fundo: 'nenhum', entrada: { tipo: 'impacto' } }); break;
    case 'lista': esconder(); texto(374, 300); ['Primeiro ponto', 'Segundo ponto', 'Terceiro ponto'].forEach((t, i) => { item({ id: `marca-${i + 1}`, tipo: 'forma', forma: 'circulo', x: 120, y: 900 + i * 190, largura: 64, altura: 64, cor: 'destaque', inicio: 0.6 + i * 0.5 }); item({ id: `ponto-${i + 1}`, tipo: 'texto', texto: t, papel: 'texto', x: 600, y: 900 + i * 190, largura: 800, tamanho: 72, alinhar: 'esquerda', inicio: 0.65 + i * 0.5, entrada: { tipo: 'deslizar' } }); }); break;
    case 'numero': esconder(); texto(1130, 300, 'padrao', 0.8); item({ id: 'numero', tipo: 'texto', texto: '3', x: 540, y: 760, tamanho: 600, largura: 960, modo: 'letra', cor: 'destaque', fundo: 'nenhum', entrada: { tipo: 'crescer', curva: 'back.out' }, enfase: { tipo: 'pulsar' } }); break;
    case 'comparar': esconder(); texto(374, 260, 'padrao', 0.8); item({ id: 'metade', tipo: 'forma', forma: 'quadrado', x: 810, y: 1330, largura: 540, altura: 1220, cor: 'destaque', profundidade: 0, entrada: { tipo: 'deslizar', direcao: 'direita' } }); ['Antes', 'Depois'].forEach((t, i) => item({ id: i ? 'depois' : 'antes', tipo: 'texto', texto: t, x: i ? 810 : 270, y: 900, largura: 460, tamanho: 120, fundo: 'tinta', cor: 'papel', inicio: 0.4 + i * 0.5 })); por('ordem', ['metade', 'forma', 'imagem', 'texto']); break;
    case 'legenda': texto(374, 300); por('partes.texto.oculto', true); imagem(540, 830, 0.9); item({ id: 'legenda', tipo: 'texto', modo: 'legenda', x: 540, y: 1370, largura: 900, tamanho: 96 }); break;
    case 'chamada': texto(420, 520); if (c.imagem) imagem(540, 1200, 0.55); por('forma.tipo', 'nenhuma'); item({ id: 'botao', tipo: 'texto', texto: 'Saiba mais', x: 540, y: 1440, tamanho: 84, largura: 700, modo: 'bloco', fundo: 'destaque', inicio: 0.7, entrada: { tipo: 'crescer', curva: 'back.out' }, enfase: { tipo: 'pulsar' } }); break;
  }
  return { valores: v, novos };
}
