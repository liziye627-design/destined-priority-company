import {
  T,
  PI,
  TAU,
  sin,
  cos,
  group,
  box,
  ball,
  cyl,
  ring,
  line,
  shadow,
  glow,
  light,
  batch,
  wood,
  gold,
  random,
  clamp,
  canvas,
  map,
  panel,
} from '../craft.js'
import {
  cream,
  white,
  red,
  rose,
  teal,
  leaf,
  deep,
  thread,
  sky,
  mustard,
  navy,
  wool,
  bulb,
  patch,
  mail,
} from '../felt.js'
import { blossom } from '../cast.js'
import { climb, base, top } from './landing.js'

const pine = wood(0x8c4834),
  maple = wood(0xe7a060),
  amber = wood(0xc47148)
const evening = wool(0x233e60),
  mist = wool(0x82c9d2)
const cherry = wool(0xae3738)
const lamp = (p, x, y, z, s = 1) => {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  cyl(g, gold, 0, 0.29, 0, 0.15, 0.17)
  cyl(g, bulb, 0, 0, 0, 0.28, 0.47, 0.28, 16)
  for (const t of [-1, 1]) cyl(g, pine, 0, t * 0.24, 0, 0.32, 0.09)
  for (let n = 0; n < 6; n++)
    cyl(g, red, 0.28 * sin((n * PI) / 3), 0, 0.28 * cos((n * PI) / 3), 0.021, 0.5, 0.021, 8)
  glow(g, 0, 0, 0.31, 1.54, 0xff9942, 0.4)
}
function nightWindow(staticSet, night, day) {
  const z = -4.49
  const plate = group(staticSet, 0, 4.11, z)
  // The outer rim is sewn twice, with individual satin stitches.
  for (const [r, d, m] of [
    [3.54, 0.26, pine],
    [3.45, 0.19, maple],
    [3.24, 0.08, thread],
  ]) {
    ring(plate, m, 0, 0, 0, r, d)
  }
  for (let k = 0; k < 76; k++) {
    const a = (k * TAU) / 76
    ball(plate, cream, 3.46 * sin(a), 3.46 * cos(a), 0.17, 0.082, 0.024, 0.021, 8).rotation.z = -a
  }
  for (const [layer, dark] of [
    [night, true],
    [day, false],
  ]) {
    const face = group(layer, 0, 4.11, z - 0.045)
    cyl(face, dark ? evening : mist, 0, 0, 0, 3.32, 0.1, 3.32, 96).rotation.x = PI / 2
    const r = random(920)
    if (dark) {
      patch(face, 'moon', bulb, -2.2, 1.32, 0.125, 0.47).rotation.z = 0.27
      glow(face, -2.2, 1.32, 0.28, 2.24, 0xffdc9d, 0.31)
      for (let i = 0; i < 54; i++) {
        const a = r() * TAU,
          rad = 1 + r() * 2.1
        const x = rad * cos(a),
          y = rad * sin(a)
        if (y > -0.91 && Math.hypot(x + 2.2, y - 1.32) > 0.6)
          patch(face, 'star', i % 2 ? thread : bulb, x, y, 0.107, 0.022 + r() * 0.05)
      }
    } else {
      ball(face, bulb, 1.83, 1.81, 0.11, 0.65, 0.65, 0.055)
      for (const [x, y, s] of [
        [-1.9, 1.45, 0.92],
        [0.52, 0.7, 0.7],
        [2, -0.1, 0.56],
      ]) {
        const puff = group(face, x, y, 0.14)
        for (const side of [-1, 1, 0])
          ball(puff, white, side * 0.48 * s, side ? 0 : 0.14, 0.01, 0.43 * s, side ? 0.23 * s : 0.39 * s, 0.08)
      }
      for (let n = 0; n < 5; n++) {
        const x = -1.51 + n * 0.33,
          y = 0.73 + 0.29 * sin(n * 1.17)
        line(
          face,
          navy,
          [
            [x - 0.13, y, 0.3],
            [x, y - 0.075, 0.28],
            [x + 0.13, y + 0.02, 0.3],
          ],
          0.018,
        )
      }
    }
    // A tiny stretch of the river and bridge sits behind the circular casement.
    for (let j = -6; j <= 6; j++) {
      const h = 0.21 + r() * 0.79
      const x = j * 0.43,
        low = -Math.sqrt(3.2 ** 2 - x * x) + 0.26
      const high = -1.43 + h
      box(
        face,
        dark ? navy : j % 2 ? wool(0x59949c) : wool(0x78a595),
        x,
        (low + high) / 2,
        0.14,
        0.41,
        high - low,
        0.11,
        0.04,
      )
      if (!dark)
        for (let n = 0; n < 3; n++) box(face, cream, x - 0.11 + n * 0.114, high - 0.16, 0.22, 0.052, 0.087, 0.015)
      if (dark)
        for (let l = 0; l < 3; l++)
          if (r() > 0.4) box(face, bulb, x + (l % 2 ? 0.08 : -0.07), high - 0.15 - l * 0.14, 0.22, 0.07, 0.09, 0.02)
    }
    box(face, dark ? red : cherry, 0, -1.06, 0.3, 5.87, 0.12, 0.11, 0.03)
    for (const sign of [-1, 1]) {
      box(face, dark ? rose : red, 1.56 * sign, -1.21, 0.3, 0.19, 1.82, 0.15, 0.03)
      line(
        face,
        dark ? thread : cream,
        [
          [0, -0.94, 0.31],
          [sign * 0.78, -0.82, 0.31],
          [1.56 * sign, -0.31, 0.31],
          [2.85 * sign, -0.95, 0.31],
        ],
        0.025,
      )
      for (let n = 1; n <= 6; n++)
        box(face, dark ? thread : cream, sign * n * 0.38, -0.89, 0.34, 0.021, 0.15 + 0.16 * sin(n * 0.47), 0.03)
    }
    batch(face)
  }
}
function florist(g, x, z) {
  const f = group(g, x, 0, z)
  cyl(f, teal, 0, 0.37, 0, 0.6, 0.73, 0.45)
  ring(f, thread, 0, 0.71, 0, 0.56, 0.06, true)
  for (let k = 0; k < 9; k++) {
    const a = (k * TAU) / 9,
      y = 1.1 + 0.11 * (k % 4)
    const dx = sin(a) * 0.48,
      dz = cos(a) * 0.39
    line(
      f,
      leaf,
      [
        [0, 0.5, 0],
        [dx * 0.67, 0.87, dz],
        [dx, y, dz],
      ],
      0.035,
    )
    ball(f, leaf, dx * 0.94, 1, dz, 0.11, 0.34, 0.12, 12).rotation.z = -sin(a)
    blossom(f, dx, y, dz + 0.07, 0.2 + (k % 3) * 0.03, [rose, cream, mustard][k % 3]).rotation.x = -0.54
  }
}
export function buildLanding(scene, night, day) {
  const g = group(scene)
  box(g, deep, 0, 3.09, -4.95, 23, 13, 0.49)
  for (let k = -10; k <= 10; k++) {
    box(g, k % 2 ? wool(0x377776) : wool(0x37706a), k, 3.15, -4.66, 0.976, 12, 0.23, 0.047)
    if (k % 3 === 0 && k) box(g, pine, k * 1.13, 3.41, -4.4, 0.22, 10, 0.28, 0.05)
  }
  nightWindow(g, night, day)
  const front = group(g)
  box(front, amber, 0, -0.3, 0.2, 20, 0.48, 9.5, 0.13)
  for (let i = 0; i < 21; i++) {
    const z = i * 0.46 - 4.23
    box(front, [maple, wood(0xe2a471), wood(0xdd965d)][i % 3], 0, -0.08, z, 20, 0.16, 0.46, 0.027)
  }
  box(g, pine, 0, climb / 2 - 0.02, -2.77, 19, climb, 3.82, 0.11)
  for (let i = 0; i < 8; i++)
    box(g, i % 2 ? maple : wood(0xedb578), 0, climb - 0.08, top - 0.24 - i * 0.48, 19, 0.16, 0.481, 0.022)
  for (const s of [-1, 1]) {
    const x = s * 5.48
    box(g, wool(0x9d4b35), x, 0.63, -0.75, 7.82, 1.16, 0.3, 0.04)
    box(g, maple, x, 1.16, -0.66, 7.82, 0.18, 0.3, 0.045)
    box(g, amber, x, 0.1, -0.66, 7.82, 0.16, 0.3, 0.045)
    for (let k = 0; k < 12; k++) box(g, amber, s * (1.82 + k * 0.66), 0.66, -0.56, 0.102, 1, 0.08)
    for (let k = 0; k < 20; k++) {
      const by = 5.36 + 1.56 * ((10 - k) / 10) ** 2,
        bx = s * (2.76 + 0.336 * k)
      if (k)
        line(
          g,
          thread,
          [
            [bx - 0.336 * s, 5.36 + 1.56 * ((11 - k) / 10) ** 2, -4.05],
            [bx, by, -4.05],
          ],
          0.018,
        )
      if (k % 2 === 0) {
        ball(g, bulb, bx, by - 0.11, -4, 0.086, 0.14, 0.084)
        glow(g, bx, by - 0.11, -3.93, 0.56, 0xffcd79, 0.37)
      } else
        box(g, [rose, thread, red, sky, cream][k % 5], bx, by - 0.22, -4.03, 0.37, 0.47, 0.038, 0.018).rotation.z =
          0.14 * s * sin(k)
    }
    for (const [px, py, pz] of [
      [6.89, 4.85, -3],
      [8.47, 3.2, -0.42],
      [5.07, 4.92, -4],
    ]) {
      cyl(g, thread, px * s, py + 1.56, pz, 0.015, 3.12)
      lamp(g, px * s, py, pz, px > 6.8 ? 1.55 : 1)
    }
    for (const x of [6.89, 8.26]) {
      cyl(g, pine, x * s, 2.42, -2, 0.18, 4.9)
      for (let k = 0; k < 3; k++) ring(g, maple, x * s, 1.65 + k * 0.18, -2, 0.19, 0.042, true)
    }
    const plant = group(g, s * 6.42, climb, -2.87)
    florist(plant, 0, 0)
    florist(g, s * 7.2, 2.92)
    box(g, teal, s * 4.3, 0.025, 2.25, 5.34, 0.047, 2.93, 0.032)
    for (const z of [0.87, 3.63]) {
      box(g, cream, s * 4.3, 0.053, z, 5.1, 0.018, 0.037)
      for (let i = 0; i < 23; i++)
        box(g, thread, s * (1.8 + i * 0.23), 0.053, z + 0.105 * (z < 2 ? 1 : -1), 0.106, 0.023, 0.038)
    }
    for (let i = 0; i < 3; i++) {
      const x = s * (7.7 + 0.16 * i)
      box(g, [navy, rose, cream][i], x, 0.25 + i * 0.43, 1.02, 1.23, 0.44, 1.1, 0.08)
      box(g, thread, x, 0.26 + i * 0.43, 1.02, 0.22, 0.46, 1.13, 0.01)
    }
    box(g, pine, s * 8.18, 0.4, 2, 0.19, 0.84, 5.4, 0.05)
  }
  const n = 7,
    d = (base - top) / n
  for (let k = 0; k < n; k++) {
    const h = (climb * (k + 0.76)) / n,
      z = base - (k + 0.5) * d
    box(g, maple, 0, h / 2, z, 3.27, h, d + 0.012, 0.039)
    box(g, cherry, 0, h / 2 + 0.012, z + 0.01, 2.45, h + 0.018, d + 0.028, 0.013)
    for (const s of [-1, 1]) box(g, thread, s * 1.08, h + 0.026, z, 0.05, 0.012, d)
  }
  for (const s of [-1, 1]) {
    for (const k of [0, n - 1]) {
      const h = (climb * (k + 1)) / n + 0.47
      cyl(g, pine, s * 1.59, h / 2, base - (k + 0.5) * d, 0.092, h)
      ball(g, mustard, s * 1.59, h, base - (k + 0.5) * d, 0.134)
    }
    line(
      g,
      amber,
      [
        [s * 1.59, 0.61, base - 0.12],
        [s * 1.59, 1.74, top + 0.12],
      ],
      0.068,
    )
  }
  box(g, amber, 0, -0.03, 4.21, 20, 0.45, 0.31, 0.08)
  for (let i = -10; i <= 10; i++) ball(g, bulb, i * 0.88, 0.12, 4.29, 0.069)
  for (const s of [-1, 1]) {
    light(g, s * 5.56, 3.18, 0.6, 0xffb875, 2.5, 7)
    light(g, s * 2.88, 4.76, -3.55, 0xffdd99, 1.52, 5)
  }
  batch(g)
}
function spool(p, x, y, z, s, col) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  cyl(g, col, 0, 0.4, 0, 0.34, 0.71)
  for (let i = 0; i < 10; i++) ring(g, col, 0, 0.12 + 0.063 * i, 0, 0.34, 0.022, true)
  for (const y of [0.064, 0.753]) cyl(g, maple, 0, y, 0, 0.44, 0.1)
  cyl(g, pine, 0, 0.84, 0, 0.1, 0.18)
}
function tag(p, text, color = '#9e3e2a') {
  const c = canvas(448, 154)
  c.fillStyle = '#fff2c7'
  c.roundRect(6, 6, 435, 142, 22)
  c.fill()
  c.strokeStyle = color
  c.lineWidth = 4
  c.setLineDash([10, 8])
  c.stroke()
  c.fillStyle = color
  c.font = 'bold 83px Georgia, serif'
  c.textAlign = 'center'
  c.fillText(text, 224, 106)
  panel(p, map(c), 0, 0, 0, 1.68, 0.58, { toneMapped: false })
}

export function clipDetail(p, k) {
  const g = group(p)
  box(g, gold, 0, 0, 0, 0.42, 0.76, 0.14, 0.054)
  box(g, teal, 0, 0.12, 0.07, 0.34, 0.49, 0.1, 0.05)
  box(g, cream, 0, -0.12, 0.13, 0.31, 0.24, 0.04, 0.018)
  for (const s of [-1, 1]) ring(g, gold, 0, 0.47, 0.144 * s, 0.13, 0.027)
  if (k === 'fish') {
    ball(g, red, 0, -0.12, 0.16, 0.078, 0.044, 0.015)
    patch(g, 'heart', red, 0.08, -0.12, 0.16, 0.041).rotation.z = -PI / 2
  } else if (k === 'bowl')
    line(
      g,
      red,
      [
        [-0.098, -0.1, 0.16],
        [0, -0.17, 0.16],
        [0.098, -0.1, 0.16],
      ],
      0.013,
    )
  else if (k === 'map')
    line(
      g,
      red,
      [
        [-0.09, -0.17, 0.16],
        [0, -0.05, 0.16],
        [0.048, -0.17, 0.16],
        [0.1, -0.1, 0.16],
      ],
      0.013,
    )
  else
    line(
      g,
      red,
      [
        [-0.073, -0.057, 0.16],
        [0.054, -0.057, 0.16],
        [-0.035, -0.19, 0.16],
      ],
      0.015,
    )
  return g
}
function mirror(p, x, y, z) {
  const g = group(p, x, y, z)
  cyl(g, amber, 0, -0.54, 0, 0.08, 1)
  cyl(g, teal, 0, -0.94, 0, 0.38, 0.18, 0.5)
  const head = group(g)
  cyl(head, gold, 0, 0, 0, 0.61, 0.14, 0.61, 40).rotation.x = PI / 2
  ring(head, thread, 0, 0, 0.082, 0.52, 0.064)
  cyl(head, sky, 0, 0, 0.091, 0.5, 0.034, 0.5, 40).rotation.x = PI / 2
  for (let i = 0; i < 2; i++)
    box(head, cream, -0.23 + i * 0.19, 0.11, 0.12, 0.07, 0.43 + i * 0.13, 0.026, 0.01).rotation.z = -0.44
  patch(head, 'star', bulb, 0.21, 0.12, 0.139, 0.1)
  return head
}
export function clothLoops(p, book) {
  return [-1, 1].map((side, n) => {
    const g = group(p)
    const r = book.jobs[5] === 'twin' ? 0.135 : n ? 0.174 : 0.122
    ring(g, cream, 0, 0, 0, r, 0.038)
    if (book.jobs[5] === 'twin') {
      for (const s of [-1, 1]) ball(g, red, s * 0.048, r, 0, 0.059, 0.029, 0.027, 12).rotation.z = s * 0.47
    } else blossom(g, 0, r, 0, 0.065, cream)
    return g
  })
}
export function photoKit(day, book) {
  const camera = group(day, 0, 0, 3.14)
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3
    const x = 0.66 * cos(a),
      z = 0.48 * sin(a)
    line(
      camera,
      pine,
      [
        [x, 0.06, z],
        [0, 1.28, 0],
      ],
      0.066,
    )
    ball(camera, gold, x, 0.068, z, 0.095, 0.071, 0.09)
  }
  // Folded breakfast print holding up the short leg of the tripod.
  const fold = group(camera, 0.66, 0.074, 0)
  box(fold, cream, 0, 0, 0, 0.48, 0.096, 0.32, 0.027)
  box(fold, sky, -0.11, 0.052, 0, 0.2, 0.013, 0.24)
  box(fold, rose, 0.11, 0.052, 0, 0.2, 0.013, 0.24)
  if (book.jobs[4].gap) box(fold, white, 0, 0.056, 0, 0.071, 0.014, 0.24)
  box(camera, cream, 0, 1.39, 0, 1.4, 0.85, 0.76, 0.14)
  box(camera, teal, 0, 1.34, 0.14, 1.45, 0.56, 0.55, 0.074)
  box(camera, navy, 0, 1.39, 0.45, 0.82, 0.46, 0.04, 0.04)
  box(camera, sky, 0, 1.4, 0.48, 0.71, 0.34, 0.04, 0.04)
  box(camera, navy, 0, 1.86, 0, 0.54, 0.24, 0.5, 0.08)
  box(camera, bulb, 0, 1.86, 0.27, 0.39, 0.13, 0.06, 0.024)
  for (const [m, r, z] of [
    [teal, 0.43, -0.38],
    [gold, 0.36, -0.56],
    [navy, 0.32, -0.64],
  ])
    cyl(camera, m, 0, 1.38, z, r, 0.26).rotation.x = PI / 2
  cyl(camera, red, 0.48, 1.82, 0, 0.117, 0.127)
  shadow(camera, 0, 0.016, 0, 2.64, 1.3)
  const holder = group(day, 3.85, 0.17, 2.04)
  const wire = group(day, -3.85, 0.17, 2.04)
  for (const table of [wire, holder]) {
    box(table, pine, 0, 0.26, 0, 1.57, 0.6, 1.01, 0.07)
    box(table, maple, 0, 0.64, 0, 1.78, 0.19, 1.18, 0.07)
    for (const s of [-1, 1]) box(table, gold, s * 0.49, 0.29, 0.52, 0.1, 0.53, 0.06, 0.027)
  }
  spool(wire, -0.22, 0.73, 0, 1.54, cream)
  spool(wire, 0.4, 0.73, 0.3, 0.95, red)
  const clock = group(holder, 0, 1.24, 0)
  cyl(clock, red, 0, 0, 0, 0.57, 0.49).rotation.x = PI / 2
  cyl(clock, cream, 0, 0, 0.224, 0.5, 0.098).rotation.x = PI / 2
  for (let i = 0; i < 12; i++) ball(clock, pine, 0.405 * sin((i * PI) / 6), 0.405 * cos((i * PI) / 6), 0.285, 0.028)
  const hand = group(clock, 0, 0, 0.31)
  box(hand, teal, 0, 0.14, 0, 0.047, 0.34, 0.036, 0.012)
  ball(hand, red, 0, 0, 0.036, 0.067)
  const clip = clipDetail(day, book.jobs[6])
  const release = group(day)
  for (const s of [-1, 1]) {
    line(
      release,
      s < 0 ? red : cream,
      [
        [s * 0.36, 1.54, 3.25],
        [s * 0.76, 0.33, 2.87],
        [s * 0.64, 0.075, 2.5],
        [s * 0.46, 0.1, 1.24],
        [s * 0.48, 0.76, 0.22],
        [s * 0.51, 1.35, -0.87],
        [s * 0.68, 1.36, -1.32],
      ],
      0.031,
    )
  }
  return (l) => {
    const both = l.stage !== 'rig'
    release.visible = both || l.ready[0]
    hand.rotation.z =
      -TAU * (l.stage === 'count' ? clamp(l.age / 3, 0, 1) : both || l.ready[1] ? 0 : 0.22 * sin(l.t * 4))
    const fixed = both || l.ready[1]
    clip.position.set(fixed ? 0.77 : 3.1, fixed ? 1.59 : 1.22, fixed ? 3.32 : 2.35)
    clip.rotation.z = fixed ? -0.4 : 0.2
    clip.scale.setScalar(fixed ? 0.89 : 1.23)
  }
}

// Paper chrysanthemum. Hinged petals unfold from a single brass stud, then
// the loose paper stars fall with gravity, spin and drift in the river breeze.
function chrysanthemum(p) {
  const g = group(p)
  const center = group(g)
  patch(center, 'heart', red, 0, 0, 0.1, 0.31)
  ring(center, thread, 0, 0, 0, 0.39, 0.044)
  const rnd = random(84)
  const petals = Array.from({ length: 26 }, (_, i) => {
    const pivot = group(g)
    pivot.rotation.z = (i * TAU) / 26
    const arm = group(pivot, 0, 0.12, 0)
    const size = i % 2 === 0 ? 1 : 0.69
    const petal = ball(
      arm,
      [rose, bulb, mustard, cream][i % 4],
      0,
      0.76 * size,
      0,
      0.125 * size,
      0.58 * size,
      0.044,
      12,
    )
    petal.rotation.z = 0.069
    line(
      arm,
      thread,
      [
        [0, 0.32 * size, 0.03],
        [0, 0.83 * size, 0.065],
        [-0.045, 1.13 * size, 0.03],
      ],
      0.014,
    )
    patch(arm, 'star', i % 2 ? white : bulb, 0, 1.55 * size, 0, 0.115 * size)
    return arm
  })
  const sparks = Array.from({ length: 42 }, (_, i) => {
    const mesh = patch(g, 'star', [bulb, rose, thread][i % 3], 0, 0, 0, 0.07)
    const a = TAU * rnd(),
      speed = 0.58 + rnd() * 1.33
    return { mesh, vx: cos(a) * speed, vy: sin(a) * speed + 0.94, span: 1.3 + rnd() * 1.51, phase: rnd() * 2.4 }
  })
  const halo = glow(g, 0, 0, -0.17, 5.2, 0xffb348, 0.4)
  return {
    g,
    animate(age, first) {
      const rise = clamp(age / 0.92, 0, 1)
      const hold = first ? 1 - clamp((age - 1.4) / 1.66, 0, 0.99) : 1
      const bloom = rise * hold
      g.rotation.z = 0.12 * sin(age * 0.86)
      halo.material.opacity = 0.49 * bloom
      center.scale.setScalar(0.01 + bloom)
      petals.forEach((arm, i) => {
        const v = clamp((age - 0.078 * (i % 4)) / 0.86, 0, 1) * hold
        arm.rotation.x = 1.66 * (1 - v) ** 2 + 0.19 * sin(age * 3 + i * 0.6)
        arm.scale.setScalar(Math.max(0.009, v * (1 + 0.15 * sin(v * PI))))
      })
      sparks.forEach(({ mesh, vx, vy, span, phase }, i) => {
        const t = (age - 0.34 - phase * 0.24) % (span + 0.92)
        mesh.visible = t > 0 && t < span && t < age && (!first || age < 2.76)
        if (!mesh.visible) return
        mesh.position.set(t * vx + 0.15 * sin(t * 4 + phase), t * vy - 0.83 * t * t, 0.15 + 0.25 * sin(phase))
        mesh.rotation.z = phase + t * 2
        mesh.scale.setScalar(0.094 * sin((PI * t) / span))
      })
    },
  }
}
export function fireKit(night, book) {
  const wheel = group(night, -5.66, 0.11, 1.79)
  box(wheel, pine, 0, 0.31, 0, 1.78, 0.56, 1.08, 0.15)
  box(wheel, teal, 0, 0.74, 0, 1.64, 0.88, 0.99, 0.13)
  const badge = group(wheel, 0, 0.44, 0.575)
  badge.scale.setScalar(0.75)
  tag(badge, '0520')
  const handle = group(wheel, 0, 1.24, 0.41)
  cyl(wheel, cherry, 0, 1.24, 0.02, 0.66, 0.6).rotation.x = PI / 2
  ring(handle, thread, 0, 0, 0.02, 0.56, 0.062)
  for (let k = 0; k < 6; k++) {
    const a = (TAU * k) / 6
    box(handle, mustard, sin(a) * 0.284, cos(a) * 0.284, 0.02, 0.072, 0.5, 0.065, 0.02).rotation.z = -a
  }
  cyl(handle, gold, 0, 0, 0.13, 0.144, 0.32).rotation.x = PI / 2
  box(handle, cream, 0.42, 0, 0.32, 0.98, 0.127, 0.14, 0.043)
  cyl(handle, red, 0.86, 0, 0.52, 0.133, 0.48).rotation.x = PI / 2
  spool(night, -6.46, 0.08, 2.47, 0.92, red)
  mail(night, -4.96, 0.52, 2.56, 1.2).rotation.x = -0.41
  const clip = clipDetail(night, book.jobs[6])
  clip.position.set(-5.27, 1.49, 2.49)
  clip.rotation.z = -0.55
  const strap = group(night)
  line(
    strap,
    cream,
    [
      [-5.4, 1.59, 2.44],
      [-4.4, 0.23, 1.56],
      [-2.28, 0.2, 1.13],
      [-1.71, 1.93, -0.75],
      [-1.31, 1.38, -1.45],
      [0.89, 1.34, -1.45],
    ],
    0.049,
  )
  const pair = group(night)
  const mirrors = [mirror(pair, -4.74, 1.21, 1.68), mirror(pair, 4.92, climb + 1.11, -1.77)]
  const main = chrysanthemum(night)
  main.g.position.set(0, 4.17, -3.86)
  main.g.rotation.x = -0.21
  const reflection = chrysanthemum(pair)
  reflection.g.position.set(-4.74, 1.21, 1.89)
  reflection.g.scale.setScalar(0.34)
  const beams = [0, 1, 2].map((i) => {
    const x = 4.92,
      y = climb + 1.11,
      z = -1.77
    const pts = [
      i === 0 ? [-4.74, 1.23, 1.92] : i === 1 ? [-2.23, 1.39, -0.44] : [5.66, 0.22, 3.15],
      [x, y, z],
      [0, 4.17, -3.86],
    ]
    const mat = new T.MeshBasicMaterial({ color: 0xffdc75, transparent: true, opacity: 0.58 })
    return line(pair, mat, pts, 0.034)
  })
  const glowLight = light(night, 0, 4, -3.05, 0xff9346, 1, 9)
  return (l) => {
    const first = l.stage === 'first',
      last = l.stage === 'last'
    wheel.visible = l.method !== 'mirror'
    clip.visible = strap.visible = l.method === 'string'
    pair.visible = l.method === 'mirror'
    handle.rotation.z = -l.wind * 2.09 - (first || last ? l.age * 3 : 0) - l.players[0].action * 2.1
    main.g.visible = first || last
    glowLight.intensity = main.g.visible ? 6.7 + 0.83 * sin(l.age * 5) : 0.4
    if (main.g.visible) main.animate(l.age, first)
    mirrors.forEach((m, i) => (m.rotation.y = (l.mirror[i] - (i ? 0 : 1)) * 0.58 - 0.19))
    beams.forEach((b, k) => (b.visible = k === l.mirror[1]))
    reflection.g.visible = last
    if (last) reflection.animate(l.age, false)
  }
}
