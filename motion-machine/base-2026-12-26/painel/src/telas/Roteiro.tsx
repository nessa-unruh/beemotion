import { useEffect, useMemo, useState } from 'react';
import { ThumbsUp } from 'lucide-react';
import { api } from '../api';
import { useVideo } from '../video';
import { preverRoteiro } from '../motor';
import { avisar, falhou, TextoCopiado } from '../comum/pecas';
import { contarMudancas, marcaVazia, SUGESTOES, textoAprovado, textoCriar, textoMudancas, type MarcaCena, type Marcas } from '../comum/pedidos';
import { palavras, plural, rascunho, relogio } from '../comum/util';
import { nomesDoPedido } from '../estilo/pedido';
import { ir, paraVideo } from '../rota';
import type { VozConta } from '../tipos';
import { BibliotecaVozes } from './Vozes';

export function TelaRoteiro() {
  const id = useVideo((s) => s.id)!, pasta = useVideo((s) => s.pasta)!, mexer = useVideo((s) => s.mexer), r = pasta.roteiro, ped = pasta.pedido;
  const chave = `roteiro.${id}.${r?.revisao ?? 0}`;
  const [marcas, setMarcas] = useState<Marcas>({}), [geral, setGeral] = useState(''), [copiado, setCopiado] = useState<{ texto: string; passo: string } | null>(null);
  // marcações valem para uma revisão do roteiro: revisão nova começa limpa
  useEffect(() => { const x = rascunho.ler<{ marcas: Marcas; geral: string }>(chave, { marcas: {}, geral: '' }); setMarcas(x.marcas); setGeral(x.geral); }, [chave]);
  const guardar = (m: Marcas, g: string) => { setMarcas(m); setGeral(g); rascunho.gravar(chave, { marcas: m, geral: g }); };
  const marcar = (c: string, x: Partial<MarcaCena>) => guardar({ ...marcas, [c]: { ...marcaVazia, ...marcas[c], ...x } }, geral);
  const [recusadas, setRecusadas] = useState<{ voz: string; motivo?: string }[] | null>(null), [trocando, setTrocando] = useState<string | null>(null), [vozes, setVozes] = useState<VozConta[]>([]);
  const idsVoz = ped?.voz.modo === 'elevenlabs' ? ped.voz.quem.map((q) => q.voz).filter(Boolean).join() : '';
  useEffect(() => { if (!r || !idsVoz) return; let vivo = true; api.estado().then((e) => (e.chaveVoz ? api.conferirVozes(idsVoz.split(',')) : null)).then((x) => { if (vivo) setRecusadas(x?.recusadas ?? null); }, () => {}); return () => { vivo = false; }; }, [idsVoz, r?.revisao]);
  const escolher = (q: string) => api.vozes().then((v) => { setVozes(v); setTrocando(q); }, falhou('A lista de vozes não abriu'));
  const trocarVoz = async (voz: string) => { const novo = { ...ped!, voz: { ...ped!.voz, quem: ped!.voz.quem.map((q) => (q.id === trocando ? { ...q, voz } : q)) } }; setTrocando(null); try { await api.gravar(id, 'pedido.json', novo); mexer({ pedido: novo }); } catch (e) { falhou('A voz não foi trocada')(e); } };
  const previsto = useMemo(() => (r ? preverRoteiro(r, ped ?? undefined) : null), [r, ped]);
  const quem = ped?.voz.quem ?? [{ id: 'narrador', nome: 'Narrador' }], nomeDe = (q: string) => quem.find((x) => x.id === q)?.nome ?? q;

  if (!r) return <main className="pagina estreita espera">
    <h1>Esperando o roteiro</h1>
    <p>Cole o pedido na conversa do Claude Code. Assim que o Claude gravar o roteiro, ele aparece aqui sozinho.</p>
    {ped && <button className="bm-botao acao" onClick={() => setCopiado({ texto: textoCriar(ped, nomesDoPedido(ped)), passo: 'Cole na conversa do Claude Code, aberto na pasta do Beemotion.' })}>Copiar pedido de novo</button>}
    {copiado && <TextoCopiado {...copiado} aoFechar={() => setCopiado(null)} />}
  </main>;

  const n = contarMudancas(marcas, geral), aprovado = pasta.aprovacao?.aprovado && pasta.aprovacao.versaoRoteiro === r.revisao;
  const comMudanca = r.cenas.filter((c) => contarMudancas({ x: marcas[c.id] ?? marcaVazia }, '') > 0).length;
  const aprovar = async () => {
    const a = { versaoRoteiro: r.revisao, aprovado: true, em: new Date().toISOString() };
    try { await api.gravar(id, 'aprovacao.json', a); mexer({ aprovacao: a }); setCopiado({ texto: textoAprovado(id, r), passo: 'Cole na conversa do Claude Code. Ele começa as imagens, a voz e a montagem.' }); } catch (e) { falhou('A aprovação não foi gravada')(e); }
  };
  let t = 0;
  // voz que a chave não aceita aparece antes da aprovação, não no meio da produção
  const vozesPedido = ped?.voz.modo === 'elevenlabs' ? quem.filter((q) => q.voz) : [], usadasAqui = vozesPedido.filter((q) => r.cenas.some((c) => c.quem === q.id && c.fala.trim())), semVoz = ped?.voz.modo === 'elevenlabs' ? quem.filter((q) => !q.voz && r.cenas.some((c) => c.quem === q.id && c.fala.trim())) : [];
  const ruins = usadasAqui.filter((q) => recusadas?.some((x) => x.voz === q.voz));
  return <main className="pagina roteiro">
    <div className="cabeca"><div><h1>Roteiro</h1><p className="bm-fraco">Versão {r.revisao} · {relogio(previsto!.segundos)} previstos{ped ? `, para uma média de ${relogio(ped.duracaoMedia)}` : ''} · {plural(previsto!.cenas, 'cena', 'cenas')} · {plural(previsto!.imagens, 'imagem', 'imagens')}{ped?.voz.modo === 'elevenlabs' ? ` · ${previsto!.caracteres.toLocaleString('pt-BR')} caracteres de voz` : ''}</p></div></div>
    {aprovado && <div className="bm-aviso sucesso"><span>Você aprovou esta versão.</span><a className="bm-botao" href={paraVideo(id, 'imagens')}>Ver imagens</a></div>}
    {[...ruins, ...semVoz].map((q) => <div key={q.id} className="bm-aviso erro"><span>{q.voz ? `A sua chave não aceita a voz de ${q.nome}.${recusadas?.find((x) => x.voz === q.voz)?.motivo ? ` ${recusadas.find((x) => x.voz === q.voz)!.motivo}` : ''}` : `${q.nome} ainda não tem voz.`}</span><button className="bm-botao" onClick={() => escolher(q.id)}>Escolher voz</button></div>)}
    {trocando && <BibliotecaVozes vozes={vozes} atual={quem.find((q) => q.id === trocando)?.voz} aoFechar={() => setTrocando(null)} aoEscolher={trocarVoz} />}
    <ol className="cartoes">{r.cenas.map((c, i) => {
      const m = marcas[c.id] ?? marcaVazia, de = t, dura = previsto!.porCena[c.id] ?? 0; t += dura; const mudou = contarMudancas({ x: m }, '') > 0, cabe = palavras(`${c.linha} ${c.destaque}`).length * 0.3 + 0.5;
      return <li key={c.id}><article className={`bm-cena ${mudou ? 'mudou' : ''}`} aria-labelledby={`t-${c.id}`}>
        <header><b id={`t-${c.id}`}>Cena {i + 1}</b><span className="bm-fraco bm-num">{relogio(de)} a {relogio(t)}</span><button className="bm-botao" aria-pressed={!!m.gostei} onClick={() => marcar(c.id, { gostei: !m.gostei })}><ThumbsUp size={16} aria-hidden="true" />Gostei</button></header>
        {c.fala ? <p className="fala">{c.fala}</p> : <p className="fala bm-fraco">Sem narração nesta cena.</p>}
        <dl><dt>Na tela</dt><dd>{c.linha} <strong>{c.destaque}</strong></dd>{c.etiqueta && <><dt>Etiqueta</dt><dd>{c.etiqueta}</dd></>}<dt>Imagem</dt><dd>{c.imagem ?? 'Sem imagem'}</dd><dt>Movimento</dt><dd>{c.movimento || 'Não descrito'}</dd>
          {c.fala && ped?.voz.modo !== 'sem' && <><dt><label htmlFor={`q-${c.id}`}>Quem fala</label></dt><dd>{quem.length > 1 ? <select id={`q-${c.id}`} value={m.quem ?? c.quem} onChange={(e) => marcar(c.id, { quem: e.target.value === c.quem ? undefined : e.target.value })}>{quem.map((q) => <option key={q.id} value={q.id}>{q.nome}</option>)}</select> : nomeDe(c.quem)}</dd></>}</dl>
        {cabe > dura && <p className="nota-curta">O texto da tela pede cerca de {cabe.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s para ser lido.</p>}
        <div className="bm-fila" role="group" aria-label={`Mudanças na cena ${i + 1}`}>{SUGESTOES.filter((s) => !(s === 'Juntar com a próxima' && i === r.cenas.length - 1) && !(s === 'Mudar a imagem' && !c.imagem)).map((s) => { const on = m.sugestoes.includes(s); return <button key={s} className="bm-botao" aria-pressed={on} onClick={() => marcar(c.id, { sugestoes: on ? m.sugestoes.filter((x) => x !== s) : [...m.sugestoes, s] })}>{s}</button>; })}</div>
        <div className="bm-campo"><label htmlFor={`l-${c.id}`}>O que mudar nesta cena</label><textarea id={`l-${c.id}`} className="baixa" value={m.livre} onChange={(e) => marcar(c.id, { livre: e.target.value })} /></div>
      </article></li>;
    })}</ol>
    <div className="bm-campo geral"><label htmlFor="geral">Mudança no vídeo inteiro</label><textarea id="geral" className="baixa" value={geral} onChange={(e) => guardar(marcas, e.target.value)} /></div>
    <div className="bm-pedido">{n ? <><span><b className="bm-num">{plural(n, 'mudança', 'mudanças')}</b> <span className="bm-fraco">{comMudanca ? `em ${plural(comMudanca, 'cena', 'cenas')}` : 'no vídeo inteiro'}</span></span><button className="bm-botao limpo" onClick={() => { guardar({}, ''); avisar('info', 'Marcações apagadas.'); }}>Limpar</button><button className="bm-botao acao" onClick={() => setCopiado({ texto: textoMudancas(id, r, marcas, geral, nomeDe), passo: 'Cole na conversa do Claude Code. O roteiro novo aparece aqui quando ficar pronto.' })}>Copiar mudanças ({n})</button></>
      : <><span className="bm-fraco">Sem mudanças marcadas. Imagens e voz só começam depois da aprovação.</span><button className="bm-botao acao" onClick={aprovar}>{aprovado ? 'Copiar aprovação de novo' : 'Aprovar e copiar'}</button></>}</div>
    {copiado && <TextoCopiado {...copiado} aoFechar={() => { setCopiado(null); if (useVideo.getState().pasta?.aprovacao?.versaoRoteiro === r.revisao) ir(paraVideo(id, 'imagens')); }} />}
  </main>;
}
