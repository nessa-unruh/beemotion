import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { api } from '../api';
import type { Referencia } from '../tipos';
import { Amostra, avisar, Dialogo, falhou, Situacao, SoltarArquivo, TextoCopiado } from '../comum/pecas';
import { textoReferencia } from '../comum/pedidos';
import { num } from '../comum/util';

const ACEITA = 'video/mp4,video/quicktime,video/webm,image/png,image/jpeg,image/webp';
export function useReferencias() {
  const [lista, setLista] = useState<Referencia[] | null>(null), [erro, setErro] = useState('');
  const carregar = () => api.referencias().then((l) => { setLista(l); setErro(''); }, (e) => setErro(e.message));
  useEffect(() => { carregar(); const v = () => { if (!document.hidden) carregar(); }; addEventListener('focus', v); return () => removeEventListener('focus', v); }, []);
  return { lista, erro, carregar };
}
const Midia = ({ r }: { r: Referencia }) => r.ficha?.miniatura || r.tipo === 'imagem' ? <img src={api.urlReferencia(r.id, r.ficha?.miniatura ?? r.arquivo)} alt="" loading="lazy" /> : <video src={`${api.urlReferencia(r.id, r.arquivo)}#t=0.5`} muted playsInline preload="metadata" />;
export const nomeRef = (r: Referencia) => r.ficha?.nome ?? r.nome;

export function TelaReferencias() {
  const { lista, erro, carregar } = useReferencias(), [indo, setIndo] = useState(false), [ver, setVer] = useState<Referencia | null>(null), [apagar, setApagar] = useState<Referencia | null>(null), [pedido, setPedido] = useState('');
  const enviar = async (f: File) => { setIndo(true); try { await api.enviarReferencia(f); avisar('sucesso', 'Referência guardada.'); await carregar(); } catch (e) { falhou('A referência não foi guardada')(e); } setIndo(false); };
  return <main className="pagina">
    <div className="cabeca"><div><h1>Referências</h1><p className="bm-fraco">Envie um vídeo ou uma imagem. O Claude descreve cores, letras, cortes e movimento, e o resultado vira um estilo para usar em qualquer vídeo.</p></div></div>
    {erro && <div className="bm-aviso erro"><span>{erro}</span><button className="bm-botao" onClick={carregar}>Tentar de novo</button></div>}
    <SoltarArquivo aceita={ACEITA} rotulo={indo ? 'Guardando…' : 'Escolher vídeo ou imagem'} aoReceber={enviar}><p>Solte o arquivo aqui</p></SoltarArquivo>
    {lista && <ul className="grade-imagens">{lista.map((r) => <li key={r.id} className="bm-cena referencia"><Midia r={r} />
      <header><b>{nomeRef(r)}</b><span className="bm-fraco" /><Situacao s={r.ficha ? 'pronta' : 'pendente'}>{r.ficha ? 'Estilo pronto' : 'Sem análise'}</Situacao></header>
      {r.ficha?.paleta && <Amostra p={r.ficha.paleta} />}
      <div className="bm-fila">{r.ficha ? <button className="bm-botao" onClick={() => setVer(r)}>Ver estilo</button> : <button className="bm-botao acao" onClick={() => setPedido(textoReferencia(r))}>Copiar pedido de análise</button>}
        <button className="bm-botao limpo icone" aria-label={`Renomear ${nomeRef(r)}`} title="Renomear" onClick={() => setVer(r)}><Pencil size={16} /></button><button className="bm-botao limpo icone" aria-label={`Apagar ${nomeRef(r)}`} title="Apagar" onClick={() => setApagar(r)}><Trash2 size={16} /></button></div></li>)}</ul>}
    {ver && <Dialogo titulo={nomeRef(ver)} larga aoFechar={() => setVer(null)}><div className="pronto"><Midia r={ver} /><div>
      <form className="bm-campo" onSubmit={(e) => { e.preventDefault(); const n = String(new FormData(e.currentTarget).get('n')).trim(); if (n) api.renomearReferencia(ver.id, n).then(() => { setVer(null); carregar(); }, falhou('O nome não mudou')); }}><label htmlFor="nome-ref">Nome</label><input id="nome-ref" name="n" type="text" maxLength={60} defaultValue={nomeRef(ver)} /><button className="bm-botao">Salvar nome</button></form>
      {ver.ficha && <>{ver.ficha.descricao && <p>{ver.ficha.descricao}</p>}{ver.ficha.paleta && <Amostra p={ver.ficha.paleta} />}<dl className="ficha">{ver.ficha.cortes != null && <><dt>Cortes</dt><dd>{ver.ficha.cortes}</dd></>}{ver.ficha.duracaoMedia != null && <><dt>Duração média da cena</dt><dd>{num(ver.ficha.duracaoMedia)} s</dd></>}{ver.ficha.bpm != null && <><dt>Ritmo</dt><dd>{Math.round(ver.ficha.bpm)} BPM</dd></>}</dl></>}
      <button className="bm-botao limpo" onClick={() => setVer(null)}>Fechar</button></div></div></Dialogo>}
    {apagar && <Dialogo titulo="Apagar esta referência?" aoFechar={() => setApagar(null)}><p>Os vídeos que já usaram o estilo continuam iguais.</p><div className="bm-fila"><button className="bm-botao acao" onClick={() => { const r = apagar; setApagar(null); api.apagarReferencia(r.id).then(carregar, falhou('A referência não foi apagada')); }}>Apagar referência</button><button className="bm-botao limpo" onClick={() => setApagar(null)}>Cancelar</button></div></Dialogo>}
    {pedido && <TextoCopiado texto={pedido} passo="Cole na conversa do Claude Code. O estilo aparece aqui quando a análise terminar." aoFechar={() => setPedido('')} />}
  </main>;
}

/** Escolha na criação: cada referência entra como estilo a copiar ou como assunto. */
export function EscolherReferencias({ valor, mudar }: { valor: { id: string; nome: string; uso: 'estilo' | 'conteudo' }[]; mudar: (v: { id: string; nome: string; uso: 'estilo' | 'conteudo' }[]) => void }) {
  const { lista, carregar } = useReferencias(), [indo, setIndo] = useState(false);
  const enviar = async (f: File) => { setIndo(true); try { await api.enviarReferencia(f); await carregar(); } catch (e) { falhou('A referência não foi guardada')(e); } setIndo(false); };
  return <><SoltarArquivo aceita={ACEITA} rotulo={indo ? 'Guardando…' : 'Enviar referência'} aoReceber={enviar} />
    {!!lista?.length && <ul className="escolha-ref">{lista.map((r) => { const v = valor.find((x) => x.id === r.id); return <li key={r.id} className={v ? 'atual' : ''}><label><input type="checkbox" checked={!!v} onChange={(e) => mudar(e.target.checked ? [...valor, { id: r.id, nome: nomeRef(r), uso: 'estilo' }] : valor.filter((x) => x.id !== r.id))} /><Midia r={r} /><span>{nomeRef(r)}</span></label>
      {v && <select aria-label={`Como usar ${nomeRef(r)}`} value={v.uso} onChange={(e) => mudar(valor.map((x) => (x.id === r.id ? { ...x, uso: e.target.value as 'estilo' } : x)))}><option value="estilo">Copiar o estilo</option><option value="conteudo">Usar como assunto</option></select>}</li>; })}</ul>}</>;
}
