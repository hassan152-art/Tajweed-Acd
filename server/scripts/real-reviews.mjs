// Puts the academy's real reviews (the ones in shared/seed.json without "sample") into a running
// server's database and removes the sample reviews. Also gives Tarbiya for Kids its one-child picture.
//   node --env-file=.env scripts/real-reviews.mjs http://localhost:4000
import { readFileSync } from 'node:fs'

const base = (process.argv[2] || '').replace(/\/$/, '')
if (!base.startsWith('http')) throw new Error('Give the server address, e.g. http://localhost:4000')
const seed = JSON.parse(readFileSync(new URL('../../shared/seed.json', import.meta.url), 'utf8'))
const real = seed.reviews.filter((r) => !r.sample)

const login = await (await fetch(`${base}/api/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) })).json()
if (!login.token) throw new Error(`Admin login failed: ${login.error}`)
const h = { Authorization: `Bearer ${login.token}`, 'Content-Type': 'application/json' }
const call = async (method, path, body) => {
  const r = await fetch(`${base}/api/admin/${path}`, { method, headers: h, body: body && JSON.stringify(body) })
  const out = await r.json()
  if (!r.ok) throw new Error(`${method} ${path}: ${out.error}`)
  return out
}

let removed = 0, added = 0
const now = await call('GET', 'reviews')
for (const r of now) if (r.sample) { await call('DELETE', `reviews/${r.id}`); removed++ }
for (const r of real) {
  if (now.some((x) => !x.sample && x.author === r.author)) continue
  const { id, ...row } = r
  await call('POST', 'reviews', row)
  added++
}
for (const c of await call('GET', 'courses')) {
  if (c.slug === 'kids-tarbiya' && c.photo === 'asset:circle') await call('PUT', `courses/${c.id}`, { ...c, photo: 'asset:girl' })
}
console.log(`${base}: ${removed} sample reviews removed, ${added} real reviews added`)
