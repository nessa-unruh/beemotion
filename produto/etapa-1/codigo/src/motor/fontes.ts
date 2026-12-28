import '@fontsource/big-shoulders-display/latin-900.css'; import '@fontsource/newsreader/latin-500-italic.css';
import '@fontsource/league-gothic/latin-400.css'; import '@fontsource/literata/latin-500-italic.css';
import '@fontsource/gloock/latin-400.css'; import '@fontsource/instrument-sans/latin-500.css';
type F = { familia: string; peso: number; italico?: boolean; altura: number; caixaAlta?: boolean };
export const PARES: Record<string, { rotulo: string; titulo: F; texto: F }> = {
  'big-shoulders+newsreader': { rotulo: 'Big Shoulders + Newsreader', titulo: { familia: 'Big Shoulders Display', peso: 900, altura: 0.86, caixaAlta: true }, texto: { familia: 'Newsreader', peso: 500, italico: true, altura: 1 } },
  'league-gothic+literata': { rotulo: 'League Gothic + Literata', titulo: { familia: 'League Gothic', peso: 400, altura: 0.86, caixaAlta: true }, texto: { familia: 'Literata', peso: 500, italico: true, altura: 1 } },
  'gloock+instrument-sans': { rotulo: 'Gloock + Instrument Sans', titulo: { familia: 'Gloock', peso: 400, altura: 0.98 }, texto: { familia: 'Instrument Sans', peso: 500, altura: 1 } },
};
export const css = (f: F, tam: number) => `${f.italico ? 'italic ' : ''}${f.peso} ${tam}px "${f.familia}"`;
export async function carregarFontes() {
  const todas = Object.values(PARES).flatMap((p) => [p.titulo, p.texto]);
  await Promise.all(todas.map((f) => document.fonts.load(css(f, 40), 'Aãçé')));
  for (const f of todas) if (!document.fonts.check(css(f, 40), 'Aãçé')) throw new Error(`Fonte não carregou: ${f.familia}`);
}
