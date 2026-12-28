// Estúdio dos vídeos de cenas programadas. A pessoa muda textos, tempos, cores e sons; o desenho se pede ao Claude.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { create } from 'zustand';
import { Pause, Play, Redo2, Trash2, Undo2 } from 'lucide-react';
import { ajustarCenas, ajustesVazios, carregarCenas, conferirCenas, exportarCenas, FONTES, lerCena, NOMES, PalcoVivo, SONS_PRONTOS, TRILHAS_PRONTAS, tempoCenas, type CenaProgramada, type RecursosCenas, type SomDeCena, type VideoCenas } from '../motor';
import { api } from '../api';
import { aoFecharApp, aoMudarArquivo, marcarVersao, useVideo } from '../video';
import type { Ajustes, Nota, Notas } from '../tipos';
import { avisar, falhou, Situacao, SoltarArquivo, TextoCopiado } from '../comum/pecas';
import { textoAjustar } from '../comum/pedidos';
import { num, plural, rascunho } from '../comum/util';
import { Baixar, type Saida } from './Exportar';
import { Montagem, poucoMovimento } from './Montagem';

type S = { id: string; base: VideoCenas; video: VideoCenas; ajustes: Ajustes; passado: Ajustes[]; futuro: Ajustes[]; gesto: string; t: number; cena: string; alvo: string; aba: 'cena' | 'video' | 'notas'; tocando: boolean; /** vez da abertura com as peças pulando; 0 é parada */ montar: number; salvo: 'salvo' | 'salvando' | 'erro'; notas: Notas };
const usar = create<S>(() => ({}) as S), g = usar.getState, s = usar.setState;
const igual = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

// ---------- edição, desfazer e gravação ----------
let espera = 0, pendente = false, esperaN = 0, notasPend = false, conta = 0; const gesto = (n: string) => `${n}#${++conta}`;
async function gravarJa() { if (!pendente) return; pendente = false; clearTimeout(espera); const e = g(); try { await api.gravar(e.id, 'ajustes.json', e.ajustes); if (!pendente) s({ salvo: 'salvo' }); } catch (x) { pendente = true; s({ salvo: 'erro' }); avisar('erro', `As edições ainda não foram gravadas: ${(x as Error).message}`); } }
function gravarNotas() { if (!notasPend) return; notasPend = false; const e = g(); api.gravar(e.id, 'notas.json', { ...e.notas, notas: e.notas.notas.filter((n) => n.texto.trim()) }).catch((x) => { notasPend = true; avisar('erro', `As notas não foram gravadas: ${x.message}`); }); }
aoFecharApp(() => { if (g().id) { gravarJa(); gravarNotas(); } });
function por(ajustes: Ajustes) { const e = g(), video = ajustarCenas(e.base, ajustes); s({ ajustes, video, t: Math.min(e.t, tempoCenas(video).total - 0.001), salvo: 'salvando' }); pendente = true; clearTimeout(espera); espera = window.setTimeout(gravarJa, 400); }
function mudar(novos: Record<string, unknown>, ges: string) {
  const e = g(), valores = { ...e.ajustes.valores }; for (const [c, v] of Object.entries(novos)) if (igual(lerCena(e.base, c), v)) delete valores[c]; else valores[c] = v; if (igual(valores, e.ajustes.valores)) return;
  if (ges !== e.gesto) s({ passado: [...e.passado.slice(-199), e.ajustes], futuro: [], gesto: ges }); por({ ...e.ajustes, valores });
}
const desfazer = () => { const e = g(), a = e.passado.at(-1); if (a) { s({ passado: e.passado.slice(0, -1), futuro: [...e.futuro, e.ajustes], gesto: '' }); por(a); } }, refazer = () => { const e = g(), a = e.futuro.at(-1); if (a) { s({ futuro: e.futuro.slice(0, -1), passado: [...e.passado, e.ajustes], gesto: '' }); por(a); } };
const porNotas = (notas: Notas) => { s({ notas }); notasPend = true; clearTimeout(esperaN); esperaN = window.setTimeout(gravarNotas, 500); };
const cenaEm = (t: number) => { const it = tempoCenas(g().video).itens; return it.findLast((i) => t >= i.inicio - 1e-6) ?? it[0]; };
const trecho = (id: string) => tempoCenas(g().video).itens.find((i) => i.cena.id === id)!;
function irPara(t: number, alvo = '') { palco.tocador?.parar(); const x = Math.max(0, Math.min(tempoCenas(g().video).total - 0.001, t)); s({ t: x, cena: cenaEm(x).cena.id, alvo }); }
/** Mostra o texto ou o som no momento em que ele está em cena. */
function selecionar(cena: string, alvo: string) { const { inicio, cena: c } = trecho(cena), tx = c.textos.find((x) => x.id === alvo), so = c.sons.find((x) => x.id === alvo), em = tx ? Math.min(tx.em + 0.6, ((tx.ate ?? c.duracao) + tx.em) / 2 + 0.2, (tx.ate ?? c.duracao) - 0.15) : so ? so.em : c.duracao * 0.6; irPara(inicio + Math.max(0, Math.min(em, c.duracao - 0.04)), alvo); s({ aba: 'cena' }); }

// ---------- palco vivo ----------
let palco = new PalcoVivo(); let rec: RecursosCenas | null = null;
const url = (c: string) => api.url(g().id, c, useVideo.getState().versao(c));
const naoAprovado = () => { const e = useVideo.getState().pasta?.entrega; return !!e && e.estado !== 'aprovado'; };
const nomeCena = (c: CenaProgramada, i: number) => c.nome || `Cena ${i + 1}`;

export function EstudioCenas() {
  const p = useVideo((x) => x.pasta)!, id = useVideo((x) => x.id)!, base = p.video as unknown as VideoCenas, [ok, setOk] = useState(false);
  useEffect(() => { if (!ok) { const ajustes = { ...ajustesVazios(), ...p.ajustes } as Ajustes, video = ajustarCenas(base, ajustes), i = tempoCenas(video).itens[0]; palco = new PalcoVivo(); rec = null; s({ id, base, video, ajustes, passado: [], futuro: [], gesto: '', t: Math.min(0.9, i.fim - 0.05), cena: i.cena.id, alvo: '', aba: 'cena', tocando: false, montar: 0, salvo: 'salvo', notas: p.notas ?? { versao: 1, notas: [], livre: '' } }, true); setOk(true); } else if (!igual(base, g().base)) { const video = ajustarCenas(base, g().ajustes); s({ base, video, cena: video.cenas.some((c) => c.id === g().cena) ? g().cena : video.cenas[0].id, t: Math.min(g().t, tempoCenas(video).total - 0.001) }); } }, [p.video]);
  useEffect(() => () => { gravarJa(); gravarNotas(); palco.fechar(); }, []);
  return ok ? <Aberto /> : null;
}

function Aberto() {
  const { id, video, t, passado, futuro, salvo, notas, tocando, montar } = usar(), imagens = useVideo((x) => x.pasta!.imagens), tela = useRef<HTMLCanvasElement>(null), [carga, setCarga] = useState(0), [erro, setErro] = useState<{ m: string; cena?: string | null } | null>(null), [pedido, setPedido] = useState(''), [saida, setSaida] = useState<Saida | null>(null), mudou = useRef<string[]>([]), topo = document.getElementById('topo-acoes');
  const arqs = JSON.stringify([imagens, video.audio.arquivo, video.fontesProprias, video.cenas.map((c) => [c.voz?.arquivo, c.sons.map((x) => x.arquivo)])]);
  const falha = (e: unknown) => { const d = e as { message: string; cena?: string | null; linha?: number | null }; if (/reaberto|fechado/.test(d.message)) return; setErro({ m: d.message + (d.linha ? ` (cenas.js, linha ${d.linha})` : ''), cena: d.cena }); };
  useEffect(() => { let vivo = true; const m = mudou.current; mudou.current = []; carregarCenas(g().video, imagens, url, rec, m).then((r) => { if (!vivo) return; rec = r; setCarga((n) => n + 1); }, falha); return () => { vivo = false; }; }, [arqs, id]);
  useEffect(() => aoMudarArquivo((c) => { if (c === 'notas.json') api.lerJson<Notas>(id, c).then((d) => { const sit = new Map(d.notas.map((n) => [n.id, n.situacao])); s({ notas: { ...g().notas, notas: g().notas.notas.map((n) => ({ ...n, situacao: sit.get(n.id) ?? n.situacao })) } }); }, () => {}); if (c !== 'cenas.js' && !/^(imagens|audio|fontes|musica)\/[^.].*\.(?!json)/.test(c)) return; mudou.current.push(c); clearTimeout(volta.current); volta.current = window.setTimeout(() => { const m = mudou.current; mudou.current = []; carregarCenas(g().video, useVideo.getState().pasta!.imagens, url, rec, m).then((r) => { rec = r; setCarga((n) => n + 1); }, falha); }, 250); }), [id]); const volta = useRef(0);
  // um quadro por vez: enquanto um está sendo desenhado, só o pedido mais novo espera
  const fila = useRef({ indo: false, quer: null as number | null });
  const desenhar = async (x: number) => { const f = fila.current; f.quer = x; if (f.indo) return; f.indo = true; try { while (f.quer != null) { const q = f.quer; f.quer = null; const b = await palco.quadro(q); tela.current?.getContext('2d')!.drawImage(b, 0, 0, tela.current.width, tela.current.height); b.close(); setErro(null); } } catch (e) { falha(e); } f.indo = false; };
  useEffect(() => { if (!rec) return; palco.definir(video, rec).then(() => { if (!g().tocando) desenhar(g().t); }, falha); if (!g().tocando) return; palco.tocador?.parar(); }, [video, carga]);
  // na primeira vez que o vídeo pronto abre, as peças pulam na tela e o vídeo toca
  useEffect(() => { if (!carga || rascunho.ler(`montagem.${id}`, false)) return; rascunho.gravar(`montagem.${id}`, true); if (!poucoMovimento()) reverMontagem(); }, [carga]);
  const montou = () => { s({ montar: 0 }); if (navigator.userActivation?.hasBeenActive) { irPara(0); tocar(); } }; // sem um clique antes, o navegador não deixa o som tocar
  useEffect(() => { if (rec && !tocando) desenhar(t); }, [t, tocando]);
  const tocar = () => { if (palco.tocador) return palco.tocador.parar(); if (!rec || !tela.current) return; const total = tempoCenas(video).total, de = g().t >= total - 0.06 ? 0 : g().t; s({ tocando: true, alvo: '' }); palco.tocar(de, tela.current, (x) => { const c = cenaEm(x).cena.id; s(c === g().cena ? { t: x } : { t: x, cena: c }); }, (x) => s({ tocando: false, t: x })).catch(falha); };
  useEffect(() => { const f = (e: KeyboardEvent) => { const el = e.target as HTMLElement, digita = el.matches('textarea, input:not([type=range]):not([type=checkbox]), select'); if (document.querySelector('dialog[open]') || digita) return; const k = e.key.toLowerCase(); if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { e.preventDefault(); e.shiftKey || k === 'y' ? refazer() : desfazer(); } else if (e.key === ' ' && !el.matches('button, summary, a')) { e.preventDefault(); tocar(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !el.matches('input')) { e.preventDefault(); irPara(g().t + (e.key === 'ArrowLeft' ? -1 : 1) / g().video.formato.fps); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  const n = notas.notas.filter((x) => x.situacao === 'aberta' && x.texto.trim()).length + (notas.livre.trim() ? 1 : 0), total = tempoCenas(video).total, iErro = erro?.cena ? video.cenas.findIndex((c) => c.id === erro.cena) : -1;
  const baixar = () => { palco.tocador?.parar(); const r = structuredClone(video), falta = [...new Set(rec?.ausentes ?? [])]; setSaida({ id, largura: r.formato.largura, altura: r.formato.altura, total, lista: [...(naoAprovado() ? ['Esta versão ainda não foi aprovada na revisão quadro a quadro.'] : []), ...falta.map((c) => `Falta o arquivo ${c}.`), ...conferirCenas(r).filter((a) => a.grave).map((a) => `Cena ${r.cenas.findIndex((c) => c.id === a.cena) + 1}: ${a.problema}.`)], gerar: async ({ fps, aviso, sinal }) => { await gravarJa(); const { blob, rel } = await exportarCenas(r, await carregarCenas(r, imagens, url, rec), { fps, aviso, sinal }); return { blob, problema: rel.avisos.join('. ') }; } }); };
  return <div className="estudio ec">
    {topo && createPortal(<div className="ferramentas"><button className="bm-botao limpo icone" aria-label="Desfazer" title="Desfazer (Ctrl+Z)" disabled={!passado.length} onClick={desfazer}><Undo2 size={16} /></button><button className="bm-botao limpo icone" aria-label="Refazer" title="Refazer (Ctrl+Shift+Z)" disabled={!futuro.length} onClick={refazer}><Redo2 size={16} /></button><Situacao s={salvo === 'salvo' ? 'pronta' : salvo === 'salvando' ? 'andamento' : 'problema'}>{salvo === 'salvo' ? 'Salvo na pasta' : salvo === 'salvando' ? 'Salvando' : 'Não salvo'}</Situacao>
      <button className="bm-botao" onClick={() => { if (!n) return s({ aba: 'notas' }); gravarJa(); gravarNotas(); setPedido(textoAjustar(id, video.cenas, notas, [])); }}>{n ? `Copiar mudanças (${n})` : 'Quero mudanças'}</button><button className="bm-botao acao" onClick={baixar}>Aprovado, baixar vídeo</button></div>, topo)}
    {erro && <div className="faixa-aviso"><div className="bm-aviso erro"><span>{iErro >= 0 ? `Cena ${iErro + 1}: ` : ''}{erro.m}</span><button className="bm-botao" onClick={() => setPedido(`/estudio ajustar\nVídeo: ${id}\n\nO desenho parou com este erro. Corrija cenas.js e confira com quadros:\n${iErro >= 0 ? `Cena ${iErro + 1} (${erro.cena}): ` : ''}${erro.m}`)}>Pedir a correção</button></div></div>}
    <Lista carga={carga} /><section className="palco" data-alvo="palco"><div className="moldura" style={{ '--lado': video.formato.largura / video.formato.altura } as CSSProperties}><canvas ref={tela} width={video.formato.largura} height={video.formato.altura} onClick={tocar} aria-label="Prévia do vídeo" />{!carga && !erro && <p className="palco-aviso">Abrindo as cenas…</p>}</div>{montar > 0 && rec && <Montagem key={montar} video={video} rec={rec} palco={palco} aoFim={montou} />}</section><Lado /><Tempo tocar={tocar} />
    {saida && <Baixar saida={saida} aoFechar={() => setSaida(null)} />}
    {pedido && <TextoCopiado texto={pedido} passo="Cole na conversa do Claude Code. A versão nova aparece aqui, com as suas edições por cima." aoFechar={() => setPedido('')} />}
  </div>;
}

const reverMontagem = () => { palco.tocador?.parar(); s({ montar: g().montar + 1 }); };

function Lista({ carga }: { carga: number }) {
  const { video, cena } = usar(), prop = video.formato.largura / video.formato.altura, telas = useRef(new Map<string, HTMLCanvasElement>());
  useEffect(() => { if (!carga) return; let vivo = true; const e = setTimeout(async () => { for (const { cena: c, inicio } of tempoCenas(g().video).itens) { while (vivo && g().tocando) await new Promise((r) => setTimeout(r, 400)); const x = telas.current.get(c.id); if (!vivo || !x) return; try { const b = await palco.quadro(inicio + c.duracao * 0.62, { escala: 0.15, completo: false }); x.getContext('2d')!.drawImage(b, 0, 0, x.width, x.height); b.close(); } catch { return; } } }, 500); return () => { vivo = false; clearTimeout(e); }; }, [video, carga]);
  return <nav className="cenas" data-alvo="cenas" aria-label="Cenas"><div className="cenas-corpo"><ol>{video.cenas.map((c, i) => <li key={c.id}><button aria-current={c.id === cena ? 'true' : undefined} onClick={() => selecionar(c.id, '')}><canvas width={Math.round(144 * Math.min(1, prop))} height={Math.round(144 / Math.max(1, prop))} style={{ height: 40 / prop }} ref={(x) => { if (x) telas.current.set(c.id, x); }} /><span><b>{i + 1}. {nomeCena(c, i)}</b><small className="bm-fraco">{num(c.duracao)} s</small></span></button></li>)}</ol></div></nav>;
}

// ---------- lado ----------
function Lado() {
  const { aba, video, cena, notas } = usar(), i = video.cenas.findIndex((c) => c.id === cena), n = notas.notas.filter((x) => x.situacao === 'aberta').length;
  return <aside className="lado" data-alvo="lado" aria-label="Ajustes"><div className="bm-abas" role="tablist">{([['cena', `Cena ${i + 1}`], ['video', 'Vídeo'], ['notas', n ? `Mudanças (${n})` : 'Mudanças']] as const).map(([a, r]) => <button key={a} role="tab" aria-selected={aba === a} onClick={() => s({ aba: a })}>{r}</button>)}</div>
    <div className="campos" role="tabpanel">{aba === 'cena' ? <DaCena key={cena} c={video.cenas[i]} /> : aba === 'video' ? <DoVideo /> : <Mudancas />}</div></aside>;
}
function Numero({ r, v, min, max, passo = 0.05, mudar: m }: { r: string; v: number; min: number; max: number; passo?: number; mudar: (v: number) => void }) {
  const [tx, setTx] = useState<string | null>(null); return <label className="ec-num"><span>{r}</span><input type="number" min={min} max={max} step={passo} value={tx ?? +v.toFixed(2)} onChange={(e) => { setTx(e.target.value); const x = +e.target.value; if (e.target.value && x >= min && x <= max) m(+x.toFixed(3)); }} onBlur={() => setTx(null)} /></label>;
}
function Volume({ r, v, max = 1.5, mudar: m }: { r: string; v: number; max?: number; mudar: (v: number, ges: string) => void }) { const ges = useRef(''); return <label className="ec-vol"><span>{r}</span><output>{Math.round(v * 100)}%</output><input type="range" min={0} max={max} step={0.05} value={v} onPointerDown={() => (ges.current = gesto('volume'))} onChange={(e) => m(+e.target.value, ges.current || 'volume')} /></label>; }
function Cor({ r, v, cores, automatica, mudar: m }: { r: string; v: string | null; cores: Record<string, string>; automatica?: boolean; mudar: (v: string | null, ges: string) => void }) {
  const ges = useRef(''), hex = v ? cores[v] ?? v : null; return <div className="ec-cor" role="group" aria-label={r}><span>{r}</span>{automatica && <button className="bm-botao limpo" aria-pressed={!v} onClick={() => m(null, gesto('cor'))}>Original</button>}{Object.entries(cores).slice(0, 5).map(([k, c]) => <button key={k} className="ec-bola" style={{ background: c }} title={k} aria-label={k} aria-pressed={v === k} onClick={() => m(k, gesto('cor'))} />)}<input type="color" aria-label="Outra cor" title="Outra cor" value={hex ?? cores.papel} onPointerDown={() => (ges.current = gesto('cor'))} onChange={(e) => m(e.target.value, ges.current || 'cor')} /></div>;
}
const nomeDoSom = (x: SomDeCena) => x.nome || (x.tipo ? NOMES[x.tipo] ?? x.tipo : x.arquivo?.split('/').pop()?.replace(/^som-|\.\w+$/g, '').replaceAll('-', ' ')) || 'Som';
async function enviarSom(f: File, nome: string) { const ext = f.name.split('.').pop()!.toLowerCase(); if (!['mp3', 'wav', 'm4a'].includes(ext)) throw Error('Envie MP3, WAV ou M4A.'); const c = `audio/${nome}-${Date.now().toString(36)}.${ext}`; await api.gravar(g().id, c, f); marcarVersao(c); return c; }

function DaCena({ c }: { c: CenaProgramada }) {
  const { alvo, video } = usar(), b = `cenas.${c.id}.`, ges = useRef(''), foco = useRef<HTMLDivElement>(null), avisos = useMemo(() => conferirCenas(video).filter((a) => a.cena === c.id), [video, c.id]);
  useEffect(() => { foco.current?.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }); }, [alvo]);
  const porSons = (sons: SomDeCena[]) => mudar({ [b + 'sons']: sons }, gesto('sons')), um = (x: SomDeCena, d: Partial<SomDeCena>, q = gesto('som')) => { const e = g(), temLista = b + 'sons' in e.ajustes.valores; if (temLista) return mudar({ [b + 'sons']: c.sons.map((y) => (y.id === x.id ? { ...y, ...d } : y)) }, q); mudar(Object.fromEntries(Object.entries(d).map(([k, v]) => [`${b}sons.${x.id}.${k}`, v])), q); };
  return <div className="controles" ref={foco}>
    {avisos.map((a) => <div key={a.problema} className={`bm-aviso ${a.grave ? 'erro' : ''}`}><span>{a.problema[0].toUpperCase() + a.problema.slice(1)}.</span></div>)}
    <div className="ec-dupla"><Numero r="Duração, em segundos" v={c.duracao} min={0.3} max={60} passo={0.1} mudar={(v) => mudar({ [b + 'duracao']: v }, 'duracao' + c.id)} /></div>
    <h3>Textos</h3>{!c.textos.length && <p className="bm-fraco">Esta cena não tem texto na tela.</p>}
    {c.textos.map((x) => { const q = `${b}textos.${x.id}.`; return <section key={x.id} className={`ec-item ${alvo === x.id ? 'sel' : ''}`} onFocus={() => { if (g().alvo !== x.id) selecionar(c.id, x.id); }}>
      <textarea className="baixa" aria-label="Texto" rows={2} maxLength={200} value={x.texto} onFocus={() => (ges.current = gesto('texto'))} onChange={(e) => mudar({ [q + 'texto']: e.target.value }, ges.current)} />
      <div className="ec-dupla"><Numero r="Entra em" v={x.em} min={0} max={c.duracao} mudar={(v) => mudar({ [q + 'em']: v }, 'em' + x.id)} /><Numero r="Sai em" v={x.ate ?? c.duracao} min={0} max={c.duracao} mudar={(v) => mudar({ [q + 'ate']: v >= c.duracao - 0.01 ? null : v }, 'ate' + x.id)} /></div>
      <Volume r="Tamanho" v={x.tamanho} max={2} mudar={(v, k) => mudar({ [q + 'tamanho']: Math.max(0.4, v) }, k)} /><Cor r="Cor do texto" automatica v={x.cor} cores={video.cores} mudar={(v, k) => mudar({ [q + 'cor']: v }, k)} />
      {c.voz && <label className="bm-fila"><input type="checkbox" checked={x.comVoz} onChange={(e) => mudar({ [q + 'comVoz']: e.target.checked }, gesto('voz'))} />Cada palavra entra junto com a voz</label>}</section>; })}
    <h3>Sons</h3><Volume r="Trilha nesta cena" v={c.trilha} mudar={(v, k) => mudar({ [b + 'trilha']: v }, k)} />
    {c.sons.map((x) => <section key={x.id} className={`ec-item ${alvo === x.id ? 'sel' : ''}`}><header><button className="bm-botao limpo" onClick={() => selecionar(c.id, x.id)}><b>{nomeDoSom(x)}</b></button><button className="bm-botao limpo icone" aria-label={`Tirar ${nomeDoSom(x)}`} onClick={() => porSons(c.sons.filter((y) => y.id !== x.id))}><Trash2 size={15} /></button></header>
      <div className="ec-dupla"><Numero r="Toca em" v={x.em} min={0} max={c.duracao} mudar={(v) => um(x, { em: v }, 'som' + x.id)} /></div><Volume r="Volume" v={x.volume} max={2} mudar={(v, k) => um(x, { volume: v }, k)} /></section>)}
    <div className="ec-dupla"><select className="ec-sel" aria-label="Pôr um som pronto" value="" onChange={(e) => { const inicio = trecho(c.id).inicio; porSons([...c.sons, { id: 's' + Date.now().toString(36), tipo: e.target.value as any, arquivo: null, nome: '', em: +Math.max(0, Math.min(c.duracao, g().t - inicio)).toFixed(2), volume: 1, ate: null }]); }}><option value="">Pôr um som pronto</option>{SONS_PRONTOS.map((x) => <option key={x} value={x}>{NOMES[x] ?? x}</option>)}</select></div>
    <SoltarArquivo aceita=".mp3,.wav,.m4a" rotulo="Enviar um som" aoReceber={(f) => enviarSom(f, 'som').then((a) => porSons([...c.sons, { id: 's' + Date.now().toString(36), tipo: null, arquivo: a, nome: f.name.replace(/\.\w+$/, '').slice(0, 60), em: +Math.max(0, g().t - trecho(c.id).inicio).toFixed(2), volume: 1, ate: null }]), falhou('O som não entrou'))} />
  </div>;
}
/** O que cada cor do vídeo muda de verdade: pinta a cor de outro jeito, desenha as cenas em miniatura e compara, com e sem os textos. */
type UsoDaCor = 'textos' | 'cenario' | 'tudo' | 'nada';
const usos = new Map<string, Record<string, UsoDaCor>>();
async function medirCores(v: VideoCenas, r: RecursosCenas, vivo: () => boolean): Promise<Record<string, UsoDaCor> | null> {
  const p = new PalcoVivo(), W = 54, H = 96, c = new OffscreenCanvas(W, H), x = c.getContext('2d', { willReadFrequently: true })!, saida: Record<string, UsoDaCor> = {};
  const instantes = (z: VideoCenas) => tempoCenas(z).itens.flatMap(({ cena: q, inicio }) => { const m = q.textos[0]; return [...new Set([q.duracao * 0.3, q.duracao * 0.75, ...(m ? [Math.min(m.em + 0.5, q.duracao - 0.05)] : [])])].map((s) => inicio + s); });
  const fotos = async (z: VideoCenas) => { await p.definir(z, r); const l: Uint8ClampedArray[] = []; for (const t of instantes(z)) { if (!vivo()) throw 0; const b = await p.quadro(t, { escala: 0.05, completo: false }); x.clearRect(0, 0, W, H); x.drawImage(b, 0, 0, W, H); b.close(); l.push(x.getImageData(0, 0, W, H).data); } return l; };
  const muda = (a: Uint8ClampedArray[], b: Uint8ClampedArray[]) => a.some((q, i) => { let n = 0; for (let k = 0; k < q.length; k += 4) if (Math.abs(q[k] - b[i][k]) + Math.abs(q[k + 1] - b[i][k + 1]) + Math.abs(q[k + 2] - b[i][k + 2]) > 36 && ++n > 3) return true; return false; });
  const semTexto = (z: VideoCenas) => ({ ...z, cenas: z.cenas.map((q) => ({ ...q, textos: q.textos.map((k) => ({ ...k, texto: '' })) })) }), outra = (z: VideoCenas, k: string) => ({ ...z, cores: { ...z.cores, [k]: z.cores[k].toLowerCase() === '#00ff88' ? '#ff00aa' : '#00ff88' } });
  try { const com = await fotos(v), sem = await fotos(semTexto(v)); for (const k of Object.keys(v.cores)) { const a = muda(com, await fotos(outra(v, k))), b = a && muda(sem, await fotos(outra(semTexto(v), k))); if (!a) saida[k] = 'nada'; else if (!b) saida[k] = 'textos'; else saida[k] = 'tudo'; } return saida; } catch { return null; } finally { p.fechar(); }
}
function DoVideo() {
  const { video: v } = usar(), a = v.audio, trilha = a.arquivo ? 'arquivo' : a.musica, NOMES_COR: Record<string, string> = { papel: 'Clara', tinta: 'Escura', destaque: 'Destaque' }, chave = `${g().id}|${rec?.codigo.length}|${useVideo.getState().versao('cenas.js')}`, [uso, setUso] = useState(usos.get(chave));
  useEffect(() => { if (uso || !rec) return; let vivo = true; medirCores(g().base, rec, () => vivo).then((u) => { if (u && vivo) { usos.set(chave, u); setUso(u); } }); return () => { vivo = false; }; }, [chave]);
  const cores = Object.entries(v.cores), linha = ([k, c]: [string, string]) => <CorDoVideo key={k} r={NOMES_COR[k] ?? k[0].toUpperCase() + k.slice(1)} v={c} mudar={(x, q) => mudar({ [`cores.${k}`]: x }, q)} />, so = cores.filter(([k]) => uso?.[k] === 'textos'), mais = cores.filter(([k]) => uso?.[k] === 'tudo');
  return <div className="controles">{!uso ? <><h3>Cores</h3><p className="bm-fraco" role="status">Vendo o que cada cor muda neste vídeo…</p></> : <>{so.length > 0 && <><h3>Cores dos textos</h3>{so.map(linha)}</>}{mais.length > 0 && <><h3>Cores do cenário e dos efeitos</h3>{mais.map(linha)}</>}<p className="bm-fraco">Cor de personagem, objeto e cenário faz parte da imagem. Para mudar, peça ao Claude em Mudanças.</p></>}
    <h3>Letras</h3><select className="ec-sel" aria-label="Letras" value={v.fontesProprias.titulo ? '' : v.fontes} onChange={(e) => mudar({ fontes: e.target.value, 'fontesProprias.titulo': null, 'fontesProprias.texto': null }, gesto('fonte'))}>{v.fontesProprias.titulo && <option value="">Fonte do vídeo</option>}{Object.entries(FONTES).map(([k, f]) => <option key={k} value={k}>{f.nome}</option>)}</select>
    <h3>Trilha</h3><select className="ec-sel" aria-label="Trilha" value={trilha} onChange={(e) => mudar({ 'audio.musica': e.target.value, 'audio.arquivo': null }, gesto('trilha'))}>{a.arquivo && <option value="arquivo">{a.arquivo.split('/').pop()}</option>}{TRILHAS_PRONTAS.map((x) => <option key={x} value={x}>{x === 'sem' ? 'Sem trilha' : NOMES[x] ?? x}</option>)}</select>
    <SoltarArquivo aceita=".mp3,.wav,.m4a" rotulo="Enviar uma música" aoReceber={(f) => enviarSom(f, 'musica').then((x) => mudar({ 'audio.arquivo': x, 'audio.arquivoInicio': 0 }, gesto('trilha')), falhou('A música não entrou'))} />
    <h3>Volumes</h3><Volume r="Trilha" v={a.trilha} mudar={(x, k) => mudar({ 'audio.trilha': x }, k)} /><Volume r="Efeitos" v={a.efeitos} mudar={(x, k) => mudar({ 'audio.efeitos': x }, k)} /><Volume r="Voz" v={a.voz} mudar={(x, k) => mudar({ 'audio.voz': x }, k)} /></div>;
}
function CorDoVideo({ r, v, mudar: m }: { r: string; v: string; mudar: (v: string, ges: string) => void }) { const q = useRef(''); return <label className="ec-vol"><span>{r}</span><input type="color" value={v} onPointerDown={() => (q.current = gesto('cor'))} onChange={(e) => m(e.target.value, q.current || 'cor')} /></label>; }
function Mudancas() {
  const { notas, video, t, cena } = usar(), mexe = (id: string, d: Partial<Nota>) => porNotas({ ...notas, notas: notas.notas.map((n) => (n.id === id ? { ...n, ...d } : n)) });
  return <div className="controles"><p className="bm-fraco">Personagem, objeto, câmera, movimento e cena nova mudam pelo Claude. Escreva aqui e copie tudo em um pedido só.</p>
    <div className="bm-campo"><label htmlFor="livre">Quero mudar no vídeo inteiro</label><textarea id="livre" value={notas.livre} onChange={(e) => porNotas({ ...notas, livre: e.target.value })} /></div>
    <button className="bm-botao" onClick={() => { palco.tocador?.parar(); porNotas({ ...notas, notas: [...notas.notas, { id: 'n' + Date.now().toString(36), cena, t: +(t - trecho(cena).inicio).toFixed(2), x: 540, y: 960, texto: '', situacao: 'aberta' }] }); }}>Pedir mudança neste momento</button>
    <ul className="lista-notas">{notas.notas.map((n, i) => { const pos = video.cenas.findIndex((c) => c.id === n.cena); return <li key={n.id}><header><button className="bm-botao limpo" disabled={pos < 0} onClick={() => irPara(trecho(n.cena).inicio + n.t)}><b>{pos < 0 ? 'Cena removida' : `Cena ${pos + 1}, ${num(n.t)} s`}</b></button><Situacao s={n.situacao === 'aberta' ? 'pendente' : 'pronta'}>{n.situacao === 'aberta' ? 'Aberta' : 'Resolvida'}</Situacao></header>
      <textarea className="baixa" autoFocus={!n.texto} aria-label={`Mudança ${i + 1}`} value={n.texto} placeholder="O que mudar aqui?" onChange={(e) => mexe(n.id, { texto: e.target.value })} /><div className="bm-fila"><button className="bm-botao limpo" onClick={() => mexe(n.id, { situacao: n.situacao === 'aberta' ? 'resolvida' : 'aberta' })}>{n.situacao === 'aberta' ? 'Marcar como resolvida' : 'Reabrir'}</button><button className="bm-botao limpo" onClick={() => porNotas({ ...notas, notas: notas.notas.filter((x) => x.id !== n.id) })}>Apagar</button></div></li>; })}</ul></div>;
}

// ---------- linha do tempo ----------
function Tempo({ tocar }: { tocar: () => void }) {
  const { video, t, cena, alvo, tocando } = usar(), tl = tempoCenas(video), faixa = useRef<HTMLDivElement>(null), [zoom, setZoom] = useState(1), pc = (x: number) => `${(x / tl.total) * 100}%`;
  /** Arrasto genérico: devolve quanto andou, em segundos. Sem andar, conta como clique. */
  const arrastar = (e: PointerEvent, mexe: (d: number, ges: string) => void, clique?: () => void) => { e.preventDefault(); e.stopPropagation(); const el = e.currentTarget as HTMLElement, x0 = e.clientX, k = tl.total / faixa.current!.clientWidth, q = gesto('arrasto'); let andou = false; el.setPointerCapture(e.pointerId); palco.tocador?.parar(); const m = (a: globalThis.PointerEvent) => { if (Math.abs(a.clientX - x0) > 3) andou = true; if (andou) mexe((a.clientX - x0) * k, q); }, f = () => { el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', f); el.removeEventListener('pointercancel', f); if (!andou) clique?.(); }; el.addEventListener('pointermove', m); el.addEventListener('pointerup', f); el.addEventListener('pointercancel', f); };
  const agulha = (e: PointerEvent) => { const r = faixa.current!.getBoundingClientRect(), em = (x: number) => ((x - r.left) / r.width) * tl.total; irPara(em(e.clientX)); arrastar(e, () => {}); const el = e.currentTarget as HTMLElement, m = (a: globalThis.PointerEvent) => irPara(em(a.clientX)); el.addEventListener('pointermove', m); el.addEventListener('pointerup', () => el.removeEventListener('pointermove', m), { once: true }); };
  const cx = (x: number) => +Math.max(0, x).toFixed(2), linhas = Math.max(1, ...tl.itens.map((i) => i.cena.textos.length ? Math.max(...faixas(i.cena.textos.map((x) => [x.em, x.ate ?? i.cena.duracao]))) + 1 : 1));
  return <section className="tempo" data-alvo="tempo" aria-label="Linha do tempo"><div className="bm-fila"><button className="bm-botao" onClick={tocar}>{tocando ? <Pause size={16} /> : <Play size={16} />}{tocando ? 'Pausar' : 'Tocar'}</button><span className="bm-num">{num(t, 2)} de {num(tl.total)} s</span>{!poucoMovimento() && <button className="bm-botao limpo" onClick={reverMontagem}>Rever a montagem</button>}<label className="zoom">Zoom<input type="range" min={1} max={6} step={0.5} value={zoom} onChange={(e) => setZoom(+e.target.value)} /></label></div>
    <div className="ec-rolagem"><div className="ec-faixa" ref={faixa} style={{ width: `${zoom * 100}%` }}>
      <div className="ec-regua" onPointerDown={agulha}>{Array.from({ length: Math.floor(tl.total / (zoom > 2 ? 1 : 2)) + 1 }, (_, i) => i * (zoom > 2 ? 1 : 2)).map((x) => <span key={x} style={{ left: pc(x) }}>{x}</span>)}</div>
      <div className="ec-trilho">{tl.itens.map(({ cena: c, inicio }, i) => <div key={c.id} className="ec-cena" aria-current={c.id === cena || undefined} style={{ left: pc(inicio), width: pc(c.duracao) }} onPointerDown={(e) => arrastar(e, () => {}, () => selecionar(c.id, ''))} title={nomeCena(c, i)}><span>{i + 1}. {nomeCena(c, i)}</span><i className="ec-borda" title="Arraste para mudar a duração" onPointerDown={(e) => { const d0 = c.duracao; arrastar(e, (d, q) => mudar({ [`cenas.${c.id}.duracao`]: +Math.max(0.3, Math.min(60, d0 + d)).toFixed(2) }, q)); }} /></div>)}</div>
      <div className="ec-trilho textos" style={{ height: linhas * 24 }}>{tl.itens.map(({ cena: c, inicio }) => { const fx = faixas(c.textos.map((x) => [x.em, x.ate ?? c.duracao])); return c.textos.map((x, k) => { const fim = Math.min(x.ate ?? c.duracao, c.duracao), q = `cenas.${c.id}.textos.${x.id}.`; return <div key={c.id + x.id} className={`ec-texto ${alvo === x.id && c.id === cena ? 'sel' : ''}`} style={{ left: pc(inicio + x.em), width: pc(Math.max(0.1, fim - x.em)), top: fx[k] * 24 }} title={x.texto} onPointerDown={(e) => { const { em, ate } = x; arrastar(e, (d, w) => { const D = Math.max(-em, Math.min((ate ?? c.duracao) === c.duracao && ate == null ? c.duracao - em - 0.3 : c.duracao - (ate ?? c.duracao), d)); mudar({ [q + 'em']: cx(em + D), ...(ate != null ? { [q + 'ate']: cx(ate + D) } : {}) }, w); }, () => selecionar(c.id, x.id)); }}><span>{x.texto || 'vazio'}</span><i className="ec-borda" onPointerDown={(e) => arrastar(e, (d, w) => { const v = Math.max(x.em + 0.2, Math.min(c.duracao, fim + d)); mudar({ [q + 'ate']: v >= c.duracao - 0.02 ? null : cx(v) }, w); })} /></div>; }); })}</div>
      <div className="ec-trilho sons">{tl.itens.map(({ cena: c, inicio }) => c.sons.map((x) => <button key={c.id + x.id} className={`ec-som ${alvo === x.id && c.id === cena ? 'sel' : ''}`} style={{ left: pc(inicio + Math.min(x.em, c.duracao)) }} title={nomeDoSom(x)} aria-label={nomeDoSom(x)} onPointerDown={(e) => { const em = x.em, temLista = `cenas.${c.id}.sons` in g().ajustes.valores; arrastar(e, (d, w) => { const v = cx(Math.min(c.duracao, em + d)); mudar(temLista ? { [`cenas.${c.id}.sons`]: c.sons.map((y) => (y.id === x.id ? { ...y, em: v } : y)) } : { [`cenas.${c.id}.sons.${x.id}.em`]: v }, w); }, () => selecionar(c.id, x.id)); }} />))}</div>
      <div className="agulha" style={{ left: pc(t) }} /></div></div></section>;
}
/** Em que linha fica cada texto para nenhum cobrir o outro. */
function faixas(l: [number, number][]) { const fim: number[] = [], r: number[] = []; l.map((x, i) => ({ x, i })).sort((a, b) => a.x[0] - b.x[0]).forEach(({ x, i }) => { let k = fim.findIndex((f) => f <= x[0] + 0.01); if (k < 0) k = fim.length; fim[k] = x[1]; r[i] = k; }); return r; }
