# Aplicativo do Beemotion para Windows

Servidor local, ferramenta usada pelo Claude, instruções do Claude Code, login e licença, e empacotamento. O contrato entre as partes está em `produto/CONTRATOS.md`; o do back-end, em `produto/backend/API.md`.

## Pacotes

| Pacote | O que é | Login |
|---|---|---|
| `Beemotion-<versão>-local-windows.zip` | Pasta com Node portátil. O painel abre no Chrome | Não |
| `Beemotion-<versão>-sem-login-instalador.exe` | Aplicativo com janela própria | Não |
| `Beemotion-<versão>-com-login-instalador.exe` | O mesmo aplicativo, com conta e licença. Depende do endereço do back-end publicado | Sim |

Nenhum está assinado. Sem certificado, o Windows pode mostrar o aviso do SmartScreen, e o Controle Inteligente de Aplicativos pode bloquear.

## Pastas

| Caminho | Função |
|---|---|
| `servidor/` | Servidor em `127.0.0.1`: sessão, `Host`, `Origin`, gravação atômica, eventos, voz e montagem |
| `ferramentas/beemotion.mjs` | Comandos do Claude e do atalho |
| `estudio/` | O que vai para a pasta da pessoa: `CLAUDE.md`, comando `/estudio`, agentes e permissões |
| `electron/` | Janela, login, licença e atualização |
| `scripts/` | Compilação e pacotes |
| `testes/` | Testes automáticos |

## Compilar

Copie para o disco local. Não rode em `/mnt/project-files`.

```
npm ci
node scripts/compilar.mjs --produto=/mnt/project-files/produto     junta servidor, painel e motor em dist/
node scripts/empacotar-local.mjs                                   zip sem instalação
node scripts/compilar-app.mjs --empacotar                          instalador sem login
node scripts/compilar-app.mjs --licenca --api=https://… --chaves=https://…/v1/chaves --empacotar
```

`BEEMOTION_EXIGIR_LICENCA`, citado na API, aqui é a opção de compilação `--licenca`. Ela não é lida da rede nem de arquivo.

## Testar

```
npm run teste                                    servidor, voz, ferramenta e licença
xvfb-run -a node testes/app-login.mjs            login, troca, queda de internet, licença vencida e computador substituído, na janela real
node testes/backend-real.mjs                     conta e licença contra o back-end local ligado
node testes/circuito.mjs <pasta do pacote>       do pedido à receita, com voz simulada
xvfb-run -a node testes/app-exportar.mjs …       exporta o MP4 dentro do aplicativo
```

## Decisões

**Electron, e não Tauri** [PROPOSTA].

- O MP4 é codificado pelo navegador embutido. O Electron leva sempre a mesma versão do Chromium. O Tauri usa o WebView2 do Windows, que muda de versão por conta própria.
- O servidor local já é em Node, que vem dentro do Electron. No Tauri, seria preciso levar o Node à parte ou reescrever em Rust.
- O instalador para Windows pôde ser gerado e o aplicativo pôde ser aberto neste ambiente.
- Custo: instalador de cerca de 100 MB. Um aplicativo Tauri costuma ser bem menor. O Tauri não foi compilado nem medido aqui.

**A chave do ElevenLabs fica fora da pasta do estúdio**, em `.beemotion/.env` na pasta do usuário. A especificação previa `.env` dentro da pasta. Mudou porque a pasta pode ser copiada ou sincronizada pelo OneDrive.

**Pasta padrão do aplicativo: `C:\Users\<nome>\Beemotion`.** Documentos e Área de Trabalho costumam ser do OneDrive, que disputa os arquivos durante a gravação. A pessoa pode mudar no menu Beemotion.

**Voz e aprovação.** O servidor recusa gerar voz se a revisão atual do roteiro não estiver aprovada no painel. O áudio pago é guardado antes de qualquer outro passo e reaproveitado se o texto voltar.

## Pendências antes de vender

- **Imagens automáticas no ChatGPT.** Os termos de uso da OpenAI, em vigor desde 01/01/2026, proíbem "Automatically or programmatically extract data or Output". O modo manual não tem esse problema.
- Certificado de assinatura do Windows.
- Reversão automática quando uma atualização falha: não existe. O instalador é conferido antes, mas não há volta para a versão anterior.
- Chave de publicação das atualizações. Sem ela, a procura por versão nova fica desligada.
- Licenças em `licencas.json`, a reler antes do lançamento.
