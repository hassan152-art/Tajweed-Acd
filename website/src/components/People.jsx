import { useId } from 'react'

// Faceless head-and-shoulders pictures, in the same flat style as the site's illustrations.
// The academy shows no faces, so teachers without a photo, and students in the parent portal, get one of these.
//   kind: 'female' (hijab), 'male' (kufi and beard), 'girl' (hijab), 'boy' (kufi)
const tones = [
  { bg: '#fff3c4', top: '#0b3b31', scarf: '#ffc20e', fold: '#eaa300', cap: '#ffffff' },
  { bg: '#d7f2e4', top: '#ffc20e', scarf: '#13604f', fold: '#0b3b31', cap: '#ffffff' },
  { bg: '#e3f1fb', top: '#13604f', scarf: '#ffffff', fold: '#d8d1c3', cap: '#ffc20e' },
  { bg: '#f3e8fd', top: '#0b3b31', scarf: '#b794f6', fold: '#8f6ad6', cap: '#ffffff' },
]
const skin = '#f3c7a2'
const skin2 = '#e2ae85'
const hair = '#3b2a20'

export default function Person({ kind = 'female', tone = 0, className = '' }) {
  const id = useId().replace(/:/g, '')
  const t = tones[Math.abs(tone) % tones.length]
  const child = kind === 'girl' || kind === 'boy'
  const covered = kind === 'female' || kind === 'girl'
  return (
    <svg className={`person ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      <clipPath id={`c${id}`}><circle cx="50" cy="50" r="50" /></clipPath>
      <g clipPath={`url(#c${id})`}>
        <rect width="100" height="100" fill={t.bg} />
        <circle cx="80" cy="22" r="7" fill="#fff" opacity=".55" />
        <path d={child ? 'M20 104C20 82 33 74 50 74C67 74 80 82 80 104Z' : 'M12 104C12 80 29 70 50 70C71 70 88 80 88 104Z'} fill={t.top} />
        {covered ? (
          <>
            <path d={child ? 'M31 90C27 58 34 30 50 30C66 30 73 58 69 90Q50 98 31 90Z' : 'M26 90C21 54 30 22 50 22C70 22 79 54 74 90Q50 100 26 90Z'} fill={t.scarf} />
            <path d={child ? 'M40 40Q36 60 34 82' : 'M38 34Q33 58 31 84'} stroke={t.fold} strokeWidth="2.400" fill="none" strokeLinecap="round" />
            <ellipse cx="50" cy={child ? 52 : 48} rx={child ? 12 : 14} ry={child ? 14 : 17} fill={skin} />
          </>
        ) : (
          <>
            <rect x="44" y={child ? 60 : 56} width="12" height="16" rx="3" fill={skin2} />
            <ellipse cx={child ? 37 : 33} cy={child ? 54 : 48} rx="3.500" ry="5" fill={skin} />
            <ellipse cx={child ? 63 : 67} cy={child ? 54 : 48} rx="3.500" ry="5" fill={skin} />
            <circle cx="50" cy={child ? 52 : 46} r={child ? 13 : 17} fill={skin} />
            {!child && <path d="M33.500 48Q34 70 50 71Q66 70 66.500 48Q58 57 50 57Q42 57 33.500 48Z" fill={hair} />}
            <path d={child ? 'M36.500 49A13.500 13.500 0 0 1 63.500 49Z' : 'M32.500 43A17.500 17.500 0 0 1 67.500 43Z'} fill={t.cap} />
            <path d={child ? 'M36.500 49H63.500' : 'M32.500 43H67.500'} stroke="#d8d1c3" strokeWidth="2" />
          </>
        )}
      </g>
    </svg>
  )
}

// Picks the picture for a teacher from their gender
export const teacherKind = (gender) => (gender === 'male' ? 'male' : 'female')
