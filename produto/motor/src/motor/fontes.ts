import '@fontsource/titan-one/latin-400.css'; import '@fontsource/chango/latin-400.css'; import '@fontsource/gorditas/latin-700.css';
import '@fontsource/oleo-script/latin-700.css'; import '@fontsource/limelight/latin-400.css'; import '@fontsource/gochi-hand/latin-400.css'; import '@fontsource/unbounded/latin-800.css';
import '@fontsource/big-shoulders-display/latin-900.css'; import '@fontsource/newsreader/latin-500-italic.css';
import '@fontsource/league-gothic/latin-400.css'; import '@fontsource/literata/latin-500-italic.css';
import '@fontsource/gloock/latin-400.css'; import '@fontsource/instrument-sans/latin-500.css';
import '@fontsource/young-serif/latin-400.css'; import '@fontsource/sometype-mono/latin-500.css';
import '@fontsource/bagel-fat-one/latin-400.css'; import '@fontsource/familjen-grotesk/latin-600.css';
import '@fontsource/anybody/latin-900.css'; import '@fontsource/rethink-sans/latin-600.css';
import '@fontsource/bricolage-grotesque/latin-800.css'; import '@fontsource/dm-mono/latin-500.css';
import '@fontsource/archivo/latin-600.css';
import '@fontsource/archivo-black/latin-400.css';
import '@fontsource/bangers/latin-400.css';
import '@fontsource/bebas-neue/latin-400.css';
import '@fontsource/bodoni-moda/latin-700.css';
import '@fontsource/caveat-brush/latin-400.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/manrope/latin-800.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/pacifico/latin-400.css';
import '@fontsource/playfair-display/latin-800.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/space-mono/latin-400.css';
import { FONTES, type Fonte } from '../nucleo/catalogo'; import type { Receita } from '../nucleo/receita';
export const css = (f: Fonte, tam: number) => `${f.italico ? 'italic ' : ''}${f.peso} ${tam}px "${f.familia}"`;
/** Exige que motor.css esteja na página. */
export async function carregarFontes(par?: string) {
  const todas = (par ? [FONTES[par]] : Object.values(FONTES)).flatMap((p) => [p.titulo, p.texto]);
  const r = await Promise.all(todas.map((f) => document.fonts.load(css(f, 40), 'Aãçé')));
  r.forEach((x, i) => { if (!x.length) throw new Error(`Fonte não carregou: ${todas[i].familia}. Confira se motor.css foi incluído.`); });
}

const nomeDe = (arquivo: string) => 'bm-' + [...arquivo].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7).toString(36);
const proprias = new Set<string>();
/** Carrega um arquivo de fonte da pasta do vídeo. */
export async function carregarFonteDe(arquivo: string, bytes: ArrayBuffer) { const n = nomeDe(arquivo); if (proprias.has(n)) return; document.fonts.add(await new FontFace(n, bytes).load()); proprias.add(n); }
/** Fonte de um texto: a escolhida nele, ou a do vídeo. Arquivo que não carregou usa a do vídeo. */
export function fonteDe(r: Receita, escolhida: string | null, papel: 'titulo' | 'texto'): Fonte {
  for (const f of [escolhida, r.fontesProprias[papel]]) { if (!f) continue; if (FONTES[f]) return FONTES[f][papel]; const n = nomeDe(f); if (proprias.has(n)) return { familia: n, peso: 400, altura: 1 }; } return FONTES[r.fontes][papel];
}
export const arquivosDeFonte = (r: Receita) => [...new Set([r.fontesProprias.titulo, r.fontesProprias.texto, ...r.cenas.flatMap((c) => [c.texto.fonte, ...c.itens.map((i) => i.fonte)])].filter((f): f is string => !!f && !FONTES[f]))];
