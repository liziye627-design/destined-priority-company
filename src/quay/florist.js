import { PI, TAU, cos, sin, clamp } from '../craft.js'
import { luminous } from './model.js'
import { chinaSign, patina, poster } from './surfaces.js'
import { bouquet, plant, trailing, blooms } from './flora.js'
import { clock, drawers, fan, radio, counter, shelving, table, oak, umber } from './rooms.js'
import { brass } from './details.js'

const fern = 0x396b54,
  porcelain = 0xffe2b3
const ceramics = [0xf3d7a2, 0x9cae8a, 0x448181, 0xa56242, 0x3d654e]
function vase(p, x, y, z, s, tint, petals, shape = 0) {
  const a = p.part('Cut_flowers', x, y, z, 0, s)
  const profile = shape
    ? [
        [0.067, 0],
        [0.148, 0.009],
        [0.188, 0.06],
        [0.25, 0.31],
        [0.191, 0.441],
        [0.106, 0.493],
        [0.099, 0.593],
        [0.128, 0.617],
        [0.137, 0.659],
        [0.119, 0.672],
        [0.101, 0.63],
      ]
    : [
        [0.017, 0],
        [0.145, 0.011],
        [0.156, 0.082],
        [0.212, 0.51],
        [0.236, 0.553],
        [0.201, 0.557],
        [0.185, 0.365],
      ]
  a.lathe(tint, 0, 0, 0, profile, 13)
  a.ring(
    shape ? brass : 0xd2c599,
    0,
    shape ? 0.066 : 0.486,
    0,
    shape ? 0.188 : 0.213,
    0.015,
    PI / 2,
    0,
    0,
    12,
  )
  a.cyl(0x354a32, 0, shape ? 0.626 : 0.517, 0, shape ? 0.101 : 0.196, 0.021, undefined, 10)
  if (petals) bouquet(a, 0, shape ? 0.651 : 0.511, 0, 1.371, petals, shape ? 5 : 8, petals === blooms[3])
  for (let i = 0; i < 6; i++)
    a.blade([0x6f8c4b, 0x448339, 0x3d904e][i % 3], 0, shape ? 0.654 : 0.53, 0, 0.148, 0.459, 0.527, i * 2.399)
  a.shade(0, 0, 0, 0.466, 0.171, 0.417)
}
function rotary(p, x, y, z) {
  const a = p.part('Rotary_telephone', x, y, z, 0.112, 1.09)
  const red = 0xbd3728
  a.bevel(0x553228, 0, 0.041, 0, 0.735, 0.082, 0.547, 0.033)
  a.bevel(red, 0, 0.184, 0, 0.716, 0.263, 0.509, 0.064)
  a.bevel(red, 0, 0.294, 0.061, 0.626, 0.171, 0.475, 0.052, 0.418)
  a.cyl(0xffe5b3, 0, 0.393, 0.103, 0.219, 0.037, 0.227, 24, 0.418)
  a.ring(brass, 0, 0.417, 0.114, 0.21, 0.015, PI / 2 + 0.418)
  const dial = a.part('Dial', 0, 0.426, 0.116)
  dial.roll.x = 0.42
  for (let i = 0; i < 10; i++) {
    const u = (i * TAU) / 11
    dial.cyl(0x823929, sin(u) * 0.15, 0, cos(u) * 0.15, 0.031, 0.017, 0.029, 8)
  }
  dial.cyl(0xcd7152, 0, 0, 0, 0.097, 0.021, 0.097, 12)
  dial.cyl(porcelain, 0, 0.015, 0, 0.078, 0.014, 0.078, 12)
  const b = a.part('Bakelite_receiver', 0, 0.524, -0.183)
  b.wire(
    red,
    [
      [-0.403, -0.026, 0],
      [-0.282, 0.103, 0],
      [0, 0.111, 0],
      [0.282, 0.108, 0],
      [0.399, -0.026, 0],
    ],
    0.071,
  )
  for (const d of [-1, 1]) {
    b.cyl(red, d * 0.352, 0.004, 0, 0.107, 0.179, 0.142, 13, 0, 0, d * 0.362)
    b.cyl(0x7c2a23, d * 0.377, -0.074, 0, 0.143, 0.032, 0.142, 13, 0, 0, d * 0.36)
    a.box(red, d * 0.228, 0.406, -0.183, 0.066, 0.206, 0.131)
  }
  const cable = []
  for (let i = 0; i < 95; i++) {
    const u = i / 94,
      theta = u * TAU * 15
    cable.push([
      -0.43 - 0.227 * sin(u * PI) + 0.036 * cos(theta),
      0.502 - 0.436 * sin(u * PI * 0.66) + 0.029 * sin(theta),
      -0.183 + 0.354 * u,
    ])
  }
  a.wire(0x392a24, cable, 0.015, 108, 4)
  a.shade(0, 0, 0, 0.711, 0.224, 0.542, 0.79)
  a.motion((s) => {
    const u = clamp((s.t - s.detailAt) / 2.318, 0, 1)
    b.pos.y = 0.524 + 0.35 * sin(PI * u)
    b.roll.z = 0.216 * sin(PI * u) + 0.029 * sin(TAU * 14 * u)
    dial.roll.y = sin(PI * u) * 1.63
  })
}
function hangPlant(p, x, z, s) {
  const a = p.part('Hanging_fern', x, 4.991, z, 0, s)
  for (let i = 0; i < 3; i++) {
    const u = (i * TAU) / 3
    a.rod(0xcba66b, [0, 0, 0], [0.243 * sin(u), -1.158, 0.243 * cos(u)], 0.013)
  }
  a.ring(brass, 0, -0.011, 0, 0.071, 0.018)
  plant(a, 0, -1.473, 0, 1.51, 0, 0, 0xa66f42)
  for (let i = 0; i < 5; i++)
    trailing(a, 0.231 * sin(i * 2.396), -1.137, 0.235 * cos(i * 2.396), 0.656 + 0.447 * a.world.rand(), 2)
  a.motion((s, t) => (a.roll.z = 0.047 * sin(t * 1.119 + x)))
}
function gift(p, x, y, z) {
  const a = p.part('Camellia_bouquet', x, y, z, 0.242)
  for (let j = 0; j < 4; j++) {
    const u = (j * PI) / 2
    a.patch(patina('cloth', j % 2 ? 0xe2aa68 : 0xffe0a3), 9, 8, (v, t) => {
      const q = u + (v - 0.5) * 2.199,
        r = 0.083 + 0.278 * t + 0.064 * sin(3 * PI * v) * t
      return [r * cos(q), t * (0.416 + 0.173 * sin(PI * v)), r * sin(q)]
    })
  }
  bouquet(a, 0, 0.272, 0, 1.261, 0xffeed8, 8)
  bouquet(a, 0.12, 0.264, 0.138, 0.844, 0xff7968, 4)
  a.ring(0xd4433c, 0, 0.147, 0, 0.174, 0.033, PI / 2)
  for (const d of [-1, 1]) {
    a.ring(0xd4433c, d * 0.098, 0.147, 0.19, 0.085, 0.021, 0.144, 0, -d * 0.27)
    a.blade(0xc33238, 0, 0.138, 0.214, 0.065, 0.179, 2.631, 0, d * 0.448)
  }
  a.shade(0, 0, 0, 0.523, 0.12, 0.414)
  a.motion((s) => {
    const u = clamp((s.t - s.petalsAt) / 1.823, 0, 1)
    a.roll.y = 0.242 + TAU * u
    a.pos.y = y + 0.171 * sin(u * PI)
  })
}
function petalShower(p) {
  const spray = p.part('Falling_camellias')
  for (let i = 0; i < 49; i++) {
    const a = spray.part('Petal_' + i)
    a.blade(luminous([0xffe6e6, 0xfd7993, 0xf95561, 0xffb7ae][i % 4], 0.59), 0, 0, 0, 0.078, 0.129)
    const u = cos(i * 2.399),
      v = sin(i * 2.399)
    a.motion((s, t) => {
      const age = s.t - s.petalsAt - (i % 9) * 0.079
      a.g.visible = s.petalsAt > 0 && age >= 0 && age < 4.321
      if (!a.g.visible) return
      const f = Math.min(1, age / 0.889)
      a.pos.set(
        -0.28 + u * f * (1.74 + age * 0.721) + sin(t * 2 + i) * 0.256,
        1.841 + 1.911 * f - age * 0.893 + 0.324 * sin(i + t * 2),
        -2.599 + f * (0.49 + v * 1.42) + age * 0.847,
      )
      a.roll.set(i + t, t * 1.952 + i, t * 3.053 - i)
    })
  }
}
export function florist(p) {
  const windowCounter = counter(p, -0.655, -2.632, 5.994, 0x477561, 0x779c76)
  windowCounter.rect(chinaSign('花信铺', 3.41, '#ece4bc', '#315640'), 0, 0.562, 0.672, 1.732, 0.507)
  rotary(windowCounter, -1.797, 1.164, 0.174)
  gift(windowCounter, 0.365, 1.157, 0.124)
  vase(windowCounter, -0.707, 1.164, -0.067, 0.924, 0xadc4a6, 0xea5d5c, 1)
  vase(windowCounter, 2.393, 1.163, -0.151, 1.13, 0xefe6d2, 0xffffff, 1)
  const wrap = windowCounter.part('Wrapping_rack', 1.454, 1.148, -0.16)
  for (let i = 0; i < 5; i++) {
    wrap.cyl(
      [0xd88769, 0x984937, 0xffdc9b, 0x7ea575, 0xe8bc8a][i],
      0,
      0.118 + i * 0.145,
      0,
      0.077,
      0.89,
      0.077,
      11,
      0,
      0,
      PI / 2,
    )
    wrap.cyl(0xf7daac, 0, 0.118 + i * 0.145, 0, 0.043, 0.94, 0.043, 9, 0, 0, PI / 2)
  }
  for (const d of [-1, 1]) wrap.box(0x844925, d * 0.462, 0.379, 0, 0.029, 0.736, 0.173)
  clock(p, 1.627, 3.697, -4.04, 1.069)
  const rack = shelving(p, 4.069, 0.307, -3.719, 3.306, 3.814, 0.691, 3, 3, 0x92603a)
  for (let k = 0; k < 3; k++)
    for (let j = 0; j < 3; j++) {
      vase(
        rack,
        (j - 1) * 1.102,
        k * 1.271 + 0.047,
        0.029,
        0.834 + 0.108 * p.world.rand(),
        ceramics[(j + 2 * k) % 5],
        blooms[(k * 2 + j) % 7],
        (j + k) % 2,
      )
      if ((j + k) % 2) plant(rack, (j - 1) * 1.102 + 0.362, k * 1.271 + 0.039, 0.124, 0.574)
    }
  drawers(p, 4.026, 0, -3.693, 3.428, 0.309, 0.798, 5, 1, fern)
  rack.rect(chinaSign('鲜花 · 代送', 5.133, '#fff5c5', '#773c2d'), 0, 3.84, 0.523, 1.874, 0.363)
  const bench = drawers(p, -4.646, 0, -3.599, 2.211, 1.051, 0.872, 3, 2, fern)
  radio(bench, -0.488, 1.084, -0.056, 0.36, 1.054)
  vase(bench, 0.542, 1.09, 0, 1.241, 0xf7e6d2, blooms[3], 1)
  p.rect(poster('river'), -4.587, 3.152, -4.053, 1.239, 1.677, 0, 0, -0.057)
  p.box(umber, -0.893, 4.581, -3.867, 3.03, 0.538, 0.145)
  p.rect(chinaSign('花信铺', 5.11, '#285445', '#f6de9a'), -0.893, 4.587, -3.781, 2.936, 0.483)
  for (const d of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const z = (j - 1) * 1.446 - 0.344
      const h = 0.84 + 0.214 * ((j + (d > 0 ? 1 : 0)) % 3)
      const v = table(p, d * 5.134, z, 1.419, 1.366, h, 0, oak)
      if (j === 1 && d === -1) fan(v, 0.278, h, -0.113, 0.326, 1.151)
      else
        vase(
          v,
          d * 0.292,
          h,
          0.108,
          1.227 + 0.142 * j,
          ceramics[(j + 2) % 5],
          blooms[(j + (d > 0 ? 3 : 0)) % 7],
          j % 2,
        )
      vase(v, d * -0.341, h, 0.236, 0.895, porcelain, blooms[(j + 1) % 6])
      plant(v, -d * 0.146, h, -0.376, 1.58, j === 2 ? 0xff9b4e : 0, 1)
      if (j !== 0) plant(p, d * 4.104, 0, z + 0.188, 1.21, blooms[j + 2])
    }
    hangPlant(p, d * 5.258, -1.116, 0.994)
    hangPlant(p, d * 2.146, -3.452, 0.772)
    plant(p, d * 5.359, 0, 2.553, 2.541, 0, 1)
    vase(p, d * 4.457, 0, 2.522, 1.289, ceramics[2], d < 0 ? 0xf9efcf : 0xff936e, 1)
  }
  petalShower(p)
}
