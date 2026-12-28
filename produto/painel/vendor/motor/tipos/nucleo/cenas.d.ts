import { z } from 'zod';
export declare const SONS_PRONTOS: readonly string[];
export declare const TRILHAS_PRONTAS: string[];
export declare const TextoDeCena: z.ZodObject<{
    id: z.ZodString;
    texto: z.ZodString;
    em: z.ZodDefault<z.ZodNumber>;
    ate: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    cor: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    tamanho: z.ZodDefault<z.ZodNumber>;
    comVoz: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export declare const SomDeCena: z.ZodObject<{
    id: z.ZodString;
    tipo: z.ZodDefault<z.ZodNullable<z.ZodEnum<{
        [x: string]: string;
    }>>>;
    arquivo: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    nome: z.ZodDefault<z.ZodString>;
    em: z.ZodNumber;
    volume: z.ZodDefault<z.ZodNumber>;
    ate: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
}, z.core.$strip>;
export declare const CenaProgramada: z.ZodObject<{
    id: z.ZodString;
    nome: z.ZodDefault<z.ZodString>;
    duracao: z.ZodNumber;
    fala: z.ZodDefault<z.ZodString>;
    quem: z.ZodDefault<z.ZodString>;
    voz: z.ZodDefault<z.ZodNullable<z.ZodObject<{
        arquivo: z.ZodString;
        duracao: z.ZodNumber;
        inicio: z.ZodNumber;
        palavras: z.ZodArray<z.ZodObject<{
            texto: z.ZodString;
            de: z.ZodNumber;
            ate: z.ZodNumber;
        }, z.core.$strip>>;
    }, z.core.$strip>>>;
    trilha: z.ZodDefault<z.ZodNumber>;
    textos: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        texto: z.ZodString;
        em: z.ZodDefault<z.ZodNumber>;
        ate: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
        cor: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        tamanho: z.ZodDefault<z.ZodNumber>;
        comVoz: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>>>;
    sons: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tipo: z.ZodDefault<z.ZodNullable<z.ZodEnum<{
            [x: string]: string;
        }>>>;
        arquivo: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        nome: z.ZodDefault<z.ZodString>;
        em: z.ZodNumber;
        volume: z.ZodDefault<z.ZodNumber>;
        ate: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    }, z.core.$strip>>>;
    desfoque: z.ZodDefault<z.ZodArray<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>>;
}, z.core.$strip>;
export declare const VideoCenas: z.ZodObject<{
    versao: z.ZodLiteral<3>;
    motor: z.ZodLiteral<"cenas">;
    titulo: z.ZodString;
    semente: z.ZodDefault<z.ZodNumber>;
    formato: z.ZodDefault<z.ZodObject<{
        tipo: z.ZodEnum<{
            "16:9": "16:9";
            "1:1": "1:1";
            "4:5": "4:5";
            "9:16": "9:16";
        }>;
        largura: z.ZodNumber;
        altura: z.ZodNumber;
        fps: z.ZodNumber;
    }, z.core.$strip>>;
    cores: z.ZodObject<{
        papel: z.ZodString;
        tinta: z.ZodString;
        destaque: z.ZodString;
    }, z.core.$catchall<z.ZodString>>;
    fontes: z.ZodEnum<{
        [x: string]: string;
    }>;
    fontesProprias: z.ZodPrefault<z.ZodObject<{
        titulo: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        texto: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>;
    audio: z.ZodPrefault<z.ZodObject<{
        musica: z.ZodDefault<z.ZodEnum<{
            [x: string]: string;
        }>>;
        arquivo: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        arquivoInicio: z.ZodDefault<z.ZodNumber>;
        bpm: z.ZodDefault<z.ZodNumber>;
        trilha: z.ZodDefault<z.ZodNumber>;
        efeitos: z.ZodDefault<z.ZodNumber>;
        voz: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>;
    cenas: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        nome: z.ZodDefault<z.ZodString>;
        duracao: z.ZodNumber;
        fala: z.ZodDefault<z.ZodString>;
        quem: z.ZodDefault<z.ZodString>;
        voz: z.ZodDefault<z.ZodNullable<z.ZodObject<{
            arquivo: z.ZodString;
            duracao: z.ZodNumber;
            inicio: z.ZodNumber;
            palavras: z.ZodArray<z.ZodObject<{
                texto: z.ZodString;
                de: z.ZodNumber;
                ate: z.ZodNumber;
            }, z.core.$strip>>;
        }, z.core.$strip>>>;
        trilha: z.ZodDefault<z.ZodNumber>;
        textos: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            texto: z.ZodString;
            em: z.ZodDefault<z.ZodNumber>;
            ate: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            cor: z.ZodDefault<z.ZodNullable<z.ZodString>>;
            tamanho: z.ZodDefault<z.ZodNumber>;
            comVoz: z.ZodDefault<z.ZodBoolean>;
        }, z.core.$strip>>>;
        sons: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            tipo: z.ZodDefault<z.ZodNullable<z.ZodEnum<{
                [x: string]: string;
            }>>>;
            arquivo: z.ZodDefault<z.ZodNullable<z.ZodString>>;
            nome: z.ZodDefault<z.ZodString>;
            em: z.ZodNumber;
            volume: z.ZodDefault<z.ZodNumber>;
            ate: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
        }, z.core.$strip>>>;
        desfoque: z.ZodDefault<z.ZodArray<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type VideoCenas = z.infer<typeof VideoCenas>;
export type CenaProgramada = z.infer<typeof CenaProgramada>;
export type TextoDeCena = z.infer<typeof TextoDeCena>;
export type SomDeCena = z.infer<typeof SomDeCena>;
export declare const ehCenas: (v: any) => v is VideoCenas;
export declare function tempoCenas(v: VideoCenas): {
    itens: {
        cena: {
            id: string;
            nome: string;
            duracao: number;
            fala: string;
            quem: string;
            voz: {
                arquivo: string;
                duracao: number;
                inicio: number;
                palavras: {
                    texto: string;
                    de: number;
                    ate: number;
                }[];
            } | null;
            trilha: number;
            textos: {
                id: string;
                texto: string;
                em: number;
                ate: number | null;
                cor: string | null;
                tamanho: number;
                comVoz: boolean;
            }[];
            sons: {
                id: string;
                tipo: string | null;
                arquivo: string | null;
                nome: string;
                em: number;
                volume: number;
                ate: number | null;
            }[];
            desfoque: [number, number, number][];
        };
        inicio: number;
        fim: number;
    }[];
    total: number;
    quadros: number;
};
export declare const lerCena: (v: VideoCenas, caminho: string) => any;
/** Aplica as edições sem alterar o original. Valor que não serve é ignorado e o vídeo continua. */
export declare function ajustarCenas(base: VideoCenas, ajustes?: {
    valores?: Record<string, unknown>;
} | null): VideoCenas;
export declare const arquivosDeCenas: (v: VideoCenas) => string[];
/** Avisos sobre tempo de leitura, texto fora da cena e código que não usa o que está escrito. */
export declare function conferirCenas(v: VideoCenas, codigo?: string | null): {
    cena?: string;
    problema: string;
    grave: boolean;
}[];
/** Ponto de partida depois do roteiro aprovado: tempos, falas e textos prontos; o desenho é do Claude. */
export declare function esqueletoCenas({ pedido, roteiro, vozes }: {
    pedido: any;
    roteiro: any;
    vozes: Record<string, any>;
}): {
    video: {
        versao: 3;
        motor: "cenas";
        titulo: string;
        semente: number;
        formato: {
            tipo: "16:9" | "1:1" | "4:5" | "9:16";
            largura: number;
            altura: number;
            fps: number;
        };
        cores: {
            [x: string]: string;
            papel: string;
            tinta: string;
            destaque: string;
        };
        fontes: string;
        fontesProprias: {
            titulo: string | null;
            texto: string | null;
        };
        audio: {
            musica: string;
            arquivo: string | null;
            arquivoInicio: number;
            bpm: number;
            trilha: number;
            efeitos: number;
            voz: number;
        };
        cenas: {
            id: string;
            nome: string;
            duracao: number;
            fala: string;
            quem: string;
            voz: {
                arquivo: string;
                duracao: number;
                inicio: number;
                palavras: {
                    texto: string;
                    de: number;
                    ate: number;
                }[];
            } | null;
            trilha: number;
            textos: {
                id: string;
                texto: string;
                em: number;
                ate: number | null;
                cor: string | null;
                tamanho: number;
                comVoz: boolean;
            }[];
            sons: {
                id: string;
                tipo: string | null;
                arquivo: string | null;
                nome: string;
                em: number;
                volume: number;
                ate: number | null;
            }[];
            desfoque: [number, number, number][];
        }[];
    };
    codigo: string;
};
