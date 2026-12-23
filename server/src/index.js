// Tajweed Academy API.
//   /api/site            everything the public website shows, in one response
//   /api/bookings        free trial and free consultation requests (POST)
//   /api/admin/...       the admin CMS (login required)
//   /api/parent/...      the parent portal (parent login required)
// In production it also serves the built website at / and the admin at /admin.
import { existsSync, readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { checkPassword, hashPassword, makeToken, readablePassword, readToken } from './auth.js'
import { connect } from './db.js'
import { withContent } from './page.js'
import { pick, resources } from './resources.js'
import { seedIfEmpty } from './seed.js'
import { monthCount, monthName, nextMonth, classDates, today } from '../../shared/schedule.js'

const db = await connect()
await seedIfEmpty(db)

const app = express()
app.disable('x-powered-by')
// On Vercel the visitor's address comes from Vercel's own proxy header
app.set('trust proxy', process.env.VERCEL ? true : 'loopback')
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' })
  next()
})
app.use('/api', express.json({ limit: '300kb' }))

const fail = (res, status, error) => res.status(status).json({ error })
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next)
const text = (v, max) => String(v ?? '').trim().slice(0, max)

// At most `max` tries per key in `minutes`. Kept in the database, so it holds even when
// Vercel runs several copies of the server at once.
async function allowed(key, max, minutes) {
  await db.query(`delete from attempts where at < now() - interval '1 day'`)
  await db.query('insert into attempts (key) values ($1)', [key])
  const [{ n }] = await db.query(`select count(*)::int as n from attempts where key = $1 and at > now() - make_interval(mins => $2)`, [key, minutes])
  return n <= max
}

/* ---------- Public ---------- */

async function siteContent() {
  const [[settings], courses, teachers, reviews, plans, modules, sessions, names] = await Promise.all([
    db.query(`select value from settings where key = 'site'`),
    db.query('select * from courses where published order by sort, id'),
    db.query('select * from teachers where published order by sort, id'),
    db.query('select * from reviews where published order by sort, id'),
    db.query('select * from plans where published order by sort, id'),
    db.query('select * from modules order by sort, id'),
    db.query('select * from sessions order by n, id'),
    db.query('select * from names order by sort, id'),
  ])
  return {
    site: settings?.value ?? {},
    courses,
    teachers,
    reviews,
    plans: plans.map((p) => ({ ...p, rate: Number(p.rate) })),
    modules: modules.map((m) => ({ ...m, sessions: sessions.filter((s) => s.module_id === m.id) })),
    names,
  }
}
app.get('/api/site', wrap(async (req, res) => {
  res.set('Cache-Control', 'no-cache')
  res.json(await siteContent())
}))

// A time zone name that really exists, or nothing
const zone = (v) => {
  try { return text(v, 60) && new Intl.DateTimeFormat('en', { timeZone: text(v, 60) }) && text(v, 60) } catch { return '' }
}

app.post('/api/bookings', wrap(async (req, res) => {
  const b = req.body || {}
  if (b.website) return res.json({ ok: true }) // hidden field that only bots fill in
  if (!(await allowed(`booking:${req.ip}`, 8, 60))) return fail(res, 429, 'Too many requests. Please message us on WhatsApp instead.')
  const kind = ['consultation', 'message', 'notify'].includes(b.kind) ? b.kind : 'trial'
  const row = {
    kind,
    first_name: text(b.first_name, 80),
    last_name: text(b.last_name, 80),
    email: text(b.email, 120),
    phone: text(b.phone, 40),
    student: text(b.student, 80),
    age: Number.isInteger(Number(b.age)) && Number(b.age) > 0 && Number(b.age) < 120 ? Number(b.age) : null,
    course: text(b.course, 120),
    country: text(b.country, 80),
    class_for: ['child', 'myself'].includes(b.class_for) ? b.class_for : '',
    teacher_id: Number.isInteger(Number(b.teacher_id)) && Number(b.teacher_id) > 0 ? Number(b.teacher_id) : null,
    preferred_time: text(b.preferred_time, 120),
    exact_time: /^([01]\d|2[0-3]):[0-5]\d$/.test(b.exact_time) ? b.exact_time : '',
    timezone: zone(b.timezone),
    message: text(b.message, 1500),
  }
  if (!row.first_name) return fail(res, 400, 'Please give your name.')
  if (!row.email && !row.phone) return fail(res, 400, 'Please give an email or a WhatsApp number so we can reply.')
  if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) return fail(res, 400, 'Please check the email address.')
  if (row.teacher_id) {
    const [t] = await db.query('select id from teachers where id = $1', [row.teacher_id])
    if (!t) row.teacher_id = null
  }
  const cols = Object.keys(row)
  const [saved] = await db.query(
    `insert into bookings (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}) returning id`,
    Object.values(row),
  )
  res.status(201).json({ ok: true, id: saved.id })
}))

/* ---------- Admin login ---------- */

app.post('/api/admin/login', wrap(async (req, res) => {
  if (!(await allowed(`admin:${req.ip}`, 10, 15))) return fail(res, 429, 'Too many attempts. Try again in 15 minutes.')
  const email = text(req.body?.email, 120).toLowerCase()
  const [admin] = await db.query('select * from admins where email = $1', [email])
  if (!admin || !checkPassword(String(req.body?.password || ''), admin.password_hash)) return fail(res, 401, 'Email or password is wrong.')
  res.json({ token: makeToken(admin.id), admin: { id: admin.id, email: admin.email, name: admin.name } })
}))

// Vercel keeps a ready copy of every website page (online/page.js). When something the website shows
// changes, that copy is thrown away, so the very next visitor gets the new text.
const onTheSite = ['settings', 'courses', 'teachers', 'reviews', 'plans', 'modules', 'sessions', 'names']
async function siteChanged(section) {
  if (!process.env.VERCEL || !onTheSite.includes(section)) return
  try {
    const { dangerouslyDeleteByTag } = await import('@vercel/functions')
    await dangerouslyDeleteByTag('content')
  } catch (e) { console.error('The ready pages were not cleared:', e.message) } // they renew by themselves after 5 minutes
}

const admin = express.Router()
admin.use(wrap(async (req, res, next) => {
  const who = readToken(req.get('authorization')?.replace(/^Bearer /, ''))
  const id = /^\d+$/.test(who ?? '') ? Number(who) : null
  const [me] = id ? await db.query('select id, email, name from admins where id = $1', [id]) : []
  if (!me) return fail(res, 401, 'Please log in again.')
  req.admin = me
  next()
}))

admin.get('/me', (req, res) => res.json(req.admin))

admin.post('/password', wrap(async (req, res) => {
  const { current, next } = req.body || {}
  const [me] = await db.query('select password_hash from admins where id = $1', [req.admin.id])
  if (!checkPassword(String(current || ''), me.password_hash)) return fail(res, 400, 'The current password is wrong.')
  if (String(next || '').length < 10) return fail(res, 400, 'Use at least 10 characters.')
  await db.query('update admins set password_hash = $1 where id = $2', [hashPassword(String(next)), req.admin.id])
  res.json({ ok: true })
}))

// Every studying student's month: how many classes are done, and which fee is the next one to make.
// The next month's fee is due before its first class, so it is asked for once this month's last class is done or its day has passed.
async function monthBoard() {
  const now = today(), month = now.slice(0, 7), next = nextMonth(month)
  const students = await db.query(`select s.id, s.name, s.parent_id, s.class_days, s.class_time, s.started_on, s.class_fee, s.fee_currency, p.name as parent, p.phone, c.title as course
    from students s join parents p on p.id = s.parent_id left join courses c on c.id = s.course_id where s.status = 'active' order by s.name, s.id`)
  const reports = await db.query("select student_id, to_char(day, 'YYYY-MM-DD') as day from reports where day >= $1", [`${month}-01`])
  const fees = await db.query('select id, student_id, month, status from fees where student_id is not null and month = any($1::text[])', [[monthName(month), monthName(next)]])
  return {
    name: monthName(month), next: monthName(next),
    students: students.map((s) => {
      const count = monthCount(s, reports.filter((r) => r.student_id === s.id), month)
      const last = classDates(s.class_days, month, s.started_on).at(-1)
      const fee = (m) => {
        const made = fees.find((f) => f.student_id === s.id && f.month === monthName(m))
        const classes = classDates(s.class_days, m, s.started_on).length
        return { month: m, name: monthName(m), classes, amount: Math.round(classes * Number(s.class_fee || 0) * 100) / 100, id: made?.id ?? null, status: made?.status ?? null }
      }
      const complete = count.planned > 0 && count.done >= count.planned
      const over = complete || (!!last && now > last)
      const here = fee(month), after = fee(next)
      return { ...s, class_fee: s.class_fee == null ? null : Number(s.class_fee), ...count, complete, over, fee: here.classes && !here.id ? here : over && after.classes && !after.id ? after : null }
    }),
  }
}

// Makes one student's fee for one month: the classes in that month times the fee for one class
admin.post('/students/:id/fee', wrap(async (req, res) => {
  const month = String(req.body?.month || '')
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return fail(res, 400, 'Choose a month.')
  const [s] = await db.query('select * from students where id = $1', [Number(req.params.id)])
  if (!s) return fail(res, 404, 'Not found.')
  const classes = classDates(s.class_days, month, s.started_on).length
  if (!classes) return fail(res, 400, 'There are no classes in that month. Choose the class days first.')
  if (!Number(s.class_fee)) return fail(res, 400, 'Write the fee for one class on the student’s page first.')
  const [row] = await db.query(`insert into fees (parent_id, student_id, month, amount, currency, note) values ($1, $2, $3, $4, $5, $6)
    on conflict (student_id, month) where student_id is not null do nothing returning *`,
  [s.parent_id, s.id, monthName(month), Math.round(classes * Number(s.class_fee) * 100) / 100, s.fee_currency || '$', `${s.name}: ${classes} ${classes === 1 ? 'class' : 'classes'}`])
  row ? res.status(201).json(row) : fail(res, 409, `The fee for ${monthName(month)} is already there.`)
}))

admin.get('/stats', wrap(async (req, res) => {
  const rows = await db.query(`select kind, status, count(*)::int as n from bookings group by kind, status`)
  const latest = await db.query('select * from bookings order by created_at desc limit 6')
  const counts = await db.query(`select
    (select count(*)::int from courses) as courses, (select count(*)::int from teachers) as teachers,
    (select count(*)::int from reviews) as reviews, (select count(*)::int from sessions) as sessions,
    (select count(*)::int from parents) as parents, (select count(*)::int from students where status = 'active') as students,
    (select count(*)::int from fees where status = 'due') as fees_due`)
  // For the dashboard: requests per day for the last 14 days, the newest class reports,
  // fees still due, and families who have no login yet
  const days = await db.query(`select to_char(d, 'YYYY-MM-DD') as day, count(b.id)::int as n
    from generate_series(current_date - 13, current_date, interval '1 day') d
    left join bookings b on b.created_at::date = d::date group by d order by d`)
  const reports = await db.query(`select r.id, r.day, r.attendance, r.lesson, r.stars, s.name as student, s.id as student_id
    from reports r join students s on s.id = r.student_id order by r.day desc, r.id desc limit 5`)
  const due = await db.query(`select f.id, f.month, f.amount, f.currency, p.name as parent, p.id as parent_id
    from fees f join parents p on p.id = f.parent_id where f.status = 'due' order by f.created_at, f.id limit 5`)
  const totals = await db.query(`select currency, sum(amount)::float as total from fees where status = 'due' group by currency order by currency`)
  const [extra] = await db.query(`select
    (select count(*)::int from parents where active and password_hash = '') as no_login,
    (select count(*)::int from reports where day >= current_date - 6) as reports_week,
    (select count(*)::int from bookings where created_at >= now() - interval '7 days') as bookings_week`)
  res.json({ bookings: rows, latest, ...counts[0], ...extra, days, reports, due, due_totals: totals, month: await monthBoard() })
}))

admin.get('/settings', wrap(async (req, res) => {
  const [row] = await db.query(`select value from settings where key = 'site'`)
  res.json(row?.value ?? {})
}))
admin.put('/settings', wrap(async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return fail(res, 400, 'Settings must be an object.')
  await db.query(`insert into settings (key, value) values ('site', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(req.body)])
  await siteChanged('settings')
  res.json(req.body)
}))

// Photos (JPEG, PNG, WebP), and for the parent portal PDFs and MP3s, saved in the database.
// Vercel takes at most 4.5 MB in one request, so a file over 4 MB comes in pieces (below).
const types = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf', 'audio/mpeg': 'mp3' }
admin.post('/upload', express.raw({ type: Object.keys(types), limit: '4mb' }), wrap(async (req, res) => {
  const type = req.get('content-type')
  if (!types[type] || !Buffer.isBuffer(req.body) || !req.body.length) return fail(res, 400, 'Send a photo (JPEG, PNG, WebP), a PDF or an MP3.')
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}.${types[type]}`
  await db.query('insert into files (name, type, size, data) values ($1, $2, $3, $4)', [name, type, req.body.length, req.body])
  res.status(201).json({ url: `/uploads/${name}` })
}))

// A big file, up to 40 MB: first its size and type, then each piece, then "done". Pieces that never finished are cleared after a day.
const PART = 3 * 1024 * 1024
const BIG = 40 * 1024 * 1024
admin.post('/upload/big', wrap(async (req, res) => {
  const { type } = req.body || {}
  const size = Number(req.body?.size)
  if (!types[type]) return fail(res, 400, 'Send a photo (JPEG, PNG, WebP), a PDF or an MP3.')
  if (!Number.isInteger(size) || size < 1 || size > BIG) return fail(res, 400, 'That file is over 40 MB. Please make it smaller, or put it on Google Drive and paste the link.')
  await db.query("delete from files where not ready and created_at < now() - interval '1 day'")
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}.${types[type]}`
  await db.query("insert into files (name, type, size, data, ready, part_size) values ($1, $2, $3, '', false, $4)", [name, type, size, PART])
  res.status(201).json({ name, part: PART })
}))
admin.put('/upload/big/:name/:n', express.raw({ type: 'application/octet-stream', limit: '4mb' }), wrap(async (req, res) => {
  const n = Number(req.params.n)
  const [f] = await db.query('select size from files where name = $1 and not ready', [req.params.name])
  if (!f || !Number.isInteger(n) || n < 0 || n * PART >= f.size) return fail(res, 404, 'Not found.')
  if (!Buffer.isBuffer(req.body) || req.body.length !== Math.min(PART, f.size - n * PART)) return fail(res, 400, 'A piece of the file is missing. Please try again.')
  await db.query('insert into file_parts (file, n, data) values ($1, $2, $3) on conflict (file, n) do update set data = excluded.data', [req.params.name, n, req.body])
  res.json({ ok: true })
}))
admin.post('/upload/big/:name/done', wrap(async (req, res) => {
  const [f] = await db.query('select f.size, coalesce(sum(length(p.data)), 0)::int as got from files f left join file_parts p on p.file = f.name where f.name = $1 group by f.size', [req.params.name])
  if (!f) return fail(res, 404, 'Not found.')
  if (f.got !== f.size) return fail(res, 400, 'A piece of the file is missing. Please try again.')
  await db.query('update files set ready = true where name = $1', [req.params.name])
  res.json({ url: `/uploads/${req.params.name}` })
}))

// Makes a new login password for a parent. It is shown to the admin once, to send on WhatsApp;
// the parent is asked to choose their own password at the next login.
admin.post('/parents/:id/password', wrap(async (req, res) => {
  const password = readablePassword()
  const rows = await db.query('update parents set password_hash = $1, must_change = true where id = $2 returning id', [hashPassword(password), Number(req.params.id)])
  rows.length ? res.json({ password }) : fail(res, 404, 'Not found.')
}))

// The same five actions for every editable table
const table = (req, res, next) => {
  req.resource = Object.hasOwn(resources, req.params.table) && resources[req.params.table]
  if (!req.resource) return fail(res, 404, 'Unknown section.')
  next()
}
admin.get('/:table', table, wrap(async (req, res) => {
  res.json(await db.query(`select ${req.resource.select ?? '*'} from ${req.params.table} order by ${req.resource.order}`))
}))
admin.post('/:table', table, wrap(async (req, res) => {
  if (req.resource.noCreate) return fail(res, 405, 'These are added from the website.')
  const { cols, values } = pick(req.resource, req.body || {})
  if (!cols.length) return fail(res, 400, 'Nothing to save.')
  const [row] = await db.query(`insert into ${req.params.table} (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}) returning ${req.resource.select ?? '*'}`, values)
  await siteChanged(req.params.table)
  res.status(201).json(row)
}))
admin.put('/:table/:id', table, wrap(async (req, res) => {
  const { cols, values } = pick(req.resource, req.body || {})
  if (!cols.length) return fail(res, 400, 'Nothing to save.')
  const [row] = await db.query(
    `update ${req.params.table} set ${cols.map((c, i) => `${c} = $${i + 1}`).join(', ')} where id = $${cols.length + 1} returning ${req.resource.select ?? '*'}`,
    [...values, Number(req.params.id)],
  )
  await siteChanged(req.params.table)
  row ? res.json(row) : fail(res, 404, 'Not found.')
}))
admin.delete('/:table/:id', table, wrap(async (req, res) => {
  const rows = await db.query(`delete from ${req.params.table} where id = $1 returning id`, [Number(req.params.id)])
  await siteChanged(req.params.table)
  rows.length ? res.json({ ok: true }) : fail(res, 404, 'Not found.')
}))

app.use('/api/admin', admin)

/* ---------- Parent portal ---------- */

app.post('/api/parent/login', wrap(async (req, res) => {
  if (!(await allowed(`parent:${req.ip}`, 10, 15))) return fail(res, 429, 'Too many attempts. Try again in 15 minutes, or message us on WhatsApp.')
  const email = text(req.body?.email, 120).toLowerCase()
  const [p] = await db.query('select id, password_hash, active from parents where email = $1', [email])
  if (!p || !p.active || !p.password_hash || !checkPassword(String(req.body?.password || ''), p.password_hash)) {
    return fail(res, 401, 'Email or password is wrong.')
  }
  await db.query('update parents set last_login = now() where id = $1', [p.id])
  res.json({ token: makeToken(`p${p.id}`, 30) })
}))

const parent = express.Router()
parent.use(wrap(async (req, res, next) => {
  const who = readToken(req.get('authorization')?.replace(/^Bearer /, ''))
  const id = /^p\d+$/.test(who ?? '') ? Number(who.slice(1)) : null
  const [me] = id ? await db.query('select id, name, email, phone, must_change from parents where id = $1 and active', [id]) : []
  if (!me) return fail(res, 401, 'Please log in again.')
  req.parent = me
  next()
}))

// Everything the portal shows, in one answer
parent.get('/me', wrap(async (req, res) => {
  const students = await db.query(`select s.id, s.name, s.gender, s.age, s.level, s.schedule, s.class_days, s.class_time, s.class_link, s.status, s.started_on, s.course_id,
      c.title as course, c.slug as course_slug, c.color as course_color,
      t.name as teacher, t.slug as teacher_slug, t.gender as teacher_gender, t.photo as teacher_photo, t.id as teacher_id
    from students s left join courses c on c.id = s.course_id left join teachers t on t.id = s.teacher_id
    where s.parent_id = $1 and s.status <> 'left' order by s.name, s.id`, [req.parent.id])
  const ids = students.map((s) => s.id)
  const reports = ids.length ? await db.query(`select id, student_id, day, attendance, lesson, homework, teacher_note, stars from reports
    where student_id = any($1::int[]) order by day desc, id desc limit 200`, [ids]) : []
  const courses = students.map((s) => s.course_id).filter(Boolean)
  const materials = await db.query(`select id, title, kind, url, course_id, student_id, note from materials
    where student_id = any($1::int[]) or (student_id is null and course_id = any($2::int[])) order by sort, id`, [ids, courses])
  const fees = await db.query('select id, month, amount, currency, status, paid_on, note from fees where parent_id = $1 order by created_at desc, id desc limit 24', [req.parent.id])
  const [site] = await db.query(`select value from settings where key = 'site'`)
  res.json({
    parent: req.parent,
    students: students.map((s) => ({
      ...s,
      reports: reports.filter((r) => r.student_id === s.id).slice(0, 31),
      materials: materials.filter((m) => m.student_id === s.id || (m.student_id == null && m.course_id === s.course_id)),
    })),
    fees,
    whatsapp: site?.value?.whatsapp ?? '',
  })
}))

parent.post('/password', wrap(async (req, res) => {
  const { current, next } = req.body || {}
  const [me] = await db.query('select password_hash from parents where id = $1', [req.parent.id])
  if (!checkPassword(String(current || ''), me.password_hash)) return fail(res, 400, 'The current password is wrong.')
  if (String(next || '').length < 8) return fail(res, 400, 'Use at least 8 characters.')
  if (String(next) === String(current)) return fail(res, 400, 'Choose a password that is different from the one we sent you.')
  await db.query('update parents set password_hash = $1, must_change = false where id = $2', [hashPassword(String(next)), req.parent.id])
  res.json({ ok: true })
}))

app.use('/api/parent', parent)
app.use('/api', (req, res) => fail(res, 404, 'Not found.'))

/* ---------- Files ---------- */

// Files saved before uploads moved into the database still work from server/uploads
app.use('/uploads', express.static(fileURLToPath(new URL('../uploads/', import.meta.url)), { maxAge: '30d', immutable: true }))
app.get('/uploads/:name', wrap(async (req, res) => {
  const [f] = await db.query('select type, size, data, part_size from files where name = $1 and ready', [req.params.name])
  if (!f) return res.status(404).send('Not found')
  res.set({ 'Content-Type': f.type, 'Cache-Control': 'public, max-age=31536000, immutable' })
  if (!f.part_size) return res.send(Buffer.from(f.data))
  // A big file goes out piece by piece. Phones and PDF readers may ask for only a part of it ("bytes=0-65535").
  let from = 0, to = f.size - 1
  const ask = /^bytes=(\d*)-(\d*)$/.exec(req.get('range') || '')
  if (ask && (ask[1] || ask[2])) {
    if (ask[1]) { from = Number(ask[1]); if (ask[2]) to = Math.min(to, Number(ask[2])) } else from = Math.max(0, f.size - Number(ask[2]))
    if (from > to) return res.status(416).set('Content-Range', `bytes */${f.size}`).end()
    res.status(206).set('Content-Range', `bytes ${from}-${to}/${f.size}`)
  }
  res.set({ 'Accept-Ranges': 'bytes', 'Content-Length': String(to - from + 1) })
  if (req.method === 'HEAD') return res.end()
  for (let n = Math.floor(from / f.part_size); n * f.part_size <= to; n++) {
    const [p] = await db.query('select data from file_parts where file = $1 and n = $2', [req.params.name, n])
    if (!p || res.destroyed) return res.destroy()
    const start = n * f.part_size
    const piece = Buffer.from(p.data).subarray(Math.max(0, from - start), to - start + 1)
    if (!res.write(piece)) await new Promise((go) => { res.once('drain', go); res.once('close', go) })
  }
  res.end()
}))
// Built-in photos, so the admin can preview "asset:" photos
app.use('/builtin', express.static(fileURLToPath(new URL('../../website/src/assets/photos/', import.meta.url)), { maxAge: '1d' }))

// Production: serve the built admin and website if they exist
for (const [base, dir] of [['/admin', '../../admin/dist/'], ['/', '../../website/dist/']]) {
  const path = fileURLToPath(new URL(dir, import.meta.url))
  if (!existsSync(path + 'index.html')) continue
  app.use(base, express.static(path, { index: false, maxAge: '1h' }))
  if (base === '/') {
    app.get('/{*rest}', wrap(async (req, res) => {
      res.set('Cache-Control', 'no-cache').type('html').send(withContent(readFileSync(path + 'index.html', 'utf8'), await siteContent()))
    }))
  } else app.get(`${base}{/*rest}`, (req, res) => res.sendFile(path + 'index.html'))
}

app.use((err, req, res, next) => {
  if (err.code === '23505') return fail(res, 409, /email/.test(err.constraint ?? err.detail ?? '') ? 'There is already a parent with that email.' : 'That web address (slug) is already used. Choose another.')
  if (err.code === '23514' || err.code === '22P02') return fail(res, 400, 'One of the values is not allowed. Please check the form.')
  if (err.code === '23503') return fail(res, 409, 'Something else still uses this item. Change or remove that first.')
  if (err.type === 'entity.too.large') return fail(res, 413, 'That is too large.')
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'The request could not be read.')
  console.error(err)
  fail(res, 500, 'Something went wrong on the server.')
})

// On Vercel the app is handed to Vercel (see online/api/index.js); on a computer or server it listens on PORT.
export default app
if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 4000
  app.listen(port, () => console.log(`API on http://localhost:${port} (database: ${db.engine})`))
}
