// Combinações prontas: um estilo de personagem com o produto dentro da história. O vídeo continua um só: mesma paleta, letras, fundos, luz e fio condutor.
// O produto pode ser qualquer um. Quem decide como mostrar é o Claude, em `contato` de cada cena.
import type { Contexto } from './tipos'; import { arrumar, chaoLiso, legivelEm, porAtores, porCenario, porProduto } from './pecas';

export const COMBINACOES = [
  { id: 'animacao-produto', nome: 'Animação + produto', como: 'O personagem encontra, toca e abre o produto dentro da história', estilos: ['animacao-classica', 'cartoon-articulado', 'massinha', 'cartoon-anos-40', 'desenho-tv-anos-60', 'ilustracao-vintage', 'retro-anos-30'], pronto: true },
  { id: 'mascote-produto', nome: 'Mascote + produto', como: 'O mascote da marca apresenta o produto', estilos: ['mascote-apresentador'], pronto: true },
] as const;
/** Como o personagem e o produto se encontram na cena. */
export const CONTATOS = ['auto', 'sem', 'chega', 'ao-lado', 'abre', 'detalhe', 'em-cima'] as const;
const CHAO = 1640;

function contatoDe(x: Contexto) {
  const p = x.r.produto, tem = p.camadas.length || p.inteiro; if (!tem) return 'sem'; const v = x.c.contato;
  if (v !== 'auto') return v === 'abre' && p.camadas.length < 2 ? 'ao-lado' : v === 'detalhe' && !p.detalhes.length ? 'ao-lado' : v;
  return x.primeira ? 'sem' : x.i === 1 ? 'chega' : x.ultima ? 'ao-lado' : [...(p.camadas.length > 1 ? (['abre'] as const) : []), ...(p.detalhes.length ? (['detalhe'] as const) : []), 'em-cima' as const][(x.i - 2) % (1 + +(p.camadas.length > 1) + +!!p.detalhes.length)];
}
export function combinar(x: Contexto) {
  const { c, r } = x, { inteiro, detalhes, efeito, camadas, nome } = r.produto, jeito = contatoDe(x);
  // o mundo é o mesmo do começo ao fim: corte seco, sem forma nem textura de outro estilo
  c.forma.tipo = 'nenhuma'; c.textura = 'nenhuma'; c.fantasma = ''; c.transicao = { tipo: 'corte', duracao: 0.4 }; c.particulas = jeito === 'sem' ? 'nenhuma' : efeito;
  x.limpar('efe'); x.limpar('vel'); const foto = !!c.cenario; if (!foto) { c.fundo = 'destaque'; c.textura = 'raios'; } // sem foto de cenário, o fundo é gráfico e também não muda
  const letra = foto ? 'papel' : legivelEm(x, x.cor(c.fundo)), mundo = () => { if (!foto) chaoLiso(x, CHAO - 90, letra === 'papel' ? 'tinta' : 'papel'); }; Object.assign(c.texto, { cor: letra, corDestaque: letra, realce: 'nenhum', sombra: foto ? 1 : 0 });
  if (jeito !== 'sem') {
    const n = camadas.length, temAtor = x.atores.length > 0, pilha = 0.44 + 0.136 * (n - 1), cx = jeito === 'em-cima' || jeito === 'detalhe' || !temAtor ? 540 : jeito === 'abre' ? 510 : 745, alt = { chega: 640, 'ao-lado': 600, abre: 520, 'em-cima': 540, detalhe: 900 }[jeito], W = jeito === 'abre' ? 400 : Math.min(alt * 0.9, alt / pilha);
    porCenario(x, { desfoque: { chega: 0, 'ao-lado': 3, abre: 6, 'em-cima': 4, detalhe: 18 }[jeito], profundidade: 0.4 }); mundo();
    x.limpar('cam'); x.limpar('eti'); x.limpar('fio'); x.limpar('voa');
    // produto fechado: a foto inteira, quando existe, ou as camadas empilhadas
    if (inteiro) x.item('cam', { tipo: 'imagem', nome: nome || 'Produto', arquivo: inteiro, x: cx, y: jeito === 'detalhe' ? 1710 : CHAO, apoio: 'base', escala: +((alt * 1.06) / 940).toFixed(3), profundidade: 1, sombra: 'chao', inicio: jeito === 'chega' ? 0.15 : 0, entrada: jeito === 'chega' ? { tipo: 'deslizar', direcao: 'cima', duracao: 0.5, curva: 'back.out' } : { tipo: 'nenhuma' }, som: jeito === 'chega' ? 'impacto' : 'nenhum',
      ...(jeito === 'abre' ? { fim: 0.62, saida: { tipo: 'sumir', duracao: 0.12 } } : jeito === 'detalhe' ? { caminho: { tipo: 'abrir', escala: 1.07, inicio: 0, duracao: 3, curva: 'cubic.out' } } : {}) });
    const partes = inteiro ? jeito === 'abre' : jeito !== 'detalhe' || n > 0, id0 = x.ids('cam')[0];
    if (partes && n) {
      const antes = c.itens.filter((i) => i.id === id0 && inteiro); // porProduto limpa o grupo: guarda a foto inteira
      porProduto(x, { cx, base: jeito === 'detalhe' ? 1700 : CHAO, larg: W, abre: jeito === 'abre' ? Math.max(120, Math.min(600, CHAO - 790 - W * pilha)) : jeito === 'em-cima' ? 110 : 0, mov: jeito === 'abre' ? 'desmontar' : jeito === 'em-cima' ? 'montar' : 'parado', etiqueta: jeito === 'abre' ? 'nome' : 'sem-etiqueta', lado: 1, quantas: n, foco: false, em: 0.55, noChao: true, entra: jeito === 'chega' ? 'cai' : 'pronto', fechaEm: 0.5, tamanhoDaEtiqueta: Math.round(Math.max(26, Math.min(44, 266 / (0.62 * Math.max(4, ...camadas.map((q) => q.nome.length)))))) });
      if (antes.length) { for (const i of c.itens) if (i.id.startsWith('e-cam-')) { i.inicio = 0.5; i.entrada.tipo = 'surgir'; i.entrada.duracao = 0.12; } antes[0].id = 'e-fun-9'; c.itens.push(antes[0]); }
    }
    const alvo = c.itens.find((i) => i.id === (inteiro && jeito !== 'abre' ? id0 : x.ids('cam').at(-1)))!;
    if (jeito === 'detalhe') { // etiqueta presa no lugar da foto em que a característica aparece
      const so = detalhes.filter((d) => d.id === c.camada), lista = (so.length ? so : detalhes).slice(0, 3), passo = Math.max(0.45, (x.duracao - 1.1) / lista.length);
      lista.forEach((d, k) => { const t = +(0.4 + k * passo).toFixed(2), preso = { x: alvo.x, y: alvo.y, prende: alvo.id, prendeEm: 'ponto', noPonto: d.ponto, inicio: t, profundidade: 1 };
        x.item('fio', { ...preso, tipo: 'forma', nome: 'Marca', forma: 'anel', largura: 64, altura: 64, cor: 'papel', som: 'nenhum', entrada: { tipo: 'crescer', duracao: 0.3, curva: 'back.out' }, enfase: { tipo: 'pulsar', intensidade: 0.7 } });
        x.item('eti', { ...preso, y: alvo.y + 78, tipo: 'texto', nome: `Etiqueta ${d.texto}`, texto: d.texto, largura: 520, tamanho: 50, papel: 'texto', modo: 'bloco', fundo: 'papel', cor: 'tinta', som: 'toque', entrada: { tipo: 'crescer', duracao: 0.35, curva: 'back.out' } }); });
    }
    // o gesto do personagem é o que move o produto
    if (temAtor && jeito !== 'detalhe') {
      const h = { chega: 760, 'ao-lado': 860, abre: 760, 'em-cima': 460 }[jeito], quantos = jeito === 'em-cima' ? 1 : Math.min(2, x.atores.length), a = x.atores[0];
      porAtores(x, { chao: CHAO, altura: quantos > 1 ? h / 0.86 : h, quantos, exagero: 1.2, traco: 0, xs: jeito === 'em-cima' ? [540] : quantos > 1 ? [270, 545] : [jeito === 'abre' ? 195 : 285], entra: 'surgir', acoes: [jeito === 'abre' ? 'apontar' : 'comemorar'] });
      const eu = c.itens.find((i) => i.id === 'e-ator-1')!; eu.entrada.tipo = 'nenhuma'; eu.inicio = 0;
      if (jeito === 'chega') { eu.acao = 'parado'; eu.depois = { em: 0.62, pose: a.pose, acao: (x.ditos ? a.acao : 'susto') as typeof eu.acao }; }
      if (jeito === 'em-cima') { Object.assign(eu, { y: alvo.y, prende: alvo.id, prendeEm: 'ponto', noPonto: [0.5, 0.1], inicio: 0.1, sombra: 'chao' }); Object.assign(eu.entrada, { tipo: 'deslizar', direcao: 'cima', duracao: 0.45, intensidade: 0.6, curva: 'cubic.out' }); }
    } else x.limpar('ator');
    for (const i of c.itens) if (jeito === 'abre' && /^e-(eti|fio)-/.test(i.id)) i.cor = letra;
    c.camera = { tipo: ({ chega: 'deslocar', 'ao-lado': 'aproximar', abre: 'aproximar', 'em-cima': 'afastar', detalhe: 'orbita' } as const)[jeito], intensidade: 0.7, vida: 0.6, espalhar: 1.2 };
    arrumar(x); const frente = ['e-ator-1', 'texto']; c.ordem = [...c.ordem.filter((q) => !frente.includes(q)), ...frente.filter((q) => q === 'texto' || x.ids('ator').length)]; if (jeito === 'detalhe') c.ordem = [...c.ordem.filter((q) => !/^e-(fio|eti)-/.test(q)), ...x.ids('fio'), ...x.ids('eti')]; // a mão passa na frente do produto
  } else if (!foto) { mundo(); arrumar(x); }
  // recorte e cenário recebem a mesma luz
  for (const i of c.itens) if (i.tipo === 'imagem' && !i.cobrir && i.id.startsWith('e-')) i.ambiente = 0.55;
}
