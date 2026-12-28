import postgres from 'postgres'

export function abrirBanco(url: string, max = 5) {
  // prepare: false permite usar o agrupador de conexões do Supabase em modo transação.
  return postgres(url, { max, prepare: false, idle_timeout: 20, onnotice: () => {} })
}
export type Banco = ReturnType<typeof abrirBanco>
export type Tx = postgres.TransactionSql
export type Sql = Banco | Tx

export type Ajustes = {
  trocas_por_mes: number; carencia_dias: number; prazo_exportar_dias: number; licenca_minutos: number
  renovar_a_cada_s: number; tolerancia_sem_internet_s: number; versao_minima: string
  reserva_minutos: number; creditos_cortesia: number
}
export async function lerAjustes(sql: Sql): Promise<Ajustes> {
  const linhas = await sql`select chave, valor from interno.configuracoes`
  return Object.fromEntries(linhas.map((l) => [l.chave, l.valor])) as Ajustes
}

/** Conta tentativas em janelas fixas. Devolve os segundos de espera, ou 0 se está liberado. */
export async function passouDoLimite(sql: Sql, chave: string, maximo: number, janelaS: number): Promise<number> {
  const inicio = new Date(Math.floor(Date.now() / 1000 / janelaS) * janelaS * 1000)
  const [l] = await sql`
    insert into interno.limites (chave, janela) values (${chave}, ${inicio})
    on conflict (chave, janela) do update set total = interno.limites.total + 1 returning total`
  if (Math.random() < 0.01) await sql`delete from interno.limites where janela < now() - interval '2 days'`
  return l.total > maximo ? Math.max(1, Math.ceil((inicio.getTime() + janelaS * 1000 - Date.now()) / 1000)) : 0
}

export function compararVersoes(a: string, b: string): number {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number))
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return 0
}
