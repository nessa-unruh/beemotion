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
Os testes precisam da variável `CHROMIUM` com o caminho do navegador.

## Antes de publicar
`npm run publicar` recusa enquanto faltar: domínio, responsável com CPF ou CNPJ, endereço, contato, vídeos gerados no aplicativo, imagens automáticas testadas, instalador, pagamento e revisão jurídica. Marque o que for provado em `comprovado`, no `config.ts`.
Na revisão, "Mostrar pendências", no fim da página, mostra o que falta em cada bloco.
