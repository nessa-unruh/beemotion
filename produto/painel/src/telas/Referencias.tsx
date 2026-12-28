import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { api } from '../api';
import type { Papel, RefEscolhida, Referencia } from '../tipos';
import { Amostra, avisar, Dialogo, falhou, Situacao, SoltarArquivo, TextoCopiado } from '../comum/pecas';
import { PAPEIS, textoReferencia } from '../comum/pedidos';
import { num } from '../comum/util';

const ACEITA = 'video/mp4,video/quicktime,video/webm,image/png,image/jpeg,image/webp';
export function useReferencias() {
  const [lista, setLista] = useState<Referencia[] | null>(null), [erro, setErro] = useState('');
  const carregar = () => api.referencias().then((l) => { setLista(l); setErro(''); }, (e) => setErro(e.message));
  useEffect(() => { carregar(); const v = () => { if (!document.hidden) carregar(); }; let espera = 0; const n = () => { clearTimeout(espera); espera = window.setTimeout(carregar, 250); }; addEventListener('focus', v); addEventListener('bm-referencia', n); return () => { clearTimeout(espera); removeEventListener('focus', v); removeEventListener('bm-referencia', n); }; }, []);
  return { lista, erro, carregar };
}
const Midia = ({ r }: { r: Referencia }) => r.ficha?.miniatura || r.miniatura || r.tipo === 'imagem' ? <img src={api.urlReferencia(r.id, r.ficha?.miniatura ?? r.miniatura ?? r.arquivo)} alt="" loading="lazy" /> : <video src={`${api.urlReferencia(r.id, r.arquivo)}#t=0.5`} muted playsInline preload="metadata" />;
export const nomeRef = (r: Referencia) => r.ficha?.nome ?? r.nome;

export function TelaReferencias() {
  const { lista, erro, carregar } = useReferencias(), [indo, setIndo] = useState(false), [ver, setVer] = useState<Referencia | null>(null), [apagar, setApagar] = useState<Referencia | null>(null), [pedido, setPedido] = useState('');
  const enviar = async (f: File) => { setIndo(true); try { await api.enviarReferencia(f); avisar('sucesso', 'Referência guardada.'); await carregar(); } catch (e) { falhou('A referência não foi guardada')(e); } setIndo(false); };
  return <main className="pagina">
    <div className="cabeca"><div><h1>Referências</h1><p className="bm-fraco">Envie um vídeo ou uma imagem. O Claude descreve cores, letras, cortes e movimento, e o resultado vira um estilo para usar em qualquer vídeo.</p></div></div>
    {erro && <div className="bm-aviso erro"><span>{erro}</span><button className="bm-botao" onClick={carregar}>Tentar de novo</button></div>}
    <SoltarArquivo aceita={ACEITA} rotulo={indo ? 'Guardando…' : 'Escolher vídeo ou imagem'} aoReceber={enviar}><p>Solte o arquivo aqui</p></SoltarArquivo>
    {lista && <ul className="grade-imagens">{lista.map((r) => <li key={r.id} className="bm-cena referencia"><Midia r={r} />
      <header><b>{nomeRef(r)}</b><span className="bm-fraco" /><Situacao s={r.ficha ? 'pronta' : r.situacao === 'erro' ? 'problema' : 'pendente'}>{r.ficha ? 'Estilo pronto' : r.situacao === 'erro' ? 'Não abriu' : r.situacao === 'medindo' ? 'Lendo o arquivo…' : 'Sem análise'}</Situacao></header>
      {!r.ficha && r.medidas?.erro && <p className="bm-fraco">{r.medidas.erro}</p>}
      {r.ficha?.paleta && <Amostra p={r.ficha.paleta} />}
      <div className="bm-fila">{r.ficha ? <button className="bm-botao" onClick={() => setVer(r)}>Ver estilo</button> : r.situacao !== 'erro' && <button className="bm-botao acao" disabled={r.situacao === 'medindo'} onClick={() => setPedido(textoReferencia(r))}>Copiar pedido de análise</button>}
        <button className="bm-botao limpo icone" aria-label={`Renomear ${nomeRef(r)}`} title="Renomear" onClick={() => setVer(r)}><Pencil size={16} /></button><button className="bm-botao limpo icone" aria-label={`Apagar ${nomeRef(r)}`} title="Apagar" onClick={() => setApagar(r)}><Trash2 size={16} /></button></div></li>)}</ul>}
    {ver && <Dialogo titulo={nomeRef(ver)} larga aoFechar={() => setVer(null)}><div className="pronto"><Midia r={ver} /><div>
      <form className="bm-campo" onSubmit={(e) => { e.preventDefault(); const n = String(new FormData(e.currentTarget).get('n')).trim(); if (n) api.renomearReferencia(ver.id, n).then(() => { setVer(null); carregar(); }, falhou('O nome não mudou')); }}><label htmlFor="nome-ref">Nome</label><input id="nome-ref" name="n" type="text" maxLength={60} defaultValue={nomeRef(ver)} /><button className="bm-botao">Salvar nome</button></form>
      {ver.ficha && <>{ver.ficha.descricao && <p>{ver.ficha.descricao}</p>}{ver.ficha.paleta && <Amostra p={ver.ficha.paleta} />}<dl className="ficha">{ver.ficha.cortes != null && <><dt>Cortes</dt><dd>{ver.ficha.cortes}</dd></>}{ver.ficha.duracaoMedia != null && <><dt>Duração média da cena</dt><dd>{num(ver.ficha.duracaoMedia)} s</dd></>}{ver.ficha.bpm != null && <><dt>Ritmo</dt><dd>{Math.round(ver.ficha.bpm)} BPM</dd></>}</dl></>}
      <button className="bm-botao limpo" onClick={() => setVer(null)}>Fechar</button></div></div></Dialogo>}
    {apagar && <Dialogo titulo="Apagar esta referência?" aoFechar={() => setApagar(null)}><p>Os vídeos que já usaram o estilo continuam iguais.</p><div className="bm-fila"><button className="bm-botao acao" onClick={() => { const r = apagar; setApagar(null); api.apagarReferencia(r.id).then(carregar, falhou('A referência não foi apagada')); }}>Apagar referência</button><button className="bm-botao limpo" onClick={() => setApagar(null)}>Cancelar</button></div></Dialogo>}
    {pedido && <TextoCopiado texto={pedido} passo="Cole na conversa do Claude Code. O estilo aparece aqui quando a análise terminar." aoFechar={() => setPedido('')} />}
  </main>;
}

/** Imagem escolhida na criação. Só vai para a pasta quando o vídeo é criado. */
export type Enviada = { f: File; url: string; papel: Papel; nota: string };
const IMAGEM = /\.(png|webp|jpe?g)$/i, MAXIMO = 12;
/** Na criação: imagens deste vídeo, cada uma com o que é e como usar, e as referências já guardadas. Vídeo entra direto na biblioteca, para ser medido. */
export function EscolherReferencias({ enviadas, mudarEnviadas, papeis, novoPapel, valor, mudar }: { enviadas: Enviada[]; mudarEnviadas: (v: Enviada[]) => void; papeis: Papel[]; novoPapel: Papel; valor: RefEscolhida[]; mudar: (v: RefEscolhida[]) => void }) {
  const { lista, carregar } = useReferencias(), [indo, setIndo] = useState(false);
  const receber = async (f: File) => {
    if (IMAGEM.test(f.name)) return enviadas.length >= MAXIMO ? avisar('erro', `São até ${MAXIMO} imagens.`) : mudarEnviadas([...enviadas, { f, url: URL.createObjectURL(f), papel: novoPapel, nota: '' }]);
    setIndo(true); try { const r = await api.enviarReferencia(f); await carregar(); mudar([...valor, { id: r.id, nome: r.nome, uso: 'estilo' }]); } catch (e) { falhou('A referência não foi guardada')(e); } setIndo(false);
  };
  const por = (i: number, x: Partial<Enviada>) => mudarEnviadas(enviadas.map((e, j) => (j === i ? { ...e, ...x } : e)));
  return <><SoltarArquivo aceita={ACEITA} rotulo={indo ? 'Guardando…' : enviadas.length ? 'Enviar outra' : 'Enviar imagem ou vídeo'} aoReceber={receber} />
    {enviadas.length > 0 && <ul className="enviadas">{enviadas.map((e, i) => <li key={e.url}><img src={e.url} alt={`Imagem ${i + 1}: ${e.f.name}`} />
      <div className="bm-campo"><label htmlFor={`papel-${i}`}>O que é</label><select id={`papel-${i}`} value={e.papel} onChange={(x) => por(i, { papel: x.target.value as Papel })}>{papeis.map((v) => <option key={v} value={v}>{PAPEIS[v]}</option>)}</select></div>
      <div className="bm-campo"><label htmlFor={`nota-${i}`}>Como usar (opcional)</label><input id={`nota-${i}`} type="text" maxLength={160} placeholder={DICAS[e.papel]} value={e.nota} onChange={(x) => por(i, { nota: x.target.value })} /></div>
      <button type="button" className="bm-botao limpo icone" aria-label={`Remover ${e.f.name}`} title="Remover" onClick={() => { URL.revokeObjectURL(e.url); mudarEnviadas(enviadas.filter((_, j) => j !== i)); }}><Trash2 size={18} /></button></li>)}</ul>}
    {!!lista?.length && <><h3>Já guardadas</h3><ul className="escolha-ref">{lista.map((r) => { const v = valor.find((x) => x.id === r.id), muda = (y: Partial<RefEscolhida>) => mudar(valor.map((x) => (x.id === r.id ? { ...x, ...y } : x))); return <li key={r.id} className={v ? 'atual' : ''}><label><input type="checkbox" checked={!!v} onChange={(e) => mudar(e.target.checked ? [...valor, { id: r.id, nome: nomeRef(r), uso: 'estilo' }] : valor.filter((x) => x.id !== r.id))} /><Midia r={r} /><span>{nomeRef(r)}</span></label>
      {v && <><select aria-label={`Como usar ${nomeRef(r)}`} value={v.uso} onChange={(e) => muda({ uso: e.target.value as 'estilo' })}><option value="estilo">Seguir o estilo</option><option value="conteudo">Usar como assunto</option></select><input type="text" maxLength={160} aria-label={`Observação sobre ${nomeRef(r)}`} placeholder="Ex.: usar só o ritmo" value={v.nota ?? ''} onChange={(e) => muda({ nota: e.target.value })} /></>}</li>; })}</ul></>}</>;
}
const DICAS: Record<Papel, string> = { produto: 'Ex.: foto de cima', pessoa: 'Ex.: dona da loja, usar o rosto', mascote: 'Ex.: não mudar as cores', logo: 'Ex.: só no final', ambiente: 'Ex.: usar como cenário', estilo: 'Ex.: usar só a cor', outro: 'Diga como usar' };
