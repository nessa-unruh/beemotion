import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { api } from '../api';
import { useVideo } from '../video';
import { gravarAudio } from '../comum/midia';
import { avisar, falhou, Situacao } from '../comum/pecas';
import { num, plural } from '../comum/util';
import { paraVideo } from '../rota';
import { Montar } from './Montar';
import { ChaveVoz } from './Inicio';

export function TelaVoz() {
  const id = useVideo((s) => s.id)!, p = useVideo((s) => s.pasta)!, versoes = useVideo((s) => s.versoes), eleven = p.pedido?.voz.modo === 'elevenlabs';
  const [est, setEst] = useState<{ caracteres: number; novas: string[] } | null>(null), [temChave, setTemChave] = useState<boolean | null>(null), [indo, setIndo] = useState<string | null>(null), [gravando, setGravando] = useState('');
  const gravador = useRef<MediaRecorder | null>(null), campo = useRef<HTMLInputElement>(null), alvo = useRef('');
  const vozesChave = JSON.stringify(p.vozes);
  const conferir = () => { if (eleven) { api.estado().then((e) => setTemChave(e.chaveVoz), () => {}); api.estimarVoz(id).then(setEst, () => setEst(null)); } };
  useEffect(conferir, [id, vozesChave, p.roteiro?.revisao]);
  useEffect(() => () => { const g = gravador.current; if (g?.state === 'recording') { g.onstop = null; g.stop(); g.stream.getTracks().forEach((t) => t.stop()); } }, []);
  if (!p.roteiro) return <main className="pagina estreita espera"><h1>Voz</h1><p>As falas saem do roteiro, que ainda não chegou.</p><a className="bm-botao" href={paraVideo(id, 'roteiro')}>Ir para o roteiro</a></main>;
  const falas = p.roteiro.cenas.map((c, i) => ({ ...c, n: i + 1 })).filter((c) => c.fala.trim()), prontas = falas.filter((c) => p.vozes[c.id]).length, aprovado = p.aprovacao?.aprovado && p.aprovacao.versaoRoteiro === p.roteiro.revisao;
  const gerar = async (cenas?: string[]) => { setIndo(cenas?.[0] ?? '*'); try { await api.gerarVoz(id, cenas); await useVideo.getState().recarregar(); avisar('sucesso', 'Voz gerada.'); } catch (e) { falhou('A voz não foi gerada')(e); } setIndo(null); };
  const guardar = async (cena: string, b: Blob, nome?: string) => { setIndo(cena); try { await gravarAudio(id, cena, b, nome); avisar('sucesso', 'Gravação guardada na pasta do vídeo.'); } catch (e) { falhou('A gravação não foi guardada')(e); } setIndo(null); };
  const gravar = async (cena: string) => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true } }), g = new MediaRecorder(s), partes: Blob[] = [];
      g.ondataavailable = (e) => partes.push(e.data); g.onstop = () => { s.getTracks().forEach((t) => t.stop()); setGravando(''); guardar(cena, new Blob(partes, { type: g.mimeType })); };
      gravador.current = g; g.start(); setGravando(cena);
    } catch (e) { avisar('erro', (e as Error).name === 'NotAllowedError' ? 'O navegador não liberou o microfone. Permita o acesso na barra de endereço e tente de novo.' : 'Nenhum microfone respondeu.'); }
  };
  const nome = (q: string) => p.pedido?.voz.quem.find((x) => x.id === q)?.nome ?? q;
  return <main className="pagina">
    <div className="cabeca"><div><h1>Voz</h1><p className="bm-fraco">{prontas} de {plural(falas.length, 'fala pronta', 'falas prontas')}.</p></div>
      {eleven && temChave && !!est?.novas.length && <button className="bm-botao acao" disabled={!aprovado || indo !== null} onClick={() => gerar()}>{indo === '*' ? 'Gerando…' : `Gerar ${plural(est.novas.length, 'fala', 'falas')} (${est.caracteres.toLocaleString('pt-BR')} caracteres)`}</button>}</div>
    {eleven && temChave === false && <ChaveVoz tem={false} aoMudar={conferir} />}
    {eleven && !aprovado && <div className="bm-aviso"><span>Aprove o roteiro antes de gerar a voz, para não gastar créditos em uma fala que ainda vai mudar.</span><a className="bm-botao" href={paraVideo(id, 'roteiro')}>Ver roteiro</a></div>}
    <ul className="lista-falas">{falas.map((c) => { const v = p.vozes[c.id], velha = v && v.texto.trim() !== c.fala.trim(); return <li key={c.id} className="bm-cena">
      <header><b>Cena {c.n}</b><span className="bm-fraco">{nome(c.quem)}</span><Situacao s={indo === c.id || indo === '*' && !v ? 'andamento' : velha ? 'problema' : v ? 'pronta' : 'pendente'}>{gravando === c.id ? 'Gravando' : indo === c.id || (indo === '*' && !v) ? 'Trabalhando' : velha ? 'Fala mudou depois do áudio' : v ? `Pronta, ${num(v.duracao)} s` : 'Pendente'}</Situacao></header>
      <p className="fala">{c.fala}</p>
      {v && <audio controls preload="none" src={api.url(id, v.arquivo, versoes[v.arquivo] ?? versoes[`audio/${c.id}.json`])} aria-label={`Áudio da cena ${c.n}`} />}
      <div className="bm-fila">{gravando === c.id ? <button className="bm-botao" onClick={() => gravador.current?.stop()}><Square size={16} aria-hidden="true" />Parar e guardar</button> : <button className="bm-botao" disabled={!!gravando || indo !== null} onClick={() => gravar(c.id)}><Mic size={16} aria-hidden="true" />{v ? 'Gravar de novo' : 'Gravar agora'}</button>}
        <button className="bm-botao" disabled={!!gravando || indo !== null} onClick={() => { alvo.current = c.id; campo.current!.click(); }}>Enviar áudio</button>
        {eleven && temChave && (velha || !v) && <button className="bm-botao" disabled={!aprovado || indo !== null} onClick={() => gerar([c.id])}>Gerar esta fala</button>}</div>
    </li>; })}</ul>
    <input ref={campo} type="file" hidden accept=".m4a,.mp3,.wav,audio/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) guardar(alvo.current, f, f.name); e.target.value = ''; }} />
    <Montar falta={falas.length - prontas ? `${plural(falas.length - prontas, 'fala pendente', 'falas pendentes')}. A cena sem áudio fica só com trilha e efeitos.` : ''} />
  </main>;
}
