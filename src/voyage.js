import { isPaintedDistrict, placeByKey } from './district.js'
import { at } from './story.js'
import { creditDuties } from './quests.js'
import { respond } from './town.js'

// The landing is a separate interaction from the bell and Zhou Ye's return ticket.
export function landing() {
  const compact = isPaintedDistrict()
  const pier = placeByKey.pier
  return {
    key: 'board',
    title: '登上晚风号',
    x: compact ? 0.69 : 1.46,
    z: pier.z + 0.36,
    ax: compact ? 0.61 : 1.08,
    az: pier.az,
    r: compact ? 1.27 : 1.68,
  }
}
export const jobs = [
  {
    id: 'light',
    title: '留一盏灯',
    from: '许知',
    stamp: '灯火',
    friend: 5,
    note: '稿子改到最后一行，天就黑了。能不能替我留一盏灯？我想在船上读完这页。',
    steps: ['点亮任意一侧的舷灯', '8 秒内点亮另一盏，接通灯串'],
    reply: '许知把报纸翻过来。空白那一面，她写下了明天的第一句话。',
    memory: '那晚船舷一盏盏亮起来，我终于看清了稿纸上最后一行。',
  },
  {
    id: 'tea',
    title: '靠窗的那杯',
    from: '阿棠',
    stamp: '暖茶',
    friend: 3,
    note: '我妈坐船总爱靠窗。她说江风不冷，可是你看，她把手都缩进袖口了。',
    steps: ['从茶炉倒一杯热茶', '趁热送到祝岚手里，能抛给搭档'],
    reply: '祝岚把两只手拢在搪瓷杯上。她吹开茶叶，问阿棠到家了没有。',
    memory: '阿棠怕我手冷，托人在船上送来一杯热茶。',
  },
  {
    id: 'photo',
    title: '第 47 页',
    from: '林夏',
    stamp: '合影',
    friend: 1,
    note: '我的本子里画了整条江，却没有送信的人。站到光圈里吧，第 47 页留给你们。',
    steps: ['给左边的三脚架上弦', '走进白圈站稳，搭档也能入镜'],
    reply: '林夏在照片底下画了半条波浪线。翻过这一页，船还在往前开。',
    memory: '我把船上的照片夹在了第 47 页。总算知道是谁在替我们跑了。',
  },
]

export const deckStations = [
  ['port', '左舷灯', -6.75, -1.7, -5.59, -1.12, 1.67, 2.15],
  ['galley', '茶炉', -3.55, -2.45, -2.55, -1.08, 1.83, 1.9],
  ['purser', '周野', 0, -2.48, -1.08, -1.05, 1.98, 2.34],
  ['windowSeat', '祝岚', 3.58, -2.41, 2.54, -1.08, 1.8, 2.22],
  ['starboard', '右舷灯', 6.75, -1.7, 5.59, -1.12, 1.67, 2.15],
  ['deckCamera', '三脚架', -5.35, 2.23, -4.14, 1.61, 1.75, 1.62],
  ['land', '下船', 0, 3.63, 0, 2.67, 1.55, 0.28],
  ['frame', '取景圈', 2.58, 1.14, 2.58, 1.14, 1.19, 0.02],
  ['mailbox', '船邮筒', 5.9, 2.14, 4.82, 1.37, 1.63, 1.52],
].map(([key, title, x, z, ax, az, r, height]) => ({ key, title, x, z, ax, az, r, height, deck: true }))
export const deckSpots = Object.fromEntries(deckStations.map((a) => [a.key, a]))
// The spaces behind the tripod and mailbox are narrower than a doll. Reserve them
// along with the furniture. Every vertical aisle now connects to the same walkway.
const front = (x) => (x < -4.38 || x > 4.93 ? 1.13 : 3.03)
const rear = (x) => (Math.abs(x) > 5.83 ? -0.73 : -1.27)
export const onDeck = (x, z) => Math.abs(x) <= 6.64 && z >= rear(x) && z <= front(x)

export function deckPath(start, destination) {
  const x = Math.min(6.64, Math.max(-6.64, destination.x))
  const end = { x, z: Math.min(front(x), Math.max(rear(x), destination.z)) }
  // Cross the end of the row of lockers at an inset corner. Both the axis
  // movement and the straight path to that corner stay inside the same aisle.
  const corners = []
  const turn = (p, q) => {
    if (p.z > front(q.x)) return { x: q.x < 0 ? -4.3 : 4.85, z: 1.05 }
    if (p.z < rear(q.x)) return { x: Math.sign(q.x) * 5.75, z: -0.65 }
    return null
  }
  const out = turn(start, end),
    into = turn(end, start)
  if (out) corners.push(out)
  if (into) corners.push(into)
  return [...corners, end]
}

export const newDeck = () => ({
  locker: [null, null],
  lit: '',
  timer: 0,
  focus: 0,
  gesture: -10,
  cupAt: -10,
  boarded: 0,
  free: '',
  lanterns: [-10, -10],
  refills: 0,
  subjects: '',
})
export function readVoyage(data) {
  const stamps = jobs.filter((j) => Array.isArray(data?.stamps) && data.stamps.includes(j.id)).map((j) => j.id)
  const active = jobs.find((j) => j.id === data?.active && !stamps.includes(j.id))?.id ?? null
  const ready = !!active && data?.ready === true
  const hasPhoto = stamps.includes('photo') || (active === 'photo' && ready)
  return {
    active,
    ready,
    stamps,
    aboard: !!active && data?.aboard === true,
    duo: hasPhoto && data?.duo === true,
    photo:
      hasPhoto &&
      typeof data?.photo === 'string' &&
      data.photo.length < 200000 &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(data.photo)
        ? data.photo
        : null,
  }
}
export function achieved(v, id) {
  return v.stamps.includes(id) || (v.active === id && v.ready)
}
// A parcel can be handed over on either side of the gangway. The ship's locker
// is the only copy while afloat. The town receipt alone cannot create an item.
export function deckRecipient(s) {
  if (s.zone !== 'ferry' || !s.deck.locker.includes(7) || !s.world.favor) return null
  return { 3: 'windowSeat', 4: 'purser' }[s.world.favor.to] || null
}
function delivering(s, key) {
  const w = s.world
  return key === deckRecipient(s) && w.tracked === 'favor/' + w.favor.i
}
export function deckGoal(s) {
  const { ready } = s.world.voyage
  const active = s.world.voyage.active || s.deck.free
  if (!active || ready) return 'purser'
  if (active === 'light') return s.deck.lit === 'port' ? 'starboard' : 'port'
  if (active === 'tea') return s.deck.timer ? 'windowSeat' : 'galley'
  return s.deck.timer ? 'frame' : 'deckCamera'
}
export function deckHint(s, key) {
  const v = s.world.voyage
  if (delivering(s, key)) return deckSpots[key].title + ' · 递' + s.world.favor.item
  if (!v.active) {
    if (v.stamps.includes('photo') && key === 'deckCamera') return '再拍一张'
    if (v.stamps.includes('light') && (key === 'port' || key === 'starboard')) return '放河灯'
    if (v.stamps.includes('tea') && key === 'galley') return '续热茶'
    if (s.deck.free === 'tea' && key === 'windowSeat') return '祝岚 · 递茶'
    if (s.deck.free === 'photo' && key === 'frame') return '在圈里站稳'
  }
  const locked = v.ready || !v.active
  if (key === 'purser')
    return v.ready
      ? '周野 · 交班盖章'
      : v.active
        ? '周野 · 查委托'
        : v.stamps.length === jobs.length
          ? '周野 · 纪念票'
          : '周野 · 接委托'
  if (key === 'land') return '下船回晚风镇'
  if (key === 'mailbox') return s.sealed ? '寄出这封信' : '船邮筒'
  if (!locked) {
    if (v.active === 'tea' && key === 'windowSeat') return '祝岚 · 递茶'
    if (v.active === 'tea' && key === 'galley') return '倒热茶'
    if (v.active === 'photo' && key === 'deckCamera') return '快门上弦'
    if (v.active === 'photo' && key === 'frame') return '在圈里站稳'
    if (v.active === 'light' && (key === 'port' || key === 'starboard')) return '点亮' + deckSpots[key].title
  }
  return deckSpots[key]?.title || ''
}

export function voyage(s, { say, cue, halt, finish }) {
  const w = s.world,
    v = w.voyage
  const board = landing()
  function change(entering, direct = false) {
    if (s.shop || s.zone !== (entering ? 'town' : 'ferry') || s.pass || s.players.some((p) => p.work)) return false
    if (entering && !direct && !s.players.some((p) => at(p, board) <= board.r + 0.05)) return false
    if (s.countdown || s.heating || s.players.some((p) => p.held === 5)) return false
    halt()
    const locker = entering ? s.players.map((p) => p.held) : s.deck.locker
    s.deck = newDeck()
    s.zone = entering ? 'ferry' : 'town'
    s.doorLockUntil = s.t + 0.72
    if (entering) {
      s.deck.locker = locker
      s.deck.boarded = s.t
    }
    const before = w.tracked
    const shore = w.favor ? 'favor/' + w.favor.i : s.id !== null ? 'wish/' + s.id : ''
    if (entering && v.active && !deckRecipient(s)) w.tracked = 'ferry/' + v.active
    if (!entering && shore && !w.quests?.pinned && (!before || before.startsWith('ferry/'))) w.tracked = shore
    v.aboard = entering && !!v.active
    if (before !== w.tracked || v.active) cue('journal')
    for (const p of s.players) {
      const sign = p.i ? 1 : -1
      p.x = sign * (entering ? 1.08 : isPaintedDistrict() ? 0.69 : 1.02)
      p.z = entering ? 1.48 : placeByKey.pier.az + 0.32
      p.angle = entering ? Math.PI + sign * 0.34 : -sign * 0.3
      p.dash = 0
      p.held = entering ? null : locker[p.i]
    }
    cue('door', { zone: s.zone, entering, doorway: 'ferry' })
    cue('boat')
    if (entering)
      say(
        deckRecipient(s)
          ? w.people[w.favor.to].name + '也在船上。' + w.favor.item + '现在就能交给对方。'
          : s.sealed
            ? '信放在船邮筒旁了。投递后，这一班就收工。'
            : v.ready
              ? '委托办好了，找周野在船票上盖个章吧。'
              : v.active
                ? '周野替你们留着上次的值班单。'
                : '开船喽！到中间找周野，看看今天谁需要帮忙。',
        3.6
      )
    else
      say(
        locker.some((x) => x !== null)
          ? '到岸了，码头替你们保管的东西都拿回来了。'
          : '船靠岸了。想再过江，就来长桥找我。',
        3
      )
    return true
  }
  function atStation(station) {
    return (
      s.zone === 'ferry' &&
      !s.pass &&
      !s.capsule &&
      (s.phase === 'pick' || s.phase === 'arrange' || s.phase === 'tune') &&
      s.players.some((p) => at(p, station) <= station.r + 0.05)
    )
  }
  const atDesk = () => atStation(deckSpots.purser)
  function canGive() {
    const recipient = deckRecipient(s)
    return !!recipient && atStation(deckSpots[recipient])
  }
  function give() {
    if (!canGive()) return false
    const recipient = w.people[w.favor.to]
    const key = deckRecipient(s)
    s.deck.locker[s.deck.locker.indexOf(7)] = null
    const line = respond(s, recipient, 'give')
    if (key === 'purser') s.deck.gesture = s.t
    else s.deck.cupAt = s.t
    if (!w.tracked && v.active) w.tracked = 'ferry/' + v.active
    cue('journal')
    cue('finishFavor', creditDuties(s))
    say(recipient.name + '说：「' + line + '」', 5)
    return true
  }
  function clearAttempt() {
    s.deck.lit = ''
    s.deck.free = ''
    s.deck.subjects = ''
    s.deck.timer = s.deck.focus = 0
    for (const p of s.players) if (p.held === 9) p.held = null
  }
  function accept(id) {
    const job = jobs.find((j) => j.id === id)
    if (!job || !atDesk() || v.active || v.stamps.includes(id)) return false
    v.active = id
    v.aboard = true
    w.tracked = 'ferry/' + id
    clearAttempt()
    cue('journal')
    cue('paper')
    say(job.from + '托你们办「' + job.title + '」。' + job.steps[0] + '。', 3.8)
    return true
  }
  function cancel() {
    if (!atDesk() || !v.active || v.ready) return false
    v.active = null
    v.aboard = false
    if (w.tracked?.startsWith('ferry/')) w.tracked = ''
    clearAttempt()
    cue('journal')
    say('值班单放回去了。周野说，随时来换一张。')
    return true
  }
  function ready(msg) {
    clearAttempt()
    v.ready = true
    cue('journal')
    cue('latch')
    say(msg + '　找周野盖章吧。', 4.3)
  }
  function submit() {
    if (!atDesk() || !v.ready || !v.active || v.stamps.includes(v.active)) return false
    const job = jobs.find((j) => j.id === v.active)
    v.stamps.push(job.id)
    v.active = null
    v.aboard = false
    v.ready = false
    if (w.tracked === 'ferry/' + job.id) w.tracked = ''
    s.deck.gesture = s.t
    const friend = w.people[job.friend]
    friend.trust = Math.min(9, friend.trust + 1)
    friend.mem = [...friend.mem, job.memory].slice(-5)
    cue('journal')
    cue('ticket', { ...job, credit: creditDuties(s) })
    say(job.reply, 5)
    return true
  }
  function use(p, a) {
    const k = a.key,
      d = s.deck
    if (k === 'land') return change(false)
    if (delivering(s, k) && canGive()) {
      halt()
      return cue('open', 'register')
    }
    if (k === 'mailbox') {
      if (!s.sealed || s.phase !== 'arrange' || !d.locker.includes(6))
        return say('在阁楼盖好印带上船，就能从这里寄出心愿。')
      s.method = 'ferry'
      return finish()
    }
    if (k === 'purser') {
      halt()
      d.gesture = s.t
      if (v.ready) return submit()
      return cue('open', 'voyage')
    }
    // Back on a later crossing the equipment is still playable. These actions
    // never touch the first photo, trust, stamps or duty rewards.
    if (!v.active && v.stamps.includes('light') && (k === 'port' || k === 'starboard')) {
      const i = k === 'port' ? 0 : 1
      if (s.t - d.lanterns[i] < 4.8) return say('看，它还在水上漂呢。')
      d.lanterns[i] = s.t
      cue('latch')
      return say(i ? '这盏灯漂过桥洞时，对岸也亮了一盏。' : '灯纸上写着「今天也辛苦啦」。')
    }
    if (!v.active && !d.free) {
      if (k === 'deckCamera' && v.stamps.includes('photo')) d.free = 'photo'
      if (k === 'galley' && v.stamps.includes('tea')) d.free = 'tea'
    }
    const active = v.active || d.free
    if (v.active === 'light' && !v.ready && (k === 'port' || k === 'starboard')) {
      if (d.lit && d.lit !== k) return ready('啪嗒，整条船的灯都亮了！')
      if (d.lit === k) return say('这边亮了，快去另一边！')
      d.lit = k
      d.timer = 8
      cue('bell', { x: a.x, z: a.z })
      return say('另一盏也要亮起来！搭档可以在那头等。')
    }
    if (active === 'tea' && !v.ready) {
      if (k === 'galley') {
        if (d.timer)
          return say(p.held === 9 ? '手里这杯还是热的，快送给祝岚。' : '搭档端着呢，在祝岚身边接杯子吧。')
        p.held = 9
        d.timer = 12
        cue('catch')
        return say('趁热交到祝岚手上。按 Q 或句号能抛给搭档。')
      }
      if (k === 'windowSeat') {
        if (p.held !== 9)
          return say(d.timer ? '杯子在搭档手里，按传递键接过来。' : '祝岚把手缩进袖子里。左边的茶炉还热着。')
        d.cupAt = s.t
        if (d.free) {
          clearAttempt()
          cue('catch')
          return say(
            [
              '祝岚把窗户推开了一条缝。「你闻，江风里也有茶味。」',
              '「阿棠小时候说，杯里立着的茶梗，是一艘小船的桅杆。」',
              '祝岚把毛衣袖口翻出来，给你们看阿棠绣的小白花。',
            ][d.refills++ % 3],
            4
          )
        }
        return ready('祝岚说，茶里有一点山茶花香。')
      }
    }
    if (active === 'photo' && !v.ready) {
      if (k === 'deckCamera') {
        if (d.timer) return say('快门已经上弦，去白圈里站稳。')
        d.timer = 10
        cue('timer')
        return say('进白圈停一会儿。红帽蓝帽都进来，就拍双人照！')
      }
      if (k === 'frame') return say(d.timer ? '站稳，看镜头。' : '先去左边的三脚架，给快门上弦。', 1.2)
    }
    if (v.ready) return say('值班单已经办好，回周野身边盖章。')
    if (k === 'windowSeat') {
      d.cupAt = s.t
      return say(
        achieved(v, 'tea')
          ? '祝岚把空杯子倒过来晾着。「明天我给阿棠带一杯。」'
          : '祝岚捋着衣角说，今天阿棠把最好的花都留在了家里。',
        4
      )
    }
    if (k === 'port' || k === 'starboard') {
      cue('boat')
      return say('呜——桥洞里传来一声更轻的回音。')
    }
    say(active ? '先办手上的事。按 K 可以看下一步。' : '先找周野领一张值班单，办完还能回来玩。')
  }
  function tick(dt) {
    const d = s.deck
    const active = v.active || d.free
    if (!d.timer || !active || v.ready) return
    d.timer = Math.max(0, d.timer - dt)
    if (active === 'photo') {
      const subjects = s.players.filter((p) => at(p, deckSpots.frame) < 1.21 && p.walk < 0.14 && !p.route.length)
      // If the second person arrives late, give both their own steady exposure.
      const identities = subjects.map((p) => p.i).join('')
      if (d.subjects !== identities) d.focus = 0
      d.subjects = identities
      d.focus = subjects.length ? d.focus + dt : 0
      if (d.focus >= (subjects.length === 2 ? 0.55 : 1.65) && d.timer > 0) {
        const x = subjects.reduce((sum, p) => sum + p.x, 0) / subjects.length
        const z = subjects.reduce((sum, p) => sum + p.z, 0) / subjects.length
        const retake = !!d.free
        for (const p of subjects) p.angle = -0.16 - (p.x - x) * 0.16
        if (retake) {
          clearAttempt()
          say('照片印好了。第 47 页的原片还夹在本子里。')
        } else {
          v.duo = subjects.length === 2
          ready(v.duo ? '咔嚓！两个帽檐都在相框里。' : '咔嚓！船尾多了一位送信人。')
        }
        cue('deckSnap', { x, z, retake, actors: subjects.map((p) => p.i) })
        return
      }
    }
    if (!d.timer) {
      // A cup already in flight must never reappear on landing.
      if (s.pass?.a === 9) s.pass.a = null
      if (s.pass?.b === 9) s.pass.b = null
      clearAttempt()
      cue('oops', 'photo')
      say(
        active === 'light'
          ? '灯灭了。从任意一侧重新点亮吧。'
          : active === 'tea'
            ? '茶凉了，回茶炉再倒一杯。'
            : '只拍到了江水。三脚架还能重新上弦。'
      )
    }
  }
  return { board, change, accept, cancel, submit, atDesk, canGive, give, use, tick }
}
