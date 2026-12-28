import { type Receita } from './receita';
import { type Opcoes } from '../estilos';
/** Veste o vídeo inteiro com um estilo. Conteúdo, voz e duração ficam como estão; itens da pessoa também. */
export declare function vestir(r: Receita, estilo: string, desenho?: string, opcoes?: Opcoes): {
    versao: 2;
    titulo: string;
    semente: number;
    formato: {
        tipo: "9:16";
        largura: 1080;
        altura: 1920;
        fps: number;
    };
    estilo: {
        animacao: "colagem-grafica" | "poster-editorial" | "tipografia-animada";
        grao: number;
        desenho: string;
        base: string;
        ponto: "grande" | "medio" | "pequeno";
        opcoes: Record<string, string>;
        bordas: "limpo" | "rasgado" | "tesoura";
        sombra: number;
    };
    paleta: {
        papel: string;
        tinta: string;
        destaque: string;
        extras: string[];
    };
    fontes: "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono";
    fontesProprias: {
        titulo: string | null;
        texto: string | null;
    };
    audio: {
        musica: "calma" | "pulso" | "suingue";
        arquivo: string | null;
        arquivoInicio: number;
        bpm: number;
        trilha: number;
        efeitos: number;
        voz: number;
    };
    cenas: {
        id: string;
        duracao: number;
        fundo: string;
        etiqueta: string;
        fantasma: string;
        texto: {
            linha: string;
            destaque: string;
            x: number;
            y: number;
            tamanho: number;
            alturaMax: number;
            largura: number;
            modo: "bloco" | "gigante" | "legenda" | "letra" | "maquina" | "padrao" | "palavra";
            fonte: string | null;
            cor: string;
            corDestaque: string;
            realce: "caixa" | "cor" | "nenhum" | "sublinhado" | "tamanho";
            pulso: number;
            balanco: number;
        };
        imagem: {
            arquivo: string;
            x: number;
            y: number;
            escala: number;
            rotacao: number;
            tratamento: "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia";
            ponto: number;
            contorno: number;
            fundoVerde: number;
            recorte: {
                topo: number;
                base: number;
                esq: number;
                dir: number;
            };
            cobrir: boolean;
            veu: number;
        } | null;
        forma: {
            tipo: "arco" | "circulo" | "nenhuma" | "quadrado" | "raios";
            cor: string;
            tamanho: number;
            dx: number;
            dy: number;
        };
        particulas: "brasas" | "brilhos" | "farinha" | "nenhuma" | "vapor";
        textura: "linhas" | "nenhuma" | "papel" | "pontos" | "quadriculado" | "raios";
        luz: number;
        movimento: {
            entrada: "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar";
            intensidade: number;
            velocidade: number;
            atraso: number;
            curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
            direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
            bezier: [number, number, number, number];
        };
        camera: {
            tipo: "afastar" | "aproximar" | "deslocar" | "nenhuma" | "tremor";
            intensidade: number;
        };
        transicao: {
            tipo: "chicote" | "circulo" | "corte" | "deslizar" | "piscada" | "rasgo" | "varrer-cima" | "zoom-desfoque";
            duracao: number;
        };
        efeito: "nenhum" | "sino";
        itens: {
            inicio: number | null;
            fim: number | null;
            id: string;
            tipo: "forma" | "imagem" | "texto";
            nome: string;
            x: number;
            y: number;
            escala: number;
            rotacao: number;
            opacidade: number;
            profundidade: number;
            oculto: boolean;
            travado: boolean;
            cor: string;
            largura: number;
            altura: number;
            texto: string;
            modo: "bloco" | "gigante" | "legenda" | "letra" | "palavra";
            papel: "texto" | "titulo";
            fonte: string | null;
            tamanho: number;
            alinhar: "centro" | "direita" | "esquerda";
            fundo: string;
            atraso: number;
            arquivo: string | null;
            tratamento: "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia";
            ponto: number;
            contorno: number;
            fundoVerde: number;
            recorte: {
                topo: number;
                base: number;
                esq: number;
                dir: number;
            };
            forma: "anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague";
            entrada: {
                tipo: "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar";
                direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                duracao: number;
                intensidade: number;
                curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                bezier: [number, number, number, number];
            };
            enfase: {
                tipo: "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer";
                intensidade: number;
                velocidade: number;
            };
            saida: {
                tipo: "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir";
                direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                duracao: number;
                intensidade: number;
                curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                bezier: [number, number, number, number];
            };
            som: "auto" | "corte" | "digital" | "estalo" | "gota" | "impacto" | "nenhum" | "papel" | "sino" | "subida" | "toque" | "vento";
        }[];
        partes: {
            texto: {
                inicio: number | null;
                fim: number | null;
                opacidade: number;
                rotacao: number;
                oculto: boolean;
                travado: boolean;
                enfase: {
                    tipo: "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer";
                    intensidade: number;
                    velocidade: number;
                };
                saida: {
                    tipo: "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir";
                    direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                    duracao: number;
                    intensidade: number;
                    curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                    bezier: [number, number, number, number];
                };
            };
            imagem: {
                inicio: number | null;
                fim: number | null;
                opacidade: number;
                rotacao: number;
                oculto: boolean;
                travado: boolean;
                enfase: {
                    tipo: "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer";
                    intensidade: number;
                    velocidade: number;
                };
                saida: {
                    tipo: "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir";
                    direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                    duracao: number;
                    intensidade: number;
                    curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                    bezier: [number, number, number, number];
                };
            };
            forma: {
                inicio: number | null;
                fim: number | null;
                opacidade: number;
                rotacao: number;
                oculto: boolean;
                travado: boolean;
                enfase: {
                    tipo: "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer";
                    intensidade: number;
                    velocidade: number;
                };
                saida: {
                    tipo: "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir";
                    direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                    duracao: number;
                    intensidade: number;
                    curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                    bezier: [number, number, number, number];
                };
            };
            etiqueta: {
                inicio: number | null;
                fim: number | null;
                opacidade: number;
                rotacao: number;
                oculto: boolean;
                travado: boolean;
                enfase: {
                    tipo: "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer";
                    intensidade: number;
                    velocidade: number;
                };
                saida: {
                    tipo: "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir";
                    direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                    duracao: number;
                    intensidade: number;
                    curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                    bezier: [number, number, number, number];
                };
            };
        };
        ordem: string[];
        sons: {
            id: string;
            tipo: "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento";
            t: number;
            volume: number;
        }[];
        sonsAuto: boolean;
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
    }[];
};
/** Troca só o que mudou, sem desfazer o que o Claude refinou no resto. */
export declare function trocarEstilo(r: Receita, m: {
    animacao?: string;
    desenho?: string;
    ponto?: string;
    opcoes?: Opcoes;
}): {
    versao: 2;
    titulo: string;
    semente: number;
    formato: {
        tipo: "9:16";
        largura: 1080;
        altura: 1920;
        fps: number;
    };
    estilo: {
        animacao: "colagem-grafica" | "poster-editorial" | "tipografia-animada";
        grao: number;
        desenho: string;
        base: string;
        ponto: "grande" | "medio" | "pequeno";
        opcoes: Record<string, string>;
        bordas: "limpo" | "rasgado" | "tesoura";
        sombra: number;
    };
    paleta: {
        papel: string;
        tinta: string;
        destaque: string;
        extras: string[];
    };
    fontes: "anybody+rethink-sans" | "bagel-fat-one+familjen-grotesk" | "big-shoulders+newsreader" | "bricolage-grotesque+dm-mono" | "gloock+instrument-sans" | "league-gothic+literata" | "young-serif+sometype-mono";
    fontesProprias: {
        titulo: string | null;
        texto: string | null;
    };
    audio: {
        musica: "calma" | "pulso" | "suingue";
        arquivo: string | null;
        arquivoInicio: number;
        bpm: number;
        trilha: number;
        efeitos: number;
        voz: number;
    };
    cenas: {
        id: string;
        duracao: number;
        fundo: string;
        etiqueta: string;
        fantasma: string;
        texto: {
            linha: string;
            destaque: string;
            x: number;
            y: number;
            tamanho: number;
            alturaMax: number;
            largura: number;
            modo: "bloco" | "gigante" | "legenda" | "letra" | "maquina" | "padrao" | "palavra";
            fonte: string | null;
            cor: string;
            corDestaque: string;
            realce: "caixa" | "cor" | "nenhum" | "sublinhado" | "tamanho";
            pulso: number;
            balanco: number;
        };
        imagem: {
            arquivo: string;
            x: number;
            y: number;
            escala: number;
            rotacao: number;
            tratamento: "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia";
            ponto: number;
            contorno: number;
            fundoVerde: number;
            recorte: {
                topo: number;
                base: number;
                esq: number;
                dir: number;
            };
            cobrir: boolean;
            veu: number;
        } | null;
        forma: {
            tipo: "arco" | "circulo" | "nenhuma" | "quadrado" | "raios";
            cor: string;
            tamanho: number;
            dx: number;
            dy: number;
        };
        particulas: "brasas" | "brilhos" | "farinha" | "nenhuma" | "vapor";
        textura: "linhas" | "nenhuma" | "papel" | "pontos" | "quadriculado" | "raios";
        luz: number;
        movimento: {
            entrada: "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar";
            intensidade: number;
            velocidade: number;
            atraso: number;
            curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
            direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
            bezier: [number, number, number, number];
        };
        camera: {
            tipo: "afastar" | "aproximar" | "deslocar" | "nenhuma" | "tremor";
            intensidade: number;
        };
        transicao: {
            tipo: "chicote" | "circulo" | "corte" | "deslizar" | "piscada" | "rasgo" | "varrer-cima" | "zoom-desfoque";
            duracao: number;
        };
        efeito: "nenhum" | "sino";
        itens: {
            inicio: number | null;
            fim: number | null;
            id: string;
            tipo: "forma" | "imagem" | "texto";
            nome: string;
            x: number;
            y: number;
            escala: number;
            rotacao: number;
            opacidade: number;
            profundidade: number;
            oculto: boolean;
            travado: boolean;
            cor: string;
            largura: number;
            altura: number;
            texto: string;
            modo: "bloco" | "gigante" | "legenda" | "letra" | "palavra";
            papel: "texto" | "titulo";
            fonte: string | null;
            tamanho: number;
            alinhar: "centro" | "direita" | "esquerda";
            fundo: string;
            atraso: number;
            arquivo: string | null;
            tratamento: "cor-chapada" | "duotone" | "foto-grao" | "gravura" | "halftone" | "original" | "papel-camadas" | "rabisco" | "recortada" | "risografia";
            ponto: number;
            contorno: number;
            fundoVerde: number;
            recorte: {
                topo: number;
                base: number;
                esq: number;
                dir: number;
            };
            forma: "anel" | "arco" | "balao" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "linha" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "triangulo" | "xis-mao" | "ziguezague";
            entrada: {
                tipo: "crescer" | "deslizar" | "girar-queda" | "impacto" | "nenhuma" | "subir-desfoque" | "surgir" | "tracar";
                direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                duracao: number;
                intensidade: number;
                curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                bezier: [number, number, number, number];
            };
            enfase: {
                tipo: "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer";
                intensidade: number;
                velocidade: number;
            };
            saida: {
                tipo: "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir";
                direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                duracao: number;
                intensidade: number;
                curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                bezier: [number, number, number, number];
            };
            som: "auto" | "corte" | "digital" | "estalo" | "gota" | "impacto" | "nenhum" | "papel" | "sino" | "subida" | "toque" | "vento";
        }[];
        partes: {
            texto: {
                inicio: number | null;
                fim: number | null;
                opacidade: number;
                rotacao: number;
                oculto: boolean;
                travado: boolean;
                enfase: {
                    tipo: "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer";
                    intensidade: number;
                    velocidade: number;
                };
                saida: {
                    tipo: "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir";
                    direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                    duracao: number;
                    intensidade: number;
                    curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                    bezier: [number, number, number, number];
                };
            };
            imagem: {
                inicio: number | null;
                fim: number | null;
                opacidade: number;
                rotacao: number;
                oculto: boolean;
                travado: boolean;
                enfase: {
                    tipo: "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer";
                    intensidade: number;
                    velocidade: number;
                };
                saida: {
                    tipo: "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir";
                    direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                    duracao: number;
                    intensidade: number;
                    curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                    bezier: [number, number, number, number];
                };
            };
            forma: {
                inicio: number | null;
                fim: number | null;
                opacidade: number;
                rotacao: number;
                oculto: boolean;
                travado: boolean;
                enfase: {
                    tipo: "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer";
                    intensidade: number;
                    velocidade: number;
                };
                saida: {
                    tipo: "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir";
                    direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                    duracao: number;
                    intensidade: number;
                    curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                    bezier: [number, number, number, number];
                };
            };
            etiqueta: {
                inicio: number | null;
                fim: number | null;
                opacidade: number;
                rotacao: number;
                oculto: boolean;
                travado: boolean;
                enfase: {
                    tipo: "balancar" | "flutuar" | "girar" | "nenhuma" | "orbitar" | "piscar" | "pulsar" | "respirar" | "tremer";
                    intensidade: number;
                    velocidade: number;
                };
                saida: {
                    tipo: "cair" | "crescer" | "deslizar" | "encolher" | "nenhuma" | "sumir";
                    direcao: "auto" | "baixo" | "cima" | "direita" | "esquerda";
                    duracao: number;
                    intensidade: number;
                    curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                    bezier: [number, number, number, number];
                };
            };
        };
        ordem: string[];
        sons: {
            id: string;
            tipo: "corte" | "digital" | "estalo" | "gota" | "impacto" | "papel" | "sino" | "subida" | "toque" | "vento";
            t: number;
            volume: number;
        }[];
        sonsAuto: boolean;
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
    }[];
};
