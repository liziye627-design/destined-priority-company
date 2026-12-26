import { T, group, box, cyl, line, PI, sin, cos } from '../craft.js'
import {
  joint, puff, loop, turn, strand, seam, bow, flower, crescent,
  sides, brass, steel, cream, thread, red, cocoa, white, plum, navy, honey,
} from './sewing.js'

function lapels(g, col) {
  for (const s of sides) {
    const collar = group(g, s * 0.141, 0.807, 0.181)
    collar.rotation.set(-0.37, s * 0.512, s * 0.49)
    puff(collar, col, 0, 0, 0, 0.084, 0.144, 0.035)
    line(collar, thread, [[0.045 * s, 0.104, 0.023], [0.07 * s, 0, 0.022], [0.015 * s, -0.134, 0.014]], 0.005)
  }
}

function denim(g, coat) {
  turn(g, coat, [[0, 0.393], [0.28, 0.393], [0.311, 0.421], [0.308, 0.622], [0.288, 0.79],
    [0.237, 0.871], [0.156, 0.906], [0, 0.906]], 0.8)
  turn(g, 0x354769, [[0.296, 0.396], [0.32, 0.409], [0.318, 0.473], [0.3, 0.478]], 0.8)
  seam(g, thread, 0.423, 0.322, 0.258, 26)
  puff(g, white, 0, 0.65, 0.202, 0.132, 0.262, 0.063)
  lapels(g, 0x5576a3)
  // The vintage strap comes over both shoulders and loops around the neck.
  for (const s of sides) {
    line(g, 0x973837, [[s * 0.206, 0.661, 0.323], [s * 0.178, 0.769, 0.245],
      [s * 0.164, 0.886, 0.037], [s * 0.14, 0.85, -0.149], [0, 0.826, -0.214]], 0.04)
    for (const stripe of sides) {
      const u = s * 0.013 * stripe
      line(g, thread, [[s * 0.206 + u, 0.665, 0.362], [s * 0.177 + u, 0.795, 0.278],
        [s * 0.159 + u, 0.928, 0.037], [s * 0.138 + u, 0.873, -0.181], [0, 0.826 + u, -0.252]], 0.006)
    }
    loop(g, brass, s * 0.209, 0.653, 0.342, 0.035, 0.009)
  }
  // On the back the light seam is the span of the same bridge Lin Xia sketches.
  const logo = group(g, 0, 0.613, -0.249)
  line(logo, thread, [[-0.214, 0, 0.059], [0, 0, -0.003], [0.214, 0, 0.059]], 0.009)
  for (const s of sides) {
    line(logo, thread, [[0.127 * s, -0.044, 0.016], [0.127 * s, 0.123, 0.016]], 0.012)
    line(logo, thread, [[0, 0.035, -0.003], [0.066 * s, 0.06, 0.002],
      [0.127 * s, 0.122, 0.016], [0.213 * s, 0, 0.059]], 0.007)
  }
  for (let k = -2; k <= 2; k++) puff(logo, 0x90c5cf, k * 0.044, -0.056, k * k * 0.002, 0.014, 0.005, 0.006)
}

function cardigan(g, coat) {
  turn(g, 0xb64d3a, [[0, 0.253], [0.298, 0.249], [0.35, 0.278], [0.344, 0.309], [0.25, 0.55], [0, 0.55]], 0.87)
  seam(g, cream, 0.296, 0.353, 0.307, 24)
  turn(g, coat, [[0, 0.435], [0.278, 0.435], [0.307, 0.456], [0.319, 0.585],
    [0.271, 0.808], [0.173, 0.906], [0, 0.906]], 0.82)
  for (const s of sides) {
    line(g, 0xc26642, [[s * 0.187, 0.881, 0.032], [s * 0.13, 0.823, 0.171],
      [s * 0.024, 0.728, 0.235], [s * 0.015, 0.452, 0.259]], 0.013)
    for (let k = 0; k < 3; k++) {
      const x = s * (0.078 + k * 0.074)
      for (const direction of sides)
        line(g, 0xf2cea0, Array.from({ length: 12 }, (_, j) => [
          x + 0.016 * direction * cos(j * 1.2), 0.48 + j * 0.03,
          (-0.249 + 0.034 * (j / 11) ** 2 + 0.064 * k * k / 3) + 0.004 * direction * sin(j * 1.2),
        ]), 0.011)
    }
  }
  for (let j = 0; j < 3; j++) puff(g, cocoa, 0, 0.529 + j * 0.097, 0.257 - j * 0.005, 0.023)
  for (const y of [0.453, 0.488]) loop(g, 0xb55139, 0, y, 0, 0.31, 0.01, true).scale.y = 0.82
}

function apron(g, coat) {
  turn(g, white, [[0, 0.241], [0.354, 0.241], [0.364, 0.278], [0.237, 0.619],
    [0.266, 0.797], [0.171, 0.921], [0, 0.921]], 0.84)
  turn(g, coat, [[0.314, 0.284], [0.38, 0.293], [0.367, 0.369], [0.271, 0.582],
    [0.244, 0.632], [0, 0.632]], 0.847)
  seam(g, cream, 0.328, 0.38, 0.32, 28)
  box(g, coat, 0, 0.681, 0.185, 0.39, 0.278, 0.085, 0.037)
  for (const s of sides) {
    line(g, coat, [[0.143 * s, 0.75, 0.213], [0.191 * s, 0.85, 0.124], [0.167 * s, 0.9, -0.04],
      [0.115 * s, 0.81, -0.194], [-0.177 * s, 0.583, -0.193]], 0.034)
    puff(g, brass, 0.15 * s, 0.777, 0.245, 0.029)
  }
  loop(g, 0x96b678, 0, 0.588, 0, 0.279, 0.032, true).scale.y = 0.85
  bow(g, 0, 0.577, -0.29, 0.151, honey, 0xbb6627)
  const pocket = group(g, 0.183, 0.454, 0.23)
  pocket.rotation.set(-0.35, 0.53, 0.046)
  box(pocket, 0x7dad78, 0, 0, 0, 0.19, 0.16, 0.025, 0.011)
  for (const s of sides) for (let j = 0; j < 4; j++)
    puff(pocket, cream, 0.079 * s, 0.054 - j * 0.037, 0.016, 0.005, 0.012, 0.005)
  flower(pocket, 0, 0, 0.017, 0.05)
}

function tailor(g, coat) {
  turn(g, 0x503550, [[0, 0.215], [0.29, 0.215], [0.33, 0.236], [0.249, 0.612], [0, 0.612]], 0.87)
  turn(g, coat, [[0, 0.377], [0.319, 0.377], [0.343, 0.401], [0.272, 0.64],
    [0.266, 0.811], [0.174, 0.874], [0.151, 0.951], [0, 0.951]], 0.84)
  loop(g, 0xe4a497, 0, 0.391, 0, 0.334, 0.013, true).scale.y = 0.84
  line(g, 0xd79c9e, [[-0.036, 0.892, 0.151], [0.015, 0.817, 0.227],
    [0.112, 0.73, 0.211], [0.179, 0.619, 0.187]], 0.009)
  for (let k = 0; k < 3; k++) {
    const x = 0.021 + k * 0.06, y = 0.81 - k * 0.068, z = 0.233 - k * 0.012
    puff(g, plum, x, y, z, 0.067, 0.017, 0.017).rotation.z = 0.54
    puff(g, brass, x, y, z + 0.013, 0.018)
  }
  // Soft measuring tape trails down behind the work, with alternating ticks.
  for (const s of sides) {
    line(g, honey, [[0, 0.881, -0.164], [s * 0.166, 0.878, -0.128], [s * 0.207, 0.857, 0.054],
      [s * 0.216, 0.755, 0.168], [s * 0.246, 0.399 + 0.044 * s, 0.226]], 0.029)
    for (let k = 0; k < 8; k++)
      puff(g, cocoa, s * (0.216 + 0.003 * k), 0.73 - k * 0.039, 0.201 + 0.0063 * k,
        k % 2 ? 0.01 : 0.024, 0.005, 0.006)
  }
  for (const k of [-1, 0, 1]) flower(g, 0.106 * k, 0.467 + k * k * 0.034, -0.266 + k * k * 0.025,
    k ? 0.036 : 0.057, 0xf08d8a, 0xffc4ad)
}

function uniform(g, coat) {
  turn(g, navy, [[0, 0.316], [0.267, 0.316], [0.289, 0.371], [0.268, 0.506], [0, 0.506]], 0.82)
  turn(g, coat, [[0, 0.413], [0.276, 0.413], [0.306, 0.536], [0.312, 0.767],
    [0.292, 0.835], [0.179, 0.913], [0, 0.913]], 0.78)
  loop(g, 0x342337, 0, 0.435, 0, 0.282, 0.036, true).scale.y = 0.799
  box(g, brass, 0, 0.435, 0.244, 0.116, 0.078, 0.019, 0.009)
  box(g, navy, 0, 0.435, 0.256, 0.077, 0.043, 0.011)
  lapels(g, 0x38557d)
  for (const s of sides) {
    box(g, navy, s * 0.145, 0.628, 0.205, 0.155, 0.147, 0.03, 0.013).rotation.y = 0.45 * s
    puff(g, brass, s * 0.144, 0.665, 0.233, 0.017)
    line(g, honey, [[s * 0.165, 0.825, 0.164], [s * 0.103, 0.691, 0.244], [0, 0.551, 0.258]], 0.009)
    line(g, cream, [[s * 0.24, 0.787, -0.155], [s * 0.12, 0.677, -0.23], [0, 0.609, -0.25]], 0.012)
  }
  loop(g, brass, 0, 0.552, 0.268, 0.024, 0.009)
  cyl(g, brass, 0, 0.521, 0.29, 0.036, 0.065, 0.036, 16).rotation.z = PI / 2
  box(g, brass, 0, 0.478, 0.31, 0.05, 0.079, 0.028).rotation.x = -0.45
  const orange = 0xff7618
  loop(g, orange, 0, 0.865, 0, 0.226, 0.059, true)
  puff(g, orange, -0.009, 0.786, 0.25, 0.072, 0.075, 0.055)
  const tie = joint(g, 'Sailor_knot', -0.032, 0.784, 0.262)
  strand(tie, 0xe94b1c, [[0, 0, 0], [-0.147, -0.047, 0.018], [-0.31, -0.07, 0.055],
    [-0.449, -0.152, 0.019]], [0.025, 0.059, 0.04, 0.002])
  strand(tie, orange, [[0, 0, 0.01], [-0.067, -0.101, 0.055], [-0.173, -0.163, 0.071],
    [-0.285, -0.221, 0.038]], [0.022, 0.057, 0.047, 0.002])
  return (t, walk, beat) => { tie.rotation.z = 0.085 * sin(t * 2.7) + 0.19 * walk + 0.1 * beat }
}

function overcoat(g, coat) {
  turn(g, coat, [[0, 0.254], [0.311, 0.256], [0.364, 0.278], [0.329, 0.411],
    [0.275, 0.655], [0.269, 0.817], [0.153, 0.922], [0, 0.922]], 0.836)
  seam(g, thread, 0.292, 0.361, 0.302, 26)
  lapels(g, 0xf4b94f)
  for (const s of sides) {
    for (let j = 0; j < 3; j++) puff(g, cocoa, s * 0.081, 0.377 + j * 0.089, 0.278 - j * 0.011, 0.023)
  }
  const proofs = group(g, -0.221, 0.422, 0.218)
  proofs.rotation.y = -0.77
  proofs.rotation.x = -0.191
  box(proofs, cream, -0.017, 0.035, 0, 0.131, 0.175, 0.023).rotation.z = 0.14
  for (let k = 0; k < 3; k++) box(proofs, red, -0.027, 0.068 + k * 0.018, 0.014, 0.064, 0.005, 0.005)
  cyl(proofs, red, 0.051, 0.059, 0.022, 0.012, 0.197, 0.012, 8).rotation.z = -0.24
  box(proofs, 0xce8032, 0, -0.012, 0.029, 0.191, 0.125, 0.033, 0.014)
  const wine = 0x962539, shade = 0x6b2036
  for (const s of sides)
    loop(g, s > 0 ? wine : shade, 0, 0.844 + s * 0.043, 0, 0.283, 0.086, true, 36).rotation.y = s * 0.174
  const scarf = joint(g, 'Scarf', 0.167, 0.838, -0.22)
  box(scarf, wine, 0, -0.242, 0, 0.173, 0.534, 0.085, 0.037)
  for (const y of [-0.469, -0.437]) box(scarf, thread, 0, y, 0, 0.167, 0.011, 0.086)
  crescent(scarf, 0, -0.352, -0.047, 0.048)
  for (let j = -3; j <= 3; j++) puff(scarf, wine, j * 0.023, -0.523, 0, 0.012, 0.059, 0.017)
  puff(g, wine, 0.157, 0.638, 0.242, 0.082, 0.236, 0.038).rotation.z = 0.161
  return (t, walk, beat) => {
    scarf.rotation.set(0.321 + 0.077 * sin(2.1 * t) + walk * 0.39, -0.38, 0.34 + 0.13 * beat)
  }
}

export function costume(body, i, { coat, skin }) {
  cyl(body, skin, 0, 0.917, 0, 0.151, 0.211, 0.14, 18)
  return [denim, cardigan, apron, tailor, uniform, overcoat][i](body, coat)
}

export function leg(root, i, side) {
  const foot = joint(root, side < 0 ? 'Leg_R' : 'Leg_L', side * (i === 4 ? 0.154 : 0.134), 0.423, 0)
  foot.rotation.y = side * (i === 1 ? -0.093 : 0.149)
  const cloth = [0x584448, cream, cream, 0x493345, navy, 0x443036][i]
  const shoe = [0x733c24, 0xa33c31, 0x975029, 0x642f46, 0x2c2738, 0x5c352c][i]
  const boot = i === 0 || i === 5
  cyl(foot, cloth, 0, -0.106, 0, 0.11, 0.305, 0.088, 16)
  cyl(foot, boot ? shoe : cloth, 0, -0.202, 0, 0.11, 0.095, 0.104, 16)
  puff(foot, shoe, 0, -0.293, 0.043, 0.128, 0.114, 0.173, 18)
  puff(foot, boot || i === 3 ? 0x482932 : cream, 0, -0.367, 0.046, 0.132, 0.054, 0.175, 16)
  if (i === 1 || i === 3) {
    puff(foot, cloth, 0, -0.225, 0.105, 0.092, 0.037, 0.084)
    puff(foot, shoe, 0, -0.207, 0.108, 0.097, 0.023, 0.025)
    puff(foot, brass, side * 0.093, -0.213, 0.106, 0.022)
  } else {
    for (const s of sides) puff(foot, i === 4 ? steel : thread, 0, -0.203, 0.143, 0.056, 0.009, 0.009).rotation.z = s * 0.31
  }
  if (i === 2) flower(foot, 0, -0.26, 0.21, 0.032)
  return foot
}

// Assemble each sleeve once along the local Y axis. The hands are animated
// with the object. The cuffs follow the hands as the doll raises it.
const up = new T.Vector3(0, 1, 0)
const delta = new T.Vector3()
export function span(part, a, b) {
  delta.subVectors(b, a)
  part.position.copy(a)
  part.scale.y = delta.length()
  part.quaternion.setFromUnitVectors(up, delta.normalize())
}
export function arm(body, i, side, { coat, skin }) {
  const id = side < 0 ? 'R' : 'L'
  const upper = joint(body, 'Sleeve_' + id), lower = joint(body, 'Cuff_' + id), hand = joint(body, 'Hand_' + id)
  const sleeve = i === 2 ? cream : coat
  const trim = [0x86a3be, 0xbe593a, white, 0xe9ab9f, 0x6f8eb2, 0x985428][i]
  const shoulder = new T.Vector3(0.244 * side, 0.791, 0.012)
  const elbow = new T.Vector3()
  puff(upper, sleeve, 0, 0.51, 0, i === 2 ? 0.146 : 0.124, i === 4 && side < 0 ? 0.65 : 0.84, 0.124, 16)
  puff(lower, sleeve, 0, 0.31, 0, 0.114, 0.65, 0.115, 16)
  cyl(lower, trim, 0, 0.665, 0, 0.104, 0.205, 0.102, 16)
  loop(lower, i === 1 ? cream : thread, 0, 0.671, 0, 0.106, 0.008, true, 18)
  puff(hand, skin, 0, 0, 0, 0.093, 0.092, 0.085, 16)
  puff(hand, skin, -side * 0.041, 0.046, 0.035, 0.053, 0.05, 0.043)
  return { hand, reach(x, y, z, flare = 0) {
    hand.position.set(x, y, z)
    const lift = Math.max(0, y - 0.71)
    elbow.set(side * (0.353 + flare + lift * 0.19), 0.536 + lift * 0.68 + (y - 0.52) * 0.21, 0.109 + z * 0.23)
    span(upper, shoulder, elbow)
    span(lower, elbow, hand.position)
  } }
}
