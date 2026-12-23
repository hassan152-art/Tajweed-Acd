// One-time content fixes from the client's review (December 2026).
//   node scripts/content-fixes.mjs --seed          fixes shared/seed.json
//   node --env-file=.env scripts/content-fixes.mjs http://localhost:4000
//                                                  fixes a running server's database through the admin API
// Only the listed texts and fields change; anything else the admin edited stays as it is.
import { readFileSync, writeFileSync } from 'node:fs'

const WHATSAPP = '+92 321 2251019'

const steps = [
  { title: 'Free trial class', text: 'Book a free trial on our website. Meet the teacher and try a real lesson. Want to talk first? Book a free consultation.' },
  { title: 'Free level check', text: 'During the trial, the teacher checks the student’s level and suggests where to begin. This is free too.' },
  { title: 'Registration', text: 'Happy with the class? Pick your course, your teacher and a schedule that suits you. You pay only now.' },
  { title: 'One-on-one classes', text: 'Live lessons with one teacher, at times that suit you.' },
  { title: 'Progress tracking', text: 'After every class, the teacher’s report appears in your parent portal.' },
]
const freebies = [
  { title: 'Free trial class', text: 'Join a full live class with your teacher. No payment, no commitment.' },
  { title: 'Free level check', text: 'The teacher checks the current level and recommends where to begin.' },
  { title: 'Free consultation', text: 'Not sure where to start? Talk to us about your goals and we will suggest the right course.' },
]

// Exact texts replaced wherever they appear (course pages, Tarbiya sessions, website texts)
const texts = [
  ['A female teacher for women and children, and a male teacher for boys above 8.',
    'Female teachers for women and girls. In Quran classes, boys above 8 can learn with a male teacher.'],
  ['Children act, sort, draw, vote and solve puzzles, so the story stays with them.',
    'Your child acts, sorts, draws, chooses and solves puzzles with the teacher, so the story stays with them.'],
  ['Act out real-life scenarios and vote: arrogant or humble?', 'Act out real-life scenarios with the teacher and decide: arrogant or humble?'],
  ['Teams race to sort examples into the right box', 'Race the clock to sort examples into the right box'],
  ['Each child gets a small “trust” to look after until next session', 'Your child gets a small “trust” to look after until the next session'],
]

// Tarbiya for Kids: one-on-one, 30, 45 or 60 minutes, taught by a female teacher
function fixTarbiya(c) {
  c.stats = (c.stats ?? []).map((s) => (s[1] === 'minutes each' ? ['30–60', 'minutes: 30, 45 or 60'] : s))
  c.faqs = (c.faqs ?? []).map((f) => (f.q === 'Can we choose a male or female teacher?'
    ? { q: 'Who teaches this course?', a: 'A female teacher teaches Tarbiya for Kids, to girls and boys aged 7 to 12. Every class is one-on-one.' }
    : f))
  return c
}

const swap = (value) => {
  let s = JSON.stringify(value)
  for (const [a, b] of texts) s = s.split(JSON.stringify(a).slice(1, -1)).join(JSON.stringify(b).slice(1, -1))
  return JSON.parse(s)
}

function fixSite(site) {
  return swap({ ...site, whatsapp: WHATSAPP, partners: [], steps, freebies })
}

function fixCourse(c) {
  c = swap(c)
  if (c.slug === 'kids-tarbiya') c = fixTarbiya(c)
  if (c.slug === 'friends-with-allah') c.published = false // hidden until the client sends price, teacher and ages
  return c
}

const arg = process.argv[2]
if (arg === '--seed') {
  const file = new URL('../../shared/seed.json', import.meta.url)
  const seed = JSON.parse(readFileSync(file, 'utf8'))
  seed.site = fixSite(seed.site)
  seed.courses = seed.courses.map(fixCourse)
  seed.plans = seed.plans.map((p) => ({ ...p, highlight: false }))
  seed.reviews = seed.reviews.map((r) => ({ ...r, published: false })) // hidden until real reviews come
  seed.modules = swap(seed.modules)
  writeFileSync(file, JSON.stringify(seed, null, 2) + '\n')
  console.log('shared/seed.json fixed')
} else if (arg?.startsWith('http')) {
  const base = arg.replace(/\/$/, '')
  const login = await (await fetch(`${base}/api/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) })).json()
  if (!login.token) throw new Error(`Admin login failed: ${login.error}`)
  const h = { Authorization: `Bearer ${login.token}`, 'Content-Type': 'application/json' }
  const get = async (p) => (await fetch(`${base}/api/admin/${p}`, { headers: h })).json()
  const put = async (p, body) => { const r = await fetch(`${base}/api/admin/${p}`, { method: 'PUT', headers: h, body: JSON.stringify(body) }); if (!r.ok) throw new Error(`${p}: ${(await r.json()).error}`) }
  const changed = (a, b) => JSON.stringify(a) !== JSON.stringify(b)
  let n = 0
  const site = await get('settings')
  const nextSite = fixSite(site)
  if (changed(site, nextSite)) { await put('settings', nextSite); n++ }
  for (const c of await get('courses')) { const next = fixCourse(structuredClone(c)); if (changed(c, next)) { await put(`courses/${c.id}`, next); n++ } }
  for (const p of await get('plans')) if (p.highlight) { await put(`plans/${p.id}`, { ...p, highlight: false }); n++ }
  for (const r of await get('reviews')) if (r.published) { await put(`reviews/${r.id}`, { ...r, published: false }); n++ }
  for (const s of await get('sessions')) { const next = swap(s); if (changed(s, next)) { await put(`sessions/${s.id}`, next); n++ } }
  console.log(`${base}: ${n} items fixed`)
} else {
  console.log('Use --seed or a server address, e.g. http://localhost:4000')
}
