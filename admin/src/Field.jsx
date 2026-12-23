import { useId, useRef, useState } from 'react'
import { api, builtIn, photoUrl, uploadFile } from './api'
import { dayNames, daysText, week } from '../../shared/schedule.js'

export const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-')

// Reads and writes "a.b" paths in a plain object
export const getPath = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj)
export const setPath = (obj, path, value) => {
  const [k, ...rest] = path.split('.')
  return { ...obj, [k]: rest.length ? setPath(obj?.[k] ?? {}, rest.join('.'), value) : value }
}

function Lines({ id, value, onChange, numbers }) {
  const [text, setText] = useState((value ?? []).join('\n'))
  return (
    <textarea
      id={id}
      rows={Math.max(3, (value ?? []).length + 1)}
      value={text}
      onChange={(e) => {
        setText(e.target.value)
        const list = e.target.value.split('\n').map((x) => x.trim()).filter(Boolean)
        onChange(numbers ? list.map(Number).filter((n) => !Number.isNaN(n)) : list)
      }}
    />
  )
}

function Pairs({ value, onChange, keys, labels = keys, tuple, numbers }) {
  const rows = value ?? []
  const get = (row, i) => (tuple ? row[i] : row[keys[i]])
  const put = (row, i, v) => {
    const val = numbers ? Number(v) || 0 : v
    if (tuple) { const r = [...row]; r[i] = val; return r }
    return { ...row, [keys[i]]: val }
  }
  const blank = tuple ? keys.map(() => '') : Object.fromEntries(keys.map((k) => [k, numbers ? 0 : '']))
  const move = (i, d) => { const r = [...rows]; [r[i], r[i + d]] = [r[i + d], r[i]]; onChange(r) }
  return (
    <div className="pairs">
      {rows.map((row, r) => (
        <div key={r} className="pair">
          {keys.map((k, i) => {
            const long = !tuple && !numbers && i === 1
            const Tag = long ? 'textarea' : 'input'
            return (
              <label key={k} className={long ? 'grow' : ''}>
                <span>{labels[i][0].toUpperCase() + labels[i].slice(1)}</span>
                <Tag rows={long ? (keys.length > 2 ? 5 : 2) : undefined} type={numbers ? 'number' : undefined} value={get(row, i) ?? ''} onChange={(e) => onChange(rows.map((x, j) => (j === r ? put(x, i, e.target.value) : x)))} />
              </label>
            )
          })}
          <div className="tools">
            <button type="button" aria-label="Move up" disabled={r === 0} onClick={() => move(r, -1)}>↑</button>
            <button type="button" aria-label="Move down" disabled={r === rows.length - 1} onClick={() => move(r, 1)}>↓</button>
            <button type="button" aria-label="Remove" onClick={() => onChange(rows.filter((_, j) => j !== r))}>✕</button>
          </div>
        </div>
      ))}
      <button type="button" className="ghost" onClick={() => onChange([...rows, blank])}>+ Add</button>
    </div>
  )
}

function Image({ id, value, onChange }) {
  const file = useRef()
  const [busy, setBusy] = useState('')
  const upload = async (f) => {
    if (!f) return
    if (f.size > 4 * 1024 * 1024) return setBusy('That photo is over 4 MB. Please make it smaller.')
    setBusy('Uploading…')
    try {
      const { url } = await api('/admin/upload', { method: 'POST', raw: f, type: f.type })
      onChange(url)
      setBusy('')
    } catch (e) { setBusy(e.message) }
  }
  return (
    <div className="imgpick">
      {value ? <img src={photoUrl(value)} alt="" /> : <span className="none">No photo</span>}
      <div>
        <div className="row">
          <button type="button" className="ghost" onClick={() => file.current.click()}>Upload a photo</button>
          <select aria-label="Or pick a built-in photo" value={value?.startsWith('asset:') ? value : ''} onChange={(e) => e.target.value && onChange(e.target.value)}>
            <option value="">Built-in photos…</option>
            {builtIn.map((b) => <option key={b} value={`asset:${b}`}>{b}</option>)}
          </select>
          {value && <button type="button" className="ghost" onClick={() => onChange('')}>Remove</button>}
        </div>
        <input id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="or paste a photo link" />
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e.target.files[0])} />
        {busy && <p className="hint">{busy}</p>}
      </div>
    </div>
  )
}

function FilePick({ id, value, onChange }) {
  const file = useRef()
  const [busy, setBusy] = useState('')
  const upload = async (f) => {
    if (!f) return
    setBusy('Uploading…')
    try {
      onChange(await uploadFile(f, (done) => setBusy(`Uploading… ${Math.round(done * 100)}%. Please keep this page open.`)))
      setBusy('Uploaded. Press Save to keep it.')
    } catch (e) { setBusy(e.message) }
  }
  return (
    <div className="filepick">
      <div className="row">
        <button type="button" className="ghost" onClick={() => file.current.click()}>Upload a file</button>
        {value && <a href={value} target="_blank" rel="noreferrer">Open ↗</a>}
      </div>
      <input id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="or paste a link (Google Drive, YouTube…)" />
      <input ref={file} type="file" accept="application/pdf,audio/mpeg,image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e.target.files[0])} />
      <p className="hint">{busy || 'PDF, MP3 or a photo, up to 40 MB. Bigger: paste a Google Drive link.'}</p>
    </div>
  )
}

// The days of the week a student has class, one button for each
function Days({ value, onChange }) {
  const on = value ?? []
  return (
    <div className="days">
      <div className="chips pick" role="group" aria-label="Class days">
        {week.map((d) => <button key={d} type="button" aria-pressed={on.includes(d)} onClick={() => onChange(on.includes(d) ? on.filter((x) => x !== d) : [...on, d])}>{dayNames[d].slice(0, 3)}</button>)}
      </div>
      <p className="hint">{daysText(on) || 'No days chosen yet.'}</p>
    </div>
  )
}

export default function Field({ f, value, onChange, options }) {
  const id = useId()
  const type = f.type ?? 'text'
  let input
  if (type === 'bool') {
    return (
      <label className="check" htmlFor={id}>
        <input id={id} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
        <span>{f.label}{f.help && <small>{f.help}</small>}</span>
      </label>
    )
  }
  if (type === 'textarea') input = <textarea id={id} rows={f.rows ?? 4} dir={f.dir} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  else if (type === 'number') input = <input id={id} type="number" step={f.step ?? 1} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  else if (type === 'color') input = <div className="row"><input id={id} type="color" value={value || '#ffc20e'} onChange={(e) => onChange(e.target.value)} /><code>{value}</code></div>
  else if (type === 'select') {
    const list = f.options ?? (options ?? []).map((o) => [o.id, o[f.show]])
    input = (
      <select id={id} value={value ?? ''} onChange={(e) => onChange(f.from ? (e.target.value ? Number(e.target.value) : null) : e.target.value)}>
        {(f.empty || (f.from && !f.req)) && <option value="">{f.empty ?? '—'}</option>}
        {f.from && f.req && (value == null || value === '') && <option value="">Choose…</option>}
        {list.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    )
  } else if (type === 'lines') input = <Lines id={id} value={value} onChange={onChange} numbers={f.numbers} />
  else if (type === 'pairs') input = <Pairs value={value} onChange={onChange} keys={f.keys} labels={f.labels} tuple={f.tuple} numbers={f.numbers} />
  else if (type === 'image') input = <Image id={id} value={value} onChange={onChange} />
  else if (type === 'file') input = <FilePick id={id} value={value} onChange={onChange} />
  else if (type === 'days') input = <Days value={value} onChange={onChange} />
  else if (type === 'time') input = <input id={id} type="time" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  else if (type === 'date') input = <input id={id} type="date" value={value ? String(value).slice(0, 10) : ''} onChange={(e) => onChange(e.target.value)} />
  else if (type === 'email') input = <input id={id} type="email" autoComplete="off" value={value ?? ''} required={f.req} onChange={(e) => onChange(e.target.value)} />
  else input = <input id={id} dir={f.dir} value={value ?? ''} required={f.req} onChange={(e) => onChange(e.target.value)} />

  return (
    <div className={`field ${type}`}>
      <label htmlFor={id}>{f.label}{f.req && <b aria-hidden="true"> *</b>}</label>
      {f.help && <p className="hint">{f.help}{type === 'lines' && !/line/.test(f.help) ? ' One per line.' : ''}</p>}
      {!f.help && type === 'lines' && <p className="hint">One per line.</p>}
      {input}
    </div>
  )
}
