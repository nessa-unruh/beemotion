# Back-end do Beemotion

Contas, licença de um computador, troca, planos, pagamento, créditos, versões e administração. Contrato: `API.md`. Contas externas e publicação: `CONTAS-A-CRIAR.md`.

## Rodar

Precisa de Node 22.18 ou mais novo. Copie a pasta para o disco local (não rode na pasta de rede).

```
npm ci
npm run local     # http://127.0.0.1:8787, tudo simulado
npm run teste     # 27 testes
```

`BANCO_TESTE=postgres://...` roda os testes em um PostgreSQL de verdade, em bancos temporários.

## Pastas

| Pasta | Conteúdo |
|---|---|
| `supabase/migrations/` | Tabelas e regras de acesso |
| `supabase/functions/api/` | A API. Roda no Node e no Supabase Edge Functions |
| `site/` | Conta do cliente (`conta.html`) e administração (`admin.html`) |
| `local/` | Servidor local, com login e pagamento simulados |
| `ferramentas/` | Criar chaves, assinar versões e gerar `administracao.html` |
| `administracao.html` | A administração em um arquivo só, para abrir com dois cliques enquanto não há site. Refaça com `bash ferramentas/pagina-unica.sh administracao.html` |

## Situação em 26/12/2026

**Testado**

- 27 testes automáticos, com PGlite; 23 deles também com PostgreSQL 16. Cobrem compra, ativação, segundo computador, limite de trocas, ativações simultâneas, peça trocada, pasta copiada, renovação, cancelamento, reembolso, créditos e acesso de cada pessoa só aos próprios dados.
- O servidor de login do Supabase (código aberto, compilado aqui) com a API no Deno: cadastro, confirmação por e-mail, recuperação de senha, duas etapas, ativação e troca.
- **Projeto BeeMotion no Supabase** (`vsglmmeyieagueovksvj`), publicado em 26/12: login, ativação, renovação, troca para outro computador, bloqueio do antigo e recusa da administração a quem não é admin. A conta de teste foi inserida pelo banco, já confirmada, e apagada depois.
- As duas páginas no Chrome, em computador; a da conta também em largura de celular.

**Ainda não testado**

- No projeto real: cadastro pelo site com e-mail de confirmação (depende da Resend), avisos em tempo real e entrada na administração com duas etapas.
- Stripe de verdade. O tradutor foi testado com objetos no formato da documentação.
- Login completo com Google, envio pela Resend e download pelo GitHub.
- No aplicativo: falta de internet, relógio alterado e leitura dos sinais do Windows.

**Falta fazer**

- Conferir se o cartão do plano em real foi emitido no Brasil. Hoje a barreira é o CPF ou CNPJ.
- Geração por créditos: a base está pronta, sem fornecedor nem preço.
- Exclusão da conta pela própria pessoa e política de privacidade (LGPD).
- Páginas da conta em inglês.

**Regras que são proposta e podem mudar na administração:** 3 dias de uso com pagamento pendente, 7 dias para exportar depois do fim do acesso e 10 minutos de tolerância sem internet. A confirmação na tela antes de trocar de computador também é proposta: evita gastar uma das 2 trocas sem querer.

## Publicação no Supabase

- Função `api`, com `verify_jwt` desligado: a própria API confere o login. Endereço: `https://vsglmmeyieagueovksvj.supabase.co/functions/v1/api`.
- `SEGREDO_SERVIDOR` e `LICENCA_CHAVE_PRIVADA` são criados na primeira execução e ficam cifrados no cofre (Vault) do projeto. Apagar o primeiro obriga todos a ativar de novo; apagar o segundo troca a chave pública em `/v1/chaves`. Uma variável com o mesmo nome em Edge Functions > Secrets tem prioridade.
- `PAGAMENTO` está `desligado` e `SITE_URL` é um endereço que não existe. Ao publicar o site, defina `SITE_URL` e `ORIGENS_PERMITIDAS` em Secrets (deixe `null` na lista só enquanto usar `administracao.html`).
- Para ligar a Stripe, `index.ts` precisa voltar a importar `provedor-stripe.ts`.

## Decisões técnicas

- **Pix Automático:** segundo a Stripe, a cobrança mensal ocorre 3 dias após o vencimento e pode levar até 7. O estado da assinatura vem sempre da Stripe. É esperado que ela siga ativa nesse intervalo, mas isso precisa ser conferido no modo de teste.
- **Um computador por licença** é garantido por índice único no banco, não só pelo código.
- **Sem segredo no aplicativo:** ele leva só o endereço da API e duas chaves públicas.
- As versões das bibliotecas são fixas e têm mais de um dia de publicadas.

## Administração — etapa 1 (29/12/2026)

Nova navegação lateral responsiva, resumo operacional e Analytics com cadastros por dia (7, 30, 90 dias). A Biblioteca tem tela própria, sem integração nem ações de gestão nesta versão. As rotas anteriores de clientes, planos, versões, configurações, lista de espera e registro permanecem. A interface não inventa dados de visitas, origem ou conversão: esses indicadores aguardam a integração de tráfego e eventos da página de vendas.

Para testar: `npm ci`, `npm run local`, abra `http://127.0.0.1:8787/site/admin.html` com a conta administrativa local indicada no terminal. Para publicar os novos cadastros no painel real, atualizar a Edge Function da API no Supabase e disponibilizar o HTML; nenhuma mudança no banco real é necessária para a consulta de cadastros.
