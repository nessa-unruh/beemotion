import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { after, before, test } from 'node:test'
import { importJWK } from 'jose'
import { novaChave, subir } from '../local/ambiente.ts'
import { b64url } from '../supabase/functions/api/cripto.ts'
import { encerrarReserva, lerCarteira, reservar } from '../supabase/functions/api/creditos.ts'
import { documentoValido } from '../supabase/functions/api/pagamentos.ts'
import { textoDaVersao } from '../supabase/functions/api/versoes.ts'
import { type Local, PC, avisar, chamar, comprarDireto, criarConta, criarPlanos } from './apoio.ts'

let l: Local
const chavePub = (await novaChave('pub')) as { x: string }
before(async () => { l = await subir({ env: { VERSAO_CHAVE_PUBLICA: chavePub.x } }); await criarPlanos(l) })
after(() => l.fechar())
const dono = async (papel = 'dono') => { const c = await criarConta(l); await l.sql`insert into interno.administradores values (${c.id}, ${papel})`; return c }

test('CPF e CNPJ, inclusive com letras', () => {
  for (const d of ['529.982.247-25', '11.222.333/0001-81', '12.ABC.345/01DE-35']) assert.ok(documentoValido(d), d)
  for (const d of ['529.982.247-26', '111.111.111-11', '11.222.333/0001-82', '12ABC34501DE36', '', '123']) assert.ok(!documentoValido(d), d)
})

test('compra pela página simulada, do pedido à licença', async () => {
  const c = await criarConta(l)
  assert.deepEqual((await chamar(l, '/v1/planos?pais=BR')).corpo.planos.map((p: any) => p.codigo), ['pacote', 'mensal', 'unico'])
  assert.deepEqual((await chamar(l, '/v1/planos?pais=PT')).corpo.planos.map((p: any) => p.codigo), ['monthly'])
  assert.equal((await chamar(l, '/v1/compras', { token: c.token, json: { plano: 'mensal' } })).status, 422, 'preço em real exige CPF ou CNPJ')
  assert.equal((await chamar(l, '/v1/compras', { token: c.token, json: { plano: 'rascunho', cpf_cnpj: '52998224725' } })).status, 404)
  const { url } = (await chamar(l, '/v1/compras', { token: c.token, json: { plano: 'mensal', cpf_cnpj: '529.982.247-25' } })).corpo
  assert.equal((await chamar(l, '/v1/conta', { token: c.token })).corpo.licenca, null)
  const pagar = () => fetch(url, { method: 'POST', body: new URLSearchParams({ r: 'aprovar' }), redirect: 'manual' })
  await pagar(); await pagar()
  const conta = (await chamar(l, '/v1/conta', { token: c.token })).corpo
  assert.equal(conta.licenca.situacao.estado, 'ativa'); assert.equal(conta.creditos.saldo, 10, 'aviso repetido não credita de novo')
  assert.equal((await chamar(l, '/v1/compras', { token: c.token, json: { plano: 'unico', cpf_cnpj: '52998224725' } })).corpo.erro.codigo, 'ja_tem_licenca')
  assert.equal((await fetch(url.replace(c.id, crypto.randomUUID()))).status, 400, 'link adulterado')
})

test('cancelar e retomar a renovação', async () => {
  const c = await criarConta(l); await comprarDireto(l, c.id, 'mensal')
  await chamar(l, '/v1/assinatura/cancelar', { token: c.token, metodo: 'POST' })
  let s = (await chamar(l, '/v1/conta', { token: c.token })).corpo.licenca.situacao
  assert.equal(s.estado, 'ativa'); assert.equal(s.cancelamento_agendado, true)
  await chamar(l, '/v1/assinatura/retomar', { token: c.token, metodo: 'POST' })
  s = (await chamar(l, '/v1/conta', { token: c.token })).corpo.licenca.situacao
  assert.equal(s.cancelamento_agendado, false)
})

test('aviso falso é recusado', async () => {
  const c = await criarConta(l)
  const r = await chamar(l, '/v1/pagamentos/aviso', { json: { id: 'x', eventos: [{ tipo: 'assinatura', usuario: c.id, plano: 'mensal', externa: 'y', status: 'ativa' }] } })
  assert.equal(r.status, 400); assert.equal((await chamar(l, '/v1/conta', { token: c.token })).corpo.licenca, null)
})

test('reembolso de mês antigo não tira o acesso; aviso de assinatura antiga não derruba a nova', async () => {
  const c = await criarConta(l)
  const antiga = await comprarDireto(l, c.id, 'mensal', 'antiga', new Date(Date.now() - 40 * 864e5))
  await comprarDireto(l, c.id, 'mensal', 'nova')
  await avisar(l, [{ tipo: 'reembolso', externo: (antiga[1] as any).externo }])
  await avisar(l, [{ ...(antiga[0] as any), status: 'cancelada' }])
  assert.equal((await chamar(l, '/v1/conta', { token: c.token })).corpo.licenca.situacao.estado, 'ativa')
})

test('créditos: reserva, consumo, devolução, repetição, disputa e reembolso', async () => {
  const c = await criarConta(l); await comprarDireto(l, c.id, 'pacote', 'pc1')
  const saldo = () => lerCarteira(l.sql, c.id)
  assert.equal((await chamar(l, '/v1/conta', { token: c.token })).corpo.licenca, null, 'pacote não dá licença')
  const r = await reservar(l.sql, c.id, 30, 'Imagem', 'p1')
  assert.deepEqual(await reservar(l.sql, c.id, 30, 'Imagem', 'p1'), { id: r.id, nova: false })
  assert.deepEqual(await saldo(), { saldo: 70, reservado: 30 })
  assert.equal(await encerrarReserva(l.sql, c.id, r.id, true), true); assert.equal(await encerrarReserva(l.sql, c.id, r.id, false), false)
  assert.deepEqual(await saldo(), { saldo: 70, reservado: 0 })
  const f = await reservar(l.sql, c.id, 20, 'Voz', 'p2'); await encerrarReserva(l.sql, c.id, f.id, false)
  assert.deepEqual(await saldo(), { saldo: 70, reservado: 0 })
  const paralelas = await Promise.allSettled(Array.from({ length: 10 }, (_, i) => reservar(l.sql, c.id, 20, 'Lote', `l${i}`)))
  assert.equal(paralelas.filter((x) => x.status === 'fulfilled').length, 3); assert.deepEqual(await saldo(), { saldo: 10, reservado: 60 })
  await l.sql`update interno.reservas_creditos set expira_em = now() - interval '1 minute' where usuario_id = ${c.id} and estado = 'aberta'`
  await reservar(l.sql, c.id, 1, 'Imagem', 'p3'); assert.deepEqual(await saldo(), { saldo: 69, reservado: 1 }, 'reserva esquecida volta')
  await avisar(l, [{ tipo: 'reembolso', externo: 'pag_pc1' }]); assert.deepEqual(await saldo(), { saldo: 0, reservado: 1 })
  assert.ok((await chamar(l, '/v1/creditos/historico', { token: c.token })).corpo.movimentacoes.length > 5)
})

test('versões: assinatura conferida, link só com licença, prazo do pagamento único', async () => {
  const adm = await dono(); const c = await criarConta(l)
  const sha512 = createHash('sha512').update('instalador').digest('base64')
  const assinar = async (n: string) => b64url(await crypto.subtle.sign('Ed25519', (await importJWK(chavePub as never, 'EdDSA')) as CryptoKey, new TextEncoder().encode(textoDaVersao('win-x64', n, sha512))))
  const v = { numero: '1.10.0', plataforma: 'win-x64', arquivo: '123', tamanho: 10, sha512, notas: 'n', motivo: 'teste' }
  assert.equal((await chamar(l, '/v1/admin/versoes', { token: adm.token, json: { ...v, assinatura: await assinar('9.9.9') } })).status, 422)
  for (const n of ['1.9.0', '1.10.0']) assert.equal((await chamar(l, '/v1/admin/versoes', { token: adm.token, json: { ...v, numero: n, assinatura: await assinar(n) } })).status, 201)
  const atual = (i: string) => chamar(l, `/v1/versoes/atual?plataforma=win-x64&versao=${i}`)
  assert.equal((await atual('1.9.0')).corpo.atualizar, false, 'rascunho não aparece')
  for (const x of (await chamar(l, '/v1/admin/versoes', { token: adm.token })).corpo.versoes) await chamar(l, `/v1/admin/versoes/${x.id}/publicar`, { token: adm.token, json: { publicar: true, motivo: 'lançar' } })
  assert.equal((await atual('1.9.0')).corpo.versao, '1.10.0', '1.10 é maior que 1.9'); assert.equal((await atual('1.10.0')).corpo.atualizar, false)
  const baixar = () => chamar(l, '/v1/versoes/1.10.0/baixar', { token: c.token, json: { plataforma: 'win-x64' } })
  assert.equal((await baixar()).corpo.erro.codigo, 'sem_licenca')
  await comprarDireto(l, c.id, 'unico')
  const { url } = (await baixar()).corpo
  assert.equal((await fetch(url)).status, 200); assert.equal((await fetch(url.replace('123', '999'))).status, 403)
  await l.sql`update public.licencas set atualizacoes_ate = now() - interval '1 day' where usuario_id = ${c.id}`
  assert.equal((await baixar()).corpo.erro.codigo, 'licenca_sem_permissao')
})

test('administração: acesso, papéis, ações e registro', async () => {
  const adm = await dono(), sup = await dono('suporte'), c = await criarConta(l); await comprarDireto(l, c.id, 'mensal')
  const pc = new PC('A'); await pc.pedir(l, c, 'ativar')
  const agir = (t: string, json: object) => chamar(l, `/v1/admin/clientes/${c.id}/acoes`, { token: t, json })
  assert.equal((await chamar(l, '/v1/admin/resumo', { token: c.token })).corpo.erro.codigo, 'sem_permissao')
  assert.equal((await agir(adm.token, { acao: 'bloquear' })).status, 422, 'motivo obrigatório')
  assert.equal((await agir(sup.token, { acao: 'bloquear', motivo: 'teste' })).status, 403)
  assert.equal((await agir(sup.token, { acao: 'troca_extra', motivo: 'cliente trocou de PC' })).status, 200)
  assert.equal((await chamar(l, '/v1/conta', { token: c.token })).corpo.trocas.limite, 3)
  await agir(adm.token, { acao: 'bloquear', motivo: 'teste' })
  assert.deepEqual((await pc.pedir(l, c, 'renovar')).corpo.situacao.permissoes, { abrir: false, criar_editar: false, exportar: false })
  await agir(adm.token, { acao: 'desbloquear', motivo: 'teste' }); assert.equal((await pc.pedir(l, c, 'renovar')).corpo.situacao.permissoes.abrir, true)
  await agir(adm.token, { acao: 'ajustar_creditos', quantidade: 5, motivo: 'cortesia' })
  assert.equal((await agir(adm.token, { acao: 'ajustar_creditos', quantidade: -999, motivo: 'erro' })).status, 422)
  await agir(sup.token, { acao: 'liberar_computador', motivo: 'pedido' })
  const d = (await chamar(l, `/v1/admin/clientes/${c.id}`, { token: adm.token })).corpo
  assert.equal(d.creditos.saldo, 15); assert.equal(d.acoes.length, 5); assert.equal(d.acoes[0].admin, sup.email); assert.equal(d.computadores[0].ativo, false)
  assert.equal(JSON.stringify(d).includes('chave_publica'), false)
  const ele = (await chamar(l, `/v1/admin/clientes?busca=${encodeURIComponent(c.email.slice(0, 8))}`, { token: adm.token })).corpo.clientes
  assert.equal(ele.length, 1); assert.equal((await chamar(l, '/v1/admin/clientes?busca=%25', { token: adm.token })).corpo.clientes.length, 0, '% não vira coringa')
  const livre = await criarConta(l)
  await chamar(l, `/v1/admin/clientes/${livre.id}/acoes`, { token: adm.token, json: { acao: 'licenca_cortesia', dias: 30, motivo: 'teste com usuária' } })
  assert.equal((await new PC('B').pedir(l, livre, 'ativar')).status, 200)
})

test('administração: configuração e planos', async () => {
  const adm = await dono()
  const put = (c: string, json: object) => chamar(l, `/v1/admin/${c}`, { token: adm.token, metodo: 'PUT', json })
  assert.equal((await put('configuracoes/trocas_por_mes', { valor: -1, motivo: 'teste' })).status, 422)
  assert.equal((await put('configuracoes/inexistente', { valor: 1, motivo: 'teste' })).status, 404)
  assert.equal((await put('configuracoes/carencia_dias', { valor: 5, motivo: 'teste' })).status, 200)
  const p = { nome: 'Anual', tipo: 'assinatura', intervalo: 'ano', moeda: 'BRL', preco_centavos: null, creditos: 0, meses_atualizacao: null, id_externo: null, ativo: true, ordem: 1, motivo: 'teste' }
  assert.equal((await put('planos/anual', p)).status, 422, 'sem preço não ativa')
  assert.equal((await put('planos/anual', { ...p, preco_centavos: 24000 })).status, 422, 'assinatura não pode ser colocada à venda')
  assert.equal((await put('planos/anual', { ...p, preco_centavos: 24000, ativo: false })).status, 200)
  assert.equal((await put('planos/anual', { ...p, preco_centavos: 24000, moeda: 'USD', ativo: false })).status, 409)
  assert.ok((await chamar(l, '/v1/admin/acoes', { token: adm.token })).corpo.acoes.length >= 2)
})

test('lista de espera', async () => {
  const p = { email: 'Ana@Exemplo.com', consentimento: true, versaoConsentimento: '2026-12-26', pagaClaude: 'sim', computador: 'windows', idioma: 'pt-BR', site: '' }
  const enviar = (json: object, ip = '10.0.0.1') => chamar(l, '/v1/lista-de-espera', { json, cabecalhos: { 'x-forwarded-for': ip } })
  assert.equal((await enviar(p)).status, 202); assert.equal((await enviar(p)).status, 202)
  assert.equal((await enviar({ ...p, email: 'robo@x.com', site: 'http://spam' })).status, 202)
  assert.equal((await enviar({ ...p, consentimento: false })).status, 422); assert.equal((await enviar({ ...p, email: 'x' })).status, 422)
  assert.deepEqual((await l.sql`select email from interno.lista_espera`).map((x) => x.email), ['ana@exemplo.com'])
  for (let i = 0; i < 5; i++) await enviar(p)
  const r = await enviar(p); assert.equal(r.status, 429); assert.ok(Number(r.cabecalhos.get('retry-after')) > 0)
  assert.equal((await enviar(p, '10.0.0.2')).status, 202)
})

test('banco: cada pessoa lê só o que é dela, não escreve nada e não vê dados internos', async () => {
  const a = await criarConta(l), b = await criarConta(l)
  for (const c of [a, b]) { await comprarDireto(l, c.id, 'mensal'); await new PC('X').pedir(l, c, 'ativar') }
  const como = <T,>(papel: string, consulta: string) => l.sql.begin(async (tx) => {
    await tx`select set_config('request.jwt.claims', ${JSON.stringify({ sub: a.id })}, true)`
    await tx.unsafe(`set local role ${papel}`)
    return (await tx.unsafe(consulta)) as unknown as T[]
  }) as Promise<T[]>
  for (const t of ['licencas', 'carteiras', 'assinaturas', 'computadores', 'movimentacoes']) {
    const r = await como<{ usuario_id: string }>('authenticated', `select usuario_id from public.${t}`)
    assert.ok(r.length >= 1 && r.every((x) => x.usuario_id === a.id), t)
    await assert.rejects(como('anon', `select usuario_id from public.${t}`), /permission denied/)
  }
  assert.equal((await como('authenticated', 'select id from public.perfis')).length, 1)
  for (const q of ["update public.licencas set valida_ate = '2099-01-01'", 'update public.carteiras set saldo = 9999', 'select sinais from public.computadores',
    'delete from public.computadores', 'select * from interno.administradores', `insert into public.licencas (usuario_id, estado) values ('${a.id}', 'ativa')`, 'select * from public.planos'])
    await assert.rejects(como('authenticated', q), /permission denied/, q)
  // Nenhuma tabela pública pode ficar sem RLS.
  assert.deepEqual([...(await l.sql`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`)], [])
})

test('analytics: cadastros do auth, períodos, proteção administrativa e ausência de tráfego', async () => {
  const admin = await dono()
  const c = await criarConta(l)
  const semPerfil = await chamar(l, '/auth/v1/signup', { json: { email: 'analytics-sem-perfil@teste.local', password: 'senha-de-teste' } })
  assert.equal(semPerfil.status, 200)
  const id = semPerfil.corpo.user.id
  assert.equal((await l.sql`select id from public.perfis where id = ${id}`).length, 0)
  await l.sql`update auth.users set created_at = now() - interval '10 days' where id = ${id}`
  assert.equal((await chamar(l, '/v1/admin/analytics', { token: c.token })).status, 403)
  assert.equal((await chamar(l, '/v1/admin/analytics')).status, 401)
  assert.equal((await chamar(l, '/v1/admin/analytics?dias=100', { token: admin.token })).status, 422)
  const sete = await chamar(l, '/v1/admin/analytics?dias=7', { token: admin.token })
  const trinta = await chamar(l, '/v1/admin/analytics?dias=30', { token: admin.token })
  assert.equal(sete.status, 200)
  assert.equal(trinta.status, 200)
  assert.equal(sete.corpo.serie.length, 7)
  assert.equal(trinta.corpo.serie.length, 30)
  assert.equal(trinta.corpo.cadastros, sete.corpo.cadastros + 1)
  assert.equal(trinta.corpo.trafego, null)
  assert.equal(trinta.corpo.serie.reduce((s: number, d: { cadastros: number }) => s + d.cadastros, 0), trinta.corpo.cadastros)
})

test('cortesias manuais: temporária, vitalícia, créditos, sem concessão automática', async () => {
  const adm = await dono(), sup = await dono('suporte'), c = await criarConta(l), pago = await criarConta(l)
  const agir = (token: string, id: string, json: object) => chamar(l, `/v1/admin/clientes/${id}/acoes`, { token, json })
  const cortesia = { acao: 'licenca_cortesia', dias: 30, motivo: 'teste manual' }
  const conta = async (token: string) => (await chamar(l, '/v1/conta', { token })).corpo
  assert.equal((await conta(c.token)).licenca, null)
  assert.equal((await agir(sup.token, c.id, cortesia)).status, 403)
  assert.equal((await agir(adm.token, c.id, cortesia)).status, 200)
  assert.ok((await conta(c.token)).licenca.situacao.valida_ate)
  assert.equal((await agir(adm.token, c.id, { ...cortesia, dias: null })).status, 200)
  assert.equal((await conta(c.token)).licenca.situacao.valida_ate, null)
  assert.equal((await new PC('Vitalício').pedir(l, c, 'ativar')).status, 200)
  assert.equal((await agir(adm.token, c.id, cortesia)).status, 409)
  const credito = { acao: 'creditos_cortesia', quantidade: 12, motivo: 'bônus manual' }
  assert.equal((await agir(sup.token, c.id, credito)).status, 403)
  assert.equal((await agir(adm.token, c.id, credito)).status, 200)
  assert.equal((await conta(c.token)).creditos.saldo, 12)
  assert.equal((await agir(adm.token, c.id, { ...credito, quantidade: 0 })).status, 422)
  const detalhe = (await chamar(l, `/v1/admin/clientes/${c.id}`, { token: adm.token })).corpo
  assert.equal(detalhe.movimentacoes[0].tipo, 'cortesia')
  assert.equal(detalhe.acoes[0].acao, 'creditos_cortesia')
  await l.sql`update interno.configuracoes set valor = '99'::jsonb where chave = 'creditos_cortesia'`
  try {
    await comprarDireto(l, pago.id, 'unico')
    assert.equal((await conta(pago.token)).licenca.situacao.valida_ate, null)
    assert.equal((await conta(pago.token)).creditos.saldo, 0)
    assert.equal((await agir(adm.token, pago.id, cortesia)).status, 409)
    const config = (await chamar(l, '/v1/admin/configuracoes', { token: adm.token })).corpo.configuracoes
    for (const chave of ['licenca_minutos', 'renovar_a_cada_s', 'tolerancia_sem_internet_s', 'creditos_cortesia']) {
      assert.ok(!config.some((v: any) => v.chave === chave))
      assert.equal((await chamar(l, `/v1/admin/configuracoes/${chave}`, { token: adm.token, metodo: 'PUT', json: { valor: 99, motivo: 'teste' } })).status, 404)
    }
  } finally { await l.sql`update interno.configuracoes set valor = '0'::jsonb where chave = 'creditos_cortesia'` }
})
