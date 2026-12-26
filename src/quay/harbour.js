import { PI, TAU, sin, cos, T } from '../craft.js'
import { texture, chinaSign } from './surfaces.js'
import { luminous, mapped } from './model.js'
import { lit, iron } from './details.js'

// A sky vault, drawn in angular coordinates. The horizon and all the buildings,
// piers and boats in front of it remain independent as the eye moves.
export function sky(p) {
  const dome = p.part('Dusk', 0, -0.72, 0)
  const sky = texture('Dusk sky', 2048, 1024, (c, w, h, r) => {
    const g = c.createLinearGradient(0, 203, 0, 563)
    g.addColorStop(0, '#0e1d43')
    g.addColorStop(0.44, '#134374')
    g.addColorStop(0.71, '#206eb0')
    g.addColorStop(0.818, '#409bc6')
    g.addColorStop(0.895, '#8bbccb')
    g.addColorStop(0.91, '#7e9cac')
    g.addColorStop(0.963, '#264e68')
    g.addColorStop(1, '#122334')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 140; i++) {
      const x = r() * w,
        y = 315 + r() * 185
      const width = 11 + r() * 184,
        height = 2 + r() * 8
      c.fillStyle = y > 487 ? '#ffd6b61e' : i % 2 ? '#a8ffff0e' : '#1439610e'
      c.beginPath()
      c.moveTo(x, y)
      for (let j = 1; j < 20; j++) {
        const t = j / 20
        c.lineTo(x + t * width, y - (0.6 + r() * 0.4) * height * sin(t * PI))
      }
      c.bezierCurveTo(x + width * 0.77, y + 3, x + width * 0.25, y - 1, x, y)
      c.fill()
    }
    for (let i = 0; i < 984; i++) {
      c.fillStyle = i % 7 ? '#d7f4fe77' : '#fff7dbce'
      c.beginPath()
      c.arc(w * r(), 151 + r() * 317, 0.27 + r() * 0.57, 0, TAU)
      c.fill()
    }
  })
  dome.add(mapped(sky, 0xffffff, 1), new T.SphereGeometry(159, 62, 32))
  const moon = dome.part('Moon', -3.7, 10.97, -64)
  moon.oval(lit, 0, 0, 0, 1.074, 1.074, 1.074, 0, 0, 0, 28)
  moon.halo(0, 0, 1.54, 10.46, 0xffd993, 0.51)
}
function windows(id) {
  return mapped(
    texture('City_' + id, 120, 256, (c, w, h, r) => {
      const ink = ['#214e6c', '#295876', '#1d4b67', '#326383', '#427698', '#43718c'][id]
      const g = c.createLinearGradient(0, 0, w, 0.07)
      g.addColorStop(0, ink)
      g.addColorStop(0.67, ink)
      g.addColorStop(0.673, '#1d435997')
      g.addColorStop(1, '#294062b9')
      c.fillStyle = ink
      c.fillRect(0, 0, w, h)
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      for (let y = 6; y < h; y += 13) {
        if (id % 2) ((c.fillStyle = '#9bdeff15'), c.fillRect(0, y - 2, w, 1))
        for (let x = 4; x < w; x += 14) {
          const d = r()
          c.fillStyle =
            d < 0.035
              ? '#ffdb93'
              : d < 0.059
                ? '#ffc886'
                : d < 0.105
                  ? '#88afbf'
                  : d < 0.28
                    ? '#60a5c239'
                    : '#0a263a3b'
          c.fillRect(x, y, id % 3 ? 6 : 9, 6)
        }
      }
      c.fillStyle = '#061b2f3f'
      c.fillRect(0, h - 15, w, 15)
    }),
    0xffffff,
    1,
  )
}
function bank(root) {
  const a = root.part('Far_bank')
  const r = a.world.rand
  for (let k = 0; k < 2; k++) {
    const z = -57 + k * 7
    for (let x = -84; x < 84; ) {
      const w = 1.16 + r() * 3.951
      const h = (k ? 1.32 : 2.25) + r() * (k ? 2.56 : 4.05) + (r() > 0.955 ? 3.09 : 0)
      const wall = windows(k ? Math.floor(3.998 * r()) : 3 + Math.floor(2.997 * r()))
      const b = z + r() * 2.91
      a.box(wall, x, h * 0.5 - 0.74, b, w, h, 1.66 + r(), 0, r() * 0.43 - 0.205)
      a.box(luminous(k ? 0x244f69 : 0x326482), x + 0.017, h - 0.634, b, w * 0.761, 0.25, 0.812)
      if (w > 2.13 && h > 4) {
        a.box(wall, x - 0.019, h - 0.436, b, 0.857, 0.526, 0.89)
        if (r() > 0.58) {
          a.cyl(luminous(0x32536d), x, h + 0.206, b, 0.044, 0.881, 0.067, 5)
          a.oval(luminous(0xff8e57), x, h + 0.643, b, 0.053)
        }
      }
      x += w * 0.81
    }
  }
  a.box(luminous(0x193e54), 0, -0.464, -45.6, 184, 1.154, 2.087)
  for (let j = 0; j < 2; j++) {
    for (let i = -54; i <= 54; i++) {
      const x = i * 1.51 + r() * 0.59
      a.oval(
        luminous(j === 0 ? 0x215360 : 0x1b414a),
        x,
        0.185 + j * 0.164,
        -45.28 + j * 0.758,
        1.094,
        0.32 + r() * 0.682,
        0.849,
        0,
        0.27,
        -0.092,
        6,
      )
    }
  }
  for (let x = -62; x < 62; x += 1.129 + r() * 0.613) {
    a.box(luminous(r() > 0.39 ? 0xffd48a : 0xffecd0), x, 0.507 + r() * 0.241, -43.562, 0.124, 0.09, 0.062)
    if (r() > 0.8) a.halo(x, 0.667, -43.514, 1.774, 0xffb451, 0.608)
  }
  // Distinctively stepped television tower, two disks and red beacons.
  const tx = -10.639,
    z = -48.88
  a.cyl(luminous(0x375977), tx, 4.476, z, 0.134, 10.396, 0.603, 9)
  for (let j = 0; j < 3; j++) {
    const y = 7.119 + j * 0.19
    a.cyl(luminous(j === 1 ? 0xffc387 : 0x234967), tx, y, z, 0.815 - j * 0.126, 0.175, 0.821 - j * 0.134, 16)
  }
  a.cyl(luminous(0x335271), tx, 10.077, z, 0.047, 2.734, 0.184, 9)
  a.oval(luminous(0xff785c), tx, 11.43, z, 0.084)
  a.halo(tx, 11.431, z, 1.452, 0xff8c47, 0.64)
}
function bridge(root) {
  const a = root.part('Cable_bridge', -12, 0, -36.917, -0.051)
  const blue = luminous(0x254557)
  a.box(blue, 0, 1.17, 0, 66, 0.352, 1.14)
  for (let x = -33; x <= 33; x += 6) {
    a.box(blue, x, 0.185, 0, 0.415, 1.898, 0.806)
    a.box(luminous(0x32657a), x, -0.556, 0, 0.74, 0.425, 1.23)
    a.box(blue, x, 0.874, 0, 0.98, 0.318, 1.142)
  }
  for (const x of [0, 18]) {
    for (const d of [-1, 1]) {
      a.rod(blue, [x, -0.76, d * 0.813], [x, 6.382, d * 0.244], 0.162, 0.106, 6)
      for (let j = 0; j < 7; j++) {
        const u = x + d * (j + 1) * 1.164
        a.rod(luminous(0x789699), [x, 4.379 + 0.245 * j, 0.306], [u, 1.231, 0.544], 0.019, 0.016, 4)
      }
    }
    a.oval(luminous(0xff9162), x, 6.329, 0.192, 0.059)
  }
  for (let j = -22; j <= 22; j++) {
    const x = j * 1.461
    a.box(blue, x, 1.736, 0.399, 0.028, 0.954, 0.039)
    a.box(luminous(0xffd386), x, 2.214, 0.401, 0.16, 0.068, 0.076)
    if (j % 2 === 0) a.halo(x, 2.228, 0.438, 0.997, 0xffb665, 0.562)
    a.box(luminous(0xedaa60), x, 1.347, 0.587, 0.073, 0.047, 0.045)
  }
}

function river(p) {
  const sea = p.part('Water')
  // A painted palette of rays applied to a subdivided water surface. Crisp
  // dashes at three different depths move separately on top of the low swell.
  const tex = texture('Blue hour reflections', 3072, 1280, (c, w, h, r) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#1a4057')
    g.addColorStop(0.14, '#265978')
    g.addColorStop(0.45, '#3c81a4')
    g.addColorStop(0.79, '#236589')
    g.addColorStop(1, '#1d4657')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let x = 0; x < w; x += 46 + r() * 51) {
      const end = h * (0.37 + 0.42 * r())
      const g = c.createLinearGradient(x, 14, x, end)
      g.addColorStop(0, '#1429437c')
      g.addColorStop(1, '#20486500')
      c.fillStyle = g
      c.fillRect(x, 0, r() * 117, end)
      c.fillStyle = '#ffce7b1c'
      for (let j = 0; j < 892; j++) {
        const t = r(),
          width = 2 + t * 32
        c.fillStyle =
          r() > 0.85 ? 'rgba(255,210,133,' + (1 - t) * 0.65 + ')' : 'rgba(255,196,104,' + (1 - t) * 0.11 + ')'
        c.fillRect(x + width * (r() - 0.67) + sin(t * 95) * 4, t * end, width * r(), 1.8 + r() * 2)
      }
    }
    for (let k = 0; k < 31862; k++) {
      const x = r() * w,
        y = r() * h
      c.fillStyle = ['#7cb6cb36', '#26577336', '#a4c7db1c', '#09273730', '#9dd2f133'][k % 5]
      c.beginPath()
      c.ellipse(x, y, 2 + r() * 27, 0.5 + r() * 1.45, 0.03 * (r() - 0.5), 0, TAU)
      c.fill()
    }
  })
  sea.patch(mapped(tex, 0xffffff, 1), 125, 54, (u, v) => [
    (u - 0.5) * 118,
    -0.753 + 0.028 * sin(u * 25 + v * 43) + 0.016 * sin(v * 129),
    -2 - v * 44,
  ])
  sea.rect(luminous(0x24516c), 0, -0.826, -26, 186, 49, -PI / 2)
  for (const d of [-1, 1]) sea.rect(mapped(tex, 0xffffff, 1), d * 75.75, -0.764, -24, 33.5, 44, -PI / 2)
  const r = p.world.rand
  for (let k = 0; k < 3; k++) {
    const sparks = sea.part('Wavelets_' + k)
    for (let i = 0; i < 154; i++) {
      const u = i < 72 ? ((i % 3) - 1) * 6.422 + r() * 1.309 - 1.822 : r() * 58 - 29
      const z = -6.221 - r() * 36
      sparks.rect(
        luminous(i < 72 ? (i % 3 === 2 ? 0xf7bf74 : 0x92c5d2) : 0x7baabd),
        u,
        -0.693 + 0.014 * r(),
        z,
        0.082 + r() * 0.51,
        0.035 + r() * 0.1,
        -PI / 2,
      )
    }
    sea.motion((s, t) => {
      sparks.pos.x = cos(t * 0.42 + k * 2.384) * 0.464
      sparks.pos.z = sin(t * 0.76 + k * 1.173) * 0.33
      sparks.pos.y = 0.047 * sin(t * 0.92 + k * 2.129)
    })
  }
}
export function ferry(p) {
  const boat = p.part('Xin_an_ferry', -1.123, -0.65, -23.08, -0.268)
  const wake = boat.part('Wake')
  const name = chinaSign('新安渡', 4, '#fff6d8', '#2a504e')
  const navy = 0x294b5e,
    cream = 0xffebc8
  // Flared bow and stern are lofted across stations on each side.
  for (const d of [-1, 1]) {
    for (const [base, h, color] of [
      [-0.21, 0.38, 0xbc5738],
      [0.165, 0.296, navy],
      [0.46, 0.089, cream],
    ]) {
      boat.patch(color, 16, 3, (u, v) => {
        const y = base + h * v
        return [
          (u - 0.5) * (4.45 + y * 0.669),
          y + 0.16 * Math.pow(u, 5),
          d * (0.642 + 0.183 * y) * (1 - 0.921 * Math.pow(u, 7) - 0.21 * (1 - u) ** 10),
        ]
      })
    }
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.607
      boat.box(cream, x, 0.926, d * 0.572, 0.047, 0.783, 0.062)
      if (i !== 2) boat.ring(0x1e3036, x, 0.412, d * 0.762, 0.161, 0.04, 0, 0, 0, 14)
    }
    boat.box(cream, -0.206, 0.694, d * 0.583, 3.145, 0.231, 0.082)
    boat.rect(name, 0.11, 0.694, d * 0.627, 0.789, 0.193, 0, d === 1 ? 0 : PI)
    boat.rod(iron, [-2.086, 0.823, d * 0.553], [1.576, 0.82, d * 0.608], 0.019)
    boat.rod(iron, [1.576, 0.82, d * 0.608], [2.378, 0.966, 0], 0.017)
    for (let k = -2; k <= 2; k++)
      boat.rod(iron, [k * 0.794, 0.505, d * 0.586], [k * 0.794, 0.822, d * 0.584], 0.014)
    for (let j = 0; j < 8; j++)
      wake.rect(
        luminous(j % 3 ? 0x7bb3c3 : 0xfad296),
        -0.467 * j - 1.794,
        -0.012,
        d * (0.513 + j * 0.142),
        0.864,
        0.053,
        -PI / 2,
        0.131 * d,
      )
  }
  boat.box(0xc79865, -0.311, 0.503, 0, 3.741, 0.121, 1.295)
  boat.box(luminous(0xf7bb63), -0.225, 1.011, 0, 2.935, 0.48, 1.073)
  boat.box(cream, -0.196, 1.32, 0, 3.63, 0.149, 1.372)
  boat.box(0x45656b, -0.196, 1.413, 0, 3.711, 0.082, 1.425)
  boat.box(cream, 0.716, 1.628, 0.011, 0.833, 0.466, 0.872)
  boat.box(luminous(0xcbe5d8), 0.752, 1.701, 0, 0.821, 0.192, 0.9)
  boat.box(navy, 0.703, 1.89, 0, 1.04, 0.078, 1.019)
  boat.cyl(0x743e34, -0.825, 1.745, 0, 0.149, 0.613, 0.185, 10)
  boat.cyl(navy, -0.825, 2.019, 0, 0.166, 0.188, 0.166, 10)
  boat.cyl(iron, 0.621, 2.14, 0, 0.017, 0.828, 0.023, 7)
  boat.patch(0xe2472c, 6, 2, (u, v) => [
    0.622 - 0.559 * u,
    2.244 + 0.291 * v - 0.072 * sin(PI * u),
    0.09 * sin(PI * 2 * u),
  ])
  boat.oval(lit, 1.321, 1.303, 0, 0.091)
  boat.halo(1.372, 1.329, 0.155, 1.964, 0xffbf54, 0.773)
  boat.halo(-0.319, 1.055, 0.787, 3.317, 0xffad45, 0.465)
  boat.light(0, 1.336, 1.017, 4, 1.72, 0xffc774)
  boat.motion((s, t) => {
    boat.pos.x =
      sin(t * 0.098 - 0.832) * 4.315 + (s.departed ? Math.min(10, Math.max(0, (s.t - s.departed) * 1.49)) : 0)
    boat.pos.y = -0.668 + sin(t * 1.776) * 0.042
    boat.roll.z = 0.012 * sin(t * 1.665)
    boat.roll.x = 0.024 * cos(t * 1.1)
    wake.g.scale.x = 1 + 0.077 * sin(t * 1.652)
  })
}
export function harbour(root) {
  sky(root)
  const p = root.part('River')
  bank(p)
  bridge(p)
  river(p)
  ferry(p)
}
