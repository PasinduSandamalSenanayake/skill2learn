import 'server-only'
import { createHash, createHmac, scrypt, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const COOKIE_NAME = 'admin_session'
const COOKIE_PATH = '/admin'
const SESSION_SECONDS = 12 * 60 * 60

// After this many wrong passwords in a row, all logins pause for LOCK_MS.
// The count is global on purpose: a per-IP count is easy to dodge with a fake
// X-Forwarded-For header.
const MAX_FAILURES = 5
const LOCK_MS = 60_000
let failures = 0
let lockedUntil = 0

/** Reads the values written to .env.local by `npm run admin:setup`. */
function getConfig() {
  const username = process.env.ADMIN_USERNAME
  const secret = process.env.ADMIN_SESSION_SECRET
  const [salt, hash] = (process.env.ADMIN_PASSWORD_HASH ?? '').split(':')
  if (!username || !salt || !hash || !secret || secret.length < 32) return null
  return { username, salt, hash: Buffer.from(hash, 'hex'), secret }
}

export function isAdminConfigured() {
  return getConfig() !== null
}

function sign(expires: string, secret: string) {
  return createHmac('sha256', secret).update(`admin.${expires}`).digest()
}

function sameText(a: string, b: string) {
  const digest = (text: string) => createHash('sha256').update(text).digest()
  return timingSafeEqual(digest(a), digest(b))
}

function hashPassword(password: string, salt: string, length: number) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, length, (error, key) => (error ? reject(error) : resolve(key)))
  })
}

export async function isAdmin() {
  // Read the cookie first so every page that asks is rendered per request.
  const token = (await cookies()).get(COOKIE_NAME)?.value
  const config = getConfig()
  if (!token || !config) return false

  const [expires, signature] = token.split('.')
  if (!expires || !signature) return false

  const given = Buffer.from(signature, 'hex')
  const expected = sign(expires, config.secret)
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false

  return Number(expires) > Date.now()
}

/** Call at the top of every admin page and every admin Server Action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login')
}

export async function startSession(username: string, password: string) {
  const config = getConfig()
  if (!config) return 'not-configured'
  if (Date.now() < lockedUntil) return 'locked'

  // Count the attempt before checking it, so parallel guesses can't slip past.
  failures += 1
  if (failures >= MAX_FAILURES) {
    failures = 0
    lockedUntil = Date.now() + LOCK_MS
  }

  const key = await hashPassword(password.slice(0, 200), config.salt, config.hash.length)
  const passwordMatches = timingSafeEqual(key, config.hash)
  const usernameMatches = sameText(username, config.username)
  if (!passwordMatches || !usernameMatches) return 'invalid'

  failures = 0
  lockedUntil = 0

  const expires = String(Date.now() + SESSION_SECONDS * 1000)
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, `${expires}.${sign(expires, config.secret).toString('hex')}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: COOKIE_PATH,
    maxAge: SESSION_SECONDS,
  })
  return 'ok'
}

export async function endSession() {
  const cookieStore = await cookies()
  cookieStore.delete({ name: COOKIE_NAME, path: COOKIE_PATH })
}
