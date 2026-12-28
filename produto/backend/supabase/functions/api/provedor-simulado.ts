import { type Banco } from './banco.ts'
import { type Config } from './config.ts'
import { hmac, hmacConfere } from './cripto.ts'
import { Erro } from './erros.ts'
import { type Evento, type Plano, type Provedor } from './pagamentos.ts'

/** Pagamento de mentira, só no ambiente local. Produz os mesmos eventos que o provedor real. */
export function provedorSimulado(sql: Banco, cfg: Config): Provedor {
  return {
    nome: 'simulado',
    async criarCompra({ pessoa, plano }) {
      const dados = `${pessoa.id}|${plano.codigo}|${crypto.randomUUID()}`
      return `${cfg.apiUrl}/simulado/pagar?dados=${encodeURIComponent(dados)}&mac=${await hmac(cfg.segredo, `compra:${dados}`)}`
    },
    async cancelarNoFim(externa, cancelar) {
      const [a] = await sql`select * from public.assinaturas where provedor = 'simulado' and id_externo = ${externa}`
      return [{ tipo: 'assinatura', externa, usuario: a.usuario_id, plano: a.plano_codigo, status: 'ativa', periodoFim: a.periodo_fim, cancelarNoFim: cancelar }]
    },
    async encerrar() {},
    async conferirPreco() { return null },
    async lerAviso(req) {
      const corpo = await req.text()
      if (!(await hmacConfere(cfg.segredo, `aviso:${corpo}`, req.headers.get('x-simulado') ?? '')))
        throw new Erro(400, 'aviso_invalido', 'Aviso sem assinatura válida.')
      const a = JSON.parse(corpo)
      const datas = ['periodoFim', 'pagoEm']
      return { ...a, eventos: a.eventos.map((e: object) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, datas.includes(k) && v ? new Date(v) : v]))) }
    },
  }
}

export async function avisoSimulado(cfg: Config, id: string, eventos: Evento[]): Promise<Request> {
  const corpo = JSON.stringify({ id, tipo: 'simulado', eventos })
  return new Request(`${cfg.apiUrl}/v1/pagamentos/aviso`, { method: 'POST', body: corpo, headers: { 'x-simulado': await hmac(cfg.segredo, `aviso:${corpo}`) } })
}

export function eventosDeCompra(usuario: string, plano: Plano, chave: string, agora = new Date()): Evento[] {
  const externa = plano.tipo === 'assinatura' ? `sub_${chave}` : null
  const eventos: Evento[] = []
  if (externa) {
    const fim = new Date(agora)
    fim.setUTCMonth(fim.getUTCMonth() + (plano.intervalo === 'ano' ? 12 : 1))
    eventos.push({ tipo: 'assinatura', externa, usuario, plano: plano.codigo, status: 'ativa', periodoFim: fim, cancelarNoFim: false })
  }
  eventos.push({ tipo: 'pagamento', externo: `pag_${chave}`, usuario, plano: plano.codigo, valor: plano.preco_centavos, moeda: plano.moeda, assinaturaExterna: externa, pagoEm: agora })
  return eventos
}
