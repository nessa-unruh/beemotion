// Demonstração do painel sem o aplicativo: o mesmo código, com a pasta do vídeo guardada na memória da página.
import { api, type Mudou } from '../src/api';
import { montarReceita } from '../src/motor';
import { FOTOS, TEMAS, type Tema } from '../src/exemplo/exemplo';
import { HISTORIAS, imagensDaHistoria, pontosDaHistoria, roteiroDaHistoria, type NomeHistoria } from '../src/exemplo/historias';
import { estiloDe, imagensDoRoteiro, PALETAS, pedidoDaImagem, Roteiro as RoteiroDoMotor } from '../src/motor';
type V = { json: Record<string, any>; arq: Record<string, string>; em: string };
const agora = () => new Date().toISOString(), copia = <T,>(x: T): T => structuredClone(x);
// Três projetos com temas e estilos diferentes. As falas são a frase da tela, para a leitura bater com o texto.
const DESCRICOES: Record<string, string> = { mulher: 'Mulher de cabelo cacheado e óculos escuros, olhando para cima', estatua: 'Busto clássico de mármore', flor: 'Flor aberta, vista de frente', moeda: 'Moeda antiga, de perto', banco: 'Fachada de banco com colunas', relogio: 'Despertador de campainha dupla' };
const roteiro = (t: Tema) => ({ versao: 1, revisao: 1, titulo: t.titulo, cenas: t.cenas.map(([linha, destaque, f], i) => ({ id: `c${i + 1}`, fala: `${linha} ${destaque}`, quem: 'narrador', linha, destaque, etiqueta: t.titulo, imagem: f && DESCRICOES[f], movimento: i % 2 ? 'Afasta devagar' : 'Aproxima devagar', duracaoPrevista: 2.6 })) });
const imagensDe = (t: Tema, desenho: string) => ({ versao: 1, itens: t.cenas.flatMap(([, , f], i) => (f ? [{ cena: `c${i + 1}`, arquivo: `imagens/c${i + 1}.png`, prompt: `${DESCRICOES[f]}, ${pedidoDaImagem(desenho)}` }] : [])) });
const fotosDe = (t: Tema) => Object.fromEntries(t.cenas.flatMap(([, , f], i) => (f ? [[`imagens/c${i + 1}.png`, FOTOS[f]]] : [])));
const projeto = (id: string, t: Tema, tema: string, estilo: string, paleta: string, objetivo: string, opcoes = {}, voz = 'elevenlabs'): V => { const e = estiloDe(estilo), { papel, tinta, destaque } = PALETAS.find((p) => p.id === paleta)!; return { json: { pedido: { versao: 1, id, titulo: t.titulo, tema, objetivo, estilo, desenho: e.desenhoPadrao, opcoes, opcoesDesenho: {}, paleta: { papel, tinta, destaque }, fontes: e.fontes, formato: '9:16', duracaoMedia: 15, imagens: 'automatico', voz: { modo: voz, quem: [{ id: 'narrador', nome: 'Narrador' }] }, marca: {}, criadoEm: agora() }, roteiro: roteiro(t), imagensJson: imagensDe(t, e.desenhoPadrao), aprovacao: { versaoRoteiro: 1, aprovado: true, em: agora() } }, arq: fotosDe(t), em: agora() }; };
/** Exemplos dos estilos com personagem, produto e profundidade. */
const historia = (id: string, n: NomeHistoria, tema: string, objetivo: string): V => { const h = HISTORIAS[n], base = projeto(id, { titulo: h.roteiro.titulo, cenas: [] }, tema, h.estilo, h.paleta, objetivo, h.opcoes ?? {}), r = roteiroDaHistoria(n), desenho = h.desenho ?? estiloDe(h.estilo).desenhoPadrao; base.json.pedido.desenho = desenho; if (h.combinacao) base.json.pedido.combinacao = h.combinacao; base.json.roteiro = r; base.json.pontos = pontosDaHistoria(n); base.arq = imagensDaHistoria(n);
  base.json.imagensJson = { versao: 1, itens: imagensDoRoteiro(RoteiroDoMotor.parse(r)).map((x) => ({ cena: x.id, arquivo: `imagens/${x.id}.png`, prompt: `${x.descricao}. ${pedidoDaImagem(desenho)}. Fundo transparente, sem texto e sem logo` })) }; return base; };
const soPedido = (v: V): V => ({ json: { pedido: v.json.pedido }, arq: {}, em: v.em });
const videos: Record<string, V> = {
  // o vídeo do percurso começa só com o pedido; as respostas de exemplo entram uma a uma
  juros: soPedido(projeto('juros', TEMAS.juros, 'Explicar em poucos segundos por que dinheiro parado perde valor, para quem nunca investiu', 'poster-editorial', 'girassol', 'ensinar', {}, 'sem')),
  autoria: projeto('autoria', TEMAS.autoria, 'Frase de impacto para quem adia o próprio projeto', 'poster-editorial', 'brasa', 'divulgar'),
  discos: projeto('discos', TEMAS.discos, 'Convite para a feira de discos de sábado', 'tipografia-animada', 'cobalto', 'divulgar'),
  primavera: projeto('primavera', TEMAS.primavera, 'Lançamento da coleção de primavera de uma loja de roupas', 'colagem-grafica', 'framboesa', 'vender'),
};
const novos: Record<string, V> = {
  caixa: historia('caixa', 'caixa', 'Uma rua em silêncio até chegar a caixa de som, para apresentar o produto', 'vender'),
  lanche: historia('lanche', 'lanche', 'Um homem com fome encontra o hambúrguer, para apresentar o lanche', 'vender'),
  hamburguer: historia('hamburguer', 'hamburguer', 'O que tem em cada camada de um bom hambúrguer', 'vender'),
  templo: historia('templo', 'templo', 'A história da porta fechada de um templo antigo', 'contar'),
  atraso: historia('atraso', 'atraso', 'Quem corre para o trabalho e descobre que é domingo', 'contar'),
  raposa: historia('raposa', 'raposa', 'Uma menina encontra uma raposa na floresta', 'contar'),
};
const juros0 = videos.juros; for (const k of Object.keys(videos)) if (k !== 'juros') { novos[k] = videos[k]; delete videos[k]; } delete videos.juros; Object.assign(videos, { juros: juros0 }, novos);
const montar = (v: V) => { v.json.video = montarReceita({ pedido: v.json.pedido, roteiro: v.json.roteiro, vozes: {}, imagens: Object.keys(v.arq), personagens: v.json.pontos }); }; Object.values(videos).forEach((v) => { if (v.json.roteiro) montar(v); });
(window as any).demoEtapa = (id: string) => ({ pedido: 'pedido', roteiro: 'roteiro', producao: 'imagens' } as Record<string, string>)[etapaDe(videos[id])] ?? 'estudio';
function etapaDe(v?: V) { return !v || v.json.video ? 'estudio' : !v.json.roteiro ? 'pedido' : v.json.aprovacao ? 'producao' : 'roteiro'; }
let avisar: (m: Mudou) => void = () => {}; const mudou = (id: string, c: string) => setTimeout(() => avisar({ video: id, caminho: c, rev: String(Date.now()) }), 50);
const dataUrl = (b: Blob) => new Promise<string>((ok) => { const f = new FileReader(); f.onload = () => ok(f.result as string); f.readAsDataURL(b); });
const so = (o: string) => async () => { throw new Error(`${o} funciona no aplicativo instalado, não nesta demonstração.`); };
const buscar = window.fetch.bind(window); // o motor lê imagem por fetch, que a página publicada não libera
window.fetch = async (r, o) => { const u = String(r); if (!u.startsWith('data:')) return u.startsWith('blob:') || o ? buscar(r, o) : new Response('', { status: 404 }); const i = u.indexOf(','), t = u.slice(5, i), b = /;base64/.test(t) ? Uint8Array.from(atob(u.slice(i + 1)), (c) => c.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(u.slice(i + 1))); return new Response(b, { headers: { 'content-type': t.split(';')[0] } }); };
// ---------- respostas de exemplo, no lugar do Claude ----------
const temaDoPedido = (p: any) => (p.id === 'juros' ? TEMAS.juros : p.estilo === 'colagem-grafica' ? TEMAS.primavera : p.desenho === 'texto-formas' ? TEMAS.discos : p.estilo === 'tipografia-animada' ? TEMAS.juros : TEMAS.autoria);
const espera = (ms: number) => new Promise((o) => setTimeout(o, ms)); let seq = 0, rodada = 0; const rodando = new Set<string>();
async function responder(texto: string) {
  const [cab, linha] = texto.split('\n'), acao = cab.split(' ')[1], id = linha.replace('Vídeo: ', '').trim(), v = videos[id];
  if (!v) return dizer('info', 'No aplicativo, o Claude analisa a referência e o estilo aparece na biblioteca.'); if (rodando.has(id)) return; rodando.add(id);
  const minha = rodada, vivo = () => videos[id] === v && minha === rodada, passo = (etapa: string, rotulo: string, x: object = {}) => { v.json.status = { seq: ++seq, etapa, rotulo, estado: 'em_andamento', em: agora(), ...x }; mudou(id, 'status.json'); };
  const p = v.json.pedido, t = temaDoPedido(p), n = t.cenas.length;
  try {
    if (acao === 'criar') {
      for (let i = 0; i < n; i++) { passo('roteiro', `Escrevendo a cena ${i + 1}`, { feito: i, total: n }); await espera(900); if (!vivo()) return; }
      v.json.roteiro = roteiro(t); passo('roteiro', 'Roteiro pronto para você aprovar', { estado: 'concluida' }); mudou(id, 'roteiro.json'); dizer('info', id === 'juros' ? 'Roteiro de exemplo pronto. Leia, marque mudanças ou aprove.' : 'Este roteiro é um exemplo fixo e não usa o tema que você escreveu. No aplicativo, o Claude escreve sobre ele.');
    } else if (acao === 'mudancas') {
      passo('roteiro', 'Lendo as suas mudanças'); await espera(1600); if (!vivo()) return; v.json.roteiro = { ...v.json.roteiro, revisao: v.json.roteiro.revisao + 1 }; passo('roteiro', 'Versão nova do roteiro', { estado: 'concluida' }); mudou(id, 'roteiro.json'); dizer('info', 'No exemplo, o roteiro volta com o mesmo texto. No aplicativo, o Claude reescreve o que você marcou.');
    } else if (acao === 'aprovado') {
      const itens = imagensDe(t, p.desenho).itens, fotos = fotosDe(t); v.json.imagensJson = { versao: 1, itens }; mudou(id, 'imagens.json');
      for (const [i, x] of itens.entries()) { passo('imagens', `Gerando a imagem da ${x.cena.replace('c', 'cena ')}`, { alvo: x.cena, feito: i, total: itens.length }); await espera(1300); if (!vivo()) return; v.arq[x.arquivo] = fotos[x.arquivo]; mudou(id, x.arquivo); }
      passo('montagem', 'Montando e revisando o vídeo'); await espera(2200); if (!vivo()) return; montar(v); passo('montagem', 'Vídeo montado', { estado: 'concluida' }); mudou(id, 'video.json'); dizer('sucesso', p.voz.modo === 'elevenlabs' ? 'Vídeo de exemplo montado, sem a voz. Clique em Abrir o vídeo para ajustar.' : 'Vídeo de exemplo montado. Clique em Abrir o vídeo para ajustar.');
    } else dizer('info', 'No aplicativo, o Claude faz estas mudanças e a versão nova aparece aqui. No exemplo, o vídeo continua igual.');
  } finally { rodando.delete(id); }
}
const dizer = (t: 'info' | 'sucesso', x: string) => import('../src/comum/pecas').then((m) => m.avisar(t, x));
Object.assign(api, {
  simular: responder, percorrer: () => { rodada++; rodando.delete('juros'); videos.juros = soPedido({ ...videos.juros, em: agora() }); Object.keys(localStorage).filter((k) => /juros/.test(k)).forEach((k) => localStorage.removeItem(k)); return 'juros'; },
  estado: async () => ({ versao: 'demonstração', pasta: 'Exemplo na página', chaveVoz: false }),
  videos: async () => Object.entries(videos).map(([id, v]) => ({ id, titulo: v.json.pedido.titulo, etapa: etapaDe(v), alteradoEm: v.em })),
  criar: async (p: any) => { const id = 'novo-' + Date.now().toString(36); videos[id] = { json: { pedido: { ...copia(p), id } }, arq: {}, em: agora() }; return { id }; },
  abrir: async (id: string) => { const v = videos[id]; if (!v) throw new Error('Este vídeo não está na demonstração.'); const l = (p: string) => Object.keys(v.arq).filter((a) => a.startsWith(p)); return { vozes: {}, ...copia(v.json), imagens: l('imagens/'), saidas: l('saida/'), fontes: l('fontes/') }; },
  renomear: async (id: string, t: string) => { videos[id].json.pedido.titulo = t; }, apagar: async (id: string) => { delete videos[id]; }, duplicar: async (id: string) => { const n = 'copia-' + Date.now().toString(36); videos[n] = copia(videos[id]); videos[n].json.pedido.titulo += ' (cópia)'; return { id: n }; },
  gravar: async (id: string, c: string, x: any) => { const v = videos[id]; v.em = agora(); if (x instanceof Blob) v.arq[c] = await dataUrl(x); else v.json[c === 'imagens.json' ? 'imagensJson' : c.replace('.json', '')] = copia(x); },
  url: (id: string, c: string) => videos[id]?.arq[c] ?? '', montar: async (id: string) => { montar(videos[id]); mudou(id, 'video.json'); },
  referencias: async () => [], estimarVoz: async () => ({ caracteres: 0, novas: [], reaproveitadas: [] }), contaVoz: async () => ({ configurada: false }),
  zip: so('Salvar em zip'), abrirZip: so('Abrir zip'), trocarPasta: so('Trocar de pasta'), enviarReferencia: so('Enviar referência'), chaveVoz: so('A chave de voz'), gerarVoz: so('Gerar voz'), gravacao: so('A gravação'), abrirPasta: so('Abrir a pasta'),
  ouvir: (m: (x: Mudou) => void, ligar: (b: boolean) => void) => { avisar = m; ligar(true); return () => {}; },
});
import('../src/principal');
