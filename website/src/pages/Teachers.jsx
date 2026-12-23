import { Link, useParams } from 'react-router'
import { reveal } from '../components/Art'
import { Avatar, Begin, CourseCards, PageHead, SampleTag, TeacherCards, TrialBand } from '../components/Parts'
import Reviews from '../components/Reviews'
import { teacherHasTrial, useData } from '../data'
import { NotFound } from './Simple'

export function Teachers() {
  const { teachers, site } = useData()
  const one = teachers.length === 1
  const male = teachers.some((t) => t.gender === 'male')
  return (
    <>
      <PageHead
        title={one ? 'Meet your teacher' : 'Meet our teachers'}
        text={male
          ? 'Female teachers for sisters and children. In Quran classes, boys above 8 and brothers can learn with a male teacher. Pick a teacher and book a free trial class with them.'
          : `Sisters and children learn with a female teacher.${one ? ` Meet ${teachers[0].name}, then book a free trial class.` : ' Quran classes start with a free trial.'}`}
        photo="asset:teacher"
      />
      <section className="band"><div className="wrap"><TeacherCards list={teachers} /></div></section>
      <Begin items={site.steps} />
    </>
  )
}

// "BS Economics (in progress), University of Karachi, since January 2024": what was studied in bold, where and when under it
const Study = ({ title, items, i }) => items?.length > 0 && (
  <div className="study" {...reveal(i)}>
    <h3>{title}</h3>
    <ul>{items.map((x) => { const [what, ...where] = x.split(', '); return <li key={x}><strong>{what}</strong>{where.length > 0 && <span>{where.join(', ').replace(/^./, (c) => c.toUpperCase())}</span>}</li> })}</ul>
  </div>
)

export function Teacher() {
  const { slug } = useParams()
  const { teachers, reviews, courses } = useData()
  const t = teachers.find((x) => x.slug === slug)
  if (!t) return <NotFound />
  const said = reviews.filter((r) => r.teacher_id === t.id)
  const facts = [
    t.experience_years && [`${t.experience_years}+ years`, 'teaching'],
    t.joined_year && [String(t.joined_year), 'joined the academy'],
    t.languages?.length > 0 && [String(t.languages.length), t.languages.length === 1 ? 'language' : 'languages'],
    said.length > 0 && [String(said.length), said.length === 1 ? 'review' : 'reviews'],
    t.subjects?.length > 0 && [String(t.subjects.length), t.subjects.length === 1 ? 'course' : 'courses'],
  ].filter((f) => f && f[0])
  const studied = [t.islamic, t.education, t.experience].some((x) => x?.length > 0)
  const trial = teacherHasTrial(t, courses)
  const hers = courses.filter((c) => t.subjects?.includes(c.title))
  const first = t.name.replace(/^(Ms\.?|Mr\.?|Ustadha?|Sister|Brother)\s+/i, '')

  return (
    <>
      <section className="profile">
        <div className="wrap">
          <div className="who" {...reveal()}>
            <Avatar teacher={t} />
            <div>
              <SampleTag show={t.sample}>Sample profile</SampleTag>
              <h1>{t.name}</h1>
              <p className="role">{[t.title, t.teaches].filter(Boolean).join(' · ')}</p>
              {t.intro && <p className="intro">{t.intro}</p>}
              <div className="row">
                {trial
                  ? <Link className="btn" to={`/free-trial?teacher=${t.slug}`}>Book a free trial with {first}</Link>
                  : <Link className="btn" to="/free-consultation">Book a free consultation</Link>}
                <Link className="btn line" to="/teachers">All teachers</Link>
              </div>
            </div>
          </div>
          {/* one number alone ("1 course") looks empty, so the row waits for a second one */}
          {facts.length > 1 && <ul className="tfacts">{facts.map(([v, l], i) => <li key={l} {...reveal(i)}><strong>{v}</strong>{l}</li>)}</ul>}
        </div>
      </section>

      <section className="band white">
        <div className="wrap about">
          <div {...reveal()}>
            <h2>About {first}</h2>
            {t.bio ? <p>{t.bio}</p> : <p>{first}’s full introduction is coming soon.</p>}
          </div>
          <dl {...reveal(1)}>
            {t.languages?.length > 0 && <div><dt>Speaks</dt><dd>{t.languages.join(', ')}</dd></div>}
            {t.teaches && <div><dt>Teaches</dt><dd>{t.teaches}</dd></div>}
            {t.subjects?.length > 0 && <div><dt>Courses</dt><dd>{t.subjects.join(', ')}</dd></div>}
          </dl>
        </div>
      </section>

      {studied && (
        <section className="band">
          <div className="wrap">
            <div className="lead" {...reveal()}><h2>{t.islamic?.length > 0 || t.education?.length > 0 ? 'Education and experience' : 'Experience'}</h2></div>
            <div className="studies">
              <Study title="Islamic education" items={t.islamic} i={0} />
              <Study title="Academic education" items={t.education} i={1} />
              <Study title="Teaching experience" items={t.experience} i={2} />
            </div>
          </div>
        </section>
      )}

      <Reviews list={said} title="What students and parents say" />

      {hers.length > 0 && (
        <section className="band">
          <div className="wrap">
            <div className="lead" {...reveal()}><h2>Courses with {first}</h2></div>
            <CourseCards list={hers} />
          </div>
        </section>
      )}

      {trial ? <TrialBand title={`Try a class with ${t.name}`} /> : <TrialBand trial={false} />}
    </>
  )
}
