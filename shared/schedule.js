// A student's weekly class days, how many classes a month has, and what that month costs.
// Used by the server, the admin and the parent portal, so all three always count the same way.
// Dates are written "2026-12-23" and months "2026-12"; no time zones, a class day is a calendar day.
export const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const week = [1, 2, 3, 4, 5, 6, 0] // shown from Monday

const two = (n) => String(n).padStart(2, '0')
const length = (month) => { const [y, m] = month.split('-').map(Number); return new Date(Date.UTC(y, m, 0)).getUTCDate() }

// Today at the academy
export const today = (zone = 'Asia/Karachi') => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map((x) => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day}`
}
export const nextMonth = (month) => { const [y, m] = month.split('-').map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${two(m + 1)}` }
export const monthName = (month) => { const [y, m] = month.split('-').map(Number); return `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}` }

// Every class day in a month, from the day the student started
export function classDates(days, month, from = '') {
  const [y, m] = month.split('-').map(Number)
  const out = []
  for (let d = 1; d <= length(month); d++) {
    const date = `${month}-${two(d)}`
    if ((days ?? []).includes(new Date(Date.UTC(y, m - 1, d)).getUTCDay()) && date >= String(from || '').slice(0, 10)) out.push(date)
  }
  return out
}

// How far a month is: classes done (one class report each) out of all classes in it
export function monthCount(student, reports, month) {
  const done = reports.filter((r) => String(r.day).slice(0, 7) === month).length
  return { done, planned: Math.max(classDates(student.class_days, month, student.started_on).length, done) }
}

// 17:00 -> 5:00 PM
export const timeText = (t) => { const [h, m] = String(t).split(':').map(Number); return `${((h + 11) % 12) + 1}:${two(m)} ${h < 12 ? 'AM' : 'PM'}` }

// "Every Monday and Wednesday, 5:00 PM"
export function daysText(days, time) {
  const names = week.filter((d) => (days ?? []).includes(d)).map((d) => dayNames[d])
  if (!names.length) return ''
  const list = names.length === 7 ? 'day' : names.join(', ').replace(/, ([^,]+)$/, ' and $1')
  return `Every ${list}${time ? `, ${timeText(time)}` : ''}`
}
