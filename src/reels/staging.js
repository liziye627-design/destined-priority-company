import { people } from './scene.js'

// Only place people who are actually present in the room. The other end of
// a call is a voice, a letter or a drawing until the curtain has been pulled.
const single = {
  A03: 1,
  A05: 1,
  F01: 2,
  F02: 3,
  F04: 2,
  F07: 3,
  M01: 4,
  M02: 5,
  M02a: 5,
  M03: 4,
  M04: 5,
  M04p: 4,
  M06: 4,
  R02: 0,
  B01: 0,
  B02: 0,
  B03b: 0,
  B03c: 0,
  B04: 0,
  B04a: 0,
  B05: 0,
  B06: 0,
  B21: 0,
  B22: 0,
  B22b: 0,
  B22c: 0,
  B22a: 1,
  B26: 0,
  B26a: 0,
  B26c: 0,
}
export function stage(row, art) {
  const { id, place } = row
  let present = [],
    drawing = false
  if (id in single) present = [single[id]]
  else if (row.pair !== undefined) present = [row.pair * 2, row.pair * 2 + 1]
  else if (id === 'R03') present = [2, 3]
  else if (id === 'R04') present = [4, 5]
  else if (id === 'A06t') present = [0, 1]
  else if (/^B(0[78]|09|1\d|20)/.test(id)) {
    present = [0, 1]
    drawing = true
  } else if (id[0] === 'T')
    present = [...new Set(row.lines.map((l) => people.indexOf(l.speaker)).filter((index) => index >= 0))]
  const { plates } = art.reels
  const colors = {
    dark: 'red',
    kiosk: 'cool',
    station: 'cool',
    kitchen: 'dark',
    window: 'blue',
    attic: 'loft',
    desk: 'warm',
    home: 'loft',
  }
  let bg = plates[place] || plates.quay
  if (['attic', 'home'].includes(place)) bg = art.intro.attic
  if (['desk', 'kitchen'].includes(place)) bg = art.intro.desk
  if (place === 'dark') bg = plates.post
  if (place === 'phone') bg = plates.florist
  if (place === 'handsets') bg = plates.noodles
  return { present, drawing, bg, tone: colors[place] || 'natural' }
}
export function soundOf(row, line) {
  if (line.speaker) return
  const text = line.text
  if (/咔嚓|快门才响/.test(text)) return 'snap'
  if (/拨通|电话.*响/.test(text)) return 'telephone'
  if (/船笛|长笛/.test(text)) return 'boat'
  if (/咔哒|扣好|夹子|合上了/.test(text)) return 'latch'
  if (/画下|铅笔|一笔/.test(text)) return 'pencil'
  if (/夹进|装入|塞进|折成|信封|纸条/.test(text)) return 'paper'
}

// Use the authored beat, not an index in the filtered, currently visible
// lines. The same tape is played when opening the shop a second time.
export function effectOf(row, line) {
  if (line.speaker) return
  if ((row.id === 'B19a' || row.id === 'B25') && line.test?.noise) return line.test.noise
  const cue = row.id + '-' + (row.lines.indexOf(line) + 1)
  return {
    'A06d-5': 'bird',
    'A07-1': 'knock',
    'A12-6': 'boat',
    'B01-9': 'stool',
    'B12r-6': 'fizz',
    'B21-9': 'ring',
    'B22-11': 'hinge',
    'B25a-2': 'return',
  }[cue]
}
