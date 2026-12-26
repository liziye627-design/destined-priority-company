import { isRaining } from '../rain.js'
import { T, PI, TAU, sin, cos, clamp, glow, group, box } from '../craft.js'
import { model, luminous } from './model.js'
import { texture, paving, asphalt, chinaSign, panes, patina, poster } from './surfaces.js'
import { harbour } from './harbour.js'
import {
  AC,
  awning,
  bottle,
  brass,
  bulb,
  cooling,
  hanging,
  summerShirt,
  iron,
  lantern,
  lit,
  placard,
  windowFrame,
} from './details.js'
import { plant, blooms, trailing, planeTree } from './flora.js'
import { streetLamp, bicycle, omnibus, busStop } from './traffic.js'
import { shell } from './rooms.js'
import { noodles } from './noodles.js'
import { florist } from './florist.js'
import { studio } from './studio.js'
import { tailor } from './tailor.js'
import { presentation } from './presentation.js'
import { streetSightlines } from './sightlines.js'

const shopStyles = [
  { id: 'Noodles', name: '晚风面馆', trim: 0x774120, stripe: 0xb84129, ink: '#963726', paper: '#ffe4ac', side: 1 },
  { id: 'Flowers', name: '花信铺', trim: 0x436b59, stripe: 0x448570, ink: '#31604c', paper: '#fff4d4', side: -1 },
  { id: 'Photo', name: '拾光照相馆', trim: 0x594436, stripe: 0x365d7c, ink: '#39374d', paper: '#ffdda4', side: 1 },
  { id: 'Tailor', name: '祝岚裁缝铺', trim: 0x914839, stripe: 0xc66b54, ink: '#8a443e', paper: '#fbe2bf', side: -1 },
]

// ============================================================================
// 1. ULTRA-DETAILED STANDALONE TWO-STORY JIANGCHENG SHOP TOWNHOUSES
//    (Full houses.js craftsmanship, 360-degree detailed for walkable alleys!)
// ============================================================================
function cabinet(p, index, x, w) {
  const a = p.part('Window_display', x, 0, -0.31)
  const frame = shopStyles[index].trim
  a.box(frame, 0, 0.47, 0, w, 0.83, 0.5)
  a.box(0xd68c49, 0, 0.898, 0.024, w + 0.048, 0.087, 0.585)
  a.box(patina('wood', 0xb5733b), 0, 0.475, 0.265, w - 0.13, 0.596, 0.036)
  a.box(0xc08048, 0, 0.17, 0.269, w - 0.047, 0.055, 0.043)
  for (const y of [1.4, 1.86, 2.27]) {
    a.box(frame, 0, y, -0.035, w, 0.058, 0.376)
    a.box(0xc28e4c, 0, y, 0.163, w, 0.024, 0.038)
  }
  for (const d of [-1, 1]) a.box(frame, d * w * 0.5, 1.395, 0, 0.083, 2.56, 0.17)
  const r = p.world.rand
  switch (index) {
    case 0:
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < Math.floor(w / 0.212); j++) {
          const u = j * 0.212 - w * 0.5 + 0.109,
            h = 0.94 + i * 0.46
          if (i === 0 && j < 3) {
            for (let k = 0; k <= j + 1; k++) {
              a.cyl(0xdba958, u, h + 0.067 + k * 0.086, 0.014, 0.117, 0.1, 0.117, 10)
              a.cyl(0xab5a32, u, h + 0.11 + k * 0.086, 0.014, 0.121, 0.024, 0.122, 10)
            }
          } else if (i === 2) {
            a.cyl([0xe0c684, 0x963d21, 0x8f992f, 0xb27d34][j % 4], u, h + 0.134, 0.01, 0.09, 0.269, 0.09, 10)
            a.cyl(0xe6ab52, u, h + 0.282, 0.01, 0.099, 0.039, 0.099, 8)
            a.box(0xfff2bb, u, h + 0.152, 0.103, 0.128, 0.087, 0.008)
          } else bottle(a, u, h, 0.04, 1.1, j % 4)
        }
      }
      break
    case 1:
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 4; j++)
          plant(a, (j - 1.5) * w * 0.235, 0.944 + i * 0.464, 0.08, 0.48 + r() * 0.135, blooms[(i * 4 + j) % 7])
      break
    case 2:
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) {
          const u = (j - 1) * 0.305 * w,
            h = 0.949 + i * 0.469
          if (i === 0 && j === 1) {
            a.bevel(0x302926, u, h + 0.12, 0.086, 0.325, 0.222, 0.136, 0.029)
            a.box(0xdbcfc1, u, h + 0.21, 0.103, 0.339, 0.06, 0.167)
            a.cyl(iron, u, h + 0.103, 0.177, 0.09, 0.138, 0.094, 14, PI / 2)
            a.ring(0xe9bb80, u, h + 0.103, 0.247, 0.071, 0.009)
            a.cyl(0x416477, u, h + 0.103, 0.249, 0.051, 0.01, 0.051, 12, PI / 2)
          } else {
            a.box(0x533422, u, h + 0.19, 0.1, 0.29, 0.38, 0.062, -0.09)
            a.rect(poster((i + j) % 2 ? 'river' : 'soda'), u, h + 0.194, 0.135, 0.247, 0.34, -0.09)
          }
        }
      break
    case 3:
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 5; j++) {
          a.cyl(
            [0xc37159, 0x6e9391, 0xf6c796, 0x7c6b90, 0xbebb71][(j + 2 * i) % 5],
            (j - 2) * w * 0.178,
            1.12 + i * 0.46,
            0,
            0.106,
            0.36,
            0.108,
            8,
            0,
            0,
            0.13,
          )
        }
  }
  a.light(0, 1.48, 0.37, 2.52, 1.45, 0xffca76)
}

function sideWall(p, x, y, z, angle, length, tint, back = false) {
  const a = p.part(back ? 'Rear' : 'Gable', x, y, z, angle)
  const wall = patina('wall', tint)
  a.box(wall, 0, 3.259, -0.114, length, 6.518, 0.219)
  a.box(0x75756b, 0, 0.29, 0.012, length, 0.58, 0.079)
  a.box(0x9a8c76, 0, 3.379, 0.026, length, 0.123, 0.091)
  for (let j = 0; j < 2; j++) {
    const u = (j - 0.5) * length * 0.472
    windowFrame(a, u, 5.18, 0.052, length * 0.34, 1.38, j === 0 || back, j, 0x534535, back || j === 1)
    if (!j || back) windowFrame(a, u, 2.02, 0.051, length * 0.33, 1.44, back || j === 1, 2)
  }
  if (!back) {
    AC(a, length * 0.237, 2.298, 0.031)
    a.rect(poster('soda'), length * 0.253, 1.032, 0.026, 0.611, 0.83, 0, 0, 0.056)
    a.wire(0x6f6856, [
      [-length * 0.49, 3.249, 0.063],
      [-0.855, 3.067, 0.119],
      [0.818, 3.153, 0.138],
      [length * 0.496, 3.559, 0.124],
    ])
  }
}

function rooftopVeranda(p, w, d, wall, withAerial = true) {
  const a = p.part('Rooftop_garden', 0, 6.62, 0)
  const half = w * 0.5
  a.box(0x91887a, 0, 0, -d * 0.5, w + 0.42, 0.236, d + 0.3)
  a.box(0x44463e, 0, 0.124, -d * 0.5, w + 0.28, 0.055, d + 0.26)
  for (const side of [-1, 1]) {
    const x = (half - 0.072) * side
    a.box(iron, x, 0.99, -d * 0.5, 0.046, 0.052, d)
    a.box(iron, x, 0.33, -d * 0.5, 0.038, 0.039, d)
    for (let j = 0; j < 14; j++) a.box(iron, x, 0.58, (-d * j) / 13, 0.024, 0.82, 0.031)
  }
  for (const z of [0.02, -d + 0.04]) {
    a.box(0x3c3e3f, 0, 1.0, z, w + 0.1, 0.051, 0.05)
    a.box(iron, 0, 0.32, z, w + 0.09, 0.048, 0.05)
    for (let j = 0; j < 20; j++) a.box(iron, (j / 19 - 0.5) * w, 0.58, z, 0.028, 0.84, 0.029)
  }
  const span = w * 0.82,
    roofZ = -1.6
  for (const side of [-1, 1])
    for (const k of [-1, 1]) {
      const x = side * (span * 0.5 - 0.16),
        z = roofZ + k * 1.15
      a.box(iron, x, 1.25 - 0.04 * k, z, 0.072, 2.28 - 0.14 * k, 0.07)
      a.rod(iron, [x, 1.82, z], [x - 0.52 * side, 2.22, z], 0.024)
    }
  const roof = 0x526066
  a.box(roof, 0, 2.4, roofZ, span + 0.28, 0.09, 3.05, 0.084)
  a.box(0x3f4447, 0, 2.22, -0.08, span + 0.3, 0.1, 0.1)
  for (let j = 0; j < 7; j++) {
    const x = (j / 6 - 0.5) * (w - 0.72)
    if (j === 3) continue
    plant(a, x, 0.16, -0.32, 0.96 + 0.4 * a.world.rand(), j % 3 ? blooms[(j + 2) % 7] : 0, j % 3 === 0 ? 1 : 0)
  }
  // Tin teapot, enamel mugs & wooden folding table under the rooftop awning!
  a.box(0x6c6053, 0, 0.61, -1.35, 1.85, 0.09, 0.78)
  for (const i of [-1, 1]) a.box(0x523d2c, i * 0.78, 0.35, -1.35, 0.09, 0.56, 0.52)
  a.cyl(0x638480, -0.22, 0.77, -1.35, 0.13, 0.24, 0.17, 14)
  a.cyl(0xf3e2b8, 0.36, 0.74, -1.28, 0.085, 0.18, 0.076, 11)
  if (withAerial) {
    const mastX = 1.25
    a.cyl(iron, mastX, 2.02, -2.6, 0.028, 3.6, 0.045, 8)
    a.rod(iron, [mastX - 0.95, 3.68, -2.42], [mastX + 0.95, 3.82, -2.78], 0.022)
    for (let j = 0; j < 6; j++) {
      const u = j / 5 - 0.5,
        t = 0.8 - 0.08 * j,
        v = mastX + u * 1.85,
        h = 3.75 + u * 0.14
      a.rod(iron, [v - t * 0.2, h - 0.14 * t, -2.6 - u * 0.36 - t], [v + t * 0.2, h + 0.14 * t, -2.6 - u * 0.36 + t], 0.015)
    }
  }
  bulb(a, -0.45, 2.28, -1.35, 0.42, 0x526f6a, 0.25)
}

function tiledGableRoof(p, w, d, wall, withMarquee = false) {
  const a = p.part('Tiled_roof', 0, 6.51, -d * 0.5)
  const half = w * 0.5
  a.box(0x8a735e, 0, 0.074, 0, w + 0.5, 0.197, d + 0.48)
  for (const side of [-1, 1]) {
    a.patch(wall, 8, 4, (u, v) => [side * half, 0.109 + v * (1.082 - Math.abs(u * 2 - 1)) * 1.117, (u - 0.5) * d])
    const z = side * (d / 4 + 0.128)
    const angle = side * 0.433
    a.box(0x644038, 0, 0.646, z, w + 0.64, 0.133, d * 0.62, angle)
    a.box(0x483a33, 0, 0.143, side * (d * 0.5 + 0.254), w + 0.72, 0.192, 0.155)
    for (let j = 0; j < 11; j++) {
      const v = (j + 0.39) / 11
      a.box([0x925041, 0xb05a42, 0x97543c][j % 3], 0, 1.247 - 1.08 * v, side * v * (d * 0.5 + 0.317), w + 0.66, 0.072, 0.294, angle)
    }
    for (let j = 0; j < 24; j++) {
      const x = (j / 23 - 0.5) * (w + 0.66)
      a.rod(j % 3 ? 0x9e5341 : 0xaa6241, [x, 1.267, 0], [x, 0.197, side * (d * 0.5 + 0.371)], 0.048, 0.05, 6)
    }
  }
  a.box(0x5b3936, 0, 1.289, 0, w + 0.92, 0.201, 0.22)
  a.rod(0x965137, [-half - 0.52, 1.371, 0], [half + 0.52, 1.371, 0], 0.098, 0.098, 10)
  // Cozy brick chimney!
  a.box(0xa88a65, half - 0.85, 1.02, 0.85, 0.56, 1.1, 0.52)
  a.box(0x624233, half - 0.85, 1.62, 0.85, 0.72, 0.16, 0.64)
  // Shared iron balcony with flower pots & trailing vines!
  const b = p.part('Gallery_balcony', 0, 3.872, 0)
  const s = w - 0.75
  b.box(patina('stucco', 0xafa184), 0, -0.06, 0.473, s, 0.185, 1.02)
  b.box(0x464a49, 0, 0.672, 0.954, s, 0.067, 0.066)
  b.box(0x424d41, 0, 0.177, 0.954, s, 0.041, 0.045)
  for (let i = 0; i <= 14; i++) b.box(0x364a40, (i / 14 - 0.5) * s, 0.35, 0.958, 0.033, 0.684, 0.035)
  for (const d of [-1, 1]) {
    b.box(0x263f38, d * s * 0.5, 0.669, 0.5, 0.041, 0.056, 0.978)
    b.rod(0x494637, [d * s * 0.445, -0.093, 0.823], [d * s * 0.445, -0.499, 0], 0.038)
  }
  for (let i = 0; i < 6; i++) {
    const u = (i - 2.5) * s * 0.155
    if (i === 2 || i === 3) continue
    plant(b, u, 0.033, 0.577, 1.0 + 0.25 * b.world.rand(), blooms[(i + 1) % 7])
  }
  trailing(b, s * 0.38, 0.713, 0.987, 1.0, 4)
  b.shade(0, 0.035, 0.53, s, 0.392, 1.034, 0.874)

  if (withMarquee) {
    const lightbox = p.part('Photo_marquee', -half + 0.14, 4.596, 0.655, -0.3)
    for (const j of [-1, 1]) lightbox.box(iron, 0.223, j * 0.717, -0.246, 0.104, 0.074, 0.691)
    lightbox.bevel(0x3d413e, 0, 0, 0, 0.882, 2.114, 0.281, 0.076)
    lightbox.box(luminous(0xb93422, 0.9), 0, 0, 0.146, 0.795, 2.025, 0.041)
    for (const [j, text] of ['照', '相'].entries())
      lightbox.rect(chinaSign(text, 1.104, '#a83423', '#fff7ba'), 0, 0.398 - 0.795 * j, 0.178, 0.762, 0.736)
    for (let j = 0; j < 4; j++)
      for (const i of [-1, 1]) lightbox.oval(lit, (j - 1.5) * 0.197, i * 0.899, 0.176, 0.028)
    lightbox.halo(0, 0, 0.211, 2.064, 0xf65832, 0.613)
    lightbox.light(-0.073, 0.017, 0, 2.652, 1.355, 0xff5e3e)
  }
}

function standaloneShopHouse(root, x, z, index, addrPlate) {
  const { name, trim, stripe, ink, paper, side, id } = shopStyles[index]
  const w = 4.65,
    d = 4.0,
    h = w * 0.5
  const paint = index >= 2 ? 0xc48f79 : 0xdbd1b9
  const p = root.part(id + '_house', x, 0, z)
  const wall = patina('wall', paint)
  const pilaster = patina('stucco', 0xb9ac94)
  const wood = patina('wood-upright', trim)

  // Stone plinth + upper stucco story + molding + side/rear full 3D walls!
  p.box(0x7c766d, 0, -0.133, -d * 0.5, w + 0.1, 0.324, d + 0.05)
  p.box(wall, 0, 4.976, -d * 0.5, w - 0.04, 3.154, d - 0.02)
  p.box(0x6b5d50, 0, 3.476, -d * 0.5, w + 0.24, 0.144, d + 0.24)
  p.box(pilaster, 0, 3.582, -d * 0.5, w + 0.168, 0.086, d + 0.19)
  for (const s of [-1, 1]) {
    const u = s * (h - 0.14)
    p.box(pilaster, u, 1.824, 0.021, 0.294, 3.695, 0.263)
    p.box(0x7b756b, u, 0.351, 0.051, 0.351, 0.702, 0.331)
    p.box(pilaster, u, 3.106, 0.042, 0.408, 0.233, 0.379)
    sideWall(p, s * h, 0, -d * 0.5, (PI / 2) * s, d, paint)
  }
  sideWall(p, 0, 0, -d, PI, w, paint, true)

  // Full ultra-detailed ground storefront with backlit glass cabinet + carved wood doorway!
  const sw = w - 0.58
  const door = side * (sw * 0.5 - 0.72)
  const shelf = -side * 0.62
  const paneWidth = sw - 1.38
  p.box(0x544235, 0, 1.61, -1.59, sw, 3.2, 0.155)
  p.box(0xa17752, 0, 0.04, -0.315, sw + 0.08, 0.123, 1.28)
  p.box(0xf8c989, 0, 0.114, -0.123, sw - 0.12, 0.054, 0.581)
  p.rect(panes(true, index % 3), 0, 1.558, -1.47, sw - 0.06, 2.88)
  for (const s of [-1, 1]) {
    p.box(wood, s * (sw * 0.5 - 0.028), 1.521, -0.716, 0.127, 3.052, 1.614)
    p.box(trim, s * (sw * 0.5 - 0.068), 1.46, 0.073, 0.071, 2.76, 0.102)
  }
  p.box(wood, 0, 2.639, -0.013, sw, 0.112, 0.152)
  p.box(wood, 0, 2.362, -0.011, sw, 0.086, 0.152)
  p.box(wood, door, 1.218, -0.041, 1.18, 2.36, 0.185)
  p.box(trim, door, 1.193, 0.041, 1.05, 2.081, 0.107)
  for (const u of [-0.46, 0.46]) p.box(0x64391d, door + u, 1.19, 0.103, 0.064, 2.05, 0.073)
  p.rect(panes(true, 2), door, 1.774, 0.101, 0.879, 0.842)
  for (const u of [-0.144, 0.144]) p.box(trim, door + u, 1.788, 0.121, 0.029, 0.911, 0.05)
  for (const y of [0.216, 0.681, 1.273, 2.18]) p.box(trim, door, y, 0.124, 0.928, 0.078, 0.064)
  for (let i = -2; i <= 2; i++) p.box(0xb77a46, door + i * 0.16, 0.962, 0.105, 0.018, 0.479, 0.021)
  p.box(0x653826, door - 0.304 * side, 1.067, 0.17, 0.079, 0.261, 0.039)
  p.oval(brass, door - side * 0.3, 1.082, 0.214, 0.057)
  p.rect(chinaSign('营业中', 2.47, '#ad392b', '#ffefd2'), door, 1.565, 0.155, 0.48, 0.192, 0, 0, -0.089)
  for (let j = 0; j < 6; j++) p.box(trim, (j - 2.5) * (sw / 6), 2.495, -0.031, 0.041, 0.26, 0.129)
  cabinet(p, index, shelf, paneWidth)
  p.box(0x5f3a25, 0, 2.84, 0.044, sw - 0.04, 0.52, 0.211)
  p.rect(chinaSign(name, (sw - 0.122) / 0.48, paper, ink), 0, 2.84, 0.156, sw - 0.122, 0.48)
  awning(p, 0, 3.684, 0.048, sw + 0.14, 0.84, stripe)
  bulb(p, door, 2.908, 0.389, 0.253, trim, 0.16)
  p.light(door, 1.73, 0.97, 5.2, 1.65, 0xffb656)
  p.light(shelf, 1.38, 0.72, 4.4, 1.65, 0xffbc65)

  // Signature shopfront sidewalk props!
  if (index === 0) {
    lantern(p, -sw * 0.42, 2.336, 0.511, 0.205)
    placard(p, -sw * 0.38, 0, 0.62, 'menu', 0.94, 0.22)
    for (let i = 0; i < 3; i++) plant(p, -0.82 + 0.38 * i, 0.13, 0.44, 0.9 + i * 0.08, blooms[i])
  } else if (index === 1) {
    p.box(0x644a39, -0.45, 0.229, 0.46, 1.25, 0.43, 0.45)
    for (let i = 0; i < 4; i++) {
      p.box(0xbc7747, -0.45, 0.099 + i * 0.103, 0.69, 1.26, 0.07, 0.035)
      plant(p, -0.92 + i * 0.31, 0.463, 0.44, 0.9, blooms[3 + i])
    }
    plant(p, 1.55, 0.12, 0.4, 1.22, 0, 1)
  } else if (index === 2) {
    placard(p, -1.15, 0, 0.54, 'river', 1.02, 0.08)
    plant(p, -1.68, 0, 0.48, 1.28, 0, 1)
    p.box(0xb25037, -0.25, 0.437, 0.42, 0.69, 0.619, 0.391)
    p.rect(chinaSign('彩色冲印', 3.01, '#fff0ac', '#ac3025'), -0.25, 0.469, 0.625, 0.627, 0.229)
  } else {
    lantern(p, sw * 0.42, 2.324, 0.52, 0.2)
    plant(p, 1.38, 0, 0.45, 1.38, 0xff9557)
    plant(p, 0.72, 0, 0.42, 1.0, 0xf67176)
  }

  // Second story glowing windows, AC unit, address plaque, downpipe & fluttering laundry!
  const winWood = index >= 2 ? 0x4b4840 : 0x5a4330
  windowFrame(p, -0.35, 5.2, 0.022, 2.55, 1.48, true, index % 2, winWood, index < 2)
  p.box(0x514c41, -0.35, 6.14, 0.21, 2.95, 0.068, 0.64, 0.235)
  AC(p, h - 0.68, 5.38, 0.012)
  p.rect(chinaSign(addrPlate, 3.45, '#264d65', '#ffefd0'), h - 0.68, 4.14, 0.018, 0.76, 0.22)

  const laundry = []
  if (index === 1 || index === 3) {
    const line = p.part('Clothesline', -0.25, 4.46, 0.4)
    line.wire(0x42372d, [
      [-1.35, 0, -0.28],
      [-0.58, -0.1, 0.1],
      [0.58, -0.1, 0.11],
      [1.35, 0, -0.26],
    ], 0.01)
    laundry.push(hanging(line, -0.6, -0.1, 0.1, 0.46, 0.58, index === 1 ? 0x487294 : 0xd492a7, index))
    laundry.push(summerShirt(line, 0, index === 1 ? 0xa7dad0 : 0xf6d899))
    laundry.push(hanging(line, 0.62, -0.11, 0.12, 0.48, 0.62, index === 1 ? 0xd492a7 : 0x628c9c, index + 2))
  }

  const pipe = (index % 2 ? 1 : -1) * (h - 0.22)
  p.cyl(0x807966, pipe, 3.53, 0.246, 0.056, 6.13, 0.059, 9)
  trailing(p, -pipe, 6.66, 0.157, 1.0, 4)

  if (index >= 2) tiledGableRoof(p, w, d, wall, index === 2)
  else rooftopVeranda(p, w, d, wall, index === 0)

  p.shade(0, 0.034, 0.077, w, 0.89, 1.48)
  return laundry
}

// ============================================================================
// 2. SURROUNDING NEIGHBORHOOD TOWNHOUSES (West, East & South-East Blocks!)
// ============================================================================
function neighborhoodHouse(root, x, z, yaw, { title, wallCol, stripe, roofMode = 'gable', addr }) {
  const w = 5.4,
    d = 4.2,
    h = w * 0.5
  const p = root.part('Townhouse_' + title, x, 0, z, yaw)
  const wall = patina('wall', wallCol)
  const pilaster = patina('stucco', 0xb9ac94)
  p.box(0x7c766d, 0, -0.13, -d * 0.5, w + 0.1, 0.32, d + 0.05)
  p.box(wall, 0, 3.25, -d * 0.5, w, 6.5, d)
  p.box(0x6b5d50, 0, 3.46, -d * 0.5, w + 0.22, 0.14, d + 0.22)
  for (const s of [-1, 1]) {
    p.box(pilaster, s * (h - 0.14), 1.82, 0.02, 0.28, 3.68, 0.24)
  }
  // Glowing cozy neighborhood shopfront window + wooden door + awning + signboard!
  windowFrame(p, -0.82, 1.68, 0.02, 2.25, 1.72, true, 0, 0x5c3a25, false)
  p.box(0x6d4226, 1.38, 1.24, 0.02, 1.18, 2.42, 0.16)
  p.rect(panes(true, 1), 1.38, 1.74, 0.11, 0.82, 0.82)
  p.box(0x5f3a25, 0, 2.86, 0.05, w - 0.9, 0.5, 0.2)
  p.rect(chinaSign(title, 5.2, '#fff2d2', '#4c2c1b'), 0, 2.86, 0.16, w - 1.0, 0.44)
  awning(p, 0, 3.62, 0.05, w - 0.4, 0.82, stripe)
  lantern(p, -h + 0.55, 2.38, 0.5, 0.19)
  p.light(0, 1.8, 1.2, 5.8, 1.5, 0xffb860)
  // Upstairs warm glowing windows with flowerboxes + AC unit!
  windowFrame(p, -0.45, 5.18, 0.02, 2.75, 1.48, true, 1, 0x534232, true)
  AC(p, h - 0.72, 5.28, 0.015)
  p.rect(chinaSign(addr, 3.45, '#264d65', '#ffefd0'), h - 0.72, 4.1, 0.02, 0.74, 0.22)
  for (let i = -2; i <= 2; i++) plant(p, i * 0.82, 0, 0.45, 0.85 + (i % 2) * 0.15, blooms[(i + 6) % 7])
  if (roofMode === 'gable') tiledGableRoof(p, w, d, wall, false)
  else rooftopVeranda(p, w, d, wall, false)
  p.shade(0, 0.03, 0.08, w, 0.85, 1.4)
}

// ============================================================================
// 3. THE ICONIC WISH LOFT COTTAGE ("愿望阁 · 命中注定有限公司") FROM ?intro!
// ============================================================================
function wishLoftEntrance(root) {
  // Open carved brick-and-stone lantern gateposts right at `home` (x: 0, z: +10.65)
  // — low height (1.68m) so players' heads are 100% unobstructed!
  const gate = root.part('Wish_loft_gate', 0, 0, 10.65)
  for (const s of [-1, 1]) {
    gate.box(0x887f72, s * 2.18, 0.58, 0, 0.68, 1.16, 0.68)
    gate.box(0xc9bda2, s * 2.18, 1.2, 0, 0.82, 0.14, 0.82)
    gate.cyl(0x52826c, s * 2.18, 1.5, 0, 0.19, 0.36, 0.23, 10)
    gate.oval(lit, s * 2.18, 1.48, 0, 0.15, 0.19, 0.15)
    gate.cyl(0xc86446, s * 2.18, 1.74, 0, 0.04, 0.2, 0.3, 10)
    gate.halo(s * 2.18, 1.52, 0, 2.2, 0xffbd5e, 0.45)
    gate.light(s * 2.18, 1.55, -0.35, 5.2, 1.4, 0xffbe68)
    plant(gate, s * 2.88, 0, -0.35, 1.05, s < 0 ? 0xfff0df : 0xffb3c3)
  }

  // Wish Loft Signature Conservatory Cottage Wing (x: -9.8, z: +11.2)
  // modeled straight from media/cover.webp & detailed on ALL visible sides (south camera-facing,
  // north plaza-facing, and east garden-facing) so the foreground always radiates storybook warmth!
  const c = root.part('Wish_loft_cottage', -9.8, 0, 11.2, 0)
  const w = 4.9,
    d = 3.3,
    wallH = 2.65
  c.box(0x887d6e, 0, 0.22, 0, w + 0.24, 0.44, d + 0.24)
  c.box(patina('wall', 0xe8d9b4), 0, 0.44 + wallH * 0.5, 0, w, wallH, d)
  // Cozy sage timber corner pilasters & warm waist molding framing all 4 walls
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) c.box(0x5b856f, sx * (w * 0.5 + 0.02), 0.44 + wallH * 0.5, sz * (d * 0.5 + 0.02), 0.2, wallH + 0.08, 0.2)
  }
  c.box(0xc9b48a, 0, 0.48, 0, w + 0.14, 0.12, d + 0.14)
  // Mirror the iconic glowing circular sage moon window, scalloped cream-and-mint valance,
  // hanging glass cottage lanterns, potted camellias & `"愿望阁"` sign on BOTH South (+Z) and North (-Z)!
  for (const sd of [-1, 1]) {
    const faceZ = sd * (d * 0.5)
    c.ring(0x4f846b, 0, 1.82, faceZ + sd * 0.05, 0.92, 0.11, 0, 0, 0, 28)
    c.ring(0xf8edd0, 0, 1.82, faceZ + sd * 0.09, 0.83, 0.055, 0, 0, 0, 28)
    c.cyl(luminous(0xffd98a, 0.92), 0, 1.82, faceZ + sd * 0.015, 0.8, 0.04, 0.8, 28, PI / 2)
    // Miniature golden gramophone horn & desk silhouette glowing inside the circular moon window!
    c.oval(0xc98a32, sd * 0.14, 1.88, faceZ + sd * 0.055, 0.28, 0.3, 0.05)
    c.box(0x8e592d, 0, 1.4, faceZ + sd * 0.055, 0.78, 0.34, 0.05)
    c.halo(0, 1.82, faceZ + sd * 0.32, 3.2, 0xffc668, 0.4)
    c.light(0, 1.82, faceZ + sd * 0.95, 5.4, 1.45, 0xffc970)
    // Scalloped cream-and-sage canopy valance along both eaves (from cover.webp!)
    for (let i = -5; i <= 5; i++) {
      c.oval(i % 2 ? 0x67a48a : 0xf9eed2, i * 0.44, 3.0, faceZ + sd * 0.3, 0.22, 0.13, 0.11)
    }
    for (const s of [-1, 1]) {
      bulb(c, s * 1.92, 2.94, faceZ + sd * 0.38, 0.36, 0x5c967c, 0.2)
      plant(c, s * 1.92, 0, faceZ + sd * 0.48, 0.95, s < 0 ? 0xffcf49 : 0xfff0df)
    }
    c.rect(
      chinaSign('愿望阁 · 命中注定', 4.6, '#fff4d6', '#3d5e4c'),
      0,
      2.94,
      faceZ + sd * 0.44,
      2.15,
      0.34,
      0,
      sd > 0 ? 0 : PI,
    )
  }
  // East garden-facing wall (`+X` facing the Wish Loft gate): cozy glowing casement window + flowerbox!
  c.box(0x52826c, w * 0.5 + 0.03, 1.84, 0, 0.08, 1.15, 1.18)
  c.rect(panes(true, 1), w * 0.5 + 0.08, 1.84, 0, 0.96, 0.96, 0, PI / 2)
  c.box(0x7c5338, w * 0.5 + 0.16, 1.18, 0, 0.24, 0.18, 1.24)
  for (let i = -1; i <= 1; i++) plant(c, w * 0.5 + 0.22, 1.26, i * 0.34, 0.48, [0xfff0df, 0xffb3c3, 0xffcf49][i + 1])
  // Ribbed terracotta tile sloped roof with warm ridge & miniature chimney!
  const roof = c.part('Terracotta_roof', 0, 3.06, 0)
  for (const sd of [-1, 1]) {
    roof.box(0xd68358, 0, 0.48, sd * 0.98, w + 0.62, 0.12, 2.34, sd * 0.38)
    for (let j = 0; j < 18; j++) {
      const rx = (j / 17 - 0.5) * (w + 0.52)
      roof.rod(j % 2 ? 0xc87048 : 0xe3986c, [rx, 0.96, 0], [rx, 0.04, sd * (d * 0.5 + 0.4)], 0.05, 0.05, 6)
    }
  }
  roof.box(0xc9965e, 0, 0.98, 0, w + 0.72, 0.16, 0.22)
  roof.box(0xb56d52, -1.45, 0.95, -0.42, 0.46, 0.92, 0.46)
  roof.box(0xe2d3b5, -1.45, 1.44, -0.42, 0.56, 0.1, 0.56)
  c.shade(0, 0.04, 0, w, 0.85, d)

  // East Courtyard Camellia Garden Pergola, Vintage Postbox & Warm Fairy Lights (x: +9.4, z: +10.7)
  // balancing the Wish Loft Cottage on the right foreground so the courtyard feels warm & complete!
  const arbor = root.part('Wish_loft_arbor', 9.4, 0, 10.7)
  const aw = 4.6,
    ad = 2.8
  // Low stone garden knee-wall & wooden pergola columns
  arbor.box(0x8a7e70, 0, 0.26, -ad * 0.5, aw + 0.2, 0.52, 0.34)
  arbor.box(0xcbbda2, 0, 0.54, -ad * 0.5, aw + 0.32, 0.09, 0.42)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      arbor.box(0x7c5033, sx * (aw * 0.46), 1.38, sz * (ad * 0.44), 0.18, 2.76, 0.18)
      arbor.box(0x8d8172, sx * (aw * 0.46), 0.22, sz * (ad * 0.44), 0.32, 0.44, 0.32)
    }
    arbor.box(0x7c5033, sx * (aw * 0.46), 2.72, 0, 0.16, 0.16, ad + 0.32)
  }
  for (let i = -3; i <= 3; i++) {
    arbor.box(0x8e5d3c, i * 0.72, 2.84, 0, 0.11, 0.12, ad + 0.48)
    if (i % 2 === 0) {
      bulb(arbor, i * 0.72, 2.74, 0, 0.24, 0x568970, 0.15)
      arbor.halo(i * 0.72, 2.48, 0, 1.9, 0xffc668, 0.36)
    }
  }
  arbor.light(0, 2.35, 0, 6.2, 1.35, 0xffc266)
  // Lush camellia & jasmine blooms nestled under the garden pergola + wooden park bench!
  for (let i = -3; i <= 3; i++) {
    plant(arbor, i * 0.66, 0.58, -ad * 0.5, 0.78 + (Math.abs(i) % 2) * 0.14, blooms[(i + 7) % 7])
  }
  // Vintage forest-green & cream Wish Loft postbox (`邮筒`) by the garden entrance (`-aw*0.5 - 0.65`)
  const postbox = arbor.part('Garden_postbox', -aw * 0.5 - 0.72, 0, -0.35)
  postbox.cyl(0x3f7b5e, 0, 0.56, 0, 0.24, 1.12, 0.24, 14)
  postbox.cyl(0xf2e3c2, 0, 0.72, 0, 0.25, 0.14, 0.25, 14)
  postbox.oval(0x356950, 0, 1.12, 0, 0.27, 0.18, 0.27)
  postbox.box(0x23382c, 0, 0.9, -0.22, 0.26, 0.06, 0.08)
  postbox.box(0xc9b89c, 0, 0.05, 0, 0.58, 0.1, 0.58)
  arbor.shade(0, 0.03, 0, aw + 0.6, 0.65, ad + 0.4)
}

// ============================================================================
// 4. EXPANSIVE 52m x 34m RIVERSIDE PROMENADE, PIER, PLAZA & STREET LIFE
// ============================================================================
function buildExpandedStreet(root) {
  const p = root.part('Expanded_riverfront')
  const r = p.world.rand
  const curb = 0xc9bda2

  // 1. Continuous textured stone paving spanning the entire 48.5m x 22.8m town + Wish Loft terrace!
  const a = p.part('Town_stones')
  a.box(0x666263, 0, -0.68, -3.5, 48.8, 1.32, 23.2)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 6; i++) {
      a.rect(paving(), -20.2 + i * 8.08, -0.012, -12.1 + j * 5.75, 8.12, 5.8, -PI / 2, 0, 0, 14, 10)
    }
  // Wish Loft front garden courtyard & flanking conservatory/pergola stone terrace (`x: -14.2..+14.2, z: +6.5..+13.1`)
  a.box(0x666263, 0, -0.68, 9.8, 28.4, 1.32, 6.6)
  for (let i = -3; i <= 3; i++) a.rect(paving(), i * 4.0, -0.012, 9.8, 4.05, 6.6, -PI / 2, 0, 0, 8, 12)

  // Handcrafted central Camellia Plaza circular stone & brass medallion (`x: 0, z: 0.8`)!
  a.cyl(0x888176, 0, -0.004, 0.8, 3.72, 0.025, 3.72, 36)
  a.ring(0xc9bda2, 0, 0.012, 0.8, 3.62, 0.075, PI / 2, 0, 0, 36)
  a.cyl(0x9a9184, 0, 0.002, 0.8, 2.25, 0.02, 2.25, 28)
  a.ring(brass, 0, 0.014, 0.8, 2.22, 0.026, PI / 2, 0, 0, 28)
  for (let i = 0; i < 8; i++) {
    const ang = (i * TAU) / 8
    a.box(0xc9bda2, sin(ang) * 2.9, 0.009, 0.8 + cos(ang) * 2.9, 0.18, 0.018, 1.35, 0, ang)
  }

  // Granite curbs, cast-iron storm grates, bronze-rimmed manholes & scattered plane leaves!
  for (let i = -12; i <= 12; i++) {
    if (Math.abs(i) < 3) continue
    a.box(curb, i * 1.9, -0.06, 7.65, 1.85, 0.14, 0.24)
  }
  for (const x of [-19.5, -11.5, -3.8, 3.8, 11.5, 19.5]) {
    a.box(0x282e34, x, 0.001, 6.95, 1.15, 0.014, 0.43)
    for (let j = -6; j <= 6; j++) a.box(0x777579, x + j * 0.083, 0.009, 6.95, 0.041, 0.009, 0.41)
  }
  for (const [mx, mz] of [
    [-16.2, 2.8],
    [-8.4, -2.4],
    [8.4, -2.4],
    [16.2, 2.8],
    [-14.5, -12.4],
    [14.5, -12.4],
  ]) {
    a.cyl(0x555251, mx, -0.005, mz, 0.42, 0.014, 0.42, 18)
    a.ring(0x83786a, mx, 0.003, mz, 0.34, 0.01, PI / 2)
  }
  for (let i = 0; i < 160; i++) {
    const lx = r() * 44 - 22,
      lz = r() * 20 - 13.5
    a.blade([0xd4a253, 0x946b3b, 0x77934e, 0xd58042][i % 4], lx, 0.008, lz, 0.055 + r() * 0.075, 0.11 + r() * 0.09, 1.14, r() * TAU)
  }

  // 2. Surrounding Asphalt Coastal Roads (South, West & East) with zebra crossings!
  const road = p.part('Coast_road')
  road.box(0x393334, 0, -0.68, 13.5, 84, 1.02, 22)
  for (let j = -2; j <= 2; j++) road.rect(asphalt(), j * 16, -0.172, 13.5, 16, 22, -PI / 2, 0, 0, 16, 16)
  for (const s of [-1, 1]) {
    road.box(0x393334, s * 28.5, -0.68, -2.5, 14, 1.02, 28)
    road.rect(asphalt(), s * 28.5, -0.172, -2.5, 14, 28, -PI / 2, 0, 0, 12, 18)
  }
  for (let i = -3; i <= 3; i++) road.box(0xf2e2bd, i * 0.88, -0.165, 13.2, 0.46, 0.012, 2.8)

  // 3. Waterfront Promenade Iron Railing & Warm Bollard Lights (`z = -14.65`)!
  for (const s of [-1, 1]) {
    for (let j = 0; j <= 17; j++) {
      const rx = s * (2.35 + j * 1.32)
      a.cyl(0x454f49, rx, 0.46, -14.65, 0.045, 0.92, 0.055, 8)
      if (j % 3 === 0) {
        a.oval(lit, rx, 0.96, -14.65, 0.088)
        a.halo(rx, 0.96, -14.65, 1.4, 0xffbf58, 0.32)
      } else {
        a.oval(0xb3925c, rx, 0.94, -14.65, 0.062)
      }
      if (j < 17) {
        a.wire(0x454f49, [
          [rx, 0.85, -14.65],
          [rx + s * 0.66, 0.54, -14.65],
          [rx + s * 1.32, 0.85, -14.65],
        ], 0.022)
      }
    }
    a.box(0x505a50, s * 13.5, 0.86, -14.65, 22.6, 0.05, 0.072)
  }

  // 4. Long Weathered Cedar Wooden Pier (`z = -14.3 .. -22.2`) + Swinging Bronze Bell Arch!
  const pier = p.part('Ferry_landing')
  const wood = patina('wood', 0x99613b)
  for (let k = 0; k < 24; k++) {
    const z = -14.4 - k * 0.335
    pier.box(wood, 0, -0.062, z, 3.85, 0.128, 0.315)
    for (const d of [-1, 1]) pier.cyl(iron, d * 1.65, 0, z, 0.02, 0.012, 0.02, 6)
  }
  for (const d of [-1, 1]) {
    pier.box(0x443a32, 1.56 * d, -0.21, -18.2, 0.24, 0.21, 8.2)
    for (let j = 0; j < 6; j++) {
      const z = -14.6 - j * 1.45
      pier.cyl(0x584335, 1.88 * d, -0.06, z, 0.105, 2.02, 0.148, 10)
      pier.cyl(0xb89764, 1.88 * d, 0.94, z, 0.125, 0.068, 0.128, 10)
      for (let k = 0; k < 3; k++) pier.ring(0xc0935d, 1.88 * d, 0.64 + k * 0.048, z, 0.106, 0.022, PI / 2, 0, 0, 12)
      if (j < 5)
        pier.wire(0xb17d48, [
          [1.88 * d, 0.72, z],
          [1.88 * d, 0.44, z - 0.72],
          [1.88 * d, 0.72, z - 1.45],
        ], 0.032)
    }
    if (d === 1) {
      pier.ring(0xd44d2d, 2.55, 0.64, -14.55, 0.34, 0.095)
      for (let i = 0; i < 4; i++)
        pier.box(0xffddaa, 2.55 + cos((PI / 2) * i) * 0.34, 0.64 + sin((PI / 2) * i) * 0.34, -14.55, 0.19, 0.11, 0.19, 0, 0, (i * PI) / 2)
    }
  }
  const arch = pier.part('Landing_bell', 0, 0, -21.6)
  for (const d of [-1, 1]) {
    arch.box(wood, d * 0.85, 1.32, 0, 0.16, 2.64, 0.18)
    arch.box(0x553524, d * 0.85, 0.18, 0, 0.27, 0.34, 0.27)
    arch.rod(iron, [d * 0.85, 2.08, 0], [d * 0.42, 2.45, 0], 0.043)
  }
  arch.box(wood, 0, 2.52, 0.04, 2.25, 0.22, 0.36)
  arch.box(0x51433a, 0, 2.76, 0, 2.35, 0.1, 0.88, 0.18)
  arch.box(0x394b4c, 0, 2.82, -0.145, 2.42, 0.054, 0.9, 0.18)
  arch.box(0x58311f, 0, 2.45, 0.33, 1.42, 0.36, 0.26)
  arch.rect(chinaSign('渡口长桥', 3.6, '#f9df92', '#464231'), 0, 2.45, 0.47, 1.34, 0.3)
  const bell = arch.part('Bronze_bell', 0, 2.3, 0)
  bell.ring(brass, 0, -0.07, 0, 0.085, 0.026)
  bell.lathe(0xe6aa46, 0, -0.17, 0, [
    [0.008, 0],
    [0.167, 0],
    [0.203, -0.134],
    [0.228, -0.39],
    [0.259, -0.468],
    [0.336, -0.52],
    [0.332, -0.56],
    [0.277, -0.56],
    [0.201, -0.475],
    [0.167, -0.136],
    [0, -0.091],
  ], 18)
  for (const [y, rad] of [[-0.306, 0.202], [-0.567, 0.243], [-0.707, 0.336]])
    bell.ring(0x995327, 0, y, 0, rad, 0.014, PI / 2)
  bell.rod(iron, [0, -0.423, 0], [0, -0.835, 0], 0.027)
  bell.oval(brass, 0, -0.808, 0, 0.081)
  bell.cyl(0xc44626, 0, -1.016, 0, 0.018, 0.283, 0.078, 8)
  bell.motion((s, t) => {
    const age = s.t - s.pierBellAt
    bell.roll.z = s.pierBellAt > 0 && age < 3 ? sin(age * 9) * 0.565 * Math.exp(-age * 1.34) : 0.031 * sin(t * 1.167)
  })
  arch.light(0, 2.22, 0.7, 4.2, 2.6, 0xffbf56)
  arch.halo(0, 2.16, 0.15, 2.2, 0xffbf4d, 0.44)

  // 5. Glowing Mint Soda Vending Machine (`vendor` at x: -5.65, z: -6.45)!
  cooling(p, -5.65, 0.02, -6.45, 0.18, 0.94, true)

  // 6. Cozy Wooden Riverside Park Benches along the Promenade & South Garden!
  function bench(bx, bz, ry) {
    const b = p.part('Park_bench', bx, 0, bz, ry)
    for (const s of [-0.75, 0.75]) {
      b.box(iron, s, 0.25, 0, 0.09, 0.5, 0.52)
      b.box(iron, s, 0.62, -0.22, 0.08, 0.55, 0.08)
    }
    for (const sz of [-0.14, 0.04, 0.2]) b.box(wood, 0, 0.48, sz, 1.86, 0.065, 0.13)
    for (const sy of [0.68, 0.86]) b.box(wood, 0, sy, -0.22, 1.86, 0.11, 0.055)
    b.shade(0, 0.02, 0, 1.9, 0.35, 0.62)
  }
  bench(-17.8, -13.6, PI)
  bench(-6.4, -13.6, PI)
  bench(6.4, -13.6, PI)
  bench(17.8, -13.6, PI)
  bench(-12.8, 6.2, 0)
  bench(12.8, 6.2, 0)

  // 7. Lush Wooden Corner Planter Troughs & South Garden Border Planters!
  function planterTrough(px, pz, len, ry = 0) {
    const tr = p.part('Planter_trough', px, 0, pz, ry)
    tr.box(0x4b3f39, 0, 0.26, 0, 1.15, 0.5, len)
    for (const i of [-1, 1])
      for (let k = 0; k < 4; k++) tr.box(patina('wood', 0x824233), i * 0.57, 0.08 + k * 0.13, 0, 0.065, 0.11, len + 0.04)
    const count = Math.max(4, Math.floor(len / 0.58))
    for (let i = 0; i < count; i++) {
      const z0 = ((i + 0.5) / count - 0.5) * (len - 0.5)
      plant(tr, (i % 2 ? 0.22 : -0.22), 0.5, z0, 0.8 + 0.3 * r(), i % 3 ? blooms[i % 7] : 0, i % 3 ? 0 : 1)
    }
    tr.shade(0, 0.02, 0, 1.35, 0.45, len)
  }
  planterTrough(-23.7, -2.5, 8.2, 0)
  planterTrough(23.7, -2.5, 8.2, 0)
  planterTrough(-14.6, 7.2, 10.5, PI / 2)
  planterTrough(14.6, 7.2, 10.5, PI / 2)

  // 8. Overhead Warm Festoon String Lights spanning the Grand Pier Plaza & Main Avenue!
  for (const bz of [-5.6, -10.8]) {
    p.wire(0x302e36, [
      [-6.2, 4.75, bz],
      [0, 4.18, bz],
      [6.2, 4.75, bz],
    ], 0.015)
    for (let i = -4; i <= 4; i++) {
      const fx = i * 1.25,
        fy = 4.18 + i * i * 0.036
      p.oval(lit, fx, fy - 0.08, bz, 0.075)
      if (i % 2 === 0) p.halo(fx, fy - 0.08, bz, 1.35, 0xffbe54, 0.34)
    }
  }

  // 9. Swan-Neck Amber Streetlamps, Flying Pigeon Bicycles, 7-Route Bus Stop & Buses!
  streetLamp(p, -20.5, -13.9, 3.25, -0.35, 1.04)
  streetLamp(p, -3.6, -13.9, 3.25, -0.1, 1.0)
  streetLamp(p, 3.6, -13.9, 3.25, PI + 0.1, 1.0)
  streetLamp(p, 20.5, -13.9, 3.25, PI + 0.35, 1.04)
  streetLamp(p, -13.3, 6.6, 3.35, -0.25, 1.06)
  streetLamp(p, 13.3, 6.6, 3.35, PI + 0.25, 1.06)
  streetLamp(p, -5.2, -5.9, 3.1, -0.15, 0.94)
  streetLamp(p, 5.2, -5.9, 3.1, PI + 0.15, 0.94)

  bicycle(p, 5.1, -6.5, -0.82, 0.98)
  bicycle(p, -13.2, -5.6, 0.45, 0.96)
  bicycle(p, 13.3, -5.6, -0.52, 0.96)
  busStop(p, -15.4, 7.75)
  omnibus(p, -19.2, 10.65, -0.02)
  omnibus(p, 21.8, 10.65, PI + 0.02)

  // 10. Lush Broad-Leaf Plane Trees (`planeTree`) framing the sprawling riverside corners!
  planeTree(p, -23.6, -13.2, 1.35, 1)
  planeTree(p, 23.6, -13.2, 1.35, -1)
  planeTree(p, -23.4, 6.5, 1.28, 1)
  planeTree(p, 23.4, 6.5, 1.28, -1)
}

// ============================================================================
// 5. ASSEMBLY, DOORWAY WALK-THROUGH MATS, CAMERA & SSAO+BLOOM PRESENTATION
// ============================================================================
function halos(list) {
  const tex = texture('Halo', 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [t, v] of [
      [0, 1],
      [0.069, 0.85],
      [0.19, 0.405],
      [0.45, 0.119],
      [0.671, 0.035],
      [1, 0],
    ])
      g.addColorStop(t, 'rgba(255,255,255,' + v + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  for (const { parent, x, y, z, size, color, opacity } of list) {
    const lamp = new T.Sprite(
      new T.SpriteMaterial({
        map: tex,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        blending: T.AdditiveBlending,
      }),
    )
    lamp.name = 'Lamp glow'
    lamp.position.set(x, y, z)
    lamp.scale.set(size, size, 1)
    parent.add(lamp)
  }
}

function finish(p) {
  const root = p.finish()
  halos(p.world.halos)
  for (const decorate of p.world.decorators) decorate()
  p.world.halos.length = 0
  p.world.decorators.length = 0
  p.world.sources.length = 0
  p.world.shadows.length = 0
  p.world.pieces.length = 0
  const actions = p.world.actions
  return {
    root,
    update(s, t) {
      for (const move of actions) move(s, t)
    },
  }
}

function makeExpandedTownSet() {
  const p = model('quay', false, 1188)
  const laundry = [
    ...standaloneShopHouse(p, -17.2, -6.2, 0, '沿江路 11'),
    ...standaloneShopHouse(p, -9.4, -6.2, 1, '沿江路 13'),
    ...standaloneShopHouse(p, 9.4, -6.2, 2, '沿江路 15'),
    ...standaloneShopHouse(p, 17.2, -6.2, 3, '沿江路 17'),
  ]
  p.motion((s, t) =>
    laundry.forEach((v, i) => {
      v.rotation.x = -0.117 + 0.116 * sin(i * 0.921 + t * 1.248)
    }),
  )
  // Surrounding neighborhood blocks for true expansive 3D town feel!
  neighborhoodHouse(p, -26.8, -8.2, PI / 2, {
    title: '江城书店',
    wallCol: 0xd9cdb6,
    stripe: 0x3b6c6a,
    roofMode: 'gable',
    addr: '西巷 03',
  })
  neighborhoodHouse(p, -26.8, 1.6, PI / 2, {
    title: '晚风茶室',
    wallCol: 0xc89a84,
    stripe: 0xb64a32,
    roofMode: 'veranda',
    addr: '西巷 05',
  })
  neighborhoodHouse(p, 26.8, -8.2, -PI / 2, {
    title: '青石杂货',
    wallCol: 0xc9967e,
    stripe: 0x457c68,
    roofMode: 'veranda',
    addr: '东巷 02',
  })
  neighborhoodHouse(p, 26.8, 1.6, -PI / 2, {
    title: '江岸烘焙',
    wallCol: 0xdbd0b8,
    stripe: 0xc4674a,
    roofMode: 'gable',
    addr: '东巷 04',
  })
  neighborhoodHouse(p, 16.4, 11.4, PI, {
    title: '临江小筑',
    wallCol: 0xd5c7ae,
    stripe: 0x3c627e,
    roofMode: 'gable',
    addr: '沿江路 19',
  })
  wishLoftEntrance(p)
  buildExpandedStreet(p)
  const set = finish(p)
  set.sightlines = streetSightlines(set.root)
  return set
}

const furnish = { noodles, florist, post: studio, tailor }
function makeShopSet(key) {
  const p = model(key, true, 1200 + Object.keys(furnish).indexOf(key))
  furnish[key](shell(p, key))
  return finish(p)
}

function makeVistaSet() {
  const p = model('Jiang', false, 1130)
  harbour(p)
  return finish(p)
}

// Warm golden walk-through threshold mats (zero-button visual cue!)
function makeDoorMats(parent, list) {
  const mats = list.map(([x, z, dirZ, w]) => {
    const g = group(parent, x, 0.022, z)
    box(g, new T.MeshBasicMaterial({ color: 0xa67442 }), 0, 0, 0, w, 0.024, 0.96, 0.02)
    box(g, new T.MeshBasicMaterial({ color: 0xf4deb2 }), 0, 0.012, 0, w - 0.16, 0.012, 0.78, 0.015)
    const chevMat = new T.MeshBasicMaterial({
      color: 0xffd76b,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      toneMapped: false,
    })
    const chev = group(g, 0, 0.026, 0)
    for (const s of [-1, 1]) {
      const bar = box(chev, chevMat, s * 0.2, 0, 0, 0.42, 0.012, 0.08)
      bar.rotation.y = s * dirZ * 0.64
      bar.castShadow = false
    }
    const aura = glow(g, 0, 0.14, 0, w * 1.15, 0xffc663, 0.32)
    aura.rotation.x = -PI / 2
    return { chev, aura, dirZ }
  })
  return (t) => {
    mats.forEach((m, i) => {
      const pulse = 0.5 + 0.5 * sin(t * 3.1 + i * 0.8)
      m.chev.position.z = m.dirZ * (0.08 * sin(t * 3.1 + i * 0.8))
      m.aura.material.opacity = 0.2 + 0.18 * pulse
    })
  }
}

function groundShadow(parent, w, d, z) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.ShadowMaterial({ color: 0x1d1224, opacity: 0.34, depthWrite: false }),
  )
  m.rotation.x = -PI / 2
  m.position.set(0, 0.008, z)
  m.receiveShadow = true
  parent.add(m)
}

function windowRain(parent) {
  const paths = new Float32Array(6 * 132)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(paths, 3))
  const lines = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({ color: 0xd3ecff, opacity: 0.497, transparent: true, depthWrite: false }),
  )
  lines.frustumCulled = false
  parent.add(lines)
  return (s, t) => {
    lines.visible = isRaining(s)
    if (!lines.visible) return
    for (let i = 0; i < 132; i++) {
      const x = ((i * 7.312) % 12) - 6,
        y = 4.296 - ((t * (2.226 + (i % 3) * 0.565) + i * 0.446) % 3.351)
      paths.set([x, y, -5.58, x - 0.036, y - 0.214, -5.58], i * 6)
    }
    geometry.attributes.position.needsUpdate = true
  }
}

const anchors = {
  noodles: [-17.2, 2.55, -6.1, 10.2, 13.8],
  florist: [-9.4, 2.55, -6.1, 10.2, 13.8],
  vendor: [-5.65, 1.32, -6.1, 5.2, 11.2],
  post: [9.4, 2.55, -6.1, 10.2, 13.8],
  tailor: [17.2, 2.55, -6.1, 10.2, 13.8],
  pier: [0, 2.35, -21.4, 8.6, 12.2],
  home: [0, 0.55, 10.35, 12.4, 6.2],
  broth: [-1.283, 1.646, -2.655, 14.6, 15.42],
  fridge: [4.677, 1.382, -0.921, 10.57, 20.11],
  print: [0.149, 1.284, -2.557, 17.53, 13.59],
  tripod: [4.38, 1.634, -0.849, 11.472, 18.36],
  bouquet: [-0.267, 1.52, -2.548, 15.32, 15.87],
  phone: [-2.445, 1.496, -2.439, 8.91, 10.672],
  sew: [0.889, 1.478, -2.501, 15.53, 15.49],
  height: [3.578, 1.911, -3.035, 8.505, 18.21],
  leave: [0, 0.22, 2.02, 12.8, 5.8],
}

// Smooth roaming 3D camera following Red & Blue across the entire 52m x 34m detailed town!
function frame(shop, orbit, mx, mz, spanX, scenery, spanZ = 0) {
  const yaw = clamp(orbit + (scenery ? 0 : mx * 0.0045), -0.44, 0.44)
  if (shop) {
    return {
      w: 13.127 + Math.abs(yaw) * 1.182,
      y: 1.763,
      x: scenery ? 0 : clamp(mx * 0.119, -0.366, 0.366),
      z: -0.314 + (scenery ? 0 : mz * 0.067),
      angle: 19.3,
      fov: 34,
      yaw: clamp(orbit + (scenery ? 0 : mx * 0.007), -0.26, 0.26),
    }
  }
  if (scenery) {
    return {
      w: 44.0,
      y: 3.9,
      x: 0,
      z: -6.0,
      angle: 14.5,
      fov: 36,
      yaw: clamp(orbit, -0.44, 0.44),
    }
  }
  const w = clamp(Math.max(25.2, spanX * 1.15 + 15.8, spanZ * 1.52 + 15.2) + Math.abs(yaw) * 2.1, 25.2, 39.5)
  const targetX = clamp(mx * 0.84, -17.5, 17.5)
  const targetZ = clamp(mz - 2.6, -16.8, 6.2)
  const angle = clamp(16.8 + (w - 25.2) * 0.22, 16.8, 22.0)
  return {
    w,
    y: 2.85 + (w - 25.2) * 0.05,
    x: targetX,
    z: targetZ,
    angle,
    fov: 36,
    yaw,
  }
}

export function expandedTownDistrict(e, root, quay, inside) {
  const built = new Map()
  const holder = new T.Group()
  holder.name = 'ExpandedTown'
  root.add(holder)

  let current = null,
    vista = null,
    room = null,
    grade = null

  function show(key = 'quay') {
    if (current?.root.name === key) return current
    if (!vista) vista = makeVistaSet()
    if (!built.has(key)) built.set(key, key === 'quay' ? makeExpandedTownSet() : makeShopSet(key))
    if (current) holder.remove(current.root)
    current = built.get(key)
    const isShop = key !== 'quay'
    vista.root.position.set(0, isShop ? -1.262 : 0, isShop ? 0.074 : -10.8)
    vista.root.scale.setScalar(isShop ? 0.682 : 1)
    holder.add(vista.root, current.root)
    return current
  }

  groundShadow(quay, 49, 24, -3.5)
  groundShadow(quay, 11.4, 5.4, 9.1)
  groundShadow(quay, 4.1, 8.6, -18.2)
  groundShadow(inside, 11.752, 7.401, 0.199)

  const animateTownMats = makeDoorMats(quay, [
    [-17.2, -5.68, -1, 1.95],
    [-9.4, -5.68, -1, 1.95],
    [9.4, -5.68, -1, 1.95],
    [17.2, -5.68, -1, 1.95],
    [0, 10.18, 1, 2.4],
  ])
  const animateShopMats = makeDoorMats(inside, [[0, 2.04, 1, 2.2]])

  const rain = windowRain(inside)
  const wink = glow(inside, 0, 0, 0, 1.799, 0xffd467, 0.54)
  const targets = { florist: 'phone', noodles: 'fridge', post: 'tripod', tailor: 'height' }
  const highQuality = !new URLSearchParams(location.search).has('simple')

  return {
    anchors,
    frame,
    layout(shop) {
      room = shop
      e.scene.fog = null
      show(shop || 'quay')
      e.amb.intensity = room ? 0.879 : 0.78
      e.fill.intensity = room ? 0.298 : 0.36
      e.key.intensity = room ? 1.331 : 1.15
      e.rim.intensity = room ? 0.746 : 1.08
    },
    update(s, t, scenery) {
      if (current) current.update(s, t)
      if (vista) vista.update(s, t)
      if (room) {
        animateShopMats(t)
        rain(s, t)
        const [x, y, z] = anchors[targets[room]]
        wink.position.set(x, y + 0.214, z + 0.641)
        wink.material.opacity = clamp(0.72 - (s.t - s.detailAt) * 0.59, 0, 0.72)
        wink.visible = wink.material.opacity > 0
      } else {
        current.sightlines(e.cam.position, scenery ? [] : s.players)
        animateTownMats(t)
      }
    },
    render() {
      if (!highQuality) {
        e.render()
        return
      }
      if (!grade) grade = presentation(e.gl)
      grade.render(e.scene, e.cam, !!room)
    },
  }
}
