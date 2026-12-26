import { streetPath, isPaintedDistrict } from './district.js'
import { makeTown, observe, clearStreet } from './town.js'
import { shiftState, runShift, orderHint } from './shift.js'
import { at, pathTo, byKey, focusMark, wishes, actions, rainClearance } from './story.js'
import { evaluateWishOutcome, recordEndingUnlocked } from './intel.js'

export function createGame(letters = [], notify = () => {}, past = []) {
  const players = [0, 1].map((i) => ({
    i,
    x: i ? 2.65 : -2.65,
    z: 3.25,
    angle: i ? -0.54 : 0.54,
    walk: 0,
    stride: 0,
    held: null,
    work: null,
    route: [],
    pending: null,
    dash: 0,
    dashCd: 0,
    boost: 0,
    dashAt: -10,
  }))
  const state = {
    ...shiftState(),
    world: makeTown(past, letters),
    phase: 'pick',
    t: 1,
    players,
    letters,
    clock: 0,
    notice: '',
    ttl: 0,
    pet: 0,
    pass: null,
    countdown: 0,
    passes: 0,
    failed: 0,
    needle: false,
    power: 0,
    id: null,
    effects: [],
    last: null,
    resonanceNotified: null,
  }
  const shift = runShift(state, { cue, say, halt, finish })
  const unlocked = () =>
    state.letters.some((m) => m.opened) || [0, 1, 2].every((i) => state.letters.some((m) => m.id === i))
  const busy = () => ['film', 'note', 'letter'].includes(state.phase)
  function cue(kind, data) {
    notify(kind, data)
  }
  function say(s, duration = 3) {
    state.notice = s
    state.ttl = duration
  }
  function halt() {
    for (const p of players) {
      p.work = null
      p.pending = null
      p.route = []
      p.walk = 0
    }
  }
  function near(p) {
    let best,
      dist = Infinity
    for (const s of shift.list()) {
      if (s.key === 'tag3' && !unlocked()) continue
      const d = at(p, s)
      if (d < s.r && d < dist) {
        best = s
        dist = d
      }
    }
    return best
  }
  function target(p) {
    return p.work ? byKey[p.work.key] : near(p)
  }
  function hint(p, s = target(p)) {
    if (!s) return ''
    const k = s.key,
      a = actions[k]
    const h = shift.hint(p, s)
    if (h !== null) return h
    if (k === 'pet') return state.loose ? '捡回信纸' : '摸摸饭团'
    if (k === 'garden') {
      if (state.phase === 'arrange' && !state.sealed && !state.effects.includes('flower'))
        return '小象浇花 (' + state.water + '/3)'
      return state.effects.includes('flower') ? '花香已入画 · 喷水雾' : '用小象壶浇浇花'
    }
    if (k === 'bell') {
      if (state.loose) return '摇铃叫饭团叼纸'
      if (state.countdown > 0) return '摇铃请饭团按快门'
      if (
        state.phase === 'arrange' &&
        !state.sealed &&
        !state.bellBoostUsed &&
        (state.waxTime > 0 || state.heating >= 6.5)
      )
        return '摇铃请饭团稳热蜡'
      return '摇摇猫咪铃'
    }
    if (k.startsWith('tag')) {
      if (state.phase !== 'pick') return '这次心愿已取出'
      const other = players[1 - p.i]
      if (other.held === Number(k[3])) return '木牌在搭档手里'
      return p.held !== null ? '挂回木牌' : '取下「' + s.title + '」'
    }
    if (k === 'needle' || k === 'crank') {
      if (state.phase === 'pick') return p.held === null ? '需要一块愿望牌' : '插入愿望牌'
      if (state.phase === 'arrange') return state.sealed ? '寄出心意' : '先去封信台'
      if (k === 'needle' && state.needle) return '唱针已对准'
      if (k === 'crank' && state.power >= 1) return '摇柄已上满'
      return '按住' + a.prompt
    }
    if (state.phase !== 'arrange') return '了解' + s.title
    if (state.sealed) return '信已封好'
    if (state.effects.includes(k)) return a.short + '已入画'
    if (k === 'photo') return state.countdown ? '快门已上弦' : a.prompt
    return '按住' + a.prompt
  }
  function ready(s, p = null) {
    if (state.zone === 'town' || ['archive', 'diary', 'door', 'screen'].includes(s.key)) return true
    if (['wax', 'paper', 'desk'].includes(s.key)) return state.phase === 'arrange' && !state.sealed
    if (s.key === 'tag3' && !unlocked()) return false
    if (s.key === 'pet') return true
    if (s.key === 'garden')
      return state.phase === 'arrange' && !state.sealed && !state.effects.includes('flower')
    if (s.key === 'bell')
      return (
        state.loose ||
        state.countdown > 0 ||
        (state.phase === 'arrange' &&
          !state.sealed &&
          !state.bellBoostUsed &&
          (state.waxTime > 0 || state.heating >= 6.5))
      )
    if (state.phase === 'pick')
      return (
        s.key.startsWith('tag') ||
        ((p ? p.held !== null : players.some((a) => a.held !== null)) && ['needle', 'crank'].includes(s.key))
      )
    if (state.phase === 'tune')
      return (s.key === 'needle' && !state.needle) || (s.key === 'crank' && state.power < 1)
    if (state.phase === 'arrange')
      return (
        (['rain', 'wind', 'lamp', 'photo'].includes(s.key) &&
          !state.sealed &&
          !state.effects.includes(s.key)) ||
        (state.sealed && ['needle', 'crank'].includes(s.key))
      )
    return false
  }
  function pass(p) {
    if (busy() || p.work || state.pass) return
    const q = players[1 - p.i]
    if (p.held === null && q.held === null) {
      cue('wave', p)
      say('拿起木牌、信纸或热蜡，就能抛给搭档。', 2)
      return
    }
    if (p.held === null) return pass(q)
    p.angle = Math.atan2(q.x - p.x, q.z - p.z)
    const dist = at(p, q)
    const duration = Math.min(0.68, 0.28 + dist * 0.036)
    state.pass = {
      from: p.i,
      to: q.i,
      age: 0,
      duration,
      dist,
      a: p.held,
      b: q.held,
      x: p.x,
      z: p.z,
      toX: q.x,
      toZ: q.z,
    }
    p.held = null
    q.held = null
    state.passes++
    cue('throw')
  }
  function dash(p) {
    if (busy() || p.work || p.dashCd > 0) return false
    p.dash = 0.28
    p.dashCd = 1.25
    p.dashAt = state.t
    cue('dash', { i: p.i, x: p.x, z: p.z, angle: p.angle })
    return true
  }
  function effect(k) {
    if (state.effects.includes(k) || state.phase !== 'arrange') return
    state.effects.push(k)
    if (k === 'wind') state.gust = state.t
    for (const p of players) if (p.work?.key === k) p.work = null
    cue('effect', k)
    say(wishes[state.id].replies[k], 4.25)
    shift.addScene(k)
    const preview = evaluateWishOutcome(state)
    if ((preview.kind === 'perfect' || preview.kind === 'mishap') && state.resonanceNotified !== preview.kind) {
      state.resonanceNotified = preview.kind
      cue('resonance', { kind: preview.kind, title: preview.title, x: byKey.desk.x, z: byKey.desk.z })
    }
  }
  function check() {
    if (state.phase === 'tune' && state.needle && state.power === 1) {
      halt()
      state.ttl = 0
      state.phase = 'film'
      state.clock = 0
      cue('play', state.id)
    }
  }
  function finish() {
    if (state.phase === 'letter') return
    halt()
    state.countdown = 0
    state.phase = 'letter'
    const onTime = state.remaining !== 0
    const coops =
      (state.duoSeal ? 1 : 0) +
      (state.linked ? 1 : 0) +
      (state.hotPasses > 0 ? 1 : 0) +
      (state.doubleSwaps > 0 ? 1 : 0) +
      (state.highFives > 0 ? 1 : 0) +
      (state.effects.includes('flower') ? 1 : 0)
    const outcome = evaluateWishOutcome(state, { final: true })
    const stars =
      state.id === 3 || outcome.kind === 'perfect'
        ? 3
        : 1 +
          (onTime || state.effects.length >= 2 ? 1 : 0) +
          (coops > 0 || state.method === 'hand' || state.effects.length >= 3 || (state.failed === 0 && onTime)
            ? 1
            : 0)
    const record = {
      id: state.id,
      late: state.remaining === 0,
      rescued: state.rescued,
      method: state.method,
      linked: state.linked,
      helped: state.world.done.length,
      stars,
      duoSeal: state.duoSeal,
      hotPasses: state.hotPasses,
      doubleSwaps: state.doubleSwaps,
      highFives: state.highFives,
      outcome: outcome.kind,
      outcomeTitle: outcome.title,
      outcomeStamp: outcome.stamp,
      outcomeLetter: outcome.letter,
      cg: outcome.cg,
      intelUsed: outcome.intelNames || [],

      effects: [...state.effects],
      passes: state.passes,
      failed: state.failed,
      no: 1 + (letters[0]?.no || 0),
      photo: null,
    }
    if (state.id !== 3) {
      recordEndingUnlocked(state.world, state.id, outcome.kind)
      if (outcome.kind === 'perfect') {
        const tag = 'pair' + state.id + ':perfect'
        if (!state.world.duos.includes(tag)) state.world.duos.push(tag)
      }
      observe(
        state,
        outcome.kind === 'perfect'
          ? '心意信息素共振！' + outcome.title
          : outcome.kind === 'mishap'
            ? '意外的乌龙助攻：' + outcome.title
            : record.late
              ? '天亮时收到了迟来的那封信。'
              : record.method === 'hand'
                ? '实习生亲手把信交给了我。'
                : '末班轮渡捎来了信。',
      )
      for (const n of state.world.people)
        if (n.wish === state.id) {
          n.completed++
          n.trust = Math.min(9, n.trust + 1)
        }
      cue('journal')
    }
    state.last = record
    letters.unshift(record)
    record.opened = unlocked()
    if (letters.length > 12) letters.length = 12
    cue('finish', record)
  }
  function advance() {
    if (state.phase === 'film') {
      cue('stop')
      if (state.id === 3) {
        finish()
        return
      }
      state.phase = 'note'
      state.clock = 0
      cue('paper')
    } else if (state.phase === 'note') {
      state.phase = 'arrange'
      state.ttl = 0
      cue('paper')
    } else if (state.phase === 'letter') restart()
  }
  function restart() {
    cue('stop')
    halt()
    state.gust = null
    state.world.favor = null
    state.world.done = []
    state.world.replan = true
    Object.assign(state, {
      ...shiftState(),
      phase: 'pick',
      clock: 0,
      needle: false,
      power: 0,
      id: null,
      pass: null,
      passes: 0,
      failed: 0,
      effects: [],
      countdown: 0,
      pet: 0,
      ttl: 0,
      resonanceNotified: null,
    })
    for (const p of players) {
      p.held = null
      p.x = p.i ? 2.65 : -2.65
      p.angle = p.i ? -0.54 : 0.54
      p.z = 3.25
      p.dash = 0
      p.dashCd = 0
      p.boost = 0
      p.dashAt = -10
    }
    cue('reset')
  }
  function release(p) {
    const op = p.work
    if (!op) return
    p.work = null
    if (op.key === 'crank') return
    const a = actions[op.key]
    if (op.level < a.target[0] || op.level > a.target[1]) {
      state.failed++
      say(op.level < a.target[0] ? a.early : a.miss)
      cue('oops', op.key)
      return
    }
    if (op.key === 'needle') {
      state.needle = true
      cue('latch')
      say('唱针落在了唱片的细纹里。', 2)
      check()
    } else effect(op.key)
  }
  function act(p, s = near(p), pointer = false) {
    if (busy()) return
    if (p.work) {
      if (pointer) release(p)
      return
    }
    if (state.pass) {
      say('等东西落稳再试。', 1)
      return
    }
    if (!s) {
      say('靠近有光的物件，也可以直接点它。', 2.3)
      return
    }
    const k = s.key
    if (!shift.list().includes(s) || at(p, s) > s.r + 0.05) return
    p.angle = Math.atan2(s.x - p.x, s.z - p.z)
    // Keep the profile visible when working at a side station.
    if (k === 'rain' || k === 'wind') p.angle = Math.sign(p.angle) * Math.min(1.57, Math.abs(p.angle))
    if (shift.use(p, s)) return
    if (k === 'pet') {
      state.pet = 3.5
      cue('pet')
      if (state.loose) {
        if (p.held !== null) return say('两手都占着！先把东西交给搭档或放到封信台。')
        p.held = 4
        state.loose = false
        state.rescued = true
        say('饭团把信纸还给了你。多了一枚小爪印。', 3.3)
        cue('catch')
      } else say(state.countdown ? '饭团踩到了快门线！' : '呼噜噜……饭团蹭了蹭你的手。', 2)
      if (state.countdown) {
        state.countdown = 0
        effect('photo')
      }
      return
    }
    if (k === 'garden') {
      state.waterAt = state.t
      if (state.phase === 'arrange' && !state.sealed && !state.effects.includes('flower')) {
        state.water = Math.min(3, state.water + 1)
        if (state.water >= 3) {
          const addedTime = state.remaining > 0
          if (addedTime) state.remaining += 10
          let cooled = false
          if (state.heating >= 6.5) {
            state.heating = 5.2
            cooled = true
          }
          cue('water', { x: s.x, z: s.z, count: state.water, bloom: true, addedTime, cooled })
          effect('flower')
          if (cooled) say('花香拂过蜡炉，锅里安稳了许多！轮渡也多等 10 秒！', 3.6)
        } else {
          cue('water', { x: s.x, z: s.z, count: state.water, bloom: false })
          say('小象浇花 ' + state.water + '/3 — 再点 ' + (3 - state.water) + ' 次就能花开入画！', 2.4)
        }
      } else {
        cue('water', { x: s.x, z: s.z, count: 0, bloom: false })
        say('小象喷出一阵清凉水雾，阳台上的花更精神啦！', 2.4)
      }
      return
    }
    if (k === 'bell') {
      state.bellAt = state.t
      state.bellCount++
      state.pet = 3.2
      const note = (state.bellCount - 1) % 5
      if (state.loose) {
        state.loose = false
        state.paper = true
        state.rescued = true
        cue('bell', { x: s.x, z: s.z, note, rescue: 'paper' })
        cue('catch')
        say('叮咚！饭团听见摇铃，一路小跑把信纸叼回了封信台！', 3.4)
      } else if (state.countdown > 0) {
        state.countdown = 0
        cue('bell', { x: s.x, z: s.z, note, rescue: 'photo' })
        effect('photo')
        say('叮咚！饭团纵身一跳，替你们按下了快门！', 3.2)
      } else if (
        state.phase === 'arrange' &&
        !state.sealed &&
        !state.bellBoostUsed &&
        (state.waxTime > 0 || state.heating >= 6.5)
      ) {
        state.bellBoostUsed = true
        if (state.waxTime > 0) state.waxTime = Math.min(12, state.waxTime + 3)
        if (state.heating >= 6.5) state.heating = 4.6
        cue('bell', { x: s.x, z: s.z, note, rescue: 'wax' })
        say('叮咚！饭团蹭了蹭蜡炉，热蜡多稳住 3 秒！', 3.2)
      } else {
        cue('bell', { x: s.x, z: s.z, note })
        say(
          [
            '叮——饭团抖了抖耳朵。',
            '咚——饭团摇了摇虎斑尾巴。',
            '叮咚！饭团打了个响亮的呼噜。',
            '铃声清脆，阳台上的风铃也跟着和了一声。',
            '叮铃铃！饭团在垫子上伸了个大懒腰。',
          ][note],
          2.2,
        )
      }
      return
    }
    if (k.startsWith('tag') && state.phase === 'pick') {
      const id = Number(k[3])
      if (id === 3 && !unlocked()) return
      if (p.held !== null) {
        p.held = null
        cue('paper')
        say('木牌重新挂回了架子。', 2)
        return
      }
      if (players[1 - p.i].held === id) {
        say('问问搭档，要不要把木牌递过来？', 2.5)
        return
      }
      p.held = id
      state.ttl = 0
      cue('take', id)
      return
    }
    if ((k === 'needle' || k === 'crank') && state.phase === 'pick' && p.held !== null) {
      state.id = p.held
      for (const q of players) q.held = null
      halt()
      state.phase = 'tune'
      state.remaining = state.id === 3 ? null : 105
      state.world.replan = true
      state.ttl = 0
      cue('slot')
      return
    }
    if ((k === 'needle' || k === 'crank') && state.phase === 'arrange') {
      if (!state.sealed) return say(orderHint(state))
      state.method = 'post'
      finish()
      return
    }
    if (!ready(s, p)) {
      const tip = {
        rain: '接雨水，金色刻度内松手。试试把雨和花灯叠在一起。',
        wind: '抬起纸飞机，金色刻度内放手。和小雨一起试试。',
        photo: '定时快门只有七秒半。要不要让饭团帮忙？',
        lamp: '让两道灯影重叠。雨天开灯还有惊喜。',
      }[k]
      say(state.phase !== 'arrange' && tip ? tip : hint(p, s), 3)
      return
    }
    if (players[1 - p.i].work?.key === k) {
      say('搭档正在忙，可以试试另一处。', 2)
      return
    }
    if (k === 'photo') {
      if (!state.countdown) {
        state.countdown = 7.5
        cue('timer')
        say('快门上弦了！跑到留声机前的光圈里，或请饭团来按。', 4)
      }
      return
    }
    state.ttl = 0
    p.work = { key: k, age: 0, level: 0, pointer }
    cue('start', k)
  }
  function walkTo(p, s, point) {
    if (busy() || (s && !shift.list().includes(s))) return
    if (p.work) {
      release(p)
      return
    }
    p.route = []
    p.pending = null
    // Come to the front of the umbrella and windmill when clicked from the rear aisle.
    const approach = s && (s.key === 'rain' || s.key === 'wind') && (p.z < s.z - 0.26 || Math.abs(p.x) > 7.45)
    if (s && !approach && at(p, s) < s.r) {
      act(p, s, true)
      return
    }
    const dest = s ? { x: s.ax, z: s.az } : point
    if (!dest) return
    p.route = state.zone === 'town' && !state.shop ? streetPath(p, dest) : pathTo(p, dest, shift.walkable)
    p.pending = s
  }
  function go(p, dx, dz, dt) {
    const ox = p.x,
      oz = p.z
    if (shift.walkable(p.x + dx, p.z)) p.x += dx
    if (shift.walkable(p.x, p.z + dz)) p.z += dz
    else if (state.zone === 'room' && !dx && p.x > byKey.rain.x && p.x < byKey.rain.x + rainClearance) {
      // Follow the curved rim instead of catching on a corner when walking up from the cat.
      const z = p.z + dz
      const offset = z - byKey.rain.z
      if (Math.abs(offset) < rainClearance) {
        const x = byKey.rain.x + Math.sqrt(rainClearance ** 2 - offset ** 2) + 0.001
        if (x > p.x && x - p.x < Math.abs(dz) * 1.42 && shift.walkable(x, z)) {
          p.x = x
          p.z = z
        }
      }
    }
    const a = Math.atan2(dx, dz) - p.angle
    p.angle += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 19)
    const moved = Math.hypot(p.x - ox, p.z - oz)
    if (moved < 0.0001) {
      p.walk = Math.max(0, p.walk - dt * 13)
      return
    }
    p.stride += moved * 3.66
    p.walk = Math.min(1, p.walk + dt * 12)
  }
  function tick(dt, inputs = []) {
    state.t += dt
    if (state.phase === 'film') {
      state.clock += dt
      if (state.clock >= wishes[state.id].seconds) advance()
      return
    }
    if (busy()) return
    state.ttl = Math.max(0, state.ttl - dt)
    shift.tick(dt)
    state.pet = Math.max(0, state.pet - dt)
    if (state.pass) {
      const v = state.pass
      v.age += dt
      if (v.age >= v.duration) {
        const bothHeld = v.a !== null && v.b !== null
        const hotWax = v.dist >= 2.4 && (v.a === 5 || v.b === 5) && state.waxTime > 0
        players[v.from].held = v.b
        players[v.to].held = v.a
        state.pass = null
        cue('catch')
        if (bothHeld) {
          state.doubleSwaps++
          const firstSwap = state.doubleSwaps === 1 && state.remaining > 0
          if (firstSwap) state.remaining += 5
          cue('hotpass', {
            kind: 'swap',
            bonus: firstSwap,
            x: (players[0].x + players[1].x) / 2,
            z: (players[0].z + players[1].z) / 2,
          })
          if (firstSwap) say('凌空双换！默契满分，轮渡多等 5 秒！', 2.8)
        }
        if (hotWax) {
          state.hotPasses++
          state.waxTime = Math.min(12, state.waxTime + 3)
          cue('hotpass', {
            kind: 'wax',
            x: players[v.to].x,
            z: players[v.to].z,
          })
          say('越岛热传！热蜡回温 +3 秒！', 2.6)
        }
      }
    }
    if (state.countdown) {
      state.countdown = Math.max(0, state.countdown - dt)
      if (players.some((p) => Math.hypot(p.x - focusMark.x, p.z - focusMark.z) < 1.35) || state.pet > 0) {
        state.countdown = 0
        effect('photo')
      } else if (!state.countdown) {
        say('相纸里只有一张空凳子。再来一次？')
        cue('oops', 'photo')
        state.failed++
      }
    }
    const arrival = players.find((p) => p.route.length > 0)
    for (const p of players) {
      p.dash = Math.max(0, p.dash - dt)
      p.dashCd = Math.max(0, p.dashCd - dt)
      p.boost = Math.max(0, p.boost - dt)
      const [x, z] = inputs[p.i] || [0, 0]
      if (x || z) {
        p.route = []
        p.pending = null
      }
      if (p.work) {
        p.dash = 0
        const op = p.work
        op.age += dt
        p.walk = 0
        if (op.key === 'crank') {
          state.power = Math.min(1, state.power + dt / 2.15)
          op.level = state.power
          if (state.power === 1) {
            p.work = null
            cue('latch')
            check()
            if (busy()) return
          }
        } else op.level = 1 - Math.abs(1 - ((op.age * actions[op.key].rate) % 2))
        continue
      }
      const baseSpeed = state.zone === 'room' ? 4.85 : isPaintedDistrict() ? 3.94 : state.shop ? 4.25 : 5.65
      const speed = dt * baseSpeed * (p.dash > 0 ? 2.15 : 1) * (p.boost > 0 ? 1.32 : 1)
      let intentX = 0,
        intentZ = 0
      if (x || z) {
        intentX = x
        intentZ = z
        const scale = speed / Math.max(1, Math.hypot(x, z))
        if (p.dash > 0) {
          go(p, x * scale * 0.5, z * scale * 0.5, dt * 0.5)
          go(p, x * scale * 0.5, z * scale * 0.5, dt * 0.5)
        } else go(p, x * scale, z * scale, dt)
      } else if (p.route.length) {
        const v = p.route[0],
          d = at(p, v)
        intentX = d > 0.001 ? (v.x - p.x) / d : 0
        intentZ = d > 0.001 ? (v.z - p.z) / d : 0
        if (d < speed + 0.003) {
          p.x = v.x
          p.z = v.z
          p.route.shift()
        } else go(p, ((v.x - p.x) / d) * speed, ((v.z - p.z) / d) * speed, dt)
        if (!p.route.length && p.pending) {
          const s = p.pending
          p.pending = null
          act(p, s, true)
          continue
        }
      } else if (p.dash > 0) {
        const fx = Math.sin(p.angle),
          fz = Math.cos(p.angle)
        intentX = fx
        intentZ = fz
        go(p, fx * speed * 0.5, fz * speed * 0.5, dt * 0.5)
        go(p, fx * speed * 0.5, fz * speed * 0.5, dt * 0.5)
      } else p.walk = Math.max(0, p.walk - dt * 11)
      if ((intentX || intentZ) && !p.pending && shift.checkDoorway(p, intentX, intentZ)) return
    }
    // A hat extends well beyond the feet. Resolve keyboard movement without moving
    // a player operating a tool. Click paths remain free to cross a narrow aisle.
    if (state.zone === 'town') clearStreet(state, dt)
    const [a, b] = players,
      sep = at(a, b)
    if (
      (a.dash > 0 || b.dash > 0) &&
      sep < 1.62 &&
      !a.work &&
      !b.work &&
      state.t - state.highFiveAt > 1.8
    ) {
      state.highFiveAt = state.t
      state.highFivePos = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
      state.highFives++
      a.boost = b.boost = 4.2
      a.dash = b.dash = 0
      if (state.waxTime > 0) state.waxTime = Math.min(12, state.waxTime + 2)
      cue('highfive', state.highFivePos)
      say(
        state.waxTime > 0
          ? '默契击掌！双人小跑加速 4 秒，热蜡也保住 +2 秒！'
          : '默契击掌！双人小跑加速 4 秒！',
        2.6,
      )
    }
    const clearance = state.zone === 'room' ? 1.15 : 1.33
    if (sep < clearance && !a.route.length && !b.route.length) {
      const dx = sep > 0.001 ? (b.x - a.x) / sep : 1,
        dz = sep > 0.001 ? (b.z - a.z) / sep : 0
      let left = clearance - sep
      const push = (p, length) => {
        if (p.work || p.route.length) return
        const d = (p === a ? -1 : 1) * length
        if (shift.walkable(p.x + dx * d, p.z + dz * d)) {
          p.x += dx * d
          p.z += dz * d
          left = Math.max(0, left - length)
        }
      }
      const first = arrival || (a.walk > b.walk ? a : b),
        second = first === a ? b : a
      if (arrival && !second.work) {
        // Leave a clear landing spot for the arriving player, sliding the other
        // participant around the nearest corner if the wall blocks the normal.
        const heading = Math.atan2(second.z - first.z, second.x - first.x)
        for (const angle of [0, 0.3, -0.3, 0.64, -0.64, 1, -1, 1.57, -1.57, 2, -2, 2.45, -2.45, Math.PI]) {
          const x = first.x + clearance * Math.cos(heading + angle),
            z = first.z + clearance * Math.sin(heading + angle)
          if (shift.walkable(x, z) && shift.walkable((x + second.x) / 2, (z + second.z) / 2)) {
            second.x = x
            second.z = z
            left = 0
            break
          }
        }
      } else if (!a.work && !b.work && a.walk > 0.01 && b.walk > 0.01) push(first, left * 0.5)
      if (left > 0) push(first, left)
      if (left > 0) push(second, left)
    }
  }
  return {
    state,
    list: shift.list,
    startOutside: () => { if (!busy() && state.zone === 'room') shift.change() },
    answer: shift.answer,
    players,
    busy,
    unlocked,
    near,
    target,
    hint,
    ready,
    walkTo,
    act,
    pass,
    dash,
    release,
    advance,
    restart,
    tick,
    say,
    halt,
  }
}
