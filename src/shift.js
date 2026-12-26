import { placeByKey, shopRooms, shopInside, isPaintedDistrict } from './district.js'
import { voyage, newDeck, deckHint, deckStations, onDeck } from './voyage.js'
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
  react3DMood,
} from './town.js'
import { stations, inside, actions, wishes } from './story.js'
import { SHOP_DETAIL_INTEL, unlockIntelClue, ensureClueStore } from './intel.js'
import { noteQuestEvent, creditDuties } from './quests.js'

export function shiftState() {
  return {
    zone: 'room',
    deck: newDeck(),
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
    negativeAligned: false,
    detail: null,
    camelliaWax: false,
    clockHushed: false,
    townRain: null,
    rainMeet: null,
    umbrellaTag: null,
    sharedUmbrella: false,
    umbrellaBlownAt: -10,
    rainHolder: null,
    playerNote: '',
    doorLockUntil: 0,
    doorWarnUntil: 0,
    playMode: 'coop',
    activePlayer: 0,
    soloNeedleWait: 0,
  }
}
export function inventory(s, id) {
  if (id === null) return ''
  if (id < 4) return wishes[id].name
  return (
    {
      4: '信纸',
      5: (s.camelliaWax ? '山茶香蜡 ' : '热蜡 ') + Math.ceil(s.waxTime) + '秒',
      6: '给' + residents[recipients[s.id]]?.name + '的信',
      7: s.world.favor?.item,
      8: '白山茶花瓣',
      9: '热茶 ' + Math.ceil(s.deck.timer) + '秒',
    }[id] || ''
  )
}
export function orderHint(s) {
  if (s.zone === 'town') return directions(s)
  const carrying = (id) => s.players.some((p) => p.held === id)
  if (s.sealed) return '留声机、船邮筒都能寄信，也能亲手交给' + residents[recipients[s.id]].name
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
  const ferry = voyage(s, { say, cue, halt, finish })
  const w = s.world,
    has = (id) => s.players.some((p) => p.held === id) || s.pass?.a === id || s.pass?.b === id
  const list = () =>
    s.zone === 'ferry' ? deckStations.filter(a => a.key !== 'frame' || ((w.voyage.active || s.deck.free) === 'photo' && !w.voyage.ready)) : s.shop
      ? [...shopRooms[s.shop], ...w.people.filter((n) => n.room === s.shop)]
      : s.zone === 'town'
        ? [...w.people.filter((n) => !n.room), ...shops, ferry.board]
        : stations
  const walkable = (x, z) => s.zone === 'ferry' ? onDeck(x, z) : s.shop ? shopInside(x, z) : s.zone === 'town' ? streetInside(x, z) : inside(x, z)
  const source = (a) => w.favor && (a.counter ? shops[w.favor.source].key === s.shop : shops[w.favor.source] === a)
  function crossThreshold(a) {
    halt()
    const entering = !!a.entrance
    const door = entering ? a : placeByKey[s.shop]
    if (entering && a.key === 'post') cue('exposeStreet')
    s.shop = entering ? door.key : null
    if (s.shop) noteQuestEvent(s, 'shop', s.shop)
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
    if (s.zone === 'ferry') return false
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
    if (s.zone === 'town') {
      noteQuestEvent(s, 'town')
      s.ttl = 0
      if (w.favor && w.parcel !== null) {
        const p = [s.players[w.parcel], s.players[1 - w.parcel]].find(p => p.held === null)
        if (p) {
          p.held = 7
          w.parcel = p.i
          say('取回了' + w.favor.item + '，记得交给' + residents[w.favor.to].name + '。')
        } else {
          w.parcel = null
          say('腾不出手，' + w.favor.item + '已放回原处。')
        }
        cue('journal')
      }
    }
    else say('回到愿望阁。', 2.2)
    return true
  }
  // Seamless walk-through thresholds: simply walking across an open sunlit doorway
  // enters or leaves the Wish Loft and every town shop with zero button press.
  function checkDoorway(p, moveX, moveZ) {
    if (s.zone === 'ferry') return false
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
      s.pass ||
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
    if (cmd === 'give') cue('finishFavor', creditDuties(s))
    return line
  }
  function hint(p, a) {
    const k = a.key
    if (s.zone === 'ferry') return deckHint(s, k)
    if (s.zone === 'town') {
      if (k === 'board') return '登上晚风号 · G'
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
    if (k === 'wax') {
      if (p.held === 8 && !s.camelliaWax) return '投入白山茶花瓣 · 熬香蜡'
      return s.wax ? '封蜡已备好' : s.heating >= 3 ? '取热蜡' : s.heating ? '加热中' : '点火煮蜡'
    }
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
    if (s.zone === 'ferry') {
      ferry.use(p, a)
      return true
    }
    if (k === 'door' || k === 'home') {
      change()
      return true
    }
    if (s.zone === 'town') {
      if (k === 'board') {
        ferry.change(true)
        return true
      }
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
        const spec = SHOP_DETAIL_INTEL[k]
        const alreadyKnown = spec ? ensureClueStore(w).includes(spec.clueId) : false
        s.detailAt = s.t
        noteQuestEvent(s, 'detail', k)
        if (k === 'fridge' && alreadyKnown && !w.assists?.noodles) {
          cue('open', 'sodaChoice')
          return true
        }
        if (k === 'tripod' && alreadyKnown && !w.assists?.post) {
          performAssist('post', 'candid', a)
          return true
        }
        cue(k === 'phone' ? 'telephone' : 'paper')
        say(a.detail, 5)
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
          w.parcel = null
          cue('journal')
          say('东西放回了柜台。')
        } else if (has(7)) say('搭档已经去取了。')
        else if (p.held !== null) say('腾一只手出来。可以按传递键交给搭档。')
        else {
          p.held = 7
          w.parcel = p.i
          cue('journal')
          cue('catch')
          say(directions(s))
        }
      } else if (k === 'pier') {
        s.pierBellAt = s.t
        noteQuestEvent(s, 'pierBell')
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
        if (ensureClueStore(w).includes('c2_bottle') && !w.assists?.florist) {
          performAssist('florist', 'peel', a)
          return true
        }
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
        if (ensureClueStore(w).includes('c3_pocket') && !w.assists?.tailor) {
          performAssist('tailor', 'tuck', a)
          return true
        }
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
      if (p.held === 8 && !s.camelliaWax) {
        p.held = null
        s.camelliaWax = true
        if (!s.wax && !s.heating) s.heating = 0.01
        else if (s.heating > 6.5) s.heating = 5.0
        if (s.waxTime > 0) s.waxTime = Math.min(14, s.waxTime + 5)
        unlockIntelClue(s, 2, 'c2_bottle')
        cue('special', { kind: 'camelliaWax', x: a.x, z: a.z })
        cue('journal')
        say('✿ 白山茶花瓣入锅！封蜡香气四溢，热蜡持久且不怕糊锅！', 3.8)
      } else if (s.wax || has(5)) say('这一封的蜡已经够了。')
      else if (!s.heating) {
        s.heating = 0.01
        cue('start')
        say('三秒后取蜡。可以先去拿纸，别烧糊啦！')
      } else if (s.heating < 3) say('蜡还没融化，看到冒泡再取。', 1.3)
      else if (p.held !== null) say('手上还有东西！快交给搭档。')
      else {
        s.heating = 0
        s.waxTime = s.camelliaWax ? 14 : 9
        p.held = 5
        cue('catch')
        say(s.camelliaWax ? '山茶香蜡盛好啦！十四秒内送到封信台。' : '小心烫！九秒内送到下面的封信台。', 1.9)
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
        say('盖好啦！登船投进船邮筒、交给收件人，或用留声机寄出。', 4)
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
    // The two clocks are independent. Deck time never rewinds an already late letter.
    if (s.zone === 'ferry') return ferry.tick(dt)
    walkTown(s, dt)
    if (s.remaining > 0) {
      const before = s.remaining
      const rate = s.clockHushed ? 0.35 : 1
      s.remaining = Math.max(0, s.remaining - dt * rate)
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
      const burnAt = s.camelliaWax ? 18 : 11
      s.heating += dt
      if (old < 3 && s.heating >= 3) {
        cue('latch')
        say('封蜡冒泡啦！去左边取蜡。', 2)
      }
      if (s.heating >= burnAt) accident('糊锅啦！快回蜡炉重新点火。')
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
  function performAssist(shopKey, variant = 'best', anchor = null) {
    if (!w.assists) w.assists = { noodles: false, florist: false, post: false, tailor: false }
    const pos = anchor || shopRooms[shopKey]?.[0] || { x: 0, z: 0 }
    if (shopKey === 'noodles') {
      const xz = w.people[5]
      if (variant === 'iced') {
        react3DMood(s, 5, 'shock', '🥶 嘶——太冰啦!')
        xz.reaction = '嘶——冰得牙酸！小红帽小蓝帽故意拿冰镇汽水逗我提神是吧？'
        xz.reactionUntil = w.elapsed + 8
        cue('soda')
        say('许知：「嘶——冰得牙酸！快换瓶常温的橘子汽水来！」', 4.4)
        return { ok: false, comedic: true, line: xz.reaction }
      }
      w.assists.noodles = true
      unlockIntelClue(s, 5, 'c5_notice')
      xz.trust = Math.min(9, xz.trust + 1)
      xz.reaction = '呀，居然是常温不冰的橘子汽水！连瓶身都温温的，你们偷偷看冰柜字条啦？'
      xz.reactionUntil = w.elapsed + 8.5
      react3DMood(s, 5, 'happy', '🍊 常温汽水好暖!')
      observe(s, '实习生悄悄递了一瓶没冰过的常温橘子汽水。', 2)
      cue('assist', { shop: 'noodles', label: '✦ 现场助攻 · 常温橘子汽水!', x: pos.x, z: pos.z })
      cue('journal')
      say('✦ 现场助攻成功！许知接过常温橘子汽水，笑得眉眼都弯起来啦！', 4.4)
      return { ok: true, line: xz.reaction }
    }
    if (shopKey === 'florist') {
      const atang = w.people[2]
      w.assists.florist = true
      unlockIntelClue(s, 2, 'c2_bottle')
      atang.trust = Math.min(9, atang.trust + 1)
      atang.reaction = '太机灵啦！悄悄撕掉白山茶价签，妈妈就不会心疼舍不得戴啦✿'
      atang.reactionUntil = w.elapsed + 8.5
      react3DMood(s, 2, 'happy', '✿ 价签撕掉啦!')
      observe(s, '实习生悄悄撕掉了最里头那枝白山茶的价签。', 1)
      cue('petals', { x: pos.x, z: pos.z, bless: true })
      cue('assist', { shop: 'florist', label: '✦ 现场助攻 · 撕掉白山茶价签!', x: pos.x, z: pos.z })
      cue('journal')
      say('✦ 现场助攻成功！悄悄撕掉白山茶价签，阿棠高兴得直转圈✿', 4.4)
      return { ok: true, line: atang.reaction }
    }
    if (shopKey === 'post') {
      const cy = w.people[0]
      w.assists.post = true
      s.printAt = s.t
      unlockIntelClue(s, 0, 'c0_glass')
      cy.trust = Math.min(9, cy.trust + 1)
      cy.reaction = '喂、快门线怎么响了？！我连头发都没理好就被你们偷拍进去啦！'
      cy.reactionUntil = w.elapsed + 8.5
      react3DMood(s, 0, 'shy', '😳 被偷拍脸红逃走!')
      observe(s, '实习生在拾光照相馆踩下快门线，抓拍到陈屿红着耳尖的样子。', 0)
      cue('assist', { shop: 'post', label: '✦ 现场助攻 · 踩快门线偷拍合影!', x: pos.x, z: pos.z })
      cue('streetSnap', { x: pos.x, z: pos.z })
      cue('journal')
      say('✦ 现场助攻成功！咔嚓一声抓拍到陈屿脸红偷笑，已收入相纸！', 4.4)
      return { ok: true, line: cy.reaction }
    }
    if (shopKey === 'tailor') {
      const zl = w.people[3]
      w.assists.tailor = true
      unlockIntelClue(s, 3, 'c3_pocket')
      zl.trust = Math.min(9, zl.trust + 1)
      zl.reaction = '你们俩手真巧！把这朵山茶红布花悄悄夹进阿棠围裙兜，她明早准会笑出声。'
      zl.reactionUntil = w.elapsed + 8.5
      react3DMood(s, 3, 'warm', '♡ 夹进阿棠围裙兜啦')
      observe(s, '实习生把新缝好的小布花悄悄夹进了阿棠的围裙兜。', 1)
      cue('assist', { shop: 'tailor', label: '✦ 现场助攻 · 围裙兜藏好布花!', x: pos.x, z: pos.z })
      cue('journal')
      say('✦ 现场助攻成功！把新缝的小布花悄悄夹进阿棠围裙兜，祝岚笑得眼角发光！', 4.4)
      return { ok: true, line: zl.reaction }
    }
    return { ok: false }
  }
  return { list, walkable, change, checkDoorway, answer, hint, use, tick, addScene, performAssist, ferry }
}
