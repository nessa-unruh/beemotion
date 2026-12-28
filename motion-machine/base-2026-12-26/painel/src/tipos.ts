// Arquivos da pasta do vídeo, conforme produto/CONTRATOS.md, seção 2. A receita e os controles vêm do motor.
import type { Item, Receita } from '@motor';

export type Estilo = 'poster-editorial' | 'tipografia-animada' | 'colagem-grafica';
/** Um dos desenhos do motor (motor/src/estilos/desenhos.ts) ou 'texto-formas'. */
export type Desenho = string;
export type Paleta = { papel: string; tinta: string; destaque: string };
export type EstiloTexto = 'palavra' | 'bloco' | 'gigante' | 'legenda';
export type Quem = { id: string; nome: string; voz?: string };
export type ModoVoz = 'elevenlabs' | 'gravacao' | 'sem';

export type Pedido = {
  versao: 1; id: string; titulo: string; tema: string; roteiroProprio?: string;
  objetivo: 'vender' | 'ensinar' | 'divulgar' | 'contar'; estilo: Estilo; desenho: Desenho; opcoes?: Record<string, string>; opcoesDesenho?: Record<string, string>;
  paleta: Paleta; fontes: string; fonteArquivo?: string; estiloTexto?: EstiloTexto; formato: string; duracaoMedia: number;
  imagens: 'automatico' | 'manual'; voz: { modo: ModoVoz; quem: Quem[] };
  marca: { arroba?: string; chamada?: string; logo?: string }; referencias?: { id: string; nome: string; uso: 'estilo' | 'conteudo' }[]; criadoEm: string;
};
export type CenaRoteiro = {
  id: string; fala: string; quem: string; linha: string; destaque: string; etiqueta?: string;
  imagem: string | null; movimento: string; duracaoPrevista?: number;
};
export type Roteiro = { versao: 1; revisao: number; titulo: string; cenas: CenaRoteiro[] };
export type Aprovacao = { versaoRoteiro: number; aprovado: boolean; em: string };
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

export type PastaVideo = {
  pedido?: Pedido; roteiro?: Roteiro; aprovacao?: Aprovacao; imagensJson?: Imagens; video?: Receita; ajustes?: Ajustes;
  notas?: Notas; status?: Andamento; revisao?: Revisao; imagens: string[]; vozes: Record<string, Voz>; saidas: string[]; fontes?: string[];
};
export type Ficha = { nome: string; descricao?: string; paleta?: Paleta; cortes?: number; duracaoMedia?: number; bpm?: number; estilo?: string; miniatura?: string };
export type Referencia = { id: string; nome: string; tipo: 'video' | 'imagem'; arquivo: string; criadoEm?: string; ficha: Ficha | null };
export type ResumoVideo = { id: string; titulo: string; etapa: string; alteradoEm: string };
export type Estado = { versao: string; pasta: string; node?: string; chaveVoz: boolean; claude?: { visto?: string }; conexoes?: Record<'pasta' | 'claude' | 'chrome' | 'chatgpt' | 'voz', 'ok' | 'falta' | 'nao-verificado'> };
export type VozConta = { id: string; nome: string; idioma?: string; sotaque?: string; genero?: string; idade?: string; estilo?: string; categoria?: string; amostra?: string };
