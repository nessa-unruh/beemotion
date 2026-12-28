// Tela de escolha: animação, desenho e opções. O visual está todo aqui e em escolha.css; as regras, em trocas.ts.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { desenhoDe, DESENHOS_TODOS, estiloDe, opcoesDoDesenho, type FichaDoEstilo, type Opcao } from '../motor';
import { Dialogo } from '../comum/pecas';
import { cenaDe, clipeDe } from './amostras';
import { fichas, mudadas, opcoesVisiveis, refaz, trocaAjuste, trocaAnimacao, trocaDesenho, trocaOpcao, valoresDe, voltarAoPadrao, type Escolhido, type Pergunta, type Situacao } from './trocas';
import './escolha.css';

const GRUPOS = ['Todas', 'Explicar', 'Contar', 'Marcar', 'Vender', 'Personagens'];
const EFEITOS = { imediato: 'Muda na hora', 'novas-imagens': 'Refaz as imagens', 'novo-roteiro': 'Pede novo roteiro', claude: 'Pede ao Claude' };
const Marcado = () => <i className="ee-ok" aria-hidden="true"><Check size={14} strokeWidth={3} /></i>;

/** Só toca o que está na tela; parado para quem pediu menos movimento. */
export function Clipe({ id }: { id: string }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => { const e = v.current!; e.muted = true; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) e.play().catch(() => {}); else e.pause(); }); o.observe(e); return () => o.disconnect(); }, []);
  return <video ref={v} src={clipeDe(id)} muted loop playsInline preload="auto" aria-hidden="true" />;
}
/** Clipe só do estilo que tem exemplo aprovado. Os outros mostram o desenho parado, sem fingir o movimento. */
export function Amostra({ a }: { a: FichaDoEstilo }) { return a.clipe ? <Clipe id={a.id} /> : a.desenhoPadrao === 'texto-formas' ? <TextoFormas /> : <img src={cenaDe(a.desenhoPadrao)} alt="" />; }
const TextoFormas = () => <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="100" fill="#2456E6" /><circle cx="76" cy="27" r="17" fill="#F2F2F0" /><path d="M0 100 34 64l34 36Z" fill="#0E1016" /><text x="8" y="58" fontFamily="Impact, sans-serif" fontSize="40" fill="#F2F2F0">ABC</text></svg>;
function Animacao({ a, marcada, aoEscolher }: { a: FichaDoEstilo; marcada: boolean; aoEscolher: () => void }) {
  return <button type="button" className="ee-an" aria-pressed={marcada} disabled={!a.pronto} onClick={aoEscolher}><span className="ee-quadro"><Amostra a={a} />{marcada && <Marcado />}{!a.pronto && <em>Próximo</em>}</span><b>{a.nome}</b><span>{a.como}</span>{a.pronto && <small>{a.bom}</small>}</button>;
}
function Desenho({ id, marcado, custo, aoEscolher }: { id: string; marcado: boolean; custo: number | null; aoEscolher: () => void }) {
  return <button type="button" className="ee-de" aria-pressed={marcado} onClick={aoEscolher}><span className="ee-quadro">{id === 'texto-formas' ? <TextoFormas /> : <img src={cenaDe(id)} alt="" loading="lazy" />}{marcado && <Marcado />}</span><b>{desenhoDe(id).nome}</b>{custo !== null && <small className={custo ? 'ee-custo' : ''}>{custo ? `Refaz ${custo} ${custo === 1 ? 'imagem' : 'imagens'}` : 'Muda na hora'}</small>}</button>;
}
export function Linha({ o, valor, valores, semEfeito, aoEscolher }: { o: Opcao; valor: string; valores: Opcao['valores']; semEfeito?: boolean; aoEscolher: (v: string) => void }) {
  return <div className="ee-linha"><p><b>{o.rotulo}</b>{!semEfeito && <small className={o.efeito}>{EFEITOS[o.efeito]}</small>}</p><div role="group" aria-label={o.rotulo}>{valores.map((v) => <button type="button" key={v.id} aria-pressed={v.id === valor} onClick={() => aoEscolher(v.id)}>{v.nome}</button>)}</div></div>;
}

export function EscolhaEstilo({ valor: v, situacao: s, aoTrocar, compacta, depois, so }: { valor: Escolhido; situacao: Situacao; aoTrocar: (novo: Escolhido, refazer: boolean) => void; compacta?: boolean; depois?: ReactNode; /** com combinação, só os estilos que servem para ela */ so?: readonly string[] }) {
  const [grupo, setGrupo] = useState('Todas'), [todos, setTodos] = useState(false), [mais, setMais] = useState(false), [pergunta, setPergunta] = useState<Pergunta | null>(null);
  const e = estiloDe(v.estilo), d = desenhoDe(v.desenho), ajustes = opcoesDoDesenho(v.desenho), n = mudadas(v), semImagem = !s.criando && !s.prontas, custo = (id: string) => (s.prontas ? (id === v.desenho ? 0 : refaz(s, id)) : null);
  const fazer = (t: { novo: Escolhido } | { pergunta: Pergunta }) => ('novo' in t ? aoTrocar(t.novo, false) : setPergunta(t.pergunta));
  const desenhos = (ids: string[]) => <div className="ee-desenhos">{ids.map((id) => <Desenho key={id} id={id} marcado={id === v.desenho} custo={id === v.desenho ? null : custo(id)} aoEscolher={() => { if (id !== v.desenho) fazer(trocaDesenho(v, id, s)); }} />)}</div>;
  const lista = fichas().filter((a) => a.pronto).sort((a, b) => +!!b.clipe - +!!a.clipe).filter((a) => (so ? so.includes(a.id) : compacta ? true : grupo === 'Todas' || a.grupo === grupo)), grupos = [...new Set(DESENHOS_TODOS.map((x) => x.grupo))].filter((g) => g !== 'Sem imagem' || e.desenhosRecomendados.includes('texto-formas'));
  return <div className={`ee ${compacta ? 'compacta' : ''}`}>
    <section aria-label="Animação"><header><h2>Animação</h2><p>{s.criando ? 'Quem se move, a câmera, a luz e o enquadramento o Claude decide cena a cena.' : 'O que se move e como.'}</p>{!compacta && !so && <div className="ee-filtro" role="group" aria-label="Filtrar animações">{GRUPOS.map((g) => <button type="button" key={g} aria-pressed={g === grupo} onClick={() => setGrupo(g)}>{g}</button>)}</div>}</header>
      <div className="ee-animacoes">{lista.map((a) => <Animacao key={a.id} a={a} marcada={a.id === v.estilo} aoEscolher={() => { if (a.id !== v.estilo) fazer(trocaAnimacao(v, a.id, s)); }} />)}</div></section>
    <section aria-label="Desenho"><header><h2>Desenho</h2>{semImagem ? <p>Este vídeo não usa imagens.</p> : <><p>Indicados para {e.nome}.</p><button type="button" className="bm-botao" aria-expanded={todos} onClick={() => setTodos(!todos)}>{todos ? 'Mostrar só os indicados' : 'Ver todos os desenhos'}</button></>}</header>
      {!semImagem && (todos ? grupos.map((g) => <div key={g} className="ee-grupo"><h3>{g}</h3>{desenhos(DESENHOS_TODOS.filter((x) => x.grupo === g).map((x) => x.id))}</div>) : desenhos([...new Set([...e.desenhosRecomendados, v.desenho])]))}</section>
    {!s.criando && <section aria-label="Opções"><header><h2>Opções</h2><p>De {e.nome}.</p>{n > 0 && <button type="button" className="bm-botao" onClick={() => aoTrocar(voltarAoPadrao(v), false)}>Voltar ao padrão</button>}</header>
      <div className="ee-opcoes">{opcoesVisiveis(v.estilo, s.criando).map((o) => ({ o, vs: valoresDe(o, s, v.opcoes[o.id] ?? o.padrao) })).filter((x) => x.vs.length > 1).map(({ o, vs }) => <Linha key={o.id} o={o} valor={v.opcoes[o.id] ?? o.padrao} valores={vs} semEfeito={!s.criando} aoEscolher={(x) => fazer(trocaOpcao(v, o, x))} />)}</div>
      {ajustes.length > 0 && !semImagem && <><button type="button" className="ee-mais" aria-expanded={mais} onClick={() => setMais(!mais)}><ChevronDown size={16} aria-hidden="true" />Mais opções de {d.nome}</button>{mais && <div className="ee-opcoes">{ajustes.map((o) => <Linha key={o.id} o={o} valor={v.opcoesDesenho[o.id] ?? o.padrao} valores={o.valores} aoEscolher={(x) => { if (x !== (v.opcoesDesenho[o.id] ?? o.padrao)) fazer(trocaAjuste(v, o, x, s)); }} />)}</div>}</>}</section>}
    {depois}
    {pergunta && <Dialogo titulo={pergunta.titulo} larga aoFechar={() => setPergunta(null)}>
      {pergunta.para && pergunta.para !== pergunta.de && <div className="ee-troca">{[pergunta.de!, pergunta.para].map((id, i) => <figure key={id}>{cenaDe(id) && <img src={cenaDe(id)} alt="" />}<figcaption>{i ? 'Fica assim' : 'Está assim'}: <b>{desenhoDe(id).nome}</b></figcaption></figure>)}</div>}
      <p>{pergunta.texto}</p><div className="bm-fila">{pergunta.escolhas.map((x, i) => <button type="button" key={x.rotulo} className={`bm-botao ${i ? '' : 'acao'}`} onClick={() => { setPergunta(null); aoTrocar(x.novo, x.refaz); }}>{x.rotulo}</button>)}<button type="button" className="bm-botao limpo" onClick={() => setPergunta(null)}>Deixar como está</button></div></Dialogo>}
  </div>;
}
