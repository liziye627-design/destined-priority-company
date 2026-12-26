import { PI, TAU, T, sin, cos, clamp } from '../craft.js'
import { luminous, mapped } from './model.js'
import { texture, chinaSign, poster, patina } from './surfaces.js'
import { counter, drawers, clock, radio, fan, table, stool, shelving, oak, umber } from './rooms.js'
import { cooling, bottle, brass, iron, lantern, lit } from './details.js'
import { plant } from './flora.js'

const ivory = 0xfff7da,
  blue = 0x2b5f91,
  steel = 0xa6aaa3
function steam(p, x, y, z, s = 1) {
  p.setup(() => {
    const cloud = texture('Steam', 96, 96, (c) => {
      const g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
      g.addColorStop(0, '#fffff8')
      g.addColorStop(0.39, '#ffefda96')
      g.addColorStop(1, '#ffeed100')
      c.fillStyle = g
      c.fillRect(0, 0, 96, 96)
    })
    const steam = Array.from({ length: 12 }, () => {
      const w = new T.Sprite(
        new T.SpriteMaterial({
          map: cloud,
          transparent: true,
          depthWrite: false,
          toneMapped: false,
          opacity: 0.16,
        }),
      )
      w.name = 'Steam'
      p.g.add(w)
      return w
    })
    p.motion((state, t) =>
      steam.forEach((sprite, i) => {
        const u = (i * 0.139 + t * 0.54) % 1
        const a = i * 2.37 + u * 4.73
        sprite.position.set(
          x + s * (sin(a) * 0.077 + u * u * 0.198),
          y + u * s * 1.011,
          z + cos(a) * 0.107 * s,
        )
        sprite.scale.set((0.209 + 0.351 * u) * s, (0.32 + 0.397 * u) * s, 1)
        sprite.material.opacity = (1 - u) * 0.283
      }),
    )
  })
}
function bowl(p, x, y, z, s = 1, full = false) {
  const a = p.part(full ? 'Scallion_noodles' : 'Porcelain_bowl', x, y, z, 0, s)
  a.lathe(
    ivory,
    0,
    0,
    0,
    [
      [0, 0],
      [0.117, 0],
      [0.117, 0.039],
      [0.187, 0.068],
      [0.24, 0.141],
      [0.287, 0.23],
      [0.29, 0.27],
      [0.268, 0.277],
      [0.231, 0.159],
      [0.158, 0.091],
      [0.074, 0.068],
      [0, 0.068],
    ],
    22,
  )
  for (const [y, r] of [
    [0.251, 0.289],
    [0.229, 0.286],
    [0.058, 0.163],
  ])
    a.ring(blue, 0, y, 0, r, 0.008, PI / 2)
  for (let j = 0; j < 14; j++) {
    const q = (j * TAU) / 14
    a.oval(blue, 0.234 * sin(q), 0.141, 0.234 * cos(q), 0.023, 0.037, 0.009, -0.437, q, 0.61, 5)
  }
  if (full) {
    a.cyl(0xab5c29, 0, 0.231, 0, 0.257, 0.019, 0.249, 20)
    for (let j = 0; j < 7; j++) {
      const pts = []
      for (let k = 0; k <= 8; k++) {
        const q = (k * TAU) / 8 + j * 0.3,
          d = 0.053 + j * 0.017 + sin(q * 3 + j) * 0.045
        pts.push([d * cos(q), 0.25 + 0.013 * sin(q + j), d * sin(q)])
      }
      a.wire(0xffdc7a, pts, 0.014, 13, 5, true)
    }
    a.oval(ivory, 0.071, 0.269, -0.094, 0.119, 0.024, 0.086)
    a.oval(0xf0a527, 0.076, 0.289, -0.091, 0.057, 0.031, 0.059)
    for (let j = 0; j < 11; j++)
      a.box(0x57903e, 0.174 * sin(j), 0.279, 0.174 * cos(j), 0.045, 0.015, 0.029, 0, j)
    for (const d of [-1, 1])
      a.rod(0x793b20, [-0.114 + d * 0.033, 0.254, 0.016], [0.308 + d * 0.061, 0.637, -0.17], 0.009, 0.014)
    steam(a, 0, 0.287, 0)
  }
  a.shade(0, 0, 0, 0.406, 0.136, 0.402, 0.612)
  return a
}
function chopsticks(p, x, y, z, s) {
  const a = p.part('Bamboo_caddy', x, y, z, 0, s)
  a.cyl(0xb5502c, 0, 0.142, 0, 0.117, 0.288, 0.107, 11)
  a.cyl(0x642d22, 0, 0.289, 0, 0.099, 0.009, 0.099, 11)
  for (let i = 0; i < 15; i++) {
    const t = i * 2.398,
      r = i % 3 ? 0.097 : 0.048
    a.rod(
      i % 2 ? 0xd1a061 : 0xb1753c,
      [r * cos(t) * 0.719, 0.279, r * sin(t) * 0.719],
      [r * cos(t) * 1.284, 0.46 + 0.087 * sin(i), r * sin(t) * 1.284],
      0.011,
      0.015,
      5,
    )
  }
}
function steamer(p, x, y, z, layers = 3, s = 1) {
  const a = p.part('Bamboo_steamers', x, y, z, 0, s)
  for (let j = 0; j < layers; j++) {
    a.cyl(0xd69746, 0, 0.106 + j * 0.214, 0, 0.361, 0.199, 0.36, 20)
    for (let k = 0; k < 2; k++) a.ring(0x98582d, 0, 0.041 + 0.123 * k + j * 0.214, 0, 0.357, 0.015, PI / 2)
    a.box(0xab7238, 0.064 * j, 0.104 + j * 0.214, 0.363, 0.108, 0.123, 0.019, 0, 0.144 * j)
  }
  const top = layers * 0.214
  a.cyl(0xe0a557, 0, top + 0.042, 0, 0.294, 0.101, 0.374, 20)
  a.cyl(0xc89146, 0, top + 0.112, 0, 0.301, 0.053, 0.301, 20)
  a.ring(0x874721, 0, top + 0.137, 0, 0.062, 0.021)
  a.shade(0, 0, 0, 0.596, 0.225, 0.542, 0.86)
}
function urn(a, x, y, z, tint) {
  a.lathe(
    tint,
    x,
    y,
    z,
    [
      [0.01, 0],
      [0.125, 0],
      [0.168, 0.071],
      [0.176, 0.221],
      [0.119, 0.29],
      [0.118, 0.311],
      [0, 0.317],
    ],
    12,
  )
  a.cyl(0xbf6c32, x, y + 0.329, z, 0.12, 0.044, 0.133, 11)
  a.oval(0x724328, x, y + 0.353, z, 0.044, 0.045, 0.044)
  a.box(0xfae5a7, x, y + 0.167, z + 0.176, 0.094, 0.095, 0.011, 0, 0, PI / 4)
}
function pot(p, x, y, z) {
  const a = p.part('Stock_pot', x, y, z)
  a.cyl(iron, 0, 0.062, 0, 0.462, 0.121, 0.484, 18)
  a.cyl(luminous(0xef8622, 0.73), 0, 0.151, 0, 0.359, 0.053, 0.37, 16)
  a.cyl(steel, 0, 0.41, 0, 0.425, 0.491, 0.365, 24)
  a.cyl(0x6c5b43, 0, 0.661, 0, 0.406, 0.018, 0.414, 24)
  a.cyl(0xe8a448, 0, 0.681, 0, 0.386, 0.012, 0.392, 24)
  for (const d of [-1, 1]) a.ring(iron, d * 0.449, 0.547, 0, 0.113, 0.037, PI / 2)
  a.ring(0xd5c8a6, 0, 0.661, 0, 0.421, 0.031, PI / 2)
  a.ring(0x8a8876, 0, 0.227, 0, 0.379, 0.022, PI / 2)
  a.rod(iron, [0.184, 0.657, 0], [0.474, 1.176, -0.111], 0.023)
  a.rod(0x894825, [0.37, 0.972, -0.072], [0.551, 1.297, -0.145], 0.044)
  steam(a, 0.021, 0.702, 0.019, 1.413)
  a.shade(0, 0, 0, 0.741, 0.231, 0.741)
}

function pantry(p) {
  const a = p.part('Cook_line', -3.457, 0, -3.634)
  drawers(a, 0, 0, 0, 4.359, 1.099, 0.753, 6, 2, 0x815333)
  const rack = shelving(a, -1.13, 1.137, -0.156, 2.046, 2.856, 0.557, 2, 5, 0x824329)
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 2; k++) {
      const x = k - 0.501,
        y = 0.034 + j * 0.572
      if (j === 0 || j === 3) {
        for (let i = 0; i < 5; i++) bottle(rack, x + (i - 2) * 0.173, y, 0.136, 1.452, i % 4)
      } else if (k && j < 3) {
        for (let i = 0; i < 4; i++) bowl(rack, x, y + 0.095 * i, 0.05, 0.864)
      } else if (!k && j === 4) steamer(rack, x, y, 0, 3, 0.785)
      else
        for (let i = 0; i < 3; i++)
          urn(rack, x + (i - 1) * 0.313, y, 0.047, [0x88412b, 0xbc6335, 0x58493c][i])
    }
  // Hand-painted price board, enamel wall tiles, wok and ladles.
  a.box(0x3f3326, 1.077, 2.977, -0.291, 1.573, 2.118, 0.123)
  a.rect(poster('menu'), 1.077, 2.977, -0.213, 1.443, 1.972)
  for (let i = 0; i < 5; i++) {
    const u = 0.213 + i * 0.426
    a.box(0xc4ded3, u, 1.537, -0.244, 0.409, 0.66, 0.113)
    a.box(0x909e8a, u, 1.548, -0.183, 0.017, 0.664, 0.019)
  }
  a.cyl(iron, 0.209, 2.087, -0.019, 0.321, 0.067, 0.299, 22, PI / 2)
  a.rod(iron, [0.21, 2.301, -0.024], [0.196, 2.821, -0.071], 0.043)
  for (let i = 0; i < 3; i++) urn(a, 0.916 + 0.354 * i, 1.128, 0.063, [0xb45431, 0xb39554, 0x774730][i])
  a.box(iron, -0.072, 4.253, -0.045, 4.217, 0.152, 0.416)
  a.box(lit, -0.121, 4.161, -0.011, 4.038, 0.062, 0.127)
  a.light(0, 3.959, 0.554, 4.267, 1.698, 0xffda86)
}
function menuSlats(p, x, y, z) {
  const a = p.part('Handwritten_menu', x, y, z, PI / 2)
  a.box(0x653526, 0, 0, 0, 2.12, 1.694, 0.099)
  const dishes = ['红烧面', '阳春面', '葱油面', '排骨面', '荷包蛋']
  for (const [i, text] of dishes.entries()) {
    const u = (2 - i) * 0.398
    a.box(0xdea260, u, 0.01, 0.06, 0.354, 1.568, 0.047)
    const label = texture('Menu ' + text, 84, 360, (c, w, h) => {
      c.fillStyle = '#fed298'
      c.fillRect(0, 0, w, h)
      c.font = 'bold 47px "Songti SC",serif'
      c.textAlign = 'center'
      c.fillStyle = '#633823'
      for (const [j, l] of Array.from(text).entries()) c.fillText(l, 42, 75 + j * 78)
      c.fillStyle = '#af3326'
      c.font = 'bold 29px serif'
      c.fillText(['3.00', '2.00', '2.00', '3.50', '0.50'][i], 42, 324)
    })
    a.rect(mapped(label, 0xffffff, 0.38), u, 0.01, 0.089, 0.327, 1.497)
    a.oval(brass, u, 0.718, 0.093, 0.019)
  }
}
export function noodles(p) {
  pantry(p)
  clock(p, 0.061, 3.678, -4.018, 1.23)
  menuSlats(p, -5.978, 2.896, -1.72)
  const shopName = p.part('Lintel', -0.457, 4.435, -3.741)
  shopName.box(umber, 0, 0, 0, 2.448, 0.511, 0.135)
  shopName.rect(chinaSign('晚风面馆', 4.5, '#8d2921', '#ffe4a7'), 0, 0, 0.082, 2.322, 0.467)
  const a = counter(p, -2.172, -2.622, 6.791, 0x88492b, 0xb96936, 'stone')
  a.rect(chinaSign('热面 · 汽水', 5.57, '#7c3026', '#ffda84'), 0.476, 0.56, 0.667, 1.864, 0.333)
  pot(a, 0.9, 1.157, -0.061)
  steamer(a, -0.223, 1.162, -0.074, 3)
  steamer(a, -0.933, 1.162, 0.089, 2, 0.862)
  for (let i = 0; i < 3; i++) bowl(a, 1.863, 1.151 + 0.108 * i, -0.206, 0.915)
  chopsticks(a, 2.49, 1.157, -0.196, 1.123)
  for (let k = 0; k < 4; k++) bottle(a, 2.169 + 0.229 * k, 1.157, 0.256, 1.276, k)
  a.box(patina('wood', oak), -1.841, 1.204, -0.068, 1.007, 0.114, 0.704)
  for (let j = 0; j < 3; j++) a.oval(0xf1c891, -1.863 + 0.205 * j, 1.339, -0.061, 0.121, 0.078, 0.111)
  fan(a, -2.826, 1.152, -0.124, 0.421, 1.039)
  lantern(p, -4.93, 3.783, -1.841, 0.302)
  lantern(p, 4.903, 3.783, -1.71, 0.304)
  const freezer = cooling(p, 4.839, 0, -1.399, -0.379, 1.267)
  freezer.rect(chinaSign('雪柜 · 自取', 4.14, '#e5f6eb', '#216753'), 0, 0.576, 0.545, 0.824, 0.198)
  p.rect(poster('soda'), 6.003, 2.92, -1.325, 1.302, 1.778, 0, -PI / 2)
  const seat = table(p, 2.927, -2.875, 2.286, 1.319, 0.967)
  stool(p, 1.659, -2.349, 0xb04232, false)
  stool(p, 4.033, -2.274, 0x607775, false)
  bottle(seat, 0.852, 0.97, -0.284, 1.215)
  chopsticks(seat, 0.887, 0.969, 0.048, 0.855)
  const served = bowl(seat, -0.311, 0.979, 0.11, 1.197, true)
  served.motion((s) => {
    const t = clamp((s.t - s.servedAt) / 0.49, 0, 1)
    served.g.visible = s.servedAt > 0
    served.pos.y = 0.977 + sin(PI * t) * 0.238
    served.g.scale.setScalar(1.197 * (0.01 + 0.99 * t))
  })
  for (const d of [-1, 1]) {
    const tableTop = table(p, d * 5.206, 1.166, 1.642, 1.262, 0.941, d * 0.082)
    stool(p, d * 5.126, 2.19, 0x9c4329, true, PI + d * 0.1)
    stool(p, d * 4.139, 0.917, d > 0 ? 0x974633 : 0x38756d)
    bowl(tableTop, -0.231, 0.941, 0.081, 0.812, d < 0)
    chopsticks(tableTop, 0.482, 0.942, -0.373, 0.967)
    bottle(tableTop, 0.236, 0.947, -0.394, 1.113, 1)
    urn(tableTop, 0.532, 0.942, 0.021, 0x934323)
  }
  radio(p, 5.114, 1.119, -3.51, -0.246, 0.983)
  drawers(p, 5.077, 0, -3.506, 1.595, 1.09, 0.791, 2, 3)
  plant(p, -5.317, 0, 3.126, 1.642, 0, 1)
  p.halo(-1.246, 1.918, -2.133, 1.88, 0xffb029, 0.39)
}
