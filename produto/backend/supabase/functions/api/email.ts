import { type Banco } from './banco.ts'
import { type Config } from './config.ts'

const escapar = (t: unknown) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const modelos: Record<string, (d: Record<string, unknown>, cfg: Config) => { assunto: string; html: string }> = {
  troca_computador: (d, cfg) => ({
    assunto: 'Seu Beemotion foi ativado em outro computador',
    html: `<p>Sua licença agora está ativa em <b>${escapar(d.novo)}</b>. O computador <b>${escapar(d.antigo)}</b> perdeu o acesso.</p>
<p>Se não foi você, troque sua senha e veja o computador ativo na <a href="${escapar(cfg.paginaConta)}">sua conta</a>.</p>`,
  }),
}

/** Envia o que está na fila. Uma falha fica registrada e é tentada de novo na próxima chamada, até 5 vezes. */
export async function enviarEmails(sql: Banco, cfg: Config) {
  const { chave, de } = cfg.email
  if (!chave || !de) return // sem serviço de e-mail, a fila só acumula
  const fila = await sql`update interno.emails set tentativas = tentativas + 1 where id in (
      select id from interno.emails where enviado_em is null and tentativas < 5 order by id limit 10 for update skip locked) returning *`
  for (const e of fila) {
    try {
      const { assunto, html } = modelos[e.modelo](e.dados, cfg)
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST', body: JSON.stringify({ from: de, to: [e.para], subject: assunto, html }),
        headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json', 'Idempotency-Key': `beemotion-${e.id}` },
      })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      await sql`update interno.emails set enviado_em = now(), erro = null where id = ${e.id}`
    } catch (erro) {
      await sql`update interno.emails set erro = ${String(erro).slice(0, 300)} where id = ${e.id}`
    }
  }
}
