// Confere o aplicativo contra produto/backend em execução local. uso: node testes/backend-real.mjs [http://127.0.0.1:8787]
import { createHash } from 'node:crypto'; import { criarConta } from '../electron/conta.mjs';
const api = process.argv[2] ?? 'http://127.0.0.1:8787', chaves = (await (await fetch(api + '/v1/chaves')).json()).keys, h = (x) => createHash('sha256').update(x).digest('hex');
const pc = (n) => { let d = null; return criarConta({ api, chaveLicenca: chaves, versao: '0.1.0', cofre: { ler: () => d, gravar: (x) => (d = x) }, abrirNavegador: (u) => fetch(u), sinais: async () => ({ maquina: h(n + 'm'), placa: h(n + 'p'), disco: h(n + 'd') }) }); };
const tenta = async (nome, f) => { try { const r = await f(); console.log(nome, '->', r ? JSON.stringify({ permissoes: r.permissoes, estado: r.situacao?.estado }) : 'ok'); } catch (e) { console.log(nome, '->', e.codigo, '|', e.message, JSON.stringify(e.detalhes)); } };
const a = pc('a'), b = pc('b'), c = pc('c'), S = 'beemotion-local', E = 'cliente@teste.local';
await tenta('senha errada', () => a.entrar(E, 'x')); await tenta('entrar A', () => a.entrar(E, S)); await tenta('ativar A', () => a.ativar(true)); await tenta('renovar A', () => a.renovar());
await tenta('entrar B', () => b.entrar(E, S)); await tenta('ativar B', () => b.ativar()); await tenta('trocar para B', () => b.ativar(true)); await tenta('renovar A', () => a.renovar());
await tenta('sem licença', async () => { await c.entrar('semlicenca@teste.local', S); return c.ativar(); }); const g = pc('g'); await tenta('Google', async () => { await g.google(); return g.ativar(); });
const sit = (situacao) => fetch(api + '/simulado/situacao', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: E, situacao }) }).then(async (r) => { if (!r.ok) console.log('situacao', r.status, await r.text()); });
for (const s of ['vencer', 'reativar', 'reembolsar']) { await sit(s); await tenta('B depois de ' + s, () => b.renovar()); } await tenta('versão atual', async () => { console.log(await b.versaoAtual()); });
