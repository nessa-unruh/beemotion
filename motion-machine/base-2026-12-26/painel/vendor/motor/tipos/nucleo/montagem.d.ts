import { z } from 'zod';
import { Receita } from './receita';
import { FONTES } from './catalogo';
export declare const Pedido: z.ZodObject<{
    versao: z.ZodDefault<z.ZodLiteral<1>>;
    id: z.ZodDefault<z.ZodString>;
    titulo: z.ZodString;
    tema: z.ZodString;
    roteiroProprio: z.ZodOptional<z.ZodString>;
    objetivo: z.ZodDefault<z.ZodEnum<{
        contar: "contar";
        divulgar: "divulgar";
        ensinar: "ensinar";
        vender: "vender";
    }>>;
    estilo: z.ZodPreprocess<z.ZodType<"colagem-grafica" | "poster-editorial" | "tipografia-animada", "colagem-grafica" | "poster-editorial" | "tipografia-animada", z.core.$ZodTypeInternals<"colagem-grafica" | "poster-editorial" | "tipografia-animada", "colagem-grafica" | "poster-editorial" | "tipografia-animada">>, unknown>;
    desenho: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    opcoes: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    opcoesDesenho: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    estiloTexto: z.ZodOptional<z.ZodEnum<{
        bloco: "bloco";
        gigante: "gigante";
        legenda: "legenda";
        palavra: "palavra";
    }>>;
    paleta: z.ZodObject<{
        papel: z.ZodString;
        tinta: z.ZodString;
        destaque: z.ZodString;
    }, z.core.$strip>;
    fontes: z.ZodType<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", z.core.$ZodTypeInternals<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono">>;
    formato: z.ZodDefault<z.ZodLiteral<"9:16">>;
    duracaoMedia: z.ZodDefault<z.ZodNumber>;
    imagens: z.ZodDefault<z.ZodEnum<{
        automatico: "automatico";
        manual: "manual";
    }>>;
    voz: z.ZodDefault<z.ZodObject<{
        modo: z.ZodEnum<{
            elevenlabs: "elevenlabs";
            gravacao: "gravacao";
            sem: "sem";
        }>;
        quem: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            nome: z.ZodString;
            voz: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
    }, z.core.$strip>>;
    marca: z.ZodDefault<z.ZodObject<{
        arroba: z.ZodOptional<z.ZodString>;
        chamada: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    criadoEm: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type Pedido = z.infer<typeof Pedido>;
export declare const Roteiro: z.ZodObject<{
    versao: z.ZodDefault<z.ZodLiteral<1>>;
    revisao: z.ZodDefault<z.ZodNumber>;
    titulo: z.ZodDefault<z.ZodString>;
    cenas: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        fala: z.ZodDefault<z.ZodString>;
        quem: z.ZodDefault<z.ZodString>;
        linha: z.ZodDefault<z.ZodString>;
        destaque: z.ZodDefault<z.ZodString>;
        etiqueta: z.ZodOptional<z.ZodString>;
        imagem: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        movimento: z.ZodDefault<z.ZodString>;
        duracaoPrevista: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type Roteiro = z.infer<typeof Roteiro>;
export declare const VozDaCena: z.ZodObject<{
    arquivo: z.ZodString;
    duracao: z.ZodNumber;
    texto: z.ZodDefault<z.ZodString>;
    exato: z.ZodDefault<z.ZodBoolean>;
    palavras: z.ZodDefault<z.ZodArray<z.ZodObject<{
        texto: z.ZodString;
        de: z.ZodNumber;
        ate: z.ZodNumber;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export type VozDaCena = z.infer<typeof VozDaCena>;
/** Leitura: 0,3 s por palavra mais 0,5 s com o texto parado (seção 13). */
export declare const tempoDeLeitura: (linha: string, destaque: string) => number;
/** Fala em português: perto de 14 caracteres por segundo. Estimativa, trocada pelo tempo real quando o áudio existe. */
export declare const tempoDeFala: (fala: string) => number;
/** Tempo previsto do vídeo. Usa a mesma conta da montagem: com o pedido, o valor aprovado é o que `montarReceita` entrega antes do áudio. */
export declare function preverRoteiro(entrada: unknown, pedido?: unknown): {
    segundos: number;
    cenas: number;
    imagens: number;
    caracteres: number;
    porCena: Record<string, number>;
};
export declare function montarReceita(e: {
    pedido: unknown;
    roteiro: unknown;
    vozes?: Record<string, unknown>;
    imagens?: string[];
}): Receita;
export type Aviso = {
    grave: boolean;
    cena?: string;
    problema: string;
};
export declare function validarReceita(entrada: unknown): Aviso[];
export { FONTES };
