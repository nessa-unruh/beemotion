// Voz: ElevenLabs com a chave da pessoa, ou gravação própria. O áudio é gerado fala por fala e reaproveitado.
import fsp from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { Input, ALL_FORMATS, FilePathSource } from 'mediabunny';
import { gravarPrivado, lerEnv, pastaPrivada } from './config.mjs';
import { Erro, gravar, gravarJson, lerJson, resolver, decisaoDoRoteiro } from './pasta.mjs';

const API = () => process.env.BEEMOTION_ELEVENLABS || 'https://api.elevenlabs.io';
export const MODELO_PADRAO = 'eleven_multilingual_v2'; // único em que a documentação cita português do Brasil
const MENSAGENS = {
  invalid_api_key: 'A chave do ElevenLabs não foi aceita. Confira se copiou inteira.',
  missing_permissions: 'A chave do ElevenLabs não tem permissão para isso. Edite a chave no site e libere texto para fala, efeitos sonoros, música e leitura das vozes.',
  quota_exceeded: 'Os créditos do ElevenLabs acabaram. As falas já geradas foram guardadas.',
  voice_not_found: 'Esta voz não existe mais na conta. Escolha outra.',
  paid_plan_required: 'Esta voz exige um plano pago do ElevenLabs.',
  detected_unusual_activity: 'O ElevenLabs bloqueou o uso por atividade incomum. Confira a conta no site deles.',
};

async function chamar(caminho, { chave = lerEnv().ELEVENLABS_API_KEY, corpo, metodo = corpo ? 'POST' : 'GET', binario = false } = {}) {
  if (!chave) throw new Erro(409, 'sem_chave', 'Nenhuma chave do ElevenLabs foi configurada.');
  for (let i = 0; ; i++) {
    let r;
    try {
      r = await fetch(API() + caminho, { method: metodo, headers: { 'xi-api-key': chave, ...(corpo && { 'content-type': 'application/json' }) }, body: corpo && JSON.stringify(corpo), signal: AbortSignal.timeout(180000) });
    } catch { throw new Erro(502, 'sem_conexao', 'Não foi possível falar com o ElevenLabs. Confira a internet.'); }
    if (r.ok) return binario ? Buffer.from(await r.arrayBuffer()) : r.json();
    const d = (await r.json().catch(() => ({}))).detail ?? {}, status = d.status || d.code || '';
    if (r.status === 429 && i < 4 && status !== 'quota_exceeded') { await new Promise((ok) => setTimeout(ok, 1500 * 2 ** i)); continue; }
    throw new Erro(r.status === 401 ? 401 : 502, status || 'elevenlabs', MENSAGENS[status] || `O ElevenLabs recusou o pedido (${r.status})${typeof d.message === 'string' ? ': ' + d.message : '.'}`);
  }
}

/** Confere a chave antes de guardar. */
export const conferirChave = (chave) => chamar('/v2/voices?page_size=1', { chave });

export async function situacao() {
  if (!lerEnv().ELEVENLABS_API_KEY) return { configurada: false };
  try { const s = await chamar('/v1/user/subscription'); return { configurada: true, plano: s.tier, usados: s.character_count, limite: s.character_limit }; } catch (e) { return { configurada: true, plano: null, erro: e.message, codigo: e.codigo }; } // chave restrita pode não ler o saldo
}

export async function vozes() {
  const saida = []; let pagina = '';
  for (let i = 0; i < 5; i++) {
    const r = await chamar(`/v2/voices?page_size=100${pagina && '&next_page_token=' + encodeURIComponent(pagina)}`);
    for (const v of r.voices) {
      const l = v.labels ?? {}, pt = v.verified_languages?.find((x) => x.language === 'pt' || x.locale?.startsWith('pt'));
      saida.push({ id: v.voice_id, nome: v.name, idioma: pt ? pt.locale || 'pt' : l.language || '', sotaque: pt?.accent || l.accent || '', genero: l.gender || '', idade: l.age || '', estilo: l.descriptive || l.use_case || '', categoria: v.category || '', amostra: pt?.preview_url || v.preview_url || '' });
    }
    if (!r.has_more || !r.next_page_token) break; pagina = r.next_page_token;
  }
  const salvas = await vozesSalvas(); for (const v of saida) v.salva = salvas.some((x) => x.id === v.id);
  for (const x of salvas) if (!saida.some((v) => v.id === x.id)) saida.push({ id: x.id, nome: x.nome, idioma: '', sotaque: '', genero: '', idade: '', estilo: '', categoria: '', amostra: '', salva: true });
  const pt = (v) => /^pt/i.test(v.idioma), br = (v) => /^pt-br/i.test(v.idioma) || /brazil|brasil/i.test(v.sotaque);
  return saida.sort((a, b) => b.salva - a.salva || br(b) - br(a) || pt(b) - pt(a) || a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Vozes que a pessoa salvou para usar de novo. Ficam com as configurações dela, fora da pasta dos vídeos. */
const arquivoSalvas = () => path.join(pastaPrivada(), 'vozes.json');
export const vozesSalvas = async () => { const l = await lerJson(arquivoSalvas()).catch(() => null); return Array.isArray(l) ? l : []; };
export async function salvarVoz(id, nome, salva = true) {
  if (!/^[\w-]{4,60}$/.test(id ?? '')) throw new Erro(400, 'voz_invalida', 'O identificador da voz não parece certo. Copie de novo no ElevenLabs.');
  const l = (await vozesSalvas()).filter((x) => x.id !== id); if (salva) l.unshift({ id, nome: String(nome || id).slice(0, 60) });
  await gravarPrivado(arquivoSalvas(), JSON.stringify(l.slice(0, 200), null, 2) + '\n'); return l;
}

/** Diz quais vozes a chave consegue usar. Consulta o cadastro de cada voz, sem gerar áudio nem gastar crédito. */
export async function conferirVozes(ids) {
  const l = [...new Set((Array.isArray(ids) ? ids : []).map(String))].filter((x) => /^[\w-]{4,60}$/.test(x)).slice(0, 60), plano = await chamar('/v1/user/subscription').then((s) => s.tier, () => null), saida = {};
  const uma = async (id) => {
    try { const v = await chamar('/v1/voices/' + id), paga = plano === 'free' && v.category !== 'premade' && v.is_owner === false; saida[id] = paga ? { aceita: false, motivo: MENSAGENS.paid_plan_required } : { aceita: true, nome: v.name }; }
    catch (e) { if (['sem_chave', 'sem_conexao', 'invalid_api_key', 'missing_permissions'].includes(e.codigo)) throw e; saida[id] = { aceita: false, motivo: e.message }; }
  };
  for (let i = 0; i < l.length; i += 4) await Promise.all(l.slice(i, i + 4).map(uma));
  return { aceitas: l.filter((x) => saida[x].aceita), recusadas: l.filter((x) => !saida[x].aceita).map((voz) => ({ voz, motivo: saida[voz].motivo })), vozes: saida };
}

/** Junta os tempos por caractere em palavras. */
export function palavrasDoAlinhamento(a) {
  const saida = []; let p = null;
  a.characters.forEach((c, i) => {
    if (/\s/.test(c)) { p = null; return; }
    if (!p) saida.push((p = { texto: '', de: a.character_start_times_seconds[i], ate: 0 }));
    p.texto += c; p.ate = a.character_end_times_seconds[i];
  });
  const junto = []; // travessão ou pontuação solta fica com a palavra anterior
  for (const x of saida) if (!/[\p{L}\p{N}]/u.test(x.texto) && junto.length) { junto.at(-1).texto += ' ' + x.texto; } else junto.push(x);
  return junto.map((x) => ({ texto: x.texto, de: +x.de.toFixed(3), ate: +x.ate.toFixed(3) }));
}

/** Estimativa para gravação própria: distribui a fala pelo tamanho das palavras, com pausa na pontuação. */
export function estimarPalavras(texto, duracao) {
  const ps = texto.trim().split(/\s+/).filter(Boolean); if (!ps.length) return [];
  const pesos = ps.map((p) => 1.5 + p.replace(/[^\p{L}\p{N}]/gu, '').length), pausas = ps.map((p, i) => (i === ps.length - 1 ? 0 : /[.!?…]$/.test(p) ? 5 : /[,;:]$/.test(p) ? 2.5 : 0));
  const borda = Math.min(0.12, duracao * 0.04), un = (duracao - 2 * borda) / [...pesos, ...pausas].reduce((a, b) => a + b, 0); let t = borda;
  return ps.map((p, i) => { const de = t, ate = t + pesos[i] * un; t = ate + pausas[i] * un; return { texto: p, de: +de.toFixed(3), ate: +ate.toFixed(3) }; });
}

export async function duracaoDe(arquivo) {
  const e = new Input({ formats: ALL_FORMATS, source: new FilePathSource(arquivo) });
  try { if (!(await e.getPrimaryAudioTrack())) throw 0; return +(await e.computeDuration()).toFixed(3); } catch { throw new Erro(422, 'audio_invalido', 'Não consegui ler este áudio. Use MP3, WAV, M4A ou a gravação do painel.'); } finally { e.dispose?.(); }
}

async function plano(raiz, id, so, refazer) {
  const [roteiro, pedido] = await Promise.all(['roteiro.json', 'pedido.json'].map(async (n) => lerJson(await resolver(raiz, id, n))));
  if (!roteiro) throw new Erro(409, 'sem_roteiro', 'Ainda não há roteiro.');
  const modelo = lerEnv().ELEVENLABS_MODELO || MODELO_PADRAO, quem = pedido?.voz?.quem ?? [], falas = roteiro.cenas.filter((c) => c.fala?.trim()), itens = [];
  for (const [i, c] of falas.entries()) {
    if (so?.length && !so.includes(c.id)) continue;
    const voz = (quem.find((q) => q.id === c.quem) ?? quem[0])?.voz, texto = c.fala.trim();
    const marca = createHash('sha256').update(JSON.stringify([texto, voz, modelo])).digest('hex').slice(0, 24);
    const atual = await lerJson(await resolver(raiz, id, `audio/${c.id}.json`)).catch(() => null);
    const guardado = await resolver(raiz, id, `audio/.cache/${marca}.json`);
    const pronta = atual?.marca === marca && !!(await fsp.stat(await resolver(raiz, id, atual.arquivo)).catch(() => 0));
    itens.push({ cena: c.id, texto, voz, modelo, marca, guardado, atual: pronta, reaproveita: pronta || !!(await lerJson(guardado).catch(() => null)), gravada: !refazer && !!atual && !atual.marca && atual.texto === texto, antes: falas[i - 1]?.fala, depois: falas[i + 1]?.fala });
  }
  return { itens, modo: pedido?.voz?.modo ?? 'elevenlabs', aprovado: null, roteiro };
}

export async function estimar(raiz, id, cenas) {
  const { itens } = await plano(raiz, id, cenas), novas = itens.filter((x) => !x.reaproveita && !x.gravada);
  return { caracteres: novas.reduce((n, x) => n + x.texto.length, 0), novas: novas.map((x) => x.cena), reaproveitadas: itens.filter((x) => x.reaproveita || x.gravada).map((x) => x.cena), semVoz: novas.filter((x) => !x.voz).map((x) => x.cena) };
}

const emUso = new Set(); // dois pedidos juntos cobrariam a mesma fala duas vezes
export async function gerarVoz(raiz, id, cenas, { aviso = () => {}, refazer = false } = {}) {
  if (emUso.has(id)) throw new Erro(409, 'voz_em_andamento', 'A voz deste vídeo já está sendo gerada.');
  emUso.add(id);
  try {
    const { itens, modo, roteiro } = await plano(raiz, id, cenas, refazer);
    if (modo !== 'elevenlabs') throw new Erro(409, 'voz_nao_e_elevenlabs', modo === 'sem' ? 'O pedido escolheu vídeo sem voz.' : 'O pedido escolheu gravação própria.');
    const [aprovacao, mudancas] = await Promise.all(['aprovacao.json', 'mudancas.json'].map(async (n) => lerJson(await resolver(raiz, id, n))));
    if (decisaoDoRoteiro({ roteiro, aprovacao, mudancas })?.tipo !== 'aprovado') throw new Erro(409, 'roteiro_nao_aprovado', 'O roteiro atual ainda não foi aprovado no painel. A voz gasta créditos, então só começa depois da aprovação.');
    const semVoz = itens.find((x) => !x.voz && !x.reaproveita && !x.gravada); if (semVoz) throw new Erro(409, 'voz_nao_escolhida', `Nenhuma voz foi escolhida para a cena ${semVoz.cena}.`);
    const r = { geradas: [], reaproveitadas: [], caracteres: 0 };
    for (const [i, x] of itens.entries()) {
      if (x.atual || x.gravada) { r.reaproveitadas.push(x.cena); aviso(i + 1, itens.length, x.cena); continue; }
      const som = x.guardado.replace(/\.json$/, '.mp3'); let dados = await lerJson(x.guardado).catch(() => null);
      if (dados) r.reaproveitadas.push(x.cena);
      else {
        const v2 = x.modelo === 'eleven_multilingual_v2';
        const res = await chamar(`/v1/text-to-speech/${encodeURIComponent(x.voz)}/with-timestamps?output_format=mp3_44100_128`, { corpo: { text: x.texto, model_id: x.modelo, ...(v2 ? { previous_text: x.antes ?? null, next_text: x.depois ?? null } : { language_code: 'pt' }) } });
        await gravar(som, Buffer.from(res.audio_base64, 'base64')); // guarda o áudio pago antes de qualquer outra coisa
        const duracao = await duracaoDe(som), al = res.alignment ?? res.normalized_alignment;
        dados = { duracao, texto: x.texto, exato: !!al, palavras: al ? palavrasDoAlinhamento(al) : estimarPalavras(x.texto, duracao), voz: x.voz, modelo: x.modelo, marca: x.marca };
        await gravarJson(x.guardado, dados); r.geradas.push(x.cena); r.caracteres += x.texto.length;
      }
      await gravar(await resolver(raiz, id, `audio/${x.cena}.mp3`), await fsp.readFile(som));
      await gravarJson(await resolver(raiz, id, `audio/${x.cena}.json`), { arquivo: `audio/${x.cena}.mp3`, ...dados });
      aviso(i + 1, itens.length, x.cena);
    }
    return r;
  } finally { emUso.delete(id); }
}

/** Registra uma gravação já copiada para audio/ e cria os tempos estimados. */
export async function registrarGravacao(raiz, id, cena, arquivo) {
  if (!/^audio\/[\w-]+\.(mp3|wav|m4a|webm)$/i.test(arquivo ?? '')) throw new Erro(400, 'audio_invalido', 'Envie MP3, WAV, M4A ou WebM.');
  const roteiro = await lerJson(await resolver(raiz, id, 'roteiro.json')), c = roteiro?.cenas.find((x) => x.id === cena);
  if (!c) throw new Erro(404, 'cena_inexistente', `A cena ${cena} não existe no roteiro.`);
  const texto = (c.fala || '').trim(), duracao = await duracaoDe(await resolver(raiz, id, arquivo));
  const dados = { arquivo, duracao, texto, exato: false, palavras: estimarPalavras(texto, duracao) };
  await gravarJson(await resolver(raiz, id, `audio/${cena}.json`), dados); return dados;
}

// ---------- efeitos e música, com a chave da própria pessoa ----------
async function soAprovado(raiz, id) { const [roteiro, aprovacao, mudancas] = await Promise.all(['roteiro.json', 'aprovacao.json', 'mudancas.json'].map(async (n) => lerJson(await resolver(raiz, id, n)))); if (decisaoDoRoteiro({ roteiro, aprovacao, mudancas })?.tipo !== 'aprovado') throw new Erro(409, 'roteiro_nao_aprovado', 'O roteiro atual ainda não foi aprovado no painel. Som gasta créditos, então só começa depois da aprovação.'); }
const NOME_SOM = /^[a-z][a-z0-9-]{0,40}$/;
/** Efeito sonoro a partir de uma descrição. O arquivo fica na pasta do vídeo, em audio/som-<nome>.mp3. */
export async function gerarEfeito(raiz, id, nome, texto, { segundos, influencia = 0.5, repete = false } = {}) {
  if (!NOME_SOM.test(nome)) throw new Erro(400, 'uso', 'Nome do som: letras minúsculas, números e hífen.'); if (segundos != null && !(segundos >= 0.5 && segundos <= 30)) throw new Erro(400, 'uso', 'A duração vai de 0.5 a 30 segundos.'); await soAprovado(raiz, id);
  const b = await chamar('/v1/sound-generation?output_format=mp3_44100_128', { binario: true, corpo: { text: String(texto).slice(0, 450), model_id: 'eleven_text_to_sound_v3', prompt_influence: influencia, ...(segundos != null && { duration_seconds: segundos }), ...(repete && { loop: true }) } }), rel = `audio/som-${nome}.mp3`;
  await gravar(await resolver(raiz, id, rel), b); return { arquivo: rel, duracao: await duracaoDe(await resolver(raiz, id, rel)) };
}
/** Música instrumental no tamanho do vídeo, em audio/trilha.mp3. */
export async function gerarMusica(raiz, id, texto, segundos) {
  if (!(segundos >= 3 && segundos <= 600)) throw new Erro(400, 'uso', 'A música vai de 3 a 600 segundos.'); await soAprovado(raiz, id);
  const b = await chamar('/v1/music?output_format=mp3_44100_128', { binario: true, corpo: { prompt: String(texto).slice(0, 4000), music_length_ms: Math.round(segundos * 1000), force_instrumental: true, model_id: 'music_v2' } }), rel = 'audio/trilha.mp3';
  await gravar(await resolver(raiz, id, rel), b); return { arquivo: rel, duracao: await duracaoDe(await resolver(raiz, id, rel)) };
}
