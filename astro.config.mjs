import { defineConfig } from 'astro/config'; import { readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
// Troca os endereços absolutos por relativos: a página funciona em qualquer domínio ou subpasta, sem recompilar.
const relativos = { name: 'enderecos-relativos', hooks: { 'astro:build:done': ({ dir }) => {
  const raiz = fileURLToPath(dir), trocar = (f, fn) => writeFileSync(f, fn(readFileSync(f, 'utf8')));
  for (const f of readdirSync(raiz)) if (f.endsWith('.html')) trocar(raiz + f, (t) => t.replaceAll('"/arquivos/', '"./arquivos/'));
  for (const f of readdirSync(raiz + 'arquivos')) {
    if (f.endsWith('.css')) trocar(`${raiz}arquivos/${f}`, (t) => t.replaceAll('/arquivos/', './'));
    if (f.endsWith('.js')) trocar(`${raiz}arquivos/${f}`, (t) => t.replace(/(["'`])\/arquivos\//g, '$1./arquivos/').replace(/return(["'`])\/\1\+(\w+)/g, 'return new URL("../"+$2,import.meta.url).href'));
  }
} } };
export default defineConfig({
  outDir: process.env.SAIDA ?? 'dist', build: { format: 'file', assets: 'arquivos', inlineStylesheets: 'never' }, devToolbar: { enabled: false }, integrations: [relativos],
  vite: { define: { __DEMO__: JSON.stringify(process.env.MODO !== 'publicar') }, build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 900 } },
});
