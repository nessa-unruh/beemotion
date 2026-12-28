// Abertura do vídeo pronto: as peças de verdade dele pulam na tela em sequência rápida, com os cursores, e se juntam no vídeo.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { MousePointer2 } from 'lucide-react';
import { FONTES, semVerde, tempoCenas, type PalcoVivo, type RecursosCenas, type VideoCenas } from '../motor';

const ENTRAM = 3300, JUNTAM = 3700, FIM = 4500, PULO = 520;
export const poucoMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
type Quem = 'Ilustração' | 'Montagem' | 'Texto';
type Peca = { quem: Quem; img?: ImageBitmap; texto?: string; fundo?: boolean };
/** Até n itens, espalhados pela lista inteira. */
const alguns = <T,>(l: T[], n: number) => (l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.floor((i * l.length) / n)]));
const sorte = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

async function juntar(video: VideoCenas, rec: RecursosCenas, palco: PalcoVivo): Promise<Peca[]> {
  const cenas = alguns(tempoCenas(video).itens, 6), textos = alguns(video.cenas.flatMap((c) => c.textos.map((x) => x.texto.trim())).filter(Boolean), 6), pecas: Peca[][] = [[], [], []];
  for (const b of alguns(Object.values(rec.imagens), 9)) try { const i = await semVerde(b), e = Math.min(1, 420 / Math.max(i.width, i.height)); pecas[0].push({ quem: 'Ilustração', img: await createImageBitmap(i, { resizeWidth: Math.max(1, Math.round(i.width * e)), resizeHeight: Math.max(1, Math.round(i.height * e)), resizeQuality: 'high' }) }); i.close(); } catch { /* imagem ruim já aparece na conferência */ }
  for (const { cena, inicio } of cenas) pecas[1].push({ quem: 'Montagem', fundo: true, img: await palco.quadro(inicio + cena.duracao * 0.62, { escala: 0.25, completo: false }) });
  pecas[2] = textos.map((texto) => ({ quem: 'Texto', texto }));
  const r: Peca[] = []; for (let k = 0; pecas.some((l) => l.length); k++) { const p = pecas[k % 3].shift(); if (p) r.push(p); } return r;
}

function Peca({ p, estilo, video }: { p: Peca; estilo: CSSProperties; video: VideoCenas }) {
  const ref = useRef<HTMLCanvasElement>(null), f = FONTES[video.fontes].titulo;
  useEffect(() => { if (p.img) ref.current?.getContext('2d')!.drawImage(p.img, 0, 0); }, [p]);
  return <div className="mt-peca" style={estilo}>{p.img ? <canvas ref={ref} width={p.img.width} height={p.img.height} className={p.fundo ? 'quadro' : ''} /> : <span style={{ fontFamily: `"${f.familia}"`, fontWeight: f.peso, textTransform: f.caixaAlta ? 'uppercase' : undefined, background: video.cores.destaque, color: video.cores.tinta }}>{p.texto}</span>}</div>;
}

export function Montagem({ video, rec, palco, aoFim }: { video: VideoCenas; rec: RecursosCenas; palco: PalcoVivo; aoFim: () => void }) {
  const [pecas, setPecas] = useState<Peca[] | null>(null), caixa = useRef<HTMLDivElement>(null), mouse = useRef<Partial<Record<Quem, HTMLDivElement | null>>>({}), fim = useRef(aoFim); fim.current = aoFim;
  useEffect(() => { let vivo = true, feitas: Peca[] = []; juntar(video, rec, palco).then((l) => { feitas = l; if (vivo) setPecas(l); else l.forEach((x) => x.img?.close()); }, () => { if (vivo) fim.current(); }); return () => { vivo = false; feitas.forEach((x) => x.img?.close()); }; }, []);
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); fim.current(); } }; addEventListener('keydown', f, true); return () => removeEventListener('keydown', f, true);
  }, []);
  useEffect(() => {
    if (!pecas) return; const espera: number[] = [], vivas: Animation[] = [], n = pecas.length || 1;
    // lista de cenas, linha do tempo e vídeo entram junto com as peças
    const pula = (els: Iterable<Element>, de: number, ate: number) => { const l = [...els]; l.forEach((el, i) => vivas.push(el.animate([{ opacity: 0, scale: '0' }, { opacity: 1, scale: '1.12', offset: 0.45 }, { scale: '.96', offset: 0.7 }, { opacity: 1, scale: '1' }], { duration: PULO, delay: de + ((ate - de) * i) / l.length, fill: 'backwards', easing: 'ease-out' }))); };
    const tela = document.querySelector('.estudio.ec')!; pula(tela.querySelectorAll('.cenas li'), 200, ENTRAM); pula(tela.querySelectorAll('.ec-cena'), 300, ENTRAM); pula(tela.querySelectorAll('.ec-texto, .ec-som'), 700, JUNTAM); pula(tela.querySelectorAll('.moldura'), JUNTAM, JUNTAM);
    // cada cursor leva a peça dele
    pecas.forEach((p, i) => espera.push(window.setTimeout(() => { const c = mouse.current[p.quem], el = caixa.current?.children[i] as HTMLElement | undefined; if (c && el) { c.style.opacity = '1'; c.style.transform = `translate(${Math.min(el.offsetLeft + 20, c.parentElement!.clientWidth - c.offsetWidth - 8)}px, ${Math.min(el.offsetTop + 20, c.parentElement!.clientHeight - c.offsetHeight - 60)}px)`; } }, Math.max(0, (ENTRAM * i) / n - 120))));
    espera.push(window.setTimeout(() => fim.current(), FIM)); return () => { espera.forEach(clearTimeout); vivas.forEach((a) => a.cancel()); };
  }, [pecas]);
  const n = pecas?.length ?? 1, col = Math.ceil(Math.sqrt(n * 1.5)), lin = Math.ceil(n / col), ordem = (i: number) => (i * 7 + 3) % (col * lin); // casas da grade em ordem espalhada
  const casas = pecas ? (() => { const usadas = new Set<number>(); return pecas.map((_, i) => { let c = ordem(i); while (usadas.has(c)) c = (c + 1) % (col * lin); usadas.add(c); return c; }); })() : [];
  return <div className={`montagem ${pecas ? 'vai' : ''}`}><div ref={caixa}>{pecas?.map((p, i) => <Peca key={i} p={p} video={video} estilo={{ left: `${(((casas[i] % col) + 0.5 + (sorte(i) - 0.5) * 0.3) / col) * 100}%`, top: `${((Math.floor(casas[i] / col) + 0.5 + (sorte(i + 40) - 0.5) * 0.3) / lin) * 100}%`, '--lado': `${Math.min(34, 125 / col)}cqw`, '--alto': `${Math.min(60, 125 / lin)}cqh`, '--gira': `${(sorte(i + 9) - 0.5) * 16}deg`, animationDelay: `${(ENTRAM * i) / n}ms, ${JUNTAM - 200 + i * 12}ms` } as CSSProperties} />)}</div>
    {(['Ilustração', 'Montagem', 'Texto'] as const).map((q, i) => <div key={q} ref={(x) => { mouse.current[q] = x; }} className={`cursor mt-cursor q${i}`} aria-hidden="true"><MousePointer2 size={22} fill="currentColor" /><span><b>{q}</b></span></div>)}
    <button className="bm-botao" onClick={aoFim}>Pular</button></div>;
}
