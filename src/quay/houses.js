import { PI } from '../craft.js'
import { luminous } from './model.js'
import { chinaSign, panes, patina, poster } from './surfaces.js'
import { plant, blooms, trailing } from './flora.js'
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

const wallTint = [0xdbd1b9, 0xc48f79]
const shopStyles = [
  {
    id: 'Noodles',
    name: '晚风面馆',
    trim: 0x774120,
    stripe: 0xb84129,
    ink: '#963726',
    paper: '#ffe4ac',
    side: 1,
  },
  {
    id: 'Flowers',
    name: '花信铺',
    trim: 0x436b59,
    stripe: 0x448570,
    ink: '#31604c',
    paper: '#fff4d4',
    side: -1,
  },
  {
    id: 'Photo',
    name: '拾光照相馆',
    trim: 0x594436,
    stripe: 0x365d7c,
    ink: '#39374d',
    paper: '#ffdda4',
    side: 1,
  },
  {
    id: 'Tailor',
    name: '祝岚裁缝铺',
    trim: 0x914839,
    stripe: 0xc66b54,
    ink: '#8a443e',
    paper: '#fbe2bf',
    side: -1,
  },
]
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
          plant(
            a,
            (j - 1.5) * w * 0.235,
            0.944 + i * 0.464,
            0.08,
            0.48 + r() * 0.135,
            blooms[(i * 4 + j) % 7],
          )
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
function storefront(p, x, w, index) {
  const { name, trim, stripe, ink, paper, side, id } = shopStyles[index]
  const a = p.part(id + '_storefront', x, 0, 0)
  const door = side * (w * 0.5 - 0.71)
  const shelf = -side * 0.59
  const paneWidth = w - 1.35
  const wood = patina('wood-upright', trim)
  // Dark walls close the back of the shop alcove, leaving a true reveal in
  // front. The front step sits below the glazed frame and the carved door.
  a.box(0x544235, 0, 1.61, -1.59, w, 3.2, 0.155)
  a.box(0xa17752, 0, 0.04, -0.315, w + 0.08, 0.123, 1.28)
  a.box(0xf8c989, 0, 0.114, -0.123, w - 0.12, 0.054, 0.581)
  a.rect(panes(true, index % 3), 0, 1.558, -1.47, w - 0.06, 2.88)
  for (const d of [-1, 1]) {
    a.box(wood, d * (w * 0.5 - 0.028), 1.521, -0.716, 0.127, 3.052, 1.614)
    a.box(trim, d * (w * 0.5 - 0.068), 1.46, 0.073, 0.071, 2.76, 0.102)
  }
  a.box(wood, 0, 2.639, -0.013, w, 0.112, 0.152)
  a.box(wood, 0, 2.362, -0.011, w, 0.086, 0.152)
  a.box(wood, door, 1.218, -0.041, 1.162, 2.36, 0.185)
  a.box(trim, door, 1.193, 0.041, 1.041, 2.081, 0.107)
  for (const u of [-0.46, 0.46]) a.box(0x64391d, door + u, 1.19, 0.103, 0.064, 2.05, 0.073)
  a.rect(panes(true, 2), door, 1.774, 0.101, 0.879, 0.842)
  for (const u of [-0.144, 0.144]) a.box(trim, door + u, 1.788, 0.121, 0.029, 0.911, 0.05)
  for (const y of [0.216, 0.681, 1.273, 2.18]) a.box(trim, door, y, 0.124, 0.928, 0.078, 0.064)
  for (let i = -2; i <= 2; i++) a.box(0xb77a46, door + i * 0.16, 0.962, 0.105, 0.018, 0.479, 0.021)
  a.box(0x653826, door - 0.304 * side, 1.067, 0.17, 0.079, 0.261, 0.039)
  a.oval(brass, door - side * 0.3, 1.082, 0.214, 0.057)
  a.rect(chinaSign('营业中', 2.47, '#ad392b', '#ffefd2'), door, 1.565, 0.155, 0.48, 0.192, 0, 0, -0.089)
  for (let j = 0; j < 6; j++) a.box(trim, (j - 2.5) * (w / 6), 2.495, -0.031, 0.041, 0.26, 0.129)
  cabinet(a, index, shelf, paneWidth)
  a.box(0x5f3a25, 0, 2.84, 0.044, w - 0.04, 0.516, 0.211)
  a.rect(chinaSign(name, (w - 0.122) / 0.475, paper, ink), 0, 2.84, 0.156, w - 0.122, 0.475)
  awning(a, 0, 3.684, 0.048, w + 0.018, 0.803, stripe)
  // A downlight behind the awning and light spilling over the kerb.
  bulb(a, door, 2.908, 0.389, 0.253, trim, 0.16)
  a.light(door, 1.73, 0.97, 4.98, 1.626, 0xffb656)
  a.light(shelf, 1.38, 0.72, 4.22, 1.65, 0xffbc65)
  a.shade(0, 0.052, 0.045, w * 0.9, 0.41, 0.795)
  if (index === 0) {
    lantern(a, -w * 0.41, 2.336, 0.511, 0.201)
    placard(a, -w * 0.363, 0, 0.588, 'menu', 0.94, 0.21)
    for (let i = 0; i < 3; i++) plant(a, -0.71 + 0.381 * i, 0.138, 0.428, 0.9 + i * 0.08, blooms[i])
  } else if (index === 1) {
    a.box(0x644a39, 0.29, 0.229, 0.452, 1.2, 0.43, 0.454)
    for (let i = 0; i < 4; i++) {
      a.box(0xbc7747, 0.29, 0.099 + i * 0.103, 0.685, 1.21, 0.07, 0.035)
      plant(a, -0.174 + i * 0.303, 0.463, 0.429, 0.89, blooms[3 + i])
    }
    plant(a, -1.093, 0.132, 0.379, 1.24, 0, 1)
  } else if (index === 2) {
    placard(a, -0.879, 0, 0.524, 'river', 1.02, 0.058)
    plant(a, -1.399, 0, 0.483, 1.3, 0, 1)
    a.box(0xb25037, 0.048, 0.437, 0.404, 0.69, 0.619, 0.391)
    a.rect(chinaSign('彩色冲印', 3.01, '#fff0ac', '#ac3025'), 0.048, 0.469, 0.61, 0.627, 0.229)
  } else {
    lantern(a, w * 0.42, 2.324, 0.52, 0.197)
    plant(a, 1.1, 0, 0.446, 1.42, 0xff9557)
    plant(a, 0.475, 0, 0.417, 1, 0xf67176)
  }
}

function veranda(p, w, d, wall) {
  const a = p.part('Rooftop_garden', 0, 6.65, 0)
  const half = w * 0.5
  a.box(0x91887a, 0, 0, -d * 0.5, w + 0.48, 0.236, d + 0.32)
  a.box(0x44463e, 0, 0.124, -d * 0.5, w + 0.32, 0.055, d + 0.29)
  // A covered roof terrace, laundry sink, tin pots and a tiny stairwell.
  const kiosk = -1.339
  a.box(wall, kiosk, 1.065, -d + 0.97, 2.29, 1.93, 1.921)
  a.box(0x70553a, kiosk - 0.409, 0.964, 1.955 - d, 0.863, 1.69, 0.065)
  a.box(0x3f565e, kiosk - 0.41, 1.258, 1.996 - d, 0.618, 0.57, 0.038)
  a.box(0x726652, kiosk - 0.41, 1.26, 2.014 - d, 0.036, 0.57, 0.025)
  a.oval(brass, kiosk - 0.113, 0.919, 2.021 - d, 0.046)
  a.box(0x756559, kiosk, 2.083, -d + 0.98, 2.61, 0.146, 2.233)
  for (const side of [-1, 1]) {
    const x = (half - 0.072) * side
    a.box(iron, x, 0.998, -d * 0.5, 0.046, 0.052, d)
    a.box(iron, x, 0.333, -d * 0.5, 0.038, 0.039, d)
    for (let j = 0; j < 19; j++) a.box(iron, x, 0.581, (-d * j) / 18, 0.024, 0.83, 0.031)
  }
  for (const z of [0.022, -d + 0.039]) {
    a.box(0x3c3e3f, 0, 1.012, z, w + 0.117, 0.051, 0.05)
    a.box(iron, 0, 0.321, z, w + 0.1, 0.048, 0.05)
    for (let j = 0; j < 32; j++) a.box(iron, (j / 31 - 0.5) * w, 0.587, z, 0.028, 0.86, 0.029)
  }
  const span = w * 0.85,
    cx = (w - span) * 0.24
  const roofZ = -1.481
  for (const side of [-1, 1])
    for (const k of [-1, 1]) {
      const x = cx + side * (span / 2 - 0.204),
        z = roofZ + k * 1.25
      a.box(iron, x, 1.26 - 0.049 * k, z, 0.075, 2.316 - 0.158 * k, 0.071)
      a.rod(iron, [x, 1.833, z], [x - 0.623 * side, 2.236, z], 0.025)
    }
  const roof = 0x526066
  a.box(roof, cx, 2.424, roofZ, span + 0.323, 0.09, 3.322, 0.084)
  a.box(0x3f4447, cx, 2.245, 0.191, span + 0.33, 0.102, 0.105)
  for (let j = 0; j <= span / 0.17; j++)
    a.box(roof, cx - span / 2 + 0.17 * j, 2.48, roofZ, 0.038, 0.034, 3.319, 0.084)
  a.box(0x6c6053, cx, 0.611, -0.981, 2.633, 0.096, 0.837)
  for (let i of [-1, 1]) a.box(0x523d2c, cx + i * 1.152, 0.357, -0.963, 0.104, 0.576, 0.543)
  for (let j = 0; j < 11; j++) {
    const x = (j / 10 - 0.5) * (w - 0.841)
    if (j === 4 || j === 5) continue
    plant(
      a,
      x,
      0.16,
      -0.321,
      1.018 + 0.464 * a.world.rand(),
      j % 3 ? blooms[(j + 2) % 7] : 0,
      j % 3 === 0 ? 1 : 0,
    )
  }
  // Tin teapot, two enamel mugs and a folding stool under the shade.
  a.cyl(0x638480, cx - 0.22, 0.772, -0.981, 0.131, 0.241, 0.172, 14)
  a.cyl(0xdce1c7, cx - 0.222, 0.911, -0.981, 0.086, 0.038, 0.144, 12)
  a.ring(0x634b35, cx - 0.222, 0.919, -0.981, 0.129, 0.017)
  a.rod(0x658985, [cx - 0.147, 0.762, -0.949], [cx + 0.031, 0.889, -0.94], 0.043, 0.033)
  for (const u of [-0.659, 0.469]) {
    a.cyl(0xf3e2b8, cx + u, 0.741, -0.921, 0.086, 0.188, 0.077, 11)
    a.ring(0x496e7a, cx + u, 0.834, -0.921, 0.085, 0.01, PI / 2)
    a.ring(0xd4e1d1, cx + u + 0.092, 0.749, -0.92, 0.044, 0.013)
  }
  for (const d of [-1, 1])
    for (const j of [-1, 1])
      a.rod(
        0x73421c,
        [cx + 0.81 + d * 0.227, 0.149, -1.749 + j * 0.19],
        [cx + 0.81 - d * 0.189, 0.554, -1.749 + j * 0.19],
        0.029,
      )
  a.box(0xb57641, cx + 0.81, 0.56, -1.749, 0.612, 0.069, 0.497)
  const tx = 0.695 - half,
    tz = -d + 0.776
  a.cyl(0x829398, tx, 0.873, tz, 0.49, 1.381, 0.49, 15)
  for (let j = 0; j < 5; j++) a.ring(0xb0bbad, tx, 0.301 + j * 0.302, tz, 0.485, 0.026, PI / 2)
  a.cyl(0xc3c0ae, tx, 1.601, tz, 0.18, 0.129, 0.524, 15)
  a.cyl(iron, tx, 1.684, tz, 0.168, 0.046, 0.168, 12)
  // Period Yagi TV aerial with twin dipole arms.
  const mastX = 1.642
  a.cyl(iron, mastX, 2.061, -2.464, 0.029, 3.863, 0.047, 8)
  a.rod(iron, [mastX - 1.07, 3.842, -2.263], [mastX + 1.07, 3.997, -2.665], 0.022)
  for (let j = 0; j < 7; j++) {
    const u = j / 6 - 0.5,
      t = 0.89 - 0.083 * j,
      v = mastX + u * 2.117,
      h = 3.936 + u * 0.155
    a.rod(
      iron,
      [v - t * 0.23, h - 0.167 * t, -2.464 - u * 0.402 - t],
      [v + t * 0.23, h + 0.167 * t, -2.464 - u * 0.402 + t],
      0.016,
    )
  }
  a.wire(iron, [
    [mastX, 3.905, -2.41],
    [mastX + 0.34, 3.432, -2.46],
    [mastX, 2.13, -2.468],
    [cx, 1.788, 1.964 - d],
  ])
  bulb(a, -0.76, 2.326, -1.247, 0.433, 0x526f6a, 0.277)
}
function sideWall(p, x, y, z, angle, length, tint, back = false) {
  const a = p.part(back ? 'Rear' : 'Gable', x, y, z, angle)
  const wall = patina('wall', tint)
  a.box(wall, 0, 3.259, -0.114, length, 6.518, 0.219)
  a.box(0x75756b, 0, 0.29, 0.012, length, 0.58, 0.079)
  a.box(0x9a8c76, 0, 3.379, 0.026, length, 0.123, 0.091)
  for (let j = 0; j < 2; j++) {
    const u = (j - 0.5) * length * 0.472
    windowFrame(a, u, 5.202, 0.052, length * 0.336, 1.402, j === 0, j, 0x534535, !back && j === 1)
    if (!j || back) windowFrame(a, u, 2.044, 0.051, length * 0.323, 1.494, j === 1, 2)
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
export function building(root, right) {
  const baseX = right ? 7.608 : -6.698,
    w = right ? 6.664 : 7.418,
    d = 4.172
  const h = w * 0.5,
    paint = wallTint[+right],
    face = -2.834
  const p = root.part(right ? 'East_block' : 'West_block', baseX, 0, face)
  const wall = patina('wall', paint)
  const pilaster = patina('stucco', 0xb9ac94)
  // An open ground floor with timber shop frames and a tiled plinth.
  p.box(0x7c766d, 0, -0.133, -d / 2, w + 0.1, 0.324, d + 0.047)
  p.box(wall, 0, 4.976, -d * 0.5, w - 0.039, 3.154, d - 0.02)
  p.box(0x6b5d50, 0, 3.476, -d * 0.5, w + 0.24, 0.144, d + 0.244)
  p.box(pilaster, 0, 3.582, -d * 0.5, w + 0.168, 0.086, d + 0.19)
  for (const s of [-1, 1]) {
    const u = s * (h - 0.14)
    p.box(pilaster, u, 1.824, 0.021, 0.294, 3.695, 0.263)
    p.box(0x7b756b, u, 0.351, 0.051, 0.351, 0.702, 0.331)
    p.box(pilaster, u, 3.106, 0.042, 0.408, 0.233, 0.379)
    sideWall(p, s * h, 0, -d / 2, (PI / 2) * s, d, paint)
  }
  sideWall(p, 0, 0, -d, PI, w, paint, true)
  const sw = (w - 0.651) * 0.5
  storefront(p, -sw * 0.5 - 0.039, sw, right ? 2 : 0)
  storefront(p, sw * 0.5 + 0.039, sw, right ? 3 : 1)
  const wood = right ? 0x4b4840 : 0x5a4330
  const xw = right ? 0.539 : -0.49
  const windowW = right ? 2.856 : 3.232
  windowFrame(p, xw, 5.229, 0.022, windowW, 1.522, true, right ? 1 : 0, wood, !right)
  // Zinc weather hoods and steel angle irons cast a strong horizontal line.
  p.box(0x514c41, xw, 6.185, 0.217, windowW + 0.51, 0.068, 0.659, 0.235)
  for (let j = 0; j <= 18; j++)
    p.box(0x5f5b4a, xw + (j / 18 - 0.5) * (windowW + 0.51), 6.235, 0.213, 0.026, 0.029, 0.652, 0.235)
  for (const s of [-1, 1])
    p.rod(iron, [xw + s * windowW * 0.51, 6.115, 0.448], [xw + s * windowW * 0.51, 5.844, 0.019], 0.016)
  const x2 = right ? -h + 1.271 : h - 0.96
  windowFrame(p, x2, 5.111, 0.018, 1.183, 1.47, !right, 2, wood, false)
  const x3 = right ? h - 0.524 : -h + 0.78
  AC(p, x3, 5.414, 0.009)
  if (!right) AC(p, x2, 4.108, 0.024)
  p.rect(
    chinaSign(right ? '沿江路 17' : '沿江路 15', 3.45, '#264d65', '#ffefd0'),
    x3,
    4.121,
    0.016,
    0.759,
    0.22,
  )
  const laundry = []
  if (!right) {
    const line = p.part('Clothesline', xw + 0.231, 4.491, 0.391)
    line.wire(
      0x42372d,
      [
        [-1.521, 0, -0.31],
        [-0.676, -0.105, 0.105],
        [0.691, -0.109, 0.115],
        [1.531, 0, -0.289],
      ],
      0.01,
    )
    laundry.push(hanging(line, -0.692, -0.106, 0.104, 0.491, 0.601, 0x487294, 0))
    laundry.push(summerShirt(line, 0, 0xa7dad0))
    laundry.push(hanging(line, 0.731, -0.115, 0.123, 0.511, 0.678, 0xd492a7, 2))
  }
  const pipe = (right ? 1 : -1) * (h - 0.233)
  p.cyl(0x807966, pipe, 3.531, 0.246, 0.056, 6.139, 0.059, 9)
  for (let j = 0; j < 5; j++) p.cyl(iron, pipe, 0.764 + j * 1.358, 0.246, 0.079, 0.072, 0.079, 9)
  p.wire(
    0x807966,
    [
      [pipe, 0.49, 0.246],
      [pipe, 0.229, 0.281],
      [pipe, 0.123, 0.511],
    ],
    0.054,
  )
  for (let j = 0; j < 3; j++)
    p.wire(
      0x393337,
      [
        [-h, 3.81 + j * 0.088, 0.237],
        [-0.886, 3.618 + j * 0.083, 0.195],
        [0.921, 3.622 + j * 0.066, 0.227],
        [h, 3.896 + j * 0.072, 0.267],
      ],
      0.012,
    )
  trailing(p, right ? h - 0.402 : -h + 0.349, 6.713, 0.157, 1.028, 4)
  if (right) studioRoof(p, w, d, wall)
  else veranda(p, w, d, wall)
  if (!right) cooling(p, h - 0.501, 0.021, 0.582, 0.202, 0.928, true)
  p.shade(0, 0.034, 0.077, w, 0.89, 1.48)
  return { group: p.g, laundry }
}

// East of the landing the older block has a tiled gable, a shared balcony
// and an enamel lightbox over the entrance to the photo studio.
function studioRoof(p, w, d, wall) {
  const a = p.part('Tiled_roof', 0, 6.512, -d * 0.5)
  const half = w * 0.5
  a.box(0x8a735e, 0, 0.074, 0, w + 0.533, 0.197, d + 0.497)
  for (const side of [-1, 1]) {
    a.patch(wall, 8, 4, (u, v) => [
      side * half,
      0.109 + v * (1.082 - Math.abs(u * 2 - 1)) * 1.117,
      (u - 0.5) * d,
    ])
    const z = side * (d / 4 + 0.128)
    const angle = side * 0.433
    a.box(0x644038, 0, 0.646, z, w + 0.684, 0.133, d * 0.62, angle)
    a.box(0x483a33, 0, 0.143, side * (d * 0.5 + 0.254), w + 0.759, 0.192, 0.155)
    for (let j = 0; j < 11; j++) {
      const v = (j + 0.39) / 11
      a.box(
        [0x925041, 0xb05a42, 0x97543c][j % 3],
        0,
        1.247 - 1.08 * v,
        side * v * (d * 0.5 + 0.317),
        w + 0.691,
        0.072,
        0.294,
        angle,
      )
    }
    for (let j = 0; j < 34; j++) {
      const x = (j / 33 - 0.5) * (w + 0.71)
      a.rod(j % 3 ? 0x9e5341 : 0xaa6241, [x, 1.267, 0], [x, 0.197, side * (d * 0.5 + 0.371)], 0.05, 0.052, 7)
    }
    for (let j = -4; j <= 4; j++) {
      const x = j * (w * 0.116)
      a.box(0x594237, x, -0.121, side * (d * 0.5 + 0.065), 0.162, 0.174, 0.473)
    }
  }
  a.box(0x5b3936, 0, 1.289, 0, w + 0.98, 0.201, 0.22)
  a.rod(0x965137, [-half - 0.553, 1.371, 0], [half + 0.553, 1.371, 0], 0.101, 0.101, 10)
  a.box(0xa88a65, 2.194, 1.019, 0.905, 0.582, 1.121, 0.532)
  a.box(0x624233, 2.194, 1.637, 0.905, 0.746, 0.169, 0.659)
  a.cyl(0x563836, 2.192, 1.771, 0.91, 0.178, 0.217, 0.191, 10)
  const b = p.part('Gallery_balcony', 0.544, 3.872, 0)
  const s = w - 1.59
  b.box(patina('stucco', 0xafa184), 0, -0.06, 0.473, s, 0.185, 1.02)
  b.box(0x464a49, 0, 0.672, 0.954, s, 0.067, 0.066)
  b.box(0x424d41, 0, 0.177, 0.954, s, 0.041, 0.045)
  for (let i = 0; i <= 18; i++) b.box(0x364a40, (i / 18 - 0.5) * s, 0.35, 0.958, 0.033, 0.684, 0.035)
  for (const d of [-1, 1]) {
    b.box(0x263f38, d * s * 0.5, 0.669, 0.5, 0.041, 0.056, 0.978)
    for (const z of [0.16, 0.4, 0.675]) b.box(0x374d42, d * s * 0.5, 0.326, z, 0.038, 0.675, 0.036)
    b.rod(0x494637, [d * s * 0.445, -0.093, 0.823], [d * s * 0.445, -0.499, 0], 0.038)
  }
  for (let i = 0; i < 9; i++) {
    const u = (i - 4) * s * 0.106
    if (i >= 3 && i <= 6) continue
    plant(b, u, 0.033, 0.577, 1.052 + 0.292 * b.world.rand(), blooms[(i + 1) % 7])
  }
  trailing(b, 1.67, 0.713, 0.987, 1.021, 5)
  b.shade(0, 0.035, 0.53, s, 0.392, 1.034, 0.874)
  const lightbox = p.part('Photo_marquee', -half + 0.158, 4.596, 0.655, -0.33)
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
