import { Link } from 'react-router'
import { reveal } from '../components/Art'
import { Journey } from '../components/Hero'
import { WhatsAppIcon } from '../components/Layout'
import { Begin, Img, PageHead, Points, TeacherRow } from '../components/Parts'
import { useData, useWhatsApp } from '../data'
import Reviews from '../components/Reviews'
import { Ayah } from './Home'

const promises = [
  ['One-on-one Quran classes', 'Every Quran class is just the teacher and your child, on a video call.'],
  ['Male and female teachers', 'Women, girls and boys up to 8 learn with a female teacher; men and boys above 8 with a male teacher.'],
  ['A free trial first', 'Meet the teacher and see a real class before you pay.'],
]

export const About = () => {
  const { site, teachers, reviews } = useData()
  const wa = useWhatsApp()
  return (
    <>
      <PageHead
        label="About us"
        title="About the academy"
        photo="asset:madinah"
        text="We teach children and adults to read the Quran, and we help children live by it through Tarbiyah. Classes are live and online, one-on-one for Quran and in a group for Tarbiyah, so families can join from home."
      >
        <div className="row heads">
          <Link className="btn dark" to="/free-trial">Book a free trial</Link>
          <a className="btn line wa-btn" href={wa('Assalam o Alaikum, I would like to know more about the academy.')} target="_blank" rel="noreferrer"><WhatsAppIcon />Chat on WhatsApp</a>
        </div>
      </PageHead>

      <section className="band white">
        <div className="wrap story">
          <div className="collage" {...reveal()}>
            <span className="c1"><Img value="asset:dua" alt={null} /></span>
            <span className="c2"><Img value="asset:circle" alt={null} /></span>
            <p className="seal"><b>1:1</b>Quran classes</p>
          </div>
          <div {...reveal(1)}>
            <p className="eyebrow">Who we are</p>
            <h2>Quran and character, taught together</h2>
            <p>Reading the Quran is where we start, but it is not where we stop. Once a month, the reading class becomes a Tarbiyah session, where children learn what the words mean for their own lives: through stories of the prophets and the Rashideen, and through small lessons they can practise at home.</p>
            <p>Adults are welcome too. Many parents begin learning to read alongside their children.</p>
            <ul className="promises">
              {promises.map(([title, text]) => <li key={title}><span><b>{title}</b>{text}</span></li>)}
            </ul>
          </div>
        </div>
      </section>

      {site.cycle?.length > 0 && (
        <section className="band">
          <div className="wrap">
            <div className="whybox" {...reveal()}>
              <div className="lead center"><p className="eyebrow">Our approach</p><h2>From a trust to a life of giving</h2><p>Six steps we take with every child, one after the other.</p></div>
              <Journey words={site.cycle} />
            </div>
          </div>
        </section>
      )}

      <Ayah />

      <section className="band">
        <div className="wrap">
          <div className="lead" {...reveal()}><p className="eyebrow">Our promise</p><h2>Why choose us</h2></div>
          <div className={site.why.length === 4 ? 'why solo four' : 'why solo'}><Points items={site.why} /></div>
        </div>
      </section>

      <TeacherRow list={teachers} />
      <Reviews list={reviews} title="Loved by Muslim families" />
      <Begin items={site.steps} />
    </>
  )
}

// The academy's rules in short, as numbered points (admin: Website texts, Class policies)
export const Policies = () => {
  const { site } = useData()
  const wa = useWhatsApp()
  return (
    <>
      <PageHead label="Good to know" title="Class policies" text={site.policiesIntro} />
      <section className="band white">
        <div className="wrap">
          <ol className="policies">{(site.policies ?? []).map((x) => <li key={x.title}><h2>{x.title}</h2><p>{x.text}</p></li>)}</ol>
          <p className="polend">Questions about any of these? <a href={wa('Assalam o Alaikum, I have a question about the class policies.')} target="_blank" rel="noreferrer">Message us on WhatsApp</a>.{site.policiesUpdated && <small>Last updated: {site.policiesUpdated}</small>}</p>
        </div>
      </section>
    </>
  )
}

export const NotFound = () => {
  const { courses } = useData()
  return (
    <section className="formpage">
      <div className="wrap lost">
        <span><Img value="asset:father" alt={null} /></span>
        <div>
          <h1>We can’t find that page</h1>
          <p>The link may be old or mistyped. Here is where most people want to go:</p>
          <ul>{courses.map((c) => <li key={c.slug}><Link to={`/courses/${c.slug}`}>{c.title}</Link></li>)}<li><Link to="/pricing">Pricing</Link></li><li><Link to="/contact">Contact us</Link></li></ul>
          <p><Link className="btn dark" to="/">Go to the homepage</Link></p>
        </div>
      </div>
    </section>
  )
}
