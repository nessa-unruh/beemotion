// Junta tudo em dist/sistema (servidor, ferramenta, painel, motor) e dist/modelo (o que vai para a pasta da pessoa).
// uso: node scripts/compilar.mjs [--produto=/mnt/project-files/produto]
import fs from 'node:fs'; import path from 'node:path'; import { build } from 'esbuild'; import { pathToFileURL } from 'node:url';
const R = path.resolve(import.meta.dirname, '..'), P = process.argv.find((x) => x.startsWith('--produto='))?.slice(10) ?? path.resolve(R, '..'), D = path.join(R, 'dist'), { version } = JSON.parse(fs.readFileSync(path.join(R, 'package.json')));
for (const d of ['sistema', 'modelo']) fs.rmSync(path.join(D, d), { recursive: true, force: true }); fs.mkdirSync(path.join(D, 'sistema/motor'), { recursive: true });
const requerer = { js: "import { createRequire as __criar } from 'node:module'; const require = __criar(import.meta.url);" }; // yazl e yauzl são CommonJS
const comum = { bundle: true, platform: 'node', format: 'esm', target: 'node22', define: { __VERSAO__: JSON.stringify(version) }, legalComments: 'eof', logLevel: 'warning' };
await build({ ...comum, banner: requerer, entryPoints: [path.join(R, 'ferramentas/beemotion.mjs')], outfile: path.join(D, 'sistema/beemotion.mjs') });
await build({ ...comum, banner: requerer, entryPoints: [path.join(R, 'servidor/servidor.mjs')], outfile: path.join(D, 'sistema/servidor.mjs') });
await build({ ...comum, platform: 'browser', target: 'chrome120', minify: true, external: ['/medir.js'], entryPoints: ['medidor', 'medir'].map((n) => path.join(R, `navegador/${n}.mjs`)), outdir: path.join(D, 'sistema') });
const nuc = path.join(P, 'motor/dist/nucleo.js'); if (!fs.existsSync(nuc)) throw Error('Falta ' + nuc); fs.copyFileSync(nuc, path.join(D, 'sistema/motor/nucleo.js'));
const pain = path.join(P, 'painel/dist'), temPainel = fs.existsSync(path.join(pain, 'index.html')); fs.cpSync(temPainel ? pain : path.join(R, 'painel-provisorio'), path.join(D, 'sistema/painel'), { recursive: true }); if (!temPainel) console.warn('AVISO: painel definitivo ausente; usando o provisório.');
fs.cpSync(path.join(R, 'estudio'), path.join(D, 'modelo'), { recursive: true });
const n = await import(pathToFileURL(nuc)), rec = path.join(D, 'modelo/.claude/skills/estudio/receita.md');
const tab = (a, b, l) => `| ${a} | ${b} |\n|---|---|\n${l.map(([x, y]) => `| \`${x}\` | ${y} |`).join('\n')}\n`;
fs.writeFileSync(rec, fs.readFileSync(rec, 'utf8').replace('<!-- MODELOS -->', tab('Modelo', 'Composição', n.MODELOS_DE_CENA.map((m) => [m.id, m.descricao]))).replace('<!-- VALORES -->', tab('Opção', 'Valores', Object.entries(n.OPCOES).map(([k, v]) => [k, v.map((x) => `\`${x}\``).join(', ')])) + '\n' + tab('Limite', 'De e até', Object.entries(n.LIMITES).map(([k, v]) => [k, v.join(' a ')]))));
fs.writeFileSync(path.join(D, 'sistema/versao.json'), JSON.stringify({ versao: version, painel: temPainel ? 'definitivo' : 'provisorio' }));
console.log(`Compilado ${version} em ${D}`);
