// Prepara o instalador para a imagem. O GitHub recusa arquivo acima de 100 MB, então ele vai em partes.
// Dividir: node ferramentas/instalador.mjs dividir <arquivo.exe> <versão>      Juntar (usado no Dockerfile): node ferramentas/instalador.mjs juntar <pasta de saída>
import { createHash } from 'node:crypto'; import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
const [, , acao, a, versao] = process.argv, P = 'instalador', TAM = 45_000_000, sha = (b) => createHash('sha512').update(b).digest('hex'), partes = () => readdirSync(P).filter((x) => /^parte-\d\d$/.test(x)).sort();
if (acao === 'dividir') {
  if (!a || !/^\d+\.\d+\.\d+$/.test(versao ?? '')) { console.error('Uso: dividir <arquivo.exe> <versão>'); process.exit(1); }
  const b = readFileSync(a); mkdirSync(P, { recursive: true }); for (const x of partes()) rmSync(join(P, x));
  for (let i = 0; i * TAM < b.length; i++) writeFileSync(join(P, `parte-${String(i).padStart(2, '0')}`), b.subarray(i * TAM, (i + 1) * TAM));
  const j = { versao, arquivo: `Beemotion-${versao}-instalador.exe`, tamanho: b.length, sha512: sha(b) }; writeFileSync(join(P, 'instalador.json'), JSON.stringify(j, null, 2) + '\n'); console.log(j, partes().length, 'partes');
} else if (acao === 'juntar') {
  mkdirSync(a, { recursive: true });
  if (!existsSync(join(P, 'instalador.json'))) console.warn('Sem instalador: o site sobe, e o download fica indisponível.');
  else { const j = JSON.parse(readFileSync(join(P, 'instalador.json'), 'utf8')), b = Buffer.concat(partes().map((x) => readFileSync(join(P, x))));
    if (b.length !== j.tamanho || sha(b) !== j.sha512) { console.error('O instalador não confere com instalador.json. Imagem recusada.'); process.exit(1); }
    writeFileSync(join(a, j.arquivo), b); copyFileSync(join(P, 'instalador.json'), join(a, 'instalador.json')); console.log('Instalador conferido:', j.arquivo); }
} else { console.error('Use dividir ou juntar.'); process.exit(1); }
