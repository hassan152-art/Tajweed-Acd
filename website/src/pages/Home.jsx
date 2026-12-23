import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { reveal } from '../components/Art'
import Hero from '../components/Hero'
import Person from '../components/People'
import { Begin, Img, Intro, Saw, TeacherRow, TrialBand } from '../components/Parts'
import Reviews from '../components/Reviews'
import { useData } from '../data'
import { Questions } from './Course'

export const Ayah = () => {
  const { site } = useData()
  if (!site.ayah?.text) return null
  return (
    <section className="ayah" aria-label="A verse from the Quran">
      <figure className="wrap" {...reveal()}>
        <blockquote><p>“{site.ayah.text}”</p></blockquote>
        <figcaption>{site.ayah.ref}</figcaption>
        <p className="ar" lang="ar" dir="rtl">{site.ayah.arabic}</p>
      </figure>
    </section>
  )
}

// What the academy teaches, in the client's own words: one small card for kids, one for adults
const offers = [
  { who: 'For kids', photo: 'asset:boy', color: '#ffc20e', items: [['Basic Qaida', 'quran-for-kids'], ['Quran Recitation', 'quran-for-kids'], ['Tajweed', 'quran-for-kids'], ['Tarbiyah Classes', 'kids-tarbiya']] },
  { who: 'For adults', photo: 'asset:stand', color: '#5bc0eb', items: [['Basic Qaida', 'quran-for-adults'], ['Quran Recitation', 'quran-for-adults'], ['Tajweed', 'quran-for-adults']] },
]
const Offers = () => (
  <section className="band offer">
    <div className="wrap">
      <div className="lead center" {...reveal()}><h2>What we offer</h2></div>
      <div className="offers">
        {offers.map((o, i) => (
          <article key={o.who} {...reveal(i, { '--c': o.color })}>
            <Img value={o.photo} alt={null} />
            <div>
              <h3>{o.who}</h3>
              <ul>{o.items.map(([name, slug]) => <li key={name}><Link to={`/courses/${slug}`}>{name}</Link></li>)}</ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
)

// What parents get after enrolling, with a small made-up preview of the portal
export const PortalPeek = ({ teacher = 'your teacher' }) => (
  <section className="band white">
    <div className="wrap peek">
      <div className="peektext" {...reveal()}>
        <p className="eyebrow">For parents</p>
        <h2>Stay close to every class</h2>
        <p>Every family gets a private parent portal. Open it on your phone, any time.</p>
        <ul className="dots">
          {['Join the live class with one tap', 'A short report from the teacher after each class', 'Books, printables and audio in one place', 'Fees and payments at a glance'].map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p className="row"><Link className="btn" to="/parent?sample">See a sample portal</Link><Link className="btn line" to="/parent-login">Parent login</Link></p>
      </div>
      <div className="peekwrap" {...reveal(1)}>
      <div className="peekcard" aria-label="A sample of the parent portal">
        <p className="peektag">Sample</p>
        <div className="peekkid"><Person kind="girl" tone={1} className="peekface" /><div><strong>Aisha, 8</strong><span>Quran for Kids</span></div></div>
        <div className="peekclass"><div><small>Next class</small><strong>Monday, 5:00 pm</strong><span>with {teacher}</span></div><Link className="peekjoin" to="/parent?sample">Join class</Link></div>
        <p className="peekhead">After the last class</p>
        <div className="peekreport">
          <p><span className="peekpresent">Present</span><span className="peekstars" aria-label="4 of 5 stars">★★★★<i>★</i></span></p>
          <p><b>Lesson:</b> Surah Al-Fatiha, ayat 1 to 4</p>
          <p><b>Homework:</b> Read ayat 1 to 4 three times a day</p>
          <p className="peeknote">“Lovely effort today. Watch the long vowels.”</p>
        </div>
      </div>
      </div>
    </div>
  </section>
)

// How reading the Quran is learned, from the course's own steps (admin: Courses, Quran for Kids, What you will learn)
function QuranPath({ courses }) {
  const kids = courses.find((c) => c.slug === 'quran-for-kids')
  const adults = courses.find((c) => c.slug === 'quran-for-adults')
  if (!kids?.outcomes?.length) return null
  const stages = [...kids.outcomes, { title: 'Reciting with Tajweed', text: 'Learning the rules of Tajweed, so the Quran is recited correctly and beautifully.' }]
  return (
    <section className="band white">
      <div className="wrap qpath">
        <div className="lead" {...reveal()}>
          <p className="eyebrow">Quran classes</p>
          <h2>From the first letter to the Mushaf</h2>
          <p>Children from age 5, and adults who are starting from zero, learn step by step. The teacher checks the level first and starts from the right place, so no one repeats what they already know.</p>
          <p className="links"><Link className="more" to={`/courses/${kids.slug}`}>{kids.title}</Link>{adults && <Link className="more" to={`/courses/${adults.slug}`}>{adults.title}</Link>}</p>
        </div>
        <ol className="pathlist">
          {stages.map((x, i) => <li key={x.title} {...reveal(i)}><h3>{x.title}</h3><p>{x.text}</p></li>)}
        </ol>
      </div>
    </section>
  )
}

// A number that counts up once it comes into view (a plain number when motion is reduced)
function Count({ to }) {
  const box = useRef(null)
  const [n, setN] = useState(to)
  useEffect(() => {
    const el = box.current
    if (!el || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      watch.disconnect()
      const start = performance.now()
      const step = (t) => {
        const p = Math.min(1, (t - start) / 1400)
        setN(Math.round(to * (1 - (1 - p) ** 4)))
        if (p < 1) raf = requestAnimationFrame(step)
      }
      setN(0)
      raf = requestAnimationFrame(step)
    }, { threshold: 0.6 })
    watch.observe(el)
    return () => { watch.disconnect(); cancelAnimationFrame(raf) }
  }, [to])
  return <span ref={box}>{n}</span>
}

// Tarbiyah for Kids in short: its numbers, its six modules and one real session (admin: Courses and Tarbiyah modules)
function TarbiyahPeek({ courses, modules }) {
  const c = courses.find((x) => x.layout === 'modules')
  const list = modules.filter((m) => m.sessions?.length)
  if (!c || !list.length) return null
  const first = list[0].sessions[0]
  const sessions = list.reduce((n, m) => n + m.sessions.length, 0)
  return (
    <section className="band">
      <div className="wrap">
        <div className="tpeek" {...reveal()}>
          <div className="tpeektext">
            <p className="eyebrow">{c.title}</p>
            <h2>{c.tagline}</h2>
            <Intro text={c.summary} />
            {c.stats?.length > 0 && <ul className="tstats">{c.stats.map(([n, w]) => <li key={w}><strong>{/^\d+$/.test(n) ? <Count to={+n} /> : n}</strong><span>{w}</span></li>)}</ul>}
            {first?.takeaway && (
              <figure className="tsession">
                <figcaption>Session {first.n}: {first.title}<small>{first.who}</small></figcaption>
                <p><b>What children take away:</b> {first.takeaway}</p>
              </figure>
            )}
            <p className="row"><Link className="btn dark" to={`/courses/${c.slug}`}>See all {sessions} sessions</Link><Link className="btn line" to={`/free-consultation?course=${c.slug}`}>Free consultation</Link></p>
          </div>
          <ol className="tmods">
            {list.map((m, i) => (
              <li key={m.id} style={{ '--c': m.color }}>
                <Link to={`/courses/${c.slug}#module-${m.id}`}><small>Module {i + 1} · {m.sessions.length} sessions</small><strong><Saw>{m.title}</Saw></strong><span><Saw>{m.sub}</Saw></span></Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

// The questions parents ask most, taken from the course pages so the answers stay the same everywhere
const asked = [
  ['quran-for-kids', 'How does the free trial work?'],
  ['quran-for-kids', 'Are the classes one-on-one?', 'Are the Quran classes one-on-one?'],
  ['kids-tarbiya', 'Is this a group class?', 'Is Tarbiyah for Kids a group class?'],
  ['quran-for-kids', 'Can we choose a male or female teacher?'],
  ['quran-for-adults', 'I can’t read Arabic at all. Can I still join?'],
  ['kids-tarbiya', 'What age is this course for?', 'What age is Tarbiyah for Kids for?'],
  ['quran-for-kids', 'How do I pay the fees?'],
  ['quran-for-kids', 'What do we need for the class?'],
]
const homeQuestions = (courses) => asked.flatMap(([slug, q, as]) => {
  const x = courses.find((c) => c.slug === slug)?.faqs?.find((f) => f.q === q)
  return x ? [{ q: as || x.q, a: x.a }] : []
})

export default function Home() {
  const { site, teachers, reviews, courses, modules } = useData()
  const questions = homeQuestions(courses)
  return (
    <>
      {/* One white background all the way down; each section is a box on it (client, like Outschool) */}
      <Hero />
      <Offers />
      <Ayah />

      <Begin items={site.steps} />
      <QuranPath courses={courses} />
      <TeacherRow list={teachers} />

      <section className="band">
        <div className="wrap">
          <div className="whybox" {...reveal()}>
            <div className="lead center"><h2>Why choose us</h2></div>
            <dl className="whypoints">{site.why.map((x) => <div key={x.title}><dt>{x.title}</dt><dd>{x.text}</dd></div>)}</dl>
          </div>
        </div>
      </section>

      <TarbiyahPeek courses={courses} modules={modules} />

      <Reviews list={reviews} title="Loved by Muslim families" />

      <PortalPeek teacher={teachers.find((t) => t.subjects?.includes('Quran for Kids'))?.name} />

      {site.partners?.length > 0 && (
        <section className="partners" aria-label="Partner schools">
          <p className="eyebrow">Partner schools</p>
          <h2>Schools that work with us</h2>
          <div className="run">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1}>{site.partners.map((p) => <li key={p}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-5h6v5M12 9.500v.01" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>{p}</li>)}</ul>
            ))}
          </div>
        </section>
      )}

      {questions.length > 0 && (
        <Questions items={questions}>
          <p>Something else on your mind? <Link to="/contact">Contact us</Link>, or send us a message on WhatsApp.</p>
        </Questions>
      )}

      <TrialBand />
    </>
  )
}
