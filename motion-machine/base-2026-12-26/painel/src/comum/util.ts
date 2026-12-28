export const num = (v: number, casas = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
export const relogio = (s: number) => { s = Math.round(s); return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; };
export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
export const limitar = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const dataCurta = (iso: string) => { const d = new Date(iso); return isNaN(+d) ? '' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
export const palavras = (s: string) => s.trim().split(/\s+/).filter(Boolean);
export function baixar(b: Blob, nome: string) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }

const lum = (h: string) => { const n = parseInt(h.slice(1), 16), f = (v: number) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
export const contraste = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/** Rascunhos de tela, só neste computador. O trabalho do vídeo fica na pasta, nunca aqui. */
export const rascunho = {
  ler<T>(k: string, padrao: T): T { try { const v = localStorage.getItem('beemotion.' + k); return v ? JSON.parse(v) : padrao; } catch { return padrao; } },
  gravar(k: string, v: unknown) { try { localStorage.setItem('beemotion.' + k, JSON.stringify(v)); } catch { /* sem espaço: perde só o rascunho */ } },
  apagar(k: string) { try { localStorage.removeItem('beemotion.' + k); } catch { /* idem */ } },
};
