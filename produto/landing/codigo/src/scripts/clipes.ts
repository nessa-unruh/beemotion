// Vídeos da página: tocam sem som quando estão na tela; só um por vez tem som; um botão pausa todos.
const parado = () => document.documentElement.hasAttribute('data-parado');
const querTocar = new WeakSet<HTMLVideoElement>();
export const videos = new Set<HTMLVideoElement>();
export function tocar(v: HTMLVideoElement, sim: boolean) {
  videos.add(v); sim ? querTocar.add(v) : querTocar.delete(v);
  if (sim && !parado()) { v.muted = v !== comSom; v.play().catch(() => {}); } else { v.pause(); if (v === comSom && !sim) som(null); }
}
export let comSom: HTMLVideoElement | null = null;
const avisos = new Set<() => void>();
export const aoMudar = (f: () => void) => { avisos.add(f); f(); };
export function som(v: HTMLVideoElement | null) {
  if (comSom) comSom.muted = true;
  comSom = v; if (v) { if (parado()) pausarTudo(false); v.muted = false; v.currentTime = 0; v.play().catch(() => {}); }
  avisos.forEach((f) => f());
}
export function pausarTudo(sim: boolean) {
  document.documentElement.toggleAttribute('data-parado', sim);
  for (const v of videos) sim ? v.pause() : querTocar.has(v) && v.play().catch(() => {});
  avisos.forEach((f) => f());
}
if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator as any).connection?.saveData) document.documentElement.setAttribute('data-parado', '');
export const naTela = (el: Element, f: (v: boolean) => void, threshold = 0.3) => new IntersectionObserver(([e]) => f(e.isIntersecting), { threshold }).observe(el);

document.querySelectorAll<HTMLButtonElement>('[data-pausar]').forEach((b) => { b.onclick = () => pausarTudo(!parado()); aoMudar(() => { b.setAttribute('aria-label', parado() ? b.dataset.tocar! : b.dataset.pausar!); b.toggleAttribute('data-off', parado()); }); });
// Clipe avulso: toque liga e desliga o som.
document.querySelectorAll<HTMLElement>('[data-clipe]').forEach((c) => {
  const v = c.querySelector('video')!, b = c.querySelector<HTMLButtonElement>('button');
  naTela(c, (s) => tocar(v, s), 0.55);
  if (b) { b.onclick = () => som(comSom === v ? null : v); aoMudar(() => { b.setAttribute('aria-pressed', String(comSom === v)); c.toggleAttribute('data-som', comSom === v); }); }
});
