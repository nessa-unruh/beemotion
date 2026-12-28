// Vídeo de cenas programadas (versao 3): o desenho mora em cenas.js e o que a pessoa edita mora em video.json.
import { z } from 'zod';
import { FONTES } from './catalogo'; import { FORMATOS, medidasDe, OPCOES, Palavra } from './receita';
const cor = z.string().regex(/^#[0-9a-f]{6}$/i, 'use cor no formato #rrggbb'), id = z.string().regex(/^[a-z][a-z0-9-]{0,30}$/, 'use letras minúsculas, números e hífen');
const arquivo = z.string().min(1).refine((s) => !/^([/\\]|[a-z]+:)/i.test(s) && !s.split(/[/\\]/).includes('..'), 'O caminho precisa ficar dentro da pasta do vídeo'), vol = z.number().min(0).max(2), seg = z.number().min(0).max(60);
export const SONS_PRONTOS = OPCOES.som as unknown as readonly string[];
export const TRILHAS_PRONTAS = [...(OPCOES.trilha as unknown as string[]), 'sem'];
const unicos = (l: { id: string }[]) => new Set(l.map((x) => x.id)).size === l.length;
export const TextoDeCena = z.object({ id, texto: z.string().max(200), em: seg.default(0), /** vazio: fica até o fim da cena */ ate: seg.nullable().default(null), /** vazio: a cor escolhida no desenho. Nome da paleta ou #rrggbb */ cor: z.string().max(24).nullable().default(null), tamanho: z.number().min(0.4).max(2).default(1), /** cada palavra entra quando a voz a diz */ comVoz: z.boolean().default(false) });
export const SomDeCena = z.object({ id, tipo: z.enum(SONS_PRONTOS as [string]).nullable().default(null), arquivo: arquivo.nullable().default(null), /** o que se ouve, para a pessoa reconhecer */ nome: z.string().max(60).default(''), em: seg, volume: vol.default(1), /** corta o som neste segundo da cena */ ate: seg.nullable().default(null) }).refine((s) => !!s.tipo !== !!s.arquivo, 'informe tipo ou arquivo, só um');
export const CenaProgramada = z.object({
  id, nome: z.string().max(60).default(''), duracao: z.number().min(0.2).max(60), fala: z.string().max(1200).default(''), quem: z.string().default('narrador'),
  voz: z.object({ arquivo, duracao: z.number().positive(), inicio: z.number().min(0).max(5), palavras: z.array(Palavra) }).nullable().default(null),
  /** volume da trilha nesta cena: 0 corta, e o contraste é o que faz o silêncio */ trilha: vol.default(1),
  textos: z.array(TextoDeCena).max(20).default([]).refine(unicos, 'há textos com o mesmo id'), sons: z.array(SomDeCena).max(60).default([]).refine(unicos, 'há sons com o mesmo id'),
  /** trechos rápidos com desfoque de movimento: [de, até, amostras] em segundos da cena */ desfoque: z.array(z.tuple([seg, seg, z.number().int().min(2).max(32)])).max(20).default([]),
});
export const VideoCenas = z.object({
  versao: z.literal(3), motor: z.literal('cenas'), titulo: z.string(), semente: z.number().int().default(1),
  formato: z.object({ tipo: z.enum(FORMATOS.map((f) => f.id) as ['9:16', '4:5', '1:1', '16:9']), largura: z.number().int(), altura: z.number().int(), fps: z.number().int().min(24).max(60) }).refine((f) => medidasDe(f.tipo).largura === f.largura && medidasDe(f.tipo).altura === f.altura, 'largura e altura não são as do formato').default({ tipo: '9:16', largura: 1080, altura: 1920, fps: 30 }),
  cores: z.object({ papel: cor, tinta: cor, destaque: cor }).catchall(cor), fontes: z.enum(Object.keys(FONTES) as [string]), fontesProprias: z.object({ titulo: arquivo.nullable().default(null), texto: arquivo.nullable().default(null) }).prefault({}),
  audio: z.object({ musica: z.enum(TRILHAS_PRONTAS as [string]).default('sem'), arquivo: arquivo.nullable().default(null), arquivoInicio: z.number().min(0).max(600).default(0), bpm: z.number().min(60).max(180).default(100), trilha: vol.default(0.5), efeitos: vol.default(0.8), voz: vol.default(1) }).prefault({}),
  cenas: z.array(CenaProgramada).min(1).max(120).refine(unicos, 'há cenas com o mesmo id'),
});
export type VideoCenas = z.infer<typeof VideoCenas>; export type CenaProgramada = z.infer<typeof CenaProgramada>; export type TextoDeCena = z.infer<typeof TextoDeCena>; export type SomDeCena = z.infer<typeof SomDeCena>;
export const ehCenas = (v: any): v is VideoCenas => v?.versao === 3 && v?.motor === 'cenas';
export function tempoCenas(v: VideoCenas) { let t = 0; const itens = v.cenas.map((cena) => { const inicio = Math.round(t * v.formato.fps) / v.formato.fps; t += cena.duracao; return { cena, inicio, fim: Math.round(t * v.formato.fps) / v.formato.fps }; }); const total = itens.at(-1)!.fim; return { itens, total, quadros: Math.round(total * v.formato.fps) }; }
const achar = (o: any, k: string) => (Array.isArray(o) ? o.find((c) => c.id === k) : o?.[k]);
export const lerCena = (v: VideoCenas, caminho: string): any => caminho.split('.').reduce(achar, v as any);
/** O que a pessoa pode mudar no editor. O resto é desenho, e desenho se pede ao Claude. */
const EDITAVEL = /^(cores\.\w+|fontes|fontesProprias\.(titulo|texto)|audio\.\w+|formato\.fps|cenas\.[^.]+\.(duracao|trilha|voz(\.inicio)?|textos\.[^.]+\.(texto|em|ate|cor|tamanho|comVoz)|sons(\.[^.]+\.(em|volume|tipo|arquivo|ate))?))$/;
/** Aplica as edições sem alterar o original. Valor que não serve é ignorado e o vídeo continua. */
export function ajustarCenas(base: VideoCenas, ajustes?: { valores?: Record<string, unknown> } | null): VideoCenas {
  const l = VideoCenas.safeParse(base); let r = structuredClone(l.success ? l.data : base);
  for (const [c, valor] of Object.entries(ajustes?.valores ?? {}).sort(([a], [b]) => a.split('.').length - b.split('.').length)) { if (!EDITAVEL.test(c)) continue; const n = structuredClone(r), p = c.split('.'), fim = p.pop()!, alvo = p.reduce(achar, n as any); if (!alvo || !Object.hasOwn(alvo, fim)) continue; alvo[fim] = valor; const t = VideoCenas.safeParse(n); if (t.success) r = t.data; }
  return r;
}
export const arquivosDeCenas = (v: VideoCenas) => [...new Set([v.audio.arquivo, v.fontesProprias.titulo, v.fontesProprias.texto, ...v.cenas.flatMap((c) => [c.voz?.arquivo, ...c.sons.map((s) => s.arquivo)])].filter((x): x is string => !!x))];
/** Avisos sobre tempo de leitura, texto fora da cena e código que não usa o que está escrito. */
export function conferirCenas(v: VideoCenas, codigo?: string | null) {
  const l: { cena?: string; problema: string; grave: boolean }[] = [], por = (cena: string | undefined, problema: string, grave = false) => l.push({ cena, problema, grave });
  for (const c of v.cenas) {
    for (const t of c.textos) { const fim = Math.min(t.ate ?? c.duracao, c.duracao), n = t.texto.trim().split(/\s+/).filter(Boolean).length; if (t.em >= c.duracao) por(c.id, `o texto ${t.id} começa depois do fim da cena`, true); else if (n && fim - t.em < 0.2 * n + 0.3) por(c.id, `o texto ${t.id} fica ${(fim - t.em).toFixed(1)} s na tela, pouco para ${n} palavras`); }
    if (c.voz && c.voz.inicio + c.voz.duracao > c.duracao + 0.35) por(c.id, 'a fala passa do fim da cena', true);
    for (const s of c.sons) if (s.em > c.duracao) por(c.id, `o som ${s.id} começa depois do fim da cena`);
  }
  if (codigo === null) por(undefined, 'falta cenas.js, o arquivo com o desenho das cenas', true);
  if (codigo) {
    const usa = (q: string) => codigo.includes(`'${q}'`) || codigo.includes(`"${q}"`) || codigo.includes('`' + q + '`');
    for (const c of v.cenas) { if (!new RegExp(`\\bcena\\(\\s*['"\`]${c.id}['"\`]`).test(codigo)) por(c.id, 'não há cena(' + JSON.stringify(c.id) + ', …) em cenas.js', true); for (const t of c.textos) if (!usa(t.id)) por(c.id, `o texto ${t.id} não é desenhado em cenas.js`, true); }
    if (/\bMath\.random\b|\bDate\b|\bperformance\b/.test(codigo)) por(undefined, 'cenas.js usa sorteio ou relógio. Use sorte(n) e lt: o mesmo instante precisa dar a mesma imagem', true);
    const m = codigo.match(/(?:setTimeout|setInterval|requestAnimationFrame|fetch|importScripts|XMLHttpRequest|WebSocket)\b/); if (m) por(undefined, `cenas.js usa ${m[0]}, que não existe no palco`, true);
  }
  const d = v.cenas.map((c) => c.duracao); if (v.cenas.length > 3 && Math.max(...d) - Math.min(...d) < 0.6) por(undefined, 'todas as cenas têm quase a mesma duração. Alterne planos longos e curtos');
  if (!v.cenas.some((c) => c.sons.length)) por(undefined, 'nenhuma cena tem som. Ponha um som no exato momento de cada ação');
  return l;
}
/** Ponto de partida depois do roteiro aprovado: tempos, falas e textos prontos; o desenho é do Claude. */
export function esqueletoCenas({ pedido, roteiro, vozes }: { pedido: any; roteiro: any; vozes: Record<string, any> }) {
  const semVoz = pedido?.voz?.modo === 'sem', cs = (pedido?.paletaLivre && roteiro.cores) || (pedido?.cores ?? pedido?.paleta ?? {}), letras = (pedido?.fontesLivres && roteiro.fontes) || pedido?.fontes, hex = (x: any, p: string) => (/^#[0-9a-f]{6}$/i.test(x ?? '') ? x : p);
  const cenas = roteiro.cenas.map((c: any) => { const v = semVoz ? null : vozes?.[c.id], voz = v && v.texto === c.fala.trim() ? { arquivo: v.arquivo, duracao: v.duracao, inicio: 0.1, palavras: v.palavras ?? [] } : null, frase = [c.linha, c.destaque].filter(Boolean).join(' ').trim(), duracao = +Math.max(c.duracaoPrevista ?? 2.5, voz ? voz.duracao + 0.4 : 0).toFixed(2); return { id: c.id, nome: (c.movimento ?? '').slice(0, 60), duracao, fala: c.fala ?? '', quem: c.quem ?? 'narrador', voz, textos: [...(frase ? [{ id: `${c.id}-frase`, texto: frase, em: 0.15, comVoz: !!voz }] : []), ...(c.etiqueta ? [{ id: `${c.id}-etiqueta`, texto: c.etiqueta, em: 0.3 }] : [])] }; });
  const m = medidasDe(pedido?.formato), video = VideoCenas.parse({ versao: 3, motor: 'cenas', formato: { tipo: m.id, largura: m.largura, altura: m.altura, fps: 30 }, titulo: roteiro.titulo, semente: [...String(roteiro.titulo)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 99991, 7), cores: { papel: hex(cs.papel, '#fff6e8'), tinta: hex(cs.tinta, '#1b1b22'), destaque: hex(cs.destaque, '#ffc52e'), ...Object.fromEntries(Object.entries(cs).filter(([k, x]) => /^\w+$/.test(k) && !['papel', 'tinta', 'destaque'].includes(k) && /^#[0-9a-f]{6}$/i.test(String(x)))) }, fontes: Object.keys(FONTES).includes(letras) ? letras : 'bricolage-grotesque+dm-mono', cenas });
  const codigo = `// Desenho das cenas. Leia .claude/skills/estudio/cenas.md antes de escrever.\n// Quadro = função do tempo: use lt (segundos desde o começo da cena), t (do vídeo) e DUR (duração da cena).\n\n` + video.cenas.map((c) => `// ${c.nome || c.id} · ${c.duracao} s\ncena('${c.id}', () => {\n${c.textos.map((x) => `  texto('${x.id}');`).join('\n')}\n});\n`).join('\n');
  return { video, codigo };
}
