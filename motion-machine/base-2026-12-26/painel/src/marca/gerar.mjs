// Gera marca.css e simbolo/{icone,simbolo}.svg a partir de marca.json e confere o contraste. Uso: node gerar.mjs [A|B|C]
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
const aqui = (f) => new URL(f, import.meta.url);
const m = JSON.parse(readFileSync(aqui('marca.json'), 'utf8'));
const k = process.argv[2] ?? m.ativo, c = m.caminhos[k];
if (!c) { console.error(`Caminho "${k}" não existe em marca.json`); process.exit(1); }
const s = c.modo, cores = { ...c.cores, sucesso: m.comum[`sucesso-${s}`], erro: m.comum[`erro-${s}`], info: m.comum[`info-${s}`], palco: m.comum.palco };

const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const cr = (a, b) => { const [x, y] = [lum(cores[a]), lum(cores[b])].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const superficies = ['fundo', 'painel', 'sulco', 'elevado'];
const pares = [
  ...['texto', 'fraco', 'sucesso', 'erro', 'info'].flatMap((t) => superficies.map((f) => [t, f, 4.5])),
  ['acao-txt', 'acao', 4.5], ['acao-txt', 'acao-sobre', 4.5], ['marca-txt', 'marca', 4.5], ['texto', 'trilha-cena', 4.5],
  ...superficies.flatMap((f) => [['borda', f, 3], ['acao', f, 3]]),
];
const ruins = pares.filter(([a, b, min]) => cr(a, b) < min);
for (const [a, b, min] of ruins) console.error(`REPROVADO ${a} sobre ${b}: ${cr(a, b).toFixed(2)}, mínimo ${min}`);
if (ruins.length) process.exit(1);

const v = (o, p = '') => Object.entries(o).map(([n, x]) => `  --${p}${n}: ${x};`).join('\n');
const face = (sub, faixa) => `@font-face {
  font-family: '${c.fonte}'; font-style: normal; font-weight: ${{ outfit: '100 900', 'familjen-grotesk': '400 700', unbounded: '200 900' }[c.arquivoFonte]}; font-display: swap;
  src: url('./fontes/${c.arquivoFonte}-${sub}-wght-normal.woff2') format('woff2');
  unicode-range: ${faixa};
}`;
writeFileSync(aqui('marca.css'), `/* GERADO por gerar.mjs a partir de marca.json. Não editar à mão.
   ${m.nome}, caminho ${k}: ${c.titulo}. ${m.situacao} */
${face('latin', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD')}
${face('latin-ext', 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF')}
:root {
  color-scheme: ${s === 'escuro' ? 'dark' : 'light'};
${v(cores)}
  --fonte: '${c.fonte}', 'Segoe UI', Arial, sans-serif;
  --t-1: 13px; --t-2: ${c.tamanho ?? 14}px; --t-3: 16px; --t-4: 20px; --t-5: 28px; --t-6: 40px;
  --e-1: 4px; --e-2: 8px; --e-3: 12px; --e-4: 16px; --e-5: 24px; --e-6: 40px;
${v(Object.fromEntries(Object.entries(c.raio).map(([n, x]) => [n, `${x}px`])), 'raio-')}
  --alvo: 36px; /* altura de controle no computador; vira 44px no toque */
  --sombra: 0 12px 32px rgb(0 0 0 / ${s === 'escuro' ? '.5' : '.18'});
  --rapido: 120ms; --medio: 240ms; --curva: cubic-bezier(.2, .9, .2, 1);
}
@media (pointer: coarse), (max-width: 860px) { :root { --alvo: 44px; } }
@media (prefers-reduced-motion: reduce) { :root { --rapido: 0ms; --medio: 0ms; } }
`);
for (const f of ['icone', 'simbolo']) copyFileSync(aqui(`simbolo/${k}-${f}.svg`), aqui(`simbolo/${f}.svg`));
const min = pares.map(([a, b, l]) => [cr(a, b) / l, a, b, cr(a, b)]).sort((a, b) => a[0] - b[0])[0];
console.log(`marca.css: caminho ${k}. ${pares.length} pares de contraste aprovados. Mais justo: ${min[1]} sobre ${min[2]}, ${min[3].toFixed(2)}:1`);
