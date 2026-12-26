import { PI, TAU, sin, cos, clamp } from '../craft.js'
import { luminous } from './model.js'
import { chinaSign, patina, printPaper } from './surfaces.js'
import { clock, drawers, radio, counter, shelving, stool, oak, umber, timber } from './rooms.js'
import { brass, iron, lit, curtains, bulb } from './details.js'
import { plant } from './flora.js'

const black = 0x2d2527,
  white = 0xf9dbab,
  crimson = 0x8d2633
function portrait(root, x, y, z, w, k, yaw = 0, rz = 0) {
  const a = root.part('Oak_frame_' + k, x, y, z, yaw)
  a.roll.z = rz
  a.box(patina('wood', k % 2 ? umber : 0xb16c33), 0, 0, 0, w, w * 0.76, 0.091)
  a.box(brass, 0, 0, 0.047, w * 0.929, w * 0.693, 0.029)
  a.rect(printPaper(k, k % 3 !== 0), 0, 0, 0.067, w * 0.899, w * 0.656)
  a.shade(0, -0.136, -0.126, w * 0.8, w * 0.638, 0.41, 0.738)
  return a
}
function lens(a, x, y, z, s = 1) {
  const m = a.part('Lens', x, y, z, 0, s)
  for (let i = 0; i < 6; i++) {
    const r = [0.203, 0.217, 0.197, 0.219, 0.186, 0.192][i]
    m.cyl(i % 2 ? black : brass, 0, 0, i * 0.051, r, 0.056, r, 19, PI / 2)
  }
  m.cyl(0x1d3543, 0, 0, 0.293, 0.157, 0.024, 0.156, 22, PI / 2)
  m.ring(0x1c212a, 0, 0, 0.315, 0.144, 0.031)
  m.ring(0x627280, 0, 0, 0.314, 0.083, 0.011)
  m.oval(luminous(0xc7f4e4, 0.9), -0.049, 0.066, 0.322, 0.031, 0.015, 0.012, 0, 0, 0.562)
}
function rangefinder(p, x, y, z, s, yaw) {
  const a = p.part('Rangefinder', x, y, z, yaw, s)
  a.bevel(black, 0, 0.201, 0, 0.681, 0.366, 0.276, 0.039)
  a.bevel(0xd0bea4, 0, 0.377, 0, 0.709, 0.104, 0.304, 0.022)
  a.box(0xbba187, 0, 0.052, 0, 0.683, 0.051, 0.286)
  a.box(0x3a585f, 0.172, 0.387, 0.157, 0.142, 0.076, 0.031)
  a.cyl(brass, -0.231, 0.466, 0, 0.054, 0.078, 0.053, 11)
  a.cyl(iron, 0.217, 0.448, 0, 0.078, 0.06, 0.078, 12)
  lens(a, -0.031, 0.215, 0.17, 0.89)
  a.shade(0, 0.009, 0, 0.638, 0.167, 0.364)
}
function studioCamera(root, x, z) {
  const a = root.part('Studio_camera', x, 0, z, -0.521)
  const wood = patina('wood-upright', 0x9b5e36)
  for (let j = 0; j < 3; j++) {
    const t = (TAU * j) / 3 + PI
    const dx = sin(t),
      dz = cos(t)
    a.rod(wood, [dx * 0.574, 0, dz * 0.574], [dx * 0.162, 1.409, dz * 0.162], 0.046, 0.086, 6)
    a.rod(brass, [dx * 0.536, 0.132, dz * 0.536], [dx * 0.46, 0.396, dz * 0.46], 0.05, 0.056, 6)
    a.rod(umber, [dx * 0.45, 0.478, dz * 0.45], [0, 0.751, 0], 0.021)
    a.shade(dx * 0.574, 0, dz * 0.574, 0.174, 0.147, 0.169)
  }
  a.cyl(iron, 0, 1.388, 0, 0.34, 0.109, 0.34, 16)
  a.cyl(brass, 0, 1.459, 0, 0.205, 0.064, 0.206, 16)
  a.box(timber, 0, 1.537, 0.053, 0.914, 0.113, 1.026)
  for (const d of [-1, 1]) {
    a.box(wood, 0, 1.921, d * 0.361, 0.852, 0.747, 0.108)
    a.box(0xbd7d47, 0, 1.922, d * 0.419, 0.741, 0.636, 0.039)
    a.box(brass, d * 0.361, 1.911, 0.443, 0.043, 0.672, 0.055)
    for (const h of [-1, 1]) a.oval(brass, d * 0.337, 1.919 + h * 0.275, 0.469, 0.031)
  }
  for (let i = 0; i < 10; i++) {
    const w = i % 2 ? 0.692 : 0.783
    a.box(i % 2 ? black : 0x493438, 0, 1.925, -0.286 + i * 0.063, w, w - 0.042, 0.065)
  }
  lens(a, 0, 1.942, 0.462, 1.163)
  a.box(iron, 0.261, 2.343, 0.242, 0.187, 0.129, 0.203)
  a.rect(0x799699, 0.261, 2.348, 0.348, 0.147, 0.074)
  a.wire(
    black,
    [
      [-0.344, 1.941, 0.454],
      [-0.712, 1.605, 0.247],
      [-0.752, 0.976, 0.138],
      [-0.581, 0.795, 0.324],
      [-0.434, 1.112, 0.543],
    ],
    0.014,
  )
  a.cyl(0x52443a, -0.43, 1.106, 0.559, 0.068, 0.19, 0.077, 9, 0.547)
  a.shade(0, 0, 0, 0.914, 0.369, 0.935, 0.467)
  const shutter = a.part('Flash', 0, 2.008, 0.823)
  shutter.oval(lit, 0, 0, 0, 0.151, 0.158, 0.039)
  shutter.halo(0, 0, 0.079, 4.464, 0xfff5cc, 1)
  a.motion((s) => {
    const t = Math.min(s.t - s.detailAt, s.t - s.printAt)
    shutter.g.visible = t >= 0 && t < 0.271
    shutter.g.scale.setScalar(clamp(1 - t * 3.567, 0.012, 1))
  })
}
function dryLine(p, x, y, z, w, phase) {
  const a = p.part('Drying_line', x, y, z)
  const h = (u) => -0.379 * sin(u * PI)
  a.wire(
    0x3b2c22,
    Array.from({ length: 9 }, (_, i) => [(i / 8 - 0.5) * w, h(i / 8), 0]),
    0.016,
  )
  for (const d of [-1, 1]) a.rod(brass, [d * w * 0.5, 0, 0], [d * w * 0.5, 0, -0.54], 0.024)
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6
    const photo = a.part('Drying_' + i, (u - 0.5) * w, h(u), 0.011)
    photo.roll.z = 0.077 * cos(i + phase)
    photo.rect(printPaper(phase + i, i % 3 !== 1), 0, -0.254, 0, 0.691, 0.496)
    photo.box(oak, -0.002, 0.001, 0.015, 0.047, 0.174, 0.046)
    photo.motion((s, t) => (photo.roll.x = 0.039 + 0.107 * cos(t * 1.379 + i)))
  }
}
function studioBackdrop(p) {
  const a = p.part('Portrait_corner', 4.332, 0, -3.471)
  a.box(patina('cloth', 0x605851), 0, 2.324, -0.436, 3.039, 4.243, 0.077)
  a.cyl(0x835e38, 0, 4.423, -0.225, 0.089, 3.488, 0.091, 13, 0, 0, PI / 2)
  for (const d of [-1, 1]) {
    curtains(a, d * 1.222, 2.316, -0.259, 0.942, 4.215, crimson, -d)
    stool(a, d * 0.416, 0.135, 0xa56e45, true, -d * 0.24)
  }
  portrait(a, 0, 2.974, -0.287, 1.343, 3)
  a.rect(chinaSign('证件照 · 合影', 4.68, '#f5e5be', '#833f37'), 0, 1.927, -0.235, 1.516, 0.318)
}

export function studio(p) {
  const front = counter(p, -0.183, -2.698, 5.382, 0x563734, 0x93573d)
  front.rect(chinaSign('快照 · 彩扩', 5.1, '#fae0a2', '#9a3124'), 0, 0.544, 0.664, 2.183, 0.42)
  rangefinder(front, -1.643, 1.155, 0.014, 1.249, 0.156)
  for (let i = 0; i < 4; i++) {
    front.cyl(i % 2 ? 0xeac343 : 0x4c806d, -2.424 + i * 0.15, 1.284, 0.316, 0.073, 0.256, 0.073, 10)
    front.cyl(black, -2.424 + i * 0.15, 1.423, 0.317, 0.081, 0.035, 0.081, 10)
  }
  // Two trays and one print rising out of the developer. The full-size
  // exposure displayed by the game comes from its captured street frame.
  for (const i of [-1, 1]) {
    const x = 0.297 + i * 0.578
    front.box(0xc8c0a9, x, 1.192, 0.127, 1.099, 0.083, 0.849)
    front.box(i > 0 ? 0x724735 : 0x48615e, x, 1.242, 0.127, 1.047, 0.026, 0.802)
    for (const d of [-1, 1]) {
      front.box(white, x + d * 0.544, 1.252, 0.127, 0.037, 0.078, 0.836)
      front.box(white, x, 1.252, 0.127 + d * 0.406, 1.097, 0.078, 0.038)
    }
  }
  const contact = front.part('Developed_print', 0.861, 1.264, 0.151)
  contact.rect(printPaper(0, false), 0, 0, 0, 0.927, 0.674, -PI / 2)
  contact.motion((s) => {
    const t = clamp((s.t - s.printAt) / 1.586, 0, 1)
    contact.g.visible = s.printAt > 0
    contact.pos.y = 1.297 + 0.322 * t
    contact.roll.x = 0.617 * t
  })
  front.rect(printPaper(2), -0.232, 1.266, 0.103, 0.863, 0.624, -PI / 2, 0.071)
  front.cyl(black, 2.014, 1.211, 0, 0.342, 0.117, 0.37, 18)
  front.box(iron, 2.011, 1.723, -0.204, 0.056, 1.111, 0.066)
  front.box(black, 2.018, 2.142, 0.025, 0.09, 0.087, 0.546)
  front.cyl(0x584939, 2.012, 1.943, 0.224, 0.152, 0.38, 0.18, 12)
  front.cyl(luminous(0xf04928, 0.79), 2.012, 1.729, 0.223, 0.133, 0.107, 0.133, 14)
  front.light(1.86, 1.644, 0.139, 2.54, 1.876, 0xff3f19)
  front.halo(1.876, 1.719, 0.253, 1.877, 0xfa4119, 0.591)
  const rack = shelving(p, 0.955, 1.398, -3.809, 2.846, 1.897, 0.596, 3, 3)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const u = (i - 1) * 0.959,
        v = j * 0.632 + 0.034
      if ((i + j) % 2) rangefinder(rack, u, v, -0.067, 0.971, 0.143)
      else
        for (let k = 0; k < 5; k++) {
          const h = 0.238 + rack.world.rand() * 0.246
          rack.box(
            [0x663d3d, 0xa0653a, 0xd79431, 0x2f5e58][(j + k) % 4],
            u + (k - 2) * 0.154,
            v + h * 0.5,
            0,
            0.132,
            h,
            0.355,
          )
          rack.box(white, u + (k - 2) * 0.154, v + 0.107, 0.186, 0.077, 0.124, 0.016)
        }
    }
  drawers(p, 0.963, 0, -3.792, 2.965, 1.405, 0.57, 3, 3)
  dryLine(p, 0.287, 4.361, -3.282, 5.47, 1)
  clock(p, -5.713, 3.581, -4.011, 0.978)
  studioBackdrop(p)
  studioCamera(p, 4.467, -1.099)
  const chest = drawers(p, -4.57, 0, -3.013, 2.368, 0.966, 1.451, 3, 2)
  portrait(chest, 0.357, 0.976 + 0.401, 0.04, 1.074, 4, -0.126, 0.069)
  radio(chest, -0.674, 0.989, 0.061, 0.369, 0.914)
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++)
        portrait(
          p,
          d * 5.941,
          2.28 + 1.277 * j,
          -2.391 + i * 1.976,
          1.456,
          (i + 3 * j + (d > 0 ? 1 : 0)) % 8,
          (-d * PI) / 2,
        )
    const chest = drawers(p, d * 5.131, 0, 1.373, 1.452, 0.913, 1.219, 2, 2)
    plant(chest, 0.303 * d, 0.955, -0.161, 1.323, 0, 1)
    portrait(chest, -0.239 * d, 1.314, 0.204, 0.841, d > 0 ? 5 : 3, -0.42 * d)
    plant(p, d * 5.175, 0, 2.806, 2.086, 0, 1)
  }
  bulb(p, 3.249, 5.189, -3.51, 1.14, 0x6b473b, 0.228)
  stool(p, -4.74, -0.627, 0x9e4536, true, 0.516)
  stool(p, -4.041, -1.423, 0xc99052, true, 0.317)
  p.box(0x582a24, -3.656, 4.529, -3.801, 3.163, 0.56, 0.135)
  p.rect(chinaSign('拾光照相馆', 5.16, '#752420', '#ffdfa8'), -3.653, 4.529, -3.727, 3.056, 0.495)
}
