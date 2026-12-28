import { type Sql, compararVersoes, lerAjustes } from './banco.ts'
import { type Config } from './config.ts'
import { ed25519Confere, hmac } from './cripto.ts'
import { Erro } from './erros.ts'
import { type Pessoa, lerLicenca, situacaoDe } from './licenca.ts'

export const textoDaVersao = (plataforma: string, versao: string, sha512: string) => `beemotion-versao-v1\n${plataforma}\n${versao}\n${sha512}`

export async function versaoAtual(sql: Sql, plataforma: string, instalada: string) {
  const { versao_minima } = await lerAjustes(sql)
  const obrigatoria = compararVersoes(instalada, versao_minima) < 0
  const [v] = await sql`select * from interno.versoes where plataforma = ${plataforma} and publicada_em is not null order by ordem desc limit 1`
  if (!v || compararVersoes(v.numero, instalada) <= 0) return { atualizar: false, obrigatoria }
  return { atualizar: true, obrigatoria, versao: v.numero, notas: v.notas, tamanho: Number(v.tamanho), sha512: v.sha512, assinatura: v.assinatura, publicada_em: v.publicada_em }
}

export async function linkDaVersao(sql: Sql, cfg: Config, pessoa: Pessoa, plataforma: string, numero: string) {
  const lic = await lerLicenca(sql, pessoa.id)
  if (!lic) throw new Erro(403, 'sem_licenca', 'Esta conta ainda não tem uma licença do Beemotion.', { acao: { rotulo: 'Ver planos', url: cfg.paginaConta } })
  const s = situacaoDe(lic, await lerAjustes(sql), cfg)
  if (!s.permissoes.abrir) throw new Erro(403, 'licenca_sem_permissao', s.mensagem, { situacao: s })
  const [v] = await sql`select * from interno.versoes where plataforma = ${plataforma} and numero = ${numero} and publicada_em is not null`
  if (!v) throw new Erro(404, 'nao_encontrado', 'Esta versão não está disponível.')
  if (lic.atualizacoes_ate && v.publicada_em > lic.atualizacoes_ate)
    throw new Erro(403, 'licenca_sem_permissao', 'O prazo de atualizações da sua licença terminou.', { atualizacoes_ate: lic.atualizacoes_ate })

  const expira = new Date(Date.now() + 5 * 60_000)
  if (cfg.ambiente === 'local') {
    const dados = `${v.arquivo}|${expira.getTime()}`
    return { url: `${cfg.apiUrl}/local/arquivo?dados=${encodeURIComponent(dados)}&mac=${await hmac(cfg.segredo, `arquivo:${dados}`)}`, expira_em: expira }
  }
  // O GitHub responde com um endereço temporário e assinado. A nossa chave não sai do servidor.
  const { repo, chave } = cfg.github
  if (!repo || !chave) throw new Erro(503, 'indisponivel', 'O download ainda não foi configurado.')
  const r = await fetch(`https://api.github.com/repos/${repo}/releases/assets/${encodeURIComponent(v.arquivo)}`, {
    redirect: 'manual', headers: { Accept: 'application/octet-stream', Authorization: `Bearer ${chave}`, 'User-Agent': 'beemotion-backend', 'X-GitHub-Api-Version': '2022-11-28' },
  })
  await r.body?.cancel()
  const url = r.headers.get('location')
  if (r.status !== 302 || !url) throw new Erro(503, 'indisponivel', 'Não foi possível preparar o download. Tente de novo.')
  return { url, expira_em: expira }
}

export async function cadastrarVersao(sql: Sql, cfg: Config, v: { numero: string; plataforma: string; arquivo: string; tamanho: number; sha512: string; assinatura: string; notas: string }) {
  if (!cfg.versaoChavePublica) throw new Erro(503, 'indisponivel', 'Falta configurar VERSAO_CHAVE_PUBLICA.')
  if (!(await ed25519Confere(cfg.versaoChavePublica, textoDaVersao(v.plataforma, v.numero, v.sha512), v.assinatura)))
    throw new Erro(422, 'dados_invalidos', 'A assinatura não confere com a chave de publicação.', { campos: ['assinatura'] })
  const r = await sql`insert into interno.versoes ${sql(v, 'numero', 'plataforma', 'arquivo', 'tamanho', 'sha512', 'assinatura', 'notas')} on conflict do nothing`
  if (r.count === 0) throw new Erro(409, 'ja_existe', 'Esta versão já foi cadastrada. Use um número novo.')
}
