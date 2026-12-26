// 「我爱你」情感主线核心模块：
// 1. 每种心愿 × 造景的「我爱你」诗意译法库（供皮影实时显影、封信仪式、双联明信片共用）
// 2. 3D 晚风镇实景现场告白小剧场剧本（含呼吸停顿、镜头聚焦、3D 靠近/靠肩动作）
// 3. 第 0520 号「写给搭档/自己」持久化与 1600×1000 离线手账纪念明信片 PNG 渲染器
import { wishes, actions } from './story.js'
import { isPaintedDistrict, placeByKey } from './district.js'

const LOVE_0520_KEY = 'river.love0520.v1'

export const LOVE_TRANSLATIONS = [
  // 0 · 油纸伞（陈屿 × 林夏）
  {
    pair: '陈屿 × 林夏',
    recipient: '林夏',
    shortSeal: '往左一点',
    tagline: '把四年的擦肩，译成一句「往左一点」',
    effects: {
      rain: '把伞往你那边悄悄偏三寸',
      wind: '蹲下替你捡回画着我的那一页',
      lamp: '让墙上的两个影子先替我靠肩',
      photo: '这一次，从镜头后走到你身旁',
      flower: '把盛夏的花香夹进写着我们名字的页里',
    },
    fallback: '我希望你也能出现在我的未来里',
  },
  // 1 · 白山茶（阿棠 × 祝岚）
  {
    pair: '阿棠 × 祝岚',
    recipient: '祝岚女士',
    shortSeal: '留给你春',
    tagline: '把不标价的白山茶，译成「别在衣领上的春天」',
    effects: {
      rain: '撑伞穿过小巷，先替这枝花挡住雨',
      wind: '把没写价钱的心事吹进你的花篮',
      lamp: '点亮一盏暖灯，换你今晚早一小时收摊',
      photo: '换上最喜欢的衬衫，抱着花也抱着你',
      flower: '把你藏在书里的春天，亲手别在你衣领',
    },
    fallback: '这一次，换我把春天送到你手里',
  },
  // 2 · 月亮（周野 × 许知）
  {
    pair: '周野 × 许知',
    recipient: '许知',
    shortSeal: '慢走一程',
    tagline: '把渡口那盏暖黄灯，译成「今晚不赶末班船」',
    effects: {
      rain: '雨落下来时，允许自己慢慢走完这条街',
      wind: '把没写完的稿折成纸飞机，明天去兜风',
      lamp: '江面亮起一盏暖黄灯，今晚不赶末班船',
      photo: '对着镜头笑一次，原来自己也这么好看',
      flower: '在桌角摆一小瓶花，先好好爱自己',
    },
    fallback: '我也可以停下来，陪自己走一段路',
  },
  // 3 · 星光扭蛋（第 0520 号 · 给屏幕前的两位玩家）
  {
    pair: '红帽 × 蓝帽',
    recipient: '屏幕前的你们',
    shortSeal: '爱意留你',
    tagline: '你已经替很多人说过我爱你了，这一封留给你自己',
    effects: {},
    fallback: '辛苦啦，今天也有好好生活、好好爱身边的人',
  },
]

export const PRESET_0520_LINES = [
  '谢谢你刚刚帮我接住快凝住的蜡',
  '和你一起手忙脚乱，比什么都开心',
  '往左一点，今晚的晚风分你一半',
  '今天也很辛苦，先好好抱抱自己',
  '下次还要一起去晚风镇看彩虹',
  '有你在身边，赶不上末班船也没关系',
]

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

// Get the latest single translation line for the live workshop shadow screen.
export function liveLoveLine(wishId, effects = []) {
  const pack = LOVE_TRANSLATIONS[wishId] || LOVE_TRANSLATIONS[0]
  if (!effects.length) return pack.fallback
  const lastKey = effects[effects.length - 1]
  return pack.effects[lastKey] || pack.fallback
}

// Collect all crafted translation lines for a letter / wax-seal ritual / postcard.
export function craftedLoveLines(record) {
  const id = record?.id ?? 0
  const pack = LOVE_TRANSLATIONS[id] || LOVE_TRANSLATIONS[0]
  const lines = []
  for (const k of record?.effects || []) {
    if (pack.effects[k]) lines.push({ key: k, badge: actions[k]?.short || k, text: pack.effects[k] })
  }
  if (!lines.length) lines.push({ key: 'base', badge: '心意', text: pack.fallback })
  if (record?.duoSeal) lines.push({ key: 'duo', badge: '同心印', text: '两个人并肩压下同一枚火漆印' })
  if (record?.method === 'hand') lines.push({ key: 'hand', badge: '亲手送', text: '穿过晚风镇，把余温亲手交到对方掌心' })
  return lines
}

export function confessionScene(wishId) {
  const scene = CONFESSION_SCENES[wishId]
  if (!scene || !isPaintedDistrict() || wishId === 2) return scene
  const spot = wishId === 0 ? placeByKey.pier : placeByKey.florist
  // On the compact quay only the landing is wide enough for both actors.
  const z = spot.az + (wishId === 0 ? 2 : 0.65)
  return { ...scene, stage: { ...scene.stage, x: spot.x, z } }
}

// Live 3D Wind Town Confession Cutscenes — played directly inside the 3D 52m diorama
// with smooth dolly-in camera, hushed ferry clock, breathing beat, explicit 「我爱你」
// and real 3D character movement (stepping closer & leaning shoulder-to-shoulder)!
export const CONFESSION_SCENES = [
  // Pair 0 · 陈屿(0) × 林夏(1) at 渡口长桥
  {
    wish: 0,
    pair: 0,
    actors: [0, 1],
    title: '往左一点',
    location: '晚风镇 · 渡口长桥',
    shop: null,
    stage: { x: 0, z: -15.45, spread: 0.84, closeSpread: 0.59, camY: 0.97, camW: 7.4, camAngle: 12.5 },
    beats: [
      {
        who: '林夏',
        actor: 1,
        text: '你留着啊……去年渡船窗玻璃上，我靠在你肩上的那张底片。',
        pose: 'face',
        mood: 'warm',
        hold: 3.4,
      },
      {
        who: '陈屿',
        actor: 0,
        text: '底片一张都没丢。下周六九点四十二的高铁票，不是顺路——我是专门去见你的。',
        pose: 'face',
        mood: 'warm',
        hold: 3.8,
      },
      {
        who: '',
        actor: -1,
        text: '江风拂过长桥串灯，他把擦了四年的镜头布，慢慢塞回口袋。',
        pose: 'stepIn',
        sfx: 'breath',
        hold: 2.3,
      },
      {
        who: '陈屿',
        actor: 0,
        text: '林夏，我爱你。',
        emphasis: true,
        pose: 'confess',
        mood: 'love',
        sfx: 'confess',
        hold: 3.1,
      },
      {
        who: '林夏',
        actor: 1,
        text: '陈屿，我也爱你。往左一点——这次，我不装睡了。',
        emphasis: true,
        pose: 'lean',
        mood: 'love',
        sfx: 'duoWarm',
        hold: 3.9,
      },
    ],
  },
  // Pair 1 · 阿棠(2) × 祝岚(3) outside 花信铺
  {
    wish: 1,
    pair: 1,
    actors: [2, 3],
    title: '衣领上的春天',
    location: '晚风镇 · 花信铺暖灯下',
    shop: null,
    stage: { x: -9.4, z: -3.45, spread: 0.82, closeSpread: 0.59, camY: 0.97, camW: 7.5, camAngle: 13.5 },
    beats: [
      {
        who: '祝岚',
        actor: 3,
        text: '「祝岚女士收，花钱付过了」……这丫头，连山茶的价签都替我撕干净了。',
        pose: 'face',
        mood: 'warm',
        hold: 3.5,
      },
      {
        who: '阿棠',
        actor: 2,
        text: '妈妈知道每个客人喜欢什么花，轮到自己却总说随便。这回不准拿去卖啦。',
        pose: 'face',
        mood: 'warm',
        hold: 3.6,
      },
      {
        who: '',
        actor: -1,
        text: '暖灯落在花信铺门前，祝岚接过那枝白山茶，轻轻别在自己衣领上。',
        pose: 'stepIn',
        sfx: 'petals',
        hold: 2.3,
      },
      {
        who: '阿棠',
        actor: 2,
        text: '妈，我爱你。今晚早点收摊，换我把春天送到你手里吧。',
        emphasis: true,
        pose: 'confess',
        mood: 'love',
        sfx: 'confess',
        hold: 3.4,
      },
      {
        who: '祝岚',
        actor: 3,
        text: '傻丫头，我也爱你。走，回家喝妈妈温在锅里的桂花酒酿去。',
        emphasis: true,
        pose: 'lean',
        mood: 'love',
        sfx: 'duoWarm',
        hold: 3.8,
      },
    ],
  },
  // Pair 2 · 周野(4) × 许知(5) outside 晚风面馆 / 广场灯下
  {
    wish: 2,
    pair: 2,
    actors: [4, 5],
    title: '不赶末班船',
    location: '晚风镇 · 江岸广场',
    shop: null,
    stage: { x: 0, z: 0.8, spread: 0.87, closeSpread: 0.62, camY: 0.97, camW: 7.6, camAngle: 13.5 },
    beats: [
      {
        who: '许知',
        actor: 5,
        text: '渡口那盏暖黄灯，原来是替我留的呀……还有这瓶没冰过的橘子汽水。',
        pose: 'face',
        mood: 'warm',
        hold: 3.5,
      },
      {
        who: '周野',
        actor: 4,
        text: '码头台阶缺了个角，你上个月绊了三次。今晚别跑了，我陪你慢慢走。',
        pose: 'face',
        mood: 'warm',
        hold: 3.5,
      },
      {
        who: '',
        actor: -1,
        text: '末班轮渡拉响悠长的汽笛，江面波光亮得像有人悄悄点满了一河星星。',
        pose: 'stepIn',
        sfx: 'boat',
        hold: 2.3,
      },
      {
        who: '许知',
        actor: 5,
        text: '替专栏里的恋人写了上百个结局……今晚我想对自己，也对你说——我爱你。',
        emphasis: true,
        pose: 'confess',
        mood: 'love',
        sfx: 'confess',
        hold: 3.6,
      },
      {
        who: '周野',
        actor: 4,
        text: '我也爱你。以后每一晚，这盏灯和那碗加蛋热面，都替你留着。',
        emphasis: true,
        pose: 'lean',
        mood: 'love',
        sfx: 'duoWarm',
        hold: 3.8,
      },
    ],
  },
]

// Persistent custom "No. 0520" keepsake note for the two players!
export function loadLove0520() {
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = JSON.parse(localStorage.getItem(LOVE_0520_KEY))
    if (!raw || typeof raw !== 'object') return null
    return {
      to: String(raw.to || '屏幕前的你').slice(0, 14),
      from: String(raw.from || '红帽 & 蓝帽').slice(0, 14),
      line: String(raw.line || PRESET_0520_LINES[0]).slice(0, 42),
      stampedAt: String(raw.stampedAt || ''),
    }
  } catch {
    return null
  }
}

export function saveLove0520(data) {
  const clean = {
    to: String(data?.to || '屏幕前的你').replace(/[\r\n]+/g, ' ').trim().slice(0, 14) || '屏幕前的你',
    from: String(data?.from || '红帽 & 蓝帽').replace(/[\r\n]+/g, ' ').trim().slice(0, 14) || '红帽 & 蓝帽',
    line:
      String(data?.line || PRESET_0520_LINES[0]).replace(/[\r\n]+/g, ' ').trim().slice(0, 42) || PRESET_0520_LINES[0],
    stampedAt: new Date().toLocaleDateString('zh-CN'),
  }
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(LOVE_0520_KEY, JSON.stringify(clean))
  } catch {}
  return clean
}

// Helper to draw wrapped Chinese/Latin text cleanly onto an offscreen Canvas.
function drawWrapped(ctx, text, x, y, maxW, lineH, maxLines = 4) {
  const chars = [...String(text || '')]
  let line = '',
    cy = y,
    count = 0
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    if (ch === '\n') {
      ctx.fillText(line, x, cy)
      line = ''
      cy += lineH
      if (++count >= maxLines) return cy
      continue
    }
    const test = line + ch
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy)
      line = ch
      cy += lineH
      if (++count >= maxLines) return cy
    } else {
      line = test
    }
  }
  if (line && count < maxLines) {
    ctx.fillText(line, x, cy)
    cy += lineH
  }
  return cy
}

function loadImg(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null)
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

export const POSTCARD_THEMES = [
  {
    key: 'cotton',
    name: '奶油棉纸',
    desc: '经典暖调手账风',
    swatch: '#f6e7c8',
    bg: ['#fffdf7', '#f9eed8', '#efe0be'],
    frame: 'rgba(182, 138, 86, 0.44)',
    innerFrame: 'rgba(198, 92, 74, 0.3)',
    stripeA: '#c95343',
    stripeB: '#5c9186',
    ink: '#3a251c',
    muted: '#7d5d46',
    accent: '#b93629',
    accentSoft: 'rgba(194, 72, 56, 0.12)',
    pillBg: '#f5e1be',
    pillInk: '#8d3b26',
    rule: 'rgba(136, 114, 88, 0.24)',
    ticketBg: '#fffbf1',
    ticketStroke: '#cf6856',
    photoMat: '#fffdf8',
    photoStroke: '#dfd0b4',
    cornerTab: '#4f3a2e',
    tapeA: 'rgba(136, 186, 162, 0.62)',
    tapeB: 'rgba(236, 168, 146, 0.58)',
    postmark: 'rgba(116, 76, 56, 0.52)',
    watermark: 'rgba(176, 132, 86, 0.085)',
    quoteBg: 'rgba(255, 248, 232, 0.72)',
    dark: false,
  },
  {
    key: 'twilight',
    name: '暮色江蓝',
    desc: '晚风镇烫金夜色',
    swatch: '#1c3a57',
    bg: ['#12253a', '#1a3652', '#102033'],
    frame: 'rgba(235, 198, 126, 0.54)',
    innerFrame: 'rgba(235, 198, 126, 0.26)',
    stripeA: '#e4b96e',
    stripeB: '#5e96b2',
    ink: '#fff6e2',
    muted: '#c6d2df',
    accent: '#f5cb7e',
    accentSoft: 'rgba(245, 203, 126, 0.14)',
    pillBg: 'rgba(245, 203, 126, 0.18)',
    pillInk: '#ffe2a6',
    rule: 'rgba(220, 202, 164, 0.22)',
    ticketBg: 'rgba(255, 248, 232, 0.08)',
    ticketStroke: 'rgba(242, 202, 128, 0.66)',
    photoMat: '#fffaf0',
    photoStroke: '#e2cba2',
    cornerTab: '#c79852',
    tapeA: 'rgba(234, 196, 122, 0.56)',
    tapeB: 'rgba(138, 184, 212, 0.52)',
    postmark: 'rgba(244, 212, 152, 0.56)',
    watermark: 'rgba(244, 212, 152, 0.07)',
    quoteBg: 'rgba(255, 248, 232, 0.07)',
    dark: true,
  },
  {
    key: 'camellia',
    name: '山茶手账',
    desc: '温柔花笺粉调',
    swatch: '#f6d8d2',
    bg: ['#fffbfa', '#fceee9', '#f5ddd6'],
    frame: 'rgba(196, 118, 110, 0.44)',
    innerFrame: 'rgba(116, 156, 126, 0.34)',
    stripeA: '#d46b66',
    stripeB: '#73a685',
    ink: '#422826',
    muted: '#87605c',
    accent: '#bf3e42',
    accentSoft: 'rgba(198, 76, 82, 0.11)',
    pillBg: '#f9ded9',
    pillInk: '#9c363b',
    rule: 'rgba(176, 124, 118, 0.24)',
    ticketBg: '#fffdfb',
    ticketStroke: '#d67876',
    photoMat: '#fffdf9',
    photoStroke: '#e8d0ca',
    cornerTab: '#7a4d4c',
    tapeA: 'rgba(144, 188, 156, 0.56)',
    tapeB: 'rgba(236, 156, 156, 0.54)',
    postmark: 'rgba(146, 78, 78, 0.48)',
    watermark: 'rgba(194, 108, 108, 0.085)',
    quoteBg: 'rgba(255, 252, 250, 0.78)',
    dark: false,
  },
]

function seededRand(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

// Draw delicate Chinese window-lattice corner ornament (`回字角纹`)
function drawCornerLattice(ctx, x, y, dx, dy, color) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(x, y + dy * 28)
  ctx.lineTo(x, y)
  ctx.lineTo(x + dx * 28, y)
  ctx.moveTo(x + dx * 10, y + dy * 20)
  ctx.lineTo(x + dx * 10, y + dy * 10)
  ctx.lineTo(x + dx * 20, y + dy * 10)
  ctx.stroke()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x + dx * 19, y + dy * 19, 2.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// Subtle botanical camellia branch & river waves watermark on the stationery
function drawWatermark(ctx, x, y, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  // Sweeping camellia stem
  ctx.beginPath()
  ctx.moveTo(-190, 150)
  ctx.quadraticCurveTo(-40, 60, 155, -110)
  ctx.stroke()
  // Leaves
  for (const [lx, ly, rot, rx, ry] of [
    [-95, 76, -0.55, 42, 16],
    [15, 22, 0.42, 46, 17],
    [95, -52, -0.45, 38, 15],
  ]) {
    ctx.save()
    ctx.translate(lx, ly)
    ctx.rotate(rot)
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  // Open 5-petal camellia silhouette
  ctx.save()
  ctx.translate(152, -112)
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5
    ctx.beginPath()
    ctx.ellipse(Math.cos(a) * 26, Math.sin(a) * 26, 22, 18, a, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
  // Gentle river wave ripples beneath
  for (let row = 0; row < 3; row++) {
    ctx.beginPath()
    for (let i = 0; i <= 14; i++) {
      const wx = -210 + i * 32
      const wy = 165 + row * 24 + Math.sin(i * 1.15 + row) * 6
      if (i === 0) ctx.moveTo(wx, wy)
      else ctx.lineTo(wx, wy)
    }
    ctx.stroke()
  }
  ctx.restore()
}

// Draw a perforated vintage illustrated postage stamp + overlapping wavy postmark!
function drawPostageStamp(ctx, x, y, w, h, id, theme) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(0.025)

  // Soft lift shadow
  ctx.fillStyle = theme.dark ? 'rgba(4, 10, 18, 0.44)' : 'rgba(66, 44, 28, 0.16)'
  ctx.fillRect(-w / 2 + 5, -h / 2 + 7, w, h)

  // Perforated stamp paper base (using clipped punch notches around all 4 edges)
  ctx.save()
  ctx.beginPath()
  ctx.rect(-w / 2, -h / 2, w, h)
  const step = 16,
    r = 4.6
  for (let px = -w / 2 + step; px < w / 2; px += step) {
    ctx.moveTo(px + r, -h / 2)
    ctx.arc(px, -h / 2, r, 0, Math.PI * 2, true)
    ctx.moveTo(px + r, h / 2)
    ctx.arc(px, h / 2, r, 0, Math.PI * 2, true)
  }
  for (let py = -h / 2 + step; py < h / 2; py += step) {
    ctx.moveTo(-w / 2 + r, py)
    ctx.arc(-w / 2, py, r, 0, Math.PI * 2, true)
    ctx.moveTo(w / 2 + r, py)
    ctx.arc(w / 2, py, r, 0, Math.PI * 2, true)
  }
  ctx.fillStyle = '#fffdf7'
  ctx.fill('evenodd')
  ctx.restore()

  // Inner illustrated art panel tailored to each wish!
  const ix = -w / 2 + 14,
    iy = -h / 2 + 14,
    iw = w - 28,
    ih = h - 42
  const g = ctx.createLinearGradient(ix, iy, ix, iy + ih)
  if (id === 0) {
    g.addColorStop(0, '#426b8c')
    g.addColorStop(0.65, '#7aa4bf')
    g.addColorStop(1, '#f3d4a2')
  } else if (id === 1) {
    g.addColorStop(0, '#5a8b74')
    g.addColorStop(0.7, '#8db99d')
    g.addColorStop(1, '#f4ebd4')
  } else if (id === 2) {
    g.addColorStop(0, '#18304d')
    g.addColorStop(0.65, '#355c7d')
    g.addColorStop(1, '#f0be73')
  } else {
    g.addColorStop(0, '#cf5d4f')
    g.addColorStop(0.55, '#e89b7c')
    g.addColorStop(1, '#fae3b8')
  }
  ctx.fillStyle = g
  ctx.fillRect(ix, iy, iw, ih)

  // Miniature motif inside stamp
  ctx.save()
  ctx.beginPath()
  ctx.rect(ix, iy, iw, ih)
  ctx.clip()
  if (id === 0) {
    // Oil-paper umbrella + soft rain lines
    ctx.strokeStyle = 'rgba(255,250,238,0.45)'
    ctx.lineWidth = 1.5
    for (let i = 0; i < 9; i++) {
      ctx.beginPath()
      ctx.moveTo(ix + 14 + i * 16, iy + 8)
      ctx.lineTo(ix + 6 + i * 16, iy + 40)
      ctx.stroke()
    }
    ctx.fillStyle = '#df5b4b'
    ctx.beginPath()
    ctx.arc(0, iy + 84, 48, Math.PI, 0)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#fff2ce'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(0, iy + 36)
    ctx.lineTo(0, iy + 122)
    ctx.stroke()
  } else if (id === 1) {
    // Blooming white camellia
    ctx.strokeStyle = '#3c6e52'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(0, iy + 132)
    ctx.quadraticCurveTo(-8, iy + 96, 0, iy + 68)
    ctx.stroke()
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI * 2) / 6
      ctx.fillStyle = '#fffdf6'
      ctx.beginPath()
      ctx.ellipse(Math.cos(a) * 20, iy + 62 + Math.sin(a) * 18, 16, 13, a, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#f3bc4d'
    ctx.beginPath()
    ctx.arc(0, iy + 62, 11, 0, Math.PI * 2)
    ctx.fill()
  } else if (id === 2) {
    // Crescent moon + golden pier lantern reflection
    ctx.fillStyle = '#ffe99f'
    ctx.beginPath()
    ctx.arc(16, iy + 46, 26, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#244263'
    ctx.beginPath()
    ctx.arc(28, iy + 40, 22, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffcb6b'
    ctx.beginPath()
    ctx.ellipse(-20, iy + 96, 12, 15, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(255, 222, 138, 0.5)'
    ctx.fillRect(-38, iy + 120, 76, 4)
  } else {
    // 0520: Twin stitched red & blue felt hats + crisp vermilion heart badge!
    ctx.fillStyle = '#fff6e4'
    ctx.beginPath()
    ctx.arc(0, iy + 36, 17, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#cf3f32'
    ctx.font = '900 22px "Songti SC",serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('♥', 0, iy + 38)
    // Red Hat & Blue Hat miniature domes with white embroidery stitches
    for (const [hx, col] of [
      [-28, '#cf3f32'],
      [28, '#3f769d'],
    ]) {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(hx, iy + 98, 25, Math.PI, 0)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.78)'
      ctx.lineWidth = 1.6
      ctx.setLineDash([4, 3])
      ctx.beginPath()
      ctx.arc(hx, iy + 98, 19, Math.PI * 1.12, Math.PI * 1.88)
      ctx.stroke()
      ctx.setLineDash([])
    }
    ctx.textBaseline = 'alphabetic'
  }
  ctx.restore()

  ctx.strokeStyle = 'rgba(255,250,236,0.72)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(ix + 3, iy + 3, iw - 6, ih - 6)

  // Stamp footer text
  ctx.fillStyle = '#5c4132'
  ctx.font = '700 13px "PingFang SC",sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('晚风镇邮票', ix, h / 2 - 11)
  ctx.fillStyle = '#b93c2f'
  ctx.font = '800 15px "Songti SC",serif'
  ctx.textAlign = 'right'
  ctx.fillText('¥0.52', ix + iw, h / 2 - 11)
  ctx.restore()

  // Overlapping Circular Wavy Postmark Cancellation Stamp!
  ctx.save()
  ctx.translate(x - w * 0.58, y + 14)
  ctx.rotate(-0.14)
  ctx.strokeStyle = theme.postmark
  ctx.fillStyle = theme.postmark
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.arc(0, 0, 50, 0, Math.PI * 2)
  ctx.stroke()
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.arc(0, 0, 38, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-36, -12)
  ctx.lineTo(36, -12)
  ctx.moveTo(-36, 12)
  ctx.lineTo(36, 12)
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '700 12px "PingFang SC",sans-serif'
  ctx.fillText('晚风镇江岸', 0, -24)
  ctx.font = '800 13px "Songti SC",serif'
  ctx.fillText('2000·07', 0, 0)
  ctx.font = '700 11px "PingFang SC",sans-serif'
  ctx.fillText('渡口特邮', 0, 24)
  // 4 flowing wavy cancellation lines crossing onto the stamp
  ctx.lineWidth = 1.6
  for (let row = -1.5; row <= 1.5; row += 1) {
    ctx.beginPath()
    for (let i = 0; i <= 16; i++) {
      const wx = 52 + i * 7.5
      const wy = row * 12 + Math.sin(i * 0.95) * 4
      if (i === 0) ctx.moveTo(wx, wy)
      else ctx.lineTo(wx, wy)
    }
    ctx.stroke()
  }
  ctx.restore()
}

// Draw 3D-sculpted molten crimson wax seal with peeking gold silk ribbons & laurel dots!
function drawWaxSeal(ctx, cx, cy, sealText, subText) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(-0.1)

  // Peeking champagne-gold silk ribbon tails tucked under the wax seal!
  for (const [ang, len, w] of [
    [2.32, 118, 28],
    [1.82, 108, 26],
  ]) {
    ctx.save()
    ctx.rotate(ang)
    const rg = ctx.createLinearGradient(0, -w / 2, len, w / 2)
    rg.addColorStop(0, '#c8964e')
    rg.addColorStop(0.5, '#f2d38c')
    rg.addColorStop(1, '#d3a259')
    ctx.fillStyle = rg
    ctx.beginPath()
    ctx.moveTo(0, -w / 2)
    ctx.lineTo(len, -w / 2)
    ctx.lineTo(len - 16, 0)
    ctx.lineTo(len, w / 2)
    ctx.lineTo(0, w / 2)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 244, 210, 0.55)'
    ctx.lineWidth = 1.4
    ctx.stroke()
    ctx.restore()
  }

  // Deep realistic contact shadow
  ctx.fillStyle = 'rgba(34, 12, 10, 0.3)'
  ctx.beginPath()
  ctx.arc(6, 10, 86, 0, Math.PI * 2)
  ctx.fill()

  // Organic molten wax puddle silhouette
  ctx.beginPath()
  for (let i = 0; i <= 48; i++) {
    const a = (i * Math.PI * 2) / 48
    const rad = 82 + Math.sin(a * 5) * 4.5 + Math.cos(a * 9 + 1.2) * 3.2
    const px = Math.cos(a) * rad,
      py = Math.sin(a) * rad
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  const outerGrad = ctx.createRadialGradient(-24, -26, 10, 0, 0, 90)
  outerGrad.addColorStop(0, '#eb6c5a')
  outerGrad.addColorStop(0.42, '#c83a2d')
  outerGrad.addColorStop(0.82, '#982219')
  outerGrad.addColorStop(1, '#6f1610')
  ctx.fillStyle = outerGrad
  ctx.fill()

  // Specular rim sheen on top-left of the raised molten lip
  ctx.strokeStyle = 'rgba(255, 206, 186, 0.42)'
  ctx.lineWidth = 3.5
  ctx.beginPath()
  ctx.arc(-2, -2, 74, Math.PI * 0.95, Math.PI * 1.68)
  ctx.stroke()

  // Recessed stamped inner medallion
  const innerGrad = ctx.createRadialGradient(14, 16, 8, 0, 0, 62)
  innerGrad.addColorStop(0, '#b52e23')
  innerGrad.addColorStop(0.75, '#962219')
  innerGrad.addColorStop(1, '#6d150f')
  ctx.fillStyle = innerGrad
  ctx.beginPath()
  ctx.arc(0, 0, 62, 0, Math.PI * 2)
  ctx.fill()

  // Embossed gold-dusted ring + tiny pearl dots wreath
  ctx.strokeStyle = 'rgba(255, 224, 168, 0.82)'
  ctx.lineWidth = 2.6
  ctx.beginPath()
  ctx.arc(0, 0, 56, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = 'rgba(255, 228, 176, 0.8)'
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI * 2) / 20
    ctx.beginPath()
    ctx.arc(Math.cos(a) * 48, Math.sin(a) * 48, 1.9, 0, Math.PI * 2)
    ctx.fill()
  }

  // Crisp gold-embossed 「我爱你」 lettering
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(72, 12, 8, 0.5)'
  ctx.font = '900 30px "Songti SC","STSong",serif'
  ctx.fillText(sealText.slice(0, 3), 1.5, subText ? -9.5 : 1.5)
  ctx.fillStyle = '#fff2d2'
  ctx.fillText(sealText.slice(0, 3), 0, subText ? -11 : 0)
  if (subText) {
    ctx.font = '700 15px "PingFang SC",sans-serif'
    ctx.fillStyle = '#ffe098'
    ctx.fillText(subText, 0, 21)
  }
  ctx.restore()
}

// Cute tiny Riceball cat paw chop stamp (`饭团验讫`)
function drawCatPawStamp(ctx, x, y, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(-0.18)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(0, 6, 11, 8.5, 0, 0, Math.PI * 2)
  ctx.fill()
  for (const [tx, ty] of [
    [-11, -5],
    [-4, -10],
    [4, -10],
    [11, -5],
  ]) {
    ctx.beginPath()
    ctx.ellipse(tx, ty, 3.6, 4.6, tx * 0.04, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

// Render an ultra-refined 1800×1125 collector-edition "「我爱你」爱意翻译明信片" PNG completely offline!
export async function renderLovePostcard({
  id = 0,
  no = 520,
  title = '',
  to = '',
  from = '',
  translations = [],
  replyText = '',
  ps = '',
  photoSrc = '',
  sealText = '我爱你',
  duoSeal = false,
  rescued = false,
  stars = 3,
  theme = 'cotton',
} = {}) {
  const th = POSTCARD_THEMES.find((t) => t.key === theme) || POSTCARD_THEMES[0]
  const pack = LOVE_TRANSLATIONS[id] || LOVE_TRANSLATIONS[3]
  const W = 1800,
    H = 1125
  const cvs = document.createElement('canvas')
  cvs.width = W
  cvs.height = H
  const ctx = cvs.getContext('2d')
  const rnd = seededRand(520 + id * 97 + no * 13)

  // 1. Handmade Cotton / Twilight / Camellia Stationery Background
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, th.bg[0])
  bg.addColorStop(0.55, th.bg[1])
  bg.addColorStop(1, th.bg[2])
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Warm sunlit corner bloom or twilight moonlit halo
  const bloom = ctx.createRadialGradient(340, 220, 40, 340, 220, 860)
  bloom.addColorStop(0, th.dark ? 'rgba(244, 206, 134, 0.12)' : 'rgba(255, 250, 232, 0.55)')
  bloom.addColorStop(1, 'rgba(255, 250, 232, 0)')
  ctx.fillStyle = bloom
  ctx.fillRect(0, 0, W, H)

  // Tactile cotton-fiber speckles & twilight star flecks
  for (let i = 0; i < 620; i++) {
    const px = rnd() * W,
      py = rnd() * H
    ctx.fillStyle = th.dark
      ? i % 9 === 0
        ? 'rgba(255, 238, 188, 0.34)'
        : 'rgba(255, 255, 255, 0.04)'
      : i % 2
        ? 'rgba(164, 126, 86, 0.065)'
        : 'rgba(255, 255, 255, 0.24)'
    ctx.fillRect(px, py, 1.5 + rnd() * 2.5, 1.2 + rnd() * 1.8)
  }

  // Vintage airmail/ferry-mail diagonal ribbon border along top & bottom edges
  ctx.save()
  ctx.beginPath()
  ctx.rect(24, 20, W - 48, 8)
  ctx.rect(24, H - 28, W - 48, 8)
  ctx.clip()
  for (let sx = -40; sx < W + 40; sx += 38) {
    ctx.fillStyle = (Math.floor(sx / 38) & 1) === 0 ? th.stripeA : th.stripeB
    ctx.globalAlpha = th.dark ? 0.52 : 0.42
    ctx.beginPath()
    ctx.moveTo(sx, 16)
    ctx.lineTo(sx + 20, 16)
    ctx.lineTo(sx + 8, H)
    ctx.lineTo(sx - 12, H)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()

  // Fine double-hairline stationery border + 4 classical lattice corners
  ctx.strokeStyle = th.frame
  ctx.lineWidth = 2.6
  ctx.strokeRect(38, 40, W - 76, H - 80)
  ctx.strokeStyle = th.innerFrame
  ctx.lineWidth = 1.4
  ctx.strokeRect(50, 52, W - 100, H - 104)
  drawCornerLattice(ctx, 64, 66, 1, 1, th.frame)
  drawCornerLattice(ctx, W - 64, 66, -1, 1, th.frame)
  drawCornerLattice(ctx, 64, H - 66, 1, -1, th.frame)
  drawCornerLattice(ctx, W - 64, H - 66, -1, -1, th.frame)

  // Center spine divider with tiny brass diamond medallion
  const midX = 918
  ctx.save()
  ctx.strokeStyle = th.frame
  ctx.lineWidth = 1.6
  ctx.setLineDash([7, 7])
  ctx.beginPath()
  ctx.moveTo(midX, 92)
  ctx.lineTo(midX, H / 2 - 22)
  ctx.moveTo(midX, H / 2 + 22)
  ctx.lineTo(midX, H - 92)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = th.accent
  ctx.font = '700 18px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('✦', midX, H / 2)
  ctx.restore()

  // Subtle botanical pressed-camellia watermark behind the right panel
  drawWatermark(ctx, 1390, 620, th.watermark)

  // =========================================================================
  // 2. LEFT PANEL: Mounted Vintage Album Photo + Embossed 「我爱你。」 Ticket
  // =========================================================================
  const photo = await loadImg(photoSrc)
  ctx.save()
  ctx.translate(486, 370)
  ctx.rotate(-0.015)

  // Layered realistic contact & soft shadows
  ctx.fillStyle = th.dark ? 'rgba(4, 9, 16, 0.45)' : 'rgba(68, 46, 28, 0.14)'
  ctx.fillRect(-374, -248, 764, 520)
  ctx.fillStyle = th.dark ? 'rgba(4, 9, 16, 0.25)' : 'rgba(68, 46, 28, 0.08)'
  ctx.fillRect(-368, -242, 764, 520)

  // Thick cream deckle photo mat
  ctx.fillStyle = th.photoMat
  ctx.fillRect(-382, -258, 764, 518)
  ctx.strokeStyle = th.photoStroke
  ctx.lineWidth = 2
  ctx.strokeRect(-382, -258, 764, 518)

  const pw = 716,
    ph = 404,
    px0 = -pw / 2,
    py0 = -234
  if (photo) {
    const scale = Math.max(pw / photo.naturalWidth, ph / photo.naturalHeight)
    const sw = pw / scale,
      sh = ph / scale
    const sx = (photo.naturalWidth - sw) * 0.5
    const sy = (photo.naturalHeight - sh) * 0.5
    ctx.drawImage(photo, sx, sy, sw, sh, px0, py0, pw, ph)
  } else {
    const g = ctx.createLinearGradient(px0, py0, px0, py0 + ph)
    g.addColorStop(0, '#1e3e62')
    g.addColorStop(0.6, '#588bb2')
    g.addColorStop(1, '#f3c67c')
    ctx.fillStyle = g
    ctx.fillRect(px0, py0, pw, ph)
  }

  // Gentle warm film edge vignette inside photo
  const vig = ctx.createRadialGradient(0, py0 + ph / 2, ph * 0.35, 0, py0 + ph / 2, pw * 0.62)
  vig.addColorStop(0, 'rgba(0,0,0,0)')
  vig.addColorStop(1, 'rgba(34, 22, 14, 0.18)')
  ctx.fillStyle = vig
  ctx.fillRect(px0, py0, pw, ph)
  ctx.strokeStyle = 'rgba(92, 68, 46, 0.25)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(px0, py0, pw, ph)

  // 4 vintage triangular photo-corner mounting tabs (`老相册包角`)!
  const tab = 28
  ctx.fillStyle = th.cornerTab
  for (const [cx, cy, dx, dy] of [
    [px0 - 4, py0 - 4, 1, 1],
    [px0 + pw + 4, py0 - 4, -1, 1],
    [px0 - 4, py0 + ph + 4, 1, -1],
    [px0 + pw + 4, py0 + ph + 4, -1, -1],
  ]) {
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + dx * tab, cy)
    ctx.lineTo(cx, cy + dy * tab)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.45)'
    ctx.lineWidth = 1
    ctx.stroke()
  }

  // 2 translucent striped hand-torn washi tape strips holding the top corners!
  for (const [tx, ty, rot, col] of [
    [-295, -252, -0.36, th.tapeA],
    [295, -252, 0.34, th.tapeB],
  ]) {
    ctx.save()
    ctx.translate(tx, ty)
    ctx.rotate(rot)
    ctx.fillStyle = col
    ctx.fillRect(-56, -15, 112, 30)
    ctx.strokeStyle = 'rgba(255,255,255,0.34)'
    ctx.lineWidth = 1.5
    for (let s = -46; s <= 46; s += 14) {
      ctx.beginPath()
      ctx.moveTo(s, -15)
      ctx.lineTo(s + 8, 15)
      ctx.stroke()
    }
    ctx.restore()
  }

  // Polaroid lower caption bar
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#624635'
  ctx.font = '600 22px "Songti SC","PingFang SC",serif'
  ctx.textAlign = 'left'
  ctx.fillText('晚风镇 · 命中注定有限公司', px0 + 4, 224)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#c14c3c'
  ctx.font = '700 22px "Songti SC","PingFang SC",serif'
  ctx.fillText('No. ' + String(no).padStart(4, '0') + '  ·  ' + '★'.repeat(Math.max(1, Math.min(3, stars))), px0 + pw - 4, 224)
  ctx.restore()

  // Left-Bottom Embossed Notched Ticket Plaque: 「原文 · 我爱你。」
  const tx = 104,
    ty = 682,
    tw = 764,
    thH = 342,
    notchR = 18
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(tx + 18, ty)
  ctx.lineTo(tx + tw - 18, ty)
  ctx.quadraticCurveTo(tx + tw, ty, tx + tw, ty + 18)
  ctx.lineTo(tx + tw, ty + thH / 2 - notchR)
  ctx.arc(tx + tw, ty + thH / 2, notchR, -Math.PI / 2, Math.PI / 2, true)
  ctx.lineTo(tx + tw, ty + thH - 18)
  ctx.quadraticCurveTo(tx + tw, ty + thH, tx + tw - 18, ty + thH)
  ctx.lineTo(tx + 18, ty + thH)
  ctx.quadraticCurveTo(tx, ty + thH, tx, ty + thH - 18)
  ctx.lineTo(tx, ty + thH / 2 + notchR)
  ctx.arc(tx, ty + thH / 2, notchR, Math.PI / 2, -Math.PI / 2, true)
  ctx.lineTo(tx, ty + 18)
  ctx.quadraticCurveTo(tx, ty, tx + 18, ty)
  ctx.closePath()
  ctx.fillStyle = th.ticketBg
  ctx.fill()
  ctx.strokeStyle = th.ticketStroke
  ctx.lineWidth = 2.4
  ctx.stroke()

  // Inner fine hairline inside specimen ticket
  ctx.strokeStyle = th.innerFrame
  ctx.lineWidth = 1.2
  ctx.strokeRect(tx + 18, ty + 14, tw - 36, thH - 28)

  // Ticket header + miniature vermilion chop seal `译毕`
  ctx.fillStyle = th.accent
  ctx.font = '700 22px "PingFang SC","Hiragino Sans GB",sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('✦  爱意翻译事务所  ·  原文存档', tx + 40, ty + 58)

  ctx.save()
  ctx.translate(tx + tw - 76, ty + 62)
  ctx.rotate(0.08)
  ctx.strokeStyle = th.accent
  ctx.lineWidth = 2.2
  ctx.strokeRect(-26, -26, 52, 52)
  ctx.fillStyle = th.accent
  ctx.font = '800 19px "Songti SC",serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('译', 0, -10)
  ctx.fillText('毕', 0, 11)
  ctx.restore()

  // Majestic serif centerpiece 「我爱你。」 with warm brushed flourish
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.fillStyle = th.accent
  ctx.font = '900 84px "Songti SC","STSong","PingFang SC",serif'
  ctx.fillText('「我爱你。」', tx + 24, ty + 178)

  // Hand-brushed crimson/gold ink underline
  ctx.save()
  ctx.strokeStyle = th.accent
  ctx.globalAlpha = 0.42
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(tx + 54, ty + 198)
  ctx.quadraticCurveTo(tx + 240, ty + 190, tx + 448, ty + 200)
  ctx.stroke()
  ctx.restore()

  // Tagline & subtle pair signature
  ctx.fillStyle = th.muted
  ctx.font = '600 25px "Songti SC","PingFang SC",serif'
  drawWrapped(ctx, pack.tagline, tx + 44, ty + 252, tw - 96, 36, 2)
  ctx.fillStyle = th.accent
  ctx.globalAlpha = 0.78
  ctx.font = '700 20px "PingFang SC",sans-serif'
  ctx.fillText('—  ' + pack.pair, tx + 44, ty + 308)
  ctx.restore()

  // =========================================================================
  // 3. RIGHT PANEL: Postal Code Boxes, Illustrated Stamp, Translations & Seal
  // =========================================================================
  const rx = 968,
    rw = 736

  // 6 Classic Vintage Postal Code Boxes (`4 3 0 5 2 0` / `0 5 2 0 0 0`)
  const zip = id === 3 ? '052000' : '430520'
  for (let i = 0; i < 6; i++) {
    const bx = rx + i * 44,
      by = 86
    ctx.strokeStyle = th.accent
    ctx.globalAlpha = 0.65
    ctx.lineWidth = 1.8
    ctx.strokeRect(bx, by, 34, 42)
    ctx.globalAlpha = 1
    ctx.fillStyle = th.accent
    ctx.font = '800 24px "Songti SC",serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(zip[i], bx + 17, by + 22)
  }
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.fillStyle = th.muted
  ctx.font = '700 16px "PingFang SC",sans-serif'
  ctx.fillText('POST CARD  ·  晚风镇江岸特别邮递', rx, 156)

  // Perforated Illustrated Postage Stamp + Wavy Postmark (top-right, cleanly above title!)
  drawPostageStamp(ctx, 1622, 162, 158, 186, id, th)

  // Handwritten Address Block (`TO` / `FROM` neatly left of stamp, full-width Title cleanly below!)
  ctx.fillStyle = th.muted
  ctx.font = '700 20px "PingFang SC",sans-serif'
  ctx.fillText('TO   ' + (to || pack.recipient) + '　·　FROM   ' + (from || '愿望阁值班员'), rx, 206, 488)
  ctx.fillStyle = th.ink
  ctx.font = '900 40px "Songti SC","STSong","PingFang SC",serif'
  ctx.fillText(title || wishes[id]?.title || '第 0520 号爱意译信', rx, 294, rw)

  // Ornate horizontal hairline divider
  ctx.strokeStyle = th.frame
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.moveTo(rx, 318)
  ctx.lineTo(rx + rw, 318)
  ctx.stroke()

  // Section 1: 「我们是这样把『我爱你』译出来的」
  ctx.fillStyle = th.accent
  ctx.font = '700 23px "PingFang SC","Hiragino Sans GB",sans-serif'
  ctx.fillText('✦  我们是这样把「我爱你」译出来的', rx, 362)

  let y = 394
  const items = translations.length ? translations.slice(0, 4) : [{ badge: '译文', text: pack.fallback }]
  if (items.length === 1) {
    // Featured Calligraphic Spotlight Quote Card (so 0520 / single-translation postcards look lush & balanced!)
    ctx.save()
    ctx.fillStyle = th.quoteBg
    ctx.strokeStyle = th.frame
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.roundRect(rx, y, rw, 152, 16)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = th.accent
    ctx.globalAlpha = 0.2
    ctx.font = '900 80px "Songti SC",serif'
    ctx.fillText('“', rx + 18, y + 84)
    ctx.globalAlpha = 1
    ctx.fillStyle = th.pillBg
    ctx.beginPath()
    ctx.roundRect(rx + 84, y + 24, 96, 32, 16)
    ctx.fill()
    ctx.fillStyle = th.pillInk
    ctx.font = '700 18px "PingFang SC",sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(items[0].badge || '0520', rx + 132, y + 46)
    ctx.textAlign = 'left'
    ctx.fillStyle = th.ink
    ctx.font = '700 34px "Kaiti SC","STKaiti","Songti SC",serif'
    drawWrapped(ctx, items[0].text, rx + 84, y + 104, rw - 116, 46, 2)
    ctx.restore()
    y += 192
  } else {
    y += 14
    for (const item of items) {
      ctx.fillStyle = th.pillBg
      ctx.beginPath()
      ctx.roundRect(rx, y - 27, 98, 36, 18)
      ctx.fill()
      ctx.fillStyle = th.pillInk
      ctx.font = '700 19px "PingFang SC",sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(item.badge || '心意', rx + 49, y - 3)
      ctx.textAlign = 'left'
      ctx.fillStyle = th.ink
      ctx.font = '600 28px "Kaiti SC","STKaiti","Songti SC",serif'
      y = drawWrapped(ctx, item.text, rx + 116, y, rw - 122, 40, 2) + 16
    }
    y += 18
  }

  // Section 2: Ruled Correspondence Paper Lines (smoothly fills right body — ZERO empty hole!)
  const bodyTop = Math.max(y, 594)
  const lineStep = 50
  const lineCount = 5
  for (let i = 0; i < lineCount; i++) {
    const ly = bodyTop + i * lineStep + 14
    ctx.strokeStyle = th.rule
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(rx, ly)
    ctx.lineTo(rx + (i >= 3 ? rw - 210 : rw), ly)
    ctx.stroke()
  }
  ctx.fillStyle = th.dark ? '#f4e6ca' : '#4f382b'
  ctx.font = '500 26px "Songti SC","PingFang SC",serif'
  const afterReply = drawWrapped(ctx, replyText || pack.fallback, rx + 4, bodyTop, rw - 12, lineStep, 3)

  // Postscript line (or poetic night sign-off!)
  const psText = ps || (id === 3 ? '附：今晚的晚风与渡船，替你们记住这一刻。' : '附：此信经由晚风镇愿望阁双人火漆封缄。')
  ctx.fillStyle = th.muted
  ctx.font = '600 21px "Kaiti SC","Songti SC",serif'
  drawWrapped(ctx, psText, rx + 4, Math.max(afterReply + 14, bodyTop + 3 * lineStep), rw - 220, 34, 2)

  // Bottom-Left: Authentic Ferry Postmark Footer + Riceball Cat Paw Chop (`🐾`)!
  if (rescued || id === 3) {
    drawCatPawStamp(ctx, rx + 26, 974, th.dark ? 'rgba(245, 203, 126, 0.72)' : 'rgba(218, 122, 62, 0.72)')
    ctx.fillStyle = th.muted
    ctx.font = '700 18px "PingFang SC",sans-serif'
    ctx.fillText('饭团验讫  ·  2000 年 7 月  ·  晚风镇江岸邮戳', rx + 54, 980)
  } else {
    ctx.fillStyle = th.muted
    ctx.font = '700 18px "PingFang SC",sans-serif'
    ctx.fillText('命中注定有限公司  ·  2000 年 7 月  ·  晚风镇江岸邮戳', rx, 980)
  }
  ctx.fillStyle = th.muted
  ctx.globalAlpha = 0.65
  ctx.font = '600 16px "PingFang SC",sans-serif'
  ctx.fillText('DESTINED PRIORITY CO.  ·  RIVER BREEZE TOWN', rx, 1012)
  ctx.globalAlpha = 1

  // Bottom-Right: Sculpted 3D Molten Crimson Wax Seal with Gold Silk Ribbons!
  drawWaxSeal(ctx, 1598, 944, sealText, duoSeal ? '同心双印' : pack.shortSeal)

  return cvs.toDataURL('image/png')
}
