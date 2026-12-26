// Follow the ordinary walk mesh and the ordinary doors. Only the final point
// opens a workbench. No shop, favor or counter is consumed on the way.
export function stopFor(i, answer) {
  if (i <= 3) return ['room', 'dispenser', '心愿扭蛋机']
  if (i === 4) return ['noodles', 'broth', '晚风面馆']
  if (i === 5) return ['tailor', 'height', '祝岚裁缝铺']
  if (i === 6) return answer ? ['noodles', 'broth', '晚风面馆'] : ['town', 'pier', '渡口长桥']
  return i === 7 ? ['room', 'crank', '天台摇柄'] : ['room', 'photo', '愿望阁相机']
}

export function roadblock(s) {
  if (s.id !== null) return '先把手里的心愿寄出去，再接下一班。'
  if (s.pass) return '等手里的东西落稳，再出发。'
  if (s.zone === 'ferry' && (s.deck.timer || s.deck.locker.some((v) => v !== null)))
    return '带着船上的东西呢，先回岸再出发。'
  if (s.players.some((p) => p.held !== null)) return '先送出手里的东西，或放回原处，再来回访。'
  return ''
}
export function nextDoor(s, place) {
  if ((s.shop || s.zone) === place) return null
  if (s.zone === 'ferry') return 'land'
  if (s.zone === 'room') return 'door'
  if (s.shop) return 'leave'
  return place === 'room' ? 'home' : place
}
export function road(game, arrive) {
  const s = game.state
  let trip = null
  function cancel(warn = '') {
    if (!trip) return
    const p = s.players[trip.p]
    if (p.route === trip.path) {
      p.route = []
      p.pending = null
    }
    trip = null
    if (warn) game.say(warn, 3)
  }
  function start(i, answer, p) {
    const [place, key, name] = stopFor(i, answer)
    trip = { i, place, key, name, p, path: null, since: s.t, stop: '', attempt: 0 }
    game.say('去' + name + ' · 自己移动可改道', 2.8)
  }
  function tick() {
    if (!trip) return
    const { i, place, key } = trip
    const p = s.players[trip.p]
    const issue = roadblock(s)
    if (issue || s.capsule) return cancel(issue)
    if (p.work || (p.route.length && p.route !== trip.path)) return cancel()
    if (s.t - trip.since > 35) return cancel('在这里歇一下。按 N 可以重新出发。')
    if (s.t < s.doorLockUntil || p.route.length) return
    const door = nextDoor(s, place)
    const target = game.list().find((a) => a.key === (door || key))
    if (!target) return cancel('这条路暂时走不通，按 N 再选地点。')
    if (!door && Math.hypot(p.x - target.x, p.z - target.z) <= target.r + 0.04) {
      trip = null
      if (i <= 3) {
        game.act(p, target, true)
        if (s.capsule?.stage === 'ready') game.turnCapsule(i - 1)
      } else arrive(i)
      return
    }
    if (trip.stop !== target.key) {
      trip.stop = target.key
      trip.attempt = 0
    }
    if (++trip.attempt > 3) return cancel('在这里停一停。按 N 重新出发。')
    if (door) game.walkTo(p, target)
    else game.walkTo(p, null, { x: target.ax, z: target.az })
    if (trip) trip.path = p.route
  }
  return {
    start,
    cancel,
    tick,
    get trip() {
      return trip
    },
  }
}
