import { placeByKey, shopRooms, shopInside, isPaintedDistrict } from './district.js'
import {
  residents,
  recipients,
  streetInside,
  conversation,
  respond,
  walkTown,
  shops,
  observe,
  directions,
  reactInShop,
} from './town.js'
import { stations, inside, actions, wishes } from './story.js'
import { SHOP_DETAIL_INTEL, unlockIntelClue } from './intel.js'

export function shiftState() {
  return {
    zone: 'room',
    shop: null,
    sodaAt: -10,
    printAt: -10,
    detailAt: -10,
    departed: 0,
    remaining: null,
    heating: 0,
    waxTime: 0,
    loose: false,
    rescued: false,
    paper: false,
    wax: false,
    sealed: false,
    method: '',
    linked: false,
    assist: false,
    water: 0,
    waterAt: -10,
    bellAt: -10,
    bellCount: 0,
    bellBoostUsed: false,
    pierBellAt: -10,
    pierBoostUsed: false,
    floristBlessUsed: false,
    petalsAt: -10,
    servedAt: -10,
    sewnAt: -10,
    fabric: 0,
    duoSeal: false,
    hotPasses: 0,
    doubleSwaps: 0,
    highFives: 0,
    highFiveAt: -10,
    highFivePos: null,
    doorLockUntil: 0,
    doorWarnUntil: 0,
  }
}
export function inventory(s, id) {
  if (id === null) return ''
  if (id < 4) return wishes[id].name
  return (
    {
      4: '信纸',
      5: '热蜡 ' + Math.ceil(s.waxTime) + '秒',
      6: '给' + residents[recipients[s.id]]?.name + '的信',
      7: s.world.favor?.item,
    }[id] || ''
  )
}
export function orderHint(s) {
  if (s.zone === 'town') return directions(s)
  const carrying = (id) => s.players.some((p) => p.held === id)
  if (s.sealed) return '回留声机寄出，或去镇上亲手交给' + residents[recipients[s.id]].name
  if (carrying(5)) return '封蜡还热，快放到下方封信台！'
  if (s.heating >= 3) return '封蜡煮好了！快去左边取蜡'
  if (s.loose) return '风把信纸吹跑了！空手去找饭团取回'
  if (carrying(4)) return '把信纸放到下方封信台'
  if (!s.paper) return s.heating ? '趁封蜡在煮，去右侧取信纸' : '右边取信纸，左边煮封蜡，放到下方封信台'
  if (!s.wax) return s.heating ? '封蜡加热中，可以先去造景' : '去左侧煮封蜡，取出后送到封信台'
  if (!s.effects.length) return '选小雨、花灯、纸飞机、拍照或小象浇花入画'
  return '点下方封信台盖印（两人一起盖得双印章），或继续造景'
}
export function runShift(s, { say, cue, halt, finish }) {
  const w = s.world,
    has = (id) => s.players.some((p) => p.held === id) || s.pass?.a === id || s.pass?.b === id
  const list = () =>
    s.shop
      ? [...shopRooms[s.shop], ...w.people.filter((n) => n.room === s.shop)]
      : s.zone === 'town'
        ? [...w.people.filter((n) => !n.room), ...shops]
        : stations
  const walkable = (x, z) => s.shop ? shopInside(x, z) : s.zone === 'town' ? streetInside(x, z) : inside(x, z)
  const source = (a) => w.favor && (a.counter ? shops[w.favor.source].key === s.shop : shops[w.favor.source] === a)
  function crossThreshold(a) {
    halt()
    const entering = !!a.entrance
    const door = entering ? a : placeByKey[s.shop]
    if (entering && a.key === 'post') cue('exposeStreet')
    s.shop = entering ? door.key : null
    s.detailAt = -10
    s.doorLockUntil = s.t + 0.72
    const outStep = isPaintedDistrict() ? 0.48 : 1.02
    for (const p of s.players) {
      const side = p.i ? 1 : -1
      p.x = entering ? side * 2.12 : door.ax + side * 0.76
      p.z = entering ? 1.24 : door.az + outStep
      p.angle = entering ? Math.PI - side * 0.25 : -side * 0.24
      p.dash = 0
    }
    s.ttl = 0
    cue('door', { shop: s.shop, entering, doorway: door?.key })
  }
  function change(silent = false) {
    if (s.pass || s.players.some((p) => p.work)) {
      if (!silent || s.t >= s.doorWarnUntil) {
        s.doorWarnUntil = s.t + 2.2
        say('等搭档放下手里的活再一起出发。')
      }
      return false
    }
    if (s.countdown || s.heating || has(5)) {
      if (!silent || s.t >= s.doorWarnUntil) {
        s.doorWarnUntil = s.t + 2.2
        say('相机和热蜡不能放着不管，先收好再出门。')
      }
      return false
    }
    if (s.zone === 'town' && has(7)) {
      if (!silent || s.t >= s.doorWarnUntil) {
        s.doorWarnUntil = s.t + 2.2
        say('先把手里的东西交给' + residents[w.favor.to].name + '，或放回原店。')
      }
      return false
    }
    halt()
    s.zone = s.zone === 'town' ? 'room' : 'town'
    s.doorLockUntil = s.t + 0.72
    const painted = isPaintedDistrict()
    for (const p of s.players) {
      const side = p.i ? 1 : -1
      if (s.zone === 'town') {
        p.x = side * (painted ? 1.42 : 1.48)
        p.z = painted ? 3.82 : 8.15
        p.angle = painted ? -side * 0.39 : Math.PI - side * 0.18
      } else {
        p.x = painted ? side * 2.65 : -3.85 + side * 1.15
        p.z = painted ? 3.25 : -2.85
        p.angle = painted ? -side * 0.39 : -side * 0.22
      }
      p.dash = 0
    }
    cue('door', { zone: s.zone })
    if (s.zone === 'town') s.ttl = 0
    else say('回到愿望阁。', 2.2)
    return true
  }
  // Seamless walk-through thresholds: simply walking across an open sunlit doorway
  // enters or leaves the Wish Loft and every town shop with zero button press.
  function checkDoorway(p, moveX, moveZ) {
    if (s.t < s.doorLockUntil || p.work || s.pass) return false
    if (s.zone === 'room') {
      if (moveZ < -0.05 && Math.abs(p.x - -3.85) < 1.18 && p.z <= -4.68) {
        return change(true)
      }
      return false
    }
    if (s.shop) {
      if (moveZ > 0.05 && Math.abs(p.x) < 1.18 && p.z >= 2.08) {
        const leave = shopRooms[s.shop]?.find((a) => a.key === 'leave')
        if (leave) {
          crossThreshold(leave)
          return true
        }
      }
      return false
    }
    const home = placeByKey.home
    if (home && moveZ > 0.05 && Math.abs(p.x - home.x) < 1.45 && p.z >= (home.doorZ ?? 10.16)) {
      return change(true)
    }
    if (moveZ < -0.05) {
      for (const a of shops) {
        if (!a.entrance) continue
        const dzLimit = a.doorZ ?? -5.42
        if (Math.abs(p.x - a.x) < 1.18 && p.z <= dzLimit && p.z >= dzLimit - 0.95) {
          crossThreshold(a)
          return true
        }
      }
    }
    return false
  }
  function answer(p, n, cmd) {
    if (
      s.zone !== 'town' ||
      (s.shop || null) !== (n.room || null) ||
      !conversation(s, n, p).choices.some(([id]) => id === cmd)
    )
      return ''
    if (cmd === 'collect') {
      p.held = n.wish
      cue('take', n.wish)
    }
    if (cmd === 'deliver') {
      s.method = 'hand'
      finish()
      return ''
    }
    if (cmd === 'give' || cmd === 'cancel') for (const a of s.players) if (a.held === 7) a.held = null
    const line = respond(s, n, cmd)
    cue('journal')
    if (cmd === 'give') cue('finishFavor')
    return line
  }
  function hint(p, a) {
    const k = a.key
    if (s.zone === 'town') {
      if (a.entrance) return '进入' + a.title
      if (k.startsWith('npc')) return '和' + a.name + '说话'
      if (source(a)) return (has(7) ? '放回' : '领取') + w.favor.item
      if (k === 'pier') return s.remaining > 0 && !s.pierBoostUsed ? '敲响铜钟 · 轮渡 +8秒' : '敲响码头铜钟'
      return a.title
    }
    if (['archive', 'diary', 'screen', 'door'].includes(k)) return a.title
    if (!['wax', 'paper', 'desk'].includes(k)) return null
    if (s.phase !== 'arrange') return a.title + ' · 看玩法'
    if (k === 'paper')
      return s.loose ? '信纸在饭团那儿' : s.paper ? '信纸已备好' : p.held === 4 ? '放回信纸' : '拿一张信纸'
    if (k === 'wax')
      return s.wax ? '封蜡已备好' : s.heating >= 3 ? '取热蜡' : s.heating ? '加热中' : '点火煮蜡'
    if (s.sealed) return '印章已盖好'
    if (p.held !== null) return '放下' + inventory(s, p.held)
    if (s.wax && s.paper && s.effects.length) {
      const other = s.players[1 - p.i]
      return Math.hypot(other.x - a.x, other.z - a.z) < 2.95 ? '双人同心盖印' : '盖印封信'
    }
    return '查看缺少的材料'
  }
  function use(p, a) {
    const k = a.key
    if (k === 'door' || k === 'home') {
      change()
      return true
    }
    if (s.zone === 'town') {
      if (k.startsWith('npc')) {
        halt()
        a.pauseUntil = s.t + 1.38
        a.angle = Math.atan2(p.x - a.x, p.z - a.z)
        cue('talk', { p, n: a })
        return true
      }
      if (a.entrance || k === 'leave') {
        crossThreshold(a)
        return true
      }
      if (a.detail) {
        s.detailAt = s.t
        cue(k === 'phone' ? 'telephone' : 'paper')
        say(a.detail, 5)
        const spec = SHOP_DETAIL_INTEL[k]
        if (spec) {
          const clue = unlockIntelClue(s, spec.npcId, spec.clueId)
          if (clue) {
            cue('intel', { clue, short: spec.short, wish: spec.wish, x: a.x, z: a.z })
            cue('journal')
          }
        }
      } else if (k === 'vendor') {
        s.sodaAt = s.t
        cue('soda')
        say('咚。玻璃瓶滚下来了，瓶盖背面印着「再来一瓶」。', 3.8)
      } else if (source(a)) {
        if (p.held === 7) {
          p.held = null
          say('东西放回了柜台。')
        } else if (has(7)) say('搭档已经去取了。')
        else if (p.held !== null) say('腾一只手出来。可以按传递键交给搭档。')
        else {
          p.held = 7
          cue('catch')
          say(directions(s))
        }
      } else if (k === 'pier') {
        s.pierBellAt = s.t
        if (s.remaining > 0 && !s.pierBoostUsed) {
          s.pierBoostUsed = true
          s.remaining += 8
          cue('pierBell', { x: a.x, z: a.z, boost: true })
          say('叮咚——周野听见码头铜钟，替你们多等 8 秒！', 3.6)
        } else {
          cue('pierBell', { x: a.x, z: a.z, boost: false })
          say('码头铜钟响了，江上的轮渡呜呜回了一声汽笛。', 2.8)
        }
      } else if (k === 'bouquet') {
        s.petalsAt = s.t
        const react = reactInShop(s, 'florist', 'bouquet', a)
        if (!s.floristBlessUsed) {
          s.floristBlessUsed = true
          for (const n of w.people)
            if (
              n.room === 'florist' ||
              n.i === 2 ||
              (!n.room && Math.hypot(n.x - placeByKey.florist.x, n.z - placeByKey.florist.z) < 4.5)
            )
              n.trust = Math.min(9, n.trust + 1)
          cue('petals', { x: a.x, z: a.z, bless: true })
          cue('journal')
          say(react || '山茶的香气飘到了街上。阿棠在门口朝你们挥手。', 3.6)
        } else {
          cue('petals', { x: a.x, z: a.z, bless: false })
          say(react || '山茶开了。阿棠想给妈妈留一枝。', 3.4)
        }
      } else if (k === 'broth') {
        s.servedAt = s.t
        cue('serve')
        const react = reactInShop(s, 'noodles', 'broth', a)
        if (react) cue('journal')
        say(react || '靠窗那碗面盛好了。许知下班时，总爱坐在能看见渡船的地方。', 4.2)
      } else if (k === 'sew') {
        s.sewnAt = s.t
        s.fabric = (s.fabric + 1) % 3
        cue('sew')
        const react = reactInShop(s, 'tailor', 'sew', a)
        if (react) cue('journal')
        say(react || '一朵' + ['山茶红', '湖水蓝', '鹅黄'][s.fabric] + '的布花。祝岚给女儿缝的每条裙子上都有一朵。', 3.8)
      } else if (k === 'print') {
        s.printAt = s.t
        const react = reactInShop(s, 'post', 'print', a)
        if (react) cue('journal')
        cue('streetSnap', { x: a.x, z: a.z })
        say(react || '相纸慢慢显影。你们刚进店时的样子，留在了这一格。', 3.4)
      }
      return true
    }
    if (['archive', 'screen', 'diary'].includes(k)) {
      cue('open', { archive: 'album', screen: 'help', diary: 'diary' }[k])
      return true
    }
    if (!['wax', 'paper', 'desk'].includes(k)) return false
    if (s.phase !== 'arrange') {
      say(
        {
          wax: '看过小剧场后点火煮蜡。冒泡后趁热取出，太久会烧糊！',
          paper: '每封信都要一张信纸。看过小剧场，就能取用。',
          desk: '信纸、热蜡、至少一幅风景。放在一起，就能盖印。',
        }[k],
        4,
      )
      return true
    }
    if (k === 'paper') {
      if (s.loose) say('那张信纸让风吹到了饭团旁边，快去捡回来！')
      else if (p.held === 4) p.held = null
      else if (has(4) || s.paper) say('这一封已经有信纸了。')
      else if (p.held !== null) say('先把手里的东西放下。')
      else {
        p.held = 4
        cue('take')
        say('取到信纸。送到下方封信台，或者抛给搭档。')
      }
    } else if (k === 'wax') {
      if (s.wax || has(5)) say('这一封的蜡已经够了。')
      else if (!s.heating) {
        s.heating = 0.01
        cue('start')
        say('三秒后取蜡。可以先去拿纸，别烧糊啦！')
      } else if (s.heating < 3) say('蜡还没融化，看到冒泡再取。', 1.3)
      else if (p.held !== null) say('手上还有东西！快交给搭档。')
      else {
        s.heating = 0
        s.waxTime = 9
        p.held = 5
        cue('catch')
        say('小心烫！九秒内送到下面的封信台。', 1.7)
      }
    } else if (p.held === 4 || p.held === 5) {
      if (p.held === 4) s.paper = true
      else {
        s.wax = true
        s.waxTime = 0
      }
      p.held = null
      cue('latch')
      say(orderHint(s))
    } else if (!s.sealed && s.wax && s.paper && s.effects.length) {
      p.held = 6
      s.sealed = true
      const other = s.players[1 - p.i]
      if (Math.hypot(other.x - a.x, other.z - a.z) < 2.95) {
        s.duoSeal = true
        cue('duoSeal', { x: a.x, z: a.z })
        say('双人同心盖印！这封信盖上了金色双印章！', 3.8)
      } else {
        cue('stamp')
        say('盖好啦！到留声机寄信，或去镇上当面送出。', 4)
      }
    } else say(orderHint(s))
    return true
  }
  function accident(msg) {
    s.waxTime = s.heating = 0
    s.failed++
    for (const p of s.players) if (p.held === 5) p.held = null
    if (s.pass) for (const key of ['a', 'b']) if (s.pass[key] === 5) s.pass[key] = null
    say(msg, 3)
    cue('oops', 'wax')
  }
  function tick(dt) {
    walkTown(s, dt)
    if (s.remaining > 0) {
      const before = s.remaining
      s.remaining = Math.max(0, s.remaining - dt)
      if (!s.remaining) {
        s.departed = s.t
        w.replan = true
        say('汽笛响了，末班船离岸。把这封信留给明早吧。', 4.6)
        cue('boat')
        observe(s, '没赶上末班船，我们决定把话留到明早。')
      } else if (before > 25 && s.remaining <= 25) {
        w.replan = true
        cue('boat')
        say('码头亮起了最后一盏灯。还有二十五秒！')
      }
    }
    if (s.heating > 0) {
      const old = s.heating
      s.heating += dt
      if (old < 3 && s.heating >= 3) {
        cue('latch')
        say('封蜡冒泡啦！去左边取蜡。', 2)
      }
      if (s.heating >= 11) accident('糊锅啦！快回蜡炉重新点火。')
    }
    if (s.waxTime > 0 && (s.waxTime -= dt) <= 0) accident('蜡凝住了。回蜡炉再熬一勺。')
  }
  function addScene(k) {
    observe(s, wishes[s.id].replies[k])
    w.replan = true
    if (k === 'wind' && s.paper && !s.wax) {
      s.paper = false
      s.loose = true
      cue('gust')
      say('呼——信纸从桌上飞走了！去左下角找饭团拿回来。', 4)
    } else if (k === 'lamp' && s.waxTime > 0) {
      s.waxTime += 4
      say('花灯把蜡又焐热了一点，给你们多争取了四秒。')
    }
    if (s.effects.includes('rain') && s.effects.includes('lamp') && !s.linked) {
      s.linked = true
      cue('latch')
      say('灯光穿过雨滴，晚风镇的屋檐下挂起了彩虹。')
    } else if (!s.loose && s.effects.includes('wind') && s.effects.includes('rain')) {
      say('风卷着雨点，饭团把纸飞机叼回了屋里。')
      if (s.heating > 0 && s.heating < 3) s.heating = 2.95
    }
  }
  return { list, walkable, change, checkDoorway, answer, hint, use, tick, addScene }
}
