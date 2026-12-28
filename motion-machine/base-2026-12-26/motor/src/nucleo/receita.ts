// Formato da receita, versão 2. Limites e opções vivem aqui e valem para motor, painel e ferramentas.
import { z } from 'zod';
import { ESTILOS, idDoDesenho, idDoEstilo } from '../estilos';
import { trocarEstilo } from './vestir';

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
  camera: ['nenhuma', 'aproximar', 'afastar', 'deslocar', 'tremor'],
  transicao: ['corte', 'varrer-cima', 'circulo', 'chicote', 'zoom-desfoque', 'rasgo', 'piscada', 'deslizar'],
  forma: ['nenhuma', 'circulo', 'quadrado', 'arco', 'raios'], formaItem: ['circulo', 'quadrado', 'arco', 'raios', 'linha', 'seta', 'estrela', 'triangulo', 'anel', 'balao', 'circulo-mao', 'seta-mao', 'estrela-mao', 'raios-mao', 'xis-mao', 'coracao-mao', 'espiral', 'ziguezague', 'rabisco'],
  tratamento: ['foto-grao', 'halftone', 'cor-chapada', 'original', 'duotone', 'risografia', 'gravura', 'papel-camadas', 'recortada', 'rabisco'],
  realce: ['nenhum', 'cor', 'tamanho', 'caixa', 'sublinhado'], textura: ['nenhuma', 'papel', 'pontos', 'linhas', 'quadriculado', 'raios'], bordas: ['rasgado', 'tesoura', 'limpo'], tamanhoPonto: ['medio', 'pequeno', 'grande'],
  particulas: ['nenhuma', 'vapor', 'brasas', 'farinha', 'brilhos'],
  efeito: ['nenhum', 'sino'],
  estilo: ESTILOS.map((e) => e.id) as unknown as readonly ['poster-editorial', 'tipografia-animada', 'colagem-grafica'],
  trilha: ['suingue', 'pulso', 'calma'],
  fontes: ['big-shoulders+newsreader', 'league-gothic+literata', 'gloock+instrument-sans', 'young-serif+sometype-mono', 'bagel-fat-one+familjen-grotesk', 'anybody+rethink-sans', 'bricolage-grotesque+dm-mono'],
} as const;

export const LIMITES = {
  duracao: [1, 20], intensidade: [0, 2], velocidade: [0.5, 2], atraso: [0, 160],
  cameraIntensidade: [0, 2], transicaoDuracao: [0.15, 0.8],
  imagemX: [-100, 1180], imagemY: [200, 1900], imagemEscala: [0.25, 2], rotacao: [-180, 180],
  ponto: [6, 26], contorno: [0, 24], fundoVerde: [0.2, 1], textoTamanho: [0.5, 1.5], textoX: [40, 700], textoY: [300, 1600], textoLargura: [300, 1000],
  formaTamanho: [200, 1500], formaD: [-600, 600], opacidade: [0, 1], tempo: [0, 20], movDuracao: [0.1, 3], itemX: [-400, 1480], itemY: [-400, 2320], itemEscala: [0.1, 5], itemTamanho: [20, 600], itemLargura: [20, 1600], recorte: [0, 0.45], profundidade: [0, 1.5], vozInicio: [0, 5], musicaInicio: [0, 600],
  pulso: [0, 3], balanco: [0, 2], veu: [0, 1], luz: [0, 2], sombra: [0, 2], volume: [0, 1.2], bpm: [90, 150], grao: [0, 1],
} as const;

export const MAXIMOS = { linha: 48, destaque: 36, etiqueta: 34, fantasma: 14, item: 240, itens: 40, extras: 3 } as const;
export const FORMATOS = [{ id: '9:16', nome: 'Vertical 9:16', largura: 1080, altura: 1920 }] as const;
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
/** Item livre. Um só formato para os três tipos: o que não serve ao tipo é ignorado. x e y são o centro. */
export const ItemEsquema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,24}$/).refine((v) => !['texto', 'imagem', 'forma', 'etiqueta', 'linha', 'destaque'].includes(v), 'Nome reservado'), tipo: op('tipoItem'), nome: z.string().max(40).default(''),
  x: fx('itemX').default(540), y: fx('itemY').default(960), escala: fx('itemEscala').default(1), rotacao: fx('rotacao').default(0), opacidade: fx('opacidade').default(1), profundidade: fx('profundidade').default(0.12), oculto: z.boolean().default(false), travado: z.boolean().default(false),
  cor: corAuto.default('auto'), largura: fx('itemLargura').default(800), altura: fx('itemLargura').default(400),
  texto: z.string().max(MAXIMOS.item).default(''), modo: op('modoItem').default('palavra'), papel: op('papelFonte').default('titulo'), fonte, tamanho: fx('itemTamanho').default(110), alinhar: op('alinhar').default('centro'), fundo: z.union([z.enum(['auto', 'nenhum']), corRef]).default('auto'), atraso: fx('atraso').default(80),
  arquivo: arquivo.nullable().default(null), tratamento: op('tratamento').default('foto-grao'), ponto: fx('ponto').default(12), contorno: fx('contorno').default(0), fundoVerde: fx('fundoVerde').default(0.6), recorte: recorte.prefault({}),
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
  texto: z.object({ linha: z.string().max(MAXIMOS.linha), destaque: z.string().max(MAXIMOS.destaque), x: fx('textoX'), y: fx('textoY'), tamanho: fx('textoTamanho'), alturaMax: z.number().min(200).max(1300), largura: fx('textoLargura').default(960), modo: op('modoTexto').default('padrao'), fonte, cor: corAuto.default('auto'), corDestaque: corAuto.default('auto'), realce: op('realce').default('nenhum'), pulso: fx('pulso').default(1), balanco: fx('balanco').default(1) }),
  imagem: z.object({
    arquivo, x: fx('imagemX'), y: fx('imagemY'), escala: fx('imagemEscala'), rotacao: fx('rotacao'),
    tratamento: op('tratamento'), ponto: fx('ponto'), contorno: fx('contorno'), fundoVerde: fx('fundoVerde'), recorte: recorte.prefault({}), cobrir: z.boolean().default(false), veu: fx('veu').default(0),
  }).nullable(),
  forma: z.object({ tipo: op('forma'), cor: corRef, tamanho: fx('formaTamanho'), dx: fx('formaD'), dy: fx('formaD') }),
  particulas: op('particulas'), textura: op('textura').default('nenhuma'), luz: fx('luz').default(0),
  movimento: z.object({ entrada: op('entrada'), intensidade: fx('intensidade'), velocidade: fx('velocidade'), atraso: fx('atraso'), curva: op('curva'), direcao: op('direcao').default('auto'), bezier: bezier.default([0.2, 0.8, 0.2, 1]) }),
  camera: z.object({ tipo: op('camera'), intensidade: fx('cameraIntensidade') }),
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

export const Receita = z.object({
  versao: z.literal(2),
  titulo: z.string(),
  semente: z.number().int(),
  formato: z.object({ tipo: z.literal('9:16'), largura: z.literal(1080), altura: z.literal(1920), fps: z.number().int().min(24).max(60) }),
  estilo: z.object({ animacao: z.preprocess((v) => (typeof v === 'string' ? idDoEstilo(v) : v), op('estilo')) as unknown as z.ZodType<(typeof OPCOES)['estilo'][number], string>, grao: fx('grao'), desenho: z.string().transform(idDoDesenho).default('foto-pb-grao'), base: z.string().default('foto-realista'), ponto: op('tamanhoPonto').default('medio'), opcoes: z.record(z.string(), z.string()).default({}), bordas: op('bordas').default('rasgado'), sombra: fx('sombra').default(1) }),
  paleta: z.object({ papel: cor, tinta: cor, destaque: cor, extras: z.array(cor).max(MAXIMOS.extras).default([]) }),
  fontes: op('fontes'), fontesProprias: z.object({ titulo: arquivo.nullable().default(null), texto: arquivo.nullable().default(null) }).prefault({}),
  audio: z.object({ musica: op('trilha'), arquivo: arquivo.nullable().default(null), arquivoInicio: fx('musicaInicio').default(0), bpm: fx('bpm'), trilha: fx('volume'), efeitos: fx('volume'), voz: fx('volume') }),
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
  movimento: { entrada: 'subir-desfoque', intensidade: 1, velocidade: 1, atraso: 80, curva: 'expo.out' }, camera: { tipo: 'nenhuma', intensidade: 1 }, transicao: { tipo: 'corte', duracao: 0.4 }, efeito: 'nenhum', ...extra });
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
  const animacao = txt('estilo.animacao'), desenho = txt('estilo.desenho'), ponto = txt('estilo.ponto'); if (animacao || desenho || ponto || Object.keys(opc).length) trocarEstilo(r, { animacao, desenho, ponto, opcoes: opc }); // o estilo entra antes: o que a pessoa mexeu à mão vale por cima
  for (const [cena, m] of Object.entries(ajustes.itens ?? {})) {
    const c = r.cenas.find((x) => x.id === cena); if (!c) continue; const fora = new Set(m.removidos ?? []); c.itens = c.itens.filter((i) => !fora.has(i.id));
    for (const n of m.novos ?? []) { const i = ItemEsquema.safeParse(n); if (i.success && c.itens.length < MAXIMOS.itens && !c.itens.some((x) => x.id === i.data.id)) c.itens.push(i.data); }
  }
  const antigos = new Map<string, { alvo: any; fim: string; valor: unknown }>();
  for (const [caminho, valor] of Object.entries(v)) {
    if (/^estilo\.(animacao|desenho|ponto|opcoes)/.test(caminho)) continue;
    const p = caminho.split('.'), fim = p.pop()!, alvo = p.reduce(achar, r as any);
    if (!alvo || Array.isArray(alvo) || fim === 'id' || !Object.hasOwn(alvo, fim)) continue;
    antigos.set(caminho, { alvo, fim, valor: alvo[fim] }); alvo[fim] = valor;
  }
  const t = Receita.safeParse(r); if (t.success) return t.data;
  for (const e of t.error.issues) { const p = e.path.map((k, i) => (e.path[i - 1] === 'cenas' && typeof k === 'number' ? r.cenas[k].id : e.path[i - 1] === 'itens' && typeof k === 'number' ? r.cenas[e.path[1] as number].itens[k].id : String(k))).join('.'); for (const [c, a] of antigos) if (p === c || p.startsWith(c + '.') || c.startsWith(p + '.')) a.alvo[a.fim] = a.valor; }
  return Receita.parse(r);
}
