// The client's text changes of 18 to 20 December 2026, for a database that still has the older text.
// Each rule changes only the old wording it knows, so texts edited in the admin are left alone.
import { resources } from './resources.js'

const TARBIYA = 'Tarbiya for Kids'
export const rabiyya = {
  slug: 'rabiyya', name: 'Rabiyya', gender: 'female', title: 'Tarbiya teacher', photo: '', teaches: 'Children', intro: '', bio: '',
  languages: [], subjects: [TARBIYA], education: [], experience_years: null, joined_year: null, sample: false, sort: 2, published: true,
}
// The group wording from the client's own course plan, changed to one-on-one in an earlier fix
const texts = [
  ['Your child acts, sorts, draws, chooses and solves puzzles with the teacher, so the story stays with them.', 'Children act, sort, draw, vote and solve puzzles, so the story stays with them.'],
  ['Act out real-life scenarios with the teacher and decide: arrogant or humble?', 'Act out real-life scenarios and vote: arrogant or humble?'],
  ['Race the clock to sort examples into the right box', 'Teams race to sort examples into the right box'],
  ['Your child gets a small “trust” to look after until the next session', 'Each child gets a small “trust” to look after until next session'],
]
export const swap = (value) => {
  let s = JSON.stringify(value)
  for (const [a, b] of texts) s = s.split(JSON.stringify(a).slice(1, -1)).join(JSON.stringify(b).slice(1, -1))
  return JSON.parse(s)
}
const faq = (f) => {
  if (f.q === 'Are the classes one-on-one?') return { q: 'Is this a group class?', a: 'Yes. Tarbiya is a live online group class, so children learn and do the activities together. Each session is 60 minutes.' }
  if (f.q === 'Who teaches this course?') return { ...f, a: 'Rabiyya teaches Tarbiya for Kids, to girls and boys aged 7 to 12.' }
  return f
}
const steps = [
  { title: 'Free trial class (includes level check)', text: 'Meet the teacher in a live class. The teacher also checks the student’s level and tells you where to begin. No payment, no commitment.' },
  { title: 'Registration', text: 'Happy with the class? Pick your course, your teacher and a schedule that suits you. You pay only now.' },
  { title: 'One-on-one classes', text: 'Live lessons with one teacher, at times that suit you.' },
]
// The level check happens in the trial, so it is not a step of its own
const checks = ['Free level check', 'Free evaluation']
const trialStep = { title: steps[0].title, text: 'Join a full live class with your teacher, and hear where the student should begin. No payment, no commitment.' }
const fixFreebies = (list) => (list.some((x) => checks.includes(x.title)) ? list.filter((x) => !checks.includes(x.title)).map((x) => (x.title === 'Free trial class' ? trialStep : x)) : list)
const people = { 'A parent': 'A parent from Islamabad', Rija: 'A student from Karachi', 'Ayleen’s mother': 'A mother from Karachi', 'Nibras and Masha’s parent': 'A parent from Canada' }
const spelling = (r) => ({ ...r, body: r.body.replaceAll('Sauleha', 'Sualeha') })
export const fixReview = (r) => spelling(people[r.author] ? { ...r, author: people[r.author], relation: '' } : r)
const order = { 'quran-for-kids': 1, 'kids-tarbiya': 2, 'quran-for-adults': 3 }
export const fixCourse = (c) => ({ ...fixTarbiya(c), sort: order[c.slug] ?? c.sort })
const fixTarbiya = (c) => (c.slug === 'kids-tarbiya' ? swap({
  ...c,
  why: [],
  facts: c.facts.includes('Live group classes') ? c.facts : [...c.facts, 'Live group classes'],
  stats: (c.stats ?? []).map((s) => (/^minutes/.test(s[1]) ? ['60', 'minutes each'] : s)),
  faqs: (c.faqs ?? []).filter((f) => !/trial/i.test(f.q)).map(faq),
}) : c)
export const fixTeacher = (t) => (t.slug === 'sualeha-maryam' ? { ...t, subjects: t.subjects.filter((s) => s !== TARBIYA) } : t)
const includes = { 'A free trial class before you pay': 'A free trial class before you pay (Quran courses)', 'One-on-one live classes': 'Live classes: Quran one-on-one, Tarbiya in a group' }
export const fixSite = (s) => ({
  ...s,
  heroText: s.heroText === 'Online classes for children and adults.' ? 'Read every letter with care, and carry its lessons into everyday life.' : s.heroText,
  steps: s.steps.some((x) => checks.includes(x.title)) ? steps : s.steps,
  freebies: fixFreebies(s.freebies),
  pricing: { ...s.pricing, includes: s.pricing.includes.map((x) => includes[x] ?? x) },
})

// Runs once for every database, when the server starts (see seed.js). What was there before is kept in
// settings under 'before-2026-12-20'.
export async function updateContent(db) {
  const name = 'update-2026-12-20'
  if ((await db.query('select 1 from settings where key = $1', [name])).length) return 0
  const [site] = await db.query("select value from settings where key = 'site'")
  const tables = { courses: fixCourse, sessions: swap, reviews: fixReview, teachers: fixTeacher }
  const old = { site: site?.value }
  for (const t of Object.keys(tables)) old[t] = await db.query(`select * from ${t} order by id`)
  await db.query("insert into settings (key, value) values ('before-2026-12-20', $1) on conflict (key) do nothing", [JSON.stringify(old)])
  let n = 0
  if (old.site && JSON.stringify(fixSite(old.site)) !== JSON.stringify(old.site)) {
    await db.query("update settings set value = $1 where key = 'site'", [JSON.stringify(fixSite(old.site))])
    n++
  }
  for (const [t, fix] of Object.entries(tables)) {
    for (const row of old[t]) {
      const next = fix(row)
      const cols = resources[t].cols.filter((c) => JSON.stringify(next[c]) !== JSON.stringify(row[c]))
      if (!cols.length) continue
      await db.query(
        `update ${t} set ${cols.map((c, i) => `${c} = $${i + 2}`).join(', ')} where id = $1`,
        [row.id, ...cols.map((c) => (resources[t].json?.includes(c) ? JSON.stringify(next[c]) : next[c]))],
      )
      n++
    }
  }
  const cols = resources.teachers.cols.filter((c) => c in rabiyya)
  n += (await db.query(
    `insert into teachers (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}) on conflict (slug) do nothing returning id`,
    cols.map((c) => (resources.teachers.json.includes(c) ? JSON.stringify(rabiyya[c]) : rabiyya[c])),
  )).length
  await db.query("insert into settings (key, value) values ($1, 'true') on conflict (key) do nothing", [name])
  return n
}

// 22 December 2026: the client's two long lists (teachers' CVs, Tarbiyah ages and spelling, forms, prices, policies).
// The new texts are in shared/seed.json and the ones before them in older.js. A text changes only while the database still holds
// the older one, so anything written in the admin since then stays; there only the spelling Tarbiya becomes Tarbiyah.
// What was there before is kept in settings under 'before-2026-12-22'.
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v)
const same = (a, b) => JSON.stringify(sorted(a ?? null)) === JSON.stringify(sorted(b ?? null))
const spell = (v) => (v === undefined || v === null ? v : JSON.parse(JSON.stringify(v).replace(/Tarbiya(?!h)/g, 'Tarbiyah')))
const merge = (now, older, next) => (same(now, older) ? next : spell(now))

export function mergeSite(now, older, next) {
  const out = {}
  for (const k of new Set([...Object.keys(now), ...Object.keys(next)])) {
    if (k === 'pricing') out.pricing = mergeSite(now.pricing ?? {}, older.pricing ?? {}, next.pricing)
    else if (k in now && !(k in next)) { if (!(k in older)) out[k] = now[k] } // a part that is gone, like the discounts
    else out[k] = merge(now[k], older[k], next[k])
  }
  return out
}

export async function mergeContent(db, older, seed) {
  const name = 'update-2026-12-22'
  if ((await db.query('select 1 from settings where key = $1', [name])).length) return 0
  const tables = ['courses', 'teachers', 'plans', 'modules', 'sessions', 'reviews']
  const [site] = await db.query("select value from settings where key = 'site'")
  const now = { site: site?.value }
  for (const t of tables) now[t] = await db.query(`select * from ${t} order by id`)
  await db.query("insert into settings (key, value) values ('before-2026-12-22', $1) on conflict (key) do nothing", [JSON.stringify(now)])
  let n = 0
  if (now.site) {
    const next = mergeSite(now.site, older.site, seed.site)
    if (!same(next, now.site)) { await db.query("update settings set value = $1 where key = 'site'", [JSON.stringify(next)]); n++ }
  }
  // Which older and new item a row belongs to
  const list = (from, t) => (t === 'sessions' ? from.modules.flatMap((m) => m.sessions) : from[t] ?? [])
  const key = { courses: 'slug', teachers: 'slug', plans: 'name', modules: 'title', sessions: 'n' }
  for (const t of tables) {
    const { cols, json = [] } = resources[t]
    for (const row of now[t]) {
      const was = list(older, t).find((x) => key[t] && x[key[t]] === row[key[t]])
      const next = was && list(seed, t).find((x) => x.id === was.id && (t !== 'teachers' || x.slug === was.slug))
      const want = {}
      for (const c of cols) {
        if (/_id$|^slug$/.test(c) || (t === 'reviews' && c === 'body')) continue // links stay, and a parent's own words are never changed
        want[c] = next && c in next ? merge(row[c], was[c] ?? (json.includes(c) ? [] : was[c]), next[c]) : spell(row[c])
      }
      const changed = Object.keys(want).filter((c) => !same(want[c], row[c]))
      if (!changed.length) continue
      await db.query(
        `update ${t} set ${changed.map((c, i) => `${c} = $${i + 2}`).join(', ')} where id = $1`,
        [row.id, ...changed.map((c) => (json.includes(c) ? JSON.stringify(want[c]) : want[c]))],
      )
      n++
    }
  }
  // A teacher who is new in the list
  for (const teacher of seed.teachers.filter((x) => !older.teachers.some((o) => o.slug === x.slug))) {
    const { cols: all, json } = resources.teachers
    const cols = all.filter((c) => c in teacher)
    n += (await db.query(
      `insert into teachers (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}) on conflict (slug) do nothing returning id`,
      cols.map((c) => (json.includes(c) ? JSON.stringify(teacher[c]) : teacher[c])),
    )).length
  }
  await db.query("insert into settings (key, value) values ($1, 'true') on conflict (key) do nothing", [name])
  return n
}
