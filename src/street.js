import { byKey } from './story.js'
import {
  T,
  group,
  mesh,
  ball,
  cyl,
  box,
  ring,
  line,
  shadow,
  glow,
  panel,
  map,
  canvas,
  wood,
  felt,
  material,
  gold,
  darkgold,
  light,
  batch,
  random,
  sin,
  cos,
  PI,
} from './craft.js'
import { riverNight } from './paper.js'
import { lantern, vase } from './workshop.js'
const ink = wood(0x4b2524),
  rim = wood(0x8b4329),
  red = 0xb62c31,
  cream = 0xffe2aa,
  jade = 0x32716e
function envelope(g, size) {
  const e = group(g)
  e.scale.setScalar(size)
  box(e, cream, 0, 0, 0, 0.62, 0.43, 0.084, 0.022)
  line(
    e,
    red,
    [
      [-0.29, 0.19, 0.05],
      [0, -0.04, 0.05],
      [0.29, 0.19, 0.05],
    ],
    0.013,
  )
  ball(e, red, 0, -0.04, 0.051, 0.063, 0.066, 0.024, 10)
  return e
}
export function benches(root, scene) {
  const g = group(root),
    l = group(root)
  for (const x of [byKey.wax.x, 0, byKey.paper.x]) {
    const a = group(g, x, 0, x === 0 ? 4.84 : 0.04),
      width = x ? 1.15 : 2.1
    shadow(a, 0, 0.016, 0, width * 1.66, 1.64)
    box(a, ink, 0, 0.32, 0, width, 0.61, 0.82, 0.055)
    box(a, rim, 0, 0.65, 0, width + 0.13, 0.12, 0.94, 0.055)
    box(a, gold, 0, 0.55, 0, width + 0.02, 0.025, 0.855)
    box(a, ink, 0, 0.15, 0, width + 0.06, 0.119, 0.89)
    for (const side of [-1, 1]) {
      box(a, darkgold, side * (width * 0.5 - 0.072), 0.349, 0.404, 0.066, 0.38, 0.031)
      ball(a, gold, side * 0.17, 0.36, 0.419, 0.039)
    }
    if (x < 0) {
      cyl(a, red, 0, 0.81, 0, 0.346, 0.22, 0.406)
      ring(a, darkgold, 0, 0.88, 0, 0.39, 0.035, true)
      ball(a, darkgold, 0, 1, 0, 0.388, 0.231, 0.388)
      cyl(a, 0xc33130, 0, 1.128, 0, 0.32, 0.028)
      ring(a, gold, 0, 1.14, 0, 0.334, 0.037, true)
      for (const side of [-1, 1]) ring(a, gold, side * 0.4, 1.028, 0, 0.107, 0.029)
      line(
        a,
        ink,
        [
          [0.03, 1.08, 0.04],
          [0.28, 1.53, -0.18],
        ],
        0.044,
      )
    } else if (x > 0) {
      for (let i = 0; i < 5; i++)
        box(
          a,
          i % 2 ? 0xffdaa0 : 0xfff3d8,
          -0.12,
          0.76 + i * 0.066,
          0.054,
          0.716,
          0.065,
          0.584,
          0.012,
        ).rotation.y = i * 0.092
      box(a, red, -0.12, 1.06, 0.051, 0.148, 0.011, 0.6)
      cyl(a, jade, 0.4, 0.864, -0.175, 0.098, 0.31, 0.145)
      for (const u of [-1, 1])
        line(
          a,
          ink,
          [
            [0.4, 0.85, -0.175],
            [0.45 + u * 0.102, 1.414, -0.176],
          ],
          0.019,
        )
    } else {
      box(a, jade, 0, 0.716, 0, 1.77, 0.031, 0.678, 0.019)
      for (const u of [-1, 1]) box(a, gold, u * 0.816, 0.744, 0, 0.018, 0.014, 0.66)
      cyl(a, red, 0.59, 0.76, 0.015, 0.154, 0.06)
      cyl(a, darkgold, 0.59, 0.875, 0.014, 0.097, 0.2, 0.123)
      ball(a, red, 0.59, 1, 0.012, 0.127, 0.122, 0.127)
    }
  }
  batch(g)
  const bubbles = Array.from({ length: 6 }, () => ball(l, 0xffca73, 0, 0, 0, 0.046, 0.05, 0.05, 8))
  const fire = glow(l, byKey.wax.x, 1.25, 0.15, 1.91, 0xff6930, 0.68)
  const note = envelope(l, 1.22)
  note.position.set(-0.16, 0.783, 4.83)
  note.rotation.x = -1.395
  const seal = cyl(l, red, 0.262, 0.788, 4.83, 0.121, 0.045)
  const objects = Array.from({ length: 4 }, (_, i) => {
    const a = group(scene)
    if (i === 1) {
      cyl(a, darkgold, 0, 0, 0, 0.2, 0.268, 0.147)
      cyl(a, red, 0, 0.132, 0, 0.19, 0.03)
      ring(a, gold, 0, 0.13, 0, 0.2, 0.023, true)
      ring(a, gold, 0.223, 0.04, 0, 0.084, 0.014)
    } else if (i === 3) {
      box(a, jade, 0, 0, 0, 0.47, 0.442, 0.465, 0.034)
      box(a, cream, 0, 0, 0, 0.496, 0.079, 0.476)
      box(a, red, 0, 0, 0, 0.078, 0.448, 0.49)
      for (const u of [-1, 1]) ring(a, red, 0.066 * u, 0.27, 0, 0.077, 0.019)
    } else envelope(a, i === 0 ? 0.82 : 1.07)
    return batch(a)
  })
  return {
    objects,
    update(s) {
      fire.visible = !!s.heating
      fire.material.opacity = 0.48 + 0.23 * sin(s.t * 10)
      for (const [i, b] of bubbles.entries()) {
        const q = (s.t * 1.24 + i * 0.178) % 1
        b.visible = s.heating >= 3
        b.position.set(byKey.wax.x + 0.22 * cos(i * 7 + q), 1.12 + q * 0.598, 0.15 * sin(i + q))
        b.scale.setScalar(0.076 * (1 - q))
      }
      note.visible = s.paper && !s.sealed
      seal.visible = s.wax && !s.sealed
    },
  }
}
function sign(g, x, y, z, title, w = 2.1) {
  const c = canvas(540, 128)
  c.fillStyle = '#ffe6ab'
  c.font = 'bold 82px "Songti SC", serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(title, 270, 68)
  box(g, ink, x, y, z, w, 0.55, 0.102, 0.036)
  for (const u of [-1, 1]) box(g, gold, x, y + u * 0.243, z + 0.063, w - 0.09, 0.022, 0.011)
  panel(g, map(c), x, y, z + 0.069, w, 0.51)
}
function shop(g, side) {
  const b = group(g, side * 5.944, 0, -3.52)
  b.rotation.y = -side * 0.13
  const tint = side < 0 ? 0x236562 : 0x883537
  box(b, ink, 0, 1.527, -0.57, 4.13, 3.17, 2.66)
  box(
    b,
    material(0xffaf56, 'glow', { emissive: 0xffa32c, emissiveIntensity: 0.99 }),
    0,
    1.596,
    0.8,
    3.811,
    2.244,
    0.11,
  )
  for (let i = -6; i <= 6; i++)
    box(b, i % 3 ? rim : ink, i * 0.307, 1.558, 0.89, i % 3 ? 0.038 : 0.115, 2.34, 0.099)
  for (let i = 0; i < 4; i++) box(b, rim, 0, 0.58 + i * 0.619, 0.92, 3.917, 0.06, 0.066)
  for (const i of [-1, 1]) box(b, rim, i * 1.973, 1.42, 0.9, 0.2, 3, 0.254)
  box(b, ink, 0, 0.386, 1.01, 3.97, 0.764, 0.568)
  box(b, rim, 0, 0.78, 1.04, 4.05, 0.109, 0.684)
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.499
    box(b, tint, x, 2.243, 1.244, 0.482, 0.606, 0.043)
    ball(b, tint, x, 1.934, 1.244, 0.239, 0.123, 0.032)
    ring(b, cream, x, 2.136, 1.268, 0.116, 0.014)
  }
  for (let i = -10; i <= 10; i++) {
    const a = group(b, i * 0.211, 2.827, 0.69)
    a.rotation.x = 0.347
    box(a, 0x273342, 0, 0, 0, 0.223, 0.104, 2.21)
    cyl(a, 0x3b4657, 0.084, 0.057, 0, 0.063, 2.251, 0.063, 9).rotation.x = PI / 2
  }
  box(b, rim, 0, 2.434, 1.634, 4.543, 0.151, 0.141)
  sign(b, 0, 2.664, 1.717, side < 0 ? '花 信 铺' : '拾光照相馆', side < 0 ? 2.06 : 2.48)
  for (const i of [-1, 1]) lantern(b, i * 1.67, 1.825, 1.621, 0.72)
  if (side < 0) for (let i = -2; i <= 2; i++) vase(b, i * 0.584, 0.848, 1.18, 0.66 + 0.12 * cos(i * 3))
  else {
    for (let i = -1; i <= 1; i++) {
      const a = group(b, i * 0.801, 1.167, 1.155)
      box(a, 0x322b28, 0, 0, 0, 0.61, 0.425, 0.264, 0.04)
      box(a, cream, 0, 0.173, 0.014, 0.62, 0.081, 0.269)
      cyl(a, darkgold, 0, -0.02, 0.211, 0.154, 0.231).rotation.x = PI / 2
      ball(a, 0x233342, 0, -0.02, 0.332, 0.11, 0.11, 0.021)
    }
  }
}
const coat = [0x29476a, 0xf0cf98, 0x639b73, 0x8b6894, 0x336299, 0xdb8939]
function villager(root, i) {
  const g = group(root),
    body = group(g),
    head = group(body, 0, 1.11, 0),
    skin = felt(i === 4 ? 0xd99466 : 0xffcd9c),
    hair = felt([0x25202a, 0x583224, 0x653522, 0x443841, 0x201f28, 0x241d26][i])
  shadow(g, 0, 0.016, 0, 1.34, 0.82, 0.63)
  const legs = [-1, 1].map((u) => {
    const a = group(g, u * 0.12, 0.327, 0)
    cyl(a, 0x514253, 0, -0.121, 0, 0.074, 0.239)
    ball(a, ink, 0, -0.239, 0.035, 0.101, 0.093, 0.143)
    return a
  })
  cyl(body, felt(coat[i]), 0, 0.549, 0, 0.177, 0.522, 0.302, 18)
  ring(body, i === 1 || i === 5 ? red : cream, 0, 0.775, 0, 0.211, 0.047, true)
  for (const u of [-1, 1]) {
    ball(body, coat[i], u * 0.24, 0.594, 0.054, 0.096, 0.196, 0.114).rotation.x = -0.47
    ball(body, skin, u * 0.239, 0.475, 0.172, 0.082)
    ball(head, skin, u * 0.373, -0.054, 0, 0.069, 0.089, 0.084)
  }
  ball(head, skin, 0, 0, 0, 0.399, 0.383, 0.362)
  ball(head, hair, 0, 0.156, -0.061, 0.447, 0.37, 0.398)
  for (let j = -3; j <= 3; j++) {
    const x = j * 0.108
    ball(
      head,
      hair,
      x,
      0.257 - 0.06 * Math.abs(j),
      0.254 - 0.016 * j * j,
      0.119,
      0.159 + 0.031 * cos(i + j * 4),
      0.111,
      15,
    ).rotation.z = -0.33
  }
  for (const u of [-1, 1]) {
    ball(head, 0x2b1416, 0.158 * u, -0.035, 0.328, 0.034, 0.065, 0.025)
    ball(head, 0xfff2d6, 0.158 * u + 0.009, -0.014, 0.353, 0.009)
    ball(head, 0xec8a75, 0.222 * u, -0.106, 0.289, 0.061, 0.029, 0.015)
    if (i === 3 || i === 5) ring(head, i === 5 ? ink : gold, 0.158 * u, -0.031, 0.357, 0.117, 0.015)
    if (i === 2 || i === 5) ball(head, hair, u * 0.369, -0.019, -0.046, 0.11, i === 2 ? 0.332 : 0.48, 0.249)
  }
  line(
    head,
    0x9f513b,
    [
      [-0.054, -0.154, 0.332],
      [0, -0.171, 0.334],
      [0.054, -0.154, 0.332],
    ],
    0.009,
  )
  if (i === 1 || i === 3) {
    ball(head, hair, 0, 0.334, -0.361, 0.224, 0.217, 0.227)
    if (i === 1) {
      ball(head, hair, 0, 0.018, -0.47, 0.168, 0.389, 0.153)
      ring(head, red, 0, 0.351, -0.35, 0.201, 0.047, true)
    }
  }
  if (i === 4) {
    ball(head, 0x183954, 0, 0.473, 0, 0.483, 0.195, 0.44)
    ball(head, 0x192136, 0, 0.373, 0.284, 0.383, 0.051, 0.31)
    ball(head, gold, 0, 0.498, 0.423, 0.057)
  }
  if (i === 0) {
    box(body, ink, 0, 0.551, 0.271, 0.352, 0.251, 0.163, 0.015)
    cyl(body, 0xb79a70, 0, 0.546, 0.38, 0.101, 0.087).rotation.x = PI / 2
    ball(body, 0x152133, 0, 0.546, 0.427, 0.073, 0.073, 0.012)
  }
  if (i === 1 || i === 4)
    box(body, i === 1 ? cream : 0xe6aa57, 0.056, 0.553, 0.269, 0.301, 0.352, 0.066, 0.014).rotation.z = -0.211
  if (i === 2) {
    for (let j = 0; j < 6; j++)
      ball(head, cream, 0.317 + 0.069 * cos(j), 0.139 + 0.069 * sin(j), 0.289, 0.058, 0.058, 0.032, 10)
    ball(head, gold, 0.317, 0.139, 0.32, 0.048)
  }
  if (i === 5) cyl(body, cream, 0, 0.54, 0.269, 0.093, 0.203, 0.076)
  batch(body)
  return (n, t) => {
    g.position.set(n.x, 0, n.z)
    g.rotation.y = n.angle
    body.position.y = 0.019 * sin(2 * t + i) + 0.035 * n.walk * Math.abs(sin(7 * t))
    legs.forEach((a, j) => (a.rotation.x = (j ? -1 : 1) * n.walk * 0.51 * sin(t * 7)))
  }
}
export function makeStreet(scene) {
  const root = group(scene),
    g = group(root),
    rand = random(291)
  const bg = group(root, 0, 0.65, -5.19)
  panel(bg, map(riverNight(false)), 0, 0, 0, 12.08, 6.03, { transparent: false, depthWrite: true })
  box(g, 0x353243, 0, -0.175, 1.847, 17, 0.295, 10.5)
  const stones = [0x8a8391, 0x898194, 0x77748a, 0x9b8895, 0x86839a].map((v) =>
    material(v, 'wet', { roughness: 0.39 }),
  )
  for (let j = 0; j < 15; j++)
    for (let i = -9; i <= 9; i++)
      box(
        g,
        stones[Math.floor(rand() * 5)],
        i * 0.941 + (j % 2) * 0.47,
        -0.068,
        -2.966 + j * 0.654,
        0.928,
        0.128,
        0.644,
        0.021,
      )
  for (const x of [-3.2, 3.2]) {
    for (let j = 0; j < 15; j++) box(g, 0xc8ae93, x, 0.002, -2.94 + j * 0.654, 0.125, 0.014, 0.637)
  }
  for (const side of [-1, 1]) {
    shop(g, side)
    for (let i = 0; i < 6; i++) {
      const x = side * (1.12 + i * 0.54)
      box(g, ink, x, 0.486, -2.575, 0.131, 1, 0.155)
      box(g, rim, x, 0.974, -2.575, 0.199, 0.106, 0.199)
    }
    for (const y of [0.4, 0.87]) box(g, rim, side * 2.522, y, -2.575, 2.8, 0.089, 0.093)
    lantern(g, side * 1.19, 1.231, -2.83, 0.68)
    cyl(g, ink, side * 1.196, 0.995, -3.06, 0.064, 2.056)
    for (const z of [-0.882, 3.61]) {
      const a = group(g, side * 7.34, 0, z)
      cyl(a, ink, 0, 1.34, 0, 0.093, 2.76, 0.182)
      for (let i = 0; i < 26; i++) {
        const u = rand() * 6.28,
          r = rand() * 0.958
        ball(
          a,
          felt([0xaa3d32, 0xea672b, 0xca3e29, 0xea9547][i % 4]),
          r * sin(u),
          2.86 + 0.74 * rand() - 0.41 * r,
          r * cos(u),
          0.252 + rand() * 0.334,
          0.332,
          0.437,
          10,
        )
      }
      lantern(a, -side * 0.428, 2.021, 0.145, 0.941)
      cyl(a, rim, 0, 0.244, 0, 0.51, 0.451, 0.441, 14)
    }
    for (const z of [1.2, 5.86]) {
      light(root, 6.25 * side, 2.9, z, 0xff922e, 5.8, 4.78)
      glow(g, 6.952 * side, 1.195, z, 3.53, 0xff821b, 0.25)
    }
    light(root, side * 4.4, 2.33, -1.74, 0xffac4b, 6.75, 4.7)
    for (let i = 0; i < 24; i++)
      box(g, wood(0x81442d), side * (7.231 - i * 0.242), 0.243, 5.991, 0.27, 0.41, 0.331, 0.029)
  }
  light(root, 0, 3.61, 1.43, 0xffdf9b, 4.7, 5.5)
  box(g, rim, 0, 0.075, 5.846, 3.11, 0.196, 1.26)
  for (let i = -4; i <= 4; i++) box(g, ink, i * 0.333, 0.182, 5.776, 0.016, 0.02, 1.06)
  for (let i = 0; i < 110; i++) {
    const x = rand() * 15 - 7.5,
      z = rand() * 8.469 - 2.67
    ball(g, i % 3 ? 0xd26735 : 0xf5b559, x, 0.016, z, 0.056, 0.008, 0.099, 6).rotation.y = rand() * 6.28
  }
  batch(g)
  const models = Array.from({ length: 6 }, (_, i) => villager(root, i))
  const rain = new T.BufferGeometry(),
    verts = new Float32Array(6 * 290)
  rain.setAttribute('position', new T.BufferAttribute(verts, 3))
  const drops = new T.LineSegments(
    rain,
    new T.LineBasicMaterial({ color: 0xc8e2ff, transparent: true, opacity: 0.25, depthWrite: false }),
  )
  drops.frustumCulled = false
  root.add(drops)
  const boat = group(root, 0, 0.17, -4.62)
  const lit = new T.MeshBasicMaterial({ color: 0xffe19a })
  box(boat, 0x17273d, 0, 0, 0, 2.29, 0.245, 0.538, 0.101)
  box(boat, red, 0, -0.079, 0, 2.259, 0.071, 0.547, 0.031)
  for (let j = 0; j < 2; j++) {
    box(boat, 0xf4d4ad, 0, 0.211 + j * 0.244, 0, 1.972 - j * 0.32, 0.251, 0.462)
    box(boat, 0x26445a, 0, 0.351 + j * 0.244, 0, 2.132 - j * 0.37, 0.043, 0.55)
    for (let i = -5 + j; i <= 5 - j; i++)
      box(boat, lit, i * 0.168, 0.214 + j * 0.244, 0.235, 0.104, 0.138, 0.018)
  }
  cyl(boat, 0x213845, -0.27, 0.708, 0, 0.051, 0.285)
  cyl(boat, red, -0.27, 0.85, 0, 0.056, 0.071)
  box(boat, cream, 0.27, 0.667, 0, 0.443, 0.15, 0.323)
  glow(boat, 0, 0.356, 0.36, 2.732, 0xffac44, 0.24)
  batch(boat)
  const rainprops = [0, 1, 2].map((_, i) => {
    const a = group(root)
    cyl(a, ink, 0, -0.6, 0, 0.02, 1.14)
    cyl(a, [0xe9a02b, 0x379285, 0xbe4739][i], 0, 0.04, 0, 0.069, 0.25, 0.801, 14)
    for (let j = 0; j < 14; j++) {
      const u = (j * PI) / 7
      line(
        a,
        cream,
        [
          [0, 0.19, 0],
          [0.805 * cos(u), -0.079, 0.805 * sin(u)],
        ],
        0.008,
      )
    }
    ball(a, gold, 0, 0.193, 0, 0.052)
    a.rotation.x = -0.29
    return batch(a)
  })
  const petals = Array.from({ length: 34 }, (_, i) =>
    ball(root, i % 2 ? 0xffb3a6 : 0xffedc5, 0, 0, 0, 0.044, 0.016, 0.084, 7),
  )
  const extraLight = light(root, 0, 3.2, -1, 0xffaa43, 0, 8)
  const rainbow = group(root, 0, 0.415, -4.84)
  for (let i = 0; i < 6; i++)
    ring(
      rainbow,
      new T.MeshBasicMaterial({
        color: [0xf57175, 0xff9e62, 0xffdf7b, 0x8bca9e, 0x75befe, 0xcb87d9][i],
        opacity: 0.64,
        transparent: true,
      }),
      0,
      0,
      0,
      2.612 - i * 0.071,
      0.045,
      false,
      PI,
    )
  root.visible = false
  return {
    root,
    update(s) {
      const t = s.t
      rainbow.visible = s.linked
      const blown = s.effects.includes('wind')
      extraLight.intensity = s.effects.includes('lamp') ? 10 : 0
      boat.position.set(
        0.48 * sin(0.34 * t) - (s.departed ? Math.min(9, t - s.departed) * 1.38 : 0),
        0.37 + 0.041 * sin(t * 1.41),
        -4.62,
      )
      boat.rotation.z = 0.027 * sin(t * 1.54)
      for (let i = 0; i < 3; i++) {
        const n = s.world.people[i * 2 + 1],
          a = rainprops[i]
        a.visible = s.effects.includes('rain') && n.wish === s.id
        a.position.set(n.x + (n.x < 0 ? 0.432 : -0.432), 1.849, n.z - 0.316)
      }
      petals.forEach((p, i) => {
        p.visible = blown
        if (blown) {
          p.position.set(
            ((i * 8.73 + t * 2.61) % 16) - 8,
            0.271 + (i % 6) * 0.338 + 0.264 * sin(t * 3 + i),
            ((i * 7.34) % 9) - 3.16 + 0.39 * sin(t + i),
          )
          p.rotation.set(t + i, t * 3 + i, t * 0.83 + i)
        }
      })
      models.forEach((pose, i) => pose(s.world.people[i], t))
      drops.material.opacity = s.effects.includes('rain') ? 0.47 : 0.193
      for (let i = 0; i < 290; i++) {
        const y = 7 - ((i * 4.014 + t * 5.9) % 7),
          x = ((i * 9.341) % 18) - 9 + y * 0.205,
          z = ((i * 5.317) % 12) - 6
        verts.set([x, y, z, x - 0.039, y - 0.177, z], 6 * i)
      }
      rain.attributes.position.needsUpdate = true
    },
  }
}
