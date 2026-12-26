import {
  T,
  PI,
  TAU,
  sin,
  cos,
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
  clay,
  material,
  batch,
  shadow,
} from './craft.js'

// Handcrafted needle-felted wool storybook doll palette matching the warm felt reference portrait.
const cream = felt(0xf8edd6),
  ivory = felt(0xfff5e4),
  stitch = 0xfff0d4,
  hairRed = felt(0x734227),
  hairRedLt = felt(0x8e5635),
  hairBlue = felt(0x3a2319),
  hairBlueLt = felt(0x523426),
  crimson = felt(0xc4362a),
  crimsonDk = felt(0x94241c),
  teal = felt(0x386175),
  tealDk = felt(0x264656),
  mustard = felt(0xdfa33a),
  mustardDk = felt(0xba8028),
  cinnamon = felt(0x81492b),
  cinnamonDk = felt(0x63351d),
  shortsCol = felt(0x5a4134),
  shortsCuff = felt(0x6e5140),
  satchel = felt(0xa96f3a),
  satchelDk = felt(0x855228),
  skin = material(0xf6cfb2, 'felt', { roughness: 0.88, emissive: 0x3b1f14, emissiveIntensity: 0.055 }),
  blushMat = felt(0xee8574),
  freckleMat = clay(0xc77e5b),
  leather = material(0x4d3022, 'wood', { roughness: 0.56 }),
  leatherLt = clay(0x8c5b3b, { roughness: 0.62 }),
  sole = clay(0x3a2419, { roughness: 0.72 }),
  sage = felt(0x78a572),
  sageDk = felt(0x547e52),
  eyeDark = material(0x261511, 'bead'),
  iris = material(0x6c3d22, 'bead'),
  twinkle = new T.MeshBasicMaterial({ color: 0xffffff })

function stitches(p, x, y, z, w, d, count, col = stitch, s = 0.011, dy = 0) {
  for (let i = 0; i < count; i++) {
    const a = (TAU * i) / count
    const o = ball(
      p,
      col,
      x + sin(a) * w,
      y + dy * cos(a),
      z + cos(a) * d,
      (Math.min(w, d) * 1.72) / count,
      s,
      s,
      8,
    )
    o.rotation.y = -a
  }
}

export function blossom(p, x, y, z, s, col = ivory) {
  const b = group(p, x, y, z)
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5
    ball(b, col, sin(a) * s * 0.58, cos(a) * s * 0.58, 0, s * 0.39, s * 0.53, s * 0.28, 12).rotation.z = -a
  }
  ball(b, felt(0xf2ba46), 0, 0, s * 0.2, s * 0.34)
  return b
}

function bow(p, x, y, z, s, main = crimson, dark = crimsonDk) {
  const b = group(p, x, y, z)
  b.scale.setScalar(s)
  for (const side of [-1, 1]) {
    ball(b, main, side * 0.088, 0.015, 0, 0.104, 0.072, 0.046, 16).rotation.z = 0.28 * side
    ball(b, dark, side * 0.058, -0.086, -0.012, 0.034, 0.1, 0.026, 12).rotation.z = side * 0.45
  }
  ball(b, main, 0, 0, 0.024, 0.048)
  return b
}

function camellia(p, x, y, z, r) {
  const b = group(p, x, y, z)
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6
    const petal = ball(
      b,
      i % 2 ? cream : ivory,
      r * 0.62 * sin(a),
      r * 0.62 * cos(a),
      0,
      r * 0.44,
      r * 0.54,
      r * 0.3,
      14,
    )
    petal.rotation.set(-0.2, -0.14, -a)
  }
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5 + 0.3
    ball(
      b,
      ivory,
      r * 0.28 * sin(a),
      r * 0.28 * cos(a),
      0.22 * r,
      0.28 * r,
      0.4 * r,
      0.26 * r,
      12,
    ).rotation.z = -a
  }
  ball(b, felt(0xf2bc48), 0, 0, r * 0.46, r * 0.28)
  return b
}

function heartEnvelope(p, x, y, z, s = 1) {
  const e = group(p, x, y, z)
  e.scale.setScalar(s)
  box(e, ivory, 0, 0, 0, 0.22, 0.15, 0.032, 0.014)
  line(
    e,
    clay(0xc49c74),
    [
      [-0.098, 0.062, 0.019],
      [0, -0.012, 0.019],
      [0.098, 0.062, 0.019],
    ],
    0.008,
  )
  // Tiny sculpted red heart wax seal!
  for (const u of [-1, 1]) ball(e, crimson, u * 0.016, -0.004, 0.025, 0.019, 0.019, 0.012, 10)
  ball(e, crimson, 0, -0.02, 0.025, 0.018, 0.022, 0.012, 10)
  return e
}

function runningThread(g, pts, m = stitch, r = 0.006, n = 10) {
  const path = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v)))
  for (let j = 0; j < n; j++) {
    const start = (j + 0.16) / n,
      end = (j + 0.82) / n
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
  const hat = group(root, 0, 0.312, -0.038)
  hat.rotation.z = r ? 0.16 : -0.06
  hat.rotation.x = r ? -0.11 : -0.05
  const main = r ? crimson : teal,
    trim = r ? crimsonDk : tealDk

  // Cozy thick wool band with prominent cream running stitches.
  ball(hat, trim, 0, 0.012, 0.002, 0.59, 0.145, 0.552, 40)
  ellipse(hat, main, 0, -0.006, 0.002, 0.588, 0.55, 0.02)
  stitches(hat, 0, -0.02, 0.002, 0.602, 0.566, 32, stitch, 0.011)

  const top = group(hat, r ? -0.036 : 0.012, 0.148, r ? -0.018 : -0.012)
  const w = r ? 0.665 : 0.648,
    h = r ? 0.285 : 0.315,
    d = r ? 0.605 : 0.602
  ball(top, main, 0, 0, 0, w, h, d, 44)
  const panels = r ? 6 : 8
  for (let i = 0; i < panels; i++) {
    const pts = [],
      phi = (TAU * (i + 0.5)) / panels
    for (let j = 0; j <= 9; j++) {
      const t = (j * 1.66) / 9
      pts.push([(w + 0.004) * sin(phi) * sin(t), (h + 0.005) * cos(t), (d + 0.004) * cos(phi) * sin(t)])
    }
    line(top, trim, pts, 0.006)
    runningThread(
      top,
      pts.map(([x, y, z]) => [x * 1.014, y * 1.022, z * 1.014]),
      stitch,
      0.0055,
      9,
    )
  }
  ball(top, trim, 0, h + 0.018, 0, 0.072, 0.044, 0.072)

  if (r) {
    // Classic wool beret stem + plump white felt camellia with two sage leaves on upper-right rim!
    line(
      top,
      crimsonDk,
      [
        [0, h, 0],
        [0.01, h + 0.072, 0],
        [0.045, h + 0.108, 0],
      ],
      0.028,
    )
    const pos = group(hat, 0.435, 0.215, 0.41)
    pos.rotation.set(-0.34, 0.62, -0.22)
    for (const side of [-1, 1]) {
      const leaf = group(pos, 0.115 * side, 0.088, -0.008)
      leaf.rotation.z = -side * 0.92
      ball(leaf, side < 0 ? sage : sageDk, 0, 0.055, 0, 0.062, 0.125, 0.03, 14)
    }
    camellia(pos, 0, 0, 0.024, 0.165)
  } else {
    // Rounded 8-panel slate-teal newsboy visor + cream stitch border + front-center heart envelope badge!
    const visor = group(hat, 0, -0.006, 0.445)
    visor.rotation.x = 0.085
    ball(visor, tealDk, 0, 0, 0, 0.515, 0.068, 0.305, 36)
    for (let i = -9; i <= 9; i++) {
      const a = i * 0.135
      ball(visor, stitch, 0.488 * sin(a), 0.032, 0.282 * cos(a), 0.022, 0.008, 0.01, 8).rotation.y = -a
    }
    for (const s of [-1, 1]) ball(hat, gold, s * 0.525, 0.018, 0.275, 0.034)
    const badge = heartEnvelope(hat, 0, 0.205, 0.585, 1.18)
    badge.rotation.set(-0.28, 0, 0.04)
  }
}

function face(root, r) {
  const h = group(root, 0, 1.255, 0)
  const braids = [],
    smiles = [],
    brows = [],
    openMouths = []
  const hMain = r ? hairRed : hairBlue
  const hAlt = r ? hairRedLt : hairBlueLt

  // Fluffy rounded needle-felted hair dome & warm peachy wool head.
  ball(h, hMain, 0, 0.045, -0.082, 0.576, 0.515, 0.522, 36)
  ball(h, hMain, 0, -0.142, -0.175, 0.5, 0.3, 0.388, 28)
  ball(h, skin, 0, -0.022, 0.048, 0.514, 0.454, 0.474, 48)

  const eyes = []
  for (const s of [-1, 1]) {
    ball(h, skin, s * 0.488, -0.09, -0.006, 0.088, 0.098, 0.078, 18)
    ball(h, blushMat, s * 0.514, -0.09, 0.05, 0.038, 0.046, 0.018, 12)
    // Soft rosy needle-felted blush circles.
    const blush = group(h, s * 0.3, -0.154, 0.398)
    blush.rotation.set(0.22, 0.6 * s, 0)
    ball(blush, blushMat, 0, 0, 0, 0.098, 0.062, 0.015, 18)
    // Red's adorable storybook freckles across cheeks & nose bridge!
    if (r) {
      for (const [fx, fy, fz] of [
        [0.098 * s, -0.128, 0.492],
        [0.148 * s, -0.132, 0.48],
        [0.194 * s, -0.144, 0.466],
        [0.236 * s, -0.128, 0.45],
      ])
        ball(h, freckleMat, fx, fy, fz, 0.0115, 0.0095, 0.006, 8)
    }

    // Large expressive glossy dark-brown bead eyes with crisp dual catchlights.
    const eye = group(h, s * 0.195, -0.056, 0.472)
    eye.rotation.y = s * 0.36
    ball(eye, eyeDark, 0, 0, 0, 0.062, r ? 0.078 : 0.072, 0.034, 20)
    ball(eye, iris, 0, -0.028, 0.026, 0.044, 0.03, 0.01, 16)
    ball(eye, eyeDark, 0, 0.006, 0.016, 0.05, 0.056, 0.026, 16)
    ball(eye, twinkle, -0.019, 0.026, 0.038, 0.018, 0.018, 0.01, 10)
    ball(eye, twinkle, 0.02, -0.024, 0.036, 0.0085, 0.0085, 0.006, 8)
    if (r) {
      line(
        eye,
        hairBlue,
        [
          [s * 0.024, 0.044, 0.016],
          [s * 0.058, 0.05, 0.008],
          [s * 0.076, 0.062, 0.002],
        ],
        0.007,
      )
    }

    const smile = group(h, s * 0.195, -0.062, 0.478)
    smile.rotation.y = eye.rotation.y
    line(
      smile,
      hairBlue,
      [
        [-0.064, 0, 0],
        [-0.028, 0.032, 0.008],
        [0, 0.04, 0.01],
        [0.028, 0.032, 0.008],
        [0.064, 0, 0],
      ],
      0.012,
    )

    const brow = group(h, s * 0.19, 0.06, 0.482)
    brow.rotation.y = eye.rotation.y
    line(
      brow,
      hMain,
      [
        [-0.048, 0, 0.002],
        [0, 0.016, 0.004],
        [0.044, 0.002, 0.002],
      ],
      0.0095,
    )
    eyes.push(eye)
    smiles.push(smile)
    brows.push(brow)

    // Fluffy curly wool hair locks framing cheeks & temples!
    ball(h, hMain, s * 0.458, -0.005, 0.19, 0.108, 0.23, 0.106, 18).rotation.z = s * 0.22
    ball(h, hAlt, s * 0.488, -0.088, 0.07, 0.102, 0.195, 0.125, 16).rotation.z = s * 0.18
    if (!r) {
      // Blue's tousled wavy espresso curls poking playfully beneath the newsboy cap!
      for (let j = 0; j < 4; j++) {
        ball(
          h,
          j % 2 ? hAlt : hMain,
          s * (0.495 - j * 0.045),
          0.095 - j * 0.072,
          0.18 - j * 0.135,
          0.115,
          0.11,
          0.115,
          16,
        )
      }
      ball(h, hMain, s * 0.545, 0.03, 0.06, 0.095, 0.072, 0.095, 14).rotation.z = s * 0.45
      ball(h, hAlt, s * 0.525, -0.055, -0.04, 0.088, 0.072, 0.092, 14).rotation.z = s * 0.35
    } else {
      for (let j = 0; j < 3; j++) {
        ball(h, hAlt, s * (0.49 - j * 0.05), -0.03 - j * 0.06, -0.23, 0.105, 0.22, 0.172, 16).rotation.x = 0.52
      }
      // Red's thick wool braided pigtails flaring gracefully outward with big crimson bows!
      const braid = group(h, 0.468 * s, -0.185, -0.135)
      braids.push(braid)
      braid.rotation.z = s * 0.44
      for (let j = 0; j < 6; j++) {
        ball(
          braid,
          j % 2 ? hAlt : hMain,
          (j % 2 ? 1 : -1) * 0.036,
          -0.094 * j,
          0,
          0.112 - j * 0.005,
          0.122,
          0.108 - j * 0.004,
          16,
        ).rotation.z = j % 2 ? 0.65 : -0.65
      }
      ball(braid, hMain, 0, -0.635, 0, 0.078, 0.128, 0.082, 16).rotation.z = -0.25 * s
      bow(braid, 0, -0.538, 0.066, 1.18, crimson, crimsonDk)
      const knot = group(braid, 0, -0.538, -0.066)
      knot.rotation.y = PI
      bow(knot, 0, 0, 0, 0.86, crimson, crimsonDk)
      batch(braid)
    }
  }

  // Cute tiny felt nose + sweet smile + joyful open-laugh mouth!
  ball(h, clay(0xf0a689), 0, -0.122, 0.502, 0.026, 0.018, 0.016, 12)
  const calmMouth = group(h)
  line(
    calmMouth,
    clay(0x7c4132),
    [
      [-0.052, -0.178, 0.486],
      [0, -0.2, 0.484],
      [0.052, -0.178, 0.486],
    ],
    0.011,
  )
  const joyMouth = group(h, 0, -0.19, 0.484)
  ball(joyMouth, clay(0x8e3330), 0, 0, 0, 0.052, 0.058, 0.022, 14)
  ball(joyMouth, clay(0xe5756c), 0, -0.024, 0.012, 0.036, 0.024, 0.014, 12)
  joyMouth.scale.setScalar(0.001)
  openMouths.push(calmMouth, joyMouth)

  // Sculpted tousled wavy bangs matching the exact cozy wool-curl look!
  for (let j = -3; j <= 3; j++) {
    const x = j * 0.124,
      z = 0.478 - 0.94 * x * x
    const lock = group(h, x, 0.188 + (j === 0 ? 0.034 : j === 1 ? 0.018 : 0), z)
    lock.rotation.y = j * 0.22
    lock.rotation.x = -0.26
    lock.rotation.z = r ? (j < 0 ? -0.45 : j > 0 ? 0.45 : -0.14) : j < 1 ? -0.48 : 0.34
    ball(lock, j % 2 ? hAlt : hMain, 0, 0, 0, 0.126, 0.196 + 0.026 * sin(j * 3.2), 0.078, 18)
  }

  headwear(h, r)
  for (const part of [...eyes, ...smiles, ...brows, ...braids, ...openMouths])
    part.traverse((o) => (o.userData.live = true))
  batch(h)
  return { h, eyes, smiles, brows, braids, openMouths }
}

export function employee(parent, id) {
  const root = group(parent),
    body = group(root)
  const r = id === 0,
    coat = r ? crimson : teal,
    trim = r ? crimsonDk : tealDk
  const ground = shadow(root, 0, 0.012, 0, 1.54, 1.04, 0.44)
  const { h, eyes, smiles, brows, braids, openMouths } = face(body, r)
  const clothes = group(body)
  ball(clothes, coat, 0, 0.655, 0, 0.285, 0.328, 0.24, 24)

  if (r) {
    // Cinnamon-brown pleated wool skirt with vertical pleats & cream running-stitch hem!
    cyl(clothes, cinnamon, 0, 0.455, 0, 0.24, 0.295, 0.368, 28)
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12
      ball(clothes, cinnamonDk, sin(a) * 0.315, 0.455, cos(a) * 0.315, 0.028, 0.145, 0.028, 10).rotation.y = -a
    }
    stitches(clothes, 0, 0.345, 0, 0.362, 0.362, 24, stitch, 0.011)

    // Brick-crimson scalloped wool capelet with scalloped cream edge & embroidered white daisies!
    cyl(clothes, crimson, 0, 0.708, 0, 0.236, 0.288, 0.402, 28)
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10
      ball(clothes, crimson, sin(a) * 0.375, 0.562, cos(a) * 0.375, 0.088, 0.056, 0.072, 14)
      ball(clothes, ivory, sin(a) * 0.392, 0.548, cos(a) * 0.392, 0.068, 0.024, 0.052, 12)
    }
    stitches(clothes, 0, 0.592, 0, 0.394, 0.394, 26, stitch, 0.01)
    // Embroidered white daisies & leafy sage stems right across the front of Red's capelet!
    for (const side of [-1, 1]) {
      const patch = group(clothes)
      if (side < 0) patch.rotation.y = PI
      line(
        patch,
        sage,
        [
          [-0.085, 0.61, 0.382],
          [-0.17, 0.648, 0.332],
          [-0.225, 0.695, 0.268],
        ],
        0.01,
      )
      for (const [bx, by, bz, sc] of [
        [-0.095, 0.645, 0.378, 0.052],
        [-0.188, 0.688, 0.318, 0.044],
      ]) {
        const d = group(patch, bx, by, bz)
        d.rotation.set(-0.42, -0.35, 0.2)
        blossom(d, 0, 0, 0, sc, ivory)
      }
      // Scalloped cream knit collar!
      const collar = group(clothes, 0.105 * side, 0.822, 0.242)
      collar.rotation.z = 0.28 * side
      ball(collar, ivory, 0, 0, 0, 0.138, 0.082, 0.07, 18)
    }
    ball(clothes, ivory, 0, 0.822, -0.18, 0.22, 0.07, 0.11, 16)
  } else {
    // Vintage slate-teal wool duffle coat with wooden toggles & cream stitched side pockets!
    cyl(clothes, teal, 0, 0.618, 0, 0.242, 0.34, 0.305, 28)
    stitches(clothes, 0, 0.468, 0, 0.308, 0.308, 24, stitch, 0.01)
    // Thick chunky mustard-ochre wool scarf wrapped snugly around neck + fringed tail over left shoulder!
    ellipse(clothes, mustard, 0, 0.835, 0, 0.278, 0.268, 0.068)
    ellipse(clothes, mustardDk, 0, 0.798, 0, 0.268, 0.258, 0.026)
    const scarf = group(clothes, -0.235, 0.805, -0.155)
    scarf.rotation.set(0.18, 0.22, -0.38)
    box(scarf, mustard, 0, -0.155, 0, 0.135, 0.32, 0.072, 0.028)
    for (let j = 0; j < 5; j++) cyl(scarf, mustardDk, -0.05 + 0.025 * j, -0.33, 0, 0.011, 0.064)
    // Two wooden duffle toggle clasps across the chest (clear alongside the satchel strap!).
    for (let i = 0; i < 2; i++) {
      const ty = 0.728 - i * 0.104,
        tz = 0.292 + i * 0.012
      box(clothes, leatherLt, 0.032, ty, tz, 0.106, 0.028, 0.032, 0.011)
      ellipse(clothes, cream, 0.032, ty, tz - 0.007, 0.076, 0.018, 0.006)
      ball(clothes, leather, -0.024, ty, tz + 0.004, 0.015, 0.015, 0.012, 8)
      ball(clothes, leather, 0.088, ty, tz + 0.004, 0.015, 0.015, 0.012, 8)
    }
    // Rounded cream-stitched coat pockets on both hips!
    for (const s of [-1, 1]) {
      const pocket = group(clothes, s * 0.158, 0.548, 0.248)
      pocket.rotation.y = s * 0.52
      box(pocket, tealDk, 0, 0, 0, 0.155, 0.14, 0.036, 0.022)
      runningThread(
        pocket,
        [
          [-0.062, 0.048, 0.022],
          [-0.056, -0.048, 0.022],
          [0.048, -0.052, 0.022],
          [0.062, 0.044, 0.022],
        ],
        stitch,
        0.005,
        8,
      )
    }
    // Warm tan-cognac leather postman satchel with brass buckle + heart-sealed envelope peeking out!
    line(
      clothes,
      satchelDk,
      [
        [-0.215, 0.858, 0.175],
        [-0.098, 0.742, 0.268],
        [0.188, 0.545, 0.296],
        [0.282, 0.515, 0.165],
        [0.275, 0.532, -0.175],
        [-0.145, 0.798, -0.218],
        [-0.215, 0.858, -0.09],
      ],
      0.032,
    )
    const buckle = group(clothes, -0.11, 0.752, 0.278)
    buckle.rotation.z = 0.86
    box(buckle, gold, 0, 0, 0.009, 0.095, 0.066, 0.034, 0.012)
    box(buckle, satchelDk, 0, 0, 0.024, 0.054, 0.032, 0.01)

    const bag = group(clothes, 0.258, 0.472, 0.228)
    bag.rotation.set(0.06, 0.46, 0.1)
    box(bag, satchel, 0, 0, 0, 0.355, 0.268, 0.132, 0.046)
    box(bag, satchelDk, 0, 0.055, 0.048, 0.335, 0.135, 0.052, 0.028)
    runningThread(
      bag,
      [
        [-0.15, 0.09, 0.072],
        [-0.145, -0.108, 0.072],
        [0.145, -0.108, 0.072],
        [0.15, 0.09, 0.072],
      ],
      stitch,
      0.0055,
      10,
    )
    // Cream heart-sealed envelope peeking happily out of the open leather satchel!
    const peek = heartEnvelope(bag, 0, 0.165, 0.018, 1.15)
    peek.rotation.z = -0.14
  }
  batch(clothes)

  const legs = [],
    arms = []
  for (const s of [-1, 1]) {
    const leg = group(body, s * 0.142, 0.435, 0)
    if (!r) {
      // Blue's cuffed dark-taupe wool shorts over cream ribbed knit socks!
      cyl(leg, shortsCol, 0, -0.045, 0, 0.125, 0.155, 0.122, 18)
      cyl(leg, shortsCuff, 0, -0.118, 0, 0.132, 0.052, 0.13, 18)
      cyl(leg, cream, 0, -0.215, 0, 0.098, 0.165, 0.092, 18)
    } else {
      // Red's cream ribbed knit socks!
      cyl(leg, cream, 0, -0.168, 0, 0.102, 0.282, 0.092, 18)
      ellipse(leg, ivory, 0, -0.206, 0, 0.104, 0.104, 0.014)
    }
    // Chunky dark-brown leather ankle boots / Mary-Janes with tan saddle-stitched soles!
    ball(leg, leather, 0, -0.328, 0.052, 0.132, 0.11, 0.178, 20)
    ball(leg, sole, 0, -0.394, 0.052, 0.138, 0.044, 0.186, 20)
    stitches(leg, 0, -0.376, 0.052, 0.134, 0.18, 18, leatherLt, 0.0052)
    for (const y of [-0.266, -0.304]) {
      line(
        leg,
        leatherLt,
        [
          [-0.062, y, 0.148],
          [0, y - 0.014, 0.2],
          [0.062, y, 0.148],
        ],
        0.01,
      )
    }
    for (const u of [-1, 1]) ball(leg, gold, 0.068 * u, -0.272, 0.155, 0.015)
    legs.push(batch(leg))

    const arm = group(body, 0.276 * s, 0.748, 0)
    // Red wears cream knit sweater sleeves under her crimson capelet; Blue wears slate-teal coat sleeves!
    ball(arm, r ? cream : teal, 0, -0.118, 0.002, 0.108, 0.198, 0.11, 20)
    cyl(arm, r ? ivory : tealDk, 0, -0.248, 0, 0.104, 0.068, 0.104, 18)
    ellipse(arm, stitch, 0, -0.236, 0, 0.108, 0.108, 0.009)
    // Cozy peach needle-felted doll hands!
    ball(arm, skin, 0, -0.324, 0.008, 0.09, 0.1, 0.096, 18)
    ball(arm, skin, -s * 0.062, -0.296, 0.056, 0.046, 0.046, 0.046, 12)
    arms.push(batch(arm))
  }

  const hand = group(body, 0, 0.706, 0.482)
  h.name = 'head'
  hand.name = 'wish_socket'
  body.name = 'body'
  arms[0].name = 'arm_L'
  arms[1].name = 'arm_R'
  legs[0].name = 'boot_L'
  legs[1].name = 'boot_R'

  function pose(t, step, carrying, action, phase = t * 10, joy = 0, playing = false, dash = 0) {
    const stride = sin(phase) * step
    body.position.y = Math.abs(stride) * 0.068 + 0.009 * sin(t * 2.81 + id) + dash * 0.14
    body.rotation.x = dash * 0.22
    body.rotation.z = stride * 0.048
    legs[0].rotation.x = stride * (0.65 + dash * 0.28)
    legs[1].rotation.x = -stride * (0.65 + dash * 0.28)
    h.rotation.set(
      -0.2 + 0.032 * sin(t * 2.2 + id) - 0.018 * step - dash * 0.12,
      0.075 * sin(t * 1.6 + id),
      -0.026 + 0.038 * sin(t * 1.4 + id),
    )
    if (playing) {
      h.rotation.y -= 0.42 * sin(root.rotation.y)
      h.rotation.x -= 0.105
      h.rotation.z += 0.045 * sin(t * 3) * step
    }
    h.rotation.z += joy * 0.11 * (r ? -1 : 1)
    body.position.y += joy * 0.032
    openMouths[0].scale.setScalar(joy > 0.42 ? 0.001 : 1)
    openMouths[1].scale.setScalar(joy > 0.42 ? 1 : 0.001)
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
        braid.rotation.z = side * (0.42 + 0.048 * sin(t * 3 + j) + Math.abs(stride) * 0.15 + dash * 0.16)
        braid.rotation.x = 0.124 + 0.36 * stride * side + step * 0.42 + dash * 0.45 + 0.03 * cos(t * 2.58 + j)
      }
    }
    arms.forEach((a, i) => {
      const f = i === 0 ? 1 : -1
      const highFiveWave = joy > 0.55 && !carrying && !action && ((r && i === 1) || (!r && i === 0))
      a.rotation.x = carrying
        ? -1.5
        : action
          ? -1.25 + 0.55 * sin(t * 13 + f)
          : highFiveWave
            ? -2.35 + 0.18 * sin(t * 14)
            : 0.52 * stride * f - 0.08 + dash * 0.35
      a.rotation.z = carrying
        ? 0.36 * f
        : highFiveWave
          ? -0.42 * f
          : -f * (0.27 + 0.068 * cos(t * 2.8) + dash * 0.18)
      a.rotation.y = carrying ? 0.42 * f : 0
    })
    hand.rotation.z = 0.085 * stride
    hand.position.y = 0.702 + 0.016 * sin(t * 4)
    ground.scale.x = 1.54 - 0.14 * step - 0.18 * dash
  }
  pose(0.8, 0, false, false)
  return { root, pose, hand, arms }
}

// Plump needle-felted ginger tabby cat perched proudly on a twine-tied mail bundle with an upright striped tail!
export function riceball(parent) {
  const root = group(parent),
    body = group(root, 0, 0.24, 0),
    head = group(body, 0.04, 0.46, 0.26)
  const naps = [],
    pupils = [],
    ears = []
  const apricot = felt(0xe98e3a),
    stripe = felt(0xb9541b),
    milk = felt(0xfcf2de),
    pinkEar = felt(0xf4a699),
    bundleCloth = felt(0x88939a)
  shadow(root, 0, 0.012, 0, 1.48, 1.12, 0.46)

  // Stacked vintage letter parcels tied with red-and-white baker's twine (direct homage to the reference portrait!).
  const stack = group(root)
  box(stack, bundleCloth, 0, 0.06, 0, 0.94, 0.11, 0.76, 0.035).rotation.y = 0.06
  box(stack, cream, 0.02, 0.155, -0.01, 0.96, 0.095, 0.74, 0.032).rotation.y = -0.05
  box(stack, ivory, -0.01, 0.228, 0.01, 0.9, 0.068, 0.7, 0.026).rotation.y = 0.03
  // Baker's twine cross-ribbons & delicate bow neatly tied on the lower front edge!
  box(stack, crimson, 0, 0.142, 0, 0.026, 0.262, 0.768, 0.008)
  box(stack, ivory, 0.016, 0.142, 0, 0.012, 0.264, 0.772, 0.005)
  box(stack, crimson, 0, 0.142, 0, 0.968, 0.262, 0.026, 0.008)
  bow(stack, 0, 0.105, 0.388, 0.42, crimson, ivory)
  // Cream heart-sealed envelope angled forward right under Riceball's paws!
  const mail = heartEnvelope(stack, 0.01, 0.295, 0.365, 1.56)
  mail.rotation.set(-0.22, 0.02, 0.01)
  batch(stack)

  // Plump wool crouched ginger body + creamy fluffy chest bib + cream mittens!
  const trunk = group(body, -0.02, 0.26, -0.04)
  ball(trunk, apricot, 0, 0, 0, 0.39, 0.31, 0.45, 32)
  ball(trunk, milk, 0, -0.04, 0.28, 0.24, 0.22, 0.22, 22)

  function marking(p, origin, radii, u, from, to, width) {
    const vert = [],
      idx = []
    for (let j = 0; j <= 18; j++) {
      const t = j / 18,
        a = from + (to - from) * t
      for (const dir of [-1, 1]) {
        const z = u + dir * width * Math.pow(sin(PI * t), 0.65)
        const r = Math.sqrt(Math.max(0, 1 - z * z))
        vert.push(
          origin[0] + r * sin(a) * (radii[0] + 0.007),
          origin[1] + r * cos(a) * (radii[1] + 0.007),
          origin[2] + z * radii[2],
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
    mesh(p, g, m)
  }

  for (let i = 0; i < 4; i++)
    marking(trunk, [0, 0, 0], [0.39, 0.31, 0.45], -0.58 + i * 0.32, -1.25, 1.25, 0.082)

  // Cream front paws resting gently on the mail bundle & top edge of the heart envelope!
  for (const s of [-1, 1]) {
    ball(body, apricot, s * 0.21, 0.175, 0.24, 0.115, 0.145, 0.12, 16)
    ball(body, milk, s * 0.185, 0.108, 0.325, 0.115, 0.084, 0.132, 18)
  }

  // Round plump ginger wool cat head!
  ball(head, apricot, 0, 0, 0, 0.34, 0.286, 0.295, 32)
  for (const s of [-1, 1]) {
    const ear = group(head, 0.215 * s, 0.22, -0.02)
    ears.push(ear)
    ear.rotation.z = -s * 0.32
    cyl(ear, apricot, 0, 0, 0, 0.028, 0.24, 0.138, 16)
    cyl(ear, pinkEar, 0, -0.012, 0.048, 0.012, 0.166, 0.095, 14)
    // Plump cream cheeks & rosy blush!
    ball(head, milk, s * 0.092, -0.082, 0.238, 0.136, 0.102, 0.072, 18)
    ball(head, blushMat, s * 0.188, -0.058, 0.228, 0.048, 0.03, 0.015, 12)
    // Open sparkling eyes (shown when actively petted/excited!)
    const pupil = group(head, s * 0.138, -0.002, 0.268)
    pupil.rotation.y = s * 0.42
    ball(pupil, iris, 0, 0, 0, 0.046, 0.052, 0.024, 16)
    ball(pupil, eyeDark, 0, 0, 0.015, 0.034, 0.042, 0.018, 14)
    ball(pupil, twinkle, -0.012, 0.014, 0.033, 0.013, 0.013, 0.008, 10)
    pupils.push(pupil)
    // Signature smug happy squinting eyes from the reference photo!
    const nap = group(head, s * 0.138, 0.002, 0.272)
    nap.rotation.y = s * 0.42
    naps.push(nap)
    line(
      nap,
      eyeDark,
      [
        [-0.068, -0.008, 0],
        [-0.02, 0.016, 0.008],
        [0.024, 0.014, 0.008],
        [0.066, -0.012, 0],
      ],
      0.014,
    )
    // Cute curved ω smile mouth!
    line(
      head,
      leather,
      [
        [0, -0.084, 0.298],
        [s * 0.028, -0.112, 0.295],
        [s * 0.058, -0.1, 0.294],
      ],
      0.007,
    )
    // 3 delicate curving white whiskers per cheek!
    for (let i = 0; i < 3; i++)
      line(
        head,
        ivory,
        [
          [0.12 * s, -0.068 - 0.014 * i, 0.284],
          [0.275 * s, -0.058 - 0.042 * i, 0.272],
          [0.415 * s, -0.046 - 0.068 * i, 0.242],
        ],
        0.0065,
      )
    // Forehead & cheek tabby stripes!
    marking(head, [0, 0, 0], [0.34, 0.286, 0.295], 0.34 * s, -0.65, 0.65, 0.085)
  }
  // Center forehead M-stripe & pink triangular nose!
  ball(head, stripe, 0, 0.175, 0.232, 0.036, 0.085, 0.025, 10)
  for (const s of [-1, 1]) ball(head, stripe, s * 0.075, 0.165, 0.218, 0.028, 0.072, 0.024, 10).rotation.z = s * 0.24
  ball(head, clay(0xe37672), 0, -0.062, 0.305, 0.046, 0.032, 0.022, 12)

  // Bright red wool collar wrapped cleanly around Riceball's neck + shiny brass jingle bell!
  ellipse(body, crimson, 0.02, 0.24, 0.15, 0.265, 0.22, 0.034)
  const bell = group(body, 0.02, 0.185, 0.375)
  ring(bell, gold, 0, 0.018, 0, 0.028, 0.009)
  ball(bell, gold, 0, -0.038, 0.01, 0.068, 0.068, 0.068, 18)
  ellipse(bell, darkgold, 0, -0.04, 0.01, 0.069, 0.069, 0.008)
  ball(bell, leather, 0, -0.055, 0.074, 0.014)

  // Big fluffy upright curved-forward striped wool tail (iconic silhouette from the photo!).
  const tail = group(body, -0.02, 0.28, -0.42)
  const tailPts = [
    [0, 0, 0],
    [-0.12, 0.16, -0.18],
    [-0.22, 0.44, -0.22],
    [-0.18, 0.68, -0.1],
    [-0.08, 0.78, 0.06],
  ]
  line(tail, apricot, tailPts, 0.112)
  ball(tail, apricot, -0.075, 0.79, 0.078, 0.118, 0.118, 0.118, 16)
  const tailCurve = new T.CatmullRomCurve3(tailPts.map((v) => new T.Vector3(...v)))
  for (const u of [0.24, 0.44, 0.64, 0.82]) {
    const pt = tailCurve.getPoint(u)
    const tan = tailCurve.getTangent(u)
    const band = cyl(tail, stripe, pt.x, pt.y, pt.z, 0.115, 0.046, 0.115, 20)
    band.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tan)
  }

  body.name = 'body'
  head.name = 'head'
  tail.name = 'tail'
  for (const part of [...ears, ...pupils, ...naps, bell]) part.traverse((o) => (o.userData.live = true))
  for (const obj of [trunk, head, tail]) batch(obj)

  return {
    root,
    pose(t, active = 0) {
      const open = active > 0.35 && t % 3.3 > 0.14
      for (let j = 0; j < 2; j++) {
        ears[j].rotation.z = (j ? -1 : 1) * (0.32 + 0.12 * active * sin(t * 10 + j))
        pupils[j].scale.setScalar(open ? 1 : 0.001)
        naps[j].scale.setScalar(open ? 0.001 : 1)
      }
      bell.rotation.z = active * 0.38 * sin(t * 9)
      body.scale.y = 1 + sin(t * 2.5) * 0.024
      tail.rotation.z = sin(t * 2.6) * 0.09 + active * sin(t * 9) * 0.22
      head.rotation.set(
        -0.12 + sin(t * 1.4) * 0.05 - active * 0.14,
        0.12 + 0.2 * active * sin(t * 4.5),
        0.08 + 0.06 * cos(t),
      )
      body.position.y = 0.24 + active * 0.032 * (1 + sin(t * 5))
    },
  }
}
