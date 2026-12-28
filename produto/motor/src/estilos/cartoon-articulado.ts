import { opcao, type Contexto, type EstiloPronto } from './tipos'; import { arrumar, chaoLiso, legivelEm, paisagem, porAtores, porCenario, roda } from './pecas';

const FUNDOS = ['extra1', 'papel', 'destaque', 'extra2'] as const, EXAGERO = { leve: 0.45, medio: 1, muito: 1.8 } as const;
const VIVAS = ['comemorar', 'susto', 'apontar', 'pular', 'correr', 'negar'], CALMAS = ['falar', 'acenar', 'pensar', 'falar'], GRITO: Record<string, string> = { correr: 'VUPT!', pular: 'BOING!', comemorar: 'UHUU!', susto: 'OPA!', apontar: 'ALI!', acenar: 'OI!', pensar: 'HMM…', negar: 'NÃO!', triste: 'PUXA…', falar: 'BLÁ BLÁ', andar: 'TOC TOC', parado: 'PLIM!' };
const CHAO = 1640;
function compor(x: Contexto) {
  const { c } = x, o = x.opcoes, ex = EXAGERO[o.exagero as 'medio'], q = o.personagens === '1' ? 1 : o.personagens === '2' ? 2 : 3, perto = x.i % 3 === 2 && q === 1; c.forma.tipo = 'nenhuma'; c.partes.imagem.oculto = true; c.fundo = o.cenario === 'cor-unica' ? 'destaque' : FUNDOS[x.i % 4];
  const deFoto = o.cenario === 'completo' && porCenario(x); if (!deFoto) { if (o.cenario === 'completo') paisagem(x, x.i % 2 ? 'cidade' : 'natureza', CHAO - 60); else if (o.cenario === 'simples') chaoLiso(x, CHAO - 90, c.fundo === 'papel' ? 'extra1' : 'papel'); else x.limpar('cen'); } c.textura = o.cenario === 'simples' ? (x.i % 2 ? 'pontos' : 'raios') : 'nenhuma';
  porAtores(x, { chao: perto ? CHAO + 270 : CHAO, altura: (perto ? 1130 : 880) - (x.letras > 9 ? 70 : 0), quantos: q, xs: q === 1 && ['baloes', 'onomatopeias'].includes(o.efeitos) ? [540 - (x.i % 2 ? 1 : -1) * 150] : undefined, exagero: ex, acoes: o.expressoes === 'discretas' ? CALMAS : VIVAS, entra: roda(x, ['subir-desfoque', 'girar-queda', 'deslizar', 'crescer', 'girar-queda']) }); if (o.expressoes === 'discretas') for (const i of c.itens) if (i.id.startsWith('e-ator') && ['susto', 'pular', 'comemorar', 'correr'].includes(i.acao)) i.acao = 'falar';
  const n = x.letras; Object.assign(c.texto, { x: 60, y: 340, largura: 960, alturaMax: n <= 9 ? 240 : 320, modo: 'padrao' }); efeitos(x);
}
function efeitos(x: Contexto) {
  const { c } = x, esc = x.opcoes.efeitos, v = roda(x, [esc, esc, esc === 'estrelas' ? 'onomatopeias' : 'estrelas', esc, 'nenhum']), l = x.i % 2 ? 1 : -1, ator = x.ids('ator')[0], a = c.itens.find((i) => i.id === ator); x.limpar('efe'); x.limpar('vel'); const qs = x.ids('ator').length, bx = qs === 2 ? 540 : 540 + l * 320, by = 850 + (x.letras > 9 ? 40 : 0), fundo = x.cor(c.fundo), claro = legivelEm(x, fundo), e = (d: Record<string, unknown>) => x.item('efe', { som: 'nenhum', profundidade: 1.05, ...d } as any);
  if (v === 'linhas-de-velocidade') { x.item('vel', { tipo: 'forma', nome: 'Linhas de velocidade', forma: 'linhas-velocidade', x: 540 - l * 60, y: 1180, largura: 1300, altura: 760, cor: claro, opacidade: 0.75, profundidade: 0.7, som: 'vento', inicio: 0, fim: 0.95, entrada: { tipo: 'nenhuma' }, saida: { tipo: 'sumir', duracao: 0.25 } }); }
  else if (v === 'baloes') { const txt = c.fala && c.fala.length <= 34 ? c.fala : GRITO[a?.acao ?? 'parado']; e({ tipo: 'forma', nome: 'Balão', forma: 'balao', x: bx, y: by, largura: 380, altura: 230, cor: '#ffffff', inicio: 0.45, entrada: { tipo: 'crescer', duracao: 0.45, curva: 'back.out' }, som: 'gota' }); e({ tipo: 'texto', nome: 'Fala', texto: txt, x: bx, y: by - 22, largura: 320, tamanho: txt.length > 14 ? 46 : 72, cor: '#17120e', fundo: 'nenhum', modo: 'bloco', inicio: 0.55, entrada: { tipo: 'crescer', duracao: 0.35, curva: 'back.out' } }); }
  else if (v === 'estrelas') [[-330, 860, 120, 0], [-120, 760, 84, 1], [140, 770, 96, 2], [345, 880, 130, 3], [400, 1130, 78, 4], [-410, 1120, 80, 5]].forEach(([dx, y, w, k]) => e({ tipo: 'forma', nome: 'Estrela', forma: 'estrela', x: 540 + dx, y, largura: w, altura: w, cor: k % 2 ? claro : x.contraste(x.cor('destaque'), fundo) > 1.6 ? 'destaque' : claro, inicio: 0.3 + k * 0.07, entrada: { tipo: 'crescer', duracao: 0.4, curva: 'elastica' }, enfase: { tipo: 'balancar', intensidade: 2, velocidade: 1.3 }, rotacao: k * 13 }));
  else if (v === 'onomatopeias') { const t = GRITO[a?.acao ?? 'parado']; e({ tipo: 'forma', nome: 'Explosão', forma: 'explosao', x: bx, y: by, largura: 430, altura: 340, cor: x.contraste(x.cor('destaque'), fundo) > 1.4 ? 'destaque' : 'extra2', rotacao: l * 6, inicio: 0.4, entrada: { tipo: 'crescer', duracao: 0.4, curva: 'back.out' }, enfase: { tipo: 'tremer', intensidade: 0.3 }, som: 'estalo' }); e({ tipo: 'texto', nome: 'Onomatopeia', texto: t, x: bx, y: by, largura: 400, tamanho: 84, cor: '#17120e', fundo: 'nenhum', modo: 'bloco', rotacao: l * -7, inicio: 0.45, entrada: { tipo: 'crescer', duracao: 0.35, curva: 'back.out' } }); }
  arrumar(x);
}
export default {
  id: 'cartoon-articulado', nome: 'Cartoon articulado', como: 'Personagem anda, gesticula e mexe a boca, com movimento elástico', bom: 'Humor, redes sociais, público jovem', grupo: 'Personagens', pronto: true, clipe: true,
  fontes: 'titan-one+familjen-grotesk', trilha: 'suingue', desenhoPadrao: 'cartoon', desenhosRecomendados: ['cartoon', '3d-cinema', 'quadrinhos', 'rabisco', 'cor-chapada', 'massinha'],
  opcoes: [
    opcao('exagero', 'Exagero', 'medio=Médio, leve=Leve, muito=Muito'),
    opcao('personagens', 'Personagens', '1=1, 2=2, 3-ou-mais=3 ou mais'),
    opcao('cenario', 'Cenário', 'simples=Simples, completo=Completo, cor-unica=Cor única'),
    opcao('expressoes', 'Expressões', 'caricatas=Caricatas, discretas=Discretas'),
    opcao('efeitos', 'Efeitos', 'linhas-de-velocidade=Linhas de velocidade, baloes=Balões, estrelas=Estrelas, onomatopeias=Onomatopeias'),
  ],
  base: (x) => { const { c } = x; c.luz = 0; c.particulas = 'nenhuma'; c.texto.realce = 'nenhum'; x.acabamento({ grao: 0, sombra: 1 }); c.movimento = { ...c.movimento, entrada: roda(x, ['crescer', 'impacto', 'girar-queda', 'crescer', 'deslizar'] as const), curva: 'elastica', intensidade: 1, velocidade: 0.65, atraso: 90, direcao: 'auto' }; c.camera = { tipo: roda(x, ['aproximar', 'deslocar', 'afastar', 'orbita'] as const), intensidade: 0.8, vida: 0.4, espalhar: 1.4 }; c.transicao = x.primeira ? { tipo: 'corte', duracao: 0.4 } : { tipo: roda(x, ['circulo', 'deslizar', 'chicote'] as const), duracao: 0.42 }; },
  regras: { exagero: compor, personagens: compor, cenario: compor, expressoes: compor, efeitos },
} satisfies EstiloPronto;
