// Conta e licença: login, identidade do computador, ativação e renovação. Segue produto/backend/API.md, versão 1.
// Não depende do Electron, para poder ser testado no Node. Quem chama entrega o cofre (guardar e ler dados protegidos).
import http from 'node:http';
import os from 'node:os';
import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomBytes, sign, verify } from 'node:crypto';
import { execFile } from 'node:child_process';

const b64u = (b) => Buffer.from(b).toString('base64url'), sha = (x) => createHash('sha256').update(x).digest();
const PORTAS_GOOGLE = [47821, 47822, 47823];
export class ErroConta extends Error { constructor(codigo, mensagem, detalhes = {}, http = 0) { super(mensagem); Object.assign(this, { codigo, detalhes, http }); } }
const semInternet = () => new ErroConta('sem_internet', 'Sem conexão com o Beemotion. Confira a internet.');

const rodar = (exe, args) => new Promise((ok) => execFile(exe, args, { windowsHide: true, timeout: 12000 }, (e, s) => ok(e ? '' : s)));
/** Sinais do aparelho, já embaralhados. O número original nunca sai desta função. */
export async function lerSinais() {
  const v = {};
  if (process.platform === 'win32') {
    const [reg, cim] = await Promise.all([
      rodar('reg.exe', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid', '/reg:64']),
      rodar('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', "$ErrorActionPreference='SilentlyContinue'; @{placa=(Get-CimInstance Win32_ComputerSystemProduct).UUID; disco=(Get-CimInstance Win32_DiskDrive | Where-Object Index -eq (Get-Partition -DriveLetter $env:SystemDrive[0]).DiskNumber).SerialNumber} | ConvertTo-Json -Compress"]),
    ]);
    v.maquina = reg.match(/MachineGuid\s+REG_SZ\s+(\S+)/)?.[1]; try { Object.assign(v, JSON.parse(cim)); } catch {}
  } else v.maquina = v.placa = os.hostname(); // só para desenvolver fora do Windows
  const vazio = (x) => !x || /^(0+|f+|[-0f]+|none|default string|to be filled.*|system serial number|not (applicable|specified|available))$/i.test(x);
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, String(x ?? '').trim()]).filter(([, x]) => !vazio(x)).map(([k, x]) => [k, sha(`beemotion:${k}:${x}`).toString('hex')]));
}

export function criarConta({ api, chaveLicenca, cofre, versao, abrirNavegador, sinais = lerSinais, sistema = `${os.version()} ${os.release()}` }) {
  let config, token, expira = 0, usuario, desafio, licenca, fila = Promise.resolve();
  const dados = () => cofre.ler() ?? {}, guardar = (m) => cofre.gravar({ ...dados(), ...m });

  async function pedir(url, { corpo, cab = {}, metodo = corpo ? 'POST' : 'GET' } = {}) {
    let r; try { r = await fetch(url, { method: metodo, headers: { accept: 'application/json', ...(corpo && { 'content-type': 'application/json' }), ...cab }, body: corpo && JSON.stringify(corpo), signal: AbortSignal.timeout(20000) }); } catch { throw semInternet(); }
    const j = await r.json().catch(() => ({})); if (r.ok) return j;
    if (r.status >= 500) throw semInternet();
    if (j.erro) throw new ErroConta(j.erro.codigo, j.erro.mensagem, { ...j.erro.detalhes, espera: r.headers.get('retry-after') }, r.status);
    const c = j.error_code || j.error || ''; // formato do Supabase Auth
    throw new ErroConta(c || 'auth', { invalid_credentials: 'E-mail ou senha não conferem.', email_not_confirmed: 'Confirme o e-mail pelo link que enviamos e entre de novo.', user_already_exists: 'Já existe conta com este e-mail. Use Entrar.', weak_password: 'Escolha uma senha mais forte.', over_request_rate_limit: 'Muitas tentativas. Espere um minuto.', over_email_send_rate_limit: 'Muitos e-mails enviados. Espere um pouco.' }[c] || 'Não foi possível concluir. Confira os dados e tente de novo.', {}, r.status);
  }
  const configurar = async () => (config ??= await pedir(api + '/v1/config'));
  const auth = async (rota, corpo, cab) => { const c = await configurar(); return pedir(c.auth.url + rota, { corpo, cab: { apikey: c.auth.chave_publica, ...cab } }); };
  function receber(r) { if (!r.access_token) return false; token = r.access_token; expira = performance.now() + (r.expires_in - 60) * 1000; usuario = r.user; guardar({ renovacao: r.refresh_token, usuario: { id: r.user.id, email: r.user.email } }); return true; }
  async function acesso(forcar) {
    if (token && !forcar && performance.now() < expira) return token;
    const { renovacao } = dados(); if (!renovacao) throw new ErroConta('nao_autenticado', 'Entre na sua conta.', {}, 401);
    try { receber(await auth('/token?grant_type=refresh_token', { refresh_token: renovacao })); } catch (e) { if (e.codigo !== 'sem_internet') { token = null; guardar({ renovacao: null }); throw new ErroConta('nao_autenticado', 'Sua sessão terminou. Entre de novo.', {}, 401); } throw e; }
    return token;
  }
  async function chamar(rota, corpo) {
    const ir = async (f) => pedir(api + rota, { corpo, metodo: 'POST', cab: { authorization: 'Bearer ' + (await acesso(f)), ...(licenca && { 'x-licenca': licenca.jwt }) } });
    try { return await ir(false); } catch (e) { if (e.codigo !== 'nao_autenticado' || !dados().renovacao) throw e; return ir(true); }
  }

  function identidade() {
    let { chave } = dados();
    if (!chave) { chave = generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64'); guardar({ chave }); }
    const privada = createPrivateKey({ key: Buffer.from(chave, 'base64'), type: 'pkcs8', format: 'der' }), publica = createPublicKey(privada).export({ format: 'jwk' }).x;
    return { privada, publica };
  }

  /** Só confia no que está dentro do JWT assinado, para este computador e para o desafio enviado agora. */
  function conferirLicenca(jwt, enviado, publica) {
    const invalida = () => new ErroConta('licenca_invalida', 'A resposta do servidor não pôde ser confirmada.', {}, 401);
    const [c, p, a, sobra] = String(jwt).split('.'); if (!a || sobra !== undefined) throw invalida();
    let cab, d; try { cab = JSON.parse(Buffer.from(c, 'base64url')); d = JSON.parse(Buffer.from(p, 'base64url')); } catch { throw invalida(); }
    const chaves = [].concat(chaveLicenca), k = chaves.find((x) => !x.kid || !cab.kid || x.kid === cab.kid);
    if (cab.alg !== 'EdDSA' || !k || !verify(null, Buffer.from(`${c}.${p}`), createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: k.x }, format: 'jwk' }), Buffer.from(a, 'base64url'))) throw invalida();
    if (d.iss !== 'beemotion' || d.aud !== 'beemotion-app' || d.sub !== (usuario ?? dados().usuario)?.id || d.chave !== b64u(sha(Buffer.from(publica, 'base64url'))) || d.desafio !== enviado || !(d.exp > d.iat)) throw invalida();
    return { jwt, ...d, ate: performance.now() + (d.exp - d.iat) * 1000 }; // relógio do Windows não entra na conta
  }
  async function provar(acao, extra = {}, tentou = false) {
    await acesso(); const { privada, publica } = identidade();
    desafio ??= (await chamar('/v1/licenca/desafio', {})).desafio; const d = desafio; desafio = null;
    const assinatura = b64u(sign(null, Buffer.from(`beemotion-v1\n${acao}\n${d}\n${(usuario ?? dados().usuario).id}`), privada));
    try {
      const r = await chamar(acao === 'ativar' ? '/v1/computador/ativar' : '/v1/licenca/renovar', { chave_publica: publica, sinais: await sinais(), versao_app: versao, desafio: d, assinatura, ...extra });
      licenca = conferirLicenca(r.licenca, d, publica); if (r.computador && !dados().ativado) guardar({ ativado: true }); desafio = r.proximo_desafio; return { ...r, permissoes: licenca.permissoes };
    } catch (e) {
      if (e.codigo === 'desafio_invalido' && !tentou) return provar(acao, extra, true);
      if (['computador_diferente', 'computador_substituido'].includes(e.codigo)) { token = null; licenca = null; cofre.gravar({ usuario: { email: dados().usuario?.email } }); }
      throw e;
    }
  }
  const emFila = (f) => { const r = fila.then(f, f); fila = r.catch(() => {}); return r; }; // uma renovação por vez: o refresh token muda a cada uso

  async function google(sinal) {
    const c = await configurar(), verificador = b64u(randomBytes(48)); let servidor, porta;
    const codigo = new Promise((ok, no) => {
      servidor = http.createServer((q, r) => {
        const u = new URL(q.url, 'http://127.0.0.1'); if (u.pathname !== '/retorno') { r.writeHead(404); return r.end(); }
        const cod = u.searchParams.get('code'); r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', connection: 'close' }); r.end(`<!doctype html><meta charset="utf-8"><title>Beemotion</title><body style="font:18px system-ui;text-align:center;margin-top:20vh">${cod ? 'Pronto. Volte para o Beemotion.' : 'O login não foi concluído. Volte para o Beemotion.'}`);
        cod ? ok(cod) : no(new ErroConta('google', 'O login com o Google não foi concluído.'));
      });
      sinal?.addEventListener('abort', () => no(new ErroConta('cancelado', 'Login cancelado.'))); setTimeout(() => no(new ErroConta('google', 'O login com o Google demorou demais. Tente de novo.')), 300000).unref();
    });
    codigo.catch(() => {});
    try {
      for (const p of PORTAS_GOOGLE) if (await new Promise((ok) => { servidor.once('error', () => ok(false)); servidor.listen(p, '127.0.0.1', () => ok(true)); })) { porta = p; break; }
      if (!porta) throw new ErroConta('google', 'As portas do login estão ocupadas. Reinicie o computador ou entre com e-mail.');
      await abrirNavegador(`${c.auth.url}/authorize?${new URLSearchParams({ provider: 'google', redirect_to: `http://127.0.0.1:${porta}/retorno`, code_challenge: b64u(sha(verificador)), code_challenge_method: 's256' })}`);
      receber(await auth('/token?grant_type=pkce', { auth_code: await codigo, code_verifier: verificador }));
    } finally { servidor.close(); servidor.closeAllConnections(); }
  }

  return {
    configurar, google, get email() { return dados().usuario?.email ?? ''; }, get ativado() { return !!dados().ativado; }, get temSessao() { return !!dados().renovacao; },
    entrar: async (email, password) => void receber(await auth('/token?grant_type=password', { email, password })),
    criar: async (nome, email, password) => receber(await auth('/signup', { email, password, data: { nome } })), // false: falta confirmar o e-mail
    recuperar: (email) => auth('/recover', { email }),
    ativar: (confirmar = false) => emFila(() => provar('ativar', { nome: os.hostname().slice(0, 60), sistema: sistema.slice(0, 80), confirmar_troca: confirmar })),
    renovar: () => emFila(() => provar('renovar')),
    valida: () => !!licenca && performance.now() < licenca.ate,
    permissoes: () => (licenca && performance.now() < licenca.ate ? licenca.permissoes : null),
    async sair() { try { const c = await configurar(); if (token) await pedir(c.auth.url + '/logout?scope=local', { metodo: 'POST', cab: { apikey: c.auth.chave_publica, authorization: 'Bearer ' + token } }); } catch {} token = null; licenca = null; desafio = null; guardar({ renovacao: null, ativado: false }); },
    baixar: (v) => emFila(() => chamar(`/v1/versoes/${encodeURIComponent(v)}/baixar`, { plataforma: 'win-x64' })),
    versaoAtual: () => pedir(`${api}/v1/versoes/atual?plataforma=win-x64&versao=${encodeURIComponent(versao)}`),
  };
}
