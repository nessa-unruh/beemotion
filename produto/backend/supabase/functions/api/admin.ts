import { Hono } from 'hono'
import { z } from 'zod'
import { type Contexto, type Deps, corpo } from './app.ts'
import { type Tx, lerAjustes } from './banco.ts'
import { ajustar, creditar, lerCarteira } from './creditos.ts'
import { Erro } from './erros.ts'
import { type Licenca, desativar, lerLicenca, lerTrocas, situacaoDe } from './licenca.ts'
import { type Plano } from './pagamentos.ts'
import { cadastrarVersao } from './versoes.ts'

const uuid = z.uuid()
const motivo = z.string().trim().min(3).max(500)
const inteiro = (min: number, max: number) => z.number().int().min(min).max(max)
const numeroVersao = z.string().regex(/^\d{1,5}\.\d{1,5}\.\d{1,5}$/)

const LIMITES_CONFIG: Record<string, z.ZodType> = {
  trocas_por_mes: inteiro(0, 31), carencia_dias: inteiro(0, 60), prazo_exportar_dias: inteiro(0, 90), versao_minima: numeroVersao,
  reserva_minutos: inteiro(1, 120),
}

const esquemaAcao = z.discriminatedUnion('acao', [
  z.object({ acao: z.literal('liberar_computador'), motivo }),
  z.object({ acao: z.literal('troca_extra'), motivo }),
  z.object({ acao: z.literal('bloquear'), motivo }),
  z.object({ acao: z.literal('desbloquear'), motivo }),
  z.object({ acao: z.literal('ajustar_creditos'), motivo, quantidade: inteiro(-100000, 100000).refine((n) => n !== 0) }),
  z.object({ acao: z.literal('creditos_cortesia'), motivo, quantidade: inteiro(1, 100000) }),
  // null significa acesso vitalício; um número significa uma licença temporária.
  z.object({ acao: z.literal('licenca_cortesia'), motivo, dias: inteiro(1, 3650).nullable() }),
])
// O papel "suporte" só faz o que resolve atendimento e não mexe em dinheiro nem em acesso.
const DO_SUPORTE = ['liberar_computador', 'troca_extra']

const esquemaPlano = z.object({
  nome: z.string().trim().min(2).max(80), tipo: z.enum(['assinatura', 'unico', 'creditos']), intervalo: z.enum(['mes', 'ano']).nullable(),
  moeda: z.enum(['BRL', 'USD']), preco_centavos: inteiro(50, 100_000_00).nullable(), creditos: inteiro(0, 1_000_000),
  meses_atualizacao: inteiro(1, 120).nullable(), id_externo: z.string().max(100).nullable(), ativo: z.boolean(), ordem: inteiro(0, 999), motivo,
}).refine((p) => (p.tipo === 'assinatura') === (p.intervalo !== null), { path: ['intervalo'] })
  .refine((p) => p.tipo !== 'creditos' || p.creditos > 0, { path: ['creditos'] })
  .refine((p) => !p.ativo || p.preco_centavos !== null, { path: ['preco_centavos'] })

const esquemaVersao = z.object({
  numero: numeroVersao, plataforma: z.enum(['win-x64']), arquivo: z.string().min(1).max(200), tamanho: z.number().int().positive(),
  sha512: z.string().regex(/^[A-Za-z0-9+/]{86}==$/), assinatura: z.string().regex(/^[A-Za-z0-9_-]{86}$/), notas: z.string().max(5000), motivo,
})

export function rotasAdmin({ sql, cfg, provedor }: Deps) {
  const r = new Hono<Contexto>()

  r.use('*', async (c, prox) => {
    const pessoa = c.get('pessoa')
    const [a] = await sql`select papel from interno.administradores where usuario_id = ${pessoa.id}`
    if (!a) throw new Erro(403, 'sem_permissao', 'Esta conta não tem acesso à administração.')
    if (cfg.adminExigeDuasEtapas && pessoa.aal !== 'aal2')
      throw new Erro(403, 'duas_etapas_necessaria', 'Confirme o código do aplicativo autenticador para entrar na administração.')
    c.set('papel', a.papel)
    await prox()
  })
  const soDono = (papel: string) => { if (papel !== 'dono') throw new Erro(403, 'sem_permissao', 'Só o papel "dono" pode fazer isso.') }
  const registrar = (tx: Tx, admin: string, acao: string, usuario: string | null, motivo: string, detalhes: object = {}) =>
    tx`insert into interno.acoes_admin (admin_id, acao, usuario_id, motivo, detalhes) values (${admin}, ${acao}, ${usuario}, ${motivo}, ${tx.json(JSON.parse(JSON.stringify(detalhes)))})`

  r.get('/eu', (c) => c.json({ email: c.get('pessoa').email, papel: c.get('papel') }))

  r.get('/resumo', async (c) => {
    const [n] = await sql`select
      (select count(*)::int from public.perfis) as contas,
      (select count(*)::int from public.licencas where estado = 'ativa' and bloqueada_em is null and (valida_ate is null or valida_ate > now())) as licencas_ativas,
      (select count(*)::int from public.licencas where estado = 'pagamento_pendente') as pagamentos_pendentes,
      (select count(*)::int from public.computadores where ativo and visto_em > now() - interval '1 day') as computadores_hoje,
      (select count(*)::int from interno.lista_espera) as lista_de_espera,
      (select count(*)::int from interno.emails where enviado_em is null) as emails_na_fila`
    const contestacoes = await sql`select ev.id_externo as evento, ev.recebido_em, x->>'externo' as pagamento, p.usuario_id, pf.email
      from interno.eventos_pagamento ev cross join lateral jsonb_array_elements(ev.resumo) x
      left join interno.pagamentos p on p.provedor = ev.provedor and p.id_externo = x->>'externo' left join public.perfis pf on pf.id = p.usuario_id
      where x->>'tipo' = 'contestacao' order by ev.recebido_em desc limit 20`
    return c.json({ ...n, contestacoes })
  })

  // Calendário em Brasília e cadastros no Auth (inclusive antes do primeiro login).
  r.get('/analytics', async (c) => {
    const dias = z.coerce.number().int().refine((n) => [7, 30, 90].includes(n)).parse(c.req.query('dias') ?? '30')
    const serie = await sql`with calendario as (
      select generate_series((now() at time zone 'America/Sao_Paulo')::date - (${dias}::int - 1),
        (now() at time zone 'America/Sao_Paulo')::date, '1 day'::interval)::date as dia
    ), novos as (
      select (created_at at time zone 'America/Sao_Paulo')::date as dia, count(*)::int as total
      from auth.users where created_at >= ((now() at time zone 'America/Sao_Paulo')::date - (${dias}::int - 1))::timestamp at time zone 'America/Sao_Paulo'
      and not exists (select 1 from interno.administradores a where a.usuario_id = auth.users.id)
      group by 1
    )
    select to_char(calendario.dia, 'YYYY-MM-DD') as dia, coalesce(novos.total, 0)::int as cadastros
    from calendario left join novos using(dia) order by calendario.dia`
    return c.json({ dias, fuso: 'America/Sao_Paulo', cadastros: serie.reduce((s, d) => s + Number(d.cadastros), 0), serie, trafego: null })
  })

  r.get('/clientes', async (c) => {
    const busca = (c.req.query('busca') ?? '').trim().slice(0, 100)
    const filtro = `%${busca.replace(/[\\%_]/g, (m) => '\\' + m)}%`
    const clientes = await sql`select p.id, p.email, p.nome, p.criado_em, l.estado, l.valida_ate, l.bloqueada_em, pc.nome as computador
      from public.perfis p left join public.licencas l on l.usuario_id = p.id left join public.computadores pc on pc.licenca_id = l.id and pc.ativo
      where ${busca} = '' or p.email ilike ${filtro} or p.nome ilike ${filtro} order by p.criado_em desc limit 50`
    return c.json({ clientes })
  })

  r.get('/clientes/:id', async (c) => {
    const id = uuid.parse(c.req.param('id'))
    const [perfil] = await sql`select * from public.perfis where id = ${id}`
    if (!perfil) throw new Erro(404, 'nao_encontrado', 'Cliente não encontrado.')
    const lic = await lerLicenca(sql, id)
    const a = await lerAjustes(sql)
    return c.json({
      perfil,
      licenca: lic && { id: lic.id, plano: lic.plano_codigo, situacao: situacaoDe(lic, a, cfg), trocas: await lerTrocas(sql, a, lic.id) },
      computadores: await sql`select id, nome, sistema, versao_app, ativo, ativado_em, visto_em, desativado_em, motivo_desativacao
        from public.computadores where usuario_id = ${id} order by ativado_em desc limit 20`,
      assinaturas: await sql`select plano_codigo, provedor, id_externo, status, periodo_fim, cancelar_no_fim, criado_em from public.assinaturas where usuario_id = ${id} order by criado_em desc`,
      pagamentos: await sql`select plano_codigo, provedor, id_externo, valor_centavos, moeda, pago_em, reembolsado_em from interno.pagamentos where usuario_id = ${id} order by pago_em desc limit 50`,
      creditos: await lerCarteira(sql, id),
      movimentacoes: await sql`select tipo, quantidade, saldo_depois, descricao, criado_em from public.movimentacoes where usuario_id = ${id} order by id desc limit 50`,
      acoes: await sql`select a.acao, a.motivo, a.detalhes, a.criado_em, p.email as admin from interno.acoes_admin a left join public.perfis p on p.id = a.admin_id where a.usuario_id = ${id} order by a.id desc limit 50`,
    })
  })

  r.post('/clientes/:id/acoes', async (c) => {
    const id = uuid.parse(c.req.param('id'))
    const p = await corpo(c, esquemaAcao)
    if (!DO_SUPORTE.includes(p.acao)) soDono(c.get('papel'))
    await sql.begin(async (tx) => {
      const [perfil] = await tx`select 1 from public.perfis where id = ${id}`
      if (!perfil) throw new Erro(404, 'nao_encontrado', 'Cliente não encontrado.')
      const [lic] = await tx<Licenca[]>`select * from public.licencas where usuario_id = ${id} for update`
      if (p.acao === 'ajustar_creditos') await ajustar(tx, id, p.quantidade, `Ajuste do suporte: ${p.motivo}`)
      else if (p.acao === 'creditos_cortesia') await creditar(tx, id, 'cortesia', p.quantidade, `Cortesia administrativa: ${p.motivo}`, `admin:${crypto.randomUUID()}`)
      else if (p.acao === 'licenca_cortesia') {
        const [viva] = await tx`select 1 from public.assinaturas where usuario_id = ${id} and status in ('ativa', 'pendente')`
        if (viva) throw new Erro(409, 'ja_tem_licenca', 'Este cliente já tem uma assinatura em andamento.')
        const [concedida] = await tx`insert into public.licencas (usuario_id, estado, valida_ate)
          values (${id}, 'ativa', now() + make_interval(days => ${p.dias}::int))
          on conflict (usuario_id) do update set estado = 'ativa', estado_desde = now(), valida_ate = excluded.valida_ate, plano_codigo = null,
            assinatura_id = null, atualizacoes_ate = null, cancelamento_agendado = false, atualizado_em = now()
          where not (public.licencas.estado = 'ativa' and (public.licencas.valida_ate is null or public.licencas.plano_codigo is not null))
          returning id`
        if (!concedida) throw new Erro(409, 'ja_tem_licenca', 'Este cliente já tem uma licença paga ou vitalícia ativa.')
      } else {
        if (!lic) throw new Erro(409, 'sem_licenca', 'Este cliente não tem licença.')
        if (p.acao === 'liberar_computador' && !(await desativar(tx, lic.id, 'suporte'))) throw new Erro(409, 'sem_computador', 'Não há computador ativo.')
        if (p.acao === 'troca_extra') await tx`insert into interno.trocas_extras (licenca_id) values (${lic.id})`
        if (p.acao === 'bloquear') await tx`update public.licencas set bloqueada_em = coalesce(bloqueada_em, now()), atualizado_em = now() where id = ${lic.id}`
        if (p.acao === 'desbloquear') await tx`update public.licencas set bloqueada_em = null, atualizado_em = now() where id = ${lic.id}`
      }
      const { acao, motivo, ...detalhes } = p
      await registrar(tx, c.get('pessoa').id, acao, id, motivo, detalhes)
    })
    return c.json({ ok: true })
  })

  r.get('/configuracoes', async (c) => c.json({ configuracoes: await sql`select * from interno.configuracoes where chave not in ('licenca_minutos', 'renovar_a_cada_s', 'tolerancia_sem_internet_s', 'creditos_cortesia') order by chave` }))
  r.put('/configuracoes/:chave', async (c) => {
    soDono(c.get('papel'))
    const chave = c.req.param('chave')
    const p = await corpo(c, z.object({ valor: z.unknown(), motivo }))
    if (!Object.hasOwn(LIMITES_CONFIG, chave)) throw new Erro(404, 'nao_encontrado', 'Configuração desconhecida.')
    const valor = LIMITES_CONFIG[chave].safeParse(p.valor)
    if (!valor.success) throw new Erro(422, 'dados_invalidos', 'Valor fora do permitido.', { campos: ['valor'] })
    await sql.begin(async (tx) => {
      const [antes] = await tx`select valor from interno.configuracoes where chave = ${chave} for update`
      await tx`update interno.configuracoes set valor = ${tx.json(valor.data as never)} where chave = ${chave}`
      await registrar(tx, c.get('pessoa').id, 'configurar', null, p.motivo, { chave, antes: antes.valor, depois: valor.data })
    })
    return c.json({ ok: true })
  })

  r.get('/planos', async (c) => c.json({ planos: await sql`select * from public.planos order by ordem, codigo` }))
  r.put('/planos/:codigo', async (c) => {
    soDono(c.get('papel'))
    const codigo = z.string().regex(/^[a-z0-9-]{2,60}$/).parse(c.req.param('codigo'))
    const { motivo, ...p } = await corpo(c, esquemaPlano)
    if (p.ativo && p.tipo === 'assinatura') throw new Erro(422, 'dados_invalidos', 'Novas licenças do Beemotion são vitalícias, com pagamento único.')
    if (p.ativo && !provedor) throw new Erro(503, 'indisponivel', 'O pagamento está desligado. Cadastre o plano como inativo.')
    const problema = p.ativo ? await provedor!.conferirPreco({ codigo, ...p } as Plano) : null
    if (problema) throw new Erro(422, 'dados_invalidos', problema, { campos: ['id_externo'] })
    await sql.begin(async (tx) => {
      const [antes] = await tx`select * from public.planos where codigo = ${codigo} for update`
      if (antes && (antes.tipo !== p.tipo || antes.moeda !== p.moeda || antes.intervalo !== p.intervalo))
        throw new Erro(409, 'ja_existe', 'Tipo, moeda e intervalo não mudam depois de criados. Crie outro código e desative este.')
      const linha = { codigo, ...p }
      await tx`insert into public.planos ${tx(linha)} on conflict (codigo) do update set nome = excluded.nome, preco_centavos = excluded.preco_centavos,
        creditos = excluded.creditos, meses_atualizacao = excluded.meses_atualizacao, id_externo = excluded.id_externo, ativo = excluded.ativo, ordem = excluded.ordem`
      await registrar(tx, c.get('pessoa').id, 'salvar_plano', null, motivo, { antes: antes ?? null, depois: linha })
    })
    return c.json({ ok: true })
  })

  r.get('/versoes', async (c) => c.json({ versoes: (await sql`select * from interno.versoes order by ordem desc limit 50`).map((v) => ({ ...v, tamanho: Number(v.tamanho) })) }))
  r.post('/versoes', async (c) => {
    soDono(c.get('papel'))
    const { motivo, ...v } = await corpo(c, esquemaVersao)
    await sql.begin(async (tx) => {
      await cadastrarVersao(tx, cfg, v)
      await registrar(tx, c.get('pessoa').id, 'cadastrar_versao', null, motivo, { numero: v.numero })
    })
    return c.json({ ok: true }, 201)
  })
  r.post('/versoes/:id/publicar', async (c) => {
    soDono(c.get('papel'))
    const id = uuid.parse(c.req.param('id'))
    const p = await corpo(c, z.object({ publicar: z.boolean(), motivo }))
    await sql.begin(async (tx) => {
      const [v] = await tx`update interno.versoes set publicada_em = ${p.publicar ? new Date() : null} where id = ${id} returning numero`
      if (!v) throw new Erro(404, 'nao_encontrado', 'Versão não encontrada.')
      await registrar(tx, c.get('pessoa').id, p.publicar ? 'publicar_versao' : 'retirar_versao', null, p.motivo, { numero: v.numero })
    })
    return c.json({ ok: true })
  })

  r.get('/acoes', async (c) => c.json({ acoes: await sql`select a.id::int, a.acao, a.motivo, a.detalhes, a.criado_em, a.usuario_id, p.email as admin, u.email as cliente
    from interno.acoes_admin a left join public.perfis p on p.id = a.admin_id left join public.perfis u on u.id = a.usuario_id order by a.id desc limit 100` }))
  r.get('/lista-de-espera', async (c) => {
    soDono(c.get('papel'))
    return c.json({ pessoas: await sql`select * from interno.lista_espera order by consentimento_em desc limit 5000` })
  })
  return r
}
