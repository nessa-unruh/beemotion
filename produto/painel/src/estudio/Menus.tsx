import { useEffect, useRef } from 'react';
import { useVideo } from '../video';
import { api } from '../api';
import { falhou } from '../comum/pecas';
import { baixar } from '../comum/util';
import { adicionarItens, apagarSelecao, colarItens, copiarItens, desfazer, duplicarCena, duplicarSelecao, gravarJa, novaCena, refazer, removerCena, selecionarTudo, useEstudio } from './estado';

type Linha = { r: string; tecla?: string; nao?: boolean; f: () => void } | null;
export function Menus({ aoBaixar, aoOriginal }: { aoBaixar: () => void; aoOriginal: () => void }) {
  const { passado, futuro, alvos, cena, receita, segura } = useEstudio(), id = useVideo((s) => s.id)!, ref = useRef<HTMLDivElement>(null), meio = { x: receita.formato.largura / 2, y: receita.formato.altura / 2 };
  const fechar = () => ref.current?.querySelectorAll('details[open]').forEach((d) => d.removeAttribute('open'));
  useEffect(() => { const f = (e: Event) => { if (!ref.current?.contains(e.target as Node)) fechar(); }, k = (e: KeyboardEvent) => { if (e.key === 'Escape') fechar(); }; addEventListener('pointerdown', f); addEventListener('keydown', k); return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', k); }; }, []);
  const menus: [string, Linha[]][] = [
    ['Arquivo', [{ r: 'Baixar vídeo', f: aoBaixar }, { r: 'Salvar projeto em zip', f: async () => { try { await gravarJa(); baixar(await api.zip(id), `${id}.zip`); } catch (e) { falhou('O zip não foi criado')(e); } } }, { r: 'Abrir a pasta do vídeo', f: () => api.abrirPasta(id).catch(falhou('A pasta não abriu')) }, null, { r: 'Voltar ao original', f: aoOriginal }]],
    ['Editar', [{ r: 'Desfazer', tecla: 'Ctrl+Z', nao: !passado.length, f: desfazer }, { r: 'Refazer', tecla: 'Ctrl+Shift+Z', nao: !futuro.length, f: refazer }, null, { r: 'Copiar', tecla: 'Ctrl+C', nao: !alvos.length, f: copiarItens }, { r: 'Colar', tecla: 'Ctrl+V', f: colarItens }, { r: 'Duplicar', tecla: 'Ctrl+D', nao: !alvos.length, f: duplicarSelecao }, { r: 'Apagar', tecla: 'Delete', nao: !alvos.length, f: apagarSelecao }, { r: 'Selecionar tudo', tecla: 'Ctrl+A', f: selecionarTudo }]],
    ['Inserir', [{ r: 'Texto', f: () => adicionarItens([{ tipo: 'texto', texto: 'Escreva aqui', tamanho: 96, largura: 820, ...meio }]) }, { r: 'Forma', f: () => adicionarItens([{ tipo: 'forma', forma: 'circulo', cor: 'destaque', largura: 360, altura: 360, ...meio }]) }]],
    ['Cena', [{ r: 'Nova cena', f: () => novaCena() }, { r: 'Duplicar cena', f: () => duplicarCena(cena) }, { r: 'Remover cena', nao: receita.cenas.length < 2, f: () => removerCena(cena) }]],
    ['Exibir', [{ r: segura ? 'Esconder área segura' : 'Mostrar área segura', f: () => useEstudio.setState({ segura: !segura }) }]],
  ];
  return <div className="menus" ref={ref}>{menus.map(([n, l]) => <details key={n} name="menu-estudio"><summary>{n}</summary><div role="menu">{l.map((x, i) => (x ? <button key={x.r} role="menuitem" disabled={x.nao} onClick={() => { fechar(); x.f(); }}><span>{x.r}</span>{x.tecla && <kbd>{x.tecla}</kbd>}</button> : <hr key={i} />))}</div></details>)}</div>;
}
