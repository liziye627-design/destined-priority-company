import { PI, TAU, sin, cos, clamp } from '../craft.js'
import { mapped } from './model.js'
import { chinaSign, patina, texture } from './surfaces.js'
import { brass, iron, curtains } from './details.js'
import { radio, fan, clock, table, stool, shelving, drawers, oak, timber, umber } from './rooms.js'
import { flower, plant } from './flora.js'
const colours = [0xe46b5c, 0x457b81, 0xe6b158, 0x782c3b, 0x91ac83, 0xf0caa2, 0x826183, 0x46699b]
const coal = 0x293135,
  gold = 0xdeab59
function pattern(id) {
  const tex = texture('Textile_' + (id % 4), 256, 256, (c, w, h) => {
    c.fillStyle = '#f6eae2'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#65433732'
    for (let i = 0; i < 256; i += 4) {
      c.fillRect(i, 0, 1, 256)
      c.fillRect(0, i, 256, 1)
    }
    if (id % 4 === 1) {
      c.fillStyle = '#4a211d65'
      for (let i = 0; i < 256; i += 42) {
        c.fillRect(i, 0, 21, 256)
        c.fillRect(0, i, 256, 21)
      }
    } else if (id % 4 === 2) {
      c.fillStyle = '#672f2f77'
      for (let i = 0; i < 256; i += 26) c.fillRect(i, 0, 8, 256)
    } else if (id % 4 === 0) {
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 9; j++) {
          c.fillStyle = '#fffef8'
          const x = i * 32 + 8 + (j % 2) * 16,
            y = 14 + j * 29
          c.beginPath()
          c.arc(x, y, 6, 0, TAU)
          c.fill()
          c.fillStyle = '#7649408d'
          for (let k = 0; k < 5; k++) {
            c.beginPath()
            c.arc(x + 6 * cos((k * TAU) / 5), y + 6 * sin((k * TAU) / 5), 4, 0, TAU)
            c.fill()
          }
        }
    }
  })
  return mapped(tex, colours[id % 8])
}
function spool(p, x, y, z, s, id) {
  p.cyl(colours[id % 8], x, y + 0.118 * s, z, 0.083 * s, 0.188 * s, 0.081 * s, 10)
  for (const k of [0, 1])
    p.cyl(0xe8b975, x, y + (0.019 + 0.199 * k) * s, z, s * 0.103, 0.03 * s, s * 0.105, 10)
  p.cyl(0x61331e, x, y + 0.224 * s, z, 0.034 * s, 0.023 * s, 0.034 * s, 8)
}
function mannequin(p, x, z, yaw, id) {
  const a = p.part('Dress_form', x, 0, z, yaw)
  a.cyl(umber, 0, 0.056, 0, 0.276, 0.111, 0.321, 14)
  a.cyl(brass, 0, 0.704, 0, 0.043, 1.36, 0.045, 9)
  a.shade(0, 0.009, 0, 0.659, 0.243, 0.597)
  const cloth = pattern(id)
  // A dress is lofted around a narrower waist and a soft, asymmetric,
  // scalloped hem. The sleeve caps and sash remain separate sewn pieces.
  const contour = [
    [0.456, 0.356, 0.253],
    [0.657, 0.343, 0.239],
    [0.886, 0.295, 0.203],
    [1.167, 0.227, 0.179],
    [1.271, 0.2, 0.141],
    [1.471, 0.257, 0.171],
    [1.59, 0.304, 0.184],
    [1.684, 0.296, 0.125],
    [1.726, 0.127, 0.094],
  ]
  a.patch(cloth, 36, 8, (u, v) => {
    const t = u * TAU,
      [h, w, d] = contour[Math.round(v * 8)]
    const pleat = 1 + 0.084 * sin(8 * t + 0.244) * (1 - v) ** 2
    return [w * pleat * cos(t), h + 0.045 * sin(6 * t) * (1 - v) ** 2, d * pleat * sin(t)]
  })
  a.oval(0xc39865, 0, 1.741, 0, 0.109, 0.14, 0.091)
  a.cyl(gold, 0, 1.886, 0, 0.118, 0.047, 0.107, 12)
  a.oval(0xab7446, 0, 1.947, 0, 0.069, 0.069, 0.069)
  a.oval(0xe9b56e, 0, 1.246, 0, 0.221, 0.071, 0.164)
  for (const d of [-1, 1]) {
    a.oval(cloth, d * 0.341, 1.541, 0, 0.121, 0.178, 0.154, 0, 0, d * 0.433)
    a.blade(0xffdbb6, d * 0.044, 1.706, 0.103, 0.116, 0.213, 2.446, 0, d * 0.495)
  }
  for (let j = 0; j < 4; j++) a.oval(gold, 0, 1.372 + 0.076 * j, 0.182, 0.017)
  flower(a, 0.211, 1.554, 0.173, 0.074, 0xf8c669)
}
function heightChart(p) {
  const a = p.part('Fitting_room', 4.253, 0, -3.391)
  const velvet = patina('cloth', 0x793947)
  a.box(umber, 0, 1.958, -0.532, 1.992, 3.908, 0.546)
  a.box(velvet, 0, 1.824, -0.239, 1.793, 3.641, 0.076)
  for (const i of [-1, 1]) curtains(a, i * 0.498, 1.856, -0.172, 0.951, 3.625, 0xb04b4e, -i)
  a.box(0xbb8156, 0, 3.732, -0.047, 2.156, 0.22, 0.218)
  a.box(timber, 0.992, 1.871, -0.023, 0.196, 3.631, 0.251)
  const post = p.part('Growth_marks', 3.579, 0, -3.197)
  post.box(patina('wood-upright', 0xd99755), 0, 1.831, 0, 0.497, 3.662, 0.33)
  const tex = texture('Childhood marks', 176, 728, (c, w, h) => {
    c.fillStyle = '#f6d997'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#713e29'
    c.lineWidth = 2
    for (let i = 0; i <= 50; i++) {
      const y = 684 - i * 12.7
      c.fillStyle = '#845840'
      c.fillRect(0, y, i % 5 ? 21 : 41, 2)
      if (i % 5 === 0) {
        c.font = 'bold 19px Georgia'
        c.fillText('' + (80 + i * 2), w - 32, y + 5)
      }
    }
    for (const [i, year] of ['94', '96', '98', '00'].entries()) {
      const y = 476 - 107 * i
      c.save()
      c.translate(38, y)
      c.rotate(-0.109 + 0.032 * i)
      c.fillStyle = i === 3 ? '#b93122' : '#634431'
      c.fillRect(0, 0, 96, 5)
      c.font = 'bold 24px serif'
      c.fillText(year + ' 年', 4, -9)
      c.restore()
    }
  })
  post.rect(mapped(tex, 0xffffff, 0.48), 0, 1.647, 0.169, 0.416, 1.808)
  post.rect(chinaSign('阿棠', 2.63, '#fff4c8', '#a93d25'), 0, 2.749, 0.171, 0.459, 0.177)
  a.rect(chinaSign('试衣间', 3.6, '#f3e4bf', '#7a3d34'), 0.08, 3.777, 0.085, 1.197, 0.331)
  a.light(-1.408, 2.361, 0.635, 2.782, 1.258, 0xffcd75)
}
function sewing(p, x, z) {
  const a = p.part('Treadle_machine', x, 0, z, -0.099)
  const dark = 0x354042
  for (const d of [-1, 1]) {
    const u = d * 0.791
    a.box(dark, u, 0.077, 0, 0.105, 0.103, 0.951)
    for (const t of [-1, 1]) {
      a.rod(dark, [u, 0.075, t * 0.382], [u, 0.996, t * 0.198], 0.047)
      a.rod(dark, [u, 0.217, t * 0.323], [u, 0.763, -t * 0.273], 0.025)
    }
    a.ring(iron, u, 0.581, 0, 0.237, 0.034, 0, PI / 2)
  }
  a.rod(iron, [-0.81, 0.391, 0], [0.81, 0.391, 0], 0.046)
  const pedal = a.part('Treadle', 0, 0.252, 0.147)
  for (let j = -4; j <= 4; j++) pedal.box(iron, j * 0.089, 0, 0, 0.046, 0.04, 0.376)
  for (const d of [-1, 1]) pedal.box(iron, 0, 0, d * 0.177, 0.872, 0.049, 0.051)
  const wheel = (name, cx, y, r) => {
    const b = a.part(name, cx, y, 0)
    b.ring(coal, 0, 0, 0, r, 0.036, 0, PI / 2, 0, 22)
    b.ring(gold, 0.021, 0, 0, r * 0.892, 0.011, 0, PI / 2)
    for (let j = 0; j < 6; j++)
      b.rod(brass, [0, 0, 0], [0, r * cos((j * PI) / 3), r * sin((j * PI) / 3)], 0.016)
    b.cyl(iron, 0, 0, 0, 0.061, 0.186, 0.073, 12, 0, 0, PI / 2)
    return b
  }
  const treadle = wheel('Flywheel', 0.846, 0.537, 0.344)
  a.rod(coal, [0.51, 1.729, 0], [0.846, 1.729, 0], 0.064)
  const hand = wheel('Handwheel', 0.846, 1.729, 0.21)
  for (const d of [-1, 1]) a.rod(0x573b2c, [0.846, 0.54, d * 0.347], [0.846, 1.735, d * 0.207], 0.014)
  a.bevel(patina('wood', 0xb4784a), 0, 1.056, 0, 2.329, 0.148, 1.183, 0.041)
  a.bevel(coal, 0, 1.161, 0, 1.444, 0.074, 0.619, 0.027)
  a.box(brass, 0, 1.165, 0.313, 1.359, 0.027, 0.013)
  a.lathe(
    coal,
    0.467,
    1.186,
    0,
    [
      [0.001, 0],
      [0.21, 0.007],
      [0.223, 0.045],
      [0.217, 0.103],
      [0.177, 0.162],
      [0.153, 0.402],
      [0.145, 0.596],
      [0.069, 0.644],
      [0, 0.655],
    ],
    17,
  )
  a.bevel(coal, 0.066, 1.718, 0, 1.247, 0.284, 0.329, 0.115)
  a.bevel(coal, -0.467, 1.635, 0, 0.249, 0.38, 0.302, 0.089)
  a.box(gold, 0.063, 1.781, 0.166, 0.987, 0.022, 0.017)
  a.rect(chinaSign('双雁', 3.761, '#292923', '#ffd675'), 0.023, 1.685, 0.169, 0.479, 0.136)
  a.ring(brass, 0.452, 1.384, 0.164, 0.072, 0.019)
  a.rod(brass, [0.291, 1.842, 0], [0.291, 2.189, 0], 0.017)
  spool(a, 0.291, 1.871, 0, 1.067, 0)
  a.wire(
    0xe6c59c,
    [
      [0.291, 2.036, 0.085],
      [-0.463, 1.892, 0.129],
      [-0.469, 1.451, 0.097],
    ],
    0.006,
  )
  const needle = a.part('Needle', -0.462, 1.374, 0.087)
  needle.cyl(0xe9d9b2, 0, 0, 0, 0.019, 0.297, 0.018, 7)
  needle.box(iron, 0, -0.122, 0.041, 0.085, 0.026, 0.13)
  const cloth = a.part('Fabric', -0.467, 1.21, 0)
  cloth.patch(pattern(0), 16, 18, (u, v) => {
    const t = Math.max(0, v * 2 - 1)
    return [
      (u - 0.5) * (0.707 + 0.041 * t),
      0.016 - 0.526 * t + 0.016 * t * sin(u * 5 * PI),
      v < 0.5 ? v * 1.68 - 0.204 : 0.636 + 0.035 * sin(5 * PI * u) * t + 0.069 * t,
    ]
  })
  const corsage = a.part('Corsage', -0.445, 1.252, 0.393)
  flower(corsage, 0, 0, 0, 0.19, 0xffffff, 0.345, 8)
  corsage.roll.x = -0.71
  a.setup(() => {
    const mesh = corsage.g.children[0]
    mesh.material = mesh.material.clone()
    a.motion((s) => mesh.material.color.setHex([0xe33832, 0x57a5ee, 0xffc538][s.fabric || 0]))
  })
  a.motion((s) => {
    const t = clamp((s.t - s.sewnAt) / 1.449, 0, 1)
    treadle.roll.x = t * TAU * 2
    hand.roll.x = t * TAU * 4
    needle.pos.y = 1.374 + 0.066 * sin(t * TAU * 9)
    pedal.roll.x = 0.241 * sin(t * TAU * 5)
    corsage.g.visible = s.sewnAt > 0
    corsage.g.scale.setScalar(Math.max(0.022, t))
    corsage.roll.z = t * TAU
  })
  a.shade(0, 0, 0, 1.743, 0.791, 1.046, 0.821)
  a.light(-0.594, 2.27, 0.265, 3.115, 1.438, 0xffcd73)
}

export function tailor(p) {
  const rack = shelving(p, -4.189, 0.706, -3.693, 3.243, 3.474, 0.798, 3, 4)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++) {
      const u = (i - 1) * 1.074,
        y = 0.043 + j * 0.868
      if ((j * 2 + i) % 3 === 1) {
        for (let k = 0; k < 3; k++) {
          const x = u + (k - 1) * 0.301
          rack.cyl(pattern(j * 2 + k), x, y + 0.356, 0.097, 0.131, 0.687, 0.138, 12, 0, 0, k * 0.046)
          rack.cyl(0xb18555, x, y + 0.709, 0.097, 0.079, 0.041, 0.074, 11)
        }
      } else if (j === 3 && i === 1) radio(rack, u, y + 0.002, 0.014, -0.183, 1.037)
      else
        for (let k = 0; k < 4; k++)
          rack.bevel(
            pattern(k + i * 3 + 2 * j),
            u + 0.038 * cos(j + k),
            y + 0.087 + k * 0.166,
            0.061,
            0.851 + 0.047 * sin(i + k),
            0.164,
            0.616,
            0.052,
            0,
            0.119 * cos(i + j + k),
          )
    }
  drawers(p, -4.164, 0, -3.71, 3.387, 0.651, 0.719, 4, 2)
  const desk = table(p, -2.117, -2.623, 3.163, 1.17, 1.106, 0, oak)
  for (let j = 0; j < 5; j++) spool(desk, 0.376 + j * 0.213, 1.109, -0.119, 1.018, j + 2)
  for (let j = 0; j < 4; j++)
    desk.bevel(pattern(j + 2), -0.357, 1.188 + j * 0.146, 0.144, 0.849, 0.158, 0.646, 0.056, 0, j * 0.074)
  fan(desk, -1.143, 1.11, -0.078, 0.287, 0.877)
  desk.box(0xebc181, 0.86, 1.131, 0.317, 1.181, 0.035, 0.138)
  for (let j = 0; j < 19; j++)
    desk.box(umber, 0.356 + j * 0.057, 1.152, 0.291, 0.008, 0.008, j % 5 ? 0.052 : 0.083)
  for (let i = -1; i <= 1; i += 2) {
    desk.ring(iron, 0.014 + i * 0.053, 1.136, -0.211, 0.047, 0.013, PI / 2)
    desk.rod(iron, [i * 0.047, 1.144, -0.17], [-i * 0.067, 1.153, 0.107], 0.017, 0.009)
  }
  clock(p, 2.548, 3.686, -4.01, 1.046)
  heightChart(p)
  sewing(p, 0.899, -2.629)
  stool(p, 2.533, -2.191, 0x42776b)
  p.box(umber, -0.169, 4.519, -3.771, 3.003, 0.544, 0.127)
  p.rect(chinaSign('祝岚裁缝铺', 5.315, '#e5b878', '#603124'), -0.169, 4.517, -3.693, 2.879, 0.486)
  for (const d of [-1, 1]) {
    const rack = p.part('Fabric_stand', d * 5.397, 0, 0.413, (-d * PI) / 2)
    drawers(rack, 0, 0, 0, 3.562, 0.557, 0.767, 4, 2)
    for (let j = 0; j < 8; j++) {
      const u = (j - 3.5) * 0.426
      const h = 0.887 + 0.289 * sin(j * 1.69)
      rack.cyl(
        pattern(j + (d < 0 ? 2 : 0)),
        u,
        0.576 + h * 0.5,
        -0.047,
        0.188,
        h,
        0.188,
        12,
        -0.098,
        0,
        0.044 * sin(j),
      )
      rack.cyl(oak, u, 0.566 + h, -0.094, 0.105, 0.116, 0.11, 11, -0.092)
    }
    rack.rod(brass, [-1.782, 3.241, -0.157], [1.782, 3.241, -0.157], 0.028)
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) * 0.648
      rack.patch(pattern(i + 3), 13, 5, (a, b) => [
        u + (a - 0.5) * 0.626,
        3.262 - (1 - b) * (1.116 + 0.066 * sin(a * PI * 3)),
        0.066 * cos(a * TAU * 2.713) - 0.167,
      ])
      rack.box(0xcdb98e, u, 3.262, -0.152, 0.056, 0.154, 0.122)
    }
    mannequin(p, d * 4.173, 1.304, -d * 0.328, d > 0 ? 0 : 1)
    mannequin(p, d * 4.664, -0.906, -d * 0.418, d > 0 ? 4 : 5)
    plant(p, d * 5.302, 0, 2.956, 1.795, 0, 1)
  }
}
