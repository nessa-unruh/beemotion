import { memo, useEffect, useRef, useState } from 'react';
import { bez, FORMATOS, PARES, PROP, url } from './dados';
import type { Cena, Item } from './estado';
let ctx: any; const cache = new Map<string, number>(); let fontesOk = false;
document.fonts?.ready.then(() => { cache.clear(); fontesOk = true; });
const larg = (txt: string, f: string, peso: number) => { const k = f + peso + txt + fontesOk; if (cache.has(k)) return cache.get(k)!; ctx ??= document.createElement('canvas').getContext('2d'); ctx.font = `${peso} 100px "${f}"`; const w = ctx.measureText(txt).width / 100; cache.set(k, w); return w; };
export const cor = (c: string, cs: string[]) => c === 'papel' ? cs[0] : c === 'tinta' ? cs[1] : c === 'destaque' ? cs[2] : c;
const adapta = (i: Item, f: string) => {
  if (f === '9:16') return i; const txt = i.tipo === 'texto';
  if (f === '4:5') return txt ? { ...i, y: i.y * .84 - 150, tam: i.tam * .84 } : { ...i, y: 930 + (i.y - 1330) * .5, w: i.w * .68, h: i.h && i.h * .68 };
  if (f === '1:1') return txt ? { ...i, y: i.y * .72 - 150, tam: i.tam * .72, w: i.w } : { ...i, y: 750 + (i.y - 1330) * .4, w: i.w * .52, h: i.h && i.h * .52 };
  return txt ? { ...i, x: i.x + 40, y: i.y * .95 - 60 } : { ...i, x: 1420 + (i.x - 540), y: 560 + (i.y - 1330) * .5, w: i.w * .86, h: i.h && i.h * .86 };
};
const RASGO = ['polygon(1% 3%,14% 0,32% 3%,51% 1%,70% 4%,88% 0,99% 3%,100% 30%,98% 62%,100% 97%,82% 99%,61% 96%,40% 100%,21% 97%,2% 99%,0 66%,2% 34%)', 'polygon(0 5%,20% 1%,44% 4%,66% 0,86% 3%,100% 1%,98% 38%,100% 70%,98% 98%,76% 96%,52% 100%,29% 97%,8% 100%,1% 92%,3% 55%)'];
export function Forma({ f, c }: any) {
  if (f === 'raios') return <svg viewBox="-100 -100 200 200" width="100%" height="100%"><g fill={c}>{Array.from({ length: 22 }, (_, i) => <rect key={i} x={-3.6} y={-97 + (i % 2) * 7} width={7.2} height={26} transform={`rotate(${i * 360 / 22})`} />)}<circle r={62} /></g></svg>;
  if (f === 'estrela') return <svg viewBox="-100 -100 200 200" width="100%" height="100%"><polygon fill={c} points={Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 74 : 98, a = i * Math.PI / 12; return `${r * Math.sin(a)},${-r * Math.cos(a)}`; }).join(' ')} /></svg>;
  if (f === 'rota') return <svg viewBox="0 0 200 100" width="100%" height="100%" preserveAspectRatio="none"><path d="M8 78C48 78 44 20 84 20S112 82 146 74 176 40 178 30" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" /><circle cx="184" cy="14" r="8" fill={c} /></svg>;
  const st: any = { width: '100%', height: '100%', background: c }; if (f === 'circulo') st.borderRadius = '50%'; if (f === 'arco') st.borderRadius = '999px 999px 0 0'; if (f === 'papel') st.clipPath = RASGO[0]; if (f === 'faixa') st.clipPath = 'polygon(0 30%,100% 0,100% 70%,0 100%)';
  return <div style={st} />;
}
function entrada(tipo: string, p: number, k = 1) {
  const q = 1 - p, o = Math.min(1, Math.max(0, p * 2.4)); let tr = '', fl = '', cl = '';
  if (tipo === 'Subir') tr = `translateY(${q * 180 * k}px)`; else if (tipo === 'Cair') tr = `translateY(${-q * 260 * k}px)`; else if (tipo === 'Da esquerda') tr = `translateX(${-q * 320 * k}px)`; else if (tipo === 'Da direita') tr = `translateX(${q * 320 * k}px)`;
  else if (tipo === 'Crescer') tr = `scale(${Math.max(0, 1 - q * k)})`; else if (tipo === 'Girar') tr = `rotate(${-q * 70 * k}deg) scale(${Math.max(0, .5 + p * .5)})`; else if (tipo === 'Revelar') cl = `inset(-10% ${q * 105}% -10% -5%)`; else if (tipo === 'Desfocar') { fl = `blur(${Math.max(0, q) * 40 * k}px)`; tr = `translateX(${q * 90}px)`; }
  return { tr, fl, cl, o: tipo === 'Revelar' || tipo === 'Nenhuma' ? 1 : o };
}
const enfase = (e: string, t: number) => e === 'Respirar' ? `scale(${1 + Math.sin(t * 2.6) * .022})` : e === 'Balançar' ? `rotate(${Math.sin(t * 2.4) * 2.6}deg)` : e === 'Pulsar' ? `scale(${1 + Math.max(0, Math.sin(t * 6)) * .05})` : e === 'Tremer' ? `translate(${Math.sin(t * 61) * 7}px,${Math.cos(t * 53) * 7}px)` : e === 'Flutuar' ? `translateY(${Math.sin(t * 2) * 22}px)` : '';
type P = { cena: Cena; t: number; v: any; w: number; sel?: string | null; onItem?: (e: any, i: Item) => void; onEdit?: (i: Item, txt: string) => void; molde?: (i: Item, esc: number) => any; children?: any };
export const Quadro = memo(function Quadro({ cena, t, v, w, sel, onItem, onEdit, molde, children }: P) {
  const D = FORMATOS[v.formato], s = w / D.w, cs = v.cores, par = PARES.find(p => p.id === v.par)!; const [ed, setEd] = useState<string | null>(null); const edRef = useRef<any>(null);
  useEffect(() => { if (ed && edRef.current) { edRef.current.focus(); getSelection()?.selectAllChildren(edRef.current); } }, [ed]);
  if (v.estilo === 'stop') t = Math.floor(t * 9) / 9; const jit = v.estilo === 'stop' ? Math.floor(t * 9) : 0;
  const k = Math.min(1, t / cena.dur), f = cena.forca; const cam = cena.camera === 'Aproximar' ? `scale(${1 + k * .16 * f})` : cena.camera === 'Afastar' ? `scale(${1 + (1 - k) * .16 * f})` : cena.camera === 'Deslocar' ? `scale(${1 + .1 * f}) translateX(${(k - .5) * 90 * f}px)` : cena.camera === 'Tremor' ? `translate(${Math.sin(t * 47) * 9 * f * Math.exp(-t * 2.4)}px,${Math.cos(t * 41) * 14 * f * Math.exp(-t * 2.4)}px)` : '';
  const persp = v.estilo === 'camera'; const alvo = cena.itens.find((i: Item) => i.papel === 'd'); const colagem = v.estilo === 'colagem', tipo = v.estilo === 'tipografia';
  return <div className="quadro" style={{ width: w, height: D.h * s, background: cor(cena.fundo, cs) }}>
    <div style={{ width: D.w, height: D.h, transform: `scale(${s})`, transformOrigin: '0 0', position: 'absolute', background: cor(cena.fundo, cs), perspective: persp ? 1500 : undefined }}>
      <div style={{ position: 'absolute', inset: 0, transform: (persp ? `rotateY(${Math.sin(t * .9) * 13}deg) rotateX(${Math.cos(t * .7) * 4}deg) ` : '') + cam, transformStyle: persp ? 'preserve-3d' : undefined }}>
        {tipo && alvo && <div className="q-fundo" style={{ fontFamily: `"${par.d}"`, fontWeight: par.peso, color: cor(cena.fundo === 'destaque' ? 'tinta' : 'destaque', cs), textTransform: par.alt ? 'uppercase' : undefined }}>{Array.from({ length: 11 }, (_, i) => <div key={i} style={{ transform: `translateX(${((i % 2 ? 1 : -1) * t * 60) - 200}px)` }}>{(alvo.txt + ' ').repeat(6)}</div>)}</div>}
        {colagem && <><div className="q-pap" style={{ left: -90, top: 1050, width: 420, height: 420, background: cor(cena.fundo === 'destaque' ? 'papel' : 'destaque', cs), clipPath: RASGO[1], transform: 'rotate(-7deg)' }} /><div className="q-pap" style={{ right: -120, top: 880, width: 460, height: 520, background: cor(cena.fundo === 'tinta' ? 'papel' : 'tinta', cs), clipPath: RASGO[0], transform: 'rotate(9deg)' }} /></>}
        {cena.itens.map((i0: Item, n: number) => {
          if (i0.oculto) return null; let i = adapta(i0, v.formato); if (i.tipo === 'imagem' && tipo && v.formato === '9:16') i = { ...i, w: i.w * .56, y: i.y + 160 }; if (i.tipo === 'forma' && tipo) return null;
          const loc = t - i.ini, fim = i.fim ?? cena.dur; if (loc < 0 || t > fim) return null; const cap = i.tipo === 'texto' && i.papel !== 'e' && v.modo === 'legenda'; if (cap) return null;
          const p = bez(i.curva, (loc - i.atraso) / i.dur), pal = i.tipo === 'texto' && (i.aparece ?? 'palavra') === 'palavra' && v.modo === 'palavra'; const a = pal ? { tr: '', fl: '', cl: '', o: 1 } : entrada(i.entra, p, i.intens);
          let sa = ''; let so = 1; if (i.sai !== 'Nenhuma') { const q = Math.min(1, Math.max(0, 1 - (fim - t) / .4)); so = 1 - q; sa = i.sai === 'Subir' ? `translateY(${-q * 200}px)` : i.sai === 'Cair' ? `translateY(${q * 300}px)` : i.sai === 'Encolher' ? `scale(${1 - q})` : ''; }
          const jr = jit ? Math.sin(jit * 7.3 + n * 5) * 1.6 : 0, cr = colagem ? (i.papel === 'd' ? -1.6 : n % 2 ? 2.2 : -1.4) : 0; const st: any = { left: i.x, top: i.y, width: i.w, height: i.h, opacity: i.op * a.o * so, transform: `translate(-50%,-50%) ${persp ? `translateZ(${n * 70}px)` : ''} rotate(${i.rot + jr + cr}deg) ${sa} ${a.tr} ${enfase(i.enfase, t)}`, filter: a.fl || undefined, clipPath: a.cl || undefined, cursor: onItem && !i.trava ? 'move' : undefined };
          let corpo: any = null;
          if (i.tipo === 'forma') corpo = <Forma f={colagem && i.forma !== 'raios' ? 'papel' : i.forma} c={cor(i.cor, cs)} />;
          if (i.tipo === 'imagem') { let tr = i.trat ?? v.trat; if (colagem && !tr) tr = '-cut'; st.height = i.w * (PROP[i.img] ?? 1); corpo = i.img === 'mascote' ? <Mascote t={t} /> : <img src={url(i.img + tr + '.webp')} draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 26px 26px rgb(0 0 0/.34))' }} alt="" />; }
          if (i.tipo === 'texto') {
            const d = i.papel === 'd', fam = i.papel === 'e' ? par.a : d ? (i.fonte ?? par.d) : par.a, peso = d ? par.peso : 400; const txt = d && par.alt ? i.txt.toUpperCase() : i.txt; const ws = txt.split(/\s+/).filter(Boolean); const giga = v.modo === 'gigante' && d;
            const vis = giga ? [ws[Math.min(ws.length - 1, Math.floor(Math.max(0, loc - i.atraso) / Math.max(.4, (cena.dur - i.atraso) / ws.length)))] ?? ''] : ws; const mx = Math.max(...ws.map((x: string) => larg(x, fam, peso)), .1); const fs = giga ? Math.min(620, i.w / larg(vis[0] || 'a', fam, peso)) : Math.min(i.tam, i.w / mx);
            const box: any = { fontFamily: `"${fam}"`, fontWeight: peso, fontSize: fs, lineHeight: d ? par.lh + (ws.length > 2 ? .07 : 0) : 1.05, color: cor(i.cor, cs), fontStyle: !d && par.it ? 'italic' : undefined, letterSpacing: d ? '-.012em' : 0 };
            if (i.papel === 'e') corpo = <div style={{ ...box, display: 'flex', alignItems: 'center', gap: 22 }}>{i.txt}<i style={{ flex: 1, height: 3, background: 'currentColor', opacity: .8 }} /></div>;
            else if (ed === i.id) corpo = <div ref={edRef} contentEditable suppressContentEditableWarning style={{ ...box, outline: 0 }} onPointerDown={e => e.stopPropagation()} onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); (e.target as any).blur(); } }} onBlur={e => { onEdit?.(i0, e.currentTarget.innerText.trim()); setEd(null); }}>{i.txt}</div>;
            else corpo = <div style={box}>{vis.map((x: string, j: number) => { const pw = pal ? bez(i.curva, (loc - i.atraso - j * .1) / i.dur) : 1, e = pal ? entrada(i.entra, pw, i.intens * (d ? 1 : .4)) : null; const pc = colagem ? { background: d ? (cena.fundo === 'tinta' ? cs[0] : cs[1]) : cena.fundo === 'tinta' ? cs[2] : cs[1], color: d ? (cena.fundo === 'tinta' ? cs[1] : cs[0]) : cs[0], padding: d ? '.06em .14em .1em' : '.08em .3em', clipPath: RASGO[j % 2], marginBottom: d ? '-.02em' : 0 } : {}; return <span key={j}><span style={{ display: 'inline-block', ...pc, ...(e && { transform: e.tr, filter: e.fl || undefined, opacity: e.o, clipPath: (e.cl || (pc as any).clipPath) }) }}>{x}</span>{j < vis.length - 1 ? ' ' : ''}</span>; })}</div>;
          }
          return <div key={i.id} className="q-item" style={st} onPointerDown={onItem && (e => ed !== i.id && onItem(e, i0))} onDoubleClick={() => onEdit && i.tipo === 'texto' && setEd(i.id)}>{corpo}{sel === i.id && molde?.(i0, s)}</div>;
        })}
        {v.modo === 'legenda' && <div className="q-leg" style={{ bottom: D.h * .13, fontFamily: `"${par.a}"` }}>{cena.fala.split(' ').map((x: string, j: number, a: any[]) => { const at = Math.floor(Math.max(0, t - .2) / ((cena.dur - .5) / a.length)) === j; return <span key={j} style={{ background: at ? cs[2] : undefined, color: at ? (cs[1]) : '#fff' }}>{x}</span>; })}</div>}
      </div>
      <div className="q-grao" style={{ backgroundImage: `url(${url('grao.webp')})`, opacity: .5 * cena.grao, backgroundPosition: `${(jit * 37) % 256}px ${(jit * 91) % 256}px` }} />
    </div>{children}
  </div>;
});
PROP.mascote = .86;
export const Mascote = ({ t = 0 }: any) => { const pis = (t % 2.6) < .12 ? .1 : 1, b = Math.sin(t * 3) * 7; return <svg viewBox="0 0 620 533" width="100%" height="100%" style={{ overflow: 'visible' }}>
  <g stroke="#17120E" strokeWidth="17" strokeLinecap="round" fill="none"><path d="M224 392V478H184" /><path d="M392 392V478H432" /><path d={`M52 230C4 ${206 + b} -10 ${150 + b} 14 ${104 + b}`} /><path d={`M574 236C626 ${240 - b} 640 ${292 - b} 610 ${326 - b}`} /></g>
  <image href={url('pao-cor.webp')} x="16" y="90" width="588" height="306" /><g fill="#fff" stroke="#17120E" strokeWidth="9"><ellipse cx="248" cy="240" rx="42" ry={52 * pis} /><ellipse cx="356" cy="240" rx="42" ry={52 * pis} /></g>{pis > .5 && <g fill="#17120E"><circle cx="258" cy="248" r="19" /><circle cx="366" cy="248" r="19" /></g>}<path d="M262 318Q306 356 350 316" fill="none" stroke="#17120E" strokeWidth="13" strokeLinecap="round" /></svg>; };
/** Vídeo inteiro no tempo global, com transição entre cenas. */
export function Video({ cenas, t, v, w }: any) {
  const c = cenas.find((c: Cena) => t >= c.ini && t < c.ini + c.dur) ?? cenas[0], n = cenas.indexOf(c), a = cenas[n - 1]; const loc = t - c.ini, d = .34; let cl = '', tr = '';
  if (a && loc < d && a.trans !== 'Corte') { const p = bez([.6, 0, .1, 1], loc / d); if (a.trans === 'Rasgo') { const y = (1 - p) * 112 - 6; cl = `polygon(0 ${y + 3}%,12% ${y}%,27% ${y + 4}%,43% ${y + 1}%,60% ${y + 5}%,78% ${y + 1}%,91% ${y + 4}%,100% ${y}%,100% 101%,0 101%)`; } else if (a.trans === 'Zoom') cl = `circle(${p * 120}% at 50% 62%)`; else tr = `translateY(${(1 - p) * 100}%)`; }
  const D = FORMATOS[v.formato]; return <div style={{ position: 'relative', width: w, height: w * D.h / D.w, overflow: 'hidden' }}>{a && loc < d && <div style={{ position: 'absolute' }}><Quadro cena={a} t={a.dur - .01} v={v} w={w} /></div>}<div style={{ position: 'absolute', clipPath: cl || undefined, transform: tr || undefined }}><Quadro cena={c} t={loc} v={v} w={w} /></div></div>;
}
export function useRelogio(dur: number, on = true, ini = 0) { const [t, s] = useState(ini); useEffect(() => { if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return; let r = 0, a = performance.now(), v = t; const f = (n: number) => { v = (v + (n - a) / 1000) % dur; a = n; s(v); r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); }, [on, dur]); return [t, s] as const; }
