import Stripe from 'stripe'
import { type Config } from './config.ts'
import { Erro } from './erros.ts'
import { type Evento, type Provedor } from './pagamentos.ts'

/**
 * Stripe, com a página de pagamento hospedada por eles.
 * O aviso só diz que algo mudou: o estado da assinatura é sempre lido de novo na Stripe,
 * porque os avisos podem chegar fora de ordem.
 */
export function provedorStripe(cfg: Config, cliente?: Stripe): Provedor {
  const { chave, segredoAviso, pix } = cfg.stripe
  if (!chave || !segredoAviso) throw new Error('Faltam STRIPE_CHAVE e STRIPE_SEGREDO_AVISO')
  const stripe = cliente ?? new Stripe(chave, { httpClient: Stripe.createFetchHttpClient() })
  const idDe = (x: string | { id: string } | null | undefined) => (typeof x === 'string' ? x : x?.id ?? null)

  const eventoDe = (s: Stripe.Subscription): Evento => {
    const { usuario, plano } = s.metadata
    // "incomplete" é a primeira cobrança ainda não paga: não existe licença a criar.
    if (!usuario || !plano || s.status === 'incomplete' || s.status === 'incomplete_expired') return { tipo: 'ignorado' }
    const status = s.status === 'active' || s.status === 'trialing' ? 'ativa' : s.status === 'past_due' ? 'pendente' : s.status === 'canceled' ? 'cancelada' : 'vencida'
    const fim = s.items.data[0]?.current_period_end
    return { tipo: 'assinatura', externa: s.id, usuario, plano, status, periodoFim: fim ? new Date(fim * 1000) : null, cancelarNoFim: s.cancel_at_period_end || s.cancel_at !== null }
  }

  /** Um reembolso cita o pagamento; a assinatura é registrada pela fatura. Encontra a referência que gravamos. */
  const referenciaDe = async (pagamento: string) => {
    const r = await stripe.invoicePayments.list({ payment: { type: 'payment_intent', payment_intent: pagamento }, limit: 1 })
    return idDe(r.data[0]?.invoice) ?? pagamento
  }

  return {
    nome: 'stripe',
    async criarCompra({ pessoa, plano, documento, clienteExterno, salvarCliente }) {
      if (!plano.id_externo) throw new Erro(503, 'indisponivel', 'Este plano ainda não foi ligado ao meio de pagamento.')
      let customer = clienteExterno
      if (!customer) {
        const doc = documento?.toUpperCase().replace(/[^0-9A-Z]/g, '')
        customer = (await stripe.customers.create({
          email: pessoa.email, name: pessoa.nome ?? undefined, preferred_locales: [plano.moeda === 'BRL' ? 'pt-BR' : 'en'],
          tax_id_data: doc ? [{ type: doc.length === 11 ? 'br_cpf' : 'br_cnpj', value: doc }] : undefined,
          metadata: { usuario: pessoa.id },
        }, { idempotencyKey: `cliente-${pessoa.id}-${doc ? 'br' : 'ex'}` })).id
        await salvarCliente(customer)
      }
      const metadata = { usuario: pessoa.id, plano: plano.codigo }
      const assinatura = plano.tipo === 'assinatura'
      const s = await stripe.checkout.sessions.create({
        mode: assinatura ? 'subscription' : 'payment',
        customer, client_reference_id: pessoa.id, metadata,
        line_items: [{ price: plano.id_externo, quantity: 1 }],
        locale: plano.moeda === 'BRL' ? 'pt-BR' : 'auto',
        adaptive_pricing: { enabled: false }, // o preço em real não é convertido para outra moeda
        ...(assinatura ? { subscription_data: { metadata } } : { payment_intent_data: { metadata } }),
        ...(assinatura && pix && plano.moeda === 'BRL' ? {
          payment_method_options: { pix: { mandate_options: { amount: plano.preco_centavos, payment_schedule: plano.intervalo === 'ano' ? 'yearly' : 'monthly' } } },
        } : {}),
        success_url: `${cfg.paginaConta}?compra=ok`, cancel_url: `${cfg.paginaConta}?compra=cancelada`,
      })
      if (!s.url) throw new Erro(503, 'indisponivel', 'O meio de pagamento não respondeu. Tente de novo.')
      return s.url
    },
    async cancelarNoFim(externa, cancelar) {
      return [eventoDe(await stripe.subscriptions.update(externa, { cancel_at_period_end: cancelar }))]
    },
    async encerrar(externa) {
      const s = await stripe.subscriptions.retrieve(externa)
      if (s.status !== 'canceled') await stripe.subscriptions.cancel(externa)
    },
    async conferirPreco(plano) {
      if (!plano.id_externo) return 'Informe o identificador do preço na Stripe (price_...).'
      let p: Stripe.Price
      try {
        p = await stripe.prices.retrieve(plano.id_externo)
      } catch {
        return 'Este preço não foi encontrado na Stripe.'
      }
      const intervalo = p.recurring ? (p.recurring.interval_count === 1 ? { month: 'mes', year: 'ano' }[p.recurring.interval as string] ?? 'outro' : 'outro') : null
      if (!p.active) return 'Este preço está desativado na Stripe.'
      if (p.unit_amount !== plano.preco_centavos || p.currency.toUpperCase() !== plano.moeda) return 'O valor ou a moeda é diferente do cadastrado na Stripe.'
      if (intervalo !== plano.intervalo) return 'O intervalo de cobrança é diferente do cadastrado na Stripe.'
      return null
    },
    async lerAviso(req) {
      const corpo = await req.text()
      let ev: Stripe.Event
      try {
        ev = await stripe.webhooks.constructEventAsync(corpo, req.headers.get('stripe-signature') ?? '', segredoAviso)
      } catch {
        throw new Erro(400, 'aviso_invalido', 'Aviso sem assinatura válida.')
      }
      const eventos: Evento[] = []
      switch (ev.type) {
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted':
        case 'customer.subscription.paused':
        case 'customer.subscription.resumed':
          eventos.push(eventoDe(await stripe.subscriptions.retrieve(ev.data.object.id)))
          break
        case 'invoice.paid': {
          const f = ev.data.object
          const externa = idDe(f.parent?.subscription_details?.subscription)
          if (!externa) break
          const s = await stripe.subscriptions.retrieve(externa)
          eventos.push(eventoDe(s))
          if (f.amount_paid > 0 && s.metadata.usuario && s.metadata.plano)
            eventos.push({ tipo: 'pagamento', externo: f.id!, usuario: s.metadata.usuario, plano: s.metadata.plano, valor: f.amount_paid,
              moeda: f.currency.toUpperCase(), assinaturaExterna: externa, pagoEm: new Date((f.status_transitions.paid_at ?? ev.created) * 1000) })
          break
        }
        case 'checkout.session.completed':
        case 'checkout.session.async_payment_succeeded': {
          const s = ev.data.object
          const pagamento = idDe(s.payment_intent)
          if (s.mode === 'payment' && s.payment_status === 'paid' && pagamento && s.metadata?.usuario && s.metadata.plano)
            eventos.push({ tipo: 'pagamento', externo: pagamento, usuario: s.metadata.usuario, plano: s.metadata.plano, valor: s.amount_total ?? 0,
              moeda: (s.currency ?? '').toUpperCase(), assinaturaExterna: null, pagoEm: new Date(ev.created * 1000) })
          break
        }
        case 'charge.refunded': {
          const pagamento = idDe(ev.data.object.payment_intent)
          // "refunded" só é verdadeiro quando o valor inteiro foi devolvido. Reembolso parcial não encerra a licença.
          if (ev.data.object.refunded && pagamento) eventos.push({ tipo: 'reembolso', externo: await referenciaDe(pagamento) })
          break
        }
        case 'charge.dispute.created': {
          const pagamento = idDe(ev.data.object.payment_intent)
          if (pagamento) eventos.push({ tipo: 'contestacao', externo: await referenciaDe(pagamento) })
          break
        }
      }
      return { id: ev.id, tipo: ev.type, eventos }
    },
  }
}
