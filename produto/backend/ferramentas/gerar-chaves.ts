// Cria as chaves de produção. Grava em um arquivo, sem mostrar a parte secreta na tela.
import { existsSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { novaChave } from '../local/ambiente.ts'

const [servidor, publicacao] = ['segredos-servidor.env', 'chave-publicacao.json']
for (const f of [servidor, publicacao]) if (existsSync(f)) { console.error(`${f} já existe. Não vou sobrescrever.`); process.exit(1) }
const lic = (await novaChave(`lic-${new Date().toISOString().slice(0, 10)}`))
const pub = (await novaChave('publicacao-1'))
writeFileSync(servidor, `SEGREDO_SERVIDOR=${randomBytes(32).toString('hex')}\nLICENCA_CHAVE_PRIVADA=${JSON.stringify(lic)}\nVERSAO_CHAVE_PUBLICA=${pub.x}\n`, { mode: 0o600, flag: 'wx' })
writeFileSync(publicacao, JSON.stringify(pub), { mode: 0o600, flag: 'wx' })
console.log(`Criados:
  ${servidor}   segredos do servidor: envie ao Supabase e guarde em um gerenciador de senhas
  ${publicacao} assina as versões do aplicativo: guarde fora do servidor

Chaves públicas, para embutir no aplicativo:
  licença:    ${lic.x}  (kid ${lic.kid})
  publicação: ${pub.x}`)
