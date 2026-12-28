import { opcao, type Contexto, type EstiloPronto } from './tipos'; import { arrumar, paisagem, porAtores, porCenario, roda } from './pecas';

const GENERO = { aventura: { trilha: 'suingue', luz: 'entardecer', acoes: ['andar', 'apontar', 'correr', 'comemorar'], ex: 1.1 }, comedia: { trilha: 'suingue', luz: 'nenhuma', acoes: ['susto', 'falar', 'pular', 'negar'], ex: 1.7 }, romance: { trilha: 'calma', luz: 'entardecer', acoes: ['acenar', 'falar', 'pensar', 'acenar'], ex: 0.7 }, fantasia: { trilha: 'calma', luz: 'noite', acoes: ['apontar', 'susto', 'pular', 'comemorar'], ex: 1.1 }, 'dia-a-dia': { trilha: 'calma', luz: 'janela', acoes: ['falar', 'pensar', 'acenar', 'falar'], ex: 0.8 } } as const;
/** aberto: a história e o lugar. medio: o gesto. perto: a expressão, com o fundo desfocado. */
const plano = (x: Contexto) => (x.opcoes.planos === 'abertos' ? 'aberto' : x.opcoes.planos === 'proximos' ? 'perto' : roda(x, ['aberto', 'medio', 'perto', 'medio', 'aberto', 'perto', 'medio'] as const));
function compor(x: Contexto) {
  const { c } = x, o = x.opcoes, g = GENERO[o.genero as 'comedia'], p = plano(x), q = o.personagens === '1' ? 1 : o.personagens === '2' ? 2 : o.personagens === '3' ? 3 : 4, n = x.ditos ? Math.min(q, x.atores.length) : Math.min(q, p === 'perto' ? 2 : 4), K = p === 'aberto' ? { chao: 1590, altura: 760 } : p === 'medio' ? { chao: 1700, altura: 1000 } : n > 1 ? { chao: 1760, altura: 1120 } : { chao: 2060, altura: 1480 };
  c.partes.imagem.oculto = true; c.forma.tipo = 'nenhuma'; c.fundo = o.epoca === 'futurista' ? 'tinta' : 'extra1'; if (!porCenario(x, { desfoque: p === 'perto' ? 16 : p === 'medio' ? 5 : 0, profundidade: p === 'perto' ? 0.2 : 0.4 })) { c.fundo = 'papel'; paisagem(x, { natureza: 'natureza', casa: 'casa', cidade: 'cidade', escola: 'escola', fantasia: 'fantasia', descrever: 'natureza' }[o.cenario] ?? 'natureza', Math.min(1640, K.chao - 40)); }
  porAtores(x, { ...K, quantos: n, exagero: g.ex, traco: 0.9, passeia: true, acoes: [...g.acoes], entra: roda(x, ['surgir', 'subir-desfoque', 'deslizar']), xs: p === 'perto' && n === 2 ? [310, 780] : n === 1 && p !== 'perto' ? [540] : undefined });
  const luz: string = g.luz; c.iluminacao = { ...c.iluminacao, tipo: g.luz, forca: luz === 'noite' ? 0.5 : luz === 'janela' ? 0.45 : 0.7, x: 540, y: 1200, filtro: o.epoca === 'antiga' ? 'antigo' : o.epoca === 'futurista' ? 'frio' : 'nenhum' }; c.particulas = o.genero === 'fantasia' ? 'brilhos' : o.genero === 'aventura' || o.genero === 'romance' ? 'poeira' : 'nenhuma'; if (x.principal && x.primeira) x.r.audio.musica = g.trilha; x.acabamento({ grao: o.epoca === 'antiga' ? 0.8 : 0.2 });
  Object.assign(c.texto, { x: 60, y: 350, largura: 960, alturaMax: x.letras <= 9 ? 250 : 340, modo: 'padrao' }); arrumar(x);
}
export default {
  id: 'animacao-classica', nome: 'Animação clássica', como: 'Desenho animado com história, cenário, diálogo e movimento quadro a quadro', bom: 'Histórias, conteúdo infantil, campanhas, séries para redes', grupo: 'Personagens', pronto: true, clipe: true,
  fontes: 'bagel-fat-one+familjen-grotesk', trilha: 'suingue', desenhoPadrao: 'cartoon', desenhosRecomendados: ['cartoon', '3d-cinema', 'guache', 'aquarela', 'lapis-de-cor', 'massinha', 'anime', 'infantil'],
  opcoes: [
    opcao('genero', 'Gênero', 'aventura=Aventura, comedia=Comédia, romance=Romance, fantasia=Fantasia, dia-a-dia=Dia a dia', { efeito: 'novo-roteiro' }),
    opcao('personagens', 'Personagens', '2=2, 1=1, 3=3, 4-ou-mais=4 ou mais', { efeito: 'novo-roteiro' }),
    opcao('cenario', 'Cenário', 'natureza=Natureza, casa=Casa, cidade=Cidade, escola=Escola, fantasia=Fantasia, descrever=Descrever', { efeito: 'novas-imagens' }),
    opcao('planos', 'Planos', 'variados=Variados, abertos=Abertos, proximos=Próximos', { noEditor: true }),
    opcao('epoca', 'Época', 'atual=Atual, antiga=Antiga, futurista=Futurista', { efeito: 'novas-imagens' }),
  ],
  base: (x) => { const { c } = x; c.luz = 0; c.texto.sombra = 1; c.cadencia = 'dois'; c.texto.cor = 'papel'; c.texto.corDestaque = x.contraste(x.cor('destaque'), x.cor('tinta')) >= 5 ? 'destaque' : 'papel'; c.texto.realce = 'cor'; x.acabamento({ sombra: 1 }); c.movimento = { ...c.movimento, entrada: roda(x, ['subir-desfoque', 'crescer', 'surgir', 'deslizar', 'girar-queda'] as const), curva: 'back.out', intensidade: 0.6, velocidade: 0.9, atraso: 90, direcao: 'auto' }; c.camera = { tipo: roda(x, ['deslocar', 'aproximar', 'afastar', 'orbita', 'aproximar'] as const), intensidade: 0.9, vida: 0.7, espalhar: 1.5 }; c.transicao = x.primeira ? { tipo: 'corte', duracao: 0.4 } : { tipo: roda(x, ['corte', 'circulo', 'corte', 'zoom-desfoque'] as const), duracao: 0.5 }; },
  regras: { genero: compor, personagens: compor, cenario: compor, planos: compor, epoca: compor },
} satisfies EstiloPronto;
