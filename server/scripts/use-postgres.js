// Moves the local server from PGlite to the PostgreSQL installed on this computer.
//   npm run use-postgres
// It asks for the password of the "postgres" user (the one chosen in the PostgreSQL installer;
// typing is hidden), creates the "tajweed" database, copies everything from PGlite into it
// (only if the new database is still empty), and sets DATABASE_URL in server/.env.
// Stop the server (npm run dev) before running this.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const host = process.env.PGHOST || 'localhost'
const port = process.env.PGPORT || '5432'
const name = 'tajweed'
const envFile = new URL('../.env', import.meta.url)
// The same order as schema.sql, so every row's links already exist when it is copied
const tables = ['admins', 'settings', 'courses', 'teachers', 'reviews', 'plans', 'modules', 'sessions', 'names',
  'bookings', 'parents', 'students', 'reports', 'materials', 'fees', 'files']

function askHidden(question) {
  return new Promise((resolve) => {
    process.stdout.write(question)
    const stdin = process.stdin
    stdin.setRawMode?.(true)
    stdin.resume()
    stdin.setEncoding('utf8')
    let value = ''
    const onData = (ch) => {
      if (ch === '\r' || ch === '\n' || ch === '\u0004') {
        stdin.setRawMode?.(false)
        stdin.pause()
        stdin.off('data', onData)
        process.stdout.write('\n')
        resolve(value)
      } else if (ch === '\u0003') {
        process.stdout.write('\n')
        process.exit(1)
      } else if (ch === '\u0008' || ch === '\u007f') {
        value = value.slice(0, -1)
      } else {
        value += ch
      }
    }
    stdin.on('data', onData)
  })
}

const password = await askHidden('Password of the "postgres" user (from the PostgreSQL installer): ')
const url = (db) => `postgres://postgres:${encodeURIComponent(password)}@${host}:${port}/${db}`

// 1. Create the database
const admin = new pg.Client({ connectionString: url('postgres') })
try {
  await admin.connect()
} catch (e) {
  console.error(e.code === '28P01' ? 'That password is wrong. Run the command again.' : `Could not reach PostgreSQL on ${host}:${port}: ${e.message}`)
  process.exit(1)
}
const [exists] = (await admin.query('select 1 from pg_database where datname = $1', [name])).rows
if (!exists) {
  await admin.query(`create database ${name}`)
  console.log(`Created the "${name}" database.`)
} else {
  console.log(`The "${name}" database already exists.`)
}
await admin.end()

// 2. Make the tables
const db = new pg.Client({ connectionString: url(name) })
await db.connect()
await db.query(readFileSync(new URL('../src/schema.sql', import.meta.url), 'utf8'))

// 3. Copy the data from PGlite, only into an empty database
const liteDir = fileURLToPath(new URL('../.data/pglite', import.meta.url))
const [{ n }] = (await db.query('select count(*)::int as n from settings')).rows
if (n > 0) {
  console.log('The new database already has content, so nothing was copied.')
} else if (!existsSync(liteDir)) {
  console.log('There is no PGlite data to copy. The server will fill the database with the starting content.')
} else {
  const { PGlite } = await import('@electric-sql/pglite')
  // Dates stay "2026-12-16" and amounts stay numbers, as in the server
  const lite = await PGlite.create(liteDir, { parsers: { 1082: (v) => v, 1700: (v) => Number(v) } })
  await db.query('begin')
  try {
    for (const table of tables) {
      const exists = (await lite.query('select to_regclass($1) as t', [table])).rows[0].t
      if (!exists) continue
      const types = Object.fromEntries((await db.query(
        "select column_name, data_type from information_schema.columns where table_schema = 'public' and table_name = $1", [table])).rows.map((c) => [c.column_name, c.data_type]))
      const rows = (await lite.query(`select * from ${table}`)).rows
      for (const row of rows) {
        const cols = Object.keys(row).filter((c) => c in types)
        const values = cols.map((c) => {
          const v = row[c]
          if (v == null) return v
          if (types[c] === 'jsonb' || types[c] === 'json') return JSON.stringify(v)
          if (types[c] === 'bytea') return Buffer.from(v)
          return v
        })
        await db.query(`insert into ${table} (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')})`, values)
      }
      // Tables with a numeric id (not settings) continue their numbering after the copied rows
      const [{ seq }] = 'id' in types ? (await db.query(`select pg_get_serial_sequence($1, 'id') as seq`, [table])).rows : [{}]
      if (seq) await db.query(`select setval($1, greatest((select max(id) from ${table}), 1))`, [seq])
      console.log(`  ${table}: ${rows.length}`)
    }
    await db.query('commit')
    console.log('Copied everything from PGlite.')
  } catch (e) {
    await db.query('rollback')
    console.error('Copy failed, nothing was saved:', e.message)
    process.exit(1)
  } finally {
    await lite.close()
  }
}
await db.end()

// 4. Point the server at it
let env = existsSync(envFile) ? readFileSync(envFile, 'utf8') : ''
const line = `DATABASE_URL=${url(name)}`
env = /^DATABASE_URL=.*$/m.test(env) ? env.replace(/^DATABASE_URL=.*$/m, () => line) : `${env.trimEnd()}\n${line}\n`
writeFileSync(envFile, env)
console.log('server/.env now uses PostgreSQL. Start the server again with: npm run dev')
