// Acompanha as referências. O servidor o carrega junto com o painel: quando chega uma sem medidas, ele a lê aqui no computador e grava o resultado.
const S = document.querySelector('meta[name=sessao]')?.content ?? '';
const api = (c, o = {}) => fetch('/api/' + c, { ...o, headers: { 'x-sessao': S, ...o.headers } }).then(async (r) => { if (!r.ok) throw Error((await r.json().catch(() => ({}))).erro ?? r.status); return r; });
const endereco = (id, a) => `${location.origin}/api/referencias/${id}/arquivo/${a}?s=${encodeURIComponent(S)}`;

// O medidor e o painel têm cada um a sua cópia do Mediabunny e nunca trocam objetos. A marca global dele só serviria para um alerta falso.
const MARCA = Symbol.for('mediabunny loaded');
async function medir() { const antes = globalThis[MARCA]; delete globalThis[MARCA]; try { return await import('/medir.js'); } finally { if (antes) globalThis[MARCA] = antes; else delete globalThis[MARCA]; } }

const vistas = new Set(); let ativo = false, denovo = false;
async function procurar() {
  if (ativo) { denovo = true; return; } ativo = true;
  try { await navigator.locks.request('beemotion-medidor', async () => { // duas abas abertas não medem a mesma referência
    for (const r of await (await api('referencias')).json()) {
      const guardar = (a, b) => api(`referencias/${r.id}/arquivo/${a}`, { method: 'PUT', body: b }); let m;
      if (r.pedidoTrecho && !vistas.has(r.id + r.pedidoTrecho.em)) { vistas.add(r.id + r.pedidoTrecho.em); let d; try { const { medirTrecho } = await medir(); d = { folhas: await medirTrecho(endereco(r.id, r.arquivo), r.pedidoTrecho, guardar, r.medidas?.cortes ?? []) }; } catch (e) { d = { erro: e.message }; } await guardar('trecho-pronto.json', JSON.stringify({ em: r.pedidoTrecho.em, ...d })).catch(() => {}); }
      if (r.situacao !== 'medindo' || vistas.has(r.id)) continue; vistas.add(r.id);
      try { const { medirImagem, medirVideo } = await medir(); m = await (r.tipo === 'imagem' ? medirImagem : medirVideo)(endereco(r.id, r.arquivo), guardar); } catch (e) { m = { erro: e.message || 'Não consegui ler este arquivo.' }; }
      await guardar('medidas.json', JSON.stringify({ versao: 1, ...m, em: new Date().toISOString() })).catch(() => {});
    }
  }); } catch {} finally { ativo = false; if (denovo) { denovo = false; procurar(); } }
}
if (S) { const ev = new EventSource('/api/eventos?s=' + encodeURIComponent(S)); let espera; ev.addEventListener('referencia', () => { clearTimeout(espera); espera = setTimeout(procurar, 400); }); ev.addEventListener('open', procurar); }
