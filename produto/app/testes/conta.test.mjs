import { test } from 'node:test'; import assert from 'node:assert/strict'; import { generateKeyPairSync } from 'node:crypto';
import { criarConta, lerSinais } from '../electron/conta.mjs'; import { falso } from './servidor-falso.mjs';
const cofreDe = () => { let d = null; return { ler: () => d, gravar: (x) => (d = structuredClone(x)) }; }, cod = (c) => (e) => e.codigo === c || (console.error(e), false);
const nova = (f, cofre = cofreDe(), o = {}) => criarConta({ api: f.url, chaveLicenca: [{ x: f.x }], cofre, versao: '0.1.0', abrirNavegador: (u) => fetch(u), ...o });
test('login, ativação, renovação e reabertura', async () => {
  const f = await falso(), cofre = cofreDe(), c = nova(f, cofre);
  await assert.rejects(c.entrar('a@b.com', 'x'), cod('invalid_credentials')); await c.entrar('a@b.com', 'certa123'); assert.equal(c.permissoes(), null);
  assert.equal((await c.ativar()).permissoes.abrir, true); await Promise.all([c.renovar(), c.renovar()]); assert.ok(c.valida());
  const d = nova(f, cofre); assert.ok(d.temSessao); await d.renovar(); assert.ok(d.valida()); assert.equal(f.usados, 1); f.fechar();
});
test('troca de computador: pede confirmação e derruba o antigo', async () => {
  const f = await falso(), ca = cofreDe(), a = nova(f, ca), b = nova(f); await a.entrar('a@b.com', 'certa123'); await a.ativar(); await b.entrar('a@b.com', 'certa123');
  await assert.rejects(b.ativar(), (e) => e.codigo === 'troca_necessaria' && e.detalhes.trocas_restantes === 2); await b.ativar(true); await assert.rejects(a.renovar(), cod('computador_substituido')); assert.equal(ca.ler().renovacao, undefined); assert.equal(ca.ler().chave, undefined); assert.equal(a.permissoes(), null); f.fechar();
});
test('recusa licença falsa, antiga ou de outro computador', async () => {
  const f = await falso(), c = nova(f); await c.entrar('a@b.com', 'certa123');
  for (const x of [{ desafio: 'velho' }, { chave: 'outra' }, { sub: 'u2' }, { aud: 'x' }, { exp: 1 }]) { f.adulterar = x; await assert.rejects(c.ativar(), cod('licenca_invalida')); assert.equal(c.permissoes(), null); }
  f.adulterar = null; f.outraChave = generateKeyPairSync('ed25519').privateKey; await assert.rejects(c.ativar(), cod('licenca_invalida')); f.outraChave = null; await c.ativar(); f.fechar();
});
test('sem internet não apaga a sessão', async () => { const f = await falso(), c = nova(f); await c.entrar('a@b.com', 'certa123'); await c.ativar(); f.ligado = false; await assert.rejects(c.renovar(), cod('sem_internet')); assert.ok(c.temSessao && c.valida()); f.ligado = true; await c.renovar(); f.fechar(); });
test('Google com PKCE', async () => { const f = await falso(), c = nova(f); await c.google(); await c.ativar(); assert.ok(c.valida()); f.fechar(); });
test('sinais saem embaralhados', async () => { for (const v of Object.values(await lerSinais('abc'))) assert.match(v, /^[0-9a-f]{64}$/); });
