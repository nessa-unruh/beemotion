import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import Stripe from 'stripe'
import { subir } from '../local/ambiente.ts'
import { provedorStripe } from '../supabase/functions/api/provedor-stripe.ts'
import { type Local, chamar, criarConta, criarPlanos } from './apoio.ts'

// Os objetos seguem o formato da documentação da Stripe. Não há chamada à Stripe de verdade:
// antes de vender, é preciso repetir a compra no modo de teste da conta.
const SEGREDO = 'whsec_teste'
const pedidos: { metodo: string; caminho: string; corpo: URLSearchParams }[] = []
let respostas: Record<string, unknown> = {}
const falso = new Stripe('sk_test_x', { maxNetworkRetries: 0, httpClient: Stripe.createFetchHttpClient((async (url: string, op: RequestInit) => {
  const caminho = new URL(url).pathname
  pedidos.push({ metodo: op.method!, caminho, corpo: new URLSearchParams(String(op.body ?? '')) })
  const r = respostas[`${op.method} ${caminho}`]
  return new Response(JSON.stringify(r ?? { error: { message: 'sem resposta preparada', type: 'invalid_request_error' } }), { status: r ? 200 : 404, headers: { 'Content-Type': 'application/json' } })
}) as typeof fetch) })

let l: Local
before(async () => {
  l = await subir({ env: { PAGAMENTO: 'stripe', STRIPE_CHAVE: 'sk_test_x', STRIPE_SEGREDO_AVISO: SEGREDO, STRIPE_PIX: '1' }, provedor: (_s, cfg) => provedorStripe(cfg, falso) })
  await criarPlanos(l)
  await l.sql`update public.planos set id_externo = 'price_' || codigo`
})
after(() => l.fechar())

const enviar = async (type: string, object: object, id = `evt_${crypto.randomUUID()}`, segredo = SEGREDO) => {
  const corpo = JSON.stringify({ id, object: 'event', type, created: Math.floor(Date.now() / 1000), data: { object } })
  const assinatura = await Stripe.webhooks.generateTestHeaderStringAsync({ payload: corpo, secret: segredo })
  return fetch(`${l.url}/v1/pagamentos/aviso`, { method: 'POST', body: corpo, headers: { 'stripe-signature': assinatura } })
}
const fim = Math.floor(Date.now() / 1000) + 30 * 86400
const sub = (usuario: string, status: string, extra: object = {}) => ({ id: 'sub_1', object: 'subscription', status, cancel_at_period_end: false, cancel_at: null, metadata: { usuario, plano: 'mensal' }, items: { data: [{ current_period_end: fim }] }, ...extra })
const situacao = async (token: string) => (await chamar(l, '/v1/conta', { token })).corpo.licenca?.situacao

test('assinatura na Stripe, do checkout ao reembolso', async () => {
  const c = await criarConta(l)
  respostas = { 'POST /v1/customers': { id: 'cus_1' }, 'POST /v1/checkout/sessions': { id: 'cs_1', url: 'https://checkout.stripe.com/x' } }
  const r = await chamar(l, '/v1/compras', { token: c.token, json: { plano: 'mensal', cpf_cnpj: '529.982.247-25' } })
  assert.equal(r.corpo.url, 'https://checkout.stripe.com/x')
  const cli = pedidos.find((p) => p.caminho === '/v1/customers')!.corpo, ses = pedidos.find((p) => p.caminho === '/v1/checkout/sessions')!.corpo
  assert.equal(cli.get('tax_id_data[0][type]'), 'br_cpf'); assert.equal(cli.get('tax_id_data[0][value]'), '52998224725')
  assert.equal(ses.get('mode'), 'subscription'); assert.equal(ses.get('line_items[0][price]'), 'price_mensal'); assert.equal(ses.get('subscription_data[metadata][usuario]'), c.id)
  assert.equal(ses.get('payment_method_options[pix][mandate_options][amount]'), '2500'); assert.equal(ses.get('payment_method_options[pix][mandate_options][payment_schedule]'), 'monthly')

  // Primeira cobrança ainda não paga não libera nada.
  respostas['GET /v1/subscriptions/sub_1'] = sub(c.id, 'incomplete')
  assert.equal((await enviar('customer.subscription.created', { id: 'sub_1' })).status, 200); assert.equal(await situacao(c.token), undefined)

  respostas['GET /v1/subscriptions/sub_1'] = sub(c.id, 'active')
  const fatura = { id: 'in_1', amount_paid: 2500, currency: 'brl', parent: { type: 'subscription_details', subscription_details: { subscription: 'sub_1' } }, status_transitions: { paid_at: Math.floor(Date.now() / 1000) } }
  assert.equal((await enviar('invoice.paid', fatura, 'evt_a')).status, 200); assert.equal((await enviar('invoice.paid', fatura, 'evt_a')).status, 200)
  assert.equal((await situacao(c.token)).estado, 'ativa'); assert.equal((await chamar(l, '/v1/conta', { token: c.token })).corpo.creditos.saldo, 10)

  // Aviso atrasado diz uma coisa, a Stripe diz outra: vale a Stripe.
  await enviar('customer.subscription.updated', sub(c.id, 'past_due')); assert.equal((await situacao(c.token)).estado, 'ativa')
  respostas['GET /v1/subscriptions/sub_1'] = sub(c.id, 'past_due')
  await enviar('customer.subscription.updated', { id: 'sub_1' }); assert.equal((await situacao(c.token)).estado, 'pagamento_pendente')

  respostas['POST /v1/subscriptions/sub_1'] = sub(c.id, 'active', { cancel_at_period_end: true })
  assert.equal((await chamar(l, '/v1/assinatura/cancelar', { token: c.token, metodo: 'POST' })).status, 200)
  assert.equal((await situacao(c.token)).cancelamento_agendado, true)

  respostas['GET /v1/invoice_payments'] = { object: 'list', data: [{ invoice: 'in_1' }] }
  respostas['DELETE /v1/subscriptions/sub_1'] = sub(c.id, 'canceled')
  await enviar('charge.refunded', { id: 'ch_1', refunded: false, payment_intent: 'pi_1' }); assert.equal((await situacao(c.token)).estado, 'ativa', 'reembolso parcial não encerra')
  await enviar('charge.refunded', { id: 'ch_1', refunded: true, payment_intent: 'pi_1' }); assert.equal((await situacao(c.token)).estado, 'reembolsada')
  assert.ok(pedidos.some((p) => p.metodo === 'DELETE'), 'a cobrança futura é encerrada na Stripe')
})

test('aviso com assinatura errada é recusado', async () => {
  assert.equal((await enviar('invoice.paid', {}, 'evt_x', 'whsec_outro')).status, 400)
})

test('pacote de créditos: só credita quando o Pix é confirmado', async () => {
  const c = await criarConta(l); const s = { mode: 'payment', payment_status: 'unpaid', payment_intent: 'pi_9', amount_total: 1000, currency: 'brl', metadata: { usuario: c.id, plano: 'pacote' } }
  const saldo = async () => (await chamar(l, '/v1/conta', { token: c.token })).corpo.creditos.saldo
  await enviar('checkout.session.completed', s); assert.equal(await saldo(), 0)
  await enviar('checkout.session.async_payment_succeeded', { ...s, payment_status: 'paid' }); assert.equal(await saldo(), 100)
})

test('preço à venda precisa ser igual ao da Stripe', async () => {
  const adm = await criarConta(l); await l.sql`insert into interno.administradores values (${adm.id}, 'dono')`
  const p = { nome: 'Mensal', tipo: 'assinatura', intervalo: 'mes', moeda: 'BRL', preco_centavos: 2700, creditos: 0, meses_atualizacao: null, id_externo: 'price_m2', ativo: true, ordem: 1, motivo: 'teste' }
  const salvar = () => chamar(l, '/v1/admin/planos/mensal-2', { token: adm.token, metodo: 'PUT', json: p })
  respostas = { 'GET /v1/prices/price_m2': { active: true, unit_amount: 2500, currency: 'brl', recurring: { interval: 'month', interval_count: 1 } } }
  assert.equal((await salvar()).status, 422)
  p.preco_centavos = 2500; assert.equal((await salvar()).status, 200)
})
