import { isPaintedDistrict, placeByKey } from './district.js'

// Null follows the workshop. Once a player touches the sky, their choice
// controls the street, even if the letter already contains a rainy scene.
export const isRaining = (s) => s.townRain ?? (s.effects || []).includes('rain')
export const onStreet = (s) => s.zone === 'town' && !s.shop
const spots = () =>
  isPaintedDistrict()
    ? [
        [4.35, 0.36],
        [-4.05, 0.7],
        [0, 0.5],
        [7.4, 0.68],
        [-7.2, 0.25],
      ]
    : [
        [5.05, -1.55],
        [-4.3, -1.2],
        [10.65, 0.1],
        [-11.3, -0.7],
        [1.45, 1.72],
      ]
export const meetingSpot = (s) => s.rainMeet?.spot ?? spots()[0]
export const rainSide = (s, i) => (i === (s.rainMeet?.left ?? 0) ? -1 : 1)

// Look for a clear stretch of pavement. The normal crowd solver leaves
// extra depth around a player so heads remain readable at a low angle.
function clearSpot(s, skip) {
  const places = spots()
  const others = [...s.players, ...s.world.people.slice(2).filter((n) => !n.room)]
  const space = ([x, z]) => Math.min(...others.map((n) => Math.hypot(n.x - x, 0.32 * (n.z - z))))
  const free = places.filter((p) => !skip || skip[0] !== p[0])
  return free.find((p) => space(p) > 2.5) ?? free.sort((a, b) => space(b) - space(a))[0]
}
export const umbrellaOwners = ['陈屿', '林夏']
export const umbrellaColors = ['蓝伞', '杏黄伞']
export const openTime = 0.48
export const foldTime = 0.78
export const canShare = (s) => s.rainMeet?.taken != null && s.t - s.rainMeet.takenAt >= foldTime
export const pairDistance = (s) => {
  const [a, b] = s.world.people
  return a.room || b.room ? Infinity : Math.hypot(a.x - b.x, a.z - b.z)
}

export function startRain(s) {
  // Room positions are local. Use the street doorway to keep the canopies
  // on their approach sides, avoiding a crossover before the choice.
  const entryX = (n) => placeByKey[n.room]?.ax ?? n.x
  const [chen, lin] = s.world.people
  s.townRain = true
  s.rainMeet = {
    spot: clearSpot(s),
    left: entryX(chen) <= entryX(lin) ? 0 : 1,
    since: s.t,
    taken: null,
    takenAt: null,
    sharedAt: null,
    returned: null,
    returnedAt: null,
  }
  s.world.replan = true
}

export function clearRain(s) {
  s.townRain = false
  s.rainMeet = null
  s.world.replan = true
}

// The pair walk out through the actual shop doors. The person with the
// remaining umbrella crosses most of the gap to cover the one caught out.
export function rainPlan(s, n) {
  if (!s.rainMeet || n.i > 1) return false
  const [cx, z] = meetingSpot(s)
  const close = canShare(s)
  const side = rainSide(s, n.i)
  const bias = close ? rainSide(s, s.rainMeet.taken) * 0.38 : 0
  n.plan = 1
  n.goalRoom = null
  n.goalPos = [cx + bias + side * (close ? 0.447 : 1.3), z]
  n.face = -side * 0.65
  if (close) {
    n.intent =
      s.rainMeet.taken === n.i
        ? '往' + umbrellaOwners[1 - n.i] + '的伞下靠了靠'
        : '把' + umbrellaColors[n.i] + '往' + umbrellaOwners[1 - n.i] + '那边偏'
  } else {
    n.intent = n.i ? '带着杏黄伞找一个画桥的角度' : '带上蓝伞，别让相机沾水'
  }
  return true
}

export function canTake(s) {
  const m = s.rainMeet
  return (
    !!m &&
    !s.umbrellaTag &&
    onStreet(s) &&
    m.taken == null &&
    s.t - (m.returnedAt ?? m.since) >= openTime &&
    !s.world.people[0].room &&
    !s.world.people[1].room
  )
}

export function takeUmbrella(s, who) {
  if ((who !== 0 && who !== 1) || !canTake(s)) return false
  // Reserve one real umbrella synchronously. A second key or queued click in
  // this frame cannot remove the other, hand this one back or score twice.
  Object.assign(s.rainMeet, {
    taken: who,
    takenAt: s.t,
    closing: false,
    sharedAt: null,
    returned: null,
    returnedAt: null,
  })
  return true
}

export function returnUmbrella(s) {
  const m = s.rainMeet
  if (!m || s.umbrellaTag || !onStreet(s) || m.taken == null) return false
  Object.assign(m, { returned: m.taken, returnedAt: s.t, taken: null, takenAt: null, closing: false, sharedAt: null })
  s.world.replan = true
  return true
}

// This runs after locomotion. Reserving a canopy alone never completes a wish.
export function rainStep(s) {
  const m = s.rainMeet
  if (!m || m.taken == null || m.sharedAt != null || !canShare(s)) return false
  if (!m.closing) {
    m.closing = true
    m.checkedAt = s.t
    s.world.replan = true
  }
  if (!onStreet(s)) return false
  if (pairDistance(s) > 1.04) {
    if (s.t - m.checkedAt > 3.5) {
      const [x, z] = m.spot
      const busy = [...s.players, ...s.world.people.slice(2)].some(
        (n) => !n.room && Math.hypot(n.x - x, (n.z - z) * 0.32) < 2.08,
      )
      if (busy) {
        m.spot = clearSpot(s, m.spot)
        s.world.replan = true
      }
      m.checkedAt = s.t
    }
    return false
  }
  m.sharedAt = s.t
  return true
}
