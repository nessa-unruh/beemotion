// Monta o back-end inteiro em memória ou em disco, sem conta externa. Usado por `npm run local` e pelos testes.
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { createServer } from 'node:net'
import { serve } from '@hono/node-server'
import { PGlite } from '@electric-sql/pglite'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { exportJWK, generateKeyPair } from 'jose'
import postgres from 'postgres'
import { criarApp } from '../supabase/functions/api/app.ts'
import { type Banco, abrirBanco } from '../supabase/functions/api/banco.ts'
import { type Env, lerConfig } from '../supabase/functions/api/config.ts'
import { hmacConfere } from '../supabase/functions/api/cripto.ts'
import { type Plano, type Provedor, receberAviso } from '../supabase/functions/api/pagamentos.ts'
import { avisoSimulado, eventosDeCompra, provedorSimulado } from '../supabase/functions/api/provedor-simulado.ts'
import { criarAuthSimulado } from './auth-simulado.ts'

const raiz = new URL('..', import.meta.url)
const ler = (c: string) => readFileSync(new URL(c, raiz), 'utf8')
export const migracoes = () => readdirSync(new URL('supabase/migrations', raiz)).filter((f) => f.endsWith('.sql')).sort().map((f) => ler(`supabase/migrations/${f}`))

const portaLivre = () => new Promise<number>((ok) => {
  const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address() as { port: number }; s.close(() => ok(port)) })
})

export async function novaChave(kid: string) {
  const { privateKey } = await generateKeyPair('EdDSA', { crv: 'Ed25519', extractable: true })
  return { ...(await exportJWK(privateKey)), kid }
}

/** Com BANCO_TESTE (Postgres de verdade), cria um banco novo nele. Sem isso, usa o PGlite. */
async function abrir(pasta?: string): Promise<{ sql: Banco; url: string; novo: boolean; fechar: () => Promise<void> }> {
  const servidor = pasta ? undefined : process.env.BANCO_TESTE
  if (servidor) {
    const nome = `teste_${randomBytes(6).toString('hex')}`
    const adm = postgres(servidor, { max: 1, onnotice: () => {} })
    await adm.unsafe(`create database ${nome}`)
    const url = new URL(servidor); url.pathname = `/${nome}`
    const sql = abrirBanco(url.href, 10)
    return { sql, url: url.href, novo: true, fechar: async () => { await sql.end(); await adm.unsafe(`drop database ${nome} with (force)`); await adm.end() } }
  }
  const db = await PGlite.create(pasta)
  const [{ existe }] = (await db.query<{ existe: boolean }>(`select to_regclass('public.licencas') is not null as existe`)).rows
  const porta = await portaLivre()
  const soquete = new PGLiteSocketServer({ db, port: porta, host: '127.0.0.1' })
  await soquete.start()
  const url = `postgres://postgres:postgres@127.0.0.1:${porta}/postgres`
  const sql = abrirBanco(url, 1) // o PGlite atende uma conexão por vez
  return { sql, url, novo: !existe, fechar: async () => { await sql.end(); await soquete.stop(); await db.close() } }
}

export async function prepararBanco(sql: Banco, comAuthSimulado = true) {
  const base = ler('local/base-supabase.sql').replace(/^create role (\w+)(.*);$/gm, `do $$$$ begin create role $1$2; exception when duplicate_object then null; end $$$$;`)
  for (const s of [base, ...(comAuthSimulado ? [ler('local/auth-simulado.sql')] : []), ...migracoes()]) await sql.unsafe(s)
}

export async function subir(op: { porta?: number; pasta?: string; env?: Env; provedor?: (sql: Banco, cfg: Awaited<ReturnType<typeof lerConfig>>) => Provedor } = {}) {
  const banco = await abrir(op.pasta && `${op.pasta}/banco`)
  if (banco.novo) await prepararBanco(banco.sql)

  // Segredos do ambiente local: criados na primeira execução e guardados fora do código.
  const arquivo = op.pasta && `${op.pasta}/segredos.json`
  let segredos: { segredo: string; licenca: object }
  if (arquivo && existsSync(arquivo)) segredos = JSON.parse(readFileSync(arquivo, 'utf8'))
  else {
    segredos = { segredo: randomBytes(32).toString('hex'), licenca: await novaChave('local') }
    if (arquivo) { mkdirSync(op.pasta!, { recursive: true }); writeFileSync(arquivo, JSON.stringify(segredos), { mode: 0o600 }) }
  }

  const porta = op.porta ?? (await portaLivre())
  const url = `http://127.0.0.1:${porta}`
  const cfg = await lerConfig({
    AMBIENTE: 'local', PAGAMENTO: 'simulado', SEGREDO_SERVIDOR: segredos.segredo, LICENCA_CHAVE_PRIVADA: JSON.stringify(segredos.licenca),
    BANCO_URL: banco.url, SUPABASE_URL: url, API_URL: url, SITE_URL: `${url}/site`, CHAVE_PUBLICA_SUPABASE: 'publica-local', LOGIN_GOOGLE: '1', ...op.env,
  })
  const { sql } = banco
  const auth = await criarAuthSimulado(sql, url)
  const provedor = op.provedor?.(sql, cfg) ?? provedorSimulado(sql, cfg)
  const raizApp = new Hono()
  raizApp.use('/auth/v1/*', cors())
  raizApp.route('/auth/v1', auth.app)
  raizApp.route('/', paginasSimuladas(sql, cfg, provedor))
  raizApp.route('/', criarApp({ sql, cfg, provedor }))
  const servidor = serve({ fetch: raizApp.fetch, port: porta, hostname: '127.0.0.1' })
  await new Promise<void>((ok, falha) => { servidor.once('listening', ok); servidor.once('error', falha) })
  return { url, sql, cfg, auth, provedor, novo: banco.novo, fechar: async () => { ;(servidor as import("node:http").Server).closeAllConnections(); await new Promise((ok) => servidor.close(ok)); await banco.fechar() } }
}

const TIPOS: Record<string, string> = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' }

function paginasSimuladas(sql: Banco, cfg: Awaited<ReturnType<typeof lerConfig>>, provedor: Provedor) {
  const app = new Hono()
  app.get('/', (c) => c.redirect('/site/conta.html'))
  app.get('/site/:nome{[a-z0-9.-]+}', (c) => {
    const f = new URL(`site/${c.req.param('nome')}`, raiz)
    if (c.req.param('nome') === 'configuracao.js') return c.body(`window.BEEMOTION_API = ${JSON.stringify(cfg.apiUrl)}`, 200, { 'Content-Type': TIPOS.js })
    if (!existsSync(f)) return c.notFound()
    return c.body(readFileSync(f), 200, { 'Content-Type': TIPOS[f.pathname.split('.').pop()!] ?? 'application/octet-stream' })
  })
  app.get('/local/arquivo', async (c) => {
    const { dados = '', mac = '' } = c.req.query()
    if (!(await hmacConfere(cfg.segredo, `arquivo:${dados}`, mac)) || Number(dados.split('|')[1]) < Date.now()) return c.text('Link vencido ou inválido.', 403)
    return c.body(`arquivo de teste: ${dados.split('|')[0]}`)
  })
  const abrirCompra = async (q: Record<string, string | undefined>) => {
    const { dados = '', mac = '' } = q
    if (!(await hmacConfere(cfg.segredo, `compra:${dados}`, mac))) return null
    const [usuario, codigo, chave] = dados.split('|')
    const [plano] = await sql<Plano[]>`select * from public.planos where codigo = ${codigo}`
    return { usuario, plano, chave }
  }
  app.get('/simulado/pagar', async (c) => {
    const k = await abrirCompra(c.req.query())
    if (!k) return c.text('Link inválido.', 400)
    const valor = (k.plano.preco_centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: k.plano.moeda })
    return c.html(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Pagamento simulado</title>
<body style="font:16px system-ui;max-width:420px;margin:15vh auto;padding:0 16px;background:#17130A;color:#fff"><h1 style="font-size:24px">Pagamento simulado</h1>
<p>Nenhum dinheiro é cobrado. Esta página só existe no ambiente local.</p><p><b>${k.plano.nome.replace(/[<&]/g, '')}</b><br>${valor}</p>
<form method="post"><button name="r" value="aprovar" style="font:inherit;padding:12px 20px;background:#FFC61A;border:0;border-radius:12px">Aprovar</button>
<button name="r" value="recusar" style="font:inherit;padding:12px 20px;border-radius:12px;background:none;color:#fff;border:1px solid #8A7E62">Recusar</button></form>`)
  })
  app.post('/simulado/pagar', async (c) => {
    const k = await abrirCompra(c.req.query())
    if (!k) return c.text('Link inválido.', 400)
    const aprovado = (await c.req.parseBody()).r === 'aprovar'
    if (aprovado) await receberAviso(sql, provedor, await avisoSimulado(cfg, `compra_${k.chave}`, eventosDeCompra(k.usuario, k.plano, k.chave)))
    return c.redirect(`${cfg.paginaConta}?compra=${aprovado ? 'ok' : 'cancelada'}`)
  })
  // Muda a situação da licença para testar as telas do aplicativo: atrasar, vencer, cancelar, reembolsar ou reativar.
  app.post('/simulado/situacao', async (c) => {
    const { email, situacao } = (await c.req.json()) as Record<string, unknown>
    const [l] = await sql`select l.*, a.id_externo, a.plano_codigo as plano from public.licencas l join public.perfis p on p.id = l.usuario_id
      join public.assinaturas a on a.id = l.assinatura_id where p.email = ${String(email).toLowerCase()}`
    if (!l) return c.json({ erro: 'Conta sem assinatura simulada.' }, 404)
    const base = { tipo: 'assinatura' as const, externa: l.id_externo, usuario: l.usuario_id, plano: l.plano, periodoFim: l.valida_ate, cancelarNoFim: false }
    const [pg] = await sql`select id_externo from interno.pagamentos where assinatura_externa = ${l.id_externo} order by pago_em desc limit 1`
    const ev = { atrasar: { ...base, status: 'pendente' as const }, vencer: { ...base, status: 'vencida' as const }, cancelar: { ...base, status: 'cancelada' as const },
      reativar: { ...base, status: 'ativa' as const }, reembolsar: { tipo: 'reembolso' as const, externo: pg?.id_externo as string } }[String(situacao)]
    if (!ev) return c.json({ erro: 'Use atrasar, vencer, cancelar, reativar ou reembolsar.' }, 422)
    await receberAviso(sql, provedor, await avisoSimulado(cfg, crypto.randomUUID(), [ev]))
    return c.json({ ok: true })
  })
  return app
}
