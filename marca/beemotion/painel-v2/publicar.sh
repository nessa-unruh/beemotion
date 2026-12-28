#!/bin/sh
# Gera publicar/ com três arquivos (index.html, app.js, app.css), sem as imagens usadas só pelo estúdio.
cp src/dados.ts /tmp/dados.bak
sed -i "1s#glob('./a/\*.{webp,mp4,m4a}'#glob(['./a/*.{webp,mp4}','!./a/{relogio,rolo,trigo,forno,pao,croissant}*','!./a/{colagem-papel,poster-editorial,tipografia-animada}.mp4']#" src/dados.ts
npx vite build -c vite.publicar.js; cp /tmp/dados.bak src/dados.ts
