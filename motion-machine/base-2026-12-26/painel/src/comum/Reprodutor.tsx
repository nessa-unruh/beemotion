import { useEffect, useRef, useState } from 'react';
import { Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { relogio } from './util';

/** Reprodutor do Beemotion para o MP4 pronto. Começa sozinho sem som, com o botão de ativar à vista. */
export function Reprodutor({ src, sozinho = true }: { src: string; sozinho?: boolean }) {
  const v = useRef<HTMLVideoElement>(null), [tocando, setTocando] = useState(false), [mudo, setMudo] = useState(sozinho), [t, setT] = useState(0), [total, setTotal] = useState(0);
  useEffect(() => { if (sozinho) v.current!.play().catch(() => {}); }, [src]);
  const alternar = () => { const x = v.current!; x.paused ? x.play().catch(() => {}) : x.pause(); };
  return <div className="reprodutor"><video ref={v} src={src} playsInline muted={mudo} onClick={alternar} onPlay={() => setTocando(true)} onPause={() => setTocando(false)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setTotal(e.currentTarget.duration)} />
    {mudo && <button type="button" className="bm-botao acao ativar-som" onClick={() => { setMudo(false); v.current!.currentTime = 0; v.current!.play().catch(() => {}); }}><VolumeX size={16} aria-hidden="true" />Ativar o som</button>}
    <div className="controles-video"><button type="button" className="bm-botao limpo icone" aria-label={tocando ? 'Pausar' : 'Tocar'} onClick={alternar}>{tocando ? <Pause size={16} /> : <Play size={16} />}</button><input type="range" aria-label="Posição" min={0} max={total || 1} step={0.01} value={t} onChange={(e) => { v.current!.currentTime = +e.target.value; setT(+e.target.value); }} /><span className="bm-num">{relogio(t)} de {relogio(total)}</span><button type="button" className="bm-botao limpo icone" aria-label={mudo ? 'Ativar o som' : 'Tirar o som'} onClick={() => setMudo(!mudo)}>{mudo ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><button type="button" className="bm-botao limpo icone" aria-label="Tela cheia" onClick={() => v.current!.requestFullscreen?.()}><Maximize size={16} /></button></div></div>;
}
