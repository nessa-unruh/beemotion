// Arquivos da pasta do vídeo, conforme produto/CONTRATOS.md, seção 2. A receita e os controles vêm do motor.
import type { Item, Receita } from '@motor';

import type { Pedido as PedidoDoMotor } from '@motor';
export type Estilo = Receita['estilo']['animacao'];
/** Um dos desenhos do motor (motor/src/estilos/desenhos.ts) ou 'texto-formas'. */
export type Desenho = string;
export type Paleta = { papel: string; tinta: string; destaque: string };
export type EstiloTexto = 'palavra' | 'bloco' | 'gigante' | 'legenda';
export type Quem = { id: string; nome: string; voz?: string; vozNome?: string; porque?: string; /** a pessoa trocou a voz que o Claude indicou */ minha?: boolean };
export type ModoVoz = 'elevenlabs' | 'gravacao' | 'sem';

/** O que o vídeo divulga. Opcional: vídeo que só ensina ou conta não divulga nada. */
export type Promovido = { tipo: 'produto' | 'digital' | 'servico' | 'outro'; descricao: string; aparencia?: 'real' | 'desenhado' };
/** Imagem enviada só para este vídeo: a pessoa diz o que é e como usar. */
export type Papel = 'produto' | 'pessoa' | 'mascote' | 'logo' | 'ambiente' | 'estilo' | 'outro';
export type Anexo = { arquivo: string; nome: string; papel: Papel; nota: string };
export type RefEscolhida = { id: string; nome: string; uso: 'estilo' | 'conteudo'; nota?: string };

export type Pedido = {
  versao: 1; id: string; titulo: string; tema: string; roteiroProprio?: string;
  objetivo: 'vender' | 'ensinar' | 'divulgar' | 'contar'; estilo: Estilo; desenho: Desenho; opcoes?: Record<string, string>; opcoesDesenho?: Record<string, string>;
  paleta: Paleta; /** cores com o Claude: ele escreve em roteiro.json e a pessoa aprova */ paletaLivre?: boolean; /** cores a mais, além das três da paleta */ coresExtras?: string[]; fontesLivres?: boolean; fontes: string; fonteArquivo?: string; estiloTexto?: EstiloTexto; formato: string; duracaoMedia: number;
  imagens: 'automatico' | 'manual'; voz: { modo: ModoVoz; /** claude: elenco e vozes nascem com o roteiro, e a pessoa ouve e troca antes de aprovar */ escolha?: 'claude' | 'pessoa'; quem: Quem[] };
  /** combinação pronta com o produto da pessoa. Sem ela, o vídeo usa um estilo só */ combinacao?: PedidoDoMotor['combinacao'];
  marca: { arroba?: string; chamada?: string; logo?: string }; promovido?: Promovido; anexos?: Anexo[]; referencias?: RefEscolhida[]; criadoEm: string;
};
export type CenaRoteiro = {
  id: string; fala: string; quem: string; linha: string; destaque: string; etiqueta?: string;
  imagem: string | null; movimento: string; duracaoPrevista?: number;
  opcoes?: Record<string, string>; junto?: string[]; cenario?: string | null; atores?: { quem: string; acao?: string; pose?: string }[]; camada?: string; contato?: string;
};
export type Roteiro = { versao: 1; motor?: 'cenas'; revisao: number; titulo: string; cenas: CenaRoteiro[]; /** quem fala, com a voz indicada, quando a escolha ficou com o Claude */ elenco?: Quem[]; cores?: Paleta & Record<string, string>; fontes?: string;
  personagens?: { id: string; nome: string; descricao?: string; poses?: { id: string; descricao: string }[] }[]; produto?: { nome?: string; inteiro?: string; detalhes?: { id: string; texto: string; ponto: [number, number] }[]; efeito?: string; camadas: { id: string; nome: string; descricao?: string }[] } };
export type Aprovacao = { versaoRoteiro: number; aprovado: boolean; em: string };
/** Mudanças pedidas no roteiro. O comando `esperar`, ou `conferir`, entrega ao Claude. */
export type Mudancas = { versaoRoteiro: number; texto: string; em: string };
/** O Claude esperando a decisão do roteiro. Vem do servidor, não de arquivo. */
export type Espera = { estado: 'esperando' | 'entregue' | 'venceu' | 'caiu'; em: string; ate?: string };
export type Imagens = { versao: 1; itens: { cena: string; arquivo: string; prompt: string; refazer?: boolean }[] };
export type Palavra = { texto: string; de: number; ate: number };
export type Voz = { arquivo: string; duracao: number; texto: string; exato: boolean; palavras: Palavra[] };
export type Nota = { id: string; cena: string; t: number; x: number; y: number; alvo?: 'imagem' | 'texto'; texto: string; situacao: 'aberta' | 'resolvida' };
export type Notas = { versao: 1; notas: Nota[]; livre: string };
export type Andamento = { seq: number; etapa: string; rotulo: string; alvo?: string; estado: 'em_andamento' | 'concluida' | 'erro'; feito?: number; total?: number; em: string };
export type Revisao = { rodada: 1 | 2; itens: { cena: string; t: number; problema: string; correcao: string; situacao: 'corrigido' | 'pendente' }[] };
export type ItemOrdem = { id: string; copiaDe?: string; nova?: boolean };
export type MudancaItens = { novos: Item[]; removidos: string[] };
export type Ajustes = { versao: 1; valores: Record<string, unknown>; cenas?: ItemOrdem[]; conhecidas?: string[]; itens?: Record<string, MudancaItens> };

export type Defeito = { cena: string; t: number; tipo: string; gravidade: 'reprova' | 'detalhe'; visto: string };
/** Situação da aprovação do revisor para esta versão do desenho. Vem do servidor. Nula em vídeo que não passa por ele. */
export type Entrega = { estado: 'falta' | 'mudou' | 'reprovado' | 'pendencias' | 'aprovado'; rodadas: number; jaAprovado: boolean; separado?: boolean; em?: string; defeitos: Defeito[] };

export type PastaVideo = {
  entrega?: Entrega | null;
  pedido?: Pedido; roteiro?: Roteiro; aprovacao?: Aprovacao; mudancas?: Mudancas; espera?: Espera | null; imagensJson?: Imagens; video?: Receita; ajustes?: Ajustes;
  notas?: Notas; status?: Andamento; revisao?: Revisao; imagens: string[]; vozes: Record<string, Voz>; saidas: string[]; fontes?: string[];
};
export type Ficha = { nome: string; descricao?: string; paleta?: Paleta; cortes?: number; duracaoMedia?: number; bpm?: number; estilo?: string; miniatura?: string };
export type Referencia = { id: string; nome: string; tipo: 'video' | 'imagem'; arquivo: string; criadoEm?: string; situacao?: 'medindo' | 'medida' | 'pronta' | 'erro'; miniatura?: string | null; medidas?: { erro?: string } | null; ficha: Ficha | null };
export type ResumoVideo = { id: string; titulo: string; etapa: string; alteradoEm: string };
export type Estado = { versao: string; pasta: string; node?: string; chaveVoz: boolean; claude?: { visto?: string }; conexoes?: Record<'pasta' | 'claude' | 'chrome' | 'chatgpt' | 'voz', 'ok' | 'falta' | 'nao-verificado'> };
export type VozConta = { id: string; nome: string; idioma?: string; sotaque?: string; genero?: string; idade?: string; estilo?: string; categoria?: string; amostra?: string; /** a pessoa guardou em Minhas vozes */ salva?: boolean };
