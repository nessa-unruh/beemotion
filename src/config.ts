// Tudo o que muda sem mexer na página. Campo null aparece marcado na revisão e impede a publicação.
export const REVISAO = process.env.MODO !== 'publicar';
export const config = {
  nome: 'Beemotion',
  fase: 'venda' as 'lista' | 'venda', // o que aparece em index.html
  dominio: 'https://beemotion.pro' as string | null, // sem www; o www redireciona para cá
  api: (process.env.PUBLIC_API ?? null) as string | null, // endereço do back-end, sem barra no fim
  responsavel: null as string | null, // só na página de privacidade
  contato: 'contato@beemotion.pro' as string | null, // e-mail, só na página de privacidade
  preco: 'R$ 87,90',                  // pagamento único, sem limite de gerações. Definido pela Vanessa em 29/12/2026
  linkComprar: 'criar-conta.html' as string | null, // a conta vem antes do pagamento
  // O que já pode ir ao ar. Bloco de venda só entra na versão pública quando todas as pendências dele estiverem aqui.
  comprovado: [] as Pendencia[],
};
export const pendencias = {
  exemplos: 'trocar os vídeos provisórios de public/exemplos/ por vídeos gerados no aplicativo',
  video: 'um vídeo feito do começo ao fim no aplicativo instalado e aprovado pela Vanessa',
  imagens: 'geração automática das imagens no ChatGPT, testada no aplicativo instalado',
  windows: 'definir a versão mínima do Windows, com o instalador testado',
  pagamento: 'pagamento, reembolso e troca de computador testados',
  juridico: 'revisão de advogado',
} as const;
export type Pendencia = keyof typeof pendencias;
export const falta = (txt: string) => `[${txt}]`;
export const liberado = (deps: readonly Pendencia[]) => deps.every((d) => config.comprovado.includes(d));
