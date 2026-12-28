// Tudo o que muda sem mexer na página. Campo null aparece marcado na revisão e impede a publicação.
export const REVISAO = process.env.MODO !== 'publicar';
export const config = {
  nome: 'Beemotion',
  fase: 'venda' as 'lista' | 'venda', // o que aparece em index.html
  dominio: null as string | null,     // ex.: 'https://beemotion.studio', depois do registro
  api: (process.env.PUBLIC_API ?? null) as string | null, // endereço do back-end, sem barra no fim
  responsavel: null as string | null, // nome e CPF ou CNPJ
  endereco: null as string | null,    // endereço físico; o Decreto 7.962/2013, art. 2º, pede no site
  contato: null as string | null,     // e-mail
  preco: 'R$ 27,90',                  // por mês. Definido pela Vanessa em 28/12/2026
  linkAssinar: 'conta.html' as string | null, // página da conta, de produto/backend/site/
  // O que já pode ir ao ar. Bloco de venda só entra na versão pública quando todas as pendências dele estiverem aqui.
  comprovado: [] as Pendencia[],
};
export const pendencias = {
  exemplos: 'trocar os vídeos provisórios de public/exemplos/ por vídeos gerados no aplicativo',
  video: 'um vídeo feito do começo ao fim no aplicativo instalado e aprovado pela Vanessa',
  imagens: 'geração automática das imagens no ChatGPT, testada no aplicativo instalado',
  windows: 'definir a versão mínima do Windows, com o instalador testado',
  pagamento: 'pagamento, renovação, cancelamento e troca de computador testados',
  juridico: 'revisão de advogado',
} as const;
export type Pendencia = keyof typeof pendencias;
export const falta = (txt: string) => `[${txt}]`;
export const liberado = (deps: readonly Pendencia[]) => deps.every((d) => config.comprovado.includes(d));
