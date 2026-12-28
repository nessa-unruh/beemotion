import { useEffect, useRef, useState } from 'react';
import { carregarRecursos, conferir, exportar, linhaDoTempo, validarReceita } from '../motor';
import { api } from '../api';
import { useVideo } from '../video';
import { Reprodutor } from '../comum/Reprodutor';
import { Dialogo, Escolha, falhou } from '../comum/pecas';
import { baixar, num } from '../comum/util';
import { vivo } from './motorVivo';
import { gravarJa, useEstudio } from './estado';

type Fase = { f: 'opcoes'; lista: string[] } | { f: 'gerando'; p: number } | { f: 'conferindo' } | { f: 'pronto'; blob: Blob; nome: string; guardado: boolean; problema: string } | { f: 'erro'; msg: string };
type Pronto = { blob: Blob; problema: string };
export type Saida = { id: string; largura: number; altura: number; total: number; lista: string[]; gerar: (o: { fps: 30 | 60; aviso: (p: number) => void; sinal: AbortSignal; conferindo: () => void }) => Promise<Pronto> };
export function Exportar({ aoFechar }: { aoFechar: () => void }) {
  const { id, receita } = useEstudio.getState(), [saida] = useState<Saida>(() => ({
    id, largura: receita.formato.largura, altura: receita.formato.altura, total: linhaDoTempo(receita).total,
    lista: [...[...new Set(vivo.rec?.ausentes ?? [])].map((c) => `${c.startsWith('audio') ? 'Falta a voz' : 'Falta a imagem'} ${c}. ${c.startsWith('audio') ? 'A cena fica sem narração.' : 'O vídeo sai com o espaço marcado.'}`), ...validarReceita(receita).filter((a) => a.grave).map((a) => { const i = receita.cenas.findIndex((c) => c.id === a.cena); return `${i >= 0 ? `Cena ${i + 1}: ` : ''}${a.problema}`; })],
    gerar: async ({ fps, aviso, sinal, conferindo }) => {
      await gravarJa(); const r = structuredClone(receita), v = useVideo.getState(), rec = await carregarRecursos(r, (x) => api.url(id, x, v.versao(x))), { blob } = await exportar(r, rec, { fps, aviso, sinal }); if (sinal.aborted) return { blob, problema: '' }; conferindo(); let problema = '';
      try { const k = await conferir(blob, r, rec); if (Math.abs(k.atrasoSomMs) > 40) problema = `O som ficou ${num(Math.abs(k.atrasoSomMs), 0)} ms fora da imagem neste arquivo.`; } catch (e) { problema = `Não consegui conferir o arquivo pronto: ${(e as Error).message}`; } return { blob, problema };
    } }));
  return <Baixar saida={saida} aoFechar={aoFechar} />;
}
/** A janela de baixar é a mesma para os dois motores. */
export function Baixar({ saida, aoFechar }: { saida: Saida; aoFechar: () => void }) {
  const { id } = saida, [fase, setFase] = useState<Fase>({ f: 'opcoes', lista: saida.lista }), [fps, setFps] = useState<30 | 60>(30), para = useRef<AbortController>(null), [url, setUrl] = useState('');
  async function gerar() {
    const c = new AbortController(); para.current = c; setFase({ f: 'gerando', p: 0 });
    try {
      const { blob, problema } = await saida.gerar({ fps, aviso: (p) => setFase({ f: 'gerando', p }), sinal: c.signal, conferindo: () => setFase({ f: 'conferindo' }) }); if (c.signal.aborted) return;
      const d = new Date(), z = (n: number) => String(n).padStart(2, '0'), nome = `${id}-${z(d.getHours())}h${z(d.getMinutes())}${z(d.getSeconds())}.mp4`; let guardado = true;
      try { await api.gravar(id, `saida/${nome}`, blob); useVideo.getState().recarregar(); } catch (e) { guardado = false; falhou('O MP4 não foi guardado na pasta')(e); }
      if (c.signal.aborted) return; setUrl(URL.createObjectURL(blob)); setFase({ f: 'pronto', blob, nome, guardado, problema });
    } catch (e) { if (!c.signal.aborted) setFase({ f: 'erro', msg: (e as Error).message ?? String(e) }); }
  }
  useEffect(() => () => para.current?.abort(), []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const fechar = () => { para.current?.abort(); aoFechar(); }, indo = fase.f === 'gerando' || fase.f === 'conferindo';
  return <Dialogo titulo={{ opcoes: 'Baixar o vídeo', gerando: 'Gerando o MP4', conferindo: 'Conferindo o arquivo', pronto: 'MP4 pronto', erro: 'O MP4 não foi gerado' }[fase.f]} travado={indo} aoFechar={fechar} larga={fase.f === 'pronto'}>
    {fase.f === 'opcoes' && <><p>MP4 em {saida.largura}x{saida.altura}, com {num(saida.total)} s.</p><div className="grupo"><h3>Fluidez</h3><Escolha nome="Quadros por segundo" valor={fps} itens={[{ v: 30, r: '30 quadros por segundo' }, { v: 60, r: '60, mais fluido e mais demorado' }]} mudar={setFps} /></div>
      {fase.lista.length > 0 && <div className="bm-aviso coluna"><ul>{fase.lista.map((x) => <li key={x}>{x}</li>)}</ul></div>}<div className="bm-fila"><button className="bm-botao acao" onClick={gerar}>{fase.lista.length ? 'Gerar mesmo assim' : 'Gerar MP4'}</button><button className="bm-botao limpo" onClick={aoFechar}>Voltar ao estúdio</button></div></>}
    {fase.f === 'gerando' && <><progress className="bm-progresso" max={1} value={fase.p} aria-label="Quadros prontos" /><p className="bm-num">{Math.round(fase.p * 100)}% dos quadros. Deixe esta aba aberta e visível.</p><button className="bm-botao" onClick={fechar}>Cancelar</button></>}
    {fase.f === 'conferindo' && <p>Comparando imagem e som com a prévia…</p>}
    {fase.f === 'pronto' && <div className="pronto"><Reprodutor src={url} /><div>{fase.problema && <div className="bm-aviso erro"><span>{fase.problema}</span></div>}<p className="quebra">{fase.guardado ? `Guardado em saida/${fase.nome}` : 'Baixe agora: o arquivo não ficou na pasta do vídeo.'}</p><p className="bm-fraco">{num(fase.blob.size / 1048576)} MB, {saida.largura}x{saida.altura}, {fps} quadros por segundo</p>
      <div className="bm-fila"><button className="bm-botao acao" onClick={() => baixar(fase.blob, fase.nome)}>Baixar MP4</button>{fase.guardado && <button className="bm-botao" onClick={() => api.abrirPasta(id, 'saida').catch(falhou('A pasta não abriu'))}>Abrir a pasta</button>}<button className="bm-botao limpo" onClick={aoFechar}>Fechar</button></div></div></div>}
    {fase.f === 'erro' && <><p>{fase.msg}</p><div className="bm-fila"><button className="bm-botao" onClick={gerar}>Tentar de novo</button><button className="bm-botao limpo" onClick={aoFechar}>Fechar</button></div></>}
  </Dialogo>;
}
