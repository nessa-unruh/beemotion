import { SignJWT, jwtVerify, importJWK } from 'jose'
import { type Ajustes, type Banco, type Sql, type Tx, compararVersoes, lerAjustes, passouDoLimite } from './banco.ts'
import { b64url, deB64url, ed25519Confere, hmac, hmacConfere, sha256 } from './cripto.ts'
import { type Config } from './config.ts'
import { lerCarteira } from './creditos.ts'
import { Erro } from './erros.ts'

const DIA = 86_400_000
const DESAFIO_MINUTOS = 15

export type Pessoa = { id: string; email: string; nome: string | null; aal: string }
export type Licenca = {
  id: string; usuario_id: string; plano_codigo: string | null; assinatura_id: string | null
  estado: 'ativa' | 'pagamento_pendente' | 'vencida' | 'cancelada' | 'reembolsada'
  valida_ate: Date | null; atualizacoes_ate: Date | null; cancelamento_agendado: boolean
  estado_desde: Date; bloqueada_em: Date | null
}
type Computador = {
  id: string; nome: string; chave_publica: string; sinais: Record<string, string>; ativo: boolean; ativado_em: Date
}

// ---------- Situação ----------

/** Traduz o que está gravado para o que a pessoa pode fazer agora. É o único lugar com essa regra. */
export function situacaoDe(l: Licenca, a: Ajustes, cfg: Config, agora = new Date()) {
  let estado = l.estado
  let fimDoAcesso: number | null = null // quando criar e editar para de valer
  if (estado === 'ativa' && l.valida_ate && l.valida_ate <= agora) {
    // Venceu sem aviso do pagamento. Assinatura que renova sozinha ganha a carência; o resto termina aqui.
    if (l.cancelamento_agendado) estado = 'cancelada'
    else if (l.assinatura_id) estado = 'pagamento_pendente'
    else estado = 'vencida'
    fimDoAcesso = l.valida_ate.getTime() + (estado === 'pagamento_pendente' ? a.carencia_dias * DIA : 0)
  } else if (estado === 'pagamento_pendente') {
    fimDoAcesso = l.estado_desde.getTime() + a.carencia_dias * DIA
  } else if (estado === 'vencida' || estado === 'cancelada') {
    fimDoAcesso = l.estado_desde.getTime()
  }

  const bloqueada = l.bloqueada_em !== null
  const negado = bloqueada || estado === 'reembolsada'
  const completo = !negado && (fimDoAcesso === null || agora.getTime() < fimDoAcesso)
  const exportarAte = !negado && fimDoAcesso !== null ? new Date(fimDoAcesso + a.prazo_exportar_dias * DIA) : null
  const exportar = completo || (exportarAte !== null && agora < exportarAte)

  const conta = { rotulo: 'Abrir minha conta', url: cfg.paginaConta }
  const pagar = { rotulo: 'Regularizar pagamento', url: cfg.paginaConta }
  const assinar = { rotulo: 'Assinar de novo', url: cfg.paginaConta }
  const [mensagem, acao] =
    bloqueada ? ['Sua licença está bloqueada. Fale com o suporte.', cfg.suporte ? { rotulo: 'Falar com o suporte', url: cfg.suporte } : conta]
    : estado === 'ativa' ? [l.cancelamento_agendado ? 'Licença ativa. A renovação foi cancelada.' : 'Licença ativa.', null]
    : estado === 'pagamento_pendente' ? [completo ? 'O pagamento está pendente. Regularize para não perder o acesso.' : 'O pagamento não foi confirmado. A criação de vídeos está pausada.', pagar]
    : estado === 'vencida' ? ['Sua licença venceu. Seus vídeos exportados continuam com você.', assinar]
    : estado === 'cancelada' ? ['Sua assinatura foi cancelada. Seus vídeos exportados continuam com você.', assinar]
    : ['A compra foi reembolsada e a licença foi encerrada.', assinar]

  return {
    estado, bloqueada,
    permissoes: { abrir: !negado, criar_editar: completo, exportar },
    valida_ate: l.valida_ate, exportar_ate: completo ? null : exportarAte,
    cancelamento_agendado: l.cancelamento_agendado, mensagem, acao,
  }
}

export async function lerLicenca(sql: Sql, usuario: string): Promise<Licenca | null> {
  const [l] = await sql<Licenca[]>`select * from public.licencas where usuario_id = ${usuario}`
  return l ?? null
}

const semLicenca = (cfg: Config) => new Erro(403, 'sem_licenca', 'Esta conta ainda não tem uma licença do Beemotion.',
  { acao: { rotulo: 'Ver planos', url: cfg.paginaConta } })

// ---------- Desafio e prova do computador ----------

export async function criarDesafio(cfg: Config, usuario: string) {
  const expira = Date.now() + DESAFIO_MINUTOS * 60_000
  const corpo = `${expira}.${b64url(crypto.getRandomValues(new Uint8Array(16)))}`
  return { desafio: `${corpo}.${await hmac(cfg.segredo, `desafio:${usuario}:${corpo}`)}`, expira_em: new Date(expira) }
}

export type Prova = { chave_publica: string; sinais: Record<string, string>; versao_app: string; desafio: string; assinatura: string }

async function conferirProva(cfg: Config, a: Ajustes, pessoa: Pessoa, acao: 'ativar' | 'renovar', p: Prova) {
  const partes = p.desafio.split('.')
  const corpo = `${partes[0]}.${partes[1]}`
  if (partes.length !== 3 || !(Number(partes[0]) > Date.now()) ||
      !(await hmacConfere(cfg.segredo, `desafio:${pessoa.id}:${corpo}`, partes[2])))
    throw new Erro(409, 'desafio_invalido', 'A verificação do computador expirou. Tente de novo.')
  if (!(await ed25519Confere(p.chave_publica, `beemotion-v1\n${acao}\n${p.desafio}\n${pessoa.id}`, p.assinatura)))
    throw new Erro(422, 'dados_invalidos', 'A assinatura do computador não confere.', { campos: ['assinatura'] })
  if (compararVersoes(p.versao_app, a.versao_minima) < 0)
    throw new Erro(426, 'versao_antiga', 'Esta versão do Beemotion não é mais aceita. Atualize para continuar.', { versao_minima: a.versao_minima })
}

/** O sinal já chega em SHA-256. Aqui ele é misturado com o segredo do servidor antes de ser gravado. */
async function protegerSinais(cfg: Config, sinais: Record<string, string>) {
  return Object.fromEntries(await Promise.all(
    Object.entries(sinais).map(async ([n, v]) => [n, await hmac(cfg.segredo, `sinal:${n}:${v}`)]))) as Record<string, string>
}

export function mesmoComputador(a: Record<string, string>, b: Record<string, string>) {
  const comuns = Object.keys(a).filter((k) => k in b)
  const iguais = comuns.filter((k) => a[k] === b[k]).length
  return iguais >= 2 && iguais > comuns.length / 2
}

// ---------- Trocas ----------

export async function lerTrocas(sql: Sql, a: Ajustes, licenca: string) {
  const [l] = await sql`
    with mes as (select date_trunc('month', now() at time zone 'America/Sao_Paulo') as m)
    select (select count(*)::int from public.trocas_computador, mes
              where licenca_id = ${licenca} and criado_em >= m at time zone 'America/Sao_Paulo') as usadas,
           (select count(*)::int from interno.trocas_extras, mes
              where licenca_id = ${licenca} and criado_em >= m at time zone 'America/Sao_Paulo') as extras,
           (select (m + interval '1 month') at time zone 'America/Sao_Paulo' from mes) as renova_em`
  const limite = a.trocas_por_mes + l.extras
  return { limite, usadas: l.usadas as number, restantes: Math.max(0, limite - l.usadas), renova_em: l.renova_em as Date }
}

// ---------- Ativar e renovar ----------

export async function ativar(sql: Banco, cfg: Config, pessoa: Pessoa, p: Prova & { nome: string; sistema?: string; confirmar_troca: boolean }) {
  const espera = await passouDoLimite(sql, `ativar:${pessoa.id}`, 30, 3600)
  if (espera) throw new Erro(429, 'muitas_tentativas', 'Muitas tentativas de ativação. Aguarde um pouco.', { espera })
  const a = await lerAjustes(sql)
  await conferirProva(cfg, a, pessoa, 'ativar', p)
  const sinais = await protegerSinais(cfg, p.sinais)

  return await sql.begin(async (tx) => {
    // O bloqueio da linha põe duas ativações simultâneas em fila.
    const [lic] = await tx<Licenca[]>`select * from public.licencas where usuario_id = ${pessoa.id} for update`
    if (!lic) throw semLicenca(cfg)
    if (!situacaoDe(lic, a, cfg).permissoes.abrir) return await montarResposta(tx, cfg, a, pessoa, lic, null, p)

    // Compara com o último computador, ativo ou não: liberar pelo site não zera a contagem.
    const [ultimo] = await tx<Computador[]>`
      select * from public.computadores where licenca_id = ${lic.id} order by ativado_em desc, criado_ordem desc limit 1`
    const mesmo = ultimo && mesmoComputador(ultimo.sinais, sinais)
    let pc: Computador
    if (mesmo) {
      // Mesmo aparelho, ainda que o aplicativo tenha sido reinstalado e criado outra chave.
      ;[pc] = await tx<Computador[]>`
        update public.computadores set ativo = true, desativado_em = null, motivo_desativacao = null, visto_em = now(),
          chave_publica = ${p.chave_publica}, sinais = ${tx.json(sinais)}, nome = ${p.nome},
          sistema = ${p.sistema ?? null}, versao_app = ${p.versao_app}
        where id = ${ultimo.id} returning *`
    } else {
      if (ultimo) {
        const trocas = await lerTrocas(tx, a, lic.id)
        if (trocas.restantes === 0)
          throw new Erro(403, 'limite_de_trocas', `Você já usou as ${trocas.limite} trocas de computador deste mês.`,
            { limite: trocas.limite, proxima_troca_em: trocas.renova_em, computador_atual: ultimo.ativo ? ultimo.nome : null })
        if (!p.confirmar_troca)
          throw new Erro(409, 'troca_necessaria', ultimo.ativo
            ? `Sua licença está ativa em "${ultimo.nome}". Se continuar, aquele computador perde o acesso.`
            : `Este não é o último computador usado ("${ultimo.nome}"). Continuar conta como uma troca.`,
            { computador_atual: ultimo.nome, ativo_desde: ultimo.ativado_em, trocas_restantes: trocas.restantes })
        await desativar(tx, lic.id, 'troca')
      }
      ;[pc] = await tx<Computador[]>`
        insert into public.computadores (licenca_id, usuario_id, nome, sistema, versao_app, chave_publica, sinais)
        values (${lic.id}, ${pessoa.id}, ${p.nome}, ${p.sistema ?? null}, ${p.versao_app}, ${p.chave_publica}, ${tx.json(sinais)}) returning *`
      if (ultimo) {
        await tx`insert into public.trocas_computador (licenca_id, usuario_id, computador_antigo, computador_novo)
                 values (${lic.id}, ${pessoa.id}, ${ultimo.id}, ${pc.id})`
        await tx`insert into interno.emails (para, modelo, dados) values (${pessoa.email}, 'troca_computador',
                 ${tx.json({ antigo: ultimo.nome, novo: p.nome })})`
      }
    }
    return await montarResposta(tx, cfg, a, pessoa, lic, pc, p)
  })
}

export async function desativar(sql: Sql, licenca: string, motivo: 'troca' | 'liberado' | 'suporte') {
  const r = await sql`update public.computadores set ativo = false, desativado_em = now(), motivo_desativacao = ${motivo}
                      where licenca_id = ${licenca} and ativo`
  return r.count > 0
}

const substituido = () => new Erro(403, 'computador_substituido', 'Este computador não está mais ativo na sua conta. Entre de novo para usá-lo.')

export async function renovar(sql: Banco, cfg: Config, pessoa: Pessoa, p: Prova) {
  const a = await lerAjustes(sql)
  await conferirProva(cfg, a, pessoa, 'renovar', p)
  const sinais = await protegerSinais(cfg, p.sinais)
  return await sql.begin(async (tx) => {
    const lic = await lerLicenca(tx, pessoa.id)
    if (!lic) throw semLicenca(cfg)
    if (!situacaoDe(lic, a, cfg).permissoes.abrir) return await montarResposta(tx, cfg, a, pessoa, lic, null, p)
    const [pc] = await tx<Computador[]>`select * from public.computadores where licenca_id = ${lic.id} and ativo for update`
    if (!pc || pc.chave_publica !== p.chave_publica) throw substituido()
    if (!mesmoComputador(pc.sinais, sinais))
      throw new Erro(401, 'computador_diferente', 'O Beemotion foi aberto em outro computador. Entre de novo na sua conta.')
    await tx`update public.computadores set visto_em = now(), versao_app = ${p.versao_app}, sinais = ${tx.json({ ...pc.sinais, ...sinais })} where id = ${pc.id}`
    return await montarResposta(tx, cfg, a, pessoa, lic, pc, p)
  })
}

async function montarResposta(tx: Tx, cfg: Config, a: Ajustes, pessoa: Pessoa, lic: Licenca, pc: Computador | null, p: Prova) {
  const situacao = situacaoDe(lic, a, cfg)
  const licenca = await new SignJWT({
    lic: lic.id, pc: pc?.id ?? null, chave: await sha256(deB64url(p.chave_publica)),
    estado: situacao.estado, permissoes: situacao.permissoes, desafio: p.desafio,
  }).setProtectedHeader({ alg: 'EdDSA', kid: cfg.licenca.kid }).setIssuer('beemotion').setAudience('beemotion-app')
    .setSubject(pessoa.id).setIssuedAt().setExpirationTime(`${a.licenca_minutos}m`).sign(cfg.licenca.privada)
  return {
    licenca, proximo_desafio: (await criarDesafio(cfg, pessoa.id)).desafio, agora: new Date(), situacao,
    plano: await lerPlano(tx, lic.plano_codigo),
    computador: pc && { id: pc.id, nome: pc.nome, ativo_desde: pc.ativado_em },
    trocas: await lerTrocas(tx, a, lic.id),
    creditos: await lerCarteira(tx, pessoa.id),
  }
}

export async function lerPlano(sql: Sql, codigo: string | null) {
  if (!codigo) return null
  const [p] = await sql`select codigo, nome from public.planos where codigo = ${codigo}`
  return p ? { codigo: p.codigo as string, nome: p.nome as string } : null
}

/** Usada pelos recursos do servidor: confere a assinatura e, no banco, se o computador ainda é o ativo. */
export async function exigirLicenca(sql: Sql, cfg: Config, pessoa: Pessoa, token: string | undefined, permissao: 'abrir' | 'criar_editar' | 'exportar') {
  const invalida = () => new Erro(401, 'licenca_invalida', 'A licença deste computador precisa ser renovada.')
  if (!token) throw invalida()
  let dados
  try {
    dados = (await jwtVerify(token, await importJWK(cfg.licenca.publica, 'EdDSA'),
      { algorithms: ['EdDSA'], issuer: 'beemotion', audience: 'beemotion-app', subject: pessoa.id })).payload
  } catch {
    throw invalida()
  }
  const lic = await lerLicenca(sql, pessoa.id)
  if (!lic) throw semLicenca(cfg)
  const s = situacaoDe(lic, await lerAjustes(sql), cfg)
  if (!s.permissoes[permissao]) throw new Erro(403, 'licenca_sem_permissao', s.mensagem, { situacao: s })
  if (typeof dados.pc !== 'string') throw invalida()
  const [pc] = await sql`select chave_publica from public.computadores where id = ${dados.pc} and licenca_id = ${lic.id} and ativo`
  if (!pc || (await sha256(deB64url(pc.chave_publica))) !== dados.chave) throw substituido()
}
