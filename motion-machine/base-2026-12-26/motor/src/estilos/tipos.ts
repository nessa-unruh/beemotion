// Um estilo de animação é um arquivo desta pasta. Painel, motor e Claude leem o mesmo arquivo.
// Estilo ainda não construído é só dado (.json, pronto: false). Estilo pronto é .ts, porque traz as regras que mudam o vídeo.
import type { Cena, Item, Receita } from '../nucleo/receita';

/** O que a mudança exige. imediato: o motor muda na hora. novas-imagens: gera as imagens de novo. novo-roteiro: muda texto ou cenas. claude: pede mudança no motor. */
export type Efeito = 'imediato' | 'novas-imagens' | 'novo-roteiro' | 'claude';
export type Valor = { id: string; nome: string; /** só funciona em vídeo com imagem */ pedeImagem?: boolean };
export type Opcao = { id: string; rotulo: string; tipo: 'escolha' | 'cor'; valores: Valor[]; padrao: string; efeito: Efeito };
export type Opcoes = Record<string, string>;
export type FichaDoEstilo = { id: string; nome: string; como: string; bom: string; grupo: string; pronto: boolean; desenhoPadrao: string; desenhosRecomendados: string[]; opcoes: Opcao[] };

/** O que cada regra recebe: a cena que ela muda, a posição e as ferramentas. */
export type Contexto = {
  r: Receita; c: Cena; i: number; ultima: boolean; primeira: boolean; opcoes: Opcoes; desenho: string;
  /** letras do destaque, para escolher o espaço do texto */ letras: number;
  /** todas as imagens do vídeo, começando pela desta cena */ imagens: string[];
  sorte: (n: number) => number; /** hex a partir do nome da cor */ cor: (nome: string) => string; contraste: (a: string, b: string) => number;
  /** Cria um item do estilo. O id começa com "e-", o que permite refazer sem tocar nos itens da pessoa. */
  item: (grupo: string, d: Record<string, unknown> & { tipo: Item['tipo'] }) => void;
  limpar: (grupo: string) => void;
};
export type EstiloPronto = FichaDoEstilo & {
  pronto: true; fontes: string; trilha: Receita['audio']['musica'];
  /** Base da cena, antes das opções. */ base: (x: Contexto) => void;
  /** Uma regra por opção. Cada uma define por completo os campos que controla, para poder ser refeita sozinha. */
  regras: Record<string, (x: Contexto, valor: string) => void>;
  /** Roda depois da troca de desenho. */ aoDesenhar?: (x: Contexto) => void;
};
/** Atalho para escrever as opções: "id=Nome, id=Nome", com o padrão na frente. */
export const opcao = (id: string, rotulo: string, valores: string, extra: Partial<Opcao> & { pedeImagem?: string } = {}): Opcao => {
  const { pedeImagem, ...e } = extra, vs = valores.split(', ').map((v) => { const [a, b] = v.split('='); return { id: a, nome: b, ...(pedeImagem === a ? { pedeImagem: true } : {}) }; });
  return { id, rotulo, tipo: 'escolha', valores: vs, padrao: vs[0].id, efeito: 'imediato', ...e };
};
