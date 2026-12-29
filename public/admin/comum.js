// Partes usadas pela conta e pela administração. Textos vindos do servidor entram sempre como texto, nunca como HTML.
const API = window.BEEMOTION_API
export const $ = (id) => document.getElementById(id)
export function el(tag, props = {}, ...filhos) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k in e ? (e[k] = v) : e.setAttribute(k, v)
  e.append(...filhos.filter((f) => f !== null && f !== undefined && f !== false))
  return e
}
/** Troca o conteúdo, ignorando partes condicionais que não se aplicam. */
export const trocar = (onde, ...filhos) => onde.replaceChildren(...filhos.filter((f) => f !== null && f !== undefined && f !== false))
export const data = (d, hora) => (d ? new Date(d).toLocaleString('pt-BR', hora ? { dateStyle: 'short', timeStyle: 'short' } : { dateStyle: 'long' }) : '')
export const dinheiro = (centavos, moeda) => (centavos == null ? 'Sem preço' : (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: moeda }))

const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
export class Falha extends Error { constructor(m, codigo, detalhes) { super(m); this.codigo = codigo; this.detalhes = detalhes } }
const TRADUCAO = { invalid_credentials: 'E-mail ou senha incorretos.', email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos.', user_already_exists: 'Já existe uma conta com este e-mail. Entre ou recupere a senha.',
  weak_password: 'Use uma senha mais forte, com pelo menos 8 caracteres.', over_email_send_rate_limit: 'Muitos e-mails enviados. Aguarde alguns minutos.', over_request_rate_limit: 'Muitas tentativas. Aguarde alguns minutos.',
  same_password: 'A nova senha precisa ser diferente da atual.', mfa_verification_failed: 'Código incorreto. Tente o próximo código.', bad_code_verifier: 'O login expirou. Tente de novo.', flow_state_not_found: 'O login expirou. Tente de novo.' }

export async function criarSessao(guarda) {
  let config
  try { config = await (await fetch(`${API}/v1/config`)).json() } catch { throw new Falha('Não foi possível falar com o servidor. Verifique a internet e recarregue a página.') }
  const CH = 'beemotion-sessao'
  let s = JSON.parse(guarda.getItem(CH) ?? 'null')
  const gravar = (n) => { s = n && { access_token: n.access_token, refresh_token: n.refresh_token, vence: Date.now() + (Number(n.expires_in) - 60) * 1000 }; s ? guarda.setItem(CH, JSON.stringify(s)) : guarda.removeItem(CH) }

  async function auth(caminho, json, metodo = 'POST', token) {
    const r = await fetch(config.auth.url + caminho, { method: metodo, body: json && JSON.stringify(json), headers: { apikey: config.auth.chave_publica, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) } })
    const c = await r.json().catch(() => ({}))
    if (!r.ok) throw new Falha(TRADUCAO[c.error_code] ?? 'Não foi possível concluir. Tente de novo.', c.error_code)
    return c
  }
  let renovando
  async function token() {
    if (!s) return null
    if (Date.now() > s.vence) {
      renovando ??= auth('/token?grant_type=refresh_token', { refresh_token: s.refresh_token }).then(gravar, (e) => { if (e.codigo) gravar(null); throw e }).finally(() => { renovando = null })
      await renovando
    }
    return s.access_token
  }
  const aqui = location.origin + location.pathname
  const volta = `redirect_to=${encodeURIComponent(aqui)}`

  // Volta do Google (?code=) ou de um link de e-mail (#access_token=).
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1))
  let aviso = null, recuperando = false
  if (q.has('code')) {
    const code_verifier = sessionStorage.getItem('beemotion-pkce')
    try { gravar(await auth('/token?grant_type=pkce', { auth_code: q.get('code'), code_verifier })) } catch (e) { aviso = e.message }
  } else if (h.has('access_token')) { gravar(Object.fromEntries(h)); recuperando = h.get('type') === 'recovery' }
  else if (q.has('error') || h.has('error')) aviso = 'O link expirou ou o login foi cancelado. Tente de novo.'
  const compra = q.get('compra')
  if (location.search || location.hash) history.replaceState(null, '', location.pathname)

  return {
    config, aviso, compra, recuperando, entrou: () => !!s,
    entrar: async (email, password) => gravar(await auth('/token?grant_type=password', { email, password })),
    criar: async (email, password, nome) => { const r = await auth(`/signup?${volta}`, { email, password, data: { nome } }); if (r.access_token) gravar(r); return !!r.access_token },
    recuperar: (email) => auth(`/recover?${volta}`, { email }),
    trocarSenha: async (password) => auth('/user', { password }, 'PUT', await token()),
    google: async () => {
      const v = b64(crypto.getRandomValues(new Uint8Array(48)))
      sessionStorage.setItem('beemotion-pkce', v)
      location.href = `${config.auth.url}/authorize?provider=google&${volta}&code_challenge_method=s256&code_challenge=${b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))}`
    },
    sair: async () => { const t = s?.access_token; gravar(null); if (t) await auth('/logout?scope=local', null, 'POST', t).catch(() => {}) },
    // Verificação em duas etapas, para a administração.
    usuario: async () => auth('/user', null, 'GET', await token()),
    criarFator: async () => auth('/factors', { factor_type: 'totp', friendly_name: `Administração ${Date.now()}` }, 'POST', await token()),
    apagarFator: async (id) => auth(`/factors/${id}`, null, 'DELETE', await token()),
    confirmarFator: async (id, code) => { const d = await auth(`/factors/${id}/challenge`, {}, 'POST', await token()); gravar(await auth(`/factors/${id}/verify`, { challenge_id: d.id, code }, 'POST', await token())) },
    api: async (caminho, json, metodo) => {
      const t = await token()
      const r = await fetch(API + caminho, { method: metodo ?? (json === undefined ? 'GET' : 'POST'), body: json === undefined ? undefined : JSON.stringify(json), headers: { ...(t ? { Authorization: `Bearer ${t}` } : {}), ...(json === undefined ? {} : { 'Content-Type': 'application/json' }) } })
      const c = await r.json().catch(() => ({}))
      if (r.ok) return c
      if (c.erro?.codigo === 'nao_autenticado') { gravar(null); location.reload() }
      throw new Falha(c.erro?.mensagem ?? 'O serviço não respondeu. Tente de novo.', c.erro?.codigo, c.erro?.detalhes)
    },
  }
}

/** Liga um formulário: trava o botão enquanto envia e mostra a falha perto dele. */
export function formulario(f, enviar) {
  const alerta = el('p', { role: 'alert' }); f.append(alerta)
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault(); alerta.textContent = ''
    const b = ev.submitter ?? f.querySelector('button'); b.disabled = true
    try { await enviar(Object.fromEntries(new FormData(f))) } catch (e) { alerta.textContent = e.message } finally { b.disabled = false }
  })
}

/** Tela de entrar, criar conta e recuperar senha. */
export function telaDeLogin(main, S, aoEntrar, { podeCriar = true, titulo = 'Entre na sua conta' } = {}) {
  const status = el('p', { role: 'status' })
  const campo = (rotulo, props) => el('label', {}, rotulo, el('input', { required: true, ...props }))
  const tela = (modo) => {
    const f = el('form', {},
      modo === 'criar' && campo('Nome', { name: 'nome', autocomplete: 'name', maxLength: 100 }),
      campo('E-mail', { name: 'email', type: 'email', autocomplete: 'email' }),
      modo !== 'recuperar' && campo('Senha', { name: 'senha', type: 'password', minLength: modo === 'criar' ? 8 : 1, autocomplete: modo === 'criar' ? 'new-password' : 'current-password' }),
      el('div', { className: 'linha' }, el('button', {}, { entrar: 'Entrar', criar: 'Criar conta', recuperar: 'Enviar link' }[modo]),
        modo !== 'recuperar' && S.config.auth.google && el('button', { type: 'button', className: 'leve', onclick: () => S.google() }, 'Entrar com Google')))
    formulario(f, async (d) => {
      if (modo === 'entrar') { await S.entrar(d.email, d.senha); return aoEntrar() }
      if (modo === 'criar') { if (await S.criar(d.email, d.senha, d.nome)) return aoEntrar(); status.textContent = 'Enviamos um link de confirmação para o seu e-mail.' }
      if (modo === 'recuperar') { await S.recuperar(d.email); status.textContent = 'Se houver uma conta com este e-mail, o link para criar outra senha chega em instantes.' }
    })
    trocar(main, el('h1', {}, { entrar: titulo, criar: 'Crie sua conta', recuperar: 'Recupere sua senha' }[modo]), el('section', {}, status, f, el('div', { className: 'linha' },
      modo !== 'entrar' && el('button', { className: 'texto', onclick: () => tela('entrar') }, 'Já tenho conta'),
      modo !== 'criar' && podeCriar && el('button', { className: 'texto', onclick: () => tela('criar') }, 'Criar conta'),
      modo === 'entrar' && el('button', { className: 'texto', onclick: () => tela('recuperar') }, 'Esqueci a senha'))))
  }
  tela('entrar')
  if (S.aviso) main.querySelector('section').prepend(el('p', { role: 'alert' }, S.aviso))
}
