import { Link } from 'react-router'
import { agesLine, pic, teacherHasTrial, useCurrency, useData, useWhatsApp } from '../data'
import { reveal } from './Art'
import { SmallIcon } from './Hero'
import { WhatsAppIcon } from './Layout'
import Person, { teacherKind } from './People'

const Img = ({ value, alt = '', ...rest }) => {
  const p = pic(value, alt)
  return p ? <img src={p.src} alt={alt === null ? '' : p.alt} loading="lazy" {...rest} /> : null
}
export { Img }

// ﷺ is drawn with the Arabic font, because the English fonts have no proper sign for it
export const Saw = ({ children = '' }) => String(children).split('ﷺ').flatMap((x, i) => i ? [<span key={i} className="saw" lang="ar">ﷺ</span>, x] : [x])

// A text with more than one line: when the first line is a question it stands in bold (the Tarbiyah introduction)
export const Intro = ({ text = '' }) => {
  const lines = text.split('\n').map((x) => x.trim()).filter(Boolean)
  return lines.map((x, i) => <p key={i}>{i === 0 && lines.length > 1 && /\?$/.test(x) ? <strong className="askline">{x}</strong> : x}</p>)
}

// The ways to pay for a course without an hourly rate: by the module, in instalments, or once. No price yet: "to be announced".
export const PayWays = ({ plan }) => {
  const { money } = useCurrency()
  const list = (plan.options ?? []).filter(([name]) => name)
  const priced = list.some(([, usd]) => Number(usd) > 0)
  return (
    <div className="payways">
      <strong>{priced ? 'Choose how to pay' : 'Fee to be announced'}</strong>
      {list.length > 0 && <>{!priced && <p>You will be able to pay for:</p>}<ul>{list.map(([name, usd]) => <li key={name}><span>{name}</span>{priced && <b>{Number(usd) > 0 ? money(Number(usd)) : 'Ask us'}</b>}</li>)}</ul></>}
    </div>
  )
}

const arrow = 'M5 12h14M13 6l6 6-6 6'

// A white card: photo with its labels, title, one line about it, its facts, and a link
export const CourseCards = ({ list }) => (
  <div className="courses">
    {list.map((c, i) => (
      <Link key={c.slug} to={`/courses/${c.slug}`} className="course" {...reveal(i % 3, { '--c': c.color })}>
        <div className="pic">
          <span><Img value={c.photo} alt={null} /></span>
          <ul className="pills"><li>{c.category}</li>{c.pill && !c.facts.includes(agesLine(c.pill)) && <li>{agesLine(c.pill)}</li>}</ul>
        </div>
        <div className="txt">
          <h3>{c.title}</h3>
          <p>{c.tagline}</p>
          {c.facts.length > 0 && (
            <ul className="dots">
              {c.facts.map((f) => <li key={f}>{f}</li>)}
            </ul>
          )}
          <span className="more">View course<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d={arrow} fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg></i></span>
        </div>
      </Link>
    ))}
  </div>
)

export const TrialBand = ({
  trial = true,
  title = trial ? 'Try one class free' : 'Start with a free consultation',
  text = trial ? 'Start with a free trial class or a free consultation. No payment, no commitment.' : 'Tell us about your child, and we will help you get started. No payment, no commitment.',
  ask = 'Assalam o Alaikum, I would like to book a free trial class.',
}) => {
  const wa = useWhatsApp()
  const photo = pic('asset:laptop')
  return (
    <section className="trial">
      <div className="wrap">
        <div className="cta" {...reveal()}>
          <div className="txt">
            <p className="eyebrow light">Start today</p>
            <h2>{title}</h2>
            <p>{text}</p>
            <div className="row">
              {trial && <Link className="btn" to="/free-trial">Book a free trial</Link>}
              <Link className={trial ? 'btn line' : 'btn'} to="/free-consultation">{trial ? 'Free consultation' : 'Book a free consultation'}</Link>
              <a className="btn line wa-btn" href={wa(ask)} target="_blank" rel="noreferrer"><WhatsAppIcon />WhatsApp</a>
            </div>
          </div>
          {photo && (
            <div className="pic">
              <img src={photo.src} alt="" loading="lazy" />
              {trial && <span className="badge"><b>1st</b>class free</span>}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

// A heading with a photo under it, beside a list
export const Side = ({ title, photo, label, children }) => (
  <div className="sidepic" {...reveal()}>{label && <p className="eyebrow">{label}</p>}<h2>{title}</h2>{children}<span><Img value={photo} /></span></div>
)

// The big heading of an inner page comes in word by word (motion.css); a screen reader still reads it as one line
const words = (t) => typeof t !== 'string' ? t : t.split(/(\s+)/).map((w, i) => (/^\s+$/.test(w) ? w : <span key={i} className="wd" style={{ '--w': i / 2 }}><span>{w}</span></span>))

export const PageHead = ({ label, title, text, facts, photo, frame, children }) => {
  const p = pic(photo)
  return (
    <section className="pagehead">
      <div className={p ? 'wrap' : 'wrap solo'}>
        <div>
          {label && <p className="eyebrow light">{label}</p>}
          <h1 aria-label={typeof title === 'string' ? title : undefined}>{words(title)}</h1>
          {text && <Intro text={text} />}
          {facts?.length > 0 && <ul>{facts.map(([value, label]) => <li key={label}><strong>{value}</strong>{label}</li>)}</ul>}
          {children}
        </div>
        {p && (
          <div className="headpic" style={{ '--c': frame || '#4fd1a5' }} aria-hidden={!p.alt}>
            <img src={p.src} alt={p.alt || ''} />
            {[1, 3].map((n) => <span key={n} className="sticker" style={{ '--i': n }} aria-hidden="true"><SmallIcon i={n} /></span>)}
            <svg className="trail" viewBox="0 0 100 60" aria-hidden="true"><path d="M6 52C14 24 40 8 70 10" fill="none" stroke="#e3b13a" strokeWidth="1.6" strokeDasharray="3 3.500" strokeLinecap="round" /></svg>
          </div>
        )}
      </div>
    </section>
  )
}

export const Points = ({ items }) => (
  <dl>{items.map((x, i) => <div key={x.title} {...reveal(i)}><dt><b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>{x.title}</dt><dd>{x.text}</dd></div>)}</dl>
)

// Numbered outcome cards ("What your child will learn")
export const Outcomes = ({ title, items, color }) => (
  <section className="band white">
    <div className="wrap">
      <div className="lead" {...reveal()}><h2>{title}</h2></div>
      <ol className="outcomes" style={{ '--c': color }}>
        {items.map((o, i) => (
          <li key={o.title} {...reveal(i % 3)}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            <h3>{o.title}</h3>
            {o.text && <p>{o.text}</p>}
          </li>
        ))}
      </ol>
    </div>
  </section>
)

// The teacher's photo if the academy added one, otherwise a faceless picture
export const Avatar = ({ teacher, tone = teacher.id ?? 0, className = 'avatar' }) => {
  const p = pic(teacher.photo, teacher.name)
  return p
    ? <img className={className} src={p.src} alt="" loading="lazy" />
    : <span className={`${className} drawn`}><Person kind={teacherKind(teacher.gender)} tone={tone} /></span>
}

export const SampleTag = ({ show, children = 'Sample' }) => show ? <span className="sampletag">{children}</span> : null

const Glyph = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
const glyphs = {
  teaches: 'M16 19v-1.500a3.500 3.500 0 0 0-3.500-3.500h-5A3.500 3.500 0 0 0 4 17.500V19M10 10.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM20 19v-1.500a3.500 3.500 0 0 0-2.500-3.300M15.500 3.600a3.500 3.500 0 0 1 0 6.800',
  speaks: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.600 9h16.800M3.600 15h16.800M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  arrow: 'M5 12h14M13 6l6 6-6 6',
}

// A teacher card: picture over a coloured band, name, a short line, the courses, three facts, two buttons
const bands = ['#ffc20e', '#4fd1a5', '#5bc0eb', '#b794f6']
export const TeacherCards = ({ list, trial = true }) => {
  const { courses } = useData()
  return (
  <div className="teachers">
    {list.map((t, i) => (
      <article key={t.slug} className="tcard" {...reveal(i % 3, { '--band': bands[(t.id ?? i) % bands.length] })}>
        <div className="tband"><SampleTag show={t.sample}>Sample profile</SampleTag></div>
        <Link className="tpic" to={`/teachers/${t.slug}`} tabIndex={-1} aria-hidden="true"><Avatar teacher={t} tone={t.id ?? i} className="tface" /></Link>
        <h3><Link to={`/teachers/${t.slug}`}>{t.name}</Link></h3>
        <p className="role">{t.title}</p>
        {t.teaches && <p className="tteach"><Glyph d={glyphs.teaches} />Teaches {t.teaches.charAt(0).toLowerCase() + t.teaches.slice(1)}</p>}
        {t.intro && <p className="tintro">{t.intro}</p>}
        {t.subjects?.length > 0 && <ul className="tsubjects" aria-label="Courses">{t.subjects.map((s) => <li key={s}>{s}</li>)}</ul>}
        {(t.experience_years || t.languages?.length > 0 || t.islamic?.length > 0 || t.education?.length > 0) && (
          <dl className="tstudy">
            {t.experience_years && <div><dt>Teaching</dt><dd>{t.experience_years}+ years</dd></div>}
            {t.islamic?.length > 0 && <div><dt>Islamic education</dt><dd>{t.islamic[0].split(', ')[0]}</dd></div>}
            {t.education?.length > 0 && <div><dt>Academic education</dt><dd>{t.education[0].split(', ')[0]}</dd></div>}
            {t.languages?.length > 0 && <div><dt>Speaks</dt><dd>{t.languages.join(', ')}</dd></div>}
          </dl>
        )}
        <div className="row">
          {trial && teacherHasTrial(t, courses) && <Link className="btn dark" to={`/free-trial?teacher=${t.slug}`}>Book a free trial</Link>}
          <Link className="btn line" to={`/teachers/${t.slug}`}>View profile</Link>
        </div>
      </article>
    ))}
  </div>
  )
}

// The teachers of one course: a wide, short card each, so the course itself stays in view
export function TeacherSection({ list, title, trial = true }) {
  const { courses } = useData()
  return (
    <section className="band">
      <div className="wrap">
        <div className="lead" {...reveal()}><h2>{title}</h2></div>
        <div className="tspots">
          {list.map((t, i) => (
            <article key={t.slug} className="tspot" {...reveal(i, { '--band': bands[(t.id ?? i) % bands.length] })}>
              <Avatar teacher={t} tone={t.id ?? i} className="tface" />
              <div>
                <SampleTag show={t.sample}>Sample profile</SampleTag>
                <h3>{t.name}</h3>
                <p className="role">{[t.title, t.teaches && `teaches ${t.teaches.charAt(0).toLowerCase() + t.teaches.slice(1)}`].filter(Boolean).join(', ')}</p>
                {t.intro && <p>{t.intro}</p>}
              </div>
              <div className="row">
                {trial && teacherHasTrial(t, courses) && <Link className="btn dark" to={`/free-trial?teacher=${t.slug}`}>Book a free trial</Link>}
                <Link className="btn line" to={`/teachers/${t.slug}`}>View profile</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

// A slim row of teachers: name and what they teach, the rest is on their own page
export const TeacherRow = ({ list }) => list.length > 0 && (
  <section className="band">
    <div className="wrap">
      <div className="teacherrow" {...reveal()}>
        <div><h2>{list.length === 1 ? 'Meet your teacher' : 'Meet our teachers'}</h2>{list.length > 1 && <Link className="all" to="/teachers">All teachers →</Link>}</div>
        <ul>
          {list.slice(0, 3).map((t) => (
            <li key={t.slug}><Link to={`/teachers/${t.slug}`}><Avatar teacher={t} className="face" /><span><strong>{t.name}</strong><small>{t.title}</small></span></Link></li>
          ))}
        </ul>
      </div>
    </div>
  </section>
)

export const Steps = ({ items }) => (
  <ol className="steplist" style={{ '--n': items.length }}>
    {items.map((s, i) => <li key={s.title} {...reveal(i)}><h3>{s.title}</h3><p>{s.text}{/^registration$/i.test(s.title.trim()) && <> <Link className="paylink" to="/pricing#how-to-pay">See how to pay →</Link></>}</p></li>)}
  </ol>
)

// The steps to start, on an emerald box (every page that shows them uses this one)
export const Begin = ({ items, label = 'Getting started', title = 'How to begin', trial = true }) => (
  <section className="band steps home-steps">
    <div className="wrap">
      <div className="panel" {...reveal()}>
        <div className="lead"><p className="eyebrow">{label}</p><h2>{title}</h2></div>
        <Steps items={items} />
        <p className="after row">
          {trial && <Link className="btn" to="/free-trial">Book a free trial</Link>}
          <Link className={trial ? 'btn line' : 'btn'} to="/free-consultation">{trial ? 'Free consultation' : 'Book a free consultation'}</Link>
        </p>
      </div>
    </div>
  </section>
)
