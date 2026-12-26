import {
  T,
  TAU,
  PI,
  sin,
  cos,
  group,
  box,
  cyl,
  ring,
  line,
  ball,
  mesh,
  panel,
  material,
  wood,
  ceramic,
  gold,
  darkgold,
  batch,
  glow,
  shadow,
  sunpool,
  canvas,
  map,
} from './craft.js'
import { achieved, deckSpots, jobs } from './voyage.js'
import { makeRiver } from './river-crossing.js'

const navy = 0x21435b,
  teal = 0x207977,
  cream = 0xffedc4,
  rust = 0xcc503c
const honey = wood(0xab623a)
const warm = material(0xffde87, 'matte', { emissive: 0xffae52, emissiveIntensity: 1.12 })
const milky = material(0xfffcd3, 'matte', { emissive: 0xffd680, emissiveIntensity: 1.45 })
const glass = material(0x537d87, 'bead')
const mug = ceramic(0xfff6dc)
const floorWood = [0xdd9859, 0xd59056, 0xe4a469, 0xe5a365].map((v) => wood(v))

function type(parent, text, x, y, z, w, h, color = '#fff0c1') {
  const c = canvas(768, 148)
  c.fillStyle = color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '900 116px "Songti SC", serif'
  c.fillText(text, 384, 77, 731)
  return panel(parent, map(c), x, y, z, w, h)
}

function lifebuoy(root, x, y, z, scale = 1) {
  const p = group(root, x, y, z)
  p.scale.setScalar(scale)
  ring(p, 0xff633b, 0, 0, 0, 0.363, 0.112)
  ring(p, 0xffcf85, 0, 0, -0.025, 0.507, 0.018)
  for (let i = 0; i < 4; i++) {
    ring(p, cream, 0, 0, 0, 0.363, 0.115, false, 0.49).rotation.z = (PI * i) / 2 - 0.245
  }
}
function hull(p) {
  const outline = new T.Shape()
  outline.moveTo(-4.92, -3.91)
  outline.lineTo(4.92, -3.91)
  outline.bezierCurveTo(8.44, -3.91, 8.44, 3.91, 4.92, 3.91)
  outline.lineTo(-4.92, 3.91)
  outline.bezierCurveTo(-8.44, 3.91, -8.44, -3.91, -4.92, -3.91)
  for (const [y, depth, width, color] of [
    [-1.58, 1.01, 0.99, navy],
    [-0.87, 0.2, 1, rust],
    [-0.59, 0.36, 1, cream],
    [-0.23, 0.08, 1, teal],
    [-0.14, 0.095, 1.01, honey],
  ]) {
    const g = new T.ExtrudeGeometry(outline, { depth, bevelThickness: 0.03, bevelSize: 0.045, bevelSegments: 2 })
    g.rotateX(-PI / 2)
    mesh(p, g, color, 0, y, 0).scale.set(width, 1, width)
  }
  for (let i = 0; i < 19; i++) {
    const z = (i - 9) * 0.393
    const w = 4.76 + 2.66 * Math.sqrt(1 - ((Math.abs(z) + 0.18) / 3.91) ** 2)
    box(p, floorWood[i % 4], 0, -0.046, z, w * 2, 0.09, 0.387, 0.021)
    for (const sign of [-1, 1]) {
      cyl(p, darkgold, sign * (w - 0.15), 0, z, 0.033, 0.009, 0.033, 8)
      box(p, honey, sign * (1.16 + (i % 4) * 1.29), 0, z, 0.012, 0.003, 0.38)
    }
  }
  // Low rails on the camera side leave the aisle in view. The opening is the gangway.
  for (const sign of [-1, 1]) {
    const path = [
      [1.22, 3.78],
      [2.37, 3.78],
      [3.64, 3.78],
      [4.89, 3.75],
      [5.99, 3.32],
      [6.85, 2.28],
      [7.26, 1.14],
      [7.37, -0.2],
      [7.16, -1.65],
      [6.64, -2.84],
      [5.6, -3.6],
      [4.5, -3.79],
    ]
    const points = path.map(([x, z]) => [x * sign, 0.54 + (3.78 - z) * 0.074, z])
    for (const [x, y, z] of points) {
      cyl(p, cream, x, y / 2, z, 0.046, y, 0.064, 12)
      cyl(p, darkgold, x, 0.084, z, 0.077, 0.145, 0.11, 12)
      ball(p, gold, x, y + 0.041, z, 0.081, 0.082, 0.081, 10)
    }
    for (const h of [0.4, 1])
      line(
        p,
        h === 1 ? honey : cream,
        points.map(([x, y, z]) => [x, h * y, z]),
        h * 0.051 + 0.012
      )
    lifebuoy(p, sign * 3.09, 0.23, 3.94, 1.04)
    for (let k = 0; k < 2; k++) ring(p, navy, sign * (4.65 + k * 0.88), -0.5, 3.84 - k * 0.06, 0.29, 0.127)
    box(p, cream, sign * 1.22, 0.43, 3.67, 0.136, 0.85, 0.136, 0.041)
    ball(p, warm, sign * 1.22, 0.89, 3.67, 0.127)
    for (let j = 0; j < 3; j++) {
      box(p, cream, sign * 0.17, 0.024, 2.86 + j * 0.26, 0.44, 0.018, 0.075).rotation.y = 0.49 * sign
    }
  }
  for (let j = 0; j < 5; j++)
    box(p, floorWood[j % 3], 0, -0.103 - 0.164 * j, 3.87 + 0.12 * j, 2.1, 0.155, 0.275, 0.032)
}
function cabin(p) {
  box(p, teal, 0, 1.34, -3.45, 10.4, 2.74, 0.86, 0.28)
  box(p, cream, 0, 1.62, -3.37, 10.35, 1.97, 0.82, 0.22)
  box(p, honey, 0, 0.85, -2.985, 10.43, 0.122, 0.21, 0.055)
  for (let i = -4; i <= 4; i++) {
    const x = 1.105 * i
    if (i !== 0) {
      box(p, navy, x, 1.68, -2.964, 0.967, 1.26, 0.137, 0.063)
      box(p, darkgold, x, 1.68, -2.9, 0.89, 1.17, 0.1, 0.046)
      box(p, i % 3 === 0 ? glass : warm, x, 1.68, -2.845, 0.755, 1.025, 0.034, 0.015)
      box(p, honey, x, 1.89, -2.82, 0.75, 0.064, 0.055)
      box(p, cream, x, 1.67, -2.818, 0.038, 1.04, 0.027)
    } else {
      box(p, honey, x, 1.26, -2.94, 1.095, 2.39, 0.164, 0.076)
      cyl(p, navy, 0, 1.81, -2.82, 0.35, 0.12).rotation.x = PI / 2
      ring(p, gold, 0, 1.81, -2.73, 0.366, 0.065)
    }
  }
  box(p, navy, 0, 2.7, -3.39, 11.18, 0.265, 1.56, 0.123)
  box(p, teal, 0, 2.816, -3.45, 11.07, 0.2, 1.36, 0.094)
  box(p, darkgold, 0, 2.77, -2.61, 10.99, 0.061, 0.065)
  // Awning, ventilators, brass whistle, twin striped funnels.
  for (let i = -11; i <= 11; i++) {
    box(p, i % 2 === 0 ? 0xe56042 : cream, i * 0.464, 2.5, -2.597, 0.46, 0.27, 0.144, 0.069)
  }
  box(p, darkgold, 0, 2.8, -2.515, 3.17, 0.786, 0.18, 0.082)
  box(p, navy, 0, 2.8, -2.42, 3.03, 0.67, 0.12, 0.057)
  type(p, '晚  风  号', 0, 2.815, -2.343, 2.67, 0.54)
  for (const side of [-1, 1]) {
    const x = 3.88 * side
    cyl(p, navy, x, 3.07, -3.4, 0.51, 0.32, 0.6)
    cyl(p, rust, x, 3.52, -3.4, 0.42, 1.03, 0.48)
    cyl(p, cream, x, 3.55, -3.4, 0.452, 0.17, 0.461)
    cyl(p, navy, x, 4.05, -3.4, 0.5, 0.2)
    cyl(p, 0x1b2633, x, 4.152, -3.4, 0.38, 0.016)
    lifebuoy(p, side * 5.06, 1.54, -2.85, 0.94)
    cyl(p, gold, 1.56 * side, 3.09, -3.22, 0.114, 0.47)
    cyl(p, darkgold, 1.73 * side, 3.26, -3.22, 0.23, 0.51, 0.09).rotation.z = -side * 1.57
  }
}
function stations(root) {
  const { purser, galley, mailbox, deckCamera, windowSeat } = deckSpots
  const p = group(root)
  // Zhou Ye's little brass ticket press and a pile of unpunched stubs.
  const desk = group(p, purser.x, 0, purser.z + 0.58)
  box(desk, teal, 0, 0.33, 0, 2.09, 0.7, 0.5, 0.08)
  box(desk, honey, 0, 0.72, 0, 2.27, 0.128, 0.71, 0.057)
  box(desk, darkgold, 0, 0.63, 0, 2.07, 0.07, 0.55)
  type(desk, '轮 渡 值 班', 0, 0.346, 0.267, 1.75, 0.29)
  for (let j = 0; j < 4; j++)
    box(desk, j % 2 ? cream : 0xf2ba76, -0.7 + j * 0.041, 0.818 + j * 0.023, 0.06, 0.43, 0.021, 0.26).rotation.y =
      j * 0.16
  cyl(desk, darkgold, 0.7, 0.85, 0.09, 0.173, 0.12)
  ball(desk, rust, 0.7, 1.01, 0.09, 0.108, 0.17, 0.108)
  // A tea stove with a loop handle and a curved gooseneck.
  const cart = group(p, galley.x, 0, galley.z + 0.18)
  box(cart, wood(0xa45636), 0, 0.41, 0, 1.73, 0.81, 0.96, 0.089)
  box(cart, cream, 0, 0.815, 0, 1.91, 0.117, 1.06, 0.048)
  for (let i = -1; i <= 1; i += 2) {
    box(cart, honey, i * 0.411, 0.425, 0.49, 0.714, 0.58, 0.052, 0.024)
    ball(cart, gold, 0.19 * i, 0.47, 0.55, 0.053)
  }
  cyl(cart, navy, -0.16, 0.954, 0, 0.453, 0.16)
  ring(cart, warm, -0.16, 1.043, 0, 0.338, 0.054, true)
  ball(cart, gold, -0.16, 1.3, 0, 0.417, 0.31, 0.375)
  ring(cart, honey, -0.16, 1.511, 0, 0.298, 0.04)
  cyl(cart, gold, -0.16, 1.584, 0, 0.236, 0.074, 0.283)
  ball(cart, navy, -0.16, 1.664, 0, 0.069)
  line(
    cart,
    darkgold,
    [
      [-0.47, 1.24, 0],
      [-0.65, 1.4, 0],
      [-0.73, 1.599, 0],
    ],
    0.068
  )
  cup(cart, 0.592, 1.051, 0.156, 0.88)
  const bench = group(p, windowSeat.x, 0, windowSeat.z)
  box(bench, 0x9e533e, 0, 0.53, -0.25, 2.36, 0.85, 0.61, 0.13)
  box(bench, 0xc75b43, 0, 0.342, 0.26, 2.33, 0.29, 0.617, 0.132)
  for (const x of [-1, 1]) box(bench, honey, x, 0.194, 0.24, 0.17, 0.449, 0.43, 0.041)
  cyl(bench, honey, -0.98, 0.63, 0.54, 0.413, 0.087)
  cyl(bench, darkgold, -0.98, 0.308, 0.54, 0.061, 0.616)
  // A hinged red pillar box and the dial of an old press camera.
  const post = group(p, mailbox.x, 0, mailbox.z)
  cyl(post, navy, 0, 0.095, 0, 0.482, 0.193)
  cyl(post, rust, 0, 0.72, 0, 0.371, 1.175, 0.421)
  cyl(post, gold, 0, 0.21, 0, 0.431, 0.102)
  cyl(post, 0xe45e42, 0, 1.266, 0, 0.451, 0.128)
  ball(post, 0xe95938, 0, 1.312, 0, 0.398, 0.173, 0.398)
  ball(post, gold, 0, 1.477, 0, 0.079)
  box(post, navy, 0, 1.051, 0.366, 0.448, 0.102, 0.068, 0.025)
  box(post, gold, 0, 1.138, 0.382, 0.54, 0.049, 0.145, 0.022)
  box(post, cream, 0, 0.684, 0.405, 0.394, 0.249, 0.036, 0.015)
  line(
    post,
    rust,
    [
      [-0.171, 0.775, 0.429],
      [0, 0.649, 0.429],
      [0.171, 0.775, 0.429],
    ],
    0.019
  )
  const camera = group(p, deckCamera.x, 0, deckCamera.z)
  camera.rotation.y = 0.91
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3
    line(
      camera,
      honey,
      [
        [0, 1.03, 0],
        [0.48 * sin(a), 0.032, 0.48 * cos(a)],
      ],
      0.051
    )
  }
  box(camera, navy, 0, 1.227, 0, 0.96, 0.677, 0.64, 0.065)
  for (const x of [-0.38, 0.38]) box(camera, honey, x, 1.227, 0, 0.124, 0.7, 0.691, 0.047)
  for (const [r, z, m] of [
    [0.277, 0.34, gold],
    [0.214, 0.42, navy],
    [0.184, 0.51, glass],
  ])
    cyl(camera, m, 0, 1.24, z, r, 0.129).rotation.x = PI / 2
  box(camera, cream, -0.173, 1.657, 0, 0.331, 0.208, 0.35, 0.045)
  cyl(camera, rust, 0.279, 1.597, 0, 0.091, 0.111)
  for (const a of [deckCamera, mailbox, galley, windowSeat, purser])
    shadow(root, a.x, 0.013, a.z, 2.43, 1.532, 0.72)
  batch(p)
}
// Xu Zhi's daisy stays by the ticket press after a delivery, on shore or on deck.
function deskFlower(parent) {
  const vase = group(parent, 0.95, 0.794, -2)
  const green = 0x378462
  cyl(vase, mug, 0, 0.13, 0, 0.089, 0.25, 0.122)
  ring(vase, teal, 0, 0.254, 0, 0.085, 0.017, true)
  line(
    vase,
    green,
    [
      [0, 0.2, 0],
      [0.018, 0.42, 0],
      [0.1, 0.61, 0],
    ],
    0.019
  )
  ball(vase, green, -0.054, 0.39, 0, 0.106, 0.043, 0.034, 10).rotation.z = -0.57
  ball(vase, green, 0.13, 0.445, 0, 0.097, 0.044, 0.03, 10).rotation.z = 0.46
  const head = group(vase, 0.104, 0.625, 0)
  head.rotation.set(-0.24, -0.25, -0.15)
  for (let i = 0; i < 9; i++) {
    const a = (TAU * i) / 9
    ball(head, 0xfffbe3, sin(a) * 0.117, cos(a) * 0.117, 0, 0.055, 0.098, 0.036, 10).rotation.z = -a
  }
  ball(head, 0xffb630, 0, 0, 0.034, 0.084, 0.084, 0.055, 12)
  batch(vase)
  return vase
}
function cup(parent, x, y, z, scale) {
  const c = group(parent, x, y, z)
  c.scale.setScalar(scale)
  cyl(c, mug, 0, 0, 0, 0.18, 0.32, 0.145)
  ring(c, teal, 0, 0.16, 0, 0.175, 0.02, true)
  ring(c, mug, 0.179, 0, 0, 0.096, 0.028)
  cyl(c, honey, 0, 0.148, 0, 0.156, 0.021)
  ball(c, rust, 0, 0.01, 0.166, 0.063, 0.064, 0.018)
  return c
}
export function teaProp(parent) {
  const prop = cup(parent, 0, 0, 0, 1.23)
  prop.visible = false
  return prop
}

function lights(root) {
  const fittings = group(root)
  const bulbs = []
  const lamps = ['port', 'starboard'].map((name, side) => {
    const { x, z } = deckSpots[name]
    cyl(fittings, teal, x, 0.24, z, 0.348, 0.48, 0.415)
    cyl(fittings, gold, x, 0.48, z, 0.37, 0.12)
    cyl(fittings, navy, x, 1.26, z, 0.12, 1.67, 0.175)
    cyl(fittings, darkgold, x, 1.46, z, 0.42, 0.169, 0.236)
    cyl(fittings, rust, x, 2.33, z, 0.14, 0.32, 0.49)
    cyl(fittings, gold, x, 2.132, z, 0.466, 0.088)
    ball(fittings, gold, x, 2.536, z, 0.102)
    for (const sign of [-1, 1]) cyl(fittings, darkgold, x + sign * 0.285, 1.833, z, 0.035, 0.69)
    const source = cyl(root, glass, x, 1.839, z, 0.266, 0.614, 0.31)
    const halo = glow(root, x, 1.823, z + 0.23, 2.68, 0xffbd51, 0.79)
    const pool = sunpool(root, x * 0.88, 0.02, z + 0.69, 4.66, 3.23, 0.49)
    const wire = []
    for (let i = 0; i <= 8; i++) {
      const f = i / 8
      const q = [x * (1 - f) + (side ? 1 : -1) * 1.59 * f, 2.536 + 0.66 * f - sin(PI * f) * 0.39, z - 1.37 * f]
      wire.push(q)
      if (i === 0 || i === 8) continue
      const [u, v, h] = q
      cyl(fittings, darkgold, u, v - 0.07, h, 0.05, 0.105)
      bulbs.push(ball(root, glass, u, v - 0.18, h, 0.086, 0.115, 0.086, 10))
    }
    line(fittings, navy, wire, 0.027)
    return { name, source, halo, pool }
  })
  batch(fittings)
  return (v, d, time, festival) => {
    const both = achieved(v, 'light')
    for (const l of lamps) {
      const on = both || d.lit === l.name
      l.source.material = on ? milky : glass
      l.halo.visible = l.pool.visible = on
      l.halo.material.opacity = 0.7 + sin(time * 2.82) * 0.12
    }
    for (let i = 0; i < bulbs.length; i++)
      bulbs[i].material = both ? (festival && sin(time * 2.72 - i * 0.67) > 0 ? milky : warm) : glass
  }
}

function steam(root) {
  const puffs = []
  for (const x of [-3.88, 3.88, -4.28]) {
    const kettle = x < -4
    const cloud = new T.MeshBasicMaterial({ color: 0xfff9de, transparent: true, depthWrite: false, opacity: 0.35 })
    for (let i = 0; i < 5; i++) {
      const puff = ball(root, cloud.clone(), 0, 0, 0, 1, 1, 1, 10)
      puff.castShadow = false
      puffs.push({ x, i, puff, kettle })
    }
  }
  return (time) => {
    for (const { x, i, puff, kettle } of puffs) {
      const f = (time * (kettle ? 0.58 : 0.35) + i * 0.2 + (x > 0 ? 0.11 : 0)) % 1
      puff.material.opacity = sin(PI * f) * (kettle ? 0.68 : 0.32)
      puff.scale.setScalar(kettle ? 0.047 + f * 0.102 : 0.174 + f * 0.477)
      puff.position.set(
        x - f * f * (kettle ? 0.54 : 3.36) + sin(time * 4 + i) * 0.05,
        kettle ? 1.59 + f * 0.95 : 4.23 + f * 1.64,
        kettle ? -2.27 : -3.45
      )
    }
  }
}
function festivalLights(root) {
  const lights = group(root)
  const lanterns = []
  for (let i = 0; i < 24; i++) {
    const lantern = group(lights)
    cyl(lantern, i % 3 ? warm : milky, 0, 0, 0, 0.129, 0.265, 0.089, 6)
    cyl(lantern, rust, 0, -0.141, 0, 0.094, 0.041, 0.09, 6)
    glow(lantern, 0, 0, 0.09, 0.96, 0xff9b37, 0.82)
    lanterns.push(lantern)
  }
  return (time, visible) => {
    lights.visible = visible
    if (!visible) return
    lanterns.forEach((lamp, i) => {
      const f = (time * 0.103 + i * 0.121) % 1
      lamp.position.set(
        (i % 2 ? -1 : 1) * (5.73 + (i % 7) * 1.12) - f * 1.62,
        -1.124 + 6.16 * f,
        -5.5 - (i % 6) * 1.41
      )
      lamp.rotation.z = sin(time + i) * 0.2
      lamp.scale.setScalar(Math.min(1, f * 9, (1 - f) * 8))
    })
  }
}

function riverLotus(root, sign) {
  const petal = material(sign === 1 ? 0xff9c83 : 0xffdc88, 'matte', { emissive: 0xea5a24, emissiveIntensity: 0.42 })
  const flower = group(root)
  cyl(flower, teal, 0, 0, 0, 0.41, 0.093, 0.32, 16)
  for (let j = 0; j < 9; j++) {
    const a = (TAU * j) / 9
    const arm = group(flower)
    arm.rotation.y = a
    ball(arm, petal, 0, 0.155, 0.251, 0.16, 0.123, 0.26, 10).rotation.x = -0.52
  }
  ball(flower, milky, 0, 0.37, 0, 0.123, 0.252, 0.123)
  glow(flower, 0, 0.42, 0, 1.32, 0xffb638, 0.96)
  sunpool(flower, 0, 0.053, 0.12, 1.4, 2.06, 0.72)
  batch(flower)
  return (age) => {
    flower.visible = age >= 0 && age < 5.1
    if (!flower.visible) return
    const f = age / 5.1,
      lift = Math.min(1, age * 1.26)
    flower.position.set(
      sign * (6.84 + lift * 1.13 + f * 0.76),
      0.76 - 1.96 * lift + 0.33 * sin(lift * PI) + 0.053 * sin(age * 5),
      -1.32 - f * 3.5
    )
    flower.rotation.y = -0.61 * age
    flower.scale.setScalar(Math.min(1, (1 - f) * 4.27))
  }
}

export function makeFerry(scene) {
  const root = group(scene)
  root.name = '晚风号'
  const river = makeRiver(root)
  const fixture = group(root)
  hull(fixture)
  cabin(fixture)
  batch(fixture)
  stations(root)
  const shine = lights(root)
  const drift = steam(root)
  const lanterns = festivalLights(root)
  const lotus = [-1, 1].map((side) => riverLotus(root, side))
  const teacup = cup(root, 2.599, 0.851, -1.866, 1.02)
  const daisy = deskFlower(root)
  const { x, z } = deckSpots.frame
  const mark = group(root, x, 0.027, z)
  ring(mark, new T.MeshBasicMaterial({ color: 0xfffce5 }), 0, 0, 0, 1.21, 0.04, true)
  const focus = ring(mark, warm, 0, 0, 0, 1, 0.029, true)
  sunpool(mark, 0, -0.009, 0, 3, 3, 0.33)
  const signal = glow(root, -5.01, 1.66, 2.53, 1.36, 0xff7651, 0.94)
  const letter = group(root, 5.93, 1.18, 2.565)
  box(letter, cream, 0, 0, 0, 0.55, 0.365, 0.055, 0.022)
  ball(letter, rust, 0, 0, 0.036, 0.076, 0.076, 0.035)
  return {
    root,
    update(s, t, scenery = false) {
      const v = s.world.voyage
      const d = s.deck
      const festival = v.stamps.length === jobs.length
      const elapsed = t - d.boarded
      river(t, festival, elapsed)
      drift(t)
      shine(v, d, t, festival)
      lanterns(t, festival)
      lotus.forEach((animate, i) => animate(s.t - d.lanterns[i]))
      teacup.visible = achieved(v, 'tea')
      daisy.visible = s.world.history.includes(5)
      daisy.rotation.z = 0.055 * sin(t * 2.8)
      const takingPhoto = (v.active || d.free) === 'photo' && !v.ready
      signal.visible = !scenery && takingPhoto && !!d.timer
      signal.material.opacity = 0.44 + 0.43 * sin(t * 14)
      letter.visible = s.sealed && !scenery
      letter.position.y = 1.18 + sin(t * 2.5) * 0.056
      mark.visible = !scenery && takingPhoto
      focus.visible = !!d.timer
      focus.scale.setScalar(Math.max(0.3, 1.13 - d.focus * 0.52))
    },
  }
}
