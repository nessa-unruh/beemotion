import type { Cena, Item, Receita } from './receita';
export declare const limitar: (v: number, a?: number, b?: number) => number;
export declare const CURVAS: Record<string, (p: number) => number>;
/** Curva pelo nome, ou a curva livre: bezier de x1, y1, x2, y2, como no CSS. */
export declare function curvaDe(m: {
    curva: string;
    bezier: readonly number[];
}): (p: number) => number;
export declare const suave: (p: number) => number;
export declare function sorteio(semente: number): () => number;
export declare function linhaDoTempo(r: Receita): {
    itens: {
        cena: {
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
                sombra: number;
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
                sombra: "auto" | "chao" | "nenhuma" | "solta";
                desfoque: number;
                moldura: "foto" | "nenhuma" | "quadro";
            } | null;
            forma: {
                tipo: "arco" | "circulo" | "nenhuma" | "quadrado" | "raios";
                cor: string;
                tamanho: number;
                dx: number;
                dy: number;
            };
            particulas: "brasas" | "brilhos" | "farinha" | "nenhuma" | "neve" | "poeira" | "respingos" | "vapor";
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
                tipo: "afastar" | "aproximar" | "deslocar" | "nenhuma" | "orbita" | "sobrevoo" | "tremor";
                intensidade: number;
                vida: number;
                espalhar: number;
            };
            iluminacao: {
                tipo: "entardecer" | "estudio" | "galeria" | "janela" | "nenhuma" | "noite" | "vela";
                forca: number;
                x: number;
                y: number;
                filtro: "antigo" | "frio" | "nenhum" | "quente" | "sepia";
            };
            cadencia: "dois" | "lisa" | "tres";
            estilo: "animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada" | null;
            opcoes: Record<string, string>;
            junto: ("cenario" | "personagem" | "produto" | "quadro-a-quadro")[];
            acabamento: {
                grao: number | null;
                sombra: number | null;
                bordas: "limpo" | "rasgado" | "tesoura" | null;
            };
            cenario: string | null;
            atores: {
                id: string;
                acao: "acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste";
                pose: string;
                depois?: {
                    em: number | null;
                    pose: string;
                    acao: "acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste";
                } | undefined;
            }[];
            camada: string;
            contato: "abre" | "ao-lado" | "auto" | "chega" | "detalhe" | "em-cima" | "sem";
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
                cobrir: boolean;
                sombra: "auto" | "chao" | "nenhuma" | "solta";
                desfoque: number;
                moldura: "foto" | "nenhuma" | "quadro";
                espelhar: boolean;
                apoio: "base" | "centro";
                prende: string;
                prendeEm: "corpo" | "maoD" | "maoE" | "ponto";
                noPonto: [number, number];
                pilha: number;
                ambiente: number;
                personagem: string;
                pose: string;
                depois: {
                    em: number | null;
                    pose: string;
                    acao: "acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste";
                };
                foco: {
                    de: number | null;
                    ate: number | null;
                };
                acao: "acenar" | "andar" | "apontar" | "comemorar" | "correr" | "falar" | "negar" | "nenhuma" | "parado" | "pensar" | "pular" | "susto" | "triste";
                exagero: number;
                ritmo: number;
                traco: number;
                fala: "auto" | "nunca" | "sempre";
                quadros: {
                    colunas: number;
                    linhas: number;
                    porSegundo: number;
                    modo: "ciclo" | "uma-vez" | "vai-e-volta";
                };
                caminho: {
                    tipo: "aberto" | "abrir" | "abrir-fechar" | "fechar" | "girar" | "girar-abrir" | "nenhum" | "passar";
                    dx: number;
                    dy: number;
                    rotacao: number;
                    escala: number;
                    inicio: number;
                    duracao: number;
                    curva: "back.out" | "cubic.out" | "elastica" | "expo.out" | "linear" | "livre";
                };
                forma: "anel" | "arco" | "arvore" | "balao" | "casa" | "circulo" | "circulo-mao" | "coracao-mao" | "espiral" | "estrela" | "estrela-mao" | "explosao" | "gota" | "linha" | "linhas-velocidade" | "morro" | "nuvem" | "papel" | "predio" | "quadrado" | "rabisco" | "raios" | "raios-mao" | "seta" | "seta-mao" | "sol" | "triangulo" | "xis-mao" | "ziguezague";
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
        };
        i: number;
        inicio: number;
        fim: number;
    }[];
    total: number;
    quadros: number;
};
export type Grupo = {
    palavras: {
        texto: string;
        t: number;
    }[];
    de: number;
    ate: number;
};
/** Legenda: grupos curtos no tempo da fala. Sem texto próprio, usa a fala da cena. */
export declare function legenda(c: Cena, texto: string, t0: number, fim: number): Grupo[];
export type AgendaItem = {
    t0: number;
    fim: number;
    palavras: string[];
    t: number[];
    passoLetra: number;
    grupos: Grupo[];
};
/** Momentos de um item livre. */
export declare function agendaItem(c: Cena, i: Item): AgendaItem;
/** Momentos de cada elemento, relativos ao início da cena. Com narração, a palavra na tela entra no tempo da fala. */
export declare function agenda(c: Cena): {
    entrada: number;
    tForma: number;
    tImagem: number;
    tEtiqueta: number;
    palavras: string[];
    destaques: string[];
    tPalavras: number[];
    tDestaques: number[];
    passoLetra: number;
    fim: {
        forma: number;
        imagem: number;
        texto: number;
        etiqueta: number;
    };
    grupos: Grupo[];
};
export type Evento = {
    t: number;
    tipo: Receita['cenas'][number]['sons'][number]['tipo'];
    forca: number;
    dur?: number;
};
export declare function eventos(r: Receita): Evento[];
