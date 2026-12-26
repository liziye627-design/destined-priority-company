import { isRaining, onStreet } from './rain.js'

export const takeRange = 3.18
export const keepSeconds = 5
export const winPoints = 3
export const flightSeconds = 0.41
const clashSeconds = 0.085
export const hatName = ['红帽', '蓝帽']
export const distance = (s) => Math.hypot(s.players[0].x - s.players[1].x, s.players[0].z - s.players[1].z)
export const inReach = (s) => distance(s) <= takeRange
export const wetPlayer = (s) => (s.umbrellaTag?.holder == null ? null : 1 - s.umbrellaTag.holder)

// Each intern always retains their original umbrella unless the partner has
// both. This state never writes to p.held, the quest parcel, or the NPC bag.
export function startTag(s) {
  if (!onStreet(s) || s.pass || s.players.some((p) => p.work)) return false
  s.umbrellaTag = {
    holder: null,
    scores: [0, 0],
    winner: null,
    request: null,
    flight: null,
    lockUntil: s.t + 0.38,
    since: s.t,
    opensAt: s.t,
    scored: false,
    line: '',
    until: 0,
  }
  return true
}
export function resetCanopies(s) {
  const tag = s.umbrellaTag
  if (!tag) return
  Object.assign(tag, {
    holder: null,
    request: null,
    flight: null,
    lockUntil: s.t + 0.38,
    since: s.t,
    opensAt: s.t,
    scored: false,
    line: '',
    until: 0,
  })
}
export function tagAction(s, i) {
  const t = s.umbrellaTag
  if (!t || t.holder == null) return '拿走对方的伞'
  if (t.holder === i) return '还给' + hatName[1 - i]
  return '抢回我的伞'
}
function shout(s, text, seconds = 1.25) {
  s.umbrellaTag.line = text
  s.umbrellaTag.until = s.t + seconds
}
function score(s, i, line) {
  const t = s.umbrellaTag
  t.scores[i]++
  if (t.scores[i] >= winPoints) t.winner = i
  shout(s, line + '　+1 ★', 1.35)
}
export function pressTag(s, i) {
  const tag = s.umbrellaTag
  if ((i !== 0 && i !== 1) || !tag || tag.winner != null || !onStreet(s) || !isRaining(s) || s.t < tag.lockUntil)
    return false
  if (tag.holder !== i && !inReach(s)) {
    shout(s, hatName[i] + '，再靠近一点！', 0.85)
    return false
  }
  if (tag.holder == null) {
    if (tag.request) {
      if (tag.request.by === i) return false
      tag.request = null
      tag.lockUntil = s.t + 0.46
      shout(s, '伞尖撞在一起了！再来一次。')
      return 'clash'
    }
    // A narrow contest window makes simultaneous grabs symmetric.
    tag.request = { by: i, at: s.t }
    return 'reach'
  }
  const from = tag.holder,
    to = 1 - from
  const caught = i === to
  if (caught && !tag.scored) score(s, to, hatName[to] + '抢回了伞！')
  else shout(s, caught ? '还是自己的伞好。' : hatName[from] + '把伞还回去了。')
  tag.flight = { from, to, id: to, at: s.t }
  tag.holder = null
  tag.lockUntil = s.t + 0.7
  return caught ? 'recover' : 'return'
}
export function tickTag(s) {
  const tag = s.umbrellaTag
  if (!tag) return
  if (!onStreet(s)) {
    s.umbrellaTag = null
    return
  }
  if (!isRaining(s) || tag.winner != null) return
  if (tag.request && s.t - tag.request.at >= clashSeconds) {
    const to = tag.request.by
    tag.request = null
    tag.flight = { from: 1 - to, to, id: 1 - to, at: s.t }
    tag.holder = to
    tag.since = s.t
    tag.scored = false
    tag.lockUntil = s.t + 0.78
    shout(s, hatName[to] + '拿到了两把伞！', 0.74)
    return 'steal'
  }
  if (tag.holder != null && !tag.scored && s.t - tag.since >= keepSeconds) {
    tag.scored = true
    score(s, tag.holder, hatName[tag.holder] + '守住了两把伞！')
    return 'point'
  }
}
export function describeTag(s) {
  const t = s.umbrellaTag
  if (!t) return null
  return {
    holder: t.holder,
    wet: wetPlayer(s),
    owners: isRaining(s) ? [t.holder ?? 0, t.holder ?? 1] : [],
    near: inReach(s),
    distance: distance(s),
    scores: t.scores,
    winner: t.winner,
    left: t.holder == null ? null : Math.max(0, keepSeconds - s.t + t.since),
    locked: s.t < t.lockUntil,
    reaching: t.request?.by ?? null,
    line: s.t < t.until ? t.line : '',
  }
}
