import { PI, TAU, sin, cos } from '../craft.js'
import { paving, asphalt, chinaSign, patina } from './surfaces.js'
import { streetLamp, poles, bicycle, omnibus, busStop } from './traffic.js'
import { plant, planeTree, blooms } from './flora.js'
import { iron, brass, lit } from './details.js'

function promenade(root) {
  const a = root.part('Quay_stones')
  const r = a.world.rand,
    curb = 0xc9bda2
  const half = 11.842,
    front = 5.74,
    radius = 1.379
  const u = half - radius,
    v = front - radius
  a.box(0x666263, 0, -0.672, 0.71 - radius * 0.5, half * 2, 1.304, 10.06 - radius)
  a.box(0x666263, 0, -0.672, front - radius * 0.5, u * 2, 1.304, radius)
  for (const d of [-1, 1]) a.cyl(0x666263, d * u, -0.675, v, radius, 1.304, radius, 40)
  for (const d of [-1, 1]) a.box(0x666263, d * (half + 3.16) * 0.5, -0.672, -6.811, half - 3.16, 1.304, 4.982)
  // Footpaths are continuous across all playable areas, including the two
  // narrow approaches to the landing. Kerb stones are laid individually.
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 3; i++) {
      a.patch(paving(), 28, 32, (s, t) => {
        let z = front - (j + t) * 5.03
        let x = ((i + s - 1.5) * 2 * half) / 3
        // Round both coordinates so the last row retains its area and normals.
        if (Math.abs(x) > u && z > v) {
          const dx = Math.abs(x) - u,
            dz = z - v
          x = Math.sign(x) * (u + dx * Math.sqrt(1 - 0.5 * (dz / radius) ** 2))
          z = v + dz * Math.sqrt(1 - 0.5 * (dx / radius) ** 2)
        }
        return [x, -0.012, z]
      })
    }
  for (const d of [-1, 1])
    a.rect(paving(), d * (half + 3.16) * 0.5, -0.012, -6.811, half - 3.16, 4.982, -PI / 2, 0, 0, 28, 24)
  for (let j = 0; j < 30; j++)
    a.box(curb, ((j - 14.5) * 2 * u) / 30, -0.071, front, (2 * u) / 30 - 0.01, 0.148, 0.221)
  for (const d of [-1, 1]) {
    for (let j = 0; j < 19; j++) a.box(curb, d * half, -0.083, v - (j + 0.5) * 0.72, 0.199, 0.153, 0.712)
    for (let j = 0; j < 6; j++) {
      const t = ((j + 0.5) * PI) / 12
      a.box(curb, d * (u + radius * sin(t)), -0.071, v + radius * cos(t), 0.358, 0.148, 0.23, 0, d * t)
    }
    // Cast iron storm grates and a narrow brass threshold.
    for (const x of [3.872, 9.675]) {
      a.box(0x282e34, d * x, 0.001, 5.31, 1.151, 0.013, 0.431)
      for (let j = -6; j <= 6; j++) a.box(0x777579, d * x + j * 0.083, 0.009, 5.31, 0.041, 0.009, 0.409)
    }
    for (const z of [-0.816, 3.661]) {
      a.cyl(0x555251, 8.716 * d, -0.006, z, 0.414, 0.014, 0.414, 18)
      a.ring(0x83786a, 8.716 * d, 0.002, z, 0.342, 0.009, PI / 2)
      for (let k = -2; k <= 2; k++)
        a.box(0x867a65, 8.716 * d + k * 0.078, 0.001, z, 0.026, 0.017, 0.444, -0.003, 0.257)
    }
  }
  // The road curves around both ends of the block. Sidewalk has a low raised
  // apron with a weathered white line and the remains of a zebra crossing.
  const road = root.part('Coast_road')
  road.box(0x393334, 0, -0.688, 5.629, 54, 1.017, 19.898)
  for (let j = 0; j < 4; j++)
    road.rect(asphalt(), (j - 1.5) * 13.5, -0.174, 5.629, 13.5, 19.898, -PI / 2, 0, 0, 32, 46)
  for (let i = -6; i <= 6; i++) road.box(0xe3d4b8, i * 2.64, -0.172, 9.151, 1.462, 0.013, 0.114)
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.865
    road.box(0xf2e2bd, x, -0.166, 7.661, 0.458, 0.01, 2.811, 0.001, 0.015)
    for (let k = 0; k < 8; k++)
      road.box(
        0x625c56,
        x + r() * 0.39 - 0.204,
        -0.156,
        6.282 + r() * 2.692,
        0.054 * r(),
        0.01,
        0.124 * r(),
        0,
        r() * 0.49,
      )
  }
  for (const d of [-1, 1]) {
    road.box(0xf2d5a7, d * (3.2 + u) * 0.5, -0.161, 6.108, u - 3.2, 0.011, 0.081)
    road.box(0xf2d5a7, d * (half + 0.368), -0.161, 0.136, 0.084, 0.011, 8.449)
    const r = radius + 0.368
    for (let j = 0; j < 12; j++) {
      const t = ((j + 0.5) * PI) / 24
      road.box(0xf2d5a7, d * (u + r * sin(t)), -0.161, v + r * cos(t), 0.239, 0.012, 0.081, 0, d * t)
    }
    for (let i = -1; i <= 2; i++) road.box(0xffddad, d * 14.92, -0.161, i * 2.83, 0.082, 0.017, 1.548)
    const rail = d * 18.928
    for (let j = 0; j <= 11; j++) {
      const x = rail + d * (j - 5.5) * 1.217
      road.cyl(0x525f60, x, 0.357, -4.171, 0.042, 1.066, 0.063, 7)
      if (j % 3 === 0) road.oval(lit, x, 0.933, -4.171, 0.079)
    }
    for (const y of [0.318, 0.833]) road.box(0x445862, rail, y, -4.171, 13.45, 0.062, 0.061)
  }
  // Graded contact and scattered plane-tree leaves in the lamplight.
  for (let i = 0; i < 112; i++) {
    const x = r() * 23 - 11.5,
      z = r() * 7.51 - 1.781
    if (Math.abs(x) < 7.5 && r() < 0.56) continue
    a.blade(
      [0xd4a253, 0x946b3b, 0x77934e, 0xd58042][i % 4],
      x,
      0.007,
      z,
      0.051 + r() * 0.074,
      0.113 + r() * 0.094,
      1.143,
      r() * TAU,
    )
  }
}
function landing(root) {
  const a = root.part('Ferry_landing')
  // The local deck meets the stone walk at the same height.
  const wood = patina('wood', 0x99613b)
  const z0 = -4.49
  for (let k = 0; k < 14; k++) {
    const z = z0 - k * 0.328
    a.box(wood, 0, -0.064, z, 2.844, 0.124, 0.316)
    for (const d of [-1, 1]) a.cyl(iron, d * 1.149, 0, z, 0.019, 0.012, 0.019, 6)
  }
  for (const d of [-1, 1]) {
    a.box(0x443a32, 1.069 * d, -0.211, -6.628, 0.237, 0.214, 4.734)
    for (let j = 0; j < 4; j++) {
      const z = z0 - j * 1.384
      a.cyl(0x584335, 1.373 * d, -0.067, z, 0.101, 1.977, 0.147, 10)
      a.cyl(0xb89764, 1.373 * d, 0.913, z, 0.122, 0.066, 0.126, 10)
      for (let k = 0; k < 3; k++)
        a.ring(0xc0935d, 1.373 * d, 0.61 + k * 0.048, z, 0.104, 0.022, PI / 2, 0, 0, 12)
      if (j < 3)
        a.wire(
          0xb17d48,
          [
            [1.37 * d, 0.691, z],
            [1.367 * d, 0.421, z - 0.693],
            [1.371 * d, 0.694, z - 1.381],
          ],
          0.031,
        )
    }
    const pole = 1.438 * d
    for (let j = 0; j < 4; j++) {
      const x = pole + d * j * 0.648
      a.cyl(0x454f49, x, 0.445, -4.076, 0.041, 0.883, 0.051, 8)
      a.oval(0xb3925c, x, 0.916, -4.076, 0.062)
      if (j < 3)
        a.wire(
          0x454f49,
          [
            [x, 0.855, -4.076],
            [x + d * 0.327, 0.489, -4.075],
            [x + d * 0.65, 0.853, -4.076],
          ],
          0.022,
        )
    }
    a.box(0x505a50, d * 2.418, 0.838, -4.076, 1.962, 0.049, 0.072)
    if (d === 1) {
      a.ring(0xd44d2d, 2.615, 0.628, -3.961, 0.344, 0.095)
      for (let i = 0; i < 4; i++)
        a.box(
          0xffddaa,
          2.615 + cos((PI / 2) * i) * 0.341,
          0.628 + sin((PI / 2) * i) * 0.341,
          -3.963,
          0.189,
          0.113,
          0.195,
          0,
          0,
          (i * PI) / 2,
        )
    }
  }
  const b = a.part('Landing_bell', -0.047, 0, -6.207)
  for (const d of [-1, 1]) {
    b.box(wood, d * 0.695, 1.309, 0, 0.154, 2.618, 0.184)
    b.box(0x553524, d * 0.695, 0.173, 0, 0.267, 0.336, 0.265)
    b.rod(iron, [d * 0.694, 2.071, 0], [d * 0.356, 2.439, 0], 0.043)
  }
  b.box(wood, 0, 2.492, 0.041, 1.911, 0.219, 0.357)
  b.box(0x51433a, 0, 2.723, 0, 1.968, 0.095, 0.87, 0.18)
  b.box(0x394b4c, 0, 2.779, -0.145, 2.044, 0.052, 0.893, 0.18)
  b.box(0x58311f, 0, 2.422, 0.326, 1.256, 0.358, 0.256)
  b.rect(chinaSign('渡口', 3.18, '#f9df92', '#464231'), 0, 2.419, 0.469, 1.181, 0.301)
  const bell = b.part('Bronze_bell', 0, 2.284, 0)
  bell.ring(brass, 0, -0.069, 0, 0.084, 0.026)
  bell.lathe(
    0xe6aa46,
    0,
    -0.171,
    0,
    [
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
    ],
    18,
  )
  for (const [y, r] of [
    [-0.306, 0.202],
    [-0.567, 0.243],
    [-0.707, 0.336],
  ])
    bell.ring(0x995327, 0, y, 0, r, 0.014, PI / 2)
  bell.rod(iron, [0, -0.423, 0], [0, -0.835, 0], 0.027)
  bell.oval(brass, 0, -0.808, 0, 0.081)
  bell.cyl(0xc44626, 0, -1.016, 0, 0.018, 0.283, 0.078, 8)
  bell.motion((s, t) => {
    const age = s.t - s.pierBellAt
    bell.roll.z =
      s.pierBellAt > 0 && age < 3 ? sin(age * 9) * 0.565 * Math.exp(-age * 1.34) : 0.031 * sin(t * 1.167)
  })
  b.light(0, 2.22, 0.702, 3.543, 2.584, 0xffbf56)
  b.halo(0, 2.162, 0.146, 2.019, 0xffbf4d, 0.413)
}

function corner(root, d) {
  const a = root.part('Corner_garden', d * 10.981, 0, 1.898)
  const wood = patina('wood', 0x824233)
  a.box(0x4b3f39, 0, 0.264, 0, 1.331, 0.505, 5.857)
  for (const i of [-1, 1])
    for (let k = 0; k < 4; k++) a.box(wood, i * 0.652, 0.084 + k * 0.134, 0, 0.066, 0.114, 5.893)
  for (const u of [-1, 1]) a.box(0x684d3a, 0, 0.252, u * 2.93, 1.367, 0.541, 0.057)
  for (let i = 0; i < 11; i++) {
    if (i === 5 || i === 6) continue
    for (const u of [-1, 1])
      plant(
        a,
        u * 0.295,
        0.509,
        (i - 5) * 0.513,
        0.775 + 0.346 * a.world.rand(),
        i % 3 ? blooms[i % 7] : 0,
        i % 3 ? 0 : 1,
      )
  }
  planeTree(a, 0.19 * d, 0.342, 1.382, -d)
  a.shade(0, 0.012, 0, 1.651, 0.481, 5.145, 0.853)
}
export function street(root) {
  const p = root.part('Riverfront')
  promenade(p)
  landing(p)
  poles(p)
  for (const d of [-1, 1]) corner(p, d)
  streetLamp(p, 3.51, -2.693, 3.302, PI, 1.142)
  streetLamp(p, -2.302, -3.921, 3.194, -0.051, 0.934)
  streetLamp(p, -10.433, -1.827, 3.09, -0.61, 1.04)
  streetLamp(p, 10.36, -1.411, 3.214, PI + 0.55)
  streetLamp(p, 9.681, 5.389, 3.471, PI + 0.381, 1.08)
  streetLamp(p, -9.68, 5.389, 3.289, -0.342)
  bicycle(p, 3.469, -3.099, -0.82, 0.991)
  busStop(p, -10.318, 5.391)
  const bus = omnibus(p, -12.995, 7.824, -0.02)
  omnibus(p, 15.29, -0.046, 1.647)
  return bus
}
