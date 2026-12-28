# Base do Motion Machine

Cópia do painel e do motor do Beemotion em 26/12/2026, antes de a tela inicial passar a mostrar o caminho do Claude. Serve de ponto de partida para o Motion Machine. Não editar aqui: copiar para uma pasta nova.

- `painel/`: código-fonte, `dist/` e `vendor/motor`. Para instalar: `npm install`, depois `npm run build`.
- `motor/`: código-fonte, testes e `dist/`. Para compilar: `npm install`, depois `node compilar.mjs`.
- `link/index.html`: a página que está no link próprio. Gerada com `node demo/montar.mjs <saida.html>`, dentro de `painel/`.
