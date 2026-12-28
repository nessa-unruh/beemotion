// Catálogo mostrado no painel: pares de fontes e paletas.
export type Fonte = { familia: string; peso: number; italico?: boolean; altura: number; caixaAlta?: boolean };
export const FONTES: Record<string, { nome: string; estilo: string; titulo: Fonte; texto: Fonte }> = {
  'big-shoulders+newsreader': { nome: 'Big Shoulders + Newsreader', estilo: 'poster-editorial', titulo: { familia: 'Big Shoulders Display', peso: 900, altura: 0.86, caixaAlta: true }, texto: { familia: 'Newsreader', peso: 500, italico: true, altura: 1 } },
  'league-gothic+literata': { nome: 'League Gothic + Literata', estilo: 'poster-editorial', titulo: { familia: 'League Gothic', peso: 400, altura: 0.86, caixaAlta: true }, texto: { familia: 'Literata', peso: 500, italico: true, altura: 1 } },
  'gloock+instrument-sans': { nome: 'Gloock + Instrument Sans', estilo: 'poster-editorial', titulo: { familia: 'Gloock', peso: 400, altura: 0.98 }, texto: { familia: 'Instrument Sans', peso: 500, altura: 1 } },
  'young-serif+sometype-mono': { nome: 'Young Serif + Sometype Mono', estilo: 'colagem-grafica', titulo: { familia: 'Young Serif', peso: 400, altura: 1 }, texto: { familia: 'Sometype Mono', peso: 500, altura: 1 } },
  'bagel-fat-one+familjen-grotesk': { nome: 'Bagel Fat One + Familjen Grotesk', estilo: 'colagem-grafica', titulo: { familia: 'Bagel Fat One', peso: 400, altura: 0.96 }, texto: { familia: 'Familjen Grotesk', peso: 600, altura: 1 } },
  'anybody+rethink-sans': { nome: 'Anybody + Rethink Sans', estilo: 'tipografia-animada', titulo: { familia: 'Anybody', peso: 900, altura: 0.84, caixaAlta: true }, texto: { familia: 'Rethink Sans', peso: 600, altura: 1 } },
  'bricolage-grotesque+dm-mono': { nome: 'Bricolage Grotesque + DM Mono', estilo: 'tipografia-animada', titulo: { familia: 'Bricolage Grotesque', peso: 800, altura: 0.94 }, texto: { familia: 'DM Mono', peso: 500, altura: 1 } },
};
export const PALETAS = [
  { id: 'brasa', nome: 'Brasa', papel: '#F2E6CF', tinta: '#17120E', destaque: '#E8481C' },
  { id: 'cobalto', nome: 'Cobalto', papel: '#EEF0F4', tinta: '#10131C', destaque: '#2456E6' },
  { id: 'mata', nome: 'Mata', papel: '#EFEBDD', tinta: '#12201A', destaque: '#1F8A54' },
  { id: 'girassol', nome: 'Girassol', papel: '#FFF7E0', tinta: '#1B1710', destaque: '#F2B705' },
  { id: 'framboesa', nome: 'Framboesa', papel: '#F7E9E6', tinta: '#200E18', destaque: '#D31C5B' },
  { id: 'ameixa', nome: 'Ameixa', papel: '#EFE9F5', tinta: '#1A1126', destaque: '#7A3FF2' },
] as const;

const lin = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); };
export const luminancia = (h: string) => { const [r, g, b] = lin(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contraste = (a: string, b: string) => { const x = luminancia(a), y = luminancia(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
