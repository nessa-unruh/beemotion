// Uso: npm run assinar-versao -- <instalador> <versão> [chave-publicacao.json]
import { createHash } from 'node:crypto'
import { createReadStream, readFileSync, statSync } from 'node:fs'
import { importJWK } from 'jose'
import { b64url } from '../supabase/functions/api/cripto.ts'
import { textoDaVersao } from '../supabase/functions/api/versoes.ts'

const [arquivo, numero, chave = 'chave-publicacao.json'] = process.argv.slice(2)
if (!arquivo || !/^\d+\.\d+\.\d+$/.test(numero ?? '')) { console.error('Uso: npm run assinar-versao -- <instalador> <versão> [chave]'); process.exit(1) }
const h = createHash('sha512')
for await (const parte of createReadStream(arquivo)) h.update(parte)
const sha512 = h.digest('base64')
const k = (await importJWK(JSON.parse(readFileSync(chave, 'utf8')), 'EdDSA')) as CryptoKey
const assinatura = b64url(await crypto.subtle.sign('Ed25519', k, new TextEncoder().encode(textoDaVersao('win-x64', numero, sha512))))
console.log(JSON.stringify({ numero, plataforma: 'win-x64', tamanho: statSync(arquivo).size, sha512, assinatura }, null, 2))
