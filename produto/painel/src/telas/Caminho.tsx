// O caminho do vídeo: pedido, roteiro, imagens e vídeo. Mostra o que é da pessoa e o que é do Claude.
import { Check } from 'lucide-react';
import { Clipe } from '../estilo/EscolhaEstilo';
import { FOTOS, TEMAS } from '../exemplo/exemplo';

export const PASSOS = ['Pedido', 'Roteiro', 'Imagens', 'Vídeo'] as const;
/** Linha curta com os quatro passos. `atual` igual a 4 quer dizer que terminou. */
export function Trilha({ atual }: { atual: number }) {
  return <ol className="trilha-passos" aria-label={atual > 3 ? 'Vídeo pronto' : `Passo ${atual + 1} de 4: ${PASSOS[atual]}`}>{PASSOS.map((p, i) => <li key={p} className={i < atual ? 'feito' : i === atual ? 'atual' : ''}><i aria-hidden="true">{i < atual && <Check size={11} strokeWidth={3.5} />}</i>{p}</li>)}</ol>;
}

const T = TEMAS.primavera;
export function Caminho() {
  const passos = [
    { quem: 'Você', texto: 'Escreva o tema, escolha o estilo e cole o pedido no Claude Code.', cena: <div className="cm-pedido"><b>/estudio criar</b><span>Tema: coleção de primavera da minha loja</span><span>Estilo: Colagem gráfica</span><span>Desenho: Halftone</span></div> },
    { quem: 'Claude escreve, você aprova', texto: 'O Claude cria o roteiro cena por cena. Nada é gerado antes do seu ok.', cena: <ul className="cm-roteiro">{T.cenas.slice(0, 3).map(([l, d], i) => <li key={i}><small>Cena {i + 1}</small>{l} <b>{d}</b></li>)}</ul> },
    { quem: 'Claude gera', texto: 'O Claude cria as imagens no seu ChatGPT e a voz no ElevenLabs.', cena: <div className="cm-imagens">{(['mulher', 'flor', 'estatua'] as const).map((f) => <img key={f} src={FOTOS[f]} alt="" />)}</div> },
    { quem: 'Claude monta, você ajusta', texto: 'O Claude monta e revisa o vídeo. Você muda o que quiser no editor e baixa o MP4.', cena: <div className="cm-video"><Clipe id="colagem-grafica" /></div> },
  ];
  return <ol className="caminho" aria-label="Como o vídeo é criado">{passos.map((p, i) => <li key={i} className={i ? '' : 'seu'}><div className="cm-cena" aria-hidden="true">{p.cena}</div><h3><i>{i + 1}</i>{PASSOS[i]}</h3><b>{p.quem}</b><p>{p.texto}</p></li>)}</ol>;
}
