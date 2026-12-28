import { useEffect, useRef, useState } from 'react';
import { arquivosDaReceita, carregarFontes, carregarRecursos, Motor, type Receita } from '../motor';

/** Prévia em laço, sem som. Usa o mesmo motor do vídeo final. */
export function Previa({ receita, url }: { receita: Receita; url: (caminho: string) => string }) {
  const tela = useRef<HTMLCanvasElement>(null), motor = useRef<Motor | null>(null), atual = useRef(receita), t = useRef(1.4);
  const [tocando, setTocando] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches), [erro, setErro] = useState('');
  useEffect(() => {
    let vivo = true;
    (async () => {
      await carregarFontes(); const rec0 = atual.current, rec = await carregarRecursos(rec0, url); if (!vivo) return;
      const m = await Motor.criar(tela.current!, 0.4, rec); if (!vivo) return m.destruir();
      if (arquivosDaReceita(atual.current) !== arquivosDaReceita(rec0)) m.definirRecursos(await carregarRecursos(atual.current, url)); m.definirReceita(atual.current); motor.current = m; m.desenhar(t.current);
    })().catch((e) => setErro(String(e.message ?? e)));
    return () => { vivo = false; motor.current?.destruir(); motor.current = null; };
  }, []);
  useEffect(() => {
    const mesmos = arquivosDaReceita(atual.current) === arquivosDaReceita(receita), m = motor.current; atual.current = receita; if (!m) return; let vivo = true;
    const por = () => { m.definirReceita(receita); t.current = Math.min(t.current, m.tl.total - 0.01); m.desenhar(t.current); };
    if (mesmos) por(); else carregarRecursos(receita, url).then((r) => { if (vivo && motor.current === m) { m.definirRecursos(r); por(); } }, (e) => setErro(String(e.message ?? e)));
    return () => { vivo = false; };
  }, [receita]);
  useEffect(() => {
    if (!tocando) return; let q = 0, antes = performance.now();
    const passo = (agora: number) => { const m = motor.current, d = Math.min(0.1, (agora - antes) / 1000); antes = agora; if (m) { t.current = (t.current + d) % m.tl.total; m.desenhar(t.current); } q = requestAnimationFrame(passo); };
    q = requestAnimationFrame(passo); return () => cancelAnimationFrame(q);
  }, [tocando]);
  if (erro) return <div className="bm-aviso erro"><span>A prévia não abriu neste navegador: {erro}</span></div>;
  return <div className="previa-viva"><canvas ref={tela} aria-label="Prévia animada do estilo" /><button type="button" className="bm-botao" onClick={() => setTocando(!tocando)}>{tocando ? 'Pausar prévia' : 'Tocar prévia'}</button></div>;
}
