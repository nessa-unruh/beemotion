// Só na revisão, sem back-end: responde com dados de exemplo para as telas poderem ser vistas. Não entra na versão pública.
const espera = (ms = 500) => new Promise((ok) => setTimeout(ok, ms));
const daqui = (dias: number) => new Date(Date.now() + dias * 864e5).toISOString();
let consultas = 0, livre = false;
const pagina = location.pathname.split('/').pop();
const licenca = () => ({ situacao: { estado: 'ativa', bloqueada: false, permissoes: { abrir: true }, valida_ate: null, cancelamento_agendado: false, mensagem: 'Licença ativa.', acao: null }, plano: { nome: 'Beemotion' }, renovavel: false });
export const demo = {
  demo: true, google: false, aviso: '', recuperando: location.search.includes('nova'), entrou: () => !/^(criar-conta|entrar)/.test(pagina ?? ''),
  entrar: () => espera(), criar: async () => { await espera(); return true; }, reenviar: () => espera(), recuperar: () => espera(), trocarSenha: () => espera(), sair: () => espera(200),
  irAoGoogle: async (p: string) => { await espera(); location.href = p; },
  api: async (c: string) => {
    await espera(300);
    if (c === '/v1/conta') { const paga = pagina?.startsWith('conta') || (pagina?.startsWith('obrigado') && ++consultas > 1); return { perfil: { nome: 'Pessoa de exemplo', email: 'pessoa@exemplo.com' }, licenca: paga ? licenca() : null, computador: livre ? null : { nome: 'PC da sala', sistema: 'Windows 11', ativo_desde: daqui(-3) }, trocas: { limite: 2, usadas: 0, renova_em: daqui(20) }, creditos: { saldo: 0 } }; }
    if (c.startsWith('/v1/planos')) return { planos: [{ codigo: 'exemplo', nome: 'Beemotion', tipo: 'unico', intervalo: null, moeda: 'BRL', preco_centavos: 8790 }] };
    if (c === '/v1/compras') return { url: 'obrigado.html?compra=ok' };
    if (c.endsWith('/liberar')) livre = true;
    return { atualizar: false };
  },
};
