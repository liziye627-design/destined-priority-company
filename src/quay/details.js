import { PI, sin, cos, TAU } from '../craft.js'
import { luminous } from './model.js'
import { chinaSign, panes, patina, poster } from './surfaces.js'
import { plant, trailing, blooms } from './flora.js'

export const brass = 0xc68946,
  iron = 0x423c39
const milk = 0xffeac0,
  cord = 0x282832
export const lit = luminous(0xfff4cb)
export function AC(p, x, y, z) {
  const a = p.part('Condenser', x, y, z)
  for (const u of [-0.31, 0.31]) {
    a.box(iron, u, -0.32, 0.17, 0.038, 0.046, 0.46)
    a.rod(iron, [u, -0.3, 0.36], [u, -0.54, 0], 0.017)
  }
  a.bevel(0xddd3b9, 0, 0, 0.18, 0.96, 0.57, 0.34, 0.04)
  a.cyl(0x2f3d46, -0.154, 0, 0.35, 0.236, 0.023, 0.235, 18, PI / 2)
  for (let j = 0; j < 4; j++)
    a.oval(
      0x66675c,
      -0.154 + 0.11 * cos((PI / 2) * j),
      0.11 * sin((PI / 2) * j),
      0.365,
      0.118,
      0.063,
      0.013,
      0,
      0,
      0.41 + (j * PI) / 2,
    )
  a.cyl(0xbab394, -0.154, 0, 0.38, 0.058, 0.017, 0.058, 8, PI / 2)
  for (let j = 0; j < 3; j++) a.ring(0x726757, -0.154, 0, 0.384, 0.093 + 0.062 * j, 0.011)
  for (let j = 0; j < 4; j++) a.box(0x857f6f, -0.154, 0, 0.39, 0.46, 0.012, 0.011, 0, 0, (j * PI) / 4)
  for (let j = 0; j < 5; j++) a.box(0x9f9788, 0.29, -0.15 + j * 0.035, 0.353, 0.21, 0.012, 0.008)
  a.box(0xb95132, 0.29, 0.157, 0.354, 0.19, 0.065, 0.009)
  a.wire(
    0xa19781,
    [
      [0.44, -0.04, 0.13],
      [0.61, -0.18, 0.12],
      [0.61, -0.53, 0.107],
      [0.39, -0.62, 0.01],
    ],
    0.024,
  )
  a.shade(0, -0.1, 0, 0.92, 0.64, 0.26)
}
export function curtains(p, x, y, z, w, h, tint, side = 1) {
  p.patch(patina('cloth', tint), 24, 7, (u, v) => {
    const f = 1 - 0.36 * sin(PI * v)
    return [
      x + side * (f * u - 0.48) * w,
      y + h * (v - 0.5) + 0.017 * sin(u * 6 * PI) * (1 - v),
      z + 0.047 * sin(9 * PI * u) + 0.013 * cos(4 * u + v * PI),
    ]
  })
  p.box(brass, x - 0.2 * w * side, y - 0.05, z + 0.026, w * 0.69, 0.066, 0.078)
}
export function windowFrame(p, x, y, z, w, h, warm, variant = 0, wood = 0x533c2a, garden = false) {
  const a = p.part('Sash_' + (warm ? 'lit' : 'cool'), x, y, z)
  a.box(iron, 0, 0, -0.068, w + 0.09, h + 0.088, 0.126)
  a.rect(panes(warm, variant % 3), 0, 0, 0.001, w, h)
  for (const side of [-1, 1]) {
    a.box(wood, side * w * 0.495, 0, 0.039, 0.078, h + 0.084, 0.1)
    a.box(wood, 0, side * h * 0.497, 0.045, w + 0.08, 0.069, 0.11)
  }
  for (let j = 1; j < 4; j++) a.box(wood, -w * 0.5 + (w * j) / 4, 0, 0.05, j === 2 ? 0.063 : 0.038, h, 0.092)
  a.box(wood, 0, 0.235 * h, 0.055, w, 0.053, 0.092)
  a.box(0xc3bba4, 0, -h * 0.5 - 0.08, 0.078, w + 0.32, 0.123, 0.32)
  a.shade(0, -h * 0.5 - 0.15, 0, w * 0.88, 0.35, 0.28, 0.86)
  if (variant !== 2)
    curtains(
      a,
      variant % 2 ? w * 0.422 : -w * 0.422,
      0,
      0.012,
      0.29,
      h * 0.94,
      warm ? 0xd78b4b : 0x779da1,
      variant % 2 ? -1 : 1,
    )
  if (warm) a.halo(0, 0, 0.2, w * 1.28, 0xffb639, 0.22)
  if (warm) a.light(0.03, -0.15, 0.38, 2.74, 0.98, 0xffaf4c)
  if (garden) {
    a.box(0x433e32, 0, -h * 0.5 - 0.08, 0.28, w + 0.42, 0.079, 0.32)
    for (let i = 0; i < 2; i++)
      a.rod(
        iron,
        [(i - 0.5) * w * 0.8, -h * 0.5 - 0.09, 0.38],
        [(i - 0.5) * w * 0.8, -h * 0.5 - 0.43, 0],
        0.029,
      )
    a.box(iron, 0, -h * 0.5 + 0.102, 0.464, w + 0.42, 0.031, 0.033)
    const k = Math.round(w / 0.315) + 1
    for (let j = 0; j < k; j++) {
      const u = ((j - (k - 1) * 0.5) * (w + 0.08)) / (k - 1)
      a.box(iron, u, -h * 0.5 + 0.006, 0.467, 0.019, 0.186, 0.023)
      plant(a, u, -h * 0.5 - 0.022, 0.27, 0.72 + a.world.rand() * 0.28, blooms[(j * 2 + variant) % 7])
    }
    trailing(a, variant % 2 ? -0.39 * w : 0.42 * w, -h * 0.5, 0.49, 0.61)
  }
}
// Strips sewn over curved frames. The valance hangs vertically and each
// scallop has a small piping strip along its edge.
export function awning(p, x, y, z, w, d, red, cream = 0xf8db9d, rows = 15) {
  const a = p.part('Canvas_awning', x, y, z)
  for (let j = 0; j < rows; j++) {
    const u0 = (j / rows - 0.5) * w,
      sw = w / rows
    const paint = patina('cloth', j % 2 ? red : cream)
    const sag = (u) => sin(PI * u) * 0.034
    a.patch(paint, 4, 6, (u, v) => [
      u0 + u * sw,
      -0.038 * (1 - v) - 0.196 * (1 - v) ** 2 + sag(u),
      d * (1 - v),
    ])
    a.patch(paint, 6, 2, (u, v) => [
      u0 + u * sw,
      -0.232 - (1 - v) * (0.09 + 0.049 * sin(PI * u)) + sag(u) * v,
      d + 0.004 + 0.024 * sin(u * PI),
    ])
    a.rod(0x764635, [u0, 0, 0], [u0, -0.234, d], 0.009, 0.009, 4)
  }
  for (const side of [-1, 1]) {
    const u = side * (w * 0.5 - 0.078)
    a.rod(iron, [u, -0.72, 0], [u, -0.233, d], 0.022)
    a.rod(iron, [u, 0, 0], [u, -0.233, d], 0.017)
  }
  a.box(iron, 0, -0.232, d - 0.024, w + 0.08, 0.034, 0.046)
  a.box(0x7d5a39, 0, 0, 0, w + 0.12, 0.088, 0.107)
  a.shade(0, -0.24, 0.04, w * 0.84, 0.57, 0.93, 0.57)
}
export function hanging(p, x, y, z, w, h, tint, phase = 0) {
  const a = p.part('Washing', x, y, z)
  a.patch(patina('cloth', tint), 18, 9, (u, v) => {
    const curve = 0.074 * sin(u * 7 * PI + phase + 0.5 * v) + 0.041 * sin(u * PI * 3) + 0.126 * (1 - v) ** 2
    return [
      (u - 0.5) * w * (1.09 - 0.11 * v) + 0.06 * (1 - v) ** 2,
      -(1 - v) * h + 0.027 * sin(u * 5 * PI) - 0.04 * sin(u * PI),
      curve,
    ]
  })
  for (const i of [-1, 1]) a.box(0xc18b4e, i * w * 0.4, 0, 0.027, 0.037, 0.115, 0.055, 0.08, 0, i * 0.09)
  return a.g
}
export function summerShirt(line, at, color) {
  const a = line.part('Washing', at, -0.101, 0.137)
  const cotton = patina('cloth', color)
  a.wire(
    0x683d26,
    [
      [0.043, 0.027, 0],
      [0.009, 0.064, 0],
      [-0.027, 0.038, 0],
      [0, -0.033, 0],
      [-0.263, -0.154, 0],
      [0, -0.175, 0],
      [0.263, -0.154, 0],
      [0, -0.033, 0],
    ],
    0.011,
    18,
  )
  a.patch(cotton, 18, 8, (u, v) => {
    const top = 0.066 + 0.097 * Math.abs(2 * u - 1)
    const y = top + (1 - v) * (0.691 - top + 0.025 * sin(TAU * 3 * u))
    return [
      (u - 0.5) * (0.433 + 0.053 * sin(PI * v) + 0.043 * (1 - v)),
      -y,
      0.064 + 0.034 * sin(PI * u * 7) + 0.061 * (1 - v) ** 2,
    ]
  })
  for (const d of [-1, 1]) {
    a.patch(cotton, 7, 6, (u, v) => [
      d * (0.204 + 0.172 * u - 0.067 * (1 - v)),
      -0.138 - 0.111 * u - 0.198 * (1 - v),
      0.051 + 0.041 * sin(PI * v) + 0.023 * sin(PI * u * 2),
    ])
    a.rod(0xd7ebcb, [d * 0.371, -0.251, 0.068], [d * 0.315, -0.445, 0.07], 0.014)
  }
  a.wire(
    0xf2ead1,
    [
      [-0.091, -0.092, 0.102],
      [0, -0.154, 0.106],
      [0.091, -0.092, 0.102],
    ],
    0.017,
    8,
  )
  a.box(0x517586, 0.117, -0.273, 0.111, 0.086, 0.089, 0.006)
  return a.g
}
export function bulb(p, x, y, z, drop = 0.45, shade = 0x497875, s = 0.27) {
  p.rod(cord, [x, y, z], [x, y - drop, z], 0.015)
  y -= drop
  p.cyl(iron, x, y, z, 0.057, 0.16, 0.063, 10)
  p.cyl(shade, x, y - 0.13, z, 0.083, 0.159, s, 18)
  p.ring(0xd8af76, x, y - 0.209, z, s, 0.017, PI / 2)
  p.cyl(lit, x, y - 0.211, z, s * 0.95, 0.008, s * 0.95, 16)
  p.oval(lit, x, y - 0.214, z, 0.097, 0.135, 0.097)
  p.halo(x, y - 0.31, z, 1.94, 0xffa640, 0.46)
  p.light(x, y - 0.38, z, 4.7, 1.96, 0xffbc70)
}
export function lantern(p, x, y, z, r = 0.235) {
  p.rod(iron, [x, y + 0.66, z], [x, y + 0.31, z], 0.016)
  p.oval(luminous(0xff602d, 0.79), x, y, z, r, r * 1.46, r, 0, 0, 0, 14)
  for (let i = -4; i <= 4; i++)
    p.ring(0xb44721, x, y + i * r * 0.275, z, r * Math.sqrt(1 - (i * 0.19) ** 2), 0.009, PI / 2, 0, 0, 14)
  for (const d of [-1, 1]) p.cyl(iron, x, y + d * r * 1.36, z, r * 0.55, r * 0.34, r * 0.55, 10)
  p.cyl(0xb43725, x, y - r * 1.93, z, 0.022, 0.19, 0.064, 7)
  p.halo(x, y, z + 0.049, 1.69, 0xff6125, 0.42)
  p.light(x, y, z, r * 10, 1.36, 0xff702d)
}

const glass = [0x398775, 0xce6329, 0xb84535, 0xd4992b, 0x405444]
export function bottle(p, x, y, z, s, index = 0, inside = false) {
  const c = inside ? luminous(glass[index % 5], 0.64) : glass[index % 5]
  p.cyl(c, x, y + 0.104 * s, z, 0.053 * s, 0.19 * s, 0.05 * s, 8)
  p.cyl(c, x, y + 0.219 * s, z, 0.021 * s, 0.056 * s, 0.053 * s, 8)
  p.cyl(c, x, y + 0.268 * s, z, 0.022 * s, 0.077 * s, 0.022 * s, 8)
  p.cyl(index % 2 ? 0xffcc42 : 0xce3321, x, y + 0.312 * s, z, 0.029 * s, 0.021 * s, 0.029 * s, 8)
  p.cyl(inside ? lit : milk, x, y + 0.106 * s, z, s * 0.055, s * 0.08, s * 0.055, 8)
  p.box(0xe0542e, x, y + 0.115 * s, z + 0.055 * s, 0.06 * s, 0.038 * s, 0.002)
}
// Pagoda crown, top-lit display, coin return and metal ventilation grille.
export function cooling(p, x, y, z, yaw, s = 1, machine = false) {
  const a = p.part(machine ? 'Lemonade_dispenser' : 'Cold_cabinet', x, y, z, yaw, s)
  const jade = machine ? 0x5f9864 : 0x88c7b9
  a.bevel(jade, 0, 1.06, 0, 1.06, 2.104, 0.83, 0.076)
  a.box(0x294442, 0, 0.07, 0, 0.95, 0.12, 0.77)
  a.bevel(0xf0e5ce, 0, 1.18, 0.417, 0.963, 1.72, 0.044, 0.019)
  a.box(luminous(0x8fc6b9), 0, 1.181, 0.441, 0.84, 1.62, 0.031)
  a.rect(chinaSign('冰镇汽水', 4.1, '#d8fff0', '#216b61'), 0, 1.91, 0.464, 0.88, 0.22)
  for (let i = 0; i < 3; i++) {
    const h = 0.74 + i * 0.353
    a.box(0x588485, 0, h - 0.025, 0.52, 0.87, 0.07, 0.17)
    a.box(lit, 0, h + 0.007, 0.593, 0.86, 0.023, 0.018)
    for (let j = 0; j < 6; j++) {
      const u = (j - 2.5) * 0.134
      bottle(a, u, h, 0.528, 0.94, (i + Math.floor(j / 2)) % 5, true)
      if (machine) a.box(0xffda87, u, h - 0.03, 0.611, 0.059, 0.025, 0.015)
    }
  }
  for (const i of [-1, 1]) a.box(0xe5e1c7, i * 0.449, 1.242, 0.52, 0.052, 1.07, 0.183)
  a.box(luminous(0xeaffed), 0, 1.774, 0.522, 0.896, 0.06, 0.183)
  a.box(jade, 0, 0.35, 0.468, 0.99, 0.613, 0.084)
  if (machine) {
    a.box(iron, 0.205, 0.468, 0.511, 0.294, 0.251, 0.04)
    a.box(0xabb8af, 0.205, 0.513, 0.543, 0.156, 0.078, 0.023)
    a.box(0x482c21, 0.205, 0.52, 0.559, 0.096, 0.012, 0.01)
    a.cyl(luminous(0xf84024), 0.19, 0.416, 0.548, 0.037, 0.052, 0.037, 9, PI / 2)
    a.box(0x273b39, -0.213, 0.376, 0.512, 0.401, 0.19, 0.017)
  } else {
    a.box(0xb49b6d, 0.39, 1.21, 0.635, 0.044, 0.62, 0.051)
    for (let i = 0; i < 7; i++) a.box(0x426764, 0, 0.221 + i * 0.042, 0.519, 0.78, 0.023, 0.029)
  }
  a.rect(poster('soda'), 0.531, 1.21, 0.01, 0.56, 0.76, 0, PI / 2)
  a.light(0, 1.35, 1.14, 2.92, 1.67, 0x96ffee)
  a.shade(0, 0.01, 0, 0.98, 0.33, 0.9, 0.88)
  return a
}
export function placard(p, x, y, z, which = 'menu', s = 1, ry = 0) {
  const a = p.part('Pavement_board', x, y, z, ry, s)
  for (const d of [-1, 1]) {
    for (const u of [-1, 1]) a.box(0xb47442, u * 0.31, 0.51, d * 0.14, 0.064, 1.06, 0.059, -0.28 * d)
    a.box(brass, d * 0.31, 0.32, 0, 0.035, 0.043, 0.41)
  }
  a.box(iron, 0, 0.57, 0.136, 0.64, 0.79, 0.077, -0.28)
  a.rect(poster(which), 0, 0.579, 0.18, 0.54, 0.688, -0.28)
  a.shade(0, 0, 0, 0.79, 0.31, 0.58)
}
