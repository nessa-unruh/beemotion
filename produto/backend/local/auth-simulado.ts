// Simulador das chamadas do Supabase Auth que o contrato usa. SÓ para o ambiente local.
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { Hono } from 'hono'
import { type JWK, SignJWT, exportJWK, generateKeyPair } from 'jose'
import { type Banco } from '../supabase/functions/api/banco.ts'

const embaralhar = (senha: string, sal = randomBytes(16).toString('hex')) => `${sal}:${scryptSync(senha, sal, 32).toString('hex')}`
const confere = (senha: string, guardada: string) => {
  const novo = embaralhar(senha, guardada.split(':')[0])
  return timingSafeEqual(Buffer.from(novo), Buffer.from(guardada))
}

export async function criarAuthSimulado(sql: Banco, url: string, contaGoogle = 'google@teste.local') {
  const { privateKey, publicKey } = await generateKeyPair('ES256', { extractable: true })
  const jwk: JWK = { ...(await exportJWK(publicKey)), kid: 'auth-local', alg: 'ES256', use: 'sig' }
  const codigos = new Map<string, { usuario: string; desafio: string; expira: number }>()
  const app = new Hono()

  const sessao = async (id: string, sid: string = randomUUID()) => {
    const [u] = await sql`select * from auth.users where id = ${id}`
    const access_token = await new SignJWT({
      email: u.email, role: 'authenticated', aal: 'aal1', session_id: sid, is_anonymous: false, user_metadata: u.raw_user_meta_data,
    }).setProtectedHeader({ alg: 'ES256', kid: 'auth-local' }).setSubject(id).setAudience('authenticated').setIssuer(`${url}/auth/v1`)
      .setIssuedAt().setExpirationTime('1h').sign(privateKey)
    const refresh_token = randomBytes(12).toString('base64url')
    await sql`insert into auth.renovacoes_local values (${refresh_token}, ${id}, ${sid})`
    return { access_token, token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token,
      user: { id, email: u.email, user_metadata: u.raw_user_meta_data } }
  }
  const criar = async (email: string, senha: string, dados: object = {}) => {
    const [u] = await sql`insert into auth.users (email, senha, raw_user_meta_data) values (${email.toLowerCase()}, ${embaralhar(senha)}, ${sql.json(dados as never)}) on conflict do nothing returning id`
    return (u?.id ?? null) as string | null
  }

  app.get('/.well-known/jwks.json', (c) => c.json({ keys: [jwk] }))
  app.post('/signup', async (c) => {
    const p = (await c.req.json()) as Record<string, any>
    if (!/^\S+@\S+\.\S+$/.test(p.email ?? '')) return c.json({ code: 400, error_code: 'validation_failed', msg: 'E-mail inválido (simulador).' }, 400)
    if ((p.password ?? '').length < 8) return c.json({ code: 422, error_code: 'weak_password', msg: 'A senha precisa de pelo menos 8 caracteres.' }, 422)
    const id = await criar(p.email, p.password, p.data)
    if (!id) return c.json({ code: 422, error_code: 'user_already_exists', msg: 'User already registered' }, 422)
    return c.json(await sessao(id))
  })
  app.post('/token', async (c) => {
    const p = (await c.req.json()) as Record<string, any>
    const tipo = c.req.query('grant_type')
    if (tipo === 'password') {
      const [u] = await sql`select id, senha from auth.users where email = ${String(p.email ?? '').toLowerCase()}`
      if (!u || !confere(String(p.password ?? ''), u.senha)) return c.json({ code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400)
      return c.json(await sessao(u.id))
    }
    if (tipo === 'refresh_token') {
      const [r] = await sql`delete from auth.renovacoes_local where token = ${String(p.refresh_token ?? '')} returning *`
      if (!r) return c.json({ code: 400, error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token: Refresh Token Not Found' }, 400)
      return c.json(await sessao(r.usuario_id, r.sessao))
    }
    if (tipo === 'pkce') {
      const g = codigos.get(p.auth_code)
      codigos.delete(p.auth_code)
      if (!g || g.expira < Date.now() || createHash('sha256').update(String(p.code_verifier ?? '')).digest('base64url') !== g.desafio)
        return c.json({ code: 400, error_code: 'bad_code_verifier', msg: 'code challenge does not match previously saved code verifier' }, 400)
      return c.json(await sessao(g.usuario))
    }
    return c.json({ code: 400, error_code: 'validation_failed', msg: 'unsupported_grant_type' }, 400)
  })
  app.get('/authorize', async (c) => {
    const { provider, redirect_to, code_challenge, code_challenge_method } = c.req.query()
    if (provider !== 'google' || !redirect_to || !code_challenge || code_challenge_method?.toLowerCase() !== 's256') return c.json({ code: 400, msg: 'Parâmetros inválidos (simulador).' }, 400)
    if (!['127.0.0.1', 'localhost'].includes(new URL(redirect_to).hostname)) return c.json({ code: 400, msg: 'redirect_to precisa ser local (simulador).' }, 400)
    const id = (await criar(contaGoogle, randomUUID(), { full_name: 'Conta Google de teste' })) ?? (await sql`select id from auth.users where email = ${contaGoogle}`)[0].id
    const codigo = randomUUID()
    codigos.set(codigo, { usuario: id, desafio: code_challenge, expira: Date.now() + 300_000 })
    const volta = new URL(redirect_to)
    volta.searchParams.set('code', codigo)
    return c.redirect(volta.href)
  })
  app.post('/recover', (c) => c.json({}))
  app.post('/logout', async (c) => {
    const sid = JSON.parse(Buffer.from((c.req.header('authorization') ?? '').split('.')[1] ?? 'e30', 'base64url').toString()).session_id
    if (sid) await sql`delete from auth.renovacoes_local where sessao = ${sid}`
    return c.body(null, 204)
  })
  return { app, jwk, criar }
}
