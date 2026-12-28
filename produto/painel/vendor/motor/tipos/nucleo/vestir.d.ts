import { type Receita } from './receita';
import { type Opcoes } from '../estilos';
/** Estilo que vale na cena, e as opções dele. */
export declare const estiloDaCena: (r: Receita, c: Receita['cenas'][number]) => {
    e: import(".").EstiloPronto;
    principal: boolean;
    opcoes: Opcoes;
};
/** Veste o vídeo inteiro: o estilo principal dá paleta, fontes, desenho e acabamento, e cada cena pode usar outro estilo. Conteúdo, voz, duração e itens da pessoa ficam como estão. */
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
        animacao: "animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada";
        grao: number;
        desenho: string;
        base: string;
        ponto: "grande" | "medio" | "pequeno";
        opcoes: Record<string, string>;
        bordas: "limpo" | "rasgado" | "tesoura";
        sombra: number;
        combinacao: {
            tipo: "animacao-produto" | "mascote-produto";
            produto: string;
            fotos: string[];
        } | null;
    };
    paleta: {
        papel: string;
        tinta: string;
        destaque: string;
        extras: string[];
    };
    fontes: "anybody+rethink-sans" | "archivo-black+archivo" | "bagel-fat-one+familjen-grotesk" | "bangers+nunito" | "bebas-neue+manrope" | "big-shoulders+newsreader" | "bodoni-moda+manrope" | "bricolage-grotesque+dm-mono" | "caveat-brush+nunito" | "chango+familjen-grotesk" | "fredoka+nunito" | "gloock+instrument-sans" | "gochi-hand+familjen-grotesk" | "gorditas+familjen-grotesk" | "league-gothic+literata" | "limelight+familjen-grotesk" | "manrope+manrope" | "oleo-script+familjen-grotesk" | "pacifico+nunito" | "playfair-display+manrope" | "space-grotesk+space-mono" | "titan-one+familjen-grotesk" | "unbounded+rethink-sans" | "young-serif+sometype-mono";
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
    personagens: {
        id: string;
        nome: string;
        arquivo: string;
        pontos: {
            cabeca: [number, number];
            pescoco: [number, number];
            ombroE: [number, number];
            maoE: [number, number];
            ombroD: [number, number];
            maoD: [number, number];
            quadrilE: [number, number];
            peE: [number, number];
            quadrilD: [number, number];
            peD: [number, number];
        };
        olhoE: [number, number] | null;
        olhoD: [number, number] | null;
        olho: number;
        boca: [number, number] | null;
        bocaTam: number;
        quadros: {
            colunas: number;
            linhas: number;
            porSegundo: number;
            modo: "ciclo" | "uma-vez" | "vai-e-volta";
        };
        poses: {
            id: string;
            arquivo: string;
            pontos: {
                cabeca: [number, number];
                pescoco: [number, number];
                ombroE: [number, number];
                maoE: [number, number];
                ombroD: [number, number];
                maoD: [number, number];
                quadrilE: [number, number];
                peE: [number, number];
                quadrilD: [number, number];
                peD: [number, number];
            };
            olhoE: [number, number] | null;
            olhoD: [number, number] | null;
            boca: [number, number] | null;
        }[];
    }[];
    produto: {
        nome: string;
        inteiro: string | null;
        detalhes: {
            id: string;
            texto: string;
            ponto: [number, number];
        }[];
        efeito: "brasas" | "brilhos" | "farinha" | "nenhuma" | "neve" | "poeira" | "respingos" | "vapor";
        camadas: {
            id: string;
            arquivo: string;
            nome: string;
            beneficio: string;
            numero: string;
            preco: string;
            largura: number;
            recorte: {
                topo: number;
                base: number;
                esq: number;
                dir: number;
            };
        }[];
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
    }[];
};
/** Troca só o que mudou, sem desfazer o que o Claude refinou no resto. */
export declare function trocarEstilo(r: Receita, m: {
    animacao?: string;
    desenho?: string;
    ponto?: string;
    opcoes?: Opcoes;
    cenas?: Record<string, {
        estilo?: string | null;
        opcoes: Opcoes;
        junto?: string[];
    }>;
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
        animacao: "animacao-classica" | "cartoon-anos-40" | "cartoon-articulado" | "colagem-grafica" | "desenho-tv-anos-60" | "documentario-25d" | "explicativo-bonequinhos" | "flat-motion" | "ilustracao-vintage" | "massinha" | "poster-editorial" | "produto-camadas" | "retro-anos-30" | "tipografia-animada";
        grao: number;
        desenho: string;
        base: string;
        ponto: "grande" | "medio" | "pequeno";
        opcoes: Record<string, string>;
        bordas: "limpo" | "rasgado" | "tesoura";
        sombra: number;
        combinacao: {
            tipo: "animacao-produto" | "mascote-produto";
            produto: string;
            fotos: string[];
        } | null;
    };
    paleta: {
        papel: string;
        tinta: string;
        destaque: string;
        extras: string[];
    };
    fontes: "anybody+rethink-sans" | "archivo-black+archivo" | "bagel-fat-one+familjen-grotesk" | "bangers+nunito" | "bebas-neue+manrope" | "big-shoulders+newsreader" | "bodoni-moda+manrope" | "bricolage-grotesque+dm-mono" | "caveat-brush+nunito" | "chango+familjen-grotesk" | "fredoka+nunito" | "gloock+instrument-sans" | "gochi-hand+familjen-grotesk" | "gorditas+familjen-grotesk" | "league-gothic+literata" | "limelight+familjen-grotesk" | "manrope+manrope" | "oleo-script+familjen-grotesk" | "pacifico+nunito" | "playfair-display+manrope" | "space-grotesk+space-mono" | "titan-one+familjen-grotesk" | "unbounded+rethink-sans" | "young-serif+sometype-mono";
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
    personagens: {
        id: string;
        nome: string;
        arquivo: string;
        pontos: {
            cabeca: [number, number];
            pescoco: [number, number];
            ombroE: [number, number];
            maoE: [number, number];
            ombroD: [number, number];
            maoD: [number, number];
            quadrilE: [number, number];
            peE: [number, number];
            quadrilD: [number, number];
            peD: [number, number];
        };
        olhoE: [number, number] | null;
        olhoD: [number, number] | null;
        olho: number;
        boca: [number, number] | null;
        bocaTam: number;
        quadros: {
            colunas: number;
            linhas: number;
            porSegundo: number;
            modo: "ciclo" | "uma-vez" | "vai-e-volta";
        };
        poses: {
            id: string;
            arquivo: string;
            pontos: {
                cabeca: [number, number];
                pescoco: [number, number];
                ombroE: [number, number];
                maoE: [number, number];
                ombroD: [number, number];
                maoD: [number, number];
                quadrilE: [number, number];
                peE: [number, number];
                quadrilD: [number, number];
                peD: [number, number];
            };
            olhoE: [number, number] | null;
            olhoD: [number, number] | null;
            boca: [number, number] | null;
        }[];
    }[];
    produto: {
        nome: string;
        inteiro: string | null;
        detalhes: {
            id: string;
            texto: string;
            ponto: [number, number];
        }[];
        efeito: "brasas" | "brilhos" | "farinha" | "nenhuma" | "neve" | "poeira" | "respingos" | "vapor";
        camadas: {
            id: string;
            arquivo: string;
            nome: string;
            beneficio: string;
            numero: string;
            preco: string;
            largura: number;
            recorte: {
                topo: number;
                base: number;
                esq: number;
                dir: number;
            };
        }[];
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
    }[];
};
/** Diz se a mudança altera alguma coisa neste vídeo. O painel não mostra opção que não muda nada, como "3 personagens" em história com dois. */
export declare function mudaAlgo(r: Receita, m: Parameters<typeof trocarEstilo>[1], antes?: string): boolean;
