# Página do Beemotion

- `codigo/`: código em Astro. `compilado/`: versão de revisão, pronta para abrir em um servidor.
- Textos: `codigo/src/conteudo/pt.ts`. Preço, domínio, responsável e contato: `codigo/src/config.ts`. Visual: `codigo/src/estilo/pagina.css`.

## Trocar os vídeos provisórios
São 22 vídeos, um por estilo ou combinação, na abertura e na galeria. A Vanessa pediu Cavana, Bondinho e os outros vídeos dela em 28/12/2026.
- De clientes, com autorização confirmada pela Vanessa em 28/12/2026, em trechos sem telefone nem endereço: `cavana`, `cavana-natal`, `bondinho`, `bondinho-camadas`, `classica` e `colagem` (Minha Matriz), `cinematografica` (Fênix), `vitrine` (Blair House), `software` (Orion Code).
- Amostras da Vanessa: `massinha`, `anos40`, `anos60`, `vintage`, `cafe`, `retro`, `bonequinhos`, `flat`, `vox`, `documentario`, `tipografia`, `poster`, `minimalista`.
- Fora: Cena 3D (depois do lançamento).
Para trocar um: `sh ferramentas/midia.sh novo.mp4 massinha 3.2` (arquivo, id, segundo da capa). Ids e nomes: `src/conteudo/exemplos.ts`.
O `anos40` também aparece quadro a quadro em "Sete segundos" e nos passos (`tira-*.webp`, `img-*.webp`). As três imagens `dor-*.webp` foram geradas no ChatGPT da Vanessa.

## Comandos
`npm ci`, `npm run build`, `npm run testar`, `npm run compartilhar` (imagem de compartilhamento), `npm run publicar`.
`node ferramentas/testar-compra.mjs <cópia local de produto/backend, com npm ci feito>` faz a compra inteira com pagamento simulado, da landing ao download.
Os testes precisam da variável `CHROMIUM` com o caminho do navegador.

## Conta e compra
Caminho: `criar-conta` > `compra` > página da Stripe > `obrigado` (download). Também: `entrar`, `recuperar-senha` e `conta`. Elas substituem `produto/backend/site/conta.html`.
- Textos: `src/conteudo/conta.ts`. Chamadas ao servidor: `src/scripts/sessao.ts`, conforme `produto/backend/API.md`.
- O preço da página `compra` vem do servidor. O da landing vem do `config.ts`. Os dois precisam ser iguais.
- Sem `PUBLIC_API`, a versão de revisão usa os dados de exemplo de `src/scripts/demo.ts`, que não entra na versão pública.
- Hospedagem: o cabeçalho `Content-Security-Policy` precisa liberar o endereço da API em `connect-src`.
- Falta: aceite dos termos em `criar-conta`, depois da revisão do advogado. A versão aceita vai no cadastro, em `data.termos`.

## Antes de publicar
`npm run publicar` recusa enquanto faltar: domínio, responsável e contato na página de privacidade, vídeos gerados no aplicativo, imagens automáticas testadas, instalador, pagamento e revisão jurídica. Marque o que for provado em `comprovado`, no `config.ts`.
O rodapé não leva nome, CPF ou CNPJ, endereço nem contato: decisão da Vanessa em 29/12/2026.
Na revisão, "Mostrar pendências", no fim da página, mostra o que falta em cada bloco.

## Easypanel e Docker

- `Dockerfile` compila a versão pública, junta o instalador e serve tudo com `servidor/servidor.mjs`, sem dependências, na porta 3000. Nenhuma chave é necessária. `/saude` responde se o site está no ar e qual versão do instalador está nele.
- No Easypanel: repositório `nessa-unruh/beemotion`, ramo `site`, caminho `/`, Dockerfile, porta 3000. O ramo `site` contém só esta pasta de código.
- O domínio `beemotion.pro` está em `src/config.ts` e em `SITE_URL`, no Dockerfile. `www` e `http` são redirecionados pelo servidor.
- Download: o back-end confere login e licença e assina um link de 30 minutos (JWT EdDSA, `aud` `beemotion-download`, `arq` com o nome do arquivo). O servidor confere o link com `GET /v1/chaves`.
- Trocar o instalador: ver `instalador/LEIA-ME.md`.
- Testar: compile com os dois `--build-arg` indicados em `ferramentas/testar-imagem.mjs` e rode `node ferramentas/testar-imagem.mjs <imagem> <pasta do back-end>`.
- `publicar.mjs` sem `--imagem` continua recusando enquanto houver item por comprovar. O Dockerfile usa `--imagem`: avisa desses itens e recusa só erro técnico.
- Administração: a página é feita em `produto/backend/site` e entra aqui com `node ferramentas/trazer-admin.mjs <pasta do back-end>`. Abre em `/admin`, com `noindex`, fora do sitemap e sem link no site. O acesso é conferido na API.
