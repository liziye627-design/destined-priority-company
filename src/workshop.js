import {
  T,
  PI,
  TAU,
  sin,
  cos,
  random,
  canvas,
  map,
  group,
  mesh,
  ball,
  box,
  cyl,
  ring,
  line,
  gold,
  darkgold,
  wood,
  felt,
  material,
  batch,
  shadow,
  panel,
  glow,
  light,
} from './craft.js'
import { byKey } from './story.js'
import { riceball, blossom } from './cast.js'
import { plaque, riverNight, picture } from './paper.js'

const rand = random(7100),
  red = 0xbd3020,
  silk = 0xeb4828
const walnut = wood(0x6c3729),
  cedar = wood(0x9b5430),
  dark = wood(0x472523),
  pale = wood(0xf7c57f),
  rim = wood(0xc5783c)
const milk = 0xffdda0,
  venetian = 0x286c70,
  paper = 0xffdfab
const bright = new T.MeshBasicMaterial({ color: 0xffda82 })
const glaze = material(0x8cb7ac, 'bead'),
  jade = material(0x206465, 'bead')
const mats = []
function thread(p, x, y, z, h) {
  cyl(p, red, x, y - h * 0.5, z, 0.014, h, 0.014, 6)
  ball(p, gold, x, y - h, z, 0.047, 0.049, 0.047, 10)
  ball(p, silk, x, y - h - 0.072, z, 0.058, 0.072, 0.058, 10)
  cyl(p, red, x, y - h - 0.241, z, 0.05, 0.24, 0.084, 10)
  cyl(p, gold, x, y - h - 0.145, z, 0.061, 0.038, 0.061, 10)
}
export function tag(p, id, size = 1) {
  const root = group(p)
  root.scale.setScalar(size)
  box(root, cedar, 0, 0, 0, 0.636, 0.81, 0.105, 0.052)
  box(root, pale, 0, 0, 0.045, 0.609, 0.77, 0.067, 0.032)
  if (id < 3) {
    const t = (mats[id] ??= map(plaque(id)))
    panel(root, t, 0, -0.024, 0.084, 0.563, 0.661)
  }
  ball(root, dark, 0, 0.302, 0.083, 0.035, 0.033, 0.014, 12)
  ring(root, red, 0, 0.436, 0, 0.117, 0.022).scale.set(0.57, 1, 1)
  thread(root, 0, -0.397, 0, 0.026)
  return batch(root)
}
export function lantern(p, x, y, z, s = 1) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  cyl(g, darkgold, 0, 0.61, 0, 0.018, 0.74)
  ball(g, bright, 0, 0, 0, 0.315, 0.447, 0.32)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    line(
      g,
      i % 2 ? red : darkgold,
      Array.from({ length: 9 }, (_, j) => {
        const l = PI * (j / 8 - 0.5)
        return [0.32 * cos(l) * sin(a), 0.45 * sin(l), 0.32 * cos(l) * cos(a)]
      }),
      0.014,
    )
  }
  for (const s of [-1, 1]) {
    cyl(g, red, 0, s * 0.39, 0, 0.215, 0.105)
    cyl(g, gold, 0, s * 0.35, 0, 0.232, 0.037)
  }
  thread(g, 0, -0.443, 0, 0.128)
  glow(g, 0, 0, 0.34, 2.63, 0xff851f, 0.46)
}
export function vase(p, x, y, z, s = 1) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  ball(g, glaze, 0, 0.276, 0, 0.25, 0.301, 0.25)
  cyl(g, jade, 0, 0.098, 0, 0.205, 0.129, 0.165)
  cyl(g, glaze, 0, 0.53, 0, 0.109, 0.254, 0.092)
  ring(g, gold, 0, 0.651, 0, 0.107, 0.02, true)
  ring(g, gold, 0, 0.28, 0, 0.25, 0.012, true)
  for (let i = 0; i < 5; i++) {
    const u = (rand() - 0.5) * 1.33,
      v = rand() * 0.65 + 0.95,
      t = (rand() - 0.5) * 0.55
    line(
      g,
      0x4a3323,
      [
        [0, 0.53, 0],
        [u * 0.3, 0.85, t * 0.39],
        [u, v, t],
      ],
      0.015,
    )
    const leaf = ball(g, 0x485f31, u * 0.72, v * 0.82, t, 0.092, 0.222, 0.031, 10)
    leaf.rotation.z = (rand() - 0.5) * 1.87
    const col = i % 3 ? 0xeb7860 : 0xfff0ce
    for (let j = 0; j < 5; j++) {
      const a = (TAU * j) / 5
      ball(g, col, u + 0.07 * sin(a), v + 0.07 * cos(a), t, 0.044, 0.084, 0.046, 9).rotation.z = -a
    }
    ball(g, gold, u, v, t + 0.06, 0.041, 0.041, 0.041, 8)
  }
}
function books(p, x, y, z, k = 3) {
  for (let i = 0; i < k; i++) {
    const g = group(p, x, y + 0.072 + 0.143 * i, z)
    g.rotation.y = (rand() - 0.4) * 0.59
    const cover = [venetian, 0xaa4433, 0x90582f, 0x3a425b][(rand() * 4) | 0]
    box(g, cover, 0, 0, 0, 0.798, 0.139, 0.542)
    box(g, paper, 0.023, 0, 0.023, 0.771, 0.104, 0.52)
    box(g, cover, -0.32, 0, 0.026, 0.149, 0.138, 0.555)
    box(g, gold, -0.34, 0, 0.306, 0.017, 0.085, 0.006)
  }
}
function chest(p, x, y, z, w = 1.5) {
  const g = group(p, x, y, z)
  box(g, walnut, 0, 0.64, 0, w, 1.28, 0.76, 0.041)
  for (const v of [0.09, 1.27]) box(g, cedar, 0, v, 0, w + 0.121, 0.128, 0.901, 0.034)
  for (let j = -1; j < 2; j++)
    for (const s of [-1, 1]) {
      const u = (s * w) / 4,
        v = 0.67 + j * 0.355
      box(g, cedar, u, v, 0.39, w / 2 - 0.052, 0.316, 0.074, 0.026)
      box(g, darkgold, u, v, 0.442, 0.221, 0.133, 0.018)
      ring(g, gold, u, v - 0.044, 0.47, 0.067, 0.013)
    }
}
function windowScene(g) {
  const h = group(g, -2.592, 1.826, -4.405),
    r = 1.533
  const m = new T.MeshBasicMaterial({ map: map(riverNight()) })
  mesh(h, new T.CircleGeometry(r, 72), m, 0, 0, 0).castShadow = false
  ring(h, dark, 0, 0, 0.028, r, 0.142)
  ring(h, cedar, 0, 0, 0.073, r - 0.03, 0.085)
  ring(h, darkgold, 0, 0, 0.129, r - 0.066, 0.021)
  for (const s of [-1, 1]) {
    box(h, walnut, s * 1.074, 0, 0.041, 0.059, 2.047, 0.07)
    for (const side of [-1, 1]) {
      box(h, walnut, s * 0.885, side * 0.94, 0.045, 0.411, 0.059, 0.075)
      box(h, walnut, s * 0.69, side * 1.126, 0.045, 0.059, 0.39, 0.073)
      box(h, walnut, s * 1.245, side * 0.464, 0.045, 0.37, 0.051, 0.07)
    }
  }
  const count = 86,
    points = new Float32Array(6 * count),
    rain = new T.BufferGeometry()
  rain.setAttribute('position', new T.BufferAttribute(points, 3))
  h.add(
    new T.LineSegments(rain, new T.LineBasicMaterial({ color: 0xc4e5ff, transparent: true, opacity: 0.61 })),
  )
  return (t) => {
    for (let i = 0; i < count; i++) {
      const x = 1.36 * sin(i * 941),
        v = Math.sqrt(1.97 - x * x),
        y = v * (1 - ((t * (0.99 + 0.4 * (i % 3)) + i * 0.658) % 1) * 2)
      points.set([x, y, 0.013, x - 0.018, y - 0.088, 0.013], i * 6)
    }
    rain.attributes.position.needsUpdate = true
  }
}
function theater(g) {
  const paper = canvas(896, 504)
  const tg = group(g, 1.585, 1.785, -4.037)
  picture(paper, 0)
  for (const side of [-1, 1]) {
    box(tg, dark, side * 2.62, -0.11, 0, 0.159, 3.34, 0.236, 0.029)
    box(tg, walnut, side * 2.62, -1.691, 0, 0.296, 0.194, 0.818, 0.041)
    box(tg, red, side * 2.504, 0, 0.05, 0.119, 2.95, 0.11)
    box(tg, darkgold, side * 2.45, 0, 0.075, 0.031, 2.836, 0.107)
    for (let j = 0; j < 4; j++) {
      const u = side * (2.365 + j * 0.091)
      box(tg, walnut, u, 1.308 - j * 0.118, 0.117, 0.176, 0.198, 0.131)
    }
    thread(tg, side * 2.595, 1.256, 0.194, 0.48)
    thread(tg, side * 2.595, -0.749, 0.194, 0.316)
    for (const y of [-1.49, 1.49]) {
      box(tg, walnut, 0, y, 0, 5.71, 0.172, 0.246, 0.032)
      box(tg, rim, 0, y + 0.084, 0.049, 5.72, 0.032, 0.192)
      box(tg, darkgold, 0, y - 0.068, 0.131, 5.39, 0.021, 0.023)
    }
  }
  for (let i = -3; i <= 3; i++) thread(tg, i * 0.675, 1.562, 0.159, 0.09)
  const tex = map(paper)
  panel(tg, tex, 0, 0, 0.05, 4.98, 2.81, { transparent: false, depthWrite: true })
  let next = 0
  return (t, scene) => {
    if (t >= next) {
      picture(paper, t, scene)
      tex.needsUpdate = true
      next = t + 0.088
    }
  }
}
function plaqueRack(g) {
  const p = group(g, -5.672, 0, -3.34)
  p.rotation.y = 0.127
  box(p, walnut, 0, 1.428, 0, 3.09, 2.721, 0.28, 0.078)
  for (let j = -5; j <= 5; j++)
    box(p, j % 2 ? cedar : wood(0x90472a), j * 0.259, 1.455, 0.153, 0.249, 2.557, 0.014)
  for (const s of [-1, 1]) {
    box(p, dark, s * 1.467, 1.485, 0.106, 0.167, 3.01, 0.349, 0.04)
    box(p, walnut, s * 1.467, 0.118, 0, 0.363, 0.23, 0.863, 0.051)
    ball(p, darkgold, s * 1.467, 3.03, 0.12, 0.118)
  }
  for (const y of [0.239, 1.243, 2.618]) {
    box(p, walnut, 0, y, 0.237, 2.943, 0.105, 0.172, 0.022)
    box(p, gold, 0, y + 0.061, 0.254, 2.899, 0.012, 0.174)
  }
  for (let i = -2; i <= 2; i++) {
    const u = i * 0.53
    cyl(p, red, u, 1.108, 0.282, 0.012, 0.263)
    box(p, rim, u, 0.784, 0.274, 0.387, 0.471, 0.092, 0.045)
    ball(p, 0xcb833a, u, 0.784, 0.306, 0.169, 0.205, 0.034, 14)
    cyl(p, red, u, 0.422, 0.279, 0.023, 0.255, 0.047, 7)
    const stem = group(p, u, 0.767, 0.339)
    stem.rotation.z = i * 0.337
    for (let j = 0; j < 3; j++)
      ball(
        stem,
        i % 2 ? 0xa33424 : 0x5e5731,
        sin(j * 2.094) * 0.071,
        cos(j * 2.094) * 0.071,
        0,
        0.031,
        0.076,
        0.008,
        8,
      ).rotation.z = -j * 2.094
  }
  box(p, walnut, 0, 2.804, 0.19, 3.135, 0.32, 0.235, 0.044)
  const label = canvas(640, 96)
  label.textAlign = 'center'
  label.fillStyle = '#ffdb8e'
  label.font = 'bold 76px STFangsong, Songti SC, serif'
  label.fillText('听  见  心  愿', 320, 75)
  panel(p, map(label), 0, 2.816, 0.316, 2.26, 0.312)
  shadow(p, 0, 0.009, 0, 4.7, 1.86, 0.66)
}
function revealBehind(parent) {
  // Thin out only the furniture that stands between the camera and a player.
  // Use a separate material set so other objects with the same wood stay solid.
  const local = new Map()
  parent.traverse((o) => {
    if (!o.material) return
    if (!local.has(o.material)) local.set(o.material, o.material.clone())
    o.material = local.get(o.material)
  })
  const initial = [...local.values()].map((m) => ({
    m,
    alpha: m.opacity,
    transparent: m.transparent,
    depth: m.depthWrite,
  }))
  let last = false
  return (flag) => {
    if (flag === last) return
    last = flag
    for (const { m, alpha, transparent, depth } of initial) {
      m.opacity = flag ? 0.126 * alpha : alpha
      m.transparent = flag || transparent
      m.depthWrite = flag ? false : depth
      m.needsUpdate = true
    }
  }
}
function phonograph(root, live) {
  const p = group(root, 0, 0, -0.198)
  shadow(p, 0, 0.015, 0.03, 5.02, 2.64, 0.61)
  for (const x of [-1.29, 1.29])
    for (const z of [-0.426, 0.426]) ball(p, darkgold, x, 0.125, z, 0.14, 0.126, 0.14, 12)
  box(p, walnut, 0, 0.59, 0, 3.045, 0.921, 1.216, 0.082)
  for (const y of [0.19, 0.96, 1.064]) {
    box(p, y === 0.96 ? rim : cedar, 0, y, 0, 3.232, 0.091, 1.351, 0.036)
    box(p, darkgold, 0, y - 0.033, 0.006, 3.24, 0.023, 1.353)
  }
  box(p, cedar, 0, 0.582, 0.611, 2.75, 0.571, 0.051, 0.021)
  for (const s of [-1, 1]) {
    box(p, gold, s * 1.415, 0.583, 0.617, 0.068, 0.679, 0.068, 0.01)
    box(p, darkgold, s * 1.253, 0.591, 0.658, 0.096, 0.182, 0.042, 0.015)
    line(
      p,
      gold,
      [
        [s * 0.493, 0.414, 0.652],
        [s * 0.699, 0.493, 0.652],
        [s * 1.059, 0.731, 0.652],
      ],
      0.01,
    )
    for (let i = 0; i < 3; i++)
      blossom(p, s * (0.602 + i * 0.177), 0.501 + i * 0.093, 0.654, 0.071 - i * 0.01, i % 2 ? milk : 0xf08b59)
  }
  box(p, gold, 0, 0.62, 0.655, 0.861, 0.289, 0.06, 0.028)
  box(p, 0x361b1b, 0, 0.62, 0.688, 0.72, 0.106, 0.03, 0.012)
  cyl(p, darkgold, -0.349, 1.174, -0.189, 0.415, 0.151)
  cyl(p, 0x301a1b, -0.349, 1.26, -0.189, 0.409, 0.037)
  for (let j = 0; j < 3; j++) ring(p, 0x724239, -0.349, 1.289, -0.189, 0.202 + j * 0.069, 0.004, true)
  cyl(p, silk, -0.349, 1.287, -0.189, 0.131, 0.016)
  ball(p, gold, -0.349, 1.303, -0.189, 0.047)
  line(
    p,
    gold,
    [
      [0.182, 1.103, 0.234],
      [0.182, 1.375, 0.234],
      [-0.207, 1.325, 0.046],
    ],
    0.027,
  )
  // Curved brass neck and fluted petals of the horn.
  line(
    p,
    darkgold,
    [
      [-1.081, 1.121, -0.22],
      [-1.208, 1.543, -0.22],
      [-0.997, 1.836, -0.179],
      [-0.76, 1.95, -0.087],
    ],
    0.132,
  )
  const horn = group(live, -0.914, 1.819, -0.361)
  horn.rotation.set(-0.652, -0.564, 0.165)
  const verts = [],
    indices = [],
    colors = []
  for (let j = 0; j <= 20; j++) {
    const u = j / 20
    for (let i = 0; i <= 80; i++) {
      const a = (i * TAU) / 80,
        s = cos(10 * a),
        r = (0.134 + 0.716 * u * u) * (0.927 + s * 0.073)
      verts.push(sin(a) * r, cos(a) * r, u * 0.881 + s * 0.059 * u)
      const color = new T.Color(0x87360e)
        .lerp(new T.Color(0xffbb45), Math.sqrt(u))
        .multiplyScalar(0.965 + s * 0.12)
      colors.push(color.r, color.g, color.b)
      const k = j * 81 + i
      if (i * j) indices.push(k - 82, k - 1, k, k - 82, k, k - 81)
    }
  }
  const hornGeo = new T.BufferGeometry()
  hornGeo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  hornGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  hornGeo.setIndex(indices)
  hornGeo.computeVertexNormals()
  mesh(
    horn,
    hornGeo,
    new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      metalness: 0.19,
      roughness: 0.57,
      emissive: 0x9a4108,
    }),
  )
  line(
    horn,
    bright,
    Array.from({ length: 80 }, (_, i) => verts.slice(4860 + i * 3, 4863 + i * 3)),
    0.016,
    true,
  )
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10
    line(
      horn,
      gold,
      Array.from({ length: 8 }, (_, j) => {
        const u = j / 7
        return [sin(a) * (0.133 + 0.72 * u * u), cos(a) * (0.133 + 0.72 * u * u), u * 0.94]
      }),
      0.009,
    )
  }
  glow(horn, 0, 0, 0.856, 1.755, 0xffb847, 0.51)
  box(p, walnut, 0.913, 1.374, -0.153, 0.889, 0.572, 0.705, 0.09)
  for (const side of [-1, 1]) {
    const lens = cyl(p, side === -1 ? bright : darkgold, 0.898, 1.349, -0.59 + 0.213 * side, 0.203, 0.239)
    lens.rotation.x = PI / 2
  }
  const spinner = group(live, 1.106, 1.835, -0.086)
  ring(spinner, darkgold, 0, 0, 0, 0.424, 0.066)
  ring(spinner, gold, 0, 0, 0.054, 0.423, 0.022)
  for (let j = 0; j < 3; j++)
    box(spinner, darkgold, 0, 0, 0, 0.794, 0.088, 0.083, 0.022).rotation.z = (j * PI) / 3
  ball(spinner, gold, 0, 0, 0.02, 0.092)
  const crank = group(live, 0.954, 0.601, 0.532)
  cyl(crank, darkgold, 0, 0, 0, 0.095, 0.191).rotation.x = PI / 2
  box(crank, gold, 0.151, 0, 0.103, 0.36, 0.064, 0.068, 0.028)
  cyl(crank, walnut, 0.295, 0, 0.251, 0.059, 0.303).rotation.x = PI / 2
  ball(crank, gold, 0.295, 0, 0.405, 0.062)
  // A brass beam just over the table, widening towards the paper screen.
  const beamM = new T.MeshBasicMaterial({
    color: 0xffdc88,
    transparent: true,
    opacity: 0.102,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const beam = mesh(
    live,
    new T.CylinderGeometry(1.23, 0.167, 3.004, 32, 1, true),
    beamM,
    1.175,
    1.541,
    -2.514,
  )
  beam.rotation.set(-1.438, 0.199, -0.1)
  const fadeHorn = revealBehind(horn),
    fadeReel = revealBehind(spinner)
  return (t, level, active, players) => {
    fadeHorn(players.some((p) => p.z < -0.56 && p.z > -3.24 && p.x > -2.56 && p.x < -0.18))
    fadeReel(players.some((p) => p.z < -0.76 && p.z > -2.91 && p.x > 0.2 && p.x < 1.99))
    spinner.rotation.z = level * 11 + t * 0.21
    crank.rotation.z = -level * 18
    beamM.opacity = 0.042 + 0.1 * level + 0.012 * sin(t * 5) + (active ? 0.055 : 0)
  }
}
function parasol(p, x, z) {
  const g = group(p, x, 0, z)
  cyl(g, walnut, 0, 0.16, 0, 0.49, 0.299, 0.584, 16)
  cyl(g, darkgold, 0, 0.296, 0, 0.506, 0.091)
  const h = group(g, 0, 1.389, 0)
  h.rotation.set(0.414, -0.301, 0.23)
  h.scale.set(0.918, 1, 0.918)
  cyl(h, cedar, 0, -0.404, 0, 0.042, 1.96)
  cyl(h, material(0xfbb034, 'woven'), 0, 0, 0, 0.014, 0.486, 1.135, 24)
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24,
      u = sin(a),
      v = cos(a)
    line(
      h,
      0xb56124,
      [
        [0, 0.244, 0],
        [1.14 * u, -0.246, 1.14 * v],
      ],
      0.01,
    )
    ball(h, gold, 1.14 * u, -0.254, 1.14 * v, 0.022, 0.023, 0.022, 8)
  }
  for (let i = 0; i < 6; i++) {
    const a = rand() * 1.4 - 0.52,
      r = 0.31 + rand() * 0.62
    blossom(h, sin(a) * r, 0.255 - r * 0.431, cos(a) * r, 0.092, i % 2 ? milk : red).rotation.x = -1.145
  }
  ball(h, darkgold, 0, 0.291, 0, 0.082, 0.137, 0.082)
  shadow(g, 0, 0.01, 0, 2.9, 1.95, 0.61)
  return revealBehind(h)
}
function windmill(p, live, x, z) {
  const g = group(p, x, 0, z)
  box(g, walnut, 0, 0.439, 0, 1.478, 0.811, 1.214, 0.052)
  box(g, cedar, 0, 0.864, 0, 1.636, 0.111, 1.331, 0.035)
  box(g, glaze, 0, 0.535, 0.627, 0.74, 0.232, 0.044, 0.019)
  cyl(g, darkgold, 0, 1.319, 0, 0.049, 0.951)
  shadow(g, 0, 0.01, 0, 2.7, 2.2, 0.59)
  const w = group(live, x, 1.702, z + 0.141)
  w.rotation.y = -0.22
  for (let i = 0; i < 6; i++) {
    const leaf = group(w)
    leaf.rotation.z = (TAU * i) / 6
    const s = new T.Shape()
    s.moveTo(0, 0.017)
    s.lineTo(0.01, 0.749)
    s.lineTo(0.381, 0.586)
    s.lineTo(0.239, 0.163)
    s.closePath()
    mesh(
      leaf,
      new T.ShapeGeometry(s),
      new T.MeshStandardMaterial({ color: [0xef7c4b, 0xffdfa1, 0x46b6ad][i % 3], side: T.DoubleSide }),
    ).rotation.y = 0.41
    line(
      leaf,
      milk,
      [
        [0.015, 0, 0],
        [0.003, 0.754, 0],
      ],
      0.013,
    )
  }
  ball(w, gold, 0, 0, 0.013, 0.108)
  return w
}
function camera(g, x, z) {
  const p = group(g, x, 0, z)
  p.rotation.y = -0.355
  box(p, walnut, 0, 0.28, 0, 1.723, 0.536, 1.09, 0.068)
  box(p, cedar, 0, 0.574, 0, 1.838, 0.105, 1.23, 0.043)
  box(p, 0x362124, 0, 0.986, 0, 1.175, 0.696, 0.696, 0.062)
  for (const y of [0.711, 1.264]) box(p, rim, 0, y, 0, 1.19, 0.108, 0.703, 0.022)
  for (const i of [0, 1, 2, 3])
    cyl(
      p,
      [darkgold, 0x332227, gold, 0x273543][i],
      0,
      0.992,
      0.359 + 0.065 * i,
      [0.317, 0.28, 0.243, 0.217][i],
      0.084,
    ).rotation.x = PI / 2
  ball(p, 0x86bcc0, 0.058, 1.082, 0.594, 0.045, 0.039, 0.012)
  cyl(p, red, 0.36, 1.374, 0, 0.097, 0.092)
  box(p, dark, -0.24, 1.416, 0, 0.372, 0.156, 0.256, 0.031)
  box(p, glaze, -0.24, 1.416, 0.142, 0.231, 0.088, 0.011)
  shadow(p, 0, 0.012, 0, 3.2, 1.89, 0.6)
}
function architecture(g) {
  box(g, wood(0x562922), 0, -0.228, 0, 16.31, 0.39, 13)
  const shades = [0xc59467, 0xc08c61, 0xaa6d49, 0xbd885f, 0xb5815d].map(wood)
  for (let j = 0; j < 19; j++) {
    const z = j * 0.598 - 4.511
    let left = -8.21
    while (left < 8) {
      const w = 2.34 + rand() * 3.514
      box(g, shades[(rand() * shades.length) | 0], left + w / 2, -0.059, z, w - 0.012, 0.112, 0.586, 0.014)
      for (const a of [-1, 1]) ball(g, 0x75452c, left + 0.073, 0.001, z + a * 0.17, 0.018, 0.005, 0.018, 7)
      left += w
    }
  }
  box(g, wood(0x723e31), 0, 2.088, -4.66, 16.21, 5.112, 0.26)
  for (const y of [0.153, 0.403, 3.433]) box(g, walnut, 0, y, -4.487, 16.05, 0.192, 0.149)
  for (let j = -17; j <= 17; j++)
    box(g, wood(j % 3 ? 0x8c5035 : 0x935436), j * 0.473, 2.152, -4.498, 0.462, 3.739, 0.034)
  for (const x of [-7.57, -4.233, -0.969, 4.386, 7.58]) {
    box(g, dark, x, 2.314, -4.296, 0.238, 4.907, 0.336, 0.019)
    box(g, cedar, x, 2.245, -4.094, 0.156, 4.72, 0.075)
    box(g, darkgold, x, 0.407, -4.133, 0.297, 0.072, 0.214)
  }
  for (const side of [-1, 1]) {
    const x = side * 7.67
    box(g, cedar, x, 1.238, 0.519, 0.289, 2.74, 11.65)
    for (let j = 0; j < 5; j++) box(g, walnut, x - 0.135 * side, 1.699, -4 + j * 2.51, 0.229, 3.671, 0.265)
    for (let j = 0; j < 7; j++) box(g, dark, x, 2.375, -4 + j * 1.75, 0.527, 0.18, 1.771)
    const post = group(g, x - side * 0.236, 0, 4.771)
    box(post, walnut, 0, 1.745, 0, 0.405, 3.5, 0.418, 0.031)
    for (const y of [0.58, 2.71]) box(post, darkgold, 0, y, 0, 0.431, 0.109, 0.441)
    const eave = group(g, side * 6.094, 3.786, -3.749)
    box(eave, walnut, 0, 0, 0, 4.241, 0.317, 0.444).rotation.z = -side * 0.49
    for (let j = 0; j < 3; j++) {
      const z = 3.316 + j * 1.1
      box(g, walnut, side * 6.802, 0.518, z, 1.55, 1.06, 1.176, 0.037)
      box(g, cedar, side * 6.802, 1.061, z, 1.721, 0.119, 1.222, 0.039)
      if (j === 0) vase(g, side * 7.032, 1.127, z + 0.167, 0.696)
      if (j === 1) books(g, side * 6.81, 1.127, z, 4)
    }
    for (const z of [1.084]) lantern(g, side * 7.227, 2.97, z, 0.84)
    for (let j = 0; j < 4; j++) {
      const x = side * (2.121 + j * 1.617)
      box(g, walnut, x, 0.294, 6.19, 1.661, 0.646, 0.481)
      box(g, cedar, x, 0.671, 6.19, 1.689, 0.134, 0.561, 0.022)
      box(g, darkgold, x, 0.588, 5.931, 1.629, 0.028, 0.031)
    }
    shadow(g, x - side * 0.231, 0.009, 0, 1.731, 17, 0.69)
  }
  shadow(g, 0, 0.014, -4.321, 24, 2.1, 0.71)
  // Woven border and fitted wooden panels along the open edge.
  for (const x of [-1.26, 1.26]) {
    box(g, walnut, x, 0.437, 6.221, 0.235, 0.869, 0.591)
    ball(g, darkgold, x, 0.916, 6.211, 0.161, 0.158, 0.16)
  }
  for (let j = 0; j < 12; j++) {
    const a = j % 2 ? 1 : -1,
      v = j / 12
    const leaf = ball(
      g,
      j % 3 === 0 ? 0xff9178 : 0xffd0b4,
      a * (3.29 + rand() * 3),
      0.011,
      -1.1 + v * 6,
      0.044,
      0.009,
      0.097,
      9,
    )
    leaf.rotation.y = rand() * TAU
  }
}
export function makeRoom(root) {
  const g = group(root),
    live = group(root)
  architecture(g)
  const rainAtWindow = windowScene(g)
  const screen = theater(g)
  plaqueRack(g)
  const plaques = []
  for (let i = 0; i < 3; i++) {
    const hook = group(live, -5.64 + (i - 1) * 0.921, 2.58, -3.011 - 0.12 * (i - 1))
    hook.rotation.y = 0.124
    const piece = tag(hook, i, 1.079)
    piece.position.y = -0.606
    const halo = glow(hook, 0, -0.565, 0.161, 1.534, 0xffbc54, 0.191)
    plaques.push({ hook, piece, halo })
  }
  const hidden = tag(live, 3, 0.87)
  hidden.position.set(-3.866, 2.08, -2.985)
  const gram = phonograph(g, live)
  chest(g, 5.653, 0, -3.39, 2.19)
  vase(g, 6.326, 1.347, -3.401, 0.887)
  books(g, 4.984, 1.379, -3.32, 2)
  lantern(g, 5.132, 2.284, -3.281, 1.02)
  books(g, -3.566, 0.015, -3.758, 3)
  vase(g, -3.183, 0.018, -3.507, 0.941)
  books(g, -1.503, 0.014, -3.703, 4)
  lantern(g, -4.023, 2.351, -3.811, 0.76)
  const cord = [
    [-5.79, 0.21, -3.011],
    [-5.51, 0.031, -2.32],
    [-3.17, 0.031, -1.49],
    [-2.754, 0.031, 0.534],
    [-1.459, 0.033, 1.223],
    [-0.487, 0.026, 1.094],
    [0, 0.62, 0.514],
  ]
  line(g, red, cord, 0.021)
  const fadeParasol = parasol(live, byKey.rain.x, byKey.rain.z)
  const wind = windmill(g, live, 6.198, 0.755)
  camera(g, 4.421, 4.411)
  const bed = group(g, byKey.pet.x, 0.034, byKey.pet.z)
  box(bed, walnut, 0, 0.188, 0, 2.07, 0.395, 1.546, 0.119)
  ball(bed, felt(0xb63333), 0, 0.429, 0, 1.011, 0.196, 0.748)
  ring(bed, milk, 0, 0.482, 0, 0.884, 0.028, true).scale.y = 0.736
  const cat = riceball(live)
  cat.root.position.set(byKey.pet.x - 0.05, 0.651, byKey.pet.z - 0.06)
  cat.root.scale.setScalar(1.287)
  cat.root.rotation.y = -0.369
  for (const side of [-1, 1]) {
    lantern(g, side * 6.849, 2.213, 5.941, 0.92)
    books(g, side * 5.969, 0.772, 6.11, 3)
    vase(g, side * 5.147, 0.774, 6.126, 0.68)
  }
  shadow(g, byKey.pet.x, 0.013, byKey.pet.z, 3.198, 2.36, 0.626)
  const back = group(g, 5.912, 2.45, -4.07)
  for (let i = 0; i < 2; i++) {
    const print = group(back, 0.5 * i - 0.53, 0.18 * sin(i * 3 + 1.36), 0)
    print.rotation.z = i ? -0.109 : 0.066
    box(print, pale, 0, 0, 0, 0.38, 0.527, 0.07)
    box(print, walnut, 0, 0, 0.039, 0.324, 0.436, 0.014)
    ball(print, cedar, 0, 0.042, 0.063, 0.092, 0.108, 0.009, 10)
    ball(print, cedar, 0, -0.107, 0.063, 0.124, 0.087, 0.009, 10)
    line(
      print,
      red,
      [
        [-0.16, 0.259, 0],
        [0, 0.428, 0],
        [0.16, 0.259, 0],
      ],
      0.012,
    )
  }
  batch(g)
  light(root, -4.551, 2.475, -2.31, 0xffa03c, 4.4, 4.53)
  light(root, 4.833, 2.467, -2.21, 0xffad47, 4.2, 4.71)
  light(root, -1.01, 3.073, 1.17, 0xffbd6b, 4, 4.9)
  light(root, -2.581, 1.786, -3.66, 0x74bcff, 4.6, 4.96)
  for (const s of [-1, 1]) light(root, s * 5.98, 2.921, 4.418, 0xffa143, 4.9, 5.53)
  return {
    cat,
    update(
      t,
      {
        id = 0,
        effects = [],
        power = 0,
        working = false,
        pet = 0,
        taken = [],
        open = false,
        extra = false,
        players = [],
        aim = null,
      } = {},
    ) {
      hidden.visible = extra && !taken.includes(3)
      hidden.rotation.z = 0.079 * sin(3 * t)
      rainAtWindow(t)
      screen(t, { id, effects, ending: open, aim })
      fadeParasol(players.some((p) => p.x < byKey.rain.x + 1.62 && p.z < byKey.rain.z && p.z > -2.33))
      gram(t, power, working, players)
      wind.rotation.z = t * 0.339 + (effects.includes('wind') ? t * 2.9 : 0)
      cat.pose(t, pet)
      plaques.forEach(({ hook, piece, halo }, j) => {
        hook.rotation.z = 0.046 * sin(t * 2 + j * 3.14159)
        piece.visible = halo.visible = !taken.includes(j)
        halo.material.opacity = 0.151 + 0.105 * sin(t * 2 + j)
      })
    },
  }
}
