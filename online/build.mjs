// Builds the whole academy for Vercel into online/out:
//   public/          the website, with the admin at /admin and the built-in pictures at /builtin
//   api/index.js     the Node API (server/src) as one Vercel function
//   api/page.js      sends the website's page with the newest content inside (online/page.js)
//   vercel.json      sends /api and /uploads to the API, every other page to the right index.html
// Then: vercel deploy online/out --prod --project tajweed-website
import { execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const out = fileURLToPath(new URL('./out/', import.meta.url))
const run = (cmd, cwd) => execSync(cmd, { cwd: root + cwd, stdio: 'inherit' })

run('npm run build', 'website')
run('npm run build', 'admin')

// Empty out/, but keep .vercel (the link to the Vercel project)
if (existsSync(out)) for (const f of readdirSync(out)) if (f !== '.vercel') rmSync(out + f, { recursive: true, force: true })
mkdirSync(out + 'api', { recursive: true })
cpSync(root + 'website/dist', out + 'public', { recursive: true })
cpSync(root + 'admin/dist', out + 'public/admin', { recursive: true })

// Every page of the website goes through api/page.js, so its index.html leaves public/
const live = process.env.LIVE_URL || 'https://tajweed-website-beta.vercel.app'
const content = await fetch(live + '/api/site', { signal: AbortSignal.timeout(20000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
mkdirSync(out + 'server', { recursive: true })
renameSync(out + 'public/index.html', out + 'server/website.html')
writeFileSync(out + 'server/content.json', JSON.stringify(content))
cpSync(root + 'online/page.js', out + 'api/page.js')
console.log(content?.site ? 'A copy of the live content is saved for emergencies' : 'The live content could not be read; without the API, pages show shared/seed.json')
cpSync(root + 'website/src/assets/photos', out + 'public/builtin', { recursive: true })
cpSync(root + 'server/src', out + 'server/src', { recursive: true })
cpSync(root + 'shared/seed.json', out + 'shared/seed.json')
cpSync(root + 'shared/schedule.js', out + 'shared/schedule.js')

writeFileSync(out + 'api/index.js', "// The whole API runs as this one function. Settings come from the Vercel project's environment variables.\nexport { default } from '../server/src/index.js'\n")

const server = JSON.parse(readFileSync(root + 'server/package.json', 'utf8'))
const { express, pg } = server.dependencies
writeFileSync(out + 'package.json', JSON.stringify({ name: 'tajweed-online', private: true, type: 'module', engines: { node: '24.x' }, dependencies: { '@vercel/functions': '^4.0.5', express, pg } }, null, 2) + '\n')

writeFileSync(out + 'vercel.json', JSON.stringify({
  framework: null,
  buildCommand: '',
  outputDirectory: 'public',
  functions: { 'api/index.js': { includeFiles: '{server/src/schema.sql,shared/seed.json}', maxDuration: 30 }, 'api/page.js': { includeFiles: 'server/{website.html,content.json}', maxDuration: 15 } },
  rewrites: [
    { source: '/api/(.*)', destination: '/api/index' },
    { source: '/uploads/(.*)', destination: '/api/index' },
    { source: '/admin', destination: '/admin/index.html' },
    { source: '/admin/((?!assets/).*)', destination: '/admin/index.html' },
    { source: '/((?!assets/|builtin/).*)', destination: '/api/page' },
  ],
  headers: [
    { source: '/(.*)', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
    { source: '/(admin/)?assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
  ],
}, null, 2) + '\n')

writeFileSync(out + '.vercelignore', '.env*\n.vercel\n')
console.log('\nReady in online/out')
