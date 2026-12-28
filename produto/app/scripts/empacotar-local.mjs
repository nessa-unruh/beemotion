// Pacote para Windows sem instalação e sem login: pasta com o Node portátil dentro.
// uso: node scripts/empacotar-local.mjs   (depois de compilar.mjs)
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { execFileSync } from 'node:child_process';
const NODE = 'v26.15.1', R = path.resolve(import.meta.dirname, '..'), D = path.join(R, 'dist'), C = path.join(R, '.cache', NODE), S = path.join(D, 'Beemotion'), { version } = JSON.parse(fs.readFileSync(path.join(R, 'package.json')));
fs.mkdirSync(C, { recursive: true }); const nome = `node-${NODE}-win-x64`, zip = path.join(C, nome + '.zip'), base = `https://nodejs.org/dist/${NODE}/`, baixar = (u, a) => execFileSync('curl', ['-fsSL', '-o', a, u]);
if (!fs.existsSync(zip)) baixar(base + nome + '.zip', zip); baixar(base + 'SHASUMS256.txt', path.join(C, 'somas.txt'));
const certo = fs.readFileSync(path.join(C, 'somas.txt'), 'utf8').split('\n').find((l) => l.endsWith(`  ${nome}.zip`))?.slice(0, 64), real = createHash('sha256').update(fs.readFileSync(zip)).digest('hex'); if (!certo || certo !== real) throw Error('O Node baixado não confere com a soma publicada.');
fs.rmSync(S, { recursive: true, force: true }); fs.cpSync(path.join(D, 'modelo'), S, { recursive: true }); fs.cpSync(path.join(D, 'sistema'), path.join(S, 'sistema'), { recursive: true }); fs.mkdirSync(path.join(S, 'sistema/node'));
for (const f of ['node.exe', 'LICENSE']) execFileSync('unzip', ['-oqj', zip, `${nome}/${f}`, '-d', path.join(S, 'sistema/node')]);
const saida = path.join(D, `Beemotion-${version}-local-windows.zip`); fs.rmSync(saida, { force: true }); execFileSync('zip', ['-qr9', saida, 'Beemotion'], { cwd: D });
console.log(saida, (fs.statSync(saida).size / 1e6).toFixed(1) + ' MB');
