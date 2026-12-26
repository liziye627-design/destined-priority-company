import { T, group, box, cyl, line, sin, cos, PI, material } from '../craft.js'
import { joint, puff, loop, flower, crescent, bow, sides, cream, white, ink, cocoa,
  red, pink, honey, leaf, mint, navy, brass, steel, gleam, dark } from './sewing.js'
import { span } from './wardrobe.js'

function camera(g, right, left) {
  box(g, steel, 0, 0, 0, 0.46, 0.299, 0.177, 0.032)
  box(g, ink, 0, -0.021, 0, 0.462, 0.196, 0.184, 0.017)
  box(g, steel, 0, 0.149, 0.001, 0.151, 0.09, 0.146, 0.022)
  box(g, dark, 0.144, 0.111, 0.089, 0.084, 0.041, 0.012)
  cyl(g, red, -0.136, 0.154, -0.021, 0.037, 0.04, 0.037, 14)
  cyl(g, ink, 0, -0.012, 0.124, 0.137, 0.113, 0.138, 24).rotation.x = PI / 2
  for (const z of [0.109, 0.151, 0.188]) loop(g, z === 0.151 ? brass : steel, 0, -0.012, z, 0.122, 0.012)
  puff(g, material(0x165664, 'bead'), 0, -0.012, 0.182, 0.102, 0.102, 0.036, 24)
  puff(g, material(0x12263a, 'bead'), 0, 0.001, 0.203, 0.079, 0.074, 0.021, 18)
  puff(g, gleam, 0.032, 0.031, 0.225, 0.018)
  puff(g, 0x83efe9, -0.029, -0.072, 0.212, 0.025, 0.009, 0.004)
  loop(g, red, 0.231, 0.029, 0.056, 0.061, 0.009).scale.x = 0.52
  const cloth = group(right.hand, 0.058, 0, -0.017)
  puff(cloth, 0xd4e3f0, 0, 0, 0, 0.075, 0.077, 0.029)
  box(cloth, 0xabcae2, -0.035, -0.068, 0.006, 0.108, 0.161, 0.03, 0.014).rotation.z = -0.423
  return (t, walk, beat) => {
    g.position.set(0, 0.588 + 0.063 * beat, 0.364)
    g.rotation.x = -0.074 - 0.23 * beat
    left.reach(0.232, 0.519 + beat * 0.073, 0.402)
    right.reach(-0.258 + beat * (0.154 + 0.04 * cos(t * 10)), 0.58 + beat * (0.101 + 0.048 * sin(t * 10)),
      0.424 + 0.17 * beat)
  }
}

function sketchbook(g, right, left) {
  box(g, 0x964827, 0, 0, -0.014, 0.463, 0.478, 0.066, 0.016)
  box(g, cream, 0, 0.004, 0.009, 0.448, 0.46, 0.059, 0.012)
  box(g, 0xedb970, 0, 0.004, 0.039, 0.451, 0.465, 0.023, 0.01)
  for (let k = -3; k <= 3; k++)
    loop(g, navy, k * 0.056, 0.231, 0.004, 0.053, 0.009, false, 16).rotation.y = PI / 2
  for (const s of sides) {
    box(g, cocoa, 0.133 + s * 0.03, 0.213, 0.064, 0.034, 0.104, 0.018).rotation.z = -0.1
    box(g, brass, 0.133 + s * 0.03, 0.21, 0.074, 0.034, 0.022, 0.008)
    line(g, navy, [[s * 0.189, -0.049, 0.056], [s * 0.111, 0.074, 0.056],
      [s * 0.05, 0.012, 0.056], [0, 0, 0.056]], 0.007)
    box(g, navy, s * 0.111, -0.005, 0.056, 0.017, 0.181, 0.01)
  }
  box(g, navy, 0, -0.043, 0.056, 0.385, 0.017, 0.01)
  flower(g, -0.128, 0.133, 0.053, 0.058, pink)
  const pencil = group(left.hand, 0.017, 0.017, 0.037)
  pencil.rotation.z = -0.28
  cyl(pencil, honey, 0, 0.047, 0, 0.022, 0.357, 0.022, 6)
  cyl(pencil, cream, 0, 0.247, 0, 0.007, 0.047, 0.022, 6)
  puff(pencil, ink, 0, 0.273, 0, 0.008)
  return (t, walk, beat) => {
    const y = 0.59 + 0.267 * beat, z = 0.333 + 0.182 * beat
    g.position.set(-0.033 + 0.036 * beat, y, z)
    g.rotation.set(-0.13 + 0.057 * beat, 0.04, 0.143 - 0.095 * beat)
    right.reach(-0.188, y - 0.147, z + 0.083)
    left.reach(0.194, y + 0.024, z + 0.062)
  }
}

function bouquet(g, right, left, skin) {
  for (let j = -2; j <= 2; j++) {
    const a = j * 0.556
    const x = 0.233 * sin(a), y = 0.284 * cos(a)
    line(g, leaf, [[0, -0.19, 0], [0, 0, 0], [x, y, -0.038]], 0.014)
    puff(g, j % 2 ? leaf : mint, x, y - 0.025, -0.062, 0.072, 0.155, 0.033).rotation.z = -a
  }
  for (const [x, y, r] of [[-0.149, 0.156, 0.094], [0.027, 0.244, 0.097], [0.138, 0.132, 0.087], [-0.012, 0.119, 0.116]])
    flower(g, x, y, 0.037 + r * 0.52, r).rotation.set(-0.37, x * 2.5, x)
  bow(g, -0.014, -0.03, 0.089, 0.087, honey, 0xe08c36)
  puff(left.hand, skin, -0.027, 0.103, 0.025, 0.042, 0.092, 0.044).rotation.z = 0.255
  return (t, walk, beat) => {
    g.position.set(-0.104, 0.537 + 0.039 * beat, 0.388)
    g.rotation.z = 0.391 + beat * 0.13
    right.reach(-0.161, 0.472 + 0.044 * beat, 0.445)
    left.reach(0.194 - beat * 0.113, 0.593 + beat * 0.414, 0.334 + beat * 0.102)
  }
}

function hoop(g, right, left) {
  const cloth = group(g, -0.068, 0.578, 0.378)
  cloth.rotation.set(-0.52, -0.058, -0.182)
  cyl(cloth, cream, 0, 0, 0, 0.214, 0.054, 0.214, 28).rotation.x = PI / 2
  loop(cloth, cocoa, 0, 0, 0, 0.219, 0.026)
  loop(cloth, 0xefaa57, 0, 0, 0.014, 0.224, 0.015)
  box(cloth, brass, 0, 0.237, 0, 0.073, 0.035, 0.047, 0.009)
  for (const s of sides)
    puff(cloth, leaf, 0.089 * s, -0.052, 0.028, 0.04, 0.091, 0.019).rotation.z = -s * 0.79
  flower(cloth, 0, 0.015, 0.033, 0.094, 0xeb6859, 0xffbcab)
  cyl(left.hand, steel, -0.046, 0.077, 0.025, 0.034, 0.062, 0.041, 16).rotation.z = -0.267
  const eye = new T.Vector3(-0.087, 0.106, 0.076)
  line(left.hand, steel, [eye.toArray(), [-0.031, 0.039, 0.08], [0.027, -0.036, 0.087]], 0.007)
  loop(left.hand, steel, eye.x, eye.y, eye.z, 0.012, 0.005, false, 12)
  // Keep both endpoints of the red thread fixed to the hoop and the needle.
  const thread = joint(g, 'Silk')
  line(thread, red, [[0, 0, 0], [0.045, 0.52, 0.027], [0, 1, 0]], 0.007)
  const start = new T.Vector3(0.031, 0.044, 0.071).applyEuler(cloth.rotation).add(cloth.position)
  const end = new T.Vector3()
  return (t, walk, beat) => {
    left.reach(0.191 + beat * 0.175, 0.632 + beat * 0.257, 0.421 - beat * 0.066)
    right.reach(-0.257, 0.526, 0.399)
    end.copy(left.hand.position).add(eye)
    span(thread, start, end)
  }
}

function ticket(g, right, left) {
  box(g, honey, 0, 0, 0, 0.24, 0.323, 0.033, 0.013)
  box(g, red, 0, 0.069, 0.017, 0.24, 0.031, 0.008)
  puff(g, navy, 0, 0.117, 0.018, 0.019, 0.019, 0.006)
  for (const s of sides) {
    box(g, navy, 0.053 * s, -0.019, 0.023, 0.067, 0.025, 0.009).rotation.z = s * 0.22
    box(g, navy, 0.021 * s, 0.015, 0.022, 0.012, 0.04, 0.014)
  }
  box(g, navy, 0, -0.026, 0.023, 0.099, 0.027, 0.009)
  box(g, navy, 0, 0.023, 0.023, 0.111, 0.011, 0.009)
  for (let k = -3; k <= 3; k++) box(g, cocoa, k * 0.029, -0.089, 0.023, 0.016, 0.007, 0.007)
  return (t, walk, beat, step) => {
    g.position.set(0.246 + beat * 0.066, 0.64 + beat * 0.123, 0.383 + 0.16 * beat)
    g.rotation.set(-0.125, 0.08, 0.16 + 0.12 * beat)
    left.reach(g.position.x + 0.08, g.position.y - 0.128, g.position.z + 0.021)
    right.reach(-0.389 - 0.096 * sin(PI * beat), 0.413 + 1.072 * beat, 0.09 + 0.337 * beat + 0.19 * step, 0.094 * beat)
  }
}

function coffee(g, right, left) {
  cyl(g, white, 0, 0, 0, 0.144, 0.314, 0.103, 22)
  cyl(g, 0x905136, 0, 0.013, 0, 0.139, 0.148, 0.119, 22)
  cyl(g, cream, 0, 0.178, 0, 0.138, 0.052, 0.154, 24)
  loop(g, white, 0, 0.154, 0, 0.151, 0.014, true)
  loop(g, white, 0, 0.205, 0, 0.111, 0.008, true)
  puff(g, cocoa, 0, 0.211, 0.091, 0.031, 0.004, 0.01)
  crescent(g, 0, 0.013, 0.136, 0.048)
  return (t, walk, beat) => {
    const y = 0.598 + beat * 0.198 + 0.009 * sin(t * 2.47)
    const z = 0.434 + beat * 0.082
    g.position.set(0.011, y, z)
    right.reach(-0.137, y + 0.029, z + 0.059)
    left.reach(0.155, y - 0.018, z + 0.067)
  }
}

const makers = [camera, sketchbook, bouquet, hoop, ticket, coffee]
export function belongings(body, i, hands, profile) {
  const keepsake = joint(body, 'Keepsake')
  return makers[i](keepsake, ...hands, profile.skin)
}
