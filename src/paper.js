import { canvas, random, TAU, cos, sin, PI, clamp } from './craft.js'
import { liveLoveLine } from './love.js'
import { shadowCast } from './residents/shadows.js'
import { stageActor, stageImage, wishFrame } from './wish-art.js'

const mix = (a, b, u) => a + (b - a) * u
const ease = (x) => ((x = clamp(x, 0, 1)), x * x * (3 - 2 * x))
const paint = (c, color, x, y, w, h) => {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function oval(c, col, x, y, w, h = w, r = 0) {
  c.fillStyle = col
  c.beginPath()
  c.ellipse(x, y, w, h, r, 0, TAU)
  c.fill()
}
function stroke(c, col, w, ...pts) {
  c.beginPath()
  c.moveTo(...pts[0])
  for (const p of pts.slice(1)) c.lineTo(...p)
  c.strokeStyle = col
  c.lineWidth = w
  c.lineCap = c.lineJoin = 'round'
  c.stroke()
}
function shape(c, col, d) {
  c.fillStyle = col
  c.fill(new Path2D(d))
}
function grad(c, y, h, ...cols) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v))
  return g
}
function grain(c, strength = 9) {
  const { width: w, height: h } = c.canvas,
    pixels = c.getImageData(0, 0, w, h),
    data = pixels.data,
    rnd = random(30)
  for (let i = 0; i < data.length; i += 4) {
    const p = (rnd() - 0.5) * strength
    for (let j = 0; j < 3; j++) data[i + j] += p
  }
  c.putImageData(pixels, 0, 0)
}

// Crisp sunlit pastel storybook charm icons for plaques & HUD emblem.
export function plaque(kind) {
  const c = canvas(300, 350),
    coral = '#df5c4d'
  if (kind === 0) {
    shape(
      c,
      coral,
      'M24 171A126 126 0 0 1 276 171Q246 150 213 171Q180 150 150 171Q120 150 87 171Q54 150 24 171Z',
    )
    stroke(c, coral, 10, [150, 26], [150, 46])
    stroke(c, '#a56e45', 10, [150, 167], [150, 274], [138, 288], [118, 280])
    for (const dir of [-1, 1]) {
      c.beginPath()
      c.moveTo(150, 50)
      c.quadraticCurveTo(150 + dir * 51, 69, 150 + dir * 60, 158)
      c.lineWidth = 4.5
      c.strokeStyle = '#fff3cf'
      c.stroke()
      stroke(c, '#6ab8d9', 8, [150 + dir * 97, 198], [150 + dir * 88, 226])
    }
  } else if (kind === 1) {
    stroke(c, '#6ba472', 10, [92, 289], [129, 178], [175, 118])
    for (const [x, y, a] of [
      [95, 221, 0.81],
      [165, 205, -0.8],
      [203, 155, -0.94],
    ])
      oval(c, '#7dc08a', x, y, 22, 52, a)
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6
      oval(c, '#e6b877', 155 + 46 * sin(a), 125 + 42 * cos(a), 36, 47, -a)
      oval(c, '#fffdf2', 155 + 44 * sin(a), 125 + 40 * cos(a), 33, 44, -a)
    }
    oval(c, '#f6be4e', 154, 126, 24)
    for (let j = 0; j < 9; j++) oval(c, '#d87e3c', 154 + 16 * sin(j * 1.92), 126 + 16 * cos(j * 1.92), 4.2)
  } else if (kind === 2) {
    shape(c, '#6aa3cf', 'M230 73 A110 110 0 1 0 243 244 A96 96 0 0 1 230 73')
    for (const [x, y, s] of [
      [205, 148, 40],
      [244, 94, 18],
      [161, 96, 13],
      [251, 185, 14],
    ]) {
      c.save()
      c.translate(x, y)
      c.scale(s / 40, s / 40)
      shape(c, '#f4b84a', 'M0 -40Q5 -5 31 0Q5 4 0 40Q-6 4 -31 0Q-5 -5 0 -40')
      c.restore()
    }
  } else if (kind === 3) {
    shape(c, coral, 'M150 265 Q-10 150 65 91Q110 48 150 103Q191 48 235 91Q309 154 150 265')
  }
  return c
}

function bridge(c, x, y, s, col, sunlit) {
  c.save()
  c.translate(x, y)
  c.scale(s, Math.abs(s))
  for (let i = 0; i < 5; i++) {
    const u = i * 246
    paint(c, col, u - 13, 1, 30, 138)
    paint(c, col, u - 20, 12, 44, 16)
    paint(c, col, u - 18, 109, 40, 21)
    const arch = (pos) => -41 - 44 * sin((pos * PI) / 246)
    for (let j = 0; j < 10; j++) {
      const a = j * 24.6,
        b = (j + 1) * 24.6
      stroke(c, col, 6, [u + a, arch(a)], [u + b, arch(b)])
      stroke(c, col, 3, [u + a, 0], [u + a, arch(a)])
      stroke(c, col, 4, [u + a, j % 2 ? arch(a) : 0], [u + b, j % 2 ? 0 : arch(b)])
      if (sunlit && j % 2 === 0) {
        oval(c, '#fff6d0', u + a, -10, 3)
      }
    }
  }
  paint(c, col, -16, -6, 1250, 14)
  c.restore()
}

// Bright sunlit pastel miniature riverside sky, fluffy clouds, butter-yellow cottages, weeping willows & turquoise river!
export function riverNight(includeBoat = true) {
  const c = canvas(960, 960),
    rand = random(55)
  // Airy pastel blue-to-warm-cream sunlit afternoon sky!
  paint(c, grad(c, 0, 620, '#8bc8ec', '#cbe9f8', '#fdf5da'), 0, 0, 960, 620)
  // Soft radiant morning sun with gentle golden halo.
  oval(c, 'rgba(255, 248, 210, 0.42)', 260, 195, 145)
  oval(c, '#fff9dc', 260, 195, 62)
  // Puffy storybook cream clouds!
  const clouds = [
    [170, 165, 95, 36],
    [470, 135, 130, 42],
    [770, 190, 118, 38],
    [620, 250, 88, 30],
    [320, 275, 76, 26],
  ]
  for (const [cx, cy, rw, rh] of clouds) {
    oval(c, 'rgba(255, 253, 245, 0.92)', cx, cy, rw, rh)
    oval(c, 'rgba(255, 253, 245, 0.94)', cx - rw * 0.42, cy + 8, rw * 0.56, rh * 0.78)
    oval(c, 'rgba(255, 253, 245, 0.94)', cx + rw * 0.44, cy + 10, rw * 0.52, rh * 0.74)
  }
  // Distant misty sage-mint hills (Reference #2 rolling forest backdrop!).
  for (let layer = 0; layer < 2; layer++) {
    c.fillStyle = layer === 0 ? '#a8d3c3' : '#89bf9c'
    c.beginPath()
    c.moveTo(0, 600)
    for (let x = 0; x <= 960; x += 16) {
      const y = (layer === 0 ? 415 : 475) + sin(x * 0.008 + layer * 2.1) * 44 + cos(x * 0.019 + layer) * 18
      c.lineTo(x, y)
    }
    c.lineTo(960, 600)
    c.closePath()
    c.fill()
  }
  // Charming butter-yellow stucco storybook cottages with sloped terracotta roofs along the far bank!
  const cottages = [
    [130, 505, 96, 86, '#f6e3aa', '#d98964'],
    [245, 520, 74, 68, '#fbf0cb', '#e29d76'],
    [690, 495, 108, 94, '#f5e1a4', '#d4845f'],
    [810, 515, 84, 72, '#f9ecc3', '#96c4ab'],
  ]
  for (const [x, y, w, h, wall, roof] of cottages) {
    paint(c, wall, x, y, w, h)
    // Sloped storybook roof.
    c.fillStyle = roof
    c.beginPath()
    c.moveTo(x - 10, y + 6)
    c.lineTo(x + w / 2, y - h * 0.52)
    c.lineTo(x + w + 10, y + 6)
    c.closePath()
    c.fill()
    // Cute pastel sky-blue windows & wooden trim (homage to Reference #1 bottom!).
    paint(c, '#a8d8ee', x + w * 0.22, y + h * 0.28, w * 0.22, h * 0.28)
    paint(c, '#a8d8ee', x + w * 0.56, y + h * 0.28, w * 0.22, h * 0.28)
    paint(c, '#fff6df', x + w * 0.32, y + h * 0.28, 3, h * 0.28)
  }
  // Whimsical distant ceramic teapot house & lush meadow blossoms (homage to Reference #2!).
  oval(c, '#eef5f7', 540, 540, 46, 38)
  oval(c, '#9fd0d6', 540, 504, 24, 10)
  oval(c, '#78b5cc', 540, 542, 12, 14)

  // Lush green meadow bank & fluffy tree bushes.
  for (let i = 0; i < 24; i++) {
    const bx = i * 44 + (rand() - 0.5) * 20
    oval(c, i % 2 ? '#78b882' : '#95cb88', bx, 578 + rand() * 14, 34 + rand() * 20, 26 + rand() * 14)
    if (i % 3 === 0) oval(c, i % 2 ? '#ffb7c2' : '#ffea94', bx, 572, 6, 6)
  }
  // Cream-stone sunlit river bridge!
  bridge(c, -28, 456, 1.18, '#b8a894', true)

  // Sparkling pastel turquoise sunlit river!
  paint(c, grad(c, 586, 374, '#9be0e6', '#72c5d4', '#5baec4'), 0, 586, 960, 374)
  for (let i = 0; i < 900; i++) {
    const x = rand() * 960,
      y = 592 + rand() * 365
    paint(c, i % 3 ? 'rgba(255, 253, 238, 0.45)' : 'rgba(92, 168, 192, 0.28)', x, y, rand() * 38 + 4, 1.5 + rand() * 2.5)
    if (i % 7 === 0) paint(c, 'rgba(255, 244, 192, 0.65)', 210 + rand() * 180, y, rand() * 28 + 6, 2.5)
  }

  // Soft weeping willow foliage drapes framing top corners (homage to Reference #2!).
  for (const side of [0, 1]) {
    const sx = side ? 870 : 90
    for (let i = 0; i < 12; i++) {
      const x = sx + (i - 6) * 22
      stroke(c, i % 2 ? 'rgba(130, 194, 122, 0.65)' : 'rgba(156, 212, 140, 0.55)', 6, [x, 0], [x + (side ? -16 : 16), 110 + (i % 4) * 32])
    }
  }

  if (includeBoat) {
    // Charming cream & mint pastel ferryboat for the workshop round window!
    c.save()
    c.translate(475, 708)
    for (let i = 0; i < 3; i++) {
      const w = 224 - i * 58
      paint(c, '#fff6e2', -w / 2, -29 - 26 * i, w, 26)
      for (let j = 4; j < w - 10; j += 17) paint(c, '#8bc8de', j - w / 2, -24 - 26 * i, 11, 14)
      paint(c, '#8bc2a7', -w / 2 - 6, -32 - i * 26, w + 12, 6)
    }
    stroke(c, '#8c694a', 5, [0, -78], [0, -118])
    paint(c, '#e66756', 0, -116, 29, 14)
    shape(c, '#7dc4b4', 'M-155 -8H155L125 22H-128Z')
    paint(c, '#e66756', -132, 12, 255, 6)
    c.restore()
  }
  grain(c, 8)
  return c
}

function branch(c, x, y, ang, len, n, col, rand) {
  const endX = x + cos(ang) * len,
    endY = y + sin(ang) * len
  stroke(c, col, Math.max(2, len * 0.16), [x, y], [endX, endY])
  if (n === 0) {
    for (let i = 0; i < 4; i++) {
      const a = ang + rand() * 3 - 1.5
      oval(c, col, endX + cos(a) * 17, endY + sin(a) * 17, 21, 7, a)
    }
    return
  }
  branch(c, endX, endY, ang + 0.22 + rand() * 0.47, len * 0.7, n - 1, col, rand)
  branch(c, endX, endY, ang - 0.11 - rand() * 0.43, len * 0.81, n - 1, col, rand)
}

// Luminous sunlit pastel watercolor paper-cut theater backdrops!
function makeScenery(season) {
  const c = canvas(1120, 630),
    r = random(93)
  const [top, bottom, sun, bank, tree] = [
    ['#ffe0a6', '#fff6dc', '#ffbe55', '#a9897d', '#c56b54'],
    ['#ffd0cb', '#fff8e5', '#ffbc85', '#b08b94', '#cf7478'],
    ['#9de0e4', '#fffbe0', '#ffd562', '#6ea89c', '#4c8e78'],
    ['#f7c086', '#fff2cf', '#ffe17a', '#b6856e', '#bd6c45'],
    ['#b8d4ea', '#fbf6ec', '#fff5cc', '#88a3b8', '#607a94'],
    ['#758ec2', '#f7cba8', '#fff5c4', '#82718a', '#685970'],
  ][season]
  paint(c, grad(c, 0, 410, top, bottom), 0, 0, 1120, 630)
  oval(c, sun, 633, 223, 99)
  for (let i = 0; i < 45; i++) {
    const x = r() * 1120,
      y = r() * 302
    oval(c, 'rgba(255,252,234,.28)', x, y, r() * 137, r() * 7)
  }
  for (let i = 0; i < 3; i++) {
    c.globalAlpha = 0.34 + 0.16 * i
    for (let j = 0; j < 1120; j += 2) {
      const y =
        245 +
        i * 44 +
        30 * sin(j * 0.008 + 2 * i) +
        14 * cos(j * 0.021 + i) +
        sin(j * 0.041 + i) * 5 +
        r() * 4
      paint(c, bank, j, y, 2, 413 - y)
    }
  }
  c.globalAlpha = 1
  for (let i = 0; i < 95; i++) {
    const x = r() * 1120,
      h = r() * 54 + 6
    paint(c, bank, x, 412 - h, 17, h)
    paint(c, bottom, x + 4, 417 - h, 6, 6)
  }
  bridge(c, 401, 366, 0.43, bank, false)
  paint(c, grad(c, 402, 222, bottom, top, bank), 0, 402, 1120, 235)
  for (let i = 0; i < 512; i++) {
    const x = r() * 1120,
      y = 403 + r() * 200
    oval(c, Math.abs(x - 615) < 60 + r() * 136 ? '#fffee8' : bank + '38', x, y, 3 + r() * 76, r() * 2 + 0.4)
  }
  for (let i = 0; i < 1120; i += 2) paint(c, tree, i, 587 + 7 * sin(i * 0.008) + r() * 7, 2, 61)
  branch(c, 0, 382, -1.42, 157, 4, tree, r)
  branch(c, -72, 36, 0.11, 189, 4, tree, r)
  branch(c, 1112, 595, -1.79, 94, 3, tree, r)
  for (let i = 0; i < 22; i++) branch(c, r() * 1120, 604, -1.47 + (r() - 0.5), 9 + r() * 20, 1, tree, r)
  grain(c, 16)
  return c.canvas
}

// The historical drawing utility is still used by tools/resident-preview.
const historicalActor = shadowCast({ oval, stroke, paint, shape })
export const puppet = historicalActor

function parasol(c, grip, s, angle = 0, color = '#f2b644') {
  c.save()
  // Wind swings the canopy about the hand, even for a mirrored puppet.
  c.translate(grip.x, grip.y)
  c.rotate(angle)
  c.scale(s, Math.abs(s))
  c.translate(0, -201)
  stroke(c, '#a56b44', 7, [0, -54], [0, 201])
  shape(
    c,
    color,
    'M-227 30Q-133 -63 0 -67Q123 -72 227 30Q150 15 107 36Q64 20 0 39Q-64 20 -107 36Q-150 15 -227 30Z',
  )
  for (let j = -3; j <= 3; j++) stroke(c, '#fff2c2', 3, [0, -63], [j * 70, 28])
  c.restore()
}

const backgrounds = []

function liveRainbow(c, t) {
  c.save()
  const cols = [
    'rgba(242, 118, 102, 0.36)',
    'rgba(248, 178, 92, 0.36)',
    'rgba(255, 232, 122, 0.38)',
    'rgba(148, 224, 166, 0.34)',
    'rgba(128, 206, 242, 0.34)',
    'rgba(176, 152, 236, 0.3)',
  ]
  const pulse = 0.88 + 0.12 * sin(t * 2.2)
  c.globalAlpha = pulse
  cols.forEach((col, idx) => {
    c.beginPath()
    c.arc(560, 560, 445 - idx * 14, PI * 1.07, PI * 1.93)
    c.strokeStyle = col
    c.lineWidth = 14
    c.stroke()
  })
  c.restore()
}

function paperTag(c, x, y, text, bg, fg = '#fffdf4') {
  c.save()
  c.font = '800 22px "PingFang SC","Hiragino Sans GB",sans-serif'
  const w = Math.max(150, c.measureText(text).width + 36)
  c.translate(x, y)
  c.rotate(-0.03)
  c.fillStyle = 'rgba(42, 26, 22, 0.22)'
  c.beginPath()
  c.roundRect(-w / 2 + 4, -20 + 5, w, 42, 10)
  c.fill()
  c.fillStyle = bg
  c.beginPath()
  c.roundRect(-w / 2, -20, w, 42, 10)
  c.fill()
  c.strokeStyle = '#fff9ec'
  c.lineWidth = 3
  c.stroke()
  c.fillStyle = fg
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(text, 0, 2)
  c.restore()
}

function flyingSketchPage(c, x, y, rot, scale = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(scale, scale)
  paint(c, 'rgba(62, 42, 34, 0.2)', -32, -40, 68, 86)
  paint(c, '#fffaf0', -36, -44, 68, 86)
  stroke(c, '#c48f6e', 3, [-24, -22], [18, -22])
  stroke(c, '#c48f6e', 3, [-24, -6], [14, -6])
  oval(c, '#4f6277', -4, 16, 11, 13)
  c.restore()
}

export function picture(
  c,
  t = 0,
  {
    id = 0,
    playing = false,
    effects = [],
    ending = false,
    aim = null,
    activeWork = null,
    outcomePreview = 'sincere',
    linked = false,
    loose = false,
    camelliaWax = false,
    clockHushed = false,
    negativeAligned = false,
    sealed = false,
    sharedUmbrella = false,
    umbrellaBlownAt = -10,
    rainHolder = null,
  } = {},
) {
  const modern = !!globalThis.window?.riverArt?.wishArt
  if (playing && modern) return wishFrame(c, t, id)
  const puppet = modern ? stageActor : historicalActor
  const interactive = aim !== null || activeWork || loose || outcomePreview === 'mishap'
    || sharedUmbrella || effects.includes('rain')
  const painted = modern && stageImage(id, ending || effects.length > 0, interactive)
  const season =
    id === 2 || id === 3
      ? 5
      : id === 1
        ? 1
        : playing && t >= 5 && t < 12
          ? Math.min(4, Math.floor((t - 5) / 1.75) + 1)
          : 0
  if (!painted && !backgrounds[season]) backgrounds[season] = makeScenery(season)
  c.save()
  c.scale(c.canvas.width / 1120, c.canvas.height / 630)
  c.drawImage(painted || backgrounds[season], 0, 0, 1120, 630)
  const rain = effects.includes('rain'),
    wind = effects.includes('wind'),
    photo = effects.includes('photo'),
    light = effects.includes('lamp'),
    flower = effects.includes('flower')
  const liveMishap = !playing && outcomePreview === 'mishap'
  const livePerfect = !playing && outcomePreview === 'perfect'

  // Live rainbow arch across the shadow-puppet sky when rain + lamp unite!
  if (!playing && (linked || (rain && light))) {
    liveRainbow(c, t)
  }

  // Live serene moonlight halo when Wish 2 hushes the ferry clock!
  if (!playing && clockHushed) {
    oval(c, 'rgba(255, 240, 178, 0.24)', 886, 132, 102)
    shape(c, '#ffe794', 'M915 74 A58 58 0 1 0 924 182 A48 48 0 0 1 915 74')
    paperTag(c, 886, 224, '☾ 船会等你', '#395570')
  }

  // Live golden resonance spotlight behind the couple when Hidden Perfect Ending aligns!
  if (livePerfect) {
    const rad = 250 + 18 * sin(t * 2.6)
    const g = c.createRadialGradient(560, 385, 28, 560, 385, rad)
    g.addColorStop(0, 'rgba(255, 244, 186, 0.56)')
    g.addColorStop(0.6, 'rgba(255, 212, 146, 0.22)')
    g.addColorStop(1, 'rgba(255, 212, 146, 0)')
    c.fillStyle = g
    c.fillRect(240, 80, 640, 520)
  }

  // Preserve who is meeting on the small screen during the three
  // shadow minigames. The workers' keepsake uses the familiar first pair.
  const left = id === 1 ? 2 : id === 2 ? 5 : 1
  const right = id === 1 ? 3 : id === 2 ? 4 : 0
  if (aim !== null) {
    const dist = 82 + Math.abs(aim - 0.53) * 539
    const lx = 560 - dist,
      rx = 560 + dist
    puppet(c, left, lx, 590, 1.026, t)
    puppet(c, right, rx, 590, -1.026, t)
    const duoAssist = !!activeWork?.duo
    const clear = duoAssist ? aim >= 0.36 && aim <= 0.7 : aim >= 0.44 && aim <= 0.62
    for (const x of [lx, rx]) {
      oval(c, clear ? '#ffe88e' : '#e06e4d', x, 142, 31, 36)
      oval(c, '#fffbe0', x, 149, 15, 24)
      stroke(c, '#8c5a3c', 4, [x, 179], [x, 202])
    }
    if (clear) {
      oval(c, 'rgba(255, 240, 168, 0.42)', 560, 390, 130, 155)
      shape(c, '#e45b4f', 'M560 250 c5 -10 18 -10 21 0 c3 -10 16 -10 21 0 c3 13 -21 26 -21 26 s-24 -13 -21 -26 z')
    }
    if (duoAssist) paperTag(c, 560, 82, '✦ 双人合推影子 · 稳!', '#c4553d')
  } else if (!playing && activeWork?.key === 'rain') {
    // Live Rain preview: rain begins and BOTH open TWO separate umbrellas (ready for the electric fan to blow one away!).
    const lv = activeWork.level
    const sweet = lv >= 0.38 && lv <= 0.69
    const storm = lv > 0.69
    const gripL = puppet(c, left, sweet ? 360 : 332, 586, 0.96, t, 'shade')
    const gripR = puppet(c, right, sweet ? 760 : 788, 588, -0.96, t, 'shade')
    if (gripL) parasol(c, gripL, 0.95, -0.06 + (storm ? 0.14 * sin(t * 20) : 0), '#f2b644')
    if (gripR) parasol(c, gripR, 0.93, 0.08 + (storm ? -0.16 * sin(t * 22) : 0), '#427bb2')
    const dropCount = Math.floor(28 + lv * 155)
    for (let j = 0; j < dropCount; j++) {
      const x = (j * 89 + t * (storm ? 220 : 80)) % 1120
      const y = (j * 131 + t * (280 + lv * 360)) % 640
      stroke(c, storm ? '#d6ecffdd' : '#ffffffcc', storm ? 3.2 : 2.2, [x, y], [x - (storm ? 14 : 4), y + (storm ? 30 : 20)])
    }
    paperTag(c, 560, 86, sweet ? '✦ 小雨刚好！松手落雨（再用右侧电扇吹飞一把伞）' : storm ? '⛈ 雨势太猛啦！' : '🌧 晚风小雨酝酿中…', sweet ? '#4e9678' : storm ? '#cf5242' : '#4f7fa8')
  } else if (!playing && activeWork?.key === 'wind') {
    // Live Electric Fan preview: if rain is already ON for Wish 0, show the fan blowing Chen Yu's blue umbrella away so they share ONE umbrella!
    const lv = activeWork.level
    const sweet = lv >= 0.61 && lv <= 0.88
    const wild = lv > 0.88
    if (id === 0 && rain && !sharedUmbrella) {
      const merge = sweet ? 1 : clamp((lv - 0.3) / 0.35, 0, 0.72)
      const lx = mix(356, 492, merge)
      const rx = mix(764, 616, merge)
      const gripL = puppet(c, left, lx, 586, 0.96, t, 'shade')
      const gripR = puppet(c, right, rx, 588, -0.96, t, sweet ? 'open' : 'shade')
      if (gripL) parasol(c, gripL, sweet ? 1.08 : 0.96, sweet ? 0.1 : -0.05, '#f2b644')
      // Blue umbrella lifting & flipping away under electric fan gust!
      if (gripR) {
        const flyX = gripR[0] + merge * 235
        const flyY = gripR[1] - merge * 225 - (wild ? 50 : 0)
        c.save()
        c.translate(flyX, flyY)
        c.rotate(merge * 2.25 + sin(t * 16) * 0.18)
        parasol(c, [0, 0], 0.92, 0, '#427bb2')
        c.restore()
      }
      // Visible sweeping fan wind arcs across the rainy screen!
      for (let k = 0; k < 4; k++) {
        const wy = 195 + k * 78
        const wx = ((t * 520 + k * 210) % 980) + 70
        stroke(c, sweet ? '#ffe88a' : 'rgba(220,244,255,0.78)', sweet ? 5.5 : 3.5, [wx - 90, wy], [wx, wy - 14], [wx + 70, wy - 6])
      }
      if (sweet) {
        oval(c, 'rgba(255, 238, 166, 0.36)', 554, 410, 148, 168)
        shape(c, '#e45b4f', 'M540 278 c4 -8 14 -8 16 0 c2 -8 12 -8 16 0 c2 10 -16 20 -16 20 s-18 -10 -16 -20 z')
      }
      paperTag(c, 560, 86, sweet ? '💨 好风！松手吹飞蓝伞，两人共撑同一把伞！' : wild ? '🌪 电扇风太猛吹偏啦！' : '🌀 电扇加速蓄风中…', sweet ? '#d48d2a' : wild ? '#cf5242' : '#4f7fa8')
    } else {
      puppet(c, left, 340, 586, 0.95, t)
      puppet(c, right, 780, 588, -0.95, t)
      c.save()
      c.setLineDash([14, 12])
      c.strokeStyle = sweet ? '#ffe88a' : wild ? '#f2785c' : 'rgba(255,250,235,0.62)'
      c.lineWidth = sweet ? 6 : 4
      c.beginPath()
      c.moveTo(210, 360)
      c.quadraticCurveTo(560, 120 - (lv - 0.5) * 90, 910, 320)
      c.stroke()
      c.restore()
      const px = 210 + lv * 700
      const py = 350 - sin(lv * PI) * 210 + (wild ? sin(t * 24) * 32 : 0)
      c.save()
      c.translate(px, py)
      c.rotate(wild ? t * 9 : -0.35 + lv * 0.52)
      shape(c, '#fffdf4', 'M-58 -32 L64 0 L-48 16 L-24 0 Z')
      shape(c, sweet ? '#f4b84a' : '#e69f82', 'M-24 0 L64 0 L-26 19 Z')
      c.restore()
      paperTag(c, 560, 86, sweet ? '✦ 顺风好角度！放飞！' : wild ? '🌪 风太大吹偏啦！' : '🌀 电扇蓄风中…', sweet ? '#d48d2a' : wild ? '#cf5242' : '#587e88')
    }
  } else if (painted && !interactive) {
    // The two characters already share the frame. Preserve the live feedback
    // from the pair's station choices without putting two more faces over it.
    if (camelliaWax && id === 1) paperTag(c, 560, 88, '✿ 山茶花香入蜡锅！', '#5f9a6e')
  } else if (id === 0) {
    if (playing && t < 5) {
      puppet(c, 0, 315, 589, 1.15, t, 'camera')
      puppet(c, 1, 812, 584, -1.17, t)
    } else if (playing && t < 12) {
      c.save()
      c.translate(573, 325)
      c.rotate((season % 2 ? 0.08 : -0.07) + 0.026 * sin(t * 2))
      paint(c, '#8c695a44', -238, -248, 502, 525)
      paint(c, '#fffaf0', -253, -267, 506, 533)
      c.drawImage(backgrounds[season], 290, 72, 490, 500, -225, -237, 450, 450)
      puppet(c, 1, 0, 210, 1.21, t)
      c.restore()
    } else if (playing) {
      puppet(c, 1, 254, 586, 1.03, t, 'sketch')
      const u = ease((t - 12) / 1.65)
      c.save()
      c.translate(mix(1290, 781, u), 294)
      c.rotate(-0.09)
      paint(c, '#9a7a6a55', -210, -218, 440, 467)
      paint(c, '#fff5df', -216, -228, 428, 467)
      for (let j = 0; j < 10; j++) stroke(c, '#a88469', 8, [-230, -197 + 45 * j], [-194, -197 + 45 * j])
      puppet(c, 0, -23, 160, 1, t, 'camera')
      c.restore()
    } else if (liveMishap || loose) {
      // Live Comedic Mishap #0: Wind sends Lin Xia's sketchpad flying while Chen Yu dives after it!
      puppet(c, 1, 325 + sin(t * 5) * 14, 586, 0.96, t * 1.9)
      c.save()
      c.translate(650 + sin(t * 6.4) * 38, 594)
      c.rotate(-0.18 + 0.08 * sin(t * 8))
      puppet(c, 0, 0, 0, -0.96, t * 2.2)
      c.restore()
      for (let k = 0; k < 3; k++) {
        const u = (t * 0.42 + k * 0.31) % 1
        flyingSketchPage(c, 260 + u * 640, 290 - sin(u * PI) * 155 + k * 28, t * 3.8 + k * 2.1, 0.9 - k * 0.12)
      }
      paperTag(c, 560, 88, '⚡ 乌龙直播 · 速写本起飞啦！', '#d45d42')
    } else {
      const twoUmbrellas = rain && !sharedUmbrella
      const underOne = sharedUmbrella
      if (twoUmbrellas) {
        // Rain is ON in the room, electric fan hasn't blown yet -> TWO separate umbrellas!
        const lin = puppet(c, 1, 346, 584, 0.96, t, 'shade')
        const chen = puppet(c, 0, 774, 588, -0.96, t, 'shade')
        if (lin) parasol(c, lin, 0.96, -0.06, '#f2b644')
        if (chen) parasol(c, chen, 0.94, 0.08, '#427bb2')
        paperTag(c, 560, 88, '☂ 下雨啦！两人各撑一把伞 · 用右侧【电扇吹风】吹飞一把！', '#3b6a94')
      } else {
        const together = ending || effects.length > 0 || negativeAligned || underOne
        const lean = livePerfect || underOne ? 46 : 0
        const blue = rainHolder === 0 && underOne
        const lin = puppet(c, 1, together ? 464 + lean : 299, 584, 0.96, t, !together ? 'sketch' : underOne && !blue ? 'shade' : 'open')
        const chen = puppet(c, 0, together ? 644 - lean : 776, 588, together ? -0.96 : 0.99, t, blue ? 'shade' : together ? 'open' : 'camera')
        const grip = blue ? chen : lin
        if (grip && underOne) {
          oval(c, 'rgba(255, 238, 166, 0.34)', 554, 412, 150, 168)
          parasol(c, grip, 1.08, blue ? -0.08 : 0.09, blue ? '#427bb2' : '#f2b644')
          for (let k = 0; k < 3; k++) {
            const hu = (t * 0.38 + k * 0.33) % 1
            c.save()
            c.translate(525 + k * 28, 310 - hu * 90)
            c.scale(0.55, 0.55)
            shape(c, 'rgba(232, 92, 80, ' + (0.9 * (1 - hu)).toFixed(2) + ')', 'M0 0 c5 -10 18 -10 21 0 c3 -10 16 -10 21 0 c3 13 -21 26 -21 26 s-24 -13 -21 -26 z')
            c.restore()
          }
          // Show the blown-away blue umbrella soaring into the sky after the electric fan gust!
          const blownAge = t - umbrellaBlownAt
          if (blownAge >= 0 && blownAge < 4.5) {
            const bu = clamp(blownAge / 3.6, 0, 1)
            c.save()
            c.translate(740 + bu * 360, 320 - sin(bu * PI * 0.8) * 210)
            c.rotate(1.6 + blownAge * 2.4)
            parasol(c, [0, 0], 0.85 * (1 - bu * 0.3), 0, '#427bb2')
            c.restore()
          }
        }
        if (underOne && !livePerfect) {
          paperTag(c, 560, 88, '☔ 电扇吹飞多余蓝伞 · 两人共撑同一把伞啦 ♥', '#b84b3e')
        }
      }
    }
  } else if (id === 1) {
    if (liveMishap) {
      // Live Comedic Mishap #1: Gust blows camellia fragrance straight into Mom's tailor shop!
      puppet(c, 2, 290 + sin(t * 6) * 18, 588, 0.93, t * 2.1, 'flower')
      const grip = puppet(c, 3, 818, 588, -1.05, t * 1.5, rain ? 'shade' : 'sew')
      if (grip) parasol(c, grip, 0.94)
      // Swirling white camellia scent cloud blowing straight to Mom!
      for (let k = 0; k < 14; k++) {
        const u = (t * 0.55 + k * 0.075) % 1
        const px = 290 + u * 540
        const py = 340 + sin(u * TAU * 1.5 + k) * 66
        oval(c, '#fffef4', px, py, 14, 9, t * 4 + k)
      }
      paperTag(c, 560, 88, '⚡ 乌龙直播 · 藏花计划当场露馅！', '#d45d42')
    } else {
      const close = livePerfect ? 58 : 0
      puppet(c, 2, 282 + close, 588, 0.93, t, 'flower')
      const grip = puppet(c, 3, 838 - close, 588, -1.05, t, rain ? 'shade' : 'sew')
      if (grip) parasol(c, grip, 0.94)
      for (let j = 0; j < 7; j++) {
        const s = playing ? ease((t - j * 0.37) * 0.82) : 1
        const x = 541 + sin(j * 5.4) * 115,
          y = 202 + cos(j * 5.4) * 81
        stroke(c, '#6ea474', 7, [550, 574], [mix(550, x, s), mix(574, y, s)])
        if (s > 0)
          for (let k = 0; k < 6; k++)
            oval(c, '#fffef4', x + cos((k * PI) / 3) * 25 * s, y + sin((k * PI) / 3) * 25 * s, 21 * s, 24 * s)
        oval(c, '#f4b94c', x, y, 15 * s)
      }
      if (camelliaWax) paperTag(c, 560, 88, '✿ 山茶花香入蜡锅！', '#5f9a6e')
    }
  } else {
    if (liveMishap) {
      // Live Comedic Mishap #2: Manuscript pages scatter across the pier while ferry passengers wave!
      puppet(c, 5, 420 + sin(t * 5.5) * 16, 594, 0.97, t * 2)
      puppet(c, 4, 718, 594, -0.95, t * 2.1, 'ticket')
      for (let k = 0; k < 5; k++) {
        const u = (t * 0.38 + k * 0.21) % 1
        flyingSketchPage(c, 180 + u * 780, 220 + sin(u * PI * 2 + k) * 95, t * 4 + k, 0.72)
      }
      // Ferry whistle steam puffs
      for (let k = 0; k < 3; k++) {
        const u = (t * 0.9 + k * 0.33) % 1
        oval(c, 'rgba(255, 250, 232, ' + (0.65 * (1 - u)).toFixed(2) + ')', 880 + k * 28, 220 - u * 90, 16 + u * 24, 12 + u * 16)
      }
      paperTag(c, 560, 88, '⚡ 乌龙直播 · 全船帮她批摸鱼假！', '#d45d42')
    } else {
      const grip = puppet(c, 5, livePerfect ? 465 : 419, 594, 0.97, t, rain ? 'shade' : 'cup')
      if (livePerfect) puppet(c, 4, 676, 594, -0.95, t, 'ticket')
      for (let j = 0; j < 11; j++)
        oval(c, '#fff3c6', 272 + j * 71, 110 + 84 * sin(j * 7.3), 3 + 2 * cos(t * 3 + j))
      if (grip) parasol(c, grip, 1)
    }
  }
  if (wind || season === 1 || season === 3) {
    for (let i = 0; i < 26; i++) {
      const u = (t * 0.127 + i * 0.27) % 1
      oval(
        c,
        season === 3 ? '#d87b4a' : '#ffab9f',
        u * 1200 - 40,
        314 + 205 * sin(i * 11.3 + u * 6),
        11,
        5,
        i + t * 3.1,
      )
    }
  }
  if (wind) {
    c.save()
    c.translate(155 + ((t * 123) % 810), 316 + sin(t * 1.56) * 67)
    c.rotate(-0.33)
    shape(c, '#fffaf0', 'M-62 -37 L67 0L-52 17L-26 0Z')
    shape(c, '#e69f82', 'M-26 0L67 0L-28 20Z')
    c.restore()
  }
  if (rain || season === 4)
    for (let j = 0; j < 129; j++) {
      const x = 560 + 560 * sin(j * 7.181),
        y = (j * 127 + t * (rain ? 432 : 39)) % 656
      if (rain) stroke(c, '#ffffffcc', 2.4, [x, y], [x - 4, y + 21])
      else oval(c, '#fffefaef', x, y, 3 + (j % 4))
    }
  if (photo || negativeAligned) {
    const fc = negativeAligned ? '#ffe48a' : '#fffdf2'
    stroke(c, fc, 5, [66, 117], [66, 62], [125, 62])
    stroke(c, fc, 5, [1057, 511], [1057, 568], [998, 568])
    stroke(c, fc, 5, [1057, 117], [1057, 62], [998, 62])
    stroke(c, fc, 5, [66, 511], [66, 568], [125, 568])
    if (negativeAligned && !playing) {
      paperTag(c, 224, 92, '🎞 第36格 · 倒影对齐', '#b8392e')
    }
  }
  if (light) {
    for (let i = 0; i < 6; i++) {
      const x = 184 + i * 156,
        y = 15 + ((i * 159 + 900 - t * 24) % 366)
      oval(c, '#f7b249', x, y, 28, 34)
      oval(c, '#fff0a4', x, y, 16, 31)
      paint(c, '#a9744d', x - 13, y + 29, 26, 6)
    }
  }
  if (flower) {
    // Pressed-flower sunlit botanicals blooming along the lower paper-cut frame & rising golden petals!
    const blooms = [
      [126, 560, 26, '#fff8e2'],
      [212, 582, 22, '#ffd0d4'],
      [898, 578, 24, '#ffe99c'],
      [994, 558, 28, '#fff8e2'],
    ]
    for (const [bx, by, rad, col] of blooms) {
      stroke(c, '#6ca376', 6, [bx, 632], [bx + sin(t * 1.6 + bx) * 6, by])
      for (let k = 0; k < 5; k++) {
        const a = (k * TAU) / 5 + 0.14 * sin(t * 1.8 + bx)
        oval(c, col, bx + sin(a) * rad * 0.85, by + cos(a) * rad * 0.85, rad * 0.56, rad * 0.66, -a)
      }
      oval(c, '#f4bc4c', bx, by, rad * 0.44)
    }
    for (let i = 0; i < 18; i++) {
      const u = (t * 0.09 + i * 0.19) % 1
      const px = 90 + ((i * 163) % 940) + sin(t * 2 + i) * 32
      const py = 590 - u * 480
      oval(c, i % 2 ? '#ffe99c' : '#ffc2c8', px, py, 9, 5, t * 2 + i)
    }
  }
  if (livePerfect) {
    // Floating golden hearts & resonance banner on the live shadow-puppet screen!
    for (let k = 0; k < 5; k++) {
      const u = (t * 0.24 + k * 0.21) % 1
      const hx = 430 + k * 66 + sin(t * 2.4 + k) * 18
      const hy = 380 - u * 230
      c.save()
      c.translate(hx, hy)
      c.scale(0.55 + 0.2 * sin(t * 3 + k), 0.55 + 0.2 * sin(t * 3 + k))
      shape(c, '#f26d5b', 'M0 0 c5 -10 18 -10 21 0 c3 -10 16 -10 21 0 c3 13 -21 26 -21 26 s-24 -13 -21 -26 z')
      c.restore()
    }
    paperTag(c, 560, 88, '★ 心意共振 · 隐藏结局已就绪!', '#b8392e')
  }
  if (!playing && !activeWork && aim === null && (effects.length > 0 || sealed)) {
    const line = liveLoveLine(id, effects)
    const banner = sealed ? '♥ 「我爱你」已封缄 · ' + line : '译「我爱你」｜ ' + line
    c.save()
    c.font = '800 30px "Songti SC","Kaiti SC","PingFang SC",serif'
    const bw = Math.min(1040, Math.max(480, c.measureText(banner).width + 72))
    const bx = 560 - bw / 2
    const by = 540
    c.fillStyle = sealed ? 'rgba(182, 54, 42, 0.94)' : 'rgba(255, 250, 238, 0.95)'
    c.beginPath()
    c.roundRect(bx, by, bw, 62, 31)
    c.fill()
    c.strokeStyle = sealed ? '#ffe5a8' : '#d67862'
    c.lineWidth = 4
    c.stroke()
    c.fillStyle = sealed ? '#fff8e6' : '#63261d'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(banner, 560, by + 32)
    c.restore()
  }
  if (playing && id === 0 && t >= 5 && t < 12)
    paint(c, 'rgba(255,250,232,' + (1 - ease(((t - 5) % 1.75) / 0.25)) + ')', 0, 0, 1120, 630)
  c.restore()
}
