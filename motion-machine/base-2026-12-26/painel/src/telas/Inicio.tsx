import { useEffect, useRef, useState } from 'react';
import { Copy, Download, FolderOpen, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { api } from '../api';
import type { Estado, ResumoVideo } from '../tipos';
import { ir, paraVideo, type Etapa } from '../rota';
import { avisar, Dialogo, falhou, Situacao } from '../comum/pecas';
import { baixar, dataCurta, rascunho } from '../comum/util';

const ETAPA: Record<string, { r: string; vai: Etapa }> = { pedido: { r: 'Aguardando roteiro', vai: 'roteiro' }, roteiro: { r: 'Roteiro para aprovar', vai: 'roteiro' }, producao: { r: 'Em produção', vai: 'imagens' }, estudio: { r: 'Pronto para editar', vai: 'estudio' }, pronto: { r: 'Vídeo gerado', vai: 'estudio' } };
type Marcadas = { claude?: boolean; chrome?: boolean; chatgpt?: boolean };

export function Inicio() {
  const [videos, setVideos] = useState<ResumoVideo[] | null>(null), [estado, setEstado] = useState<Estado | null>(null), [erro, setErro] = useState('');
  const [marcadas, setMarcadas] = useState<Marcadas>(() => rascunho.ler('conexoes', {}));
  const carregar = () => { setErro(''); Promise.all([api.videos(), api.estado()]).then(([v, e]) => { setVideos(v); setEstado(e); }, (e) => setErro(e.message)); };
  useEffect(carregar, []);
  const marcar = (k: keyof Marcadas, v: boolean) => { const n = { ...marcadas, [k]: v }; setMarcadas(n); rascunho.gravar('conexoes', n); };
  const [renomear, setRenomear] = useState<ResumoVideo | null>(null), [apagar, setApagar] = useState<ResumoVideo | null>(null), [indo, setIndo] = useState(''), zip = useRef<HTMLInputElement>(null);
  const fazer = async (chave: string, oque: string, f: () => Promise<unknown>) => { setIndo(chave); try { await f(); carregar(); } catch (e) { falhou(oque)(e); } setIndo(''); };
  const c = estado?.conexoes;
  return <main className="pagina inicio">
    <section>
      <div className="cabeca"><h1>Seus vídeos</h1><div className="bm-fila"><button className="bm-botao" disabled={indo === 'zip'} onClick={() => zip.current!.click()}><Upload size={18} aria-hidden="true" />{indo === 'zip' ? 'Abrindo…' : 'Abrir zip'}</button><a className="bm-botao acao" href="#/novo"><Plus size={18} aria-hidden="true" />Novo vídeo</a></div></div>
      <input ref={zip} type="file" accept=".zip" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) fazer('zip', 'O zip não abriu', async () => { const { id } = await api.abrirZip(f); ir(`#/video/${encodeURIComponent(id)}`); }); }} />
      {erro && <div className="bm-aviso erro"><span>{erro}</span><button className="bm-botao" onClick={carregar}>Tentar de novo</button></div>}
      {videos && !videos.length && <div className="vazio"><p>Nenhum vídeo ainda. Escolha o estilo, escreva o tema e o painel monta o pedido para o Claude.</p><a className="bm-botao" href="#/novo">Criar o primeiro vídeo</a></div>}
      {!!videos?.length && <ul className="lista-videos">{videos.map((v) => { const e = ETAPA[v.etapa] ?? ETAPA.pedido; return <li key={v.id}><a href={paraVideo(v.id, e.vai)}><b>{v.titulo || v.id}</b><span className="bm-fraco bm-num">{dataCurta(v.alteradoEm)}</span><Situacao s={v.etapa === 'pronto' ? 'pronta' : v.etapa === 'producao' ? 'andamento' : 'pendente'}>{e.r}</Situacao></a>
        <div className="acoes-video"><button className="bm-botao limpo icone" title="Renomear" aria-label={`Renomear ${v.titulo}`} onClick={() => setRenomear(v)}><Pencil size={16} /></button><button className="bm-botao limpo icone" title="Duplicar" aria-label={`Duplicar ${v.titulo}`} disabled={!!indo} onClick={() => fazer(v.id, 'O vídeo não foi duplicado', () => api.duplicar(v.id))}><Copy size={16} /></button><button className="bm-botao limpo icone" title="Salvar projeto em zip" aria-label={`Salvar ${v.titulo} em zip`} disabled={!!indo} onClick={() => fazer(v.id, 'O zip não foi criado', async () => baixar(await api.zip(v.id), `${v.id}.zip`))}><Download size={16} /></button><button className="bm-botao limpo icone" title="Apagar" aria-label={`Apagar ${v.titulo}`} onClick={() => setApagar(v)}><Trash2 size={16} /></button></div></li>; })}</ul>}
    </section>
    {estado && <aside className="conexoes" aria-labelledby="tit-con">
      <h2 className="bm-titulo" id="tit-con">Conexões</h2>
      <p className="bm-fraco">O painel confere a pasta, a chave de voz e o último sinal do Claude. O resto é você quem marca.</p>
      <ul>
        <li><span><b>Pasta do projeto</b><small className="quebra">{estado.pasta}</small></span><button className="bm-botao" onClick={() => api.trocarPasta().then(carregar, falhou('A pasta não mudou'))}><FolderOpen size={16} aria-hidden="true" />Trocar</button></li>
        <li><span><b>Claude Code</b><small>{estado.claude?.visto ? `Último sinal: ${dataCurta(estado.claude.visto)}` : 'Ainda não gravou nada nesta pasta'}</small></span>{c?.claude === 'ok' || estado.claude?.visto ? <Situacao s="pronta">Já usou a pasta</Situacao> : Marca('claude')}</li>
        <li><span><b>Extensão Claude in Chrome</b><small>Só para imagens automáticas</small></span>{Marca('chrome')}</li>
        <li><span><b>Conta no ChatGPT aberta no Chrome</b><small>Só para imagens automáticas. O plano gratuito tem limite.</small></span>{Marca('chatgpt')}</li>
        <li className="coluna"><ChaveVoz tem={estado.chaveVoz} aoMudar={carregar} /></li>
      </ul>
    </aside>}
    {renomear && <Dialogo titulo="Renomear vídeo" aoFechar={() => setRenomear(null)}><form className="bm-campo" onSubmit={(e) => { e.preventDefault(); const t = String(new FormData(e.currentTarget).get('t')).trim(), v = renomear; if (!t) return; setRenomear(null); fazer(v.id, 'O nome não mudou', () => api.renomear(v.id, t)); }}><label htmlFor="novo-nome">Nome</label><input id="novo-nome" name="t" type="text" maxLength={60} defaultValue={renomear.titulo} autoFocus /><div className="bm-fila"><button className="bm-botao acao">Salvar nome</button><button type="button" className="bm-botao limpo" onClick={() => setRenomear(null)}>Cancelar</button></div></form></Dialogo>}
    {apagar && <Dialogo titulo="Apagar este vídeo?" aoFechar={() => setApagar(null)}><p>“{apagar.titulo || apagar.id}” vai para a lixeira do Beemotion, com imagens, voz e MP4.</p><div className="bm-fila"><button className="bm-botao acao" onClick={() => { const v = apagar; setApagar(null); fazer(v.id, 'O vídeo não foi apagado', () => api.apagar(v.id)); }}>Apagar vídeo</button><button className="bm-botao limpo" onClick={() => setApagar(null)}>Cancelar</button></div></Dialogo>}
  </main>;
  function Marca(k: keyof Marcadas) { return <label className="marca-propria"><input type="checkbox" checked={!!marcadas[k]} onChange={(e) => marcar(k, e.target.checked)} />Já fiz</label>; }
}

export function ChaveVoz({ tem, aoMudar }: { tem: boolean; aoMudar: () => void }) {
  const [chave, setChave] = useState(''), [aberta, setAberta] = useState(false), [indo, setIndo] = useState(false);
  const salvar = async () => { setIndo(true); try { await api.chaveVoz(chave.trim()); setChave(''); setAberta(false); avisar('sucesso', 'Chave guardada neste computador.'); aoMudar(); } catch (e) { falhou('A chave não foi guardada')(e); } setIndo(false); };
  return <div className="chave-voz">
    <div className="linha"><span><b>ElevenLabs</b><small>{tem ? 'Chave guardada neste computador' : 'Precisa da sua chave de API, de um plano pago'}</small></span><Situacao s={tem ? 'pronta' : 'pendente'}>{tem ? 'Configurada' : 'Sem chave'}</Situacao></div>
    {aberta ? <form onSubmit={(e) => { e.preventDefault(); salvar(); }}>
      <label htmlFor="chave">Chave de API</label>
      <input id="chave" className="campo-senha" type="password" autoComplete="off" spellCheck={false} value={chave} onChange={(e) => setChave(e.target.value)} />
      <small className="bm-fraco">Fica só no arquivo .env da pasta. Não cole a chave na conversa do Claude.</small>
      <div className="bm-fila"><button className="bm-botao" disabled={!chave.trim() || indo}>{indo ? 'Guardando…' : 'Guardar chave'}</button><button type="button" className="bm-botao limpo" onClick={() => setAberta(false)}>Cancelar</button></div>
    </form> : <div className="bm-fila"><button className="bm-botao" onClick={() => setAberta(true)}>{tem ? 'Trocar chave' : 'Adicionar chave'}</button>{tem && <button className="bm-botao limpo" onClick={() => api.apagarChaveVoz().then(aoMudar, falhou('A chave não foi apagada'))}>Apagar</button>}</div>}
  </div>;
}
