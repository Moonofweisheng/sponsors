import { createHash } from 'node:crypto'

// Abstract mini-mascots for records with no supplied avatar.
// Seeded only by their public display label or public profile link, not facts about a person.
const palettes = [
  ['#E2EBFF','#668DF5','#173D91','#B4CCFF'],
  ['#D8F4EC','#36B69F','#195B58','#ADE7D6'],
  ['#FFEDCF','#F1AA4B','#884822','#FFE0A0'],
  ['#FCE1E9','#F07098','#903856','#FFC5D4'],
  ['#E7E3FF','#927CE3','#4A357F','#C7BDF9'],
  ['#FFE3D5','#ED9062','#92452F','#FFC4AD'],
  ['#D9EFFA','#51ADD6','#205D89','#A9DFF2'],
  ['#E9F3D7','#8BB85B','#466B32','#D1E8A4'],
  ['#F2E4D5','#BD8B6B','#6D473B','#E8CAB4']
]

const heads = [
  'M48 16 C69 16 81 29 81 52 C81 73 68 83 48 83 C28 83 15 72 15 52 C15 29 27 16 48 16Z',
  'M28 18 H68 Q81 18 81 33 V67 Q81 81 67 81 H29 Q15 81 15 67 V33 Q15 18 28 18Z',
  'M17 37 L17 15 L37 27 Q48 23 59 27 L79 15 L79 55 Q79 80 48 81 Q17 80 17 55Z',
  'M48 13 Q57 13 67 25 L78 39 Q87 52 76 68 L63 80 Q48 90 33 80 L20 68 Q9 52 18 39 L29 25 Q39 13 48 13Z',
  'M18 40 Q18 18 38 18 Q48 18 54 26 Q68 18 77 31 Q85 42 79 58 Q74 81 48 81 Q18 81 18 60Z',
  'M18 48 Q18 26 39 22 L39 15 Q48 8 57 15 L57 22 Q78 26 78 48 V58 Q78 80 48 80 Q18 80 18 58Z',
]

// Pure SVG geometry; no remote image requests, fonts, or generated personal likeness.
export function miniAvatar(seed, cx, cy, radius) {
  const h = createHash('sha256').update(String(seed)).digest()
  const [bg, main, ink, light] = palettes[h[0] % palettes.length]
  const head = heads[h[1] % heads.length]
  const y = 43 + h[2] % 5
  const eyeGap = 12 + h[3] % 4
  const eyes = h[4] % 3 === 0
    ? `<rect x="${48-eyeGap-3.5}" y="${y-5}" width="7" height="13" rx="3.5" fill="${ink}"/><rect x="${48+eyeGap-3.5}" y="${y-5}" width="7" height="13" rx="3.5" fill="${ink}"/>`
    : h[4] % 3 === 1
      ? `<path d="M${48-eyeGap-5} ${y+2} q5 -8 10 0 M${48+eyeGap-5} ${y+2} q5 -8 10 0" fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round"/>`
      : `<circle cx="${48-eyeGap}" cy="${y}" r="4.6" fill="${ink}"/><circle cx="${48+eyeGap}" cy="${y}" r="4.6" fill="${ink}"/>`
  const mouth = h[5] % 4 === 0
    ? `<circle cx="48" cy="60" r="3.6" fill="${ink}"/>`
    : h[5] % 4 === 1
      ? `<path d="M42 59 q6 7 12 0" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
      : h[5] % 4 === 2
        ? `<path d="M43 61 h10" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`
        : `<path d="M41 58 q7 12 14 0z" fill="${ink}"/>`
  const detail = h[6] % 5 === 0
    ? `<path d="M38 27 Q48 21 58 27" fill="none" stroke="${light}" stroke-width="5" stroke-linecap="round"/>`
    : h[6] % 5 === 1
      ? `<circle cx="25" cy="54" r="3.5" fill="${light}"/><circle cx="71" cy="54" r="3.5" fill="${light}"/>`
      : h[6] % 5 === 2
        ? `<path d="M44 26 L48 21 L52 26 L48 31Z" fill="${light}"/>`
        : h[6] % 5 === 3
          ? `<rect x="38" y="25" width="20" height="5" rx="2.5" fill="${light}"/>`
          : `<circle cx="48" cy="28" r="3.8" fill="${light}"/>`
  return `<g data-fallback-avatar="mini-mascot" transform="translate(${cx-radius},${cy-radius}) scale(${radius/48})"><circle cx="48" cy="48" r="48" fill="${bg}"/><path d="M22 87 Q48 72 74 87" fill="${light}"/><path d="${head}" fill="${main}"/><rect x="25" y="34" width="46" height="27" rx="13.5" fill="${light}" opacity=".42"/>${eyes}${mouth}${detail}</g>`
}
