// The decorative pieces around the hero, and the scroll-in helper.

// Same sky every time: positions come from a fixed sequence, not Math.random.
const sky = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 377) % 1440,
  y: (i * 191) % 560,
  r: 0.8 + ((i * 7) % 5) * 0.35,
  d: ((i * 13) % 40) / 10,
}))

export const NightSky = () => (
  <div className="sky" aria-hidden="true">
    <svg viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice">
      {sky.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} className={i % 4 ? undefined : 'blink'} style={i % 4 ? undefined : { '--d': `${s.d}s` }} />)}
    </svg>
    <i className="shoot" /><i className="shoot two" />
  </div>
)

export const Lantern = ({ className }) => (
  <svg className={`lantern ${className}`} viewBox="0 0 60 190" aria-hidden="true">
    <path d="M30 0v78" stroke="#ffc20e" strokeWidth="1.500" />
    <circle className="halo" cx="30" cy="126" r="30" fill="#f9c74f" />
    <path d="M30 76c10 6 15 12 16 20H14c1-8 6-14 16-20Z" fill="#ffc20e" />
    <path d="M14 100h32l5 18-9 34H18l-9-34Z" fill="#fff0c2" />
    <path d="M14 100h32l5 18-9 34H18l-9-34ZM30 100v52M14 100l8 18-4 34M46 100l-8 18 4 34M9 118h42" fill="none" stroke="#c9982f" strokeWidth="2" strokeLinejoin="round" />
    <path d="M16 152h28l-4 9H20Z" fill="#ffc20e" /><path d="M30 161v14" stroke="#ffc20e" strokeWidth="2" /><circle cx="30" cy="178" r="3.500" fill="#ffc20e" />
  </svg>
)

const dome = (x, w, h) => `M${x} 130V${100 - h * 0.25}h${w * 0.06}c${-w * 0.08} ${-h * 0.45} ${w * 0.3} ${-h * 0.5} ${w * 0.44} ${-h * 0.85}c${w * 0.14} ${h * 0.35} ${w * 0.52} ${h * 0.4} ${w * 0.44} ${h * 0.85}h${w * 0.06}V130Z`
const tower = (x, h) => `M${x} 130V${112 - h}l7-16 7 16v${h + 18}ZM${x - 3} ${124 - h}h20v5h-20Z`
const blocks = 'M0 130V106h1440v24ZM150 112V92h110v20ZM520 112V88h130v24ZM890 112V94h120v18ZM1240 112V90h120v22Z'

// Rooftops in the colour of the section below, so the sky ends in a skyline.
export const Skyline = () => (
  <svg className="skyline" viewBox="0 0 1440 124" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d={[blocks, dome(40, 96, 56), tower(18, 70), tower(276, 50), dome(330, 150, 84), tower(310, 84), tower(488, 84), dome(690, 90, 52), tower(800, 66), dome(1040, 160, 88), tower(1020, 88), tower(1206, 88), dome(1372, 80, 50)].join('')} />
  </svg>
)

export const SpinStar = ({ className }) => (
  <svg className={`spinstar ${className}`} viewBox="0 0 200 200" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="2">
      {[70, 52, 34].map((h) => <g key={h}><rect x={100 - h} y={100 - h} width={h * 2} height={h * 2} /><rect x={100 - h} y={100 - h} width={h * 2} height={h * 2} transform="rotate(45 100 100)" /></g>)}
    </g>
  </svg>
)

// Props for anything that should appear on scroll; i staggers neighbours.
export const reveal = (i = 0, style) => ({ 'data-r': '', style: { '--i': i, ...style } })
