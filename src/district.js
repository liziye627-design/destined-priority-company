// The artwork has a fixed horizon. All distances below are floor metres. The
// last four numbers on an anchor are its hit area in % of the painted frame
// (centre x/y, width, height), independent of the desktop's pixel ratio.
export const streetscape = { width: 21.5, pitch: 21, origin: 0.745 }
export const shopView = { width: 12.8, pitch: 24, origin: 0.756 }

function entrance(key, title, x, bounds) {
  return { key, title, x, z: -2.42, ax: x, az: -1.12, r: 1.81, bounds, entrance: true }
}
// Favor sources are indexed from the first three locations.
export const shops = [
  entrance('florist', '花信铺', -4.85, [25, 54.5, 11.4, 21]),
  { key: 'pier', title: '渡口', x: -0.1, z: -6.05, ax: -0.74, az: -4.9, r: 1.74, bounds: [49.6, 51, 8, 13] },
  entrance('post', '拾光照相馆', 6.69, [77, 54.5, 14, 21]),
  { key: 'home', title: '返回愿望阁', x: 0, z: 5.46, ax: 0, az: 4.62, r: 1.35, bounds: [50, 89, 11, 5] },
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
export const placeByKey = Object.fromEntries(shops.map((a) => [a.key, a]))

const exit = {
  key: 'leave',
  title: '回到江边',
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

// Keep feet on the pavement, apart from the two receding steps to the bell.
// Each overlap is wide enough to turn around or pass the other player.
const aisles = [
  [-9.83, -1.55, 9.83, 4.99],
  [-2.59, -3.44, 2.59, -1.29],
  [-0.79, -5.46, 0.79, -3.04],
]
export function shopInside(x, z) {
  return Math.abs(x) <= 3.61 && z >= -1.58 && z <= 2.19
}
export function streetInside(x, z) {
  return aisles.some((a) => contains(a, x, z))
}
export function address(n) {
  // Talk side by side so the two faces stay in view from the low camera.
  if (n.room) {
    const side = n.x < 0 ? 1 : -1
    n.ax = Math.max(-3.42, Math.min(3.42, n.x + side * 1.18))
    n.az = Math.max(-1.45, Math.min(2.05, n.z + 0.22))
    return
  }
  n.ax = Math.max(-9.45, Math.min(9.45, n.x + (n.x < 0 ? 1.43 : -1.43)))
  n.az = Math.max(-1.45, Math.min(4.65, n.z + 0.23))
}

// Rooms and the street each have their own navigation. Route across the
// centre of the quay thresholds when moving between different floor levels.
function contains([l, t, r, b], x, z) {
  return x >= l && x <= r && z >= t && z <= b
}
export function streetPath(from, point) {
  let to,
    distance = Infinity
  for (const [l, t, r, b] of aisles) {
    const x = Math.max(l, Math.min(point.x, r)),
      z = Math.max(t, Math.min(point.z, b))
    const d = Math.hypot(x - point.x, z - point.z)
    if (d < distance) {
      distance = d
      to = { x, z }
    }
  }
  if (aisles.some((a) => contains(a, from.x, from.z) && contains(a, to.x, to.z))) return [to]
  const path = []
  const inward = from.z > to.z
  const rear = inward ? to : from
  const front = inward ? from : to
  if (rear.z < -1.55 && !contains(aisles[1], front.x, front.z) && front.z >= -1.55)
    path.push({ x: rear.x, z: -1.4 })
  if (rear.z < -3.44 && !contains(aisles[2], front.x, front.z)) path.push({ x: rear.x, z: -3.18 })
  if (!inward) path.reverse()
  return [...path, to]
}
