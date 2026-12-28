// Só WebCrypto: o mesmo código roda no Node e no Supabase Edge Functions (Deno).
const enc = new TextEncoder()

export const b64url = (b: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')

export function deB64url(t: string): Uint8Array<ArrayBuffer> {
  const s = atob(t.replaceAll('-', '+').replaceAll('_', '/'))
  return Uint8Array.from(s, (c) => c.charCodeAt(0))
}

export const sha256 = async (b: Uint8Array<ArrayBuffer>) => b64url(await crypto.subtle.digest('SHA-256', b))

const chaveHmac = (segredo: string) =>
  crypto.subtle.importKey('raw', enc.encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])

export const hmac = async (segredo: string, texto: string) =>
  b64url(await crypto.subtle.sign('HMAC', await chaveHmac(segredo), enc.encode(texto)))

export async function hmacConfere(segredo: string, texto: string, mac: string) {
  try {
    return await crypto.subtle.verify('HMAC', await chaveHmac(segredo), deB64url(mac), enc.encode(texto))
  } catch {
    return false
  }
}

export async function ed25519Confere(chavePublica: string, texto: string, assinatura: string) {
  try {
    const k = await crypto.subtle.importKey('jwk', { kty: 'OKP', crv: 'Ed25519', x: chavePublica }, 'Ed25519', false, ['verify'])
    return await crypto.subtle.verify('Ed25519', k, deB64url(assinatura), enc.encode(texto))
  } catch {
    return false
  }
}
