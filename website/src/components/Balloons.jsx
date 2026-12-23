// Arabic letters as shiny brown helium balloons, floating free: no ribbons, and only on the home page (client, 22 Dec 2026).
// The pictures and their sizes come from tools/balloons.cjs; run it again to change the colour or add letters.
import sizes from '../assets/balloons/balloons.json'
import alif from '../assets/balloons/alif.webp'
import ba from '../assets/balloons/ba.webp'
import jim from '../assets/balloons/jim.webp'
import dal from '../assets/balloons/dal.webp'
import nun from '../assets/balloons/nun.webp'
import mim from '../assets/balloons/mim.webp'
import waw from '../assets/balloons/waw.webp'
import sin from '../assets/balloons/sin.webp'

const pics = { alif, ba, jim, dal, nun, mim, waw, sin }

// Where each one floats is in styles.css (".heroart .bal")
export default function Balloons() {
  return (
    <div className="heroart" role="img" aria-label="Arabic letters as shiny brown balloons, floating in the air">
      {Object.keys(pics).map((name, i) => (
        <span key={name} className={`bal ${name}`} style={{ '--i': i }}>
          <i><img src={pics[name]} width={sizes[name].w} height={sizes[name].h} alt="" fetchPriority={name === 'ba' ? 'high' : undefined} /></i>
        </span>
      ))}
    </div>
  )
}
