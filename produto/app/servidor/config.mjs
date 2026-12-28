// Arquivos de configuração fora da pasta do estúdio: a chave e a sessão não vão junto se a pasta for copiada ou sincronizada.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { gravar } from './pasta.mjs';

export const pastaPrivada = () => process.env.BEEMOTION_CONFIG || path.join(os.homedir(), '.beemotion');
export const arquivoEnv = () => path.join(pastaPrivada(), '.env');
export const arquivoSessao = (raiz) => {
  const r = path.resolve(raiz), chave = process.platform === 'win32' ? r.toLowerCase() : r;
  return path.join(pastaPrivada(), `servidor-${createHash('sha256').update(chave).digest('hex').slice(0, 12)}.json`);
};

export function lerEnv() {
  const v = {};
  try { for (const l of fs.readFileSync(arquivoEnv(), 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m) v[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2'); } } catch {}
  return v;
}
export async function gravarEnv(mudancas) {
  const v = { ...lerEnv(), ...mudancas };
  const texto = Object.entries(v).filter(([, x]) => x != null && x !== '').map(([k, x]) => `${k}=${x}`).join('\n') + '\n';
  await gravarPrivado(arquivoEnv(), texto);
}
export async function gravarPrivado(arquivo, texto) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true, mode: 0o700 });
  await gravar(arquivo, texto); try { fs.chmodSync(arquivo, 0o600); } catch {}
}
