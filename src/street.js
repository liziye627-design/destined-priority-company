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
  clay,
  ceramic,
  rattan,
  material,
  gold,
  batch,
  sin,
  cos,
} from './craft.js'

// Sunlit miniature storybook & Overcooked counter palette.
const oak = wood(0xc48f5a),
  birch = wood(0xdcb887),
  coral = clay(0xe05d4e),
  cream = clay(0xfcf0d6),
  sage = wood(0x7cb598),
  mint = ceramic(0x88ccb9),
  butter = clay(0xf4d478),
  wicker = rattan(0xcfa36c)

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

  const objects = Array.from({ length: 5 }, (_, i) => {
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
    } else if (i === 4) {
      // Fresh White Camellia blossom & leaf (Wish 1 petal-into-wax relay prop, held = 8)!
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3
        ball(a, cream, 0.14 * cos(ang), 0.03, 0.14 * sin(ang), 0.115, 0.065, 0.13, 12)
      }
      ball(a, butter, 0, 0.065, 0, 0.085, 0.055, 0.085, 12)
      ball(a, sage, -0.18, -0.02, 0.16, 0.11, 0.028, 0.16, 10)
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
