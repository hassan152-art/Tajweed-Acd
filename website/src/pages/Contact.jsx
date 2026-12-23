import { useState } from 'react'
import { Link } from 'react-router'
import { reveal } from '../components/Art'
import { WhatsAppIcon } from '../components/Layout'
import { PageHead, TrialBand } from '../components/Parts'
import { demo, sendBooking, useData, useWhatsApp } from '../data'
import { myCountry, phoneHint } from '../zones'

const topics = ['A general question', 'Courses and levels', 'Fees and payment', 'Class times', 'Something else']

const Icon = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" /></svg>
const icons = {
  mail: 'M4 6h16v12H4ZM4 7l8 6 8-6',
  chat: 'M5 5h14v10H9l-4 4ZM9 9.500h6M9 12h4',
  calendar: 'M5 6h14v13H5ZM5 10h14M9 4v4M15 4v4M9 14h2',
}

const summary = (f) =>
  [
    'Assalam o Alaikum, I have a question.',
    `Name: ${f.first_name}`,
    f.phone && `WhatsApp: ${f.phone}`,
    f.email && `Email: ${f.email}`,
    f.topic && `About: ${f.topic}`,
    f.message && `Message: ${f.message}`,
  ].filter(Boolean).join('\n')

// Questions that more than one course answers are the general ones
const commonQuestions = (courses) => {
  const all = courses.flatMap((c) => c.faqs ?? []).filter((x) => x.q)
  const times = (q) => all.filter((x) => x.q === q).length
  const seen = new Set()
  const once = (x) => !seen.has(x.q) && seen.add(x.q)
  const shared = all.filter((x) => times(x.q) > 1).filter(once)
  return (shared.length ? shared : all.filter(once)).slice(0, 6)
}

export default function Contact() {
  const { site, courses } = useData()
  const wa = useWhatsApp()
  const [state, setState] = useState({ step: 'form' })
  const faqs = commonQuestions(courses)

  const submit = async (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    if (!f.email && !f.phone) return setState({ step: 'form', error: 'Please give an email or a WhatsApp number so we can reply.' })
    setState({ step: 'sending' })
    if (!demo) {
      try {
        await sendBooking({ kind: 'message', first_name: f.first_name, phone: f.phone, email: f.email, message: `${f.topic}: ${f.message}`, website: f.website })
        return setState({ step: 'sent', name: f.first_name })
      } catch (err) {
        if (err.status && err.status < 500 && err.status !== 429) return setState({ step: 'form', error: err.message })
      }
    }
    // The demo, or a server that can't be reached: send the same words on WhatsApp.
    setState({ step: 'whatsapp', text: summary(f) })
  }

  const ways = [
    { icon: <WhatsAppIcon />, cls: 'whats', title: 'WhatsApp', text: 'The quickest way to reach us. Send a message any time.', link: wa('Assalam o Alaikum, I have a question about your classes.'), label: 'Chat on WhatsApp', out: true },
    site.email && { icon: <Icon d={icons.mail} />, title: 'Email', text: site.email, link: `mailto:${site.email}`, label: 'Send an email', out: true },
    { icon: <Icon d={icons.calendar} />, title: 'Free trial class', text: 'Meet a teacher in a real live class, before you pay.', link: '/free-trial', label: 'Book a free trial' },
    { icon: <Icon d={icons.chat} />, title: 'Free consultation', text: 'Not sure where to start? Book a short talk with us.', link: '/free-consultation', label: 'Book a consultation' },
  ].filter(Boolean)

  return (
    <>
      <PageHead
        label="Contact us"
        title="We are happy to help"
        text="Ask us anything about the classes, the teachers or the fees. We usually reply within one day, in sha Allah."
        photo="asset:family"
      />

      <section className="band white">
        <div className="wrap contact">
          <div className="ways">
            {ways.map((w, i) => (
              <article key={w.title} className={`way ${w.cls ?? ''}`} {...reveal(i)}>
                <span className="wicon">{w.icon}</span>
                <div>
                  <h2>{w.title}</h2>
                  <p>{w.text}</p>
                  {w.out
                    ? <a className="more" href={w.link} target="_blank" rel="noreferrer">{w.label}</a>
                    : <Link className="more" to={w.link}>{w.label}</Link>}
                </div>
              </article>
            ))}
          </div>

          <div className="msgcard" {...reveal(1)}>
            {state.step === 'sent' ? (
              <div role="status" className="done">
                <h2>JazakAllah khair, {state.name}!</h2>
                <p>We have your message and will reply soon, <strong>In sha Allah</strong></p>
                <button type="button" className="btn line" onClick={() => setState({ step: 'form' })}>Send another message</button>
              </div>
            ) : state.step === 'whatsapp' ? (
              <div role="status" className="done">
                <h2>One last step</h2>
                <p>Send your message to us on WhatsApp and we will reply there.</p>
                <pre>{state.text}</pre>
                <div className="row">
                  <a className="btn dark" href={wa(state.text)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
                  <button type="button" className="btn line" onClick={() => setState({ step: 'form' })}>Start again</button>
                </div>
              </div>
            ) : (
              <>
                <p className="eyebrow">Send a message</p>
                <h2>Write to us</h2>
                <form onSubmit={submit}>
                  <label htmlFor="c-name" className="full">Your name<input id="c-name" name="first_name" autoComplete="name" required maxLength={80} /></label>
                  <label htmlFor="c-phone">WhatsApp number<input id="c-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder={phoneHint(myCountry())} /></label>
                  <label htmlFor="c-email">Email<input id="c-email" name="email" type="email" autoComplete="email" maxLength={120} /></label>
                  <label htmlFor="c-topic" className="full">What is it about?
                    <select id="c-topic" name="topic">{topics.map((t) => <option key={t}>{t}</option>)}</select>
                  </label>
                  <label htmlFor="c-message" className="full">Your message<textarea id="c-message" name="message" rows="5" required maxLength={1400} /></label>
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
                  {state.error && <p className="note error" role="alert">{state.error}</p>}
                  <button className="btn dark" type="submit" disabled={state.step === 'sending'}>{state.step === 'sending' ? 'Sending…' : 'Send message'}</button>
                  <p className="note">We reply on WhatsApp or by email. Give at least one of them.</p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="band">
          <div className="wrap faq">
            <div className="lead" {...reveal()}><p className="eyebrow">Common questions</p><h2>Maybe we have already answered it</h2></div>
            <div>
              {faqs.map((x, k) => (
                <details key={x.q} open={k === 0} {...reveal(k % 4)}>
                  <summary>{x.q}</summary>
                  <p>{x.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <TrialBand />
    </>
  )
}
