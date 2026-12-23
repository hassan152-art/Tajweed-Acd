import { useState } from 'react'
import { demo, sendBooking, useWhatsApp } from '../data'
import { myCountry, phoneHint } from '../zones'
import { reveal } from './Art'

// "Tell me when it opens": a name and a WhatsApp number. The academy finds them in the admin under Requests, Notify me.
export default function Notify({ label, title, text, course }) {
  const wa = useWhatsApp()
  const [step, setStep] = useState('closed')
  const [error, setError] = useState('')
  const [chat, setChat] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    setStep('sending'); setError('')
    if (!demo) {
      try { await sendBooking({ ...f, kind: 'notify', course, country: myCountry() }); return setStep('sent') } catch (err) {
        if (err.status && err.status < 500 && err.status !== 429) { setError(err.message); return setStep('open') }
      }
    }
    // The preview, or a server that can't be reached: the same words on WhatsApp
    setChat(`Assalam o Alaikum, please tell me when ${course} opens. My name is ${f.first_name}, WhatsApp ${f.phone}.`)
    setStep('whatsapp')
  }
  return (
    <section className="band">
      <div className="wrap">
        <div className="notify" {...reveal()}>
          <div>
            <p className="eyebrow">{label}</p>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          {step === 'closed' ? <p><button type="button" className="btn dark" onClick={() => setStep('open')}>Notify me</button></p>
            : step === 'sent' ? <p role="status" className="ndone"><strong>JazakAllah khair.</strong> We will message you on WhatsApp when it opens, <strong>In sha Allah</strong>.</p>
              : step === 'whatsapp' ? <p role="status"><a className="btn dark" href={wa(chat)} target="_blank" rel="noreferrer">Send it on WhatsApp</a></p>
                : (
                  <form onSubmit={submit}>
                    <label>Your name<input name="first_name" autoComplete="name" required maxLength={80} autoFocus /></label>
                    <label>WhatsApp number<input name="phone" type="tel" autoComplete="tel" required maxLength={40} placeholder={phoneHint(myCountry())} /></label>
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
                    <button className="btn dark" disabled={step === 'sending'}>{step === 'sending' ? 'Sending…' : 'Notify me'}</button>
                    {error && <p className="note error" role="alert">{error}</p>}
                  </form>
                )}
        </div>
      </div>
    </section>
  )
}
