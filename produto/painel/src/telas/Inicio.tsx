import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Copy, Download, FolderOpen, Pencil, Play, Plus, Trash2, Upload } from 'lucide-react';
import { api } from '../api';
import type { Estado, ResumoVideo } from '../tipos';
import { ir, paraPasso, paraVideo, type Etapa } from '../rota';
import { Caminho, Trilha } from './Caminho';
import { avisar, Dialogo, falhou, Situacao } from '../comum/pecas';
import { baixar, dataCurta, rascunho } from '../comum/util';

/** Onde o vídeo está no caminho e de quem é a vez. */
const ETAPA: Record<string, { passo: number; vez: string; seu: boolean; vai: Etapa }> = { pedido: { passo: 0, vez: 'Cole o pedido no Claude', seu: true, vai: 'pedido' }, roteiro: { passo: 1, vez: 'Roteiro para você aprovar', seu: true, vai: 'roteiro' }, producao: { passo: 2, vez: 'Com o Claude', seu: false, vai: 'imagens' }, revisao: { passo: 3, vez: 'Em revisão, com o Claude', seu: false, vai: 'estudio' }, estudio: { passo: 3, vez: 'Pronto para ajustar', seu: true, vai: 'estudio' }, pronto: { passo: 4, vez: 'MP4 gerado', seu: false, vai: 'estudio' } };
const Conectar = ({ p }: { p: 'claude' | 'chatgpt' }) => <a className="bm-botao" href={paraPasso(p)}>Conectar</a>;

export function Inicio() {
  const [videos, setVideos] = useState<ResumoVideo[] | null>(null), [estado, setEstado] = useState<Estado | null>(null), [erro, setErro] = useState('');
  const carregar = () => { setErro(''); Promise.all([api.videos(), api.estado()]).then(([v, e]) => { setVideos(v); setEstado(e); }, (e) => setErro(e.message)); };
  useEffect(carregar, []);
  const [renomear, setRenomear] = useState<ResumoVideo | null>(null), [apagar, setApagar] = useState<ResumoVideo | null>(null), [indo, setIndo] = useState(''), zip = useRef<HTMLInputElement>(null);
  const fazer = async (chave: string, oque: string, f: () => Promise<unknown>) => { setIndo(chave); try { await f(); carregar(); } catch (e) { falhou(oque)(e); } setIndo(''); };
  const c = estado?.conexoes;
  const [tema, setTema] = useState(() => rascunho.ler<{ tema?: string }>('criacao', {}).tema ?? '');
  const comecar = () => { rascunho.gravar('criacao', { ...rascunho.ler<object>('criacao', {}), tema }); ir('#/novo'); };
  return <main className="pagina inicio">
    <section className="ini-tema">
      <div><h1>Sobre o que é o seu vídeo?</h1><p>Escreva o tema e o Claude cria o vídeo do zero: roteiro, imagens, voz e montagem.</p></div>
      <form onSubmit={(e) => { e.preventDefault(); comecar(); }}><textarea aria-label="Tema do vídeo" value={tema} onChange={(e) => setTema(e.target.value)} placeholder="Ex.: a nova torra da minha cafeteria, para quem gosta de café forte" /><div className="bm-fila"><button className="bm-botao acao">Escolher o estilo<ArrowRight size={18} aria-hidden="true" /></button>{api.percorrer && <button type="button" className="bm-botao" onClick={() => ir(paraVideo(api.percorrer!(), 'pedido'))}><Play size={16} aria-hidden="true" />Percorrer um exemplo</button>}</div></form>
    </section>
    <Caminho />
    <section>
      <div className="cabeca"><h2>Seus vídeos</h2><div className="bm-fila"><button className="bm-botao" disabled={indo === 'zip'} onClick={() => zip.current!.click()}><Upload size={18} aria-hidden="true" />{indo === 'zip' ? 'Abrindo…' : 'Abrir zip'}</button><a className="bm-botao" href="#/novo"><Plus size={18} aria-hidden="true" />Novo vídeo</a></div></div>
      <input ref={zip} type="file" accept=".zip" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) fazer('zip', 'O zip não abriu', async () => { const { id } = await api.abrirZip(f); ir(`#/video/${encodeURIComponent(id)}`); }); }} />
      {erro && <div className="bm-aviso erro"><span>{erro}</span><button className="bm-botao" onClick={carregar}>Tentar de novo</button></div>}
      {videos && !videos.length && <div className="vazio"><p>Nenhum vídeo ainda. Escreva o tema acima para fazer o primeiro.</p></div>}
      {!!videos?.length && <ul className="lista-videos">{videos.map((v) => { const e = ETAPA[v.etapa] ?? ETAPA.pedido; return <li key={v.id}><a href={paraVideo(v.id, e.vai)}><b>{v.titulo || v.id}</b><span className="bm-fraco bm-num">{dataCurta(v.alteradoEm)}</span><span className={`vez ${e.seu ? 'sua' : ''}`}>{e.vez}</span><Trilha atual={e.passo} /></a>
        <div className="acoes-video"><button className="bm-botao limpo icone" title="Renomear" aria-label={`Renomear ${v.titulo}`} onClick={() => setRenomear(v)}><Pencil size={16} /></button><button className="bm-botao limpo icone" title="Duplicar" aria-label={`Duplicar ${v.titulo}`} disabled={!!indo} onClick={() => fazer(v.id, 'O vídeo não foi duplicado', () => api.duplicar(v.id))}><Copy size={16} /></button><button className="bm-botao limpo icone" title="Salvar projeto em zip" aria-label={`Salvar ${v.titulo} em zip`} disabled={!!indo} onClick={() => fazer(v.id, 'O zip não foi criado', async () => baixar(await api.zip(v.id), `${v.id}.zip`))}><Download size={16} /></button><button className="bm-botao limpo icone" title="Apagar" aria-label={`Apagar ${v.titulo}`} onClick={() => setApagar(v)}><Trash2 size={16} /></button></div></li>; })}</ul>}
    </section>
    {estado && <aside className="conexoes" aria-labelledby="tit-con">
      <h2 className="bm-titulo" id="tit-con">Conexões</h2>
      <p className="bm-fraco">Cada conexão tem um passo a passo com teste.</p>
      <ul>
        <li><span><b>Pasta do projeto</b><small className="quebra">{estado.pasta}</small></span><button className="bm-botao" onClick={() => api.trocarPasta().then(carregar, falhou('A pasta não mudou'))}><FolderOpen size={16} aria-hidden="true" />Trocar</button></li>
        <li><span><b>Claude Code</b><small>{estado.claude?.visto ? `Último sinal: ${dataCurta(estado.claude.visto)}` : 'Ainda não gravou nada nesta pasta'}</small></span>{c?.claude === 'ok' || estado.claude?.visto ? <Situacao s="pronta">Já usou a pasta</Situacao> : <Conectar p="claude" />}</li>
        <li><span><b>Extensão Claude in Chrome</b><small>Só para imagens automáticas</small></span>{c?.chrome === 'ok' ? <Situacao s="pronta">Conferida</Situacao> : <Conectar p="chatgpt" />}</li>
        <li><span><b>Conta no ChatGPT aberta no Chrome</b><small>Só para imagens automáticas. O plano gratuito tem limite.</small></span>{c?.chatgpt === 'ok' ? <Situacao s="pronta">Conferida</Situacao> : <Conectar p="chatgpt" />}</li>
        <li className="coluna"><ChaveVoz tem={estado.chaveVoz} aoMudar={carregar} />{!estado.chaveVoz && <a className="cc-liga" href={paraPasso('voz')}>Ver como criar a chave</a>}</li>
      </ul>
    </aside>}
    {renomear && <Dialogo titulo="Renomear vídeo" aoFechar={() => setRenomear(null)}><form className="bm-campo" onSubmit={(e) => { e.preventDefault(); const t = String(new FormData(e.currentTarget).get('t')).trim(), v = renomear; if (!t) return; setRenomear(null); fazer(v.id, 'O nome não mudou', () => api.renomear(v.id, t)); }}><label htmlFor="novo-nome">Nome</label><input id="novo-nome" name="t" type="text" maxLength={60} defaultValue={renomear.titulo} autoFocus /><div className="bm-fila"><button className="bm-botao acao">Salvar nome</button><button type="button" className="bm-botao limpo" onClick={() => setRenomear(null)}>Cancelar</button></div></form></Dialogo>}
    {apagar && <Dialogo titulo="Apagar este vídeo?" aoFechar={() => setApagar(null)}><p>“{apagar.titulo || apagar.id}” vai para a lixeira do Beemotion, com imagens, voz e MP4.</p><div className="bm-fila"><button className="bm-botao acao" onClick={() => { const v = apagar; setApagar(null); fazer(v.id, 'O vídeo não foi apagado', () => api.apagar(v.id)); }}>Apagar vídeo</button><button className="bm-botao limpo" onClick={() => setApagar(null)}>Cancelar</button></div></Dialogo>}
  </main>;
}

export function ChaveVoz({ tem, aoMudar }: { tem: boolean; aoMudar: () => void }) {
  const [chave, setChave] = useState(''), [aberta, setAberta] = useState(false), [indo, setIndo] = useState(false);
  const salvar = async () => { setIndo(true); try { await api.chaveVoz(chave.trim()); setChave(''); setAberta(false); avisar('sucesso', 'Chave guardada neste computador.'); aoMudar(); } catch (e) { falhou('A chave não foi guardada')(e); } setIndo(false); };
  return <div className="chave-voz">
    <div className="linha"><span><b>ElevenLabs</b><small>{tem ? 'Chave guardada neste computador' : 'Precisa da sua chave de API, de um plano pago'}</small></span><Situacao s={tem ? 'pronta' : 'pendente'}>{tem ? 'Configurada' : 'Sem chave'}</Situacao></div>
    {aberta ? <div className="chave-campos" role="group" aria-label="Chave do ElevenLabs">
      <label htmlFor="chave">Chave de API</label>
      <input id="chave" className="campo-senha" type="password" autoComplete="off" spellCheck={false} value={chave} onChange={(e) => setChave(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (chave.trim() && !indo) salvar(); } }} />
      <small className="bm-fraco">Fica guardada só neste computador. Não cole a chave na conversa do Claude.</small>
      <div className="bm-fila"><button type="button" className="bm-botao" disabled={!chave.trim() || indo} onClick={salvar}>{indo ? 'Guardando…' : 'Guardar chave'}</button><button type="button" className="bm-botao limpo" onClick={() => setAberta(false)}>Cancelar</button></div>
    </div> : <div className="bm-fila"><button type="button" className="bm-botao" onClick={() => setAberta(true)}>{tem ? 'Trocar chave' : 'Adicionar chave'}</button>{tem && <button type="button" className="bm-botao limpo" onClick={() => api.apagarChaveVoz().then(aoMudar, falhou('A chave não foi apagada'))}>Apagar</button>}</div>}
  </div>;
}
