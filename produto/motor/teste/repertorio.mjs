// Dez cenas (cerca de 30 s) em cada estilo, sem repetir combinação de movimento e composição. Uso: node teste/repertorio.mjs
import fs from 'fs'; import * as M from '../dist/nucleo.js';
const R = JSON.parse(fs.readFileSync(new URL('./roteiros.json', import.meta.url))); let ruim = 0;
for (const e of M.ESTILOS) { const t = Object.values(R).find((x) => x.estilo === e.id) ?? R.templo, b = t.roteiro.cenas, cenas = Array.from({ length: 10 }, (_, i) => { const { atores, junto, estilo, ...c } = b[i % b.length]; return { ...c, id: 'c' + (i + 1), cenario: c.cenario ? 'x' : null }; });
  const r = M.montarReceita({ pedido: { titulo: 'x', tema: '', estilo: e.id, desenho: e.desenhoPadrao, paleta: M.PALETAS[0], fontes: e.fontes, voz: { modo: 'elevenlabs' } }, roteiro: { ...t.roteiro, cenas } }), a = M.conferirDirecao(r); ruim += a.length; console.log(e.id, r.cenas.reduce((s, c) => s + c.duracao, 0).toFixed(0) + ' s', a.map((x) => x.problema).join(' ') || 'sem repetição'); }
process.exit(ruim ? 1 : 0);
