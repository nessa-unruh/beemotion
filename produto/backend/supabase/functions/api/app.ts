import { type Context, Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { cors } from 'hono/cors'
import { type JWTVerifyGetKey, createRemoteJWKSet, errors as erroJose, jwtVerify } from 'jose'
import { z } from 'zod'
import { rotasAdmin } from './admin.ts'
import { type Banco, lerAjustes, passouDoLimite } from './banco.ts'
import { type Config } from './config.ts'
import { hmac } from './cripto.ts'
import { lerCarteira } from './creditos.ts'
import { enviarEmails } from './email.ts'
import { Erro } from './erros.ts'
import { type Pessoa, ativar, criarDesafio, desativar, exigirLicenca, lerLicenca, lerPlano, lerTrocas, renovar, situacaoDe } from './licenca.ts'
import { type Provedor, comprar, mudarRenovacao, receberAviso } from './pagamentos.ts'
import { linkDaVersao, versaoAtual } from './versoes.ts'

export type Contexto = { Variables: { pessoa: Pessoa; papel: string } }
export type Deps = {
  sql: Banco; cfg: Config; provedor: Provedor | null
  chavesLogin?: JWTVerifyGetKey
  /** Mantém a função viva até o trabalho terminar, sem atrasar a resposta. */
  emSegundoPlano?: (p: Promise<unknown>) => void
}

export async function corpo<T extends z.ZodType>(c: Context, esquema: T): Promise<z.infer<T>> {
  let json: unknown
  try { json = await c.req.json() } catch { throw new Erro(422, 'dados_invalidos', 'O corpo precisa ser um JSON válido.') }
  return esquema.parse(json)
}

const versao = z.string().regex(/^\d{1,5}\.\d{1,5}\.\d{1,5}$/)
const nomeSinal = z.enum(['maquina', 'placa', 'disco'])
const prova = {
  chave_publica: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  sinais: z.partialRecord(nomeSinal, z.string().regex(/^[0-9a-f]{64}$/)).refine((s) => Object.keys(s).length >= 2, 'Envie pelo menos 2 sinais'),
  versao_app: versao, desafio: z.string().max(200), assinatura: z.string().max(200),
}

export function criarApp(deps: Deps) {
  const { sql, cfg, provedor } = deps
  const chavesLogin = deps.chavesLogin ?? createRemoteJWKSet(new URL(`${cfg.supabaseUrl}/auth/v1/.well-known/jwks.json`))
  const depois = deps.emSegundoPlano ?? ((p) => void p.catch((e) => console.error(e)))
  const app = new Hono<Contexto>()

  app.use('*', cors({
    origin: (o) => (cfg.ambiente === 'local' || cfg.origens.includes(o) ? o : null),
    allowHeaders: ['Authorization', 'Content-Type', 'X-Licenca', 'apikey'], allowMethods: ['GET', 'POST', 'PUT'], exposeHeaders: ['Retry-After'], maxAge: 3600,
  }))
  app.use('*', async (c, prox) => { await prox(); c.header('Cache-Control', 'no-store'); c.header('X-Content-Type-Options', 'nosniff') })
  app.use('*', bodyLimit({ maxSize: 512 * 1024, onError: () => { throw new Erro(413, 'dados_invalidos', 'Pedido grande demais.') } }))

  app.onError((e, c) => {
    let erro = e as Erro
    if (e instanceof z.ZodError) erro = new Erro(422, 'dados_invalidos', 'Há dados inválidos no pedido.', { campos: [...new Set(e.issues.map((i) => i.path.join('.')))] })
    else if (!(e instanceof Erro)) {
      console.error(e)
      erro = new Erro(503, 'indisponivel', 'O serviço não respondeu. Tente de novo em instantes.')
    }
    if (typeof erro.detalhes.espera === 'number') c.header('Retry-After', String(erro.detalhes.espera))
    return c.json({ erro: { codigo: erro.codigo, mensagem: erro.message, detalhes: erro.detalhes } }, erro.status as 400)
  })
  app.notFound((c) => c.json({ erro: { codigo: 'nao_encontrado', mensagem: 'Endereço não encontrado.', detalhes: {} } }, 404))

  // ---------- Sem login ----------

  app.get('/v1/config', async (c) => {
    const a = await lerAjustes(sql)
    return c.json({
      api: 1, agora: new Date(),
      auth: { url: `${cfg.supabaseUrl}/auth/v1`, chave_publica: cfg.chavePublica, google: cfg.loginGoogle },
      supabase_url: cfg.supabaseUrl, tempo_real: cfg.tempoReal,
      app: { versao_minima: a.versao_minima, renovar_a_cada_s: a.renovar_a_cada_s, tolerancia_sem_internet_s: a.tolerancia_sem_internet_s },
      links: { conta: cfg.paginaConta, comprar: cfg.paginaConta, suporte: cfg.suporte },
    })
  })
  app.get('/v1/chaves', (c) => c.json({ keys: [cfg.licenca.publica] }))

  app.get('/v1/versoes/atual', async (c) => {
    const q = z.object({ plataforma: z.enum(['win-x64']), versao }).parse(c.req.query())
    return c.json(await versaoAtual(sql, q.plataforma, q.versao))
  })

  app.get('/v1/planos', async (c) => {
    const moeda = (c.req.query('pais') ?? 'BR').toUpperCase() === 'BR' ? 'BRL' : 'USD'
    const planos = provedor ? await sql`select codigo, nome, tipo, intervalo, moeda, preco_centavos, creditos, meses_atualizacao
      from public.planos where ativo and moeda = ${moeda} order by ordem, preco_centavos` : []
    return c.json({ planos })
  })

  app.post('/v1/lista-de-espera', async (c) => {
    const ip = c.req.header('cf-connecting-ip') ?? c.req.header('x-forwarded-for')?.split(',')[0].trim() ?? 'sem-ip'
    // O IP não é gravado: só o HMAC dele, por até 2 dias, para contar tentativas.
    const espera = (await passouDoLimite(sql, `espera:${await hmac(cfg.segredo, `ip:${ip}`)}`, 10, 3600)) || (await passouDoLimite(sql, 'espera:todos', 2000, 3600))
    if (espera) throw new Erro(429, 'muitas_tentativas', 'Muitas tentativas. Aguarde um pouco.', { espera })
    const bruto = await c.req.json().catch(() => null)
    if (bruto && typeof bruto === 'object' && 'site' in bruto && bruto.site) return c.json({ ok: true }, 202)
    const p = z.object({
      email: z.email().max(254), consentimento: z.literal(true), versaoConsentimento: z.string().min(1).max(40),
      pagaClaude: z.enum(['sim', 'nao', 'nao-sei']), computador: z.enum(['windows', 'mac', 'outro', 'so-celular']), idioma: z.enum(['pt-BR', 'en']),
    }).parse(bruto)
    await sql`insert into interno.lista_espera (email, versao_consentimento, paga_claude, computador, idioma)
      values (${p.email.toLowerCase()}, ${p.versaoConsentimento}, ${p.pagaClaude}, ${p.computador}, ${p.idioma}) on conflict do nothing`
    return c.json({ ok: true }, 202)
  })

  app.post('/v1/pagamentos/aviso', async (c) => {
    if (!provedor) throw new Erro(404, 'nao_encontrado', 'Pagamento desligado.')
    await receberAviso(sql, provedor, c.req.raw)
    return c.json({ ok: true })
  })

  // ---------- Com login ----------

  app.use('/v1/*', async (c, prox) => {
    const token = /^Bearer (.+)$/.exec(c.req.header('authorization') ?? '')?.[1]
    if (!token) throw new Erro(401, 'nao_autenticado', 'Entre na sua conta para continuar.')
    let d
    try {
      d = (await jwtVerify(token, chavesLogin, { algorithms: ['ES256', 'RS256'], audience: 'authenticated', issuer: `${cfg.supabaseUrl}/auth/v1` })).payload
    } catch (e) {
      // Falha ao buscar as chaves não é culpa da pessoa: não desfazer a sessão dela.
      if (e instanceof erroJose.JWKSTimeout || !(e instanceof erroJose.JOSEError)) throw e
      throw new Erro(401, 'nao_autenticado', 'Sua sessão expirou. Entre de novo.')
    }
    if (!d.sub || typeof d.email !== 'string' || !d.email || d.is_anonymous) throw new Erro(401, 'nao_autenticado', 'Entre com e-mail ou Google.')
    const meta = (d.user_metadata ?? {}) as Record<string, unknown>
    const nome = String(meta.nome ?? meta.full_name ?? meta.name ?? '').trim().slice(0, 100) || null
    const pessoa: Pessoa = { id: d.sub, email: d.email, nome, aal: String(d.aal ?? 'aal1') }
    await sql`insert into public.perfis (id, email, nome) values (${pessoa.id}, ${pessoa.email}, ${nome})
      on conflict (id) do update set email = excluded.email, nome = coalesce(excluded.nome, public.perfis.nome)
      where public.perfis.email <> excluded.email or public.perfis.nome is distinct from coalesce(excluded.nome, public.perfis.nome)`
    c.set('pessoa', pessoa)
    await prox()
  })

  app.post('/v1/licenca/desafio', async (c) => c.json(await criarDesafio(cfg, c.get('pessoa').id)))
  app.post('/v1/computador/ativar', async (c) => {
    const p = await corpo(c, z.object({ ...prova, nome: z.string().trim().min(1).max(80), sistema: z.string().trim().max(80).optional(), confirmar_troca: z.boolean().default(false) }))
    const r = await ativar(sql, cfg, c.get('pessoa'), p)
    depois(enviarEmails(sql, cfg))
    return c.json(r)
  })
  app.post('/v1/licenca/renovar', async (c) => c.json(await renovar(sql, cfg, c.get('pessoa'), await corpo(c, z.object(prova)))))
  app.get('/v1/licenca/conferir', async (c) => {
    await exigirLicenca(sql, cfg, c.get('pessoa'), c.req.header('x-licenca'), 'abrir')
    return c.json({ ok: true })
  })

  app.post('/v1/versoes/:numero/baixar', async (c) => {
    const { plataforma } = await corpo(c, z.object({ plataforma: z.enum(['win-x64']) }))
    return c.json(await linkDaVersao(sql, cfg, c.get('pessoa'), plataforma, versao.parse(c.req.param('numero'))))
  })

  app.get('/v1/conta', async (c) => {
    const pessoa = c.get('pessoa')
    const a = await lerAjustes(sql)
    const lic = await lerLicenca(sql, pessoa.id)
    const [pc] = lic ? await sql`select id, nome, sistema, ativado_em as ativo_desde, visto_em from public.computadores where licenca_id = ${lic.id} and ativo` : []
    return c.json({
      perfil: { id: pessoa.id, email: pessoa.email, nome: pessoa.nome },
      licenca: lic && { situacao: situacaoDe(lic, a, cfg), plano: await lerPlano(sql, lic.plano_codigo), renovavel: lic.assinatura_id !== null, atualizacoes_ate: lic.atualizacoes_ate },
      computador: pc ?? null, trocas: lic && (await lerTrocas(sql, a, lic.id)), creditos: await lerCarteira(sql, pessoa.id),
    })
  })
  app.post('/v1/computador/liberar', async (c) => {
    const lic = await lerLicenca(sql, c.get('pessoa').id)
    if (!lic || !(await desativar(sql, lic.id, 'liberado'))) throw new Erro(409, 'sem_computador', 'Não há computador ativo nesta conta.')
    return c.json({ ok: true })
  })
  app.post('/v1/compras', async (c) => {
    if (!provedor) throw new Erro(503, 'indisponivel', 'As vendas ainda não começaram.')
    const pessoa = c.get('pessoa')
    const espera = await passouDoLimite(sql, `comprar:${pessoa.id}`, 20, 3600)
    if (espera) throw new Erro(429, 'muitas_tentativas', 'Muitas tentativas. Aguarde um pouco.', { espera })
    const p = await corpo(c, z.object({ plano: z.string().max(60), cpf_cnpj: z.string().max(20).nullish() }))
    return c.json({ url: await comprar(sql, cfg, provedor, pessoa, p.plano, p.cpf_cnpj ?? null) })
  })
  for (const [rota, cancelar] of [['cancelar', true], ['retomar', false]] as const)
    app.post(`/v1/assinatura/${rota}`, async (c) => {
      if (!provedor) throw new Erro(503, 'indisponivel', 'O pagamento está desligado.')
      await mudarRenovacao(sql, provedor, c.get('pessoa').id, cancelar)
      return c.json({ ok: true })
    })
  app.get('/v1/creditos/historico', async (c) => {
    const { antes } = z.object({ antes: z.coerce.number().int().positive().optional() }).parse(c.req.query())
    const movimentacoes = await sql`select id::int, tipo, quantidade, saldo_depois, descricao, criado_em from public.movimentacoes
      where usuario_id = ${c.get('pessoa').id} and (${antes ?? null}::bigint is null or id < ${antes ?? null}) order by id desc limit 50`
    return c.json({ movimentacoes })
  })

  app.route('/v1/admin', rotasAdmin(deps))
  return app
}
