import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { Avatar } from '../components/Parts'
import Person from '../components/People'
import { demo, useData, whatsappLink } from '../data'
import { daysText, monthCount, monthName } from '../../../shared/schedule.js'

// The parent portal. The academy makes each family's login in the admin and sends the first password
// on WhatsApp; at the first login the parent chooses their own. The online preview has no server,
// so there it shows a made-up sample family instead.

const KEY = 'tajweed-parent-token'
const getToken = () => localStorage.getItem(KEY)
const setToken = (t) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY))

async function call(path, body) {
  const r = await fetch(`/api/parent${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${getToken() || ''}`, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  })
  const out = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(out.error || 'Something went wrong. Please try again.'), { status: r.status })
  return out
}

const Icon = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
const icons = {
  video: 'M3 7.500A1.500 1.500 0 0 1 4.500 6h10A1.500 1.500 0 0 1 16 7.500v9a1.500 1.500 0 0 1-1.500 1.500h-10A1.500 1.500 0 0 1 3 16.500ZM16 10.500l5-3v9l-5-3',
  notes: 'M8 4h8a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V6a2 2 0 0 1 2-2ZM9 9h6M9 13h4',
  book: 'M4 5.500C6.500 4 9.500 4 12 6c2.500-2 5.500-2 8-.5V19c-2.500-1.500-5.500-1.500-8 .5-2.500-2-5.500-2-8-.5Z M12 6v13.500',
  fee: 'M3 7h18v10H3ZM3 11h18M7 15h3',
  lock: 'M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  file: 'M7 3h7l5 5v13H7ZM14 3v5h5',
  audio: 'M9 18V6l10-2v12M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3ZM19 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z',
  link: 'M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1',
  star: 'M12 3.500l2.600 5.300 5.800.8-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.200-4.100 5.800-.8Z',
}
const fileIcon = { book: icons.book, printable: icons.file, audio: icons.audio, video: icons.video, link: icons.link }

const day = (d) => new Date(`${d}T00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const money = (f) => `${f.currency || ''}${Number(f.amount).toLocaleString('en', { minimumFractionDigits: Number(f.amount) % 1 ? 2 : 0 })}`
const attendanceWords = { present: 'Present', late: 'Late', absent: 'Absent', excused: 'Excused' }

/* ---------- Log in ---------- */

export function ParentLogin() {
  const { site } = useData()
  const navigate = useNavigate()
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  if (!demo && getToken()) return <Navigate to="/parent" replace />
  const help = whatsappLink(site.whatsapp, 'Assalam o Alaikum, I need help with the parent login.')

  const submit = async (e) => {
    e.preventDefault()
    if (demo) return setMsg('preview')
    setBusy(true)
    setMsg('')
    try {
      const f = Object.fromEntries(new FormData(e.currentTarget))
      const r = await fetch('/api/parent/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
      const out = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(out.error || 'Could not log in. Please try again.')
      setToken(out.token)
      navigate('/parent')
    } catch (err) { setMsg(err.message) }
    setBusy(false)
  }

  return (
    <section className="formpage parentpage">
      <div className="wrap plogin">
        <div className="pcard">
          <p className="eyebrow">For enrolled families</p>
          <h1>Parent login</h1>
          <p>Log in with the email and password the academy sent you on WhatsApp.</p>
          <form onSubmit={submit}>
            <label className="full" htmlFor="pemail">Email<input id="pemail" name="email" type="email" autoComplete="username" required /></label>
            <label className="full" htmlFor="ppass">Password<input id="ppass" name="password" type="password" autoComplete="current-password" required /></label>
            {msg && msg !== 'preview' && <p className="note error full" role="alert">{msg}</p>}
            {msg === 'preview' && (
              <p className="note full" role="status">
                This online preview has no server yet, so logins are turned off. <Link to="/parent?sample">See the sample portal</Link> to see what parents will get.
              </p>
            )}
            <button className="btn dark" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
          </form>
          <p className="small">Forgot your password, or don’t have a login yet? <a href={help} target="_blank" rel="noreferrer">Message us on WhatsApp</a> and we will send you a new one.</p>
          {demo && <p className="small"><Link className="btn line" to="/parent?sample">See the sample portal</Link></p>}
        </div>
        <div className="pinside">
          <h2>Inside the parent portal</h2>
          <ul>
            <li><span><Icon d={icons.video} /></span><div><strong>Join the class</strong>Your child’s class times and the live class link.</div></li>
            <li><span><Icon d={icons.notes} /></span><div><strong>After every class</strong>What was covered, the homework, and the teacher’s note.</div></li>
            <li><span><Icon d={icons.book} /></span><div><strong>Books and files</strong>The books, printables and recordings for each course.</div></li>
            <li><span><Icon d={icons.fee} /></span><div><strong>Fees</strong>What is due and what is paid, month by month.</div></li>
            <li><span><Icon d={icons.lock} /></span><div><strong>Private to your family</strong>Only you can see your children’s classes and notes.</div></li>
          </ul>
          <p>New here? <Link to="/free-trial">Book a free trial class</Link></p>
        </div>
      </div>
    </section>
  )
}

/* ---------- The portal ---------- */

export function ParentPortal() {
  const data = useData()
  const [params] = useSearchParams()
  const sample = params.has('sample') || demo
  const navigate = useNavigate()
  const [me, setMe] = useState(sample ? sampleFamily(data) : null)
  const [error, setError] = useState('')
  const [pick, setPick] = useState(0)
  const [changing, setChanging] = useState(false)

  const load = () => call('/me').then(setMe).catch((e) => {
    if (e.status === 401) { setToken(null); navigate('/parent-login', { replace: true }) } else setError(e.message)
  })
  useEffect(() => {
    if (sample) return
    if (!getToken()) navigate('/parent-login', { replace: true })
    else load()
  }, [sample])

  const logOut = () => { setToken(null); navigate(sample ? '/parent-login' : '/') }
  const wa = (text) => whatsappLink(me?.whatsapp || data.site.whatsapp, text)

  if (error) return <section className="formpage"><div className="wrap narrow"><h1>Parent portal</h1><p className="note error">{error}</p></div></section>
  if (!me) return <section className="formpage"><div className="wrap narrow"><p role="status">Loading your family’s classes…</p></div></section>
  if (!sample && (me.parent.must_change || changing)) {
    return <ChangePassword first={me.parent.must_change} onDone={() => { setChanging(false); load() }} onCancel={me.parent.must_change ? null : () => setChanging(false)} />
  }

  const first = me.parent.name.split(' ')[0]
  const due = me.fees.filter((f) => f.status === 'due')
  const kid = me.students[Math.min(pick, me.students.length - 1)]
  return (
    <section className="portal">
      <div className="wrap">
        {sample && <p className="samplebar">Sample portal: a made-up family, to show what parents will see. Real families log in with their own password.</p>}
        <header className="phead">
          <div>
            <p className="eyebrow">Parent portal</p>
            <h1>Assalam o Alaikum, {first}</h1>
            <p>{me.students.length === 1 ? 'Here is everything for your child’s classes.' : `Here is everything for your ${me.students.length} children’s classes.`}</p>
          </div>
          <div className="row">
            {!sample && <button type="button" className="btn line" onClick={() => setChanging(true)}>Change password</button>}
            <button type="button" className="btn line" onClick={logOut}>Log out</button>
          </div>
        </header>

        {due.length > 0 && (
          <p className="duebar"><Icon d={icons.fee} />{due.length === 1 ? `${due[0].month}: ${money(due[0])} is due.` : `${due.length} months are due.`} <a href="#fees">See fees</a></p>
        )}

        {me.students.length === 0 && <p className="pempty">Your children’s classes will appear here once the academy adds them.</p>}
        {/* With two or more children, one at a time: tabs to switch, like an app */}
        {me.students.length > 1 && (
          <div className="kidtabs" role="tablist" aria-label="Your children">
            {me.students.map((s, i) => (
              <button key={s.id} type="button" role="tab" aria-selected={s === kid} className={s === kid ? 'on' : ''} style={{ '--c': s.course_color || 'var(--gold)' }} onClick={() => setPick(i)}>
                <span className="kidface"><Person kind={['boy', 'male'].includes(s.gender) ? 'boy' : 'girl'} tone={s.id} /></span>
                <span><strong>{s.name}</strong><small>{s.course || 'Course to be added'}</small></span>
              </button>
            ))}
          </div>
        )}
        {kid && <Child key={kid.id} s={kid} wa={wa} sample={sample} />}

        <section className="pblock" id="fees">
          <h2><Icon d={icons.fee} />Fees</h2>
          {me.fees.length === 0 ? <p className="pempty">No fees yet.</p> : (
            <div className="fees">
              {me.fees.map((f) => (
                <div key={f.id} className={`fee ${f.status}`}>
                  <span className="month">{f.month}</span>
                  <strong>{money(f)}</strong>
                  <span className="badge">{f.status === 'paid' ? `Paid${f.paid_on ? ` · ${day(f.paid_on)}` : ''}` : f.status === 'waived' ? 'Waived' : 'Due'}</span>
                  {f.note && <small>{f.note}</small>}
                </div>
              ))}
            </div>
          )}
          {due.length > 0 && <p><Link className="btn dark" to="/pricing#how-to-pay">How do I pay?</Link></p>}
        </section>

        <p className="phelp">Something not right, or need to change a class time? <a href={wa('Assalam o Alaikum, I have a question about my child’s classes.')} target="_blank" rel="noreferrer">Message us on WhatsApp</a></p>
      </div>
    </section>
  )
}

const FileRow = ({ m }) => (
  <>
    <span><Icon d={fileIcon[m.kind] ?? icons.file} /></span>
    <span className="fname"><strong>{m.title}</strong>{m.note && <small>{m.note}</small>}</span>
  </>
)

// A link pasted without https:// ("meet.google.com/abc") would open a page of this website instead of the class
const outside = (u) => (/^https?:\/\//i.test(u) ? u : `https://${u.trim().replace(/^\/+/, '')}`)

function Child({ s, wa, sample }) {
  const [joining, setJoining] = useState(false)
  const reports = s.reports ?? []
  const came = reports.filter((r) => r.attendance === 'present' || r.attendance === 'late').length
  const rated = reports.filter((r) => r.stars)
  const avg = rated.length ? (rated.reduce((n, r) => n + r.stars, 0) / rated.length).toFixed(1) : null
  const [all, setAll] = useState(false)
  const shown = all ? reports.slice(0, 6) : reports.slice(0, 2)
  const kind = ['boy', 'male'].includes(s.gender) ? 'boy' : 'girl'
  // Classes done out of all classes this month, counted from the student's first class: 1/3
  const month = new Date().toLocaleDateString('en-CA').slice(0, 7)
  const count = s.class_days?.length > 0 ? monthCount(s, reports, month) : null
  return (
    <article className="child" style={{ '--c': s.course_color || 'var(--gold)' }}>
      <header>
        <span className="kidface"><Person kind={kind} tone={s.id} /></span>
        <div>
          <h2>{s.name}</h2>
          <p>{[s.age && `Age ${s.age}`, s.level].filter(Boolean).join(' · ')}</p>
        </div>
        {s.course && <Link className="coursepill" to={`/courses/${s.course_slug}`}>{s.course}</Link>}
        {s.status === 'paused' && <span className="badge paused">Paused</span>}
      </header>

      {(reports.length > 0 || count?.planned > 0) && (
        <ul className="kstats">
          {count?.planned > 0
            ? <li><strong>{count.done}/{count.planned}</strong>classes in {monthName(month).split(' ')[0]}</li>
            : <li><strong>{came}/{reports.length}</strong>classes attended</li>}
          {avg && <li><strong>{avg}<Icon d={icons.star} /></strong>average stars</li>}
          {reports.length > 0 && <li><strong>{day(reports[0].day)}</strong>last class</li>}
        </ul>
      )}

      <div className="classbox">
        <div className="when">
          <p className="label">Class times</p>
          <p className="big">{s.schedule || daysText(s.class_days, s.class_time) || 'The academy will add the class times.'}</p>
          {s.teacher && (
            <p className="teacher">
              <Avatar teacher={{ name: s.teacher, gender: s.teacher_gender, photo: s.teacher_photo, id: s.teacher_id }} className="miniface" />
              with <Link to={`/teachers/${s.teacher_slug}`}>{s.teacher}</Link>
            </p>
          )}
        </div>
        {sample
          ? <button type="button" className="btn dark join" aria-expanded={joining} onClick={() => setJoining(!joining)}><Icon d={icons.video} />Join class</button>
          : s.class_link
          ? <a className="btn dark join" href={outside(s.class_link)} target="_blank" rel="noreferrer"><Icon d={icons.video} />Join class</a>
          : <p className="nolink">The class link will appear here.</p>}
        {joining && (
          <div className="joinnote" role="status">
            <p><strong>In your own portal, this button opens your child’s live class</strong> on Zoom or Google Meet, in one tap. {s.name} is a made-up student, so there is no class to open here.</p>
            <Link className="btn" to={s.course_slug === 'kids-tarbiya' ? '/free-consultation' : '/free-trial'}>{s.course_slug === 'kids-tarbiya' ? 'Book a free consultation' : 'Book a free trial class'}</Link>
          </div>
        )}
      </div>

      <div className="childgrid">
        <section className="pblock">
          <h3><Icon d={icons.notes} />After each class</h3>
          {reports.length > 0 && <p className="tally"><strong>{came}</strong> of the last <strong>{reports.length}</strong> classes attended</p>}
          {reports.length === 0 ? <p className="pempty">Notes from the teacher appear here after each class.</p> : (
            <ol className="lessons">
              {shown.map((r) => (
                <li key={r.id}>
                  <div className="ltop">
                    <time dateTime={r.day}>{day(r.day)}</time>
                    <span className={`att ${r.attendance}`}>{attendanceWords[r.attendance]}</span>
                    {r.stars && <span className="stars" aria-label={`${r.stars} out of 5 stars`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= r.stars ? 'on' : ''}><Icon d={icons.star} /></i>)}</span>}
                  </div>
                  {r.lesson && <p><b>Covered:</b> {r.lesson}</p>}
                  {r.homework && <p><b>Homework:</b> {r.homework}</p>}
                  {r.teacher_note && <blockquote>{r.teacher_note}</blockquote>}
                </li>
              ))}
            </ol>
          )}
          {reports.length > 2 && <button type="button" className="more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${Math.min(reports.length, 6)} reports`}</button>}
        </section>
        <section className="pblock">
          <h3><Icon d={icons.book} />Books and files</h3>
          {(s.materials ?? []).length === 0 ? <p className="pempty">Books and printables for this course appear here.</p> : (
            <ul className="files">
              {s.materials.map((m) => (
                <li key={m.id}>
                  {m.url
                    ? <a href={m.url} target="_blank" rel="noreferrer"><FileRow m={m} /></a>
                    : <p className="nofile"><FileRow m={m} /></p>}
                </li>
              ))}
            </ul>
          )}
          <p className="small"><a href={wa(`Assalam o Alaikum, I have a question about ${s.name}’s homework.`)} target="_blank" rel="noreferrer">Ask the academy about homework</a></p>
        </section>
      </div>
    </article>
  )
}

function ChangePassword({ first, onDone, onCancel }) {
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const long = next.length >= 8
  const same = again !== '' && again === next
  const submit = async (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    if (!long) return setMsg('The new password needs 8 or more characters.')
    if (!same) return setMsg('The two new passwords are not the same.')
    setBusy(true)
    try { await call('/password', { current: f.current, next }); onDone() } catch (err) { setMsg(err.message) }
    setBusy(false)
  }
  const type = show ? 'text' : 'password'
  return (
    <section className="formpage">
      <div className="wrap narrow">
        <p className="eyebrow">Parent portal</p>
        <h1>{first ? 'Choose your own password' : 'Change your password'}</h1>
        <p>{first ? 'This is your first login. Make a password only you know, then your portal opens. You do this only once.' : 'Type your current password, then your new one twice.'}</p>
        <form className="pwform" onSubmit={submit}>
          <div className="pwstep">
            <span className="pwnum">1</span>
            <label htmlFor="cur">{first ? 'The password we sent you on WhatsApp' : 'Your current password'}
              <input id="cur" name="current" type={type} autoComplete="current-password" required placeholder={first ? 'e.g. abcd-1234-wxyz' : ''} />
            </label>
          </div>
          <div className="pwstep">
            <span className="pwnum">2</span>
            <label htmlFor="nw">Your new password
              <input id="nw" name="next" type={type} autoComplete="new-password" required value={next} onChange={(e) => { setNext(e.target.value); setMsg('') }} aria-describedby="nw-rule" />
              <small id="nw-rule" className={next && long ? 'ok' : ''}>{next && long ? '✓ ' : ''}8 or more letters or numbers</small>
            </label>
          </div>
          <div className="pwstep">
            <span className="pwnum">3</span>
            <label htmlFor="ag">Type the new password again
              <input id="ag" name="again" type={type} autoComplete="new-password" required value={again} onChange={(e) => { setAgain(e.target.value); setMsg('') }} aria-describedby="ag-rule" />
              <small id="ag-rule" className={same ? 'ok' : again ? 'bad' : ''}>{same ? '✓ Both passwords match' : again ? 'Not the same yet' : 'So we know there is no typing mistake'}</small>
            </label>
          </div>
          <label className="pwshow"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords</label>
          {msg && <p className="note error" role="alert">{msg}</p>}
          <div className="row">
            <button className="btn dark" disabled={busy}>{busy ? 'Saving…' : first ? 'Save and open my portal' : 'Save password'}</button>
            {onCancel && <button type="button" className="btn line" onClick={onCancel}>Cancel</button>}
          </div>
          <p className="pwhelp">Next time, log in with your email and this new password.</p>
        </form>
      </div>
    </section>
  )
}

/* ---------- A made-up family for the preview ---------- */

function sampleFamily({ courses, teachers }) {
  const course = (slug) => courses.find((c) => c.slug === slug) ?? courses[0]
  // The teacher who really teaches that course, so the sample never contradicts the teacher pages
  const teacherFor = (c, gender) => teachers.find((t) => t.subjects?.includes(c?.title) && (!gender || t.gender === gender))
    ?? teachers.find((t) => t.subjects?.includes(c?.title)) ?? teachers[0]
  // Started on the oldest class shown, so "4/7 classes" always adds up
  const kid = (id, name, gender, age, level, c, t, class_days, class_time, reports, materials) => ({
    id, name, gender, age, level, class_days, class_time, started_on: reports.at(-1).day, status: 'active',
    course: c?.title, course_slug: c?.slug, course_color: c?.color,
    teacher: t?.name, teacher_slug: t?.slug, teacher_gender: t?.gender, teacher_photo: t?.photo, teacher_id: t?.id,
    reports, materials,
  })
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d) }
  // The last n class days, counting back from yesterday, on the child's class weekdays (0 = Sunday)
  const lastClasses = (weekdays, n) => {
    const out = []
    for (const d = new Date(); out.length < n;) { d.setDate(d.getDate() - 1); if (weekdays.includes(d.getDay())) out.push(iso(d)) }
    return out
  }
  const aisha = lastClasses([1, 3], 4) // Monday and Wednesday
  const yusuf = lastClasses([6], 2) // Saturday
  const month = (n) => { const d = new Date(); d.setMonth(d.getMonth() - n); return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) }
  return {
    parent: { name: 'Sample Parent', must_change: false },
    whatsapp: '',
    students: [
      kid(1, 'Aisha', 'girl', 8, 'Beginner', course('quran-for-kids'), teacherFor(course('quran-for-kids'), 'female'), [1, 3], '17:00',
        [
          { id: 1, day: aisha[0], attendance: 'present', lesson: 'Letters with short vowels: fatha, kasra, damma', homework: 'Read page 6 twice, slowly', teacher_note: 'Aisha read beautifully today. Keep practising the kasra sound.', stars: 5 },
          { id: 2, day: aisha[1], attendance: 'present', lesson: 'Joining ba, ta and tha', homework: 'Page 5, lines 1 to 4', teacher_note: 'Good focus. A little shy at first, then very confident.', stars: 4 },
          { id: 3, day: aisha[2], attendance: 'late', lesson: 'Revision of the letters', homework: '', teacher_note: 'Joined 10 minutes late, but finished all the revision.', stars: 4 },
          { id: 4, day: aisha[3], attendance: 'absent', lesson: '', homework: '', teacher_note: '', stars: null },
        ],
        [{ id: 1, kind: 'book', title: 'Qaida (beginner reading book)', url: '', note: 'Sample: a PDF opens here' }, { id: 2, kind: 'audio', title: 'Letter sounds to listen to', url: '', note: 'Sample: an audio file plays here' }]),
      kid(2, 'Yusuf', 'boy', 8, 'Module 2: Prophet Nuh', course('kids-tarbiya'), teacherFor(course('kids-tarbiya')), [6], '11:00',
        [
          { id: 5, day: yusuf[0], attendance: 'present', lesson: 'The story of the ark, and trusting Allah', homework: 'Tell the story to a younger sibling', teacher_note: 'Yusuf asked very good questions about patience.', stars: 5 },
          { id: 6, day: yusuf[1], attendance: 'present', lesson: 'Prophet Nuh calls his people', homework: 'Colour the activity sheet', teacher_note: '', stars: 4 },
        ],
        [{ id: 3, kind: 'printable', title: 'Ark activity sheet', url: '', note: 'Sample: a sheet to print opens here' }]),
    ],
    fees: [
      { id: 1, month: month(0), amount: 95, currency: '$', status: 'due', paid_on: null, note: 'Two children' },
      { id: 2, month: month(1), amount: 95, currency: '$', status: 'paid', paid_on: ago(28), note: '' },
    ],
  }
}
