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
} from './town.js'
import { stations, inside, actions, wishes } from './story.js'

export function shiftState() {
  return {
    zone: 'room',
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
  if (!s.effects.length) return '选小雨、花灯、纸飞机或拍照入画'
  return '点下方封信台盖印，或继续叠加造景'
}
export function runShift(s, { say, cue, halt, finish }) {
  const w = s.world,
    has = (id) => s.players.some((p) => p.held === id) || s.pass?.a === id || s.pass?.b === id
  const list = () => (s.zone === 'town' ? [...w.people, ...shops] : stations)
  const walkable = (x, z) => (s.zone === 'town' ? streetInside(x, z) : inside(x, z))
  function change() {
    if (s.pass || s.players.some((p) => p.work)) return say('等搭档放下手里的活再一起出发。')
    if (s.countdown || s.heating || has(5)) return say('相机和热蜡不能放着不管，先收好再出门。')
    if (s.zone === 'town' && has(7))
      return say('先把手里的东西交给' + residents[w.favor.to].name + '，或放回原店。')
    halt()
    s.zone = s.zone === 'town' ? 'room' : 'town'
    for (const p of s.players) {
      p.x = (p.i ? 1 : -1) * (s.zone === 'town' ? 1.42 : 1.84)
      p.z = s.zone === 'town' ? 3.82 : 2.25
      p.angle = (p.i ? -1 : 1) * 0.39
    }
    cue('door')
    say(s.zone === 'town' ? directions(s) : '回到愿望阁。', 2.2)
  }
  function answer(p, n, cmd) {
    if (s.zone !== 'town' || !conversation(s, n, p).choices.some(([id]) => id === cmd)) return ''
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
      if (k === 'home') return a.title
      if (k.startsWith('npc')) return '和' + a.name + '说话'
      if (shops[w.favor?.source] === a) return (has(7) ? '放回' : '领取') + w.favor.item
      return '看看' + a.title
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
    return s.wax && s.paper && s.effects.length ? '盖印封信' : '查看缺少的材料'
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
        cue('talk', { p, n: a })
        return true
      }
      if (shops[w.favor?.source] === a) {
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
      } else say(a.tip)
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
      cue('stamp')
      say('盖好啦！到留声机寄信，或去镇上当面送出。', 4)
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
  return { list, walkable, change, answer, hint, use, tick, addScene }
}
