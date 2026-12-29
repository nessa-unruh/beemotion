// Conta, compra e download. Contrato: produto/backend/API.md, versão 1. As senhas vão direto ao serviço de login, nunca à nossa API.
import { conta as t } from '../conteudo/conta';
declare const __DEMO__: boolean;
export class Falha extends Error { constructor(m: string, public codigo?: string) { super(m); } }
const TRADUCAO: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.', email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos.', user_already_exists: 'Já existe uma conta com este e-mail. Entre ou recupere a senha.', email_exists: 'Já existe uma conta com este e-mail. Entre ou recupere a senha.',
  weak_password: 'Use uma senha mais forte, com pelo menos 8 caracteres.', same_password: 'A nova senha precisa ser diferente da atual.', email_address_invalid: 'Confira o e-mail.', validation_failed: 'Confira o e-mail e a senha.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Aguarde alguns minutos.', over_request_rate_limit: 'Muitas tentativas. Aguarde alguns minutos.', bad_code_verifier: 'O login expirou. Tente de novo.', flow_state_not_found: 'O login expirou. Tente de novo.',
};
export const pagina = (nome: string) => new URL(nome, location.href.split(/[?#]/)[0]).href;
/** Para onde ir depois do login. Só páginas daqui: nunca um endereço vindo de fora. */
export const destino = (padrao: string) => { const d = new URLSearchParams(location.search).get('ir') ?? ''; return ['compra', 'conta', 'obrigado'].includes(d) ? `${d}.html` : padrao; };
export type Sessao = Awaited<ReturnType<typeof real>>;

export async function criarSessao(): Promise<Sessao> {
  const api = document.querySelector<HTMLElement>('[data-api]')!.dataset.api;
  if (__DEMO__ && !api) return (await import('./demo')).demo as unknown as Sessao;
  return real(api!);
}

async function real(API: string) {
  const CH = 'beemotion-sessao', b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  const rede = async (u: string, o?: RequestInit) => { try { return await fetch(u, { signal: AbortSignal.timeout(20000), ...o }); } catch { throw new Falha(t.semServidor); } };
  const rc = await rede(`${API}/v1/config`); if (!rc.ok) throw new Falha(t.semServidor);
  const config = await rc.json();
  let s: { access_token: string; refresh_token: string; vence: number } | null = JSON.parse(localStorage.getItem(CH) ?? 'null');
  const gravar = (n: any) => { s = n && { access_token: n.access_token, refresh_token: n.refresh_token, vence: Date.now() + (Number(n.expires_in) - 60) * 1000 }; s ? localStorage.setItem(CH, JSON.stringify(s)) : localStorage.removeItem(CH); };

  async function auth(caminho: string, json?: object | null, metodo = 'POST', tk?: string | null) {
    const r = await rede(config.auth.url + caminho, { method: metodo, body: json ? JSON.stringify(json) : undefined, headers: { apikey: config.auth.chave_publica, 'Content-Type': 'application/json', ...(tk ? { Authorization: `Bearer ${tk}` } : {}) } });
    const c = await r.json().catch(() => ({}));
    if (!r.ok) throw new Falha(TRADUCAO[c.error_code] ?? t.falhou, c.error_code ?? (r.status < 500 ? 'recusado' : undefined));
    return c;
  }
  let renovando: Promise<void> | null = null;
  async function token() {
    if (!s) return null;
    // Falta de internet não encerra a sessão; só a recusa do serviço de login encerra.
    if (Date.now() > s.vence) { renovando ??= auth('/token?grant_type=refresh_token', { refresh_token: s.refresh_token }).then(gravar, (e) => { if (e.codigo) gravar(null); throw e; }).finally(() => { renovando = null; }); await renovando; }
    return s?.access_token ?? null;
  }
  const volta = (p: string) => `redirect_to=${encodeURIComponent(pagina(p))}`;

  // Volta do Google (?code=) ou de um link de e-mail (#access_token=).
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)); let aviso = '', recuperando = false;
  if (q.has('code')) { try { gravar(await auth('/token?grant_type=pkce', { auth_code: q.get('code'), code_verifier: sessionStorage.getItem('beemotion-pkce') })); } catch (e) { aviso = (e as Error).message; } }
  else if (h.has('access_token')) { gravar(Object.fromEntries(h)); recuperando = h.get('type') === 'recovery'; }
  else if (q.has('error') || h.has('error')) aviso = t.linkVencido;
  if (location.hash.includes('=') || q.has('code') || q.has('error')) { const ir = q.get('ir'); history.replaceState(null, '', location.pathname + (ir ? `?ir=${encodeURIComponent(ir)}` : '')); }

  return {
    demo: false, google: !!config.auth.google, aviso, recuperando, entrou: () => !!s,
    entrar: async (email: string, password: string) => gravar(await auth('/token?grant_type=password', { email, password })),
    /** Devolve false quando a pessoa ainda precisa confirmar o e-mail. */
    criar: async (email: string, password: string, nome: string) => { const r = await auth(`/signup?${volta('compra.html')}`, { email, password, data: { nome } }); if (r.access_token) gravar(r); return !!r.access_token; },
    reenviar: (email: string) => auth(`/resend?${volta('compra.html')}`, { type: 'signup', email }),
    recuperar: (email: string) => auth(`/recover?${volta('recuperar-senha.html')}`, { email }),
    trocarSenha: async (password: string) => { await auth('/user', { password }, 'PUT', await token()); },
    irAoGoogle: async (p: string) => {
      const v = b64(crypto.getRandomValues(new Uint8Array(48))); sessionStorage.setItem('beemotion-pkce', v);
      location.href = `${config.auth.url}/authorize?provider=google&${volta(p)}&code_challenge_method=s256&code_challenge=${b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))}`;
    },
    sair: async () => { const tk = s?.access_token; gravar(null); if (tk) await auth('/logout?scope=local', null, 'POST', tk).catch(() => {}); },
    api: async (caminho: string, json?: object): Promise<any> => {
      const tk = await token(), r = await rede(API + caminho, { method: json ? 'POST' : 'GET', body: json && JSON.stringify(json), headers: { ...(tk ? { Authorization: `Bearer ${tk}` } : {}), ...(json ? { 'Content-Type': 'application/json' } : {}) } });
      const c = await r.json().catch(() => ({})); if (r.ok) return c;
      if (c.erro?.codigo === 'nao_autenticado') gravar(null);
      throw new Falha(c.erro?.mensagem ?? t.falhou, c.erro?.codigo);
    },
  };
}

/** Leva ao login se a pessoa não entrou. Devolve true quando saiu da página. */
export const exigirLogin = (S: Sessao, ir: string) => { if (S.entrou()) return false; location.replace(`entrar.html?ir=${ir}`); return true; };
export const dinheiro = (c: number, moeda: string) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: moeda });
export const data = (d?: string | null) => (d ? new Date(d).toLocaleDateString('pt-BR', { dateStyle: 'long' }) : '');
export const noWindows = () => /Windows NT/.test(navigator.userAgent);
export async function baixar(S: Sessao) {
  const v = await S.api('/v1/versoes/atual?plataforma=win-x64&versao=0.0.0'); if (!v.atualizar) throw new Falha(t.semInstalador);
  location.href = (await S.api(`/v1/versoes/${v.versao}/baixar`, { plataforma: 'win-x64' })).url;
}
/** Trava o botão enquanto a ação roda e mostra a falha no [role=alert] mais próximo. */
export async function agir(b: HTMLButtonElement, alerta: HTMLElement, fazer: () => Promise<unknown>) {
  const rotulo = b.textContent; alerta.textContent = ''; b.disabled = true; b.textContent = t.aguarde;
  try { await fazer(); } catch (e) { alerta.textContent = e instanceof Falha ? e.message : t.falhou; } finally { b.disabled = false; b.textContent = rotulo; }
}
/** Formulário com aviso ao lado de cada campo. */
export function formulario(f: HTMLFormElement, enviar: (d: Record<string, string>) => Promise<unknown>) {
  const alerta = f.querySelector<HTMLElement>('[role=alert]')!, bt = f.querySelector<HTMLButtonElement>('button[type=submit]')!;
  f.noValidate = true;
  f.querySelectorAll<HTMLButtonElement>('[data-olho]').forEach((b) => (b.onclick = () => { const i = b.previousElementSibling as HTMLInputElement, ver = i.type === 'password'; i.type = ver ? 'text' : 'password'; b.textContent = ver ? t.campo.ocultar : t.campo.mostrar; b.setAttribute('aria-pressed', String(ver)); }));
  f.onsubmit = (e) => {
    e.preventDefault(); let ruim: HTMLInputElement | null = null;
    f.querySelectorAll('input').forEach((i) => { if (i.type === 'email') i.value = i.value.trim(); const m = i.validity.valueMissing || !i.value.trim() ? 'Preencha este campo.' : i.validity.typeMismatch ? 'Escreva um e-mail válido, como nome@exemplo.com.' : i.validity.tooShort || (i.minLength > 0 && i.value.length < i.minLength) ? t.campo.regra : ''; i.setAttribute('aria-invalid', String(!!m)); f.querySelector(`#${i.id}-erro`)!.textContent = m; if (m) ruim ??= i; });
    if (ruim) { (ruim as HTMLInputElement).focus(); return; }
    void agir(bt, alerta, () => enviar(Object.fromEntries(new FormData(f)) as Record<string, string>));
  };
}
export const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
export const mostrar = (nome: string) => document.querySelectorAll<HTMLElement>('[data-tela]').forEach((e) => (e.hidden = e.dataset.tela !== nome));
/** Abre a página: cria a sessão e, se falhar, mostra o motivo com um botão para tentar de novo. */
export async function abrir(rodar: (S: Sessao) => Promise<unknown> | unknown) {
  try { await rodar(await criarSessao()); } catch (e) {
    const a = document.createElement('div'), p = document.createElement('p'), b = document.createElement('button'); a.className = 'aviso-geral'; p.setAttribute('role', 'alert'); p.textContent = e instanceof Falha ? e.message : t.falhou; b.className = 'botao'; b.textContent = t.tentar; b.onclick = () => location.reload(); a.append(p, b);
    document.querySelectorAll<HTMLElement>('[data-tela]').forEach((x) => (x.hidden = true)); $('.balcao').append(a);
  }
}
