import { useState } from 'react'
import { Link } from 'react-router'
import { Begin, Img, PageHead, PayWays, SampleTag, TrialBand } from '../components/Parts'
import { agesLine, guide, hasTrial, isGroup, lengthsFor, useCurrency, useData } from '../data'

// The pricing page stays still (client, 20 Dec 2026): nothing on it moves by itself, so it uses no scroll reveals.

// A plan is for the course with the same name
const courseOf = (plan, courses) => courses.find((c) => c.title === plan.name)
const trialFor = (plan, courses) => hasTrial(courseOf(plan, courses))

export const WEEKS = 52 / 12 // weeks in an average month

// Prices are kept in US dollars; the visitor picks the currency to see them in, and every page remembers it
function CurrencyPick({ id }) {
  const { list, code, pick } = useCurrency()
  if (list.length < 2) return null
  const name = (c) => { try { return new Intl.DisplayNames(['en'], { type: 'currency' }).of(c) } catch { return c } }
  return (
    <label className="currency" htmlFor={id}>Show prices in
      <select id={id} value={code} onChange={(e) => pick(e.target.value)}>{list.map(([c]) => <option key={c} value={c}>{c}: {name(c)}</option>)}</select>
    </label>
  )
}
const Converted = () => (useCurrency().code === 'USD' ? null : <p className="pnote">Converted from US dollars at an approximate rate. We confirm the exact amount before you pay.</p>)

// One card for each course: its picture, its rate, what it includes and the next step
function Rate({ plan, courses, onWorkOut }) {
  const { money } = useCurrency()
  const c = courseOf(plan, courses)
  const trial = trialFor(plan, courses)
  const pill = agesLine(c?.pill)
  return (
    <article className={plan.highlight ? 'rate best' : 'rate'} style={{ '--c': c?.color }}>
      <div className="ratetop">
        <div>
          {c && <ul className="ratepills"><li>{c.category}</li>{pill && !plan.features.includes(pill) && <li>{pill}</li>}</ul>}
          <h3>{plan.name}</h3>
          <p>{plan.subtitle}</p>
        </div>
        {c?.photo && <span className="ratepic"><Img value={c.photo} alt={null} /></span>}
      </div>
      <div className="ratebody">
        {plan.rate > 0 ? (
          <div className="rateprice">
            <strong>{money(plan.rate)}</strong>
            <span>per {plan.unit}<br />{isGroup(c) ? 'live group class' : 'one teacher, one student'}</span>
          </div>
        ) : <PayWays plan={plan} />}
        <ul className="dots">{plan.features.map((f) => <li key={f}>{f}</li>)}</ul>
        <div className="rateacts">
          <Link className="btn" to={trial ? '/free-trial' : '/free-consultation'}>{trial ? 'Book a free trial' : 'Free consultation'}</Link>
          {plan.rate > 0 && <button type="button" className="ratecalc" onClick={() => onWorkOut(plan.id)}>Work out a monthly price</button>}
        </div>
      </div>
      {plan.highlight && <span className="flag">Most chosen</span>}
    </article>
  )
}

function Calculator({ plans, plan, setPlan }) {
  const { site, courses } = useData()
  const { money } = useCurrency()
  const p = site.pricing
  const [picked, setLength] = useState(p.lengths[0])
  const [perWeek, setPerWeek] = useState(2)
  const chosen = plans.find((x) => x.id === plan) ?? plans[0]
  if (!chosen) return null
  const lengths = lengthsFor(courseOf(chosen, courses), p.lengths)
  const length = lengths.includes(picked) ? picked : lengths[0]
  const each = (chosen.rate * length) / 60
  // A month has four weeks and up to three days more, so twice a week is 8, 9 or 10 classes
  const months = Array.from({ length: Math.min(perWeek, 3) + 1 }, (_, i) => perWeek * 4 + i)

  return (
    <div className="pcalc">
      <div className="pchoices">
        <fieldset>
          <legend>Course</legend>
          <div className="pcourses">
            {plans.map((x) => (
              <button key={x.id} type="button" aria-pressed={x.id === chosen.id} onClick={() => setPlan(x.id)} style={{ '--c': courseOf(x, courses)?.color }}>
                <i aria-hidden="true" /><span><b>{x.name}</b><small>{money(x.rate)}/{x.unit}</small></span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Class length</legend>
          <div className="chips">{lengths.map((m) => <button key={m} type="button" aria-pressed={m === length} onClick={() => setLength(m)}>{m} min</button>)}</div>
        </fieldset>
        <fieldset>
          <legend>Classes per week</legend>
          <div className="stepper">
            <button type="button" aria-label="One class fewer" disabled={perWeek <= 1} onClick={() => setPerWeek(perWeek - 1)}>−</button>
            <output aria-live="polite">{perWeek}</output>
            <button type="button" aria-label="One class more" disabled={perWeek >= 6} onClick={() => setPerWeek(perWeek + 1)}>+</button>
          </div>
        </fieldset>
        <CurrencyPick id="calc-currency" />
      </div>
      <div className="ptotal">
        <div aria-live="polite">
          <p className="plabel">Your monthly price</p>
          <strong>{money(each * perWeek * WEEKS, true)}<small>/month</small></strong>
          <p className="pterm">on average, for {perWeek} {perWeek === 1 ? 'class' : 'classes'} a week</p>
        </div>
        <dl className="phow">
          <div><dt>One class of {length} min</dt><dd>{money(each)}</dd></div>
          {months.map((n) => <div key={n}><dt>A month with {n} classes</dt><dd>{money(each * n)}</dd></div>)}
        </dl>
        <p className="psample">You pay only for the classes in that month.</p>
        {trialFor(chosen, courses) ? <Link className="btn" to="/free-trial">Book a free trial</Link> : <Link className="btn" to="/free-consultation">Free consultation</Link>}
        <Converted />
      </div>
    </div>
  )
}

export default function Pricing() {
  const { site, plans, courses } = useData()
  const { money } = useCurrency()
  const p = site.pricing
  const hourly = plans.filter((x) => x.rate > 0)
  const [plan, setPlan] = useState(hourly.find((x) => x.highlight)?.id ?? hourly[0]?.id)
  // A rate card's link picks that course in the calculator below and goes there
  const workOut = (id) => {
    setPlan(id)
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('calc')?.scrollIntoView({ behavior: calm ? 'instant' : 'smooth' })
  }
  const lo = Math.min(...hourly.map((x) => x.rate))
  const hi = Math.max(...hourly.map((x) => x.rate))
  const facts = [
    hourly.length > 0 && [lo === hi ? money(lo) : `${money(lo)}–${money(hi)}`, `per ${hourly[0].unit}${hourly.some((x) => !trialFor(x, courses)) ? '' : ' for Quran'}`],
    ['Monthly', 'fees, stop any time'],
    courses.some(hasTrial) && ['Free', 'trial class for Quran'],
  ].filter(Boolean)

  return (
    <div className="pricing">
      <PageHead title="Pay only for what fits you" text="Simple hourly rates for Quran classes. Choose how long and how often, and see the price before you start." facts={facts} photo="asset:laptop">
        <SampleTag show={site.sample}>{guide}</SampleTag>
      </PageHead>

      <section className="band">
        <div className="wrap">
          <div className="lead ratelead">
            <div><h2>Our rates</h2><p>Quran classes have one hourly rate. Tarbiyah is paid by the module or for the full course.</p></div>
            <div><CurrencyPick id="currency" /></div>
          </div>
          <Converted />
          <div className="rates">
            {plans.map((x) => <Rate key={x.id} plan={x} courses={courses} onWorkOut={workOut} />)}
          </div>
        </div>
      </section>

      <section className="band white" id="calc">
        <div className="wrap">
          <div className="lead"><h2>Work out your price</h2><p>Pick a course, a class length and how often. The price updates as you choose.</p></div>
          <div className="calcwrap">
            <Calculator plans={hourly} plan={plan} setPlan={setPlan} />
            <div className="includes">
              <h3>Every plan includes</h3>
              <ul className="dots">{p.includes.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {site.pay?.length > 0 && (
        <section className="band" id="how-to-pay">
          <div className="wrap">
            <div className="paybox">
              <div>
                <h2>How to pay</h2>
                <p>{site.payNote}</p>
                <p><Link className="more" to="/policies">Read our class policies</Link></p>
              </div>
              <dl>{site.pay.map((x) => <div key={x.title}><dt>{x.title}</dt><dd>{x.text}</dd></div>)}</dl>
            </div>
          </div>
        </section>
      )}

      <Begin items={site.freebies} label="No card needed" title="Free before you pay" />
      <TrialBand trial={false} title="Not sure which plan?" text="Book a free consultation and we will help you choose." />
    </div>
  )
}
