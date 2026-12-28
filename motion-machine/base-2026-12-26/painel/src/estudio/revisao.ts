import { useEffect } from 'react';
import { api } from '../api';
import { aoMudarArquivo, useVideo } from '../video';
import { aplicarAjustes, carregarFontes, carregarRecursos, Motor } from '../motor';

/** O Claude pede quadros em revisao/pedido.json. Saem do mesmo motor, com as edições da pessoa, em revisao/1.jpg, 2.jpg... */
let indo = false, denovo = false;
async function desenharPedido() {
  if (indo) { denovo = true; return; } indo = true;
  try {
    const v = useVideo.getState(); if (!v.id) return; const id = v.id, { tempos } = await api.lerJson<{ tempos: number[] }>(id, 'revisao/pedido.json'), p = await api.abrir(id); if (!p.video || !Array.isArray(tempos)) return;
    const r = aplicarAjustes(p.video, p.ajustes); await carregarFontes(); const rec = await carregarRecursos(r, (c) => api.url(id, c, v.versao(c))), tela = document.createElement('canvas'), m = await Motor.criar(tela, 0.5, rec);
    try { m.definirReceita(r); for (let i = 0; i < Math.min(tempos.length, 60); i++) { m.desenhar(Math.max(0, Math.min(m.tl.total - 0.001, tempos[i]))); const b = await new Promise<Blob | null>((ok) => tela.toBlob(ok, 'image/jpeg', 0.85)); if (b) await api.gravar(id, `revisao/${i + 1}.jpg`, b); } } finally { m.destruir(); }
  } catch (e) { console.error('Quadros da revisão:', e); } finally { indo = false; if (denovo) { denovo = false; desenharPedido(); } }
}
export function useQuadrosDaRevisao() { useEffect(() => aoMudarArquivo((c) => { if (c === 'revisao/pedido.json') desenharPedido(); }), []); }
