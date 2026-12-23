import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { WhatsAppIcon } from '../components/Layout'
import { Img } from '../components/Parts'
import { demo, hasTrial, isGroup, sendBooking, teacherHasTrial, useData, useWhatsApp } from '../data'
import { countryNames, myCountry, phoneHint, zoneOf } from '../zones'

// The part of the day, in the family's own time. The exact hour is agreed on WhatsApp (client, 22 Dec 2026: a shorter form).
const times = ['Weekday morning (5 AM–12 PM)', 'Weekday afternoon (12–5 PM)', 'Weekday evening (5–11 PM)', 'Weekend morning (5 AM–12 PM)', 'Weekend afternoon (12–5 PM)', 'Weekend evening (5–11 PM)']

const copy = {
  trial: {
    title: 'Book a free trial class',
    text: 'It takes a minute. We will reply on WhatsApp with a class time. Free trials are for our Quran courses; for Tarbiyah, book a free consultation.',
    hello: 'Assalam o Alaikum, I would like to book a free trial class.',
  },
  consultation: {
    title: 'Book a free consultation',
    text: 'Not sure which course is right? Tell us a little, and we will message you on WhatsApp at a time that suits you.',
    hello: 'Assalam o Alaikum, I would like a free consultation.',
  },
}

const summary = (kind, f, teacher) =>
  [
    copy[kind].hello,
    `Name: ${f.first_name}`,
    `WhatsApp: ${f.phone}`,
    f.country && `Country: ${f.country}`,
    `Class for: ${f.class_for === 'myself' ? 'myself' : ['my child', f.student, f.age && `age ${f.age}`].filter(Boolean).join(', ')}`,
    `Course: ${f.course || 'not sure yet'}`,
    teacher && `Teacher: ${teacher.name}`,
    f.preferred_time && `Best time (my local time): ${f.preferred_time}`,
    f.message && `Note: ${f.message}`,
  ].filter(Boolean).join('\n')

export default function Booking({ kind }) {
  const { courses: all, teachers: everyone, site } = useData()
  const teachers = kind === 'trial' ? everyone.filter((t) => teacherHasTrial(t, all)) : everyone
  const courses = kind === 'trial' ? all.filter(hasTrial) : all
  const wa = useWhatsApp()
  const [params] = useSearchParams()
  const [state, setState] = useState({ step: 'form' })
  const preTeacher = teachers.find((t) => t.slug === params.get('teacher'))
  const preCourse = courses.find((c) => c.slug === params.get('course'))
  const c = copy[kind]
  const [country, setCountry] = useState(myCountry)
  const [course, setCourse] = useState(preCourse?.title ?? '')
  const adults = (title) => courses.find((x) => x.title === title)?.slug === 'quran-for-adults'
  const [who, setWho] = useState(adults(preCourse?.title) ? 'myself' : 'child')
  // Someone who books for themselves is offered the adults' course, and a child is not
  const pickWho = (v) => {
    setWho(v)
    if (v === 'myself') setCourse(courses.find((x) => x.slug === 'quran-for-adults')?.title ?? '')
    else if (adults(course)) setCourse('')
  }
  // After a request is sent, "Book a free trial" in the menu or footer opens an empty form again
  const { key } = useLocation()
  useEffect(() => setState((s) => (['sent', 'whatsapp'].includes(s.step) ? { step: 'form' } : s)), [key])

  const submit = async (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    f.timezone = zoneOf(f.country)
    const teacher = teachers.find((t) => String(t.id) === f.teacher_id)
    setState({ step: 'sending' })
    if (!demo) {
      try {
        await sendBooking({ ...f, kind })
        setState({ step: 'sent', f })
        window.scrollTo({ top: 0, behavior: 'instant' })
        return
      } catch (err) {
        if (err.status && err.status < 500 && err.status !== 429) return setState({ step: 'form', error: err.message })
      }
    }
    // The demo, or a server that can't be reached: send the same details on WhatsApp.
    setState({ step: 'whatsapp', text: summary(kind, f, teacher) })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  if (state.step === 'sent') {
    return (
      <section className="formpage">
        <div className="wrap narrow thanks" role="status">
          <h1>JazakAllah khair, {state.f.first_name}!</h1>
          <p>We have your request and will contact you soon, <strong>In sha Allah</strong></p>
          <p className="soon">Usually within one day.</p>
          <div className="row"><Link className="btn dark" to="/">Back to the homepage</Link><Link className="btn line" to="/courses">See the courses</Link></div>
        </div>
      </section>
    )
  }

  if (state.step === 'whatsapp') {
    return (
      <section className="formpage">
        <div className="wrap narrow" role="status">
          <h1>One last step</h1>
          <p>Send these details to us on WhatsApp and we will reply with a time.</p>
          <pre>{state.text}</pre>
          <div className="row">
            <a className="btn dark" href={wa(state.text)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
            <button type="button" className="btn line" onClick={() => setState({ step: 'form' })}>Start again</button>
          </div>
        </div>
      </section>
    )
  }

  const next = kind === 'trial'
    ? site.steps
    : [
        { title: 'We message you', text: 'On WhatsApp, usually within one day.' },
        { title: 'We talk', text: 'Tell us about the student, and ask anything you like.' },
        { title: 'We suggest a course', text: 'You decide after that. No payment, no commitment.' },
      ]

  return (
    <section className="formpage">
      <div className="wrap booking">
       <div>
        <h1>{c.title}</h1>
        <p>{c.text}</p>
        <form onSubmit={submit}>
          {preTeacher && <p className="full withteacher">You are asking for <strong>{preTeacher.name}</strong>.<input type="hidden" name="teacher_id" value={preTeacher.id} /></p>}
          <label htmlFor="first_name" className="full">Your name<input id="first_name" name="first_name" autoComplete="name" required maxLength={80} /></label>
          <label htmlFor="phone"><span>WhatsApp number <em>(include country code)</em></span><input id="phone" name="phone" type="tel" autoComplete="tel" required maxLength={40} placeholder={phoneHint(country)} /></label>
          <label htmlFor="country">Country
            <select id="country" name="country" value={country} onChange={(e) => setCountry(e.target.value)} required>
              <option value="">Choose your country</option>
              {countryNames.map((x) => <option key={x}>{x}</option>)}
              <option>Another country</option>
            </select>
          </label>
          <fieldset className="full forwhom">
            <legend>Who is the class for?</legend>
            {[['child', 'My child'], ['myself', 'Myself']].map(([v, l]) => <label key={v}><input type="radio" name="class_for" value={v} checked={who === v} onChange={() => pickWho(v)} />{l}</label>)}
          </fieldset>
          {who === 'child' && <>
            <label htmlFor="student">Child’s name<input id="student" name="student" autoComplete="off" maxLength={80} /></label>
            <label htmlFor="age">Child’s age<input id="age" name="age" type="number" inputMode="numeric" min="3" max="25" />
              {isGroup(courses.find((x) => x.title === course)) && <small>Boys can join until age 8.</small>}
            </label>
          </>}
          <label htmlFor="course">Course
            <select id="course" name="course" value={course} onChange={(e) => setCourse(e.target.value)}>
              {courses.map((x) => <option key={x.slug} value={x.title}>{x.title}</option>)}
              <option value="">Not sure</option>
            </select>
          </label>
          <label htmlFor="preferred_time">Best time (your local time)
            <select id="preferred_time" name="preferred_time" defaultValue={times[2]}>{times.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label htmlFor="message" className="full"><span>Anything we should know? <em>(optional)</em></span>
            <textarea id="message" name="message" rows="3" maxLength={1500} />
          </label>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
          {state.error && <p className="note error" role="alert">{state.error}</p>}
          <button className="btn dark" type="submit" disabled={state.step === 'sending'}>{state.step === 'sending' ? 'Sending…' : kind === 'trial' ? 'Book my free trial' : 'Book my consultation'}</button>
          <p className="note">We reply on WhatsApp, usually within one day. See our <Link to="/policies">class policies</Link>.</p>
        </form>
       </div>
       <aside className="nextbox">
        <span><Img value={kind === 'trial' ? 'asset:laptop' : 'asset:family'} alt={null} /></span>
        <h2>{kind === 'trial' ? 'How it works' : 'What happens next'}</h2>
        <ol>{next.map((s) => <li key={s.title}><strong>{s.title}</strong>{s.text}</li>)}</ol>
        <a className="btn line wa-btn" href={wa(c.hello)} target="_blank" rel="noreferrer"><WhatsAppIcon />Rather write on WhatsApp?</a>
       </aside>
      </div>
    </section>
  )
}
