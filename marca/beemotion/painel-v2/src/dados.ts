const arq = import.meta.glob('./a/*.{webp,mp4,m4a}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const url = (n: string) => arq['./a/' + n];
export const IMAGENS = [
  { id: 'relogio', nome: 'Despertador' }, { id: 'rolo', nome: 'Rolo de massa' }, { id: 'trigo', nome: 'Trigo' },
  { id: 'forno', nome: 'Forno a lenha' }, { id: 'pao', nome: 'Pão' }, { id: 'croissant', nome: 'Croissant' }];
export const PROP: Record<string, number> = { relogio: 620 / 406, rolo: 394 / 620, trigo: 620 / 208, forno: 564 / 620, pao: 323 / 620, croissant: 430 / 620 };
export const TRAT = [
  { id: '', nome: 'Foto com grão', d: 'Preto e branco' }, { id: '-half', nome: 'Retícula', d: 'Pontos de impressão' }, { id: '-cut', nome: 'Recorte', d: 'Borda de papel' },
  { id: '-traco', nome: 'Traço', d: 'Tinta e contorno' }, { id: '-chapada', nome: 'Cor chapada', d: 'Quatro tons' }, { id: '-guache', nome: 'Guache', d: 'Pincel e papel' }, { id: '-cor', nome: 'Cores originais', d: 'Sem tratamento' }];
export const PALETAS = [
  { id: 'fornada', nome: 'Fornada', c: ['#F2E6CF', '#17120E', '#E8481C', '#F4B860', '#7A2A14'] },
  { id: 'cobalto', nome: 'Cobalto', c: ['#EFEBE1', '#0E121C', '#2A5BFF', '#9DB6FF', '#F2B8A0'] },
  { id: 'horta', nome: 'Horta', c: ['#EEE9D3', '#0F1F18', '#1F9A5B', '#C9DE8B', '#E9743B'] },
  { id: 'ameixa', nome: 'Ameixa', c: ['#F6E6E4', '#1D0D22', '#C0398F', '#F2A0B5', '#5A2A86'] },
  { id: 'verao', nome: 'Verão', c: ['#FFF4D6', '#1B1408', '#FFB300', '#FF6F4E', '#1B8A9A'] },
  { id: 'grafite', nome: 'Grafite', c: ['#F1F1EE', '#141414', '#8C8C86', '#CFCFC8', '#E33E2B'] }];
export const PARES = [
  { id: 'cartaz', nome: 'Cartaz', d: 'Big Shoulders Display', a: 'Newsreader', peso: 900, alt: true, it: true, lh: .84 },
  { id: 'manchete', nome: 'Manchete', d: 'League Gothic', a: 'Instrument Sans', peso: 400, alt: true, lh: .86 },
  { id: 'revista', nome: 'Revista', d: 'Gloock', a: 'Instrument Sans', peso: 400, lh: .96 },
  { id: 'livro', nome: 'Livro', d: 'Literata', a: 'Newsreader', peso: 800, it: true, lh: .95 },
  { id: 'reto', nome: 'Reto', d: 'Instrument Sans', a: 'Instrument Sans', peso: 700, lh: .92 },
  { id: 'jornal', nome: 'Jornal', d: 'Newsreader', a: 'Newsreader', peso: 800, it: true, lh: .92 },
  { id: 'vitrine', nome: 'Vitrine', d: 'Outfit Variable', a: 'Literata', peso: 800, it: true, lh: .92 }];
export const FORMATOS: any = { '9:16': { w: 1080, h: 1920, uso: 'Reels, TikTok, Shorts' }, '4:5': { w: 1080, h: 1350, uso: 'Feed do Instagram' }, '1:1': { w: 1080, h: 1080, uso: 'Feed e anúncios' }, '16:9': { w: 1920, h: 1080, uso: 'YouTube e site' } };
export const ESTILOS = [
  { id: 'poster', nome: 'Pôster editorial', d: 'Tipo grande, formas e foto', v: 'poster-editorial.mp4' },
  { id: 'colagem', nome: 'Colagem de papel', d: 'Papel rasgado e fita', v: 'colagem-papel.mp4' },
  { id: 'tipografia', nome: 'Tipografia animada', d: 'A palavra é a imagem', v: 'tipografia-animada.mp4' },
  { id: 'stop', nome: 'Stop motion', d: 'Quadro a quadro, com tremor' },
  { id: 'camera', nome: 'Câmera 2.5D', d: 'Camadas com profundidade' }];
export const CURVAS: any = { Suave: [.2, .8, .2, 1], Rápida: [.05, .9, .1, 1], Recuo: [.5, -.5, .3, 1.35], Impulso: [.34, 1.56, .64, 1], Peso: [.7, 0, .2, 1], Linear: [0, 0, 1, 1] };
export const ENTRADAS = ['Subir', 'Cair', 'Da esquerda', 'Da direita', 'Crescer', 'Girar', 'Revelar', 'Desfocar', 'Nenhuma'];
export const ENFASES = ['Nenhuma', 'Respirar', 'Balançar', 'Pulsar', 'Tremer', 'Flutuar'];
export const SAIDAS = ['Nenhuma', 'Subir', 'Cair', 'Encolher', 'Apagar', 'Desfocar'];
export const VOZES = [
  { id: 'helena', nome: 'Helena', d: 'Grave, calma', g: 'Feminina', u: 'Institucional', s: 4 }, { id: 'caio', nome: 'Caio', d: 'Jovem, animado', g: 'Masculina', u: 'Redes sociais', s: 9 },
  { id: 'dora', nome: 'Dora', d: 'Próxima, sorriso na voz', g: 'Feminina', u: 'Redes sociais', s: 13 }, { id: 'renato', nome: 'Renato', d: 'Rouco, de cinema', g: 'Masculina', u: 'Narração', s: 21 },
  { id: 'lia', nome: 'Lia', d: 'Clara, ritmo rápido', g: 'Feminina', u: 'Anúncio', s: 34 }, { id: 'tomas', nome: 'Tomás', d: 'Didático, firme', g: 'Masculina', u: 'Aula', s: 46 },
  { id: 'ines', nome: 'Inês', d: 'Doce, de história', g: 'Feminina', u: 'Narração', s: 58 }, { id: 'beto', nome: 'Beto', d: 'Popular, bem-humorado', g: 'Masculina', u: 'Anúncio', s: 71 }];
export const onda = (s: number, n: number) => Array.from({ length: n }, (_, i) => { const a = Math.abs(Math.sin(i * .37 + s) * Math.sin(i * .11 + s * 2.3) + .45 * Math.sin(i * 1.7 + s * 3)); const p = Math.sin(i * .19 + s) > -.72 ? 1 : .08; return Math.max(.07, Math.min(1, a * p)); });
const lum = (h: string) => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
export const contraste = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export const nBR = (n: number, d = 1) => n.toFixed(d).replace('.', ',');
export const tempo = (t: number) => `00:${String(Math.floor(t)).padStart(2, '0')},${String(Math.floor((t % 1) * 100)).padStart(2, '0')}`;
export function bez([a, b, c, d]: number[], x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, m = x; const f = (p: number, q: number, u: number) => 3 * (1 - u) * (1 - u) * u * p + 3 * (1 - u) * u * u * q + u * u * u;
  for (let i = 0; i < 18; i++) { m = (lo + hi) / 2; f(a, c, m) < x ? lo = m : hi = m; } return f(b, d, m);
}
