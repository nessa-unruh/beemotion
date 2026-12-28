// Ligação com o servidor local (CONTRATOS.md, seção 5). Nenhuma outra parte do painel usa fetch.
import type { Andamento, Aprovacao, Espera, Estado, Imagens, PastaVideo, Pedido, Referencia, ResumoVideo, VozConta } from './tipos';

// O servidor preenche a meta; o ?s= fica na barra porque é ele que mantém a sessão ao recarregar.
const sessao = document.querySelector<HTMLMetaElement>('meta[name=sessao]')?.content || new URLSearchParams(location.search).get('s') || '';
export class ErroApi extends Error { constructor(public situacao: number, texto: string, public codigo = '') { super(texto); } }

async function chamar(metodo: string, rota: string, corpo?: BodyInit | object): Promise<Response> {
  const cru = corpo instanceof Blob || corpo instanceof ArrayBuffer || typeof corpo === 'string';
  let r: Response;
  try {
    r = await fetch(rota, { method: metodo, headers: { 'x-sessao': sessao, ...(corpo && !cru ? { 'content-type': 'application/json' } : {}) },
      body: corpo === undefined ? undefined : cru ? (corpo as BodyInit) : JSON.stringify(corpo) });
  } catch { throw new ErroApi(0, 'O Beemotion não respondeu. Confira se o aplicativo continua aberto no computador.'); }
  if (!r.ok) {
    const texto = await r.text().catch(() => ''); let msg = texto, codigo = '';
    try { const j = JSON.parse(texto); msg = j.erro ?? j.mensagem ?? texto; codigo = j.codigo ?? ''; } catch { /* resposta sem JSON */ }
    throw new ErroApi(r.status, msg || `O servidor respondeu com o erro ${r.status}.`, codigo);
  }
  return r;
}
const json = async <T,>(metodo: string, rota: string, corpo?: object) => (await chamar(metodo, rota, corpo)).json() as Promise<T>;
const cam = (c: string) => c.split('/').map(encodeURIComponent).join('/');
const video = (id: string) => `/api/videos/${encodeURIComponent(id)}`;

/** O servidor devolve os JSON pelo nome do arquivo; `imagens` é a lista de arquivos, então imagens.json vem à parte. */
function normalizar(r: any): PastaVideo {
  const de = (n: string) => r[n] ?? r[`${n}.json`];
  const lista = Array.isArray(r.imagens) ? r.imagens : r.arquivosImagens ?? [];
  const itens = r['imagens.json'] ?? r.imagensJson ?? r.prompts ?? (r.imagens && !Array.isArray(r.imagens) ? r.imagens : undefined);
  return { pedido: de('pedido'), roteiro: de('roteiro'), aprovacao: de('aprovacao') as Aprovacao, mudancas: de('mudancas'), espera: r.espera ?? null, entrega: r.entrega ?? null, imagensJson: itens as Imagens, video: de('video'), ajustes: de('ajustes'),
    notas: de('notas'), status: de('status') as Andamento, revisao: de('revisao'),
    imagens: lista.map((x: string) => (x.startsWith('imagens/') ? x : `imagens/${x}`)), vozes: r.vozes ?? {}, saidas: r.saidas ?? [], fontes: r.fontes ?? [] };
}

export type Conexao = { ok: boolean; restam?: number };
export type Mudou = { video: string; caminho: string; rev?: string };
const minhas = new Set<string>(); // versões gravadas por este painel, para ignorar o eco no aviso de mudança

export const api = {
  /** Só a página de demonstração preenche: responde no lugar do Claude com um exemplo fixo. No aplicativo ficam vazios. */
  simular: undefined as undefined | ((pedido: string) => void), percorrer: undefined as undefined | (() => string),
  estado: () => json<Estado>('GET', '/api/estado'),
  videos: () => json<ResumoVideo[]>('GET', '/api/videos'),
  criar: (p: Omit<Pedido, 'id'>) => json<{ id: string }>('POST', '/api/videos', p),
  abrir: async (id: string) => normalizar(await json<any>('GET', video(id))),
  renomear: (id: string, titulo: string) => chamar('PATCH', video(id), { titulo }),
  duplicar: (id: string) => json<{ id: string }>('POST', `${video(id)}/duplicar`, {}),
  apagar: (id: string) => chamar('DELETE', video(id)),
  zip: async (id: string) => (await chamar('GET', `${video(id)}/zip`)).blob(),
  abrirZip: async (f: Blob) => (await chamar('POST', '/api/videos/zip', f)).json() as Promise<{ id: string }>,
  trocarPasta: () => chamar('POST', '/api/pasta', {}),
  referencias: () => json<Referencia[]>('GET', '/api/referencias'),
  enviarReferencia: async (f: File) => (await chamar('POST', `/api/referencias?nome=${encodeURIComponent(f.name)}`, f)).json() as Promise<{ id: string; nome: string }>,
  renomearReferencia: (id: string, nome: string) => chamar('PATCH', `/api/referencias/${encodeURIComponent(id)}`, { nome }),
  apagarReferencia: (id: string) => chamar('DELETE', `/api/referencias/${encodeURIComponent(id)}`),
  urlReferencia: (id: string, caminho: string) => `/api/referencias/${encodeURIComponent(id)}/arquivo/${cam(caminho)}?s=${encodeURIComponent(sessao)}`,
  conferirVozes: (vozes: string[]) => json<{ aceitas: string[]; recusadas: { voz: string; motivo?: string }[] }>('POST', '/api/voz/conferir', { vozes }),
  async gravar(id: string, caminho: string, corpo: object | Blob) {
    const r = await chamar('PUT', `${video(id)}/arquivo/${cam(caminho)}`, corpo), d = await r.json().catch(() => ({})) as { rev?: string };
    if (d.rev) { minhas.add(`${id}/${caminho}/${d.rev}`); if (minhas.size > 400) minhas.delete(minhas.values().next().value!); }
  },
  lerJson: <T,>(id: string, caminho: string) => json<T>('GET', `${video(id)}/arquivo/${cam(caminho)}`),
  url: (id: string, caminho: string, versao?: string | number) => `${video(id)}/arquivo/${cam(caminho)}?s=${encodeURIComponent(sessao)}${versao ? `&v=${versao}` : ''}`,
  chaveVoz: (chave: string) => chamar('POST', '/api/voz/chave', { chave }),
  apagarChaveVoz: () => chamar('DELETE', '/api/voz/chave'),
  contaVoz: () => json<{ configurada: boolean; plano?: string; usados?: number; limite?: number }>('GET', '/api/voz'),
  vozes: async () => { const r = await json<VozConta[] | { vozes: VozConta[] }>('GET', '/api/voz/vozes'); return Array.isArray(r) ? r : r.vozes; },
  salvarVoz: (id: string, nome: string, salva: boolean) => chamar('POST', '/api/voz/salvas', { id, nome, salva }),
  estimarVoz: (id: string) => json<{ caracteres: number; novas: string[]; reaproveitadas: string[] }>('POST', `${video(id)}/voz/estimar`, {}),
  gerarVoz: (id: string, cenas?: string[]) => chamar('POST', `${video(id)}/voz`, { cenas }),
  gravacao: (id: string, cena: string, arquivo: string) => chamar('POST', `${video(id)}/gravacao`, { cena, arquivo }),
  montar: (id: string, refazer = false) => chamar('POST', `${video(id)}/montar`, { refazer }),
  abrirPasta: (id: string, caminho = '') => chamar('POST', `${video(id)}/abrir-pasta`, { caminho }),
  ouvir(aoMudar: (m: Mudou) => void, aoLigar: (ligado: boolean) => void, aoAbrir: (id: string | null) => void, outros: { salvar: () => void; conexao: (c: Conexao) => void; espera: (video: string, e: Espera) => void }) {
    const f = new EventSource(`/api/eventos?s=${encodeURIComponent(sessao)}`);
    f.addEventListener('mudou', (e) => { const d: Mudou = JSON.parse((e as MessageEvent).data); if (!(d.rev && minhas.has(`${d.video}/${d.caminho}/${d.rev}`))) aoMudar(d); });
    f.addEventListener('abrir', (e) => aoAbrir(JSON.parse((e as MessageEvent).data).video));
    f.addEventListener('referencia', () => dispatchEvent(new Event('bm-referencia'))); // medida ou ficha nova: a lista se atualiza sozinha
    f.addEventListener('salvar', () => outros.salvar());
    f.addEventListener('conexao', (e) => outros.conexao(JSON.parse((e as MessageEvent).data)));
    f.addEventListener('espera', (e) => { const d = JSON.parse((e as MessageEvent).data); outros.espera(d.video, d.espera); });
    f.onopen = () => aoLigar(true); f.onerror = () => aoLigar(false);
    return () => f.close();
  },
};
