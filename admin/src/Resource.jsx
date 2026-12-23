import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { api } from './api'
import { sections } from './config'
import Field, { slugify } from './Field'
import ParentLogin from './ParentLogin'
import { paths } from './icons'

const show = (v) => (typeof v === 'boolean' ? (v ? 'Yes' : 'No') : Array.isArray(v) ? v.join(', ') : v ?? '')

// List, add, edit and delete for one section of config.js
export default function Resource({ name }) {
  const s = sections[name]
  const [rows, setRows] = useState(null)
  const [edit, setEdit] = useState(null) // the item being edited, or a new one
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [opts, setOpts] = useState({})
  const [filter, setFilter] = useState('')
  const [q, setQ] = useState('')

  const { search, pathname } = useLocation()
  const navigate = useNavigate()
  const load = () => api(`/admin/${name}`).then(setRows).catch((e) => setMsg(e.message))
  useEffect(() => { setRows(null); setEdit(null); setMsg(''); setFilter(''); setQ(''); load() }, [name])

  // Lists other sections a field points to (e.g. teachers for a review)
  const froms = useMemo(() => [...new Set([...s.fields.map((f) => f.from), s.filter?.from].filter(Boolean))], [s])

  // What a list cell shows: the name of a linked item, the words for a choice, a short date
  const cell = (k, v) => {
    const f = s.fields.find((x) => x.k === k)
    if (f?.from) return (opts[f.from] ?? []).find((o) => o.id === v)?.[f.show] ?? (v == null ? '—' : '…')
    if (f?.options) return f.options.find(([o]) => String(o) === String(v ?? ''))?.[1] ?? v
    // 2026-12-17 shows as "Thu, 17 Dec 2026": read as a calendar day, so no time zone shift
    if (f?.type === 'date' && v) { const [y, m, d] = String(v).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) }
    return show(v)
  }
  useEffect(() => {
    Promise.all(froms.map((f) => api(`/admin/${f}`).then((list) => [f, list]))).then((e) => setOpts(Object.fromEntries(e))).catch(() => {})
  }, [froms])

  // The name on an edit page: a class report or fee also says whose it is, e.g. "Maryam · Mon, 21 Dec 2026"
  const title = (row) => {
    const [a, b] = s.list, first = s.fields.find((x) => x.k === a)
    const main = cell(a, row[a]) || `Edit ${s.one}`
    return (first?.type === 'date' || a === 'month') && b && s.fields.find((x) => x.k === b)?.from ? `${cell(b, row[b])} · ${main}` : main
  }
  const today = () => new Date().toLocaleDateString('en-CA') // 2026-12-16, in this computer's time zone
  const blank = () => Object.fromEntries(s.fields.map((f) => [f.k, f.def === 'today' ? today() : f.def ?? (['lines', 'pairs', 'days'].includes(f.type) ? [] : f.type === 'bool' ? false : '')]))
  const start = (row) => { setMsg(''); setEdit(row ? { ...row } : { ...blank(), ...(filter && s.filter ? { [s.filter.k]: Number(filter) } : {}) }) }

  // Links from the dashboard: ?new opens an empty form, ?open=12 opens item 12
  useEffect(() => {
    const q = new URLSearchParams(search)
    if (!rows || (!q.has('new') && !q.has('open'))) return
    if (q.has('new')) start(null)
    else { const row = rows.find((r) => r.id === Number(q.get('open'))); if (row) start(row) }
    navigate(pathname, { replace: true })
  }, [rows, search])

  const set = (f) => (v) => setEdit((e) => {
    const next = { ...e, [f.k]: v }
    // Fill the web address from the name while adding something new
    const slug = s.fields.find((x) => x.slugFrom === f.k)
    if (slug && !e.id && (!e[slug.k] || e[slug.k] === slugify(e[f.k] ?? ''))) next[slug.k] = slugify(v)
    return next
  })

  const save = async (e) => {
    e.preventDefault()
    const missing = s.fields.find((f) => f.req && (edit[f.k] === '' || edit[f.k] == null))
    if (missing) return setMsg(`Please fill in “${missing.label}”.`)
    setBusy(true)
    try {
      const body = Object.fromEntries(s.fields.map((f) => [f.k, edit[f.k]]))
      const saved = edit.id ? await api(`/admin/${name}/${edit.id}`, { method: 'PUT', body }) : await api(`/admin/${name}`, { method: 'POST', body })
      await load()
      setEdit(null)
      setMsg(`Saved “${saved[s.list[0]] ?? s.one}”.`)
    } catch (err) { setMsg(err.message) }
    setBusy(false)
  }

  const remove = async () => {
    if (!confirm(`Delete this ${s.one}? This can’t be undone.`)) return
    try { await api(`/admin/${name}/${edit.id}`, { method: 'DELETE' }); setEdit(null); setMsg('Deleted.'); load() } catch (err) { setMsg(err.message) }
  }

  if (edit) {
    return (
      <form className="editor" onSubmit={save}>
        <div className="head">
          <button type="button" className="ghost" onClick={() => { setEdit(null); setMsg('') }}>← Back to {s.title.toLowerCase()}</button>
          <p className="kicker">{edit.id ? `Edit ${s.one}` : `Add a new ${s.one}`}</p>
          <h1>{edit.id ? title(edit) : `New ${s.one}`}</h1>
        </div>
        <div className="card fields">
          {s.fields.map((f) => <Field key={f.k} f={f} value={edit[f.k]} onChange={set(f)} options={opts[f.from]} />)}
        </div>
        {s.extra === 'parentLogin' && edit.id && <ParentLogin parent={edit} onChange={load} />}
        {msg && <p className="msg" role="alert">{msg}</p>}
        <div className="bar">
          <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
          {edit.id && <button type="button" className="danger" onClick={remove}>Delete</button>}
        </div>
      </form>
    )
  }

  const words = q.trim().toLowerCase()
  const list = rows && rows.filter((r) => (!filter || !s.filter || String(r[s.filter.k]) === filter) && (!words || s.list.map((k) => String(cell(k, r[k]) ?? '')).join(' ').toLowerCase().includes(words)))
  return (
    <>
      <div className="head">
        <h1>{s.title}{rows && <span className="count">{rows.length}</span>}</h1>
        <button type="button" className="primary" onClick={() => start()}><svg viewBox="0 0 24 24" aria-hidden="true" className="ic"><path d={paths.plus} /></svg>Add {s.one}</button>
      </div>
      {s.help && <p className="lede">{s.help}</p>}
      {msg && <p className="msg" role="status">{msg}</p>}
      {rows && rows.length > 0 && (
        <div className="tools">
          {s.filter && (
            <label className="filter">Show
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="">All</option>
                {(opts[s.filter.from] ?? []).map((o) => <option key={o.id} value={o.id}>{o[s.filter.show]}</option>)}
              </select>
            </label>
          )}
          <label className="search"><svg viewBox="0 0 24 24" aria-hidden="true" className="ic"><path d={paths.search} /></svg><span className="sr">Search {s.title.toLowerCase()}</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${s.title.toLowerCase()}`} /></label>
        </div>
      )}
      {!list ? <p>Loading…</p> : list.length === 0 ? <p className="card empty">{words ? `Nothing matches “${q.trim()}”.` : rows.length ? 'Nothing here for this choice.' : 'Nothing here yet.'}</p> : (
        <div className="card table">
          <table>
            <thead><tr>{s.list.map((k) => <th key={k}>{s.show?.[k] ?? s.fields.find((f) => f.k === k)?.label ?? k}</th>)}<th /></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id} onClick={() => start(r)}>
                  {s.list.map((k, i) => <td key={k} data-label={s.show?.[k] ?? s.fields.find((f) => f.k === k)?.label ?? k}>{i === 0 ? <strong>{cell(k, r[k])}</strong> : cell(k, r[k])}{i === 0 && r.sample && <span className="tag">Sample</span>}</td>)}
                  <td className="edit"><button type="button" className="link" onClick={(e) => { e.stopPropagation(); start(r) }}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
