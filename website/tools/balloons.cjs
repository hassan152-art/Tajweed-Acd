// Draws the hero's balloons: Arabic letters as shiny brown foil balloons filled with helium (client, 22 Dec 2026).
// Each letter comes from the Amiri Bold font, so its shape is a real letter. It is blown up like a balloon (the height of a
// skin under even pressure), gets small creases along its seam, and reflects a bright room in brown foil.
// Dots are drawn as round balloons of their own, with a clear gap, so every letter stays easy to read.
// Run from the website folder: node tools/balloons.cjs   (needs Microsoft Edge; set EDGE to its path if it is elsewhere,
// and OUT to another folder to try something without touching the website)
const { spawn, execSync } = require('child_process')
const fs = require('fs'), os = require('os'), path = require('path')

// The body of each letter, and its dots: x and y of the centre as shares of the body's own box
const letters = {
  alif: { ch: 'ا' },
  ba: { ch: '\u066e', dots: [[.5, 1.36]] }, // ba without its dot
  jim: { ch: 'ح', dots: [[.6, .5]] },
  dal: { ch: 'د' },
  nun: { ch: '\u06ba', dots: [[.47, -.14]] }, // nun without its dot
  mim: { ch: 'م' },
  waw: { ch: 'و' },
  sin: { ch: 'س' },
}
const out = process.env.OUT || path.join(__dirname, '../src/assets/balloons')
const fontFile = path.join(__dirname, '../node_modules/@fontsource/amiri/files/amiri-arabic-700-normal.woff2')
const edge = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'

const page = `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:AmiriB;font-weight:700;src:url(data:font/woff2;base64,FONTDATA) format('woff2')}</style>
<script>
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
// Brown foil, from its darkest reflection to its brightest
const ramp = [[0, 26, 11, 3], [.22, 58, 28, 12], [.42, 102, 57, 25], [.62, 156, 100, 54], [.82, 226, 182, 132], [1, 255, 247, 234]]
const foil = (l) => { l = clamp(l); let i = 1; while (ramp[i][0] < l) i++; const a = ramp[i - 1], b = ramp[i], t = (l - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t) }
// The room the foil reflects: a big window up on the left, a thin light on the right, a warm floor, a dark horizon
const room = (x, y, z) => {
  const up = -y
  let l = .30 + .24 * smooth(-.1, .9, up) + .20 * smooth(-.35, -.95, up)
  l -= .26 * Math.exp(-((up + .16) ** 2) / .035)
  l += .72 * smooth(.80, .95, x * -.46 + up * .66 + z * .59)
  l += .38 * smooth(.90, .985, x * .80 + up * .16 + z * .58)
  l += .16 * smooth(.86, .97, x * -.72 - up * .42 + z * .55)
  return l
}
const noise = (seed) => { const v = Array.from({ length: 512 }, (_, i) => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1 }); return (x) => { const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f); return v[i & 511] * (1 - t) + v[(i + 1) & 511] * t } }

window.make = async (letters) => {
  const S = 600, lw = S * .135, R = S * .083, edgePad = 10, rim = 5
  await document.fonts.load('700 ' + S + 'px AmiriB', letters.map((l) => l.ch).join(''))
  const done = []
  for (const [k, L] of letters.entries()) {
    const m = document.createElement('canvas').getContext('2d'); m.font = '700 ' + S + 'px AmiriB'
    const t = m.measureText(L.ch), bw = t.actualBoundingBoxLeft + t.actualBoundingBoxRight, bh = t.actualBoundingBoxAscent + t.actualBoundingBoxDescent
    // the box: the body with its thickness, and the dots wherever they stick out
    const dots = (L.dots || []).map(([x, y]) => [x * bw, y * bh])
    const x0 = Math.min(-lw / 2, ...dots.map((d) => d[0] - R)), x1 = Math.max(bw + lw / 2, ...dots.map((d) => d[0] + R))
    const y0 = Math.min(-lw / 2, ...dots.map((d) => d[1] - R)), y1 = Math.max(bh + lw / 2, ...dots.map((d) => d[1] + R))
    const w = Math.ceil(x1 - x0) + edgePad * 2, h = Math.ceil(y1 - y0) + edgePad * 2, ox = edgePad - x0, oy = edgePad - y0
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = cv.getContext('2d', { willReadFrequently: true })
    c.font = m.font; c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = lw
    c.strokeText(L.ch, ox + t.actualBoundingBoxLeft, oy + t.actualBoundingBoxAscent); c.fillText(L.ch, ox + t.actualBoundingBoxLeft, oy + t.actualBoundingBoxAscent)
    for (const [x, y] of dots) { c.beginPath(); c.arc(ox + x, oy + y, R, 0, 7); c.fill() }
    const img = c.getImageData(0, 0, w, h), px = img.data, N = w * h
    const inside = new Uint8Array(N); for (let i = 0; i < N; i++) inside[i] = px[i * 4 + 3] > 127 ? 1 : 0

    // for each point, the nearest point of the outline (two sweeps), so creases can run straight in from the seam
    const near = new Int32Array(N).fill(-1), dist = new Float32Array(N).fill(1e9)
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (inside[i] && !(inside[i - 1] && inside[i + 1] && inside[i - w] && inside[i + w])) { near[i] = i; dist[i] = 0 } }
    const look = (i, x, y, j) => { const q = near[j]; if (q < 0) return; const d = Math.hypot(x - q % w, y - Math.floor(q / w)); if (d < dist[i]) { dist[i] = d; near[i] = q } }
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 1; y < h - 1; y++) { for (let x = 1; x < w - 1; x++) { const i = y * w + x; look(i, x, y, i - 1); look(i, x, y, i - w); look(i, x, y, i - w - 1); look(i, x, y, i - w + 1) } for (let x = w - 2; x > 0; x--) { const i = y * w + x; look(i, x, y, i + 1) } }
      for (let y = h - 2; y > 0; y--) { for (let x = w - 2; x > 0; x--) { const i = y * w + x; look(i, x, y, i + 1); look(i, x, y, i + w); look(i, x, y, i + w + 1); look(i, x, y, i + w - 1) } for (let x = 1; x < w - 1; x++) { const i = y * w + x; look(i, x, y, i - 1) } }
    }
    // how far along the outline each outline point is
    const along = new Float32Array(N).fill(-1); let s = 0
    for (let i = 0; i < N; i++) if (near[i] === i && along[i] < 0) { let p = i; while (p >= 0) { along[p] = s++; let q = -1; for (const d of [1, w, -1, -w, w + 1, w - 1, -w + 1, -w - 1]) if (near[p + d] === p + d && along[p + d] < 0) { q = p + d; break } p = q } s += 40 }

    // the skin under pressure: laplace(u) = -1 inside the seam, 0 on it; the height is sqrt(2u)
    const u = new Float32Array(N), list = []; for (let i = 0; i < N; i++) if (inside[i] && dist[i] > rim) list.push(i)
    for (let it = 0; it < 260; it++) for (const i of list) u[i] += 1.9 * ((u[i - 1] + u[i + 1] + u[i - w] + u[i + w] + 1) / 4 - u[i])
    const n1 = noise(k + 1), n2 = noise(k + 9), H = new Float32Array(N)
    for (let i = 0; i < N; i++) if (inside[i]) {
      const a = along[near[i]], d = dist[i]
      const crease = (n1(a / 15) * 3.4 * Math.exp(-d / 17) + n2(a / 38) * 3.6 * Math.exp(-d / 34)) * smooth(0, 9, d)
      H[i] = .86 * Math.sqrt(2 * Math.max(0, u[i])) + crease
    }
    // a light blur takes the pixel steps out of the creases
    const blur = (A) => { const B = new Float32Array(N); for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x; if (inside[i]) B[i] = (A[i] * 4 + (A[i - 1] + A[i + 1] + A[i - w] + A[i + w]) * 2 + A[i - w - 1] + A[i - w + 1] + A[i + w - 1] + A[i + w + 1]) / 16 } return B }
    let F = H; for (let b = 0; b < 5; b++) F = blur(F)
    const o = c.createImageData(w, h)
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, al = px[i * 4 + 3]; if (!al) continue
      // on the soft edge itself, take the slope from just inside
      const j = inside[i] ? i : [i - 1, i + 1, i - w, i + w].find((q) => inside[q]) ?? i
      let gx = (F[j + 1] - F[j - 1]) / 2, gy = (F[j + w] - F[j - w]) / 2
      const g = Math.hypot(gx, gy), lim = 2.6; if (g > lim) { gx *= lim / g; gy *= lim / g }
      const z = 1 / Math.hypot(gx, gy, 1), nx = -gx * z, ny = -gy * z
      let l = room(2 * z * nx, 2 * z * ny, 2 * z * z - 1)
      l += .10 * smooth(.35, 1, z) - .10 * smooth(.6, .25, z) // the belly is a little lighter, the sides a little darker
      if (dist[i] < rim) l = l * .55 + .16 // the flat welded seam
      const col = foil(l)
      o.data[i * 4] = col[0]; o.data[i * 4 + 1] = col[1]; o.data[i * 4 + 2] = col[2]; o.data[i * 4 + 3] = al
    }
    c.putImageData(o, 0, 0)
    done.push({ w, h, url: cv.toDataURL('image/webp', .84) })
  }
  return done
}
</script>`.replace('FONTDATA', () => fs.readFileSync(fontFile).toString('base64'))

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'balloons-'))
const html = path.join(tmp, 'make.html'), port = 9300 + Math.floor(Math.random() * 500)
fs.writeFileSync(html, page)
const ed = spawn(edge, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(tmp, 'profile')}`, '--no-first-run', '--disable-gpu', '--disable-extensions', 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const done = async (code) => {
  try { execSync(`taskkill /PID ${ed.pid} /T /F`, { stdio: 'ignore' }) } catch {}
  for (let i = 0; i < 8; i++) { try { fs.rmSync(tmp, { recursive: true, force: true }); break } catch { await sleep(500) } }
  process.exit(code)
}
setTimeout(() => { console.error('Edge took too long'); done(2) }, 80000)
;(async () => {
  let list
  for (let i = 0; i < 80; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.find((t) => t.type === 'page')) break } catch {} await sleep(250) }
  const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl)
  await new Promise((r) => ws.addEventListener('open', r))
  let id = 0; const wait = new Map()
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id) } })
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  await send('Page.navigate', { url: 'file:///' + html.replace(/\\/g, '/') }); await sleep(1200)
  const names = Object.keys(letters)
  const r = await send('Runtime.evaluate', { expression: `make(${JSON.stringify(Object.values(letters))})`, awaitPromise: true, returnByValue: true })
  const made = r.result?.result?.value
  if (!Array.isArray(made)) { console.error('Could not draw:', JSON.stringify(r.result).slice(0, 400)); return done(1) }
  fs.mkdirSync(out, { recursive: true })
  const sizes = {}
  made.forEach((b, k) => {
    const buf = Buffer.from(b.url.split(',')[1], 'base64')
    fs.writeFileSync(path.join(out, names[k] + '.webp'), buf)
    sizes[names[k]] = { w: b.w, h: b.h }
    console.log(`${names[k]}.webp  ${b.w}x${b.h}  ${Math.round(buf.length / 1024)} KB`)
  })
  fs.writeFileSync(path.join(out, 'balloons.json'), JSON.stringify(sizes, null, 1) + '\n')
  done(0)
})()
