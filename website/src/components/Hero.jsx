import { Link } from 'react-router'
import { useData } from '../data'
import { reveal } from './Art'
import Balloons from './Balloons'

// One colour and one small drawing (24 x 24, lines only) for each step of the cycle.
export const looks = [
  { color: '#ffc20e', icon: 'M12 3l7 3v5.500c0 4.300-2.900 7.600-7 9.500-4.100-1.900-7-5.200-7-9.500V6Z' }, // a shield: Amanah
  { color: '#4fd1a5', icon: 'M12 7c-2.500-1.800-5.500-2.200-9-1.500v12.500c3.500-.7 6.500-.3 9 1.500 2.500-1.800 5.500-2.200 9-1.500V5.500C17.500 4.800 14.500 5.200 12 7ZM12 7v12.500' }, // an open book: Quran
  { color: '#5bc0eb', icon: 'M12 21v-8.500M12 12.500c.2-4 2.700-6.500 7.500-6.500-.2 4-2.700 6.500-7.500 6.500ZM12 14.500c-.2-3.300-2.300-5.300-6.500-5.300.2 3.300 2.300 5.300 6.500 5.300ZM7.500 21h9' }, // a sprout: Tarbiyah
  { color: '#f78fb3', icon: 'M12 20s-7.500-4.400-7.500-10.200A4.200 4.200 0 0 1 12 7.300a4.200 4.200 0 0 1 7.500 2.500C19.500 15.600 12 20 12 20Z' }, // a heart: Character
  { color: '#b794f6', icon: 'M7 11V6.500a1.500 1.500 0 0 1 3 0V10m0-4.500v-1a1.500 1.500 0 0 1 3 0V10m0-4a1.500 1.500 0 0 1 3 0v4.500m0-2.500a1.500 1.500 0 0 1 3 0V14c0 4-2.700 7-6.500 7S6 18.500 4.500 15l-1-2.500a1.500 1.500 0 0 1 2.700-1.300L7 13' }, // a raised hand: Responsibility
  { color: '#ff8c61', icon: 'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7ZM12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800' }, // a sun: Contribution
]
const look = (i) => looks[i % looks.length]

export const SmallIcon = ({ i }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={look(i).icon} fill="none" stroke="#0b3b31" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

// What each word of the cycle means (the words themselves come from the admin panel)
export const meaning = {
  Amanah: 'Every child is a trust from Allah, given to the parents.',
  Quran: 'The trust begins with the Book of Allah: learning to read it well.',
  Tarbiyah: 'True stories and lessons help children live by what they read.',
  Character: 'Good manners and good habits grow from that understanding.',
  Responsibility: 'Children learn to keep their duties to Allah and to people.',
  Contribution: 'And they grow up ready to give back to family and community.',
}

// One drawing (48 x 48) for each step of the path, made for this website (client, 20 Dec 2026: better icons).
// Dark lines, white shapes: raised hands under a star, the Quran on a rehal, a watered sapling, a smiling heart, a balance, homes with a heart.
const stepArt = {
  Amanah: (
    <>
      <path className="w" d="M9.500 42 8 28C7.800 22.700 9.300 19.800 12 19.800S16.300 22.700 16.300 27.500V31.200C17.800 29.200 19.700 28 21.100 29 22.600 30 21.800 32.400 20.300 33.900L16.800 38.300 16.500 42Z" />
      <path className="w" d="M38.500 42 40 28C40.200 22.700 38.700 19.800 36 19.800S31.700 22.700 31.700 27.500V31.200C30.200 29.200 28.300 28 26.900 29 25.400 30 26.200 32.400 27.700 33.900L31.200 38.300 31.500 42Z" />
      <path className="t" d="M10.800 21v4.500M13.500 20.300v4.500M37.200 21v4.500M34.500 20.300v4.500" />
      <path className="w" d="M24 6c1 4 2.700 5.800 6.700 6.800-4 1-5.700 2.800-6.700 6.800-1-4-2.700-5.800-6.700-6.800 4-1 5.700-2.800 6.700-6.800Z" />
      <circle className="d" cx="33.500" cy="7.500" r="1.300" /><circle className="d" cx="14.500" cy="9" r="1.100" /><circle className="d" cx="24" cy="24.500" r="1.200" />
    </>
  ),
  Quran: (
    <>
      <path className="w" d="M24 15.500c-4.300-2.800-9.600-3.400-15-2.300v14.600c5.400-1.100 10.700-.5 15 2.300 4.300-2.800 9.600-3.400 15-2.300V13.200c-5.400-1.100-10.700-.5-15 2.300Z" />
      <path d="M24 15.500v14.600" />
      <path className="t" d="M12.500 18.300c2.700-.3 5.300 0 8 1M12.500 22.300c2.700-.3 5.300 0 8 1M27.500 19.300c2.700-1 5.300-1.300 8-1M27.500 23.300c2.700-1 5.300-1.300 8-1" />
      <path className="k" d="M14.500 31.800 30.500 42.300M33.500 31.800 17.500 42.300" />
    </>
  ),
  Tarbiyah: (
    <>
      <path className="w" d="M14 7.500c-1.700 2.400-2.700 4-2.700 5.300a2.700 2.700 0 0 0 5.400 0c0-1.300-1-2.900-2.700-5.300Z" />
      <path className="w" d="M15 40c1.600-3 4.800-4.500 9-4.500s7.400 1.500 9 4.500Z" />
      <path d="M11 40.300h26M24 35.500V20.500" />
      <path className="w" d="M24 23.300c.3-6.300 4.300-9.800 11-9.800-.3 6.300-4.300 9.800-11 9.800Z" />
      <path className="w" d="M24 28.800c-.3-5.300-3.800-8.300-9.500-8.300.3 5.300 3.800 8.300 9.500 8.300Z" />
      <path className="t" d="M24 23.300l6-5.300M24 28.800l-5-4.500" />
    </>
  ),
  Character: (
    <>
      <path className="w" d="M24 40S9 31.200 9 20.300a7.800 7.800 0 0 1 15-3.900 7.800 7.800 0 0 1 15 3.900C39 31.200 24 40 24 40Z" />
      <path className="t" d="M14.800 19.500a4.300 4.300 0 0 1 3.800-3.500" />
      <path d="M19.300 26.300c2.700 2.800 6.700 2.800 9.400 0" />
      <path className="w" d="M38.500 4.500c.6 2.400 1.600 3.400 4 4-2.400.6-3.400 1.600-4 4-.6-2.400-1.600-3.400-4-4 2.400-.6 3.400-1.600 4-4Z" />
    </>
  ),
  Responsibility: (
    <>
      <path d="M24 13.300V37.500M10.500 16h27" />
      <path className="w" d="M19 39.500c.6-2 2.500-3.200 5-3.200s4.400 1.200 5 3.200Z" />
      <path className="k" d="M15.500 40h17" />
      <circle className="w" cx="24" cy="11" r="2.400" />
      <path className="t" d="M10.500 16 6 26.300M10.500 16 15 26.300M37.500 16 33 26.300M37.500 16 42 26.300" />
      <path className="w" d="M5 26.300h11c0 3-2.500 4.800-5.500 4.800S5 29.300 5 26.300ZM32 26.300h11c0 3-2.500 4.800-5.500 4.800S32 29.300 32 26.300Z" />
    </>
  ),
  Contribution: (
    <>
      <path className="w" d="M21.500 40V24.800l10.500-8.300 10.500 8.300V40Z" />
      <path className="w" d="M5.500 40V28.300l8-6.300 8 6.300V40Z" />
      <path d="M11 40v-5.500h5V40M29.300 40v-7h5.400v7" />
      <path className="k" d="M3.500 40.500h41" />
      <path className="w" d="M24 16.500s-6.300-3.700-6.300-8.200a3.300 3.300 0 0 1 6.300-1.600 3.300 3.300 0 0 1 6.300 1.600c0 4.500-6.300 8.200-6.300 8.200Z" />
    </>
  ),
}
const StepIcon = ({ word, i }) => stepArt[word] ? <svg viewBox="0 0 48 48" aria-hidden="true">{stepArt[word]}</svg> : <SmallIcon i={i} />

// The academy's path from the client's wireframe: Amanah, Quran, Tarbiyah, Character, Responsibility, Contribution, and back to Amanah.
// Shown as six numbered steps in a line, read left to right (client, 20 Dec 2026: the circle was hard to understand, and it was on two pages).
export function Journey({ words }) {
  if (!words?.length) return null
  return (
    <div className="journey">
      <ol>
        {words.map((w, i) => (
          <li key={w} {...reveal(i % 3, { '--c': look(i).color })}>
            <span className="jdot"><StepIcon word={w} i={i} /></span>
            <small>Step {i + 1}</small>
            <h3>{w}</h3>
            {meaning[w] && <p>{meaning[w]}</p>}
          </li>
        ))}
      </ol>
      <p className="jback" {...reveal(2)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.700M3 4v5h5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span>Then the journey begins again: the children who learned grow up, and their own children become their <b>{words[0]}</b>.</span>
      </p>
    </div>
  )
}

// The first thing a visitor sees: a few calm words, and Arabic letters floating as helium balloons
// (client, 22 Dec 2026: only the balloons, without the Quran and its stand; that picture is kept in design/hero3d).
export default function Hero() {
  const { site } = useData()
  const [first, ...rest] = site.heroTitle.replace(/\.\s+/g, '.\n').split('\n')
  return (
    <section className="hero still">
      <div className="wrap">
        <div className="herotext">
          <p className="kicker">Online Quran and Tarbiyah academy</p>
          <h1>{first}{rest.length > 0 && <>{' '}<br />{rest.join(' ')}</>}</h1>
          <p>{site.heroText}</p>
          <div className="row">
            <Link className="btn dark" to="/free-trial">Book a free trial class</Link>
            <Link className="btn line" to="/free-consultation">Free consultation</Link>
          </div>
        </div>
        <Balloons />
      </div>
    </section>
  )
}
