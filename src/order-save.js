import { wishes } from './story.js'
import { validDetail } from './shifts/ledger.js'

// Placing the capsule starts an order. Store latched work, never pending
// pointer routes, a half-pressed needle or an open performance.
const flags = [
  'paper',
  'wax',
  'sealed',
  'loose',
  'rescued',
  'linked',
  'duoSeal',
  'negativeAligned',
  'camelliaWax',
  'clockHushed',
  'pierBoostUsed',
  'bellBoostUsed',
  'floristBlessUsed',
]
const counts = ['water', 'bellCount', 'highFives', 'passes', 'failed', 'hotPasses', 'doubleSwaps']
export function orderSave(s) {
  if (!['tune', 'arrange'].includes(s.phase) || !wishes[s.id]) return null
  // Held items in transit are restored at the receiving end. The street parcel
  // has its own receipt. On the boat the real letter is in the dock locker.
  const items = s.zone === 'ferry' ? [...s.deck.locker] : s.players.map((p) => p.held)
  if (s.pass && s.zone !== 'ferry') {
    items[s.pass.to] = s.pass.a
    items[s.pass.from] = s.pass.b
  }
  const copy = {
    last: s.letters[0]?.no || 0,
    id: s.id,
    phase: s.phase,
    needle: s.needle,
    power: s.power,
    remaining: s.remaining,
    effects: [...s.effects],
    townRain: s.townRain,
    rainHolder: s.rainHolder,
    items: items.map((i) => ([4, 5, 6, 8].includes(i) ? i : null)),
    heating: s.heating,
    waxTime: s.waxTime,
    playerNote: s.playerNote,
    printKind: s.printKind || '',
    detail: s.detail,
    aboard: s.zone === 'ferry',
  }
  for (const key of [...flags, ...counts]) copy[key] = s[key]
  return copy
}

export function restoreOrder(s, raw) {
  const tuning = raw?.phase === 'tune'
  const star = raw?.id === 3 && tuning && [0, 1, 2].every((i) => s.delivered.includes(i))
  if (
    s.phase !== 'pick' ||
    s.id !== null ||
    !raw ||
    raw.last !== (s.letters[0]?.no || 0) ||
    (!tuning && raw.phase !== 'arrange' && raw.phase !== undefined) ||
    (star
      ? raw.remaining !== null
      : ![0, 1, 2].includes(raw.id) ||
        !Number.isFinite(raw.remaining) ||
        raw.remaining < 0 ||
        raw.remaining > 300) ||
    !Array.isArray(raw.items) ||
    raw.items.length !== 2 ||
    !Array.isArray(raw.effects) ||
    !flags.every((k) => typeof raw[k] === 'boolean') ||
    typeof raw.aboard !== 'boolean'
  )
    return false
  const items = raw.items.filter((i) => i !== null)
  if (!items.every((i) => [4, 5, 6, 8].includes(i)) || new Set(items).size !== items.length) return false
  const effects = [
    ...new Set(raw.effects.filter((k) => typeof k === 'string' && Object.hasOwn(wishes[raw.id].replies, k))),
  ]
  if (
    tuning &&
    (typeof raw.needle !== 'boolean' ||
      !Number.isFinite(raw.power) ||
      raw.power < 0 ||
      raw.power > 1 ||
      (raw.needle && raw.power === 1) ||
      effects.length ||
      items.length ||
      raw.paper ||
      raw.wax ||
      raw.heating ||
      raw.loose ||
      raw.playerNote)
  )
    return false
  if (
    raw.sealed !== items.includes(6) ||
    (raw.sealed && (!raw.paper || !raw.wax || effects.length === 0)) ||
    (items.includes(4) && (raw.paper || raw.loose)) ||
    (raw.paper && raw.loose) ||
    (items.includes(8) && (raw.id !== 1 || !effects.includes('flower') || raw.camelliaWax)) ||
    items.includes(5) !== raw.waxTime > 0 ||
    (raw.heating && (items.includes(5) || raw.wax)) ||
    ((raw.aboard || raw.wax) && (raw.heating || items.includes(5))) ||
    !Number.isFinite(raw.heating) ||
    raw.heating < 0 ||
    !Number.isFinite(raw.waxTime) ||
    raw.waxTime < 0
  )
    return false
  // Resume the scene printed on the letter, never a half-finished grab.
  const rainHolder = raw.id === 0 && effects.includes('rain') && [0,1].includes(raw.rainHolder) ? raw.rainHolder : null
  for (const key of flags) s[key] = raw[key] === true
  for (const key of counts) s[key] = Number.isSafeInteger(raw[key]) ? Math.max(0, Math.min(raw[key], 100000)) : 0
  Object.assign(s, {
    phase: tuning ? 'tune' : 'arrange',
    townRain: typeof raw.townRain === 'boolean' ? raw.townRain : null,
    rainHolder,
    sharedUmbrella: rainHolder != null,
    id: raw.id,
    remaining: raw.remaining,
    effects,
    detail: !tuning && effects.includes(['photo','flower','lamp'][raw.id]) &&
      (raw.id !== 0 || raw.negativeAligned) ? validDetail(raw.id, raw.detail) : null,
    needle: tuning ? raw.needle : true,
    power: tuning ? raw.power : 1,
    heating: s.wax ? 0 : Math.max(0, Math.min(raw.heating, s.camelliaWax ? 18 : 11)),
    waxTime: items.includes(5) ? Math.min(raw.waxTime, 30) : 0,
    printKind: ['cat', 'posed', 'glass'].includes(raw.printKind) ? raw.printKind : null,
    playerNote: typeof raw.playerNote === 'string' ? raw.playerNote.slice(0, 22) : '',
    water: Math.min(s.water, 3),
  })
  s.gust = s.loose ? s.t - 1.2 : null
  if (s.remaining === 0) s.departed = s.t
  for (const p of s.players) p.held = raw.items[p.i]
  s.world.replan = true
  return true
}
