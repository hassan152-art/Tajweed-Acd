import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, NavLink, Route, Routes, useLocation } from 'react-router'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/dm-sans'
import './admin.css'
import { api, getToken, setToken } from './api'
import { sections } from './config'
import { Account, Bookings, Dashboard, Settings } from './Pages'
import Resource from './Resource'
import { Icon, Mark } from './icons'

// [address, label], or a heading for a group of sections
const menu = [
  ['/', 'Dashboard'],
  ['/bookings', 'Requests'],
  ...Object.entries(sections).flatMap(([k, s]) => [
    ...(s.group ? [{ heading: s.group }] : []),
    ...(s.group === 'Website' ? [['/settings', 'Website texts']] : []),
    [`/${k}`, s.title],
  ]),
  { heading: 'Account' },
  ['/account', 'My account'],
]

function Login({ onIn }) {
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const f = Object.fromEntries(new FormData(e.currentTarget))
      const { token, admin } = await api('/admin/login', { method: 'POST', body: f })
      setToken(token)
      onIn(admin)
    } catch (err) { setMsg(err.message) }
    setBusy(false)
  }
  return (
    <main className="login">
      <form className="card" onSubmit={submit}>
        <p className="logo"><Mark /><span>Tajweed Academy<small>Admin</small></span></p>
        <h1>Welcome back</h1>
        <p className="hint">Sign in to look after requests, families and the website.</p>
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required /></div>
        <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
        {msg && <p className="msg" role="alert">{msg}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  )
}

function Shell({ me, onOut }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  // Computers: the side menu can be folded away for more room; the choice is remembered on this computer
  const [folded, setFolded] = useState(() => localStorage.getItem('tajweed-admin-menu') === 'folded')
  const fold = () => { setFolded(!folded); localStorage.setItem('tajweed-admin-menu', folded ? 'open' : 'folded') }
  useEffect(() => setOpen(false), [pathname])
  return (
    <div className={folded ? 'shell folded' : 'shell'}>
      <aside className={open ? 'open' : ''}>
        <p className="logo"><Mark /><span>Tajweed Academy<small>Admin</small></span></p>
        <button type="button" className="fold" onClick={fold} aria-expanded={!folded} aria-label={folded ? 'Open the side menu' : 'Close the side menu'} title={folded ? 'Open menu' : 'Close menu'}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={folded ? 'M4 6h16M4 12h16M4 18h16' : 'M15 6l-6 6 6 6'} /></svg>
        </button>
        <button type="button" className="menu" aria-expanded={open} onClick={() => setOpen(!open)}><span className="burger" aria-hidden="true"><i /><i /></span>{open ? 'Close' : 'Menu'}</button>
        <nav>
          {menu.map((m) => (m.heading
            ? <p key={m.heading} className="navgroup">{m.heading}</p>
            : <NavLink key={m[0]} to={m[0]} end={m[0] === '/'} title={folded ? m[1] : undefined}><Icon name={m[0]} /><span>{m[1]}</span></NavLink>))}
          <a href="/" target="_blank" rel="noreferrer" title={folded ? 'View website' : undefined}><Icon name="site" /><span>View website</span></a>
        </nav>
        <div className="me">
          <span className="av" aria-hidden="true">{(me?.name || me?.email || '?').trim()[0].toUpperCase()}</span>
          <span className="who"><strong>{me?.name || 'Admin'}</strong><small>{me?.email}</small></span>
          <button type="button" onClick={onOut} title="Sign out" aria-label="Sign out"><Icon name="out" /></button>
        </div>
      </aside>
      <main>
        <Routes>
          <Route index element={<Dashboard me={me} />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="settings" element={<Settings />} />
          <Route path="account" element={<Account me={me} />} />
          {Object.keys(sections).map((k) => <Route key={k} path={k} element={<Resource name={k} />} />)}
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
      {/* Phones: the pages used every day, one tap away at the bottom */}
      <nav className="tabbar" aria-label="Quick links">
        {[['/', 'Home', 'M3 11.5 12 4l9 7.5M5 10v10h5v-6h4v6h5V10'], ['/bookings', 'Requests', 'M4 5h16v11H8l-4 4z'], ['/reports', 'Reports', 'M7 3h8l4 4v14H7zM10 12h6M10 16h6'], ['/fees', 'Fees', 'M3 7h18v10H3zM3 11h18']].map(([to, label, d]) => (
          <NavLink key={to} to={to} end={to === '/'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>{label}</NavLink>
        ))}
        <button type="button" aria-expanded={open} onClick={() => { setOpen(true); scrollTo(0, 0) }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>More</button>
      </nav>
    </div>
  )
}

function App() {
  const [me, setMe] = useState(undefined)
  useEffect(() => {
    if (!getToken()) return setMe(null)
    api('/admin/me').then(setMe).catch(() => setMe(null))
    const out = () => setMe(null)
    window.addEventListener('logged-out', out)
    return () => window.removeEventListener('logged-out', out)
  }, [])
  if (me === undefined) return null
  if (!me) return <Login onIn={setMe} />
  return <Shell me={me} onOut={() => { setToken(null); setMe(null) }} />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename="/admin"><App /></BrowserRouter>
  </StrictMode>,
)
