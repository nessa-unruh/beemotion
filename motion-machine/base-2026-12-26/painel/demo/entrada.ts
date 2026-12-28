// Demonstração do painel sem o aplicativo: o mesmo código, com a pasta do vídeo guardada na memória da página.
import { api, type Mudou } from '../src/api';
import { montarReceita } from '../src/motor';
import { FOTOS, TEMAS, type Tema } from '../src/exemplo/exemplo';
import { estiloDe, PALETAS, pedidoDaImagem } from '../src/motor';
type V = { json: Record<string, any>; arq: Record<string, string>; em: string };
const agora = () => new Date().toISOString(), copia = <T,>(x: T): T => structuredClone(x);
// Três projetos com temas e estilos diferentes. As falas são a frase da tela, para a leitura bater com o texto.
const DESCRICOES: Record<string, string> = { mulher: 'Mulher de cabelo cacheado e óculos escuros, olhando para cima', estatua: 'Busto clássico de mármore', flor: 'Flor aberta, vista de frente', moeda: 'Moeda antiga, de perto', banco: 'Fachada de banco com colunas', relogio: 'Despertador de campainha dupla' };
const roteiro = (t: Tema) => ({ versao: 1, revisao: 1, titulo: t.titulo, cenas: t.cenas.map(([linha, destaque, f], i) => ({ id: `c${i + 1}`, fala: `${linha} ${destaque}`, quem: 'narrador', linha, destaque, etiqueta: t.titulo, imagem: f && DESCRICOES[f], movimento: i % 2 ? 'Afasta devagar' : 'Aproxima devagar', duracaoPrevista: 2.6 })) });
const imagensDe = (t: Tema, desenho: string) => ({ versao: 1, itens: t.cenas.flatMap(([, , f], i) => (f ? [{ cena: `c${i + 1}`, arquivo: `imagens/c${i + 1}.png`, prompt: `${DESCRICOES[f]}, ${pedidoDaImagem(desenho)}` }] : [])) });
const fotosDe = (t: Tema) => Object.fromEntries(t.cenas.flatMap(([, , f], i) => (f ? [[`imagens/c${i + 1}.png`, FOTOS[f]]] : [])));
const projeto = (id: string, t: Tema, tema: string, estilo: string, paleta: string, objetivo: string, opcoes = {}): V => { const e = estiloDe(estilo), { papel, tinta, destaque } = PALETAS.find((p) => p.id === paleta)!; return { json: { pedido: { versao: 1, id, titulo: t.titulo, tema, objetivo, estilo, desenho: e.desenhoPadrao, opcoes, opcoesDesenho: {}, paleta: { papel, tinta, destaque }, fontes: e.fontes, formato: '9:16', duracaoMedia: 15, imagens: 'automatico', voz: { modo: 'elevenlabs', quem: [{ id: 'narrador', nome: 'Narrador' }] }, marca: {}, criadoEm: agora() }, roteiro: roteiro(t), imagensJson: imagensDe(t, e.desenhoPadrao), aprovacao: { versaoRoteiro: 1, aprovado: true, em: agora() } }, arq: fotosDe(t), em: agora() }; };
const videos: Record<string, V> = {
  autoria: projeto('autoria', TEMAS.autoria, 'Frase de impacto para quem adia o próprio projeto', 'poster-editorial', 'brasa', 'divulgar'),
  discos: projeto('discos', TEMAS.discos, 'Convite para a feira de discos de sábado', 'tipografia-animada', 'cobalto', 'divulgar'),
  primavera: projeto('primavera', TEMAS.primavera, 'Lançamento da coleção de primavera de uma loja de roupas', 'colagem-grafica', 'framboesa', 'vender'),
};
const montar = (v: V) => { v.json.video = montarReceita({ pedido: v.json.pedido, roteiro: v.json.roteiro, vozes: {}, imagens: Object.keys(v.arq) }); }; Object.values(videos).forEach(montar);
(window as any).demoEtapa = (id: string) => (videos[id]?.json.video ? 'estudio' : 'roteiro');
let avisar: (m: Mudou) => void = () => {}; const mudou = (id: string, c: string) => setTimeout(() => avisar({ video: id, caminho: c, rev: String(Date.now()) }), 50);
const dataUrl = (b: Blob) => new Promise<string>((ok) => { const f = new FileReader(); f.onload = () => ok(f.result as string); f.readAsDataURL(b); });
const so = (o: string) => async () => { throw new Error(`${o} funciona no aplicativo instalado, não nesta demonstração.`); };
const buscar = window.fetch.bind(window); // o motor lê imagem por fetch, que a página publicada não libera
window.fetch = async (r, o) => { const u = String(r); if (!u.startsWith('data:')) return u.startsWith('blob:') || o ? buscar(r, o) : new Response('', { status: 404 }); const i = u.indexOf(','), t = u.slice(5, i), b = /;base64/.test(t) ? Uint8Array.from(atob(u.slice(i + 1)), (c) => c.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(u.slice(i + 1))); return new Response(b, { headers: { 'content-type': t.split(';')[0] } }); };
Object.assign(api, {
  estado: async () => ({ versao: 'demonstração', pasta: 'Exemplo na página', chaveVoz: false }),
  videos: async () => Object.entries(videos).map(([id, v]) => ({ id, titulo: v.json.pedido.titulo, etapa: v.json.video ? 'estudio' : 'roteiro', alteradoEm: v.em })),
  criar: async (p: any) => { const id = 'novo-' + Date.now().toString(36); videos[id] = { json: { pedido: { ...copia(p), id } }, arq: {}, em: agora() }; const t = p.estilo === 'colagem-grafica' ? TEMAS.primavera : p.desenho === 'texto-formas' ? TEMAS.discos : p.estilo === 'tipografia-animada' ? TEMAS.juros : TEMAS.autoria; setTimeout(() => { Object.assign(videos[id].json, { roteiro: roteiro(t), imagensJson: imagensDe(t, p.desenho) }); Object.assign(videos[id].arq, fotosDe(t)); mudou(id, 'roteiro.json'); }, 4000); return { id }; },
  abrir: async (id: string) => { const v = videos[id]; if (!v) throw new Error('Este vídeo não está na demonstração.'); const l = (p: string) => Object.keys(v.arq).filter((a) => a.startsWith(p)); return { vozes: {}, ...copia(v.json), imagens: l('imagens/'), saidas: l('saida/'), fontes: l('fontes/') }; },
  renomear: async (id: string, t: string) => { videos[id].json.pedido.titulo = t; }, apagar: async (id: string) => { delete videos[id]; }, duplicar: async (id: string) => { const n = 'copia-' + Date.now().toString(36); videos[n] = copia(videos[id]); videos[n].json.pedido.titulo += ' (cópia)'; return { id: n }; },
  gravar: async (id: string, c: string, x: any) => { const v = videos[id]; v.em = agora(); if (x instanceof Blob) v.arq[c] = await dataUrl(x); else v.json[c === 'imagens.json' ? 'imagensJson' : c.replace('.json', '')] = copia(x); },
  url: (id: string, c: string) => videos[id]?.arq[c] ?? '', montar: async (id: string) => { montar(videos[id]); mudou(id, 'video.json'); },
  referencias: async () => [], estimarVoz: async () => ({ caracteres: 0, novas: [], reaproveitadas: [] }), contaVoz: async () => ({ configurada: false }),
  zip: so('Salvar em zip'), abrirZip: so('Abrir zip'), trocarPasta: so('Trocar de pasta'), enviarReferencia: so('Enviar referência'), chaveVoz: so('A chave de voz'), gerarVoz: so('Gerar voz'), gravacao: so('A gravação'), abrirPasta: so('Abrir a pasta'),
  ouvir: (m: (x: Mudou) => void, ligar: (b: boolean) => void) => { avisar = m; ligar(true); return () => {}; },
});
import('../src/principal');
