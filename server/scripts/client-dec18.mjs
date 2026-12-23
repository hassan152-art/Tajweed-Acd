// Content changes the client asked for on 18 December 2026:
//   - Rabiyya teaches Tarbiya for Kids, not Sualeha Maryam (her details are added in the admin when they come)
//   - Tarbiya has no free trial: its free trial question is removed, and the price list says who the trial is for
//   - no "Why families choose" on the Tarbiya page until there is feedback for it
//   - Tarbiya is a live group class of 60 minutes, not one-on-one
// and from the client's two videos the same day:
//   - How to begin has three steps; since 20 December the first one is the trial with the level check in it,
//     because trial, class and evaluation sounded like three meetings
//   - reviews say who and where ("A parent from Islamabad"), without names or the teacher
//   - courses in the order Quran for Kids, Tarbiya for Kids, Quran for Adults
// and from the video of 20 December: a message under the home page heading that does not repeat the line above it,
// and the teacher's name spelled Sualeha (not Sauleha) in the review from Canada
//   node scripts/client-dec18.mjs --seed                                   fixes shared/seed.json
//   node --env-file=.env scripts/client-dec18.mjs http://localhost:4000    fixes a running server's database
//   node --env-file=.env scripts/client-dec18.mjs https://... --ask       asks for the admin email and password (typing is hidden)
// Safe to run again: anything already changed is left alone, and an edited Rabiyya profile is not overwritten.
import { readFileSync, writeFileSync } from 'node:fs'
import { fixCourse, fixReview, fixSite, fixTeacher, rabiyya, swap } from '../src/updates.js'

const ask = (question, hidden) => new Promise((resolve) => {
  const { stdin, stdout } = process
  let value = ''
  stdout.write(question)
  stdin.setRawMode?.(true)
  stdin.resume()
  stdin.setEncoding('utf8')
  const onData = (chunk) => {
    for (const ch of chunk) {
      if (ch === '\u0003') process.exit(1)
      if (ch === '\r' || ch === '\n') {
        stdin.off('data', onData)
        stdin.setRawMode?.(false)
        stdin.pause()
        stdout.write('\n')
        return resolve(value)
      }
      if (ch === '\u0008' || ch === '\u007f') { if (value && !hidden) stdout.write('\b \b'); value = value.slice(0, -1) } else { value += ch; if (!hidden) stdout.write(ch) }
    }
  }
  stdin.on('data', onData)
})

const arg = process.argv[2]
if (arg === '--seed') {
  const file = new URL('../../shared/seed.json', import.meta.url)
  const seed = JSON.parse(readFileSync(file, 'utf8'))
  seed.site = fixSite(seed.site)
  seed.courses = seed.courses.map(fixCourse)
  seed.courses.sort((a, b) => a.sort - b.sort)
  seed.reviews = seed.reviews.map(fixReview)
  seed.modules = swap(seed.modules)
  seed.teachers = seed.teachers.map(fixTeacher)
  if (!seed.teachers.some((t) => t.slug === rabiyya.slug)) seed.teachers.push({ id: 2, ...rabiyya })
  writeFileSync(file, JSON.stringify(seed, null, 2) + '\n')
  console.log('shared/seed.json fixed')
} else if (arg?.startsWith('http')) {
  const base = arg.replace(/\/$/, '')
  const who = process.argv.includes('--ask')
    ? { email: (await ask('Admin email (just press Enter if it has not changed): ')).trim() || process.env.ADMIN_EMAIL, password: await ask('Admin password (typing is hidden): ', true) }
    : { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }
  const login = await (await fetch(`${base}/api/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(who) })).json()
  if (!login.token) throw new Error(`Admin login failed: ${login.error}`)
  const call = async (method, path, body) => {
    const r = await fetch(`${base}/api/admin/${path}`, { method, headers: { Authorization: `Bearer ${login.token}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
    const out = await r.json()
    if (!r.ok) throw new Error(`${method} ${path}: ${out.error}`)
    return out
  }
  process.stdin.destroy() // so the program ends by itself after --ask
  let n = 0
  const save = async (path, old, next) => { if (JSON.stringify(old) !== JSON.stringify(next)) { await call('PUT', path, next); n++ } }
  const site = await call('GET', 'settings')
  await save('settings', site, fixSite(site))
  for (const c of await call('GET', 'courses')) await save(`courses/${c.id}`, c, fixCourse(c))
  for (const s of await call('GET', 'sessions')) await save(`sessions/${s.id}`, s, swap(s))
  for (const r of await call('GET', 'reviews')) await save(`reviews/${r.id}`, r, fixReview(r))
  const teachers = await call('GET', 'teachers')
  for (const t of teachers) await save(`teachers/${t.id}`, t, fixTeacher(t))
  if (!teachers.some((t) => t.slug === rabiyya.slug)) { await call('POST', 'teachers', rabiyya); n++ }
  console.log(`${base}: ${n} items changed`)
} else {
  console.log('Use --seed or a server address, e.g. http://localhost:4000')
}
