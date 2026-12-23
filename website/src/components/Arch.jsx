import { useId } from 'react'

const ARCH = 'M8 260V112C8 62 62 42 100 8c38 34 92 54 92 104v148Z'

// A photo inside a pointed arch
export default function Arch({ photo, frame = '#ffc20e' }) {
  const id = useId()
  return (
    <svg className="arch" viewBox="0 0 200 264" role="img" aria-label={photo.alt}>
      <clipPath id={id}><path d={ARCH} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <image href={photo.src} width="200" height="264" preserveAspectRatio="xMidYMid slice" />
      </g>
      <path d={ARCH} fill="none" stroke={frame} strokeWidth="5" strokeLinejoin="round" />
    </svg>
  )
}

export const Mark = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true" className="mark">
    <g fill="#ffc20e">{[...Array(12)].map((_, i) => <ellipse key={i} cx="20" cy="8.500" rx="3.600" ry="7.200" transform={`rotate(${i * 30} 20 20)`} />)}</g>
    <g fill="#f5a300">{[...Array(12)].map((_, i) => <ellipse key={i} cx="20" cy="10.500" rx="2" ry="4.200" transform={`rotate(${i * 30 + 15} 20 20)`} />)}</g>
    <circle cx="20" cy="20" r="8.200" fill="#5b3716" />
    <circle cx="20" cy="20" r="5.400" fill="#3f240c" />
    <g fill="#8a5a2b">{[[18, 18], [22, 18], [20, 21], [17.500, 21.500], [22.500, 21.500], [20, 16.500]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r=".800" />)}</g>
  </svg>
)
