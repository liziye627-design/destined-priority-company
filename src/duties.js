import { wishes } from './story.js'
import { favors, residents, recipients, shops, roomLabel } from './town.js'
import { shopRooms } from './district.js'
import { jobs, deckGoal, deckHint, deckRecipient } from './voyage.js'

// The log reads the same inventory used by E/Enter. No checkboxes grant a story fact.
export function holder(s, item) {
  if (s.pass?.a === item) return s.pass.to
  if (s.pass?.b === item) return s.pass.from
  if (s.zone === 'ferry' && item !== 9) return s.deck.locker.indexOf(item)
  return s.players.findIndex((p) => p.held === item)
}
const stop = (key, hint, player = -1) => ({ key, hint, player })

function route(s, place, goal) {
  const here = s.shop || s.zone
  if (here === place) return goal
  if (s.zone === 'ferry') return stop('land', '从舷梯下船，再' + goal.hint)
  if (s.zone === 'room') {
    if (s.countdown) return stop('pet', '先让饭团按下快门')
    if (holder(s, 5) >= 0) return stop('desk', '先放好手里的热蜡', holder(s, 5))
    if (s.heating) return s.heating >= 3 ? stop('wax', '先取热蜡，放到封信台') : stop('', '先等封蜡煮好，再取走')
    return stop('door', '从圆窗出门，' + goal.hint)
  }
  if (s.shop) return stop('leave', '离开' + roomLabel(s.shop) + '，' + goal.hint)
  if (place === 'ferry') return stop('board', '到渡口登上晚风号')
  if (place === 'room') {
    if (holder(s, 7) >= 0 && s.world.favor) {
      const f = s.world.favor
      return toResident(s, f.to, '把' + f.item + '交给' + residents[f.to].name, holder(s, 7))
    }
    return stop('home', '回愿望阁，' + goal.hint)
  }
  return stop(place, '进' + roomLabel(place) + '，' + goal.hint)
}

function toResident(s, index, hint, actor = -1) {
  const n = s.world.people[index]
  if (!n) return stop('', '街坊还没回来，稍后再来看看')
  return route(s, n.room || 'town', stop(n.key, hint, actor))
}
function nextWish(s, i, inHand, locked) {
  if (locked) return stop('', '先送到三种心愿，星光扭蛋就会出现')
  if (s.id !== null && s.id !== i) return stop('', '先送出手里的「' + wishes[s.id].name + '」')
  const loft = (key, hint, player) => route(s, 'room', stop(key, hint, player))
  if (s.phase === 'pick') {
    if (inHand >= 0) return loft(inHand ? 'crank' : 'needle', '把' + wishes[i].name + '放进留声机', inHand)
    if (s.players.every((p) => p.held !== null)) return loft('dispenser', '先放回一颗扭蛋')
    return loft('dispenser', '去扭蛋机选「' + wishes[i].name + '」')
  }
  if (s.phase === 'tune')
    return !s.needle ? loft('needle', '唱针进金色区时松手') : loft('crank', '按住摇柄直到上满')
  if (s.sealed) {
    if (s.zone === 'ferry') return stop('mailbox', '投进船邮筒，寄出这一封')
    if (s.zone === 'town')
      return toResident(s, recipients[i], '把信交给' + residents[recipients[i]].name, holder(s, 6))
    return loft('needle', '用留声机寄，或出门登船、当面送信', holder(s, 6))
  }
  if (s.countdown) return loft('pet', '让饭团按快门，或走到光圈里')
  if (holder(s, 5) >= 0) return loft('desk', '把热蜡放到封信台', holder(s, 5))
  if (holder(s, 4) >= 0) return loft('desk', '把信纸放到封信台', holder(s, 4))
  if (s.heating >= 3) return loft('wax', '取出热蜡，送到封信台')
  if (s.loose) return loft('pet', '找饭团取回信纸')
  if (!s.paper) return loft('paper', '从右边拿一张信纸')
  if (!s.wax && !s.heating) return loft('wax', '去左侧点火煮蜡')
  if (!s.effects.length) return loft('lamp', '造一处风景，试试让两道灯影重合')
  if (!s.wax) return stop('', '等炉子冒泡，取热蜡')
  return loft('desk', '在封信台盖印，搭档也可以走近')
}
function wishRow(s, i) {
  const w = wishes[i]
  const inHand = holder(s, i)
  const active = s.id === i || inHand >= 0
  const started = s.id === i
  const unlocked = i < 3 || [0, 1, 2].every((id) => s.delivered.includes(id))
  const done = s.delivered.includes(i) && !active
  const next = nextWish(s, i, inHand, !unlocked)
  const steps = [
    ['把「' + w.name + '」放进留声机', started],
    ['对准唱针，摇满手柄', started && s.needle && s.power === 1],
  ]
  if (i < 3)
    steps.push(
      ['封信台备齐纸和蜡，至少造一景', started && s.paper && s.wax && s.effects.length > 0],
      ['盖章后寄信或交给' + residents[recipients[i]].name, false]
    )
  else steps.push(['听完写给你们的心愿', false])
  return {
    id: 'wish/' + i,
    portrait: [1, 2, 5, 4][i],
    title: w.name,
    by: w.signed,
    subtitle: w.title,
    note: w.line,
    active,
    done,
    collected: s.delivered.includes(i),
    status: done
      ? '已寄出'
      : active
        ? s.sealed
          ? '待寄出'
          : '进行中'
        : !unlocked
          ? '待解锁'
          : s.id !== null
            ? '待接'
            : '可接',
    steps: steps.map(([label, flag]) => [label, done || flag]),
    next,
    reward: i === 3 ? '完成后收下属于你们的回信' : '集齐三种心愿，解锁星光扭蛋',
  }
}
function favorRow(s, f) {
  const w = s.world
  const active = w.favor?.i === f.i
  const done = w.done.includes(f.i)
  const collected = w.history.includes(f.i)
  const from = w.people[f.i],
    to = w.people[f.to],
    source = shops[f.source]
  const got = active && (holder(s, 7) >= 0 || w.parcel !== null)
  const onBoard = got && deckRecipient(s)
  const blocked = !active && !!w.favor
  const next = done
    ? null
    : blocked
      ? stop('', '先送完「' + w.favor.title + '」，或找委托人归还')
      : !active
        ? toResident(s, f.i, '找' + from.name + '选择「帮忙」')
        : onBoard
          ? stop(
              onBoard,
              '到' + (onBoard === 'purser' ? '值班台' : '窗边') + '把' + f.item + '交给' + to.name,
              holder(s, 7)
            )
          : got
            ? toResident(s, f.to, '把' + f.item + '交给' + to.name, holder(s, 7))
            : source.entrance
              ? route(s, source.key, stop(shopRooms[source.key][0].key, '到柜台取' + f.item))
              : route(s, 'town', stop(source.key, '到渡口铜钟取' + f.item))
  return {
    id: 'favor/' + f.i,
    title: f.title,
    by: from.name,
    portrait: f.i,
    note: done ? f.end : f.ask,
    subtitle: from.name + ' → ' + to.name,
    active,
    done,
    collected,
    next,
    status: done ? '已送达' : got ? '送件中' : active ? '已接' : collected ? '可重温' : blocked ? '待接' : '可接',
    steps: [
      [roomLabel(from.room) + ' · 找' + from.name + '接差事', done || active],
      [source.title + ' · 取' + f.item, done || got],
      [(onBoard ? '晚风号甲板' : roomLabel(to.room)) + ' · 亲手交给' + to.name, done],
    ],
    reward: '送达时，仍在走的末班倒计时加 15 秒',
  }
}
function ferryRow(s, j) {
  const v = s.world.voyage
  const active = v.active === j.id,
    ready = active && v.ready
  const done = v.stamps.includes(j.id)
  const underway = active && s.deck.timer > 0
  const goal = active ? deckGoal(s) : 'purser'
  const other = !active && v.active && jobs.find((row) => row.id === v.active)
  const next = done
    ? null
    : other
      ? stop('', '先交「' + other.title + '」，或找周野换班')
      : route(s, 'ferry', stop(goal, deckHint(s, goal), goal === 'windowSeat' ? holder(s, 9) : -1))
  return {
    id: 'ferry/' + j.id,
    title: j.title,
    by: j.from,
    portrait: [5, 2, 1][jobs.indexOf(j)],
    note: done ? j.reply : j.note,
    subtitle: j.from + ' · ' + j.stamp + '章',
    active,
    done,
    ready,
    collected: done,
    next,
    status: done ? '已盖章' : ready ? '待交班' : active ? '当班' : other ? '待接' : '可接',
    steps: [
      ['找周野，领一张值班单', done || active],
      [j.steps[0], done || ready || underway],
      [j.steps[1], done || ready],
      ['回到周野身边交班盖章', done],
    ],
    reward: '「' + j.stamp + '」船章  ·  ' + residents[j.friend].name + '信赖 +1',
    image: j.id === 'photo' && (ready || done) && v.photo,
  }
}
export function dutyPages(s) {
  return [wishes.map((_, i) => wishRow(s, i)), favors.map((f) => favorRow(s, f)), jobs.map((j) => ferryRow(s, j))]
}
// Recalculate after each doorway. The same route resolver also handles held items,
// a changed shift, a resident entering a shop, or a photograph in progress.
export function missionStop(s, action) {
  if (!action) return null
  if (action.type === 'wish') {
    const carried = wishes.findIndex((_, i) => holder(s, i) >= 0)
    const unopened = wishes.findIndex((_, i) => !s.delivered.includes(i))
    const id = s.id ?? (carried >= 0 ? carried : (action.suggest ?? Math.max(0, unopened)))
    return wishRow(s, id).next
  }
  if (action.type === 'voyage') {
    const key = deckGoal(s)
    return route(s, 'ferry', stop(key, deckHint(s, key), key === 'windowSeat' ? holder(s, 9) : -1))
  }
  if (action.type === 'rainMeet') return route(s, 'town', stop('', '去江岸借走一把伞'))
  if (action.type === 'town') return route(s, 'town', stop('', '已经来到镇上'))
  if (action.type === 'visit') {
    const f = s.world.favor
    // A ticket or a bouquet can temporarily use the same counter. Never
    // loop between taking and returning the parcel when following a pin.
    if (
      f &&
      ((action.key === 'pier' && shops[f.source].key === 'pier') ||
        (action.key === 'bouquet' && shops[f.source].key === 'florist'))
    ) {
      const task = favorRow(s, f)
      return { ...task.next, duty: task.id, hint: '先办完「' + f.title + '」 · ' + task.next.hint }
    }
    return route(s, action.place, stop(action.key, action.label))
  }
  if (action.type === 'station') return route(s, 'room', stop(action.key, action.label))
  if (action.type === 'slip' && s.zone !== 'room') return route(s, 'room', stop('', action.label))
  return null
}
export function trackedDuty(s) {
  const w = s.world
  const key = w.tracked
  if (key?.startsWith('wish/')) return wishRow(s, s.id ?? Number(key.slice(-1)))
  if (key?.startsWith('favor/')) return favorRow(s, favors[Number(key.slice(-1))])
  if (key?.startsWith('ferry/'))
    return ferryRow(
      s,
      jobs.find((j) => key === 'ferry/' + j.id)
    )
  return null
}
export function goToDuty(game, duty, selected) {
  const s = game.state
  if (s.pass || game.busy() || !duty?.next?.key) return false
  const next = duty.next
  const target = game.list().find((a) => a.key === next.key)
  if (!target) return false
  let p = s.players[next.player] || s.players[selected]
  const pickup =
    ['wax', 'paper', 'pet', 'galley', 'bouquet', 'print', 'pier', 'dispenser'].includes(target.key) ||
    (target.key === 'desk' && s.paper && s.wax && !s.sealed)
  if (pickup && p.held !== null && s.players[1 - p.i].held === null) p = s.players[1 - p.i]
  game.walkTo(p, target)
  return p.i
}
