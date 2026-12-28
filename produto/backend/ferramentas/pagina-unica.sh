#!/usr/bin/env bash
# Junta a administração em um só arquivo, que abre com dois cliques enquanto não há site publicado.
# Uso: bash ferramentas/pagina-unica.sh saida.html
set -euo pipefail
cd "$(dirname "$0")/.."
js=$(mktemp)
npx --yes esbuild@0.25.0 site/admin.js --bundle --format=esm --charset=utf8 --outfile="$js" --allow-overwrite --log-level=warning
JS="$js" node -e '
const { readFileSync: ler, writeFileSync } = require("node:fs")
const texto = (a) => ler(a, "utf8").replaceAll("</script", "<\\/script")
const css = ler("site/estilo.css", "utf8").replace("outfit-latin-wght-normal.woff2", "data:font/woff2;base64," + ler("site/outfit-latin-wght-normal.woff2").toString("base64"))
let html = ler("site/admin.html", "utf8")
html = html.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
html = html.replace(/<script src="configuracao.js"><\/script><script type="module" src="admin.js"><\/script>/, () => `<script>${texto("site/configuracao.js")}</script><script type="module">${texto(process.env.JS)}</script>`)
if (/src="(admin|configuracao)\.js"|href="estilo/.test(html)) throw new Error("A página mudou: ajuste este script")
writeFileSync(process.argv[1], html)' "$1"
rm -f "$js"
