// Usa o núcleo do motor (motor/nucleo.js) quando ele está no pacote.
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Erro, gravar, gravarJson, lerJson, lerVideo, resolver } from './pasta.mjs';

const memoria = new Map();
export async function nucleo(pastaApp) {
  const arq = [path.join(pastaApp, 'motor', 'nucleo.js'), path.join(pastaApp, 'motor', 'dist', 'nucleo.js')].find((p) => fs.existsSync(p));
  if (!arq) throw new Erro(503, 'motor_ausente', 'O motor não está neste pacote do Beemotion.');
  if (!memoria.has(arq)) memoria.set(arq, import(pathToFileURL(arq).href));
  return memoria.get(arq);
}
export async function montar(pastaApp, raiz, id, refazer) {
  const alvo = await resolver(raiz, id, 'video.json');
  if (!refazer && (await lerJson(alvo))) throw new Erro(409, 'ja_montado', 'O vídeo já tem receita. Use refazer para montar de novo.');
  const n = await nucleo(pastaApp), v = await lerVideo(raiz, id);
  if (!v.roteiro) throw new Erro(409, 'sem_roteiro', 'Ainda não há roteiro.');
  if (v.roteiro.motor === 'cenas') { // cenas programadas: o motor prepara tempos e textos; o desenho é do Claude
    let m; try { m = n.esqueletoCenas({ pedido: v.pedido, roteiro: v.roteiro, vozes: v.vozes }); } catch (e) { throw new Erro(422, 'receita_invalida', `Não foi possível preparar o vídeo: ${e.message}`); }
    const cod = await resolver(raiz, id, 'cenas.js'), novo = await fsp.access(cod).then(() => false, () => true); await gravarJson(alvo, m.video); if (novo) await gravar(cod, m.codigo); return { receita: m.video, avisos: [], codigo: novo ? 'criado' : 'mantido' };
  }
  let receita; try { receita = n.montarReceita({ pedido: v.pedido, roteiro: v.roteiro, vozes: v.vozes, imagens: v.imagens, personagens: v.pontos }); } catch (e) { throw new Erro(422, 'receita_invalida', `Não foi possível montar a receita: ${e.message}`); }
  await gravarJson(alvo, receita); return { receita, avisos: [...n.validarReceita(receita), ...n.conferirDirecao(receita)] };
}
