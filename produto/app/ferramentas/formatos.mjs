// Conferência dos arquivos da pasta do vídeo, conforme produto/CONTRATOS.md, com mensagens para o Claude corrigir.
import { z } from 'zod';
import { decisaoDoRoteiro } from '../servidor/pasta.mjs';
import { LIMITE_DE_RODADAS } from '../servidor/laudo.mjs';
const t = (max) => z.string().max(max), id = z.string().regex(/^[a-z][a-z0-9-]{0,30}$/, 'use c1, c2, c3…');
const nome = z.string().regex(/^[a-z][a-z0-9-]{0,60}$/, 'use o nome que o conferir mostra em faltam.imagens');
const hex = z.string().regex(/^#[0-9a-f]{6}$/i, 'use cor no formato #rrggbb');
const roteiro = z.object({ versao: z.literal(1), motor: z.literal('cenas').optional(), virada: z.string().optional(), cores: z.object({ papel: hex, tinta: hex, destaque: hex }).catchall(hex).optional(), fontes: z.string().optional(), elenco: z.array(z.object({ id, nome: t(30).min(1), voz: t(60).optional(), vozNome: t(80).optional(), porque: t(160).optional() })).max(8).optional(), revisao: z.number().int().min(1), titulo: t(120).min(1), cenas: z.array(z.object({ id, fala: t(1200), quem: z.string(), linha: t(48), destaque: t(36), etiqueta: t(34).optional(), imagem: z.string().nullable().optional(), movimento: t(200), duracaoPrevista: z.number().min(0.4).max(20) })).min(1).max(120) });
const imagens = z.object({ versao: z.literal(1), itens: z.array(z.object({ cena: nome, arquivo: z.string().regex(/^imagens\/[a-z0-9][\w-]*\.(png|jpe?g|webp)$/i), prompt: z.string().min(20), refazer: z.boolean().optional() })) });
const revisao = z.object({ rodada: z.union([z.literal(1), z.literal(2)]), itens: z.array(z.object({ cena: id, t: z.number(), problema: z.string(), correcao: z.string(), situacao: z.enum(['corrigido', 'pendente']) })) });

/** Amostra: a cena mais difícil, feita e avaliada antes do vídeo inteiro. Personagem, cenário e objeto são imagem do ChatGPT; código, só em vídeo de texto e formas ou quando a pessoa pediu sem imagens. */
export const ITENS_DA_AMOSTRA = ['desenho', 'enquadramento', 'articulacao', 'passo', 'contato', 'silhueta', 'rosto', 'acabamento'];
const nota = z.object({ situacao: z.enum(['passou', 'reprovou', 'nao-se-aplica']), visto: t(500).min(20, 'descreva o que os quadros mostram, com o tempo') }), notas = z.object(Object.fromEntries(ITENS_DA_AMOSTRA.map((k) => [k, nota]))), trechos = z.array(z.object({ de: z.number().min(0), ate: z.number().positive() })).min(1);
const amostra = z.object({ versao: z.literal(1), tentativas: z.array(z.object({ caminho: z.enum(['codigo', 'imagem', 'misto']), semImagens: t(300).min(10).optional(), trechos, itens: notas })).min(1), final: z.object({ trechos, itens: notas }).optional() });
function conferirAmostra(d, pronto, pedido) {
  if (!d) return { e: ['falta a amostra: faça só a cena mais difícil, avalie em quadros seguidos, compare com a referência do estilo e grave amostra.json, conforme amostra.md.'], a: [] };
  const r = amostra.safeParse(d); if (!r.success) return { e: r.error.issues.slice(0, 12).map((i) => `amostra.json, ${i.path.join('.') || 'raiz'}: ${i.message}`), a: [] };
  const e = [], a = [], ruins = (x) => ITENS_DA_AMOSTRA.filter((k) => x.itens[k].situacao === 'reprovou'), T = r.data.tentativas, u = T.at(-1), m = ruins(u), curto = (x) => x.trechos.reduce((q, z) => q + z.ate - z.de, 0) < 1;
  if (u.caminho === 'codigo' && !u.semImagens && pedido && pedido.desenho !== 'texto-formas') e.push('a amostra foi desenhada por código. Personagem, cenário e objeto são imagem do ChatGPT, em todos os estilos: gere as imagens e refaça, conforme amostra.md.');
  if (u.itens.desenho.situacao === 'nao-se-aplica') e.push('amostra.json: desenho sempre se aplica. Compare com a referência do estilo e com modelos/silencio e diga o que viu.');
  if (curto(u)) e.push('amostra.json: avalie pelo menos 1 segundo de quadros seguidos.');
  if (m.length) { let n = 0; for (let i = T.length - 1; i >= 0 && T[i].caminho === u.caminho; i--) n++; e.push(`amostra reprovada em ${m.join(', ')}. ${n < 3 ? `Corrija e avalie de novo: tentativa ${n} de 3 neste caminho.` : u.caminho === 'codigo' ? 'Três tentativas neste caminho. Passe para imagens ou mude a encenação.' : 'Três tentativas. Mude a encenação e conte à pessoa.'} Não monte o vídeo inteiro.`); }
  
  if (r.data.final) { const q = ruins(r.data.final); if (q.length) e.push(`o vídeo pronto foi reprovado em ${q.join(', ')}. Corrija antes de entregar.`); if (curto(r.data.final)) e.push('amostra.json, final: avalie pelo menos 1 segundo de quadros seguidos.'); }
  return { e, a };
}

/** Parecer do agente revisor sobre o vídeo inteiro. */
export const ITENS_DO_PARECER = ['desenho', 'maos', 'membros', 'trocas', 'passo', 'contato', 'rosto', 'texto', 'luz', 'enquadramento', 'estilo', 'historia'];
const TIPOS = ['mao', 'membro', 'anatomia', 'troca', 'passo', 'contato', 'atravessa', 'rosto', 'texto', 'recorte', 'luz', 'repeticao', 'estilo', 'vazio', 'historia', 'outro'];
const defeito = z.object({ cena: id, t: z.number().min(0), dura: z.number().min(0).max(300).optional(), tipo: z.enum(TIPOS), gravidade: z.enum(['reprova', 'detalhe']), visto: t(500).min(20, 'diga o que o quadro mostra'), conserto: z.enum(['imagem', 'cena', 'texto', 'encenacao']), como: t(500).min(10), arquivo: t(120).optional() });
const Parecer = z.object({ versao: z.literal(1), folhas: z.record(z.string(), t(600).min(20, 'diga o que você viu nesta folha')), itens: z.object(Object.fromEntries(ITENS_DO_PARECER.map((k) => [k, nota]))), defeitos: z.array(defeito).max(20) });
export function conferirParecer(d, rodada) {
  const r = Parecer.safeParse(d); if (!r.success) return r.error.issues.slice(0, 12).map((i) => `parecer.json, ${i.path.join('.') || 'raiz'}: ${i.message}`);
  const e = [], { folhas, itens, defeitos } = r.data, faltam = rodada.folhas.filter((f) => !folhas[f.arquivo]).map((f) => f.arquivo), cenas = new Set(rodada.cenas.map((c) => c.id)); if (faltam.length) e.push(`parecer.json: faltou olhar ${faltam.join(', ')}.`);
  for (const q of defeitos) if (!cenas.has(q.cena)) e.push(`parecer.json: a cena ${q.cena} não existe.`);
  const ruins = ITENS_DO_PARECER.filter((k) => itens[k].situacao === 'reprovou'), graves = defeitos.filter((q) => q.gravidade === 'reprova'); if (ruins.length && !graves.length) e.push(`parecer.json: ${ruins.join(', ')} reprovou, mas nenhum defeito tem gravidade "reprova".`); if (graves.length && !ruins.length) e.push('parecer.json: há defeito que reprova, mas todos os itens passaram.');
  if (rodada.defeitosAnteriores?.length && !d.anteriores) e.push('parecer.json: diga em anteriores o que aconteceu com cada defeito da rodada passada.');
  return e;
}

/** Leitura de uma referência em vídeo, cena por cena. Só técnica: história, personagem e marca não se copiam. */
const x = t(400).min(3), Leitura = z.object({ versao: z.literal(1), audioOuvido: z.literal(false), resumo: t(700).min(20), gancho: x, imagem: x, profundidade: x, luz: x, cor: x, camera: x, ritmo: x, texto: x, transicoes: z.array(t(200)).min(1).max(20),
  cenas: z.array(z.object({ de: z.number().min(0), ate: z.number().positive(), comeca: x, termina: x, acao: x, planos: z.array(t(200)).min(1).max(8), camera: x, passagem: x, texto: t(300).optional(), movimento: t(500).optional() })).min(1).max(120), aproveitar: z.array(t(300)).min(3).max(20), naoCopiar: z.array(t(300)).min(1).max(20) });
export function conferirLeitura(d, medidas) {
  const r = Leitura.safeParse(d); if (!r.success) return r.error.issues.slice(0, 12).map((i) => `leitura.json, ${i.path.join('.') || 'raiz'}: ${i.message}`);
  const e = [], c = r.data.cenas, fim = medidas?.analisado ?? 0; c.forEach((q, i) => { if (q.ate <= q.de) e.push(`leitura.json, cena ${i + 1}: ate precisa ser maior que de.`); if (i && Math.abs(q.de - c[i - 1].ate) > 0.6) e.push(`leitura.json: há um vão entre ${c[i - 1].ate} s e ${q.de} s.`); });
  if (fim && (c[0].de > 0.5 || c.at(-1).ate < fim - 1)) e.push(`leitura.json: as cenas precisam cobrir de 0 a ${fim} s.`); if (c.length < (medidas?.cortes?.length ?? 0) * 0.5) e.push(`leitura.json: o vídeo tem ${medidas.cortes.length} cortes e a leitura só ${c.length} cenas.`); return e;
}

/** Aprovação e mudanças pedidas no painel para a versão atual do roteiro. */
const situacaoDoRoteiro = (v) => { const d = decisaoDoRoteiro(v); return v.roteiro ? { revisao: v.roteiro.revisao, aprovado: d?.tipo === 'aprovado', ...(d?.tipo === 'mudancas' && { mudancasPedidas: d.texto }) } : null; };

export function conferir(v, nucleo) {
  if (v.roteiro?.motor === 'cenas') return conferirCenas(v, nucleo);
  const e = v.erros.map((x) => `${x.arquivo}: ${x.erro}`), a = [];
  const forma = (nome, esquema, d) => { if (d) { const r = esquema.safeParse(d); if (!r.success) for (const i of r.error.issues.slice(0, 12)) e.push(`${nome}, ${i.path.join('.') || 'raiz'}: ${i.message}`); return r.success; } };
  const okR = forma('roteiro.json', roteiro, v.roteiro); const okI = forma('imagens.json', imagens, v.imagensJson); forma('revisao.json', revisao, v.revisao);
  const cenas = okR ? v.roteiro.cenas : [], ids = cenas.map((c) => c.id), p = v.pedido ?? {};
  if (new Set(ids).size !== ids.length) e.push('roteiro.json: há cenas com o mesmo id.');
  let rot = null; if (okR && nucleo) { const r = nucleo.Roteiro.safeParse(v.roteiro); if (!r.success) for (const i of r.error.issues.slice(0, 12)) e.push(`roteiro.json, ${i.path.join('.')}: ${i.message}`); else { rot = r.data; const comb = p.combinacao, prod = rot.produto;
    // um estilo só no vídeo; produto com personagem é escolha da pessoa
    for (const c of v.roteiro.cenas) if (c.estilo && c.estilo !== p.estilo) e.push(`cena ${c.id}: o vídeo usa um estilo só. Tire o campo estilo.`); if (!comb) for (const c of rot.cenas) if (c.junto.some((j) => j === 'produto' || j === 'personagem') || c.contato !== 'auto') e.push(`cena ${c.id}: juntar personagem e produto é escolha da pessoa, na criação. Tire junto e contato.`);
    if (comb) { if (!prod || (!prod.inteiro && !prod.camadas.length)) e.push('roteiro.json: a pessoa pediu a combinação com produto. Preencha produto.'); if (!rot.personagens.length) e.push('roteiro.json: a combinação precisa de personagem.'); const lugares = new Set(rot.cenas.map((c) => c.cenario).filter((x) => x && !rot.cenas.some((c) => c.id === x))); if (lugares.size > 2) a.push(`o vídeo tem ${lugares.size} cenários diferentes. Para parecer um vídeo só, use um ou dois lugares do mesmo mundo.`); const ps = rot.cenas.filter((c) => !['auto', 'sem'].includes(c.contato)); if (!ps.length) a.push('nenhuma cena diz como o personagem encontra o produto. Preencha contato.'); for (const c of ps) { if (c.contato === 'abre' && prod && prod.camadas.length < 2) e.push(`cena ${c.id}: "abre" precisa de duas partes ou mais em produto.camadas.`); if (c.contato === 'detalhe' && prod && !prod.detalhes.length) e.push(`cena ${c.id}: "detalhe" precisa de produto.detalhes.`); } }
    const donos = new Set(rot.personagens.map((x) => x.id)), partes = new Set((rot.produto?.camadas ?? []).map((x) => x.id)); for (const c of rot.cenas) { for (const x of c.atores) { if (!donos.has(x.quem)) e.push(`cena ${c.id}: o personagem "${x.quem}" não está em personagens.`); for (const q of [x.pose, x.depois?.pose]) if (q && !rot.personagens.find((y) => y.id === x.quem)?.poses.some((y) => y.id === q)) e.push(`cena ${c.id}: a pose "${q}" não existe em ${x.quem}.`); } if (c.camada && !partes.has(c.camada) && !prod?.detalhes.some((d) => d.id === c.camada)) e.push(`cena ${c.id}: a parte "${c.camada}" não está em produto.camadas.`);
      const est = p.estilo; if ((c.junto.includes('produto') || est === 'produto-camadas') && !partes.size && !c.imagem) a.push(`cena ${c.id}: o estilo pede o produto. Preencha produto.camadas ou imagem.`); if ((c.junto.includes('personagem') || ['cartoon-articulado', 'animacao-classica'].includes(est)) && !donos.size && !c.imagem) a.push(`cena ${c.id}: o estilo pede personagem. Preencha personagens e atores.`); }
    const g = rot.cenas[0]; if (p.voz?.modo !== 'sem' && !g.fala.trim()) a.push('gancho: a primeira cena está sem fala.'); if (g.fala.length > 70) a.push('gancho: a primeira fala é longa. Corte para uma frase de até 70 caracteres.'); for (const x of rot.personagens) if (v.imagens.some((f) => f.startsWith(`imagens/ator-${x.id}.`)) && !v.pontos?.[x.id] && !x.folha) a.push(`pontos.json: marque as juntas de ${x.id}.`); } }
  const quem = (p.voz?.quem ?? []).map((q) => q.id), semVoz = p.voz?.modo === 'sem';
  for (const c of cenas) {
    if (quem.length && c.fala && !quem.includes(c.quem)) e.push(`cena ${c.id}: "${c.quem}" não está no pedido. Use ${quem.join(', ')}.`);
    if (!c.linha && !c.destaque) a.push(`cena ${c.id}: sem texto na tela.`);
    const n = `${c.linha} ${c.destaque}`.trim().split(/\s+/).length, leitura = 0.3 * n + 0.5; if (c.duracaoPrevista < leitura) a.push(`cena ${c.id}: ${c.duracaoPrevista} s é pouco para ler ${n} palavras (cerca de ${leitura.toFixed(1)} s).`);
    if (!semVoz && c.fala.length / 15 > c.duracaoPrevista * 1.25) a.push(`cena ${c.id}: a fala deve passar da duração prevista.`);
  }
  if (cenas.length && p.duracaoMedia) { let s = cenas.reduce((x, c) => x + c.duracaoPrevista, 0); try { s = nucleo.preverRoteiro(v.roteiro, p).segundos; } catch {} // mesma conta da montagem
    if (Math.abs(s - p.duracaoMedia) > p.duracaoMedia * 0.2) a.push(`o roteiro soma ${s.toFixed(1)} s e o pedido é de cerca de ${p.duracaoMedia} s.`); }
  const aprovado = !!situacaoDoRoteiro(v)?.aprovado;
  const faltam = { imagens: [], refazer: [], voz: [] };
  const pede = rot ? nucleo.imagensDoRoteiro(rot).map((x) => x.id) : cenas.filter((c) => c.imagem).map((c) => c.id); if (!okI) faltam.imagens.push(...pede);
  if (okI) {
    const itens = v.imagensJson.itens;
    for (const n of pede) if (!itens.some((i) => i.cena === n)) e.push(`imagens.json: falta o texto de ${n}.`);
    for (const i of itens) { if (ids.length && !pede.includes(i.cena) && !ids.some((c) => i.cena === c || i.cena.startsWith(c + '-'))) a.push(`imagens.json: ${i.cena} não está no roteiro.`); else if (!v.imagens.includes(i.arquivo)) faltam.imagens.push(i.cena); else if (i.refazer) faltam.refazer.push(i.cena); }
  }
  if (!semVoz) for (const c of cenas) if (c.fala.trim() && v.vozes[c.id]?.texto !== c.fala.trim()) faltam.voz.push(c.id);
  const problemas = [];
  if (v.video && nucleo) try { const r = nucleo.Receita.safeParse(v.video); if (!r.success) for (const i of r.error.issues.slice(0, 12)) e.push(`video.json, ${i.path.join('.')}: ${i.message}`); else { problemas.push(...nucleo.validarReceita(r.data), ...nucleo.conferirDirecao(nucleo.aplicarAjustes(r.data, v.ajustes ?? undefined))); const tem = new Set([...v.imagens, ...(v.fontes ?? []), ...(v.musicas ?? []), ...(v.trilha ? [v.trilha] : [])]), usa = (onde, arq) => arq && /[/.]/.test(arq) && !tem.has(arq) && a.push(`video.json, ${onde}: o arquivo ${arq} não existe.`); const { fontesProprias: fp, audio, cenas: cs } = r.data; usa('fonte do título', fp?.titulo); usa('fonte do texto', fp?.texto); usa('música', audio.arquivo); for (const c of cs) { usa('cena ' + c.id, c.texto.fonte); for (const i of c.itens ?? []) { usa(`item ${c.id}.${i.id}`, i.tipo === 'imagem' ? i.arquivo : null); usa(`item ${c.id}.${i.id}`, i.fonte); } } } } catch (x) { e.push('video.json: ' + x.message); }
  for (const x of problemas) (x.grave ? e : a).push(`video.json${x.cena ? ', cena ' + x.cena : ''}: ${x.problema}`);
  const abertas = (v.notas?.notas ?? []).filter((n) => n.situacao === 'aberta').map((n) => ({ id: n.id, cena: n.cena, t: n.t, alvo: n.alvo, texto: n.texto }));
  return { video: v.id, etapa: v.etapa, erros: e, avisos: a, roteiro: situacaoDoRoteiro(v), faltam, notasAbertas: abertas, pedidoLivre: v.notas?.livre || undefined, saidas: v.saidas };
}

/** Vídeo de cenas programadas: a lista de imagens é livre e o desenho mora em cenas.js. */
function conferirCenas(v, nucleo) {
  const e = v.erros.map((q) => `${q.arquivo}: ${q.erro}`), a = [], p = v.pedido ?? {}, forma = (n, esq, d) => { if (!d) return false; const r = esq.safeParse(d); if (!r.success) for (const i of r.error.issues.slice(0, 12)) e.push(`${n}, ${i.path.join('.') || 'raiz'}: ${i.message}`); return r.success; };
  const okR = forma('roteiro.json', roteiro, v.roteiro), okI = forma('imagens.json', imagens, v.imagensJson); forma('revisao.json', revisao, v.revisao); const cenas = okR ? v.roteiro.cenas : [], ids = cenas.map((c) => c.id), semVoz = p.voz?.modo === 'sem', escolhe = p.voz?.escolha === 'claude' && !semVoz, elenco = v.roteiro?.elenco ?? [], quem = (escolhe && elenco.length ? elenco : p.voz?.quem ?? []).map((q) => q.id);
  if (okR) { const falam = new Set(cenas.filter((c) => c.fala.trim()).map((c) => c.quem)); if (escolhe && falam.size) { if (!elenco.length) e.push('roteiro.json: a pessoa deixou a voz com você. Escreva elenco, com uma voz para cada personagem que fala, conforme voz.md.'); else if (p.voz.modo === 'elevenlabs') for (const q of elenco) if (falam.has(q.id) && !q.voz) a.push(`elenco: ${q.nome} está sem voz. Rode vozes e escolha uma. Sem chave do ElevenLabs, deixe vazio: o painel avisa a pessoa.`); const vs = elenco.filter((q) => falam.has(q.id)).map((q) => q.voz).filter(Boolean); if (new Set(vs).size < vs.length) e.push('elenco: dois personagens têm a mesma voz.'); }
    if (p.paletaLivre && !v.roteiro.cores) e.push('roteiro.json: as cores estão com você. Escreva cores, com papel, tinta, destaque e as outras que o vídeo usa.'); if (p.fontesLivres && !nucleo?.FONTES?.[v.roteiro.fontes]) e.push('roteiro.json: as letras estão com você. Escreva fontes com um destes: ' + Object.keys(nucleo?.FONTES ?? {}).join(', ') + '.'); }
  if (cenas.length > 2) { const n = ids.indexOf(v.roteiro.virada); if (n < 0) e.push('roteiro.json: diga em virada o id da cena em que a expectativa muda. Sem virada, falta história.'); else { const antes = cenas.slice(0, n).reduce((x, c) => x + c.duracaoPrevista, 0) / cenas.reduce((x, c) => x + c.duracaoPrevista, 0); if (antes < 0.35) a.push('a virada vem cedo. Ela rende mais entre a metade e os quatro quintos do vídeo.'); } }
  if (new Set(ids).size !== ids.length) e.push('roteiro.json: há cenas com o mesmo id.');
  for (const r of p.referencias ?? []) if (r.uso === 'estilo') { const l = v.leituras?.[r.id]; if (!l) e.push(`referência ${r.id}: falta estudar quadro a quadro. Rode referencia ${r.id} e escreva leitura.json antes do roteiro.`); else e.push(...l.map((q) => `referência ${r.id}: ${q}`)); }
  for (const c of cenas) { if (quem.length && c.fala.trim() && !quem.includes(c.quem)) e.push(`cena ${c.id}: "${c.quem}" não está ${escolhe ? 'no elenco' : 'no pedido'}. Use ${quem.join(', ')}.`); if (!semVoz && c.fala.length / 15 > c.duracaoPrevista * 1.25) a.push(`cena ${c.id}: a fala deve passar da duração prevista.`); if (c.movimento.trim().length < 25) a.push(`cena ${c.id}: descreva em movimento o que acontece, com começo, ação e fim.`); }
  if (cenas.length) { const s = cenas.reduce((q, c) => q + c.duracaoPrevista, 0); if (p.duracaoMedia && Math.abs(s - p.duracaoMedia) > p.duracaoMedia * 0.2) a.push(`o roteiro soma ${s.toFixed(1)} s e o pedido é de cerca de ${p.duracaoMedia} s.`); if (cenas[0].duracaoPrevista > 3.5) a.push('gancho: a primeira cena passa de 3,5 s. A ação que prende precisa acontecer antes de 1,5 s.'); const m = cenas.map((c) => c.movimento.trim().toLowerCase()); if (new Set(m).size < m.length) e.push('roteiro.json: há cenas com o mesmo movimento. Cada cena precisa de uma ação própria.'); }
  if (p.formato && v.video?.formato && v.video.formato.tipo !== p.formato) e.push(`video.json: o pedido é ${p.formato} e formato diz ${v.video.formato.tipo}. Use o formato do pedido, com a largura e a altura dele.`);
  const aprovado = !!situacaoDoRoteiro(v)?.aprovado, faltam = { imagens: [], refazer: [], voz: [] };
  if (okI) for (const i of v.imagensJson.itens) if (!v.imagens.includes(i.arquivo)) faltam.imagens.push(i.cena); else if (i.refazer) faltam.refazer.push(i.cena);
  if (!okI && aprovado) a.push('falta imagens.json.'); if (!semVoz) for (const c of cenas) if (c.fala.trim() && v.vozes[c.id]?.texto !== c.fala.trim()) faltam.voz.push(c.id);
  if (v.video && nucleo) { const r = nucleo.VideoCenas.safeParse(v.video); if (!r.success) for (const i of r.error.issues.slice(0, 12)) e.push(`video.json, ${i.path.map((q, k) => (i.path[k - 1] === 'cenas' ? v.video.cenas[q]?.id ?? q : q)).join('.')}: ${i.message}`); else {
    for (const q of nucleo.conferirCenas(nucleo.ajustarCenas(r.data, v.ajustes), v.codigoCenas ?? null)) (q.grave ? e : a).push(`${q.cena ? 'cena ' + q.cena + ': ' : ''}${q.problema}`); const tem = new Set([...(v.sons ?? []), ...(v.fontes ?? []), ...(v.musicas ?? [])]); for (const q of nucleo.arquivosDeCenas(r.data)) if (!tem.has(q)) a.push(`video.json: o arquivo ${q} não existe.`);
    if (v.codigoCenas) { const nomes = new Set(v.imagens.map((q) => q.split('/').pop().replace(/\.\w+$/, ''))); for (const n of new Set([...v.codigoCenas.matchAll(/\b(?:img|figura|cenario|boneco|dobra|desfocada)\(\s*['"`]([^'"`$]+)['"`]/g)].map((m) => m[1]))) if (!nomes.has(n)) e.push(`cenas.js usa a imagem ${n}, que não está em imagens/.`); } } }
  if (v.codigoCenas) { const q = conferirAmostra(v.amostra, !!v.video, v.pedido); e.push(...q.e); a.push(...q.a); }
  const en = v.entrega; if (en && v.video) { if (en.estado === 'falta') a.push('revisão: falta o agente revisor aprovar. A pessoa ainda não vê o vídeo como pronto. Rode revisar.'); if (en.estado === 'mudou') a.push('revisão: o vídeo mudou depois do último parecer. Rode revisar.'); if (en.estado === 'reprovado') e.push(`revisão: reprovado, ${en.rodadas} de ${LIMITE_DE_RODADAS} seguidas. Corrija os defeitos e rode revisar.`); if (en.estado === 'pendencias') a.push('revisão: limite de rodadas. Conte à pessoa o que sobrou.'); }
  if (v.erroCenas) e.push(`cenas.js${v.erroCenas.linha ? ', linha ' + v.erroCenas.linha : ''}${v.erroCenas.cena ? ', cena ' + v.erroCenas.cena : ''}: ${v.erroCenas.erro}`);
  const abertas = (v.notas?.notas ?? []).filter((n) => n.situacao === 'aberta').map((n) => ({ id: n.id, cena: n.cena, t: n.t, alvo: n.alvo, texto: n.texto }));
  return { video: v.id, etapa: v.etapa, erros: e, avisos: a, roteiro: situacaoDoRoteiro(v), ...(en && v.video && { revisao: { estado: en.estado, reprovacoesSeguidas: en.rodadas, defeitos: en.estado === 'aprovado' ? en.defeitos.length : en.defeitos } }), faltam, notasAbertas: abertas, pedidoLivre: v.notas?.livre || undefined, saidas: v.saidas };
}
