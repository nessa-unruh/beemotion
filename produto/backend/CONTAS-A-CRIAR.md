# Contas a criar para ligar o Beemotion

26/12/2026. Os preços e regras foram lidos nas páginas oficiais em 25 e 26/12/2026.

**Nunca cole senha ou chave na conversa.** Cada chave vai direto no painel do Supabase, no lugar indicado no fim.

## Ordem

Comece pelas duas primeiras hoje: são as que têm conferência de terceiros e podem segurar o prazo de quarta-feira.

### 1. Stripe (pagamento)

1. Abra https://dashboard.stripe.com/register e escolha Brasil.
2. Preencha os dados. A Stripe aceita pessoa física, com CPF, ou empresa, com CNPJ. O nome precisa ser igual ao do CPF ou CNPJ e **não muda depois da verificação**.
3. Tenha em mãos: documento com foto, selfie segurando o documento, comprovante de endereço e conta bancária brasileira no mesmo CPF ou CNPJ.
4. Em Configurações > Meios de pagamento, ligue **Cartão** e **Pix**. O Pix passa por análise.
5. Não crie os preços ainda. Isso depende do valor que você definir.

A Stripe não informa prazo de aprovação. O modo de teste funciona antes dela.

Tarifas da página brasileira: cartão nacional 3,99% + R$ 0,39; Pix 1,19%; contestação R$ 55,00. Em uma mensalidade de R$ 25, o cartão custa cerca de R$ 1,39. A página não mostra a tarifa do Pix Automático nem a do módulo de assinaturas: confirme no painel ou com o suporte.

### 2. Domínio beemotion.studio

Registre em seu nome ou no da empresa. Site, e-mail e login do Google dependem dele.

### 3. Supabase (banco e contas)

1. Abra https://supabase.com/dashboard e crie a conta e um projeto chamado `beemotion`.
2. Região: **South America (São Paulo)**.
3. Guarde a senha do banco em um gerenciador de senhas.

O plano grátis serve para montar e testar, mas pausa após uma semana sem uso e não tem cópia de segurança automática. Antes de vender, passe para o Pro: US$ 25 por mês, com cópia diária.

### 4. Resend (e-mails de confirmação e aviso)

1. Abra https://resend.com/signup e adicione o domínio beemotion.studio.
2. Copie os registros DNS que ele mostrar para onde o domínio foi registrado.

É obrigatório: o e-mail padrão do Supabase só entrega para pessoas da sua equipe e limita a 2 por hora. O grátis da Resend permite 3.000 por mês, até 100 por dia.

### 5. Google Cloud (botão "Entrar com Google")

1. Abra https://console.cloud.google.com e crie o projeto `Beemotion`.
2. Em Google Auth Platform, preencha a marca e escolha público externo.
3. Crie um cliente do tipo **Aplicativo da Web**. O endereço de retorno é o que o Supabase mostra em Authentication > Providers > Google.

Pode ficar para depois: o login por e-mail e senha funciona sem isso. A verificação da marca pelo Google pode levar alguns dias úteis.

### 6. GitHub (código e instaladores)

Crie a conta em https://github.com/signup e um repositório **privado** chamado `beemotion`.

## O que só você pode decidir

- O preço exato, dentro de R$ 20 a R$ 30 e US$ 20 a US$ 30, e se será assinatura ou pagamento único.
- CPF ou CNPJ na Stripe. Converse com seu contador antes, porque o nome não muda depois.

## Para quem for ligar tudo (Claude ou programador)

**Já feito em 26/12/2026** no projeto BeeMotion (`vsglmmeyieagueovksvj`, região us-east-1): tabelas e função `api`, sem pagamento. As duas chaves secretas foram criadas no cofre do projeto, então os passos 1 a 4 não precisam ser repetidos. `VERSAO_CHAVE_PUBLICA` ainda falta (sai de `npm run chaves`), e os outros itens da tabela entram em Secrets quando cada serviço for ligado.

1. Em uma cópia local desta pasta: `npm ci` e `npm run chaves`. O comando cria `segredos-servidor.env` e `chave-publicacao.json` e mostra as chaves **públicas**, que vão no aplicativo. Guarde os dois arquivos em um gerenciador de senhas. Perder a chave de licença obriga a publicar outra versão do aplicativo.
2. `npx supabase login`, `npx supabase link --project-ref <projeto>`, `npx supabase db push`.
3. Em Edge Functions > Secrets, cole o conteúdo de `segredos-servidor.env` e os itens abaixo.

| Nome | Valor |
|---|---|
| `PAGAMENTO` | `desligado` até a Stripe estar pronta; depois, `stripe` |
| `SITE_URL` | `https://beemotion.studio` |
| `ORIGENS_PERMITIDAS` | `https://beemotion.studio,https://www.beemotion.studio` |
| `CHAVE_PUBLICA_SUPABASE` | A chave **publishable** do projeto |
| `LOGIN_GOOGLE` | `1` quando o Google estiver ligado |
| `TEMPO_REAL` | `1` |
| `SUPORTE_URL` | Página ou `mailto:` do suporte |
| `STRIPE_CHAVE`, `STRIPE_SEGREDO_AVISO` | Da Stripe. Primeiro as do modo de teste |
| `STRIPE_PIX` | `1` depois que a Stripe aprovar o Pix |
| `RESEND_CHAVE`, `EMAIL_DE` | Da Resend; remetente como `Beemotion <conta@beemotion.studio>` |
| `GITHUB_REPO`, `GITHUB_CHAVE` | `dono/beemotion` e um token restrito a esse repositório, só com leitura de conteúdo |

4. `npx supabase functions deploy api`.
5. Authentication, no Supabase:
   - confirmar que as chaves de assinatura são **assimétricas** (ES256). A API recusa a chave antiga HS256;
   - exigir confirmação de e-mail e senha de pelo menos 8 caracteres;
   - ligar o SMTP da Resend e subir o limite, que começa em 30 e-mails por hora;
   - Site URL: `https://beemotion.studio/conta.html`. Endereços de retorno: o mesmo, `https://beemotion.studio/admin.html` e `http://127.0.0.1:47821/retorno`, `:47822/retorno` e `:47823/retorno`.
6. Stripe: criar o endereço de aviso `https://<projeto>.supabase.co/functions/v1/api/v1/pagamentos/aviso` com os eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `customer.subscription.paused`, `customer.subscription.resumed`, `invoice.paid`, `charge.refunded` e `charge.dispute.created`.
7. Publicar `site/` junto da landing page, com o endereço da API em `configuracao.js`.
8. Criar a conta da Vanessa em `conta.html` e, no SQL Editor: `insert into interno.administradores select id, 'dono' from public.perfis where email = '<e-mail>';`. Em `admin.html`, ela registra o aplicativo autenticador no primeiro acesso.
9. No modo de teste da Stripe, repetir: compra com cartão e com Pix, renovação, falha, cancelamento e reembolso.
