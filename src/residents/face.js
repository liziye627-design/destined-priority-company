import { group, line, material, sin, clamp } from '../craft.js'
import { joint, puff, loop, strand, sides, dark, gleam, brass, ink, white } from './sewing.js'

// Position features on the curved cheek, including when seen from the side.
function at(x, y) {
  return 0.414 * Math.sqrt(Math.max(0, 1 - (x / 0.465) ** 2 - (y / 0.418) ** 2))
}
function glasses(g, low) {
  const col = low ? brass : 0x352534, y = low ? -0.089 : -0.024
  const width = low ? 0.126 : 0.143, stroke = low ? 0.012 : 0.018
  for (const s of sides) {
    const rim = loop(g, col, s * 0.174, y, 0.432, width, stroke, false, 40)
    rim.scale.y = low ? 0.56 : 0.94
    rim.rotation.y = s * 0.16
    line(g, col, [[s * (0.174 + width), y, 0.41], [s * 0.38, y + 0.042, 0.299],
      [s * 0.454, -0.02, 0.09], [s * 0.452, -0.07, 0.005]], stroke * 0.8)
    puff(g, brass, s * (0.177 + width), y, 0.413, 0.018)
  }
  line(g, col, [[-0.174 + width, y, 0.45], [0, y + 0.026, 0.466], [0.174 - width, y, 0.45]], stroke * 0.9)
}

export function face(parent, i, skin) {
  const g = group(parent)
  puff(g, skin, 0, 0, 0, 0.465, 0.418, 0.414, 32)
  const blink = joint(parent, 'Gaze', 0, -0.033, 0.381)
  const happy = joint(parent, 'Smile_eyes', 0, -0.033, 0.381)
  const brows = joint(parent, 'Brows')
  const flush = joint(parent, 'Blush')
  const height = [0.064, 0.081, 0.074, 0.052, 0.066, 0.051][i]
  const eyeColor = material([0x89523c, 0xb76825, 0x87442d, 0x89422a, 0x633b28, 0x78505a][i], 'bead')
  const blush = [0xea9178, 0xff8a7a, 0xf47858, 0xe68f77, 0xd66b4b, 0xf09b91][i]
  for (const s of sides) {
    puff(g, i === 0 ? 0xe89074 : skin, s * 0.448, -0.073, -0.004, 0.073, 0.087, 0.079)
    puff(g, blush, s * 0.473, -0.077, 0.04, 0.033, 0.05, 0.036)
    const eye = group(blink, 0.174 * s, 0, at(0.174, -0.033) - 0.381)
    eye.rotation.y = 0.32 * s
    eye.rotation.z = (i === 0 ? 0.14 : i === 5 ? -0.11 : 0.055) * s
    puff(eye, dark, 0, 0, 0, 0.053, height, 0.029, 16)
    puff(eye, eyeColor, 0, -height * 0.48, 0.017, 0.043, height * 0.48, 0.014)
    puff(eye, dark, 0, 0.007, 0.014, 0.042, height * 0.73, 0.02)
    puff(eye, gleam, -0.014, height * 0.36, 0.035, i === 1 ? 0.019 : 0.015)
    puff(eye, gleam, 0.022, -height * 0.28, 0.031, 0.007)
    if (i !== 0 && i !== 4)
      strand(eye, ink, [[s * 0.024, height * 0.68, 0], [s * 0.048, height * 0.58, 0], [s * 0.072, height * 0.91, 0]],
        [0.013, 0.011, 0.002], 6, 6)
    const brow = i === 1 && s === 1 ? 0.131 : i === 5 ? 0.065 : 0.096
    const tilt = i === 4 ? -0.03 : i === 0 ? 0.021 : 0
    strand(brows, i === 3 ? 0x66555a : 0x56322b, [
      [0.104 * s, brow + tilt, at(0.104, brow + tilt) + 0.005],
      [0.18 * s, brow + 0.025, at(0.18, brow + 0.025) + 0.004],
      [0.247 * s, brow - 0.007, at(0.247, brow - 0.007) + 0.006],
    ], [0.008, i === 4 ? 0.026 : 0.015, 0.003], 8)
    const smile = group(happy, 0.174 * s, 0, 0.005)
    smile.rotation.y = s * 0.35
    strand(smile, ink, [[-0.072, -0.006, 0], [0, 0.037, 0.012], [0.072, -0.006, 0]],
      [0.005, 0.019, 0.021, 0.019, 0.005])
    const cheek = group(g, 0.273 * s, -0.135, at(0.273, -0.135) - 0.003)
    cheek.rotation.set(0.37, 0.66 * s, 0.14 * s, 'YXZ')
    puff(cheek, blush, 0, 0, 0, i === 2 ? 0.097 : 0.078, 0.042, 0.016, 16)
    // Slide a brighter felt patch to the surface when the character blushes.
    // One named joint drives both cheeks, including in the exported GLB.
    const red = group(flush, ...cheek.position.toArray())
    red.rotation.copy(cheek.rotation)
    puff(red, i === 4 ? 0xd74b32 : 0xf36e5e, 0, 0, 0.005, 0.103, 0.06, 0.023, 16)
    for (const k of [-1, 0, 1]) {
      puff(red, 0xffc2a6, k * 0.032, 0, 0.027, 0.006, 0.027, 0.005).rotation.z = -0.51
    }
    if (i === 2 || i === 4) {
      for (const [x, y] of [[-0.042, 0.012], [0.017, -0.007], [0.039, 0.02]])
        puff(cheek, 0xae5133, x, y, 0.015, 0.007)
    } else if (i === 1 || i === 0) {
      for (let j = -1; j <= 1; j++)
        puff(cheek, 0xf7b59e, j * 0.031, 0.001, 0.016, 0.005, 0.019, 0.005).rotation.z = -0.46
    }
  }
  puff(g, i === 4 ? 0xc27049 : 0xe8936d, 0, -0.107, 0.399, 0.024, 0.016, 0.016)
  const mouth = joint(parent, 'Smile', 0, -0.18, at(0, -0.18) + 0.004)
  const gasp = joint(parent, 'Gasp', 0, -0.19, at(0, -0.19) + 0.004)
  const gaspWidth = [0.86, 0.9, 1.25, 0.83, 1.22, 0.84][i]
  const gaspHeight = [0.93, 1.05, 1.12, 0.82, 1.04, 0.78][i]
  gasp.rotation.x = 0.51
  puff(gasp, 0x672f30, 0, 0, 0, 0.044, 0.052, 0.012, 18)
  puff(gasp, 0xf58b75, 0, -0.022, 0.009, 0.027, 0.019, 0.006)
  if (i === 2 || i === 4) {
    const laugh = group(mouth)
    laugh.rotation.x = 0.48
    const curve = puff(laugh, 0x692832, 0, -0.019, 0.001, 0.095, 0.049, 0.015, 24)
    curve.geometry = curve.geometry.clone()
    const shape = curve.geometry.attributes.position
    for (let j = 0; j < shape.count; j++) shape.setY(j, shape.getY(j) + 0.87 * shape.getX(j) ** 2)
    curve.geometry.computeVertexNormals()
    puff(laugh, 0xfe8c78, 0, -0.044, 0.012, 0.053, 0.019, 0.008)
    strand(laugh, white, [[-0.07, 0.026, 0.012], [0, 0.011, 0.017], [0.07, 0.026, 0.012]],
      [0.004, 0.013, 0.016, 0.013, 0.004])
  } else {
    const width = [0.076, 0.058, 0, 0.066, 0, 0.049][i]
    strand(mouth, 0x773429, [[-width, 0.007, -0.002], [0, -0.012, 0.001],
      [width, i === 0 || i === 5 ? 0.022 : 0.01, 0.008]], [0.006, 0.012, 0.012, 0.006], 9)
  }
  if (i === 3 || i === 5) glasses(g, i === 3)
  return (t, grin, shy, shock) => {
    const phase = (t + i * 1.37) % (3.91 + i * 0.17)
    const closed = clamp(1 - Math.abs(phase - 0.22) * 11, 0, 1) * (1 - shock)
    const smile = clamp(((i === 2 ? 1 : grin) * (1 - shock) - 0.47) * 8, 0, 1)
    blink.scale.y = Math.max(0.001, 1 - Math.max(closed, smile)) * (1 + 0.26 * shock - 0.1 * shy)
    blink.scale.z = Math.max(0.001, 1 - smile)
    happy.scale.set(1, Math.max(0.001, smile), Math.max(0.001, smile))
    brows.rotation.x = shy * 0.041 - shock * 0.089
    flush.position.z = -0.082 * (1 - shy)
    const open = clamp((shock - 0.25) * 1.8, 0, 1)
    gasp.scale.set(gaspWidth, gaspHeight, 1).multiplyScalar(Math.max(0.001, open))
    const width = 1 + grin * 0.18 - shy * 0.23
    mouth.scale.set(width, 1 + grin * 0.32 + sin(t * 3 + i) * 0.025, 1).multiplyScalar(Math.max(0.001, 1 - open))
  }
}
