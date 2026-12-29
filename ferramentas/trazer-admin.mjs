// Copia a página de administração, que é feita na pasta do back-end, para o site, em /admin.
// Uso: node ferramentas/trazer-admin.mjs <pasta do backend>
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
const de = join(process.argv[2], 'site'), para = 'public/admin'; mkdirSync(para, { recursive: true });
let h = readFileSync(join(de, 'admin.html'), 'utf8'); if (!h.includes('noindex')) throw new Error('admin.html sem noindex');
h = h.replace(/(href|src)="(?!https?:|\/|#)([^"]+)"/g, '$1="/admin/$2"'); writeFileSync('public/admin.html', h);
const api = /BEEMOTION_API = '([^']+)'/.exec(readFileSync(join(de, 'configuracao.js'), 'utf8'))[1]; if (/localhost|127\.0\.0\.1/.test(api)) throw new Error('configuracao.js aponta para o ambiente local');
for (const f of ['admin.js', 'comum.js', 'configuracao.js', 'estilo.css', 'outfit-latin-wght-normal.woff2', 'OFL-Outfit.txt']) copyFileSync(join(de, f), join(para, f));
console.log('Administração copiada. API:', api);
