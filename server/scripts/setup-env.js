// Creates server/.env with a random admin password and session secret, once.
import { existsSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'

const file = new URL('../.env', import.meta.url)
if (existsSync(file)) {
  console.log('server/.env already exists; nothing changed.')
} else {
  writeFileSync(file, [
    '# Local settings. Never share or commit this file.',
    'PORT=4000',
    '# Leave empty to use the built-in PGlite database (files in server/.data).',
    '# With PostgreSQL installed: DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/tajweed',
    'DATABASE_URL=',
    `SESSION_SECRET=${randomBytes(32).toString('hex')}`,
    '# First admin account, created when the database has no admin yet',
    'ADMIN_EMAIL=admin@tajweed.test',
    `ADMIN_PASSWORD=${randomBytes(9).toString('base64url')}`,
    '',
  ].join('\n'))
  console.log('Created server/.env. The admin email and password are inside it.')
}
