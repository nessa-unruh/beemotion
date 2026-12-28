// Onde ficam as juntas, os olhos e a boca do personagem. Vale para todas as cenas em que ele aparece.
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { Item } from '../motor';
import { fecharGesto, mudar, novoGesto, useEstudio } from './estado';
import { aoTrocarRecurso, vivo } from './motorVivo';

const NOMES_JUNTA: Record<string, string> = { cabeca: 'Topo da cabeça', pescoco: 'Pescoço', ombroE: 'Ombro esquerdo', maoE: 'Mão esquerda', ombroD: 'Ombro direito', maoD: 'Mão direita', quadrilE: 'Quadril esquerdo', peE: 'Pé esquerdo', quadrilD: 'Quadril direito', peD: 'Pé direito', olhoE: 'Olho esquerdo', olhoD: 'Olho direito', boca: 'Boca' };
const OSSOS = [['cabeca', 'pescoco'], ['ombroE', 'maoE'], ['ombroD', 'maoD'], ['quadrilE', 'peE'], ['quadrilD', 'peD']];
type P = [number, number];
export function Juntas({ item }: { item: Item }) {
  const p = useEstudio((s) => s.receita.personagens.find((x) => x.id === item.personagem)), pose = p?.poses.find((x) => x.id === item.pose), alvo = pose ?? p, base = `personagens.${item.personagem}.${pose ? `poses.${pose.id}.` : ''}`;
  const tela = useRef<HTMLCanvasElement>(null), svg = useRef<SVGSVGElement>(null), qual = useRef<string | null>(null), gesto = useRef(''), [ativo, setAtivo] = useState(''), [, repintar] = useState(0);
  useEffect(() => aoTrocarRecurso(() => repintar((n) => n + 1)), []);
  const q = alvo && vivo.motor?.recorteDe(alvo.arquivo), L = q?.limites;
  useEffect(() => { const c = tela.current; if (!c || !q || !L) return; const w = (L.x1 - L.x0) * q.tela.width, h = (L.y1 - L.y0) * q.tela.height; c.width = w; c.height = h; c.getContext('2d')!.drawImage(q.tela, L.x0 * q.tela.width, L.y0 * q.tela.height, w, h, 0, 0, w, h); });
  if (!alvo || !L) return null;
  const pontos: Record<string, P | null> = { ...alvo.pontos, olhoE: alvo.olhoE, olhoD: alvo.olhoD, boca: alvo.boca } as Record<string, P | null>, W = 300, H = (W * (L.y1 - L.y0)) / (L.x1 - L.x0), rosto = (k: string) => k === 'olhoE' || k === 'olhoD' || k === 'boca';
  const por = (k: string, x: number, y: number) => { const v = [x, y].map((n) => +Math.max(0, Math.min(1, n)).toFixed(3)); mudar(rosto(k) ? { [base + k]: v } : { [`${base}pontos.${k}.0`]: v[0], [`${base}pontos.${k}.1`]: v[1] }, gesto.current); };
  const mover = (e: PointerEvent<SVGSVGElement>) => { if (!qual.current) return; const m = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse()); por(qual.current, m.x / W, m.y / H); };
  const faltam = (['olhoE', 'olhoD', 'boca'] as const).filter((k) => !pontos[k]);
  return <div className="juntas"><p className="bm-fraco">Arraste cada ponto até o lugar certo. {ativo ? <b>{NOMES_JUNTA[ativo]}</b> : null}</p>
    <div className="juntas-quadro" style={{ aspectRatio: `${W}/${H}` }}><canvas ref={tela} aria-hidden="true" /><svg ref={svg} viewBox={`0 0 ${W} ${H}`} onPointerMove={mover} onPointerUp={() => { qual.current = null; fecharGesto(); }}>
      {OSSOS.map(([a, b]) => <line key={a} x1={pontos[a]![0] * W} y1={pontos[a]![1] * H} x2={pontos[b]![0] * W} y2={pontos[b]![1] * H} />)}
      {Object.entries(pontos).map(([k, v]) => v && <circle key={k} className={rosto(k) ? 'rosto' : ''} cx={v[0] * W} cy={v[1] * H} r={rosto(k) ? 6 : 8} tabIndex={0} role="slider" aria-label={NOMES_JUNTA[k]} aria-valuenow={Math.round(v[0] * 100)} onFocus={() => setAtivo(k)} onPointerEnter={() => !qual.current && setAtivo(k)}
        onPointerDown={(e) => { gesto.current = novoGesto('juntas'); qual.current = k; setAtivo(k); svg.current!.setPointerCapture(e.pointerId); }} onKeyDown={(e) => { const d = ({ ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] } as Record<string, P>)[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); gesto.current = 'juntas-tecla-' + k; por(k, v[0] + d[0], v[1] + d[1]); } }} />)}
    </svg></div>
    <div className="bm-fila">{faltam.map((k) => <button type="button" key={k} className="bm-botao" onClick={() => mudar({ [base + k]: k === 'boca' ? [0.5, 0.28] : [k === 'olhoE' ? 0.44 : 0.56, 0.18] }, novoGesto('juntas'))}>Marcar {NOMES_JUNTA[k].toLowerCase()}</button>)}{(['olhoE', 'olhoD', 'boca'] as const).filter((k) => pontos[k]).map((k) => <button type="button" key={k} className="bm-botao limpo" onClick={() => mudar({ [base + k]: null }, novoGesto('juntas'))}>Tirar {NOMES_JUNTA[k].toLowerCase()}</button>)}</div></div>;
}
