import { Fragment, useEffect, useMemo, useState } from 'react';
import { ThumbsUp } from 'lucide-react';
import { api } from '../api';
import { useVideo } from '../video';
import { FONTES, imagensDoRoteiro, preverRoteiro, Roteiro as RoteiroDoMotor } from '../motor';
import { Amostra, avisar, falhou, TextoCopiado } from '../comum/pecas';
import { contarMudancas, marcaVazia, SUGESTOES, textoAprovado, textoMudancas, type MarcaCena, type Marcas } from '../comum/pedidos';
import { palavras, plural, rascunho, relogio } from '../comum/util';
import { ir, paraVideo } from '../rota';
import type { Pedido, Quem, Roteiro as RoteiroDoVideo, VozConta } from '../tipos';
import { BibliotecaVozes, Ouvir } from './Vozes';
import { ChaveVoz } from './Inicio';

/** Quem fala neste vídeo. Com a voz por conta do Claude, vale o elenco do roteiro, com as trocas que a pessoa fez por cima. */
const elencoDe = (ped: Pedido | null | undefined, r: RoteiroDoVideo | null | undefined): Quem[] => {
  const q = ped?.voz.quem ?? []; if (ped?.voz.escolha !== 'claude' || !r?.elenco?.length) return q.length ? q : [{ id: 'narrador', nome: 'Narrador' }];
  return r.elenco.map((e) => { const m = q.find((x) => x.id === e.id && x.minha); return m?.voz ? { ...e, voz: m.voz, vozNome: m.vozNome, porque: undefined, minha: true } : e; });
};
/** Tabela da API do ElevenLabs, em dólar, consultada em dezembro de 2026. Serve só para dar a ordem de grandeza. */
const gasto = (letras: number, segundos: number) => letras * 0.00008 + (segundos / 60) * 0.15 + (18 / 60) * 0.12;
/** O que aparece na cena, pelo nome que a pessoa conhece. */
function doRoteiro(r: ReturnType<typeof RoteiroDoMotor.parse>, id: string, cenas = false): [string, string][] {
  if (cenas) return [];
  const c = r.cenas.find((x) => x.id === id)!, nome = (q: string) => r.personagens.find((p) => p.id === q)?.nome || q, fundo = c.cenario && (r.cenas.some((x) => x.id === c.cenario) ? `O mesmo da cena ${r.cenas.findIndex((x) => x.id === c.cenario) + 1}` : c.cenario);
  const l: [string, string][] = [...(c.atores.length ? [['Personagem', c.atores.map((a) => nome(a.quem)).join(' e ')] as [string, string]] : []), ...(c.imagem ? [['Imagem', c.imagem] as [string, string]] : []), ...(fundo ? [['Cenário', fundo] as [string, string]] : [])], produto = r.produto?.camadas.length && (c.estilo === 'produto-camadas' || c.junto.includes('produto') || c.camada); if (produto) l.push(['Produto', `${r.produto!.nome || 'Produto'} em ${r.produto!.camadas.length} camadas`]);
  return l.length ? l : [['Imagem', imagensDoRoteiro(r).length ? 'Usa as peças do vídeo' : 'Sem imagem']];
}
export function TelaRoteiro() {
  const id = useVideo((s) => s.id)!, pasta = useVideo((s) => s.pasta)!, mexer = useVideo((s) => s.mexer), r = pasta.roteiro, ped = pasta.pedido;
  const chave = `roteiro.${id}.${r?.revisao ?? 0}`;
  const [marcas, setMarcas] = useState<Marcas>({}), [geral, setGeral] = useState(''), [copiado, setCopiado] = useState<{ texto: string; passo: string } | null>(null);
  // marcações valem para uma revisão do roteiro: revisão nova começa limpa
  useEffect(() => { const x = rascunho.ler<{ marcas: Marcas; geral: string }>(chave, { marcas: {}, geral: '' }); setMarcas(x.marcas); setGeral(x.geral); }, [chave]);
  const guardar = (m: Marcas, g: string) => { setMarcas(m); setGeral(g); rascunho.gravar(chave, { marcas: m, geral: g }); };
  const marcar = (c: string, x: Partial<MarcaCena>) => guardar({ ...marcas, [c]: { ...marcaVazia, ...marcas[c], ...x } }, geral);
  const [recusadas, setRecusadas] = useState<{ voz: string; motivo?: string }[] | null>(null), [trocando, setTrocando] = useState<string | null>(null), [vozes, setVozes] = useState<VozConta[]>([]);
  const quem = useMemo(() => elencoDe(ped, r), [ped, r]), [temChave, setTemChave] = useState<boolean | null>(null), eleven = ped?.voz.modo === 'elevenlabs', verChave = () => api.estado().then((e) => setTemChave(e.chaveVoz), () => {});
  useEffect(() => { verChave(); }, []);
  useEffect(() => { if (temChave && eleven) api.vozes().then(setVozes, () => {}); }, [temChave, eleven]);
  const idsVoz = eleven ? quem.map((q) => q.voz).filter(Boolean).join() : '';
  useEffect(() => { if (!r || !idsVoz) return; let vivo = true; api.estado().then((e) => (e.chaveVoz ? api.conferirVozes(idsVoz.split(',')) : null)).then((x) => { if (vivo) setRecusadas(x?.recusadas ?? null); }, () => {}); return () => { vivo = false; }; }, [idsVoz, r?.revisao]);
  const escolher = (q: string) => vozes.length ? setTrocando(q) : api.vozes().then((v) => { setVozes(v); setTrocando(q); }, falhou('A lista de vozes não abriu'));
  const trocarVoz = async (voz: string) => { const novo = { ...ped!, voz: { ...ped!.voz, quem: quem.map((q) => (q.id === trocando ? { id: q.id, nome: q.nome, voz, vozNome: vozes.find((v) => v.id === voz)?.nome, minha: true } : q)) } }; setTrocando(null); try { await api.gravar(id, 'pedido.json', novo); mexer({ pedido: novo }); } catch (e) { falhou('A voz não foi trocada')(e); } };
  const previsto = useMemo(() => (r ? preverRoteiro(r, ped ?? undefined) : null), [r, ped]);
  const rot = useMemo(() => (r ? RoteiroDoMotor.parse(r) : null), [r]);
  const nomeDe = (q: string) => quem.find((x) => x.id === q)?.nome ?? q;

  if (!r) return null; // sem roteiro, a tela do pedido fica no lugar
  const n = contarMudancas(marcas, geral), aprovado = pasta.aprovacao?.aprovado && pasta.aprovacao.versaoRoteiro === r.revisao && !(pasta.mudancas?.versaoRoteiro === r.revisao && Date.parse(pasta.mudancas.em) > Date.parse(pasta.aprovacao.em)); // pedir mudança depois desfaz a aprovação
  const comMudanca = r.cenas.filter((c) => contarMudancas({ x: marcas[c.id] ?? marcaVazia }, '') > 0).length;
  const aprovar = async () => {
    const a = { versaoRoteiro: r.revisao, aprovado: true, em: new Date().toISOString() };
    try {
      // a voz que a pessoa ouviu é a que vai ser gerada
      if (ped?.voz.escolha === 'claude' && r.elenco?.length) { const novo = { ...ped, voz: { ...ped.voz, quem } }; await api.gravar(id, 'pedido.json', novo); mexer({ pedido: novo }); }
      await api.gravar(id, 'aprovacao.json', a); mexer({ aprovacao: a });
      if (api.simular) setCopiado({ texto: textoAprovado(id, r), passo: 'Cole na conversa do Claude Code. Ele começa as imagens, a voz e a montagem.' }); else { avisar('sucesso', 'Roteiro aprovado.'); ir(paraVideo(id, 'imagens')); }
    } catch (e) { falhou('A aprovação não foi gravada')(e); }
  };
  const pedido = textoMudancas(id, r, marcas, geral, nomeDe), enviadas = pasta.mudancas?.versaoRoteiro === r.revisao && pasta.mudancas.texto === pedido;
  const pedirMudancas = async () => {
    if (api.simular) return setCopiado({ texto: pedido, passo: 'Cole na conversa do Claude Code. O roteiro novo aparece aqui quando ficar pronto.' });
    const m = { versaoRoteiro: r.revisao, texto: pedido, em: new Date().toISOString() };
    try { await api.gravar(id, 'mudancas.json', m); mexer({ mudancas: m }); avisar('sucesso', 'Mudanças enviadas. O roteiro novo aparece aqui quando ficar pronto.'); } catch (e) { falhou('As mudanças não foram enviadas')(e); }
  };
  let t = 0;
  // voz que a chave não aceita aparece antes da aprovação, não no meio da produção
  const vozesPedido = ped?.voz.modo === 'elevenlabs' ? quem.filter((q) => q.voz) : [], usadasAqui = vozesPedido.filter((q) => r.cenas.some((c) => c.quem === q.id && c.fala.trim()));
  const falam = eleven ? quem.filter((q) => r.cenas.some((c) => c.quem === q.id && c.fala.trim())) : [], ruins = usadasAqui.filter((q) => recusadas?.some((x) => x.voz === q.voz));
  return <main className="pagina roteiro">
    <div className="cabeca"><div><h1>Roteiro</h1><p className="bm-fraco">Versão {r.revisao} · {relogio(previsto!.segundos)} previstos{ped ? `, para uma média de ${relogio(ped.duracaoMedia)}` : ''} · {plural(previsto!.cenas, 'cena', 'cenas')}{r.motor === 'cenas' ? '' : ` · ${plural(previsto!.imagens, 'imagem', 'imagens')}`}{ped?.voz.modo === 'elevenlabs' ? ` · ${previsto!.caracteres.toLocaleString('pt-BR')} caracteres de voz` : ''}</p></div></div>
    {aprovado && <div className="bm-aviso sucesso"><span>Você aprovou esta versão.</span><a className="bm-botao" href={paraVideo(id, 'imagens')}>Ver imagens</a></div>}
    {(eleven || r.cores) && <section className="elenco-roteiro" aria-label="Vozes e visual">
      {eleven && falam.length > 0 && <><h2>Quem fala</h2><ul>{falam.map((q) => { const v = vozes.find((x) => x.id === q.voz); return <li key={q.id}><div><b>{q.nome}</b><span>{q.voz ? `Voz: ${v?.nome ?? q.vozNome ?? q.voz}` : 'Voz a escolher'}</span>{q.porque && <small className="bm-fraco">{q.porque}</small>}</div><div className="bm-fila"><Ouvir v={v} /><button className="bm-botao" disabled={!temChave} onClick={() => escolher(q.id)}>{q.voz ? 'Trocar' : 'Escolher'}</button></div></li>; })}</ul></>}
      {eleven && temChave === false && <><p>Sem a chave do ElevenLabs, este vídeo não tem narração nem som próprio. Guarde a chave para ouvir e escolher as vozes.</p><ChaveVoz tem={false} aoMudar={verChave} /></>}
      {r.cores && <div className="bm-fila"><Amostra p={r.cores} />{r.fontes && FONTES[r.fontes] && <span style={{ fontFamily: `"${FONTES[r.fontes].titulo.familia}"`, fontWeight: FONTES[r.fontes].titulo.peso, fontSize: 24 }}>{r.titulo}</span>}</div>}
      {eleven && temChave && <p className="bm-fraco">Depois de aprovado, o Claude gera no ElevenLabs {previsto!.caracteres ? `${previsto!.caracteres.toLocaleString('pt-BR')} caracteres de fala, ` : ''}uma música de {Math.round(previsto!.segundos)} s e os efeitos das cenas. Pela tabela da API, perto de US$ {gasto(previsto!.caracteres, previsto!.segundos).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. Refazer gasta de novo.</p>}
    </section>}
    {[...ruins].map((q) => <div key={q.id} className="bm-aviso erro"><span>{q.voz ? `A sua chave não aceita a voz de ${q.nome}.${recusadas?.find((x) => x.voz === q.voz)?.motivo ? ` ${recusadas.find((x) => x.voz === q.voz)!.motivo}` : ''}` : `${q.nome} ainda não tem voz.`}</span><button className="bm-botao" onClick={() => escolher(q.id)}>Escolher voz</button></div>)}
    {trocando && <BibliotecaVozes vozes={vozes} atual={quem.find((q) => q.id === trocando)?.voz} aoFechar={() => setTrocando(null)} aoEscolher={trocarVoz} />}
    <ol className="cartoes">{r.cenas.map((c, i) => {
      const m = marcas[c.id] ?? marcaVazia, de = t, dura = previsto!.porCena[c.id] ?? 0; t += dura; const mudou = contarMudancas({ x: m }, '') > 0, cabe = palavras(`${c.linha} ${c.destaque}`).length * 0.3 + 0.5;
      return <li key={c.id}><article className={`bm-cena ${mudou ? 'mudou' : ''}`} aria-labelledby={`t-${c.id}`}>
        <header><b id={`t-${c.id}`}>Cena {i + 1}</b><span className="bm-fraco bm-num">{relogio(de)} a {relogio(t)}</span><button className="bm-botao" aria-pressed={!!m.gostei} onClick={() => marcar(c.id, { gostei: !m.gostei })}><ThumbsUp size={16} aria-hidden="true" />Gostei</button></header>
        {c.fala ? <p className="fala">{c.fala}</p> : <p className="fala bm-fraco">Sem narração nesta cena.</p>}
        <dl><dt>Na tela</dt><dd>{c.linha} <strong>{c.destaque}</strong></dd>{c.etiqueta && <><dt>Etiqueta</dt><dd>{c.etiqueta}</dd></>}{doRoteiro(rot!, c.id, r.motor === 'cenas').map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}<dt>Movimento</dt><dd>{c.movimento || 'Não descrito'}</dd>
          {c.fala && ped?.voz.modo !== 'sem' && <><dt><label htmlFor={`q-${c.id}`}>Quem fala</label></dt><dd>{quem.length > 1 ? <select id={`q-${c.id}`} value={m.quem ?? c.quem} onChange={(e) => marcar(c.id, { quem: e.target.value === c.quem ? undefined : e.target.value })}>{quem.map((q) => <option key={q.id} value={q.id}>{q.nome}</option>)}</select> : nomeDe(c.quem)}</dd></>}</dl>
        {cabe > dura && <p className="nota-curta">O texto da tela pede cerca de {cabe.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s para ser lido.</p>}
        <div className="bm-fila" role="group" aria-label={`Mudanças na cena ${i + 1}`}>{SUGESTOES.filter((s) => !(s === 'Juntar com a próxima' && i === r.cenas.length - 1) && !(s === 'Mudar a imagem' && !c.imagem)).map((s) => { const on = m.sugestoes.includes(s); return <button key={s} className="bm-botao" aria-pressed={on} onClick={() => marcar(c.id, { sugestoes: on ? m.sugestoes.filter((x) => x !== s) : [...m.sugestoes, s] })}>{s}</button>; })}</div>
        <div className="bm-campo"><label htmlFor={`l-${c.id}`}>O que mudar nesta cena</label><textarea id={`l-${c.id}`} className="baixa" value={m.livre} onChange={(e) => marcar(c.id, { livre: e.target.value })} /></div>
      </article></li>;
    })}</ol>
    <div className="bm-campo geral"><label htmlFor="geral">Mudança no vídeo inteiro</label><textarea id="geral" className="baixa" value={geral} onChange={(e) => guardar(marcas, e.target.value)} /></div>
    <div className="bm-pedido">{n ? <><span><b className="bm-num">{plural(n, 'mudança', 'mudanças')}</b> <span className="bm-fraco">{comMudanca ? `em ${plural(comMudanca, 'cena', 'cenas')}` : 'no vídeo inteiro'}</span></span><button className="bm-botao limpo" onClick={() => { guardar({}, ''); avisar('info', 'Marcações apagadas.'); }}>Limpar</button><button className="bm-botao acao" disabled={enviadas && !api.simular} onClick={pedirMudancas}>{api.simular ? 'Copiar mudanças' : enviadas ? 'Mudanças enviadas' : 'Enviar mudanças'} ({n})</button></>
      : <><span className="bm-fraco">Sem mudanças marcadas. Imagens e voz só começam depois da aprovação.</span><button className="bm-botao acao" disabled={!!aprovado && !api.simular} onClick={aprovar}>{api.simular ? (aprovado ? 'Copiar aprovação de novo' : 'Aprovar e copiar') : aprovado ? 'Aprovado' : 'Aprovar roteiro'}</button></>}</div>
    {copiado && <TextoCopiado {...copiado} aoFechar={() => { setCopiado(null); if (useVideo.getState().pasta?.aprovacao?.versaoRoteiro === r.revisao) ir(paraVideo(id, 'imagens')); }} />}
  </main>;
}
