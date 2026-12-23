import { countries } from '../../shared/zones.js'

// The family's country on the booking forms, filled in from the device. The time zone is kept behind the scenes,
// so the academy sees the family's own time without asking them for it (client, 22 Dec 2026).
export const countryNames = countries.map(([name]) => name)

const device = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch { return '' } }
const inside = (country, zone) => zone !== '' && country[2].some((z) => zone.startsWith(z))

export const myCountry = () => countries.find((c) => inside(c, device()))?.[0] ?? ''

// The device's time zone when it is in that country; for a country with one time zone, that one; otherwise unknown
export const zoneOf = (name) => {
  const c = countries.find(([n]) => n === name)
  const here = device()
  if (!c) return name && !myCountry() ? here : ''
  return inside(c, here) ? here : c[2].length === 1 && !c[2][0].endsWith('/') ? c[2][0] : ''
}

// The example inside the phone boxes starts with the family's own country code
export const phoneHint = (name) => {
  const code = countries.find(([n]) => n === name)?.[1]
  return code ? `+${code} and your number` : 'With country code, like +44'
}
