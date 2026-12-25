import {
  T,
  PI,
  TAU,
  sin,
  cos,
  random,
  put,
  group,
  mesh,
  ball,
  box,
  cyl,
  ring,
  ellipse,
  line,
  gold,
  darkgold,
  felt,
  material,
  batch,
  shadow,
} from './craft.js'

const cream = felt(0xffecd0),
  stitch = 0xffdd9d,
  hair = felt(0x361f1e),
  hair2 = felt(0x472520)
const rose = felt(0xdf3842),
  berry = felt(0x9b242d),
  blue = felt(0x237d92),
  ink = felt(0x17516a)
const skin = material(0xffc9a1, 'doll', { emissive: 0x4c291d }),
  thread = felt(0xc69254),
  brown = felt(0x603429),
  black = material(0x190f11, 'bead')
const twinkle = new T.MeshBasicMaterial({ color: 0xfff6d7 })
// Fine individual fibres break the silhouettes of the wool instead of a flat velvet tint.
function fluff(p, color, x, y, z, w, h, d, n, len = 0.016) {
  const pts = [],
    colors = [],
    rand = random(Math.round(w * 98700 + n)),
    base = new T.Color(color)
  for (let i = 0; i < n; i++) {
    const a = rand() * TAU,
      v = rand() * 2 - 1,
      s = Math.sqrt(1 - v * v),
      u = s * cos(a),
      q = s * sin(a)
    const k = rand() * len + 0.003
    pts.push(
      x + u * (w - 0.004),
      y + v * (h - 0.004),
      z + q * (d - 0.004),
      x + u * (w + k) + len * (rand() - 0.5),
      y + v * (h + k) + len * (rand() - 0.5),
      z + q * (d + k) + len * (rand() - 0.5),
    )
    const l = base.clone().multiplyScalar(0.45 + rand() * 0.92)
    colors.push(l.r, l.g, l.b, l.r, l.g, l.b)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  put(
    p,
    new T.LineSegments(
      g,
      new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.51, depthWrite: false }),
    ),
  )
}
function stitches(p, x, y, z, w, d, count, col = stitch, s = 0.013, dy = 0) {
  for (let i = 0; i < count; i++) {
    const a = (TAU * i) / count
    const o = ball(
      p,
      col,
      x + sin(a) * w,
      y + dy * cos(a),
      z + cos(a) * d,
      (Math.min(w, d) * 1.85) / count,
      s,
      s,
      8,
    )
    o.rotation.y = -a
  }
}
export function blossom(p, x, y, z, s, col = cream) {
  const b = group(p, x, y, z)
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5
    ball(b, col, sin(a) * s * 0.6, cos(a) * s * 0.6, 0, s * 0.36, s * 0.52, s * 0.28, 12).rotation.z = -a
  }
  ball(b, gold, 0, 0, s * 0.19, s * 0.36)
  return b
}
function bow(p, x, y, z, s) {
  const b = group(p, x, y, z)
  b.scale.setScalar(s)
  for (const side of [-1, 1]) {
    ball(b, rose, side * 0.075, 0.01, 0, 0.088, 0.06, 0.035, 16).rotation.z = 0.29 * side
    ball(b, berry, side * 0.051, -0.076, -0.014, 0.025, 0.089, 0.018, 12).rotation.z = side * 0.52
  }
  ball(b, rose, 0, 0, 0.017, 0.042)
  return b
}
function camellia(p, x, y, z, r) {
  const b = group(p, x, y, z)
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8
    const petal = ball(
      b,
      i % 2 ? 0xffddad : cream,
      r * 0.65 * sin(a),
      r * 0.65 * cos(a),
      0,
      r * 0.38,
      r * 0.49,
      r * 0.24,
      12,
    )
    petal.rotation.set(-0.25, -0.18, -a)
  }
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5 + 0.2
    ball(
      b,
      cream,
      r * 0.33 * sin(a),
      r * 0.33 * cos(a),
      0.19 * r,
      0.256 * r,
      0.428 * r,
      0.27 * r,
      12,
    ).rotation.z = -a
  }
  ball(b, gold, 0, 0, r * 0.46, r * 0.244)
  for (let i = 0; i < 5; i++)
    ball(
      b,
      0xcc6821,
      sin((i * TAU) / 5) * r * 0.212,
      cos((i * TAU) / 5) * r * 0.212,
      r * 0.561,
      r * 0.084,
      r * 0.084,
      r * 0.084,
      8,
    )
  return b
}
// Slightly proud of the surface so the stitches read at the overhead camera angle.
function runningThread(g, pts, m = stitch, r = 0.005, n = 10) {
  const path = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v)))
  for (let j = 0; j < n; j++) {
    const start = (j + 0.14) / n,
      end = (j + 0.84) / n
    line(
      g,
      m,
      [
        path.getPoint(start).toArray(),
        path.getPoint((start + end) / 2).toArray(),
        path.getPoint(end).toArray(),
      ],
      r,
      false,
      4,
    )
  }
}
function headwear(root, r) {
  const hat = group(root, 0, 0.306, -0.048)
  hat.rotation.z = r ? 0.134 : -0.092
  hat.rotation.x = r ? -0.098 : -0.07
  const main = r ? rose : blue,
    trim = r ? berry : ink
  // Felt band, piped brim and six hand-sewn gores.
  ball(hat, trim, 0, 0.016, 0.002, 0.584, 0.148, 0.538, 44)
  ellipse(hat, main, 0, -0.006, 0.002, 0.582, 0.536, 0.017)
  stitches(hat, 0, -0.022, 0.002, 0.594, 0.552, 38, stitch, 0.008)
  const top = group(hat, r ? -0.035 : 0.02, 0.133, r ? -0.015 : -0.02)
  const w = r ? 0.635 : 0.605,
    h = r ? 0.262 : 0.282,
    d = r ? 0.57 : 0.56
  ball(top, main, 0, 0, 0, w, h, d, 48)
  fluff(top, r ? 0xff6b62 : 0x55a6b7, 0, 0, 0, w, h, d, 4800, 0.019)
  for (let i = 0; i < 6; i++) {
    const pts = [],
      phi = (TAU * (i + 0.5)) / 6
    for (let j = 0; j <= 9; j++) {
      const t = (j * 1.7) / 9
      pts.push([(w + 0.002) * sin(phi) * sin(t), (h + 0.003) * cos(t), (d + 0.002) * cos(phi) * sin(t)])
    }
    line(top, trim, pts, 0.005)
    runningThread(
      top,
      pts.map(([x, y, z]) => [x * 1.011, y * 1.016, z * 1.011]),
      r ? 0xff9890 : 0x78b5b6,
      0.004,
      12,
    )
  }
  ball(top, trim, 0, h + 0.012, 0, 0.064, 0.038, 0.064)
  if (r) {
    line(
      top,
      berry,
      [
        [0, h, 0],
        [0.006, h + 0.07, 0],
        [0.035, h + 0.101, 0],
      ],
      0.024,
    )
    const pos = group(hat, 0.411, 0.193, 0.419)
    pos.rotation.set(-0.38, 0.678, -0.19)
    for (const side of [-1, 1]) {
      const leaf = group(pos, 0.083 * side, 0.082, -0.003)
      leaf.rotation.z = -side * 0.869
      ball(leaf, side < 0 ? 0x63744a : 0x306258, 0, 0.042, 0, 0.046, 0.097, 0.022)
      line(
        leaf,
        gold,
        [
          [0, -0.012, 0.022],
          [0, 0.109, 0.013],
        ],
        0.0045,
      )
    }
    camellia(pos, 0, 0, 0.019, 0.119)
    blossom(pos, 0.122, -0.027, 0.034, 0.053, 0xfca268)
    line(
      pos,
      gold,
      [
        [0.081, -0.052, 0.022],
        [0.084, -0.112, 0.041],
        [0.079, -0.16, 0.049],
      ],
      0.008,
    )
    ball(pos, cream, 0.079, -0.164, 0.049, 0.022)
    ball(pos, berry, 0.079, -0.21, 0.049, 0.026, 0.039, 0.026)
    // The back of the beret carries the same maker's knot.
    const knot = group(hat, -0.063, 0.062, -0.556)
    knot.rotation.y = PI
    bow(knot, 0, 0, 0, 0.82)
    ball(knot, gold, 0, 0, 0.048, 0.027)
  } else {
    const visor = group(hat, 0, 0.018, 0.414)
    visor.rotation.x = 0.047
    ball(visor, ink, 0, 0, 0, 0.488, 0.055, 0.29, 40)
    for (let i = -11; i <= 11; i++) {
      const a = i * 0.114
      ball(visor, 0xe7cfa2, 0.469 * sin(a), 0.018, 0.273 * cos(a), 0.019, 0.005, 0.007, 8).rotation.y = -a
    }
    const peak = Array.from({ length: 20 }, (_, i) => {
      const a = (i / 19 - 0.5) * 2.65
      return [0.49 * sin(a), 0, 0.289 * cos(a)]
    })
    line(visor, thread, peak, 0.009)
    const emblem = group(hat, -0.274, 0.22, 0.488)
    emblem.scale.setScalar(1.24)
    emblem.rotation.set(-0.32, -0.45, 0.2)
    for (let j = 0; j < 3; j++)
      ball(
        emblem,
        cream,
        -0.106 - 0.013 * j,
        0.005 + j * 0.023,
        0,
        0.035 + j * 0.012,
        0.013,
        0.009,
        10,
      ).rotation.z = -0.31
    ball(emblem, rose, 0, -0.01, 0.021, 0.017)
    box(emblem, 0xfbd999, 0, 0, 0, 0.18, 0.118, 0.026, 0.02)
    line(
      emblem,
      berry,
      [
        [-0.082, 0.046, 0.015],
        [0, -0.013, 0.015],
        [0.082, 0.046, 0.015],
      ],
      0.009,
    )
  }
}
function face(root, r) {
  const h = group(root, 0, 1.244, 0)
  const braids = [],
    smiles = [],
    brows = []
  ball(h, hair, 0, 0.035, -0.082, 0.56, 0.498, 0.504, 40)
  ball(h, skin, 0, -0.018, 0.046, 0.503, 0.447, 0.468, 44)
  fluff(h, 0xf9c599, 0, -0.018, 0.046, 0.503, 0.447, 0.468, 790, 0.005)
  const eyes = []
  for (const s of [-1, 1]) {
    ball(h, skin, s * 0.485, -0.09, -0.008, 0.089, 0.098, 0.078)
    ball(h, 0xf59272, s * 0.516, -0.09, 0.056, 0.039, 0.048, 0.018)
    const blush = group(h, s * 0.306, -0.161, 0.389)
    blush.rotation.set(0.23, 0.635 * s, 0)
    ball(blush, felt(0xfd9482), 0, 0, 0, 0.085, 0.051, 0.015)
    for (let i = -1; i <= 1; i++)
      ball(blush, 0xffce9c, i * 0.026, 0.003, 0.015, 0.004, 0.013, 0.004, 8).rotation.z = -0.32
    const eye = group(h, s * 0.202, -0.056, 0.469)
    eye.rotation.y = s * 0.387
    ball(eye, black, 0, 0, 0, 0.055, r ? 0.074 : 0.069, 0.03)
    ball(eye, 0x76452f, 0, -0.031, 0.024, 0.039, 0.027, 0.008)
    ball(eye, black, 0, 0.005, 0.013, 0.047, 0.053, 0.023)
    ball(eye, twinkle, -0.016, 0.023, 0.034, 0.0145)
    ball(eye, twinkle, 0.02, -0.026, 0.033, 0.0063)
    if (r)
      line(
        eye,
        hair,
        [
          [s * 0.026, 0.038, 0.013],
          [s * 0.057, 0.043, 0.006],
          [s * 0.067, 0.051, 0.001],
        ],
        0.007,
      )
    const smile = group(h, s * 0.202, -0.066, 0.474)
    smile.rotation.y = eye.rotation.y
    line(
      smile,
      hair,
      [
        [-0.061, 0, 0],
        [-0.028, 0.029, 0.007],
        [0, 0.036, 0.009],
        [0.028, 0.029, 0.007],
        [0.061, 0, 0],
      ],
      0.012,
    )
    const brow = group(h, s * 0.191, 0.055, 0.478)
    brow.rotation.y = eye.rotation.y
    line(
      brow,
      hair2,
      [
        [-0.048, 0, 0.002],
        [0, 0.016, 0.003],
        [0.042, 0.002, 0.002],
      ],
      0.008,
    )
    eyes.push(eye)
    smiles.push(smile)
    brows.push(brow)
    ball(h, hair, s * 0.452, 0.012, 0.19, 0.084, 0.19, 0.083).rotation.z = s * 0.23
    for (let j = 0; j < 3; j++) {
      ball(h, hair2, s * (0.49 - j * 0.044), -0.025 - j * 0.055, -0.239, 0.087, 0.214, 0.164).rotation.x =
        0.56
    }
    if (r) {
      const braid = group(h, 0.451 * s, -0.198, -0.15)
      braids.push(braid)
      braid.rotation.z = s * 0.324
      for (let j = 0; j < 6; j++) {
        ball(
          braid,
          j % 2 ? hair2 : hair,
          (j % 2 ? 1 : -1) * 0.031,
          -0.091 * j,
          0,
          0.097 - j * 0.005,
          0.112,
          0.095 - j * 0.004,
          16,
        ).rotation.z = j % 2 ? 0.68 : -0.68
      }
      ball(braid, hair, 0, -0.609, 0, 0.066, 0.118, 0.072).rotation.z = -0.27 * s
      bow(braid, 0, -0.518, 0.056, 1)
      ball(braid, gold, 0, -0.52, 0.103, 0.026)
      const knot = group(braid, 0, -0.518, -0.058)
      knot.rotation.y = PI
      bow(knot, 0, 0, 0, 0.745)
      for (let j = 0; j < 5; j++) {
        const v = j % 2 ? 1 : -1
        line(
          braid,
          0x744335,
          [
            [-0.036 * v, -j * 0.091 + 0.031, 0.051],
            [0.018 * v, -j * 0.091, 0.095 - j * 0.004],
            [0.068 * v, -j * 0.091 - 0.061, 0.063],
          ],
          0.005,
        )
      }
      batch(braid)
    }
  }
  ball(h, 0xe79271, 0, -0.129, 0.499, 0.023, 0.014, 0.012)
  line(
    h,
    0x59281e,
    [
      [-0.056, -0.182, 0.483],
      [0, -0.202, 0.478],
      [0.056, -0.182, 0.483],
    ],
    0.0105,
  )
  // Sweep individual locks around the brow.
  for (let j = -3; j <= 3; j++) {
    const x = j * 0.125,
      z = 0.474 - 0.99 * x * x
    const lock = group(h, x, 0.189 + (j === 1 ? 0.032 : 0), z)
    lock.rotation.y = j * 0.234
    lock.rotation.x = -0.284
    lock.rotation.z = r ? (j < 1 ? -0.59 : 0.49) : j < 2 ? -0.63 : 0.28
    ball(lock, j % 2 ? hair : hair2, 0, 0, 0, 0.114, 0.187 + 0.024 * sin(j * 4), 0.061, 20)
    for (let i = -1; i <= 1; i += 2)
      line(
        lock,
        0x5f3525,
        [
          [0.037 * i, 0.12, 0.036],
          [0.05 * i, 0, 0.055],
          [0.026 * i, -0.122, 0.041],
        ],
        0.004,
      )
  }
  headwear(h, r)
  for (const part of [...eyes, ...smiles, ...brows, ...braids]) part.traverse((o) => (o.userData.live = true))
  batch(h)
  return { h, eyes, smiles, brows, braids }
}
export function employee(parent, id) {
  const root = group(parent),
    body = group(root)
  const r = id === 0,
    coat = r ? rose : blue,
    trim = r ? berry : ink
  const ground = shadow(root, 0, 0.012, 0, 1.58, 1.07, 0.54)
  const { h, eyes, smiles, brows, braids } = face(body, r)
  const clothes = group(body)
  ball(clothes, coat, 0, 0.641, 0, 0.304, 0.34, 0.246)
  if (r) {
    cyl(clothes, felt(0x82403b), 0, 0.455, 0, 0.254, 0.272, 0.348)
    ellipse(clothes, cream, 0, 0.331, 0, 0.346, 0.346, 0.014)
    stitches(clothes, 0, 0.373, 0, 0.334, 0.334, 24, 0xf7b76e, 0.009)
    cyl(clothes, rose, 0, 0.698, 0, 0.247, 0.289, 0.404)
    ellipse(clothes, berry, 0, 0.553, 0, 0.396, 0.396, 0.019)
    stitches(clothes, 0, 0.579, 0, 0.399, 0.399, 33)
    line(
      clothes,
      berry,
      [
        [0, 0.805, 0.28],
        [0, 0.697, 0.334],
        [0, 0.555, 0.402],
      ],
      0.012,
    )
    // A small embroidered sprig on the cape, front and back.
    for (const side of [-1, 1]) {
      const patch = group(clothes)
      if (side < 0) patch.rotation.y = PI
      line(
        patch,
        stitch,
        [
          [-0.082, 0.608, 0.377],
          [-0.164, 0.642, 0.325],
          [-0.207, 0.692, 0.263],
        ],
        0.007,
      )
      for (let j = 0; j < 3; j++) {
        const bead = group(patch, -0.096 - j * 0.057, 0.631 + j * 0.034, 0.369 - 0.045 * j)
        bead.rotation.set(-0.51, -0.38 - j * 0.12, 0.4)
        if (j !== 1) blossom(bead, 0, 0, 0, 0.035, cream)
        else ball(bead, 0xd1bd6a, 0, -0.009, 0, 0.013, 0.032, 0.011).rotation.z = 0.71
      }
      const collar = group(clothes, 0.095 * side, 0.805, 0.254)
      collar.rotation.z = 0.28 * side
      ball(collar, cream, 0, 0, 0, 0.126, 0.082, 0.062)
      runningThread(
        collar,
        [
          [-0.113, 0.004, 0.031],
          [-0.078, -0.043, 0.041],
          [0, -0.066, 0.039],
          [0.075, -0.058, 0.03],
        ],
        0xd69e5e,
        0.004,
        6,
      )
      ball(clothes, 0xaf5743, side * 0.162, 0.433, 0.241, 0.009, 0.06, 0.009)
    }
    camellia(clothes, 0, 0.751, 0.324, 0.048)
    ball(clothes, gold, 0, 0.658, 0.366, 0.023)
    const back = group(clothes, 0, 0.754, -0.309)
    back.rotation.y = PI
    bow(back, 0, 0, 0, 0.749)
    ball(back, gold, 0, 0, 0.038, 0.029)
  } else {
    cyl(clothes, blue, 0, 0.577, 0, 0.237, 0.287, 0.304)
    ellipse(clothes, ink, 0, 0.44, 0, 0.304, 0.304, 0.019)
    const mustard = felt(0xe7a135)
    ellipse(clothes, mustard, 0, 0.816, 0, 0.254, 0.246, 0.052)
    const scarf = group(clothes, -0.161, 0.799, -0.216)
    scarf.rotation.z = -0.48
    box(scarf, mustard, 0, -0.134, -0.025, 0.109, 0.298, 0.066, 0.023)
    for (let j = 0; j < 4; j++) cyl(scarf, cream, -0.042 + 0.028 * j, -0.294, -0.029, 0.008, 0.045)
    for (const y of [-0.252, -0.211]) box(scarf, 0xb26535, 0, y, -0.061, 0.105, 0.016, 0.011)
    for (const side of [-1, 1]) {
      const collar = group(clothes, 0.11 * side, 0.759, 0.216)
      collar.rotation.z = -0.59 * side
      ball(collar, ink, 0, 0, 0, 0.093, 0.077, 0.047)
      runningThread(
        collar,
        [
          [-0.072, 0, 0.03],
          [0, -0.064, 0.023],
          [0.071, -0.01, 0.028],
        ],
        0x81bebc,
        0.005,
        5,
      )
    }
    const pocket = group(clothes, -0.152, 0.559, 0.237)
    pocket.rotation.y = -0.58
    box(pocket, ink, 0, 0, 0, 0.164, 0.143, 0.034, 0.016)
    runningThread(
      pocket,
      [
        [-0.069, 0.051, 0.02],
        [-0.062, -0.051, 0.021],
        [0.042, -0.06, 0.021],
        [0.068, 0.037, 0.02],
      ],
      0xb4d4c4,
      0.005,
      8,
    )
    box(pocket, 0xfff3dc, -0.016, 0.081, 0.002, 0.107, 0.066, 0.021, 0.006).rotation.z = 0.18
    line(
      clothes,
      0xa45722,
      [
        [-0.225, 0.85, 0.165],
        [-0.112, 0.75, 0.246],
        [0.175, 0.551, 0.29],
        [0.26, 0.529, 0.18],
        [0.259, 0.54, -0.165],
        [-0.153, 0.79, -0.21],
        [-0.225, 0.855, -0.1],
      ],
      0.028,
    )
    const bag = group(clothes, 0.23, 0.496, 0.232)
    bag.rotation.set(0.065, 0.42, 0.11)
    box(bag, brown, 0, 0, 0, 0.362, 0.255, 0.113, 0.054)
    box(bag, felt(0xf4c37f), 0, 0, 0.04, 0.35, 0.258, 0.107, 0.04)
    box(bag, cream, 0, 0.049, 0.106, 0.34, 0.137, 0.021, 0.01)
    line(
      bag,
      berry,
      [
        [-0.155, 0.093, 0.12],
        [0, -0.021, 0.12],
        [0.155, 0.093, 0.12],
      ],
      0.01,
    )
    ball(bag, rose, 0, -0.021, 0.122, 0.034, 0.034, 0.015)
    ring(bag, gold, 0, -0.021, 0.136, 0.026, 0.004)
    runningThread(
      bag,
      [
        [-0.144, -0.03, 0.098],
        [-0.127, -0.096, 0.094],
        [0.116, -0.096, 0.094],
        [0.147, -0.03, 0.098],
      ],
      0x985935,
      0.005,
      9,
    )
    const buckle = group(clothes, -0.125, 0.75, 0.257)
    buckle.rotation.z = 0.86
    box(buckle, darkgold, 0, 0, 0.009, 0.089, 0.06, 0.033, 0.009)
    box(buckle, brown, 0, 0, 0.025, 0.052, 0.031, 0.008)
    ball(clothes, cream, 0.192, 0.701, 0.179, 0.026)
    for (let i = 0; i < 2; i++) ball(clothes, gold, -0.022, 0.715 - i * 0.095, 0.254, 0.022)
  }
  batch(clothes)
  const legs = [],
    arms = []
  for (const s of [-1, 1]) {
    const leg = group(body, s * 0.141, 0.431, 0)
    cyl(leg, r ? cream : felt(0x825039), 0, -0.158, 0, 0.108, 0.29, 0.092)
    ball(leg, brown, 0, -0.327, 0.046, 0.125, 0.106, 0.17)
    ball(leg, 0x432520, 0, -0.389, 0.047, 0.131, 0.039, 0.176)
    ellipse(leg, 0xa46039, 0, -0.263, 0.022, 0.112, 0.124, 0.014)
    for (const y of [-0.262, -0.299]) {
      line(
        leg,
        0xe3b788,
        [
          [-0.061, y, 0.146],
          [0, y - 0.014, 0.194],
          [0.061, y, 0.146],
        ],
        0.008,
      )
    }
    for (const u of [-1, 1]) ball(leg, darkgold, 0.066 * u, -0.268, 0.15, 0.014)
    ellipse(leg, r ? berry : ink, 0, -0.204, 0, 0.101, 0.103, 0.009)
    legs.push(batch(leg))
    const arm = group(body, 0.277 * s, 0.746, 0)
    ball(arm, coat, 0, -0.116, 0.002, 0.108, 0.197, 0.112)
    cyl(arm, r ? cream : trim, 0, -0.249, 0, 0.103, 0.067)
    ball(arm, cream, 0, -0.324, 0.008, 0.094, 0.107, 0.104)
    ball(arm, cream, -s * 0.066, -0.293, 0.058, 0.049)
    ellipse(arm, r ? berry : stitch, 0, -0.239, 0, 0.104, 0.104, 0.008)
    ball(arm, gold, 0.103 * s, -0.25, 0.026, 0.017)
    arms.push(batch(arm))
  }
  const hand = group(body, 0, 0.702, 0.482)
  h.name = 'head'
  hand.name = 'wish_socket'
  body.name = 'body'
  arms[0].name = 'arm_L'
  arms[1].name = 'arm_R'
  legs[0].name = 'boot_L'
  legs[1].name = 'boot_R'
  function pose(t, step, carrying, action, phase = t * 10, joy = 0, playing = false) {
    const stride = sin(phase) * step
    body.position.y = Math.abs(stride) * 0.062 + 0.008 * sin(t * 2.81 + id)
    body.rotation.z = stride * 0.041
    legs[0].rotation.x = stride * 0.63
    legs[1].rotation.x = -stride * 0.63
    h.rotation.set(
      -0.218 + 0.032 * sin(t * 2.2 + id) - 0.017 * step,
      0.073 * sin(t * 1.6 + id),
      -0.027 + 0.038 * sin(t * 1.4 + id),
    )
    if (playing) {
      h.rotation.y -= 0.42 * sin(root.rotation.y)
      h.rotation.x -= 0.105
      h.rotation.z += 0.044 * sin(t * 3) * step
    }
    h.rotation.z += joy * 0.099 * (r ? -1 : 1)
    body.position.y += joy * 0.027
    for (let j = 0; j < 2; j++) {
      const side = j ? 1 : -1
      const blink = (t + id * 1.1) % 3.72
      eyes[j].scale.y = blink < 0.149 ? 0.085 + 0.915 * Math.abs(1 - (2 * blink) / 0.149) : 1
      if (joy > 0.32) eyes[j].scale.y = 0.001
      eyes[j].scale.x = eyes[j].scale.z = joy > 0.32 ? 0.001 : 1
      smiles[j].scale.setScalar(joy > 0.32 ? 1 : 0.001)
      brows[j].rotation.z = side * (-0.037 - 0.163 * joy)
      if (r) {
        const braid = braids[j]
        braid.rotation.z = side * (0.282 + 0.045 * sin(t * 3 + j) + Math.abs(stride) * 0.143)
        braid.rotation.x = 0.124 + 0.36 * stride * side + step * 0.4 + 0.029 * cos(t * 2.58 + j)
      }
    }
    arms.forEach((a, i) => {
      const f = i === 0 ? 1 : -1
      a.rotation.x = carrying ? -1.5 : action ? -1.25 + 0.53 * sin(t * 13 + f) : 0.49 * stride * f - 0.08
      a.rotation.z = carrying ? 0.36 * f : -f * (0.27 + 0.065 * cos(t * 2.8))
      a.rotation.y = carrying ? 0.42 * f : 0
    })
    hand.rotation.z = 0.085 * stride
    hand.position.y = 0.695 + 0.016 * sin(t * 4)
    ground.scale.x = 1.58 - 0.14 * step
  }
  pose(0.8, 0, false, false)
  return { root, pose, hand }
}
export function riceball(parent) {
  const root = group(parent),
    body = group(root),
    head = group(body, 0.185, 0.38, 0.149)
  const naps = [],
    pupils = [],
    ears = []
  const orange = felt(0xee8c33),
    stripe = felt(0xba501b),
    milk = felt(0xffe7bd)
  shadow(root, 0, 0.012, 0, 1.55, 1.12, 0.6)
  const trunk = group(body, -0.081, 0.294, -0.026)
  ball(trunk, orange, 0, 0, 0, 0.518, 0.318, 0.378)
  fluff(trunk, 0xffac4b, 0, 0, 0, 0.518, 0.318, 0.378, 2300, 0.017)
  // Draw the tabby markings along the round surface so the back stays fluffy.
  function marking(p, origin, radii, u, from, to, width) {
    const vert = [],
      idx = []
    for (let j = 0; j <= 20; j++) {
      const t = j / 20,
        a = from + (to - from) * t
      for (const dir of [-1, 1]) {
        const x = u + dir * width * Math.pow(sin(PI * t), 0.65) + 0.029 * sin(t * TAU)
        const r = Math.sqrt(1 - x * x)
        vert.push(
          origin[0] + x * radii[0],
          origin[1] + r * sin(a) * (radii[1] + 0.006),
          origin[2] + r * cos(a) * (radii[2] + 0.006),
        )
      }
      const k = j * 2
      if (j) idx.push(k - 2, k - 1, k, k, k - 1, k + 1)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(vert, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    const m = stripe.clone()
    m.side = T.DoubleSide
    m.map = m.bumpMap = null
    mesh(p, g, m)
  }
  for (let i = 0; i < 3; i++)
    marking(trunk, [0, 0, 0], [0.518, 0.318, 0.378], -0.68 + i * 0.27, 0.22 + i * 0.09, 2.89, 0.078)
  ball(head, orange, 0, 0, 0, 0.326, 0.279, 0.276)
  fluff(head, 0xffba68, 0, 0, 0, 0.326, 0.279, 0.276, 1520, 0.015)
  for (const s of [-1, 1]) {
    const ear = group(head, 0.208 * s, 0.22, -0.022)
    ears.push(ear)
    ear.rotation.z = -s * 0.37
    cyl(ear, orange, 0, 0, 0, 0.016, 0.246, 0.131, 12)
    cyl(ear, 0xffafa1, 0, -0.015, 0.047, 0.003, 0.174, 0.096, 12)
    ball(head, milk, s * 0.085, -0.089, 0.226, 0.127, 0.095, 0.059)
    for (let j = 0; j < 3; j++)
      ball(
        head,
        0xcb8660,
        s * (0.093 + j * 0.027),
        -0.091 + (j % 2) * 0.018,
        0.286 - 0.006 * j,
        0.006,
        0.006,
        0.005,
        8,
      )
    const pupil = group(head, s * 0.139, -0.007, 0.25)
    pupil.rotation.y = s * 0.49
    ball(pupil, 0x764126, 0, 0, 0, 0.042, 0.048, 0.023)
    ball(pupil, black, 0, 0, 0.014, 0.031, 0.039, 0.017)
    ball(pupil, twinkle, -0.01, 0.012, 0.031, 0.011)
    pupils.push(pupil)
    line(
      head,
      brown,
      [
        [0, -0.088, 0.284],
        [s * 0.024, -0.113, 0.281],
        [s * 0.048, -0.104, 0.284],
      ],
      0.005,
    )
    ball(body, milk, s * 0.214, 0.092, 0.259, 0.139, 0.089, 0.129)
    const nap = group(head, s * 0.145, -0.005, 0.249)
    naps.push(nap)
    line(
      nap,
      brown,
      [
        [0.084 * s, 0, 0.274],
        [0.146 * s, -0.028, 0.25],
        [0.204 * s, -0.002, 0.207],
      ].map(([x, y, z]) => [x - 0.145 * s, y + 0.005, z - 0.249]),
      0.012,
    )
    for (let i = 0; i < 2; i++)
      line(
        head,
        0xffe4c0,
        [
          [0.114 * s, -0.089, 0.272],
          [0.26 * s, -0.076 - 0.047 * i, 0.26],
          [0.37 * s, -0.061 - 0.066 * i, 0.23],
        ],
        0.006,
      )
    marking(head, [0, 0, 0], [0.326, 0.279, 0.276], 0.33 * s, 0.429, 1.367, 0.092)
  }
  marking(head, [0, 0, 0], [0.326, 0.279, 0.276], 0, 0.334, 1.516, 0.105)
  ball(head, 0xa23d32, 0, -0.067, 0.29, 0.047, 0.028, 0.016)
  const bell = group(head, -0.205, -0.185, 0.127)
  line(
    head,
    berry,
    [
      [-0.284, -0.056, 0.005],
      [-0.269, -0.151, 0.054],
      [-0.196, -0.198, 0.134],
      [-0.06, -0.236, 0.152],
    ],
    0.026,
  )
  ring(bell, gold, 0, -0.029, 0.019, 0.029, 0.008)
  ball(bell, gold, 0, -0.077, 0.028, 0.061)
  ellipse(bell, darkgold, 0, -0.078, 0.028, 0.061, 0.061, 0.006)
  ball(bell, ink, 0, -0.098, 0.083, 0.011)
  const tail = group(body, -0.471, 0.174, 0.048)
  line(
    tail,
    orange,
    [
      [0, 0, 0],
      [-0.08, 0, 0.219],
      [0.032, -0.02, 0.397],
      [0.298, 0, 0.433],
      [0.489, 0.012, 0.378],
    ],
    0.093,
  )
  ball(tail, milk, 0.499, 0.013, 0.365, 0.139, 0.102, 0.102)
  for (let j = 0; j < 3; j++)
    ring(tail, stripe, 0.064 + 0.11 * j, -0.009, 0.412 + 0.021 * sin(j * 1.1), 0.086, 0.013).rotation.y =
      PI / 2 + 0.126 * (j - 1)
  body.name = 'body'
  head.name = 'head'
  tail.name = 'tail'
  for (const part of [...ears, ...pupils, ...naps, bell]) part.traverse((o) => (o.userData.live = true))
  for (const obj of [trunk, head, tail]) batch(obj)
  return {
    root,
    pose(t, active = 0) {
      const open = active > 0.3 && t % 3.3 > 0.125
      for (let j = 0; j < 2; j++) {
        ears[j].rotation.z = (j ? -1 : 1) * (0.37 + 0.117 * active * sin(t * 10 + j))
        pupils[j].scale.setScalar(open ? 1 : 0.001)
        naps[j].scale.setScalar(open ? 0.001 : 1)
      }
      bell.rotation.z = active * 0.32 * sin(t * 8)
      body.scale.y = 1 + sin(t * 2.69) * 0.027
      tail.rotation.y = sin(t * 3) * 0.069 + active * sin(t * 10) * 0.19
      head.rotation.set(
        0.19 + sin(t * 1.36) * 0.06 - active * 0.48,
        0.23 + 0.2 * active * sin(t * 5),
        -0.155 + 0.08 * cos(t),
      )
      body.position.y = active * 0.032 * (1 + sin(t * 5))
    },
  }
}
