// The places most families write from: time zone, the name we show for it, and the country's phone code.
// Used by the booking forms on the website and by the requests in the admin.
export const common = [
  ['Asia/Karachi', 'Pakistan', 92], ['Asia/Kolkata', 'India', 91], ['Asia/Dhaka', 'Bangladesh', 880],
  ['Asia/Dubai', 'UAE and Oman', 971], ['Asia/Riyadh', 'Saudi Arabia, Kuwait, Bahrain', 966], ['Asia/Qatar', 'Qatar', 974],
  ['Europe/London', 'United Kingdom', 44], ['Europe/Dublin', 'Ireland', 353], ['Europe/Paris', 'France', 33], ['Europe/Berlin', 'Germany', 49], ['Europe/Istanbul', 'Türkiye', 90],
  ['America/New_York', 'USA: Eastern (New York)', 1], ['America/Chicago', 'USA: Central (Chicago)', 1], ['America/Denver', 'USA: Mountain (Denver)', 1], ['America/Los_Angeles', 'USA: Pacific (Los Angeles)', 1],
  ['America/Toronto', 'Canada: Eastern (Toronto)', 1], ['America/Winnipeg', 'Canada: Central (Winnipeg)', 1], ['America/Regina', 'Canada: Saskatchewan (Regina)', 1], ['America/Edmonton', 'Canada: Mountain (Calgary)', 1], ['America/Vancouver', 'Canada: Pacific (Vancouver)', 1], ['America/Halifax', 'Canada: Atlantic (Halifax)', 1],
  ['Australia/Sydney', 'Australia: Sydney, Melbourne', 61], ['Australia/Perth', 'Australia: Perth', 61], ['Pacific/Auckland', 'New Zealand', 64],
  ['Asia/Kuala_Lumpur', 'Malaysia', 60], ['Asia/Singapore', 'Singapore', 65], ['Africa/Johannesburg', 'South Africa', 27],
]

const city = (zone) => zone.split('/').slice(1).reverse().join(', ').replace(/_/g, ' ') || zone

// "Canada: Eastern (Toronto)" for the places above, otherwise just the city
export const zoneName = (zone) => common.find(([z]) => z === zone)?.[1] ?? city(zone)

// For the short booking form: a country, its phone code, and its time zones (the start of the zone's name is enough).
// The form asks only for the country; the time zone comes from the device when it belongs to that country.
export const countries = [
  ['Pakistan', 92, ['Asia/Karachi']], ['United Kingdom', 44, ['Europe/London', 'Europe/Belfast']],
  ['United States', 1, ['America/New_York', 'America/Detroit', 'America/Chicago', 'America/Denver', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'America/Boise', 'America/Indiana', 'America/Kentucky', 'America/Louisville', 'America/North_Dakota', 'Pacific/Honolulu', 'US/']],
  ['Canada', 1, ['America/Toronto', 'America/Montreal', 'America/Winnipeg', 'America/Regina', 'America/Edmonton', 'America/Vancouver', 'America/Halifax', 'America/St_Johns', 'America/Moncton', 'Canada/']],
  ['Australia', 61, ['Australia/']], ['United Arab Emirates', 971, ['Asia/Dubai']], ['Saudi Arabia', 966, ['Asia/Riyadh']],
  // From here in alphabetical order
  ['Austria', 43, ['Europe/Vienna']], ['Bahrain', 973, ['Asia/Bahrain']], ['Bangladesh', 880, ['Asia/Dhaka', 'Asia/Dacca']], ['Belgium', 32, ['Europe/Brussels']], ['Denmark', 45, ['Europe/Copenhagen']], ['Egypt', 20, ['Africa/Cairo']],
  ['Finland', 358, ['Europe/Helsinki']], ['France', 33, ['Europe/Paris']], ['Germany', 49, ['Europe/Berlin', 'Europe/Busingen']], ['Hong Kong', 852, ['Asia/Hong_Kong']], ['India', 91, ['Asia/Kolkata', 'Asia/Calcutta']], ['Indonesia', 62, ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'Asia/Pontianak']], ['Ireland', 353, ['Europe/Dublin']],
  ['Italy', 39, ['Europe/Rome']], ['Japan', 81, ['Asia/Tokyo']], ['Jordan', 962, ['Asia/Amman']], ['Kenya', 254, ['Africa/Nairobi']], ['Kuwait', 965, ['Asia/Kuwait']], ['Malaysia', 60, ['Asia/Kuala_Lumpur', 'Asia/Kuching']], ['Maldives', 960, ['Indian/Maldives']], ['Mauritius', 230, ['Indian/Mauritius']], ['Morocco', 212, ['Africa/Casablanca']],
  ['Netherlands', 31, ['Europe/Amsterdam']], ['New Zealand', 64, ['Pacific/Auckland']], ['Nigeria', 234, ['Africa/Lagos']], ['Norway', 47, ['Europe/Oslo']], ['Oman', 968, ['Asia/Muscat']], ['Palestine', 970, ['Asia/Gaza', 'Asia/Hebron']], ['Portugal', 351, ['Europe/Lisbon']], ['Qatar', 974, ['Asia/Qatar']],
  ['Singapore', 65, ['Asia/Singapore']], ['South Africa', 27, ['Africa/Johannesburg']], ['Spain', 34, ['Europe/Madrid']], ['Sri Lanka', 94, ['Asia/Colombo']], ['Sweden', 46, ['Europe/Stockholm']], ['Switzerland', 41, ['Europe/Zurich']], ['Türkiye', 90, ['Europe/Istanbul', 'Asia/Istanbul', 'Turkey']],
]
