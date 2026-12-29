// Textos das páginas de conta e compra. Para outro idioma, copie este arquivo.
import { venda } from './pt';
export const conta = {
  passos: ['Sua conta', 'Pagamento', 'Download'], entrar: 'Entrar', sair: 'Sair', aguarde: 'Aguarde…', carregando: 'Carregando…',
  campo: { nome: 'Nome', email: 'E-mail', senha: 'Senha', nova: 'Nova senha', regra: 'Pelo menos 8 caracteres.', mostrar: 'Mostrar', ocultar: 'Ocultar' }, google: 'Continuar com o Google',
  painel: { titulo: 'O que você leva', itens: venda.preco.itens, contas: venda.preco.contas, usa: venda.preco.usa },
  criar: { aba: 'Criar conta | Beemotion', descricao: 'Crie sua conta para comprar o Beemotion.', titulo: 'Primeiro, a sua conta.', texto: 'É com ela que você compra e entra no aplicativo.', botao: 'Continuar para o pagamento', ja: 'Já tem conta?',
    confirme: 'Confirme seu e-mail.', enviado: 'Enviamos um link para {email}. Abra o link neste navegador e você segue para o pagamento.', reenviar: 'Enviar de novo', reenviado: 'Enviamos outro link.' },
  entre: { aba: 'Entrar | Beemotion', descricao: 'Entre na sua conta do Beemotion.', titulo: 'Bom te ver de novo.', texto: 'Use o mesmo e-mail e senha do aplicativo.', botao: 'Entrar', esqueci: 'Esqueci a senha', nao: 'Ainda não tem o Beemotion?', criar: 'Criar conta' },
  senha: { aba: 'Recuperar senha | Beemotion', descricao: 'Crie outra senha para a sua conta do Beemotion.', titulo: 'Esqueceu a senha?', texto: 'Escreva o e-mail da sua conta. Mandamos um link para você criar outra.', botao: 'Enviar link', voltar: 'Voltar para entrar',
    enviado: 'Se existe uma conta com este e-mail, o link chega em instantes. Confira também a caixa de spam.', tituloNova: 'Crie outra senha.', textoNova: 'Ela vale para o site e para o aplicativo.', botaoNova: 'Salvar senha' },
  compra: { aba: 'Pagamento | Beemotion', descricao: 'Confira a sua compra e vá para o pagamento.', titulo: 'Confira e finalize.', cobranca: 'Pagamento único, sem mensalidade', total: 'Total', conta: 'Sua conta', doc: 'CPF ou CNPJ', docAjuda: 'Vai para o meio de pagamento. Não guardamos este número.', botao: 'Ir para o pagamento', onde: 'Os dados do pagamento são digitados na página da Stripe, não aqui.',
    cancelada: 'O pagamento não foi concluído. Quando quiser, é só tentar de novo.', fechado: 'As vendas ainda não estão abertas.', ja: 'Você já tem o Beemotion.', verConta: 'Ver minha conta' },
  obrigado: { aba: 'Download | Beemotion', descricao: 'Baixe o Beemotion.', esperando: 'Confirmando seu pagamento…', esperandoTexto: 'Costuma levar alguns segundos. Pode deixar esta página aberta.', demorou: 'O pagamento ainda não foi confirmado.', demorouTexto: 'Assim que a confirmação chegar, seu acesso é liberado sozinho. Você não precisa pagar de novo.', verificar: 'Verificar de novo',
    titulo: 'Seu estúdio está liberado.', baixar: 'Baixar para Windows', celular: 'Você não está em um computador com Windows. Abra o site do Beemotion no computador, entre na sua conta e baixe por lá.',
    passos: [['Baixe o aplicativo', 'É o instalador para Windows.'], ['Instale e abra', 'Abra o arquivo que você baixou.'], ['Entre com a sua conta', 'Use {email} e a senha que você criou.']], conta: 'Ver minha conta' },
  minha: { aba: 'Minha conta | Beemotion', descricao: 'Sua compra, seu computador e o download do Beemotion.', titulo: 'Minha conta', compra: 'Sua compra', computador: 'Computador', app: 'Aplicativo', sem: 'Você ainda não tem o Beemotion.', comprar: 'Comprar o Beemotion', deNovo: 'Comprar de novo', semVencimento: 'Sem vencimento' },
  semInstalador: 'O instalador ainda não está disponível. Tente de novo mais tarde.', semServidor: 'Não conseguimos falar com o servidor. Confira a internet e tente de novo.', falhou: 'Não deu certo. Tente de novo.', tentar: 'Tentar de novo', linkVencido: 'O link venceu ou já foi usado. Peça outro.',
  previa: 'Prévia: nenhuma conta é criada e nada é cobrado.',
};
