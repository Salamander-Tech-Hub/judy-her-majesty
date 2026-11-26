import { getCookie, getRequest, setCookie } from '@tanstack/react-start/server'

import type { SessionUser } from '../lib/types'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type AccessJwk = {
  kid?: string
  kty?: string
  n?: string
  e?: string
}

type CertCache = {
  fetchedAt: number
  keys: AccessJwk[]
}

let certCache: CertCache | null = null

type UserRow = {
  id: string
  email: string
}

async function bindings() {
  const { env } = await import('cloudflare:workers')
  return env
}

function normalizeTeamDomain(value: string) {
  return value
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
}

function bytesToJson<T>(bytes: Uint8Array): T {
  return JSON.parse(new TextDecoder().decode(bytes)) as T
}

function decodeBase64Url(value: string) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/')
  const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4))
  const binary = atob(padded + pad)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function accessKeys(teamDomain: string) {
  const now = Date.now()
  if (certCache && now - certCache.fetchedAt < 60 * 60 * 1000) {
    return certCache.keys
  }
  const response = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`)
  if (!response.ok) throw new Error('Sign-in could not be verified')
  const body = (await response.json()) as { keys?: AccessJwk[] }
  const keys = body.keys ?? []
  certCache = { fetchedAt: now, keys }
  return keys
}

async function emailFromAccessJwt(
  token: string,
  teamDomain: string,
  audience: string,
) {
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('Sign-in required')
  const [headerPart, payloadPart, signaturePart] = parts
  if (!headerPart || !payloadPart || !signaturePart)
    throw new Error('Sign-in required')

  const header = bytesToJson<{ alg?: string; kid?: string }>(
    decodeBase64Url(headerPart),
  )
  if (header.alg !== 'RS256' || !header.kid) throw new Error('Sign-in required')

  const keys = await accessKeys(teamDomain)
  const match = keys.find(
    (key) => key.kid === header.kid && key.kty === 'RSA' && key.n && key.e,
  )
  if (!match?.n || !match.e) throw new Error('Sign-in required')

  const key = await crypto.subtle.importKey(
    'jwk',
    { kty: 'RSA', n: match.n, e: match.e, alg: 'RS256', ext: true },
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  )
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    decodeBase64Url(signaturePart),
    new TextEncoder().encode(`${headerPart}.${payloadPart}`),
  )
  if (!valid) throw new Error('Sign-in required')

  const payload = bytesToJson<{
    email?: string
    aud?: string | string[]
    iss?: string
    exp?: number
    nbf?: number
  }>(decodeBase64Url(payloadPart))

  const now = Math.floor(Date.now() / 1000)
  if (!payload.exp || payload.exp < now - 60)
    throw new Error('Sign-in required')
  if (payload.nbf && payload.nbf > now + 60) throw new Error('Sign-in required')
  if (payload.iss !== `https://${teamDomain}`)
    throw new Error('Sign-in required')
  const audiences = Array.isArray(payload.aud)
    ? payload.aud
    : payload.aud
      ? [payload.aud]
      : []
  if (!audiences.includes(audience)) throw new Error('Sign-in required')
  const email = payload.email?.trim().toLowerCase()
  if (!email || !EMAIL_RE.test(email)) throw new Error('Sign-in required')
  return email
}

async function currentEmail() {
  const env = await bindings()
  if (import.meta.env.DEV) {
    const override = getCookie('judy_dev_email')?.trim().toLowerCase()
    const email = override || env.DEV_USER_EMAIL?.trim().toLowerCase()
    if (!email || !EMAIL_RE.test(email)) {
      throw new Error('Set DEV_USER_EMAIL in .dev.vars to use Judy locally')
    }
    return email
  }

  const teamDomain = env.CF_ACCESS_TEAM_DOMAIN
    ? normalizeTeamDomain(env.CF_ACCESS_TEAM_DOMAIN)
    : ''
  const audience = env.CF_ACCESS_AUD?.trim() ?? ''
  if (!teamDomain || !audience)
    throw new Error('Cloudflare Access is not configured')

  const token = getRequest().headers.get('Cf-Access-Jwt-Assertion')
  if (!token) throw new Error('Sign-in required')
  return emailFromAccessJwt(token, teamDomain, audience)
}

async function upsertUser(
  email: string,
): Promise<{ user: UserRow; linkedInvitations: number }> {
  const env = await bindings()
  const existing = await env.DB.prepare(
    'SELECT id, email FROM users WHERE email = ?',
  )
    .bind(email)
    .first<UserRow>()

  let user = existing
  if (!user) {
    const id = crypto.randomUUID()
    try {
      await env.DB.prepare('INSERT INTO users (id, email) VALUES (?, ?)')
        .bind(id, email)
        .run()
      user = { id, email }
    } catch (error) {
      const raced = await env.DB.prepare(
        'SELECT id, email FROM users WHERE email = ?',
      )
        .bind(email)
        .first<UserRow>()
      if (!raced) {
        console.error('create user', error)
        throw new Error('Could not sign you in')
      }
      user = raced
    }
  }

  const linked = await env.DB.prepare(
    `UPDATE judy_adjudicators
     SET user_id = ?, status = 'accepted'
     WHERE user_id IS NULL AND email = ?`,
  )
    .bind(user.id, email)
    .run()

  return { user, linkedInvitations: linked.meta?.changes ?? 0 }
}

export async function requireUser(): Promise<SessionUser> {
  const email = await currentEmail()
  const { user, linkedInvitations } = await upsertUser(email)
  return {
    id: user.id,
    email: user.email,
    linkedInvitations,
    dev: import.meta.env.DEV,
  }
}

export function applyDevEmail(email: string) {
  if (!import.meta.env.DEV) throw new Error('Not available')
  setCookie('judy_dev_email', email, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
  })
  return { ok: true as const }
}
