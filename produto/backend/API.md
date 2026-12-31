# Beemotion: contrato da API

Versão do contrato: **1** · 26/12/2026 · Fonte: seções 7, 16.2 e 19 da especificação.

Quem usa: aplicativo Windows (`produto/app/`), site e landing page (`produto/landing/`) e área de administração.

## 1. Endereços e regras gerais

| Ambiente | Base da API | Contas (Supabase Auth) |
|---|---|---|
| Local | `http://127.0.0.1:8787` | `http://127.0.0.1:8787/auth/v1` (simulador) |
| Produção | `https://<projeto>.supabase.co/functions/v1/api` | `https://<projeto>.supabase.co/auth/v1` |

- O aplicativo guarda **só a base da API**. O resto vem de `GET /v1/config`.
- Corpo e resposta em JSON, com `Content-Type: application/json`. Datas em ISO 8601, UTC.
- `Authorization: Bearer <access_token>` identifica a pessoa. `X-Licenca: <licenca>` prova a licença do computador.
- Códigos de estado e de erro são estáveis. Campos novos podem aparecer: ignore os que não conhecer.

**Erro**, sempre neste formato:

```json
{ "erro": { "codigo": "limite_de_trocas", "mensagem": "Texto pronto para mostrar.", "detalhes": {} } }
```

| HTTP | `codigo` | O que o aplicativo faz |
|---|---|---|
| 401 | `nao_autenticado` | Renova o access token. Se falhar, volta ao login |
| 401 | `computador_diferente` | Apaga sessão, chave e licença locais e volta ao login |
| 401 | `licenca_invalida` | Chama `/v1/licenca/renovar` e tenta uma vez de novo |
| 403 | `sem_licenca` | Mostra a mensagem e o botão `detalhes.acao` |
| 403 | `computador_substituido` | Salva o trabalho, bloqueia e volta ao login |
| 403 | `limite_de_trocas` | Mostra `detalhes.proxima_troca_em` |
| 403 | `licenca_sem_permissao` | Mostra a situação da licença |
| 409 | `troca_necessaria` | Pede confirmação e reenvia com `confirmar_troca: true` |
| 409 | `desafio_invalido` | Pede novo desafio e tenta de novo |
| 422 | `dados_invalidos` | Erro de programação ou de preenchimento; `detalhes.campos` |
| 426 | `versao_antiga` | Força a atualização; `detalhes.versao_minima` |
| 429 | `muitas_tentativas` | Espera `Retry-After` segundos |
| 409 | `ja_tem_licenca`, `sem_assinatura`, `sem_computador` | Só no site: mostra a mensagem |
| 402 | `creditos_insuficientes` | Reservado para a geração; `detalhes.necessario` e `saldo` |
| 404 | `nao_encontrado` | Plano, versão ou endereço inexistente |
| 503 | `indisponivel` | Trata como falta de internet |

**Rodar o servidor local** (Node 22.18 ou mais novo; não precisa de Docker nem de conta externa): copie `produto/backend/` para o disco local, rode `npm ci` e `npm run local`. Contas prontas: `cliente@teste.local` (com licença), `semlicenca@teste.local` e `admin@teste.local`, todas com a senha `beemotion-local`.

Para testar as telas de situação, compre um plano simulado e chame `POST /simulado/situacao` com `{ "email", "situacao" }`. Valores: `atrasar`, `vencer`, `cancelar`, `reativar` ou `reembolsar`. Só existe no ambiente local.

**CORS:** no aplicativo, chame a API pelo processo principal, não pela tela. Em produção, só os endereços do site são aceitos de dentro de uma página.

## 2. Configuração pública

`GET /v1/config`, sem login.

```json
{
  "api": 1,
  "agora": "2026-12-26T15:00:00.000Z",
  "auth": { "url": "http://127.0.0.1:8787/auth/v1", "chave_publica": "publica-local", "google": true },
  "supabase_url": "http://127.0.0.1:8787",
  "tempo_real": false,
  "app": { "versao_minima": "0.1.0", "renovar_a_cada_s": 300, "tolerancia_sem_internet_s": 600 },
  "links": { "conta": "...", "comprar": "...", "suporte": "..." }
}
```

## 3. Login

As senhas vão direto ao Supabase Auth; nossa API nunca as recebe. Toda chamada leva o cabeçalho `apikey: <auth.chave_publica>`. Pode usar `@supabase/supabase-js` com `supabase_url` e `chave_publica`, ou REST:

| Ação | Chamada |
|---|---|
| Entrar | `POST {auth.url}/token?grant_type=password` `{ "email", "password" }` |
| Renovar | `POST {auth.url}/token?grant_type=refresh_token` `{ "refresh_token" }` |
| Criar conta | `POST {auth.url}/signup` `{ "email", "password", "data": { "nome": "..." } }` |
| Esqueci a senha | `POST {auth.url}/recover` `{ "email" }` |
| Sair | `POST {auth.url}/logout?scope=local` com `Authorization` |

Resposta de entrar e renovar: `{ "access_token", "refresh_token", "expires_in", "token_type", "user": { "id", "email" } }`. O refresh token muda a cada renovação: grave sempre o último.

**Google**, no navegador do computador, com PKCE:

1. O aplicativo abre um servidor em `127.0.0.1`, em uma das portas **47821, 47822 ou 47823**, e cria `code_verifier`.
2. Abre no navegador `{auth.url}/authorize?provider=google&redirect_to=http://127.0.0.1:47821/retorno&code_challenge=<S256>&code_challenge_method=s256`.
3. Recebe `GET /retorno?code=...` e fecha o servidor.
4. `POST {auth.url}/token?grant_type=pkce` `{ "auth_code", "code_verifier" }`. A resposta é a mesma do login.

Se o retorno trouxer `error` e `error_description`, mostre a falha. No ambiente local, o Google é simulado e entra com uma conta fixa de teste.

## 4. Computador e licença

### 4.1 Identidade do computador

Na primeira ativação, o aplicativo cria um par **Ed25519**. A chave privada fica protegida pelo Windows (DPAPI; no Electron, `safeStorage`) e nunca sai do computador.

`sinais`: 2 ou 3 sinais do aparelho, **já em SHA-256 hexadecimal minúsculo** de `beemotion:<nome>:<valor>`. Nunca envie número de série original. O servidor mistura de novo com um segredo antes de gravar.

Nomes aceitos: `maquina` (MachineGuid do registro), `placa` (UUID do sistema, na BIOS) e `disco` (número de série do disco do sistema). Outro nome dá 422. Envie os três sempre que o Windows informar. Omita valores vazios ou genéricos, como `00000000-...`, `FFFFFFFF-...`, `To be filled by O.E.M.` e `Default string`, porque se repetem em aparelhos diferentes. O servidor aceita como o mesmo computador quando pelo menos **2** sinais coincidem e são a maioria dos comparáveis. Assim, a troca de uma peça ou a reinstalação do Windows não bloqueia quem pagou.

### 4.2 Desafio e assinatura

`POST /v1/licenca/desafio`, com login. Resposta: `{ "desafio": "...", "expira_em": "..." }`. Vale 15 minutos.

`assinatura` é a assinatura Ed25519, em base64url sem `=`, dos bytes UTF-8 de:

```
beemotion-v1\n<ação>\n<desafio>\n<user.id>
```

`<ação>` é `ativar` ou `renovar`. `\n` é uma quebra de linha.

### 4.3 Ativar: depois de todo login

`POST /v1/computador/ativar`, com login.

```json
{
  "chave_publica": "<32 bytes da chave Ed25519 em base64url>",
  "sinais": { "maquina": "<sha256>", "placa": "<sha256>", "disco": "<sha256>" },
  "nome": "PC da sala",
  "sistema": "Windows 11 26H2",
  "versao_app": "0.1.0",
  "desafio": "...", "assinatura": "...",
  "confirmar_troca": false
}
```

**200:** veja 4.5. **409 `troca_necessaria`:**

```json
{ "erro": { "codigo": "troca_necessaria", "mensagem": "...", "detalhes": {
  "computador_atual": "PC da sala", "ativo_desde": "...", "trocas_restantes": 2 } } }
```

A troca só acontece com `confirmar_troca: true`. O computador antigo perde o acesso na mesma hora. São 2 trocas por mês do calendário, no fuso de São Paulo. Liberar o computador no site não zera a conta: ativar depois em **outro** computador conta como troca; voltar ao mesmo não conta.

### 4.4 Renovar: a cada `renovar_a_cada_s` e ao abrir

`POST /v1/licenca/renovar`, com login: `{ "chave_publica", "sinais", "versao_app", "desafio", "assinatura" }`. Use o `proximo_desafio` da resposta anterior e só peça outro se ele expirou.

### 4.5 Resposta de ativar e renovar

```json
{
  "licenca": "<JWT EdDSA>",
  "proximo_desafio": "...",
  "agora": "...",
  "situacao": {
    "estado": "ativa",
    "bloqueada": false,
    "permissoes": { "abrir": true, "criar_editar": true, "exportar": true },
    "valida_ate": "2027-01-26T00:00:00.000Z",
    "exportar_ate": null,
    "cancelamento_agendado": false,
    "mensagem": "Licença ativa.",
    "acao": null
  },
  "plano": { "codigo": "beemotion-mensal-br", "nome": "Beemotion mensal" },
  "computador": { "id": "uuid", "nome": "PC da sala", "ativo_desde": "..." },
  "trocas": { "limite": 2, "usadas": 0, "restantes": 2, "renova_em": "..." },
  "creditos": { "saldo": 0, "reservado": 0 }
}
```

`computador` vem `null` quando `permissoes.abrir` é `false`: nesse caso nenhum computador é ativado. `plano` pode ser `null` em licença de cortesia.

`acao` é `null` ou `{ "rotulo": "Regularizar pagamento", "url": "..." }`.

| `estado` | abrir | criar_editar | exportar |
|---|---|---|---|
| `ativa` | sim | sim | sim |
| `pagamento_pendente`, dentro da carência | sim | sim | sim |
| `pagamento_pendente`, depois da carência | sim | não | até `exportar_ate` |
| `vencida` | sim | não | até `exportar_ate` |
| `cancelada` | sim | não | até `exportar_ate` |
| `reembolsada` | não | não | não |
| qualquer um com `bloqueada: true` | não | não | não |

Cancelar a renovação não muda o estado: a licença continua `ativa` até `valida_ate`, com `cancelamento_agendado: true`.

**A licença (JWT EdDSA)** vale 15 minutos. Dados: `iss` = `beemotion`, `aud` = `beemotion-app`, `sub` (pessoa), `lic`, `pc` (computador), `chave` (SHA-256 da chave pública, base64url), `estado`, `permissoes`, `desafio`, `iat`, `exp`.

O aplicativo confere: assinatura, com a chave pública **embutida nele**; `iss` e `aud`; `chave` igual à deste computador; e `desafio` igual ao que acabou de enviar. Isso impede o uso de resposta antiga ou de servidor falso. Só confie em `permissoes` de dentro do JWT.

**Relógio:** não use a hora do Windows para validar. Conte o prazo (`exp - iat`) com relógio monotônico (`performance.now()`) a partir do recebimento. Ao abrir, exija sempre uma renovação nova.

**Sem internet:** salve o trabalho, avise e tente de novo por `tolerancia_sem_internet_s`. Depois, bloqueie até renovar.

Chaves públicas: `GET /v1/chaves`, em JWKS. Serve ao desenvolvimento e à compilação; na versão publicada, a chave vai embutida.

### 4.6 Bloqueio só na etapa 9

O servidor já responde de forma estrita. Quem liga o bloqueio é o aplicativo, por uma opção **de compilação** (sugestão: `BEEMOTION_EXIGIR_LICENCA`), desligada até a etapa 9. Não a leia da rede nem de arquivo editável.

### 4.7 Tempo real

Com `tempo_real: true`, assine pelo Supabase Realtime as mudanças em `licencas`, `computadores` e `carteiras`. As regras de acesso entregam só as linhas da própria pessoa. Ao receber qualquer aviso, chame `/v1/licenca/renovar`; não decida pelo conteúdo do aviso. Com `false`, vale só a renovação periódica.

## 5. Conta, no site

| Chamada | Função |
|---|---|
| `GET /v1/conta` | Perfil, `situacao`, plano, computador, trocas e créditos. `licenca` é `null` se não houver compra |
| `POST /v1/computador/liberar` | Libera o computador ativo |
| `GET /v1/planos?pais=BR` | Planos e pacotes à venda. `preco_centavos` e `moeda` |
| `POST /v1/compras` | `{ "plano": "codigo", "cpf_cnpj": "só para BRL" }`. Resposta: `{ "url" }`, para onde levar a pessoa |
| `POST /v1/assinatura/cancelar` | Cancela a renovação no fim do período |
| `POST /v1/assinatura/retomar` | Desfaz o cancelamento, antes do fim do período |
| `GET /v1/creditos/historico?antes=<id>` | Movimentações, 50 por página |

Depois do pagamento, a liberação vem do aviso do provedor, não da volta da pessoa ao site. A página de retorno consulta `GET /v1/conta` até mudar.

## 6. Atualizações

`GET /v1/versoes/atual?plataforma=win-x64&versao=0.1.0`, sem login:

```json
{ "atualizar": true, "obrigatoria": false, "versao": "0.2.0", "notas": "...",
  "tamanho": 123, "sha512": "<base64>", "assinatura": "<Ed25519 em base64url>", "publicada_em": "..." }
```

Sem atualização: `{ "atualizar": false, "obrigatoria": false }`.

`POST /v1/versoes/0.2.0/baixar` `{ "plataforma": "win-x64" }`, com login e licença que permita abrir. Resposta: `{ "url", "expira_em" }`. O link é temporário e não leva nenhuma chave do GitHub. O site usa a mesma chamada para o primeiro download.

`assinatura` cobre os bytes UTF-8 de `beemotion-versao-v1\n<plataforma>\n<versao>\n<sha512>`. O aplicativo confere a assinatura com a chave pública de **publicação**, embutida nele, e o SHA-512 do arquivo antes de instalar. Essa chave é diferente da chave de licença, e a parte privada não fica no servidor.

## 7. Recursos do servidor

Estilos novos e geração exigem login **e** `X-Licenca`. O servidor confere a assinatura e consulta o banco: licença de computador substituído deixa de valer na hora, mesmo dentro dos 15 minutos.

`GET /v1/licenca/conferir` com os dois cabeçalhos responde `{ "ok": true }` ou o erro. As rotas de geração por créditos ainda **não existem**: a base de reserva, desconto e devolução está pronta no servidor, mas o fornecedor e o preço não foram definidos.

## 8. Lista de espera

`POST /v1/lista-de-espera`, sem login.

```json
{ "email": "a@b.com", "consentimento": true, "versaoConsentimento": "2026-12-26",
  "pagaClaude": "sim", "computador": "windows", "idioma": "pt-BR", "site": "" }
```

`pagaClaude`: `sim`, `nao` ou `nao-sei`. `computador`: `windows`, `mac`, `outro` ou `so-celular`. `idioma`: `pt-BR` ou `en`. `site` é a isca contra robô.

**202** `{ "ok": true }` sempre que aceito, inclusive repetido ou com a isca preenchida. **422** para dado inválido. **429** com `Retry-After` acima do limite por IP. O CORS libera só os endereços do site configurados.

## 9. Administração

Prefixo `/v1/admin`, só para quem está na tabela `administradores` e, em produção, com verificação em duas etapas. Toda alteração exige `motivo` e fica registrada. Usado pela página `site/admin.html`.

### Analytics administrativo

`GET /v1/admin/analytics?dias=30` aceita 7, 30 ou 90 dias corridos, incluindo o dia atual, no fuso de Brasília (`America/Sao_Paulo`). Retorna `{ dias, fuso, cadastros, serie: [{ dia, cadastros }], trafego: null }`. Cadastros são contas criadas em `auth.users`, mesmo sem primeiro acesso à API; contas administrativas são excluídas. Dias sem cadastro retornam zero. Sujeito às mesmas permissões e autenticação em duas etapas das demais rotas administrativas. Tráfego é nulo até a conexão da coleta de visitas; não representa zero visitantes.
