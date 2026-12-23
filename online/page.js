// Vercel function for every page of the website (build.mjs copies it to out/api/page.js).
// It sends index.html with the content from the database inside. Vercel keeps the ready page and gives it to
// the next visitors at once; saving something in the admin throws that copy away (siteChanged in server/src/index.js).
import { readFileSync } from 'node:fs'
import { withContent } from '../server/src/page.js'

const read = (name) => readFileSync(new URL(`../server/${name}`, import.meta.url), 'utf8')
const html = read('website.html')
const copy = JSON.parse(read('content.json')) // the content on the day of the build, if the API does not answer

export default async function page(req, res) {
  const now = await fetch(`https://${req.headers.host}/api/site`, { signal: AbortSignal.timeout(8000) })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
  res.setHeader('Vercel-CDN-Cache-Control', now?.site ? 'public, max-age=300, stale-while-revalidate=2592000' : 'no-store')
  res.setHeader('Vercel-Cache-Tag', 'content')
  res.end(withContent(html, now?.site ? now : copy))
}
