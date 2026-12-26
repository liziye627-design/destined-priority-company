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
  clay,
  ceramic,
  stucco,
  rattan,
  material,
  batch,
  shadow,
  panel,
  glow,
  sunpool,
  light,
} from './craft.js'
import { byKey } from './story.js'
import { riceball, blossom } from './cast.js'
import { plaque, riverNight, picture } from './paper.js'

const rand = random(7100)
// Warm sunlit pastel storybook diorama palette (butter-cream stucco, honey oak, sage mint, coral accents).
const coral = clay(0xe05d4e),
  apricot = clay(0xec9a56),
  butter = clay(0xf4d478),
  oak = wood(0xc48f5a),
  birch = wood(0xdcb887),
  caramel = wood(0xa56d3d),
  espresso = wood(0x6e472f),
  sage = wood(0x7cb598),
  sageDark = wood(0x588d73),
  mint = ceramic(0x88ccb9),
  mintDeep = ceramic(0x5ba38f),
  cream = clay(0xfcf0d6),
  canvasCream = material(0xf7ebd2, 'felt'),
  wallCream = stucco(0xedd8a4),
  wicker = rattan(0xcfa36c),
  leafLight = material(0x82be68, 'leaf'),
  leafMid = material(0x539459, 'leaf'),
  leafDeep = material(0x3a734a, 'leaf'),
  terracotta = ceramic(0xcf7b5a),
  skyBlue = clay(0x70b4d4),
  lampCore = new T.MeshBasicMaterial({ color: 0xffea9e })

const mats = []

function tassel(p, x, y, z, h, col = coral) {
  cyl(p, col, x, y - h * 0.5, z, 0.013, h, 0.013, 6)
  ball(p, cream, x, y - h, z, 0.045, 0.047, 0.045, 10)
  ball(p, gold, x, y - h - 0.068, z, 0.052, 0.06, 0.052, 10)
  cyl(p, col, x, y - h - 0.21, z, 0.048, 0.21, 0.078, 10)
  cyl(p, cream, x, y - h - 0.132, z, 0.058, 0.034, 0.058, 10)
}

export function tag(p, id, size = 1) {
  const root = group(p)
  root.scale.setScalar(size)
  box(root, oak, 0, 0, 0, 0.64, 0.815, 0.106, 0.056)
  box(root, cream, 0, 0, 0.045, 0.608, 0.77, 0.068, 0.036)
  if (id < 3) {
    const t = (mats[id] ??= map(plaque(id)))
    panel(root, t, 0, -0.022, 0.085, 0.562, 0.66)
  }
  ball(root, caramel, 0, 0.304, 0.084, 0.035, 0.033, 0.015, 12)
  ring(root, coral, 0, 0.436, 0, 0.115, 0.022).scale.set(0.58, 1, 1)
  tassel(root, 0, -0.398, 0, 0.024, [coral, sage, skyBlue, apricot][id % 4])
  return batch(root)
}

// Sunlit storybook miniature greenhouse / glass garden lantern (replaces dark red lantern).
export function lantern(p, x, y, z, s = 1) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  cyl(g, darkgold, 0, 0.58, 0, 0.017, 0.66)
  ring(g, gold, 0, 0.36, 0, 0.085, 0.018)
  // Cute sage-green pitched mini cottage lantern cap + cream trim.
  cyl(g, sage, 0, 0.27, 0, 0.06, 0.22, 0.35, 8)
  ring(g, cream, 0, 0.17, 0, 0.34, 0.028, true)
  // Warm glowing honey-glass bulb core inside delicate brass cage.
  ball(g, lampCore, 0, -0.04, 0, 0.245, 0.285, 0.245, 18)
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6
    cyl(g, gold, 0.26 * sin(a), -0.04, 0.26 * cos(a), 0.015, 0.42, 0.015, 8)
  }
  // Rounded cream ceramic base cup & small golden finial.
  cyl(g, cream, 0, -0.25, 0, 0.27, 0.1, 0.21, 16)
  cyl(g, sage, 0, -0.31, 0, 0.19, 0.05, 0.12, 14)
  ball(g, gold, 0, -0.36, 0, 0.045)
  glow(g, 0, -0.04, 0.28, 1.9, 0xffd06e, 0.16)
}

// Lush glazed ceramic vase / potted balcony blooms inspired by Reference #1.
export function vase(p, x, y, z, s = 1, potCol = mint) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  ball(g, potCol, 0, 0.26, 0, 0.26, 0.28, 0.26, 20)
  cyl(g, mintDeep, 0, 0.09, 0, 0.21, 0.13, 0.17, 16)
  cyl(g, potCol, 0, 0.49, 0, 0.135, 0.21, 0.11, 16)
  ring(g, cream, 0, 0.59, 0, 0.138, 0.024, true)
  ring(g, gold, 0, 0.26, 0, 0.262, 0.012, true)
  // Layered glossy green leaves + sunny yellow, cream-white & coral blooms.
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + rand() * 0.4
    const leaf = ball(
      g,
      i % 2 ? leafLight : leafMid,
      sin(a) * 0.22,
      0.66 + rand() * 0.12,
      cos(a) * 0.22,
      0.11,
      0.22,
      0.036,
      10,
    )
    leaf.rotation.set(cos(a) * 0.65, a, -sin(a) * 0.65)
  }
  for (let i = 0; i < 5; i++) {
    const u = (rand() - 0.5) * 1.12,
      v = rand() * 0.56 + 0.92,
      t = (rand() - 0.5) * 0.48
    line(
      g,
      leafDeep,
      [
        [0, 0.52, 0],
        [u * 0.35, 0.8, t * 0.35],
        [u, v, t],
      ],
      0.015,
    )
    const leaf = ball(g, leafMid, u * 0.68, v * 0.8, t, 0.088, 0.195, 0.032, 10)
    leaf.rotation.z = (rand() - 0.5) * 1.6
    const col = [butter, cream, clay(0xff9c84)][i % 3]
    for (let j = 0; j < 5; j++) {
      const a = (TAU * j) / 5
      ball(g, col, u + 0.068 * sin(a), v + 0.068 * cos(a), t, 0.046, 0.084, 0.044, 9).rotation.z = -a
    }
    ball(g, clay(0xf6b946), u, v, t + 0.056, 0.044, 0.044, 0.044, 8)
  }
}

// Lush balcony planter trough filled with green foliage & yellow/white flowers (Reference #1 top).
function planterBox(p, x, y, z, w, d, rotY = 0) {
  const g = group(p, x, y, z)
  g.rotation.y = rotY
  box(g, birch, 0, 0.22, 0, w, 0.42, d, 0.04)
  box(g, cream, 0, 0.43, 0, w + 0.08, 0.07, d + 0.08, 0.03)
  box(g, clay(0x826047), 0, 0.4, 0, w - 0.08, 0.06, d - 0.08, 0.02)
  const count = Math.max(4, Math.round(w * 4))
  for (let i = 0; i < count; i++) {
    const px = ((i + 0.5) / count - 0.5) * (w - 0.22)
    const pz = (rand() - 0.5) * (d - 0.18)
    for (let j = 0; j < 4; j++) {
      const a = (j * TAU) / 4 + rand() * 0.5
      const lf = ball(
        g,
        j % 2 ? leafLight : leafMid,
        px + sin(a) * 0.13,
        0.58 + rand() * 0.16,
        pz + cos(a) * 0.13,
        0.1,
        0.24,
        0.04,
        10,
      )
      lf.rotation.set(cos(a) * 0.55, a, -sin(a) * 0.55)
    }
    blossom(g, px, 0.72 + rand() * 0.2, pz, 0.095 + rand() * 0.03, i % 2 ? butter : cream).rotation.x = -0.55
  }
}

// Adorable pastel miniature gift box (homage to Reference #3 desk world!).
function giftBox(p, x, y, z, w, h, d, bodyCol, ribbonCol, rotY = 0) {
  const g = group(p, x, y + h * 0.5, z)
  g.rotation.y = rotY
  box(g, bodyCol, 0, 0, 0, w, h, d, 0.045)
  box(g, bodyCol, 0, h * 0.42, 0, w + 0.06, h * 0.22, d + 0.06, 0.035)
  box(g, ribbonCol, 0, 0.02, 0, w * 0.18, h + 0.07, d + 0.08, 0.015)
  box(g, ribbonCol, 0, 0.02, 0, w + 0.08, h + 0.07, d * 0.18, 0.015)
  for (const s of [-1, 1]) {
    ring(g, ribbonCol, s * w * 0.14, h * 0.58, 0, w * 0.13, 0.028).rotation.y = s * 0.35
  }
  ball(g, ribbonCol, 0, h * 0.56, 0, 0.06)
}

function books(p, x, y, z, k = 3) {
  const palette = [sage, coral, skyBlue, butter, apricot]
  for (let i = 0; i < k; i++) {
    const g = group(p, x, y + 0.072 + 0.142 * i, z)
    g.rotation.y = (rand() - 0.4) * 0.52
    const cover = palette[(rand() * palette.length) | 0]
    box(g, cover, 0, 0, 0, 0.78, 0.136, 0.54, 0.024)
    box(g, cream, 0.022, 0, 0.02, 0.75, 0.102, 0.51, 0.012)
    box(g, cover, -0.315, 0, 0.022, 0.146, 0.136, 0.55, 0.022)
    box(g, gold, -0.338, 0, 0.302, 0.02, 0.082, 0.008)
  }
}

// Cozy birch & woven-rattan drawer chest with cream enamel top.
function chest(p, x, y, z, w = 1.5) {
  const g = group(p, x, y, z)
  box(g, birch, 0, 0.64, 0, w, 1.26, 0.76, 0.05)
  box(g, oak, 0, 0.09, 0, w + 0.1, 0.12, 0.88, 0.04)
  box(g, cream, 0, 1.27, 0, w + 0.14, 0.12, 0.92, 0.045)
  box(g, sage, 0, 1.21, 0, w + 0.12, 0.04, 0.9, 0.02)
  for (let j = -1; j < 2; j++)
    for (const s of [-1, 1]) {
      const u = (s * w) / 4,
        v = 0.67 + j * 0.35
      box(g, wicker, u, v, 0.39, w / 2 - 0.08, 0.3, 0.068, 0.028)
      box(g, oak, u, v, 0.37, w / 2 - 0.04, 0.33, 0.04, 0.024)
      ball(g, gold, u, v, 0.445, 0.044)
    }
}

// Soft painted cream stucco wall panel with tiny golden star & botanical doodles (Reference #1 bottom!).
function stuccoBackdrop() {
  const c = canvas(1024, 384),
    r = random(404)
  const g = c.createLinearGradient(0, 0, 0, 384)
  g.addColorStop(0, '#fbf0cc')
  g.addColorStop(0.62, '#f4e2b4')
  g.addColorStop(1, '#ebd49d')
  c.fillStyle = g
  c.fillRect(0, 0, 1024, 384)
  // Soft sunlit wall warmth gradient from left window area.
  const sun = c.createRadialGradient(290, 140, 20, 350, 170, 520)
  sun.addColorStop(0, 'rgba(255, 252, 232, 0.55)')
  sun.addColorStop(0.55, 'rgba(255, 245, 210, 0.2)')
  sun.addColorStop(1, 'rgba(255, 240, 200, 0)')
  c.fillStyle = sun
  c.fillRect(0, 0, 1024, 384)
  // Gentle plaster clouds.
  for (let i = 0; i < 320; i++) {
    c.fillStyle = r() > 0.5 ? 'rgba(255, 252, 236, 0.2)' : 'rgba(208, 178, 122, 0.11)'
    c.beginPath()
    c.ellipse(r() * 1024, r() * 384, 14 + r() * 34, 8 + r() * 18, r() * PI, 0, TAU)
    c.fill()
  }
  // Subtle hand-painted butter-gold stars & tiny blossoms like the stucco house in Reference #1!
  for (let i = 0; i < 18; i++) {
    const x = 60 + r() * 900,
      y = 35 + r() * 210,
      s = 8 + r() * 10
    c.save()
    c.translate(x, y)
    c.rotate(r() * 0.5)
    c.fillStyle = i % 3 === 0 ? 'rgba(235, 198, 92, 0.45)' : 'rgba(150, 196, 162, 0.28)'
    c.beginPath()
    for (let k = 0; k < 10; k++) {
      const rad = k % 2 ? s * 0.45 : s,
        a = (k * PI) / 5
      if (k === 0) c.moveTo(sin(a) * rad, -cos(a) * rad)
      else c.lineTo(sin(a) * rad, -cos(a) * rad)
    }
    c.closePath()
    c.fill()
    c.restore()
  }
  return map(c)
}

// Hand-illustrated sunlit pastel playmat rug guiding the Overcooked work triangle (Reference #1 middle & #3 bottom).
function playmatTexture() {
  const c = canvas(1024, 768)
  c.clearRect(0, 0, 1024, 768)
  const rr = (x, y, w, h, rad) => {
    c.beginPath()
    c.roundRect(x, y, w, h, rad)
  }
  // Outer scalloped sage border.
  c.fillStyle = '#87ba9d'
  rr(18, 18, 988, 732, 64)
  c.fill()
  // Inner warm cream woven mat.
  const g = c.createRadialGradient(480, 320, 40, 512, 384, 520)
  g.addColorStop(0, '#f9efd6')
  g.addColorStop(0.7, '#efe0ba')
  g.addColorStop(1, '#e5d09e')
  c.fillStyle = g
  rr(36, 36, 952, 696, 52)
  c.fill()
  // Soft pastel curved storybook ribbon trails (like the painted pastel floor paths in Reference #1 middle!).
  c.save()
  c.lineCap = 'round'
  c.strokeStyle = 'rgba(246, 214, 134, 0.45)'
  c.lineWidth = 34
  c.beginPath()
  c.moveTo(130, 520)
  c.bezierCurveTo(260, 620, 420, 580, 512, 480)
  c.bezierCurveTo(610, 370, 770, 400, 880, 290)
  c.stroke()
  c.strokeStyle = 'rgba(244, 179, 152, 0.28)'
  c.lineWidth = 24
  c.beginPath()
  c.moveTo(170, 250)
  c.bezierCurveTo(340, 190, 440, 340, 512, 575)
  c.bezierCurveTo(640, 625, 790, 560, 860, 470)
  c.stroke()
  // Subtle stitched cream-caramel inner frame + cozy Overcooked triangle stepping stones!
  c.setLineDash([12, 10])
  c.strokeStyle = 'rgba(182, 140, 96, 0.44)'
  c.lineWidth = 3.5
  rr(56, 56, 912, 656, 40)
  c.stroke()
  c.setLineDash([])
  // Soft corner stitched bow accents & faint footpath stepping pebbles guiding wax -> desk <- paper.
  const pebbles = [
    [225, 360], [265, 430], [320, 495], [390, 540],
    [795, 360], [755, 430], [700, 495], [630, 540],
  ]
  for (const [px, py] of pebbles) {
    c.fillStyle = 'rgba(162, 198, 174, 0.34)'
    c.beginPath()
    c.ellipse(px, py, 16, 11, px < 512 ? 0.5 : -0.5, 0, TAU)
    c.fill()
  }
  // Tiny Riceball pawprints leading toward his cozy bottom-left basket!
  for (const [px, py, rot] of [[255, 585, -0.5], [210, 608, -0.6], [168, 622, -0.7]]) {
    c.save()
    c.translate(px, py)
    c.rotate(rot)
    c.fillStyle = 'rgba(218, 152, 92, 0.32)'
    c.beginPath()
    c.arc(0, 0, 7, 0, TAU)
    c.fill()
    for (const dx of [-7, 0, 7]) {
      c.beginPath()
      c.arc(dx, -9, 3.2, 0, TAU)
      c.fill()
    }
    c.restore()
  }
  // Tiny scattered pastel meadow flowers & golden dots.
  const dots = [
    [130, 145],
    [890, 140],
    [135, 625],
    [885, 620],
    [290, 460],
    [735, 455],
    [512, 645],
  ]
  for (const [x, y] of dots) {
    for (let k = 0; k < 5; k++) {
      const a = (k * TAU) / 5
      c.fillStyle = '#fff9eb'
      c.beginPath()
      c.arc(x + sin(a) * 11, y + cos(a) * 11, 7, 0, TAU)
      c.fill()
    }
    c.fillStyle = '#f4c158'
    c.beginPath()
    c.arc(x, y, 6, 0, TAU)
    c.fill()
  }
  c.restore()
  return map(c)
}

function windowScene(g) {
  const h = group(g, -3.85, 2.08, -6.48),
    r = 1.72
  const m = new T.MeshBasicMaterial({ map: map(riverNight()) })
  mesh(h, new T.CircleGeometry(r, 72), m, 0, 0, 0).castShadow = false
  // Pastel sage-mint & cream wooden round conservatory window frame!
  ring(h, sageDark, 0, 0, 0.03, r, 0.155)
  ring(h, cream, 0, 0, 0.082, r - 0.032, 0.092)
  ring(h, gold, 0, 0, 0.132, r - 0.072, 0.022)
  for (const s of [-1, 1]) {
    box(h, cream, s * 1.18, 0, 0.044, 0.068, 2.26, 0.07, 0.015)
    for (const side of [-1, 1]) {
      box(h, cream, s * 0.98, side * 1.04, 0.046, 0.45, 0.064, 0.072, 0.012)
      box(h, cream, s * 0.77, side * 1.25, 0.046, 0.064, 0.43, 0.07, 0.012)
      box(h, cream, s * 1.38, side * 0.52, 0.046, 0.42, 0.056, 0.068, 0.012)
    }
  }
  // Gentle drifting sunlit dust sparkles instead of gloomy dark rain!
  const count = 48,
    points = new Float32Array(3 * count),
    sparkles = new T.BufferGeometry()
  sparkles.setAttribute('position', new T.BufferAttribute(points, 3))
  h.add(
    new T.Points(
      sparkles,
      new T.PointsMaterial({ color: 0xfff8d6, size: 0.048, transparent: true, opacity: 0.72 }),
    ),
  )
  return (t) => {
    for (let i = 0; i < count; i++) {
      const a = i * 1.97 + t * 0.28,
        rad = 0.25 + ((i * 0.42) % 1.2)
      points.set([sin(a) * rad, cos(a * 0.8 + i) * rad * 0.85, 0.02], i * 3)
    }
    sparkles.attributes.position.needsUpdate = true
  }
}

// Pastel sage-mint & birch storybook diorama puppet stage frame with festive bunting!
function theater(g) {
  const paper = canvas(896, 504)
  const tg = group(g, 2.4, 2.02, -6.08)
  tg.scale.setScalar(1.12)
  picture(paper, 0)
  for (const side of [-1, 1]) {
    box(tg, oak, side * 2.62, -0.11, 0, 0.165, 3.32, 0.24, 0.036)
    box(tg, birch, side * 2.62, -1.69, 0, 0.31, 0.195, 0.82, 0.045)
    box(tg, sage, side * 2.502, 0, 0.052, 0.125, 2.94, 0.112, 0.025)
    box(tg, cream, side * 2.445, 0, 0.08, 0.035, 2.83, 0.108)
    for (let j = 0; j < 4; j++) {
      const u = side * (2.365 + j * 0.09)
      box(tg, birch, u, 1.308 - j * 0.118, 0.118, 0.176, 0.196, 0.13, 0.024)
    }
    tassel(tg, side * 2.595, 1.256, 0.195, 0.42, coral)
    tassel(tg, side * 2.595, -0.749, 0.195, 0.28, apricot)
    for (const y of [-1.49, 1.49]) {
      box(tg, oak, 0, y, 0, 5.72, 0.175, 0.248, 0.036)
      box(tg, cream, 0, y + 0.084, 0.052, 5.74, 0.036, 0.195, 0.012)
      box(tg, sage, 0, y - 0.068, 0.132, 5.4, 0.028, 0.026)
    }
  }
  // Cute pastel scalloped bunting flags across the top edge of the stage!
  const flagCols = [coral, butter, sage, skyBlue, apricot, butter, coral]
  for (let i = -3; i <= 3; i++) {
    const fx = i * 0.68
    ball(tg, flagCols[i + 3], fx, 1.38, 0.155, 0.22, 0.14, 0.04, 14)
    ball(tg, cream, fx, 1.26, 0.165, 0.042)
  }
  const tex = map(paper)
  panel(tg, tex, 0, 0, 0.052, 4.98, 2.81, { transparent: false, depthWrite: true })
  let next = 0
  return (t, scene) => {
    if (t >= next) {
      picture(paper, t, scene)
      tex.needsUpdate = true
      next = t + 0.088
    }
  }
}

// Wish plaque display stand inspired by Reference #1 middle's cream & sage scalloped canvas awning booth!
function plaqueRack(g) {
  const p = group(g, -8.35, 0, -5.22)
  p.rotation.y = 0.115
  box(p, birch, 0, 1.428, 0, 3.82, 2.721, 0.28, 0.08)
  // Woven rattan lower back & sunlit birch slats upper back.
  box(p, wicker, 0, 0.72, 0.146, 3.56, 1.04, 0.03, 0.015)
  for (let j = -6; j <= 6; j++)
    box(p, j % 2 ? birch : cream, j * 0.272, 1.92, 0.15, 0.258, 1.34, 0.018)
  for (const s of [-1, 1]) {
    box(p, sage, s * 1.84, 1.485, 0.108, 0.172, 3.01, 0.35, 0.045)
    box(p, oak, s * 1.84, 0.118, 0, 0.365, 0.23, 0.865, 0.055)
    ball(p, butter, s * 1.84, 3.03, 0.12, 0.12)
  }
  for (const y of [0.239, 1.243, 2.618]) {
    box(p, oak, 0, y, 0.238, 3.68, 0.106, 0.174, 0.026)
    box(p, cream, 0, y + 0.058, 0.255, 3.62, 0.018, 0.175)
  }
  // Scalloped cream & sage canopy valance along the top (Reference #1 middle motif!).
  for (let i = -5; i <= 5; i++) {
    ball(p, i % 2 ? canvasCream : sage, i * 0.34, 2.64, 0.36, 0.18, 0.11, 0.06, 14)
  }
  for (let i = -2; i <= 2; i++) {
    const u = i * 0.68
    cyl(p, coral, u, 1.108, 0.282, 0.012, 0.263)
    box(p, cream, u, 0.784, 0.274, 0.42, 0.471, 0.092, 0.05)
    ball(p, [butter, sage, skyBlue, apricot, coral][i + 2], u, 0.784, 0.308, 0.165, 0.19, 0.032, 14)
    cyl(p, coral, u, 0.422, 0.279, 0.022, 0.24, 0.045, 7)
    const stem = group(p, u, 0.767, 0.34)
    stem.rotation.z = i * 0.337
    blossom(stem, 0, 0, 0, 0.075, cream)
  }
  // Warm cream header signboard with crisp espresso storybook lettering.
  box(p, sage, 0, 2.83, 0.19, 3.88, 0.35, 0.25, 0.05)
  box(p, cream, 0, 2.83, 0.295, 3.68, 0.27, 0.06, 0.03)
  const label = canvas(640, 96)
  label.textAlign = 'center'
  label.fillStyle = '#5a3b2c'
  label.font = 'bold 72px "PingFang SC", "Hiragino Sans GB", "Songti SC", serif'
  label.fillText('听  见  心  愿', 320, 74)
  panel(p, map(label), 0, 2.83, 0.332, 2.6, 0.312)
  shadow(p, 0, 0.009, 0, 5.4, 2.0, 0.48)
}

function revealBehind(parent) {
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
      m.opacity = flag ? 0.16 * alpha : alpha
      m.transparent = flag || transparent
      m.depthWrite = flag ? false : depth
      m.needsUpdate = true
    }
  }
}

// Central Overcooked Island: Honey-oak, cream enamel & sage-mint phonograph workstation!
function phonograph(root, live) {
  const cz = -0.45
  const p = group(root, 0, 0, cz)
  shadow(p, 0, 0.015, 0.03, 5.02, 2.64, 0.46)
  for (const x of [-1.29, 1.29])
    for (const z of [-0.426, 0.426]) ball(p, oak, x, 0.125, z, 0.145, 0.13, 0.145, 14)
  // Cream & birch rounded cabinet body with sage molding & rattan inlay!
  box(p, birch, 0, 0.59, 0, 3.045, 0.921, 1.216, 0.09)
  for (const y of [0.19, 0.96, 1.064]) {
    box(p, y === 1.064 ? cream : y === 0.96 ? sage : oak, 0, y, 0, 3.235, 0.095, 1.355, 0.04)
    box(p, gold, 0, y - 0.034, 0.006, 3.24, 0.022, 1.356)
  }
  box(p, wicker, 0, 0.582, 0.611, 2.75, 0.571, 0.052, 0.024)
  for (const s of [-1, 1]) {
    box(p, sage, s * 1.415, 0.583, 0.617, 0.072, 0.68, 0.072, 0.016)
    box(p, gold, s * 1.253, 0.591, 0.658, 0.096, 0.182, 0.042, 0.018)
    line(
      p,
      leafMid,
      [
        [s * 0.493, 0.414, 0.652],
        [s * 0.699, 0.493, 0.652],
        [s * 1.059, 0.731, 0.652],
      ],
      0.012,
    )
    for (let i = 0; i < 3; i++)
      blossom(p, s * (0.602 + i * 0.177), 0.501 + i * 0.093, 0.658, 0.072 - i * 0.008, i % 2 ? cream : coral)
  }
  // Plaque slot bezel in crisp brass & cream.
  box(p, gold, 0, 0.62, 0.655, 0.865, 0.292, 0.064, 0.032)
  box(p, espresso, 0, 0.62, 0.69, 0.72, 0.106, 0.03, 0.014)

  // Turntable & cozy coral-cream vinyl record.
  cyl(p, gold, -0.349, 1.174, -0.189, 0.415, 0.151)
  cyl(p, clay(0x413538, { roughness: 0.34 }), -0.349, 1.26, -0.189, 0.409, 0.037)
  for (let j = 0; j < 3; j++) ring(p, clay(0x6e5f64), -0.349, 1.289, -0.189, 0.202 + j * 0.069, 0.004, true)
  cyl(p, coral, -0.349, 1.287, -0.189, 0.135, 0.018)
  ball(p, cream, -0.349, 1.305, -0.189, 0.048)
  line(
    p,
    gold,
    [
      [0.182, 1.103, 0.234],
      [0.182, 1.375, 0.234],
      [-0.207, 1.325, 0.046],
    ],
    0.028,
  )

  // Curved brass neck and sunlit honey-peach morning-glory horn.
  line(
    p,
    gold,
    [
      [-1.081, 1.121, -0.22],
      [-1.208, 1.543, -0.22],
      [-0.997, 1.836, -0.179],
      [-0.76, 1.95, -0.087],
    ],
    0.132,
  )
  const horn = group(live, -0.914, 1.819, cz - 0.163)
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
      const color = new T.Color(0xbd6724)
        .lerp(new T.Color(0xf2bd4d), Math.sqrt(u))
        .multiplyScalar(0.96 + s * 0.08)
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
      metalness: 0.28,
      roughness: 0.4,
      emissive: 0x6b3a12,
      emissiveIntensity: 0.14,
    }),
  )
  line(
    horn,
    cream,
    Array.from({ length: 80 }, (_, i) => verts.slice(4860 + i * 3, 4863 + i * 3)),
    0.017,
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
  glow(horn, 0, 0, 0.856, 1.45, 0xffd77e, 0.16)

  // Pastel sage & birch projector box + brass film reel + chunky wooden crank.
  box(p, sage, 0.913, 1.374, -0.153, 0.889, 0.572, 0.705, 0.095)
  box(p, cream, 0.913, 1.655, -0.153, 0.92, 0.06, 0.74, 0.03)
  for (const side of [-1, 1]) {
    const lens = cyl(p, side === -1 ? lampCore : gold, 0.898, 1.349, -0.59 + 0.213 * side, 0.203, 0.239)
    lens.rotation.x = PI / 2
  }
  const spinner = group(live, 1.106, 1.835, cz + 0.112)
  ring(spinner, darkgold, 0, 0, 0, 0.424, 0.068)
  ring(spinner, cream, 0, 0, 0.054, 0.423, 0.022)
  for (let j = 0; j < 3; j++)
    box(spinner, gold, 0, 0, 0, 0.794, 0.088, 0.083, 0.025).rotation.z = (j * PI) / 3
  ball(spinner, coral, 0, 0, 0.025, 0.096)

  const crank = group(live, 0.954, 0.601, cz + 0.73)
  cyl(crank, gold, 0, 0, 0, 0.098, 0.191).rotation.x = PI / 2
  box(crank, gold, 0.151, 0, 0.103, 0.36, 0.066, 0.068, 0.03)
  cyl(crank, coral, 0.295, 0, 0.251, 0.064, 0.305).rotation.x = PI / 2
  ball(crank, cream, 0.295, 0, 0.405, 0.066)

  const beamM = new T.MeshBasicMaterial({
    color: 0xfff0b8,
    transparent: true,
    opacity: 0.095,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const beam = mesh(
    live,
    new T.CylinderGeometry(1.45, 0.18, 4.9, 32, 1, true),
    beamM,
    1.58,
    1.62,
    -3.42,
  )
  beam.rotation.set(-1.44, 0.25, -0.1)

  const fadeHorn = revealBehind(horn),
    fadeReel = revealBehind(spinner)
  return (t, level, active, players) => {
    fadeHorn(players.some((p) => p.z < cz - 0.35 && p.z > -4.6 && p.x > -2.8 && p.x < -0.18))
    fadeReel(players.some((p) => p.z < cz - 0.5 && p.z > -4.2 && p.x > 0.2 && p.x < 2.2))
    spinner.rotation.z = level * 11 + t * 0.21
    crank.rotation.z = -level * 18
    beamM.opacity = 0.04 + 0.095 * level + 0.012 * sin(t * 5) + (active ? 0.05 : 0)
  }
}

// Cute glazed mint ceramic elephant watering can (exact homage to Reference #1 top!).
function elephantWateringCan(p, x, y, z, rotY = 0.5) {
  const g = group(p, x, y, z)
  g.rotation.y = rotY
  // Round mint glazed body & 4 stubby little legs.
  ball(g, mint, 0, 0.28, 0, 0.27, 0.24, 0.31, 20)
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) cyl(g, mintDeep, sx * 0.12, 0.08, sz * 0.14, 0.06, 0.14, 0.065, 12)
  // Top water lid rim + curved handle.
  ring(g, cream, 0, 0.49, -0.02, 0.11, 0.022, true)
  ring(g, mintDeep, 0, 0.38, -0.26, 0.18, 0.032, false, PI * 1.15).rotation.y = PI / 2
  // Adorable curved trunk spout & rose sprinkler nozzle.
  line(
    g,
    mint,
    [
      [0, 0.26, 0.24],
      [0, 0.24, 0.42],
      [0, 0.39, 0.5],
      [0, 0.48, 0.56],
    ],
    0.056,
  )
  cyl(g, cream, 0, 0.5, 0.59, 0.085, 0.06, 0.048, 14).rotation.x = 0.95
  // Floppy cute elephant ears & shiny eyes!
  for (const s of [-1, 1]) {
    const ear = ball(g, mintDeep, s * 0.24, 0.31, 0.12, 0.12, 0.15, 0.045, 14)
    ear.rotation.y = s * 0.65
    ball(g, material(0x2d2424, 'bead'), s * 0.1, 0.34, 0.27, 0.026)
    ball(g, cream, s * 0.095, 0.35, 0.292, 0.009)
  }
  return g
}

// Cozy miniature porcelain teapot & teacup set (homage to Reference #1 & #2!).
function teaSet(p, x, y, z) {
  const g = group(p, x, y, z)
  ball(g, cream, 0, 0.16, 0, 0.18, 0.15, 0.18, 18)
  cyl(g, sage, 0, 0.28, 0, 0.1, 0.045, 0.11, 14)
  ball(g, butter, 0, 0.33, 0, 0.042)
  ring(g, cream, -0.18, 0.17, 0, 0.085, 0.02)
  line(
    g,
    cream,
    [
      [0.14, 0.14, 0],
      [0.24, 0.2, 0],
      [0.28, 0.27, 0],
    ],
    0.028,
  )
  // Tiny pastel mint teacup & saucer beside the pot.
  cyl(g, cream, 0.34, 0.02, 0.16, 0.12, 0.024, 0.09, 14)
  cyl(g, mint, 0.34, 0.09, 0.16, 0.082, 0.11, 0.065, 14)
  ring(g, cream, 0.42, 0.095, 0.16, 0.036, 0.012)
}

// Tiny pastel balcony spray bottle (homage to Reference #1 top-left!).
function sprayBottle(p, x, y, z) {
  const g = group(p, x, y, z)
  cyl(g, ceramic(0x9bd7ea), 0, 0.16, 0, 0.078, 0.3, 0.118, 14)
  cyl(g, cream, 0, 0.34, 0, 0.042, 0.08, 0.048, 12)
  box(g, cream, 0.05, 0.41, 0, 0.16, 0.065, 0.055, 0.02)
  box(g, coral, 0.06, 0.35, 0, 0.025, 0.085, 0.022, 0.008).rotation.z = -0.35
}

// Delicate sunlit fairy-light & ivy vine garland across the upper back wall!
function garland(g) {
  const pts = []
  for (let i = 0; i <= 32; i++) {
    const u = i / 32,
      x = -6.3 + u * 12.65,
      sag = Math.abs(sin(u * PI * 3)) * 0.26
    pts.push([x, 3.74 - sag, -6.22])
  }
  line(g, leafDeep, pts, 0.017)
  for (let i = 1; i < 32; i++) {
    const [x, y, z] = pts[i]
    if (i % 2 === 0) {
      ball(g, lampCore, x, y - 0.06, z + 0.02, 0.048, 0.058, 0.048, 8)
      glow(g, x, y - 0.06, z + 0.06, 0.45, 0xffe49c, 0.12)
    } else {
      const lf = ball(g, i % 4 === 1 ? leafLight : leafMid, x, y - 0.03, z + 0.02, 0.064, 0.105, 0.026, 8)
      lf.rotation.z = i % 4 === 1 ? 0.55 : -0.55
    }
  }
}

// Animated sunlit miniature garden butterfly!
function butterfly(p, col) {
  const b = group(p)
  const wings = [-1, 1].map((s) => {
    const w = group(b)
    ball(w, col, s * 0.065, 0.02, 0.02, 0.072, 0.012, 0.065, 10)
    ball(w, cream, s * 0.048, 0.02, -0.045, 0.048, 0.01, 0.044, 8)
    return w
  })
  cyl(b, espresso, 0, 0.01, 0, 0.012, 0.09, 0.012, 6).rotation.x = PI / 2
  return { b, wings }
}

// Sunshower parasol & balcony garden watering corner (preserves exact rainClearance footprint!).
function parasol(p, x, z) {
  const g = group(p, x, 0, z)
  // Honey-oak garden pedestal + pastel mint ceramic elephant watering can nestled at its foot!
  cyl(g, birch, 0, 0.16, 0, 0.5, 0.3, 0.59, 20)
  cyl(g, sage, 0, 0.3, 0, 0.52, 0.08, 0.52, 20)
  sprayBottle(g, 0.52, 0.01, 0.56)
  // Tiny blooming daisy pot beside the pedestal.
  vase(g, -0.58, 0.01, 0.52, 0.56, terracotta)

  const h = group(g, 0, 1.389, 0)
  h.rotation.set(0.414, -0.301, 0.23)
  h.scale.set(0.918, 1, 0.918)
  cyl(h, oak, 0, -0.404, 0, 0.044, 1.96)
  // Soft sunlit butter-yellow & cream garden parasol canopy.
  cyl(h, clay(0xfce18b, { roughness: 0.74 }), 0, 0, 0, 0.014, 0.486, 1.135, 24)
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24,
      u = sin(a),
      v = cos(a)
    line(
      h,
      i % 2 ? cream : caramel,
      [
        [0, 0.244, 0],
        [1.14 * u, -0.246, 1.14 * v],
      ],
      0.012,
    )
    ball(h, cream, 1.14 * u, -0.254, 1.14 * v, 0.028, 0.028, 0.028, 8)
  }
  for (let i = 0; i < 6; i++) {
    const a = rand() * 1.4 - 0.52,
      r = 0.31 + rand() * 0.62
    blossom(h, sin(a) * r, 0.258 - r * 0.431, cos(a) * r, 0.095, i % 2 ? cream : coral).rotation.x = -1.145
  }
  ball(h, sage, 0, 0.295, 0, 0.088, 0.14, 0.088)
  shadow(g, 0, 0.01, 0, 2.9, 1.95, 0.46)
  return revealBehind(h)
}

// Pastel mint two-tier balcony craft table + 6-blade pastel pinwheel (homage to Reference #1 top mint shelf!).
function windmill(p, live, x, z) {
  const g = group(p, x, 0, z)
  // Mint-green slatted 2-tier craft bench with cream oak top & woven shelf.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) box(g, sage, sx * 0.68, 0.44, sz * 0.52, 0.13, 0.86, 0.13, 0.03)
  box(g, wicker, 0, 0.26, 0, 1.4, 0.08, 1.08, 0.03)
  box(g, sage, 0, 0.56, 0, 1.44, 0.44, 1.16, 0.05)
  box(g, cream, 0, 0.864, 0, 1.66, 0.115, 1.35, 0.045)
  box(g, butter, 0, 0.54, 0.605, 0.74, 0.23, 0.048, 0.024)
  ball(g, gold, 0, 0.54, 0.64, 0.038)
  // Tiny potted sprout on the table corner.
  vase(g, -0.54, 0.91, -0.34, 0.44, terracotta)
  cyl(g, oak, 0, 1.32, 0, 0.052, 0.95)
  shadow(g, 0, 0.01, 0, 2.7, 2.2, 0.44)

  const w = group(live, x, 1.702, z + 0.141)
  w.rotation.y = -0.22
  const bladeColors = [0xf27b66, 0xfbe07e, 0x86cfa9, 0x7bc2e6, 0xf9b584, 0xfff3d4]
  for (let i = 0; i < 6; i++) {
    const leaf = group(w)
    leaf.rotation.z = (TAU * i) / 6
    const s = new T.Shape()
    s.moveTo(0, 0.02)
    s.lineTo(0.015, 0.75)
    s.lineTo(0.39, 0.58)
    s.lineTo(0.24, 0.16)
    s.closePath()
    mesh(
      leaf,
      new T.ShapeGeometry(s),
      new T.MeshStandardMaterial({ color: bladeColors[i], roughness: 0.66, side: T.DoubleSide }),
    ).rotation.y = 0.4
    line(
      leaf,
      cream,
      [
        [0.015, 0, 0],
        [0.004, 0.755, 0],
      ],
      0.014,
    )
  }
  ball(w, cream, 0, 0, 0.016, 0.112)
  ball(w, gold, 0, 0, 0.075, 0.062)
  return w
}

// Chunky pastel-mint & cream vintage instant camera on honey-birch craft stool!
function camera(g, x, z) {
  const p = group(g, x, 0, z)
  p.rotation.y = -0.355
  box(p, birch, 0, 0.28, 0, 1.723, 0.536, 1.09, 0.072)
  box(p, cream, 0, 0.574, 0, 1.84, 0.11, 1.235, 0.048)
  box(p, sage, 0, 0.49, 0, 1.78, 0.05, 1.17, 0.02)
  // Camera body: cream enamel + mint ceramic grip wrap + honey leather band!
  box(p, cream, 0, 0.988, 0, 1.18, 0.7, 0.7, 0.095)
  box(p, mint, 0, 0.988, 0, 1.2, 0.36, 0.71, 0.045)
  for (const y of [0.71, 1.268]) box(p, oak, 0, y, 0, 1.19, 0.105, 0.706, 0.028)
  for (const i of [0, 1, 2, 3])
    cyl(
      p,
      [gold, clay(0x4b5c66), cream, material(0x28475c, 'bead')][i],
      0,
      0.992,
      0.359 + 0.065 * i,
      [0.32, 0.282, 0.245, 0.218][i],
      0.084,
    ).rotation.x = PI / 2
  ball(p, clay(0xbcf0ff), 0.062, 1.084, 0.596, 0.048, 0.04, 0.014)
  cyl(p, coral, 0.36, 1.378, 0, 0.102, 0.095)
  box(p, sage, -0.24, 1.418, 0, 0.38, 0.16, 0.26, 0.04)
  box(p, skyBlue, -0.24, 1.418, 0.145, 0.23, 0.088, 0.014)
  // Tiny pastel Polaroid prints resting beside the camera.
  for (let i = 0; i < 2; i++) {
    const snap = group(p, -0.74 + i * 0.06, 0.64 + i * 0.025, 0.36)
    snap.rotation.y = 0.25 - i * 0.35
    box(snap, cream, 0, 0, 0, 0.26, 0.016, 0.3, 0.006)
    box(snap, i ? butter : skyBlue, 0, 0.01, -0.02, 0.21, 0.008, 0.2, 0.003)
  }
  shadow(p, 0, 0.012, 0, 3.2, 1.89, 0.45)
}

function exteriorGarden(g) {
  // Sunlit outer wooden veranda deck, leafy 3D garden trees & neighboring pastel cottages
  // visible beyond the conservatory eaves & front balcony under PerspectiveCamera!
  const skyTerrace = group(g)
  // Wide sunlit meadow/terrace ground plane beneath the loft deck so perspective edges never show void.
  box(skyTerrace, clay(0xa8cf8d), 0, -2.4, 2.2, 72, 0.4, 58)
  // Outer sunlit cedar balcony walkway wrapping left, right & front outside the railings.
  box(skyTerrace, birch, 0, -0.34, 11.4, 34, 0.34, 5.2)
  for (const side of [-1, 1]) {
    box(skyTerrace, birch, side * 14.2, -0.34, 1.4, 5.4, 0.34, 22.8)
    // Lush layered 3D sunlit trees outside both side balconies & behind the rear wall!
    for (const [tx, ty, tz, s] of [
      [side * 14.6, -1.6, -4.2, 1.45],
      [side * 15.2, -1.5, 2.2, 1.25],
      [side * 14.1, -1.6, 8.2, 1.15],
      [side * 9.8, -1.5, -10.8, 1.55],
    ]) {
      const tr = group(skyTerrace, tx, ty, tz)
      cyl(tr, caramel, 0, 1.6 * s, 0, 0.24 * s, 3.4 * s, 0.36 * s, 10)
      ball(tr, leafDeep, 0, 3.6 * s, 0, 1.75 * s, 1.45 * s, 1.65 * s, 16)
      ball(tr, leafMid, -0.6 * s, 4.15 * s, 0.45 * s, 1.32 * s, 1.18 * s, 1.28 * s, 14)
      ball(tr, leafLight, 0.55 * s, 4.45 * s, 0.35 * s, 1.18 * s, 1.05 * s, 1.15 * s, 14)
      for (let k = 0; k < 5; k++) {
        const a = k * 1.25 + tx
        ball(tr, k % 2 ? butter : cream, sin(a) * 1.1 * s, (3.8 + 0.5 * cos(a)) * s, cos(a) * 1.05 * s, 0.14 * s)
      }
    }
    // Neighboring pastel butter-stucco storybook cottages peeking beyond the eaves (homage to Reference #1!).
    const house = group(skyTerrace, side * 18.4, -1.8, -9.8)
    house.rotation.y = -side * 0.28
    box(house, wallCream, 0, 2.6, 0, 6.2, 5.2, 5.4, 0.08)
    const roof = cyl(house, terracotta, 0, 6.45, 0, 0.14, 2.5, 4.4, 4)
    roof.rotation.y = PI / 4
    box(house, skyBlue, 0, 3.2, 2.74, 1.4, 1.55, 0.12, 0.04)
    box(house, cream, 0, 3.2, 2.78, 1.56, 0.12, 0.14)
    box(house, cream, 0, 3.2, 2.78, 0.12, 1.65, 0.14)
  }
  // Open timber gable rafters crowning the top of the back wall for unmistakable 3D architectural volume.
  box(skyTerrace, oak, 0, 5.15, -6.55, 25.4, 0.32, 0.55, 0.04)
  for (let i = -5; i <= 5; i++) {
    box(skyTerrace, birch, i * 2.25, 5.38, -5.75, 0.2, 0.26, 2.15, 0.025).rotation.x = 0.28
  }
}

function architecture(g) {
  exteriorGarden(g)
  // Spacious grand sunlit conservatory honey-oak plank floor (~20.2m x 12.2m playable floor)!
  box(g, oak, 0, -0.228, 1.25, 24.6, 0.39, 17.6)
  const shades = [0xdcb380, 0xd4a874, 0xe1bc8c, 0xcfa06c, 0xd8ae7a].map(wood)
  for (let j = 0; j < 28; j++) {
    const z = j * 0.605 - 6.82
    let left = -12.25
    while (left < 12.1) {
      const w = 2.6 + rand() * 3.8
      box(g, shades[(rand() * shades.length) | 0], left + w / 2, -0.059, z, w - 0.016, 0.112, 0.588, 0.016)
      for (const a of [-1, 1]) ball(g, caramel, left + 0.075, 0.001, z + a * 0.17, 0.016, 0.005, 0.016, 7)
      left += w
    }
  }
  // Wide painted storybook playmat rug centered in the spacious Overcooked work courtyard!
  const mat = panel(g, playmatTexture(), 0, 0.008, 1.55, 14.2, 9.5, { transparent: true, depthWrite: false })
  mat.rotation.x = -PI / 2

  // Butter-cream sunlit stucco back wall + pastel sage wainscoting!
  box(g, wallCream, 0, 2.55, -6.78, 24.4, 5.9, 0.34)
  panel(g, stuccoBackdrop(), 0, 2.94, -6.59, 24.0, 3.85, { transparent: false, depthWrite: true })
  // Sage-mint wood wainscot panelling along lower back wall.
  for (let j = -25; j <= 25; j++)
    box(g, j % 3 ? sage : wood(0x9bcbb2), j * 0.473, 0.74, -6.58, 0.458, 1.38, 0.04, 0.012)
  for (const y of [0.14, 1.44, 3.82]) box(g, y === 1.44 ? cream : oak, 0, y, -6.56, 24.1, 0.16, 0.15, 0.025)
  for (const x of [-11.35, -6.32, -1.52, 6.38, 11.35]) {
    box(g, oak, x, 2.48, -6.38, 0.26, 5.25, 0.36, 0.032)
    box(g, cream, x, 2.42, -6.18, 0.16, 5.02, 0.08, 0.015)
    box(g, gold, x, 0.41, -6.2, 0.31, 0.07, 0.22, 0.015)
  }

  // Sunlit conservatory side railings, pastel ledges, balcony planters & miniature gift boxes!
  for (const side of [-1, 1]) {
    const x = side * 11.45
    box(g, wallCream, x, 1.32, 1.25, 0.3, 2.95, 16.4)
    box(g, sage, x - 0.14 * side, 0.74, 1.25, 0.08, 1.45, 16.2)
    for (let j = 0; j < 7; j++) box(g, oak, x - 0.14 * side, 1.82, -6.0 + j * 2.45, 0.24, 3.85, 0.27, 0.03)
    for (let j = 0; j < 9; j++) box(g, birch, x, 2.52, -6.0 + j * 1.9, 0.56, 0.19, 1.92, 0.03)
    const post = group(g, x - side * 0.24, 0, 7.2)
    box(post, oak, 0, 1.82, 0, 0.42, 3.65, 0.43, 0.04)
    for (const y of [0.58, 2.84]) box(post, cream, 0, y, 0, 0.45, 0.11, 0.46, 0.02)
    const eave = group(g, side * 9.55, 4.15, -5.82)
    box(eave, birch, 0, 0, 0, 4.85, 0.32, 0.46, 0.03).rotation.z = -side * 0.45

    // Side balcony cabinets with planters, books & cozy pastel gift boxes!
    for (let j = 0; j < 4; j++) {
      const z = 3.65 + j * 1.32
      box(g, birch, side * 10.22, 0.52, z, 1.62, 1.06, 1.28, 0.048)
      box(g, cream, side * 10.22, 1.065, z, 1.78, 0.12, 1.34, 0.044)
      box(g, wicker, side * 9.4, 0.52, z, 0.04, 0.76, 1.02, 0.015)
      if (j === 0) vase(g, side * 10.42, 1.13, z + 0.14, 0.78, side < 0 ? mint : terracotta)
      if (j === 1) books(g, side * 10.22, 1.13, z, 3)
      if (j === 2)
        giftBox(
          g,
          side * 10.25,
          1.13,
          z,
          0.66,
          0.54,
          0.66,
          side < 0 ? butter : skyBlue,
          coral,
          side * 0.24,
        )
      if (j === 3) vase(g, side * 10.35, 1.13, z - 0.1, 0.68, side < 0 ? butter : mint)
    }
    lantern(g, side * 10.85, 3.08, 1.25, 0.9)

    // Front sunny balcony sill with lush planter boxes!
    for (let j = 0; j < 5; j++) {
      const fx = side * (2.68 + j * 2.02)
      box(g, birch, fx, 0.294, 8.92, 2.06, 0.646, 0.52, 0.03)
      box(g, cream, fx, 0.671, 8.92, 2.1, 0.135, 0.6, 0.03)
      box(g, sage, fx, 0.588, 8.64, 2.04, 0.035, 0.035)
    }
    planterBox(g, side * 4.45, 0.72, 8.95, 1.42, 0.52)
    shadow(g, x - side * 0.25, 0.009, 1.2, 1.9, 21, 0.36)
  }
  garland(g)
  shadow(g, 0, 0.014, -6.38, 28, 2.3, 0.42)

  // Front center gate posts.
  for (const x of [-1.72, 1.72]) {
    box(g, oak, x, 0.44, 8.94, 0.26, 0.88, 0.62, 0.04)
    ball(g, butter, x, 0.93, 8.93, 0.175, 0.17, 0.175, 16)
  }

  // Scattered soft sunlit pastel flower petals on the spacious wooden floor.
  for (let j = 0; j < 26; j++) {
    const a = j % 2 ? 1 : -1,
      v = j / 26
    const leaf = ball(
      g,
      [0xffa796, 0xfff2c2, 0xb8e6c8][j % 3],
      a * (3.6 + rand() * 5.8),
      0.012,
      -3.4 + v * 10.6,
      0.052,
      0.01,
      0.104,
      9,
    )
    leaf.rotation.y = rand() * TAU
  }

  // Gentle diagonal dappled sunlight pools across the grand balcony floor.
  sunpool(g, -4.2, 0.018, -2.6, 5.4, 3.8, 0.1, -0.35, 0xffe39e)
  sunpool(g, -0.4, 0.018, 0.9, 6.2, 4.1, 0.085, -0.35, 0xffe7ab)
  sunpool(g, 4.1, 0.018, 3.6, 5.8, 3.6, 0.08, -0.35, 0xffe29a)
  sunpool(g, -3.4, 0.018, 4.4, 5.0, 3.2, 0.075, -0.35, 0xffe4a0)
}

export function makeRoom(root) {
  const g = group(root),
    live = group(root)
  architecture(g)
  const windowSparkles = windowScene(g)
  const screen = theater(g)
  plaqueRack(g)
  const plaques = []
  for (let i = 0; i < 3; i++) {
    const hook = group(live, -8.35 + (i - 1) * 1.2, 2.58, -4.85 - 0.13 * (i - 1))
    hook.rotation.y = 0.115
    const piece = tag(hook, i, 1.12)
    piece.position.y = -0.606
    const halo = glow(hook, 0, -0.565, 0.161, 1.56, 0xffe08a, 0.18)
    plaques.push({ hook, piece, halo })
  }
  const hidden = tag(live, 3, 0.9)
  hidden.position.set(-6.05, 2.1, -4.82)

  const gram = phonograph(g, live)
  chest(g, 8.45, 0, -5.25, 2.55)
  vase(g, 9.25, 1.35, -5.26, 0.98, mint)
  teaSet(g, 8.42, 1.33, -5.12)
  books(g, 7.62, 1.38, -5.2, 2)
  lantern(g, 7.82, 2.34, -5.14, 1.08)

  // Interactive Mint Elephant Watering Can & Blooming Flowers perched prominently on left front sill (`garden`)!
  const elephant = elephantWateringCan(live, -3.05, 0.76, 8.62, -1.18)
  elephant.scale.setScalar(1.1)
  const extraBlooms = group(live, -4.45, 1.34, 8.88)
  const bloomCols = [clay(0xffb5c0), butter, cream, clay(0xf9b584), clay(0xffd27c)]
  for (let i = 0; i < 5; i++) {
    const bl = blossom(
      extraBlooms,
      (i - 2) * 0.25,
      0.16 + 0.08 * sin(i * 2.1),
      (i % 2 ? 0.06 : -0.06),
      0.145,
      bloomCols[i],
    )
    bl.rotation.x = -0.58
  }
  extraBlooms.scale.setScalar(0.01)
  const sprayDrops = Array.from({ length: 10 }, () =>
    ball(live, clay(0x88dcff), -3.6, 1.2, 8.72, 0.036, 0.056, 0.036, 8),
  )

  // Interactive Pastel Ceramic & Brass Cat-Ear Service Bell perched prominently on right front sill (`bell`)!
  const bellRig = group(live, 3.05, 0.76, 8.62)
  bellRig.scale.setScalar(1.24)
  cyl(bellRig, oak, 0, 0.03, 0, 0.24, 0.06, 0.26, 18)
  const bellBody = group(bellRig, 0, 0.06, 0)
  ball(bellBody, mint, 0, 0.12, 0, 0.22, 0.17, 0.22, 20)
  ring(bellBody, cream, 0, 0.05, 0, 0.225, 0.025, true)
  for (const s of [-1, 1]) {
    const ear = cyl(bellBody, butter, s * 0.11, 0.25, 0, 0.01, 0.1, 0.058, 4)
    ear.rotation.z = -s * 0.34
  }
  cyl(bellBody, gold, 0, 0.3, 0, 0.055, 0.055, 0.04, 14)
  ball(bellBody, coral, 0, 0.35, 0, 0.058)
  const bellWave = ring(live, new T.MeshBasicMaterial({ color: 0xffdf7a, transparent: true, opacity: 0 }), 3.05, 1.22, 8.62, 0.36, 0.03, true)

  // Three delicate sunlit pastel butterflies fluttering across the spacious conservatory!
  const flies = [butterfly(live, butter), butterfly(live, clay(0xffa796)), butterfly(live, clay(0x9ee0c6))]

  // Lush balcony plants & storybooks tucked beside the sunlit round garden archway,
  // leaving a wide open stepping-stone threshold mat right in front of the doorway!
  books(g, -5.25, 0.015, -5.65, 3)
  vase(g, -5.1, 0.018, -5.15, 0.94, terracotta)
  books(g, -2.25, 0.014, -5.6, 4)
  lantern(g, -5.65, 2.55, -5.75, 0.82)

  // Inviting walk-through woven doormat + stepping stones + gently pulsing golden exit chevron!
  const doorMat = group(g, -3.85, 0.022, -4.92)
  box(doorMat, wicker, 0, 0, 0, 2.15, 0.035, 1.08, 0.04)
  box(doorMat, cream, 0, 0.015, 0, 1.92, 0.016, 0.86, 0.02)
  const doorChev = group(live, -3.85, 0.048, -4.92)
  const chevMat = new T.MeshBasicMaterial({ color: 0xffdf78, transparent: true, opacity: 0.78, depthWrite: false })
  for (const s of [-1, 1]) {
    const bar = box(doorChev, chevMat, s * 0.21, 0, 0, 0.44, 0.012, 0.085)
    bar.rotation.y = -s * 0.64
    bar.castShadow = false
  }
  const doorAura = glow(live, -3.85, 0.16, -4.98, 2.25, 0xffe9a6, 0.24)
  doorAura.rotation.x = -PI / 2

  // Cozy coral woven craft cord connecting the plaque stand across the wooden floor to the phonograph.
  const cord = [
    [-8.35, 0.21, -4.85],
    [-7.65, 0.031, -3.55],
    [-4.65, 0.031, -2.25],
    [-3.45, 0.031, 0.25],
    [-1.75, 0.033, 1.35],
    [-0.55, 0.026, 1.05],
    [0, 0.62, 0.25],
  ]
  line(g, coral, cord, 0.024)

  const fadeParasol = parasol(live, byKey.rain.x, byKey.rain.z)
  const wind = windmill(g, live, byKey.wind.x, byKey.wind.z)
  camera(g, byKey.photo.x, byKey.photo.z)

  // Riceball's cozy woven rattan basket & sage-green gingham plush cushion (homage to Reference #2!).
  const bed = group(g, byKey.pet.x, 0.034, byKey.pet.z)
  box(bed, wicker, 0, 0.188, 0, 2.24, 0.39, 1.68, 0.14)
  box(bed, oak, 0, 0.36, 0, 2.28, 0.075, 1.72, 0.04)
  ball(bed, material(0xffffff, 'gingham'), 0, 0.435, 0, 1.08, 0.21, 0.82, 28)
  ring(bed, cream, 0, 0.485, 0, 0.96, 0.032, true).scale.y = 0.74
  const cat = riceball(live)
  cat.root.position.set(byKey.pet.x - 0.05, 0.56, byKey.pet.z - 0.06)
  cat.root.scale.setScalar(1.16)
  cat.root.rotation.y = -0.369

  for (const side of [-1, 1]) {
    lantern(g, side * 10.2, 2.35, 8.55, 0.94)
    books(g, side * 8.9, 0.772, 8.75, 3)
    vase(g, side * 7.65, 0.774, 8.78, 0.78, side < 0 ? mint : butter)
  }
  shadow(g, byKey.pet.x, 0.013, byKey.pet.z, 3.4, 2.5, 0.46)

  // Cute pastel Polaroid photos pinned above the right drawer chest.
  const back = group(g, 8.65, 2.65, -6.12)
  for (let i = 0; i < 2; i++) {
    const print = group(back, 0.56 * i - 0.56, 0.18 * sin(i * 3 + 1.36), 0)
    print.rotation.z = i ? -0.105 : 0.07
    box(print, cream, 0, 0, 0, 0.44, 0.56, 0.06, 0.02)
    box(print, i ? skyBlue : butter, 0, 0.04, 0.036, 0.36, 0.37, 0.014)
    ball(print, coral, 0, 0.08, 0.052, 0.085, 0.098, 0.01, 10)
    ball(print, sage, 0, -0.05, 0.052, 0.12, 0.078, 0.01, 10)
    box(print, coral, 0, 0.27, 0.04, 0.15, 0.048, 0.012, 0.008)
  }

  // Subtle volumetric golden morning sunbeam cone pouring through the grand circular window!
  const sunRayMat = new T.MeshBasicMaterial({
    color: 0xffe49e,
    transparent: true,
    opacity: 0.04,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  })
  const sunRay = mesh(
    live,
    new T.CylinderGeometry(1.38, 3.55, 8.6, 24, 1, true),
    sunRayMat,
    -1.85,
    1.78,
    -3.35,
  )
  sunRay.rotation.set(1.16, 0.26, -0.42)
  sunRay.castShadow = sunRay.receiveShadow = false

  batch(g)

  // Warm sunlit local accents spread across the spacious conservatory.
  light(root, -3.85, 2.6, -4.8, 0xffeab8, 1.35, 8.5)
  light(root, 7.6, 2.7, -3.4, 0xffdca0, 1.05, 7.5)
  light(root, -0.8, 3.5, 1.8, 0xffe8b8, 0.95, 8.0)
  light(root, 5.2, 2.8, 4.8, 0xffe4b0, 0.72, 6.8)
  light(root, -5.2, 2.8, 4.8, 0xffe4b0, 0.72, 6.8)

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
        water = 0,
        waterAt = -10,
        bellAt = -10,
      } = {},
    ) {
      hidden.visible = extra && !taken.includes(3)
      hidden.rotation.z = 0.079 * sin(3 * t)
      windowSparkles(t)
      screen(t, { id, effects, ending: open, aim })
      fadeParasol(players.some((p) => p.x < byKey.rain.x + 2.15 && p.z < byKey.rain.z && p.z > -3.2))
      gram(t, power, working, players)
      wind.rotation.z = t * 0.339 + (effects.includes('wind') ? t * 2.9 : 0)
      cat.pose(t, pet)
      sunRayMat.opacity = 0.036 + 0.008 * sin(t * 1.2)
      doorChev.position.z = -4.92 - 0.11 * sin(t * 3.1)
      doorAura.material.opacity = 0.18 + 0.14 * (0.5 + 0.5 * sin(t * 3.1))
      // Animate interactive mint elephant watering can + progressive flower blooms!
      const wt = t - waterAt
      const pouring = wt >= 0 && wt < 0.72
      elephant.rotation.z = pouring ? 0.44 * sin((wt / 0.72) * PI) : 0.03 * sin(t * 1.8)
      elephant.position.y = pouring ? 0.76 + 0.18 * sin((wt / 0.72) * PI) : 0.76
      const targetBloom = effects.includes('flower') ? 1.18 : water > 0 ? 0.3 + water * 0.28 : 0.01
      extraBlooms.scale.setScalar(extraBlooms.scale.x + (targetBloom - extraBlooms.scale.x) * 0.18)
      extraBlooms.rotation.y = 0.08 * sin(t * 2.2)
      sprayDrops.forEach((d, i) => {
        d.visible = pouring
        if (!pouring) return
        const u = (wt * 2.6 + i * 0.1) % 1
        d.position.set(-3.42 - u * 0.85 + (i % 3 - 1) * 0.07, 1.32 + 0.26 * sin(u * PI) - u * 0.32, 8.74 + (i % 2 ? 0.06 : -0.06))
        d.scale.setScalar(1 - u * 0.45)
      })
      // Animate interactive pastel service bell + golden chime ripple!
      const bt = t - bellAt
      const ringing = bt >= 0 && bt < 0.85
      bellBody.rotation.z = ringing ? 0.28 * sin(bt * 34) * (1 - bt / 0.85) : 0
      bellBody.position.y = ringing ? 0.06 + 0.05 * Math.abs(sin(bt * 18)) * (1 - bt / 0.85) : 0.06
      bellWave.visible = ringing
      if (ringing) {
        bellWave.scale.setScalar(1 + bt * 2.5)
        bellWave.material.opacity = 0.75 * (1 - bt / 0.85)
      }
      // Gentle animated garden butterflies drifting across the spacious sunlit conservatory!
      flies.forEach(({ b, wings }, i) => {
        const a = t * (0.5 + i * 0.18) + i * 2.3
        b.position.set(
          [-4.2, 4.4, 0.2][i] + sin(a) * (1.8 + i * 0.35),
          1.85 + 0.36 * sin(t * 1.9 + i * 2),
          [-2.2, 4.2, 2.4][i] + cos(a * 0.78) * 1.6,
        )
        b.rotation.y = a + PI / 2
        const flap = 0.72 * sin(t * 16 + i * 3)
        wings[0].rotation.z = flap
        wings[1].rotation.z = -flap
      })
      plaques.forEach(({ hook, piece, halo }, j) => {
        hook.rotation.z = 0.046 * sin(t * 2 + j * 3.14159)
        piece.visible = halo.visible = !taken.includes(j)
        halo.material.opacity = 0.14 + 0.08 * sin(t * 2 + j)
      })
    },
  }
}
