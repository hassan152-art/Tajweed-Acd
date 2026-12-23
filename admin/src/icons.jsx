// Line icons for the admin menu and pages (24 × 24, drawn with the text colour)
export const paths = {
  '/': 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  '/bookings': 'M4 13l2.5-8h11L20 13v6H4zM4 13h4.5l1.5 2.5h4l1.5-2.5H20',
  '/parents': 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.4a3.5 3.5 0 0 1 0 6.3M18 14.3a6.5 6.5 0 0 1 3.5 5.7',
  '/students': 'M2 9.5 12 5l10 4.5L12 14zM6 11.5V16c3.5 2.7 8.5 2.7 12 0v-4.5M22 9.5V15',
  '/reports': 'M9 3.5h6v3H9zM9 5H5.5v15.5h13V5H15M8.5 11.5h7M8.5 15.5h4.5',
  '/materials': 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5V5.5M20 18v3H6.5',
  '/fees': 'M3 6.5h18v12H3zM3 10.5h18M7 14.5h3',
  '/settings': 'M4 6h16M4 12h11M4 18h14',
  '/courses': 'M4 4h16v16H4zM4 9.5h16M9.5 9.5V20',
  '/teachers': 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21a7.5 7.5 0 0 1 15 0',
  '/reviews': 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z',
  '/plans': 'M3.5 12V3.5H12l8.5 8.5-8.5 8.5zM8 8h.01',
  '/modules': 'M12 3.5l9 4.5-9 4.5L3 8zM3 12.5l9 4.5 9-4.5M3 16.5 12 21l9-4.5',
  '/sessions': 'M4 5.5h16v15H4zM4 10h16M8.5 3v4.5M15.5 3v4.5',
  '/names': 'M19.5 14.5A7.8 7.8 0 1 1 9.5 4.5a6.3 6.3 0 0 0 10 10z',
  '/account': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.6 18.4a6 6 0 0 1 10.8 0',
  site: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  out: 'M15 4h4.5v16H15M10 8l-4 4 4 4M6 12h10',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  plus: 'M12 5v14M5 12h14',
}
export const Icon = ({ d, name }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="ic"><path d={d ?? paths[name]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
// The academy's sunflower, the same one the website shows
export const Mark = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true" className="mark">
    <g fill="#ffc20e">{[...Array(12)].map((_, i) => <ellipse key={i} cx="20" cy="8.5" rx="3.6" ry="7.2" transform={`rotate(${i * 30} 20 20)`} />)}</g>
    <g fill="#f5a300">{[...Array(12)].map((_, i) => <ellipse key={i} cx="20" cy="10.5" rx="2" ry="4.2" transform={`rotate(${i * 30 + 15} 20 20)`} />)}</g>
    <circle cx="20" cy="20" r="8.2" fill="#5b3716" /><circle cx="20" cy="20" r="5.4" fill="#3f240c" />
  </svg>
)
