import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Lock, LockOpen, Plus, Trash2 } from 'lucide-react';
import { linhaDoTempo } from '../motor';
import { aoDesenhar, aoTrocarRecurso, vivo } from './motorVivo';
import { alvoDe, apagarSelecao, baseDe, camadaDe, camadasDa, descansoDe, duplicarCena, irParaCena, itemLivre, moverCamada, moverCena, mudar, nomeDe, novaCena, novoGesto, removerCena, selecionar, useEstudio } from './estado';
import { Biblioteca } from './Biblioteca';
import { num } from '../comum/util';

const ABAS = [['cenas', 'Cenas'], ['camadas', 'Camadas'], ['biblioteca', 'Biblioteca']] as const;
export function Cenas() {
  const [aba, setAba] = useState<(typeof ABAS)[number][0]>('cenas');
  return <nav className="cenas" data-alvo="cenas" aria-label="Cenas, camadas e biblioteca"><div className="bm-abas" role="tablist">{ABAS.map(([a, r]) => <button key={a} role="tab" aria-selected={aba === a} onClick={() => setAba(a)}>{r}</button>)}</div>
    <div className="cenas-corpo" role="tabpanel">{aba === 'cenas' ? <ListaCenas /> : aba === 'camadas' ? <Camadas /> : <Biblioteca />}</div></nav>;
}

function ListaCenas() {
  const { receita, cena } = useEstudio(), lista = useRef<HTMLOListElement>(null), n = receita.cenas.length, { largura: L, altura: A } = receita.formato;
  useEffect(() => { // miniaturas saem do próprio motor, uma por vez, quando a pessoa para de mexer
    let fim = false, espera = 0;
    const fazer = (k: number) => { const e = useEstudio.getState(), m = vivo.motor; if (fim || !m || e.tocando) return; const it = linhaDoTempo(e.receita).itens; if (k >= it.length) return; const alvo = lista.current?.querySelectorAll('canvas')[k], g = alvo?.getContext('2d'); if (g) { m.desenhar(descansoDe(it[k])); g.imageSmoothingQuality = 'high'; g.drawImage(m.render.canvas as HTMLCanvasElement, 0, 0, alvo!.width, alvo!.height); m.desenhar(e.t); } espera = window.setTimeout(() => fazer(k + 1), 30); };
    const marcar = () => { clearTimeout(espera); espera = window.setTimeout(() => fazer(0), 500); };
    marcar(); const a = useEstudio.subscribe((x, y) => { if (x.receita !== y.receita || (y.tocando && !x.tocando)) marcar(); }); let ligou = !!vivo.motor; const b = aoDesenhar(() => { if (!ligou) { ligou = true; marcar(); } });
    const c = aoTrocarRecurso(marcar);
    return () => { fim = true; clearTimeout(espera); a(); b(); c(); };
  }, []);
  return <><ol ref={lista}>{receita.cenas.map((c, k) => <li key={c.id}><button aria-current={c.id === cena || undefined} onClick={() => irParaCena(c.id)}><canvas width={Math.round(142 * Math.min(1, L / A))} height={Math.round(142 * Math.min(1, A / L))} style={{ aspectRatio: `${L}/${A}` }} aria-hidden="true" /><span><b>{k + 1}. {`${c.texto.linha} ${c.texto.destaque}`.trim() || c.itens.find((i) => i.texto)?.texto || 'Sem texto'}</b><small className="bm-num">{num(c.duracao)} s</small></span></button>
    {c.id === cena && <div className="acoes-cena"><button className="bm-botao limpo icone" disabled={!k} aria-label="Mover para antes" title="Mover para antes" onClick={() => moverCena(c.id, k - 1)}><ArrowUp size={16} /></button><button className="bm-botao limpo icone" disabled={k === n - 1} aria-label="Mover para depois" title="Mover para depois" onClick={() => moverCena(c.id, k + 1)}><ArrowDown size={16} /></button><button className="bm-botao limpo icone" aria-label="Duplicar cena" title="Duplicar cena" onClick={() => duplicarCena(c.id)}><Copy size={16} /></button><button className="bm-botao limpo icone" disabled={n < 2} aria-label="Remover cena" title="Remover cena" onClick={() => removerCena(c.id)}><Trash2 size={16} /></button></div>}</li>)}</ol>
    <button className="bm-botao" onClick={() => novaCena()}><Plus size={16} aria-hidden="true" />Nova cena</button></>;
}

function Camadas() {
  const { receita, cena, alvos } = useEstudio(), c = receita.cenas.find((x) => x.id === cena)!, lista = [...camadasDa(c)].reverse();
  const dado = (k: string) => (itemLivre(k, c) ?? c.partes[k as 'texto'])!, trocar = (k: string, campo: 'oculto' | 'travado') => mudar({ [`${baseDe(cena, alvoDe(k))}.${campo}`]: !dado(k)[campo] }, novoGesto(campo));
  return <><p className="bm-fraco">A primeira da lista fica na frente.</p><ul className="camadas">{lista.map((k, i) => { const a = alvoDe(k), d = dado(k), marcada = alvos.some((x) => camadaDe(x) === k), nome = k === 'texto' ? 'Texto principal' : nomeDe(a, c); return <li key={k} className={`${marcada ? 'atual' : ''} ${d.oculto ? 'oculta' : ''}`}>
    <button className="nome" aria-pressed={marcada} onClick={(e) => { useEstudio.setState({ tocando: false }); selecionar(a, e.shiftKey || e.ctrlKey || e.metaKey); }}>{nome}</button>
    <button className="bm-botao limpo icone" title={d.oculto ? 'Mostrar' : 'Esconder'} aria-label={`${d.oculto ? 'Mostrar' : 'Esconder'} ${nome}`} onClick={() => trocar(k, 'oculto')}>{d.oculto ? <EyeOff size={15} /> : <Eye size={15} />}</button>
    <button className="bm-botao limpo icone" title={d.travado ? 'Destravar' : 'Travar'} aria-label={`${d.travado ? 'Destravar' : 'Travar'} ${nome}`} onClick={() => trocar(k, 'travado')}>{d.travado ? <Lock size={15} /> : <LockOpen size={15} />}</button>
    {marcada && alvos.length === 1 && <div className="acoes-cena"><button className="bm-botao limpo icone" disabled={!i} title="Trazer para a frente" aria-label="Trazer para a frente" onClick={() => moverCamada(k, 1)}><ArrowUp size={16} /></button><button className="bm-botao limpo icone" disabled={i === lista.length - 1} title="Mandar para trás" aria-label="Mandar para trás" onClick={() => moverCamada(k, -1)}><ArrowDown size={16} /></button><button className="bm-botao limpo icone" title="Apagar" aria-label={`Apagar ${nome}`} onClick={apagarSelecao}><Trash2 size={16} /></button></div>}</li>; })}</ul></>;
}
