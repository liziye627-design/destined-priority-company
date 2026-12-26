// The modeled quay and painted game both opt into the compact floor plan.
// The sunny coastal district uses the original 52 m × 34 m street network.
export const streetscape = { width: 21.5, pitch: 21, origin: 0.745 }
export const shopView = { width: 12.8, pitch: 24, origin: 0.756 }

let painted = false
export function isPaintedDistrict() {
  return painted
}

function makeEntrance(key, title, x, z, ax, az, r, bounds, doorZ) {
  return { key, title, x, z, ax, az, r, bounds, entrance: true, doorZ }
}

function buildTownLayout() {
  return [
    makeEntrance('florist', '花信铺', -9.4, -6.2, -9.4, -5.2, 1.95, [28, 48, 12, 18], -5.42),
    {
      key: 'pier',
      title: '渡口长桥',
      x: 0,
      z: -21.6,
      ax: 0,
      az: -20.2,
      r: 2.25,
      bounds: [50, 34, 9, 14],
    },
    makeEntrance('post', '拾光照相馆', 9.4, -6.2, 9.4, -5.2, 1.95, [72, 48, 12, 18], -5.42),
    {
      key: 'home',
      title: '愿望阁',
      x: 0,
      z: 11.0,
      ax: 0,
      az: 9.85,
      r: 2.05,
      doorZ: 10.16,
      bounds: [50, 88, 12, 6],
    },
    makeEntrance('noodles', '晚风面馆', -17.2, -6.2, -17.2, -5.2, 1.95, [12, 48, 12, 18], -5.42),
    makeEntrance('tailor', '祝岚裁缝铺', 17.2, -6.2, 17.2, -5.2, 1.95, [88, 48, 12, 18], -5.42),
    {
      key: 'vendor',
      title: '买瓶汽水',
      x: -5.65,
      z: -6.45,
      ax: -5.1,
      az: -5.1,
      r: 1.85,
      bounds: [36, 52, 5.5, 11],
    },
  ]
}

function buildPaintedLayout() {
  const entrance = (key, title, x, bounds) => ({
    key,
    title,
    x,
    z: -2.42,
    ax: x,
    az: -1.12,
    r: 1.81,
    bounds,
    entrance: true,
    doorZ: -1.48,
  })
  return [
    entrance('florist', '花信铺', -4.85, [25, 54.5, 11.4, 21]),
    { key: 'pier', title: '渡口', x: -0.1, z: -6.05, ax: -0.74, az: -4.9, r: 1.74, bounds: [49.6, 51, 8, 13] },
    entrance('post', '拾光照相馆', 6.69, [77, 54.5, 14, 21]),
    {
      key: 'home',
      title: '返回愿望阁',
      x: 0,
      z: 5.46,
      ax: 0,
      az: 4.62,
      r: 1.35,
      doorZ: 4.86,
      bounds: [50, 89, 11, 5],
    },
    entrance('noodles', '晚风面馆', -7.98, [12, 54.5, 13.2, 21]),
    entrance('tailor', '祝岚裁缝铺', 8.97, [92, 54.5, 12.2, 21]),
    {
      key: 'vendor',
      title: '买瓶汽水',
      x: -3.65,
      z: -2.4,
      ax: -2.68,
      az: -1.51,
      r: 1.57,
      bounds: [33, 57.6, 4.2, 9.4],
    },
  ]
}

// Expansive sunlit 3D Ghibli town walkable zones (52m x 34m):
// 0: Main Sunlit Avenue & Camellia Plaza
// 1: Waterfront Promenade along the low whitewashed stone seawall
// 2: Grand Center Pier Vista Corridor
// 3: West Seaside Park Lane
// 4: West Garden Alley (between Noodles & Florist)
// 5: East Garden Alley (between Photo Studio & Tailor)
// 6: East Lighthouse Overlook Lane
// 7: Sunlit Wooden Pier jutting over the turquoise bay
// 8: Wish Loft Sunlit Garden Porch & Archway
const townAisles = [
  [-23.2, -5.6, 23.2, 6.6],
  [-23.2, -14.0, 23.2, -10.8],
  [-4.4, -11.4, 4.4, -5.0],
  [-23.2, -11.4, -20.2, -5.0],
  [-14.2, -11.4, -12.4, -5.0],
  [12.4, -11.4, 14.2, -5.0],
  [20.2, -11.4, 23.2, -5.0],
  [-1.85, -21.2, 1.85, -13.2],
  [-4.8, 5.8, 4.8, 10.5],
]

const paintedAisles = [
  [-9.83, -1.55, 9.83, 4.99],
  [-2.59, -3.44, 2.59, -1.29],
  [-0.79, -5.46, 0.79, -3.04],
]

// Favor sources are indexed from the first three locations (florist, pier, post).
export const shops = buildTownLayout()
export const placeByKey = Object.fromEntries(shops.map((a) => [a.key, a]))
let aisles = townAisles

export function usePaintedDistrict() {
  if (painted) return
  painted = true
  const next = buildPaintedLayout()
  shops.splice(0, shops.length, ...next)
  for (const k of Object.keys(placeByKey)) delete placeByKey[k]
  for (const a of shops) placeByKey[a.key] = a
  aisles = paintedAisles
  exit.title = '回到江边'
}

const exit = {
  key: 'leave',
  title: '回到镇上',
  x: 0,
  z: 2.75,
  ax: 0,
  az: 1.98,
  r: 1.27,
  bounds: [50, 89, 11, 5],
}
const counter = (key, title, x, bounds) => ({
  key,
  title,
  x,
  z: -2.62,
  ax: x,
  az: -1.35,
  r: 1.76,
  bounds,
  counter: true,
})
const object = (key, title, x, z, ax, az, bounds, detail) => ({
  key,
  title,
  x,
  z,
  ax,
  az,
  r: 1.69,
  bounds,
  detail,
})

export const shopRooms = {
  florist: [
    counter('bouquet', '拂一阵花雨', -0.28, [48, 40, 19, 16]),
    object(
      'phone',
      '接起电话',
      -2.44,
      -2.59,
      -2.44,
      -1.34,
      [31.4, 38, 8, 10],
      '「麻烦留一枝白山茶，别写价钱。她看见了，又该舍不得戴了。」',
    ),
    exit,
  ],
  post: [
    counter('print', '冲洗街景', 0.29, [52, 42, 25, 16]),
    object(
      'tripod',
      '看取景框',
      4.27,
      -1.04,
      3.21,
      -0.94,
      [83, 38, 12, 27],
      '取景框里是两把挨在一起的椅子。快门线拉得很长，坐下也够得着。',
    ),
    exit,
  ],
  noodles: [
    counter('broth', '留一碗热面', -1.26, [40, 34, 14, 21]),
    object(
      'fridge',
      '看汽水单',
      4.68,
      -1.12,
      3.48,
      -1.02,
      [87.4, 38, 10.5, 35],
      '橘子汽水一元，空瓶退两角。玻璃上贴着一张字条，「许知那瓶别冰」。',
    ),
    exit,
  ],
  tailor: [
    counter('sew', '缝一枚布花', 0.89, [57, 35, 14, 15]),
    object(
      'height',
      '比比身高',
      3.66,
      -2.48,
      3.06,
      -1.22,
      [77, 27, 7.8, 24],
      '门框上，阿棠一年比一年高。最上面一行铅笔字写着「今天起，轮我给妈妈量衣裳」。',
    ),
    exit,
  ],
}
export const shopTargets = [...new Set(Object.values(shopRooms).flat())]

export function shopInside(x, z) {
  return Math.abs(x) <= 3.61 && z >= -1.58 && z <= 2.19
}
export function streetInside(x, z) {
  return aisles.some((a) => contains(a, x, z))
}
export function streetClamp(x, z) {
  let best = { x: 0, z: 0 },
    dist = Infinity
  for (const [l, t, r, b] of aisles) {
    const cx = Math.max(l, Math.min(x, r)),
      cz = Math.max(t, Math.min(z, b))
    const d = Math.hypot(cx - x, cz - z)
    if (d < dist) {
      dist = d
      best = { x: cx, z: cz }
    }
  }
  return best
}
export function address(n) {
  // Talk side by side so the two faces stay in view from the low camera.
  if (n.room) {
    const side = n.x < 0 ? 1 : -1
    n.ax = Math.max(-3.42, Math.min(3.42, n.x + side * 1.18))
    n.az = Math.max(-1.45, Math.min(2.05, n.z + 0.22))
    return
  }
  const lim = painted ? 9.45 : 22.4
  const stepX = painted ? 1.43 : 1.38
  let ax = Math.max(-lim, Math.min(lim, n.x + (n.x < 0 ? stepX : -stepX)))
  let az = n.z + 0.23
  if (!streetInside(ax, az)) {
    const altX = Math.max(-lim, Math.min(lim, n.x - (n.x < 0 ? stepX : -stepX)))
    if (streetInside(altX, az)) ax = altX
    else {
      const safe = streetClamp(n.x, n.z + 0.65)
      ax = safe.x
      az = safe.z
    }
  }
  n.ax = ax
  n.az = az
}

function contains([l, t, r, b], x, z) {
  return x >= l && x <= r && z >= t && z <= b
}
function overlap(a, b) {
  const l = Math.max(a[0], b[0]),
    t = Math.max(a[1], b[1]),
    r = Math.min(a[2], b[2]),
    bt = Math.min(a[3], b[3])
  return l <= r + 1e-6 && t <= bt + 1e-6 ? [l, t, r, bt] : null
}
function segmentClear(a, b) {
  // Clip the segment to each walkable rectangle, then verify that their
  // intervals cover the entire trip. Sampling missed a small gap between
  // the steps and the soda machine when approaching from the landing.
  const dx = b.x - a.x, dz = b.z - a.z
  const intervals = []
  for (const [left, top, right, bottom] of aisles) {
    let start = 0, end = 1
    if (dx === 0) {
      if (a.x < left || a.x > right) continue
    } else {
      start = Math.max(start, ((dx > 0 ? left : right) - a.x) / dx)
      end = Math.min(end, ((dx > 0 ? right : left) - a.x) / dx)
    }
    if (dz === 0) {
      if (a.z < top || a.z > bottom) continue
    } else {
      start = Math.max(start, ((dz > 0 ? top : bottom) - a.z) / dz)
      end = Math.min(end, ((dz > 0 ? bottom : top) - a.z) / dz)
    }
    if (start <= end) intervals.push([start, end])
  }
  intervals.sort(([x], [y]) => x - y)
  let covered = 0
  for (const [start, end] of intervals) {
    if (start > covered + 1e-12) return false
    covered = Math.max(covered, end)
    if (covered >= 1) return true
  }
  return false
}

// Exact overlapping-rectangle portal router with shortest-distance aisle search
// and direct line-of-sight smoothing. Guarantees every segment stays strictly
// inside streetInside() across both the expansive 9-aisle 3D town and the
// legacy 3-aisle painted plate street.
export function streetPath(from, point) {
  const start = streetInside(from.x, from.z) ? { x: from.x, z: from.z } : streetClamp(from.x, from.z)
  const to = streetClamp(point.x, point.z)
  if (aisles.some((a) => contains(a, start.x, start.z) && contains(a, to.x, to.z))) return [to]
  if (segmentClear(start, to)) return [to]

  const n = aisles.length
  const startIdx = []
  const goalIdx = []
  for (let i = 0; i < n; i++) {
    if (contains(aisles[i], start.x, start.z)) startIdx.push(i)
    if (contains(aisles[i], to.x, to.z)) goalIdx.push(i)
  }
  if (!startIdx.length || !goalIdx.length) return [to]

  // Dijkstra over aisle portals so players always take the shortest scenic alley/passage.
  const bestDist = new Array(n).fill(Infinity)
  const bestPt = new Array(n).fill(null)
  const prev = new Array(n).fill(-1)
  const done = new Array(n).fill(false)
  for (const i of startIdx) {
    bestDist[i] = 0
    bestPt[i] = start
  }
  for (let iter = 0; iter < n; iter++) {
    let u = -1,
      d = Infinity
    for (let i = 0; i < n; i++) {
      if (!done[i] && bestDist[i] < d) {
        d = bestDist[i]
        u = i
      }
    }
    if (u < 0) break
    done[u] = true
    const cur = bestPt[u]
    for (let v = 0; v < n; v++) {
      if (v === u || done[v]) continue
      const box = overlap(aisles[u], aisles[v])
      if (!box) continue
      const [l, t, r, b] = box
      // Aim portal toward the destination while staying comfortably inside the shared overlap.
      const px = Math.max(l, Math.min(to.x, r))
      const pz = Math.max(t, Math.min(to.z, b))
      const nd = d + Math.hypot(px - cur.x, pz - cur.z)
      if (nd < bestDist[v]) {
        bestDist[v] = nd
        bestPt[v] = { x: px, z: pz }
        prev[v] = u
      }
    }
  }

  let endAisle = goalIdx[0],
    bestTotal = Infinity
  for (const g of goalIdx) {
    if (!bestPt[g]) continue
    const tot = bestDist[g] + Math.hypot(to.x - bestPt[g].x, to.z - bestPt[g].z)
    if (tot < bestTotal) {
      bestTotal = tot
      endAisle = g
    }
  }
  const chain = []
  for (let cur = endAisle; cur >= 0; cur = prev[cur]) {
    if (prev[cur] >= 0) chain.push(bestPt[cur])
  }
  chain.reverse()
  chain.push(to)

  // Light shortcut smoothing while preserving guaranteed walkable containment.
  const smooth = []
  let anchor = start
  let i = 0
  while (i < chain.length) {
    let far = chain.length - 1
    while (far > i && !segmentClear(anchor, chain[far])) far--
    const wp = chain[far]
    if (wp.x !== anchor.x || wp.z !== anchor.z || far === chain.length - 1) {
      smooth.push(wp)
      anchor = wp
    }
    i = far + 1
  }
  return smooth.length ? smooth : [to]
}
