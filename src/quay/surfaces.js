import { canvas, map, random, TAU, PI, sin, cos } from '../craft.js'
import { mapped } from './model.js'

const sheets = new Map()
export function texture(key, w, h, paint) {
  if (sheets.has(key)) return sheets.get(key)
  const c = canvas(w, h)
  const rand = random(57 + key.split('').reduce((n, s, i) => n + s.charCodeAt(0) * (i + 1), 0))
  paint(c, w, h, rand)
  const tex = map(c)
  tex.name = key
  sheets.set(key, tex)
  return tex
}
function speckle(c, rand, strength = 12) {
  const w = c.canvas.width,
    h = c.canvas.height
  const img = c.getImageData(0, 0, w, h)
  for (let j = 0; j < img.data.length; j += 4) {
    const d = (rand() - 0.5) * strength
    for (let i = 0; i < 3; i++) img.data[j + i] += d
  }
  c.putImageData(img, 0, 0)
}
export function patina(kind = 'wall', tint = 0xffffff) {
  const tex = texture(kind, 768, 512, (c, w, h, r) => {
    c.fillStyle = '#f2eee7'
    c.fillRect(0, 0, w, h)
    if (kind === 'wood' || kind === 'wood-upright') {
      if (kind === 'wood-upright') {
        c.translate(w, 0)
        c.rotate(PI / 2)
        c.scale(h / w, w / h)
      }
      for (let y = 0; y < h; y += 1) {
        c.beginPath()
        c.moveTo(0, y)
        for (let x = 0; x <= w; x += 9) {
          const d = sin(x * 0.014 + y * 0.01) * 2.5 + sin(x * 0.008 - y * 0.024) * 5
          c.lineTo(x, y + d + 1.6 * sin(x * 0.05 + y * 0.04) + r())
        }
        c.lineWidth = 0.35 + r() * 2
        c.strokeStyle = 'rgba(92,47,27,' + r() * 0.29 + ')'
        c.stroke()
      }
      for (let i = 0; i < 124; i++) {
        c.fillStyle = r() > 0.2 ? '#62341e1a' : '#ffeba552'
        c.fillRect(r() * w, r() * h, 9 + r() * 120, 0.8 + r() * 1.4)
      }
    } else if (kind === 'cloth') {
      for (let i = 0; i < w; i += 4) {
        c.fillStyle = '#644b4b15'
        c.fillRect(i, 0, 1, h)
        c.fillRect(0, i, w, 1)
        c.fillStyle = '#ffe6d9'
        c.fillRect(i + 2, 0, 1, h)
      }
    } else {
      // Mottled lime plaster, water trails under the cornice and exposed brick.
      for (let i = 0; i < 4800; i++) {
        const x = r() * w,
          y = r() * h,
          s = i < 350 ? 40 : r() * 8
        c.fillStyle = ['#5b463c0b', '#85756a16', '#e0dac215', '#ffffff40'][i % 4]
        c.beginPath()
        c.ellipse(x, y, s, r() * s * 1.2, r() * 3, 0, TAU)
        c.fill()
      }
      for (const x of [0, 1]) {
        const g = c.createLinearGradient(0, x * h, 0, x ? h * 0.68 : 0.32 * h)
        g.addColorStop(0, '#4b433a4d')
        g.addColorStop(0.25, '#61504729')
        g.addColorStop(1, '#59413b00')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
      }
      if (kind === 'wall') {
        for (let i = 0; i < 32; i++) {
          const x = r() * w,
            len = 10 + r() * 150
          const g = c.createLinearGradient(x, 0, x, len)
          g.addColorStop(0, '#75665d86')
          g.addColorStop(1, '#806a4f00')
          c.fillStyle = g
          for (let j = 0; j < 12; j++) c.fillRect(x + r() * 26, 0, 0.4 + r() * 3, len * r())
        }
        for (const [x, y, sz] of [
          [16, 362, 50],
          [747, 428, 59],
          [332, 475, 27],
          [126, 175, 17],
          [513, 48, 31],
        ]) {
          c.save()
          c.beginPath()
          for (let i = 0; i < 61; i++) {
            const s = sz * (0.69 + r() * 0.39),
              u = (i / 60) * TAU
            c.lineTo(x + 1.31 * s * cos(u), y + s * sin(u))
          }
          c.closePath()
          c.strokeStyle = '#8d6f547c'
          c.stroke()
          c.clip()
          c.fillStyle = '#c1ac8e'
          c.fillRect(0, 0, w, h)
          for (let k = -3; k <= 3; k++)
            for (let a = -4; a <= 4; a++) {
              c.fillStyle = ['#a3644b', '#b37054', '#9d523b', '#b48365'][Math.floor(r() * 4)]
              c.fillRect(x + 39 * a + (k % 2) * 19, y + 17 * k, 36, 14)
            }
          c.restore()
        }
        for (let i = 0; i < 28; i++) {
          let x = r() * w,
            y = r() * h
          c.beginPath()
          c.moveTo(x, y)
          for (let j = 0; j < 5; j++) c.lineTo((x += r() * 13 - 6), (y += r() * 7))
          c.lineWidth = 0.4 + r()
          c.strokeStyle = '#75564265'
          c.stroke()
        }
      }
    }
    speckle(c, r, 17)
  })
  return mapped(tex, tint)
}

export function panes(hot = true, variant = 0) {
  return mapped(
    texture('windows' + hot + variant, 256, 288, (c, w, h, r) => {
      const g = c.createRadialGradient(w * (0.25 + 0.15 * variant), h * 0.35, 7, w * 0.5, h * 0.4, w * 0.86)
      g.addColorStop(0, hot ? '#fffad6' : '#627e91')
      g.addColorStop(0.47, hot ? '#ffbd54' : '#274f68')
      g.addColorStop(1, hot ? '#c26729' : '#132734')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 10; i++) {
        c.fillStyle = hot ? '#9d492227' : '#10314158'
        c.fillRect(r() * w, h * (0.5 + r() * 0.42), r() * 90, h * 0.52)
      }
      for (const x of [28, 62, 123, 207]) {
        c.fillStyle = hot ? '#fff2bd4a' : '#74acdd26'
        c.beginPath()
        c.moveTo(x, h)
        c.lineTo(x + 106, 0)
        c.lineTo(x + 122, 0)
        c.lineTo(x + 14, h)
        c.fill()
      }
      for (let i = 0; i < 11; i++) {
        c.fillStyle = hot ? '#ffe2a91a' : '#2f526431'
        c.fillRect(0, r() * h, w, 2 + r() * 8)
      }
      speckle(c, r, 8)
    }),
    0xffffff,
    1,
  )
}

export function chinaSign(text, ratio = 5, bg = '#ffe3ae', ink = '#512c1e', small = '') {
  const id = ['letterpress', text, ratio, bg, ink, small].join(' ')
  const w = Math.round(144 * ratio)
  return mapped(
    texture(id, w, 144, (c, w, h, r) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#dcae78')
      g.addColorStop(0.15, bg)
      g.addColorStop(0.5, bg)
      g.addColorStop(0.92, bg)
      g.addColorStop(1, '#d09257')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      c.strokeStyle = ink
      c.lineWidth = 2.6
      c.strokeRect(9, 9, w - 18, h - 18)
      c.lineWidth = 1
      c.strokeRect(14, 14, w - 28, h - 28)
      c.fillStyle = ink
      for (const x of [23, w - 23])
        for (const y of [23, h - 23]) {
          c.beginPath()
          c.arc(x, y, 3, 0, TAU)
          c.fill()
        }
      const size = Math.min((w - 46) / (text.length * 1.05), small ? 78 : 98)
      c.font = '900 ' + size + 'px "Songti SC","STSong","Noto Serif SC","SimSun",serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      const track = Math.min(size * 1.56, (w - 48) / text.length)
      for (const [i, ch] of Array.from(text).entries()) {
        const x = w / 2 + (i - (text.length - 1) / 2) * track
        c.fillText(ch, x, small ? 63 : 78)
        c.lineWidth = 0.7
        c.strokeText(ch, x, small ? 63 : 78)
      }
      if (small) {
        c.font = '650 19px "Songti SC",serif'
        c.fillText(small, w / 2, 114, w - 55)
      }
      speckle(c, r, 14)
    }),
    0xffffff,
    0.93,
  )
}

export function poster(kind) {
  return mapped(
    texture('paper ' + kind, 220, 300, (c, w, h, r) => {
      c.fillStyle = '#f9edc6'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#c74224'
      c.fillRect(0, 0, w, 48)
      c.fillStyle = '#fffde9'
      c.font = 'bold 26px "Songti SC",serif'
      c.textAlign = 'center'
      if (kind === 'calendar') {
        c.fillText('2000 · 七月', 110, 33)
        c.fillStyle = '#4f3830'
        c.font = '900 88px Georgia'
        c.fillText('16', 110, 125)
        c.fillStyle = '#a03d23'
        c.font = 'bold 15px serif'
        c.fillText('星期日  ·  六月十五', 110, 149)
        let no = 1
        for (let j = 0; j < 6; j++)
          for (let i = 0; i < 7; i++) {
            if ((!j && i < 6) || no > 31) continue
            c.fillStyle = i === 0 || i === 6 ? '#bb2b23' : '#584032'
            c.fillText('' + no++, 26 + i * 28, 178 + 20 * j)
          }
      } else if (kind === 'soda') {
        c.fillText('桔子汽水', 110, 34)
        c.fillStyle = '#489c91'
        c.fillRect(9, 55, 202, 236)
        c.fillStyle = '#f6cd54'
        c.beginPath()
        c.arc(108, 155, 79, 0, TAU)
        c.fill()
        c.save()
        c.translate(110, 150)
        c.rotate(0.24)
        c.fillStyle = '#265b54'
        c.beginPath()
        c.roundRect(-25, -22, 50, 96, 10)
        c.fill()
        c.fillRect(-12, -65, 24, 55)
        c.fillStyle = '#ffeecc'
        c.fillRect(-16, -67, 32, 7)
        c.fillStyle = '#fb7051'
        c.fillRect(-26, 0, 52, 37)
        c.fillStyle = '#fff3a5'
        c.fillText('橘', 0, 28)
        c.restore()
        c.fillStyle = '#fff6bc'
        c.font = '800 24px serif'
        c.fillText('一 元 一 瓶', 110, 271)
      } else if (kind === 'menu') {
        c.fillText('夜 宵', 110, 33)
        c.fillStyle = '#71452d'
        c.textAlign = 'left'
        c.font = '600 20px serif'
        ;[
          '清 汤 面    1.50',
          '葱 油 面    2.00',
          '阳 春 面    2.00',
          '荷 包 蛋    0.50',
          '红 烧 面    3.00',
          '橘 汽 水    1.00',
        ].forEach((s, i) => c.fillText(s, 26, 81 + i * 36))
      } else {
        c.fillText('江  城', 110, 33)
        c.fillStyle = '#378ba3'
        c.fillRect(10, 57, 200, 224)
        c.beginPath()
        c.arc(115, 133, 59, 0, TAU)
        c.fillStyle = '#ffda93'
        c.fill()
        for (let j = 0; j < 23; j++) {
          c.fillStyle = j % 2 ? '#345370' : '#22435c'
          c.fillRect(12 + j * 8, 140 + r() * 64, 17, 71)
        }
        c.fillStyle = '#79a4aa'
        c.fillRect(10, 211, 200, 69)
        c.fillStyle = '#ce5323'
        c.beginPath()
        c.moveTo(73, 243)
        c.lineTo(157, 243)
        c.lineTo(107, 256)
        c.fill()
        c.fillStyle = '#f9dcb1'
        c.fillRect(82, 226, 61, 16)
      }
      speckle(c, r, 24)
    }),
    0xffffff,
    0.5,
  )
}

export function paving(indoor = false, wood = false) {
  const key = wood ? 'Oak parquet' : indoor ? 'Mosaic' : 'Wet flagstones'
  const tex = texture(key, 1024, 1024, (c, w, h, r) => {
    const n = wood ? 8 : indoor ? 18 : 12,
      m = wood ? 18 : indoor ? 12 : 7
    const dx = w / n,
      dy = h / m
    c.fillStyle = wood ? '#502e23' : indoor ? '#967459' : '#42414a'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < m; j++)
      for (let i = -1; i <= n; i++) {
        const x = (i + (j % 2 && !indoor ? 0.5 : 0)) * dx,
          y = j * dy
        const colors = wood
          ? ['#b57e4c', '#b98150', '#ba8351', '#ac7447', '#c68e56']
          : indoor
            ? (j + i) % 2
              ? ['#c6b789', '#c7b889', '#c9bd98']
              : ['#e7d2a3', '#e6d5ab', '#e8dbb8']
            : ['#a49582', '#b2a28e', '#ab9d87', '#ad9e8b', '#a59582', '#9a9385']
        c.fillStyle = colors[Math.floor(r() * colors.length)]
        c.beginPath()
        c.roundRect(x + 0.8, y + 0.74, dx - 1.3, dy - 1.4, wood ? 1 : 2.4 + r() * 2)
        c.fill()
        c.strokeStyle = '#ffeace6e'
        c.lineWidth = 1.3
        c.beginPath()
        c.moveTo(x + 1.7, y + dy - 4)
        c.lineTo(x + 1.4, y + 2.3)
        c.lineTo(x + dx - 4, y + 2.2)
        c.stroke()
        c.strokeStyle = '#372b253a'
        c.beginPath()
        c.moveTo(x + 2, y + dy - 1.3)
        c.lineTo(x + dx - 1.4, y + dy - 1.3)
        c.lineTo(x + dx - 1.4, y + 3)
        c.stroke()
        if (indoor && !wood && (i + j) % 2 === 0) {
          c.strokeStyle = '#83684785'
          c.lineWidth = 1.4
          c.strokeRect(x + 5, y + 6, dx - 10, dy - 12)
          c.fillStyle = '#9c734e97'
          c.beginPath()
          for (let k = 0; k < 8; k++) {
            const u = k % 2 ? 0.077 : 0.163
            c.lineTo(x + dx * (0.5 + u * cos((k * PI) / 4)), y + dy * (0.5 + u * sin((k * PI) / 4)))
          }
          c.fill()
        }
        if (wood) {
          for (let k = 0; k < 25; k++) {
            c.fillStyle = k % 2 ? '#64361814' : '#ffca8015'
            c.fillRect(x + r() * dx * 0.47, y + r() * dy, 24 + r() * 46, 1 + r())
          }
        }
        if (!indoor && r() > 0.55) {
          c.beginPath()
          c.moveTo(x + 0.8, y + dy * 0.25)
          for (let k = 0; k < 5; k++)
            c.lineTo(x + dx * k * 0.14 + r() * 4, y + dy * (0.22 + r() * 0.12 + k * 0.064))
          c.strokeStyle = '#67554794'
          c.lineWidth = 0.87
          c.stroke()
        }
      }
    for (let i = 0; i < 3400; i++) {
      c.fillStyle = i % 2 ? '#473b3311' : '#eff8ff16'
      c.beginPath()
      c.ellipse(r() * w, r() * h, r() * 16, 1 + r() * 5, r(), 0, TAU)
      c.fill()
    }
    speckle(c, r, wood ? 13 : indoor ? 17 : 27)
  })
  return mapped(tex)
}
export function asphalt() {
  return mapped(
    texture('Asphalt', 1024, 512, (c, w, h, r) => {
      c.fillStyle = '#565964'
      c.fillRect(0, 0, w, h)
      for (let k = 0; k < 36; k++) {
        c.beginPath()
        let x = r() * w,
          y = r() * h
        c.moveTo(x, y)
        for (let j = 0; j < 10; j++) c.lineTo((x += r() * 33 - 8), (y += r() * 21 - 8))
        c.strokeStyle = '#392f3193'
        c.lineWidth = 1.2
        c.stroke()
      }
      speckle(c, r, 23)
    }),
  )
}

// Small contact prints in the studio. Only these framed objects use these
// pictures. The scenery seen through all the openings is the actual harbour.
export function printPaper(id, sepia = true) {
  const k = id % 8
  return mapped(
    texture('Print ' + k + (sepia ? ' sepia' : ' colour'), 308, 224, (c, w, h, r) => {
      c.fillStyle = sepia ? '#fff0cf' : '#fff7e3'
      c.fillRect(0, 0, w, h)
      c.save()
      c.beginPath()
      c.rect(11, 11, 286, 187)
      c.clip()
      const colors = sepia
        ? ['#e1c8a7', '#ab8767', '#695244', '#3a302a', '#fff3d5', '#735442']
        : ['#bed5d0', '#51818d', '#315066', '#223135', '#ffe9c7', '#ad422f']
      const [sky, mist, stone, deep, sun, red] = colors
      c.fillStyle = sky
      c.fillRect(0, 0, w, h)
      const circle = (x, y, rad, color) => {
        c.fillStyle = color
        c.beginPath()
        c.arc(x, y, rad, 0, TAU)
        c.fill()
      }
      circle(k % 2 ? 69 : 232, 61, 31, sun)
      for (let j = 0; j < 2; j++) {
        c.fillStyle = j ? stone : mist
        c.beginPath()
        c.moveTo(0, 146)
        for (let i = 0; i <= 65; i++)
          c.lineTo(i * 5, 75 + j * 33 + 19 * sin(i * 0.198 + k + j) + 9 * cos(i * 0.391 - j * 2) + r() * 5)
        c.lineTo(w, h)
        c.lineTo(0, h)
        c.fill()
      }
      c.fillStyle = mist
      c.fillRect(0, 138, w, 62)
      for (let i = 0; i < 144; i++) {
        c.fillStyle = i % 3 ? stone : sun
        c.fillRect(r() * w, r() * 58 + 138, 3 + r() * 23, 0.91)
      }
      if (k === 0 || k === 7) {
        c.fillStyle = stone
        c.fillRect(77, 134, 161, 22)
        c.fillStyle = red
        c.beginPath()
        c.moveTo(53, 154)
        c.lineTo(261, 154)
        c.lineTo(219, 179)
        c.lineTo(81, 179)
        c.fill()
        c.fillStyle = sun
        c.fillRect(96, 112, 121, 29)
        c.fillStyle = deep
        for (let i = 0; i < 6; i++) c.fillRect(101 + i * 19, 116, 12, 18)
        c.fillRect(138, 95, 21, 19)
      } else if (k === 2 || k === 5) {
        for (let i = 0; i < 28; i++) {
          const x = 11 + i * 11,
            y = 42 + r() * 81
          c.fillStyle = i % 3 ? stone : deep
          c.fillRect(x, y, 13, 138 - y)
          c.fillStyle = sun
          for (let j = 0; j < 3; j++) c.fillRect(x + 3, y + 4 + j * 9, 3, 4)
        }
      } else {
        c.fillStyle = deep
        c.fillRect(0, 167, w, 36)
        c.fillRect(24, 40, 7, 159)
        c.fillRect(284, 40, 8, 159)
        for (let i = 0; i < 29; i++) circle(18 + r() * w, 12 + r() * 22, 10 + r() * 23, deep)
        for (let i = 0; i < (k % 3 === 0 ? 1 : 2); i++) {
          const x = 134 + i * 47,
            y = 105 - i * 11
          circle(x, y, 14, deep)
          c.fillStyle = i ? red : deep
          c.beginPath()
          c.ellipse(x, y + 34, 18, 28, 0, 0, TAU)
          c.fill()
          c.fillStyle = deep
          c.fillRect(x - 12, y + 44, 8, 33)
          c.fillRect(x + 4, y + 44, 8, 33)
        }
      }
      c.restore()
      c.fillStyle = stone
      c.font = 'bold 10px monospace'
      c.fillText('W.F.  ' + (1993 + k) + '  07.16', 194, 214)
      speckle(c, r, 24)
    }),
    0xffffff,
    0.47,
  )
}
