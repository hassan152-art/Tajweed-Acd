import { useState } from 'react'
import { api } from './api'

// Under a parent's details: make their login password and send it on WhatsApp.
// The password is shown only here, once; the server keeps just a scrambled copy (a hash).
export default function ParentLogin({ parent, onChange }) {
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const has = parent.has_login || password

  const make = async () => {
    if (has && !confirm('Make a new password? The old one will stop working.')) return
    setBusy(true)
    setMsg('')
    try {
      const out = await api(`/admin/parents/${parent.id}/password`, { method: 'POST' })
      setPassword(out.password)
      onChange?.()
    } catch (e) { setMsg(e.message) }
    setBusy(false)
  }

  const loginPage = `${location.origin}/parent-login`
  const text = `Assalam o Alaikum ${parent.name}, here is your parent portal login.\n\nPage: ${loginPage}\nEmail: ${parent.email}\nPassword: ${password}\n\nAt your first login you will choose your own password.`
  const digits = String(parent.phone || '').replace(/\D/g, '')
  const wa = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
  const copy = () => navigator.clipboard?.writeText(text).then(() => setMsg('Copied. Paste it into WhatsApp or an email.'), () => setMsg('Could not copy. Select the text and copy it.'))

  return (
    <section className="card loginbox">
      <h2>Login for this parent</h2>
      <p className="hint">
        {!parent.has_login && !password && 'This parent has no password yet, so they cannot log in.'}
        {parent.has_login && !password && (parent.must_change ? 'A password was made, but the parent has not logged in and changed it yet.' : 'The parent has chosen their own password.')}
        {parent.last_login && ` Last login: ${new Date(parent.last_login).toLocaleString()}.`}
        {!parent.active && ' Logging in is turned off for this parent (see “Can log in”).'}
      </p>
      {password ? (
        <div className="newpass">
          <p>New password, shown only now:</p>
          <code>{password}</code>
          <pre>{text}</pre>
          <div className="row">
            <a className="primary" href={wa} target="_blank" rel="noreferrer">Send on WhatsApp</a>
            <button type="button" className="ghost" onClick={copy}>Copy message</button>
          </div>
          {!digits && <p className="hint">No WhatsApp number is saved for this parent, so WhatsApp will ask whom to send it to.</p>}
        </div>
      ) : (
        <button type="button" className="ghost" disabled={busy} onClick={make}>{busy ? 'Making…' : has ? 'Make a new password' : 'Make a login password'}</button>
      )}
      {msg && <p className="msg" role="status">{msg}</p>}
    </section>
  )
}
