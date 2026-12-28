import { useState } from 'react';
import { api } from '../api';
import { useVideo } from '../video';
import { falhou } from '../comum/pecas';
import { ir, paraVideo } from '../rota';

/** Leva ao estúdio. Se o Claude ainda não montou, o servidor monta a primeira versão a partir do roteiro. */
export function Montar({ falta }: { falta: string }) {
  const id = useVideo((s) => s.id)!, p = useVideo((s) => s.pasta)!, [indo, setIndo] = useState(false);
  const montar = async () => { setIndo(true); try { await api.montar(id); await useVideo.getState().recarregar(); ir(paraVideo(id, 'estudio')); } catch (e) { falhou('O vídeo não foi montado')(e); } setIndo(false); };
  return <div className="bm-pedido"><span className="bm-fraco">{falta || (p.video ? 'O vídeo já está montado.' : 'Tudo pronto para montar.')}</span>{p.video ? <a className="bm-botao acao" href={paraVideo(id, 'estudio')}>Abrir no estúdio</a> : <button className="bm-botao acao" disabled={indo} onClick={montar}>{indo ? 'Montando…' : 'Montar o vídeo'}</button>}</div>;
}
