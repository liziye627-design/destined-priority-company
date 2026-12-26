export const wishes = [
  {
    name: '油纸伞',
    from: '陈屿',
    title: '镜头之外',
    seconds: 20,
    line: '明天她就要走了……我还没有想好，该用什么理由再见她一面。',
    scenes: [
      [0, '他总是说，落日很好看。'],
      [5.62, '可我翻遍了四年的照片，才发现，'],
      [9.18, '我们好像没有一张合照。'],
      [13.14, '他一直在拍我。'],
      [16.16, '而我，也一直在画他。'],
    ],
    meaning: '我希望你也能出现在我的未来里。',
    answer: '后来我把画册给他看了。他翻了很久，翻到最后一张空白的纸，问我能不能给下次见面留着。',
    signed: '林夏',
    replies: {
      rain: '雨落下来的时候，他把伞往我这边偏。我把伞推了回去，两只手就这样碰到了一起。',
      wind: '那张速写飞到了他的鞋边。他蹲下去捡，和画里的那个人一模一样。',
      photo: '快门响之前，他终于肯从镜头后面走出来了。这回，照片里有我们两个。',
      lamp: '墙上的两个影子先碰了碰肩。他也往我这边挪了一点。',
      flower: '风把阳台新开的小花吹进了速写本，他替我把花瓣夹在写着我们名字的那一页。',
    },
  },
  {
    name: '白山茶',
    from: '阿棠',
    title: '留给妈妈的春天',
    seconds: 12,
    line: '妈妈好像从来没有收到过花。',
    scenes: [
      [0, '小时候，她把最好看的花别在我头上。'],
      [3.89, '我问她最喜欢哪一种，'],
      [5.94, '她说都好看。'],
      [7.97, '今天我才知道，'],
      [9.31, '她在书里藏了朵白山茶。'],
    ],
    meaning: '这一次，换我把春天送到你手里。',
    answer: '她把白山茶放进了常用的搪瓷杯。第二天我起床时，她正对着花梳头。',
    signed: '阿棠',
    replies: {
      rain: '她撑着我的伞穿过小巷。看见花的时候，她先替花挡住了雨。',
      wind: '那封信被吹进她的花篮里。她把落款念了两遍，笑着抬头看我。',
      photo: '她说等一等，回屋换了件最喜欢的衬衫。照片里她抱着花，也抱着我。',
      lamp: '灯亮了，她才看清窗台上的白山茶。她用手指轻轻碰了碰花瓣。',
      flower: '阳台浇开的花香飘进小巷，妈妈把刚摘下的小雏菊也插进了山茶旁边的杯子里。',
    },
  },
  {
    name: '月亮',
    from: '许知',
    title: '留一盏灯',
    seconds: 12,
    line: '我已经很久没有对自己说过什么好听的话了。',
    scenes: [
      [0, '今晚的轮渡，还是最后一班。'],
      [4, '倒影里有个人，看起来很累。'],
      [7.94, '我想对那个人说，'],
      [9.79, '今天，就到这里吧。'],
    ],
    meaning: '我也可以停下来，陪自己走一段路。',
    answer: '到家的时候，我给自己热了一碗汤。今晚先睡个好觉。',
    signed: '许知',
    replies: {
      rain: '雨轻轻打在伞上。我慢慢走完这条街，没有再赶路。',
      wind: '我把写给自己的纸飞机收好。明天，带上它去江边兜风。',
      photo: '我对着镜头笑了一次，拍下来才发现，自己笑起来还挺好看的。',
      lamp: '我点起一盏小灯。江面上也亮起一盏，像有人在等我。',
      flower: '窗边沾着水珠的小花开了，我在桌角摆了一小瓶，房间立刻暖了起来。',
    },
  },
  {
    name: '无字木牌',
    from: '愿望阁',
    title: '收件人是你',
    seconds: 12,
    line: '木牌背面，隐约有两枚小小的指纹。',
    scenes: [
      [0, '你已经替很多人说过我爱你了。'],
      [4, '可是你好像忘记了一个人。'],
      [8, '收件人，写的是你自己。'],
    ],
    meaning: '辛苦啦，今天也有好好生活。',
    answer: '轮渡已经靠岸，饭团也睡着了。把今天最后一点温柔留给自己吧。',
    signed: '命中注定有限公司',
    replies: {},
  },
]
export const actions = {
  rain: {
    name: '云雨工坊',
    short: '小雨',
    prompt: '接雨水',
    target: [0.38, 0.69],
    rate: 0.56,
    miss: '雨太大啦，伞翻了个面！',
    early: '还差几滴雨，重新接一次。',
  },
  wind: {
    name: '风物作坊',
    short: '纸飞机',
    prompt: '放纸飞机',
    target: [0.61, 0.88],
    rate: 0.73,
    miss: '风太大，纸飞机绕了一圈又飞回来了。',
    early: '风还太小，等它再转半圈。',
  },
  lamp: {
    name: '灯火阁',
    short: '花灯',
    prompt: '让影子相遇',
    target: [0.44, 0.62],
    rate: 0.45,
    miss: '影子错开了，再试一次。',
    early: '影子还差一点就碰到了。',
  },
  photo: { name: '拾光照相馆', short: '合照', prompt: '上好定时快门' },
  flower: { name: '小象花箱', short: '花香', prompt: '连浇三次开花' },
  needle: {
    name: '唱针',
    prompt: '对准唱针',
    target: [0.39, 0.74],
    rate: 0.58,
    early: '还没听清。等指针进入金色那段再松手。',
    miss: '唱针滑过去了，再试一次。',
  },
  crank: { name: '摇柄', prompt: '转动摇柄' },
}
export const stations = [
  { key: 'door', title: '出门 · 晚风镇', x: -3.85, z: -5.45, ax: -3.8, az: -4.05, r: 2.0 },
  { key: 'screen', title: '值班手册', x: 2.4, z: -5.45, ax: 2.4, az: -4.05, r: 2.1 },
  { key: 'wax', title: '煮封蜡', x: -5.35, z: 0.15, ax: -5.35, az: 1.55, r: 1.75 },
  { key: 'paper', title: '取信纸', x: 5.35, z: 0.15, ax: 5.35, az: 1.55, r: 1.75 },
  { key: 'desk', title: '封信台', x: 0, z: 7.15, ax: 0, az: 5.65, r: 1.95 },
  { key: 'archive', title: '翻看回信', x: 8.9, z: 6.1, ax: 7.75, az: 4.85, r: 1.95 },
  { key: 'diary', title: '居民手帐', x: -8.9, z: 6.1, ax: -7.75, az: 4.85, r: 1.95 },
  { key: 'tag0', x: -9.55, z: -4.85, ax: -9.4, az: -3.55, r: 2.05, title: '油纸伞' },
  { key: 'tag1', x: -8.35, z: -4.85, ax: -8.3, az: -3.55, r: 2.05, title: '白山茶' },
  { key: 'tag2', x: -7.15, z: -4.85, ax: -7.1, az: -3.55, r: 2.05, title: '月亮' },
  { key: 'tag3', x: -6.05, z: -4.85, ax: -6.05, az: -3.55, r: 2.05, title: '无字木牌' },
  { key: 'needle', x: -1.1, z: -0.45, ax: -1.1, az: 1.25, r: 2.15, title: '唱针' },
  { key: 'crank', x: 1.1, z: -0.45, ax: 1.1, az: 1.25, r: 2.15, title: '摇柄' },
  { key: 'rain', x: -9.5, z: 1.45, ax: -7.25, az: 1.85, r: 2.55, title: '云雨工坊' },
  { key: 'wind', x: 9.35, z: 1.35, ax: 7.25, az: 1.8, r: 2.45, title: '风物作坊' },
  { key: 'lamp', x: 8.45, z: -5.25, ax: 8.2, az: -3.5, r: 2.35, title: '灯火阁' },
  { key: 'photo', x: 6.35, z: 6.65, ax: 6.35, az: 4.95, r: 2.15, title: '照相馆' },
  { key: 'pet', x: -6.25, z: 6.75, ax: -6.25, az: 4.95, r: 2.25, title: '饭团' },
  { key: 'garden', x: -3.05, z: 8.15, ax: -3.05, az: 6.65, r: 1.95, title: '小象浇花' },
  { key: 'bell', x: 3.05, z: 8.15, ax: 3.05, az: 6.65, r: 1.95, title: '猫咪摇铃' },
]
export const byKey = Object.fromEntries(stations.map((s) => [s.key, s]))
export const focusMark = { x: 0, z: 3.15 }
// Spacious grand conservatory floor bounds (metres). Rectangles include the doll's foot radius.
export const bounds = [-10.1, -4.9, 10.1, 7.3]
export const blocks = [
  [-6.35, -0.82, -4.35, 1.12],
  [4.35, -0.82, 6.35, 1.12],
  [-1.45, 6.15, 1.45, 8.9],
  [-11.5, -6.9, -5.85, -4.2],
  [-5.75, -6.9, -1.95, -4.85],
  [6.2, -6.9, 11.5, -4.1],
  [-2.25, -1.55, 2.25, 0.72],
  [7.7, -0.05, 11.5, 2.75],
  [-7.85, 5.45, -4.65, 8.9],
  [4.75, 5.45, 7.85, 8.9],
  [-11.5, 2.95, -8.35, 8.9],
  [8.35, 2.95, 11.5, 8.9],
]
export const at = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
// The widest part of the canopy meets the doll at hat height. Use the same clearance for clicks, keys and pushes.
export const rainClearance = 1.95
export const inside = (x, z) =>
  x >= bounds[0] &&
  x <= bounds[2] &&
  z >= bounds[1] &&
  z <= bounds[3] &&
  Math.hypot(x - byKey.rain.x, z - byKey.rain.z) >= rainClearance &&
  !blocks.some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3])
// Small deterministic walking grid. Smoothing avoids grid corners on open floor.
export function pathTo(start, end, canWalk = inside) {
  const step = 0.34,
    queue = [{ x: start.x, z: start.z, ix: 0, iz: 0 }],
    seen = new Set(['0,0'])
  let last = queue[0],
    best = at(start, end)
  const clear = (a, b) => {
    const n = Math.ceil(at(a, b) / 0.11)
    for (let i = 1; i <= n; i++)
      if (!canWalk(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false
    return true
  }
  if (clear(start, end)) return [end]
  for (let j = 0; j < queue.length; j++) {
    const p = queue[j],
      d = at(p, end)
    if (d < best) {
      last = p
      best = d
    }
    if (d < step * 0.86) break
    for (const [u, v] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const ix = p.ix + u,
        iz = p.iz + v,
        key = ix + ',' + iz
      if (seen.has(key)) continue
      const q = { x: start.x + ix * step, z: start.z + iz * step, ix, iz, prev: p }
      if (!clear(p, q)) continue
      queue.push(q)
      seen.add(key)
    }
  }
  const steps = []
  for (let p = last; p.prev; p = p.prev) steps.unshift(p)
  if (clear(last, end)) steps.push(end)
  const smooth = []
  let p = start
  while (steps.length) {
    let j = steps.length - 1
    while (j > 0 && !clear(p, steps[j])) j--
    p = steps[j]
    smooth.push(p)
    steps.splice(0, j + 1)
  }
  return smooth
}
