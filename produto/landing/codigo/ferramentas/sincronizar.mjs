// Copia a marca da pasta da identidade visual. Rode de novo quando ela mudar.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
const P = process.env.PROJETO ?? '/mnt/project-files', marca = `${P}/marca/beemotion/interface`;
rmSync('src/marca', { recursive: true, force: true }); mkdirSync('src/marca/simbolo', { recursive: true });
for (const f of ['marca.css', 'componentes.css', 'marca.json', 'fontes', 'simbolo/simbolo.svg']) cpSync(`${marca}/${f}`, `src/marca/${f}`, { recursive: true });
cpSync(`${marca}/simbolo/icone.svg`, 'public/icone.svg');
console.log('Marca copiada.');
