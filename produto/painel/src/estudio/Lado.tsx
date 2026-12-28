import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignStartHorizontal, AlignStartVertical, Copy, Plus, Trash2 } from 'lucide-react';
import { CONTROLES_DA_CENA, CONTROLES_DO_ITEM, CONTROLES_DO_VIDEO, controlesDaParte, FONTES, contraste, corDe, lerCaminho, NOMES, OPCOES, validarReceita, type Cena, type Controle, type Item } from '../motor';
import { api } from '../api';
import { useVideo } from '../video';
import { apagarNota, apagarSelecao, contarPedidos, camadaDe, criarNota, duplicarSelecao, ehItem, fecharGesto, irPara, itemDe, itemLivre, mudar, mudarCena, mudarLivre, mudarNota, nomeDe, novoGesto, useEstudio } from './estado';
import { rever, vivo } from './motorVivo';
import { alinhar } from './Palco';
import { porSom } from './Biblioteca';
import { Juntas } from './Juntas';
import { TempoDasPalavras } from './Palavras';
import { EstiloDoVideo } from './EstiloDoVideo';
import { num } from '../comum/util';
import { avisar, falhou, Situacao, SoltarArquivo } from '../comum/pecas';

const GRUPO_DO_ALVO: Record<string, string> = { linha: 'Texto', destaque: 'Texto', etiqueta: 'Texto', imagem: 'Imagem', forma: 'Fundo e formas' };
const IMAGEM = 'image/png,image/jpeg,image/webp';

export function Lado({ aoTrocarImagem }: { aoTrocarImagem: (f: File) => void }) {
  const { aba, notas, receita, cena, alvos, alvo } = useEstudio(), i = receita.cenas.findIndex((c) => c.id === cena), n = contarPedidos(notas), item = itemLivre(alvo, receita.cenas[i]);
  const abas = [['cena', alvos.length > 1 ? `${alvos.length} itens` : item ? nomeDe(alvo!, receita.cenas[i]) : `Cena ${i + 1}`], ['estilo', 'Estilo'], ['video', 'Vídeo'], ['notas', n ? `Mudanças (${n})` : 'Mudanças']] as const;
  return <aside className="lado" data-alvo="lado" aria-label="Ajustes"><div className="bm-abas" role="tablist">{abas.map(([a, r]) => <button key={a} role="tab" aria-selected={aba === a} onClick={() => useEstudio.setState({ aba: a })}>{r}</button>)}</div>
    <div className="campos" role="tabpanel">{aba === 'cena' && alvos.length > 0 && <Selecao />}{aba === 'notas' ? <Mudancas /> : aba === 'estilo' ? <EstiloDoVideo /> : aba === 'video' ? <DoVideo /> : alvos.length > 1 ? null : item ? <DoItem key={item.id} item={item} aoTrocarImagem={aoTrocarImagem} /> : <DaCena aoTrocarImagem={aoTrocarImagem} />}</div></aside>;
}

function Selecao() {
  const alvos = useEstudio((s) => s.alvos), livres = alvos.some(ehItem);
  return <div className="selecao-barra"><div className="bm-fila" role="group" aria-label="Alinhar">{([['x', -1, 'Alinhar à esquerda', AlignStartVertical], ['x', 0, 'Centralizar na horizontal', AlignCenterVertical], ['x', 1, 'Alinhar à direita', AlignEndVertical], ['y', -1, 'Alinhar ao topo', AlignStartHorizontal], ['y', 0, 'Centralizar na vertical', AlignCenterHorizontal], ['y', 1, 'Alinhar à base', AlignEndHorizontal]] as const).map(([e, o, r, I]) => <button key={r} className="bm-botao limpo icone" title={r} aria-label={r} onClick={() => alinhar(e, o)}><I size={16} /></button>)}</div>
    <div className="bm-fila">{livres && <button className="bm-botao limpo icone" title="Duplicar (Ctrl+D)" aria-label="Duplicar" onClick={duplicarSelecao}><Copy size={16} /></button>}<button className="bm-botao limpo icone" title="Apagar (Delete)" aria-label="Apagar" onClick={apagarSelecao}><Trash2 size={16} /></button></div></div>;
}

function Grupos({ lista, antes, base, escrever, extra }: { lista: Controle[]; antes?: Record<string, ReactNode>; base: string; escrever: (k: Controle, campo: string, v: unknown, gesto: string) => void; extra?: Record<string, ReactNode> }) {
  const { receita, semValores, grupo } = useEstudio(), corpo = useRef<HTMLDivElement>(null), [fechados, setFechados] = useState<string[]>([]), grupos = [...new Set([...lista.map((k) => k.grupo), ...Object.keys(extra ?? {})])];
  useEffect(() => { if (!grupo) return; setFechados((f) => f.filter((x) => x !== grupo)); corpo.current?.querySelector(`[data-grupo="${grupo}"]`)?.scrollIntoView({ block: 'nearest' }); useEstudio.setState({ grupo: null }); }, [grupo]);
  return <div ref={corpo} className="controles">{grupos.map((g) => <details key={g} data-grupo={g} open={!fechados.includes(g)} onToggle={(e) => { const aberto = e.currentTarget.open; setFechados((f) => (aberto ? f.filter((x) => x !== g) : f.includes(g) ? f : [...f, g])); }}><summary>{g}</summary>
    {antes?.[g]}{lista.filter((k) => k.grupo === g).map((k) => <Campo key={base + k.campo} k={k} caminho={base + k.campo} valor={lerCaminho(receita, base + k.campo)} original={lerCaminho(semValores, base + k.campo)} bezier={k.campo.endsWith('curva') ? lerCaminho(receita, base + k.campo.replace(/curva$/, 'bezier')) : undefined} escrever={(campo, v, gesto) => escrever(k, campo, v, gesto)} />)}{extra?.[g]}</details>)}</div>;
}

function DaCena({ aoTrocarImagem }: { aoTrocarImagem: (f: File) => void }) {
  const { alvo, receita, cena, todas, ajustes } = useEstudio(), i = receita.cenas.findIndex((x) => x.id === cena), c = receita.cenas[i], [palavras, setPalavras] = useState(false);
  const parte = alvo && !ehItem(alvo) ? (camadaDe(alvo) as 'texto') : null, lista = [...CONTROLES_DA_CENA, ...(parte ? controlesDaParte(parte) : [])].filter((k) => (!k.visivel || k.visivel(c, receita, i)) && k.tipo !== 'curva' && !(k.campo === 'imagem.fundoVerde' && c.imagem && vivo.motor && !vivo.motor.temFundoVerde(c.imagem.arquivo)));
  const avisos = useMemo(() => validarReceita(receita).filter((a) => a.cena === cena), [receita, cena]);
  useEffect(() => { const grupo = alvo && GRUPO_DO_ALVO[alvo]; if (grupo) useEstudio.setState({ grupo }); }, [alvo, cena]);
  const textoMudou = !!c.fala && (`cenas.${cena}.texto.linha` in ajustes.valores || `cenas.${cena}.texto.destaque` in ajustes.valores);
  return <div className="controles">
    {avisos.map((a) => <div key={a.problema} className={`bm-aviso ${a.grave ? 'erro' : ''}`}><span>{a.problema}</span></div>)}
    {textoMudou && <NarracaoAntiga fala={c.fala} texto={`${c.texto.linha} ${c.texto.destaque}`.trim()} />}
    <label className="bm-fila escopo"><input type="checkbox" checked={todas} onChange={(e) => useEstudio.setState({ todas: e.target.checked })} />Aplicar em todas as cenas, menos os textos</label>
    <Grupos lista={lista} base={`cenas.${cena}.`} escrever={(k, campo, v, gesto) => mudarCena(campo, v, gesto, k.soCena ? undefined : (x, n) => !k.visivel || k.visivel(x, receita, n))}
      antes={{ Imagem: <SoltarArquivo aceita={IMAGEM} rotulo="Trocar imagem" aoReceber={aoTrocarImagem} /> }}
      extra={{ ...(!c.imagem ? { Imagem: <SoltarArquivo aceita={IMAGEM} rotulo="Pôr imagem principal" aoReceber={aoTrocarImagem} /> } : {}), Som: <><Sons c={c} />{c.voz && <button className="bm-botao" onClick={() => setPalavras(true)}>Acertar o tempo das palavras</button>}</> }} />
    {palavras && <TempoDasPalavras aoFechar={() => setPalavras(false)} />}
  </div>;
}

function DoItem({ item, aoTrocarImagem }: { item: Item; aoTrocarImagem: (f: File) => void }) {
  const { cena, receita } = useEstudio(), base = `cenas.${cena}.itens.${item.id}.`, gesto = useRef(novoGesto('nome'));
  const lista = CONTROLES_DO_ITEM.filter((k) => (!k.tipos || k.tipos.includes(item.tipo)) && (!k.visivel || k.visivel(item, receita.cenas.find((c) => c.id === cena), receita)) && k.tipo !== 'curva' && !(k.campo === 'fundoVerde' && item.arquivo && vivo.motor && !vivo.motor.temFundoVerde(item.arquivo))) as unknown as Controle[];
  return <div className="controles"><div className="bm-campo"><label htmlFor="nome-item">Nome da camada</label><input id="nome-item" type="text" maxLength={40} placeholder={nomeDe(item.id)} value={item.nome} onFocus={() => (gesto.current = novoGesto('nome'))} onChange={(e) => mudar({ [`${base}nome`]: e.target.value }, gesto.current)} /></div>
    <Grupos lista={lista.filter((k) => k.tipo !== 'juntas')} base={base} extra={item.personagem && lista.some((k) => k.tipo === 'juntas') ? { Personagem: <Juntas item={item} /> } : undefined} escrever={(_k, campo, v, g) => mudar({ [base + campo]: v }, g)} antes={item.tipo === 'imagem' ? { Imagem: <SoltarArquivo aceita={IMAGEM} rotulo="Trocar imagem" aoReceber={aoTrocarImagem} /> } : undefined} /></div>;
}

function DoVideo() {
  const { receita } = useEstudio(), avisos = useMemo(() => validarReceita(receita).filter((a) => !a.cena), [receita]), ct = contraste(receita.paleta.papel, receita.paleta.tinta), lista = CONTROLES_DO_VIDEO.filter((k) => !k.visivel || k.visivel(receita.cenas[0], receita, 0));
  return <div className="controles">{avisos.map((a) => <div key={a.problema} className={`bm-aviso ${a.grave ? 'erro' : ''}`}><span>{a.problema}</span></div>)}
    {ct < 4.5 && !avisos.length && <div className="bm-aviso erro"><span>Papel e tinta estão com contraste de {num(ct)}:1. Para texto, o mínimo indicado é 4,5:1.</span></div>}
    <Grupos lista={lista} base="" escrever={(_k, campo, v, g) => mudar({ [campo]: v }, g)} extra={{ Cores: <CoresExtras />, 'Letras e textura': <FontesProprias />, Som: <Trilha /> }} /></div>;
}

function CoresExtras() {
  const extras = useEstudio((s) => s.receita.paleta.extras), gesto = useRef(''), por = (l: string[], g = novoGesto('extras')) => mudar({ 'paleta.extras': l }, g);
  return <>{extras.map((c, i) => <div key={i} className="bm-campo"><label htmlFor={`extra${i}`}>Cor extra {i + 1}</label><button type="button" className="bm-botao limpo icone" aria-label={`Tirar a cor extra ${i + 1}`} onClick={() => por(extras.filter((_, k) => k !== i))}><Trash2 size={15} /></button><input id={`extra${i}`} type="color" value={c} onFocus={() => (gesto.current = novoGesto('extra'))} onChange={(e) => por(extras.map((x, k) => (k === i ? e.target.value : x)), gesto.current)} /></div>)}
    {extras.length < 3 && <button type="button" className="bm-botao" onClick={() => por([...extras, '#3b82f6'])}><Plus size={16} aria-hidden="true" />Adicionar cor</button>}</>;
}
const nomeLimpo = (n: string) => n.normalize('NFD').replace(/[^\w.-]+/g, '-').toLowerCase();
export async function guardarFonte(f: File) {
  if (!/\.(woff2?|ttf|otf)$/i.test(f.name)) throw new Error('Use TTF, OTF, WOFF ou WOFF2.'); await new FontFace('teste', await f.arrayBuffer()).load().catch(() => { throw new Error('O arquivo não abriu como fonte.'); });
  const a = `fontes/${nomeLimpo(f.name)}`; await api.gravar(useEstudio.getState().id, a, f); return a;
}
function FontesProprias() {
  const p = useEstudio((s) => s.receita.fontesProprias);
  return <>{(['titulo', 'texto'] as const).map((k) => <div key={k} className="fonte-propria"><span>{k === 'titulo' ? 'Fonte própria do título' : 'Fonte própria do texto'}</span>{p?.[k] ? <div className="bm-fila"><small className="quebra">{p[k]!.split('/').pop()}</small><button type="button" className="bm-botao limpo" onClick={() => mudar({ fontesProprias: { ...p, [k]: null } }, novoGesto('fonte'))}>Remover</button></div> : <SoltarArquivo aceita=".woff2,.woff,.ttf,.otf" rotulo="Enviar fonte" aoReceber={(f) => guardarFonte(f).then((a) => mudar({ fontesProprias: { ...p, [k]: a } }, novoGesto('fonte')), falhou('A fonte não entrou'))} />}</div>)}</>;
}
function Trilha() {
  const a = useEstudio((s) => s.receita.audio), [indo, setIndo] = useState(false);
  const enviar = async (f: File) => { const ext = /\.(mp3|m4a|wav)$/i.exec(f.name)?.[1].toLowerCase(); if (!ext) return avisar('erro', 'Use um arquivo MP3, M4A ou WAV.'); setIndo(true); try { const c = `audio/trilha-${Date.now().toString(36)}.${ext}`; await api.gravar(useEstudio.getState().id, c, f); mudar({ 'audio.arquivo': c, 'audio.arquivoInicio': 0 }, novoGesto('trilha')); } catch (e) { falhou('A música não entrou')(e); } setIndo(false); };
  return a.arquivo ? <button type="button" className="bm-botao" onClick={() => mudar({ 'audio.arquivo': null }, novoGesto('trilha'))}>Voltar à trilha do Beemotion</button> : <SoltarArquivo aceita=".mp3,.m4a,.wav,audio/*" rotulo={indo ? 'Guardando…' : 'Usar minha música'} aoReceber={enviar} />;
}
function Sons({ c }: { c: Cena }) {
  const aberto = useEstudio((s) => s.somAberto), g = useRef(''), por = (l: Cena['sons'], q = novoGesto('sons')) => mudar({ [`cenas.${c.id}.sons`]: l }, q), um = (id: string, x: Partial<Cena['sons'][number]>, q?: string) => por(c.sons.map((s) => (s.id === id ? { ...s, ...x } : s)), q);
  return <>{[...c.sons].sort((a, b) => a.t - b.t).map((s) => <div key={s.id} className={`som-linha ${aberto === s.id ? 'atual' : ''}`}><select aria-label="Som" value={s.tipo} onChange={(e) => um(s.id, { tipo: e.target.value as typeof s.tipo })}>{OPCOES.som.map((o) => <option key={o} value={o}>{NOMES[o] ?? o}</option>)}</select><input type="number" aria-label="Instante, em segundos da cena" min={0} max={c.duracao} step={0.05} value={s.t} onChange={(e) => um(s.id, { t: Math.max(0, Math.min(c.duracao, +e.target.value)) }, 'som-t' + s.id)} /><button type="button" className="bm-botao limpo icone" aria-label="Apagar som" onClick={() => por(c.sons.filter((x) => x.id !== s.id))}><Trash2 size={15} /></button><input type="range" aria-label="Volume do som" min={0} max={1.5} step={0.05} value={s.volume} onPointerDown={() => (g.current = novoGesto('som-v'))} onChange={(e) => um(s.id, { volume: +e.target.value }, g.current || 'som-v')} /></div>)}
    <button type="button" className="bm-botao" onClick={() => porSom(OPCOES.som[0])}><Plus size={16} aria-hidden="true" />Som no ponto da agulha</button></>;
}

type PropsCampo = { k: Controle; caminho: string; valor: any; original: any; bezier?: any; escrever: (campo: string, v: unknown, gesto: string) => void };
function Campo({ k, valor, original, bezier, escrever }: PropsCampo) {
  const id = 'c-' + k.id, gesto = useRef(novoGesto(k.id)), mudou = JSON.stringify(valor) !== JSON.stringify(original), novo = () => { gesto.current = novoGesto(k.id); fecharGesto(); }, fontes = useVideo((s) => s.pasta?.fontes);
  const por = (v: unknown) => { escrever(k.campo, v, gesto.current); if (k.rever) rever(k.rever); }, casas = 'passo' in k && k.passo < 1 ? 2 : 0, faixa = k.tipo === 'faixa' || k.tipo === 'tempo', nulo = k.tipo === 'tempo' && valor == null, cenaDur = useEstudio((s) => s.receita.cenas.find((c) => c.id === s.cena)!.duracao), max = k.tipo === 'tempo' ? cenaDur : k.tipo === 'faixa' ? k.lim[1] : 0;
  return <div className={`bm-campo ${mudou ? 'mudou' : ''}`}><label htmlFor={id}>{k.rotulo}</label>
    {faixa && 'lim' in k ? <><output>{nulo ? 'Automático' : `${num(valor, casas)}${k.un ? ` ${k.un}` : ''}`}</output><input id={id} type="range" min={k.lim[0]} max={max} step={k.passo} value={valor ?? (k.campo.endsWith('fim') ? max : k.lim[0])} onPointerDown={novo} onPointerUp={novo} onBlur={novo} onChange={(e) => por(+e.target.value)} />{k.tipo === 'tempo' && !nulo && <button type="button" className="voltar" onClick={() => { novo(); por(null); }}>Usar automático</button>}</>
      : k.tipo === 'fonte' ? <select id={id} value={valor ?? ''} onChange={(e) => { novo(); por(e.target.value || null); }}><option value="">Fonte do vídeo</option>{Object.entries(FONTES).map(([v, f]) => <option key={v} value={v}>{f.nome}</option>)}{[...new Set([...(fontes ?? []), ...(valor && !(valor in FONTES) ? [valor] : [])])].map((a) => <option key={a} value={a}>{a.split('/').pop()}</option>)}</select>
      : k.tipo === 'opcoes' ? <><select id={id} value={valor ?? ''} onChange={(e) => { novo(); por(e.target.value); }}>{k.ops.map((o) => <option key={o} value={o}>{k.nomes[o] ?? o}</option>)}</select>
        {k.campo.endsWith('curva') && <Curva tipo={valor} bezier={bezier} mudar={(b) => { escrever(k.campo.replace(/curva$/, 'bezier'), b, gesto.current); if (valor !== 'livre') escrever(k.campo, 'livre', gesto.current); }} comecar={novo} fim={() => { novo(); if (k.rever) rever(k.rever); }} />}</>
      : k.tipo === 'corRef' ? <Cor id={id} valor={valor} auto={k.auto} nenhum={k.nenhum} mudar={por} comecar={novo} />
      : k.tipo === 'cor' ? <><output>{valor}</output><input id={id} type="color" value={valor} onFocus={novo} onBlur={novo} onChange={(e) => por(e.target.value)} /></>
      : k.tipo === 'texto' ? <><output>{String(valor ?? '').length}/{k.max}</output>{k.max > 60 ? <textarea id={id} className="baixa" maxLength={k.max} value={valor ?? ''} onFocus={novo} onBlur={novo} onChange={(e) => por(e.target.value)} /> : <input id={id} type="text" maxLength={k.max} value={valor ?? ''} onFocus={novo} onBlur={novo} onChange={(e) => por(e.target.value)} />}</>
      : <input id={id} type="checkbox" checked={!!valor} onChange={(e) => { novo(); por(e.target.checked); }} />}
    {mudou && <button type="button" className="voltar" onClick={() => { novo(); por(original); }}>Voltar ao original<span className="so-leitor"> em {k.rotulo}</span></button>}</div>;
}

const NOME_COR: Record<string, string> = { auto: 'Automática', nenhum: 'Sem cor', papel: 'Papel', tinta: 'Tinta', destaque: 'Destaque', extra1: 'Extra 1', extra2: 'Extra 2', extra3: 'Extra 3' };
/** Cor do projeto, que acompanha a paleta, ou uma cor livre só deste item. */
function Cor({ id, valor, auto, nenhum, mudar, comecar }: { id: string; valor: string; auto?: boolean; nenhum?: boolean; mudar: (v: string) => void; comecar: () => void }) {
  const p = useEstudio((s) => s.receita.paleta), livre = /^#/.test(valor ?? ''), l = [...(auto ? ['auto'] : []), ...(nenhum ? ['nenhum'] : []), 'papel', 'tinta', 'destaque', ...p.extras.map((_, i) => `extra${i + 1}`)];
  return <><output>{livre ? valor : NOME_COR[valor] ?? valor}</output><div className="cor-escolha" role="group">{l.map((c) => <button key={c} type="button" title={NOME_COR[c]} aria-label={NOME_COR[c]} aria-pressed={valor === c} className={/auto|nenhum/.test(c) ? 'sem' : ''} style={/auto|nenhum/.test(c) ? undefined : { background: corDe(p, c) }} onClick={() => { comecar(); mudar(c); }}>{c === 'auto' ? 'A' : c === 'nenhum' ? '∅' : ''}</button>)}<input id={id} type="color" title="Cor livre" value={livre ? valor : corDe(p, /auto|nenhum/.test(valor ?? 'auto') ? 'destaque' : valor)} aria-pressed={livre} onFocus={comecar} onChange={(e) => mudar(e.target.value)} /></div></>;
}

const BEZIER: Record<string, [number, number, number, number]> = { 'expo.out': [0.16, 1, 0.3, 1], 'cubic.out': [0.33, 1, 0.68, 1], 'back.out': [0.34, 1.56, 0.64, 1], elastica: [0.3, 1.6, 0.5, 0.9], linear: [0, 0, 1, 1] };
/** Curva de velocidade. Puxar um dos pontos troca para a curva livre. */
function Curva({ tipo, bezier, mudar, comecar, fim }: { tipo: string; bezier?: [number, number, number, number]; mudar: (b: [number, number, number, number]) => void; comecar: () => void; fim: () => void }) {
  const b = tipo === 'livre' && bezier ? bezier : BEZIER[tipo] ?? BEZIER.linear, svg = useRef<SVGSVGElement>(null), qual = useRef<0 | 1 | null>(null), X = (v: number) => 20 + v * 160, Y = (v: number) => 130 - v * 80;
  const por = (i: 0 | 1, x: number, y: number) => { const n = [...b] as typeof b; n[i * 2] = +Math.max(0, Math.min(1, x)).toFixed(2); n[i * 2 + 1] = +Math.max(-0.5, Math.min(1.6, y)).toFixed(2); mudar(n); };
  const mover = (e: PointerEvent<SVGSVGElement>) => { if (qual.current === null) return; const m = svg.current!.getScreenCTM()!.inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); por(qual.current, (p.x - 20) / 160, (130 - p.y) / 80); };
  const ponto = (i: 0 | 1) => <circle key={i} cx={X(b[i * 2])} cy={Y(b[i * 2 + 1])} r="8" tabIndex={0} role="slider" aria-label={`Ponto ${i + 1} da curva`} aria-valuenow={b[i * 2]} onPointerDown={(e) => { comecar(); qual.current = i; svg.current!.setPointerCapture(e.pointerId); e.preventDefault(); }} onKeyDown={(e) => { const d = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); por(i, b[i * 2] + d[0], b[i * 2 + 1] + d[1]); } }} />;
  return <svg ref={svg} className="curva" viewBox="0 0 200 175" onPointerMove={mover} onPointerUp={() => { if (qual.current !== null) { qual.current = null; fim(); } }}><path className="grade" d={`M20 50H180M20 130H180M20 10V170M180 10V170`} /><path className="fio" d={`M20 130L${X(b[0])} ${Y(b[1])}M180 50L${X(b[2])} ${Y(b[3])}`} /><path className="linha" d={`M20 130C${X(b[0])} ${Y(b[1])} ${X(b[2])} ${Y(b[3])} 180 50`} />{ponto(0)}{ponto(1)}</svg>;
}

function NarracaoAntiga({ fala, texto }: { fala: string; texto: string }) {
  const cena = useEstudio((s) => s.cena), ja = useEstudio((s) => s.notas.notas.find((n) => n.cena === cena && n.situacao === 'aberta' && n.texto.startsWith('Nova narração')));
  return <div className="bm-aviso coluna"><span>O texto da tela mudou, mas a narração continua: “{fala}”</span>{ja ? <Situacao s="pronta">Nova narração já está nas mudanças</Situacao> : <button className="bm-botao" onClick={() => criarNota(540, 600, 'texto', `Nova narração, para combinar com a tela: "${texto}"`)}>Pedir nova narração</button>}</div>;
}

function Mudancas() {
  const { notas, notaAberta, receita } = useEstudio(), campo = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { campo.current?.focus({ preventScroll: true }); campo.current?.scrollIntoView({ block: 'nearest' }); }, [notaAberta]);
  return <div className="controles">
    <p className="bm-fraco">O que o editor não faz vai para o Claude em um pedido só: nova fala, imagem refeita ou cena nova.</p>
    <div className="bm-campo"><label htmlFor="livre">Quero mudar no vídeo inteiro</label><textarea id="livre" value={notas.livre} onChange={(e) => mudarLivre(e.target.value)} /></div>
    <button className="bm-botao" onClick={() => useEstudio.setState({ pondoNota: true, tocando: false, alvo: null, alvos: [] })}>Marcar um ponto no quadro</button>
    {!notas.notas.length && <p className="bm-fraco">Nenhuma nota. Pause no momento certo, marque o ponto e escreva o que mudar.</p>}
    <ul className="lista-notas">{notas.notas.map((n, i) => { const pos = receita.cenas.findIndex((c) => c.id === n.cena), aberta = n.id === notaAberta; return <li key={n.id} className={aberta ? 'aberta' : ''}>
      <header><button className="bm-botao limpo" disabled={pos < 0} onClick={() => { irPara(itemDe(n.cena).inicio + n.t); useEstudio.setState({ notaAberta: n.id, aba: 'notas' }); }}><b>Nota {i + 1}</b>&nbsp;{pos < 0 ? 'cena removida' : `cena ${pos + 1}, ${num(n.t)} s`}</button><Situacao s={n.situacao === 'aberta' ? 'pendente' : 'pronta'}>{n.situacao === 'aberta' ? 'Aberta' : 'Resolvida'}</Situacao></header>
      <textarea ref={aberta ? campo : undefined} className="baixa" aria-label={`Texto da nota ${i + 1}`} value={n.texto} placeholder="O que mudar aqui?" onFocus={() => { if (!aberta) useEstudio.setState({ notaAberta: n.id }); }} onChange={(e) => mudarNota(n.id, { texto: e.target.value })} />
      <div className="bm-fila"><button className="bm-botao limpo" onClick={() => mudarNota(n.id, { situacao: n.situacao === 'aberta' ? 'resolvida' : 'aberta' })}>{n.situacao === 'aberta' ? 'Marcar como resolvida' : 'Reabrir'}</button><button className="bm-botao limpo" onClick={() => apagarNota(n.id)}>Apagar</button></div></li>; })}</ul>
  </div>;
}
