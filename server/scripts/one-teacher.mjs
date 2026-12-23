// Leaves one teacher: the one in shared/seed.json (Sualeha Maryam). Removes the sample teachers,
// adds or updates hers, and links the real reviews to her profile.
//   node --env-file=.env scripts/one-teacher.mjs http://localhost:4000
import { readFileSync } from 'node:fs'

const base = (process.argv[2] || '').replace(/\/$/, '')
if (!base.startsWith('http')) throw new Error('Give the server address, e.g. http://localhost:4000')
const seed = JSON.parse(readFileSync(new URL('../../shared/seed.json', import.meta.url), 'utf8'))
const { id: _, ...her } = seed.teachers[0]

const login = await (await fetch(`${base}/api/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) })).json()
if (!login.token) throw new Error(`Admin login failed: ${login.error}`)
const h = { Authorization: `Bearer ${login.token}`, 'Content-Type': 'application/json' }
const call = async (method, path, body) => {
  const r = await fetch(`${base}/api/admin/${path}`, { method, headers: h, body: body && JSON.stringify(body) })
  const out = await r.json()
  if (!r.ok) throw new Error(`${method} ${path}: ${out.error}`)
  return out
}

const all = await call('GET', 'teachers')
// Her profile, also when it was saved before under an older name or link
let mine = all.find((t) => t.slug === her.slug) ?? all.find((t) => !t.sample)
mine = mine ? await call('PUT', `teachers/${mine.id}`, { ...mine, ...her }) : await call('POST', 'teachers', her)
let removed = 0
for (const t of all) if (t.sample) { await call('DELETE', `teachers/${t.id}`); removed++ }
let linked = 0
for (const r of await call('GET', 'reviews')) {
  if (!r.sample && r.teacher_id !== mine.id) { await call('PUT', `reviews/${r.id}`, { ...r, teacher_id: mine.id }); linked++ }
}
console.log(`${base}: ${mine.name} saved, ${removed} sample teachers removed, ${linked} reviews linked`)
