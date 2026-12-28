import { type Banco, type Tx, lerAjustes } from './banco.ts'
import { type Config } from './config.ts'
import { creditar, estornarCompra } from './creditos.ts'
import { Erro } from './erros.ts'
import { type Licenca, type Pessoa, situacaoDe } from './licenca.ts'

export type Plano = {
  codigo: string; nome: string; tipo: 'assinatura' | 'unico' | 'creditos'; intervalo: 'mes' | 'ano' | null
  moeda: 'BRL' | 'USD'; preco_centavos: number; creditos: number; meses_atualizacao: number | null; id_externo: string | null
}

/** O que qualquer meio de pagamento precisa informar. Trocar de provedor é escrever outro tradutor para isto. */
export type Evento =
  | { tipo: 'assinatura'; externa: string; usuario: string; plano: string; status: 'ativa' | 'pendente' | 'vencida' | 'cancelada'; periodoFim: Date | null; cancelarNoFim: boolean }
  | { tipo: 'pagamento'; externo: string; usuario: string; plano: string; valor: number; moeda: string; assinaturaExterna: string | null; pagoEm: Date }
  | { tipo: 'reembolso'; externo: string }
  | { tipo: 'contestacao'; externo: string }
  | { tipo: 'ignorado' }

export interface Provedor {
  nome: string
  criarCompra(p: { pessoa: Pessoa; plano: Plano; documento: string | null; clienteExterno: string | null; salvarCliente: (id: string) => Promise<void> }): Promise<string>
  cancelarNoFim(assinaturaExterna: string, cancelar: boolean): Promise<Evento[]>
  encerrar(assinaturaExterna: string): Promise<void>
  /** Confere se o preço cadastrado no provedor é o mesmo mostrado à pessoa. Devolve o problema, ou null. */
  conferirPreco(plano: Plano): Promise<string | null>
  /** Confere a autenticidade do aviso e o traduz. Lança Erro 400 se não for autêntico. */
  lerAviso(req: Request): Promise<{ id: string; tipo: string; eventos: Evento[] }>
}

// ---------- Compra ----------

export async function comprar(sql: Banco, cfg: Config, prov: Provedor, pessoa: Pessoa, codigo: string, documento: string | null) {
  const [plano] = await sql<Plano[]>`select * from public.planos where codigo = ${codigo} and ativo`
  if (!plano) throw new Erro(404, 'nao_encontrado', 'Este plano não está à venda.')
  // Preço em real só para quem tem CPF ou CNPJ (seção 19.0). O número vai ao meio de pagamento e não é gravado aqui.
  if (plano.moeda === 'BRL' && !(documento && documentoValido(documento)))
    throw new Erro(422, 'dados_invalidos', 'Informe um CPF ou CNPJ válido.', { campos: ['cpf_cnpj'] })
  const [lic] = await sql<Licenca[]>`select * from public.licencas where usuario_id = ${pessoa.id}`
  if (plano.tipo !== 'creditos' && lic) {
    const s = situacaoDe(lic, await lerAjustes(sql), cfg)
    if (s.bloqueada) throw new Erro(403, 'licenca_sem_permissao', s.mensagem)
    const [viva] = await sql`select 1 from public.assinaturas where usuario_id = ${pessoa.id} and status in ('ativa', 'pendente') and provedor <> 'cortesia'`
    if (viva || (s.estado === 'ativa' && !lic.valida_ate))
      throw new Erro(409, 'ja_tem_licenca', 'Sua conta já tem uma licença. Veja a situação dela na sua conta.')
  }
  const [cli] = await sql`select id_externo from interno.clientes_pagamento where usuario_id = ${pessoa.id} and provedor = ${prov.nome}`
  return await prov.criarCompra({
    pessoa, plano, documento, clienteExterno: cli?.id_externo ?? null,
    salvarCliente: async (id) => {
      await sql`insert into interno.clientes_pagamento values (${pessoa.id}, ${prov.nome}, ${id})
                on conflict (usuario_id, provedor) do update set id_externo = excluded.id_externo`
    },
  })
}

/** Dígitos verificadores de CPF e de CNPJ, inclusive o CNPJ com letras em vigor desde julho de 2026. */
export function documentoValido(texto: string): boolean {
  const d = texto.toUpperCase().replace(/[.\-/\s]/g, '')
  const digito = (base: string, pesos: number[]) => {
    const resto = [...base].reduce((s, c, i) => s + (c.charCodeAt(0) - 48) * pesos[i], 0) % 11
    return resto < 2 ? 0 : 11 - resto
  }
  const confere = (tam: number, pesos: number[]) => {
    const d1 = digito(d.slice(0, tam), pesos.slice(1))
    return d.slice(tam) === `${d1}${digito(d.slice(0, tam) + d1, pesos)}`
  }
  if (/^(.)\1+$/.test(d)) return false
  if (/^\d{11}$/.test(d)) return confere(9, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2])
  if (/^[0-9A-Z]{12}\d{2}$/.test(d)) return confere(12, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
  return false
}

// ---------- Avisos do meio de pagamento ----------

export async function receberAviso(sql: Banco, prov: Provedor, req: Request) {
  const aviso = await prov.lerAviso(req)
  const encerrar = await sql.begin(async (tx) => {
    // Gravado na mesma transação dos efeitos: se algo falhar, o provedor reenvia e nada fica pela metade.
    const r = await tx`insert into interno.eventos_pagamento (provedor, id_externo, tipo, resumo)
      values (${prov.nome}, ${aviso.id}, ${aviso.tipo}, ${tx.json(JSON.parse(JSON.stringify(aviso.eventos)))}) on conflict do nothing`
    if (r.count === 0) return []
    return await aplicarEventos(tx, prov.nome, aviso.eventos)
  })
  for (const externa of encerrar) await prov.encerrar(externa)
}

/** Aplica os eventos e devolve as assinaturas que precisam ser encerradas no provedor. */
export async function aplicarEventos(tx: Tx, provedor: string, eventos: Evento[]): Promise<string[]> {
  const encerrar: string[] = []
  for (const e of eventos) {
    if (e.tipo === 'assinatura') await aplicarAssinatura(tx, provedor, e)
    else if (e.tipo === 'pagamento') await aplicarPagamento(tx, provedor, e)
    else if (e.tipo === 'reembolso') encerrar.push(...(await aplicarReembolso(tx, provedor, e.externo)))
    // 'contestacao' fica registrada e aparece na administração: bloquear é decisão de pessoa.
  }
  return encerrar
}

async function perfilExiste(tx: Tx, usuario: string) {
  const [p] = await tx`select 1 from public.perfis where id = ${usuario}`
  return !!p
}

const ESTADO = { ativa: 'ativa', pendente: 'pagamento_pendente', vencida: 'vencida', cancelada: 'cancelada', reembolsada: 'reembolsada' } as const

async function aplicarAssinatura(tx: Tx, provedor: string, e: Extract<Evento, { tipo: 'assinatura' }>) {
  if (!(await perfilExiste(tx, e.usuario))) return
  const [ant] = await tx`select id, status from public.assinaturas where provedor = ${provedor} and id_externo = ${e.externa} for update`
  // Reembolso é final: o cancelamento que chega depois dele não muda o estado.
  if (ant?.status === 'reembolsada') return
  const [s] = await tx`
    insert into public.assinaturas (usuario_id, plano_codigo, provedor, id_externo, status, periodo_fim, cancelar_no_fim)
    values (${e.usuario}, ${e.plano}, ${provedor}, ${e.externa}, ${e.status}, ${e.periodoFim}, ${e.cancelarNoFim})
    on conflict (provedor, id_externo) do update set plano_codigo = excluded.plano_codigo, status = excluded.status,
      periodo_fim = excluded.periodo_fim, cancelar_no_fim = excluded.cancelar_no_fim, atualizado_em = now()
    returning id`
  const [lic] = await tx<Licenca[]>`select * from public.licencas where usuario_id = ${e.usuario} for update`
  // Aviso atrasado de uma assinatura antiga não derruba a licença sustentada por outra compra.
  if (lic && lic.assinatura_id !== s.id && e.status !== 'ativa') return
  await gravarLicenca(tx, e.usuario, {
    plano: e.plano, assinatura: s.id, estado: ESTADO[e.status], validaAte: e.periodoFim, atualizacoesAte: null,
    cancelamentoAgendado: e.cancelarNoFim && e.status === 'ativa',
  })
}

async function gravarLicenca(tx: Tx, usuario: string, l: {
  plano: string; assinatura: string | null; estado: string; validaAte: Date | null; atualizacoesAte: Date | null; cancelamentoAgendado: boolean
}) {
  const [r] = await tx`
    insert into public.licencas (usuario_id, plano_codigo, assinatura_id, estado, valida_ate, atualizacoes_ate, cancelamento_agendado)
    values (${usuario}, ${l.plano}, ${l.assinatura}, ${l.estado}, ${l.validaAte}, ${l.atualizacoesAte}, ${l.cancelamentoAgendado})
    on conflict (usuario_id) do update set plano_codigo = excluded.plano_codigo, assinatura_id = excluded.assinatura_id,
      estado_desde = case when public.licencas.estado = excluded.estado then public.licencas.estado_desde else now() end,
      estado = excluded.estado, valida_ate = excluded.valida_ate, atualizacoes_ate = excluded.atualizacoes_ate,
      cancelamento_agendado = excluded.cancelamento_agendado, atualizado_em = now()
    returning id, (xmax = 0) as nova`
  if (r.nova) {
    const { creditos_cortesia } = await lerAjustes(tx)
    if (creditos_cortesia > 0) await creditar(tx, usuario, 'cortesia', creditos_cortesia, 'Créditos de boas-vindas', `boas-vindas:${usuario}`)
  }
}

async function aplicarPagamento(tx: Tx, provedor: string, e: Extract<Evento, { tipo: 'pagamento' }>) {
  if (!(await perfilExiste(tx, e.usuario))) return
  const r = await tx`
    insert into interno.pagamentos (usuario_id, plano_codigo, provedor, id_externo, assinatura_externa, valor_centavos, moeda, pago_em)
    values (${e.usuario}, ${e.plano}, ${provedor}, ${e.externo}, ${e.assinaturaExterna}, ${e.valor}, ${e.moeda}, ${e.pagoEm}) on conflict do nothing`
  if (r.count === 0) return
  const [plano] = await tx<Plano[]>`select * from public.planos where codigo = ${e.plano}`
  if (plano.creditos > 0)
    await creditar(tx, e.usuario, plano.tipo === 'creditos' ? 'compra' : 'plano', plano.creditos, plano.nome, `${provedor}:${e.externo}`)
  if (plano.tipo === 'unico') {
    let ate: Date | null = null
    if (plano.meses_atualizacao) { ate = new Date(e.pagoEm); ate.setUTCMonth(ate.getUTCMonth() + plano.meses_atualizacao) }
    await gravarLicenca(tx, e.usuario, { plano: plano.codigo, assinatura: null, estado: 'ativa', validaAte: null, atualizacoesAte: ate, cancelamentoAgendado: false })
  }
}

async function aplicarReembolso(tx: Tx, provedor: string, externo: string): Promise<string[]> {
  const [p] = await tx`update interno.pagamentos set reembolsado_em = now()
    where provedor = ${provedor} and id_externo = ${externo} and reembolsado_em is null returning *`
  if (!p || !p.usuario_id) return []
  await estornarCompra(tx, p.usuario_id, `${provedor}:${externo}`)
  const [plano] = await tx<Plano[]>`select * from public.planos where codigo = ${p.plano_codigo}`
  if (plano.tipo === 'creditos') return []

  // Só o reembolso do último pagamento encerra a licença. Devolver um mês antigo não tira o acesso atual.
  const [depois] = await tx`select 1 from interno.pagamentos where usuario_id = ${p.usuario_id} and plano_codigo in
    (select codigo from public.planos where tipo <> 'creditos') and pago_em > ${p.pago_em} and reembolsado_em is null`
  if (depois) return []
  if (p.assinatura_externa)
    await tx`update public.assinaturas set status = 'reembolsada', atualizado_em = now() where provedor = ${provedor} and id_externo = ${p.assinatura_externa}`
  await tx`update public.licencas set estado = 'reembolsada', estado_desde = now(), cancelamento_agendado = false, atualizado_em = now()
           where usuario_id = ${p.usuario_id}`
  return p.assinatura_externa ? [p.assinatura_externa] : []
}

// ---------- Cancelar e retomar a renovação ----------

export async function mudarRenovacao(sql: Banco, prov: Provedor, usuario: string, cancelar: boolean) {
  const [s] = await sql`select a.id_externo, a.provedor from public.licencas l join public.assinaturas a on a.id = l.assinatura_id
    where l.usuario_id = ${usuario} and a.status in ('ativa', 'pendente')`
  if (!s) throw new Erro(409, 'sem_assinatura', 'Não há assinatura em andamento nesta conta.')
  if (s.provedor !== prov.nome) throw new Erro(409, 'sem_assinatura', 'Esta assinatura precisa ser alterada pelo suporte.')
  const eventos = await prov.cancelarNoFim(s.id_externo, cancelar)
  await sql.begin((tx) => aplicarEventos(tx, prov.nome, eventos))
}
