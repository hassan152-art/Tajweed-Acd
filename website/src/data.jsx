import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react'
import seed from '../../shared/seed.json'
import { assets } from './content/photos'

// The page must open with the right content, not open with one text and then change to another.
// The server puts the content into the HTML page (server/src/page.js). If it is not there (npm run dev),
// we wait up to 0.7 seconds for the API, and after that show the starting content (shared/seed.json).
// The API is asked once more on every visit, so even a page that stayed in a cache ends up right.
// The one-file demo and the online preview (npm run preview-site) have no API, so they keep the
// starting content and send forms on WhatsApp.
export const demo = ['demo', 'preview'].includes(import.meta.env.MODE)

// Like the API, leave out what the admin has hidden (published: false)
const shown = (list) => list.filter((x) => x.published !== false)
const start = { ...seed, courses: shown(seed.courses), teachers: shown(seed.teachers), reviews: shown(seed.reviews), plans: shown(seed.plans) }

const Data = createContext(start)

const latest = demo ? Promise.resolve(null) : fetch('/api/site')
  .then((r) => (r.ok ? r.json() : null))
  .then((data) => (data?.site ? data : null))
  .catch(() => null)

export async function firstContent() {
  if (demo) return start
  if (window.__content) return window.__content
  const wait = new Promise((done) => setTimeout(done, Math.max(0, 700 - performance.now())))
  return (await Promise.race([latest, wait])) ?? start
}

export function DataProvider({ first, children }) {
  const [data, setData] = useState(first)
  useEffect(() => {
    latest.then((d) => d && JSON.stringify(d) !== JSON.stringify(first) && setData(d))
  }, [first])
  return <Data.Provider value={data}>{children}</Data.Provider>
}

export const useData = () => useContext(Data)

// Free trial classes are for the Quran courses only; Tarbiyah starts with a free consultation (client, December 2026)
const tarbiyah = (course) => /^Tarbiyah?$/.test(course?.category ?? '')
export const hasTrial = (course) => !tarbiyah(course)

// Tarbiyah is taught in a live group and always lasts 60 minutes; Quran classes are one-on-one (client, December 2026)
export const isGroup = tarbiyah
export const lengthsFor = (course, lengths) => (isGroup(course) ? [60] : lengths)

export const teacherHasTrial = (t, courses) => !t.subjects?.length || t.subjects.some((s) => hasTrial(courses.find((c) => c.title === s)))

// "Girls 7–12 · Boys 7–8" on a page label is "Girls 7–12, boys 7–8" in a line of text
export const agesLine = (pill = '') => pill.replace(' · Boys', ', boys')

// Said wherever a price is shown, until the academy unticks it in the admin (Website texts)
export const guide = 'Guide prices: we confirm the final fee before you pay'

// Prices are kept in US dollars. The visitor's choice of currency is remembered on their device and used on every page.
const KEY = 'tajweed-currency'
let chosen = null
const listeners = new Set()
const listen = (f) => { listeners.add(f); return () => listeners.delete(f) }
const read = () => { if (chosen === null) try { chosen = localStorage.getItem(KEY) || 'USD' } catch { chosen = 'USD' } return chosen }
export function useCurrency() {
  const { site } = useData()
  const want = useSyncExternalStore(listen, read)
  const known = (site.pricing.currencies ?? []).filter(([c, , rate]) => c && Number(rate) > 0)
  const list = known.length ? known : [['USD', site.pricing.currency || '$', 1]]
  const [code, sign, rate] = list.find(([c]) => c === want) ?? list[0]
  return {
    list, code,
    pick: (c) => { chosen = c; try { localStorage.setItem(KEY, c) } catch { /* private window: kept until the page is closed */ } listeners.forEach((f) => f()) },
    // 10 -> "$10" or "£7.80"; whole amounts for a monthly average and for currencies with small units, like rupees
    money: (usd, whole) => {
      let n = Math.round(usd * rate * 100) / 100
      if (whole && rate >= 50) n = Math.round(n / 100) * 100 // an average of Rs 12,003 reads better as Rs 12,000
      const round = whole || rate >= 50 || n % 1 === 0
      return sign + n.toLocaleString('en', { minimumFractionDigits: round ? 0 : 2, maximumFractionDigits: round ? 0 : 2 })
    },
  }
}

// "asset:girl" is a photo shipped with the website; anything else is an uploaded photo's address.
export function pic(value, alt = '') {
  if (!value) return null
  if (value.startsWith('asset:')) return assets[value.slice(6)] ?? null
  return { src: value, alt }
}

// Opens a chat with the academy. Until a number is set, WhatsApp asks whom to send to.
export const whatsappLink = (number, text) => `https://wa.me/${String(number || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`

export function useWhatsApp() {
  const { site } = useData()
  return (text) => whatsappLink(site.whatsapp, text)
}

export async function sendBooking(body) {
  const r = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const out = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(out.error || 'Could not send'), { status: r.status })
  return out
}
