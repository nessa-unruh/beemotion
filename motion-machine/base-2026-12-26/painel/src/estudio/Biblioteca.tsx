import { useState, type DragEvent } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../api';
import { useVideo } from '../video';
import { MODELOS_DE_CENA, NOMES, OPCOES, type Item } from '../motor';
import { SoltarArquivo, falhou } from '../comum/pecas';
import { adicionarItens, cenaAtual, itemDe, mudar, novaCena, novoGesto, porModelo, useEstudio } from './estado';
import { arquivoNovo, tocarOuParar } from './motorVivo';

export const TIPO_ARRASTO = 'application/x-beemotion';
export type DaBiblioteca = Partial<Item> & { tipo: Item['tipo'] };
const TEXTOS: { r: string; i: DaBiblioteca }[] = [
  { r: 'Título', i: { tipo: 'texto', texto: 'Título', papel: 'titulo', tamanho: 180, largura: 860 } }, { r: 'Frase', i: { tipo: 'texto', texto: 'Escreva a frase', papel: 'texto', tamanho: 84, largura: 820 } },
  { r: 'Palavra gigante', i: { tipo: 'texto', texto: 'AGORA', papel: 'titulo', modo: 'gigante', tamanho: 300, largura: 980 } }, { r: 'Legenda', i: { tipo: 'texto', texto: 'Texto da legenda', papel: 'texto', modo: 'legenda', tamanho: 64, largura: 840 } },
  { r: 'Selo', i: { tipo: 'texto', texto: 'Novo', papel: 'texto', modo: 'bloco', tamanho: 56, largura: 400, fundo: 'destaque' } },
];
/** Põe um som no ponto em que a agulha está. */
export function porSom(tipo: (typeof OPCOES.som)[number]) { const e = useEstudio.getState(), c = cenaAtual(), t = Math.max(0, +(e.t - itemDe(c.id).inicio).toFixed(2)); mudar({ [`cenas.${c.id}.sons`]: [...c.sons, { id: 's' + Date.now().toString(36), tipo, t, volume: 1 }] }, novoGesto('som')); }

export function Biblioteca() {
  const [busca, setBusca] = useState(''), id = useVideo((s) => s.id)!, imagens = useVideo((s) => s.pasta!.imagens), versoes = useVideo((s) => s.versoes), formato = useEstudio((s) => s.receita.formato), tem = (r: string) => r.toLowerCase().includes(busca.toLowerCase());
  const por = (i: DaBiblioteca) => adicionarItens([{ x: formato.largura / 2, y: formato.altura / 2, ...i }]);
  const pega = (i: DaBiblioteca) => ({ draggable: true, onDragStart: (e: DragEvent) => { e.dataTransfer.setData(TIPO_ARRASTO, JSON.stringify(i)); e.dataTransfer.effectAllowed = 'copy'; } });
  const enviar = async (f: File) => { try { const a = await arquivoNovo('livre', f); por({ tipo: 'imagem', arquivo: a, tratamento: cenaAtual().imagem?.tratamento ?? 'original' }); } catch (e) { falhou('A imagem não entrou')(e); } };
  const formas = OPCOES.formaItem.filter((f) => tem(NOMES[f] ?? f)), textos = TEXTOS.filter((x) => tem(x.r)), sons = OPCOES.som.filter((x) => tem(NOMES[x] ?? x)), modelos = MODELOS_DE_CENA.filter((m) => tem(m.nome)), fotos = imagens.filter(tem);
  return <div className="biblioteca"><input type="search" aria-label="Buscar na biblioteca" placeholder="Buscar" value={busca} onChange={(e) => setBusca(e.target.value)} />
    {!!textos.length && <section><h3>Textos</h3><div className="fichas">{textos.map((x) => <button key={x.r} className="bm-botao" {...pega(x.i)} onClick={() => por(x.i)}>{x.r}</button>)}</div></section>}
    <section><h3>Imagens</h3><SoltarArquivo aceita="image/png,image/jpeg,image/webp" rotulo="Enviar imagem" aoReceber={enviar} />
      <div className="miniaturas">{fotos.map((a) => { const i: DaBiblioteca = { tipo: 'imagem', arquivo: a }; return <button key={a} aria-label={`Pôr ${a.split('/').pop()}`} title={a.split('/').pop()} {...pega(i)} onClick={() => por(i)}><img src={api.url(id, a, versoes[a])} alt="" loading="lazy" draggable={false} /></button>; })}</div></section>
    {!!formas.length && <section><h3>Formas</h3><div className="miniaturas">{formas.map((f) => { const i: DaBiblioteca = { tipo: 'forma', forma: f, cor: 'destaque', largura: f === 'linha' ? 600 : 360, altura: f === 'linha' ? 12 : 360 }; return <button key={f} title={NOMES[f] ?? f} aria-label={`Pôr ${NOMES[f] ?? f}`} {...pega(i)} onClick={() => por(i)}><Desenho f={f} /><small>{NOMES[f] ?? f}</small></button>; })}</div></section>}
    {!!modelos.length && <section><h3>Modelos de cena</h3><ul className="lista-modelos">{modelos.map((m) => <li key={m.id}><button className="bm-botao" onClick={() => porModelo(m.id)} title="Aplicar nesta cena"><b>{m.nome}</b>{m.descricao && <small>{m.descricao}</small>}</button><button className="bm-botao limpo icone" title="Cena nova com este modelo" aria-label={`Cena nova: ${m.nome}`} onClick={() => novaCena(m.id)}><Plus size={16} /></button></li>)}</ul></section>}
    {!!sons.length && <section><h3>Sons</h3><p className="bm-fraco">Entra no ponto da agulha.</p><div className="fichas">{sons.map((x) => <button key={x} className="bm-botao" onClick={() => { porSom(x); if (!useEstudio.getState().tocando) tocarOuParar(); }}>{NOMES[x] ?? x}</button>)}</div></section>}
  </div>;
}
const CAMINHOS: Record<string, string> = { circulo: 'M20 4a16 16 0 1 0 .01 0Z', quadrado: 'M5 5h30v30H5Z', retangulo: 'M3 11h34v18H3Z', arco: 'M4 36V20a16 16 0 0 1 32 0v16Z', linha: 'M3 18h34v4H3Z', triangulo: 'M20 5l17 30H3Z', estrela: 'M20 3l5 12 13 1-10 8 3 13-11-7-11 7 3-13L2 16l13-1Z', seta: 'M3 16h20V7l14 13-14 13v-9H3Z', anel: 'M20 3a17 17 0 1 0 .01 0Zm0 7a10 10 0 1 1-.01 0Z', cruz: 'M16 4h8v12h12v8H24v12h-8V24H4v-8h12Z', raios: 'M20 2l3 9 7-6-2 9 9-2-6 7 9 3-9 3 6 7-9-2 2 9-7-6-3 9-3-9-7 6 2-9-9 2 6-7-9-3 9-3-6-7 9 2-2-9 7 6Z' };
const Desenho = ({ f }: { f: string }) => <svg viewBox="0 0 40 40" aria-hidden="true"><path d={CAMINHOS[f] ?? CAMINHOS.quadrado} fill="currentColor" fillRule="evenodd" /></svg>;
