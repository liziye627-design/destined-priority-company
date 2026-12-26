import { graduation } from './graduation.js'
import { residents } from './residents.js'
import { partners } from './partners.js'
import { townsfolk } from './townsfolk.js'
import { saturday, combinations } from './saturday.js'

export const script = [...graduation, ...residents, ...partners, ...townsfolk, ...saturday]
export const registry = new Map(script.map((row) => [row.id, row]))
export const titles = {
  A: '毕业日',
  F: '白山茶',
  M: '一盏灯',
  P: '给搭档',
  S: '给自己',
  T: '散步',
  R: '回礼',
  B: '第七个周六',
}
export const entries = ['A01', 'B01', 'F01', 'M01', 'P01', 'S01', 'T01', 'R01', 'B23']
export const saveKey = 'river.reels.v1'
const photos = ['none', 'posed', 'gaze', 'cat', 'glass', 'hand', 'cut']
const camera = {
  negative: 'none',
  print: 'none',
  roll: [],
  hasPrevious: false,
  rainLine: false,
  missed: false,
  frames: 0,
}
const origin = {
  ...camera,
  flowerPaper: false,
  old: 'none',
  stagePrint: 'none',
  reprint: false,
  badge: 'thread',
  late: false,
  rain: false,
  hasGift: false,
  photo: false,
  cloth: false,
  ticket: false,
  tea: false,
  yarn: false,
  handle: false,
  apron: false,
  lent: false,
  soda: 'none',
  lastFlower: false,
  self: 'none',
  posted: false,
  sleeve: 'none',
  first: -1,
  pending: '',
  sent: '',
  keepsake: '',
}
const breakfast = {
  asked: false,
  coin: false,
  positions: [0, 0],
  corner: false,
  clip: false,
  clipUsed: false,
  stable: false,
  assist: false,
  heldMeal: false,
  noise: '',
  recorded: false,
  display: false,
  variation: '',
  sent: '',
  pending: '',
  keepsake: '',
  stool: 'none',
}

// Import only publicly established facts. A generic "photo" never invents a
// shoulder, a fourth beat, a signed letter, an appointment or a relationship.
export function letterFacts(letters = [], delivered = []) {
  const record = letters.find((r) => r.id === 0 && r.effects?.includes('photo'))
  const has = (id) => delivered.includes(id) || letters.some((r) => r.id === id)
  return {
    old: record ? (['cat', 'glass'].includes(record.printKind) ? record.printKind : 'posed') : 'none',
    hasGift: !!record || has(1) || has(2),
    photo: !!record,
    cloth: has(1),
    ticket: has(2),
  }
}
export function initial(letters, delivered) {
  return {
    v: 1,
    at: 'shelf',
    beat: 0,
    facts: { ...origin, ...breakfast, ...letterFacts(letters, delivered) },
    seen: [],
    history: [],
  }
}
export function restore(data, letters = [], delivered = []) {
  const base = initial(letters, delivered)
  if (
    data?.v !== 1 ||
    !(registry.has(data.at) || data.at === 'shelf') ||
    !data.facts ||
    !photos.includes(data.facts.old) ||
    !Array.isArray(data.seen) ||
    !Array.isArray(data.history)
  )
    return base
  const facts = { ...base.facts, ...data.facts }
  if (!photos.includes(facts.stagePrint)) return base
  if (data.facts.stagePrint === undefined && data.seen.some((id) => id === 'A12' || id === 'A13'))
    facts.stagePrint = facts.old
  for (const k of ['photo', 'cloth', 'ticket', 'hasGift']) facts[k] ||= base.facts[k]
  if (facts.old === 'none') facts.old = base.facts.old
  if (!photos.includes(facts.print) || !photos.includes(facts.negative) || facts.negative === 'cut')
    return base
  if (!Number.isInteger(facts.frames) || facts.frames < 0 || facts.frames > 3) return base
  if (
    !Array.isArray(facts.roll) ||
    facts.roll.length > 36 ||
    facts.roll.some(
      (f) =>
        !f ||
        !photos.includes(f.negative) ||
        ['cut', 'none'].includes(f.negative) ||
        typeof f.rainLine !== 'boolean' ||
        (f.rainLine && f.negative !== 'hand'),
    )
  )
    return base
  // A rotated negative must never write unrelated fields from local storage.
  facts.roll = facts.roll.map(({ negative, rainLine }) => ({ negative, rainLine }))
  facts.hasPrevious = facts.roll.length > 1
  if (
    !Array.isArray(facts.positions) ||
    facts.positions.length !== 2 ||
    !facts.positions.every((x) => Number.isInteger(x) && x >= 0 && x <= 2)
  )
    return base
  if (!['', 'B18', 'B19', 'B20'].includes(facts.pending)) return base
  if (facts.sent !== '' && !combinations.some((x) => x.id === facts.sent)) return base
  if (facts.pending && !combinations.some((x) => x.id === facts.sent && x.next === facts.pending)) return base
  const state = {
    ...base,
    at: data.at,
    facts,
    seen: data.seen.filter((id) => registry.has(id)).slice(-script.length),
    history: data.history.filter((x) => x && registry.has(x.id) && typeof x.action === 'string').slice(-80),
  }
  if (!Number.isSafeInteger(data.beat) || data.beat < 0) return base
  if (state.at !== 'shelf' && (!linesOf(state).length || !actionsOf(state).length)) return base
  state.beat = Math.min(data.beat, linesOf(state).length)
  return state
}
export const matches = (facts, test) =>
  Object.entries(test || {}).every(([key, x]) =>
    Array.isArray(x) ? x.includes(facts[key]) : facts[key] === x,
  )
export function linesOf(state) {
  return registry.get(state.at)?.lines.filter((row) => matches(state.facts, row.test)) || []
}
export function actionsOf(state) {
  return registry.get(state.at)?.choices.filter((action) => matches(state.facts, action.test)) || []
}
export function startStory(state, id, context = {}) {
  if (!entries.includes(id)) throw new Error('未知剧场入口 ' + id)
  const facts = { ...state.facts, late: !!context.late, rain: !!context.rain }
  if (context.old && photos.includes(context.old)) {
    // Only the theatrical print can contain a cropped hand. Looking at a
    // different game letter must not make the same negative printable again.
    if (context.old === 'cut' && facts.stagePrint !== 'cut' && facts.old !== 'cut') facts.reprint = false
    facts.old = context.old
    facts.photo = context.old !== 'none'
    facts.hasGift = facts.photo || facts.cloth || facts.ticket
  }
  return enter({ ...state, facts }, id)
}
function enter(state, id) {
  const node = registry.get(id)
  if (!node && id !== 'shelf') throw new Error('剧本断页 ' + id)
  const facts = { ...state.facts }
  if (id === 'B01') Object.assign(facts, breakfast)
  if (id === 'B06') facts.assist = false
  if (id === 'M01') Object.assign(facts, { fish: false, bowl: false })
  if (id === 'A01') Object.assign(facts, camera, { badge: 'thread' })
  if (id === 'A05' && state.at !== 'A05') Object.assign(facts, camera)
  if (id === 'A07r') {
    facts.roll = [...facts.roll.slice(1), facts.roll[0]]
    const previous = facts.roll[0]
    if (previous) Object.assign(facts, previous)
  }
  if (node?.deliver) {
    facts.hasGift = true
    if (node.deliver === 'photo') {
      facts.photo = true
      facts.old = facts.print
      facts.stagePrint = facts.print
      facts.reprint = false
    } else if (['flower', 'shoes'].includes(node.deliver)) facts.cloth = true
    else facts.ticket = true
  }
  if (node?.delivered) {
    facts.sent = node.delivered
    facts.pending = combinations.find((x) => x.id === facts.sent).next
  }
  if (node?.keepsake) {
    facts.keepsake = node.keepsake
    facts.pending = ''
  }
  if (id === 'B21') facts.pending = ''
  if (['R02', 'R03', 'R04'].includes(id)) facts.visitor = { R02: 'photo', R03: 'cloth', R04: 'ticket' }[id]
  const seen = node ? [...new Set([...state.seen, id])] : state.seen
  return { ...state, at: id, beat: 0, facts, seen }
}
// Choices are resolved from the current scene, never from an arbitrary target
// supplied by a button, bookmark or voice response.
export function chooseAction(state, index, player) {
  const node = registry.get(state.at)
  if (!node || state.beat !== linesOf(state).length || !Number.isInteger(index)) return state
  const next = actionsOf(state)[index]
  if (!next || (next.owner !== undefined && next.owner !== player)) return state
  if (node.duet && state.facts.assist && index < 6) return state
  const history = [...state.history, { id: node.id, action: next.label }].slice(-80)
  const facts = { ...state.facts, ...next.set }
  if (node.duet && index < 9) facts.positions = [Math.floor(index / 3), index % 3]
  // Changing paper or going back to a print cannot create another exposure.
  if (next.set?.negative) {
    const exposure = { negative: next.set.negative, rainLine: !!next.set.rainLine }
    Object.assign(facts, exposure)
    facts.roll = [exposure, ...facts.roll].slice(0, 36)
    facts.hasPrevious = facts.roll.length > 1
    facts.missed = false
  }
  if (next.set?.negative || next.set?.missed) facts.frames = (facts.frames % 3) + 1
  return enter({ ...state, facts, history }, next.to)
}
export function progress(state, skip = false) {
  const limit = linesOf(state).length
  return { ...state, beat: skip ? limit : Math.min(limit, state.beat + 1) }
}
export function choosePair(state, photo, paper, gap = false) {
  if (!registry.get(state.at)?.duet || ![photo, paper].every((x) => Number.isInteger(x) && x >= 0 && x < 3))
    return state
  if (state.facts.assist && photo !== 2) return state
  const value = chooseAction(state, gap ? 9 : 3 * photo + paper)
  if (value !== state && gap) value.facts.positions = [photo, paper]
  return value
}
export function fromGame(state, record, letters = []) {
  const context = { late: record.late, rain: record.effects?.includes('rain') }
  const duo = [record, ...letters].some((r) => r.duoSeal || r.highFives > 0 || r.passes > 0)
  const id = ['A01', 'F01', 'M01', duo ? 'P01' : 'S01'][record.id]
  // A trip into the full script is an optional reconstruction of that night.
  // Keep a handle to the *actual* print for a direct Saturday start.
  if (record.id === 0 && record.effects?.includes('photo')) context.old = letterFacts([record]).old
  return startStory(state, id, context)
}
