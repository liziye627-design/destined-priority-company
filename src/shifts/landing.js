// The straight strip at |x| <= 1.4 is the only way between levels.
// Target rings and mouse waypoints use exactly the same floor as WASD.
export const climb = 1.28,
  top = -0.86,
  base = 1.02
export const height = (z) => climb * Math.max(0, Math.min(1, (base - z) / (base - top)))
const clamp = (n, l, h) => Math.max(l, Math.min(n, h))
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
const destinations = {
  wind: [
    [-4.14, 2.13, '转动摇柄'],
    [2.45, -1.54, '趴到窗边'],
  ],
  string: [
    [-0.88, -1.45, '牵左环'],
    [0.88, -1.45, '牵右环'],
  ],
  mirror: [
    [-3.45, 1.92, '转铜镜'],
    [3.57, -1.53, '转窗镜'],
  ],
  rig: [
    [-2.46, 2.15, '接快门线'],
    [2.46, 2.15, '夹住定时器'],
  ],
  pose: [
    [-0.75, -1.36, '站进红圈'],
    [0.75, -1.36, '站进蓝圈'],
  ],
}
export const stations = (stage) =>
  destinations[stage === 'count' ? 'pose' : stage]?.map(([x, z, title]) => ({ x, z, title })) || []
export const freeStage = (stage) => stations(stage).length > 0
export function canStand(x, z) {
  return Math.abs(x) <= 6.12 && z >= -2.24 && z <= 3.69 && (Math.abs(x) <= 1.4 || z <= top || z >= base)
}
export function path(p, q, id) {
  if (!canStand(q.x, q.z)) return []
  const route = []
  const x = id ? 0.66 : -0.66
  if ((p.z >= base && q.z < base) || (p.z < base && q.z >= base)) route.push({ x, z: base + 0.12 })
  if ((p.z <= top && q.z > top) || (p.z > top && q.z <= top)) route.push({ x, z: top - 0.12 })
  if (p.z < q.z) route.reverse()
  route.push(q)
  return route
}
export function landing(i) {
  const players = [-1, 1].map((side) => ({
    x: side * 1.19,
    z: 3.09,
    angle: side * 0.32,
    walk: 0,
    steps: 0,
    action: 0,
    route: [],
    use: false,
  }))
  return {
    i,
    players,
    t: 0,
    age: 0,
    stage: i === 7 ? 'wind' : 'rig',
    ready: [false, false],
    method: '',
    mirror: [0, 1],
    message: '',
    smile: [true, true],
    wind: 0,
    solo: 0,
  }
}
export function change(l, stage) {
  l.stage = stage
  l.age = 0
  l.message = ''
  l.ready = [false, false]
  for (const p of l.players) {
    p.route = []
    p.use = false
    p.walk = 0
    p.action = 0
  }
}
export function steer(l, id, q = null) {
  const target = stations(l.stage)[id]
  if (!target || l.stage === 'count') return
  const p = l.players[id]
  p.route = path(p, q || target, id)
  p.use = !q
  if (p.route.length) l.message = ''
}
export function atRing(l, id) {
  const spot = stations(l.stage)[id]
  return !!spot && distance(l.players[id], spot) < (l.stage === 'pose' || l.stage === 'count' ? 0.39 : 0.68)
}
export function operate(l, id) {
  if (!freeStage(l.stage) || l.stage === 'count') return
  const p = l.players[id]
  // A tap away from the assigned ring is a walk command. The action
  // happens only on arrival, and a new movement key interrupts it.
  if (!atRing(l, id)) return steer(l, id)
  const q = stations(l.stage)[id]
  Object.assign(p, { x: q.x, z: q.z, route: [], use: false, action: 0.53 })
  l.message = ''
  if (l.stage === 'wind' && id === 0) {
    l.wind = Math.min(3, l.wind + 1)
    l.ready[0] = l.wind === 3
  } else if (l.stage === 'mirror') {
    l.mirror[id] = (l.mirror[id] + 1) % 3
    l.ready[id] = l.mirror[id] === (id ? 0 : 1)
  } else if (l.stage === 'pose' && l.ready[id]) l.smile[id] = !l.smile[id]
  else l.ready[id] = true
  if (l.ready.every(Boolean)) {
    if (l.stage === 'rig') change(l, 'pose')
    if (l.stage === 'wind') change(l, 'first')
  }
}
export function launch(l) {
  if (!['pose', 'mirror', 'string'].includes(l.stage) || !l.ready.every(Boolean)) return false
  if (!l.players.every((_, id) => atRing(l, id))) return false
  change(l, l.stage === 'pose' ? 'count' : 'last')
  return true
}
export function move(l, dt, keys) {
  l.age += dt
  l.t += dt
  if (!freeStage(l.stage)) return
  for (let id = 0; id < 2; id++) {
    const p = l.players[id]
    p.action = Math.max(0, p.action - dt)
    const row = id ? ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'] : ['KeyA', 'KeyD', 'KeyW', 'KeyS']
    let dx = +keys.has(row[1]) - keys.has(row[0])
    let dz = +keys.has(row[3]) - keys.has(row[2])
    const moving = !!(dx || dz)
    if (moving) {
      p.route = []
      p.use = false
      if (l.stage === 'count') {
        change(l, 'pose')
        l.ready = l.players.map((_, n) => n !== id && atRing(l, n))
        l.message = '快门停住了。站回圈里就能再拍。'
      }
    }
    const q = p.route[0]
    if (q) {
      dx = q.x - p.x
      dz = q.z - p.z
    }
    const dist = Math.hypot(dx, dz)
    const d = Math.min(dist, 4.21 * dt)
    const oldX = p.x,
      oldZ = p.z
    if (dist > 1e-5) {
      const x = clamp(p.x + (dx / dist) * d, -6.12, 6.12)
      const z = clamp(p.z + (dz / dist) * d, -2.24, 3.69)
      if (canStand(x, p.z)) p.x = x
      if (canStand(p.x, z)) p.z = z
      if (!canStand(x, z) && moving) l.message = '从中间铺着地毯的台阶上下楼。'
    }
    const walked = Math.hypot(p.x - oldX, p.z - oldZ)
    p.walk = clamp(p.walk + (walked > 0.001 ? 1 : -1) * dt * 11, 0, 1)
    p.steps += walked * 3.94
    if (walked > 0.001) p.angle = Math.atan2(dx, dz)
    if (q && distance(p, q) < 0.006) {
      p.route.shift()
      if (!p.route.length && p.use) operate(l, id)
      if (!freeStage(l.stage)) return
    }
    if (l.stage !== 'rig' && !atRing(l, id)) l.ready[id] = false
    if (l.stage === 'pose' && !p.route.length && !moving && atRing(l, id) && !l.ready[id]) operate(l, id)
  }
}
