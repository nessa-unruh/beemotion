import { opcao, type Contexto, type EstiloPronto } from './tipos'; import { roda } from './pecas';

type Toque = { fundo: 'papel' | 'tinta' | 'destaque'; entrada: any; curva: any; forma: any; cor: 'papel' | 'tinta' | 'destaque'; tam: number; dx: number; dy: number; ix: number; rot: number };
// Fundo, forma e movimento nunca se repetem em cenas vizinhas.
const CENAS: Toque[] = [
  { fundo: 'tinta', entrada: 'subir-desfoque', curva: 'expo.out', forma: 'circulo', cor: 'destaque', tam: 880, dx: 30, dy: 30, ix: 550, rot: -4 },
  { fundo: 'papel', entrada: 'girar-queda', curva: 'back.out', forma: 'quadrado', cor: 'destaque', tam: 720, dx: 150, dy: 50, ix: 540, rot: 0 },
  { fundo: 'destaque', entrada: 'impacto', curva: 'expo.out', forma: 'arco', cor: 'tinta', tam: 800, dx: 0, dy: 40, ix: 560, rot: 4 },
  { fundo: 'tinta', entrada: 'deslizar', curva: 'expo.out', forma: 'raios', cor: 'destaque', tam: 860, dx: 0, dy: 0, ix: 540, rot: 0 },
  { fundo: 'papel', entrada: 'subir-desfoque', curva: 'back.out', forma: 'arco', cor: 'destaque', tam: 780, dx: -40, dy: 40, ix: 520, rot: -3 },
  { fundo: 'destaque', entrada: 'girar-queda', curva: 'back.out', forma: 'circulo', cor: 'papel', tam: 820, dx: 0, dy: -10, ix: 540, rot: 3 },
];
const toque = (x: Contexto): Toque => ({ ...CENAS[x.i % CENAS.length], ...(x.i >= CENAS.length ? { forma: roda(x, ['raios', 'arco', 'quadrado', 'circulo']), ix: 620 - (x.i % 3) * 80, rot: 2 - (x.i % 4) * 2 } : {}) });
/** A forma nunca some no fundo: se a cor não contrasta, troca. */
const corDaForma = (x: Contexto) => { const q = toque(x).cor, f = x.c.fundo; return q === f || x.contraste(x.cor(q), x.cor(f)) < 1.6 ? (['destaque', 'papel', 'tinta'] as const).find((k) => k !== f && x.contraste(x.cor(k), x.cor(f)) >= 1.6) ?? 'tinta' : q; };

export default {
  id: 'poster-editorial', nome: 'Pôster editorial', como: 'Um pôster por frase, com zoom lento e corte na voz', bom: 'Marca pessoal, reflexão, moda', grupo: 'Marcar', pronto: true, clipe: true,
  fontes: 'big-shoulders+newsreader', trilha: 'suingue', desenhoPadrao: 'foto-pb-grao', desenhosRecomendados: ['foto-pb-grao', 'duotone', 'halftone', 'foto-realista'],
  opcoes: [
    opcao('composicao', 'Composição', 'atras=Atrás da pessoa, em-cima=Em cima, embaixo=Embaixo, tela-cheia=Tela cheia'),
    opcao('zoom', 'Zoom', 'variado=Variado, aproximar=Aproximar, afastar=Afastar, alternar=Alternar, parado=Parado', { noEditor: true }),
    opcao('grao', 'Grão', 'leve=Leve, sem=Sem, forte=Forte'),
    opcao('cor-de-fundo', 'Cor de fundo', 'alternada=Alternada por pôster, uma=Uma só'),
    opcao('troca', 'Troca', 'variada=Variada, corte=Corte seco, piscada=Piscada, deslizar=Deslizar', { noEditor: true }),
  ],
  base: (x) => { const t = toque(x), { c } = x; c.fantasma = ''; c.textura = 'nenhuma'; c.luz = 0; c.particulas = 'nenhuma'; c.texto.realce = 'nenhum'; c.movimento = { ...c.movimento, entrada: t.entrada, curva: t.curva, intensidade: 1, velocidade: 1, atraso: 80, direcao: 'auto' }; if (c.imagem) c.imagem.rotacao = t.rot; },
  regras: {
    composicao: (x, v) => {
      const { c } = x, t = toque(x), im = c.imagem, n = x.letras, forma = (k: number) => { c.forma = { tipo: x.ultima ? 'raios' : t.forma, cor: corDaForma(x), tamanho: Math.round(t.tam * k), dx: t.dx, dy: t.dy }; };
      c.texto.x = 60; c.texto.largura = 960; c.texto.tamanho = 1; c.texto.modo = 'padrao'; c.ordem = []; if (im) { im.cobrir = false; im.veu = 0; }
      if (!im) { c.forma.tipo = 'nenhuma'; Object.assign(c.texto, { modo: 'gigante', ...(v === 'embaixo' ? { y: 760, alturaMax: 660 } : v === 'tela-cheia' ? { y: 330, alturaMax: 1080 } : { y: v === 'em-cima' ? 374 : 480, alturaMax: 760 }) }); return; }
      if (v === 'em-cima') { Object.assign(c.texto, { y: 374, alturaMax: n <= 8 ? 400 : n <= 18 ? 480 : 560 }); Object.assign(im, { x: t.ix, y: !n && !c.texto.linha ? 1000 : n <= 8 ? 1290 : n <= 18 ? 1420 : 1490, escala: n > 18 ? 0.84 : 0.94 }); forma(n > 18 ? 0.88 : n > 8 ? 0.94 : 1); }
      else if (v === 'embaixo') { Object.assign(c.texto, { y: n <= 8 ? 1080 : 1030, alturaMax: n <= 8 ? 360 : 440 }); Object.assign(im, { x: t.ix, y: 650, escala: 0.8 }); forma(0.78); c.forma.dy = 0; c.ordem = ['etiqueta', 'forma', 'imagem', 'texto']; }
      else if (v === 'tela-cheia') { Object.assign(im, { x: 540, y: 960, escala: 1, cobrir: true, veu: 0.85, rotacao: 0 }); c.forma.tipo = 'nenhuma'; const alt = n <= 8 ? 400 : 500; Object.assign(c.texto, { modo: 'gigante', y: 1500 - alt - (c.texto.linha ? 116 : 0), alturaMax: alt }); }
      else { // a palavra enorme fica atrás, e o objeto cobre só a parte de baixo dela
        Object.assign(c.texto, { modo: 'gigante', y: 350, alturaMax: c.texto.destaque.includes(' ') ? 600 : 640 }); Object.assign(im, { x: t.ix, y: 1480, escala: 1.1 }); forma(0.92); c.forma.dy = 60; c.ordem = ['forma', 'texto', 'imagem'];
      }
      if (v !== 'tela-cheia') im.rotacao = t.rot;
    },
    zoom: (x, v) => { const q = v === 'variado' ? roda(x, ['aproximar', 'deslocar', 'afastar', 'aproximar', 'orbita']) : v === 'alternar' ? (x.i % 2 ? 'afastar' : 'aproximar') : v; x.c.camera = { tipo: q === 'parado' ? 'nenhuma' : (q as 'aproximar'), intensidade: 1.1, vida: q === 'parado' ? 0 : 0.5, espalhar: 1 }; },
    grao: (x, v) => { x.acabamento({ grao: ({ sem: 0, leve: 0.4, forte: 1 } as Record<string, number>)[v] }); },
    'cor-de-fundo': (x, v) => { x.c.fundo = v === 'uma' ? 'papel' : toque(x).fundo; if (x.c.forma.tipo !== 'nenhuma') x.c.forma.cor = corDaForma(x); },
    troca: (x, o) => { const v = o === 'variada' ? roda(x, ['corte', 'corte', 'piscada', 'deslizar']) : o; x.c.transicao = x.primeira ? { tipo: 'corte', duracao: 0.4 } : { tipo: v as 'corte', duracao: v === 'piscada' ? 0.25 : 0.45 }; },
  },
} satisfies EstiloPronto;
