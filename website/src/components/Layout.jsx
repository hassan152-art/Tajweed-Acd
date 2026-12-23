import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { agesLine, demo, useData, useWhatsApp } from '../data'
import { Mark } from './Arch'

const before = [['/', 'Home'], ['/about', 'About']]
const after = [['/pricing', 'Pricing'], ['/contact', 'Contact']]
const item = ([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>

const chevron = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg>

// "Courses" in the menu. On a laptop the list opens under the link; in the phone menu a tap opens and closes it (client)
function CoursesMenu({ courses }) {
  const [open, setOpen] = useState(false)
  const here = useLocation().pathname.startsWith('/courses')
  return (
    <div className={open ? 'drop open' : 'drop'}>
      <NavLink to="/courses" className="droplink">Courses{chevron}</NavLink>
      <button type="button" className={here ? 'dropbtn active' : 'dropbtn'} aria-expanded={open} aria-controls="menu-courses" onClick={() => setOpen(!open)}>Courses{chevron}</button>
      <div className="panel" id="menu-courses">
        <ul>
          {courses.map((c) => (
            <li key={c.slug}><Link className="pcourse" to={`/courses/${c.slug}`}><strong>{c.title}</strong>{c.pill && <small>{agesLine(c.pill)}</small>}</Link></li>
          ))}
        </ul>
        <div className="pfoot">
          <Link className="all" to="/courses">All courses</Link>
          <Link className="ptrial" to="/free-trial">Not sure? Book a free trial</Link>
        </div>
      </div>
    </div>
  )
}

// Marks things as they scroll into view; motion.css does the rest.
function useScrollMotion(key) {
  useEffect(() => {
    // On a phone things start once they are really on the screen, so the movement is seen (20 Dec 2026)
    const phone = matchMedia('(max-width: 700px)').matches
    const appear = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.dataset.r = 'in'; appear.unobserve(e.target) }
    }, { threshold: phone ? 0 : 0.05, rootMargin: phone ? '0px 0px -10% 0px' : '0px 0px 80px 0px' })
    const watch = () => document.querySelectorAll('[data-r=""]').forEach((el) => appear.observe(el))
    watch()
    // At the very end of the page, whatever is left is shown, even if it never reached the line above
    let f = 0
    const end = () => {
      f = 0
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) document.querySelectorAll('[data-r=""]').forEach((el) => { el.dataset.r = 'in' })
    }
    const scrolled = () => { if (!f) f = requestAnimationFrame(end) }
    addEventListener('scroll', scrolled, { passive: true })
    // Content that arrives later (reviews, teachers from the database) is watched too, so it never stays hidden
    const added = new MutationObserver(watch)
    added.observe(document.body, { childList: true, subtree: true })
    return () => { appear.disconnect(); added.disconnect(); removeEventListener('scroll', scrolled); cancelAnimationFrame(f) }
  }, [key])
}

// The gold line under the header shows how far down the page you are. Browsers that cannot do it in CSS alone
// (iPhones before iOS 26) get it from here.
function useReadLine(pathname) {
  useEffect(() => {
    if (window.CSS?.supports?.('animation-timeline: scroll()')) return
    const top = document.querySelector('.top')
    let f = 0
    const set = () => {
      f = 0
      const h = document.documentElement.scrollHeight - innerHeight
      top?.style.setProperty('--read', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0)
    }
    const on = () => { if (!f) f = requestAnimationFrame(set) }
    set()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(f) }
  }, [pathname])
}

// With a mouse: buttons lean a little towards the pointer, and cards carry a soft light under it (motion.css)
const CARDS = '.course, .tcard, .plan, .rate, .outcomes li, .whypoints > div, .tmods a'
function usePointerTouches() {
  useEffect(() => {
    // iPhones only show a pressed look (motion.css) when the page listens for touches
    const touch = () => {}
    document.addEventListener('touchstart', touch, { passive: true })
    return () => document.removeEventListener('touchstart', touch)
  }, [])
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let last = null
    const move = (e) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const btn = e.target.closest?.('.btn')
        if (last && last !== btn) last.style.translate = ''
        last = btn
        if (btn && !btn.closest('.still')) {
          const b = btn.getBoundingClientRect()
          btn.style.translate = `${((e.clientX - b.left) / b.width - .5) * 10}px ${((e.clientY - b.top) / b.height - .5) * 8}px`
        }
        const card = e.target.closest?.(CARDS)
        if (card) {
          const c = card.getBoundingClientRect()
          card.style.setProperty('--sx', `${e.clientX - c.left}px`)
          card.style.setProperty('--sy', `${e.clientY - c.top}px`)
        }
      })
    }
    const leave = () => { if (last) last.style.translate = ''; last = null }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(frame); document.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave) }
  }, [])
}

const WhatsAppIcon = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <path d="M5 27l1.700-5.600A11.500 11.500 0 1 1 11 25.400Z" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinejoin="round" />
    <path d="M12.200 9.800c.5 0 .8.100 1 .6l.9 2.100c.1.400 0 .7-.2 1l-.8.9c.9 1.800 2.300 3.100 4.300 4l1-1.200c.3-.3.600-.4 1-.2l2 1c.5.2.6.500.6.900-.1 1.700-1.500 2.700-3 2.700-4.800-.4-9-4.600-9.200-8.900 0-1.600 1.100-2.800 2.400-2.900Z" fill="currentColor" />
  </svg>
)

export default function Layout() {
  const data = useData()
  const { site, courses } = data
  const loggedIn = typeof localStorage !== 'undefined' && !!localStorage.getItem('tajweed-parent-token')
  const wa = useWhatsApp()
  const hello = wa('Assalam o Alaikum, I have a question about your classes.')
  const [open, setOpen] = useState(false)
  const { pathname, hash, key } = useLocation() // key is new for every tap on a link

  useScrollMotion(`${pathname}|${data.courses.length}|${data.teachers.length}`)
  usePointerTouches()
  useReadLine(pathname)

  // Also when the link leads to the page you are on: go to its top, otherwise the link seems to do nothing
  useEffect(() => {
    setOpen(false)
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash, key])

  useEffect(() => {
    const heading = document.querySelector('main h1')?.textContent
    document.title = pathname === '/' || !heading ? site.name : `${heading} · ${site.name}`
  })

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <div className="wrap">
          <Link to="/" className="brand" aria-label={`${site.name}, home`}><Mark />{site.name}</Link>
          <button type="button" className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
            <span className="bars" aria-hidden="true"><i /><i /></span>{open ? 'Close' : 'Menu'}
          </button>
          <nav id="nav" className={open ? 'open' : ''} aria-label="Main">
            {before.map(item)}
            <CoursesMenu key={open} courses={courses} /> {/* closed again each time the phone menu opens */}
            {after.map(item)}
            <span className="navend">
              <NavLink to={loggedIn ? '/parent' : '/parent-login'} className="login"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.500 20.500c.8-3.700 3.900-5.800 7.500-5.800s6.700 2.100 7.500 5.800" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>{loggedIn ? 'My portal' : 'Parent login'}</NavLink>
              <Link to="/free-trial" className="btn">Book a free trial</Link>
            </span>
          </nav>
        </div>
      </header>

      <main id="main" key={pathname} className={pathname.startsWith('/pricing') ? 'still' : undefined}><Outlet /></main>

      <footer className="foot">
        <div className="wrap">
          <div className="about-us">
            <p className="brand"><Mark />{site.name}</p>
            <p>Live online classes: Quran one-on-one, with a free trial, and Tarbiyah in a small group.</p>
            <div className="row">
              <a className="btn wa-btn" href={hello} target="_blank" rel="noreferrer"><WhatsAppIcon />WhatsApp us</a>
              {site.email && <a className="btn line" href={`mailto:${site.email}`}>Email us</a>}
            </div>
            {demo && <p className="sample">Design preview. The academy name, photos, teachers, reviews, prices and partner schools are samples.</p>}
          </div>
          <nav aria-label="Courses">
            <h2>Courses</h2>
            {courses.map((c) => <Link key={c.slug} to={`/courses/${c.slug}`}>{c.title}</Link>)}
          </nav>
          <nav aria-label="Academy">
            <h2>Academy</h2>
            <Link to="/teachers">Our teachers</Link>
            <Link to="/pricing">Pricing</Link>
            <Link to="/about">About</Link>
            <Link to="/policies">Class policies</Link>
            <Link to="/contact">Contact us</Link>
            <Link to="/parent-login">Parent login</Link>
          </nav>
          <div>
            <h2>Get started</h2>
            <Link to="/free-trial">Book a free trial</Link>
            <Link to="/free-consultation">Book a free consultation</Link>
            <a href={hello} target="_blank" rel="noreferrer">Message on WhatsApp</a>
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
            {site.facebook && <a href={site.facebook} target="_blank" rel="noreferrer">Facebook</a>}
            {site.instagram && <a href={site.instagram} target="_blank" rel="noreferrer">Instagram</a>}
          </div>
        </div>
        <div className="wrap legal">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>Online classes for children and adults</p>
        </div>
      </footer>

      <a className="wa" href={hello} target="_blank" rel="noreferrer" aria-label="Message us on WhatsApp"><WhatsAppIcon /></a>
    </>
  )
}

export { WhatsAppIcon }
