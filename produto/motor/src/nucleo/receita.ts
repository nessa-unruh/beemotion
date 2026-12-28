// Formato da receita, versão 2. Limites e opções vivem aqui e valem para motor, painel e ferramentas.
import { z } from 'zod';
import { ESTILOS, idDoDesenho, idDoEstilo } from '../estilos';
import { trocarEstilo } from './vestir'; import { COMBINACOES, CONTATOS } from '../estilos/combinacao';

export const OPCOES = {
  fundo: ['papel', 'tinta', 'destaque'],
  entrada: ['subir-desfoque', 'impacto', 'girar-queda', 'deslizar', 'crescer', 'surgir', 'tracar', 'nenhuma'],
  saida: ['nenhuma', 'sumir', 'encolher', 'crescer', 'deslizar', 'cair'],
  enfase: ['nenhuma', 'pulsar', 'balancar', 'flutuar', 'tremer', 'girar', 'respirar', 'piscar', 'orbitar'],
  direcao: ['auto', 'cima', 'baixo', 'esquerda', 'direita'],
  curva: ['expo.out', 'cubic.out', 'back.out', 'elastica', 'linear', 'livre'],
  modoTexto: ['padrao', 'palavra', 'letra', 'maquina', 'bloco', 'gigante', 'legenda'], modoItem: ['letra', 'palavra', 'bloco', 'gigante', 'legenda'],
  alinhar: ['esquerda', 'centro', 'direita'], papelFonte: ['titulo', 'texto'], tipoItem: ['texto', 'imagem', 'forma'],
  som: ['toque', 'impacto', 'corte', 'vento', 'sino', 'estalo', 'papel', 'subida', 'digital', 'gota'],
  camera: ['nenhuma', 'aproximar', 'afastar', 'deslocar', 'tremor', 'sobrevoo', 'orbita'],
  transicao: ['corte', 'varrer-cima', 'circulo', 'chicote', 'zoom-desfoque', 'rasgo', 'piscada', 'deslizar'],
  forma: ['nenhuma', 'circulo', 'quadrado', 'arco', 'raios'], formaItem: ['circulo', 'quadrado', 'arco', 'raios', 'linha', 'seta', 'estrela', 'triangulo', 'anel', 'balao', 'circulo-mao', 'seta-mao', 'estrela-mao', 'raios-mao', 'xis-mao', 'coracao-mao', 'espiral', 'ziguezague', 'rabisco', 'papel', 'nuvem', 'sol', 'morro', 'arvore', 'predio', 'casa', 'explosao', 'linhas-velocidade', 'gota'],
  tratamento: ['foto-grao', 'halftone', 'cor-chapada', 'original', 'duotone', 'risografia', 'gravura', 'papel-camadas', 'recortada', 'rabisco'],
  realce: ['nenhum', 'cor', 'tamanho', 'caixa', 'sublinhado'], textura: ['nenhuma', 'papel', 'pontos', 'linhas', 'quadriculado', 'raios'], bordas: ['rasgado', 'tesoura', 'limpo'], tamanhoPonto: ['medio', 'pequeno', 'grande'],
  particulas: ['nenhuma', 'vapor', 'brasas', 'farinha', 'brilhos', 'poeira', 'respingos', 'neve'],
  sombra: ['auto', 'nenhuma', 'solta', 'chao'], moldura: ['nenhuma', 'foto', 'quadro'], cadencia: ['lisa', 'dois', 'tres'],
  iluminacao: ['nenhuma', 'estudio', 'galeria', 'janela', 'noite', 'vela', 'entardecer'], filtro: ['nenhum', 'quente', 'frio', 'sepia', 'antigo'],
  caminho: ['nenhum', 'abrir', 'fechar', 'abrir-fechar', 'girar', 'girar-abrir', 'aberto', 'passar'], acao: ['nenhuma', 'parado', 'falar', 'acenar', 'apontar', 'andar', 'correr', 'pular', 'comemorar', 'pensar', 'negar', 'susto', 'triste'],
  junto: ['personagem', 'produto', 'cenario', 'quadro-a-quadro'], prendeEm: ['corpo', 'maoE', 'maoD', 'ponto'],
  fala: ['auto', 'sempre', 'nunca'], modoQuadros: ['ciclo', 'vai-e-volta', 'uma-vez'],
  efeito: ['nenhum', 'sino'], contato: CONTATOS,
  estilo: ESTILOS.map((e) => e.id) as unknown as readonly ['poster-editorial', 'tipografia-animada', 'colagem-grafica', 'produto-camadas', 'documentario-25d', 'cartoon-articulado', 'animacao-classica', 'massinha', 'cartoon-anos-40', 'desenho-tv-anos-60', 'ilustracao-vintage', 'retro-anos-30', 'explicativo-bonequinhos', 'flat-motion'],
  trilha: ['suingue', 'pulso', 'calma'],
  fontes: ['big-shoulders+newsreader', 'league-gothic+literata', 'gloock+instrument-sans', 'young-serif+sometype-mono', 'bagel-fat-one+familjen-grotesk', 'anybody+rethink-sans', 'bricolage-grotesque+dm-mono', 'titan-one+familjen-grotesk', 'chango+familjen-grotesk', 'gorditas+familjen-grotesk', 'oleo-script+familjen-grotesk', 'limelight+familjen-grotesk', 'gochi-hand+familjen-grotesk', 'unbounded+rethink-sans', 'fredoka+nunito', 'bangers+nunito', 'bebas-neue+manrope', 'archivo-black+archivo', 'space-grotesk+space-mono', 'manrope+manrope', 'caveat-brush+nunito', 'pacifico+nunito', 'playfair-display+manrope', 'bodoni-moda+manrope'],
} as const;

export const LIMITES = {
  duracao: [1, 20], intensidade: [0, 2], velocidade: [0.5, 2], atraso: [0, 160],
  cameraIntensidade: [0, 2], transicaoDuracao: [0.15, 0.8],
  imagemX: [-100, 1180], imagemY: [200, 1900], imagemEscala: [0.25, 2], rotacao: [-180, 180],
  ponto: [6, 26], contorno: [0, 24], fundoVerde: [0.2, 1], textoTamanho: [0.5, 1.5], textoX: [40, 700], textoY: [300, 1600], textoLargura: [300, 1000],
  formaTamanho: [200, 1500], formaD: [-600, 600], opacidade: [0, 1], tempo: [0, 20], movDuracao: [0.1, 3], itemX: [-400, 1480], itemY: [-400, 2320], itemEscala: [0.1, 5], itemTamanho: [20, 600], itemLargura: [4, 2000], recorte: [0, 0.9], profundidade: [0, 1.5], vozInicio: [0, 5], musicaInicio: [0, 600],
  camVida: [0, 2], ambiente: [0, 1], espalhar: [0, 2], forcaLuz: [0, 1.5], desfoque: [0, 60], caminhoD: [-1600, 1600], caminhoEscala: [0.1, 4], exagero: [0, 2], traco: [0, 2], quadros: [1, 8], porSegundo: [2, 24], pilha: [0, 1], sombraTexto: [0, 1],
  pulso: [0, 3], balanco: [0, 2], veu: [0, 1], luz: [0, 2], sombra: [0, 2], volume: [0, 1.2], bpm: [90, 150], grao: [0, 1],
} as const;

export const MAXIMOS = { linha: 48, destaque: 36, etiqueta: 34, fantasma: 14, item: 240, itens: 40, extras: 3 } as const;
export const FORMATOS = [{ id: '9:16', nome: 'Vertical 9:16', largura: 1080, altura: 1920 }, { id: '4:5', nome: 'Retrato 4:5', largura: 1080, altura: 1350 }, { id: '1:1', nome: 'Quadrado 1:1', largura: 1080, altura: 1080 }, { id: '16:9', nome: 'Horizontal 16:9', largura: 1920, altura: 1080 }] as const;
/** Medidas de um formato. Pedido antigo ou desconhecido vale vertical. */
export const medidasDe = (id: unknown) => FORMATOS.find((f) => f.id === id) ?? FORMATOS[0];
/** Área livre de texto em post orgânico, seção 13 da especificação. */
export const AREA_SEGURA = { topo: 297, base: 422, lados: 49 } as const;

const op = <K extends keyof typeof OPCOES>(k: K) => z.enum(OPCOES[k] as unknown as [string, ...string[]]) as unknown as z.ZodType<(typeof OPCOES)[K][number], (typeof OPCOES)[K][number]>;
const fx = (k: keyof typeof LIMITES) => z.number().min(LIMITES[k][0]).max(LIMITES[k][1]);
const cor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const CORES = ['papel', 'tinta', 'destaque', 'extra1', 'extra2', 'extra3'] as const;
/** Nome na paleta ou cor livre. */
const corRef = z.union([z.enum(CORES), cor]), corAuto = z.union([z.literal('auto'), corRef]);
// caminho relativo, dentro da pasta do vídeo
const arquivo = z.string().min(1).refine((s) => !/^([/\\]|[a-z]+:)/i.test(s) && !s.split(/[/\\]/).includes('..'), 'O caminho precisa ficar dentro da pasta do vídeo');

const bezier = z.tuple([z.number().min(0).max(1), z.number().min(-2).max(3), z.number().min(0).max(1), z.number().min(-2).max(3)]);
const mov = <T extends 'entrada' | 'saida'>(k: T, tipo: (typeof OPCOES)[T][number]) => z.object({ tipo: op(k).default(tipo as any), direcao: op('direcao').default('auto'), duracao: fx('movDuracao').default(k === 'saida' ? 0.35 : 0.5), intensidade: fx('intensidade').default(1), curva: op('curva').default('expo.out'), bezier: bezier.default([0.2, 0.8, 0.2, 1]) });
const enfase = z.object({ tipo: op('enfase').default('nenhuma'), intensidade: fx('intensidade').default(1), velocidade: fx('velocidade').default(1) });
const recorte = z.object({ topo: fx('recorte').default(0), base: fx('recorte').default(0), esq: fx('recorte').default(0), dir: fx('recorte').default(0) });
/** Fonte: null usa a do vídeo; ou o id de um par de FONTES; ou um arquivo da pasta fontes/. */
const fonte = z.union([op('fontes'), arquivo]).nullable().default(null);
const quando = { inicio: fx('tempo').nullable().default(null), fim: fx('tempo').nullable().default(null) }; // segundos na cena; null: automático e até o fim
const pt = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]);
/** Onde ficam as juntas, os olhos e a boca, de 0 a 1 dentro da área ocupada pela imagem. "Esquerda" é a de quem olha. */
export const PONTOS = { cabeca: [0.5, 0.06], pescoco: [0.5, 0.36], ombroE: [0.36, 0.44], maoE: [0.12, 0.6], ombroD: [0.64, 0.44], maoD: [0.88, 0.6], quadrilE: [0.42, 0.68], peE: [0.38, 0.97], quadrilD: [0.58, 0.68], peD: [0.62, 0.97] } as const;
export const PontosEsquema = z.object(Object.fromEntries(Object.entries(PONTOS).map(([k, v]) => [k, pt.default([...v] as [number, number])])) as { [K in keyof typeof PONTOS]: z.ZodDefault<typeof pt> }).prefault({});
const quadros = z.object({ colunas: z.number().int().min(1).max(8).default(1), linhas: z.number().int().min(1).max(8).default(1), porSegundo: fx('porSegundo').default(8), modo: op('modoQuadros').default('ciclo') });
/** Personagem do vídeo. As juntas valem para todas as cenas em que ele aparece. */
export const PersonagemEsquema = z.object({ id: z.string().regex(/^[a-z0-9-]{1,20}$/), nome: z.string().max(40).default(''), arquivo, pontos: PontosEsquema, olhoE: pt.nullable().default(null), olhoD: pt.nullable().default(null), olho: z.number().min(0.01).max(0.2).default(0.045), boca: pt.nullable().default(null), bocaTam: z.number().min(0.02).max(0.3).default(0.07), quadros: quadros.prefault({}), /** outras poses do mesmo personagem, cada uma com as próprias juntas */ poses: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]{1,20}$/), arquivo, pontos: PontosEsquema, olhoE: pt.nullable().default(null), olhoD: pt.nullable().default(null), boca: pt.nullable().default(null) })).max(8).default([]) });
export type Personagem = z.infer<typeof PersonagemEsquema>;
export const DetalheEsquema = z.object({ id: z.string().regex(/^[a-z0-9-]{1,20}$/), texto: z.string().min(1).max(28), ponto: pt });
/** Parte do produto, de baixo para cima. */
export const CamadaEsquema = z.object({ id: z.string().regex(/^[a-z0-9-]{1,20}$/), arquivo, nome: z.string().max(28).default(''), beneficio: z.string().max(40).default(''), numero: z.string().max(14).default(''), preco: z.string().max(14).default(''), largura: z.number().min(0.2).max(1.4).default(1), recorte: recorte.prefault({}) });
export type Camada = z.infer<typeof CamadaEsquema>;
/** Item livre. Um só formato para os três tipos: o que não serve ao tipo é ignorado. x e y são o centro. */
export const ItemEsquema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,24}$/).refine((v) => !['texto', 'imagem', 'forma', 'etiqueta', 'linha', 'destaque'].includes(v), 'Nome reservado'), tipo: op('tipoItem'), nome: z.string().max(40).default(''),
  x: fx('itemX').default(540), y: fx('itemY').default(960), escala: fx('itemEscala').default(1), rotacao: fx('rotacao').default(0), opacidade: fx('opacidade').default(1), profundidade: fx('profundidade').default(0.12), oculto: z.boolean().default(false), travado: z.boolean().default(false),
  cor: corAuto.default('auto'), largura: fx('itemLargura').default(800), altura: fx('itemLargura').default(400),
  texto: z.string().max(MAXIMOS.item).default(''), modo: op('modoItem').default('palavra'), papel: op('papelFonte').default('titulo'), fonte, tamanho: fx('itemTamanho').default(110), alinhar: op('alinhar').default('centro'), fundo: z.union([z.enum(['auto', 'nenhum']), corRef]).default('auto'), atraso: fx('atraso').default(80),
  arquivo: arquivo.nullable().default(null), tratamento: op('tratamento').default('foto-grao'), ponto: fx('ponto').default(12), contorno: fx('contorno').default(0), fundoVerde: fx('fundoVerde').default(0.6), recorte: recorte.prefault({}), cobrir: z.boolean().default(false), sombra: op('sombra').default('auto'), desfoque: fx('desfoque').default(0), moldura: op('moldura').default('nenhuma'), espelhar: z.boolean().default(false), apoio: z.enum(['centro', 'base']).default('centro'), prende: z.string().max(24).default(''), prendeEm: op('prendeEm').default('corpo'), /** com prendeEm "ponto": lugar na área ocupada pela imagem em que está preso, de 0 a 1 */ noPonto: pt.default([0.5, 0.5]), pilha: fx('pilha').default(0), /** quanto o recorte recebe a cor da luz do cenário */ ambiente: fx('ambiente').default(0),
  personagem: z.string().max(20).default(''), pose: z.string().max(20).default(''), depois: z.object({ em: fx('tempo').nullable().default(null), pose: z.string().max(20).default(''), acao: op('acao').default('parado') }).prefault({}), foco: z.object({ de: fx('tempo').nullable().default(null), ate: fx('tempo').nullable().default(null) }).prefault({}), acao: op('acao').default('nenhuma'), exagero: fx('exagero').default(1), ritmo: fx('velocidade').default(1), traco: fx('traco').default(0), fala: op('fala').default('auto'), quadros: quadros.prefault({}),
  caminho: z.object({ tipo: op('caminho').default('nenhum'), dx: fx('caminhoD').default(0), dy: fx('caminhoD').default(0), rotacao: fx('rotacao').default(0), escala: fx('caminhoEscala').default(1), inicio: fx('tempo').default(0.3), duracao: fx('movDuracao').default(0.9), curva: op('curva').default('back.out') }).prefault({}),
  forma: op('formaItem').default('circulo'), ...quando, entrada: mov('entrada', 'subir-desfoque').prefault({}), enfase: enfase.prefault({}), saida: mov('saida', 'nenhuma').prefault({}), som: z.union([z.enum(['auto', 'nenhum']), op('som')]).default('auto'),
}).refine((i) => i.tipo !== 'imagem' || !!i.arquivo, { message: 'Item de imagem sem arquivo', path: ['arquivo'] });
export type Item = z.infer<typeof ItemEsquema>;
const parte = z.object({ opacidade: fx('opacidade').default(1), rotacao: fx('rotacao').default(0), ...quando, oculto: z.boolean().default(false), travado: z.boolean().default(false), enfase: enfase.prefault({}), saida: mov('saida', 'nenhuma').prefault({}) });
export type Parte = z.infer<typeof parte>;
export const PARTES = ['forma', 'imagem', 'texto', 'etiqueta'] as const;
export const SomEsquema = z.object({ id: z.string().regex(/^[a-z0-9-]{1,24}$/), tipo: op('som'), t: fx('tempo'), volume: fx('volume').default(1) });

export const Palavra = z.object({ texto: z.string(), de: z.number().min(0), ate: z.number().min(0) });
export const CenaEsquema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,24}$/),
  duracao: fx('duracao'),
  fundo: corRef,
  etiqueta: z.string().max(MAXIMOS.etiqueta),
  fantasma: z.string().max(MAXIMOS.fantasma),
  texto: z.object({ linha: z.string().max(MAXIMOS.linha), destaque: z.string().max(MAXIMOS.destaque), x: fx('textoX'), y: fx('textoY'), tamanho: fx('textoTamanho'), alturaMax: z.number().min(200).max(1300), largura: fx('textoLargura').default(960), modo: op('modoTexto').default('padrao'), fonte, cor: corAuto.default('auto'), corDestaque: corAuto.default('auto'), realce: op('realce').default('nenhum'), sombra: fx('sombraTexto').default(0), pulso: fx('pulso').default(1), balanco: fx('balanco').default(1) }),
  imagem: z.object({
    arquivo, x: fx('imagemX'), y: fx('imagemY'), escala: fx('imagemEscala'), rotacao: fx('rotacao'),
    tratamento: op('tratamento'), ponto: fx('ponto'), contorno: fx('contorno'), fundoVerde: fx('fundoVerde'), recorte: recorte.prefault({}), cobrir: z.boolean().default(false), veu: fx('veu').default(0), sombra: op('sombra').default('auto'), desfoque: fx('desfoque').default(0), moldura: op('moldura').default('nenhuma'),
  }).nullable(),
  forma: z.object({ tipo: op('forma'), cor: corRef, tamanho: fx('formaTamanho'), dx: fx('formaD'), dy: fx('formaD') }),
  particulas: op('particulas'), textura: op('textura').default('nenhuma'), luz: fx('luz').default(0),
  movimento: z.object({ entrada: op('entrada'), intensidade: fx('intensidade'), velocidade: fx('velocidade'), atraso: fx('atraso'), curva: op('curva'), direcao: op('direcao').default('auto'), bezier: bezier.default([0.2, 0.8, 0.2, 1]) }),
  camera: z.object({ tipo: op('camera'), intensidade: fx('cameraIntensidade'), vida: fx('camVida').default(0), espalhar: fx('espalhar').default(1) }),
  iluminacao: z.object({ tipo: op('iluminacao').default('nenhuma'), forca: fx('forcaLuz').default(1), x: fx('itemX').default(540), y: fx('itemY').default(1080), filtro: op('filtro').default('nenhum') }).prefault({}), cadencia: op('cadencia').default('lisa'),
  /** estilo só desta cena; vazio segue o do vídeo. `junto` soma recursos de outros estilos por cima. */
  estilo: z.preprocess((v) => (v ? idDoEstilo(String(v)) : null), op('estilo').nullable()).default(null) as unknown as z.ZodType<(typeof OPCOES)['estilo'][number] | null>, opcoes: z.record(z.string(), z.string()).default({}), junto: z.array(op('junto')).default([]), acabamento: z.object({ grao: fx('grao').nullable().default(null), sombra: fx('sombra').nullable().default(null), bordas: op('bordas').nullable().default(null) }).prefault({}),
  cenario: arquivo.nullable().default(null), atores: z.array(z.object({ id: z.string(), acao: op('acao').default('parado'), pose: z.string().default(''), depois: z.object({ em: fx('tempo').nullable().default(null), pose: z.string().default(''), acao: op('acao').default('parado') }).optional() })).max(4).default([]), camada: z.string().default(''), /** na combinação com produto, como o personagem e o produto se encontram */ contato: op('contato').default('auto'),
  transicao: z.object({ tipo: op('transicao'), duracao: fx('transicaoDuracao') }), // como ESTA cena entra
  efeito: op('efeito'),
  itens: z.array(ItemEsquema).max(MAXIMOS.itens).default([]).refine((c) => new Set(c.map((x) => x.id)).size === c.length, 'Há itens com o mesmo id'),
  partes: z.object({ texto: parte.prefault({}), imagem: parte.prefault({}), forma: parte.prefault({}), etiqueta: parte.prefault({}) }).prefault({}),
  ordem: z.array(z.string()).default([]), // do fundo para a frente; quem falta na lista fica no lugar normal
  sons: z.array(SomEsquema).max(60).default([]), sonsAuto: z.boolean().default(true),
  fala: z.string().default(''),
  quem: z.string().default('narrador'),
  voz: z.object({ arquivo, duracao: z.number().positive(), inicio: z.number().min(0).max(5), palavras: z.array(Palavra) }).nullable().default(null),
});

/** Combinação que a pessoa escolheu na criação. Nula: o vídeo usa um estilo só. O produto é livre: ela descreve e manda as fotos. */
export const Combinacao = z.object({ tipo: z.enum(COMBINACOES.map((c) => c.id) as unknown as ['animacao-produto', 'mascote-produto']), produto: z.string().max(400).default(''), fotos: z.array(arquivo).max(8).default([]) });
export const Receita = z.object({
  versao: z.literal(2),
  titulo: z.string(),
  semente: z.number().int(),
  formato: z.object({ tipo: z.literal('9:16'), largura: z.literal(1080), altura: z.literal(1920), fps: z.number().int().min(24).max(60) }),
  estilo: z.object({ animacao: z.preprocess((v) => (typeof v === 'string' ? idDoEstilo(v) : v), op('estilo')) as unknown as z.ZodType<(typeof OPCOES)['estilo'][number], string>, grao: fx('grao'), desenho: z.string().transform(idDoDesenho).default('foto-pb-grao'), base: z.string().default('foto-realista'), ponto: op('tamanhoPonto').default('medio'), opcoes: z.record(z.string(), z.string()).default({}), bordas: op('bordas').default('rasgado'), sombra: fx('sombra').default(1), combinacao: Combinacao.nullable().default(null) }),
  paleta: z.object({ papel: cor, tinta: cor, destaque: cor, extras: z.array(cor).max(MAXIMOS.extras).default([]) }),
  fontes: op('fontes'), fontesProprias: z.object({ titulo: arquivo.nullable().default(null), texto: arquivo.nullable().default(null) }).prefault({}),
  audio: z.object({ musica: op('trilha'), arquivo: arquivo.nullable().default(null), arquivoInicio: fx('musicaInicio').default(0), bpm: fx('bpm'), trilha: fx('volume'), efeitos: fx('volume'), voz: fx('volume') }),
  personagens: z.array(PersonagemEsquema).max(8).default([]), produto: z.object({ nome: z.string().max(40).default(''), /** o produto fechado, em uma imagem só */ inteiro: arquivo.nullable().default(null), /** características reais, cada uma no lugar da foto em que aparece */ detalhes: z.array(DetalheEsquema).max(6).default([]), efeito: op('particulas').default('nenhuma'), camadas: z.array(CamadaEsquema).max(8).default([]) }).prefault({}),
  cenas: z.array(CenaEsquema).min(1).max(120).refine((c) => new Set(c.map((x) => x.id)).size === c.length, 'Há cenas com o mesmo id'),
});
export type Receita = z.infer<typeof Receita>;
export type Cena = z.infer<typeof CenaEsquema>;

export const Ajustes = z.object({
  versao: z.literal(1).default(1),
  valores: z.record(z.string(), z.unknown()).default({}),
  cenas: z.array(z.object({ id: z.string(), copiaDe: z.string().optional(), nova: z.boolean().optional() })).optional(),
  conhecidas: z.array(z.string()).optional(),
  itens: z.record(z.string(), z.object({ novos: z.array(z.unknown()).default([]), removidos: z.array(z.string()).default([]) })).optional(),
});
export type Ajustes = z.infer<typeof Ajustes>;
export const ajustesVazios = (): Ajustes => ({ versao: 1, valores: {} });

/** Cena vazia, para a pessoa montar do zero. */
export const cenaVazia = (id: string, extra: Partial<Cena> = {}): Cena => CenaEsquema.parse({ id, duracao: 3, fundo: 'papel', etiqueta: '', fantasma: '', texto: { linha: '', destaque: '', x: 60, y: 374, tamanho: 1, alturaMax: 480 }, imagem: null, forma: { tipo: 'nenhuma', cor: 'destaque', tamanho: 800, dx: 0, dy: 0 }, particulas: 'nenhuma',
  movimento: { entrada: 'subir-desfoque', intensidade: 1, velocidade: 1, atraso: 80, curva: 'expo.out' }, camera: { tipo: 'nenhuma', intensidade: 1, vida: 0, espalhar: 1 }, transicao: { tipo: 'corte', duracao: 0.4 }, efeito: 'nenhum', ...extra });
export const criarItem = (d: Partial<z.input<typeof ItemEsquema>> & { id: string; tipo: Item['tipo'] }): Item => ItemEsquema.parse({ profundidade: d.tipo === 'imagem' ? 1 : d.tipo === 'forma' ? 0.65 : 0.12, ...(d.tipo === 'forma' ? { largura: 400, altura: 400, entrada: { tipo: 'crescer' } } : {}), ...d });
/** Ordem real das camadas, do fundo para a frente. */
export function camadas(c: Cena): string[] {
  const todas = [...PARTES.slice(0, 2), 'texto', ...c.itens.map((i) => i.id), 'etiqueta'], dita = c.ordem.filter((x, i) => todas.includes(x) && c.ordem.indexOf(x) === i), out = [...dita];
  todas.forEach((x, i) => { if (out.includes(x)) return; const antes = todas.slice(0, i).reverse().find((k) => out.includes(k)); out.splice(antes ? out.indexOf(antes) + 1 : 0, 0, x); }); return out;
}
/** Cor de verdade a partir do nome na paleta ou do hex. Extra que não existe vira destaque. */
export const corDe = (p: Receita['paleta'], c: string): string => (c.startsWith('#') ? c : c.startsWith('extra') ? p.extras[+c.slice(5) - 1] ?? p.destaque : (p as any)[c] ?? p.destaque);

const achar = (o: any, k: string) => (Array.isArray(o) ? o.find((c) => c.id === k) : o?.[k]);
export function lerCaminho(r: Receita, caminho: string): any { return caminho.split('.').reduce(achar, r as any); }

/** Aplica as edições da pessoa sem alterar a receita. O que não tem destino ou sai do limite é ignorado, nunca derruba o vídeo. */
export function aplicarAjustes(base: Receita, ajustes?: Partial<Ajustes> | null): Receita {
  const lida = Receita.safeParse(base), r = structuredClone(lida.success ? lida.data : base); if (!ajustes) return r; // completa os campos novos em vídeo antigo
  if (ajustes.cenas?.length) {
    const orig = new Map(r.cenas.map((c) => [c.id, c])), nova: Cena[] = [], usados = new Set<string>();
    for (const { id, copiaDe, nova: vazia } of ajustes.cenas) { if (vazia && !orig.has(id) && !usados.has(id) && /^[a-z0-9-]{1,24}$/.test(id)) { nova.push(cenaVazia(id)); usados.add(id); continue; } const c = orig.get(copiaDe ?? id); if (c && !usados.has(id)) { nova.push({ ...structuredClone(c), id }); usados.add(id); } }
    const conhecidas = new Set(ajustes.conhecidas ?? r.cenas.map((c) => c.id));
    r.cenas.forEach((c, i) => { if (usados.has(c.id) || conhecidas.has(c.id)) return; const antes = r.cenas.slice(0, i).reverse().find((k) => usados.has(k.id)); nova.splice(antes ? nova.findIndex((k) => k.id === antes.id) + 1 : 0, 0, c); usados.add(c.id); });
    if (nova.length) r.cenas = nova;
  }
  const v = ajustes.valores ?? {}, txt = (k: string) => (typeof v[k] === 'string' ? (v[k] as string) : undefined), opc = Object.fromEntries(Object.entries(v).flatMap(([k, x]) => (k.startsWith('estilo.opcoes.') && typeof x === 'string' ? [[k.slice(14), x]] : [])));
  const dasCenas: Record<string, { estilo?: string | null; opcoes: Record<string, string>; junto?: string[] }> = {}; for (const [k, x] of Object.entries(v)) { const m = /^cenas\.([^.]+)\.(estilo|junto|opcoes\.(.+))$/.exec(k); if (!m) continue; const q = (dasCenas[m[1]] ??= { opcoes: {} }); if (m[2] === 'estilo') q.estilo = typeof x === 'string' ? x : null; else if (m[2] === 'junto') { if (Array.isArray(x)) q.junto = x.map(String); } else if (typeof x === 'string') q.opcoes[m[3]] = x; }
  const animacao = txt('estilo.animacao'), desenho = txt('estilo.desenho'), ponto = txt('estilo.ponto'); if (animacao || desenho || ponto || Object.keys(opc).length || Object.keys(dasCenas).length) trocarEstilo(r, { animacao, desenho, ponto, opcoes: opc, cenas: dasCenas }); // o estilo entra antes: o que a pessoa mexeu à mão vale por cima
  for (const [cena, m] of Object.entries(ajustes.itens ?? {})) {
    const c = r.cenas.find((x) => x.id === cena); if (!c) continue; const fora = new Set(m.removidos ?? []); c.itens = c.itens.filter((i) => !fora.has(i.id));
    for (const n of m.novos ?? []) { const i = ItemEsquema.safeParse(n); if (i.success && c.itens.length < MAXIMOS.itens && !c.itens.some((x) => x.id === i.data.id)) c.itens.push(i.data); }
  }
  const antigos = new Map<string, { alvo: any; fim: string; valor: unknown }>();
  for (const [caminho, valor] of Object.entries(v)) {
    if (/^estilo\.(animacao|desenho|ponto|opcoes)|^cenas\.[^.]+\.(estilo|junto|opcoes)(\.|$)/.test(caminho)) continue;
    const p = caminho.split('.'), fim = p.pop()!, alvo = p.reduce(achar, r as any);
    if (!alvo || (Array.isArray(alvo) && !(typeof valor === 'number' && /^[01]$/.test(fim))) || fim === 'id' || !Object.hasOwn(alvo, fim)) continue;
    antigos.set(caminho, { alvo, fim, valor: alvo[fim] }); alvo[fim] = valor;
  }
  const t = Receita.safeParse(r); if (t.success) return t.data;
  for (const e of t.error.issues) { const p = e.path.map((k, i) => (e.path[i - 1] === 'cenas' && typeof k === 'number' ? r.cenas[k].id : e.path[i - 1] === 'itens' && typeof k === 'number' ? r.cenas[e.path[1] as number].itens[k].id : e.path[i - 1] === 'personagens' && typeof k === 'number' ? r.personagens[k].id : String(k))).join('.'); for (const [c, a] of antigos) if (p === c || p.startsWith(c + '.') || c.startsWith(p + '.')) a.alvo[a.fim] = a.valor; }
  return Receita.parse(r);
}
