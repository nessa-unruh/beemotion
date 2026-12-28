import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Redo2, Undo2 } from 'lucide-react';
import { aoMudarArquivo, useVideo } from '../video';
import { api } from '../api';
import type { Notas } from '../tipos';
import { Dialogo, falhou, Situacao, TextoCopiado } from '../comum/pecas';
import { textoAjustar } from '../comum/pedidos';
import { plural, rascunho } from '../comum/util';
import { apagarSelecao, cenaAtual, colarItens, contarPedidos, copiarItens, desfazer, duplicarSelecao, itemLivre, selecionarTudo, gravarJa, gravarNotas, iniciar, irPara, mudar, novoGesto, receberNotas, receberReceita, refazer, resolverChoque, selecionar, useEstudio, usarVozes, voltarAoOriginal, vozesNovas } from './estado';
import { arquivoNovo, recarregarRecursos, tocarOuParar } from './motorVivo';
import { Palco } from './Palco'; import { Lado } from './Lado'; import { Cenas } from './Cenas'; import { Tempo } from './Tempo'; import { Exportar } from './Exportar'; import { Menus } from './Menus'; import { Guia } from '../comum/Cursores';
import { Montar } from '../telas/Montar';
import { paraVideo } from '../rota';
import { ehCenas } from '../motor'; import { EstudioCenas } from './EstudioCenas';

const GUIA = [
  { alvo: 'cenas', texto: 'Aqui ficam as cenas, as camadas e a biblioteca com textos, imagens, formas, modelos e sons.' }, { alvo: 'palco', texto: 'Clique e arraste direto no vídeo. Dois cliques no texto abrem a edição.' },
  { alvo: 'lado', texto: 'O que estiver selecionado se ajusta aqui: movimento, cor, tamanho e tempo.' }, { alvo: 'tempo', texto: 'Arraste as bordas de cada camada para mudar quando ela entra e sai.' },
];
export function Estudio() { return ehCenas(useVideo((s) => s.pasta)!.video) ? <EstudioCenas /> : <EstudioDeReceita />; }
function EstudioDeReceita() {
  const p = useVideo((s) => s.pasta)!, id = useVideo((s) => s.id)!, [pronto, setPronto] = useState(false);
  useEffect(() => { if (!p.video) return; if (!pronto) { iniciar(id, p.video, p.ajustes, p.notas); setPronto(true); } else receberReceita(p.video); }, [p.video]);
  useEffect(() => () => { useEstudio.setState({ tocando: false }); gravarJa(); gravarNotas(); }, []);
  if (!p.video) return <main className="pagina estreita espera"><h1>Estúdio</h1>{p.roteiro ? <><p>O vídeo ainda não foi montado. O Claude monta depois das imagens e da voz, ou você monta agora com o que já existe.</p><Montar falta="" /></> : <><p>O estúdio abre quando houver um roteiro.</p><a className="bm-botao" href={paraVideo(id, 'roteiro')}>Ir para o roteiro</a></>}</main>;
  return pronto ? <Aberto /> : null;
}

function Aberto() {
  const { passado, futuro, ajustes, salvo, notas, choque, id, receita } = useEstudio(), [exportando, setExportando] = useState(false), [pedido, setPedido] = useState(''), [original, setOriginal] = useState(false), [dicas, setDicas] = useState(() => !rascunho.ler('dicas-vistas', false));
  const vozes = useVideo((s) => s.pasta!.vozes), novas = vozesNovas(receita, vozes), topo = document.getElementById('topo-acoes'), n = contarPedidos(notas), editado = Object.keys(ajustes.valores).length > 0 || !!ajustes.cenas || !!ajustes.itens;
  useEffect(() => aoMudarArquivo((c) => { if (/^(imagens|audio|fontes)\//.test(c)) recarregarRecursos([c]); if (c === 'notas.json') api.lerJson<Notas>(id, 'notas.json').then(receberNotas, () => {}); }), [id]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => { const el = e.target as HTMLElement, digita = el.matches('textarea, input[type=text], input[type=search], select'); if (document.querySelector('dialog[open]')) return;
      if ((e.ctrlKey || e.metaKey) && !digita && (e.key.toLowerCase() === 'z' || e.key.toLowerCase() === 'y')) { e.preventDefault(); e.shiftKey || e.key.toLowerCase() === 'y' ? refazer() : desfazer(); return; }
      if ((e.ctrlKey || e.metaKey) && !digita && !getSelection()?.toString()) { const k = e.key.toLowerCase(), f = { d: duplicarSelecao, a: selecionarTudo, c: copiarItens, v: colarItens }[k]; if (f && !(k === 'c' && !useEstudio.getState().alvos.length)) { e.preventDefault(); f(); return; } }
      if ((e.key === 'Delete' || e.key === 'Backspace') && !digita && !el.matches('input') && useEstudio.getState().alvos.length) { e.preventDefault(); apagarSelecao(); return; }
      if (digita || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' && !el.matches('button, summary, input, a')) { e.preventDefault(); tocarOuParar(); } else if (e.key === 'Escape') { selecionar(null); useEstudio.setState({ pondoNota: false }); }
      else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !el.matches('input')) { e.preventDefault(); irPara(useEstudio.getState().t + (e.key === 'ArrowLeft' ? -1 : 1) / receita.formato.fps); } };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [receita.formato.fps]);
  const trocarImagem = async (f: File) => { try { const c = cenaAtual(), a = await arquivoNovo(c.id, f), sel = itemLivre(useEstudio.getState().alvo); if (sel?.tipo === 'imagem') return mudar({ [`cenas.${c.id}.itens.${sel.id}.arquivo`]: a }, novoGesto('imagem')); mudar(c.imagem ? { [`cenas.${c.id}.imagem.arquivo`]: a } : { [`cenas.${c.id}.imagem`]: { arquivo: a, x: 540, y: 1250, escala: 0.9, rotacao: 0, tratamento: receita.cenas.find((x) => x.imagem)?.imagem?.tratamento ?? 'original', ponto: 12, contorno: 0, fundoVerde: 0.6, recorte: { topo: 0, base: 0, esq: 0, dir: 0 } } }, novoGesto('imagem')); selecionar('imagem'); } catch (e) { falhou('A imagem não entrou')(e); } };
  return <div className="estudio">
    {topo && createPortal(<div className="ferramentas"><Guia nome="estudio" passos={GUIA} /><Menus aoBaixar={() => { useEstudio.setState({ tocando: false }); setExportando(true); }} aoOriginal={() => { if (editado) setOriginal(true); }} /><button className="bm-botao limpo icone" aria-label="Desfazer" disabled={!passado.length} onClick={desfazer} title="Desfazer (Ctrl+Z)"><Undo2 size={16} aria-hidden="true" /></button><button className="bm-botao limpo icone" aria-label="Refazer" disabled={!futuro.length} onClick={refazer} title="Refazer (Ctrl+Shift+Z)"><Redo2 size={16} aria-hidden="true" /></button>
      <Situacao s={salvo === 'salvo' ? 'pronta' : salvo === 'salvando' ? 'andamento' : 'problema'}>{salvo === 'salvo' ? 'Salvo na pasta' : salvo === 'salvando' ? 'Salvando' : 'Não salvo'}</Situacao>
      <button className="bm-botao" onClick={async () => { if (!n) { useEstudio.setState({ aba: 'notas' }); return; } await gravarJa(); setPedido(textoAjustar(id, receita.cenas, notas, [])); }}>{n ? `Copiar mudanças (${n})` : 'Quero mudanças'}</button><button className="bm-botao acao" onClick={() => { useEstudio.setState({ tocando: false }); setExportando(true); }}>Aprovado, baixar vídeo</button></div>, topo)}
    {(choque.length > 0 || novas.length > 0 || dicas) && <div className="faixa-aviso">{choque.length > 0 ? <div className="bm-aviso"><span>O Claude alterou {plural(choque.length, 'item que você já tinha editado', 'itens que você já tinha editado')}. Sua edição continua valendo.</span><button className="bm-botao" onClick={() => resolverChoque(true)}>Usar a versão do Claude</button><button className="bm-botao limpo" onClick={() => resolverChoque(false)}>Manter a minha</button></div>
      : novas.length > 0 ? <div className="bm-aviso"><span>{plural(novas.length, 'cena tem um áudio de voz que o vídeo ainda não usa', 'cenas têm áudios de voz que o vídeo ainda não usa')}. Se a fala for mais longa, a cena aumenta.</span><button className="bm-botao" onClick={() => usarVozes(novas, vozes)}>Usar no vídeo</button></div>
      : <div className="bm-aviso"><span>Clique em um item do quadro para selecionar e arraste para mover. Dois cliques editam o texto. Tudo pode ser desfeito.</span><button className="bm-botao limpo" onClick={() => { setDicas(false); rascunho.gravar('dicas-vistas', true); }}>Entendi</button></div>}</div>}
    <Cenas /><Palco /><Lado aoTrocarImagem={trocarImagem} /><Tempo />
    {exportando && <Exportar aoFechar={() => setExportando(false)} />}
    {pedido && <TextoCopiado texto={pedido} passo="Cole na conversa do Claude Code. A versão nova aparece aqui, com as suas edições por cima." aoFechar={() => setPedido('')} />}
    {original && <Dialogo titulo="Voltar ao original?" aoFechar={() => setOriginal(false)}><p>Suas edições saem do vídeo e fica a versão montada. Dá para desfazer enquanto o estúdio estiver aberto.</p><div className="bm-fila"><button className="bm-botao acao" onClick={() => { voltarAoOriginal(); setOriginal(false); }}>Voltar ao original</button><button className="bm-botao limpo" onClick={() => setOriginal(false)}>Cancelar</button></div></Dialogo>}
  </div>;
}
