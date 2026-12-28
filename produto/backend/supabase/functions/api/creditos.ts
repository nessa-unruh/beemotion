import { type Banco, type Sql, type Tx, lerAjustes } from './banco.ts'
import { Erro } from './erros.ts'

// Regra (seção 16.2): reserva, gera e só então desconta. Se der erro, os créditos voltam.
// Toda alteração trava a linha da carteira, então o saldo nunca fica negativo nem é gasto duas vezes.

async function travar(tx: Tx, usuario: string) {
  await tx`insert into public.carteiras (usuario_id) values (${usuario}) on conflict do nothing`
  const [c] = await tx`select saldo, reservado from public.carteiras where usuario_id = ${usuario} for update`
  return c as unknown as { saldo: number; reservado: number }
}

async function gravar(tx: Tx, usuario: string, saldo: number, reservado: number,
  mov: { tipo: string; quantidade: number; descricao: string; referencia?: string }) {
  await tx`update public.carteiras set saldo = ${saldo}, reservado = ${reservado}, atualizado_em = now() where usuario_id = ${usuario}`
  await tx`insert into public.movimentacoes (usuario_id, tipo, quantidade, saldo_depois, descricao, referencia)
           values (${usuario}, ${mov.tipo}, ${mov.quantidade}, ${saldo}, ${mov.descricao}, ${mov.referencia ?? null})`
}

export async function lerCarteira(sql: Sql, usuario: string) {
  const [c] = await sql`select saldo, reservado from public.carteiras where usuario_id = ${usuario}`
  return { saldo: (c?.saldo ?? 0) as number, reservado: (c?.reservado ?? 0) as number }
}

/** Soma créditos. A mesma referência (pagamento, por exemplo) nunca soma duas vezes. */
export async function creditar(tx: Tx, usuario: string, tipo: 'compra' | 'plano' | 'cortesia', quantidade: number, descricao: string, referencia: string) {
  const c = await travar(tx, usuario)
  const [ja] = await tx`select 1 from public.movimentacoes where tipo = ${tipo} and referencia = ${referencia}`
  if (ja) return false
  await gravar(tx, usuario, c.saldo + quantidade, c.reservado, { tipo, quantidade, descricao, referencia })
  return true
}

/** Retira o que um pagamento reembolsado tinha creditado, até onde houver saldo. Devolve o que faltou. */
export async function estornarCompra(tx: Tx, usuario: string, referencia: string): Promise<number> {
  const c = await travar(tx, usuario)
  const [m] = await tx`select coalesce(sum(quantidade), 0)::int as total from public.movimentacoes
                       where tipo in ('compra', 'plano') and referencia = ${referencia} and usuario_id = ${usuario}`
  const [ja] = await tx`select 1 from public.movimentacoes where tipo = 'estorno' and referencia = ${referencia}`
  if (!m.total || ja) return 0
  const retirado = Math.min(c.saldo, m.total)
  const faltou = m.total - retirado
  await gravar(tx, usuario, c.saldo - retirado, c.reservado,
    { tipo: 'estorno', quantidade: -retirado, descricao: faltou ? `Reembolso (${faltou} créditos já usados)` : 'Reembolso', referencia })
  return faltou
}

export async function ajustar(tx: Tx, usuario: string, quantidade: number, descricao: string) {
  const c = await travar(tx, usuario)
  if (c.saldo + quantidade < 0) throw new Erro(422, 'dados_invalidos', `O saldo disponível é ${c.saldo}.`, { campos: ['quantidade'] })
  await gravar(tx, usuario, c.saldo + quantidade, c.reservado, { tipo: 'ajuste', quantidade, descricao })
}

async function devolverVencidas(tx: Tx, usuario: string) {
  const vencidas = await tx`update interno.reservas_creditos set estado = 'devolvida'
    where usuario_id = ${usuario} and estado = 'aberta' and expira_em < now() returning id, quantidade, descricao`
  for (const r of vencidas) {
    const c = await travar(tx, usuario)
    await gravar(tx, usuario, c.saldo + r.quantidade, c.reservado - r.quantidade,
      { tipo: 'devolucao', quantidade: r.quantidade, descricao: `Tempo esgotado: ${r.descricao}`, referencia: r.id })
  }
}

/** Reserva antes de gerar. `chave` identifica o pedido: repetir a chamada devolve a mesma reserva. */
export function reservar(sql: Banco, usuario: string, quantidade: number, descricao: string, chave: string): Promise<{ id: string; nova: boolean }> {
  return sql.begin(async (tx) => {
    await travar(tx, usuario)
    await devolverVencidas(tx, usuario)
    const [ja] = await tx`select id from interno.reservas_creditos where usuario_id = ${usuario} and chave = ${chave}`
    if (ja) return { id: ja.id as string, nova: false }
    const c = await travar(tx, usuario)
    if (c.saldo < quantidade)
      throw new Erro(402, 'creditos_insuficientes', `São necessários ${quantidade} créditos e você tem ${c.saldo}.`, { necessario: quantidade, saldo: c.saldo })
    const a = await lerAjustes(tx)
    const [r] = await tx`insert into interno.reservas_creditos (usuario_id, chave, quantidade, descricao, expira_em)
      values (${usuario}, ${chave}, ${quantidade}, ${descricao}, now() + make_interval(mins => ${a.reserva_minutos})) returning id`
    await gravar(tx, usuario, c.saldo - quantidade, c.reservado + quantidade, { tipo: 'reserva', quantidade: -quantidade, descricao, referencia: r.id })
    return { id: r.id as string, nova: true }
  }) as Promise<{ id: string; nova: boolean }>
}

/** Fecha a reserva: `deuCerto` desconta de vez; senão, devolve. Chamar de novo não tem efeito. */
export function encerrarReserva(sql: Banco, usuario: string, reserva: string, deuCerto: boolean): Promise<boolean> {
  return sql.begin(async (tx) => {
    const c = await travar(tx, usuario)
    const [r] = await tx`update interno.reservas_creditos set estado = ${deuCerto ? 'consumida' : 'devolvida'}
      where id = ${reserva} and usuario_id = ${usuario} and estado = 'aberta' returning quantidade, descricao`
    if (!r) return false
    await gravar(tx, usuario, c.saldo + (deuCerto ? 0 : r.quantidade), c.reservado - r.quantidade,
      { tipo: deuCerto ? 'consumo' : 'devolucao', quantidade: deuCerto ? 0 : r.quantidade, descricao: r.descricao, referencia: reserva })
    return true
  }) as Promise<boolean>
}
