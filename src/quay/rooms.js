import { T, PI, sin, cos, TAU } from '../craft.js'
import { luminous, mapped } from './model.js'
import { paving, texture, patina, poster } from './surfaces.js'
import { bulb, curtains, brass, iron } from './details.js'
import { plant, trailing } from './flora.js'

export const timber = 0x794527,
  umber = 0x4b3026,
  oak = 0xb17447
const wallX = 6.27,
  wallZ = -4.16
export function clock(root, x, y, z, s = 1) {
  const p = root.part('Pendulum_clock', x, y, z, 0, s)
  const face = texture('Clock dial', 256, 256, (c, w, h) => {
    c.fillStyle = '#fae5b4'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#493730'
    c.font = '700 27px Georgia'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.translate(128, 128)
    for (let j = 1; j <= 60; j++) {
      const a = (TAU * j) / 60
      if (j % 5 === 0) c.fillText('' + j / 5, sin(a) * 91, -cos(a) * 91)
      c.save()
      c.rotate(a)
      c.fillRect(-1.5, 111, j % 5 ? 2 : 4, j % 5 ? 6 : 11)
      c.restore()
    }
  })
  p.cyl(umber, 0, 0, 0, 0.392, 0.154, 0.382, 28, PI / 2)
  p.ring(brass, 0, 0, 0.076, 0.36, 0.022, 0, 0, 0, 28)
  p.add(mapped(face, 0xffffff, 0.43), new T.CircleGeometry(0.34, 32).translate(0, 0, 0.084))
  p.rod(0x4a241d, [0, 0, 0.102], [-0.118, -0.115, 0.102], 0.021)
  p.rod(0x4a241d, [0, 0, 0.105], [0.044, -0.248, 0.105], 0.013)
  const second = p.part('Second_hand', 0, 0, 0.115)
  second.box(0xd03927, 0, 0.089, 0, 0.012, 0.352, 0.016)
  p.oval(brass, 0, 0, 0.13, 0.036)
  p.motion((s, t) => (second.roll.z = (-Math.floor(t) * TAU) / 60))
  p.shade(0, -0.067, -0.12, 0.667, 0.661, 0.275)
}
export function fan(root, x, y, z, yaw = 0, s = 1) {
  const a = root.part('Sea_breeze_fan', x, y, z, yaw, s)
  const jade = 0x6eaca1
  a.oval(jade, 0, 0.063, 0, 0.332, 0.091, 0.264)
  a.oval(0xeed5a0, 0, 0.099, 0.123, 0.253, 0.043, 0.114)
  for (let j = -1; j <= 1; j++)
    a.box(j === 1 ? 0xc44737 : 0x863726, 0.092 * j, 0.152, 0.12, 0.056, 0.027, 0.075)
  a.cyl(jade, 0, 0.413, -0.041, 0.065, 0.649, 0.114, 9)
  a.cyl(jade, 0, 0.741, -0.044, 0.137, 0.317, 0.113, 12, PI / 2)
  const rot = a.part('Fan_blades', 0, 0.746, 0.111)
  for (let i = 0; i < 3; i++) {
    const f = (i * TAU) / 3
    rot.oval(0x66a0a4, 0.171 * cos(f), 0.171 * sin(f), 0, 0.18, 0.102, 0.032, 0.456, 0, f + 0.18)
  }
  for (const [r, b] of [
    [0.381, 0.138],
    [0.351, 0.204],
    [0.223, 0.232],
    [0.124, 0.235],
  ])
    a.ring(0x927657, 0, 0.741, b, r, 0.012, 0, 0, 0, 24)
  for (let j = 0; j < 15; j++) {
    const t = (j * TAU) / 15
    a.wire(
      0xb68767,
      [
        [0.084 * cos(t), 0.741 + 0.084 * sin(t), 0.232],
        [0.326 * cos(t), 0.741 + 0.326 * sin(t), 0.207],
        [0.384 * cos(t), 0.741 + 0.384 * sin(t), 0.129],
        [0.314 * cos(t), 0.741 + 0.314 * sin(t), 0.054],
      ],
      0.008,
      5,
      4,
    )
  }
  a.cyl(jade, 0, 0.741, 0.223, 0.111, 0.068, 0.121, 14, PI / 2)
  a.cyl(brass, 0, 0.741, 0.257, 0.065, 0.008, 0.066, 14, PI / 2)
  a.motion((s, t) => (rot.roll.z = -t * (s.effects?.includes('wind') ? 12.66 : 3.7)))
  a.shade(0, 0, 0, 0.565, 0.17, 0.452)
}
export function radio(p, x, y, z, ry = 0, s = 1) {
  const a = p.part('Transistor_radio', x, y, z, ry, s)
  a.bevel(patina('wood', 0x9d5a34), 0, 0.288, 0, 0.957, 0.553, 0.42, 0.047)
  a.box(0xddb06b, 0, 0.278, 0.214, 0.849, 0.446, 0.047)
  a.box(0x342921, -0.162, 0.274, 0.243, 0.435, 0.356, 0.028)
  for (let i = 0; i < 9; i++) a.box(0xa28a63, -0.349 + i * 0.047, 0.279, 0.264, 0.016, 0.354, 0.022)
  for (const u of [0.134, 0.316]) {
    a.cyl(umber, u, 0.187, 0.264, 0.064, 0.08, 0.063, 14, PI / 2)
    a.ring(brass, u, 0.187, 0.305, 0.05, 0.012)
  }
  a.box(luminous(0xc7db98, 0.7), 0.227, 0.379, 0.247, 0.306, 0.125, 0.029)
  for (let i = 0; i < 11; i++)
    a.box(umber, 0.099 + i * 0.025, 0.4, 0.266, 0.006, 0.021 + 0.023 * (i % 2), 0.018)
  a.box(0xc43322, 0.176, 0.363, 0.268, 0.012, 0.086, 0.009)
  a.wire(
    iron,
    [
      [-0.28, 0.532, 0],
      [-0.244, 0.664, 0],
      [0.216, 0.664, 0],
      [0.281, 0.538, 0],
    ],
    0.017,
  )
  a.rod(0x999582, [0.312, 0.516, -0.12], [0.797, 1.134, -0.12], 0.012)
  a.shade(0, 0, 0, 0.739, 0.178, 0.413)
}
export function shelving(root, x, y, z, w, h, depth, cols, rows, tint = 0x90603d, yaw = 0) {
  const a = root.part('Display_shelves', x, y, z, yaw)
  const wood = patina('wood', tint)
  a.box(patina('wood-upright', 0x583824), 0, h * 0.5, -depth * 0.47, w, h, 0.071)
  for (let j = 0; j <= cols; j++) a.box(wood, (j / cols - 0.5) * w, h * 0.5, 0, 0.067, h, depth)
  for (let j = 0; j <= rows; j++) {
    a.box(wood, 0, (j * h) / rows, 0, w + 0.127, 0.068, depth + 0.071)
    a.box(0xba8553, 0, (j * h) / rows, depth * 0.5 + 0.029, w + 0.124, 0.047, 0.039)
  }
  a.box(0xaa7349, 0, h + 0.064, 0, w + 0.186, 0.096, depth + 0.145)
  a.shade(0, 0.01, 0, w * 0.86, 0.382, depth * 1.64, 0.862)
  return a
}
export function drawers(p, x, y, z, w, h, d, cols, rows, tint = timber) {
  const a = p.part('Chest_of_drawers', x, y, z)
  a.box(0x462920, 0, h * 0.511, 0, w, h * 0.939, d)
  const wood = patina('wood', tint)
  const dw = (w - 0.09) / cols,
    dh = (h - 0.133) / rows
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const u = dw * (i - (cols - 1) / 2),
        v = 0.083 + dh * (j + 0.5)
      a.box(wood, u, v, d * 0.5, dw - 0.019, dh - 0.021, 0.103)
      if (dh > 0.488) {
        a.box(0x583528, u, v, d * 0.5 + 0.06, dw - 0.112, dh - 0.121, 0.029)
        a.box(wood, u, v, d * 0.5 + 0.081, dw - 0.153, dh - 0.154, 0.026)
      }
      a.box(0x704126, u, v, d * 0.5 + 0.094, 0.149, 0.076, 0.024)
      a.oval(brass, u, v, d * 0.5 + 0.132, 0.062, 0.037, 0.043)
    }
  a.box(wood, 0, h - 0.021, 0, w + 0.093, 0.084, d + 0.199)
  a.shade(0, 0, 0, w * 0.93, 0.234, d)
  return a
}
export function table(root, x, z, w, d, h, yaw = 0, color = oak) {
  const p = root.part('Work_table', x, 0, z, yaw)
  const wood = patina('wood', color)
  p.bevel(wood, 0, h - 0.059, 0, w, 0.118, d, 0.029)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const x = i * (w * 0.5 - 0.148),
        z = j * (d * 0.5 - 0.137)
      p.box(0x7c472b, x, h / 2 - 0.048, z, 0.112, h - 0.096, 0.109)
      p.shade(x, 0, z, 0.239, 0.22, 0.229, 0.886)
    }
  p.box(0x783f27, 0, h - 0.18, 0, w - 0.172, 0.143, d - 0.187)
  p.shade(0, 0, 0, w * 0.871, 1.13, d, 0.656)
  return p
}
export function stool(root, x, z, c = 0x9a4432, back = false, ry = 0) {
  const a = root.part(back ? 'Chair' : 'Footstool', x, 0, z, ry)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const t = j < 0 && back ? 1.124 : 0.492
      a.rod(0x6f4229, [i * 0.214, 0.002, j * 0.203], [i * 0.159, t, j * 0.164], 0.039, 0.034)
    }
  if (back) {
    a.bevel(patina('wood', oak), 0, 0.478, 0, 0.571, 0.104, 0.578, 0.045)
    a.bevel(patina('wood', c), 0, 1.032, -0.174, 0.556, 0.249, 0.081, 0.026)
  } else {
    a.cyl(umber, 0, 0.489, 0, 0.297, 0.077, 0.302, 16)
    a.cyl(c, 0, 0.548, 0, 0.291, 0.063, 0.304, 16)
    a.ring(0x906939, 0, 0.177, 0, 0.273, 0.027, PI / 2)
  }
  a.shade(0, 0, 0, 0.586, 0.399, 0.537, 0.724)
}
export function counter(root, x, z, w, primary, accent, style = 'wood') {
  const p = root.part('Service_counter', x, 0, z)
  const wood = patina('wood', primary),
    upright = patina('wood-upright', accent)
  p.box(wood, 0, 0.518, 0, w, 0.983, 1.088)
  p.box(umber, 0, 0.099, 0, w + 0.047, 0.169, 1.161)
  const num = Math.ceil(w / 0.392)
  for (let i = 0; i < num; i++) {
    const u = (i / num - 0.5) * w + (0.5 * w) / num
    p.box(upright, u, 0.552, 0.571, w / num - 0.018, 0.798, 0.086)
  }
  for (let i = 0; i <= 4; i++) p.box(wood, (i / 4 - 0.5) * (w - 0.107), 0.547, 0.596, 0.119, 0.862, 0.108)
  p.box(wood, 0, 0.943, 0, w + 0.074, 0.125, 1.299)
  p.box(0xdda563, 0, 0.974, 0.637, w + 0.119, 0.043, 0.059)
  p.bevel(style === 'wood' ? wood : patina('stucco', 0xf9ddb5), 0, 1.078, 0, w + 0.243, 0.146, 1.393, 0.029)
  p.shade(0, 0.023, 0, w * 0.846, 0.438, 1.414, 0.83)
  return p
}

const palettes = {
  noodles: {
    walls: 0xefd4a7,
    boards: 0x739685,
    poles: 0x754324,
    curtains: 0xc06537,
    lamp: 0x5f8d80,
    window: 3.034,
    width: 3.875,
  },
  florist: {
    walls: 0xf2dbb0,
    boards: 0x77998a,
    poles: 0x477563,
    curtains: 0xffd6a4,
    lamp: 0xd37848,
    window: -1.122,
    width: 4.273,
  },
  post: {
    walls: 0xc5a784,
    boards: 0x845046,
    poles: 0x432e2a,
    curtains: 0x943a3d,
    lamp: 0x434849,
    window: -3.65,
    width: 3.041,
  },
  tailor: {
    walls: 0xf2d4b5,
    boards: 0x995953,
    poles: 0x70402d,
    curtains: 0x749598,
    lamp: 0x477d75,
    window: -0.173,
    width: 4.164,
  },
}
// In portrait or aerial views the camera can see past the cutaway. A matte
// around the open window keeps the river inside the window reveal.
export function windowMatte(key) {
  const { window: x, width: w } = palettes[key]
  const cut = new T.Shape()
  cut.moveTo(-98, -92)
  cut.lineTo(-98, 94)
  cut.lineTo(98, 94)
  cut.lineTo(98, -92)
  cut.closePath()
  const hole = new T.Path(),
    left = x - w / 2 - 0.094,
    right = x + w / 2 + 0.094
  hole.moveTo(left, 1.526)
  hole.lineTo(right, 1.526)
  hole.lineTo(right, 4.122)
  hole.lineTo(left, 4.122)
  hole.closePath()
  cut.holes.push(hole)
  const mesh = new T.Mesh(
    new T.ShapeGeometry(cut),
    new T.MeshBasicMaterial({ color: 0x172a36, side: T.DoubleSide, toneMapped: false }),
  )
  mesh.name = 'Beyond_cutaway'
  mesh.position.z = wallZ - 0.26
  return mesh
}

function rearWindow(root, key) {
  const { window: x, width: w, poles, curtains: color } = palettes[key]
  const p = root.part('Open_river_window', x, 2.824, wallZ)
  const frame = patina('wood', poles),
    h = 2.412
  for (const d of [-1, 1]) {
    p.box(frame, 0, h * d * 0.5, 0.061, w + 0.247, 0.135, 0.449)
    p.box(frame, w * d * 0.5, 0, 0.059, 0.134, h + 0.118, 0.462)
  }
  p.box(frame, 0, -h / 2 - 0.083, 0.163, w + 0.433, 0.097, 0.628)
  p.box(poles, 0, 0.636, 0.104, w, 0.069, 0.159)
  // Swing out the centre pair of casements into the river breeze.
  const leaf = w / 4
  for (const side of [-1, 1]) {
    const a = p.part('Casement', side * leaf, -0.277, 0.07, -side * 1.083)
    p.box(frame, leaf * side, 0, 0.065, 0.071, h, 0.157)
    p.box(frame, leaf * side * 0.52, 0.881, 0.058, 0.051, 0.522, 0.128)
    for (const k of [0, 1]) a.box(poles, -k * side * leaf, 0, 0, 0.047, 1.733, 0.074)
    for (const v of [-0.862, 0, 0.864]) a.box(poles, -side * leaf * 0.5, v, 0, leaf, 0.052, 0.071)
    a.box(brass, -side * (leaf - 0.035), -0.147, 0.078, 0.034, 0.169, 0.048)
    curtains(p, (w * 0.487 - 0.067) * side, 0, 0.243, 0.556, h, color, -side)
  }
  p.box(poles, 0, 0.929, 0.088, 0.061, 0.478, 0.158)
  p.rod(brass, [-w * 0.54, 1.367, 0.26], [w * 0.54, 1.367, 0.26], 0.025)
  for (const k of [-1, 1]) p.oval(brass, w * 0.54 * k, 1.367, 0.259, 0.069)
  p.light(0, 0.102, -0.741, 5.726, 1.957, 0x57b4fc)
  p.shade(0, -1.382, 0, w, 0.554, 0.589, 0.662)
  plant(p, -w * 0.337, -1.231, 0.225, 0.728, key === 'post' ? 0 : 0xff7850)
  if (key !== 'post') plant(p, -w * 0.337 + 0.336, -1.234, 0.246, 0.608, 0xffc23c)
  if (key === 'florist') trailing(p, w * 0.296, 1.337, 0.362, 1.217, 5)
}
function boards(p, w, board, beam) {
  const wood = patina('wood-upright', board)
  const n = Math.ceil(w / 0.417)
  for (let j = 0; j < n; j++) {
    const x = ((j + 0.5) / n - 0.5) * w
    p.box(wood, x, 0.687, 0.026, w / n - 0.011, 1.36, 0.081)
  }
  for (const [y, h, t] of [
    [0.111, 0.209, beam],
    [1.392, 0.103, beam],
    [1.309, 0.053, board],
    [4.88, 0.127, beam],
    [5.163, 0.273, beam],
  ])
    p.box(t, 0, y, 0.073, w + 0.018, h, 0.14)
  for (const side of [-1, 1]) p.box(beam, (w * 0.5 - 0.113) * side, 2.616, 0.081, 0.184, 5.262, 0.198)
  p.shade(0, 0, 0.082, w, 0.898, 0.827, 0.849)
  p.shade(0, 4.726, 0.051, w, 0.592, 0.717, 0.689)
}
export function shell(root, key) {
  const { window: x, width: w, walls, boards: tint, poles, lamp } = palettes[key]
  const p = root.part('Cutaway_' + key)
  const plaster = patina('stucco', walls)
  const beam = patina('wood', poles)
  const deep = 8.17
  p.box(0x452d28, 0, -0.217, -0.184, wallX * 2 + 0.438, 0.417, deep + 0.31)
  p.rect(
    paving(true, key === 'post' || key === 'tailor'),
    0,
    -0.003,
    -0.094,
    wallX * 2,
    deep,
    -PI / 2,
    0,
    0,
    56,
    38,
  )
  p.box(beam, 0, -0.219, 3.991, wallX * 2 + 0.51, 0.411, 0.14)
  p.box(0xddad68, 0, -0.081, 4.069, wallX * 2 + 0.53, 0.044, 0.027)
  const back = p.part('Rear_wall', 0, 0, wallZ)
  for (const d of [-1, 1]) {
    const u = x + d * w * 0.5,
      end = d * (wallX + 0.131)
    back.box(plaster, (u + end) / 2, 2.673, -0.113, Math.abs(end - u), 5.346, 0.229)
    const side = p.part('Side_wall', wallX * d, 0, -0.081, (-d * PI) / 2)
    side.box(plaster, 0, 2.673, -0.116, deep + 0.02, 5.346, 0.232)
    boards(side, deep, tint, beam)
    for (const v of [-2.051, 0.346, 2.634]) side.box(beam, v, 2.678, 0.134, 0.163, 5.327, 0.193)
    side.box(tint, 0, 5.336, 0.002, deep + 0.133, 0.099, 0.393)
    const s = d === 1 ? deep * 0.5 : -deep * 0.5
    side.box(beam, s, 2.661, 0, 0.184, 5.327, 0.454)
  }
  // Four slabs surround the aperture. No image is applied across the window.
  back.box(plaster, x, 0.807, -0.113, w, 1.614, 0.229)
  back.box(plaster, x, 4.691, -0.113, w, 1.308, 0.229)
  boards(back, 2 * wallX, tint, beam)
  back.box(tint, 0, 5.336, -0.039, wallX * 2 + 0.539, 0.102, 0.41)
  rearWindow(p, key)
  // The front is open. Joists and hanging lamps only span the rear half.
  for (const z of [-3.47, -1.111]) {
    p.box(beam, 0, 5.161, z, 2 * wallX, 0.217, 0.306)
    for (let d of [-1, 1]) p.rod(0x543628, [d * 6.117, 4.119, z], [d * 5.123, 5.09, z], 0.082, 0.089, 6)
  }
  for (let j = -3; j <= 3; j++) p.box(beam, j * 1.689, 5.224, -2.652, 0.139, 0.174, 3.212)
  for (let i = -1; i <= 1; i++)
    bulb(
      p,
      i ? i * 3.876 : key === 'florist' ? -0.471 : 1.24,
      5.019,
      -1.149,
      i ? 0.963 : 0.769,
      lamp,
      i ? 0.323 : 0.402,
    )
  p.light(0, 3.34, 1.813, 8.211, 0.871, 0xffd899)
  p.light(-4.113, 3.51, 1.57, 5.922, 1.844, 0xffbd72)
  p.light(4.115, 3.531, 1.496, 6.42, 1.466, 0xffbc68)
  const calendar = p.part(
    'Tear_off_calendar',
    key === 'noodles' ? -0.06 : key === 'florist' ? 1.61 : key === 'post' ? -1.341 : 2.52,
    2.418,
    wallZ + 0.114,
  )
  calendar.box(0x744c2c, 0, 0, 0, 0.755, 1.046, 0.064)
  calendar.rect(poster('calendar'), 0, 0, 0.039, 0.711, 0.971)
  calendar.box(brass, 0, 0.474, 0.059, 0.757, 0.04, 0.051)
  calendar.shade(0, -0.13, -0.118, 0.641, 0.828, 0.312)
  return p
}
