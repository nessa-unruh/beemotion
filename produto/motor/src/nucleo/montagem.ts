// Transforma roteiro aprovado em receita, com direção de arte por estilo. O Claude parte daqui e refina.
import { z } from 'zod';
import { AREA_SEGURA, cenaVazia, Combinacao, DetalheEsquema, LIMITES, MAXIMOS, OPCOES, Palavra, Receita, type Cena } from './receita';
import { contraste, FONTES } from './catalogo';
import { vestir } from './vestir'; import { baseDoDesenho, DESENHOS, estiloDe, idDoDesenho, idDoEstilo } from '../estilos';
import { agenda, agendaItem, linhaDoTempo } from './tempo';

const Cor = z.string().regex(/^#[0-9a-fA-F]{6}$/), Opc = <T extends readonly string[]>(o: T) => z.enum(o as unknown as [string, ...string[]]) as unknown as z.ZodType<T[number], T[number]>;
export const Pedido = z.object({
  versao: z.literal(1).default(1), id: z.string().default(''), titulo: z.string(), tema: z.string(), roteiroProprio: z.string().optional(), objetivo: z.enum(['vender', 'ensinar', 'divulgar', 'contar']).default('divulgar'),
  estilo: z.preprocess((v) => (typeof v === 'string' ? idDoEstilo(v) : v), Opc(OPCOES.estilo)), desenho: z.string().transform(idDoDesenho).refine((d) => d === 'texto-formas' || DESENHOS.some((x) => x.id === d), 'Desenho desconhecido'), opcoes: z.record(z.string(), z.string()).default({}), opcoesDesenho: z.record(z.string(), z.string()).default({}), estiloTexto: z.enum(['palavra', 'bloco', 'gigante', 'legenda']).optional(), paleta: z.object({ papel: Cor, tinta: Cor, destaque: Cor }), fontes: Opc(OPCOES.fontes), formato: z.literal('9:16').default('9:16'), duracaoMedia: z.number().min(5).max(180).default(30),
  imagens: z.enum(['automatico', 'manual']).default('manual'), voz: z.object({ modo: z.enum(['elevenlabs', 'gravacao', 'sem']), quem: z.array(z.object({ id: z.string(), nome: z.string(), voz: z.string().optional() })).default([]) }).default({ modo: 'sem', quem: [] }),
  marca: z.object({ arroba: z.string().optional(), chamada: z.string().optional() }).default({}), criadoEm: z.string().optional(),
  /** combinação pronta que a pessoa escolheu. Sem ela, o vídeo usa um estilo só. */ combinacao: Combinacao.nullable().optional(),
});
export type Pedido = z.infer<typeof Pedido>;
export const Roteiro = z.object({ versao: z.literal(1).default(1), revisao: z.number().int().default(1), titulo: z.string().default(''), cenas: z.array(z.object({
  id: z.string().regex(/^[a-z0-9-]{1,24}$/), fala: z.string().default(''), quem: z.string().default('narrador'), linha: z.string().max(MAXIMOS.linha).default(''), destaque: z.string().max(MAXIMOS.destaque).default(''), etiqueta: z.string().max(MAXIMOS.etiqueta).optional(),
  /** estilo só desta cena e recursos somados. Vazio: o estilo do vídeo. */ estilo: z.preprocess((v) => (typeof v === 'string' && v ? idDoEstilo(v) : null), Opc(OPCOES.estilo).nullable()).default(null), opcoes: z.record(z.string(), z.string()).default({}), junto: z.array(Opc(OPCOES.junto)).default([]),
  /** cenário de fundo desta cena, ou o id de outra cena para repetir o dela */ cenario: z.string().nullable().default(null), atores: z.array(z.object({ quem: z.string(), acao: Opc(OPCOES.acao).default('parado'), pose: z.string().default(''), depois: z.object({ em: z.number().min(0).max(20), pose: z.string().default(''), acao: Opc(OPCOES.acao).default('parado') }).optional() })).max(4).default([]), camada: z.string().default(''), /** só na combinação com produto */ contato: Opc(OPCOES.contato).default('auto'),
  imagem: z.string().nullable().default(null), movimento: z.string().default(''), duracaoPrevista: z.number().optional() })).min(1),
  /** personagens que voltam em várias cenas, com as poses */ personagens: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]{1,20}$/), nome: z.string().max(40), descricao: z.string().default(''), poses: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]{1,20}$/), descricao: z.string() })).max(8).default([]), folha: z.object({ colunas: z.number().int().min(1).max(8), linhas: z.number().int().min(1).max(8), porSegundo: z.number().min(2).max(24).default(8), descricao: z.string().default('') }).optional() })).max(8).default([]),
  /** partes do produto, de baixo para cima */ produto: z.object({ nome: z.string().max(40).default(''), /** descrição do produto fechado, para a imagem `produto` */ inteiro: z.string().default(''), detalhes: z.array(DetalheEsquema).max(6).default([]), efeito: Opc(OPCOES.particulas).default('nenhuma'), camadas: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]{1,20}$/), nome: z.string().max(28), descricao: z.string().default(''), beneficio: z.string().max(40).default(''), numero: z.string().max(14).default(''), preco: z.string().max(14).default(''), largura: z.number().min(0.2).max(1.4).default(1) })).max(8).default([]) }).optional() });
/** Nome do arquivo de cada imagem que o roteiro pede. O pedido de imagens, o painel e a montagem usam a mesma lista. */
export function imagensDoRoteiro(r: Roteiro): { id: string; cena: string | null; tipo: 'cena' | 'cenario' | 'personagem' | 'pose' | 'folha' | 'camada'; nome: string; descricao: string }[] {
  const ids = new Set(r.cenas.map((c) => c.id)); return [...r.personagens.flatMap((p) => [{ id: `ator-${p.id}`, cena: null, tipo: p.folha ? ('folha' as const) : ('personagem' as const), nome: p.nome, descricao: p.folha?.descricao || p.descricao }, ...p.poses.map((q) => ({ id: `ator-${p.id}-${q.id}`, cena: null, tipo: 'pose' as const, nome: `${p.nome}: ${q.id}`, descricao: q.descricao }))]), ...(r.produto?.inteiro ? [{ id: 'produto', cena: null, tipo: 'camada' as const, nome: r.produto.nome || 'Produto', descricao: r.produto.inteiro }] : []), ...(r.produto?.camadas ?? []).map((c) => ({ id: `produto-${c.id}`, cena: null, tipo: 'camada' as const, nome: c.nome, descricao: c.descricao || c.nome })),
    ...r.cenas.flatMap((c) => [...(c.imagem ? [{ id: c.id, cena: c.id, tipo: 'cena' as const, nome: `Cena ${c.id}`, descricao: c.imagem }] : []), ...(c.cenario && !ids.has(c.cenario) ? [{ id: `${c.id}-fundo`, cena: c.id, tipo: 'cenario' as const, nome: 'Cenário', descricao: c.cenario }] : [])])];
}
export type Roteiro = z.infer<typeof Roteiro>;
export const VozDaCena = z.object({ arquivo: z.string(), duracao: z.number().positive(), texto: z.string().default(''), exato: z.boolean().default(false), palavras: z.array(Palavra).default([]) });
export type VozDaCena = z.infer<typeof VozDaCena>;

const conta = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
/** Leitura: 0,3 s por palavra mais 0,5 s com o texto parado (seção 13). */
export const tempoDeLeitura = (linha: string, destaque: string) => 0.3 * (conta(linha) + conta(destaque)) + 0.5;
/** Fala em português: perto de 14 caracteres por segundo. Estimativa, trocada pelo tempo real quando o áudio existe. */
export const tempoDeFala = (fala: string) => (fala.trim() ? fala.trim().length / 14 + 0.25 : 0);

const PEDIDO_BASE = { titulo: 'Prévia', tema: '', estilo: 'poster-editorial', desenho: 'foto-grao', fontes: Object.keys(FONTES)[0], paleta: { papel: '#ece6d8', tinta: '#14110f', destaque: '#e8431f' }, voz: { modo: 'elevenlabs' } };
/** Tempo previsto do vídeo. Usa a mesma conta da montagem: com o pedido, o valor aprovado é o que `montarReceita` entrega antes do áudio. */
export function preverRoteiro(entrada: unknown, pedido?: unknown) {
  if ((entrada as any)?.motor === 'cenas') { const l = (entrada as any).cenas as { id: string; fala?: string; duracaoPrevista: number }[]; return { segundos: +l.reduce((s, c) => s + c.duracaoPrevista, 0).toFixed(2), cenas: l.length, imagens: 0, caracteres: l.reduce((s, c) => s + (c.fala ?? '').length, 0), porCena: Object.fromEntries(l.map((c) => [c.id, c.duracaoPrevista])) as Record<string, number> }; }
  const r = Roteiro.parse(entrada), p = Pedido.safeParse(pedido), rec = montarReceita({ pedido: p.success ? p.data : PEDIDO_BASE, roteiro: r });
  return { segundos: +linhaDoTempo(rec).total.toFixed(2), cenas: r.cenas.length, imagens: imagensDoRoteiro(r).length, caracteres: r.cenas.reduce((s, c) => s + c.fala.length, 0), porCena: Object.fromEntries(rec.cenas.map((c) => [c.id, c.duracao])) as Record<string, number> };
}

export function montarReceita(e: { pedido: unknown; roteiro: unknown; vozes?: Record<string, unknown>; imagens?: string[]; /** pontos de junta, olhos e boca de cada personagem, em pontos.json */ personagens?: Record<string, unknown> }): Receita {
  const p = Pedido.parse(e.pedido), rot = Roteiro.parse(e.roteiro), comb = p.combinacao ?? null, doComeco = rot.cenas.find((c) => c.cenario)?.id, est = estiloDe(p.estilo), ult = rot.cenas.length - 1, desenho = p.desenho === 'texto-formas' && !est.desenhosRecomendados.includes('texto-formas') ? est.desenhoPadrao : p.desenho;
  const semente = [...(p.id || p.titulo)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 8, bpm = 120, bt = 60 / bpm;
  const achar = (id: string) => (e.imagens ?? []).find((a) => a.replace(/^imagens\//, '').replace(/\.\w+$/, '') === id);
  const cenarioDe = (id: string): string | null => { const c = rot.cenas.find((x) => x.id === id); return !c?.cenario ? null : c.cenario !== id && rot.cenas.some((x) => x.id === c.cenario) ? cenarioDe(c.cenario) : achar(`${id}-fundo`) ?? `imagens/${id}-fundo.png`; }, img = (id: string) => achar(id) ?? `imagens/${id}.png`;
  const elenco = rot.personagens.map((q) => { const x = (e.personagens?.[q.id] ?? {}) as Record<string, any>; return { ...x, id: q.id, nome: q.nome, arquivo: img(`ator-${q.id}`), ...(q.folha ? { quadros: { colunas: q.folha.colunas, linhas: q.folha.linhas, porSegundo: q.folha.porSegundo } } : {}), poses: q.poses.map((z) => ({ ...(x.poses?.[z.id] ?? {}), id: z.id, arquivo: img(`ator-${q.id}-${z.id}`) })) }; });
  const produto = { nome: rot.produto?.nome ?? '', inteiro: rot.produto?.inteiro ? img('produto') : null, detalhes: rot.produto?.detalhes ?? [], efeito: rot.produto?.efeito ?? 'nenhuma', camadas: (rot.produto?.camadas ?? []).map(({ descricao: _, ...c }) => ({ ...c, arquivo: img(`produto-${c.id}`) })) };
  // conteúdo primeiro; o estilo veste depois, com a mesma conta que as edições usam
  const base = Receita.parse({ versao: 2, titulo: rot.titulo || p.titulo, semente, formato: { tipo: '9:16', largura: 1080, altura: 1920, fps: 30 }, estilo: { animacao: est.id, grao: 0.4, combinacao: comb, desenho, base: baseDoDesenho(desenho), ponto: p.opcoesDesenho.ponto ?? 'medio' }, paleta: { ...p.paleta, extras: [] }, fontes: p.fontes, personagens: elenco, produto, audio: { musica: est.trilha, bpm, trilha: 0.9, efeitos: 0.6, voz: 1 },
    cenas: rot.cenas.map((c, i) => { const arq = achar(c.id) ?? (c.imagem ? `imagens/${c.id}.png` : null), voz = e.vozes?.[c.id] ? VozDaCena.parse(e.vozes[c.id]) : null;
      return cenaVazia(c.id, { opcoes: c.opcoes, junto: c.junto.filter((j) => j !== 'personagem' && j !== 'produto'), contato: c.contato, cenario: cenarioDe(c.id) ?? (comb && doComeco ? cenarioDe(doComeco) : null), camada: c.camada, atores: c.atores.map((a) => ({ id: a.quem, acao: a.acao, pose: a.pose, ...(a.depois ? { depois: a.depois } : {}) })), etiqueta: (i === ult && ult > 0 && p.marca.arroba ? p.marca.arroba : c.etiqueta ?? '').slice(0, MAXIMOS.etiqueta), texto: { linha: c.linha, destaque: c.destaque, x: 60, y: 374, tamanho: 1, alturaMax: 480 } as Cena['texto'], imagem: arq ? ({ arquivo: arq, x: 540, y: 1290, escala: 0.94, rotacao: 0, tratamento: 'original', ponto: 12, contorno: 0, fundoVerde: 0.6 } as NonNullable<Cena['imagem']>) : null, fala: c.fala, quem: c.quem, voz: voz ? { arquivo: voz.arquivo, duracao: voz.duracao, inicio: 0.1, palavras: voz.palavras } : null }); }) });
  vestir(base, est.id, desenho, p.opcoes); if (p.estiloTexto && p.estiloTexto !== 'palavra') for (const c of base.cenas) c.texto.modo = p.estiloTexto;
  const cenas = base.cenas; for (const c of cenas) if (c.voz && c.transicao.tipo !== 'corte') c.voz.inicio = +(c.transicao.duracao * 0.55).toFixed(2);
  // duração: manda a voz, medida ou estimada pela fala; em vídeo sem narração, leitura esticada até perto da duração pedida, em batidas inteiras
  const algumaVoz = cenas.some((c) => c.voz), comVoz = algumaVoz || p.voz.modo !== 'sem';
  const minimo = (c: Cena) => { const a = agenda({ ...c, voz: null }), fimTexto = (a.tDestaques[0] ?? a.tPalavras[0] ?? 0) + tempoDeLeitura(c.texto.linha, c.texto.destaque); const etiquetas = c.contato === 'abre' ? 1.95 + 0.42 * produto.camadas.length : c.contato === 'detalhe' ? 1.6 + 0.6 * Math.min(3, produto.detalhes.length) : 0; return Math.max(1.5, fimTexto, etiquetas, c.voz ? c.voz.inicio + c.voz.duracao + 0.3 : 0, !c.voz && c.fala && comVoz ? (c.transicao.tipo === 'corte' ? 0.1 : c.transicao.duracao * 0.55) + tempoDeFala(c.fala) + 0.3 : 0); };
  const min = cenas.map(minimo), soma = min.reduce((a, b) => a + b, 0), k = comVoz ? 1 : Math.min(1.8, Math.max(1, p.duracaoMedia / soma)), passo = comVoz ? 0.1 : bt;
  cenas.forEach((c, i) => { c.duracao = +Math.min(LIMITES.duracao[1], Math.max(LIMITES.duracao[0], Math.ceil((min[i] * k) / passo - 0.35) * passo)).toFixed(2); if (c.duracao < min[i]) c.duracao = +(c.duracao + passo).toFixed(2); });
  if (ult > 0 && cenas[ult].duracao < 2.5) cenas[ult].duracao = 2.5;
  vestir(base, est.id, desenho, p.opcoes); if (p.estiloTexto && p.estiloTexto !== 'palavra') for (const c of base.cenas) c.texto.modo = p.estiloTexto; // de novo, agora com o tempo real de cada cena e da fala
  base.audio.trilha = comVoz ? 0.8 : 0.95; base.audio.efeitos = comVoz ? 0.5 : 0.7;
  return Receita.parse(base);
}

export type Aviso = { grave: boolean; cena?: string; problema: string };
export function validarReceita(entrada: unknown): Aviso[] {
  const t = Receita.safeParse(entrada); if (!t.success) return t.error.issues.map((e) => ({ grave: true, problema: `${e.path.join('.')}: ${e.message}` }));
  const r = t.data, av: Aviso[] = [], num = (v: number) => v.toFixed(1).replace('.', ',');
  if (contraste(r.paleta.papel, r.paleta.tinta) < 4.5) av.push({ grave: false, problema: `Contraste baixo entre papel e tinta: ${num(contraste(r.paleta.papel, r.paleta.tinta))}:1. O mínimo indicado é 4,5:1.` });
  r.cenas.forEach((c) => {
    const a = agenda({ ...c, voz: null }), falta = tempoDeLeitura(c.texto.linha, c.texto.destaque) - (c.duracao - (a.tDestaques[0] ?? a.tPalavras[0] ?? 0));
    if ((c.texto.linha || c.texto.destaque) && falta > 0.1) av.push({ grave: false, cena: c.id, problema: `Tempo curto para ler: faltam cerca de ${num(falta)} s.` });
    if (c.voz && c.voz.inicio + c.voz.duracao > c.duracao + 0.05) av.push({ grave: true, cena: c.id, problema: `A fala não cabe: passa ${num(c.voz.inicio + c.voz.duracao - c.duracao)} s do fim da cena.` });
    if (c.fala && !c.voz && r.cenas.some((x) => x.voz)) av.push({ grave: false, cena: c.id, problema: 'Esta cena tem fala, mas ainda não tem áudio.' });
    if (!c.imagem && !c.texto.linha && !c.texto.destaque && !c.itens.some((i) => !i.oculto)) av.push({ grave: true, cena: c.id, problema: 'Cena vazia: sem texto e sem imagem.' });
    for (const i of c.itens) if (i.tipo === 'texto' && !i.oculto && i.texto && i.modo !== 'legenda') { const g = agendaItem(c, i), f = 0.3 * conta(i.texto) + 0.5 - (g.fim - g.t0); if (f > 0.1) av.push({ grave: false, cena: c.id, problema: `Tempo curto para ler "${i.texto.slice(0, 24)}": faltam cerca de ${num(f)} s.` }); }
    if (c.texto.y < AREA_SEGURA.topo) av.push({ grave: false, cena: c.id, problema: 'O texto sai da área segura do topo.' });
  });
  const tipos = new Set(r.cenas.slice(1).map((c) => c.transicao.tipo)); if (tipos.size > 5) av.push({ grave: false, problema: `São ${tipos.size} tipos de transição. O indicado é de 3 a 5.` });
  if (linhaDoTempo(r).total > 180) av.push({ grave: false, problema: 'O vídeo passa de 3 minutos.' });
  return av;
}
/** Direção do vídeo: gancho no começo e movimento que não se repete. É aviso para quem monta, não impede exportar. */
export function conferirDirecao(entrada: unknown): Aviso[] {
  const r = Receita.parse(entrada), av: Aviso[] = [], [a] = r.cenas, vivas = r.cenas.map((c, i) => ({ c, n: i + 1, entrada: c.movimento.entrada, camera: c.camera.tipo, corte: c.transicao.tipo, quadro: [c.imagem && !c.partes.imagem.oculto ? [c.imagem.x, c.imagem.y, c.imagem.escala * 100].map((v) => Math.round(v / 40)) : 0, ...c.itens.filter((x) => x.tipo === 'imagem' && !x.oculto && !x.cobrir).slice(0, 3).map((x) => [x.x, x.y, x.escala * 100].map((v) => Math.round(v / 40)))].join(), acao: c.itens.find((x) => x.personagem)?.acao ?? '' }));
  const cedo = a.itens.some((x) => !x.oculto && (x.inicio ?? 0) < 0.8 && (x.entrada.tipo !== 'nenhuma' || x.caminho.tipo !== 'nenhum' || !['nenhuma', 'parado'].includes(x.acao))); if (!cedo && a.movimento.entrada === 'nenhuma' && a.camera.tipo === 'nenhuma') av.push({ grave: false, cena: a.id, problema: 'Gancho: nada se move no primeiro segundo.' });
  if (r.cenas.some((c) => c.voz || c.fala) && !a.fala && !a.voz) av.push({ grave: false, cena: a.id, problema: 'Gancho: o vídeo tem narração, mas a primeira cena está sem fala.' }); if (a.voz && a.voz.inicio > 0.4) av.push({ grave: false, cena: a.id, problema: `Gancho: a fala só começa em ${a.voz.inicio.toFixed(1).replace('.', ',')} s.` });
  if (!a.sonsAuto && !a.efeito.replace('nenhum', '') && !a.sons.length) av.push({ grave: false, cena: a.id, problema: 'Gancho: a primeira cena está sem som de entrada.' }); if (a.duracao > 4.5) av.push({ grave: false, cena: a.id, problema: 'Gancho: a primeira cena passa de 4,5 s. Corte antes.' });
  for (const [k, nome] of [['entrada', 'entrada do texto'], ['camera', 'movimento de câmera'], ['corte', 'transição'], ['acao', 'ação do personagem']] as const) for (let i = 2; i < vivas.length; i++) if (vivas[i][k] && vivas[i][k] !== 'nenhuma' && !(k === 'corte' && vivas[i][k] === 'corte') && vivas[i][k] === vivas[i - 1][k] && vivas[i][k] === vivas[i - 2][k]) { av.push({ grave: false, cena: vivas[i].c.id, problema: `Repetição: a mesma ${nome.replace('movimento de câmera', 'câmera')} nas cenas ${i - 1}, ${i} e ${i + 1}.` }); break; }
  const vistas = new Map<string, number>(); for (const v of vivas) { const s = [v.entrada, v.camera, v.quadro, v.acao, v.c.texto.modo, v.c.fundo, Math.round(v.c.texto.y / 60)].join('|'), antes = vistas.get(s); if (antes) av.push({ grave: false, cena: v.c.id, problema: `Repetição: a cena ${v.n} tem o mesmo movimento e a mesma composição da cena ${antes}.` }); else vistas.set(s, v.n); }
  return av;
}
export { FONTES };
