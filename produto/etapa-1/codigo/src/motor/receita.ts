// Formato da receita. Limites, opções e valores vivem aqui e são usados pelo motor e pelo painel.
import { z } from 'zod';

export const OPCOES = {
  fundo: ['papel', 'tinta', 'destaque'],
  entrada: ['subir-desfoque', 'impacto', 'girar-queda', 'deslizar'],
  curva: ['expo.out', 'cubic.out', 'back.out', 'elastica', 'linear'],
  camera: ['nenhuma', 'aproximar', 'afastar', 'deslocar', 'tremor'],
  transicao: ['corte', 'varrer-cima', 'circulo', 'chicote', 'zoom-desfoque', 'rasgo'],
  forma: ['nenhuma', 'circulo', 'quadrado', 'arco', 'raios'],
  tratamento: ['foto-grao', 'halftone', 'cor-chapada'],
  particulas: ['nenhuma', 'vapor', 'brasas', 'farinha'],
  efeito: ['nenhum', 'sino'],
  fontes: ['big-shoulders+newsreader', 'league-gothic+literata', 'gloock+instrument-sans'],
} as const;

export const LIMITES = {
  duracao: [1, 6], intensidade: [0, 2], velocidade: [0.5, 2], atraso: [0, 160],
  cameraIntensidade: [0, 2], transicaoDuracao: [0.15, 0.8],
  imagemX: [140, 940], imagemY: [700, 1700], imagemEscala: [0.4, 1.6], rotacao: [-45, 45],
  ponto: [6, 26], contorno: [0, 24], fundoVerde: [0.2, 1], textoTamanho: [0.6, 1.3], textoY: [300, 1000],
  formaTamanho: [300, 1300], volume: [0, 1.2], bpm: [90, 150], grao: [0, 1],
} as const;

const op = <K extends keyof typeof OPCOES>(k: K) => z.enum(OPCOES[k] as any) as unknown as z.ZodType<(typeof OPCOES)[K][number]>;
const fx = (k: keyof typeof LIMITES) => z.number().min(LIMITES[k][0]).max(LIMITES[k][1]);
const cor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

const cena = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  duracao: fx('duracao'),
  fundo: op('fundo'),
  etiqueta: z.string().max(34),
  fantasma: z.string().max(8),
  texto: z.object({ linha: z.string().max(48), destaque: z.string().max(36), y: fx('textoY'), tamanho: fx('textoTamanho'), alturaMax: z.number().min(200).max(900) }),
  imagem: z.object({
    arquivo: z.string(), x: fx('imagemX'), y: fx('imagemY'), escala: fx('imagemEscala'), rotacao: fx('rotacao'),
    tratamento: op('tratamento'), ponto: fx('ponto'), contorno: fx('contorno'), fundoVerde: fx('fundoVerde'),
  }).nullable(),
  forma: z.object({ tipo: op('forma'), cor: op('fundo'), tamanho: fx('formaTamanho'), dx: z.number(), dy: z.number() }),
  particulas: op('particulas'),
  movimento: z.object({ entrada: op('entrada'), intensidade: fx('intensidade'), velocidade: fx('velocidade'), atraso: fx('atraso'), curva: op('curva') }),
  camera: z.object({ tipo: op('camera'), intensidade: fx('cameraIntensidade') }),
  transicao: z.object({ tipo: op('transicao'), duracao: fx('transicaoDuracao') }), // como ESTA cena entra
  efeito: op('efeito'),
});

export const Receita = z.object({
  versao: z.literal(1),
  titulo: z.string(),
  semente: z.number().int(),
  formato: z.object({ largura: z.literal(1080), altura: z.literal(1920), fps: z.number().int().min(24).max(60) }),
  estilo: z.object({ animacao: z.literal('poster-editorial'), grao: fx('grao') }),
  paleta: z.object({ papel: cor, tinta: cor, destaque: cor }),
  fontes: op('fontes'),
  audio: z.object({ bpm: fx('bpm'), trilha: fx('volume'), efeitos: fx('volume') }),
  cenas: z.array(cena).min(1),
});
export type Receita = z.infer<typeof Receita>;
export type Cena = z.infer<typeof cena>;
export type Ajustes = Record<string, unknown>; // "cenas.c1.camera.tipo" -> valor

/** Aplica os ajustes da pessoa sobre a receita, sem alterar a original. Rejeita valor fora dos limites. */
export function aplicarAjustes(base: Receita, ajustes: Ajustes): Receita {
  const r: any = structuredClone(base);
  for (const [caminho, valor] of Object.entries(ajustes)) {
    const p = caminho.split('.'); let alvo: any = r;
    for (const k of p.slice(0, -1)) alvo = Array.isArray(alvo) ? alvo.find((c) => c.id === k) : alvo?.[k];
    const fim = p[p.length - 1];
    if (!alvo || !Object.hasOwn(alvo, fim)) throw new Error(`Ajuste sem destino na receita: ${caminho}`);
    alvo[fim] = valor;
  }
  return Receita.parse(r);
}
export function lerCaminho(r: Receita, caminho: string): any {
  return caminho.split('.').reduce((o: any, k) => (Array.isArray(o) ? o.find((c) => c.id === k) : o?.[k]), r);
}
