import { createHash, randomUUID } from 'node:crypto'
import { b64url } from '../supabase/functions/api/cripto.ts'
import { subir } from '../local/ambiente.ts'
import { type Evento, type Plano, receberAviso } from '../supabase/functions/api/pagamentos.ts'
import { avisoSimulado, eventosDeCompra } from '../supabase/functions/api/provedor-simulado.ts'

export type Local = Awaited<ReturnType<typeof subir>>
type Resposta = { status: number; corpo: any; cabecalhos: Headers }

export async function chamar(l: Local, caminho: string, op: { metodo?: string; token?: string; licenca?: string; json?: unknown; cabecalhos?: Record<string, string> } = {}): Promise<Resposta> {
  const r = await fetch(l.url + caminho, {
    method: op.metodo ?? (op.json === undefined ? 'GET' : 'POST'), redirect: 'manual', body: op.json === undefined ? undefined : JSON.stringify(op.json),
    headers: { ...(op.json === undefined ? {} : { 'Content-Type': 'application/json' }), ...(op.token ? { Authorization: `Bearer ${op.token}` } : {}), ...(op.licenca ? { 'X-Licenca': op.licenca } : {}), ...op.cabecalhos },
  })
  const t = await r.text()
  let corpo: unknown = t
  try { corpo = JSON.parse(t) } catch { /* página */ }
  return { status: r.status, corpo, cabecalhos: r.headers }
}

export async function criarConta(l: Local, email = `${randomUUID().slice(0, 8)}@teste.local`) {
  const r = await chamar(l, '/auth/v1/signup', { json: { email, password: 'senha-de-teste', data: { nome: 'Pessoa Teste' } } })
  const token = r.corpo.access_token as string
  await chamar(l, '/v1/conta', { token }) // cria o perfil
  return { email, token, id: r.corpo.user.id as string, refresh: r.corpo.refresh_token as string }
}

export async function criarPlanos(l: Local) {
  await l.sql`insert into public.planos (codigo, nome, tipo, intervalo, moeda, preco_centavos, creditos, meses_atualizacao, ativo) values
    ('mensal', 'Mensal', 'assinatura', 'mes', 'BRL', 2500, 10, null, true), ('unico', 'Único', 'unico', null, 'BRL', 25000, 0, 12, true),
    ('pacote', '100 créditos', 'creditos', null, 'BRL', 1000, 100, null, true), ('monthly', 'Monthly', 'assinatura', 'mes', 'USD', 2500, 0, null, true),
    ('rascunho', 'Sem preço', 'assinatura', 'mes', 'BRL', null, 0, null, false)`
}

export const avisar = async (l: Local, eventos: Evento[], id: string = randomUUID()) => receberAviso(l.sql, l.provedor, await avisoSimulado(l.cfg, id, eventos))

export async function comprarDireto(l: Local, usuario: string, codigo: string, chave: string = randomUUID(), quando = new Date()) {
  const [plano] = await l.sql<Plano[]>`select * from public.planos where codigo = ${codigo}`
  const ev = eventosDeCompra(usuario, plano, chave, quando)
  await avisar(l, ev)
  return ev
}

/** Computador de mentira: faz o que o aplicativo Windows precisa fazer. */
export class PC {
  chave!: CryptoKey; publica!: string; sinais: Record<string, string>; nome: string; desafio?: string; licenca?: string
  constructor(nome: string, hw: string = randomUUID()) {
    this.nome = nome
    this.sinais = Object.fromEntries(['maquina', 'placa', 'disco'].map((n) => [n, createHash('sha256').update(`beemotion:${n}:${hw}-${n}`).digest('hex')]))
  }
  async novaChave() {
    const par = (await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify'])) as CryptoKeyPair
    this.chave = par.privateKey
    this.publica = b64url(await crypto.subtle.exportKey('raw', par.publicKey))
  }
  async pedir(l: Local, conta: { token: string; id: string }, acao: 'ativar' | 'renovar', extra: object = {}) {
    if (!this.chave) await this.novaChave()
    const desafio = acao === 'renovar' && this.desafio ? this.desafio : (await chamar(l, '/v1/licenca/desafio', { token: conta.token, metodo: 'POST' })).corpo.desafio
    const assinatura = b64url(await crypto.subtle.sign('Ed25519', this.chave, new TextEncoder().encode(`beemotion-v1\n${acao}\n${desafio}\n${conta.id}`)))
    const r = await chamar(l, acao === 'ativar' ? '/v1/computador/ativar' : '/v1/licenca/renovar', {
      token: conta.token,
      json: { chave_publica: this.publica, sinais: this.sinais, versao_app: '1.0.0', desafio, assinatura, ...(acao === 'ativar' ? { nome: this.nome, sistema: 'Windows 11' } : {}), ...extra },
    })
    if (r.status === 200) { this.desafio = r.corpo.proximo_desafio; this.licenca = r.corpo.licenca }
    return { ...r, desafioUsado: desafio as string, codigo: r.corpo.erro?.codigo as string | undefined }
  }
}
