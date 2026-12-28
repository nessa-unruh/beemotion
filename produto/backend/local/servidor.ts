import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'
import { subir } from './ambiente.ts'

const pasta = fileURLToPath(new URL('../.local', import.meta.url))
mkdirSync(pasta, { recursive: true })
const porta = Number(process.env.PORTA ?? 8787)
const { url, sql, novo, auth, fechar } = await subir({ porta, pasta })

if (novo) {
  // Preços de EXEMPLO, só do ambiente local. O valor de venda ainda não foi definido.
  await sql`insert into public.planos (codigo, nome, tipo, intervalo, moeda, preco_centavos, creditos, ativo, ordem) values
    ('exemplo-mensal-br', 'Beemotion mensal (preço de exemplo)', 'assinatura', 'mes', 'BRL', 2500, 0, true, 1),
    ('exemplo-unico-br', 'Beemotion pagamento único (preço de exemplo)', 'unico', null, 'BRL', 25000, 0, true, 2),
    ('exemplo-mensal-us', 'Beemotion monthly (example price)', 'assinatura', 'mes', 'USD', 2500, 0, true, 1),
    ('exemplo-creditos-br', '100 créditos (preço de exemplo)', 'creditos', null, 'BRL', 1000, 100, true, 3)`
  const criar = async (email: string) => {
    const id = await auth.criar(email, 'beemotion-local')
    await sql`insert into public.perfis (id, email) values (${id}, ${email})`
    return id
  }
  await sql`insert into interno.administradores values (${await criar('admin@teste.local')}, 'dono')`
  await sql`insert into public.licencas (usuario_id, estado, valida_ate) values (${await criar('cliente@teste.local')}, 'ativa', now() + interval '1 year')`
  await criar('semlicenca@teste.local')
}
console.log(`Back-end local do Beemotion em ${url}
  Conta do cliente:  ${url}/site/conta.html
  Administração:     ${url}/site/admin.html
  Contas de teste:   cliente@teste.local, semlicenca@teste.local, admin@teste.local
  Senha das três:    beemotion-local
Tudo é simulado: nenhum pagamento é cobrado e nenhum e-mail é enviado. Dados em .local/. Ctrl+C encerra.`)
for (const s of ['SIGINT', 'SIGTERM'] as const) process.once(s, async () => { await fechar(); process.exit(0) })
