import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { decodeJwt, importJWK, jwtVerify } from 'jose'
import { subir } from '../local/ambiente.ts'
import { sha256, deB64url } from '../supabase/functions/api/cripto.ts'
import { type Local, PC, avisar, chamar, comprarDireto, criarConta, criarPlanos } from './apoio.ts'

let l: Local
before(async () => { l = await subir(); await criarPlanos(l) })
after(() => l.fechar())

const comLicenca = async () => { const c = await criarConta(l); const ev = await comprarDireto(l, c.id, 'mensal'); return { ...c, ev } }

test('sem compra não ativa', async () => {
  const c = await criarConta(l)
  const r = await new PC('A').pedir(l, c, 'ativar')
  assert.equal(r.status, 403); assert.equal(r.codigo, 'sem_licenca'); assert.ok(r.corpo.erro.detalhes.acao.url)
})

test('compra, ativação e licença assinada para este computador e este pedido', async () => {
  const c = await comLicenca(); const pc = new PC('Sala')
  const r = await pc.pedir(l, c, 'ativar')
  assert.equal(r.status, 200)
  assert.equal(r.corpo.situacao.estado, 'ativa'); assert.equal(r.corpo.trocas.usadas, 0); assert.equal(r.corpo.computador.nome, 'Sala')
  const jwks = (await chamar(l, '/v1/chaves')).corpo.keys
  assert.equal(jwks[0].d, undefined, 'a parte privada nunca sai')
  const { payload } = await jwtVerify(r.corpo.licenca, await importJWK(jwks[0], 'EdDSA'), { issuer: 'beemotion', audience: 'beemotion-app' })
  assert.equal(payload.sub, c.id); assert.equal(payload.desafio, r.desafioUsado); assert.equal(payload.chave, await sha256(deB64url(pc.publica)))
  assert.equal(payload.exp! - payload.iat!, 900)
  assert.deepEqual(payload.permissoes, { abrir: true, criar_editar: true, exportar: true })
})

test('segundo computador pede confirmação, substitui, e o antigo cai na hora', async () => {
  const c = await comLicenca(); const a = new PC('A'), b = new PC('B')
  await a.pedir(l, c, 'ativar')
  assert.equal((await chamar(l, '/v1/licenca/conferir', { token: c.token, licenca: a.licenca })).status, 200)
  const p = await b.pedir(l, c, 'ativar')
  assert.equal(p.codigo, 'troca_necessaria'); assert.equal(p.corpo.erro.detalhes.computador_atual, 'A'); assert.equal(p.corpo.erro.detalhes.trocas_restantes, 2)
  assert.equal((await a.pedir(l, c, 'renovar')).status, 200, 'sem confirmar, nada muda')
  const licencaAntiga = a.licenca
  const t = await b.pedir(l, c, 'ativar', { confirmar_troca: true })
  assert.equal(t.status, 200); assert.equal(t.corpo.trocas.usadas, 1)
  assert.equal((await a.pedir(l, c, 'renovar')).codigo, 'computador_substituido')
  const v = await chamar(l, '/v1/licenca/conferir', { token: c.token, licenca: licencaAntiga })
  assert.equal(v.corpo.erro.codigo, 'computador_substituido', 'licença ainda no prazo, mas de computador trocado')
  const [e] = await l.sql`select * from interno.emails where para = ${c.email}`
  assert.equal(e.modelo, 'troca_computador')
})

test('limite de 2 trocas no mês, sem escapar liberando pelo site; suporte pode dar outra', async () => {
  const c = await comLicenca(); const [a, b, d] = [new PC('A'), new PC('B'), new PC('D')]
  await a.pedir(l, c, 'ativar')
  assert.equal((await b.pedir(l, c, 'ativar', { confirmar_troca: true })).status, 200)
  assert.equal((await chamar(l, '/v1/computador/liberar', { token: c.token, metodo: 'POST' })).status, 200)
  assert.equal((await b.pedir(l, c, 'renovar')).codigo, 'computador_substituido')
  assert.equal((await b.pedir(l, c, 'ativar')).status, 200, 'voltar ao mesmo não conta')
  await chamar(l, '/v1/computador/liberar', { token: c.token, metodo: 'POST' })
  assert.equal((await a.pedir(l, c, 'ativar')).codigo, 'troca_necessaria', 'liberado, mas outro computador conta')
  assert.equal((await a.pedir(l, c, 'ativar', { confirmar_troca: true })).corpo.trocas.restantes, 0)
  const r = await d.pedir(l, c, 'ativar', { confirmar_troca: true })
  assert.equal(r.codigo, 'limite_de_trocas')
  const volta = new Date(r.corpo.erro.detalhes.proxima_troca_em)
  assert.equal(volta.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: 'numeric', hour: 'numeric' }), '1, 00')
  assert.equal((await a.pedir(l, c, 'renovar')).status, 200, 'o atual continua')
  // Trocas do mês passado não contam.
  await l.sql`update public.trocas_computador set criado_em = criado_em - interval '32 days' where usuario_id = ${c.id}`
  assert.equal((await d.pedir(l, c, 'ativar', { confirmar_troca: true })).status, 200)
})

test('ativações simultâneas: só um computador ativo', async () => {
  const c = await comLicenca(); const pcs = [1, 2, 3, 4, 5].map((n) => new PC(`P${n}`))
  const r = await Promise.all(pcs.map((p) => p.pedir(l, c, 'ativar', { confirmar_troca: true })))
  assert.equal(r.filter((x) => x.status === 200).length, 3, 'a primeira e duas trocas')
  assert.equal(r.filter((x) => x.codigo === 'limite_de_trocas').length, 2)
  const [{ n }] = await l.sql`select count(*)::int as n from public.computadores where usuario_id = ${c.id} and ativo`
  assert.equal(n, 1)
})

test('trocar uma peça não bloqueia; pasta copiada para outro PC não abre', async () => {
  const c = await comLicenca(); const pc = new PC('A')
  await pc.pedir(l, c, 'ativar')
  pc.sinais = { ...pc.sinais, disco: new PC('x').sinais.disco }
  assert.equal((await pc.pedir(l, c, 'renovar')).status, 200, '2 de 3 sinais')
  const copia = new PC('Copia'); copia.chave = pc.chave; copia.publica = pc.publica
  assert.equal((await copia.pedir(l, c, 'renovar')).codigo, 'computador_diferente', 'mesma chave, outro aparelho')
  const semChave = new PC('B'); semChave.sinais = pc.sinais
  assert.equal((await semChave.pedir(l, c, 'renovar')).codigo, 'computador_substituido', 'mesmo aparelho declarado, sem a chave')
})

test('reinstalar no mesmo computador não gasta troca', async () => {
  const c = await comLicenca(); const pc = new PC('A')
  await pc.pedir(l, c, 'ativar'); await pc.novaChave()
  const r = await pc.pedir(l, c, 'ativar')
  assert.equal(r.status, 200); assert.equal(r.corpo.trocas.usadas, 0)
})

test('desafio de outra pessoa, alterado, vencido ou assinatura errada', async () => {
  const c = await comLicenca(), o = await comLicenca(); const pc = new PC('A')
  await pc.pedir(l, c, 'ativar')
  const alheio = (await chamar(l, '/v1/licenca/desafio', { token: o.token, metodo: 'POST' })).corpo.desafio
  pc.desafio = alheio
  assert.equal((await pc.pedir(l, c, 'renovar')).codigo, 'desafio_invalido')
  pc.desafio = `1.${alheio.split('.')[1]}.${alheio.split('.')[2]}`
  assert.equal((await pc.pedir(l, c, 'renovar')).codigo, 'desafio_invalido')
  pc.desafio = undefined
  assert.equal((await pc.pedir(l, c, 'renovar', { assinatura: 'A'.repeat(86) })).status, 422)
  assert.equal((await pc.pedir(l, c, 'renovar', { sinais: { maquina: pc.sinais.maquina } })).status, 422, 'mínimo de 2 sinais')
})

test('versão abaixo da mínima precisa atualizar', async () => {
  const c = await comLicenca(); const pc = new PC('A')
  await l.sql`update interno.configuracoes set valor = '"1.2.0"' where chave = 'versao_minima'`
  const r = await pc.pedir(l, c, 'ativar')
  assert.equal(r.status, 426); assert.equal(r.corpo.erro.detalhes.versao_minima, '1.2.0')
  assert.equal((await pc.pedir(l, c, 'ativar', { versao_app: '1.10.0' })).status, 200)
  await l.sql`update interno.configuracoes set valor = '"0.0.0"' where chave = 'versao_minima'`
})

test('estados da assinatura: pendente, carência, vencida, cancelada, reembolsada', async () => {
  const c = await comLicenca(); const pc = new PC('A'); await pc.pedir(l, c, 'ativar')
  const a = c.ev[0] as any
  const situacao = async () => (await pc.pedir(l, c, 'renovar')).corpo.situacao
  const perm = (s: any) => [s.permissoes.abrir, s.permissoes.criar_editar, s.permissoes.exportar]
  const voltarNoTempo = (dias: number) => l.sql`update public.licencas set estado_desde = now() - make_interval(days => ${dias}) where usuario_id = ${c.id}`

  await avisar(l, [{ ...a, status: 'pendente' }])
  let s = await situacao()
  assert.equal(s.estado, 'pagamento_pendente'); assert.deepEqual(perm(s), [true, true, true]); assert.ok(s.acao)
  await voltarNoTempo(4); s = await situacao()
  assert.deepEqual(perm(s), [true, false, true]); assert.ok(s.exportar_ate)
  assert.deepEqual((decodeJwt(pc.licenca!) as any).permissoes, s.permissoes)
  await voltarNoTempo(11); s = await situacao()
  assert.deepEqual(perm(s), [true, false, false])

  await avisar(l, [{ ...a, status: 'ativa' }]); assert.deepEqual(perm(await situacao()), [true, true, true])
  await avisar(l, [{ ...a, status: 'vencida' }]); assert.deepEqual(perm(await situacao()), [true, false, true])
  await avisar(l, [{ ...a, status: 'cancelada' }]); s = await situacao(); assert.equal(s.estado, 'cancelada'); assert.deepEqual(perm(s), [true, false, true])

  await avisar(l, [{ ...a, status: 'ativa' }])
  await avisar(l, [{ tipo: 'reembolso', externo: (c.ev[1] as any).externo }]); s = await situacao()
  assert.equal(s.estado, 'reembolsada'); assert.deepEqual(perm(s), [false, false, false])
  await avisar(l, [{ ...a, status: 'cancelada' }]); assert.equal((await situacao()).estado, 'reembolsada', 'aviso posterior não muda')
  assert.equal((await chamar(l, '/v1/licenca/conferir', { token: c.token, licenca: pc.licenca })).corpo.erro.codigo, 'licenca_sem_permissao')
})

test('vencimento sem aviso do pagamento', async () => {
  const c = await comLicenca(); const pc = new PC('A'); await pc.pedir(l, c, 'ativar')
  const vencer = (dias: number) => l.sql`update public.licencas set valida_ate = now() - make_interval(days => ${dias}) where usuario_id = ${c.id}`
  await vencer(1); let s = (await pc.pedir(l, c, 'renovar')).corpo.situacao
  assert.equal(s.estado, 'pagamento_pendente'); assert.equal(s.permissoes.criar_editar, true)
  await vencer(4); s = (await pc.pedir(l, c, 'renovar')).corpo.situacao
  assert.equal(s.permissoes.criar_editar, false)
  await l.sql`update public.licencas set cancelamento_agendado = true where usuario_id = ${c.id}`
  s = (await pc.pedir(l, c, 'renovar')).corpo.situacao
  assert.equal(s.estado, 'cancelada')
})

test('login: sem token, token alterado, renovação e retorno do Google com PKCE', async () => {
  assert.equal((await chamar(l, '/v1/conta')).corpo.erro.codigo, 'nao_autenticado')
  const c = await criarConta(l)
  assert.equal((await chamar(l, '/v1/conta', { token: c.token.slice(0, -4) + 'AAAA' })).status, 401)
  const r = await chamar(l, '/auth/v1/token?grant_type=refresh_token', { json: { refresh_token: c.refresh } })
  assert.equal((await chamar(l, '/v1/conta', { token: r.corpo.access_token })).status, 200)
  assert.equal((await chamar(l, '/auth/v1/token?grant_type=refresh_token', { json: { refresh_token: c.refresh } })).status, 400, 'cada refresh token vale uma vez')
  const verificador = 'v'.repeat(50)
  const g = await chamar(l, `/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('http://127.0.0.1:47821/retorno')}&code_challenge=${await sha256(new TextEncoder().encode(verificador))}&code_challenge_method=s256`)
  const codigo = new URL(g.cabecalhos.get('location')!).searchParams.get('code')
  const e = await chamar(l, '/auth/v1/token?grant_type=pkce', { json: { auth_code: codigo, code_verifier: verificador } })
  assert.equal((await chamar(l, '/v1/conta', { token: e.corpo.access_token })).corpo.perfil.nome, 'Conta Google de teste')
})
