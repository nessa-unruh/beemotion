// Back-end mínimo para testar o aplicativo sem depender de produto/backend. Segue API.md.
import http from 'node:http'; import { createHash, createPublicKey, generateKeyPairSync, randomBytes, sign, verify } from 'node:crypto';
export async function falso() {
  const par = generateKeyPairSync('ed25519'), x = par.publicKey.export({ format: 'jwk' }).x, u = { id: 'u1', email: 'a@b.com' }, e = { x, ligado: true, refresh: null, desafios: new Set(), ativo: null, estado: 'ativa', trocas: 2, adulterar: null, pkce: null, porta: 0, usados: 0 };
  const s = http.createServer(async (q, r) => {
    if (!e.ligado) return q.socket.destroy(); const l = []; for await (const b of q) l.push(b); const c = l.length ? JSON.parse(Buffer.concat(l)) : {}, url = new URL(q.url, 'http://x'), base = `http://127.0.0.1:${e.porta}`;
    const fim = (n, d) => { r.writeHead(n, { 'content-type': 'application/json' }); r.end(JSON.stringify(d)); }, erro = (n, codigo, detalhes = {}) => fim(n, { erro: { codigo, mensagem: 'Mensagem: ' + codigo, detalhes } });
    const sessao = () => fim(200, { access_token: 'acesso', refresh_token: (e.refresh = randomBytes(6).toString('hex')), expires_in: 3600, user: u });
    if (url.pathname === '/v1/config') return fim(200, { auth: { url: base + '/auth/v1', chave_publica: 'p', google: true }, app: { renovar_a_cada_s: e.renovar ?? 300, tolerancia_sem_internet_s: e.tolerancia ?? 600 } });
    if (url.pathname === '/auth/v1/authorize') { e.pkce = url.searchParams.get('code_challenge'); r.writeHead(302, { location: url.searchParams.get('redirect_to') + '?code=cod' }); return r.end(); }
    if (url.pathname === '/auth/v1/token') {
      const g = url.searchParams.get('grant_type');
      if (g === 'password') return c.password === 'certa123' ? sessao() : fim(400, { error_code: 'invalid_credentials' });
      if (g === 'pkce') return createHash('sha256').update(c.code_verifier).digest('base64url') === e.pkce ? sessao() : fim(400, {});
      return c.refresh_token === e.refresh ? (e.usados++, sessao()) : fim(400, { error_code: 'refresh_token_not_found' });
    }
    if (url.pathname === '/auth/v1/logout') return fim(200, {}); if (q.headers.authorization !== 'Bearer acesso') return erro(401, 'nao_autenticado');
    if (url.pathname === '/v1/licenca/desafio') { const d = randomBytes(9).toString('hex'); e.desafios.add(d); return fim(200, { desafio: d }); }
    const acao = { '/v1/computador/ativar': 'ativar', '/v1/licenca/renovar': 'renovar' }[url.pathname]; if (!acao) return erro(404, 'rota');
    if (!e.desafios.delete(c.desafio)) return erro(409, 'desafio_invalido');
    if (!verify(null, Buffer.from(`beemotion-v1\n${acao}\n${c.desafio}\n${u.id}`), createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: c.chave_publica }, format: 'jwk' }), Buffer.from(c.assinatura, 'base64url'))) return erro(401, 'computador_diferente');
    if (Object.keys(c.sinais).length < 1 || Object.values(c.sinais).some((v) => !/^[0-9a-f]{64}$/.test(v))) return erro(422, 'dados_invalidos');
    if (e.ativo !== c.chave_publica) { if (acao === 'renovar') return erro(403, 'computador_substituido'); if (e.ativo && !c.confirmar_troca) return erro(409, 'troca_necessaria', { computador_atual: 'PC da sala', trocas_restantes: e.trocas }); e.ativo = c.chave_publica; }
    const iat = 1000, d = { iss: 'beemotion', aud: 'beemotion-app', sub: u.id, chave: createHash('sha256').update(Buffer.from(c.chave_publica, 'base64url')).digest('base64url'), estado: e.estado, permissoes: { abrir: e.estado !== 'reembolsada', criar_editar: e.estado === 'ativa', exportar: true }, desafio: c.desafio, iat, exp: iat + 900, ...e.adulterar };
    const t = [{ alg: 'EdDSA' }, d].map((o) => Buffer.from(JSON.stringify(o)).toString('base64url')).join('.'), prox = randomBytes(9).toString('hex'); e.desafios.add(prox);
    let jwt = `${t}.${sign(null, Buffer.from(t), e.outraChave ?? par.privateKey).toString('base64url')}`; fim(200, { licenca: jwt, proximo_desafio: prox, situacao: { mensagem: 'Situação ' + e.estado, acao: null } });
  });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); e.porta = s.address().port; e.url = `http://127.0.0.1:${e.porta}`; e.fechar = () => { s.closeAllConnections(); s.close(); }; return e;
}
