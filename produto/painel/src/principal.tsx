import { createRoot } from 'react-dom/client';
import './marca/marca.css'; import './marca/componentes.css'; import './painel.css';
import simbolo from './marca/simbolo/icone.svg';
import marca from './marca/marca.json';
import { useEffect } from 'react';
import { ir, paraPasso, paraVideo, useRota, type Etapa } from './rota';
import { ligarEventos, useVideo } from './video';
import { api } from './api';
import { Recados, Situacao } from './comum/pecas';
import { Inicio } from './telas/Inicio'; import { Criacao } from './telas/Criacao'; import { TelaReferencias } from './telas/Referencias'; import { TelaRoteiro } from './telas/Roteiro'; import { TelaImagens } from './telas/Imagens'; import { TelaVoz } from './telas/Voz';
import { Comecar } from './telas/Comecar';
import { rascunho } from './comum/util';
import { TelaPedido } from './telas/Pedido';
import { Estudio } from './estudio/Estudio';
import { PortaDaRevisao } from './telas/Revisao'; import { Andamento } from './telas/Andamento'; import { Espera } from './telas/Espera'; import { useQuadrosDaRevisao } from './estudio/revisao';

const ETAPAS: { e: Etapa; r: string }[] = [{ e: 'pedido', r: 'Pedido' }, { e: 'roteiro', r: 'Roteiro' }, { e: 'imagens', r: 'Imagens' }, { e: 'voz', r: 'Voz' }, { e: 'estudio', r: 'Vídeo' }];

function App() {
  const rota = useRota(), { pasta, erro, id, ligado, abrir, semInternet } = useVideo();
  const alvo = rota.tela === 'video' ? rota.id : null;
  useEffect(() => ligarEventos((v) => { if (v) ir(`#/video/${encodeURIComponent(v)}`); }), []);
  useEffect(() => { if (rota.tela === 'inicio' && !api.simular && !rascunho.ler('comecou', false)) location.replace(paraPasso('inicio')); }, [rota.tela]);
  useEffect(() => { if (alvo) abrir(alvo); }, [alvo]);
  useEffect(() => { if (rota.tela === 'video' && rota.etapa === 'atual' && pasta && id === rota.id) location.replace(paraVideo(id, pasta.video ? 'estudio' : pasta.roteiro && pasta.aprovacao?.versaoRoteiro === pasta.roteiro.revisao ? 'imagens' : pasta.roteiro ? 'roteiro' : 'pedido')); }, [rota, pasta, id]);
  useQuadrosDaRevisao();
  const semVoz = pasta?.pedido?.voz.modo === 'sem';
  return <>
    <header className={`topo ${rota.tela === 'video' && rota.etapa === 'estudio' ? 'no-estudio' : ''}`}>
      <a className="marca" href="#/"><img src={simbolo} alt="" width="30" height="30" /><b>{marca.nome}</b></a>
      {rota.tela !== 'video' && <nav className="etapas" aria-label="Áreas">{([['inicio', '#/', 'Vídeos'], ['novo', '#/novo', 'Criar'], ['referencias', '#/referencias', 'Referências'], ['comecar', '#/comecar/inicio', 'Como começar']] as const).map(([t, h, r]) => <a key={t} href={h} aria-current={rota.tela === t ? 'page' : undefined}>{r}</a>)}</nav>}
      {rota.tela === 'video' && <>
        <span className="titulo-video" title={rota.id}>{pasta?.roteiro?.titulo || pasta?.pedido?.titulo || rota.id}</span>
        <nav className="etapas" aria-label="Etapas do vídeo">{ETAPAS.filter((x) => !(x.e === 'voz' && semVoz)).map((x) => <a key={x.e} data-etapa={x.e === 'estudio' ? 'montagem' : x.e} href={paraVideo(rota.id, x.e)} aria-current={rota.etapa === x.e ? 'page' : undefined}>{x.r}</a>)}</nav>
      </>}
      <div id="topo-acoes" />
      {!ligado && <Situacao s="problema">Sem contato com o aplicativo</Situacao>}
    </header>
    {semInternet && <div className="faixa-andamento" role="status"><Situacao s="problema">Sem internet</Situacao><span>Seu trabalho está salvo neste computador.{semInternet.ate > Date.now() && ` O Beemotion fecha a edição em ${Math.max(1, Math.round((semInternet.ate - Date.now()) / 60000))} min se a conexão não voltar.`}</span></div>}
    {rota.tela === 'inicio' && <Inicio />}
    {rota.tela === 'comecar' && <Comecar passo={rota.passo} />}
    {rota.tela === 'novo' && <Criacao />}
    {rota.tela === 'referencias' && <TelaReferencias />}
    {rota.tela === 'video' && (erro && !pasta ? <main className="pagina estreita"><div className="bm-aviso erro"><span>{erro}</span><button className="bm-botao" onClick={() => abrir(rota.id)}>Tentar de novo</button></div></main>
      : !pasta || id !== rota.id || rota.etapa === 'atual' ? <main className="pagina"><p className="bm-fraco">Abrindo o vídeo…</p></main>
      : <><Andamento />{rota.etapa !== 'estudio' && <Espera />}{rota.etapa === 'pedido' || (rota.etapa === 'roteiro' && !pasta.roteiro) ? <TelaPedido key={id} /> : rota.etapa === 'roteiro' ? <TelaRoteiro key={id} /> : rota.etapa === 'imagens' ? <TelaImagens key={id} /> : rota.etapa === 'voz' ? <TelaVoz key={id} /> : <PortaDaRevisao key={id}><Estudio key={id} /></PortaDaRevisao>}</>)}
    {api.simular && rota.tela === 'video' && rota.etapa !== 'estudio' && <p className="faixa-exemplo">Exemplo para navegar. As respostas do Claude aqui são simuladas; no aplicativo, ele cria de verdade a partir do seu tema.</p>}
    <Recados />
  </>;
}
document.body.classList.add('bm');
createRoot(document.getElementById('raiz')!).render(<App />);
