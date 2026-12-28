import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Star } from 'lucide-react';
import type { VozConta } from '../tipos';
import { Dialogo } from '../comum/pecas';
import { plural, rascunho } from '../comum/util';

const FILTROS = [['idioma', 'Idioma'], ['sotaque', 'Sotaque'], ['genero', 'Gênero'], ['idade', 'Idade'], ['estilo', 'Estilo']] as const;
type Campo = (typeof FILTROS)[number][0];

/** Biblioteca de vozes da conta. Ouvir a amostra não gasta créditos: o áudio já existe. */
export function BibliotecaVozes({ vozes, atual, aoEscolher, aoFechar }: { vozes: VozConta[]; atual?: string; aoEscolher: (id: string) => void; aoFechar: () => void }) {
  const [busca, setBusca] = useState(''), [filtros, setFiltros] = useState<Partial<Record<Campo, string>>>({}), [so, setSo] = useState(false), [favoritas, setFavoritas] = useState<string[]>(() => rascunho.ler('vozes', [])), [tocando, setTocando] = useState(''), [outra, setOutra] = useState('');
  const som = useRef<HTMLAudioElement | null>(null);
  const parar = () => { som.current?.pause(); som.current = null; setTocando(''); };
  useEffect(() => () => { som.current?.pause(); }, []);
  const ouvir = (v: VozConta) => { const era = tocando; parar(); if (era === v.id || !v.amostra) return; const a = new Audio(v.amostra); som.current = a; a.onended = a.onerror = () => { if (som.current === a) setTocando(''); }; setTocando(v.id); a.play().catch(() => setTocando('')); };
  const favoritar = (id: string) => { const n = favoritas.includes(id) ? favoritas.filter((x) => x !== id) : [...favoritas, id]; setFavoritas(n); rascunho.gravar('vozes', n); };
  const opcoes = useMemo(() => Object.fromEntries(FILTROS.map(([k]) => [k, [...new Set(vozes.map((v) => v[k]).filter(Boolean) as string[])].sort()])) as Record<Campo, string[]>, [vozes]);
  const texto = (v: VozConta) => [v.nome, ...FILTROS.map(([k]) => v[k])].filter(Boolean).join(' ').toLowerCase();
  const br = (v: VozConta) => (/^pt|portugu/i.test(v.idioma ?? '') ? 0 : 1);
  const lista = vozes.filter((v) => texto(v).includes(busca.toLowerCase()) && (!so || favoritas.includes(v.id)) && FILTROS.every(([k]) => !filtros[k] || v[k] === filtros[k])).sort((a, b) => +favoritas.includes(b.id) - +favoritas.includes(a.id) || br(a) - br(b) || a.nome.localeCompare(b.nome));
  return <Dialogo titulo="Biblioteca de vozes" larga aoFechar={aoFechar}>
    <div className="filtros-voz"><input type="search" aria-label="Buscar voz" placeholder="Buscar por nome ou característica" value={busca} onChange={(e) => setBusca(e.target.value)} />
      {FILTROS.filter(([k]) => opcoes[k].length > 1).map(([k, r]) => <select key={k} aria-label={r} value={filtros[k] ?? ''} onChange={(e) => setFiltros({ ...filtros, [k]: e.target.value || undefined })}><option value="">{r}: todos</option>{opcoes[k].map((o) => <option key={o}>{o}</option>)}</select>)}
      <button type="button" className="bm-botao" aria-pressed={so} onClick={() => setSo(!so)}><Star size={16} aria-hidden="true" />Favoritas</button></div>
    <p className="bm-fraco">{plural(lista.length, 'voz', 'vozes')}. Ouvir a amostra não gasta créditos.</p>
    <ul className="grade-vozes">{lista.map((v) => <li key={v.id} className={`cartao-voz ${v.id === atual ? 'atual' : ''}`}>
      <button type="button" className="bm-botao icone" disabled={!v.amostra} aria-label={`${tocando === v.id ? 'Parar' : 'Ouvir'} ${v.nome}`} onClick={() => ouvir(v)}>{tocando === v.id ? <Pause size={18} /> : <Play size={18} />}</button>
      <div><b>{v.nome}</b><small>{FILTROS.map(([k]) => v[k]).filter(Boolean).join(' · ')}</small></div>
      <button type="button" className="bm-botao limpo icone" aria-pressed={favoritas.includes(v.id)} aria-label={`Favoritar ${v.nome}`} onClick={() => favoritar(v.id)}><Star size={18} fill={favoritas.includes(v.id) ? 'currentColor' : 'none'} /></button>
      <button type="button" className="bm-botao" onClick={() => { parar(); aoEscolher(v.id); }}>{v.id === atual ? 'Escolhida' : 'Usar esta voz'}</button></li>)}</ul>
    {!lista.length && <p>Nenhuma voz com esses filtros.</p>}
    <details><summary>Usar outra voz pelo identificador</summary><div className="bm-fila"><input type="text" aria-label="Identificador da voz" value={outra} onChange={(e) => setOutra(e.target.value)} /><button type="button" className="bm-botao" disabled={!outra.trim()} onClick={() => aoEscolher(outra.trim())}>Usar</button></div></details>
    <div className="bm-fila"><button type="button" className="bm-botao limpo" onClick={aoFechar}>Fechar</button></div>
  </Dialogo>;
}
