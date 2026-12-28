import { useMemo, useState } from 'react';
import { api } from '../api';
import { useVideo } from '../video';
import { LIMITES, montarReceita } from '../motor';
import type { Ajustes, Pedido, Roteiro } from '../tipos';
import { Dialogo, falhou } from '../comum/pecas';
import { num } from '../comum/util';
import { Previa } from './Previa';

/** Quanto do fundo verde sai de uma imagem, visto na própria cena. */
export function FundoVerde({ cena, arquivo, aoFechar }: { cena: string; arquivo: string; aoFechar: () => void }) {
  const id = useVideo((s) => s.id)!, p = useVideo((s) => s.pasta)!, versao = useVideo((s) => s.versao), campo = `cenas.${cena}.imagem.fundoVerde`;
  const base = useMemo(() => { const r = p.video ?? montarReceita({ pedido: p.pedido as Pedido, roteiro: p.roteiro as Roteiro, vozes: {}, imagens: p.imagens }), c = r.cenas.find((x) => x.id === cena) ?? r.cenas[0]; return { ...r, cenas: [{ ...c, voz: null }] }; }, []);
  const [v, setV] = useState<number>(() => (p.ajustes?.valores[campo] as number) ?? base.cenas[0].imagem?.fundoVerde ?? 0.6), [indo, setIndo] = useState(false);
  const receita = useMemo(() => ({ ...base, cenas: base.cenas.map((c) => ({ ...c, imagem: c.imagem && { ...c.imagem, arquivo, fundoVerde: v } })) }), [v]);
  const guardar = async () => { setIndo(true); try { const a: Ajustes = p.ajustes ?? { versao: 1, valores: {} }, n = { ...a, valores: { ...a.valores, [campo]: v } }; await api.gravar(id, 'ajustes.json', n); useVideo.getState().mexer({ ajustes: n }); aoFechar(); } catch (e) { falhou('O ajuste não foi guardado')(e); setIndo(false); } };
  return <Dialogo titulo="Fundo verde" aoFechar={aoFechar} travado={indo}><div className="fundo-verde"><Previa receita={receita} url={(c) => api.url(id, c, versao(c))} />
    <div className="bm-campo"><label htmlFor="verde">Remoção do verde</label><output>{num(v, 2)}</output><input id="verde" type="range" min={LIMITES.fundoVerde[0]} max={LIMITES.fundoVerde[1]} step={0.05} value={v} onChange={(e) => setV(+e.target.value)} /><p className="bm-fraco">Aumente se sobrar verde nas bordas. Diminua se sumir parte do desenho.</p></div></div>
    <div className="bm-fila"><button className="bm-botao acao" disabled={indo} onClick={guardar}>Guardar</button><button className="bm-botao limpo" disabled={indo} onClick={aoFechar}>Cancelar</button></div></Dialogo>;
}
/** O fundo é verde quando os quatro cantos são. */
export function cantosVerdes(i: HTMLImageElement) { try { const c = document.createElement('canvas'); c.width = c.height = 40; const g = c.getContext('2d')!; g.drawImage(i, 0, 0, 40, 40); return [[1, 1], [38, 1], [1, 38], [38, 38]].filter(([x, y]) => { const [r, v, b, a] = g.getImageData(x, y, 1, 1).data; return a > 200 && v > 90 && v > r * 1.4 && v > b * 1.4; }).length >= 3; } catch { return false; } }
