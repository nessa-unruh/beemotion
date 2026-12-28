// A boca segue a fala sem tremer: abre só dentro das palavras e segura cada estado por pelo menos 0,1 s.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const s = fs.readFileSync(path.resolve(import.meta.dirname, '../../motor2/src/cenas/biblioteca.js'), 'utf8'), de = s.indexOf('const FALAS'), ate = s.indexOf('/** Quanto a boca');
const falaLimpa = new Function(`${s.slice(de, ate)}; return falaLimpa;`)();
test('boca não treme e fica fechada depois da fala', () => {
  const env = Float32Array.from({ length: 180 }, (_, i) => (i < 60 ? (i % 4 < 2 ? 0.9 : 0.1) : i < 120 ? 0 : 0.8)), f = falaLimpa({ env, taxa: 60, palavras: [{ de: 0, ate: 0.95 }] });
  let trechos = [], n = 1; for (let i = 1; i < f.abre.length; i++) { if (f.abre[i] === f.abre[i - 1]) n++; else { trechos.push(n); n = 1; } }
  assert.ok(trechos.length && trechos.slice(1).every((x) => x >= 3)); assert.ok(f.abre.slice(3, 25).some(Boolean)); assert.equal(f.abre.slice(32).some(Boolean), false);
});
