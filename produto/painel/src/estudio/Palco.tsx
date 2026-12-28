import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as PE } from 'react';
import { AREA_SEGURA } from '../motor';
import { aoDesenhar, arquivoNovo, ligarMotor, vivo } from './motorVivo';
import { adicionarItens, camadaDe, cenaAtual, criarNota, ehItem, fecharGesto, itemLivre, mudar, nomeDe, novoGesto, selecionar, useEstudio, type Alvo, type Valores } from './estado';
import { encaixar, giro, preso, unir, type Caixa, type Guia } from './geometria';
import { falhou } from '../comum/pecas';
import { limitar, num } from '../comum/util';
import { TIPO_ARRASTO, type DaBiblioteca } from './Biblioteca';

const doTexto = (a: string | null) => a === 'linha' || a === 'destaque';
const CAMPO: Record<string, string> = { linha: 'texto.linha', destaque: 'texto.destaque', etiqueta: 'etiqueta' }, MAX: Record<string, number> = { linha: 48, destaque: 36, etiqueta: 34 };
const campoTexto = (a: Alvo) => CAMPO[a] ?? (itemLivre(a)?.tipo === 'texto' ? `itens.${a}.texto` : undefined);
type Gesto = 'mover' | 'escala' | 'giro' | 'lado' | 'pe';
type Conta = { dx?: number; dy?: number; r?: number; graus?: number; largura?: number; altura?: number };

/** Traduz mover, escalar e girar para os campos da receita. Os mesmos dos controles à direita. */
function valoresDe(alvo: Alvo, tipo: Gesto, a: Conta, solto: boolean, ini = cenaAtual()): Valores {
  const p = `cenas.${ini.id}.`, i = itemLivre(alvo, ini);
  if (i) { const q = `${p}itens.${alvo}.`, L = vivo.motor!.receita.formato;
    if (tipo === 'mover') return { [q + 'x']: Math.round(limitar(i.x + a.dx!, -L.largura * 0.5, L.largura * 1.5)), [q + 'y']: Math.round(limitar(i.y + a.dy!, -L.altura * 0.5, L.altura * 1.5)) };
    if (tipo === 'escala') return { [q + 'escala']: preso('itemEscala', i.escala * a.r!, 2) };
    if (tipo === 'lado') return { [q + 'largura']: preso('itemLargura', a.largura! / i.escala) };
    if (tipo === 'pe') return { [q + 'altura']: preso('itemLargura', a.altura! / i.escala) };
    return { [q + 'rotacao']: giro(i.rotacao + a.graus!, solto) }; }
  if (alvo === 'imagem' && ini.imagem) { const m = ini.imagem;
    if (tipo === 'mover') return { [p + 'imagem.x']: preso('imagemX', m.x + a.dx!), [p + 'imagem.y']: preso('imagemY', m.y + a.dy!) };
    if (tipo === 'escala') return { [p + 'imagem.escala']: preso('imagemEscala', m.escala * a.r!, 2) };
    return { [p + 'imagem.rotacao']: giro(m.rotacao + a.graus!, solto) }; }
  if (tipo === 'giro') { const parte = camadaDe(alvo) as 'texto'; return { [`${p}partes.${parte}.rotacao`]: giro(ini.partes[parte].rotacao + a.graus!, solto) }; }
  if (doTexto(alvo)) return tipo === 'mover' ? { [p + 'texto.x']: preso('textoX', ini.texto.x + a.dx!), [p + 'texto.y']: preso('textoY', ini.texto.y + a.dy!) } : tipo === 'escala' ? { [p + 'texto.tamanho']: preso('textoTamanho', ini.texto.tamanho * a.r!, 2) } : {};
  if (alvo === 'forma') return tipo === 'mover' ? { [p + 'forma.dx']: preso('formaD', ini.forma.dx + a.dx!), [p + 'forma.dy']: preso('formaD', ini.forma.dy + a.dy!) } : tipo === 'escala' ? { [p + 'forma.tamanho']: preso('formaTamanho', ini.forma.tamanho * a.r!) } : {};
  return {};
}
const caixasAgora = () => { const e = useEstudio.getState(); return vivo.motor ? (vivo.motor.caixas(e.t) as (Caixa & { cena?: string; visivel?: boolean })[]).filter((x) => !x.cena || x.cena === e.cena) : []; };
const caixaDo = (a: string | null, cs: Caixa[]) => { const x = cs.filter((c) => (doTexto(a) ? doTexto(c.alvo) : c.alvo === a)); return x.length ? (doTexto(a) ? { ...unir(x), rotacao: x[0].rotacao } : x[0]) : null; };
const envolver = (c: Caixa): Caixa => { const g = (c.rotacao * Math.PI) / 180, s = Math.abs(Math.sin(g)), k = Math.abs(Math.cos(g)); return { ...c, largura: c.largura * k + c.altura * s, altura: c.largura * s + c.altura * k, rotacao: 0 }; };
/** Um item alinha com o quadro; vários alinham entre si. */
export function alinhar(eixo: 'x' | 'y', onde: -1 | 0 | 1) {
  const e = useEstudio.getState(), f = e.receita.formato, cs = caixasAgora(), l = e.alvos.map((a) => [a, caixaDo(a, cs)] as const).filter((x) => x[1]).map(([a, c]) => [a, envolver(c!)] as const); if (!l.length) return;
  const q = l.length > 1 ? unir(l.map((x) => x[1])) : { alvo: '', x: f.largura / 2, y: f.altura / 2, largura: f.largura - 120, altura: f.altura - 2 * Math.round(f.altura * 0.155), rotacao: 0 }, m = eixo === 'x' ? 'largura' : 'altura', linha = q[eixo] + (onde * q[m]) / 2;
  mudar(Object.assign({}, ...l.map(([a, c]) => { const d = linha - (onde * c[m]) / 2 - c[eixo]; return valoresDe(a, 'mover', { dx: eixo === 'x' ? d : 0, dy: eixo === 'y' ? d : 0 }, true); })), novoGesto('alinhar'));
}

export function Palco() {
  const canvas = useRef<HTMLCanvasElement>(null), svg = useRef<SVGSVGElement>(null), ultima = useRef<Caixa | null | undefined>(null), arrasto = useRef<null | ((e: PointerEvent) => void)>(null), aoSoltar = useRef<null | (() => void)>(null);
  const [caixas, setCaixas] = useState<Caixa[]>([]), [guias, setGuias] = useState<Guia[]>([]), [erro, setErro] = useState(''), [pronto, setPronto] = useState(false), [leitura, setLeitura] = useState(''), [soltando, setSoltando] = useState(false), [laco, setLaco] = useState<null | { x: number; y: number; w: number; h: number }>(null);
  const { alvo, alvos, tocando, editando, segura, pondoNota, cena, notas, notaAberta, receita } = useEstudio(), { largura: L, altura: A } = receita.formato, mx = L * 0.15, my = A * 0.15, c = receita.cenas.find((x) => x.id === cena)!;
  const preso_ = (a: Alvo) => (itemLivre(a, c) ?? c.partes[camadaDe(a) as 'texto'])?.travado;

  useEffect(() => { let desligar: (() => void) | undefined, saiu = false; ligarMotor(canvas.current!).then((d) => { if (saiu) d(); else { desligar = d; setPronto(true); } }, (e) => setErro(String(e.message ?? e))); return () => { saiu = true; desligar?.(); }; }, []);
  useEffect(() => { let antes = ''; const ler = () => { const e = useEstudio.getState(); if (!vivo.motor || e.tocando) return; const l = caixasAgora().filter((x) => x.visivel !== false || e.alvos.includes(x.alvo)), k = JSON.stringify(l); if (k !== antes) { antes = k; setCaixas(l); } }; ler(); const fim = aoDesenhar(ler), sel = useEstudio.subscribe((n, a) => { if (n.alvos !== a.alvos) ler(); }); return () => { fim(); sel(); }; }, [pronto]);

  const ponto = (e: { clientX: number; clientY: number }) => { const m = svg.current!.getScreenCTM()!.inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: p.x, y: p.y }; };
  const sel = !tocando && alvos.length === 1 ? caixaDo(alvo, caixas) : null, item = itemLivre(alvo, c);

  function comecar(e: PE, a: Alvo, tipo: Gesto) {
    if (e.button) return; e.preventDefault(); e.stopPropagation(); const st = useEstudio.getState(), somar = e.shiftKey || e.ctrlKey || e.metaKey;
    if (tipo === 'mover') { if (somar) return selecionar(a, true); if (!st.alvos.some((x) => camadaDe(x) === camadaDe(a))) selecionar(a); else if (st.alvos.length === 1) selecionar(a); (e.currentTarget as SVGElement).focus?.({ preventScroll: true }); }
    const lista = useEstudio.getState().alvos.filter((x) => x !== 'etiqueta' && !preso_(x)), varios = lista.length > 1; if (!lista.length) return;
    const minhas = lista.map((x) => caixaDo(x, caixas)!).filter(Boolean), b = varios ? unir(minhas.map(envolver)) : caixaDo(a, caixas)!, ini = structuredClone(cenaAtual()), p0 = ponto(e), gesto = novoGesto(a + tipo), outras = caixas.filter((x) => !lista.some((l) => camadaDe(l) === camadaDe(x.alvo))); let andou = false;
    const ancora = doTexto(a) && !varios ? { x: b.x - b.largura / 2, y: b.y - b.altura / 2 } : { x: b.x, y: b.y }, d0 = Math.max(20, Math.hypot(p0.x - ancora.x, p0.y - ancora.y)), g0 = Math.atan2(p0.y - b.y, p0.x - b.x), alvoDom = svg.current!, limiar = e.pointerType === 'mouse' ? 4 : 10, rad = (b.rotacao * Math.PI) / 180;
    aoSoltar.current = () => { if (!andou && varios && tipo === 'mover') selecionar(a); };
    arrasto.current = (m) => { const p = ponto(m), solto = m.altKey; let k: Conta;
      if (!andou && Math.hypot(p.x - p0.x, p.y - p0.y) < limiar) return; if (!andou) { andou = true; alvoDom.setPointerCapture(e.pointerId); } // só captura depois de andar, senão os dois cliques se perdem; clique com a mão trêmula não vira mudança
      if (tipo === 'mover') { let dx = p.x - p0.x, dy = p.y - p0.y; if (m.shiftKey) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0); const r = encaixar(envolver(b), dx, dy, outras.map(envolver), solto, receita.formato); setGuias(r.guias); k = m.shiftKey ? { dx: dx && r.dx, dy: dy && r.dy } : r; }
      else if (tipo === 'escala') k = { r: Math.hypot(p.x - ancora.x, p.y - ancora.y) / d0 };
      else if (tipo === 'giro') k = { graus: ((Math.atan2(p.y - b.y, p.x - b.x) - g0) * 180) / Math.PI };
      else { const dx = p.x - b.x, dy = p.y - b.y; k = { largura: Math.max(20, 2 * (dx * Math.cos(rad) + dy * Math.sin(rad))), altura: Math.max(20, 2 * (dy * Math.cos(rad) - dx * Math.sin(rad))) }; }
      const v: Valores = Object.assign({}, ...lista.map((x) => valoresDe(x, tipo, k, solto, ini))); mudar(v, gesto);
      setLeitura(varios ? `${lista.length} itens` : Object.entries(v).map(([c, x]) => `${{ x: 'X', y: 'Y', dx: 'X', dy: 'Y', escala: 'Escala', tamanho: 'Tamanho', rotacao: 'Giro', largura: 'Largura', altura: 'Altura' }[c.split('.').at(-1)!]} ${num(x as number, Number.isInteger(x) ? 0 : 2)}`).join('  '));
    };
  }
  function lacar(e: PE) { // arrastar no vazio seleciona o que a caixa tocar
    const p0 = ponto(e); let q: typeof laco = null; e.preventDefault(); if (!e.shiftKey) selecionar(null);
    arrasto.current = (m) => { const p = ponto(m); if (!q && Math.hypot(p.x - p0.x, p.y - p0.y) < 12) return; svg.current!.setPointerCapture(e.pointerId); q = { x: Math.min(p.x, p0.x), y: Math.min(p.y, p0.y), w: Math.abs(p.x - p0.x), h: Math.abs(p.y - p0.y) }; setLaco(q); };
    aoSoltar.current = () => { setLaco(null); if (!q) return; const r = q, l = [...new Set(caixas.map(envolver).filter((c) => Math.abs(c.x - r.x - r.w / 2) < (c.largura + r.w) / 2 && Math.abs(c.y - r.y - r.h / 2) < (c.altura + r.h) / 2 && !preso_(c.alvo)).map((c) => (c.alvo === 'destaque' ? 'linha' : c.alvo)))]; if (l.length) useEstudio.setState({ alvos: l, alvo: l.at(-1)!, aba: 'cena' }); };
  }
  const mover = (e: PE) => arrasto.current?.(e.nativeEvent);
  const soltar = () => { if (arrasto.current) { arrasto.current = null; const f = aoSoltar.current; aoSoltar.current = null; setGuias([]); setLeitura(''); fecharGesto(); f?.(); } };

  function teclas(e: KeyboardEvent, a: Alvo) {
    if (e.ctrlKey || e.metaKey) return;
    const n = e.shiftKey ? 1 : 10, d = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }[e.key], [tipo, k]: [Gesto, Conta | null] = d ? ['mover', { dx: d[0], dy: d[1] }] : e.key === '+' || e.key === '=' ? ['escala', { r: 1.05 }] : e.key === '-' ? ['escala', { r: 1 / 1.05 }] : e.key === '[' || e.key === ']' ? ['giro', { graus: e.key === '[' ? -5 : 5 }] : ['mover', null];
    if (e.key === 'Enter' && campoTexto(a)) { e.preventDefault(); e.stopPropagation(); selecionar(a); useEstudio.setState({ editando: a }); return; } if (!k) return;
    e.preventDefault(); e.stopPropagation(); const st = useEstudio.getState(); if (!st.alvos.some((x) => camadaDe(x) === camadaDe(a))) selecionar(a);
    const v = Object.assign({}, ...useEstudio.getState().alvos.filter((x) => !preso_(x)).map((x) => valoresDe(x, tipo, k, true))); if (Object.keys(v).length) mudar(v, 'tecla' + a + e.key);
  }
  async function receberArquivo(f: File, p: { x: number; y: number }) {
    try { const c = cenaAtual(), sobre = caixas.find((k) => (k.alvo === 'imagem' || itemLivre(k.alvo)?.tipo === 'imagem') && Math.abs(p.x - k.x) < k.largura / 2 && Math.abs(p.y - k.y) < k.altura / 2), caminho = await arquivoNovo(c.id.replace(/[^a-z0-9-]/g, ''), f);
      if (sobre) { mudar({ [`cenas.${c.id}.${ehItem(sobre.alvo) ? `itens.${sobre.alvo}` : 'imagem'}.arquivo`]: caminho }, novoGesto('trocar')); selecionar(sobre.alvo); }
      else adicionarItens([{ tipo: 'imagem', arquivo: caminho, x: Math.round(p.x), y: Math.round(p.y), tratamento: c.imagem?.tratamento ?? 'original' }]);
    } catch (e) { falhou('A imagem não entrou')(e); }
  }
  const ordem: Alvo[] = [...caixas].reverse().map((c) => c.alvo), daCena = notas.notas.filter((n) => n.cena === cena), achada = editando ? caixas.find((c) => c.alvo === editando) : undefined, emEdicao = editando ? achada ?? ultima.current : null; // campo vazio some do palco, mas continua editável
  ultima.current = emEdicao;
  const alca = (i: number, j: number, tipo: Gesto) => <g key={`${tipo}${i}${j}`} className="alca" style={{ cursor: tipo === 'lado' ? 'ew-resize' : tipo === 'pe' ? 'ns-resize' : i === j ? 'nwse-resize' : 'nesw-resize' }} onPointerDown={(e) => comecar(e, alvo!, tipo)}><circle cx={sel!.x + (i * sel!.largura) / 2} cy={sel!.y + (j * sel!.altura) / 2} r={tipo === 'escala' ? 52 : 36} className="area" />{tipo === 'escala' ? <rect x={sel!.x + (i * sel!.largura) / 2 - 16} y={sel!.y + (j * sel!.altura) / 2 - 16} width="32" height="32" /> : <circle cx={sel!.x + (i * sel!.largura) / 2} cy={sel!.y + (j * sel!.altura) / 2} r="15" />}</g>;
  const s = AREA_SEGURA, seg = L / A < 0.7 ? { t: s.topo, b: s.base, l: s.lados } : { t: Math.round(A * 0.05), b: Math.round(A * 0.05), l: Math.round(L * 0.05) };
  return <main data-alvo="palco" className={`palco ${soltando ? 'soltando' : ''}`} aria-label="Palco" onPointerDown={(e) => { if (e.target === e.currentTarget) selecionar(null); }}
    onDragOver={(e) => { if (e.dataTransfer.types.includes('Files') || e.dataTransfer.types.includes(TIPO_ARRASTO)) { e.preventDefault(); setSoltando(true); } }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setSoltando(false); }} onDrop={(e) => { e.preventDefault(); setSoltando(false); const f = e.dataTransfer.files[0], p = ponto(e), d = e.dataTransfer.getData(TIPO_ARRASTO); if (f) receberArquivo(f, p); else if (d) adicionarItens([{ ...(JSON.parse(d) as DaBiblioteca), x: Math.round(p.x), y: Math.round(p.y) }]); }}>
    <div className="moldura" style={{ '--lado': L / A } as any}>
      <canvas ref={canvas} />
      {!pronto && !erro && <p className="palco-aviso">Preparando a prévia…</p>}
      {erro && <p className="palco-aviso">O motor não abriu neste navegador: {erro}</p>}
      <svg ref={svg} viewBox={`${-mx} ${-my} ${L + 2 * mx} ${A + 2 * my}`} className={pondoNota ? 'nota' : ''} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
        onPointerDown={(e) => { if (pondoNota) { const p = ponto(e), k = caixas.find((k) => Math.abs(p.x - k.x) < k.largura / 2 && Math.abs(p.y - k.y) < k.altura / 2), it = k && itemLivre(k.alvo); e.preventDefault(); criarNota(p.x, p.y, k?.alvo === 'imagem' || it?.tipo === 'imagem' ? 'imagem' : k && k.alvo !== 'forma' && it?.tipo !== 'forma' ? 'texto' : undefined); } else if (tocando) useEstudio.setState({ tocando: false }); else if (e.target === svg.current && !e.button) lacar(e); }}>
        {segura && <path className="segura" fillRule="evenodd" d={`M0 0H${L}V${A}H0Z M${seg.l} ${seg.t}H${L - seg.l}V${A - seg.b}H${seg.l}Z`} />}
        {!tocando && !pondoNota && ordem.map((a) => { const k = caixas.find((x) => x.alvo === a)!, tr = preso_(a), marcado = alvos.some((x) => camadaDe(x) === camadaDe(a)); return <rect key={a} className={`pega ${marcado && alvos.length > 1 ? 'junto' : ''} ${tr ? 'travada' : ''}`} role="button" tabIndex={tr ? -1 : 0} aria-label={`${nomeDe(a, c)}. Setas movem, mais e menos mudam o tamanho, colchetes giram${campoTexto(a) ? ', Enter edita o texto' : ''}.`} aria-pressed={marcado}
          x={k.x - k.largura / 2} y={k.y - k.altura / 2} width={k.largura} height={k.altura} transform={`rotate(${k.rotacao} ${k.x} ${k.y})`} onPointerDown={(e) => comecar(e, a, 'mover')} onDoubleClick={() => { if (campoTexto(a)) useEstudio.setState({ alvo: a, alvos: [a], editando: a }); }} onKeyDown={(e) => teclas(e, a)} />; })}
        {sel && !pondoNota && alvo && <g transform={`rotate(${sel.rotacao} ${sel.x} ${sel.y})`} className="selecao">
          <rect x={sel.x - sel.largura / 2} y={sel.y - sel.altura / 2} width={sel.largura} height={sel.altura} />
          {alvo !== 'etiqueta' && !preso_(alvo) && <>{item && (item.tipo === 'texto' || item.tipo === 'forma') && alca(1, 0, 'lado')}{item?.tipo === 'forma' && alca(0, 1, 'pe')}
            {(doTexto(alvo) ? [[1, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]]).map(([i, j]) => alca(i, j, 'escala'))}
            <g className="alca giro" onPointerDown={(e) => comecar(e, alvo, 'giro')}><line x1={sel.x} x2={sel.x} y1={sel.y - sel.altura / 2} y2={sel.y - sel.altura / 2 - 80} /><circle cx={sel.x} cy={sel.y - sel.altura / 2 - 80} r="50" className="area" /><circle cx={sel.x} cy={sel.y - sel.altura / 2 - 80} r="20" /></g></>}
        </g>}
        {laco && <rect className="laco" x={laco.x} y={laco.y} width={laco.w} height={laco.h} />}
        {guias.map((x) => (x.eixo === 'x' ? <line key={'x' + x.em} className="guia" x1={x.em} x2={x.em} y1="0" y2={A} /> : <line key={'y' + x.em} className="guia" x1="0" x2={L} y1={x.em} y2={x.em} />))}
      </svg>
      {emEdicao && <EditarTexto key={editando} alvo={editando!} c={emEdicao} A={A} />}
      {!tocando && daCena.map((n) => <button key={n.id} className={`bm-pino ${n.situacao}`} style={{ '--x': (n.x / L) * 100, '--y': (n.y / A) * 100 } as any} aria-pressed={notaAberta === n.id} aria-label={`Nota ${notas.notas.indexOf(n) + 1}: ${n.texto || 'sem texto'}`} onClick={() => useEstudio.setState({ aba: 'notas', notaAberta: n.id })}>{notas.notas.indexOf(n) + 1}</button>)}
      {leitura && <output className="leitura">{leitura}</output>}
    </div>
    {soltando && <p className="palco-aviso">Solte para pôr na cena, ou sobre uma imagem para trocar</p>}
  </main>;
}

function EditarTexto({ alvo, c, A }: { alvo: Alvo; c: Caixa; A: number }) {
  const campo = campoTexto(alvo)!, valor = useEstudio((s) => { const x: any = s.receita.cenas.find((k) => k.id === s.cena); return campo.split('.').reduce((o, k) => (Array.isArray(o) ? o.find((y) => y.id === k) : o?.[k]), x) as string; }) ?? '', gesto = useRef(novoGesto('texto')), ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null), livre = ehItem(alvo);
  useEffect(() => { ref.current!.focus(); ref.current!.select(); }, []);
  const fim = () => { fecharGesto(); useEstudio.setState({ editando: null }); }, Campo = livre ? 'textarea' : 'input';
  return <Campo ref={ref as any} type={livre ? undefined : 'text'} rows={livre ? 2 : undefined} className="editar-texto" aria-label={nomeDe(alvo)} maxLength={MAX[alvo] ?? 240} value={valor} style={{ top: `${Math.min(88, ((c.y + c.altura / 2) / A) * 100)}%` }} onChange={(e: any) => mudar({ [`cenas.${useEstudio.getState().cena}.${campo}`]: e.target.value }, gesto.current)} onBlur={fim} onKeyDown={(e: any) => { e.stopPropagation(); if ((e.key === 'Enter' && !(livre && e.shiftKey)) || e.key === 'Escape') fim(); }} />;
}
