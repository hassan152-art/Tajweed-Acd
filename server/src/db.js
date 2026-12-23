// One small database layer for two engines:
// - DATABASE_URL set: a real PostgreSQL server (production, or Postgres installed on this computer)
// - no DATABASE_URL: PGlite, PostgreSQL that runs inside Node and keeps its files in server/.data
// Both speak the same SQL, so the rest of the code does not care which one is in use.
import { readFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

let db

export async function connect() {
  if (db) return db
  if (process.env.DATABASE_URL) {
    pg.types.setTypeParser(1082, (v) => v) // dates stay "2026-12-16", with no time zone shift
    pg.types.setTypeParser(1700, (v) => Number(v)) // money amounts as numbers
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: process.env.VERCEL ? 3 : 10 })
    db = {
      engine: 'postgres',
      query: async (sql, params) => (await pool.query(sql, params)).rows,
      exec: (sql) => pool.query(sql),
      close: () => pool.end(),
    }
  } else {
    const { PGlite } = await import('@electric-sql/pglite')
    const dir = process.env.PGLITE_DIR || fileURLToPath(new URL('../.data/pglite', import.meta.url)) // PGLITE_DIR: a test copy
    mkdirSync(dir, { recursive: true })
    const lite = await PGlite.create(dir, { parsers: { 1082: (v) => v, 1700: (v) => Number(v) } })
    db = {
      engine: 'pglite',
      query: async (sql, params) => (await lite.query(sql, params)).rows,
      exec: (sql) => lite.exec(sql),
      close: () => lite.close(),
    }
  }
  await db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
  return db
}
