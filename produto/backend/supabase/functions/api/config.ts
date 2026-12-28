import { importJWK, type JWK, type CryptoKey } from 'jose'

export type Env = Record<string, string | undefined>

/** Configuração do servidor, lida uma vez das variáveis de ambiente. Falha cedo se faltar algo. */
export async function lerConfig(env: Env) {
  const obrigatoria = (n: string) => {
    const v = env[n]
    if (!v) throw new Error(`Falta a variável de ambiente ${n}`)
    return v
  }
  const ambiente = env.AMBIENTE === 'local' ? 'local' : 'producao'
  const pagamento = obrigatoria('PAGAMENTO')
  if (!['simulado', 'stripe', 'desligado'].includes(pagamento)) throw new Error('PAGAMENTO deve ser simulado, stripe ou desligado')
  if (pagamento === 'simulado' && ambiente !== 'local') throw new Error('Pagamento simulado só é permitido no ambiente local')

  const segredo = obrigatoria('SEGREDO_SERVIDOR')
  if (segredo.length < 32) throw new Error('SEGREDO_SERVIDOR precisa de pelo menos 32 caracteres')

  const jwk = JSON.parse(obrigatoria('LICENCA_CHAVE_PRIVADA')) as JWK
  if (jwk.crv !== 'Ed25519' || !jwk.d || !jwk.kid) throw new Error('LICENCA_CHAVE_PRIVADA deve ser um JWK Ed25519 privado com kid')
  const publica: JWK = { kty: jwk.kty, crv: jwk.crv, x: jwk.x, kid: jwk.kid, alg: 'EdDSA', use: 'sig' }

  const supabaseUrl = obrigatoria('SUPABASE_URL').replace(/\/$/, '')
  const siteUrl = obrigatoria('SITE_URL').replace(/\/$/, '')
  return {
    ambiente, pagamento, segredo,
    bancoUrl: env.BANCO_URL ?? obrigatoria('SUPABASE_DB_URL'),
    apiUrl: (env.API_URL ?? `${supabaseUrl}/functions/v1/api`).replace(/\/$/, ''),
    supabaseUrl,
    chavePublica: obrigatoria('CHAVE_PUBLICA_SUPABASE'),
    loginGoogle: env.LOGIN_GOOGLE === '1',
    tempoReal: env.TEMPO_REAL === '1',
    siteUrl,
    paginaConta: env.PAGINA_CONTA ?? `${siteUrl}/conta.html`,
    suporte: env.SUPORTE_URL ?? null,
    origens: (env.ORIGENS_PERMITIDAS ?? siteUrl).split(',').map((s) => s.trim()).filter(Boolean),
    licenca: { kid: jwk.kid, privada: (await importJWK(jwk, 'EdDSA')) as CryptoKey, publica },
    versaoChavePublica: env.VERSAO_CHAVE_PUBLICA ?? null,
    adminExigeDuasEtapas: env.ADMIN_DUAS_ETAPAS ? env.ADMIN_DUAS_ETAPAS === '1' : ambiente !== 'local',
    stripe: { chave: env.STRIPE_CHAVE, segredoAviso: env.STRIPE_SEGREDO_AVISO, pix: env.STRIPE_PIX === '1' },
    github: { repo: env.GITHUB_REPO, chave: env.GITHUB_CHAVE },
    email: { chave: env.RESEND_CHAVE, de: env.EMAIL_DE },
  }
}
export type Config = Awaited<ReturnType<typeof lerConfig>>
