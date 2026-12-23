// Fills an empty database with the starting content from shared/seed.json,
// and creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD in server/.env.
//   npm run seed            fill only if empty
//   npm run seed -- --reset delete all content (not bookings or admins) and fill again
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { hashPassword } from './auth.js'
import { connect } from './db.js'
import { resources } from './resources.js'
import older from './older.js'
import { mergeContent, updateContent } from './updates.js'

const seed = JSON.parse(readFileSync(new URL('../../shared/seed.json', import.meta.url), 'utf8'))

async function insert(db, table, rows) {
  const r = resources[table]
  for (const row of rows) {
    const cols = ['id', ...r.cols.filter((c) => c in row)]
    const values = cols.map((c) => (r.json?.includes(c) ? JSON.stringify(row[c]) : row[c]))
    await db.query(`insert into ${table} (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')})`, values)
  }
  await db.query(`select setval(pg_get_serial_sequence('${table}', 'id'), greatest((select max(id) from ${table}), 1))`)
}

export async function seedIfEmpty(db, { reset = false } = {}) {
  if (reset) await db.exec('delete from reviews; delete from sessions; delete from modules; delete from names; delete from plans; delete from courses; delete from teachers; delete from settings;')
  const [{ n }] = await db.query('select count(*)::int as n from settings')
  if (n === 0) {
    await db.query('insert into settings (key, value) values ($1, $2)', ['site', JSON.stringify(seed.site)])
    await insert(db, 'courses', seed.courses)
    await insert(db, 'teachers', seed.teachers)
    await insert(db, 'reviews', seed.reviews)
    await insert(db, 'plans', seed.plans)
    await insert(db, 'modules', seed.modules)
    await insert(db, 'sessions', seed.modules.flatMap((m) => m.sessions))
    await insert(db, 'names', seed.names)
    // It already has the newest texts, so the updates for older databases are not for this one
    await db.query("insert into settings (key, value) values ('update-2026-12-20', 'true'), ('update-2026-12-22', 'true') on conflict (key) do nothing")
    console.log('Database filled with the starting content.')
  }

  // Databases filled before course levels, reasons and questions existed get the starting
  // ones once, and only for courses where all three are still empty.
  const done = await db.query("select 1 from settings where key = 'upgrade-course-extras'")
  for (const c of done.length ? [] : seed.courses) {
    if (!c.levels?.length && !c.why?.length && !c.faqs?.length) continue
    await db.query(
      `update courses set levels = $2, why = $3, faqs = $4
       where slug = $1 and levels = '[]'::jsonb and why = '[]'::jsonb and faqs = '[]'::jsonb`,
      [c.slug, JSON.stringify(c.levels ?? []), JSON.stringify(c.why ?? []), JSON.stringify(c.faqs ?? [])],
    )
  }
  if (!done.length) await db.query("insert into settings (key, value) values ('upgrade-course-extras', 'true')")

  const changed = (await updateContent(db)) + (await mergeContent(db, older, seed))
  if (changed) console.log(`Text updated: ${changed} items.`)

  const [{ admins }] = await db.query('select count(*)::int as admins from admins')
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (admins === 0 && ADMIN_EMAIL && ADMIN_PASSWORD) {
    await db.query('insert into admins (email, password_hash) values ($1, $2)', [ADMIN_EMAIL.toLowerCase(), hashPassword(ADMIN_PASSWORD)])
    console.log(`Admin account created for ${ADMIN_EMAIL}.`)
  } else if (admins === 0) {
    console.warn('No admin yet: set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env and restart.')
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const db = await connect()
  await seedIfEmpty(db, { reset: process.argv.includes('--reset') })
  await db.close()
}
