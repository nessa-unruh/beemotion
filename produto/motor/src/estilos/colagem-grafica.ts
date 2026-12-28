import { opcao, type Contexto, type EstiloPronto } from './tipos';

const ENTRA = ['girar-queda', 'deslizar', 'girar-queda', 'crescer'] as const, FORMAS = ['quadrado', 'circulo', 'arco', 'circulo'] as const, POP = ['destaque', 'extra1', 'papel', 'extra2'] as const;
const claras = (x: Contexto) => ['destaque', 'papel', 'tinta', ...(x.opcoes.visual === 'pop' ? ['extra1', 'extra2'] : [])].filter((k) => k !== x.c.fundo && x.contraste(x.cor(k), x.cor(x.c.fundo)) >= 1.35);
const cor = (x: Contexto, n: number) => { const l = claras(x); return l[(n + x.i) % l.length] ?? 'papel'; };
const outra = (x: Contexto, n: number) => x.imagens[n % Math.max(1, x.imagens.length)];
/** Centro da composição: abaixo do título. */
const meio = (x: Contexto) => (x.letras > 9 && x.c.texto.destaque.includes(' ') ? 1340 : 1230);
/** Papel, imagem, peças, título e rabiscos, nesta ordem. */
const ordenar = (x: Contexto) => { const { c } = x, id = (f: (i: (typeof c.itens)[number]) => boolean) => c.itens.filter(f).map((i) => i.id), org = (i: { id: string }) => i.id.startsWith('e-org'), folha = (i: any) => org(i) && i.tipo === 'forma' && i.enfase.tipo !== 'orbitar'; c.ordem = ['forma', ...id(folha), 'imagem', ...id((i) => org(i) && !folha(i)), 'texto', ...id((i) => i.id.startsWith('e-rab'))]; };

function compor(x: Contexto, v: string) {
  const { c } = x, im = c.imagem, Y = meio(x), S = x.sorte, papel = (d: Record<string, unknown>) => x.item('org', { tipo: 'forma', som: 'nenhum', profundidade: 0.8, ...d }), foto = (arquivo: string | undefined, d: Record<string, unknown>) => { if (arquivo) x.item('org', { tipo: 'imagem', arquivo, som: 'nenhum', profundidade: 1, tratamento: im?.tratamento ?? 'halftone', ponto: im?.ponto ?? 12, contorno: im?.contorno ?? 12, ...d }); };
  const ent = (tipo: string, k = 0) => ({ tipo, duracao: 0.6, curva: 'back.out', intensidade: 0.8 + k });
  x.limpar('org'); c.ordem = []; c.forma = { tipo: 'nenhuma', cor: cor(x, 0) as 'papel', tamanho: 800, dx: 0, dy: 0 }; if (im) { im.cobrir = false; im.veu = 0; im.recorte = { topo: 0, base: 0, esq: 0, dir: 0 }; } c.partes.imagem.oculto = false;
  Object.assign(c.texto, { x: 60, largura: 960, tamanho: 1, y: im ? 374 : 480, alturaMax: !im ? 760 : x.letras <= 8 ? 340 : x.letras <= 18 ? 430 : 520, modo: 'padrao' });
  const por = (px: number, py: number, e: number, r: number) => { if (im) Object.assign(im, { x: px, y: py, escala: e, rotacao: r }); }, lado = x.i % 2 ? 1 : -1;
  if (v === 'central') { por(540, Y + 90, 1.08, lado * 4); c.forma = { tipo: FORMAS[x.i % 4], cor: cor(x, 0) as 'papel', tamanho: 940, dx: lado * 30, dy: 10 }; }
  else if (v === 'espalhada') {
    por(540 + lado * 170, Y + 40, 0.74, lado * 9); papel({ forma: 'quadrado', x: 540 - lado * 260, y: Y + 260, largura: 520, altura: 430, cor: cor(x, 0), rotacao: lado * -14, entrada: ent('deslizar') }); papel({ forma: 'circulo', x: 540 + lado * 330, y: Y + 430, largura: 330, altura: 330, cor: cor(x, 1), entrada: ent('crescer') });
    foto(outra(x, 1), { x: 540 - lado * 280, y: Y + 270, escala: 0.46, rotacao: lado * -16, entrada: ent('girar-queda'), inicio: 0.25, enfase: { tipo: 'flutuar', intensidade: 0.7 } }); foto(outra(x, 2), { x: 540 + lado * 330, y: Y + 440, escala: 0.34, rotacao: lado * 14, entrada: ent('girar-queda'), inicio: 0.4, enfase: { tipo: 'balancar', intensidade: 0.7 } });
  } else if (v === 'grade') {
    const L = 462, H = 430, y0 = Y - 130, cel = [[295, y0], [785, y0], [295, y0 + 456], [785, y0 + 456]] as const; cel.forEach(([a, b], k) => papel({ forma: 'quadrado', x: a, y: b, largura: L, altura: H, cor: cor(x, k), rotacao: (S(k) - 0.5) * 5, entrada: ent(k % 2 ? 'deslizar' : 'girar-queda'), inicio: 0.05 + k * 0.09, profundidade: 0.7 }));
    const p = x.i % 4; let q = 0; por(cel[p][0], cel[p][1], 0.44, lado * 3); cel.forEach(([a, b], k) => { if (k !== p) foto(outra(x, k === (p + 2) % 4 ? 0 : ++q), { x: a, y: b, escala: k === (p + 2) % 4 ? 0.62 : 0.4, rotacao: (S(k + 9) - 0.5) * 16, entrada: ent('crescer'), inicio: 0.15 + k * 0.1, ...(k === (p + 2) % 4 ? { recorte: { topo: 0.1, base: 0.32, esq: 0.12, dir: 0.18 } } : {}) }); });
  } else { // em órbita: a imagem fica no centro e as peças dão a volta nela
    const cy = Y + 110, R = 430, n = 5; por(540, cy, 0.8, lado * 4); c.forma = { tipo: 'circulo', cor: cor(x, 0) as 'papel', tamanho: 700, dx: 0, dy: 0 };
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + x.i * 0.7, px = 540 + Math.cos(a) * R, py = cy + Math.sin(a) * R, gira = { tipo: 'orbitar', intensidade: 1, velocidade: 1 }, q = { x: px, y: py, enfase: gira, inicio: 0.15 + k * 0.08, rotacao: (S(k) - 0.5) * 40 };
      if (k % 2 === 0) foto(outra(x, 1 + k / 2), { ...q, escala: 0.27, entrada: ent('crescer') }); else papel({ ...q, forma: k === 1 ? 'estrela' : 'circulo', largura: 170, altura: 170, cor: cor(x, k), entrada: ent('crescer'), profundidade: 1 }); }
  }
}
/** Rabiscos à mão por cima. A posição acompanha o título e a imagem. */
function rabiscar(x: Contexto, v: string) {
  x.limpar('rab'); const n = v === 'sem' ? 0 : v === 'poucos' ? 3 : 9, Y = meio(x), { c } = x, fundo = x.cor(c.fundo), forte = ['destaque', 'papel', 'tinta'].filter((k) => x.contraste(x.cor(k), fundo) >= 2), k0 = forte[0] ?? 'papel', k1 = forte[1] ?? k0, l = x.i % 2 ? 1 : -1;
  const lista: [string, number, number, number, number, number, string][] = [
    ['seta-mao', 540 - l * 385, Y - 150, 230, 190, l < 0 ? 180 : 0, k1], ['raios-mao', 540 + l * 350, Y - 170, 210, 210, 0, k0], ['espiral', 540 - l * 370, Y + 470, 200, 200, 0, k1], ['circulo-mao', 540, Y + 110, 1010, 960, 0, k0], ['estrela-mao', 540 + l * 400, Y + 420, 170, 170, 12, k1], ['ziguezague', 540, Y + 590, 560, 90, l * 3, k0], ['xis-mao', 540 - l * 430, Y + 160, 120, 120, 0, k0], ['coracao-mao', 540 + l * 430, Y + 120, 130, 120, l * 12, k1], ['rabisco', 540 + l * 230, Y + 560, 300, 130, 0, k1]];
  lista.slice(0, n).forEach(([forma, px, py, w, h, r, cr], k) => x.item('rab', { tipo: 'forma', forma, x: px, y: py, largura: w, altura: h, rotacao: r, cor: cr, som: 'nenhum', inicio: 0.45 + k * 0.12, entrada: { tipo: 'tracar', duracao: 0.55, curva: 'cubic.out' }, profundidade: 1 })); ordenar(x);
}

export default {
  id: 'colagem-grafica', nome: 'Colagem gráfica', como: 'Tipografia forte e peças que giram, orbitam e se sobrepõem', bom: 'Moda, beleza, cultura, marcas com atitude', grupo: 'Marcar', pronto: true, clipe: true,
  fontes: 'bagel-fat-one+familjen-grotesk', trilha: 'suingue', desenhoPadrao: 'halftone', desenhosRecomendados: ['halftone', 'colagem-recortada', 'risografia', 'papel-camadas', 'gravura-antiga'],
  opcoes: [
    opcao('visual', 'Visual', 'pop=Colorido pop, escuro=Escuro com brilho, claro=Claro em papel'),
    opcao('composicao', 'Composição', 'orbita=Em órbita, central=Central, espalhada=Espalhada, grade=Em grade'),
    opcao('bordas', 'Bordas', 'tesoura=Tesoura, limpo=Corte limpo, rasgado=Papel rasgado'),
    opcao('rabiscos', 'Rabiscos por cima', 'poucos=Poucos, sem=Sem, muitos=Muitos'),
    opcao('sombra', 'Sombra', 'leve=Leve, sem=Sem, levantado=Papel levantado'),
  ],
  base: (x) => { const { c } = x; c.fantasma = ''; c.texto.realce = 'nenhum'; x.acabamento({ grao: 0.4 }); c.movimento = { ...c.movimento, entrada: ENTRA[x.i % 4], curva: 'back.out', intensidade: 1, velocidade: 1, atraso: 80, direcao: 'auto' }; c.camera = { tipo: x.i % 2 ? 'aproximar' : 'deslocar', intensidade: 0.6, vida: 0.6, espalhar: 1 }; c.transicao = x.primeira || x.i % 3 === 1 ? { tipo: 'corte', duracao: 0.4 } : { tipo: x.i % 3 === 2 ? 'rasgo' : 'varrer-cima', duracao: 0.42 }; },
  regras: {
    visual: (x, v) => {
      const { c } = x; c.fundo = v === 'escuro' ? 'tinta' : v === 'claro' ? 'papel' : POP[x.i % 4]; c.luz = v === 'escuro' ? 1 : 0; c.particulas = v === 'escuro' ? 'brilhos' : 'nenhuma'; c.textura = v === 'pop' ? (['raios', 'pontos', 'linhas', 'pontos'] as const)[x.i % 4] : v === 'claro' ? (x.i % 2 ? 'quadriculado' : 'papel') : 'nenhuma';
      compor(x, x.opcoes.composicao); rabiscar(x, x.opcoes.rabiscos); // as cores das peças dependem do fundo
    },
    composicao: (x, v) => { compor(x, v); rabiscar(x, x.opcoes.rabiscos); },
    bordas: (x, v) => { x.acabamento({ bordas: v }); const k = v === 'limpo' ? 0 : v === 'rasgado' ? 20 : 15; if (x.c.imagem) x.c.imagem.contorno = k; for (const i of x.c.itens) if (i.tipo === 'imagem' && i.id.startsWith('e-org')) i.contorno = k; },
    rabiscos: (x, v) => rabiscar(x, v),
    sombra: (x, v) => { x.acabamento({ sombra: ({ sem: 0, leve: 1, levantado: 2 } as Record<string, number>)[v] }); },
  },
} satisfies EstiloPronto;
