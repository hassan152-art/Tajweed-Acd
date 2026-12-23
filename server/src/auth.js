// Admin passwords and login tokens, with Node's own crypto (no extra packages).
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`
}

export function checkPassword(password, stored) {
  const [, salt, hash] = String(stored).split('$')
  if (!salt || !hash) return false
  const a = scryptSync(password, salt, 64)
  const b = Buffer.from(hash, 'hex')
  return a.length === b.length && timingSafeEqual(a, b)
}

const secret = () => {
  const s = process.env.SESSION_SECRET
  if (!s || s.length < 32) throw new Error('SESSION_SECRET must be set (32+ characters). See server/.env.example')
  return s
}
const sign = (text) => createHmac('sha256', secret()).update(text).digest('base64url')

// A token is "who.expiry.signature". "who" is an admin id ("12") or a parent id with a p ("p7").
export function makeToken(who, days = 7) {
  const body = `${who}.${Date.now() + days * 24 * 3600 * 1000}`
  return `${body}.${sign(body)}`
}

export function readToken(token) {
  const [id, exp, sig] = String(token || '').split('.')
  if (!id || !exp || !sig) return null
  const want = Buffer.from(sign(`${id}.${exp}`))
  const got = Buffer.from(sig)
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null
  if (Number(exp) < Date.now()) return null
  return id
}

// A new password for a parent: easy to read out or type (no 0/O or 1/l), e.g. "kp7m-3hxa-9wte"
export function readablePassword() {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789'
  const bytes = randomBytes(12)
  const chars = [...bytes].map((b) => abc[b % abc.length]).join('')
  return `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`
}
