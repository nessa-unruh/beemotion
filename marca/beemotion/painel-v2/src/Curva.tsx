import { useRef } from 'react'; import { CURVAS, bez } from './dados'; import { useRelogio } from './Quadro';
/** Editor de curva: os pontos ao longo da rota mostram o espaço entre os quadros. */
export function Curva({ c, set, ini }: any) {
  const W = 284, H = 168, X = (v: number) => 20 + v * (W - 40), Y = (v: number) => H - 42 - v * (H - 84); const o = useRef<any>(null), sv = useRef<any>(null); const [t] = useRelogio(1.9); const p = Math.min(1, t / 1.2);
  const mv = (e: any) => { if (o.current == null) return; const r = sv.current.getBoundingClientRect(), k = W / r.width; const x = Math.max(0, Math.min(1, ((e.clientX - r.left) * k - 20) / (W - 40))), y = Math.max(-.7, Math.min(1.7, (H - 42 - (e.clientY - r.top) * k) / (H - 84))); const n = [...c]; n[o.current * 2] = +x.toFixed(2); n[o.current * 2 + 1] = +y.toFixed(2); set(n); };
  const tecla = (i: number) => (e: any) => { const d: any = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.key as string]; if (!d) return; e.preventDefault(); const n = [...c]; n[i * 2] = Math.max(0, Math.min(1, n[i * 2] + d[0])); n[i * 2 + 1] += d[1]; set(n); };
  const nome = Object.entries(CURVAS).find(([, v]: any) => v.every((x: number, i: number) => Math.abs(x - c[i]) < .011))?.[0];
  return <div className="curva"><svg ref={sv} viewBox={`0 0 ${W} ${H}`} onPointerMove={mv} onPointerUp={() => o.current = null}>
    <g className="gr">{[0, .25, .5, .75, 1].map(v => <path key={v} d={`M${X(v)} 0V${H}`} />)}<path className="lim" d={`M0 ${Y(0)}H${W}M0 ${Y(1)}H${W}`} /></g>
    <path className="al" d={`M${X(0)} ${Y(0)}L${X(c[0])} ${Y(c[1])}M${X(1)} ${Y(1)}L${X(c[2])} ${Y(c[3])}`} />
    <path className="ln" d={`M${X(0)} ${Y(0)}C${X(c[0])} ${Y(c[1])} ${X(c[2])} ${Y(c[3])} ${X(1)} ${Y(1)}`} />
    {Array.from({ length: 13 }, (_, i) => <circle key={i} className="qd" r="2.1" cx={X(i / 12)} cy={Y(bez(c, i / 12))} />)}
    <circle className="vo" r="6" cx={X(p)} cy={Y(bez(c, p))} />
    {[0, 1].map(i => <circle key={i} className="al-p" tabIndex={0} role="slider" aria-label={i ? 'Alça da chegada' : 'Alça da saída'} aria-valuenow={Math.round(c[i * 2] * 100)} r="7.5" cx={X(c[i * 2])} cy={Y(c[i * 2 + 1])} onKeyDown={tecla(i)} onPointerDown={e => { ini(); o.current = i; sv.current.setPointerCapture(e.pointerId); }} />)}</svg>
    <div className="tri"><i style={{ left: `${Math.max(-6, Math.min(106, bez(c, p) * 100))}%` }} /></div>
    <div className="cps">{Object.entries(CURVAS).map(([n, v]: any) => <button type="button" key={n} aria-pressed={nome === n} onClick={() => { ini(); set([...v]); }}><svg viewBox="-3 -8 30 40"><path d={`M0 24C${v[0] * 24} ${24 - v[1] * 24} ${v[2] * 24} ${24 - v[3] * 24} 24 0`} /></svg>{n}</button>)}</div></div>;
}
