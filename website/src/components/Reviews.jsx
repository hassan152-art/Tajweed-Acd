import { useRef, useState } from 'react'
import { pic } from '../data'
import { reveal } from './Art'
import { SampleTag } from './Parts'

const isFile = (url) => /\.(mp4|webm|mov)(\?|$)/i.test(url)

// The opening of a review in the writer's own words: whole sentences, up to about 200 letters
const opening = (text) => {
  // Written without (?<= ), which iPhones before iOS 16.4 cannot read: the whole website would stay empty there
  const sentences = text.replace(/\s+/g, ' ').trim().replace(/([.!?]) /g, '$1\n').replace(/\b(Ms|Mr|Mrs|Dr)\.\n/g, '$1. ').split('\n')
  let out = sentences[0]
  for (const s of sentences.slice(1)) {
    if (out.length + s.length > 200) break
    out += ` ${s}`
  }
  return out
}

// Who wrote it. "A parent" + "Parent, learning with her son" becomes "A parent, learning with her son":
// a first word that is already in the name is not said twice
const writer = ({ author = '', relation = '' }) => {
  const [first] = relation.trim().split(/[\s,]+/)
  const twice = first && author.toLowerCase().split(/[\s,]+/).includes(first.toLowerCase())
  return [author, twice ? relation.trim().slice(first.length).replace(/^[\s,]+/, '') : relation].filter(Boolean).join(', ')
}

// Drawings beside the reviews (no photos, no faces), in the order the reviews are sorted in the admin
const drawings = ['asset:boys', 'asset:dua', 'asset:girl', 'asset:circle']

function Slide({ r, i, on }) {
  const [open, setOpen] = useState(false)
  if (open && !on) setOpen(false) // closes again when the reader moves on, so the band is not left tall
  const short = opening(r.body || '')
  const more = short.length < (r.body || '').replace(/\s+/g, ' ').trim().length
  const photo = pic(drawings[((r.sort || i + 1) - 1) % drawings.length])
  return (
    <li className="rvslide" inert={!on}>
      <figure>
        <div className="rvpic" aria-hidden="true">
          <svg className="curl" viewBox="0 0 60 40"><path d="M4 36C-2 18 14 8 18 18S8 34 12 20 34 2 34 16 22 28 28 12 50 0 52 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <i />
          <img src={photo.src} alt="" loading="lazy" />
        </div>
        <div className="rvwords">
          {r.body ? (
            <blockquote className={open ? 'full' : undefined}>
              {open ? r.body.split(/\n\s*\n/).map((p, n) => <p key={n}>{p}</p>) : <p>{short}</p>}
            </blockquote>
          ) : r.video_url && isFile(r.video_url) ? (
            <video src={r.video_url} controls preload="metadata" />
          ) : r.video_url ? (
            <a className="btn dark" href={r.video_url} target="_blank" rel="noreferrer">Watch the video</a>
          ) : (
            <p>Video coming soon</p>
          )}
          <figcaption>— {writer(r)} <SampleTag show={r.sample} /></figcaption>
          {more && <button type="button" className="rvmore" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : 'Read the full review'}</button>}
        </div>
      </figure>
    </li>
  )
}

// One big review at a time on a sunflower band, with dots and arrows (client: like Outschool).
// The row scrolls sideways, so on a phone a swipe works too.
function Band({ list, title }) {
  const track = useRef(null)
  const [at, setAt] = useState(0)
  const go = (i) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.current.scrollTo({ left: i * track.current.clientWidth, behavior: calm ? 'instant' : 'smooth' })
  }
  const scrolled = (e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
  return (
    <section className="rv" aria-label={title}>
      <svg className="rvdots" viewBox="0 0 120 130" aria-hidden="true">
        <defs><pattern id="rv-dots" width="17" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><ellipse cx="8" cy="8" rx="5.200" ry="4.300" fill="#0b3b31" /></pattern></defs>
        <path d="M0 4C38-6 84 8 104 42S104 118 62 127 12 124 0 122Z" fill="url(#rv-dots)" />
      </svg>
      <svg className="rvblob" viewBox="0 0 120 190" aria-hidden="true">
        <path d="M120 2C76 2 44 30 46 66S20 102 6 136 34 190 60 190H120Z" fill="#4fd1a5" />
        <path d="M120 30C96 28 88 48 98 62S80 92 92 106 120 112 120 112ZM66 84C54 96 60 112 48 124S34 152 46 156 70 140 72 122 84 88 66 84ZM96 138C78 142 76 168 86 190H120V150Z" fill="#0f7a5f" />
      </svg>
      <div {...reveal()}>
        <h2>{title}</h2>
        <ul className="rvtrack" ref={track} onScroll={scrolled}>
          {list.map((r, i) => <Slide key={r.id} r={r} i={i} on={i === at} />)}
        </ul>
        {list.length > 1 && (
          <div className="rvnav">
            <button type="button" className="arrow" aria-label="Previous review" disabled={at === 0} onClick={() => go(at - 1)}>←</button>
            {list.map((r, i) => <button key={r.id} type="button" className="rvdot" aria-label={`Review ${i + 1} of ${list.length}`} aria-current={i === at || undefined} onClick={() => go(i)}><i /></button>)}
            <button type="button" className="arrow" aria-label="Next review" disabled={at === list.length - 1} onClick={() => go(at + 1)}>→</button>
          </div>
        )}
      </div>
    </section>
  )
}

// Keyed by the reviews shown, so when the live list replaces the built-in one it starts again at the first review
export default function Reviews({ list, title }) {
  return list.length > 0 ? <Band key={list.map((r) => r.id).join()} list={list} title={title} /> : null
}
