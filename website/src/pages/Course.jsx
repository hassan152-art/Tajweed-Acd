import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { reveal } from '../components/Art'
import Notify from '../components/Notify'
import { Begin, CourseCards, Img, Outcomes, PageHead, PayWays, Points, SampleTag, Saw, Side, TeacherSection, TrialBand } from '../components/Parts'
import Reviews from '../components/Reviews'
import { agesLine, guide, hasTrial, isGroup, lengthsFor, useCurrency, useData } from '../data'
import { WEEKS } from './Pricing'
import { NotFound } from './Simple'

// The next Tarbiyah course, announced with a "Notify me" button (switched on and off in the admin: Website texts, Notify me)
const NamesSoon = ({ site }) => (site.notify?.names ? <Notify label="Coming soon" title={site.notify.namesTitle} text={site.notify.namesText} course={site.notify.namesTitle} /> : null)

// The courses side by side, from what the admin has filled in
function Compare({ courses }) {
  const { site, plans, teachers } = useData()
  const { money } = useCurrency()
  const p = site.pricing
  const rows = [
    ['For', (c) => agesLine(c.pill)],
    ['Class', (c) => (isGroup(c) ? 'Live group class' : 'One-on-one, live')],
    ['Length', (c) => `${lengthsFor(c, p.lengths).join(', ').replace(/, (\d+)$/, ' or $1')} minutes`],
    ['Teacher', (c) => teachers.filter((t) => t.subjects?.includes(c.title)).map((t) => t.name).join(', ')],
    ['Start with', (c) => (hasTrial(c) ? 'Free trial class' : 'Free consultation')],
    ['Price', (c) => { const x = plans.find((y) => y.name === c.title); return x && (x.rate > 0 ? `${money(x.rate)} per ${x.unit}` : 'By the module or full course, to be announced') }],
  ].filter(([, get]) => courses.some(get))
  return (
    <section className="band">
      <div className="wrap">
        <div className="lead" {...reveal()}><h2>Compare the courses</h2><SampleTag show={site.sample}>{guide}</SampleTag></div>
        <div className="compare" {...reveal()}>
          <table style={{ '--n': courses.length }}>
            <thead><tr><td />{courses.map((c) => <th key={c.slug} scope="col" style={{ '--c': c.color }}><Link to={`/courses/${c.slug}`}>{c.title}</Link></th>)}</tr></thead>
            <tbody>{rows.map(([name, get]) => <tr key={name}><th scope="row">{name}</th>{courses.map((c) => <td key={c.slug}>{get(c) || 'Ask us'}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export function Courses() {
  const { courses, site } = useData()
  const groups = ['All', ...new Set(courses.map((c) => c.category))]
  const [show, setShow] = useState('All')
  const list = show === 'All' ? courses : courses.filter((c) => c.category === show)
  return (
    <>
      <PageHead title="Our online courses" text="Live online classes: Quran one-on-one for children and adults, and Tarbiyah in a group for children." photo="asset:circle" />
      <section className="band white">
        <div className="wrap">
          <div className="tabs" role="group" aria-label="Show courses">
            {groups.map((g) => <button key={g} type="button" aria-pressed={show === g} onClick={() => setShow(g)}>{g}</button>)}
          </div>
          <CourseCards key={show} list={list} />
        </div>
      </section>
      {courses.length > 1 && <Compare courses={courses} />}
      <NamesSoon site={site} />
      <TrialBand trial={false} title="Not sure which course?" text="Book a free consultation, and we will help you choose." />
    </>
  )
}

// Only the very first session starts open, so the page stays short (most of all on phones)
const Session = ({ s, i, open }) => (
  <details open={open} {...reveal(i)}>
    <summary>
      <span className="n">{s.n}</span>
      <span className="t"><strong>{s.title}</strong><span><Saw>{s.who}</Saw></span></span>
      <span className="tag">{s.topic}</span>
    </summary>
    <div className="in">
      <p><b>We’ll explore:</b> {s.explore}.</p>
      <div className="two">
        <div className="takeaway"><h3>Big takeaway</h3><p>{s.takeaway}</p></div>
        <div className="activity"><h3>Fun activity</h3><p><strong>{s.activity}</strong>{s.how}</p></div>
      </div>
      <p className="ref">{s.refs}</p>
    </div>
  </details>
)

function Modules() {
  const { modules } = useData()
  return (
    <>
      <nav className="jump" aria-label="Modules">
        <div>{modules.map((m) => <Link key={m.id} to={`#module-${m.id}`} style={{ '--c': m.color }}><Saw>{m.title}</Saw></Link>)}</div>
      </nav>
      {modules.filter((m) => m.sessions.length).map((m, k) => (
        <section key={m.id} id={`module-${m.id}`} className="module" style={{ '--c': m.color }}>
          <div className="wrap">
            <div className="side" {...reveal()}>
              <Img value={m.photo} />
              <h2><Saw>{m.title}</Saw></h2>
              <p><Saw>{m.sub}</Saw><br />Module {k + 1}, sessions {m.sessions[0].n} to {m.sessions.at(-1).n}</p>
            </div>
            <div>{m.sessions.map((s, i) => <Session key={s.id} s={s} i={i} open={k === 0 && i === 0} />)}</div>
          </div>
        </section>
      ))}
    </>
  )
}

function Names() {
  const { names } = useData()
  return (
    <section className="band">
      <div className="wrap">
        <div className="lead" {...reveal()}><h2>The {names.length} names</h2></div>
        <ul className="names">
          {names.map((n, i) => (
            <li key={n.id} {...reveal(i % 6)}>
              <span className="ar" lang="ar" dir="rtl">{n.arabic}</span>
              <strong>{n.name}</strong>
              <span>{n.meaning}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const tidy = (text = '') => text.split('\n').map((x) => x.trim()).filter(Boolean)

// Levels in the course, one shown at a time (like a curriculum with tabs)
function Levels({ levels }) {
  const { site } = useData()
  const [at, setAt] = useState(0)
  const level = levels[at] ?? levels[0]
  const [intro, ...points] = tidy(level.text)
  return (
    <section className="band white">
      <div className="wrap">
        <div className="lead" {...reveal()}>
          <p className="eyebrow">Course plan</p>
          <h2>Levels in this course</h2>
          <p>The teacher checks the student’s level first, then starts from the right place.</p>
          <SampleTag show={site.sample}>An outline: the teacher fits it to each student</SampleTag>
        </div>
        <div className="levels" {...reveal()}>
          <div className="chips" role="group" aria-label="Choose a level">
            {levels.map((l, k) => (
              <button key={l.name} type="button" aria-pressed={k === at} onClick={() => setAt(k)}>
                <b>{String(k + 1).padStart(2, '0')}</b>{l.name}{l.weeks && <small>{l.weeks}</small>}
              </button>
            ))}
          </div>
          <div className="level" key={at} aria-live="polite">
            <h3>{level.name}{level.weeks && <small> · {level.weeks}</small>}</h3>
            {intro && <p>{intro}</p>}
            {points.length > 0 && <ul className="dots">{points.map((x) => <li key={x}>{x}</li>)}</ul>}
          </div>
        </div>
      </div>
    </section>
  )
}

// Prices for this course at each class length, two classes a week
function Prices({ course, plan }) {
  const { site } = useData()
  const p = site.pricing
  const { money } = useCurrency()
  const lengths = lengthsFor(course, p.lengths)
  return (
    <section className="band">
      <div className="wrap">
        <div className="lead" {...reveal()}>
          <p className="eyebrow">Pricing</p>
          <h2>Prices for {course.title}</h2>
          <p>{plan.rate > 0 ? 'One hourly rate; a shorter class costs less. Work out any other plan in the price calculator.' : 'Pay for one module at a time, or for the full course.'}</p>
          <SampleTag show={site.sample && plan.rate > 0}>{guide}</SampleTag>
        </div>
        <article className="cprice" {...reveal(0, { '--c': course.color })}>
          {plan.rate > 0 ? <div className="cpmain">
            <p className="plabel">Hourly rate</p>
            <div className="rateprice"><strong>{money(plan.rate)}</strong><span>per {plan.unit}<br />{isGroup(course) ? 'live group class' : 'one teacher, one student'}</span></div>
            <ul className="cplens">
              {lengths.map((len) => {
                const each = (plan.rate * len) / 60
                return <li key={len}><span>{len}-minute class</span><b>{money(each)}</b><small>per class · about {money(each * 2 * WEEKS, true)} a month with 2 classes a week</small></li>
              })}
            </ul>
          </div> : <div className="cpmain"><p className="plabel">Course fee</p><PayWays plan={plan} /></div>}
          <div className="cpside">
            <p className="plabel">Every class includes</p>
            <ul className="dots">{plan.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <div className="row">
              {hasTrial(course)
                ? <Link className="btn dark" to={`/free-trial?course=${course.slug}`}>Book a free trial</Link>
                : <Link className="btn dark" to={`/free-consultation?course=${course.slug}`}>Free consultation</Link>}
              {plan.rate > 0 ? <Link className="more" to="/pricing">Open the price calculator</Link> : <Link className="more" to="/pricing#how-to-pay">How to pay</Link>}
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

export function Questions({ items, label = 'Common questions', title = 'Questions parents ask', children }) {
  return (
    <section className="band white">
      <div className="wrap faq">
        <div className="lead" {...reveal()}><p className="eyebrow">{label}</p><h2>{title}</h2>{children}</div>
        <div>
          {items.map((x, k) => (
            <details key={x.q} open={k === 0} {...reveal(k % 4)}>
              <summary>{x.q}</summary>
              <p>{x.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Course() {
  const { slug } = useParams()
  const { courses, teachers, plans, reviews, site } = useData()
  const c = courses.find((x) => x.slug === slug)
  if (!c) return <NotFound />
  const plan = plans.find((p) => p.name === c.title)
  const team = teachers.filter((t) => t.subjects.includes(c.title))
  const theirs = reviews.filter((r) => r.course === c.title)
  const voices = (theirs.length || !hasTrial(c) ? theirs : reviews).slice(0, 3) // Tarbiyah shows only its own reviews
  const others = courses.filter((x) => x.id !== c.id).slice(0, 3)
  const ask = `Assalam o Alaikum, I would like to know more about ${c.title}.`
  const trial = hasTrial(c)
  const facts = trial ? [...c.facts, 'Free trial class, no payment'] : c.facts
  // Tarbiyah has its own steps: a free consultation instead of the trial, and group classes
  const consult = site.freebies.find((f) => /consult/i.test(f.title))
  const steps = trial ? site.steps : [
    ...(consult ? [consult] : []),
    { title: 'Registration', text: 'Register your child for the course, and we will share the class times.' },
    { title: 'Live group classes', text: 'Children learn together with the teacher, in 60-minute sessions.' },
    { title: 'Progress tracking', text: 'After every class, the teacher’s report appears in your parent portal.' },
  ]

  return (
    <>
      <PageHead label={[c.category, c.pill, 'Online'].filter(Boolean).join(' · ')} title={c.title} photo={c.photo} frame={c.color} text={c.summary} facts={c.stats}>
        <ul className="dots">{facts.map((x) => <li key={x}>{x}</li>)}</ul>
        {(isGroup(c) || c.times) && (
          <div className="times">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v5l3.500 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <p><span>Class times</span><strong>{c.times || 'To be announced'}</strong></p>
          </div>
        )}
        <div className="row heads">
          {trial
            ? <Link className="btn" to={`/free-trial?course=${c.slug}`}>Book a free trial</Link>
            : <Link className="btn" to={`/free-consultation?course=${c.slug}`}>Book a free consultation</Link>}
        </div>
      </PageHead>

      {team.length > 0 && <TeacherSection list={team} title={team.length === 1 ? 'Your teacher' : 'Your teachers'} trial={trial} />}

      {c.layout === 'names' ? (
        <section className="band white">
          <div className="wrap why">
            <Side title="In every session your child learns" photo="asset:laptop" />
            <ul className="learn">{c.outcomes.map((x, i) => <li key={x.title} {...reveal(i)}>{x.title}</li>)}</ul>
          </div>
        </section>
      ) : (
        c.outcomes.length > 0 && <Outcomes title={c.layout === 'modules' ? 'What your child takes away' : 'What you will learn'} items={c.outcomes} color={c.color} />
      )}

      {c.levels?.length > 0 && <Levels levels={c.levels} />}
      {c.layout === 'modules' && <Modules />}
      {c.layout === 'names' && <Names />}

      {c.why?.length > 0 && (
        <section className="band white">
          <div className="wrap">
            <div className="lead" {...reveal()}><p className="eyebrow">Why this course</p><h2>Why families choose {c.title}</h2></div>
            <div className="why solo"><Points items={c.why} /></div>
          </div>
        </section>
      )}

      <Begin items={steps} trial={trial} />

      {plan && <Prices course={c} plan={plan} />}

      {c.layout === 'modules' && site.notify?.batch && <Notify label="Limited seats" title={site.notify.batchTitle} text={site.notify.batchText} course={`${c.title}: next batch`} />}
      {c.layout === 'modules' && <NamesSoon site={site} />}

      <Reviews list={voices} title="What families say" />

      {c.faqs?.length > 0 && <Questions items={c.faqs} />}

      {others.length > 0 && (
        <section className="band">
          <div className="wrap">
            <div className="lead" {...reveal()}><p className="eyebrow">Explore more</p><h2>Other courses</h2></div>
            <CourseCards list={others} />
          </div>
        </section>
      )}

      <TrialBand ask={ask} trial={trial} />
    </>
  )
}
