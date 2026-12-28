import { opcao, type Contexto, type EstiloPronto } from './tipos'; import { roda } from './pecas';

const FUNDOS = ['destaque', 'tinta', 'papel', 'tinta'] as const, TEXTURAS = ['pontos', 'linhas', 'quadriculado', 'raios'] as const;
const ELASTICAS = ['crescer', 'girar-queda', 'deslizar', 'impacto'] as const;
const maior = (x: Contexto) => (x.c.texto.destaque.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? '').replace(/[.,!?:;]/g, '').slice(0, 14);
const semImagem = (x: Contexto) => x.desenho === 'texto-formas' || !x.c.imagem;
/** Tamanho e lugar do texto. Com imagem recortada, o texto divide a tela com ela. */
function espaco(x: Contexto) {
  const { c } = x, v = x.opcoes.tamanho, cheia = !!c.imagem?.cobrir, divide = !semImagem(x) && !cheia;
  c.texto.x = 60; c.texto.largura = 960; c.texto.tamanho = v === 'discreto' ? 0.55 : 1;
  c.texto.alturaMax = v === 'discreto' ? (divide ? 700 : 800) : v === 'tela-cheia' ? (divide ? 860 : 1130) : divide ? 520 : 700; c.texto.y = v === 'tela-cheia' ? 330 : divide ? 374 : v === 'discreto' ? 700 : 560;
  if (c.imagem && !cheia) Object.assign(c.imagem, { x: 540, y: v === 'tela-cheia' ? 1540 : 1440, escala: v === 'tela-cheia' ? 0.62 : 0.8, rotacao: x.i % 2 ? 5 : -5 });
}
/** Formas geométricas do desenho "texto e formas". Entram em volta do texto, nunca em cima dele. */
function formas(x: Contexto) {
  x.limpar('for'); if (x.desenho !== 'texto-formas') return; const alto = x.opcoes.tamanho === 'tela-cheia', f = (d: Record<string, unknown>) => x.item('for', { tipo: 'forma', som: 'nenhum', ...d, ...(alto ? { y: Math.max(1500 + (d.altura as number) * 0.42, 1700) } : {}) });
  const cor = (n: number) => { const l = ['destaque', 'papel', 'tinta'].filter((k) => k !== x.c.fundo && x.contraste(x.cor(k), x.cor(x.c.fundo)) >= 1.5); return l[n % l.length] ?? 'tinta'; };
  const giro = { tipo: 'girar', intensidade: 0.5 }, sobe = { tipo: 'flutuar', intensidade: 1.2 }, ent = (tipo: string) => ({ tipo, duracao: 0.7, curva: 'back.out' });
  switch (x.i % 4) {
    case 0: f({ forma: 'circulo', x: 900, y: 1560, largura: 520, altura: 520, cor: cor(0), entrada: ent('crescer'), enfase: { tipo: 'pulsar' } }); f({ forma: 'linha', x: 250, y: 1610, largura: 420, altura: 26, cor: cor(1), rotacao: -18, entrada: ent('deslizar') }); break;
    case 1: f({ forma: 'triangulo', x: 210, y: 1620, largura: 520, altura: 460, cor: cor(0), entrada: ent('subir-desfoque'), enfase: sobe }); f({ forma: 'anel', x: 880, y: 1560, largura: 300, altura: 300, cor: cor(1), entrada: ent('crescer'), enfase: giro }); break;
    case 2: f({ forma: 'arco', x: 800, y: 1700, largura: 620, altura: 620, cor: cor(0), entrada: ent('subir-desfoque') }); f({ forma: 'estrela', x: 210, y: 1580, largura: 260, altura: 260, cor: cor(1), entrada: ent('girar-queda'), enfase: giro }); break;
    default: f({ forma: 'raios', x: 540, y: 1720, largura: 820, altura: 820, cor: cor(0), entrada: ent('crescer') }); f({ forma: 'quadrado', x: 960, y: 1420, largura: 170, altura: 170, cor: cor(1), rotacao: 20, entrada: ent('deslizar'), enfase: giro });
  }
  x.c.ordem = [...x.c.itens.filter((i) => i.id.startsWith('e-for')).map((i) => i.id), 'texto']; // sempre atrás da letra
}

export default {
  id: 'tipografia-animada', nome: 'Tipografia animada', como: 'A palavra é o elemento principal', bom: 'Frases, ganchos, anúncios, vagas, eventos', grupo: 'Marcar', pronto: true, clipe: true,
  fontes: 'anybody+rethink-sans', trilha: 'pulso', desenhoPadrao: 'texto-formas', desenhosRecomendados: ['texto-formas', 'foto-pb-grao', 'duotone', 'rabisco'],
  opcoes: [
    opcao('entrada', 'Entrada', 'variada=Variada, palavra=Palavra por palavra, letra=Letra por letra, bloco=Bloco, maquina=Máquina de escrever', { noEditor: true }),
    opcao('movimento', 'Movimento', 'variado=Variado, elastico=Elástico, suave=Suave, batida=Batida, corte=Corte seco', { noEditor: true }),
    opcao('tamanho', 'Tamanho', 'grande=Grande, discreto=Discreto, tela-cheia=Tela cheia'),
    opcao('destaque', 'Destaque', 'cor=Cor, tamanho=Tamanho, caixa=Caixa, sublinhado=Sublinhado'),
    opcao('fundo', 'Fundo', 'troca=Troca por frase, unica=Cor única, textura=Textura, foto=Foto', { pedeImagem: 'foto' }),
  ],
  base: (x) => { const { c } = x; c.forma.tipo = 'nenhuma'; c.luz = 0; c.particulas = 'nenhuma'; c.ordem = []; c.partes.imagem.oculto = x.desenho === 'texto-formas'; x.acabamento({ grao: 0.25 }); },
  regras: {
    entrada: (x, o) => { const v = o === 'variada' ? roda(x, ['palavra', 'letra', 'palavra', 'bloco', 'palavra', 'maquina', 'letra']) : o; x.c.texto.modo = v as 'letra'; x.c.movimento.atraso = v === 'letra' ? 110 : 90; },
    movimento: (x, o) => { const v = o === 'variado' ? roda(x, ['elastico', 'batida', 'elastico', 'suave', 'elastico']) : o;
      const m = x.c.movimento, t = x.c.texto, muda = (tipo: any, duracao: number) => { x.c.transicao = x.primeira ? { tipo: 'corte', duracao: 0.4 } : { tipo, duracao }; }, cam = (tipo: any, intensidade: number) => { x.c.camera = { tipo, intensidade, vida: v === 'suave' ? 0.6 : 0, espalhar: 1 }; };
      m.direcao = 'auto';
      if (v === 'suave') { Object.assign(m, { entrada: 'subir-desfoque', curva: 'cubic.out', intensidade: 0.6, velocidade: 0.65 }); Object.assign(t, { pulso: 0, balanco: 0.8 }); muda('zoom-desfoque', 0.5); cam('aproximar', 0.7); }
      else if (v === 'batida') { Object.assign(m, { entrada: 'impacto', curva: 'expo.out', intensidade: 1.3, velocidade: 1.6 }); Object.assign(t, { pulso: 2.6, balanco: 0 }); muda('chicote', 0.3); cam('tremor', 0.8); }
      else if (v === 'corte') { Object.assign(m, { entrada: 'nenhuma', curva: 'linear', intensidade: 1, velocidade: 1 }); Object.assign(t, { pulso: 0, balanco: 0 }); muda('corte', 0.4); cam('nenhuma', 1); }
      else { Object.assign(m, { entrada: ELASTICAS[x.i % 4], curva: 'elastica', intensidade: 1, velocidade: 0.62 }); Object.assign(t, { pulso: 1, balanco: 1 }); muda('varrer-cima', 0.4); cam(roda(x, ['aproximar', 'deslocar', 'afastar']), 0.7); }
    },
    fundo: (x, v) => {
      const { c } = x, foto = v === 'foto' && !semImagem(x); c.textura = v === 'textura' ? TEXTURAS[x.i % 4] : 'nenhuma'; c.fantasma = v === 'troca' ? maior(x) : ''; c.fundo = v === 'troca' ? FUNDOS[x.i % 4] : v === 'textura' ? (x.i % 2 ? 'papel' : 'destaque') : 'tinta';
      if (c.imagem) { c.imagem.cobrir = foto; c.imagem.veu = foto ? 0.85 : 0; if (foto) Object.assign(c.imagem, { x: 540, y: 960, escala: 1, rotacao: 0 }); c.ordem = foto ? ['imagem', 'forma', 'texto'] : []; } espaco(x); formas(x);
    },
    tamanho: (x) => { espaco(x); formas(x); },
    destaque: (x, v) => { x.c.texto.realce = v as 'cor'; },
  },
  aoDesenhar: (x) => { x.c.partes.imagem.oculto = x.desenho === 'texto-formas'; if (x.desenho === 'texto-formas' && x.c.imagem) x.c.imagem.cobrir = false; },
} satisfies EstiloPronto;
