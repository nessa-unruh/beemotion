// Textos em português. Motivos de cada bloco: ESTUDO-COPY.md. Para outro idioma, copie este arquivo.
import { config as c, falta, type Pendencia } from '../config';
const d = (...x: Pendencia[]) => x;

export const comum = {
  idioma: 'pt-BR', pular: 'Pular para o conteúdo',
  video: { ouvir: 'Ouvir', silenciar: 'Tirar o som', pausar: 'Pausar vídeos', tocar: 'Tocar vídeos', ver: 'Ver', anterior: 'Vídeo anterior', proximo: 'Próximo vídeo' },
  form: {
    email: 'E-mail', paga: 'Você já assina o Claude?', pagaOps: [['sim', 'Sim'], ['nao', 'Não']],
    pc: 'Qual computador você usa?', pcOps: [['windows', 'Windows'], ['mac', 'Mac'], ['so-celular', 'Só celular ou tablet']],
    aceite: 'Quero receber e-mails sobre o lançamento do Beemotion. Posso sair da lista quando quiser.', enviar: 'Entrar na lista', enviando: 'Enviando…',
    uso: 'Usamos seus dados só para avisar sobre o lançamento e entender quem se interessa pelo produto.', politica: 'Política de privacidade',
    ok: 'Pronto. Você está na lista. Vamos escrever para {email} quando houver novidade.', erro: 'Não conseguimos salvar seu e-mail. Confira o endereço e tente de novo.',
    faltaEmail: 'Escreva um e-mail válido, como nome@exemplo.com.', faltaEscolha: 'Escolha uma opção.', faltaAceite: 'Marque esta opção para entrar na lista.',
    desligado: 'O cadastro ainda não está ligado. Nada foi enviado.',
  },
  rodape: 'Beemotion é um produto independente. Claude, ChatGPT e ElevenLabs são marcas de seus titulares, sem vínculo com o Beemotion.',
  privacidade: 'Privacidade', entrar: 'Entrar',
};

const abertura = {
  titulo: ['Peça um vídeo para a IA.', 'Desta vez, vai ficar bom.'],
  texto: 'O Beemotion é um estúdio de animação que trabalha com o seu Claude. Você dá a ideia e escolhe o estilo. Ele escreve o roteiro, gera as imagens no seu ChatGPT e anima tudo.',
};

export const lista = {
  aba: 'Beemotion | Vídeos animados com o seu Claude', descricao: 'Um estúdio de animação que trabalha com o seu Claude. Entre na lista e saiba quando abrir.', abertura,
  botao: 'Quero ser avisado', titulo: 'Seja avisado quando o Beemotion abrir', texto: 'O Beemotion roda no Windows. Se você está no celular, deixe seu e-mail e abra o aviso no computador.',
};

export const venda = {
  aba: 'Beemotion | Vídeos animados com o seu Claude',
  descricao: `Dê a ideia, escolha o estilo e aprove o roteiro. O seu Claude faz o vídeo animado, com o treinamento do Beemotion. ${c.preco}, pagamento único.`,
  menu: [['#estilos', 'Vídeos'], ['#como', 'Como funciona'], ['#preco', 'Preço'], ['#perguntas', 'Perguntas'], ['entrar.html', 'Entrar']],
  botao: 'Quero fazer meu vídeo', botaoComprar: 'Comprar o Beemotion', forma: 'pagamento único',
  abertura: { ...abertura, deps: d('exemplos', 'video', 'imagens') },
  duelo: { deps: d('exemplos'), pedido: 'Faz um vídeo da minha hamburgueria', titulo: 'Um pedido simples traz um vídeo ruim.',
    texto: ['A IA pega um texto, faz piscar em cima de um desenho parado e avisa que está pronto. Você pede para melhorar e volta outro vídeo ruim.', 'O problema nunca foi a sua ideia. Faltava alguém ensinar a IA a animar.'],
    ruim: 'Pedido simples', bom: 'Beemotion', arraste: 'Arraste para comparar o pedido simples com o Beemotion',
    falso: ['Bem-vindo à nossa Hamburgueria!', 'Os melhores ingredientes!', 'Venha nos visitar!'] },
  historia: { titulo: 'Aconteceu comigo.', texto: ['Eu fiz um pedido simples para a IA e recebi vídeo ruim.', 'Então fui treinar. Ensinei o que segura alguém na tela, como um personagem reage, quanto tempo uma frase precisa para ser lida. Deu muito trabalho até os vídeos saírem bons.', 'Todo esse treinamento está no motor do Beemotion.'],
    fecho: 'Você começa de onde eu cheguei.', assina: 'Criadora do Beemotion' },
  anatomia: { deps: d('exemplos'), titulo: 'Sete segundos. Uma história inteira.', texto: 'É isto que um pedido simples não traz, e que o motor do Beemotion já leva para o seu vídeo.', passos: [
    ['Prende', 'A primeira fala já é uma provocação.'], ['Cria tensão', 'O personagem tem opinião, e ela é péssima.'], ['Vira', 'Uma mordida muda tudo.'], ['Reage', 'O corpo inteiro responde, não só o texto.'], ['Fecha', 'O final paga a piada do começo.']] },
  como: { deps: d('video', 'imagens'), titulo: 'Você decide. O Claude faz.', passos: [
    { titulo: 'Conte a ideia e escolha o estilo', texto: 'Tudo em uma tela, em português. O pedido sai pronto, com o treinamento dentro. É copiar e colar no seu Claude.' },
    { titulo: 'Aprove o roteiro', texto: 'Você lê a história antes de ela virar vídeo. Gostou, aprova. Não gostou, diz o que mudar.' },
    { titulo: 'O Claude gera as imagens no seu ChatGPT', texto: 'Automático. Ele usa o seu ChatGPT para criar personagens e cenários e traz cada imagem para o vídeo.' },
    { titulo: 'Assista, ajuste e poste', texto: 'Mude textos, cores, tempos e sons na tela. Quer outra cena? Peça no Beemotion. O vídeo sai em MP4.' }],
    tela: { ideia: 'Sua ideia', exemplo: 'Um senhor esnobe prova hambúrguer pela primeira vez', estilo: 'Estilo', roteiro: [['1', 'Ele olha para o hambúrguer com nojo.', '“Hambúrguer? Que coisa vulgar!”'], ['2', 'Dá uma mordida e perde a pose.', 'Sem fala'], ['3', 'Aparece de coroa e manto.', '“Virei rei!”']], aprovar: 'Aprovar roteiro', mudar: 'Pedir mudança', gerando: 'Gerando no seu ChatGPT', imagens: ['Esnobe', 'Mordida', 'Euforia', 'Rei'], frase: 'Texto na cena', valor: 'VIREI REI!', cor: 'Cor', baixar: 'Baixar MP4' } },
  estilos: { deps: d('exemplos'), titulo: 'Qual é a cara do seu vídeo?', texto: 'Clique em um vídeo para ouvir.', voltar: 'Ver estilos anteriores', avancar: 'Ver mais estilos' },
  dores: { titulo: 'Três frases que você não vai mais dizer.', itens: [
    { arte: 'derreteu', fala: 'Já tentei com o Claude e ficou horrível.', texto: 'Faltava o treinamento. Com o Beemotion, ele vai junto no pedido. E o Claude testa a cena mais difícil antes de fazer o resto.' },
    { arte: 'no', fala: 'Tentei e achei difícil demais.', texto: 'Aqui você não escreve código nem abre programa de edição. Escolhe na tela, copia, cola e aprova.' },
    { arte: 'cadeira', fala: 'Nem tentei. Achei que não ia conseguir.', texto: 'Você não precisa saber desenhar nem animar. Precisa ter uma ideia e saber dizer se gostou.' }] },
  preco: { deps: d('pagamento', 'juridico', 'windows'), titulo: 'Pague uma vez. Crie motions sem limite.', contas: 'O Beemotion não limita as gerações. Você usa as suas contas do Claude, do ChatGPT e, se quiser, do ElevenLabs, com os limites e os planos de cada uma.', itens: [
      'Motor treinado para fazer vídeo animado', 'Vários estilos de animação para escolher', 'Roteiro com começo que prende e final que surpreende', 'Imagens geradas automaticamente no seu ChatGPT', 'Ajuste de textos, cores, tempos e sons', 'Vídeos em MP4, prontos para postar'],
    usa: 'Para computador com Windows.', celular: 'Está no celular? Compre por aqui e instale no computador.' },
  perguntasTitulo: 'O que falta para você começar?',
  perguntas: [
    { p: 'Já me decepcionei com vídeo de IA. O que muda aqui?', r: 'O pedido. Em vez de uma frase solta, o Claude recebe o treinamento do Beemotion: como abrir, onde virar, como o personagem reage, o que testar antes de entregar. E você aprova o roteiro antes de qualquer imagem existir.', deps: d('video') },
    { p: 'O que eu preciso ter?', r: 'Um computador com Windows, uma assinatura do Claude e o ChatGPT, que pode ser a conta gratuita. Para narração com voz de IA, dá para ligar o ElevenLabs. É opcional.', deps: d('windows') },
    { p: 'Tem mensalidade?', r: `Não. Você paga ${c.preco} uma vez, e o Beemotion não faz cobrança mensal.`, deps: d('pagamento') },
    { p: 'Sem limite mesmo?', r: 'No Beemotion, sim: crie quantos motions quiser. Cada criação usa as suas contas do Claude, do ChatGPT e, se tiver narração, do ElevenLabs. Esses serviços têm limites e preços próprios. Se um deles chegar ao limite, é só continuar quando ele liberar.', deps: d('video') },
    { p: 'Preciso gerar as imagens uma por uma?', r: 'Não. O Claude gera no seu ChatGPT, pelo navegador Chrome, e coloca cada imagem no lugar. Se preferir escolher você mesmo, também pode enviar as suas.', deps: d('imagens') },
    { p: 'Serve para o meu negócio?', r: 'Serve para vender um produto, explicar um serviço ou contar uma história. Você conta o que quer mostrar e escolhe o estilo que combina com a sua marca.', deps: [] },
    { p: 'E se eu não gostar de alguma coisa?', r: 'Texto, cor, tempo e som você muda na tela. Personagem, câmera ou cena, você pede no Beemotion com as suas palavras, e o vídeo volta corrigido.', deps: d('video') },
    { p: 'Quanto tempo leva?', r: 'Depende da duração e da quantidade de imagens. O Claude trabalha sozinho depois que você aprova o roteiro, então você pode fazer outra coisa enquanto isso.', deps: d('video') },
    { p: 'Funciona no Mac ou no celular?', r: 'Por enquanto, só no Windows. O vídeo pronto você posta de onde quiser.', deps: [] },
  ],
  fim: { titulo: 'Qual vai ser o seu primeiro vídeo?' },
};
