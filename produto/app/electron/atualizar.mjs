// Atualização: o back-end entrega um link temporário; o aplicativo confere assinatura e soma antes de instalar.
import fs from 'node:fs'; import path from 'node:path'; import { createHash, createPublicKey, verify } from 'node:crypto'; import { Readable } from 'node:stream'; import { pipeline } from 'node:stream/promises'; import { spawn } from 'node:child_process';
const maior = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
export async function prepararAtualizacao({ conta, versao, chavePublicacao, pasta }) {
  const v = await conta.versaoAtual(); if (!v.atualizar) return null;
  if (!maior(v.versao, versao)) return null; // nunca volta para versão antiga
  const chave = createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: chavePublicacao }, format: 'jwk' });
  if (!verify(null, Buffer.from(`beemotion-versao-v1\nwin-x64\n${v.versao}\n${v.sha512}`), chave, Buffer.from(v.assinatura, 'base64url'))) throw Error('A assinatura da atualização não confere.');
  fs.mkdirSync(pasta, { recursive: true }); const arq = path.join(pasta, `Beemotion-${v.versao}-instalador.exe`), soma = async () => { const h = createHash('sha512'); await pipeline(fs.createReadStream(arq), h); return h.digest('base64'); };
  if (!fs.existsSync(arq) || (await soma()) !== v.sha512) {
    const { url } = await conta.baixar(v.versao), r = await fetch(url); if (!r.ok) throw Error('O download da atualização falhou.');
    await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(arq + '.parte')); fs.renameSync(arq + '.parte', arq);
    if ((await soma()) !== v.sha512) { fs.rmSync(arq); throw Error('O arquivo da atualização veio diferente do publicado.'); }
  }
  return { ...v, instalar: () => spawn(arq, ['--updated', '/S', '--force-run'], { detached: true, stdio: 'ignore' }).unref() };
}
