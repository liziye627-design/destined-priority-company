import { modeledDistrict } from './quay/game.js'
import {
  T,
  group,
  mesh,
  box,
  cyl,
  ball,
  ring,
  line,
  shadow,
  glow,
  light,
  canvas,
  panel,
  map,
  material,
  wood,
  clay,
  ceramic,
  stucco,
  rattan,
  gold,
  darkgold,
  batch,
  random,
  sin,
  cos,
  PI,
  TAU,
  clamp,
} from './craft.js'
import { villager } from './street.js'
import { blossom } from './cast.js'

const lit = (color) => new T.MeshBasicMaterial({ color, toneMapped: false })
const pearl = lit(0xffedab),
  cabin = lit(0xffba5a),
  redLit = lit(0xf27252),
  warmBulb = lit(0xffe6a3),
  windowWarm = lit(0xffcb78),
  moonGlow = lit(0xfff5d6)

// Shared rich tactile miniature diorama materials for Wind Town & its 4 enterable shops.
const timber = wood(0x6e472d),
  oak = wood(0xa97447),
  birch = wood(0xcfa574),
  walnut = wood(0x4b2f1f),
  plaster = stucco(0xd9ccb2),
  plasterWarm = stucco(0xe6d4b2),
  plasterShop = stucco(0xe5cfa8),
  sageWood = wood(0x55846e),
  mintWood = wood(0x7fb49e),
  creamTrim = clay(0xf5e8cf),
  brickRoof = ceramic(0x8e523e),
  slateRoof = ceramic(0x4a5b6a),
  stoneMat = stucco(0x8d8882),
  stoneLt = stucco(0xb2aba0),
  crimsonCloth = material(0xb73d31, 'felt'),
  leafDeep = material(0x274d3d, 'leaf'),
  leafMid = material(0x3a6d52, 'leaf'),
  leafLit = material(0x5d8f62, 'leaf'),
  terracotta = ceramic(0xb86446),
  galvanized = material(0x8d9ca3, 'metal'),
  darkIron = material(0x282d33, 'metal'),
  brass = material(0xd7a855, 'metal')

function signboard(parent, text, x, y, z, w, h, bg = '#f3e3c2', fg = '#3b2416', border = '#6c4427') {
  const c = canvas(512, 160)
  c.fillStyle = border
  c.fillRect(0, 0, 512, 160)
  c.fillStyle = bg
  c.fillRect(14, 14, 484, 132)
  c.strokeStyle = border
  c.lineWidth = 4
  c.strokeRect(24, 24, 464, 112)
  c.fillStyle = fg
  const px = text.length > 7 ? 48 : text.length > 4 ? 62 : 76
  c.font = `bold ${px}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(text, 256, 84, 444)
  const g = group(parent, x, y, z)
  box(g, walnut, 0, 0, 0, w, h, 0.14, 0.03)
  panel(g, map(c), 0, 0, 0.076, w - 0.08, h - 0.08, { transparent: false, depthWrite: true })
  return g
}

function cobbleTex() {
  const c = canvas(1024, 512),
    r = random(3102)
  const bg = c.createLinearGradient(0, 0, 0, 512)
  bg.addColorStop(0, '#5a6373')
  bg.addColorStop(0.55, '#7c7672')
  bg.addColorStop(1, '#686260')
  c.fillStyle = bg
  c.fillRect(0, 0, 1024, 512)
  const rows = 14,
    cols = 24
  const rh = 512 / rows,
    cw = 1024 / cols
  for (let row = 0; row < rows; row++) {
    const shift = (row % 2) * cw * 0.5
    for (let col = -1; col <= cols; col++) {
      const shade = 0.86 + r() * 0.24
      const warm = row > 3 && row < 11 ? 14 : 0
      const R = Math.min(255, Math.round((132 + warm) * shade))
      const G = Math.min(255, Math.round((124 + warm * 0.7) * shade))
      const B = Math.min(255, Math.round((118 - warm * 0.2) * shade))
      c.fillStyle = `rgb(${R},${G},${B})`
      c.beginPath()
      c.roundRect(col * cw + shift + 3, row * rh + 3, cw - 6, rh - 6, 5)
      c.fill()
      c.strokeStyle = 'rgba(255,234,200,0.08)'
      c.lineWidth = 2
      c.stroke()
    }
  }
  const tex = map(c)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(2.8, 1.5)
  return tex
}

function tileFloorTex(a = '#b36b43', b = '#9e5735', border = '#5d846c') {
  const c = canvas(512, 512),
    r = random(551)
  c.fillStyle = border
  c.fillRect(0, 0, 512, 512)
  c.fillStyle = '#d7b78c'
  c.fillRect(28, 28, 456, 456)
  const n = 8,
    step = 440 / n
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      c.fillStyle = (x + y) % 2 ? a : b
      c.globalAlpha = 0.88 + r() * 0.12
      c.fillRect(36 + x * step + 2, 36 + y * step + 2, step - 4, step - 4)
    }
  }
  c.globalAlpha = 1
  return map(c)
}

function plankFloorTex(cols = ['#9e6d43', '#8f5f39', '#a9774c', '#845633']) {
  const c = canvas(512, 512),
    r = random(719)
  c.fillStyle = '#5a3a23'
  c.fillRect(0, 0, 512, 512)
  for (let row = 0; row < 12; row++) {
    let x = -((row * 53) % 120)
    while (x < 512) {
      const w = 110 + r() * 130
      c.fillStyle = cols[(r() * cols.length) | 0]
      c.fillRect(x + 2, row * 42.6 + 2, w - 4, 39)
      x += w
    }
  }
  return map(c)
}

function twilightSkyTex() {
  const c = canvas(1024, 512),
    r = random(409)
  const g = c.createLinearGradient(0, 0, 0, 512)
  g.addColorStop(0, '#0a1d3a')
  g.addColorStop(0.35, '#13325c')
  g.addColorStop(0.68, '#1e4d82')
  g.addColorStop(0.88, '#366898')
  g.addColorStop(1, '#4c7296')
  c.fillStyle = g
  c.fillRect(0, 0, 1024, 512)
  // Soft warm horizon glow from across the river.
  const hz = c.createRadialGradient(512, 430, 30, 512, 430, 440)
  hz.addColorStop(0, 'rgba(255, 198, 132, 0.28)')
  hz.addColorStop(0.55, 'rgba(130, 185, 232, 0.14)')
  hz.addColorStop(1, 'rgba(15, 40, 75, 0)')
  c.fillStyle = hz
  c.fillRect(0, 0, 1024, 512)
  // Delicate evening stars.
  for (let i = 0; i < 95; i++) {
    c.fillStyle = `rgba(255, 246, 214, ${0.28 + r() * 0.65})`
    c.beginPath()
    c.arc(r() * 1024, r() * 260, 0.9 + r() * 1.6, 0, TAU)
    c.fill()
  }
  return map(c)
}

function mist(g, n, size) {
  const clouds = Array.from({ length: n }, () => {
    const cloud = shadow(g, 0, 0, 0, 1, 1, 0.36, 0xfff4d8)
    cloud.rotation.x = -0.35
    return cloud
  })
  return (t, strength = 1) => {
    clouds.forEach((p, i) => {
      const q = (t * 0.45 + i / n) % 1
      const x = 0.18 * sin(i * 5) + q * 0.14 * sin(t * 3 + i)
      p.position.set(size * x, size * q * 1.31, 0)
      p.material.opacity = strength * 0.3 * (1 - q)
      p.scale.setScalar(size * (0.32 + q * 0.89))
    })
  }
}

function flowerBucket(parent, x, y, z, col = clay(0xfff5e4), s = 1) {
  const g = group(parent, x, y, z)
  g.scale.setScalar(s)
  cyl(g, galvanized, 0, 0.24, 0, 0.21, 0.48, 0.16, 14)
  ring(g, darkIron, 0, 0.46, 0, 0.215, 0.015, true)
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5
    const lf = ball(g, i % 2 ? leafLit : leafMid, sin(a) * 0.17, 0.56, cos(a) * 0.17, 0.1, 0.19, 0.04, 8)
    lf.rotation.set(cos(a) * 0.5, a, -sin(a) * 0.5)
    blossom(g, sin(a + 0.3) * 0.14, 0.65 + (i % 2) * 0.1, cos(a + 0.3) * 0.14, 0.095, col).rotation.x = -0.45
  }
  blossom(g, 0, 0.74, 0, 0.11, col).rotation.x = -0.3
}

function hangingLamp(parent, x, y, z, col = brass, scale = 1) {
  const g = group(parent, x, y, z)
  g.scale.setScalar(scale)
  cyl(g, darkIron, 0, 0.55, 0, 0.016, 1.1, 0.016, 8)
  cyl(g, col, 0, 0.04, 0, 0.09, 0.18, 0.34, 16)
  ball(g, warmBulb, 0, -0.07, 0, 0.12, 0.11, 0.12, 12)
  glow(g, 0, -0.1, 0.05, 1.45, 0xffc66e, 0.24)
  return g
}

function treeCrown(parent, x, y, z, s = 1) {
  const g = group(parent, x, y, z)
  cyl(g, walnut, 0, 1.8 * s, 0, 0.24 * s, 3.8 * s, 0.38 * s, 10)
  const canopy = group(g, 0, 3.8 * s, 0)
  ball(canopy, leafDeep, 0, 0, 0, 1.9 * s, 1.45 * s, 1.75 * s, 14)
  ball(canopy, leafMid, -0.85 * s, 0.45 * s, 0.5 * s, 1.38 * s, 1.1 * s, 1.28 * s, 12)
  ball(canopy, leafLit, 0.78 * s, 0.62 * s, 0.42 * s, 1.22 * s, 0.98 * s, 1.12 * s, 12)
  ball(canopy, leafMid, 0.15 * s, 0.95 * s, -0.35 * s, 1.15 * s, 0.9 * s, 1.05 * s, 12)
  return canopy
}

// ============================================================================
// 1. FULL 3D RIVERSIDE VISTA (shared background depth + live animated ferry)
// ============================================================================
function buildRiverBackdrop(parent, zBase = -11.5, fullQuay = true) {
  const g = group(parent)
  // Gradient twilight sky dome panel far behind the distant hills.
  const sky = panel(g, twilightSkyTex(), 0, 12.5, -52, 130, 48, { transparent: false, depthWrite: true })
  sky.castShadow = sky.receiveShadow = false
  // Radiant 3D full moon perched above the river horizon.
  ball(g, moonGlow, fullQuay ? 4.8 : 2.6, fullQuay ? 9.4 : 7.0, -46, fullQuay ? 1.15 : 0.72, fullQuay ? 1.15 : 0.72, 0.25, 20)
  glow(g, fullQuay ? 4.8 : 2.6, fullQuay ? 9.4 : 7.0, -45.5, fullQuay ? 7.5 : 4.6, 0xffeec4, 0.28)

  // Layered 3D twilight river hills & distant illuminated city skyline!
  const hillDeep = new T.MeshStandardMaterial({ color: 0x1a3457, roughness: 0.96 })
  const hillMid = new T.MeshStandardMaterial({ color: 0x22426b, roughness: 0.95 })
  const bldgMat = new T.MeshStandardMaterial({ color: 0x1c385c, roughness: 0.85 })
  const rand = random(fullQuay ? 904 : 917)
  for (let i = -5; i <= 5; i++) {
    ball(g, i % 2 ? hillDeep : hillMid, i * 10.5, -1.8, -42 - (i % 2) * 3, 10.5, 6.2 + (i % 3) * 1.4, 5.5, 16)
  }
  for (let i = -14; i <= 14; i++) {
    const bx = i * 2.75 + (rand() - 0.5) * 0.9
    const bh = 2.6 + rand() * 6.8 + (Math.abs(i) < 5 ? 2.4 : 0)
    const bw = 1.15 + rand() * 1.25
    const bz = -33 - rand() * 6
    box(g, bldgMat, bx, bh * 0.5 - 0.6, bz, bw, bh, 1.6)
    // Glowing twilight skyscraper windows!
    const rows = Math.floor(bh * 1.1)
    for (let r = 1; r < rows; r += 2) {
      if (rand() > 0.38) {
        box(
          g,
          rand() > 0.35 ? windowWarm : pearl,
          bx + (rand() - 0.5) * bw * 0.45,
          r * 0.78,
          bz + 0.84,
          bw * 0.42,
          0.16,
          0.04,
        )
      }
    }
  }

  // Graceful 3D Cross-River Arch Bridge spanning the river!
  const bridge = group(g, 0, 0, -24.5)
  const deckMat = new T.MeshStandardMaterial({ color: 0x35577c, roughness: 0.82 })
  box(bridge, deckMat, 0, 2.25, 0, 64, 0.48, 1.35)
  for (let i = -6; i <= 6; i++) {
    box(bridge, deckMat, i * 4.8, 1.0, 0, 0.52, 2.5, 1.15)
    if (i < 6) {
      const arch = ring(bridge, deckMat, i * 4.8 + 2.4, 1.25, 0, 2.2, 0.18)
      arch.scale.set(1, 0.44, 0.8)
    }
    ball(bridge, warmBulb, i * 4.8, 2.72, 0.62, 0.12)
    glow(bridge, i * 4.8, 2.72, 0.72, 1.2, 0xffd27a, 0.22)
  }

  // Shimmering deep twilight 3D river water plane!
  const waterMat = new T.MeshStandardMaterial({
    color: 0x1c4a7a,
    roughness: 0.24,
    metalness: 0.32,
  })
  const water = mesh(g, new T.PlaneGeometry(110, 44), waterMat, 0, -0.52, zBase - 14)
  water.rotation.x = -PI / 2
  water.receiveShadow = true
  water.castShadow = false

  // Warm reflections of bridge & city lights shimmering on the river surface!
  const glints = Array.from({ length: fullQuay ? 48 : 18 }, (_, i) => {
    const gx = (i / (fullQuay ? 48 : 18) - 0.5) * (fullQuay ? 34 : 18) + sin(i * 4.7) * 0.8
    const gz = zBase - 1.5 - ((i * 3.17) % 16)
    const gl = glow(g, gx, -0.42, gz, 0.42, i % 3 ? 0x7accff : 0xffc67d, 0.42)
    gl.rotation.x = -PI / 2
    gl.scale.set(1.6, 0.24, 1)
    return { gl, gx }
  })

  batch(g)
  return (t) => {
    glints.forEach(({ gl, gx }, i) => {
      gl.position.x = gx + 0.12 * sin(t * 1.4 + i * 1.3)
      gl.material.opacity = 0.22 + 0.32 * Math.pow(Math.max(0, cos(t * 2.4 + i * 2.9)), 2)
    })
  }
}

// ============================================================================
// 2. LIVE 3D FERRY BOAT + PIER BELL ECHO
// ============================================================================
function ferry(parent) {
  const g = group(parent, 0.6, -0.35, -13.2)
  const boat = group(g)
  const hull = material(0x254464),
    trim = material(0x34787a),
    enamel = material(0xe6dcba)
  box(boat, hull, 0, 0, 0, 3.05, 0.26, 0.72, 0.08)
  box(boat, trim, 0, 0.12, 0, 3.12, 0.1, 0.76, 0.03)
  for (const side of [-1, 1]) {
    ball(boat, hull, side * 1.44, 0.04, 0, 0.3, 0.18, 0.34, 12)
    ball(boat, side > 0 ? redLit : pearl, side * 1.58, 0.24, 0, 0.05)
  }
  box(boat, enamel, 0.04, 0.36, 0, 2.42, 0.36, 0.6, 0.05)
  box(boat, trim, 0.04, 0.56, 0, 2.66, 0.08, 0.72)
  for (let i = -5; i <= 5; i++)
    box(boat, i % 3 ? cabin : pearl, i * 0.21 + 0.04, 0.36, 0.31, 0.14, 0.19, 0.02)
  box(boat, enamel, -0.66, 0.72, 0, 0.68, 0.28, 0.48)
  box(boat, cabin, -0.66, 0.73, 0.25, 0.5, 0.14, 0.04)
  box(boat, trim, -0.66, 0.88, 0, 0.78, 0.08, 0.54)
  cyl(boat, trim, 0.34, 0.78, 0, 0.11, 0.42, 0.13, 10)
  cyl(boat, redLit, 0.34, 0.96, 0, 0.12, 0.1, 0.12, 10)
  glow(boat, 0, 0.34, 0.36, 1.75, 0xff9d42, 0.28).scale.x = 2.1
  batch(boat)

  const smoke = mist(group(boat, 0.34, 1.05, 0), 5, 0.62)
  const wake = Array.from({ length: 12 }, (_, i) => {
    const ref = glow(g, 0, -0.1, 0.15, 0.48, i % 3 === 0 ? 0xfff0d8 : 0xffb357, 0.44)
    ref.rotation.x = -PI / 2
    ref.scale.y = 0.22
    return ref
  })
  return (s, t) => {
    const age = s.t - s.pierBellAt
    const leave = s.departed ? Math.min(1, (s.t - s.departed) / 5.5) : 0
    g.position.x = 0.8 + sin(t * 0.21) * 1.9 * (1 - leave) - 10.5 * leave
    g.position.z = -13.2 - leave * 6.5
    boat.position.y = 0.03 * sin(2 * t)
    boat.rotation.z = 0.025 * sin(1.61 * t)
    g.scale.setScalar(1 - leave * 0.35)
    g.visible = leave < 1
    smoke(t, age < 2.1 || leave > 0 ? 1.6 : 0.25)
    for (const [i, o] of wake.entries()) {
      o.position.set(sin(i * 5.2) * 1.15 + 0.08 * cos(i + t * 1.9), -0.08, 0.32 + i * 0.12)
      o.scale.x = 0.55 + 0.22 * sin(3 * t + i)
      o.material.opacity = 0.34 * (1 + sin(t * 3.5 + i)) * (1 - i / 14)
    }
  }
}

// ============================================================================
// 3. FULL 3D WIND TOWN QUAY ARCHITECTURE (4 two-story shops + pier + bus + trees)
// ============================================================================
function shopBuilding(parent, cfg) {
  const { x, w, title, wallCol, trimCol, roofCol, awningCols, signBg, signFg, noren, flowers, mannequin, photos, laundry } = cfg
  const g = group(parent, x, 0, -4.45)
  const d = 4.05,
    h1 = 3.25,
    h2 = 2.85

  // Ground floor side & back walls framing a REAL recessed warm glowing open storefront!
  const sideW = 0.46
  box(g, wallCol, -w * 0.5 + sideW * 0.5, h1 * 0.5, 0, sideW, h1, d, 0.03)
  box(g, wallCol, w * 0.5 - sideW * 0.5, h1 * 0.5, 0, sideW, h1, d, 0.03)
  box(g, wallCol, 0, h1 * 0.5, -d * 0.5 + 0.2, w, h1, 0.4, 0.03)
  // Glowing warm recessed interior wall, shelves & pendant lamp visible through the open doorway!
  box(g, clay(0xf1c784), 0, h1 * 0.46, -d * 0.36, w - 0.9, h1 - 0.4, 0.18)
  box(g, oak, 0, 1.85, -d * 0.28, w - 1.2, 0.08, 0.32)
  for (let i = -2; i <= 2; i++) {
    cyl(g, [terracotta, creamTrim, sageWood, clay(0xf2c65e)][(i + 4) % 4], i * 0.36, 2.02, -d * 0.28, 0.075, 0.26, 0.065, 10)
  }
  box(g, oak, 0, 0.52, -0.35, w - 1.1, 1.02, 0.9, 0.04)
  box(g, creamTrim, 0, 1.05, -0.35, w - 1.02, 0.08, 0.96, 0.02)
  cyl(g, darkIron, 0, h1 - 0.52, -0.25, 0.014, 0.46)
  ball(g, warmBulb, 0, h1 - 0.78, -0.25, 0.13)
  glow(g, 0, 1.82, 0.55, w * 0.98, 0xffbe64, 0.28)
  // Top timber lintel & wooden doorway pillars.
  box(g, trimCol, 0, h1 - 0.26, d * 0.5 - 0.12, w + 0.08, 0.54, 0.32, 0.03)
  for (const s of [-1, 1]) {
    box(g, trimCol, s * (w * 0.5 - 0.24), h1 * 0.5, d * 0.5 - 0.1, 0.24, h1, 0.28, 0.025)
  }

  // Sloped 3D storefront awning (terracotta tiles or striped fabric!)
  const awning = group(g, 0, h1 + 0.14, d * 0.5 + 0.42)
  awning.rotation.x = 0.26
  const stripes = awningCols.length > 1 ? 8 : 6
  const sw = (w + 0.18) / stripes
  for (let i = 0; i < stripes; i++) {
    box(
      awning,
      awningCols[i % awningCols.length],
      ((i + 0.5) / stripes - 0.5) * (w + 0.18),
      0,
      0,
      sw - 0.015,
      0.14,
      1.18,
      0.025,
    )
  }

  // Crisp glowing 3D Chinese wooden signboard mounted over the shop!
  signboard(g, title, 0, h1 + 0.58, d * 0.5 + 0.16, Math.min(w - 0.22, 2.75), 0.72, signBg, signFg)

  // Signature exterior props for each unique shopfront!
  if (noren) {
    // Crimson swaying Japanese/Jiangcheng noodle shop curtains!
    for (let i = -1; i <= 1; i++) {
      box(g, crimsonCloth, i * 0.76, h1 - 0.96, d * 0.5 + 0.04, 0.68, 0.92, 0.05, 0.015)
    }
    // Glowing kitchen broth pot visible inside doorway + warm doorway lantern!
    cyl(g, galvanized, -0.55, 1.24, -0.25, 0.32, 0.42, 0.3, 14)
    hangingLamp(g, -w * 0.44, 2.25, d * 0.5 + 0.32, crimsonCloth, 0.9)
  }
  if (flowers) {
    // Tiered flower buckets bursting with camellias & sunflowers flanking the florist!
    flowerBucket(g, -w * 0.36, 0, d * 0.5 + 0.36, clay(0xfff5e4), 0.96)
    flowerBucket(g, -w * 0.44, 0, d * 0.5 + 0.88, clay(0xf2939c), 0.85)
    flowerBucket(g, w * 0.35, 0, d * 0.5 + 0.42, clay(0xf8cc52), 0.92)
    hangingLamp(g, w * 0.38, 2.38, d * 0.5 + 0.3, brass, 0.82)
  }
  if (photos) {
    // Framed display prints & wooden easel in front of the photo studio!
    for (let i = -1; i <= 1; i++) {
      box(g, walnut, i * 0.66, 2.1, d * 0.5 - 0.22, 0.48, 0.58, 0.06, 0.015)
      box(g, creamTrim, i * 0.66, 2.1, d * 0.5 - 0.18, 0.38, 0.46, 0.02)
    }
    const easel = group(g, -0.92, 0, d * 0.5 + 0.35)
    easel.rotation.y = 0.28
    for (const s of [-1, 1]) cyl(easel, oak, s * 0.16, 0.45, 0, 0.025, 0.96).rotation.z = -s * 0.18
    box(easel, creamTrim, 0, 0.65, 0.05, 0.42, 0.52, 0.04)
    hangingLamp(g, -w * 0.4, 2.35, d * 0.5 + 0.32, brass, 0.85)
  }
  if (mannequin) {
    // Wooden dressmaker mannequin & colorful stacked fabric bolts outside the tailor shop!
    const mn = group(g, -0.78, 0, d * 0.5 + 0.28)
    cyl(mn, oak, 0, 0.48, 0, 0.035, 0.96)
    cyl(mn, creamTrim, 0, 1.15, 0, 0.16, 0.58, 0.22, 14)
    ball(mn, oak, 0, 1.48, 0, 0.065)
    for (let i = 0; i < 3; i++) {
      cyl(g, [crimsonCloth, sageWood, clay(0xebb864)][i], 0.85 + i * 0.2, 0.52, d * 0.5 + 0.34, 0.09, 1.04, 0.09, 10)
        .rotation.z = -0.14
    }
    hangingLamp(g, w * 0.4, 2.35, d * 0.5 + 0.32, brass, 0.85)
  }

  // Second story residential apartment with glowing timber windows, planter boxes & rooftop garden!
  const y2 = h1 + h2 * 0.5 + 0.36
  box(g, wallCol, 0, y2, -0.05, w - 0.08, h2, d - 0.12, 0.05)
  box(g, stoneLt, 0, h1 + h2 + 0.42, -0.05, w + 0.16, 0.22, d + 0.12, 0.04)
  // Glowing upstairs window with wooden mullions & flowerbox!
  const wx = 0,
    wy = y2 + 0.06,
    wz = d * 0.5 - 0.04
  box(g, walnut, wx, wy, wz, 1.56, 1.24, 0.14, 0.03)
  box(g, windowWarm, wx, wy, wz + 0.072, 1.36, 1.04, 0.05)
  box(g, walnut, wx, wy, wz + 0.112, 1.4, 0.07, 0.05)
  box(g, walnut, wx, wy, wz + 0.112, 0.07, 1.08, 0.05)
  glow(g, wx, wy, wz + 0.22, 1.85, 0xffcb78, 0.22)
  box(g, terracotta, wx, wy - 0.72, wz + 0.18, 1.58, 0.26, 0.32, 0.03)
  for (let i = -2; i <= 2; i++) {
    ball(g, i % 2 ? leafLit : leafMid, wx + i * 0.28, wy - 0.52, wz + 0.2, 0.14, 0.14, 0.12, 8)
    if (i % 2 === 0) ball(g, clay(0xf49088), wx + i * 0.28, wy - 0.44, wz + 0.26, 0.06)
  }
  // Rooftop greenhouse/pergola rafters & potted rooftop greenery!
  const ry = h1 + h2 + 0.54
  for (const s of [-1, 1]) {
    box(g, walnut, s * (w * 0.4), ry + 0.65, 0.6, 0.12, 1.3, 0.12)
    box(g, walnut, s * (w * 0.4), ry + 0.65, -1.0, 0.12, 1.3, 0.12)
  }
  box(g, roofCol, 0, ry + 1.32, -0.2, w - 0.2, 0.14, 2.2, 0.03)
  for (let i = -1; i <= 1; i++) {
    ball(g, i ? leafMid : leafDeep, i * (w * 0.28), ry + 0.32, 1.35, 0.38, 0.32, 0.34, 10)
  }
  if (laundry) {
    // Cozy fluttering pastel laundry hanging between upstairs windows!
    line(g, creamTrim, [[-1.15, wy - 0.12, wz + 0.52], [0, wy - 0.32, wz + 0.55], [1.15, wy - 0.12, wz + 0.52]], 0.014)
    for (let i = -1; i <= 1; i++) {
      box(g, [clay(0x9ec0d8), clay(0xf2d8b3), clay(0xe3a8b8)][i + 1], i * 0.64, wy - 0.54, wz + 0.54, 0.48, 0.58, 0.04, 0.015)
    }
  }
  return g
}

function buildQuayWorld(parent) {
  const g = group(parent)
  const animateWater = buildRiverBackdrop(g, -7.2, true)

  // Solid 3D cobblestone riverside quay apron (walks cleanly across all 3 aisles in district.js!).
  const floorMat = new T.MeshStandardMaterial({ map: cobbleTex(), roughness: 0.88 })
  const slab = mesh(g, new T.BoxGeometry(27.5, 0.45, 13.8), floorMat, 0, -0.225, 0.9)
  slab.receiveShadow = true
  slab.castShadow = false
  // Subtle front crosswalk sidewalk curb & warm street edge (`z = 5.45`).
  box(g, stoneLt, 0, 0.02, 5.45, 27.5, 0.12, 0.58, 0.02)
  for (let i = -5; i <= 5; i++) box(g, creamTrim, i * 1.4, -0.01, 6.45, 0.68, 0.04, 1.15)
  box(g, darkIron, 0, -0.12, 6.95, 28, 0.18, 2.8)

  // Receding riverside stone pier deck leading down to the Ferry Bell (`z = -6.05`)!
  const pierDeck = mesh(g, new T.BoxGeometry(6.8, 0.42, 4.6), floorMat, 0, -0.22, -4.75)
  pierDeck.receiveShadow = true
  // Carved granite riverside stone balustrade & glowing stone piers!
  for (const s of [-1, 1]) {
    box(g, stoneMat, s * 2.15, 0.48, -6.42, 2.35, 0.92, 0.34, 0.03)
    box(g, stoneLt, s * 2.15, 0.96, -6.42, 2.48, 0.14, 0.44, 0.03)
    for (const bx of [0.98, 3.25]) {
      box(g, stoneLt, s * bx, 0.58, -6.42, 0.42, 1.16, 0.46, 0.04)
      ball(g, stoneLt, s * bx, 1.24, -6.42, 0.18)
    }
    // Tall vintage arched riverside streetlamps casting warm pools onto the quay & water!
    const lampPost = group(g, s * 3.18, 0, -6.15)
    cyl(lampPost, darkIron, 0, 2.4, 0, 0.08, 4.8, 0.13, 10)
    line(
      lampPost,
      darkIron,
      [
        [0, 4.7, 0],
        [-s * 0.22, 5.15, 0.22],
        [-s * 0.62, 5.05, 0.38],
      ],
      0.055,
    )
    ball(lampPost, warmBulb, -s * 0.64, 4.88, 0.38, 0.22, 0.26, 0.22, 12)
    glow(lampPost, -s * 0.64, 4.88, 0.42, 3.2, 0xffbe5c, 0.36)
  }

  // 3D Wooden Ferry Pier Bell Arch & Swinging Brass Bell at (x: -0.1, z: -6.05)!
  const arch = group(g, -0.1, 0, -6.05)
  for (const s of [-1, 1]) {
    cyl(arch, walnut, s * 0.92, 1.32, 0, 0.09, 2.64, 0.11, 10)
  }
  box(arch, walnut, 0, 2.58, 0, 2.25, 0.18, 0.22, 0.03)
  box(arch, brickRoof, 0, 2.82, 0, 2.55, 0.2, 0.55, 0.04)
  const bellSwing = group(arch, 0, 2.48, 0)
  cyl(bellSwing, darkIron, 0, -0.18, 0, 0.025, 0.36)
  cyl(bellSwing, brass, 0, -0.46, 0, 0.12, 0.32, 0.24, 16)
  ball(bellSwing, gold, 0, -0.62, 0, 0.065)
  const echo = [0, 1].map(() =>
    ring(
      arch,
      new T.MeshBasicMaterial({ color: 0xffd887, transparent: true, depthWrite: false }),
      0,
      2.02,
      0.1,
      0.34,
      0.02,
    ),
  )

  // Charming 3D Retro Green River Bus & Bus Stop Shelter on the right embankment!
  const bus = group(g, 4.1, 0.04, -8.15)
  bus.rotation.y = 0.06
  box(bus, sageWood, 0, 0.68, 0, 3.15, 0.92, 1.12, 0.12)
  box(bus, creamTrim, 0, 1.24, 0, 3.08, 0.56, 1.08, 0.08)
  box(bus, sageWood, 0, 1.56, 0, 2.96, 0.14, 1.02, 0.05)
  for (let i = -3; i <= 3; i++) box(bus, windowWarm, i * 0.4, 1.22, 0.56, 0.32, 0.36, 0.04)
  for (const wx of [-0.95, 0.95]) cyl(bus, darkIron, wx, 0.24, 0.54, 0.24, 0.16, 0.24, 14).rotation.x = PI / 2
  // Bus shelter beside the bus.
  const shelter = group(g, 6.05, 0, -7.7)
  for (const s of [-1, 1]) cyl(shelter, darkIron, s * 0.72, 1.05, 0, 0.05, 2.1)
  box(shelter, sageWood, 0, 2.15, 0, 1.85, 0.12, 0.88, 0.03)
  box(shelter, oak, 0, 0.46, 0, 1.35, 0.09, 0.38, 0.02)

  // 4 Iconic Two-Story 3D Wind Town Shop Buildings flanking left & right!
  shopBuilding(g, {
    x: -7.98,
    w: 3.35,
    title: '晚风面馆',
    wallCol: plaster,
    trimCol: walnut,
    roofCol: slateRoof,
    awningCols: [brickRoof],
    signBg: '#f6e7c5',
    signFg: '#3f2213',
    noren: true,
    laundry: false,
  })
  shopBuilding(g, {
    x: -4.85,
    w: 2.9,
    title: '花信铺',
    wallCol: plasterWarm,
    trimCol: sageWood,
    roofCol: brickRoof,
    awningCols: [sageWood, creamTrim],
    signBg: '#f4edd2',
    signFg: '#32523f',
    flowers: true,
    laundry: true,
  })
  shopBuilding(g, {
    x: 6.45,
    w: 3.05,
    title: '拾光照相馆',
    wallCol: plasterWarm,
    trimCol: oak,
    roofCol: slateRoof,
    awningCols: [oak, creamTrim],
    signBg: '#f8ebd0',
    signFg: '#422c1b',
    photos: true,
    laundry: false,
  })
  shopBuilding(g, {
    x: 9.35,
    w: 2.75,
    title: '祝岚裁缝铺',
    wallCol: plaster,
    trimCol: timber,
    roofCol: brickRoof,
    awningCols: [terracotta],
    signBg: '#f3e3c8',
    signFg: '#48281c',
    mannequin: true,
    laundry: true,
  })

  // 3D Retro Mint Soda Vending Machine (`vendor` at x: -3.28, z: -2.42) right beside 花信铺!
  const vend = group(g, -3.24, 0, -2.52)
  box(vend, mintWood, 0, 0.96, 0, 0.94, 1.92, 0.72, 0.06)
  box(vend, creamTrim, 0, 1.24, 0.34, 0.76, 1.02, 0.08, 0.03)
  box(vend, windowWarm, 0, 1.26, 0.37, 0.66, 0.92, 0.04)
  for (let row = 0; row < 3; row++) {
    for (let col = -2; col <= 2; col++) {
      cyl(
        vend,
        [terracotta, clay(0xf2bc52), sageWood, clay(0x7ac3dc)][(row + col + 4) % 4],
        col * 0.11,
        0.96 + row * 0.28,
        0.4,
        0.035,
        0.16,
        0.035,
        8,
      )
    }
  }
  box(vend, darkIron, 0, 0.36, 0.36, 0.62, 0.28, 0.06, 0.02)
  ball(vend, redLit, 0.28, 0.68, 0.39, 0.035)
  glow(vend, 0, 1.22, 0.56, 1.55, 0xffe49c, 0.22)

  // Lush 3D framing riverside trees arching over the left & right corners!
  const trees = [
    treeCrown(g, -11.4, 0, -2.2, 1.48),
    treeCrown(g, -11.8, 0, 3.2, 1.2),
    treeCrown(g, 12.2, 0, -2.0, 1.45),
    treeCrown(g, 12.0, 0, 3.0, 1.18),
  ]

  // Steam rising gently from the noodle shop open kitchen!
  const brothSteam = mist(group(g, -8.4, 1.48, -2.85), 8, 0.72)

  batch(g)
  return (s, t) => {
    animateWater(t)
    brothSteam(t, 0.68)
    trees.forEach((tr, i) => {
      tr.rotation.z = 0.028 * sin(t * 1.15 + i * 1.7)
    })
    const age = s.t - s.pierBellAt
    bellSwing.rotation.z = age >= 0 && age < 1.6 ? 0.42 * sin(age * 16) * (1 - age / 1.6) : 0.025 * sin(t * 1.4)
    echo.forEach((wave, i) => {
      const f = (age - i * 0.22) / 1.15
      wave.visible = f >= 0 && f < 1
      if (!wave.visible) return
      wave.scale.setScalar(0.8 + 2.4 * f)
      wave.material.opacity = 1 - f
    })
  }
}

// ============================================================================
// 4. WEATHER, WET STONES, RAINBOW & POPPING SODA BOTTLE (3D World Space!)
// ============================================================================
function rainbow(parent) {
  const c = canvas(768, 384)
  const gr = c.createRadialGradient(384, 384, 285, 384, 384, 384)
  for (const [i, color] of [
    '#b993e800',
    '#be98fc77',
    '#70dbffaf',
    '#98f9baac',
    '#ffff9ecf',
    '#ffb767bf',
    '#ff967898',
    '#ff8e7f00',
  ].entries())
    gr.addColorStop([0, 0.26, 0.34, 0.42, 0.5, 0.58, 0.66, 1][i], color)
  c.fillStyle = gr
  c.fillRect(0, 0, 768, 384)
  c.globalCompositeOperation = 'destination-in'
  const fade = c.createLinearGradient(0, 0, 0, 384)
  fade.addColorStop(0.5, 'white')
  fade.addColorStop(1, 'transparent')
  c.fillStyle = fade
  c.fillRect(0, 0, 768, 384)
  const arch = group(parent, 0, 4.4, -18.5)
  panel(arch, map(c), 0, 0, 0, 19.5, 8.2, { opacity: 0.78, toneMapped: false })
  return arch
}

function wetStones(g) {
  const wet = group(g)
  for (const x of [-8.0, -4.9, -2.5, 2.7, 6.5, 9.2]) {
    const shaft = glow(wet, x, 0.02, 1.2, 1, 0xffbc6e, 0.28)
    shaft.rotation.x = -PI / 2
    shaft.scale.set(1.8, 6.6, 1)
  }
  const rand = random(1307)
  const ripples = Array.from({ length: 28 }, () => {
    const paint = new T.MeshBasicMaterial({ color: 0xdfeffa, transparent: true, depthWrite: false })
    const circle = ring(wet, paint, rand() * 19.2 - 9.6, 0.036, rand() * 5.6 - 1.2, 0.2, 0.01, true)
    circle.castShadow = false
    return circle
  })
  return (rain, time) => {
    wet.visible = rain
    if (rain)
      ripples.forEach((circle, i) => {
        const age = (time * (0.82 + (i % 5) * 0.098) + i * 0.618) % 1
        circle.scale.setScalar(0.24 + age * 1.4)
        circle.material.opacity = 0.42 * (1 - age)
      })
  }
}

function weather(g) {
  const drops = new T.BufferGeometry()
  const paths = new Float32Array(6 * 400)
  drops.setAttribute('position', new T.BufferAttribute(paths, 3))
  const rain = new T.LineSegments(
    drops,
    new T.LineBasicMaterial({
      color: 0xc7eaff,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  )
  rain.frustumCulled = false
  g.add(rain)
  const arch = rainbow(g)
  const shine = wetStones(g)
  const umbrellas = [0xffc76a, 0x78cac4, 0xdf7560].map((color) => {
    const a = group(g)
    cyl(a, 0x442920, 0, -0.571, 0, 0.018, 1.19, 0.018, 10)
    cyl(a, color, 0, 0.036, 0, 0.061, 0.29, 0.8, 14)
    for (let j = 0; j < 14; j++) {
      const u = (j * PI) / 7
      line(
        a,
        0xffe6bc,
        [
          [0, 0.19, 0],
          [0.8 * cos(u), -0.106, 0.8 * sin(u)],
        ],
        0.008,
      )
    }
    ball(a, gold, 0, 0.195, 0, 0.047)
    a.rotation.x = -0.31
    return batch(a)
  })
  const petals = Array.from({ length: 42 }, (_, i) =>
    ball(g, [0xffabb0, 0xffebbf, 0xffd5ba][i % 3], 0, 0, 0, 0.055, 0.014, 0.095, 8),
  )
  return (s, t, scenery) => {
    arch.visible = s.linked
    rain.visible = s.effects.includes('rain')
    shine(rain.visible, t)
    if (rain.visible) {
      for (let i = 0; i < paths.length / 6; i++) {
        const y = 9.5 - ((i * 3.71 + t * 7.2) % 10.6)
        const x = ((i * 19.97) % 26) - 13 + y * 0.15,
          z = ((i * 7.315) % 14) - 6.8
        paths.set([x, y, z, x - 0.04, y - 0.24, z], 6 * i)
      }
      drops.attributes.position.needsUpdate = true
    }
    umbrellas.forEach((a, i) => {
      const n = s.world.people[i * 2 + 1]
      a.visible = !scenery && rain.visible && n.wish === s.id && !n.room
      a.position.set(n.x + (n.x < 0 ? 0.43 : -0.43), 1.813, n.z - 0.28)
    })
    const blown = s.effects.includes('wind') || s.t - s.petalsAt < 6.6
    petals.forEach((p, i) => {
      p.visible = blown
      if (!blown) return
      p.position.set(
        ((i * 8.73 + t * 2.61) % 24) - 12,
        0.3 + (i % 7) * 0.42 + 0.26 * sin(t * 3 + i),
        ((i * 7.34) % 10) - 3.6 + 0.39 * sin(t + i),
      )
      p.rotation.set(t + i, t * 3 + i, t * 0.83 + i)
    })
  }
}

function soda(parent, modeled = false) {
  const stand = modeled ? group(parent, -3.62, 0.35, -1.48) : group(parent, -3.24, 0.38, -2.02)
  const bottle = group(stand)
  const glass = material(0x568663, 'bead')
  cyl(bottle, glass, 0, 0.162, 0, 0.116, 0.31, 0.112, 14)
  cyl(bottle, glass, 0, 0.38, 0, 0.05, 0.13, 0.116, 14)
  cyl(bottle, glass, 0, 0.514, 0, 0.045, 0.175, 0.051, 14)
  cyl(bottle, 0xffbb52, 0, 0.172, 0, 0.119, 0.144, 0.121, 14)
  cyl(bottle, 0xdd6336, 0, 0.612, 0, 0.064, 0.044, 0.064, 14)
  ball(bottle, pearl, -0.048, 0.272, 0.095, 0.012, 0.091, 0.012, 8)
  const flash = glow(stand, 0, 0.35, 0.12, 1.5, 0xffd56a, 0.38)
  return (t) => {
    stand.visible = t >= 0 && t < 4
    if (!stand.visible) return
    const u = Math.min(1, t * 1.75)
    bottle.position.set(-0.24 * u, 0.42 * sin(u * PI) + 0.22 - 0.34 * u, 0.48 * u)
    bottle.rotation.z = -u * TAU
    stand.scale.setScalar(Math.min(1, 0.2 + u * 1.5, 3 * (4 - t)))
    flash.material.opacity = 0.68 * (1 - u)
  }
}

// ============================================================================
// 5. FOUR FULL 3D CUTAWAY SHOP DIORAMA INTERIORS (each with real 3D river window!)
// ============================================================================
function shopShell(parent, { floorTex, wallCol, wainscotCol, trimCol, winX, winW = 2.6, lampX = 0 }) {
  const g = group(parent)
  // Solid textured floor (receiving real-time shadows from characters & furniture!)
  const fMat = new T.MeshStandardMaterial({ map: floorTex, roughness: 0.84 })
  const floor = mesh(g, new T.BoxGeometry(12.8, 0.32, 8.2), fMat, 0, -0.16, -0.1)
  floor.receiveShadow = true
  floor.castShadow = false

  // Back wall built from 4 real 3D slabs leaving an ACTUAL OPEN 3D WINDOW CUTOUT at winX!
  const bz = -3.72,
    wh = 5.4,
    winY = 2.68,
    winH = 2.15
  const leftEdge = -6.4,
    rightEdge = 6.4
  const wl = winX - winW * 0.5,
    wr = winX + winW * 0.5
  if (wl > leftEdge) box(g, wallCol, (leftEdge + wl) * 0.5, wh * 0.5, bz, wl - leftEdge, wh, 0.34)
  if (wr < rightEdge) box(g, wallCol, (wr + rightEdge) * 0.5, wh * 0.5, bz, rightEdge - wr, wh, 0.34)
  const sillH = winY - winH * 0.5
  box(g, wallCol, winX, sillH * 0.5, bz, winW, sillH, 0.34)
  const topH = wh - (winY + winH * 0.5)
  box(g, wallCol, winX, winY + winH * 0.5 + topH * 0.5, bz, winW, topH, 0.34)

  // Wainscoting + baseboards + crisp wooden window mullions around the real 3D window!
  box(g, wainscotCol, 0, 0.72, bz + 0.16, 12.6, 1.44, 0.08)
  box(g, trimCol, 0, 1.46, bz + 0.2, 12.6, 0.1, 0.12)
  box(g, trimCol, winX, winY - winH * 0.5, bz + 0.12, winW + 0.22, 0.14, 0.46, 0.02)
  box(g, trimCol, winX, winY + winH * 0.5, bz + 0.08, winW + 0.22, 0.14, 0.42, 0.02)
  for (const s of [-1, 1]) {
    box(g, trimCol, winX + s * (winW * 0.5), winY, bz + 0.08, 0.14, winH + 0.14, 0.42, 0.02)
  }
  box(g, trimCol, winX, winY, bz + 0.08, 0.08, winH, 0.1)
  box(g, trimCol, winX, winY, bz + 0.08, winW, 0.08, 0.1)

  // Side cutaway walls & ceiling beams giving unmistakable 3D dollhouse perspective convergence!
  for (const s of [-1, 1]) {
    box(g, wallCol, s * 6.25, wh * 0.5, -0.1, 0.34, wh, 8.2)
    box(g, wainscotCol, s * 6.06, 0.72, -0.1, 0.08, 1.44, 8.0)
    box(g, trimCol, s * 6.02, 1.46, -0.1, 0.12, 0.1, 8.0)
    for (const pz of [-3.4, -0.6, 2.2]) box(g, trimCol, s * 5.96, wh * 0.5, pz, 0.22, wh, 0.22, 0.02)
  }
  // Open overhead wooden ceiling rafters framing the top edge in 3D perspective.
  for (let i = -3; i <= 3; i++) box(g, trimCol, i * 2.0, wh - 0.12, -1.6, 0.18, 0.24, 5.2, 0.02)

  // Real 3D hanging pendant lamp overhead!
  const bulb = hangingLamp(g, lampX, 4.22, -1.05, brass, 1.08)

  // Real 3D rain streaks falling OUTSIDE the open back window when rain is active!
  const rainGeo = new T.BufferGeometry()
  const rainPos = new Float32Array(6 * 48)
  rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3))
  const rainLines = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({ color: 0xc5e8ff, transparent: true, opacity: 0.42, depthWrite: false }),
  )
  rainLines.frustumCulled = false
  g.add(rainLines)

  // Soft golden interactive wink glow near each room's story keepsake!
  return {
    g,
    bulb,
    updateWindowRain(on, t) {
      rainLines.visible = on
      if (!on) return
      for (let i = 0; i < 48; i++) {
        const y = winY + winH * 0.5 - ((t * (1.5 + (i % 3) * 0.35) + i * 0.427) % 1) * winH
        const x = winX - winW * 0.5 + ((i * 0.618) % 1) * winW
        rainPos.set([x, y, bz - 0.55, x - 0.04, y - 0.18, bz - 0.55], i * 6)
      }
      rainGeo.attributes.position.needsUpdate = true
    },
  }
}

function buildNoodlesShop(parent) {
  const { g, updateWindowRain } = shopShell(parent, {
    floorTex: plankFloorTex(['#9c6b42', '#895b37', '#a7764b']),
    wallCol: plasterShop,
    wainscotCol: timber,
    trimCol: walnut,
    winX: -3.2,
    winW: 2.5,
    lampX: -0.4,
  })
  // L-shaped timber noodle counter centered on `broth` (x: -1.26, z: -2.62)!
  box(g, timber, -1.1, 0.58, -2.55, 4.6, 1.16, 1.15, 0.04)
  box(g, birch, -1.1, 1.2, -2.55, 4.78, 0.12, 1.28, 0.03)
  for (const sx of [-2.5, -1.4, -0.3]) {
    cyl(g, oak, sx, 0.34, -1.55, 0.24, 0.08, 0.24, 14)
    cyl(g, walnut, sx, 0.16, -1.55, 0.06, 0.34, 0.12, 10)
  }
  // Steaming stainless steel soup cauldrons & stacked ceramic bowls on the counter!
  cyl(g, galvanized, -1.4, 1.48, -2.65, 0.38, 0.48, 0.34, 16)
  cyl(g, galvanized, -0.48, 1.45, -2.68, 0.32, 0.42, 0.3, 16)
  for (let i = 0; i < 4; i++) cyl(g, ceramic(0xfff1d6), 0.42, 1.32 + i * 0.09, -2.42, 0.18, 0.1, 0.12, 14)
  signboard(g, '招牌红烧面 · 橘子汽水', 1.35, 2.96, -3.5, 4.05, 0.72, '#f5e4be', '#472515')
  // Hanging glowing crimson lanterns along the counter!
  for (const lx of [-2.35, 2.45]) hangingLamp(g, lx, 3.55, -2.05, crimsonCloth, 0.88)

  // Glowing 3D Retro Soda Fridge (`fridge` at x: 4.68, z: -1.12)!
  const fr = group(g, 4.75, 0, -1.12)
  fr.rotation.y = -0.36
  box(fr, mintWood, 0, 1.18, 0, 1.28, 2.36, 0.96, 0.08)
  box(fr, creamTrim, 0, 1.32, 0.46, 1.06, 1.62, 0.08, 0.03)
  box(fr, windowWarm, 0, 1.32, 0.49, 0.94, 1.48, 0.04)
  for (let row = 0; row < 4; row++) {
    for (let col = -2; col <= 2; col++) {
      cyl(
        fr,
        [clay(0xf29346), clay(0xf8cf5a), sageWood, clay(0x7ac3dc)][(row + col + 4) % 4],
        col * 0.16,
        0.78 + row * 0.35,
        0.52,
        0.048,
        0.2,
        0.048,
        8,
      )
    }
  }
  // Tiny paper sticky note on the fridge glass ("许知那瓶别冰")!
  box(fr, clay(0xfff2aa), -0.32, 1.74, 0.54, 0.24, 0.26, 0.02).rotation.z = 0.08
  glow(fr, 0, 1.32, 0.72, 1.9, 0xffdf9a, 0.24)

  // Window dining bench on the left where the freshly served steaming noodle bowl appears!
  box(g, oak, -4.45, 0.45, -1.25, 1.15, 0.88, 1.85, 0.04)
  box(g, birch, -4.45, 0.92, -1.25, 1.26, 0.1, 1.96, 0.03)
  batch(g)

  // Animated steaming soup pot mist + served 3D porcelain noodle bowl (`broth`)!
  const potMist = mist(group(g, -1.4, 1.82, -2.65), 8, 0.65)
  const table = group(g, -4.25, 0.98, -1.25)
  const bowl = group(table)
  const china = material(0xffedcf, 'ceramic'),
    blueTrim = material(0x30527f, 'ceramic')
  cyl(bowl, china, 0, 0.14, 0, 0.36, 0.24, 0.2, 20)
  ring(bowl, blueTrim, 0, 0.25, 0, 0.365, 0.018, true)
  cyl(bowl, clay(0xb2571d), 0, 0.24, 0, 0.33, 0.03)
  for (let i = 0; i < 6; i++) {
    const a = i * 1.1
    ring(bowl, clay(0xf0bd58), 0.11 * cos(a), 0.27, 0.11 * sin(a), 0.1, 0.014, true)
    ball(bowl, leafLit, 0.14 * sin(a), 0.3, 0.12 * cos(a), 0.025)
  }
  ball(bowl, china, 0.1, 0.28, 0.05, 0.12, 0.045, 0.1, 14)
  ball(bowl, clay(0xf39e40), 0.1, 0.31, 0.05, 0.06, 0.03, 0.06, 10)
  for (const s of [-1, 1])
    line(
      bowl,
      walnut,
      [
        [-0.25, 0.28, s * 0.04 + 0.24],
        [0.36, 0.29, s * 0.04 - 0.32],
      ],
      0.015,
    )
  batch(bowl)
  const bowlSteam = mist(group(table, 0, 0.34, 0), 7, 0.56)
  const wink = glow(g, 4.4, 1.65, -0.6, 1.4, 0xffdf9d, 0)

  return (s, t) => {
    g.visible = s.shop === 'noodles'
    if (!g.visible) return
    updateWindowRain(s.effects.includes('rain'), t)
    const age = s.t - s.servedAt
    potMist(t, 0.65 + Math.max(0, 1 - age))
    table.visible = s.servedAt > 0
    if (table.visible) {
      table.scale.setScalar(clamp(age * 4.2, 0.01, 1))
      bowlSteam(t, 1.25)
    }
    wink.material.opacity = Math.max(0, 0.7 - (s.t - s.detailAt) * 0.55)
  }
}

function buildFloristShop(parent) {
  const { g, updateWindowRain } = shopShell(parent, {
    floorTex: tileFloorTex('#b86e48', '#a35b38', '#4f7c62'),
    wallCol: plasterWarm,
    wainscotCol: sageWood,
    trimCol: oak,
    winX: 2.55,
    winW: 2.8,
    lampX: -0.1,
  })
  // Sage-green paneled florist counter centered on `bouquet` (-0.28, -2.62)!
  box(g, sageWood, -0.6, 0.58, -2.65, 5.2, 1.16, 1.12, 0.04)
  box(g, oak, -0.6, 1.2, -2.65, 5.4, 0.12, 1.28, 0.03)
  for (let i = -2; i <= 2; i++) box(g, mintWood, -0.6 + i * 0.96, 0.58, -2.06, 0.78, 0.82, 0.06, 0.02)
  // Kraft paper rolls, twine & fresh bouquet centerpiece on counter!
  box(g, creamTrim, -0.25, 1.28, -2.52, 1.15, 0.03, 0.68)
  cyl(g, rattan(0xb9854c), 0.75, 1.56, -2.72, 0.24, 0.56, 0.2, 12)
  for (let i = -1; i <= 1; i++) cyl(g, birch, 0.75 + i * 0.09, 1.92, -2.72, 0.05, 0.65, 0.05, 10)
  flowerBucket(g, 1.55, 1.26, -2.7, clay(0xfff8ea), 0.74)

  // Vintage cream rotary telephone (`phone` at x: -2.44, z: -2.59)!
  const ph = group(g, -2.44, 1.26, -2.59)
  ph.rotation.y = 0.22
  box(ph, creamTrim, 0, 0.12, 0, 0.42, 0.22, 0.34, 0.05)
  cyl(ph, brass, 0, 0.16, 0.18, 0.11, 0.04, 0.11, 14).rotation.x = 1.2
  cyl(ph, creamTrim, 0, 0.29, -0.02, 0.045, 0.44, 0.045, 10).rotation.z = PI / 2
  for (const s of [-1, 1]) ball(ph, creamTrim, s * 0.22, 0.26, 0.02, 0.085)

  // Open wooden ribbon & basket shelving behind the counter + crisp 2000 July wall calendar!
  box(g, oak, -2.2, 2.55, -3.54, 3.2, 2.55, 0.08, 0.02)
  for (const sx of [-3.76, -0.64]) box(g, oak, sx, 2.55, -3.38, 0.12, 2.55, 0.36, 0.02)
  box(g, oak, -2.2, 3.82, -3.38, 3.28, 0.1, 0.4, 0.02)
  for (let row = 0; row < 3; row++) {
    box(g, birch, -2.2, 1.66 + row * 0.72, -3.38, 3.12, 0.08, 0.36, 0.02)
    for (let col = -3; col <= 3; col++) {
      cyl(
        g,
        [crimsonCloth, sageWood, clay(0xf3c65e), clay(0x7fb4d8)][(row + col + 8) % 4],
        -2.2 + col * 0.4,
        1.86 + row * 0.72,
        -3.32,
        0.11,
        0.26,
        0.11,
        12,
      ).rotation.z = PI / 2
    }
  }
  const cal = canvas(256, 300)
  cal.fillStyle = '#fff7e6'
  cal.fillRect(0, 0, 256, 300)
  cal.fillStyle = '#b93f32'
  cal.fillRect(0, 0, 256, 78)
  cal.fillStyle = '#fff8ea'
  cal.font = 'bold 34px "Songti SC", "PingFang SC", sans-serif'
  cal.textAlign = 'center'
  cal.fillText('2000年 · 7月', 128, 52)
  cal.fillStyle = '#472a1d'
  cal.font = 'bold 126px Georgia, serif'
  cal.fillText('17', 128, 212)
  cal.fillStyle = '#9a6842'
  cal.font = '24px "Songti SC", "PingFang SC", sans-serif'
  cal.fillText('晚风镇 · 白山茶季', 128, 268)
  box(g, walnut, 0.35, 2.86, -3.52, 0.88, 1.02, 0.08, 0.02)
  panel(g, map(cal), 0.35, 2.86, -3.47, 0.8, 0.94, { transparent: false, depthWrite: true })

  // Lush galvanized flower buckets overflowing with camellias & daisies flanking both sides!
  for (const [fx, fz, col, sc] of [
    [-4.8, -1.8, clay(0xfff7e8), 1.25],
    [-4.9, 0.1, clay(0xf2808e), 1.3],
    [-4.6, 1.5, clay(0xfbe28c), 1.15],
    [4.8, -1.7, clay(0xf2808e), 1.25],
    [4.9, 0.2, clay(0xfff7e8), 1.32],
    [4.5, 1.6, clay(0xf8cc52), 1.15],
  ]) {
    flowerBucket(g, fx, 0, fz, col, sc)
  }
  // Trailing ivy garlands framing the arched rear window!
  for (let i = 0; i < 8; i++)
    ball(g, i % 2 ? leafLit : leafMid, 1.35 + i * 0.34, 3.88 - Math.abs(i - 3.5) * 0.06, -3.42, 0.24, 0.2, 0.18, 8)
  batch(g)

  // Swirling camellia petal shower when `bouquet` is triggered!
  const flowers = Array.from({ length: 40 }, (_, i) =>
    ball(g, i % 3 === 2 ? 0xfff6cd : i % 3 ? 0xf46361 : 0xffae9a, 0, 0, 0, 0.055, 0.018, 0.095, 8),
  )
  const wink = glow(g, -2.44, 1.65, -2.35, 1.3, 0xffdf9d, 0)

  return (s, t) => {
    g.visible = s.shop === 'florist'
    if (!g.visible) return
    updateWindowRain(s.effects.includes('rain'), t)
    wink.material.opacity = Math.max(0, 0.7 - (s.t - s.detailAt) * 0.55)
    flowers.forEach((p, i) => {
      const age = s.t - s.petalsAt - (i % 10) * 0.095
      p.visible = age >= 0 && age < 4
      if (!p.visible) return
      const u = age / 4
      p.position.set(
        (i % 2 ? 1 : -1) * (4.8 - u * 8.8) + cos(i * 81.4 + s.t),
        1.65 * (1 - u) + (1.05 + (i % 7) * 0.2) * sin(PI * u),
        ((i * 3.74) % 4.8) - 2.1,
      )
      p.rotation.set(i + age * 3.25, age * 2.8, i + age)
    })
  }
}

function buildPhotoShop(parent) {
  const { g, updateWindowRain } = shopShell(parent, {
    floorTex: plankFloorTex(['#aa7848', '#98693e', '#b68452']),
    wallCol: plasterShop,
    wainscotCol: oak,
    trimCol: walnut,
    winX: -3.4,
    winW: 2.4,
    lampX: 0.4,
  })
  // Glass-front vintage photo counter centered on `print` (0.29, -2.62)!
  box(g, walnut, 0.25, 0.58, -2.65, 4.4, 1.16, 1.08, 0.04)
  box(g, birch, 0.25, 1.18, -2.65, 4.56, 0.1, 1.2, 0.03)
  box(g, windowWarm, 0.25, 0.72, -2.08, 3.85, 0.56, 0.06)
  // Vintage film cameras & yellow Kodak-inspired film boxes resting on the showcase counter!
  for (let i = -1; i <= 1; i++) {
    box(g, darkIron, -0.35 + i * 0.72, 1.38, -2.55, 0.34, 0.24, 0.2, 0.03)
    cyl(g, brass, -0.35 + i * 0.72, 1.38, -2.4, 0.09, 0.12, 0.09, 12).rotation.x = PI / 2
  }
  for (let i = 0; i < 4; i++) box(g, clay(0xf3c64f), 1.35 + i * 0.18, 1.33, -2.52, 0.13, 0.2, 0.13, 0.015)

  // Hanging developing photo clothesline across the back wall + warm darkroom red glow!
  line(g, creamTrim, [[-1.6, 3.05, -3.45], [0.6, 2.82, -3.45], [2.8, 3.05, -3.45]], 0.014)
  for (let i = -3; i <= 3; i++) {
    const px = 0.6 + i * 0.65,
      py = 2.66 + Math.abs(i) * 0.06
    box(g, creamTrim, px, py, -3.44, 0.44, 0.54, 0.03).rotation.z = (i % 2 ? 1 : -1) * 0.06
    box(g, i % 2 ? sageWood : clay(0x5a7e9e), px, py + 0.04, -3.42, 0.34, 0.36, 0.02)
  }
  ball(g, redLit, -1.65, 3.35, -3.35, 0.12)
  glow(g, -1.65, 3.35, -3.22, 1.4, 0xf25b49, 0.28)

  // Cozy portrait stool & framed river photo easel on the left beneath the window!
  const sideTbl = group(g, -4.45, 0, -1.25)
  box(sideTbl, oak, 0, 0.44, 0, 1.05, 0.88, 1.55, 0.04)
  box(sideTbl, birch, 0, 0.91, 0, 1.15, 0.09, 1.65, 0.03)
  for (let i = 0; i < 3; i++) {
    const f = group(sideTbl, -0.05 + i * 0.04, 0.98 + i * 0.03, -0.25 + i * 0.25)
    f.rotation.y = (i - 1) * 0.22
    box(f, creamTrim, 0, 0, 0, 0.42, 0.03, 0.5)
    box(f, i % 2 ? clay(0x4c789c) : clay(0xdca864), 0, 0.02, -0.03, 0.34, 0.02, 0.34)
  }
  // Two cozy portrait wooden chairs sitting side by side (`x: 2.3..3.1, z: -2.1`)!
  for (const cx of [2.35, 3.05]) {
    box(g, oak, cx, 0.44, -2.2, 0.52, 0.08, 0.52, 0.02)
    box(g, oak, cx, 0.82, -2.44, 0.52, 0.76, 0.08, 0.02)
    for (const lx of [-0.2, 0.2])
      for (const lz of [-0.2, 0.2]) cyl(g, walnut, cx + lx, 0.22, -2.2 + lz, 0.03, 0.44)
  }

  // Tall vintage wooden bellows camera on a 3-legged tripod (`tripod` at x: 4.27, z: -1.04)!
  const tri = group(g, 4.35, 0, -1.04)
  tri.rotation.y = -0.68
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3
    line(
      tri,
      walnut,
      [
        [0, 1.35, 0],
        [sin(a) * 0.56, 0, cos(a) * 0.56],
      ],
      0.038,
    )
  }
  box(tri, walnut, 0, 1.56, 0, 0.52, 0.48, 0.62, 0.04)
  box(tri, darkIron, 0, 1.56, 0.18, 0.4, 0.38, 0.28)
  cyl(tri, brass, 0, 1.56, 0.42, 0.12, 0.22, 0.14, 16).rotation.x = PI / 2
  box(tri, crimsonCloth, 0, 1.62, -0.34, 0.58, 0.56, 0.14, 0.04)
  batch(g)

  const wink = glow(g, 4.2, 1.75, -0.8, 1.4, 0xffdf9d, 0)
  return (s, t) => {
    g.visible = s.shop === 'post'
    if (!g.visible) return
    updateWindowRain(s.effects.includes('rain'), t)
    wink.material.opacity = Math.max(0, 0.7 - (s.t - s.detailAt) * 0.55)
  }
}

function buildTailorShop(parent) {
  const { g, updateWindowRain } = shopShell(parent, {
    floorTex: plankFloorTex(['#a87a4e', '#996c43', '#b48759']),
    wallCol: plasterWarm,
    wainscotCol: birch,
    trimCol: timber,
    winX: -2.9,
    winW: 2.35,
    lampX: 0.7,
  })
  // Long tailor workbench centered on `sew` (0.89, -2.62)!
  box(g, timber, 0.65, 0.58, -2.65, 4.6, 1.16, 1.24, 0.04)
  box(g, birch, 0.65, 1.2, -2.65, 4.82, 0.12, 1.38, 0.03)
  box(g, creamTrim, 0.1, 1.27, -2.55, 1.55, 0.03, 0.88)

  // Vintage cast-iron black-and-gold sewing machine on the workbench (`x: 1.15, z: -2.68`)!
  const mach = group(g, 1.15, 1.26, -2.68)
  box(mach, walnut, 0, 0.06, 0, 0.96, 0.12, 0.52, 0.03)
  box(mach, darkIron, 0.28, 0.36, 0, 0.22, 0.56, 0.22, 0.04)
  box(mach, darkIron, 0, 0.58, 0, 0.76, 0.18, 0.2, 0.04)
  cyl(mach, darkIron, -0.32, 0.44, 0, 0.08, 0.28, 0.07, 12)
  const wheel = group(mach, 0.44, 0.46, 0)
  ring(wheel, brass, 0, 0, 0, 0.18, 0.022)
  for (let i = 0; i < 4; i++) box(wheel, darkIron, 0, 0, 0, 0.02, 0.34, 0.02).rotation.z = (i * PI) / 4
  wheel.rotation.y = PI / 2
  const needle = cyl(mach, pearl, -0.32, 0.24, 0, 0.01, 0.18, 0.008, 8)

  // Dressmaker wooden mannequin & tall pastel fabric bolt shelves on the left!
  const man = group(g, -4.45, 0, -1.65)
  cyl(man, walnut, 0, 0.6, 0, 0.04, 1.2)
  cyl(man, walnut, 0, 0.06, 0, 0.34, 0.1, 0.38, 12)
  cyl(man, creamTrim, 0, 1.48, 0, 0.22, 0.82, 0.3, 16)
  cyl(man, sageWood, 0, 1.18, 0, 0.32, 0.46, 0.48, 16)
  ball(man, oak, 0, 1.98, 0, 0.08)

  // Open 3D wooden shelving unit neatly stacked with colorful fabric bolts (`x: -5.4, z: 0.55`)!
  box(g, oak, -5.78, 1.68, 0.55, 0.1, 3.25, 2.6, 0.02)
  for (const sz of [-0.7, 1.8]) box(g, oak, -5.32, 1.68, sz, 0.92, 3.25, 0.12, 0.02)
  for (let row = 0; row < 4; row++) {
    box(g, birch, -5.32, 0.22 + row * 0.96, 0.55, 0.92, 0.09, 2.52, 0.02)
  }
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      cyl(
        g,
        [crimsonCloth, sageWood, clay(0xf2c662), clay(0x88b4d6)][(row + col) % 4],
        -5.3,
        0.46 + row * 0.96,
        -0.32 + col * 0.58,
        0.15,
        0.74,
        0.15,
        12,
      ).rotation.z = PI / 2
    }
  }

  // Wooden doorway frame with A-Tang's ascending pencil height marks (`height` at x: 3.66, z: -2.48)!
  const frame = group(g, 3.66, 0, -3.46)
  box(frame, oak, -0.68, 1.78, 0.12, 0.24, 3.56, 0.28, 0.02)
  box(frame, oak, 0.68, 1.78, 0.12, 0.24, 3.56, 0.28, 0.02)
  box(frame, oak, 0, 3.52, 0.12, 1.62, 0.24, 0.28, 0.02)
  box(frame, walnut, 0, 1.74, -0.04, 1.24, 3.44, 0.1)
  for (let i = 0; i < 6; i++) {
    box(frame, darkIron, -0.68, 1.15 + i * 0.26, 0.27, 0.16, 0.02, 0.02)
  }
  batch(g)

  // Live blooming 3D stitched cloth rosette growing on the workbench when `sew` is clicked!
  const flower = group(g, 0.02, 1.32, -2.52)
  flower.rotation.x = -PI / 2
  const cloth = material(0xb94134, 'felt').clone()
  for (let i = 0; i < 10; i++) {
    const u = (i * TAU) / 10
    const petal = ball(flower, cloth, 0.14 * sin(u), 0.13 * cos(u), 0.04, 0.075, 0.145, 0.048, 10)
    petal.rotation.set(-0.29, 0, -u)
  }
  ball(flower, gold, 0, 0, 0.09, 0.085)
  batch(flower)
  const wink = glow(g, 3.5, 2.2, -3.1, 1.35, 0xffdf9d, 0)

  return (s, t) => {
    g.visible = s.shop === 'tailor'
    if (!g.visible) return
    updateWindowRain(s.effects.includes('rain'), t)
    wink.material.opacity = Math.max(0, 0.7 - (s.t - s.detailAt) * 0.55)
    const age = s.t - s.sewnAt
    const u = clamp(age / 1.33, 0, 1)
    wheel.rotation.x = u * TAU * 4
    needle.position.y = 0.24 + (u < 1 ? 0.055 * sin(u * 21 * TAU) : 0)
    flower.visible = s.sewnAt > 0
    cloth.color.setHex([0xd73836, 0x6295df, 0xffc449][s.fabric])
    flower.rotation.z = (1 - u) * 1.65
    flower.scale.setScalar(0.02 + 0.92 * u)
  }
}

// ============================================================================
// 6. Shared characters, weather and action effects for both 3D sets.
// ============================================================================
// Keep the original street available at ?town&classic3d for comparison.
function classicDistrict(quay, inside) {
  const animate = buildQuayWorld(quay)
  const sail = ferry(quay)
  const vista = buildRiverBackdrop(inside, -6.4, false)
  const rooms = [
    buildNoodlesShop(inside),
    buildFloristShop(inside),
    buildPhotoShop(inside),
    buildTailorShop(inside),
  ]
  return {
    update(s, time) {
      if (s.shop) {
        vista(time)
        rooms.forEach((room) => room(s, time))
      } else {
        animate(s, time)
        sail(s, time)
      }
    },
  }
}

export function makeStreet(e) {
  const root = group(e.scene),
    quay = group(root),
    inside = group(root)
  const rand = random(813)

  const classic = new URLSearchParams(location.search).has('classic3d')
  const district = classic ? classicDistrict(quay, inside) : modeledDistrict(e, root, quay, inside)
  const citizens = group(root)
  const models = Array.from({ length: 6 }, (_, i) => villager(citizens, i))
  const sky = weather(quay)
  const bottle = soda(quay, !classic)

  // Floating golden riverside fireflies / warm shop dust motes.
  const flecks = Array.from({ length: 56 }, () => [rand() * 22 - 11, 0.35 + rand() * 3.2, rand() * 6.5 - 2.4])
  const dust = new T.BufferGeometry()
  const verts = new Float32Array(flecks.length * 3)
  dust.setAttribute('position', new T.BufferAttribute(verts, 3))
  const pollen = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.055,
      color: 0xffda81,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    }),
  )
  pollen.frustumCulled = false
  root.add(pollen)

  // Warm atmospheric point lights on the quay storefronts & inside each cozy shop!
  for (const x of [-8.0, -4.8, 6.7, 9.6]) light(quay, x, 2.75, -1.65, 0xffb35a, 6.8, 9.5)
  light(quay, 0, 3.4, -4.8, 0x89beff, 4.2, 11)
  light(inside, 0, 3.9, -1.25, 0xffc676, 8.2, 12)
  light(inside, -4.2, 2.8, 0.2, 0xffd5a2, 3.6, 8)
  light(inside, 4.2, 2.8, 0.2, 0xffd5a2, 3.6, 8)
  root.visible = false

  return {
    root,
    icons: signets(),
    frame: district.frame,
    anchors: district.anchors,
    render: district.render,
    layout(shop) {
      e.scene.background = new T.Color(shop ? 0x162235 : 0x112b4e)
      e.scene.fog = new T.Fog(shop ? 0x1a263a : 0x183c66, shop ? 18 : 26, shop ? 78 : 96)
      inside.visible = !!shop
      quay.visible = !shop
      e.amb.color.set(shop ? 0xffefdc : 0xbdd7ff)
      e.amb.groundColor.set(shop ? 0xc98b5c : 0x7e6b63)
      e.amb.intensity = shop ? 1.02 : 0.96
      e.fill.intensity = shop ? 0.42 : 0.48
      e.key.color.set(shop ? 0xffdda6 : 0xffcf8b)
      e.key.intensity = shop ? 1.56 : 1.38
      e.rim.color.set(shop ? 0xffc274 : 0x80b6ff)
      e.rim.intensity = shop ? 0.85 : 1.28
      e.scene.environmentIntensity = shop ? 0.34 : 0.36
      district.layout?.(shop)
    },
    update(s, time, scenery = false) {
      citizens.visible = !scenery
      if (!scenery) {
        const curRoom = s.shop || null
        models.forEach((pose, i) => {
          const n = s.world.people[i]
          pose(n, s.t, (n.room || null) === curRoom)
        })
      }
      district.update(s, time)
      if (!s.shop) {
        sky(s, time, scenery)
        bottle(s.t - s.sodaAt)
      }
      flecks.forEach(([x, y, z], i) => {
        verts.set([x + 0.23 * sin(time + i), y + 0.2 * sin(time * 1.1 + i), z], i * 3)
      })
      dust.attributes.position.needsUpdate = true
    },
  }
}

function signets() {
  const drawings = {
    quay: '<path d="M3 20h26l-5 5H8zM7 19v-7h16v7M11 12V7h8v5M12 15v2m5-2v2m4-2v2M4 28q3-2 6 0t6 0 6 0 6 0"/><path stroke="#f39362" d="M18 7V2l5 2-5 1"/>',
    noodles: '<path d="M3 16h26q-2 9-13 10Q5 25 3 16ZM11 28h10M12 16l15-9m-9 9 11-6M8 12C4 8 12 8 8 4m6 6c-4-4 4-4 0-8"/>',
    post: '<path d="M3 10h5l3-4h9l3 4h6v16H3zM6 13h2"/><circle cx="16" cy="18" r="5.8"/><path d="M13 18q0-2 2-3"/>',
    tailor: '<path d="M2 26h28M6 23h20V10q0-3-3-3H8q-4 0-4 4v5h5v-4h10v11M6 16v5m7-16v2m13 3h3v7h-3"/><circle cx="22" cy="11" r="1"/>',
    florist: '<path d="M16 18v12m0-4Q5 27 5 20q7 0 11 6Zm0 2q2-8 11-7-3 7-11 7Z"/><path fill="#ef9268" d="M12 7a4 4 0 1 1 8 0c7-2 9 6 3 7 2 7-5 8-7 3-4 6-9 3-7-3-6-1-4-9 3-7Z"/><circle cx="16" cy="11.5" r="2" fill="currentColor"/>',
  }
  return Object.fromEntries(
    Object.entries(drawings).map(([key, graphic]) => {
      const stamp = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      stamp.setAttribute('viewBox', '0 0 32 32')
      stamp.setAttribute('aria-hidden', 'true')
      stamp.innerHTML = graphic
      return [key, stamp]
    }),
  )
}
