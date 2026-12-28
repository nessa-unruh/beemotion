// Entrada no Supabase Edge Functions. O mesmo app roda no Node, em local/servidor.ts.
import { Hono } from 'hono'
import { exportJWK, generateKeyPair } from 'jose'
import { criarApp } from './app.ts'
import { type Banco, abrirBanco } from './banco.ts'
import { type Env, lerConfig } from './config.ts'

// Valores sem segredo, usados até alguém definir outros em Edge Functions > Secrets.
// ".invalid" nunca existe na internet: troque por https://beemotion.studio só depois de registrar o domínio.
// "null" é a origem da página de administração aberta como arquivo no computador.
const PADRAO: Env = { PAGAMENTO: 'desligado', SITE_URL: 'https://site-nao-publicado.invalid', ORIGENS_PERMITIDAS: 'null', TEMPO_REAL: '1' }

/** Segredo do servidor: criado aqui na primeira execução e guardado cifrado no cofre do Supabase. */
async function doCofre(sql: Banco, nome: string, criar: () => Promise<string>): Promise<string> {
  const ler = async () => (await sql`select decrypted_secret as v from vault.decrypted_secrets where name = ${nome}`)[0]?.v as string | undefined
  const atual = await ler()
  if (atual) return atual
  // O nome é único no cofre: se duas execuções criarem juntas, vale a primeira.
  try { await sql`select vault.create_secret(${await criar()}, ${nome})` } catch (e) { if ((e as { code?: string }).code !== '23505') throw e }
  return (await ler())!
}

const env: Env = { ...PADRAO, ...Deno.env.toObject() }
env.CHAVE_PUBLICA_SUPABASE ??= JSON.parse(env.SUPABASE_PUBLISHABLE_KEYS ?? '{}').default ?? env.SUPABASE_ANON_KEY
const sql = abrirBanco(env.SUPABASE_DB_URL!)
env.SEGREDO_SERVIDOR ??= await doCofre(sql, 'SEGREDO_SERVIDOR', async () => crypto.randomUUID() + crypto.randomUUID())
env.LICENCA_CHAVE_PRIVADA ??= await doCofre(sql, 'LICENCA_CHAVE_PRIVADA', async () => {
  const { privateKey } = await generateKeyPair('EdDSA', { crv: 'Ed25519', extractable: true })
  return JSON.stringify({ ...(await exportJWK(privateKey)), kid: 'lic-1' })
})

const cfg = await lerConfig(env)
// A Stripe entra por último: importar ./provedor-stripe.ts aqui quando PAGAMENTO for "stripe".
if (cfg.pagamento !== 'desligado') throw new Error('Nesta publicação, PAGAMENTO precisa ser "desligado"')
const app = criarApp({ sql, cfg, provedor: null, emSegundoPlano: (p) => EdgeRuntime.waitUntil(p.catch((e) => console.error(e))) })
// O Supabase entrega o caminho com o nome da função: /api/v1/...
Deno.serve(new Hono().route('/api', app).fetch)
