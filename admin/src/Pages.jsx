import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from './api'
import { siteFields } from './config'
import Field, { getPath, setPath } from './Field'
import { daysText } from '../../shared/schedule.js'
import { zoneName } from '../../shared/zones.js'
import { paths } from './icons'

export const statuses = [['new', 'New'], ['contacted', 'Contacted'], ['scheduled', 'Class scheduled'], ['enrolled', 'Enrolled'], ['closed', 'Closed']]
const kinds = { trial: 'Free trial', consultation: 'Consultation', message: 'Message', notify: 'Notify me' }
const when = (d) => new Date(d).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
// The family's time zone, with their time now; and the one-hour bracket they asked for, in their time and in yours
const zoneText = (z) => {
  try {
    const now = new Date()
    const gmt = new Intl.DateTimeFormat('en-US', { timeZone: z, timeZoneName: 'shortOffset' }).formatToParts(now).find((p) => p.type === 'timeZoneName').value
    return `${zoneName(z)} (${gmt}), now ${now.toLocaleTimeString('en-US', { timeZone: z, hour: 'numeric', minute: '2-digit' })} there`
  } catch { return z }
}
const clock = (min) => `${((Math.floor(min / 60) + 11) % 12) + 1}:${String(min % 60).padStart(2, '0')} ${min < 720 ? 'AM' : 'PM'}`
const bracket = (start) => [start, start + 60].map((m) => clock(((m % 1440) + 1440) % 1440)).join(' to ')
const timeText = (t, z) => {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  const theirs = h * 60 + m
  if (!z) return bracket(theirs)
  try {
    const now = new Date()
    const minutes = (timeZone) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(now).map((x) => [x.type, Number(x.value)])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 60000 }
    const yours = theirs + minutes(undefined) - minutes(z)
    if (yours === theirs) return `${bracket(theirs)}, the same as your time`
    return `${bracket(theirs)} their time, which is ${bracket(yours)} your time${yours >= 1440 ? ' (the next day)' : yours < 0 ? ' (the day before)' : ''}`
  } catch { return bracket(theirs) }
}
const full = (b) => `${b.first_name} ${b.last_name}`.trim()

const ago = (d) => {
  const m = Math.round((Date.now() - new Date(d)) / 60000)
  if (m < 60) return m <= 1 ? 'just now' : `${m} min ago`
  if (m < 60 * 24) return `${Math.round(m / 60)} h ago`
  const days = Math.round(m / 1440)
  return days === 1 ? 'yesterday' : days < 7 ? `${days} days ago` : when(d)
}
const initials = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?'
const money = (totals) => totals.map((t) => `${t.currency}${Number(t.total).toLocaleString()}`).join(' + ') || '0'
const attendance = { present: 'Present', late: 'Late', absent: 'Absent', excused: 'Excused' }
const shortDay = (d) => new Date(`${d}T12:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })

const Icon = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
const icons = {
  trial: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 15l2 2 4-4',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z',
  fee: 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  key: 'M15 7a4 4 0 1 1-3.9 4.9L4 19v2h3v-2h2v-2h2l1.1-1.1A4 4 0 0 1 15 7zM16 10h.01',
}

// Requests per day for the last 14 days: one series, so one color and no legend; hover or focus a bar for its count
function RequestChart({ days }) {
  const max = Math.max(1, ...days.map((d) => d.n))
  const total = days.reduce((n, d) => n + d.n, 0)
  const top = Math.max(...days.map((d) => d.n))
  return (
    <figure className="chart">
      <div className="bars" role="list" aria-label={`Requests per day. ${total} in the last 14 days.`}>
        {days.map((d, i) => (
          <div key={d.day} className="col" role="listitem" tabIndex={0} aria-label={`${shortDay(d.day)}: ${d.n} ${d.n === 1 ? 'request' : 'requests'}`}>
            <span className="tip" aria-hidden="true"><b>{d.n}</b> {shortDay(d.day)}</span>
            {d.n > 0 && d.n === top && <span className="peak" aria-hidden="true">{d.n}</span>}
            <span className={d.n ? 'dbar' : 'dbar zero'} style={{ height: d.n ? `${(d.n / max) * 100}%` : undefined }} />
            {(i === 0 || i === 6 || i === 13) && <span className="x" aria-hidden="true">{i === 13 ? 'Today' : new Date(`${d.day}T12:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span>}
          </div>
        ))}
      </div>
    </figure>
  )
}

// This month, student by student: classes done out of all, and the next fee to make. It answers "how will we know
// that a student's month is over?": the row turns gold when the last class of the month is done.
function MonthBoard({ month, onChange }) {
  const [busy, setBusy] = useState(0)
  const [msg, setMsg] = useState('')
  const make = async (s) => {
    setBusy(s.id); setMsg('')
    try { const f = await api(`/admin/students/${s.id}/fee`, { method: 'POST', body: { month: s.fee.month } }); setMsg(`${f.month} fee made for ${s.name}: ${f.currency}${Number(f.amount).toLocaleString()}. The parent can see it now.`); await onChange() } catch (e) { setMsg(e.message) }
    setBusy(0)
  }
  const list = [...month.students].sort((a, b) => (b.complete - a.complete) || (!!b.fee - !!a.fee))
  const say = (s) => `Assalam o Alaikum ${s.parent}, ${s.name}’s classes for ${month.name} are complete (${s.done} of ${s.planned}).${s.fee && s.class_fee ? ` The fee for ${s.fee.name} is ${s.fee_currency}${s.fee.amount.toLocaleString()} for ${s.fee.classes} classes.` : ''} JazakAllah khair.`
  return (
    <section className="card monthboard" aria-label={`Classes in ${month.name}`}>
      <div className="cardhead"><h2>Classes in {month.name}</h2><Link to="/students">All students →</Link></div>
      {msg && <p className="msg" role="status">{msg}</p>}
      {list.length === 0 ? <p className="empty">No students yet. Add a family, then a student with their class days.</p> : (
        <ul>
          {list.map((s) => (
            <li key={s.id} className={s.complete ? 'full' : ''}>
              <div className="who"><Link to={`/students?open=${s.id}`}><strong>{s.name}</strong></Link><small>{[s.course, daysText(s.class_days, s.class_time)].filter(Boolean).join(' · ')}</small></div>
              {s.class_days.length === 0
                ? <p className="ask">Choose the class days, so the month can be counted. <Link to={`/students?open=${s.id}`}>Open {s.name}</Link></p>
                : <>
                  <div className="mcount"><b>{s.done}/{s.planned}</b><span className="meter" aria-hidden="true"><i style={{ width: `${s.planned ? (s.done / s.planned) * 100 : 0}%` }} /></span><small>{s.complete ? 'Month complete' : 'classes done'}</small></div>
                  <div className="acts">
                    {s.fee && (s.class_fee
                      ? <button type="button" className="primary" disabled={busy === s.id} onClick={() => make(s)}>{busy === s.id ? 'Making…' : `Make ${s.fee.name.split(' ')[0]} fee: ${s.fee.classes} × ${s.fee_currency}${s.class_fee} = ${s.fee_currency}${s.fee.amount.toLocaleString()}`}</button>
                      : <Link className="ghost" to={`/students?open=${s.id}`}>Write the fee for one class</Link>)}
                    {!s.fee && <small className="ok">Fees are up to date</small>}
                    {s.over && s.phone && <a className="ghost" href={`https://wa.me/${s.phone.replace(/\D/g, '')}?text=${encodeURIComponent(say(s))}`} target="_blank" rel="noreferrer">Tell the parent</a>}
                  </div>
                </>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function Dashboard({ me }) {
  const [s, setS] = useState(null)
  const [err, setErr] = useState('')
  const load = () => api('/admin/stats').then(setS).catch((e) => setErr(e.message))
  useEffect(() => { load() }, [])
  if (err) return <p className="msg">{err}</p>
  if (!s) return <div className="dash"><p className="loading">Loading…</p></div>
  const count = (kind, status) => s.bookings.filter((b) => (!kind || b.kind === kind) && (!status || b.status === status)).reduce((n, b) => n + b.n, 0)
  const todo = [
    { n: count('trial', 'new'), label: 'New free trial requests', short: ['new trial request', 'new trial requests'], to: '/bookings?kind=trial&status=new', icon: 'trial', tone: 'gold' },
    { n: count('consultation', 'new') + count('message', 'new') + count('notify', 'new'), label: 'New consultations and messages', short: ['new message', 'new messages'], to: '/bookings?status=new', icon: 'chat', tone: 'blue' },
    { n: s.fees_due, label: `Fees due · ${money(s.due_totals)}`, short: ['fee due', 'fees due'], to: '/fees', icon: 'fee', tone: 'red' },
    { n: s.month.students.filter((x) => x.complete && x.fee).length, label: 'Months complete, next fee to make', short: ['month complete', 'months complete'], to: '#month', icon: 'trial', tone: 'gold' },
    { n: s.no_login, label: 'Families without a login', short: ['family without a login', 'families without a login'], to: '/parents', icon: 'key', tone: 'green' },
  ]
  const pipeline = statuses.map(([v, l]) => [l, count('', v), v])
  const most = Math.max(1, ...pipeline.map(([, n]) => n))
  const sum = (list) => list.reduce((n, d) => n + d.n, 0)
  const thisWeek = sum(s.days.slice(7)), weekBefore = sum(s.days.slice(0, 7))
  const waiting = todo.filter((t) => t.n).map((t) => `${t.n} ${t.short[t.n === 1 ? 0 : 1]}`)
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
  const first = (me?.name || '').split(' ')[0]
  return (
    <div className="dash">
      <header className="hello">
        <div>
          <p className="date">{today}</p>
          <h1>Assalam o Alaikum{first && first !== 'Admin' ? `, ${first}` : ''}</h1>
          <p className="sub">{waiting.length ? `Waiting for you: ${waiting.join(', ')}.` : 'All clear. Nothing is waiting for you.'}</p>
        </div>
        <div className="quick">
          <Link className="primary" to="/parents?new"><svg viewBox="0 0 24 24" aria-hidden="true" className="ic"><path d={paths.plus} /></svg>Add a family</Link>
          <Link className="ghost" to="/reports?new"><svg viewBox="0 0 24 24" aria-hidden="true" className="ic"><path d={paths.plus} /></svg>Class report</Link>
        </div>
      </header>

      <section className="todo" aria-label="Needs attention">
        {todo.map((t) => (
          <Link key={t.label} to={t.to} onClick={t.to === '#month' ? () => document.getElementById('month')?.scrollIntoView({ behavior: 'smooth' }) : undefined} className={`card todocard ${t.tone}${t.n ? '' : ' done'}`}>
            <span className="ico"><Icon d={icons[t.icon]} /></span>
            <strong>{t.n}</strong>
            <span>{t.label}</span>
            <em>{t.n ? 'Open →' : 'Nothing waiting'}</em>
          </Link>
        ))}
      </section>

      <div id="month"><MonthBoard month={s.month} onChange={load} /></div>

      <div className="dgrid">
        <section className="card">
          <div className="cardhead"><h2>Requests, last 14 days</h2><Link to="/bookings">All requests →</Link></div>
          <p className="big"><strong>{thisWeek}</strong> in the last 7 days<span className="was">{weekBefore} the 7 days before</span></p>
          <RequestChart days={s.days} />
        </section>
        <section className="card">
          <div className="cardhead"><h2>Where requests are</h2></div>
          <ul className="pipe">
            {pipeline.map(([l, n, v]) => (
              <li key={v}><Link to={`/bookings?status=${v}`}><span className={`status ${v}`}>{l}</span><span className="meter" aria-hidden="true"><i style={{ width: n ? `${Math.max(4, (n / most) * 100)}%` : 0 }} /></span><b>{n}</b></Link></li>
            ))}
          </ul>
        </section>
      </div>

      <div className="dgrid wide">
        <section className="card">
          <div className="cardhead"><h2>Latest requests</h2><Link to="/bookings">See all →</Link></div>
          {s.latest.length === 0 ? <p className="empty">No requests yet. They appear here when someone books from the website.</p> : (
            <ul className="feed">
              {s.latest.map((b) => (
                <li key={b.id}>
                  <Link to={`/bookings?open=${b.id}`}>
                    <span className={`av ${b.kind}`}>{initials(full(b))}</span>
                    <span className="who"><strong>{full(b)}</strong><small>{kinds[b.kind]}{b.course ? ` · ${b.course}` : ''}</small></span>
                    <span className="meta"><span className={`status ${b.status}`}>{statuses.find(([v]) => v === b.status)?.[1]}</span><small>{ago(b.created_at)}</small></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className="dstack">
          <section className="card">
            <div className="cardhead"><h2>Class reports</h2><Link to="/reports">All →</Link></div>
            <p className="hint">{s.reports_week} in the last 7 days</p>
            {s.reports.length === 0 ? <p className="empty">No class reports yet. <Link to="/reports?new">Add the first one</Link>.</p> : (
              <ul className="feed small">
                {s.reports.map((r) => (
                  <li key={r.id}>
                    <Link to={`/reports?open=${r.id}`}>
                      <span className="who"><strong>{r.student}</strong><small>{shortDay(r.day)}{r.lesson ? ` · ${r.lesson}` : ''}</small></span>
                      <span className="meta"><span className={`att ${r.attendance}`}>{attendance[r.attendance]}</span>{r.stars ? <small className="stars" aria-label={`${r.stars} of 5 stars`}>{'★'.repeat(r.stars)}</small> : null}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="card">
            <div className="cardhead"><h2>Fees due</h2><Link to="/fees">All →</Link></div>
            {s.due.length === 0 ? <p className="empty">No fees due.</p> : (
              <ul className="feed small">
                {s.due.map((f) => (
                  <li key={f.id}>
                    <Link to={`/fees?open=${f.id}`}>
                      <span className="who"><strong>{f.parent}</strong><small>{f.month}</small></span>
                      <span className="meta"><b>{f.currency}{Number(f.amount).toLocaleString()}</b></span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className="counts" aria-label="Totals">
        {[['Families', s.parents, '/parents'], ['Students studying', s.students, '/students'], ['Teachers', s.teachers, '/teachers'], ['Courses', s.courses, '/courses'], ['Tarbiyah sessions', s.sessions, '/sessions'], ['Reviews', s.reviews, '/reviews']].map(([l, n, to]) => (
          <Link key={l} to={to}><svg viewBox="0 0 24 24" aria-hidden="true" className="ic"><path d={paths[to]} /></svg><strong>{n}</strong>{l}</Link>
        ))}
      </section>
    </div>
  )
}

export function Bookings() {
  const params = new URLSearchParams(location.search)
  const [rows, setRows] = useState(null)
  const [teachers, setTeachers] = useState([])
  const [kind, setKind] = useState(params.get('kind') ?? '')
  const [status, setStatus] = useState(params.get('status') ?? '')
  const [open, setOpen] = useState(null)
  const [msg, setMsg] = useState('')
  const [q, setQ] = useState('')

  const load = () => api('/admin/bookings').then((r) => {
    setRows(r)
    const id = Number(params.get('open'))
    if (id && !open) setOpen(r.find((b) => b.id === id) ?? null)
  }).catch((e) => setMsg(e.message))
  useEffect(() => { load(); api('/admin/teachers').then(setTeachers).catch(() => {}) }, [])

  const save = async () => {
    try {
      await api(`/admin/bookings/${open.id}`, { method: 'PUT', body: { status: open.status, admin_note: open.admin_note } })
      setMsg('Saved.'); load()
    } catch (e) { setMsg(e.message) }
  }
  const remove = async () => {
    if (!confirm('Delete this request? This can’t be undone.')) return
    try { await api(`/admin/bookings/${open.id}`, { method: 'DELETE' }); setOpen(null); setMsg('Deleted.'); load() } catch (e) { setMsg(e.message) }
  }

  if (open) {
    const b = open
    const teacher = teachers.find((t) => t.id === b.teacher_id)
    const phone = b.phone.replace(/\D/g, '')
    const rowsShown = [
      ['Type', kinds[b.kind]], ['Received', when(b.created_at)], ['WhatsApp', b.phone], ['Email', b.email],
      ['Country', b.country], ['Class for', { child: 'Their child', myself: 'Themselves' }[b.class_for]],
      ['Student', [b.student, b.age && `age ${b.age}`].filter(Boolean).join(', ')], ['Course', b.course], ['Teacher', teacher?.name],
      ['Best time', b.preferred_time], ['Preferred time', timeText(b.exact_time, b.timezone)], ['Time zone', b.timezone && zoneText(b.timezone)], ['Message', b.message],
    ].filter(([, v]) => v)
    return (
      <>
        <div className="head stack">
          <button type="button" className="ghost" onClick={() => { setOpen(null); setMsg('') }}>← All requests</button>
          <h1>{full(b)}</h1>
          <p className="headmeta"><span className={`kind ${b.kind}`}>{kinds[b.kind]}</span><span className={`status ${rows?.find((r) => r.id === b.id)?.status ?? b.status}`}>{statuses.find(([v]) => v === (rows?.find((r) => r.id === b.id)?.status ?? b.status))?.[1]}</span><span>Received {ago(b.created_at)}</span></p>
        </div>
        <div className="split">
          <div className="card">
            <dl className="details">{rowsShown.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <div className="row">
              {phone && <a className="primary wa" href={`https://wa.me/${phone}?text=${encodeURIComponent(`Assalam o Alaikum ${b.first_name}, thank you for contacting us.`)}`} target="_blank" rel="noreferrer">Reply on WhatsApp</a>}
              {b.email && <a className="ghost" href={`mailto:${b.email}`}>Reply by email</a>}
            </div>
          </div>
          <div className="card fields">
            <div className="field">
              <span className="flabel" id="status-label">Status</span>
              <div className="chips pick" role="group" aria-labelledby="status-label">
                {statuses.map(([v, l]) => <button key={v} type="button" aria-pressed={b.status === v} onClick={() => setOpen({ ...b, status: v })}>{l}</button>)}
              </div>
            </div>
            <Field f={{ k: 'admin_note', label: 'Notes for the team', type: 'textarea', help: 'Only admins see this.' }} value={b.admin_note} onChange={(v) => setOpen({ ...b, admin_note: v })} />
            {msg && <p className="msg" role="status">{msg}</p>}
            <div className="bar"><button type="button" className="primary" onClick={save}>Save</button><button type="button" className="danger" onClick={remove}>Delete</button></div>
          </div>
        </div>
      </>
    )
  }

  const words = q.trim().toLowerCase()
  const list = (rows ?? []).filter((b) => (!kind || b.kind === kind) && (!status || b.status === status) && (!words || [full(b), b.student, b.email, b.phone, b.course].join(' ').toLowerCase().includes(words)))
  return (
    <>
      <div className="head"><h1>Requests{rows && <span className="count">{rows.length}</span>}</h1></div>
      <p className="lede">Free trial and free consultation forms, messages from the contact page, and families who asked to be told when a course opens.</p>
      <div className="chips">
        {[['', 'All'], ['trial', 'Free trials'], ['consultation', 'Consultations'], ['message', 'Messages'], ['notify', 'Notify me']].map(([v, l]) => <button key={v} type="button" aria-pressed={kind === v} onClick={() => setKind(v)}>{l}</button>)}
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Any status</option>{statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <label className="search"><svg viewBox="0 0 24 24" aria-hidden="true" className="ic"><path d={paths.search} /></svg><span className="sr">Search requests</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a name, email or number" /></label>
      </div>
      {msg && <p className="msg" role="status">{msg}</p>}
      {!rows ? <p>Loading…</p> : list.length === 0 ? <p className="card empty">{words ? `Nothing matches “${q.trim()}”.` : 'No requests here.'}</p> : (
        <div className="card table">
          <table>
            <thead><tr><th>Name</th><th>Type</th><th>Contact</th><th>Course</th><th>Received</th><th>Status</th></tr></thead>
            <tbody>{list.map((b) => (
              <tr key={b.id} onClick={() => { setMsg(''); setOpen(b) }}>
                <td data-label="Name"><strong>{full(b)}</strong>{b.student && <small>for {b.student}</small>}</td><td data-label="Type">{kinds[b.kind]}</td><td data-label="Contact">{b.phone || b.email}{(b.country || b.timezone) && <small>{b.country || zoneName(b.timezone)}</small>}</td><td data-label="Course">{b.course || '—'}</td><td data-label="Received">{when(b.created_at)}</td>
                <td data-label="Status"><span className={`status ${b.status}`}>{statuses.find(([v]) => v === b.status)?.[1]}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  )
}

export function Settings() {
  const [site, setSite] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { api('/admin/settings').then(setSite).catch((e) => setMsg(e.message)) }, [])
  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    try { setSite(await api('/admin/settings', { method: 'PUT', body: site })); setMsg('Saved. The website shows the change on its next visit.') } catch (err) { setMsg(err.message) }
    setBusy(false)
  }
  if (!site) return <p>{msg || 'Loading…'}</p>
  const gid = (g) => 'part-' + g.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const groups = siteFields.filter((f) => f.group).map((f) => f.group)
  return (
    <div className="withtoc">
    <form className="editor" onSubmit={save}>
      <div className="head"><h1>Website texts</h1></div>
      <p className="lede">Every text here shows on the website. Change it, then press “Save all”.</p>
      <nav className="jump" aria-label="Parts of this page">
        {groups.map((g) => <a key={g} href={`#${gid(g)}`}>{g}</a>)}
      </nav>
      <div className="card fields">
        {siteFields.map((f, i) => f.group
          ? <h2 key={f.group} id={gid(f.group)} className={i ? 'group' : 'group first'}>{f.group}</h2>
          : <Field key={f.k} f={f} value={getPath(site, f.k)} onChange={(v) => setSite((s) => setPath(s, f.k, v))} />)}
      </div>
      {msg && <p className="msg" role="status">{msg}</p>}
      <div className="bar"><button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save all'}</button></div>
    </form>
    <nav className="toc" aria-label="Jump to a part">
      <p>On this page</p>
      {groups.map((g) => <a key={g} href={`#${gid(g)}`}>{g}</a>)}
    </nav>
    </div>
  )
}

export function Account({ me }) {
  const [msg, setMsg] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    if (f.next !== f.again) return setMsg('The two new passwords are different.')
    try { await api('/admin/password', { method: 'POST', body: { current: f.current, next: f.next } }); setMsg('Password changed.'); e.target.reset() } catch (err) { setMsg(err.message) }
  }
  return (
    <form className="editor narrow" onSubmit={submit}>
      <div className="head"><h1>My account</h1></div>
      <p className="lede">Signed in as {me.email}</p>
      <div className="card fields">
        <div className="field"><label htmlFor="current">Current password</label><input id="current" name="current" type="password" autoComplete="current-password" required /></div>
        <div className="field"><label htmlFor="next">New password</label><p className="hint">At least 10 characters.</p><input id="next" name="next" type="password" autoComplete="new-password" minLength={10} required /></div>
        <div className="field"><label htmlFor="again">New password again</label><input id="again" name="again" type="password" autoComplete="new-password" minLength={10} required /></div>
      </div>
      {msg && <p className="msg" role="status">{msg}</p>}
      <div className="bar"><button className="primary">Change password</button></div>
    </form>
  )
}
