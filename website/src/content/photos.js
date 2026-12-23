// Built-in pictures (all illustrations, no photos).
// Flat, faceless illustrations (drawn for this site, 800 x 600 SVG): the academy wants no faces and online classes.
// The Tarbiyah module views are drawn the same way (900 x 600 SVG), places with no people.
// To change one, replace its file in src/assets/photos and the words here.
import girl from '../assets/photos/girl.svg'
import dua from '../assets/photos/dua.svg'
import boy from '../assets/photos/boy.svg'
import boys from '../assets/photos/boys.svg'
import circle from '../assets/photos/circle.svg'
import father from '../assets/photos/father.svg'
import laptop from '../assets/photos/laptop.svg'
import teacher from '../assets/photos/teacher.svg'
import family from '../assets/photos/family.svg'
import stand from '../assets/photos/stand.svg'
import garden from '../assets/photos/garden.svg'
import ship from '../assets/photos/ship.svg'
import desert from '../assets/photos/desert.svg'
import river from '../assets/photos/river.svg'
import madinah from '../assets/photos/madinah.svg'
import stars from '../assets/photos/stars.svg'

// Illustrations (the old names are kept, so content that points to them still works)
export const art = {
  girl: { src: girl, alt: 'A girl in a live online class: the ark of Hazrat Nuh sails on her screen, the teacher in a small square' },
  boys: { src: boys, alt: 'A boy in an online Quran class: Alif, Ba and Ta on his screen, the teacher in a small square' },
  boy: { src: boy, alt: 'A boy in an online Quran class: Alif, Ba and Ta on his screen, the teacher in a small square' },
  stand: { src: stand, alt: 'A sister reading the Quran in an online class, the teacher in a small square on the screen' },
  circle: { src: circle, alt: 'Two children watching a story on a laptop together' },
  father: { src: father, alt: 'A child making dua under a starry window' },
  laptop: { src: laptop, alt: 'A boy waving to his teacher on a video call' },
  teacher: { src: teacher, alt: 'A teacher holding the Quran beside a mosque' },
  family: { src: family, alt: 'A father and daughter in an online class together' },
  dua: { src: dua, alt: 'A mosque under bunting, a crescent moon and stars' },
}

// One view for each Tarbiyah module (900 x 600)
export const views = {
  garden: { src: garden, alt: 'A green garden with trees and flowers under the sun' },
  ship: { src: ship, alt: 'A wooden ark on the waves, a dove flying above' },
  desert: { src: desert, alt: 'A tent and palm trees in the desert under the moon and stars' },
  river: { src: river, alt: 'A little basket floating on a river between the reeds' },
  madinah: { src: madinah, alt: 'Masjid an-Nabawi with its green dome, minarets and palm trees' },
  stars: { src: stars, alt: 'Four bright stars and a lantern above green hills' },
}

// Content from the database names built-in photos as "asset:girl", "asset:ship" and so on.
export const assets = { ...art, ...views }
