import { z } from 'zod';
export declare const OPCOES: {
    readonly fundo: readonly ['papel', 'tinta', 'destaque'];
    readonly entrada: readonly ['subir-desfoque', 'impacto', 'girar-queda', 'deslizar', 'crescer', 'surgir', 'tracar', 'nenhuma'];
    readonly saida: readonly ['nenhuma', 'sumir', 'encolher', 'crescer', 'deslizar', 'cair'];
    readonly enfase: readonly ['nenhuma', 'pulsar', 'balancar', 'flutuar', 'tremer', 'girar', 'respirar', 'piscar', 'orbitar'];
    readonly direcao: readonly ['auto', 'cima', 'baixo', 'esquerda', 'direita'];
    readonly curva: readonly ['expo.out', 'cubic.out', 'back.out', 'elastica', 'linear', 'livre'];
    readonly modoTexto: readonly ['padrao', 'palavra', 'letra', 'maquina', 'bloco', 'gigante', 'legenda'];
    readonly modoItem: readonly ['letra', 'palavra', 'bloco', 'gigante', 'legenda'];
    readonly alinhar: readonly ['esquerda', 'centro', 'direita'];
    readonly papelFonte: readonly ['titulo', 'texto'];
    readonly tipoItem: readonly ['texto', 'imagem', 'forma'];
    readonly som: readonly ['toque', 'impacto', 'corte', 'vento', 'sino', 'estalo', 'papel', 'subida', 'digital', 'gota'];
    readonly camera: readonly ['nenhuma', 'aproximar', 'afastar', 'deslocar', 'tremor'];
    readonly transicao: readonly ['corte', 'varrer-cima', 'circulo', 'chicote', 'zoom-desfoque', 'rasgo', 'piscada', 'deslizar'];
    readonly forma: readonly ['nenhuma', 'circulo', 'quadrado', 'arco', 'raios'];
    readonly formaItem: readonly ['circulo', 'quadrado', 'arco', 'raios', 'linha', 'seta', 'estrela', 'triangulo', 'anel', 'balao', 'circulo-mao', 'seta-mao', 'estrela-mao', 'raios-mao', 'xis-mao', 'coracao-mao', 'espiral', 'ziguezague', 'rabisco'];
    readonly tratamento: readonly ['foto-grao', 'halftone', 'cor-chapada', 'original', 'duotone', 'risografia', 'gravura', 'papel-camadas', 'recortada', 'rabisco'];
    readonly realce: readonly ['nenhum', 'cor', 'tamanho', 'caixa', 'sublinhado'];
    readonly textura: readonly ['nenhuma', 'papel', 'pontos', 'linhas', 'quadriculado', 'raios'];
    readonly bordas: readonly ['rasgado', 'tesoura', 'limpo'];
    readonly tamanhoPonto: readonly ['medio', 'pequeno', 'grande'];
    readonly particulas: readonly ['nenhuma', 'vapor', 'brasas', 'farinha', 'brilhos'];
    readonly efeito: readonly ['nenhum', 'sino'];
    readonly estilo: readonly ['poster-editorial', 'tipografia-animada', 'colagem-grafica'];
    readonly trilha: readonly ['suingue', 'pulso', 'calma'];
    readonly fontes: readonly ['big-shoulders+newsreader', 'league-gothic+literata', 'gloock+instrument-sans', 'young-serif+sometype-mono', 'bagel-fat-one+familjen-grotesk', 'anybody+rethink-sans', 'bricolage-grotesque+dm-mono'];
};
export declare const LIMITES: {
    readonly duracao: readonly [1, 20];
    readonly intensidade: readonly [0, 2];
    readonly velocidade: readonly [0.5, 2];
    readonly atraso: readonly [0, 160];
    readonly cameraIntensidade: readonly [0, 2];
    readonly transicaoDuracao: readonly [0.15, 0.8];
    readonly imagemX: readonly [-100, 1180];
    readonly imagemY: readonly [200, 1900];
    readonly imagemEscala: readonly [0.25, 2];
    readonly rotacao: readonly [-180, 180];
    readonly ponto: readonly [6, 26];
    readonly contorno: readonly [0, 24];
    readonly fundoVerde: readonly [0.2, 1];
    readonly textoTamanho: readonly [0.5, 1.5];
    readonly textoX: readonly [40, 700];
    readonly textoY: readonly [300, 1600];
    readonly textoLargura: readonly [300, 1000];
    readonly formaTamanho: readonly [200, 1500];
    readonly formaD: readonly [-600, 600];
    readonly opacidade: readonly [0, 1];
    readonly tempo: readonly [0, 20];
    readonly movDuracao: readonly [0.1, 3];
    readonly itemX: readonly [-400, 1480];
    readonly itemY: readonly [-400, 2320];
    readonly itemEscala: readonly [0.1, 5];
    readonly itemTamanho: readonly [20, 600];
    readonly itemLargura: readonly [20, 1600];
    readonly recorte: readonly [0, 0.45];
    readonly profundidade: readonly [0, 1.5];
    readonly vozInicio: readonly [0, 5];
    readonly musicaInicio: readonly [0, 600];
    readonly pulso: readonly [0, 3];
    readonly balanco: readonly [0, 2];
    readonly veu: readonly [0, 1];
    readonly luz: readonly [0, 2];
    readonly sombra: readonly [0, 2];
    readonly volume: readonly [0, 1.2];
    readonly bpm: readonly [90, 150];
    readonly grao: readonly [0, 1];
};
export declare const MAXIMOS: {
    readonly linha: 48;
    readonly destaque: 36;
    readonly etiqueta: 34;
    readonly fantasma: 14;
    readonly item: 240;
    readonly itens: 40;
    readonly extras: 3;
};
export declare const FORMATOS: readonly [{
    readonly id: '9:16';
    readonly nome: 'Vertical 9:16';
    readonly largura: 1080;
    readonly altura: 1920;
}];
/** Área livre de texto em post orgânico, seção 13 da especificação. */
export declare const AREA_SEGURA: {
    readonly topo: 297;
    readonly base: 422;
    readonly lados: 49;
};
export declare const CORES: readonly ['papel', 'tinta', 'destaque', 'extra1', 'extra2', 'extra3'];
/** Item livre. Um só formato para os três tipos: o que não serve ao tipo é ignorado. x e y são o centro. */
export declare const ItemEsquema: z.ZodObject<{
    inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    id: z.ZodString;
    tipo: z.ZodType<"forma" | "imagem" | "texto", "forma" | "imagem" | "texto", z.core.$ZodTypeInternals<"forma" | "imagem" | "texto", "forma" | "imagem" | "texto">>;
    nome: z.ZodDefault<z.ZodString>;
    x: z.ZodDefault<z.ZodNumber>;
    y: z.ZodDefault<z.ZodNumber>;
    escala: z.ZodDefault<z.ZodNumber>;
    rotacao: z.ZodDefault<z.ZodNumber>;
    opacidade: z.ZodDefault<z.ZodNumber>;
    profundidade: z.ZodDefault<z.ZodNumber>;
    oculto: z.ZodDefault<z.ZodBoolean>;
    travado: z.ZodDefault<z.ZodBoolean>;
    cor: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<"auto">, z.ZodUnion<readonly [z.ZodEnum<{
        destaque: "destaque";
        extra1: "extra1";
        extra2: "extra2";
        extra3: "extra3";
        papel: "papel";
        tinta: "tinta";
    }>, z.ZodString]>]>>;
    largura: z.ZodDefault<z.ZodNumber>;
    altura: z.ZodDefault<z.ZodNumber>;
    texto: z.ZodDefault<z.ZodString>;
    modo: z.ZodDefault<z.ZodType<"bloco" | "gigante" | "legenda" | "letra" | "palavra", "bloco" | "gigante" | "legenda" | "letra" | "palavra", z.core.$ZodTypeInternals<"bloco" | "gigante" | "legenda" | "letra" | "palavra", "bloco" | "gigante" | "legenda" | "letra" | "palavra">>>;
    papel: z.ZodDefault<z.ZodType<"texto" | "titulo", "texto" | "titulo", z.core.$ZodTypeInternals<"texto" | "titulo", "texto" | "titulo">>>;
    fonte: z.ZodDefault<z.ZodNullable<z.ZodUnion<readonly [z.ZodType<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", z.core.$ZodTypeInternals<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono">>, z.ZodString]>>>;
    tamanho: z.ZodDefault<z.ZodNumber>;
    alinhar: z.ZodDefault<z.ZodType<"centro" | "direita" | "esquerda", "centro" | "direita" | "esquerda", z.core.$ZodTypeInternals<"centro" | "direita" | "esquerda", "centro" | "direita" | "esquerda">>>;
    fundo: z.ZodDefault<z.ZodUnion<readonly [z.ZodEnum<{
        auto: "auto";
        nenhum: "nenhum";
    }>, z.ZodUnion<readonly [z.ZodEnum<{
        destaque: "destaque";
        extra1: "extra1";
        extra2: "extra2";
        extra3: "extra3";
        papel: "papel";
        tinta: "tinta";
    }>, z.ZodString]>]>>;
    atraso: z.ZodDefault<z.ZodNumber>;
    arquivo: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    tratamento: z.ZodDefault<z.ZodType<"cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", z.core.$ZodTypeInternals<"cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia">>>;
    ponto: z.ZodDefault<z.ZodNumber>;
    contorno: z.ZodDefault<z.ZodNumber>;
    fundoVerde: z.ZodDefault<z.ZodNumber>;
    recorte: z.ZodPrefault<z.ZodObject<{
        topo: z.ZodDefault<z.ZodNumber>;
        base: z.ZodDefault<z.ZodNumber>;
        esq: z.ZodDefault<z.ZodNumber>;
        dir: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>;
    forma: z.ZodDefault<z.ZodType<"anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague", "anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague", z.core.$ZodTypeInternals<"anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague", "anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague">>>;
    entrada: z.ZodPrefault<z.ZodObject<{
        tipo: z.ZodDefault<z.ZodType<"crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", z.core.$ZodTypeInternals<"crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar">>>;
        direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
        duracao: z.ZodDefault<z.ZodNumber>;
        intensidade: z.ZodDefault<z.ZodNumber>;
        curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
        bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
    }, z.core.$strip>>;
    enfase: z.ZodPrefault<z.ZodObject<{
        tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
        intensidade: z.ZodDefault<z.ZodNumber>;
        velocidade: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>;
    saida: z.ZodPrefault<z.ZodObject<{
        tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
        direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
        duracao: z.ZodDefault<z.ZodNumber>;
        intensidade: z.ZodDefault<z.ZodNumber>;
        curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
        bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
    }, z.core.$strip>>;
    som: z.ZodDefault<z.ZodUnion<readonly [z.ZodEnum<{
        auto: "auto";
        nenhum: "nenhum";
    }>, z.ZodType<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", z.core.$ZodTypeInternals<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento">>]>>;
}, z.core.$strip>;
export type Item = z.infer<typeof ItemEsquema>;
declare const parte: z.ZodObject<{
    inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    opacidade: z.ZodDefault<z.ZodNumber>;
    rotacao: z.ZodDefault<z.ZodNumber>;
    oculto: z.ZodDefault<z.ZodBoolean>;
    travado: z.ZodDefault<z.ZodBoolean>;
    enfase: z.ZodPrefault<z.ZodObject<{
        tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
        intensidade: z.ZodDefault<z.ZodNumber>;
        velocidade: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>;
    saida: z.ZodPrefault<z.ZodObject<{
        tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
        direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
        duracao: z.ZodDefault<z.ZodNumber>;
        intensidade: z.ZodDefault<z.ZodNumber>;
        curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
        bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type Parte = z.infer<typeof parte>;
export declare const PARTES: readonly ['forma', 'imagem', 'texto', 'etiqueta'];
export declare const SomEsquema: z.ZodObject<{
    id: z.ZodString;
    tipo: z.ZodType<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", z.core.$ZodTypeInternals<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento">>;
    t: z.ZodNumber;
    volume: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
export declare const Palavra: z.ZodObject<{
    texto: z.ZodString;
    de: z.ZodNumber;
    ate: z.ZodNumber;
}, z.core.$strip>;
export declare const CenaEsquema: z.ZodObject<{
    id: z.ZodString;
    duracao: z.ZodNumber;
    fundo: z.ZodUnion<readonly [z.ZodEnum<{
        destaque: "destaque";
        extra1: "extra1";
        extra2: "extra2";
        extra3: "extra3";
        papel: "papel";
        tinta: "tinta";
    }>, z.ZodString]>;
    etiqueta: z.ZodString;
    fantasma: z.ZodString;
    texto: z.ZodObject<{
        linha: z.ZodString;
        destaque: z.ZodString;
        x: z.ZodNumber;
        y: z.ZodNumber;
        tamanho: z.ZodNumber;
        alturaMax: z.ZodNumber;
        largura: z.ZodDefault<z.ZodNumber>;
        modo: z.ZodDefault<z.ZodType<"bloco" | "gigante" | "legenda" | "letra" | "maquina" | "padrao" | "palavra", "bloco" | "gigante" | "legenda" | "letra" | "maquina" | "padrao" | "palavra", z.core.$ZodTypeInternals<"bloco" | "gigante" | "legenda" | "letra" | "maquina" | "padrao" | "palavra", "bloco" | "gigante" | "legenda" | "letra" | "maquina" | "padrao" | "palavra">>>;
        fonte: z.ZodDefault<z.ZodNullable<z.ZodUnion<readonly [z.ZodType<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", z.core.$ZodTypeInternals<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono">>, z.ZodString]>>>;
        cor: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<"auto">, z.ZodUnion<readonly [z.ZodEnum<{
            destaque: "destaque";
            extra1: "extra1";
            extra2: "extra2";
            extra3: "extra3";
            papel: "papel";
            tinta: "tinta";
        }>, z.ZodString]>]>>;
        corDestaque: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<"auto">, z.ZodUnion<readonly [z.ZodEnum<{
            destaque: "destaque";
            extra1: "extra1";
            extra2: "extra2";
            extra3: "extra3";
            papel: "papel";
            tinta: "tinta";
        }>, z.ZodString]>]>>;
        realce: z.ZodDefault<z.ZodType<"caixa" | "cor" | "nenhum" | "sublinhado" | "tamanho", "caixa" | "cor" | "nenhum" | "sublinhado" | "tamanho", z.core.$ZodTypeInternals<"caixa" | "cor" | "nenhum" | "sublinhado" | "tamanho", "caixa" | "cor" | "nenhum" | "sublinhado" | "tamanho">>>;
        pulso: z.ZodDefault<z.ZodNumber>;
        balanco: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>;
    imagem: z.ZodNullable<z.ZodObject<{
        arquivo: z.ZodString;
        x: z.ZodNumber;
        y: z.ZodNumber;
        escala: z.ZodNumber;
        rotacao: z.ZodNumber;
        tratamento: z.ZodType<"cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", z.core.$ZodTypeInternals<"cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia">>;
        ponto: z.ZodNumber;
        contorno: z.ZodNumber;
        fundoVerde: z.ZodNumber;
        recorte: z.ZodPrefault<z.ZodObject<{
            topo: z.ZodDefault<z.ZodNumber>;
            base: z.ZodDefault<z.ZodNumber>;
            esq: z.ZodDefault<z.ZodNumber>;
            dir: z.ZodDefault<z.ZodNumber>;
        }, z.core.$strip>>;
        cobrir: z.ZodDefault<z.ZodBoolean>;
        veu: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>;
    forma: z.ZodObject<{
        tipo: z.ZodType<"arco" | "circulo" | "nenhuma" | "quadrado" | "raios", "arco" | "circulo" | "nenhuma" | "quadrado" | "raios", z.core.$ZodTypeInternals<"arco" | "circulo" | "nenhuma" | "quadrado" | "raios", "arco" | "circulo" | "nenhuma" | "quadrado" | "raios">>;
        cor: z.ZodUnion<readonly [z.ZodEnum<{
            destaque: "destaque";
            extra1: "extra1";
            extra2: "extra2";
            extra3: "extra3";
            papel: "papel";
            tinta: "tinta";
        }>, z.ZodString]>;
        tamanho: z.ZodNumber;
        dx: z.ZodNumber;
        dy: z.ZodNumber;
    }, z.core.$strip>;
    particulas: z.ZodType<"brasas" | "brilhos" | "farinha" | "nenhuma" | "vapor", "brasas" | "brilhos" | "farinha" | "nenhuma" | "vapor", z.core.$ZodTypeInternals<"brasas" | "brilhos" | "farinha" | "nenhuma" | "vapor", "brasas" | "brilhos" | "farinha" | "nenhuma" | "vapor">>;
    textura: z.ZodDefault<z.ZodType<"linhas" | "nenhuma" | "papel" | "pontos" | "quadriculado" | "raios", "linhas" | "nenhuma" | "papel" | "pontos" | "quadriculado" | "raios", z.core.$ZodTypeInternals<"linhas" | "nenhuma" | "papel" | "pontos" | "quadriculado" | "raios", "linhas" | "nenhuma" | "papel" | "pontos" | "quadriculado" | "raios">>>;
    luz: z.ZodDefault<z.ZodNumber>;
    movimento: z.ZodObject<{
        entrada: z.ZodType<"crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", z.core.$ZodTypeInternals<"crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar">>;
        intensidade: z.ZodNumber;
        velocidade: z.ZodNumber;
        atraso: z.ZodNumber;
        curva: z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>;
        direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
        bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
    }, z.core.$strip>;
    camera: z.ZodObject<{
        tipo: z.ZodType<"afastar" | "aproximar" | "deslocar" | "nenhuma" | "tremor", "afastar" | "aproximar" | "deslocar" | "nenhuma" | "tremor", z.core.$ZodTypeInternals<"afastar" | "aproximar" | "deslocar" | "nenhuma" | "tremor", "afastar" | "aproximar" | "deslocar" | "nenhuma" | "tremor">>;
        intensidade: z.ZodNumber;
    }, z.core.$strip>;
    transicao: z.ZodObject<{
        tipo: z.ZodType<"chicote" | "circulo" | "corte" | "deslizar" | "piscada" | "rasgo" | "varrer-cima" | "zoom-desfoque", "chicote" | "circulo" | "corte" | "deslizar" | "piscada" | "rasgo" | "varrer-cima" | "zoom-desfoque", z.core.$ZodTypeInternals<"chicote" | "circulo" | "corte" | "deslizar" | "piscada" | "rasgo" | "varrer-cima" | "zoom-desfoque", "chicote" | "circulo" | "corte" | "deslizar" | "piscada" | "rasgo" | "varrer-cima" | "zoom-desfoque">>;
        duracao: z.ZodNumber;
    }, z.core.$strip>;
    efeito: z.ZodType<"nenhum" | "sino", "nenhum" | "sino", z.core.$ZodTypeInternals<"nenhum" | "sino", "nenhum" | "sino">>;
    itens: z.ZodDefault<z.ZodArray<z.ZodObject<{
        inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
        fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
        id: z.ZodString;
        tipo: z.ZodType<"forma" | "imagem" | "texto", "forma" | "imagem" | "texto", z.core.$ZodTypeInternals<"forma" | "imagem" | "texto", "forma" | "imagem" | "texto">>;
        nome: z.ZodDefault<z.ZodString>;
        x: z.ZodDefault<z.ZodNumber>;
        y: z.ZodDefault<z.ZodNumber>;
        escala: z.ZodDefault<z.ZodNumber>;
        rotacao: z.ZodDefault<z.ZodNumber>;
        opacidade: z.ZodDefault<z.ZodNumber>;
        profundidade: z.ZodDefault<z.ZodNumber>;
        oculto: z.ZodDefault<z.ZodBoolean>;
        travado: z.ZodDefault<z.ZodBoolean>;
        cor: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<"auto">, z.ZodUnion<readonly [z.ZodEnum<{
            destaque: "destaque";
            extra1: "extra1";
            extra2: "extra2";
            extra3: "extra3";
            papel: "papel";
            tinta: "tinta";
        }>, z.ZodString]>]>>;
        largura: z.ZodDefault<z.ZodNumber>;
        altura: z.ZodDefault<z.ZodNumber>;
        texto: z.ZodDefault<z.ZodString>;
        modo: z.ZodDefault<z.ZodType<"bloco" | "gigante" | "legenda" | "letra" | "palavra", "bloco" | "gigante" | "legenda" | "letra" | "palavra", z.core.$ZodTypeInternals<"bloco" | "gigante" | "legenda" | "letra" | "palavra", "bloco" | "gigante" | "legenda" | "letra" | "palavra">>>;
        papel: z.ZodDefault<z.ZodType<"texto" | "titulo", "texto" | "titulo", z.core.$ZodTypeInternals<"texto" | "titulo", "texto" | "titulo">>>;
        fonte: z.ZodDefault<z.ZodNullable<z.ZodUnion<readonly [z.ZodType<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", z.core.$ZodTypeInternals<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono">>, z.ZodString]>>>;
        tamanho: z.ZodDefault<z.ZodNumber>;
        alinhar: z.ZodDefault<z.ZodType<"centro" | "direita" | "esquerda", "centro" | "direita" | "esquerda", z.core.$ZodTypeInternals<"centro" | "direita" | "esquerda", "centro" | "direita" | "esquerda">>>;
        fundo: z.ZodDefault<z.ZodUnion<readonly [z.ZodEnum<{
            auto: "auto";
            nenhum: "nenhum";
        }>, z.ZodUnion<readonly [z.ZodEnum<{
            destaque: "destaque";
            extra1: "extra1";
            extra2: "extra2";
            extra3: "extra3";
            papel: "papel";
            tinta: "tinta";
        }>, z.ZodString]>]>>;
        atraso: z.ZodDefault<z.ZodNumber>;
        arquivo: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        tratamento: z.ZodDefault<z.ZodType<"cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", z.core.$ZodTypeInternals<"cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia">>>;
        ponto: z.ZodDefault<z.ZodNumber>;
        contorno: z.ZodDefault<z.ZodNumber>;
        fundoVerde: z.ZodDefault<z.ZodNumber>;
        recorte: z.ZodPrefault<z.ZodObject<{
            topo: z.ZodDefault<z.ZodNumber>;
            base: z.ZodDefault<z.ZodNumber>;
            esq: z.ZodDefault<z.ZodNumber>;
            dir: z.ZodDefault<z.ZodNumber>;
        }, z.core.$strip>>;
        forma: z.ZodDefault<z.ZodType<"anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague", "anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague", z.core.$ZodTypeInternals<"anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague", "anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague">>>;
        entrada: z.ZodPrefault<z.ZodObject<{
            tipo: z.ZodDefault<z.ZodType<"crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", z.core.$ZodTypeInternals<"crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar">>>;
            direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
            duracao: z.ZodDefault<z.ZodNumber>;
            intensidade: z.ZodDefault<z.ZodNumber>;
            curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
            bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
        }, z.core.$strip>>;
        enfase: z.ZodPrefault<z.ZodObject<{
            tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
            intensidade: z.ZodDefault<z.ZodNumber>;
            velocidade: z.ZodDefault<z.ZodNumber>;
        }, z.core.$strip>>;
        saida: z.ZodPrefault<z.ZodObject<{
            tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
            direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
            duracao: z.ZodDefault<z.ZodNumber>;
            intensidade: z.ZodDefault<z.ZodNumber>;
            curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
            bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
        }, z.core.$strip>>;
        som: z.ZodDefault<z.ZodUnion<readonly [z.ZodEnum<{
            auto: "auto";
            nenhum: "nenhum";
        }>, z.ZodType<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", z.core.$ZodTypeInternals<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento">>]>>;
    }, z.core.$strip>>>;
    partes: z.ZodPrefault<z.ZodObject<{
        texto: z.ZodPrefault<z.ZodObject<{
            inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            opacidade: z.ZodDefault<z.ZodNumber>;
            rotacao: z.ZodDefault<z.ZodNumber>;
            oculto: z.ZodDefault<z.ZodBoolean>;
            travado: z.ZodDefault<z.ZodBoolean>;
            enfase: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                velocidade: z.ZodDefault<z.ZodNumber>;
            }, z.core.$strip>>;
            saida: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
                direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
                duracao: z.ZodDefault<z.ZodNumber>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
                bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        imagem: z.ZodPrefault<z.ZodObject<{
            inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            opacidade: z.ZodDefault<z.ZodNumber>;
            rotacao: z.ZodDefault<z.ZodNumber>;
            oculto: z.ZodDefault<z.ZodBoolean>;
            travado: z.ZodDefault<z.ZodBoolean>;
            enfase: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                velocidade: z.ZodDefault<z.ZodNumber>;
            }, z.core.$strip>>;
            saida: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
                direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
                duracao: z.ZodDefault<z.ZodNumber>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
                bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        forma: z.ZodPrefault<z.ZodObject<{
            inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            opacidade: z.ZodDefault<z.ZodNumber>;
            rotacao: z.ZodDefault<z.ZodNumber>;
            oculto: z.ZodDefault<z.ZodBoolean>;
            travado: z.ZodDefault<z.ZodBoolean>;
            enfase: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                velocidade: z.ZodDefault<z.ZodNumber>;
            }, z.core.$strip>>;
            saida: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
                direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
                duracao: z.ZodDefault<z.ZodNumber>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
                bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        etiqueta: z.ZodPrefault<z.ZodObject<{
            inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            opacidade: z.ZodDefault<z.ZodNumber>;
            rotacao: z.ZodDefault<z.ZodNumber>;
            oculto: z.ZodDefault<z.ZodBoolean>;
            travado: z.ZodDefault<z.ZodBoolean>;
            enfase: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                velocidade: z.ZodDefault<z.ZodNumber>;
            }, z.core.$strip>>;
            saida: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
                direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
                duracao: z.ZodDefault<z.ZodNumber>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
                bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    ordem: z.ZodDefault<z.ZodArray<z.ZodString>>;
    sons: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tipo: z.ZodType<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", z.core.$ZodTypeInternals<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento">>;
        t: z.ZodNumber;
        volume: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>>;
    sonsAuto: z.ZodDefault<z.ZodBoolean>;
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
}, z.core.$strip>;
export declare const Receita: z.ZodObject<{
    versao: z.ZodLiteral<2>;
    titulo: z.ZodString;
    semente: z.ZodNumber;
    formato: z.ZodObject<{
        tipo: z.ZodLiteral<"9:16">;
        largura: z.ZodLiteral<1080>;
        altura: z.ZodLiteral<1920>;
        fps: z.ZodNumber;
    }, z.core.$strip>;
    estilo: z.ZodObject<{
        animacao: z.ZodType<(typeof OPCOES)['estilo'][number], string>;
        grao: z.ZodNumber;
        desenho: z.ZodDefault<z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>>;
        base: z.ZodDefault<z.ZodString>;
        ponto: z.ZodDefault<z.ZodType<"grande" | "medio" | "pequeno", "grande" | "medio" | "pequeno", z.core.$ZodTypeInternals<"grande" | "medio" | "pequeno", "grande" | "medio" | "pequeno">>>;
        opcoes: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
        bordas: z.ZodDefault<z.ZodType<"limpo" | "rasgado" | "tesoura", "limpo" | "rasgado" | "tesoura", z.core.$ZodTypeInternals<"limpo" | "rasgado" | "tesoura", "limpo" | "rasgado" | "tesoura">>>;
        sombra: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>;
    paleta: z.ZodObject<{
        papel: z.ZodString;
        tinta: z.ZodString;
        destaque: z.ZodString;
        extras: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>;
    fontes: z.ZodType<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", z.core.$ZodTypeInternals<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono">>;
    fontesProprias: z.ZodPrefault<z.ZodObject<{
        titulo: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        texto: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>;
    audio: z.ZodObject<{
        musica: z.ZodType<"calma" | "pulso" | "suingue", "calma" | "pulso" | "suingue", z.core.$ZodTypeInternals<"calma" | "pulso" | "suingue", "calma" | "pulso" | "suingue">>;
        arquivo: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        arquivoInicio: z.ZodDefault<z.ZodNumber>;
        bpm: z.ZodNumber;
        trilha: z.ZodNumber;
        efeitos: z.ZodNumber;
        voz: z.ZodNumber;
    }, z.core.$strip>;
    cenas: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        duracao: z.ZodNumber;
        fundo: z.ZodUnion<readonly [z.ZodEnum<{
            destaque: "destaque";
            extra1: "extra1";
            extra2: "extra2";
            extra3: "extra3";
            papel: "papel";
            tinta: "tinta";
        }>, z.ZodString]>;
        etiqueta: z.ZodString;
        fantasma: z.ZodString;
        texto: z.ZodObject<{
            linha: z.ZodString;
            destaque: z.ZodString;
            x: z.ZodNumber;
            y: z.ZodNumber;
            tamanho: z.ZodNumber;
            alturaMax: z.ZodNumber;
            largura: z.ZodDefault<z.ZodNumber>;
            modo: z.ZodDefault<z.ZodType<"bloco" | "gigante" | "legenda" | "letra" | "maquina" | "padrao" | "palavra", "bloco" | "gigante" | "legenda" | "letra" | "maquina" | "padrao" | "palavra", z.core.$ZodTypeInternals<"bloco" | "gigante" | "legenda" | "letra" | "maquina" | "padrao" | "palavra", "bloco" | "gigante" | "legenda" | "letra" | "maquina" | "padrao" | "palavra">>>;
            fonte: z.ZodDefault<z.ZodNullable<z.ZodUnion<readonly [z.ZodType<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", z.core.$ZodTypeInternals<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono">>, z.ZodString]>>>;
            cor: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<"auto">, z.ZodUnion<readonly [z.ZodEnum<{
                destaque: "destaque";
                extra1: "extra1";
                extra2: "extra2";
                extra3: "extra3";
                papel: "papel";
                tinta: "tinta";
            }>, z.ZodString]>]>>;
            corDestaque: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<"auto">, z.ZodUnion<readonly [z.ZodEnum<{
                destaque: "destaque";
                extra1: "extra1";
                extra2: "extra2";
                extra3: "extra3";
                papel: "papel";
                tinta: "tinta";
            }>, z.ZodString]>]>>;
            realce: z.ZodDefault<z.ZodType<"caixa" | "cor" | "nenhum" | "sublinhado" | "tamanho", "caixa" | "cor" | "nenhum" | "sublinhado" | "tamanho", z.core.$ZodTypeInternals<"caixa" | "cor" | "nenhum" | "sublinhado" | "tamanho", "caixa" | "cor" | "nenhum" | "sublinhado" | "tamanho">>>;
            pulso: z.ZodDefault<z.ZodNumber>;
            balanco: z.ZodDefault<z.ZodNumber>;
        }, z.core.$strip>;
        imagem: z.ZodNullable<z.ZodObject<{
            arquivo: z.ZodString;
            x: z.ZodNumber;
            y: z.ZodNumber;
            escala: z.ZodNumber;
            rotacao: z.ZodNumber;
            tratamento: z.ZodType<"cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", z.core.$ZodTypeInternals<"cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia">>;
            ponto: z.ZodNumber;
            contorno: z.ZodNumber;
            fundoVerde: z.ZodNumber;
            recorte: z.ZodPrefault<z.ZodObject<{
                topo: z.ZodDefault<z.ZodNumber>;
                base: z.ZodDefault<z.ZodNumber>;
                esq: z.ZodDefault<z.ZodNumber>;
                dir: z.ZodDefault<z.ZodNumber>;
            }, z.core.$strip>>;
            cobrir: z.ZodDefault<z.ZodBoolean>;
            veu: z.ZodDefault<z.ZodNumber>;
        }, z.core.$strip>>;
        forma: z.ZodObject<{
            tipo: z.ZodType<"arco" | "circulo" | "nenhuma" | "quadrado" | "raios", "arco" | "circulo" | "nenhuma" | "quadrado" | "raios", z.core.$ZodTypeInternals<"arco" | "circulo" | "nenhuma" | "quadrado" | "raios", "arco" | "circulo" | "nenhuma" | "quadrado" | "raios">>;
            cor: z.ZodUnion<readonly [z.ZodEnum<{
                destaque: "destaque";
                extra1: "extra1";
                extra2: "extra2";
                extra3: "extra3";
                papel: "papel";
                tinta: "tinta";
            }>, z.ZodString]>;
            tamanho: z.ZodNumber;
            dx: z.ZodNumber;
            dy: z.ZodNumber;
        }, z.core.$strip>;
        particulas: z.ZodType<"brasas" | "brilhos" | "farinha" | "nenhuma" | "vapor", "brasas" | "brilhos" | "farinha" | "nenhuma" | "vapor", z.core.$ZodTypeInternals<"brasas" | "brilhos" | "farinha" | "nenhuma" | "vapor", "brasas" | "brilhos" | "farinha" | "nenhuma" | "vapor">>;
        textura: z.ZodDefault<z.ZodType<"linhas" | "nenhuma" | "papel" | "pontos" | "quadriculado" | "raios", "linhas" | "nenhuma" | "papel" | "pontos" | "quadriculado" | "raios", z.core.$ZodTypeInternals<"linhas" | "nenhuma" | "papel" | "pontos" | "quadriculado" | "raios", "linhas" | "nenhuma" | "papel" | "pontos" | "quadriculado" | "raios">>>;
        luz: z.ZodDefault<z.ZodNumber>;
        movimento: z.ZodObject<{
            entrada: z.ZodType<"crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", z.core.$ZodTypeInternals<"crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar">>;
            intensidade: z.ZodNumber;
            velocidade: z.ZodNumber;
            atraso: z.ZodNumber;
            curva: z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>;
            direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
            bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
        }, z.core.$strip>;
        camera: z.ZodObject<{
            tipo: z.ZodType<"afastar" | "aproximar" | "deslocar" | "nenhuma" | "tremor", "afastar" | "aproximar" | "deslocar" | "nenhuma" | "tremor", z.core.$ZodTypeInternals<"afastar" | "aproximar" | "deslocar" | "nenhuma" | "tremor", "afastar" | "aproximar" | "deslocar" | "nenhuma" | "tremor">>;
            intensidade: z.ZodNumber;
        }, z.core.$strip>;
        transicao: z.ZodObject<{
            tipo: z.ZodType<"chicote" | "circulo" | "corte" | "deslizar" | "piscada" | "rasgo" | "varrer-cima" | "zoom-desfoque", "chicote" | "circulo" | "corte" | "deslizar" | "piscada" | "rasgo" | "varrer-cima" | "zoom-desfoque", z.core.$ZodTypeInternals<"chicote" | "circulo" | "corte" | "deslizar" | "piscada" | "rasgo" | "varrer-cima" | "zoom-desfoque", "chicote" | "circulo" | "corte" | "deslizar" | "piscada" | "rasgo" | "varrer-cima" | "zoom-desfoque">>;
            duracao: z.ZodNumber;
        }, z.core.$strip>;
        efeito: z.ZodType<"nenhum" | "sino", "nenhum" | "sino", z.core.$ZodTypeInternals<"nenhum" | "sino", "nenhum" | "sino">>;
        itens: z.ZodDefault<z.ZodArray<z.ZodObject<{
            inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
            id: z.ZodString;
            tipo: z.ZodType<"forma" | "imagem" | "texto", "forma" | "imagem" | "texto", z.core.$ZodTypeInternals<"forma" | "imagem" | "texto", "forma" | "imagem" | "texto">>;
            nome: z.ZodDefault<z.ZodString>;
            x: z.ZodDefault<z.ZodNumber>;
            y: z.ZodDefault<z.ZodNumber>;
            escala: z.ZodDefault<z.ZodNumber>;
            rotacao: z.ZodDefault<z.ZodNumber>;
            opacidade: z.ZodDefault<z.ZodNumber>;
            profundidade: z.ZodDefault<z.ZodNumber>;
            oculto: z.ZodDefault<z.ZodBoolean>;
            travado: z.ZodDefault<z.ZodBoolean>;
            cor: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<"auto">, z.ZodUnion<readonly [z.ZodEnum<{
                destaque: "destaque";
                extra1: "extra1";
                extra2: "extra2";
                extra3: "extra3";
                papel: "papel";
                tinta: "tinta";
            }>, z.ZodString]>]>>;
            largura: z.ZodDefault<z.ZodNumber>;
            altura: z.ZodDefault<z.ZodNumber>;
            texto: z.ZodDefault<z.ZodString>;
            modo: z.ZodDefault<z.ZodType<"bloco" | "gigante" | "legenda" | "letra" | "palavra", "bloco" | "gigante" | "legenda" | "letra" | "palavra", z.core.$ZodTypeInternals<"bloco" | "gigante" | "legenda" | "letra" | "palavra", "bloco" | "gigante" | "legenda" | "letra" | "palavra">>>;
            papel: z.ZodDefault<z.ZodType<"texto" | "titulo", "texto" | "titulo", z.core.$ZodTypeInternals<"texto" | "titulo", "texto" | "titulo">>>;
            fonte: z.ZodDefault<z.ZodNullable<z.ZodUnion<readonly [z.ZodType<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", z.core.$ZodTypeInternals<"anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono", "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono">>, z.ZodString]>>>;
            tamanho: z.ZodDefault<z.ZodNumber>;
            alinhar: z.ZodDefault<z.ZodType<"centro" | "direita" | "esquerda", "centro" | "direita" | "esquerda", z.core.$ZodTypeInternals<"centro" | "direita" | "esquerda", "centro" | "direita" | "esquerda">>>;
            fundo: z.ZodDefault<z.ZodUnion<readonly [z.ZodEnum<{
                auto: "auto";
                nenhum: "nenhum";
            }>, z.ZodUnion<readonly [z.ZodEnum<{
                destaque: "destaque";
                extra1: "extra1";
                extra2: "extra2";
                extra3: "extra3";
                papel: "papel";
                tinta: "tinta";
            }>, z.ZodString]>]>>;
            atraso: z.ZodDefault<z.ZodNumber>;
            arquivo: z.ZodDefault<z.ZodNullable<z.ZodString>>;
            tratamento: z.ZodDefault<z.ZodType<"cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", z.core.$ZodTypeInternals<"cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia", "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia">>>;
            ponto: z.ZodDefault<z.ZodNumber>;
            contorno: z.ZodDefault<z.ZodNumber>;
            fundoVerde: z.ZodDefault<z.ZodNumber>;
            recorte: z.ZodPrefault<z.ZodObject<{
                topo: z.ZodDefault<z.ZodNumber>;
                base: z.ZodDefault<z.ZodNumber>;
                esq: z.ZodDefault<z.ZodNumber>;
                dir: z.ZodDefault<z.ZodNumber>;
            }, z.core.$strip>>;
            forma: z.ZodDefault<z.ZodType<"anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague", "anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague", z.core.$ZodTypeInternals<"anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague", "anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague">>>;
            entrada: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", z.core.$ZodTypeInternals<"crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar", "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar">>>;
                direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
                duracao: z.ZodDefault<z.ZodNumber>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
                bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
            }, z.core.$strip>>;
            enfase: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                velocidade: z.ZodDefault<z.ZodNumber>;
            }, z.core.$strip>>;
            saida: z.ZodPrefault<z.ZodObject<{
                tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
                direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
                duracao: z.ZodDefault<z.ZodNumber>;
                intensidade: z.ZodDefault<z.ZodNumber>;
                curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
                bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
            }, z.core.$strip>>;
            som: z.ZodDefault<z.ZodUnion<readonly [z.ZodEnum<{
                auto: "auto";
                nenhum: "nenhum";
            }>, z.ZodType<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", z.core.$ZodTypeInternals<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento">>]>>;
        }, z.core.$strip>>>;
        partes: z.ZodPrefault<z.ZodObject<{
            texto: z.ZodPrefault<z.ZodObject<{
                inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
                fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
                opacidade: z.ZodDefault<z.ZodNumber>;
                rotacao: z.ZodDefault<z.ZodNumber>;
                oculto: z.ZodDefault<z.ZodBoolean>;
                travado: z.ZodDefault<z.ZodBoolean>;
                enfase: z.ZodPrefault<z.ZodObject<{
                    tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
                    intensidade: z.ZodDefault<z.ZodNumber>;
                    velocidade: z.ZodDefault<z.ZodNumber>;
                }, z.core.$strip>>;
                saida: z.ZodPrefault<z.ZodObject<{
                    tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
                    direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
                    duracao: z.ZodDefault<z.ZodNumber>;
                    intensidade: z.ZodDefault<z.ZodNumber>;
                    curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
                    bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
                }, z.core.$strip>>;
            }, z.core.$strip>>;
            imagem: z.ZodPrefault<z.ZodObject<{
                inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
                fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
                opacidade: z.ZodDefault<z.ZodNumber>;
                rotacao: z.ZodDefault<z.ZodNumber>;
                oculto: z.ZodDefault<z.ZodBoolean>;
                travado: z.ZodDefault<z.ZodBoolean>;
                enfase: z.ZodPrefault<z.ZodObject<{
                    tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
                    intensidade: z.ZodDefault<z.ZodNumber>;
                    velocidade: z.ZodDefault<z.ZodNumber>;
                }, z.core.$strip>>;
                saida: z.ZodPrefault<z.ZodObject<{
                    tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
                    direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
                    duracao: z.ZodDefault<z.ZodNumber>;
                    intensidade: z.ZodDefault<z.ZodNumber>;
                    curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
                    bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
                }, z.core.$strip>>;
            }, z.core.$strip>>;
            forma: z.ZodPrefault<z.ZodObject<{
                inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
                fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
                opacidade: z.ZodDefault<z.ZodNumber>;
                rotacao: z.ZodDefault<z.ZodNumber>;
                oculto: z.ZodDefault<z.ZodBoolean>;
                travado: z.ZodDefault<z.ZodBoolean>;
                enfase: z.ZodPrefault<z.ZodObject<{
                    tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
                    intensidade: z.ZodDefault<z.ZodNumber>;
                    velocidade: z.ZodDefault<z.ZodNumber>;
                }, z.core.$strip>>;
                saida: z.ZodPrefault<z.ZodObject<{
                    tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
                    direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
                    duracao: z.ZodDefault<z.ZodNumber>;
                    intensidade: z.ZodDefault<z.ZodNumber>;
                    curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
                    bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
                }, z.core.$strip>>;
            }, z.core.$strip>>;
            etiqueta: z.ZodPrefault<z.ZodObject<{
                inicio: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
                fim: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
                opacidade: z.ZodDefault<z.ZodNumber>;
                rotacao: z.ZodDefault<z.ZodNumber>;
                oculto: z.ZodDefault<z.ZodBoolean>;
                travado: z.ZodDefault<z.ZodBoolean>;
                enfase: z.ZodPrefault<z.ZodObject<{
                    tipo: z.ZodDefault<z.ZodType<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", z.core.$ZodTypeInternals<"balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer", "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer">>>;
                    intensidade: z.ZodDefault<z.ZodNumber>;
                    velocidade: z.ZodDefault<z.ZodNumber>;
                }, z.core.$strip>>;
                saida: z.ZodPrefault<z.ZodObject<{
                    tipo: z.ZodDefault<z.ZodType<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", z.core.$ZodTypeInternals<"cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir", "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir">>>;
                    direcao: z.ZodDefault<z.ZodType<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda", z.core.$ZodTypeInternals<"auto" | "baixo" | "cima" | "direita" | "esquerda", "auto" | "baixo" | "cima" | "direita" | "esquerda">>>;
                    duracao: z.ZodDefault<z.ZodNumber>;
                    intensidade: z.ZodDefault<z.ZodNumber>;
                    curva: z.ZodDefault<z.ZodType<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", z.core.$ZodTypeInternals<"back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre", "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre">>>;
                    bezier: z.ZodDefault<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
                }, z.core.$strip>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        ordem: z.ZodDefault<z.ZodArray<z.ZodString>>;
        sons: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            tipo: z.ZodType<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", z.core.$ZodTypeInternals<"corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento", "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento">>;
            t: z.ZodNumber;
            volume: z.ZodDefault<z.ZodNumber>;
        }, z.core.$strip>>>;
        sonsAuto: z.ZodDefault<z.ZodBoolean>;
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
    }, z.core.$strip>>;
}, z.core.$strip>;
export type Receita = z.infer<typeof Receita>;
export type Cena = z.infer<typeof CenaEsquema>;
export declare const Ajustes: z.ZodObject<{
    versao: z.ZodDefault<z.ZodLiteral<1>>;
    valores: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    cenas: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        copiaDe: z.ZodOptional<z.ZodString>;
        nova: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$strip>>>;
    conhecidas: z.ZodOptional<z.ZodArray<z.ZodString>>;
    itens: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
        novos: z.ZodDefault<z.ZodArray<z.ZodUnknown>>;
        removidos: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export type Ajustes = z.infer<typeof Ajustes>;
export declare const ajustesVazios: () => Ajustes;
/** Cena vazia, para a pessoa montar do zero. */
export declare const cenaVazia: (id: string, extra?: Partial<Cena>) => Cena;
export declare const criarItem: (d: Partial<z.input<typeof ItemEsquema>> & {
    id: string;
    tipo: Item['tipo'];
}) => Item;
/** Ordem real das camadas, do fundo para a frente. */
export declare function camadas(c: Cena): string[];
/** Cor de verdade a partir do nome na paleta ou do hex. Extra que não existe vira destaque. */
export declare const corDe: (p: Receita['paleta'], c: string) => string;
export declare function lerCaminho(r: Receita, caminho: string): any;
/** Aplica as edições da pessoa sem alterar a receita. O que não tem destino ou sai do limite é ignorado, nunca derruba o vídeo. */
export declare function aplicarAjustes(base: Receita, ajustes?: Partial<Ajustes> | null): Receita;
export {};
