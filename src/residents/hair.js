import { T, group, mesh, line, TAU, sin, cos, clamp } from '../craft.js'
import {
  joint, puff, loop, strand, turn, bow, flower, crescent,
  sides, cream, white, red, coral, navy, brass, leaf, mint, thread,
} from './sewing.js'

// A fitted hairline over the forehead, behind the ears and down the nape.
// A full ellipsoid here would poke through the face in profile.
function cap(g, color, fringe, nape, width = 0.515) {
  const columns = 56, rows = 17
  const geo = new T.SphereGeometry(1, columns, rows, 0, TAU, 0, Math.PI - 0.01)
  const v = geo.attributes.position
  for (let j = 0; j <= rows; j++) {
    for (let k = 0; k <= columns; k++) {
      const a = TAU * k / columns
      const front = clamp((cos(a) - 0.07) * 1.4, 0, 1)
      const edge = nape + (fringe - nape) * front * front * (3 - 2 * front)
      const b = Math.acos((edge - 0.027) / 0.488) * Math.min(j, rows - 1) / (rows - 1)
      const radial = sin(b) * (1 + 0.009 * cos(11 * a - 1.5 * b)) * (j === rows ? 0.79 : 1)
      v.setXYZ(j * (columns + 1) + k, width * sin(a) * radial, 0.027 + 0.488 * cos(b), 0.483 * cos(a) * radial - 0.024)
    }
  }
  geo.computeVertexNormals()
  mesh(g, geo, color)
}

function tousle(g) {
  const deep = 0x292334, base = 0x393142, lit = 0x4c4050
  cap(g, deep, 0.206, -0.289)
  for (const s of sides) {
    for (let k = 0; k < 4; k++) {
      const a = 1.32 + k * 0.53
      const x = sin(a) * s, z = cos(a)
      strand(g, k % 2 ? deep : base,
        [[x * 0.24, 0.363, z * 0.26], [x * 0.405, 0.226, z * 0.423 - 0.02],
          [x * 0.462, 0.061, z * 0.482 - 0.01], [x * 0.528, -0.035, z * 0.54 - 0.034]],
        [0.064, 0.122, 0.104, 0.002])
    }
    strand(g, base, [[0, 0.427, 0.025], [0.245 * s, 0.408, 0.173], [0.484 * s, 0.223, 0.142],
      [0.592 * s, 0.195, 0.098]], [0.087, 0.125, 0.071, 0.002])
    strand(g, deep, [[0.365 * s, 0.235, 0.21], [0.448 * s, 0.078, 0.168], [0.418 * s, -0.122, 0.176]],
      [0.076, 0.084, 0.003])
  }
  const fringe = [
    [-0.404, 0.028, 0.262, 0.19], [-0.291, 0.064, 0.373, 0.19], [-0.161, 0.103, 0.407, 0.2],
    [-0.074, 0.01, 0.456, 0.14], [0.107, 0.112, 0.443, -0.041],
    [0.278, 0.143, 0.354, -0.13], [0.401, 0.016, 0.246, -0.162],
  ]
  for (const [k, [x, y, z, curve]] of fringe.entries()) {
    strand(g, [base, deep, base, lit, deep, base, deep][k],
      [[x * 0.38 + curve * 0.54, 0.44, 0.119], [x * 0.78 + curve * 0.49, 0.34, z * 0.75],
        [x + curve * 0.3, y + 0.104, z - 0.017], [x, y, z]],
      [0.038, 0.111, 0.12, 0.076, 0.004], 16)
  }
  const curl = joint(g, 'Cowlick', 0.015, 0.465, -0.012)
  strand(curl, base, [[-0.085, -0.012, 0.012], [0.024, 0.094, 0.02], [0.171, 0.165, -0.017],
    [0.255, 0.117, -0.064], [0.199, 0.065, -0.106]], [0.06, 0.056, 0.034, 0.022, 0.001])
  strand(curl, deep, [[0.035, 0, 0], [-0.086, 0.106, -0.053], [-0.203, 0.153, -0.076]], [0.056, 0.037, 0.002])
  return (t, walk, beat) => { curl.rotation.z = 0.17 * beat + 0.27 * walk * sin(t * 8) }
}

function ponytail(g) {
  const base = 0x79412d, lit = 0x995539, deep = 0x582e2a
  cap(g, base, 0.215, -0.262)
  for (const s of sides) {
    strand(g, base, [[0.02, 0.459, 0.08], [0.268 * s, 0.308, 0.248], [0.41 * s, 0.106, 0.194],
      [0.383 * s, -0.139, 0.21], [0.443 * s, -0.27, 0.201]], [0.048, 0.126, 0.079, 0.04, 0.002], 18)
    for (let j = 0; j < 2; j++) {
      strand(g, j ? lit : deep, [[0.487 * s, 0.105 - j * 0.105, -0.051], [0.367 * s, 0.156 - j * 0.11, -0.326],
        [0.13 * s, 0.324 - j * 0.08, -0.378]], [0.003, 0.016, 0.003])
    }
  }
  for (const [x, y, z, delta] of [[-0.324, 0.099, 0.319, 0.113], [-0.233, 0.15, 0.39, 0.093],
    [-0.102, 0.08, 0.432, 0.04], [0.076, 0.059, 0.445, -0.045], [0.213, 0.128, 0.388, -0.113], [0.33, 0.069, 0.309, -0.132]])
    strand(g, x < 0 ? base : lit, [[0, 0.453, 0.114], [x * 0.77 + delta, 0.356, z * 0.64],
      [x + delta * 0.46, y + 0.107, z - 0.015], [x, y, z]], [0.022, 0.11, 0.095, 0.003])
  puff(g, coral, -0.289, 0.216, 0.382, 0.103, 0.017, 0.015).rotation.set(0, -0.49, -0.53)
  const tail = joint(g, 'Ponytail', -0.141, 0.349, -0.345)
  strand(tail, base, [[0, 0, 0], [-0.113, 0.103, -0.097], [-0.229, -0.032, -0.207],
    [-0.273, -0.397, -0.272], [-0.394, -0.644, -0.239], [-0.545, -0.65, -0.186]],
    [0.126, 0.2, 0.19, 0.162, 0.117, 0.058, 0.002], 28, 14)
  strand(tail, lit, [[0.024, 0.03, 0], [-0.052, 0.079, -0.175], [-0.091, -0.218, -0.318],
    [-0.159, -0.556, -0.346], [-0.359, -0.729, -0.274]], [0.088, 0.133, 0.103, 0.076, 0.004], 20)
  const ribbon = bow(tail, -0.167, 0.128, 0.121, 0.249, red, 0xb52722)
  ribbon.rotation.set(-0.65, -0.5, 0.35)
  strand(tail, coral, [[-0.067, 0.102, 0], [-0.356, 0.092, 0.021], [-0.485, -0.038, 0.011],
    [-0.591, -0.085, 0.061]], [0.047, 0.061, 0.04, 0.002])
  bow(tail, -0.198, 0.151, -0.255, 0.167, red, 0xb52722).rotation.set(0.65, Math.PI + 0.42, 0.14)
  strand(tail, red, [[-0.052, 0.127, -0.037], [-0.154, 0.216, -0.231], [-0.375, 0.036, -0.376],
    [-0.431, -0.247, -0.345], [-0.559, -0.362, -0.322]], [0.039, 0.05, 0.062, 0.042, 0.004], 19)
  return (t, walk, beat) => {
    tail.rotation.x = -0.045 + 0.044 * sin(2.4 * t) + walk * (0.16 + 0.19 * sin(7 * t)) + beat * 0.18
    tail.rotation.z = 0.085 * sin(2.4 * t) - 0.17 * walk + 0.11 * beat
  }
}

function curls(g) {
  const base = 0x924526, lit = 0xb85f33
  cap(g, base, 0.205, -0.235, 0.525)
  for (let j = -5; j <= 5; j++) {
    const a = j * 0.414
    const x = sin(a), z = -cos(a)
    const wiggle = 0.028 * cos(j * 2.77)
    strand(g, j % 2 ? base : 0xa6532a, [[0.26 * x, 0.371, z * 0.251], [0.417 * x, 0.185, z * 0.42],
      [0.464 * x, -0.118, z * 0.473], [0.454 * x, -0.243 + wiggle, z * 0.445],
      [0.6 * x, -0.272 + wiggle, 0.54 * z]], [0.076, 0.117, 0.134, 0.148, 0.13, 0.077, 0.003], 24, 14)
  }
  for (const s of sides) {
    strand(g, lit, [[0.178 * s, 0.359, 0.201], [0.346 * s, 0.239, 0.228],
      [0.427 * s, 0.018, 0.226], [0.389 * s, -0.16, 0.25], [0.47 * s, -0.2, 0.263]],
      [0.052, 0.103, 0.077, 0.04, 0.003])
    for (const j of [1, 2])
      strand(g, j === 1 ? base : lit, [[0.03 * s, 0.448, 0.107], [0.096 * s * j, 0.319, 0.298],
        [0.13 * s * j, 0.204, 0.385 - 0.035 * j], [0.17 * s * j, 0.076 + j * 0.018, 0.442 - 0.058 * j]],
        [0.051, 0.127, 0.105, 0.002])
  }
  strand(g, base, [[0, 0.423, 0.149], [0.037, 0.276, 0.352], [-0.011, 0.16, 0.43], [-0.099, 0.089, 0.438]],
    [0.059, 0.095, 0.065, 0.003])
  const clip = group(g, -0.398, 0.238, 0.276)
  clip.rotation.set(-0.45, -0.761, 0.22)
  for (const s of sides)
    puff(clip, s < 0 ? leaf : mint, s * 0.089, 0.11, -0.016, 0.083, 0.183, 0.047).rotation.z = -s * 0.7
  flower(clip, 0, 0, 0.048, 0.177)
  flower(clip, -0.114, -0.125, 0.028, 0.075)
}

function chignon(g) {
  const deep = 0x433343, base = 0x584358, grey = 0xc9b7b7
  cap(g, deep, 0.263, -0.279)
  for (const s of sides) {
    strand(g, base, [[0.042, 0.344, 0.256], [0.208 * s, 0.35, 0.233],
      [0.392 * s, 0.195, 0.202], [0.43 * s, 0.048, 0.048], [0.398 * s, -0.113, -0.224]],
      [0.061, 0.142, 0.138, 0.109, 0.022], 18)
    for (const k of [0, 1]) {
      strand(g, k === 0 ? grey : 0x938193, [[0.048, 0.316 + k * 0.053, 0.338],
        [0.225 * s, 0.322 + k * 0.045, 0.366 - k * 0.012], [0.395 * s, 0.182 + k * 0.052, 0.324],
        [0.515 * s, 0.105 + k * 0.047, 0.129], [0.501 * s, 0.033, -0.016]],
        [0.004, k ? 0.013 : 0.03, 0.021, 0.018, 0.003], 18)
      strand(g, k ? 0x79637a : base, [[0.467 * s, 0.087 + 0.135 * k, -0.151],
        [0.32 * s, -0.042 + 0.15 * k, -0.397], [0, -0.102 + k * 0.14, -0.482]],
        [0.007, 0.029, 0.016])
    }
    puff(g, white, 0.485 * s, -0.151, 0.056, 0.036)
  }
  const bun = group(g, -0.267, -0.124, -0.363)
  bun.rotation.y = -0.64
  puff(bun, deep, 0, 0, 0, 0.24, 0.226, 0.217, 22)
  for (let k = -1; k <= 1; k++)
    loop(bun, base, 0, k * 0.082, 0, k ? 0.182 : 0.201, 0.027, true).rotation.y = -0.45
  line(bun, 0x8b3834, [[-0.378, 0.13, 0], [0.263, -0.116, 0]], 0.022)
  puff(bun, brass, -0.343, 0.116, 0, 0.044)
  line(bun, brass, [[-0.353, 0.133, 0], [-0.353, -0.031, 0]], 0.007)
  puff(bun, cream, -0.353, -0.06, 0, 0.05)
}

function peakedCap(g) {
  cap(g, 0x35262a, 0.174, -0.24, 0.484)
  const hat = joint(g, 'Ferry_cap', 0, 0.218, -0.012)
  hat.rotation.z = 0.103
  turn(hat, navy, [[0, -0.048], [0.486, -0.048], [0.508, -0.021], [0.514, 0.093], [0.583, 0.217],
    [0.585, 0.267], [0.563, 0.303], [0.495, 0.327], [0.232, 0.347], [0, 0.35]], 0.95, 36)
  turn(hat, 0x152442, [[0.506, -0.036], [0.52, 0.001], [0.525, 0.12], [0.52, 0.14]], 0.954)
  loop(hat, 0x53769e, 0, 0.29, 0, 0.573, 0.011, true, 42).scale.y = 0.95
  puff(hat, 0x141e35, 0, -0.026, 0.381, 0.452, 0.045, 0.301, 28).rotation.x = 0.102
  const cord = Array.from({length:13},(_,j) => {
    const a = (j - 6) * 0.228
    return [0.525 * sin(a), 0.012 + 0.072 * (1 - cos(a)), 0.506 * cos(a)]
  })
  line(hat, thread, cord, 0.02)
  for (const s of sides) puff(hat, brass, s * 0.513, 0.072, 0.096, 0.034)
  const crest = group(hat, 0, 0.168, 0.531)
  crest.rotation.x = 0.24
  loop(crest, brass, 0, 0.071, 0, 0.026, 0.012)
  line(crest, brass, [[0, 0.048, 0], [0, -0.069, 0]], 0.014)
  line(crest, brass, [[-0.051, 0.017, 0], [0.051, 0.017, 0]], 0.011)
  line(crest, brass, [[-0.089, -0.013, 0], [-0.063, -0.056, 0], [0, -0.079, 0],
    [0.066, -0.054, 0], [0.089, -0.013, 0]], 0.015)
  return (t, walk, beat) => { hat.rotation.x = -0.087 - beat * 0.146 }
}

function bob(g) {
  const base = 0x25233b, lit = 0x363651
  cap(g, base, 0.163, -0.292, 0.526)
  for (let j = -5; j <= 5; j++) {
    const a = j * 0.41
    const x = sin(a), z = -cos(a)
    const col = j % 3 === 0 ? lit : base
    strand(g, col, [[0.34 * x, 0.313, 0.331 * z], [0.43 * x, 0.152, 0.425 * z],
      [0.443 * x, -0.112, 0.448 * z], [0.446 * x, -0.28, 0.419 * z], [0.416 * x, -0.33, 0.402 * z]],
      [0.085, 0.109, 0.117, 0.112, 0.102, 0.094], 16, 12)
    puff(g, col, 0.428 * x, -0.308, 0.411 * z, 0.104, 0.097, 0.101, 14)
  }
  for (let j = -3; j <= 3; j++) {
    const x = j * 0.102, z = 0.409 - j * j * 0.013
    strand(g, j % 3 ? base : lit, [[x * 0.62 - 0.082, 0.414, 0.123], [x - 0.05, 0.327, z * 0.757],
      [x, 0.18, z], [x + 0.026, 0.091 + 0.012 * cos(j), z + 0.028]], [0.047, 0.095, 0.092, 0.071, 0.02])
  }
  for (const s of sides) {
    strand(g, lit, [[0.328 * s, 0.309, 0.179], [0.424 * s, 0.086, 0.204],
      [0.411 * s, -0.212, 0.225], [0.399 * s, -0.356, 0.219]], [0.069, 0.085, 0.069, 0.009])
  }
  const pin = group(g, -0.361, 0.208, 0.34)
  pin.rotation.set(-0.37, -0.79, -0.57)
  crescent(pin, 0, 0, 0.028, 0.093)
  puff(pin, 0xffd970, 0.066, 0.075, 0.039, 0.021)
}

const hairdressers = [tousle, ponytail, curls, chignon, peakedCap, bob]
export function hair(g, i) {
  return hairdressers[i](g)
}
