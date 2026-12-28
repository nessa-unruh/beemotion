// Som do vídeo de cenas: trilha, efeitos prontos, arquivos da pasta e voz, em -14 LUFS.
import { tempoCenas, type VideoCenas } from '../nucleo/cenas'; import type { Evento } from '../nucleo/tempo';
import { TAXA, efeitos, narracao, nivelar, novo, trilha, trilhaPropria, type Estereo } from '../motor/som';
export function gerarSomCenas(v: VideoCenas, sons: Record<string, Estereo> = {}) {
  const { itens, total } = tempoCenas(v), N = Math.ceil(total * TAXA), a = v.audio, propria = a.arquivo ? sons[a.arquivo] : undefined;
  const m = propria ? trilhaPropria(propria, a.arquivoInicio, N) : a.arquivo || a.musica === 'sem' ? novo(N) : trilha(a.musica as any, a.bpm, total, v.semente);
  const lista: Evento[] = []; for (const { cena, inicio } of itens) for (const s of cena.sons) if (s.tipo) lista.push({ t: inicio + s.em, tipo: s.tipo, forca: s.volume, dur: 0.45 } as unknown as Evento);
  const e = efeitos(v, N, lista);
  for (const { cena, inicio } of itens) for (const s of cena.sons) { const q = s.arquivo && sons[s.arquivo]; if (!q) continue; const o = Math.round((inicio + s.em) * TAXA), n = Math.min(q[0].length, N - o, s.ate != null ? Math.max(0, Math.round((s.ate - s.em) * TAXA)) : Infinity); let pico = 0; for (const c of q) for (let i = 0; i < c.length; i += 3) pico = Math.max(pico, Math.abs(c[i])); const g = (0.7 / (pico || 1)) * s.volume; for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) e[c][o + i] += q[c][i] * g * Math.min(1, (n - i) / 960); }
  const f = narracao(itens, a.voz, sons, N), r = novo(N); let k = 0, g = itens[0].cena.trilha;
  for (let i = 0; i < N; i++) { while (k < itens.length - 1 && i / TAXA >= itens[k + 1].inicio) k++; g += (itens[k].cena.trilha - g) * 0.0009; for (let c = 0; c < 2; c++) r[c][i] = m[c][i] * a.trilha * g * f.baixa[i] + e[c][i] * a.efeitos * (0.4 + 0.6 * f.baixa[i]) + f.s[c][i] * a.voz; }
  const final = nivelar(r); let pico = 0; for (const c of final.s) for (const x of c) pico = Math.max(pico, Math.abs(x)); return { canais: final.s, lufs: final.nivel, picoDb: 20 * Math.log10(pico || 1e-9) };
}
