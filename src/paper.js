import { canvas, random, TAU, cos, sin, PI, clamp } from './craft.js'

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
function grain(c, strength = 13) {
  const { width: w, height: h } = c.canvas,
    pixels = c.getImageData(0, 0, w, h),
    data = pixels.data,
    rnd = random(30)
  for (let i = 0; i < data.length; i += 4) {
    const p = (rnd() - 0.52) * strength
    for (let j = 0; j < 3; j++) data[i + j] += p
  }
  c.putImageData(pixels, 0, 0)
}
export function plaque(kind) {
  const c = canvas(300, 350),
    red = '#ab3025'
  if (kind === 0) {
    shape(
      c,
      red,
      'M24 171A126 126 0 0 1 276 171Q246 150 213 171Q180 150 150 171Q120 150 87 171Q54 150 24 171Z',
    )
    stroke(c, red, 10, [150, 26], [150, 46])
    stroke(c, red, 9, [150, 167], [150, 274], [138, 288], [118, 280])
    for (const dir of [-1, 1]) {
      c.beginPath()
      c.moveTo(150, 50)
      c.quadraticCurveTo(150 + dir * 51, 69, 150 + dir * 60, 158)
      c.lineWidth = 4
      c.strokeStyle = '#ffe1a3'
      c.stroke()
      stroke(c, '#35707b', 7, [150 + dir * 97, 198], [150 + dir * 88, 226])
    }
  } else if (kind === 1) {
    stroke(c, '#5c673c', 9, [92, 289], [129, 178], [175, 118])
    for (const [x, y, a] of [
      [95, 221, 0.81],
      [165, 205, -0.8],
      [203, 155, -0.94],
    ])
      oval(c, '#527454', x, y, 20, 52, a)
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6
      oval(c, '#ca8036', 155 + 46 * sin(a), 125 + 42 * cos(a), 35, 46, -a)
      oval(c, '#fff9d5', 155 + 44 * sin(a), 125 + 40 * cos(a), 32, 43, -a)
    }
    oval(c, '#e18924', 154, 126, 23)
    for (let j = 0; j < 9; j++) oval(c, '#973325', 154 + 16 * sin(j * 1.92), 126 + 16 * cos(j * 1.92), 4)
  } else if (kind === 2) {
    shape(c, '#405178', 'M230 73 A110 110 0 1 0 243 244 A96 96 0 0 1 230 73')
    for (const [x, y, s] of [
      [205, 148, 39],
      [244, 94, 17],
      [161, 96, 12],
      [251, 185, 13],
    ]) {
      c.save()
      c.translate(x, y)
      c.scale(s / 40, s / 40)
      shape(c, '#b25426', 'M0 -40Q5 -5 31 0Q5 4 0 40Q-6 4 -31 0Q-5 -5 0 -40')
      c.restore()
    }
  } else if (kind === 3) {
    shape(c, red, 'M150 265 Q-10 150 65 91Q110 48 150 103Q191 48 235 91Q309 154 150 265')
  }
  return c
}
function bridge(c, x, y, s, col, night) {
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
      if (night) {
        oval(c, '#ffe4a7', u + a, -10, 2.5)
        if (j % 3 === 0) oval(c, 'rgba(255,196,120,.14)', u + a, -10, 10)
      }
    }
  }
  paint(c, col, -16, -6, 1250, 14)
  c.restore()
}
export function riverNight(includeBoat = true) {
  const c = canvas(960, 960),
    rand = random(55)
  paint(c, grad(c, 0, 641, '#162e5d', '#546ea6', '#b5b7d3'), 0, 0, 960, 640)
  oval(c, '#dadfea', 426, 225, 65)
  for (let i = 0; i < 98; i++) {
    const x = rand() * 960,
      h = rand() ** 3 * 211 + 20
    paint(c, i % 2 ? '#667eac' : '#516c98', x, 589 - h, 26, h)
    for (let j = 0; j < h / 14; j++) if (rand() < 0.44) paint(c, '#ffe8c3', x + 8, 581 - 14 * j, 6, 4)
  }
  paint(c, grad(c, 586, 374, '#7194bb', '#314f7b', '#263f68'), 0, 586, 960, 374)
  bridge(c, -28, 427, 1.18, '#253e65', true)
  for (let i = 0; i < 1300; i++) {
    const x = rand() * 960,
      y = 590 + rand() * 370
    paint(c, i % 4 ? '#b8d6f544' : '#2c4e8688', x, y, rand() * 36 + 1, 1 + rand() * 3)
    if (i % 6 === 0) paint(c, '#ffcf8277', 408 + rand() * 137, y, rand() * 21, 2)
  }
  if (includeBoat) {
    c.save()
    c.translate(450, 701)
    for (let i = 0; i < 3; i++) {
      const w = 224 - i * 59
      paint(c, '#2d3e62', -w / 2, -29 - 26 * i, w, 26)
      for (let j = 4; j < w - 10; j += 17) paint(c, '#ffe6a6', j - w / 2, -24 - 26 * i, 11, 14)
      paint(c, '#edc396', -w / 2 - 6, -32 - i * 26, w + 12, 5)
    }
    stroke(c, '#223052', 5, [0, -78], [0, -119])
    paint(c, '#b24a42', 0, -117, 29, 14)
    shape(c, '#172943', 'M-155 -8H155L125 22H-128Z')
    paint(c, '#a74b34', -132, 12, 255, 5)
    c.restore()
  }
  for (let i = 0; i < 168; i++) {
    const y = rand() * 960,
      x = rand() * 960
    stroke(c, '#ccedff49', rand() * 2 + 0.6, [x, y], [x - 7, y + 45])
  }
  grain(c, 16)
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
function makeScenery(season) {
  const c = canvas(1120, 630),
    r = random(93)
  const [top, bottom, sun, bank, tree] = [
    ['#ffcb8b', '#ffecbc', '#ffab39', '#9e5560', '#ae3c2f'],
    ['#f8ab9d', '#fff4d4', '#ff9d68', '#a26270', '#b94350'],
    ['#92d3d6', '#fff8c9', '#ffc045', '#458b89', '#266458'],
    ['#f1a263', '#ffe2a5', '#ffde6e', '#ad6351', '#a34323'],
    ['#909ec9', '#f2e9dc', '#ffefc1', '#637795', '#364360'],
    ['#2d4269', '#eda986', '#fff3b6', '#614461', '#4b384d'],
  ][season]
  paint(c, grad(c, 0, 410, top, bottom), 0, 0, 1120, 630)
  oval(c, sun, 633, 223, 99)
  for (let i = 0; i < 45; i++) {
    const x = r() * 1120,
      y = r() * 302
    oval(c, 'rgba(255,243,207,.15)', x, y, r() * 137, r() * 6)
  }
  for (let i = 0; i < 3; i++) {
    c.globalAlpha = 0.36 + 0.16 * i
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
    oval(c, Math.abs(x - 615) < 60 + r() * 136 ? '#fffee3' : bank + '42', x, y, 3 + r() * 76, r() * 2 + 0.4)
  }
  for (let i = 0; i < 1120; i += 2) paint(c, tree, i, 587 + 7 * sin(i * 0.008) + r() * 7, 2, 61)
  branch(c, 0, 382, -1.42, 157, 4, tree, r)
  branch(c, -72, 36, 0.11, 189, 4, tree, r)
  branch(c, 1112, 595, -1.79, 94, 3, tree, r)
  for (let i = 0; i < 22; i++) branch(c, r() * 1120, 604, -1.47 + (r() - 0.5), 9 + r() * 20, 1, tree, r)
  grain(c, 24)
  return c.canvas
}
function actress(c, x, y, s, t, draw, umbrella) {
  c.save()
  c.translate(x, y)
  c.scale(s, Math.abs(s))
  const col = '#863636'
  // The jointed paper figures pivot at the shoulder, elbow and wrist.
  stroke(c, col, 25, [-34, -106], [-38, -18], [-24, 1])
  stroke(c, col, 26, [17, -107], [33, -13], [64, -6])
  shape(c, col, 'M-25 -237Q-78 -194 -58 -142L-111 -57Q-33 -33 99 -56Q72 -131 21 -164L24 -221L-2 -237Z')
  c.save()
  c.translate(-12, -220)
  c.rotate(0.09 * sin(t * 2) + (draw ? 0.19 : 0))
  shape(c, col, 'M-19 7L-23 -20Q-80 -54 -39 -103Q-3 -140 40 -99L46 -70L56 -55L45 -52Q41 -18 14 -28L12 12Z')
  oval(c, col, -47, -85, 20, 23)
  shape(
    c,
    col,
    'M-52 -91Q-93 -103 -95 -52Q-96 -3 -114 -8Q-100 5 -79 -16Q-88 17 -100 22Q-49 14 -63 -43Q-66 -77 -42 -71Z',
  )
  stroke(c, '#f8b770', 5, [-57, -98], [-63, -77])
  c.restore()
  const l = draw ? sin(t * 4) * 5 : 0
  if (draw) {
    stroke(c, col, 14, [-16, -202], [27, -161], [82, -174])
    stroke(c, col, 6, [65, -151], [115, -225], [190, -210], [139, -136], [65, -151])
    stroke(c, col, 6, [102 + l, -180], [62 + l, -222])
    for (let i = 0; i < 7; i++) stroke(c, col, 4, [116 + i * 11, -231 + i * 2], [117 + i * 11, -218 + i * 2])
    stroke(c, col, 15, [3, -204], [31, -151], [93 + l, -186])
  } else {
    stroke(c, col, 17, [4, -201], [31, -153 + 12 * sin(t)], [74, umbrella ? -187 : -149 + 17 * sin(t)])
  }
  c.restore()
}
function actor(c, x, y, s, t, camera = true) {
  c.save()
  c.translate(x, y)
  c.scale(s, Math.abs(s))
  const col = '#483047'
  if (camera) {
    stroke(c, col, 30, [-46, -64], [-82, -9], [-11, -6])
    stroke(c, col, 34, [-49, -63], [48, -98], [84, -12], [105, -11])
    shape(c, col, 'M-48 -190Q-107 -162 -95 -49L-17 -48Q-1 -84 11 -151L-21 -182Z')
  } else {
    stroke(c, col, 31, [-17, -150], [-42, -11], [-8, -6])
    stroke(c, col, 32, [26, -150], [32, -11], [67, -7])
    shape(c, col, 'M-17 -240Q-63 -214 -53 -104L59 -108Q42 -183 28 -223L4 -241Z')
  }
  c.save()
  c.translate(camera ? -18 : 0, camera ? -166 : -222)
  c.rotate(0.06 * sin(t * 1.8) - 0.15)
  shape(
    c,
    col,
    'M-25 7L-30 -19Q-60 -32 -51 -81L-66 -73Q-64 -107 -23 -116L-28 -124Q27 -124 48 -97L61 -99L45 -74L57 -50L47 -46Q45 -21 18 -24L14 9Z',
  )
  c.restore()
  if (camera) {
    stroke(c, col, 20, [-49, -144], [-14, -100], [68, -154])
    stroke(c, col, 15, [-13, -147], [12, -103], [103, -157])
    stroke(c, col, 8, [96, -147], [124, 1])
    stroke(c, col, 8, [96, -147], [72, 1])
    paint(c, col, 49, -218, 88, 68)
    paint(c, col, 73, -227, 32, 14)
    paint(c, col, 139, -203, 16, 39)
    stroke(c, '#fad084', 3, [56, -211], [127, -211], [127, -158], [56, -158], [56, -211])
  } else stroke(c, col, 19, [11, -206], [43, -163], [81, -179 + sin(t) * 12])
  c.restore()
}
function parasol(c, x, y, s) {
  c.save()
  c.translate(x, y)
  c.scale(s, Math.abs(s))
  stroke(c, '#7c3825', 7, [0, -54], [0, 201])
  shape(
    c,
    '#de7b13',
    'M-227 30Q-133 -63 0 -67Q123 -72 227 30Q150 15 107 36Q64 20 0 39Q-64 20 -107 36Q-150 15 -227 30Z',
  )
  for (let j = -3; j <= 3; j++) stroke(c, '#fcca58', 3, [0, -63], [j * 70, 28])
  c.restore()
}
const backgrounds = []
export function picture(
  c,
  t = 0,
  { id = 0, playing = false, effects = [], ending = false, aim = null } = {},
) {
  const season =
    id === 2 || id === 3
      ? 5
      : id === 1
        ? 1
        : playing && t >= 5 && t < 12
          ? Math.min(4, Math.floor((t - 5) / 1.75) + 1)
          : 0
  if (!backgrounds[season]) backgrounds[season] = makeScenery(season)
  c.save()
  c.scale(c.canvas.width / 1120, c.canvas.height / 630)
  c.drawImage(backgrounds[season], 0, 0)
  const rain = effects.includes('rain'),
    wind = effects.includes('wind'),
    photo = effects.includes('photo'),
    light = effects.includes('lamp')
  if (aim !== null) {
    const dist = 82 + Math.abs(aim - 0.53) * 539
    const lx = 560 - dist,
      rx = 560 + dist
    actress(c, lx, 590, 1.026, t, false, false)
    actor(c, rx, 590, -1.026, t, false)
    const clear = aim >= 0.44 && aim <= 0.62
    for (const x of [lx, rx]) {
      oval(c, clear ? '#ffe384' : '#c64826', x, 142, 31, 36)
      oval(c, '#fff8ba', x, 149, 15, 24)
      stroke(c, '#6f2d25', 4, [x, 179], [x, 202])
    }
  } else if (id === 0) {
    if (playing && t < 5) {
      actor(c, 315, 589, 1.15, t)
      actress(c, 812, 584, -1.17, t, false, false)
    } else if (playing && t < 12) {
      c.save()
      c.translate(573, 325)
      c.rotate((season % 2 ? 0.08 : -0.07) + 0.026 * sin(t * 2))
      paint(c, '#863c3555', -238, -248, 502, 525)
      paint(c, '#fff4d6', -253, -267, 506, 533)
      c.drawImage(backgrounds[season], 290, 72, 490, 500, -225, -237, 450, 450)
      actress(c, 0, 210, 1.26, t, false, false)
      c.restore()
    } else if (playing) {
      actress(c, 254, 586, 1.03, t, true)
      const u = ease((t - 12) / 1.65)
      c.save()
      c.translate(mix(1290, 781, u), 294)
      c.rotate(-0.09)
      paint(c, '#743538', -210, -218, 440, 467)
      paint(c, '#ffe2ab', -216, -228, 428, 467)
      for (let j = 0; j < 10; j++) stroke(c, '#894b3b', 8, [-230, -197 + 45 * j], [-194, -197 + 45 * j])
      actor(c, -23, 160, 1, t)
      c.restore()
    } else {
      const together = ending || effects.length > 0
      actress(c, together ? 461 : 299, 584, 0.96, t, !together, rain)
      actor(c, together ? 647 : 776, 588, together ? -0.96 : 0.99, t, !together)
      if (rain) parasol(c, 535, 217, 0.98)
    }
  } else if (id === 1) {
    actress(c, 282, 588, 0.93, t, false)
    actress(c, 838, 588, -1.05, t, false, rain)
    if (rain) parasol(c, 752, 190, 0.822)
    for (let j = 0; j < 7; j++) {
      const s = playing ? ease((t - j * 0.37) * 0.82) : 1
      const x = 541 + sin(j * 5.4) * 115,
        y = 202 + cos(j * 5.4) * 81
      stroke(c, '#586044', 7, [550, 574], [mix(550, x, s), mix(574, y, s)])
      if (s > 0)
        for (let k = 0; k < 6; k++)
          oval(c, '#fffce5', x + cos((k * PI) / 3) * 25 * s, y + sin((k * PI) / 3) * 25 * s, 21 * s, 24 * s)
      oval(c, '#e69836', x, y, 15 * s)
    }
  } else {
    actress(c, 419, 594, 0.97, t, true)
    for (let j = 0; j < 11; j++)
      oval(c, '#ffeabb', 272 + j * 71, 110 + 84 * sin(j * 7.3), 3 + 2 * cos(t * 3 + j))
    if (rain) parasol(c, 483, 188, 1)
  }
  if (wind || season === 1 || season === 3) {
    for (let i = 0; i < 26; i++) {
      const u = (t * 0.127 + i * 0.27) % 1
      oval(
        c,
        season === 3 ? '#b33d21' : '#ff967d',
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
    shape(c, '#fff5d4', 'M-62 -37 L67 0L-52 17L-26 0Z')
    shape(c, '#c39465', 'M-26 0L67 0L-28 20Z')
    c.restore()
  }
  if (rain || season === 4)
    for (let j = 0; j < 129; j++) {
      const x = 560 + 560 * sin(j * 7.181),
        y = (j * 127 + t * (rain ? 432 : 39)) % 656
      if (rain) stroke(c, '#fff6dc99', 2, [x, y], [x - 4, y + 21])
      else oval(c, '#fffefaef', x, y, 3 + (j % 4))
    }
  if (photo) {
    stroke(c, '#fff4ce', 5, [66, 117], [66, 62], [125, 62])
    stroke(c, '#fff4ce', 5, [1057, 511], [1057, 568], [998, 568])
    stroke(c, '#fff4ce', 5, [1057, 117], [1057, 62], [998, 62])
    stroke(c, '#fff4ce', 5, [66, 511], [66, 568], [125, 568])
  }
  if (light) {
    for (let i = 0; i < 6; i++) {
      const x = 184 + i * 156,
        y = 15 + ((i * 159 + 900 - t * 24) % 366)
      oval(c, '#f59729', x, y, 28, 34)
      oval(c, '#ffe585', x, y, 16, 31)
      paint(c, '#893519', x - 13, y + 29, 26, 6)
    }
  }
  if (playing && id === 0 && t >= 5 && t < 12)
    paint(c, 'rgba(255,248,216,' + (1 - ease(((t - 5) % 1.75) / 0.25)) + ')', 0, 0, 1120, 630)
  c.restore()
}
