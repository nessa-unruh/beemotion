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
    estilo: z.ZodPreprocess<z.ZodType<"animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada", "animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada", z.core.$ZodTypeInternals<"animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada", "animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada">>, unknown>;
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
    fontes: z.ZodType<"anybody+rethink-sans" | "archivo-black+archivo" | "bagel-fat-one+familjen-grotesk" | "bangers+nunito" | "bebas-neue+manrope" | "big-shoulders+newsreader" | "bodoni-moda+manrope" | "bricolage-grotesque+dm-mono" | "caveat-brush+nunito" | "chango+familjen-grotesk" | "fredoka+nunito" | "gloock+instrument-sans" | "gochi-hand+familjen-grotesk" | "gorditas+familjen-grotesk" | "league-gothic+literata" | "limelight+familjen-grotesk" | "manrope+manrope" | "oleo-script+familjen-grotesk" | "pacifico+nunito" | "playfair-display+manrope" | "space-grotesk+space-mono" | "titan-one+familjen-grotesk" | "unbounded+rethink-sans" | "young-serif+sometype-mono", "anybody+rethink-sans" | "archivo-black+archivo" | "bagel-fat-one+familjen-grotesk" | "bangers+nunito" | "bebas-neue+manrope" | "big-shoulders+newsreader" | "bodoni-moda+manrope" | "bricolage-grotesque+dm-mono" | "caveat-brush+nunito" | "chango+familjen-grotesk" | "fredoka+nunito" | "gloock+instrument-sans" | "gochi-hand+familjen-grotesk" | "gorditas+familjen-grotesk" | "league-gothic+literata" | "limelight+familjen-grotesk" | "manrope+manrope" | "oleo-script+familjen-grotesk" | "pacifico+nunito" | "playfair-display+manrope" | "space-grotesk+space-mono" | "titan-one+familjen-grotesk" | "unbounded+rethink-sans" | "young-serif+sometype-mono", z.core.$ZodTypeInternals<"anybody+rethink-sans" | "archivo-black+archivo" | "bagel-fat-one+familjen-grotesk" | "bangers+nunito" | "bebas-neue+manrope" | "big-shoulders+newsreader" | "bodoni-moda+manrope" | "bricolage-grotesque+dm-mono" | "caveat-brush+nunito" | "chango+familjen-grotesk" | "fredoka+nunito" | "gloock+instrument-sans" | "gochi-hand+familjen-grotesk" | "gorditas+familjen-grotesk" | "league-gothic+literata" | "limelight+familjen-grotesk" | "manrope+manrope" | "oleo-script+familjen-grotesk" | "pacifico+nunito" | "playfair-display+manrope" | "space-grotesk+space-mono" | "titan-one+familjen-grotesk" | "unbounded+rethink-sans" | "young-serif+sometype-mono", "anybody+rethink-sans" | "archivo-black+archivo" | "bagel-fat-one+familjen-grotesk" | "bangers+nunito" | "bebas-neue+manrope" | "big-shoulders+newsreader" | "bodoni-moda+manrope" | "bricolage-grotesque+dm-mono" | "caveat-brush+nunito" | "chango+familjen-grotesk" | "fredoka+nunito" | "gloock+instrument-sans" | "gochi-hand+familjen-grotesk" | "gorditas+familjen-grotesk" | "league-gothic+literata" | "limelight+familjen-grotesk" | "manrope+manrope" | "oleo-script+familjen-grotesk" | "pacifico+nunito" | "playfair-display+manrope" | "space-grotesk+space-mono" | "titan-one+familjen-grotesk" | "unbounded+rethink-sans" | "young-serif+sometype-mono">>;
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
    combinacao: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        tipo: z.ZodEnum<{
            "animacao-produto": "animacao-produto";
            "mascote-produto": "mascote-produto";
        }>;
        produto: z.ZodDefault<z.ZodString>;
        fotos: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>>;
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
        estilo: z.ZodDefault<z.ZodPreprocess<z.ZodNullable<z.ZodType<"animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada", "animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada", z.core.$ZodTypeInternals<"animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada", "animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada">>>, unknown>>;
        opcoes: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
        junto: z.ZodDefault<z.ZodArray<z.ZodType<"cenario" | "personagem" | "produto" | "quadro-a-quadro", "cenario" | "personagem" | "produto" | "quadro-a-quadro", z.core.$ZodTypeInternals<"cenario" | "personagem" | "produto" | "quadro-a-quadro", "cenario" | "personagem" | "produto" | "quadro-a-quadro">>>>;
        cenario: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        atores: z.ZodDefault<z.ZodArray<z.ZodObject<{
            quem: z.ZodString;
            acao: z.ZodDefault<z.ZodType<"acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste", "acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste", z.core.$ZodTypeInternals<"acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste", "acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste">>>;
            pose: z.ZodDefault<z.ZodString>;
            depois: z.ZodOptional<z.ZodObject<{
                em: z.ZodNumber;
                pose: z.ZodDefault<z.ZodString>;
                acao: z.ZodDefault<z.ZodType<"acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste", "acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste", z.core.$ZodTypeInternals<"acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste", "acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste">>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>>;
        camada: z.ZodDefault<z.ZodString>;
        contato: z.ZodDefault<z.ZodType<"abre" | "ao-lado" | "auto" | "chega" | "detalhe" | "em-cima" | "sem", "abre" | "ao-lado" | "auto" | "chega" | "detalhe" | "em-cima" | "sem", z.core.$ZodTypeInternals<"abre" | "ao-lado" | "auto" | "chega" | "detalhe" | "em-cima" | "sem", "abre" | "ao-lado" | "auto" | "chega" | "detalhe" | "em-cima" | "sem">>>;
        imagem: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        movimento: z.ZodDefault<z.ZodString>;
        duracaoPrevista: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
    personagens: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        nome: z.ZodString;
        descricao: z.ZodDefault<z.ZodString>;
        poses: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            descricao: z.ZodString;
        }, z.core.$strip>>>;
        folha: z.ZodOptional<z.ZodObject<{
            colunas: z.ZodNumber;
            linhas: z.ZodNumber;
            porSegundo: z.ZodDefault<z.ZodNumber>;
            descricao: z.ZodDefault<z.ZodString>;
        }, z.core.$strip>>;
    }, z.core.$strip>>>;
    produto: z.ZodOptional<z.ZodObject<{
        nome: z.ZodDefault<z.ZodString>;
        inteiro: z.ZodDefault<z.ZodString>;
        detalhes: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            texto: z.ZodString;
            ponto: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
        }, z.core.$strip>>>;
        efeito: z.ZodDefault<z.ZodType<"brasas" | "brilhos" | "farinha" | "nenhuma" | "neve" | "poeira" | "respingos" | "vapor", "brasas" | "brilhos" | "farinha" | "nenhuma" | "neve" | "poeira" | "respingos" | "vapor", z.core.$ZodTypeInternals<"brasas" | "brilhos" | "farinha" | "nenhuma" | "neve" | "poeira" | "respingos" | "vapor", "brasas" | "brilhos" | "farinha" | "nenhuma" | "neve" | "poeira" | "respingos" | "vapor">>>;
        camadas: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            nome: z.ZodString;
            descricao: z.ZodDefault<z.ZodString>;
            beneficio: z.ZodDefault<z.ZodString>;
            numero: z.ZodDefault<z.ZodString>;
            preco: z.ZodDefault<z.ZodString>;
            largura: z.ZodDefault<z.ZodNumber>;
        }, z.core.$strip>>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
/** Nome do arquivo de cada imagem que o roteiro pede. O pedido de imagens, o painel e a montagem usam a mesma lista. */
export declare function imagensDoRoteiro(r: Roteiro): {
    id: string;
    cena: string | null;
    tipo: 'cena' | 'cenario' | 'personagem' | 'pose' | 'folha' | 'camada';
    nome: string;
    descricao: string;
}[];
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
    imagens?: string[]; /** pontos de junta, olhos e boca de cada personagem, em pontos.json */
    personagens?: Record<string, unknown>;
}): Receita;
export type Aviso = {
    grave: boolean;
    cena?: string;
    problema: string;
};
export declare function validarReceita(entrada: unknown): Aviso[];
/** Direção do vídeo: gancho no começo e movimento que não se repete. É aviso para quem monta, não impede exportar. */
export declare function conferirDirecao(entrada: unknown): Aviso[];
export { FONTES };
