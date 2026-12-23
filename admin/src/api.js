// Talks to the Node API. The login token is kept in this browser only.
const KEY = 'tajweed-admin-token'

export const getToken = () => localStorage.getItem(KEY)
export const setToken = (t) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY))

export async function api(path, { method = 'GET', body, raw, type } = {}) {
  const headers = { Authorization: `Bearer ${getToken() || ''}` }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (raw) headers['Content-Type'] = type
  const r = await fetch(`/api${path}`, { method, headers, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined) })
  const out = await r.json().catch(() => ({}))
  if (r.status === 401 && path !== '/admin/login') {
    setToken(null)
    window.dispatchEvent(new Event('logged-out'))
  }
  if (!r.ok) throw new Error(out.error || `Request failed (${r.status})`)
  return out
}

// Uploads a photo, PDF or MP3 and gives back its address. A file over 4 MB goes up in pieces; onPart hears how much is done (0 to 1).
export async function uploadFile(f, onPart = () => {}) {
  if (f.size <= 4 * 1024 * 1024) return (await api('/admin/upload', { method: 'POST', raw: f, type: f.type })).url
  if (f.size > 40 * 1024 * 1024) throw new Error('That file is over 40 MB. Please make it smaller, or put it on Google Drive and paste the link.')
  const { name, part } = await api('/admin/upload/big', { method: 'POST', body: { type: f.type, size: f.size } })
  const count = Math.ceil(f.size / part)
  for (let n = 0; n < count; n++) {
    const piece = f.slice(n * part, (n + 1) * part)
    // A weak connection may drop one piece; try it twice more before giving up
    for (let tries = 0; ; tries++) {
      try { await api(`/admin/upload/big/${name}/${n}`, { method: 'PUT', raw: piece, type: 'application/octet-stream' }); break } catch (e) { if (tries === 2) throw e }
      await new Promise((r) => setTimeout(r, 1200))
    }
    onPart((n + 1) / count)
  }
  return (await api(`/admin/upload/big/${name}/done`, { method: 'POST' })).url
}

// Built-in pictures ("asset:girl") are served by the API at /builtin/girl.svg (illustrations) or /builtin/ship.jpg (photos)
const drawn = ['girl', 'dua', 'boy', 'boys', 'circle', 'father', 'laptop', 'teacher', 'family', 'stand']
export const photoUrl = (v) => (!v ? '' : v.startsWith('asset:') ? `/builtin/${v.slice(6)}.${drawn.includes(v.slice(6)) ? 'svg' : 'jpg'}` : v)
export const builtIn = ['girl', 'dua', 'boy', 'boys', 'circle', 'father', 'laptop', 'teacher', 'family', 'stand', 'garden', 'ship', 'desert', 'river', 'madinah', 'stars']
