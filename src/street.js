import { byKey } from './story.js'
import {
  T,
  group,
  ball,
  cyl,
  box,
  ring,
  line,
  shadow,
  glow,
  wood,
  felt,
  clay,
  ceramic,
  rattan,
  material,
  gold,
  batch,
  sin,
  cos,
  PI,
} from './craft.js'
import { blossom } from './cast.js'

// Sunlit miniature storybook & Overcooked counter palette.
const oak = wood(0xc48f5a),
  birch = wood(0xdcb887),
  espresso = wood(0x6e472f),
  coral = clay(0xe05d4e),
  cream = clay(0xfcf0d6),
  sage = wood(0x7cb598),
  mint = ceramic(0x88ccb9),
  butter = clay(0xf4d478),
  wicker = rattan(0xcfa36c),
  eyeDark = material(0x2a1814, 'bead'),
  twinkle = new T.MeshBasicMaterial({ color: 0xffffff })

function envelope(g, size) {
  const e = group(g)
  e.scale.setScalar(size)
  box(e, cream, 0, 0, 0, 0.62, 0.43, 0.084, 0.026)
  line(
    e,
    coral,
    [
      [-0.29, 0.19, 0.052],
      [0, -0.04, 0.052],
      [0.29, 0.19, 0.052],
    ],
    0.014,
  )
  ball(e, coral, 0, -0.04, 0.054, 0.068, 0.068, 0.026, 12)
  return e
}

// Overcooked-style sunlit miniature workshop counters (Wax Stove, Stationery Bench, Sealing Counter) + carried props!
export function benches(root, scene) {
  const g = group(root),
    l = group(root)
  for (const x of [byKey.wax.x, 0, byKey.paper.x]) {
    const z = x === 0 ? byKey.desk.z : x < 0 ? byKey.wax.z : byKey.paper.z
    const a = group(g, x, 0, z),
      width = x ? 1.16 : 2.12
    shadow(a, 0, 0.016, 0, width * 1.66, 1.64, 0.42)
    // Chunky honey-birch & cream Overcooked counter body with woven rattan front inlay & sage trim!
    box(a, birch, 0, 0.32, 0, width, 0.61, 0.82, 0.064)
    box(a, wicker, 0, 0.33, 0.405, width - 0.18, 0.38, 0.036, 0.016)
    box(a, cream, 0, 0.655, 0, width + 0.14, 0.125, 0.95, 0.058)
    box(a, sage, 0, 0.56, 0, width + 0.04, 0.04, 0.865, 0.018)
    box(a, oak, 0, 0.145, 0, width + 0.06, 0.115, 0.89, 0.025)
    for (const side of [-1, 1]) {
      box(a, oak, side * (width * 0.5 - 0.072), 0.349, 0.408, 0.068, 0.39, 0.032, 0.014)
      ball(a, gold, side * 0.18, 0.36, 0.435, 0.042)
    }

    if (x < 0) {
      // Cute pastel-terracotta & cream enamel wax-melting kitchen stove + brass pot + wax jars!
      cyl(a, coral, 0, 0.82, 0, 0.35, 0.22, 0.41, 24)
      ring(a, cream, 0, 0.88, 0, 0.395, 0.036, true)
      ball(a, gold, 0, 1.0, 0, 0.39, 0.23, 0.39, 24)
      cyl(a, material(0xe44a42, 'bead'), 0, 1.128, 0, 0.322, 0.03, 0.322, 24)
      ring(a, gold, 0, 1.14, 0, 0.336, 0.038, true)
      for (const side of [-1, 1]) ring(a, gold, side * 0.4, 1.03, 0, 0.108, 0.03)
      line(
        a,
        oak,
        [
          [0.03, 1.08, 0.04],
          [0.29, 1.54, -0.18],
        ],
        0.044,
      )
      // Tiny ceramic wax-bead jars on the counter corner.
      cyl(a, mint, -0.44, 0.8, 0.28, 0.09, 0.15, 0.095, 14)
      cyl(a, butter, -0.44, 0.89, 0.28, 0.078, 0.04, 0.078, 12)
    } else if (x > 0) {
      // Neatly stacked sunlit cream stationery sheets with coral ribbon + mint ceramic pen cup + tape roll!
      for (let i = 0; i < 5; i++)
        box(
          a,
          i % 2 ? clay(0xfff1cf) : cream,
          -0.12,
          0.76 + i * 0.066,
          0.054,
          0.72,
          0.064,
          0.586,
          0.014,
        ).rotation.y = i * 0.088
      box(a, coral, -0.12, 1.06, 0.051, 0.148, 0.014, 0.605, 0.004)
      cyl(a, mint, 0.4, 0.864, -0.175, 0.102, 0.31, 0.142, 18)
      ring(a, cream, 0.4, 1.01, -0.175, 0.104, 0.018, true)
      // Cute pastel washi-tape roll resting on front right corner!
      ring(a, butter, 0.42, 0.75, 0.24, 0.092, 0.042, true)
      ring(a, cream, 0.42, 0.75, 0.24, 0.062, 0.012, true)
      for (const [u, col] of [
        [-1, coral],
        [1, butter],
      ])
        line(
          a,
          col,
          [
            [0.4, 0.85, -0.175],
            [0.45 + u * 0.1, 1.42, -0.176],
          ],
          0.022,
        )
    } else {
      // Wide Overcooked sealing & plating counter with pastel sage cutting mat & coral wax stamp!
      box(a, sage, 0, 0.72, 0, 1.8, 0.034, 0.69, 0.022)
      for (const u of [-1, 1]) box(a, cream, u * 0.82, 0.745, 0, 0.022, 0.016, 0.66)
      // Tiny brass inkpad & coral wax seal stamp!
      box(a, wicker, -0.68, 0.77, -0.18, 0.24, 0.08, 0.22, 0.02)
      cyl(a, gold, 0.59, 0.76, 0.015, 0.158, 0.058, 0.158, 20)
      cyl(a, oak, 0.59, 0.875, 0.014, 0.095, 0.2, 0.122, 18)
      ball(a, coral, 0.59, 1.005, 0.012, 0.13, 0.124, 0.13, 18)
    }
  }
  batch(g)

  const bubbles = Array.from({ length: 6 }, () =>
    ball(l, material(0xffb65c, 'bead'), 0, 0, 0, 0.048, 0.052, 0.052, 10),
  )
  const steam = Array.from({ length: 5 }, () =>
    ball(l, new T.MeshBasicMaterial({ color: 0xfff8e8, transparent: true, opacity: 0.45 }), 0, 0, 0, 0.09, 0.08, 0.09, 10),
  )
  const potAlert = ring(
    l,
    new T.MeshBasicMaterial({ color: 0xffd25e, transparent: true, opacity: 0 }),
    byKey.wax.x,
    1.16,
    byKey.wax.z,
    0.44,
    0.036,
    true,
  )
  const fire = glow(l, byKey.wax.x, 1.25, byKey.wax.z + 0.11, 1.85, 0xff8c42, 0.54)
  const note = envelope(l, 1.22)
  note.position.set(-0.16, 0.786, byKey.desk.z - 0.01)
  note.rotation.x = -1.395
  const seal = cyl(l, coral, 0.262, 0.79, byKey.desk.z - 0.01, 0.122, 0.046)

  const objects = Array.from({ length: 4 }, (_, i) => {
    const a = group(scene)
    if (i === 1) {
      // Gleaming miniature brass wax ladle brimming with glossy coral molten wax!
      cyl(a, gold, 0, 0, 0, 0.205, 0.27, 0.15, 20)
      cyl(a, material(0xe44a42, 'bead'), 0, 0.132, 0, 0.192, 0.032, 0.192, 20)
      ring(a, cream, 0, 0.132, 0, 0.202, 0.022, true)
      ring(a, oak, 0.226, 0.04, 0, 0.086, 0.016)
    } else if (i === 3) {
      // Adorable pastel mint & buttercup wrapped miniature gift parcel (homage to Reference #3!).
      box(a, mint, 0, 0, 0, 0.47, 0.445, 0.465, 0.042)
      box(a, butter, 0, 0, 0, 0.496, 0.082, 0.478, 0.015)
      box(a, coral, 0, 0, 0, 0.084, 0.452, 0.492, 0.015)
      for (const u of [-1, 1]) ring(a, coral, 0.068 * u, 0.272, 0, 0.08, 0.022)
    } else envelope(a, i === 0 ? 0.82 : 1.07)
    return batch(a)
  })

  return {
    objects,
    update(s) {
      fire.visible = !!s.heating
      const danger = s.heating >= 8.2
      fire.material.opacity = danger ? 0.52 + 0.25 * sin(s.t * 22) : 0.32 + 0.15 * sin(s.t * 10)
      potAlert.visible = s.heating >= 3
      if (potAlert.visible) {
        potAlert.material.color.setHex(danger ? 0xf24e3d : 0xffd25e)
        potAlert.material.opacity = 0.55 + 0.35 * sin(s.t * (danger ? 18 : 7))
        potAlert.scale.setScalar(1 + 0.14 * sin(s.t * (danger ? 18 : 7)))
      }
      for (const [i, st] of steam.entries()) {
        st.visible = s.heating > 0
        if (!st.visible) continue
        const q = (s.t * (danger ? 1.45 : 0.85) + i * 0.2) % 1
        st.position.set(byKey.wax.x + 0.16 * sin(i * 3 + q * 4), 1.24 + q * 0.85, byKey.wax.z + 0.12 * cos(i * 2 + q * 3))
        st.scale.setScalar(0.08 + q * 0.14)
        st.material.color.setHex(danger ? 0xffe0c8 : 0xfff8e8)
        st.material.opacity = (1 - q) * (danger ? 0.52 : 0.34)
      }
      for (const [i, b] of bubbles.entries()) {
        const q = (s.t * 1.24 + i * 0.178) % 1
        b.visible = s.heating >= 3
        b.position.set(byKey.wax.x + 0.22 * cos(i * 7 + q), 1.12 + q * 0.598, byKey.wax.z + 0.15 * sin(i + q))
        b.scale.setScalar(0.076 * (1 - q))
      }
      note.visible = s.paper && !s.sealed
      seal.visible = s.wax && !s.sealed
    },
  }
}

const coat = [0x4c698c, 0xf6deab, 0x8ea36c, 0x926d93, 0x456b95, 0xd79737]

// Match the objects in the six portraits, even when their name tags are hidden.
function belongings(body, head, i) {
  const ink = clay(0x253449),
    leather = felt(0x844938)
  if (i === 0) {
    for (const side of [-1, 1])
      line(
        body,
        leather,
        [
          [side * 0.18, 0.74, 0.01],
          [side * 0.206, 0.651, 0.19],
          [side * 0.155, 0.576, 0.311],
        ],
        0.021,
      )
    box(body, cream, 0, 0.552, 0.274, 0.398, 0.252, 0.165, 0.024)
    box(body, ink, 0, 0.552, 0.274, 0.402, 0.136, 0.168, 0.012)
    box(body, ink, -0.08, 0.695, 0.296, 0.13, 0.043, 0.089, 0.009)
    cyl(body, coral, 0.131, 0.689, 0.289, 0.034, 0.029)
    cyl(body, gold, 0, 0.546, 0.382, 0.102, 0.088).rotation.x = PI / 2
    ball(body, material(0x203e53, 'bead'), 0, 0.546, 0.43, 0.074, 0.074, 0.014)
    ball(body, twinkle, 0.028, 0.575, 0.447, 0.015)
  } else if (i === 1) {
    const pad = group(body, 0.054, 0.51, 0.299)
    pad.rotation.z = -0.21
    box(pad, leather, 0, 0, 0, 0.341, 0.354, 0.053, 0.019)
    box(pad, cream, 0, 0, 0.028, 0.313, 0.338, 0.039, 0.014)
    for (let x = -2; x <= 2; x++) ring(pad, ink, 0.053 * x, 0.166, 0.021, 0.04, 0.009).rotation.y = PI / 2
    line(
      pad,
      ink,
      [
        [-0.113, -0.059, 0.052],
        [-0.018, 0.01, 0.052],
        [0.078, -0.059, 0.052],
        [0.12, -0.034, 0.052],
      ],
      0.009,
    )
    cyl(body, butter, -0.173, 0.556, 0.31, 0.022, 0.345).rotation.z = 0.31
    for (const side of [-1, 1])
      ball(head, coral, side * 0.156, 0.35, -0.316, 0.135, 0.084, 0.08).rotation.z = side * 0.35
  } else if (i === 2) {
    blossom(head, 0.318, 0.14, 0.292, 0.125, cream)
    for (const side of [-1, 1])
      line(
        body,
        cream,
        [
          [0.19 * side, 0.71, 0.042],
          [0.145 * side, 0.636, 0.167],
          [0.11 * side, 0.49, 0.218],
        ],
        0.022,
      )
    const bouquet = group(body, 0, 0.502, 0.315)
    cyl(bouquet, butter, 0, -0.044, 0, 0.167, 0.21, 0.055, 10)
    ring(bouquet, coral, 0, -0.082, 0, 0.092, 0.018, true)
    for (const u of [-1, 1]) {
      ball(bouquet, felt(0x41845a), 0.14 * u, 0.115, 0.021, 0.058, 0.14, 0.035).rotation.z = -u * 0.74
      blossom(bouquet, 0.111 * u, 0.083, 0.093, 0.079, cream)
    }
    blossom(bouquet, 0, 0.146, 0.138, 0.096)
  } else if (i === 3) {
    const hoop = group(body, 0, 0.51, 0.299)
    hoop.rotation.x = -0.43
    cyl(hoop, cream, 0, 0, 0, 0.167, 0.032).rotation.x = PI / 2
    ring(hoop, oak, 0, 0, 0, 0.16, 0.018)
    blossom(hoop, 0, 0, 0.025, 0.103, coral)
    line(
      hoop,
      gold,
      [
        [0.119, 0.025, 0.047],
        [0.226, 0.23, 0.047],
      ],
      0.008,
    )
    line(
      head,
      clay(0xa59a99),
      [
        [-0.393, -0.02, 0.155],
        [-0.323, 0.21, 0.236],
        [-0.153, 0.356, 0.315],
      ],
      0.016,
    )
  } else if (i === 4) {
    ball(head, clay(0x345479), 0, 0.474, 0, 0.486, 0.198, 0.444, 24)
    ball(head, ink, 0, 0.374, 0.285, 0.386, 0.052, 0.312, 20)
    ball(head, gold, 0, 0.498, 0.425, 0.06)
    for (const side of [-1, 1])
      ball(body, coral, side * 0.074, 0.646, 0.218, 0.04, 0.125, 0.042).rotation.z = side * 0.48
    const ticket = group(body, -0.023, 0.485, 0.327)
    ticket.rotation.z = 0.16
    box(ticket, butter, 0, 0, 0, 0.328, 0.19, 0.026, 0.008)
    box(ticket, coral, 0, 0.051, 0.016, 0.328, 0.036, 0.009)
    for (const x of [-0.092, -0.054, -0.016, 0.022]) box(ticket, ink, x, -0.028, 0.016, 0.017, 0.047, 0.008)
    ring(ticket, coral, 0.092, -0.021, 0.018, 0.031, 0.009)
  } else {
    const wool = felt(0x913442)
    ring(body, wool, 0, 0.743, 0, 0.236, 0.072, true)
    box(body, wool, -0.132, 0.544, 0.228, 0.114, 0.342, 0.058, 0.024).rotation.z = -0.205
    cyl(body, cream, 0, 0.542, 0.324, 0.113, 0.226, 0.083, 18)
    cyl(body, leather, 0, 0.534, 0.324, 0.108, 0.093, 0.096, 18)
    cyl(body, cream, 0, 0.671, 0.324, 0.115, 0.036, 0.121, 18)
    ball(body, butter, 0, 0.543, 0.433, 0.031, 0.031, 0.009)
  }
}

export function villager(root, i) {
  const g = group(root),
    body = group(g),
    head = group(body, 0, 1.11, 0),
    skin = clay(i === 4 ? 0xe8b58b : 0xf6c9a7, { roughness: 0.66, emissive: 0x3b1f14, emissiveIntensity: 0.06 }),
    hair = clay([0x302c2c, 0x70442e, 0x774a33, 0x58525a, 0x453b3a, 0x282737][i], { roughness: 0.55 }),
    blush = clay(0xf28775, { roughness: 0.72 })
  shadow(g, 0, 0.016, 0, 1.32, 0.8, 0.42)
  const legs = [-1, 1].map((u) => {
    const a = group(g, u * 0.12, 0.327, 0)
    cyl(a, clay(0x88746e), 0, -0.12, 0, 0.075, 0.24, 0.075, 16)
    ball(a, clay(0x8c5942), 0, -0.238, 0.036, 0.104, 0.092, 0.144, 16)
    ball(a, cream, 0, -0.278, 0.036, 0.108, 0.032, 0.148, 14)
    return a
  })
  cyl(body, felt(coat[i]), 0, 0.55, 0, 0.18, 0.525, 0.305, 22)
  ring(body, i === 1 || i === 5 ? coral : cream, 0, 0.778, 0, 0.214, 0.048, true)
  for (const u of [-1, 1]) {
    ball(body, i === 2 ? cream : felt(coat[i]), u * 0.242, 0.596, 0.055, 0.098, 0.198, 0.116, 16).rotation.x = -0.47
    ball(body, skin, u * 0.24, 0.476, 0.174, 0.082, 0.082, 0.082, 14)
    ball(head, skin, u * 0.376, -0.054, 0, 0.07, 0.088, 0.082, 14)
  }
  // Soft rounded clay doll head + gentle chubby cheeks.
  ball(head, skin, 0, 0, 0, 0.402, 0.386, 0.365, 32)
  ball(head, hair, 0, 0.156, -0.062, 0.452, 0.374, 0.402, 28)
  for (let j = -3; j <= 3; j++) {
    const x = j * 0.108
    ball(
      head,
      hair,
      x,
      0.258 - 0.058 * Math.abs(j),
      0.256 - 0.016 * j * j,
      0.122,
      0.162 + 0.03 * cos(i + j * 4),
      0.114,
      16,
    ).rotation.z = -0.32
  }
  for (const u of [-1, 1]) {
    ball(head, eyeDark, 0.156 * u, -0.034, 0.332, 0.036, 0.064, 0.026, 14)
    ball(head, twinkle, 0.156 * u + 0.01, -0.012, 0.358, 0.011)
    ball(head, blush, 0.224 * u, -0.104, 0.292, 0.066, 0.034, 0.015, 14)
    if (i === 3 || i === 5) ring(head, i === 5 ? espresso : gold, 0.156 * u, -0.03, 0.36, 0.118, 0.015)
    if (i === 2 || i === 5) ball(head, hair, u * 0.372, -0.02, -0.046, 0.114, i === 2 ? 0.335 : 0.475, 0.252, 18)
  }
  line(
    head,
    clay(0x9a5945),
    [
      [-0.052, -0.152, 0.336],
      [0, -0.17, 0.338],
      [0.052, -0.152, 0.336],
    ],
    0.009,
  )
  if (i === 1 || i === 3) {
    ball(head, hair, 0, 0.336, -0.362, 0.226, 0.22, 0.228, 18)
    if (i === 1) {
      ball(head, hair, 0, 0.02, -0.472, 0.17, 0.39, 0.155, 18)
      ring(head, coral, 0, 0.352, -0.352, 0.204, 0.048, true)
    }
  }
  belongings(body,head,i)
  batch(body)
  return (n, t, visible = true) => {
    g.visible = visible
    if (!visible) return
    const scale = n.room ? 0.96 : 0.94
    g.scale.setScalar(scale)
    g.position.set(n.x, 0, n.z)
    g.rotation.y = n.angle
    body.position.y = 0.019 * sin(2 * t + i) + 0.036 * n.walk * Math.abs(sin(7 * t))
    legs.forEach((a, j) => (a.rotation.x = (j ? -1 : 1) * n.walk * 0.51 * sin(t * 7)))
  }
}
