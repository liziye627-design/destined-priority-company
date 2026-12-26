import { benches } from './street.js'
import { makeStreet } from './lanes.js'
import { placeByKey, shopTargets } from './district.js'
import { inventory, orderHint } from './shift.js'
import { shops, directions, recipients, residents, roomLabel, journal, recordDuo } from './town.js'
import { prologue, journalPage, dialoguePage } from './pages.js'
import { soloBeats, giftSkit } from './dialogue.js'
import {
  askAmbientThought,
  localAmbientThought,
  askResidentDecision,
  applyResidentDecision,
  isLocalAiAvailable,
} from './agent.js'
import { evaluateWishOutcome, getWishIntel, ensureClueStore } from './intel.js'
import { T, group, box, ball, random, canvas, clamp, sin, cos, PI, TAU } from './craft.js'
import { employee } from './cast.js'
import { surface } from './render.js'
import { makeRoom, tag } from './workshop.js'
import { plaque, picture } from './paper.js'
import { actions, stations, byKey, focusMark, wishes } from './story.js'
import { createGame } from './game.js'
import { wake, sound, hush, speak } from './sound.js'
import { mountBook } from './book.js'
import { workshopEffects, motionEffects } from './effects.js'

const $ = (id) => document.getElementById(id)
const storageKey = 'river.attic.v1'
function saved() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    if (
      Array.isArray(data) &&
      data.every(
        (r) =>
          Number.isInteger(r?.id) &&
          wishes[r.id] &&
          Number.isInteger(r.no) &&
          Array.isArray(r.effects) &&
          r.effects.every((k) => typeof k === 'string' && Object.hasOwn(wishes[r.id].replies, k)),
      )
    )
      return data.slice(0, 12)
  } catch {}
  return []
}
function readSetting(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('river.' + key)) ?? fallback
  } catch {
    return fallback
  }
}
function storeSetting(key, data) {
  try {
    localStorage.setItem('river.' + key, JSON.stringify(data))
  } catch {
    failedSave = true
  }
}
const game = createGame(saved(), cue, readSetting('town', [])),
  s = game.state,
  people = game.players
const e = surface($('room')),
  root = group(e.scene)
const { gl } = e
const extras = workshopEffects(root),
  motion = motionEffects(e.scene)
const room = makeRoom(root),
  actors = [employee(e.scene, 0), employee(e.scene, 1)]
const castFloor = group(e.scene)
box(castFloor, 0xead9bb, 0, -0.078, 0, 60, 0.151, 60)
const toys = [0, 1, 2, 3].map((i) => tag(e.scene, i, 0.611))
const studio = benches(root, e.scene)
toys.push(...studio.objects)
const outside = makeStreet(e)
let streetPrint = null
let sceneryTime = 0
let intro, chat, cancelSpeech
const cat = room.cat
e.scene.attach(cat.root)
const dust = new T.BufferGeometry(),
  motes = new Float32Array(3 * 72),
  rng = random(13)
for (let i = 0; i < 72; i++) motes.set([rng() * 21 - 10.5, rng() * 2.5 + 0.5, rng() * 13 - 5.5], i * 3)
dust.setAttribute('position', new T.BufferAttribute(motes, 3))
root.add(
  new T.Points(
    dust,
    new T.PointsMaterial({ size: 0.036, color: 0xfff5be, transparent: true, opacity: 0.72 }),
  ),
)
const burst = Array.from({ length: 30 }, (_, i) =>
  ball(root, [0xffd86b, 0x95d8b4, 0xf27d6b, 0x8cd0ee][i % 4], 0, 0, 0, 0.044, 0.06, 0.018, 8),
)
const film = $('paper').getContext('2d'),
  movie = $('kling')
const optionalClip = window.paperFilm
let liveVideo = false,
  selected = 0,
  muted = false,
  view = null,
  page = 0,
  angle = 0,
  pose = 0,
  toastTimer = 0,
  blip = null,
  nextDraw = 0,
  latest = null,
  transient = null,
  failedSave = false
let smileUntil = 0
let castTime = 1.4,
  frame = 0,
  paintId = 0,
  last = 0,
  pausedForTab = false
const held = new Set(),
  screens = [],
  pins = [],
  zones = [],
  labels = [],
  bars = [],
  photos = new Map()
const questIcons = [0, 1, 2, 3].map((i) => plaque(i).canvas)
const pref = ['red', 'blue']
let heard = null,
  approach = 0,
  quote = null
function voice(line, style) {
  if (!controlled && !muted && !liveVideo) speak(line, style)
}
const key = [
  ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyE', 'KeyQ'],
  ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Period'],
]
const opKeys = ['E', '↵']
const stage = $('stage')
const camTrack = { x: 0, y: 0.96, z: 1.22, w: 22.4, angle: 33, fov: 34, yaw: 0 }
let camOrbit = 0
function sceneCamGoal() {
  const [a, b] = people
  const mx = (a.x + b.x) * 0.5
  const mz = (a.z + b.z) * 0.5
  const spanX = Math.abs(a.x - b.x)
  const spanZ = Math.abs(a.z - b.z)
  if (s.zone === 'town') {
    if (outside.frame) return outside.frame(s.shop, camOrbit, mx, mz, spanX, view === 'scenery', spanZ)
    if (s.shop) {
      return {
        x: clamp(mx * 0.2, -0.95, 0.95),
        y: 1.56,
        z: clamp(-0.52 + mz * 0.14, -1.02, 0.08),
        w: 11.8,
        angle: 22.5,
        fov: 36,
        yaw: clamp(mx * 0.018 + camOrbit, -0.26, 0.26),
      }
    }
    const w = clamp(Math.max(23.6, spanX * 0.92 + 16.4), 23.6, 26.2)
    return {
      x: clamp(mx * 0.16, -1.4, 1.4),
      y: 1.92,
      z: clamp(-1.55 + (mz - 1.5) * 0.14, -2.25, -0.8),
      w,
      angle: 20.5,
      fov: 37,
      yaw: clamp(mx * 0.013 + camOrbit, -0.26, 0.26),
    }
  }
  const w = clamp(Math.max(22.2, spanX * 1.08 + 14.8, spanZ * 1.52 + 14.2), 22.2, 25.2)
  const maxPanX = Math.max(0.55, w * 0.5 - 10.4)
  return {
    x: clamp(mx * 0.28, -maxPanX, maxPanX),
    y: 0.94,
    z: clamp(1.18 + (mz - 1.5) * 0.22, 0.55, 1.9),
    w,
    angle: 33,
    fov: 34,
    yaw: clamp(mx * 0.012 + camOrbit, -0.24, 0.24),
  }
}
function applySceneCam(dt = 0) {
  // The painted riverfront owns a fixed orthographic camera. Moving it would
  // separate the 3D actors and pointer ray from the painted shop entrances.
  if (s.zone === 'town' && outside.fixedFrame) return
  const g = sceneCamGoal()
  if (dt <= 0) {
    Object.assign(camTrack, g)
  } else {
    const k = 1 - Math.exp(-dt * 6.5)
    camTrack.x += (g.x - camTrack.x) * k
    camTrack.y += (g.y - camTrack.y) * k
    camTrack.z += (g.z - camTrack.z) * k
    camTrack.w += (g.w - camTrack.w) * k
    camTrack.angle += (g.angle - camTrack.angle) * k
    camTrack.fov += (g.fov - camTrack.fov) * k
    camTrack.yaw += (g.yaw - camTrack.yaw) * k
  }
  e.view(camTrack.w, camTrack.y, camTrack.angle, camTrack.z, camTrack.x, camTrack.fov, camTrack.yaw)
  // Keep crisp directional sunlight shadows centered around the active roaming camera focus!
  const sx = s.zone === 'town' && !s.shop ? camTrack.x : 0
  const sz = s.zone === 'town' && !s.shop ? camTrack.z : 0
  e.key.position.set(sx - 12.5, 18.5, sz + 11.5)
  e.key.target.position.set(sx, 0, sz)
  e.key.target.updateMatrixWorld()
}
function layout() {
  const show = view === 'cast'
  const town = s.zone === 'town' && !show
  root.visible = !show && !town
  outside.root.visible = town
  cat.root.visible = !town
  stage.dataset.place = town ? s.shop || 'quay' : ''
  stage.classList.toggle('in-town', town)
  stage.classList.toggle('sunlit-town', town && !!outside.sunlit)
  const streetName = outside.sunlit ? '晚风镇，晴日海滨小镇' : '晚风镇，临江老街'
  $('room').setAttribute('aria-label', town ? (s.shop ? placeByKey[s.shop].title : streetName) : '愿望阁，江边的木质阁楼')
  e.scene.environmentIntensity = 0.34
  e.rim.color.set(0xcbe8ff)
  e.fill.intensity = 0.16
  e.amb.color.set(show ? 0xfff6e8 : town ? 0xe4f5ff : 0xeef6ff)
  e.amb.groundColor.set(show ? 0xd9b58a : town ? 0xc7bd94 : 0xc99666)
  e.key.color.set(town ? 0xfff0cc : 0xffe9c2)
  e.rim.intensity = show ? 0.42 : town ? 0.56 : 0.46
  castFloor.visible = show
  e.scene.background = new T.Color(show ? 0xede0c6 : town ? (outside.sunlit ? 0x7bc4ee : 0x112b4e) : 0xe8d5ad)
  e.scene.fog = show ? null : town ? null : new T.Fog(0xefe0be, 38, 108)
  $('shade').style.opacity = show ? 0.12 : 0.88
  e.amb.intensity = show ? 1.05 : town ? 1.08 : 0.96
  e.key.intensity = show ? 1.54 : town ? 1.72 : 1.58
  if (town) {
    outside.layout(s.shop)
    applySceneCam(0)
    $('shade').style.opacity = outside.fixedFrame ? 0.42 : outside.sunlit ? 0.24 : 0.38
  } else if (show) {
    e.view(7.45, 0.88, 12, 0, 0, 26, 0)
    cat.root.scale.setScalar(1.44)
  } else {
    applySceneCam(0)
    cat.root.scale.setScalar(1.16)
    cat.root.position.set(byKey.pet.x - 0.05, 0.56, byKey.pet.z - 0.06)
    cat.root.rotation.y = -0.369
  }
}
layout()
const screenVec = new T.Vector3()
function project(x, y, z) {
  screenVec.set(x, y, z).project(e.cam)
  return [(screenVec.x + 1) * 50, (1 - screenVec.y) * 50]
}
function place(el, x, y) {
  el.style.left = x + '%'
  el.style.top = y + '%'
}
function node(container, cls, html = '', type = 'div') {
  const el = document.createElement(type)
  el.className = cls
  el.innerHTML = html
  $(container).append(el)
  return el
}
function text(el, s) {
  if (el.textContent !== s) el.textContent = s
}
function choose(i) {
  selected = i
  document.querySelectorAll('.keys').forEach((btn, n) => btn.classList.toggle('active', n === i))
}
choose(0)
const zonesLayout = {
  door: [-3.85, 2.08, -6.15, 13.8, 13.8],
  screen: [2.4, 2.12, -5.85, 28.5, 13.8],
  wax: [byKey.wax.x, 0.82, byKey.wax.z, 8.2, 8.6],
  paper: [byKey.paper.x, 0.82, byKey.paper.z, 8.2, 8.6],
  desk: [0, 0.68, byKey.desk.z, 13.2, 7.6],
  diary: [-9.2, 1.05, 6.2, 8.8, 6.8],
  archive: [9.2, 1.05, 6.2, 8.8, 6.8],
  tag0: [-9.55, 1.98, -4.72, 5.4, 7.6],
  tag1: [-8.35, 1.98, -4.85, 5.4, 7.6],
  tag2: [-7.15, 1.98, -4.98, 5.4, 7.6],
  tag3: [-6.05, 2.08, -4.82, 4.9, 6.9],
  needle: [-1.02, 1.48, -0.45, 9.8, 12.2],
  crank: [1.06, 1.15, -0.45, 9.6, 10.8],
  rain: [byKey.rain.x, 1.15, byKey.rain.z, 12.2, 11.4],
  wind: [byKey.wind.x, 1.4, byKey.wind.z, 10.4, 12.2],
  lamp: [8.35, 1.82, -5.25, 11.6, 11.8],
  photo: [byKey.photo.x, 0.92, byKey.photo.z, 9.8, 8.8],
  pet: [byKey.pet.x, 0.82, byKey.pet.z, 11.2, 8.8],
  garden: [-3.05, 1.02, 8.58, 9.6, 7.8],
  bell: [3.05, 1.02, 8.58, 8.6, 7.8],
}
const townLayout = {
  noodles: [-7.98, 2.02, -2.42, 10.5, 13.5],
  florist: [-4.85, 2.02, -2.42, 10.2, 13.5],
  vendor: [-3.24, 1.48, -2.52, 5.2, 10.2],
  pier: [-0.1, 2.15, -6.05, 8.2, 11.5],
  post: [6.45, 2.02, -2.42, 10.5, 13.5],
  tailor: [9.35, 2.02, -2.42, 10.2, 13.5],
  home: [0, 0.25, 3.85, 13.5, 5.8],
  bouquet: [-0.28, 1.25, -2.55, 16.5, 13.5],
  phone: [-2.44, 1.42, -2.55, 8.6, 9.8],
  print: [0.29, 1.25, -2.55, 16.5, 13.5],
  tripod: [4.32, 1.45, -1.04, 11.2, 16.5],
  broth: [-1.26, 1.32, -2.55, 16.5, 14.5],
  fridge: [4.72, 1.32, -1.12, 11.2, 17.5],
  sew: [0.89, 1.32, -2.55, 16.5, 13.5],
  height: [3.66, 1.95, -3.3, 10.2, 17.5],
  leave: [0, 0.18, 1.95, 12.8, 5.8],
}
for (const a of [...stations, ...shops, ...shopTargets, ...s.world.people]) {
  const b = node('targets', 'spot', '<span class="star">✦</span><span class="hint"></span>', 'button')
  b.dataset.key = a.key
  b.setAttribute('aria-label', a.title)
  const citizen = a.key.startsWith('npc')
  if (citizen) b.classList.add('citizen')
  if (a.bounds) {
    const [x, y, width, height] = a.bounds
    place(b, x, y)
    b.style.width = width + '%'
    b.style.height = height + '%'
    b.classList.add(a.entrance ? 'shopfront' : a.counter || a.detail ? 'keepsake' : 'landmark')
    if (a.entrance) b.setAttribute('aria-label', '进入' + a.title)
  } else {
    const [x, y, z, w, h] = zonesLayout[a.key] || [a.x, 0.87, a.z, 4.78, 7.33]
    place(b, ...project(x, y, z))
    b.style.width = w + 'cqw'
    b.style.height = h + 'cqw'
  }
  b.onclick = () => {
    if (view || game.busy()) return
    game.walkTo(people[selected], a)
  }
  zones.push({ b, a, citizen, town: !stations.includes(a) })
}
for (let i = 0; i < 2; i++) {
  const zone = new T.Mesh(
    new T.RingGeometry(0.555, 0.595, 52),
    new T.MeshBasicMaterial({
      color: i ? 0x45add4 : 0xe86452,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    }),
  )
  zone.rotation.x = -PI / 2
  e.scene.add(zone)
  labels.push(zone)
  const pin = node('marks', 'pin ' + pref[i], '<b>' + (i + 1) + '</b><small></small>', 'button')
  pin.setAttribute('aria-label', '选择员工 ' + (i + 1))
  pin.onclick = () => choose(i)
  pins.push(pin)
  const message = node('bars', 'prompt ' + pref[i])
  const gauge = node('bars', 'gauge', '<span></span><div><i></i><b></b></div>')
  bars.push({ message, gauge })
}
place($('shutter'), ...project(focusMark.x, 0, focusMark.z))
const waxMeter = node('bars', 'waxmeter', '<span></span><div><i></i></div>')
waxMeter.hidden = true
function pop(x, y, z, label, tone = 'gold') {
  if (view || game.busy()) return
  const host = $('pops')
  if (!host) return
  while (host.childElementCount > 6) host.firstElementChild?.remove()
  const el = node('pops', 'pop ' + tone)
  el.textContent = label
  const [sx, sy] = project(x, y, z)
  place(el, clamp(sx, 11, 89), clamp(sy, 11, 84))
  el.addEventListener('animationend', () => el.remove(), { once: true })
  setTimeout(() => el.remove(), 1450)
}
// Pack name tags upward in projected screen space. Two residents crossing
// the same paving stone keep their names legible without moving their feet.
function labelLifts(people, nameCenters) {
  const ordered = [...people].sort((a, b) => b.z - a.z)
  const position = []
  const lifts = []
  // Work in cqw, including the vertical axis. The name tag is centred about
  // 4.3 cqw above the resident's torso (see .citizen .hint in lanes.css).
  const offset = nameCenters ? 4.3 : 0
  if (nameCenters && !s.shop) {
    const [vx, vy, vz, width, height] = outside.anchors.vendor
    const [x, y] = project(vx, vy, vz)
    position.push({ x, top: y * 9 / 16, dx: width / 2 + 2.2, dy: height * 9 / 32 + 1.55 })
  }
  for (const n of ordered) {
    const [x, y] = project(n.x, 0.87, n.z)
    const base = y * 9 / 16 - offset
    let top = base
    if (nameCenters) position.sort((a, b) => b.top - a.top)
    for (const other of position) {
      const gap = other.dy ?? (nameCenters ? 2.44 : 2.19)
      if (Math.abs(x - other.x) < (other.dx ?? 4.42) && Math.abs(top - other.top) < gap) top = other.top - gap
    }
    position.push({ x, top })
    if (nameCenters) nameCenters.push([x, top * 16 / 9, 'name'])
    lifts[n.i] = (base - top).toFixed(2) + 'cqw'
  }
  return lifts
}
function updateHUD() {
  const p = people[selected],
    pair = people[1 - selected]
  const carrier = [p, pair].find((a) => a.held != null && a.held < 4)
  const id = s.id ?? carrier?.held ?? (s.pass?.a < 4 ? s.pass.a : 0) ?? 0
  const town = s.zone === 'town',
    w = s.world
  const seconds = Math.ceil(s.remaining || 0)
  const clock = $('clock')
  text(
    clock,
    s.remaining == null
      ? ''
      : seconds
        ? '末班轮渡　' + Math.floor(seconds / 60) + '∶' + String(seconds % 60).padStart(2, '0')
        : '清晨补寄',
  )
  clock.classList.toggle('hurry', seconds > 0 && seconds <= 25)
  clock.classList.toggle('late', s.remaining === 0)
  const items = [
    ['景', s.effects.length],
    ['纸', s.paper],
    ['蜡', s.wax],
    ['印', s.sealed],
  ]
  const resPreview = !town && s.phase === 'arrange' ? evaluateWishOutcome(s) : null
  const wishIntelCount = !town && s.phase === 'arrange' && s.id != null ? getWishIntel(w, s.id).length : 0
  const resonanceTag =
    resPreview?.kind === 'perfect'
      ? '　★ 心意共振'
      : resPreview?.kind === 'mishap'
        ? '　⚡ 乌龙彩蛋'
        : wishIntelCount > 0
          ? '　✦ 信息素 ' + wishIntelCount
          : ''
  text(
    $('recipe'),
    town
      ? w.favor
        ? '顺路 · ' + w.favor.title
        : w.done.length ? '已送达 ' + w.done.length + ' 件' : ''
      : s.phase === 'arrange'
        ? items.map(([k, v]) => (v ? '✓ ' : '○ ') + k).join('　') + resonanceTag
        : '',
  )
  const emblem = town && s.id === null && !carrier ? outside.icons[s.shop || 'quay'] : questIcons[id]
  if ($('emblem').firstChild !== emblem) $('emblem').replaceChildren(emblem)
  const overview =
    s.phase === 'pick'
      ? carrier || s.pass
        ? '传递心愿'
        : '听见心愿'
      : s.phase === 'tune'
        ? '爱意翻译机'
        : s.effects.length
          ? '心意入画'
          : '为你造景'
  text($('chapter'), s.phase === 'pick' ? '愿望阁 · 江城' : '第 ' + String(id + 1).padStart(3, '0') + ' 封信')
  text($('objective'), town ? (s.shop ? placeByKey[s.shop].title : '晚风镇') : s.sealed ? '送出心意' : overview)
  if (town) text($('chapter'), s.shop ? '晚风镇　·　店内' : '2000 年 7 月　·　江岸')
  const tuning = s.phase === 'tune'
  let guide = ''
  if (s.phase === 'pick')
    guide = carrier
      ? '把木牌带到留声机旁，互动放入'
      : game.unlocked() && !s.letters.some((rec) => rec.id === 3)
        ? '架子边多了一块无字木牌'
        : '走近左侧木牌，或直接点选一块'
  else if (tuning)
    guide = s.needle
      ? '到右侧持续转动摇柄'
      : s.power >= 1
        ? '到左侧对准唱针，金色区内松手'
        : '左边调唱针，右边摇手柄'
  else if (s.phase === 'arrange') guide = orderHint(s)
  if (town) guide = directions(s)
  if (!town && s.phase === 'pick' && !carrier && w.favor) guide = '出门 · ' + directions(s)
  if (s.countdown) guide = '快门倒数　' + Math.ceil(s.countdown) + ' 秒　·　进光圈或找饭团'
  text($('guide'), guide)
  $('shutter').hidden = !s.countdown
  if (s.countdown) place($('shutter'), ...project(focusMark.x, 0, focusMark.z))
  text($('shutter'), s.countdown ? String(Math.ceil(s.countdown)) : '')
  let sentence = s.ttl ? s.notice : ''
  if (!sentence && town && !s.shop && w.since > 0 && w.elapsed - w.since < 4.7) sentence = w.news
  if (!sentence && !town && s.phase === 'pick' && !s.pass) {
    const near = game.near(p)
    const j = carrier?.held ?? (near?.key.startsWith('tag') ? Number(near.key[3]) : null)
    if (j != null) {
      sentence = '「' + wishes[j].line + '」'
      if (heard !== j) {
        heard = j
        approach = s.t + 0.32
      } else if (s.t >= approach) {
        voice(wishes[j].line, j)
        approach = Infinity
      }
    } else if (heard !== null) {
      heard = null
      hush()
    }
  }
  text($('speech'), sentence)
  const active = game.list()
  const nearby = people.map((q) => game.near(q))
  const holding = people.some((q) => q.held === 7) || s.pass?.a === 7 || s.pass?.b === 7
  const goal = s.sealed ? recipients[s.id] : w.favor && holding ? w.favor.to : null
  const source = shops[w.favor?.source]
  const visiblePeople = w.people.filter((n) => (n.room || null) === (s.shop || null))
  const quay = town && outside.compactQuay
  const centers = []
  const lifts = town ? labelLifts(visiblePeople, quay ? centers : null) : []
  const edgeSlots = { left: 0, right: 0, top: 0, bottom: 0 }
  for (const { a, b, citizen, town: street } of zones) {
    b.hidden = !active.includes(a) || (a.key === 'tag3' && !game.unlocked())
    if (b.hidden) continue
    if (street) {
      let edgeDir = ''
      if (citizen) {
        const [rawX, rawY] = project(a.x, 0.87, a.z)
        const behind = screenVec.z > 1
        const cx = behind ? 100 - rawX : rawX
        const cy = behind ? 84 : rawY
        if (outside.fixedFrame) {
          b.classList.remove('edge-sign')
          place(b, cx, cy)
          centers.push([cx, cy])
        } else {
          const onScreen = !behind && cx >= 5 && cx <= 95 && cy >= 11 && cy <= 86
          b.classList.toggle('edge-sign', !onScreen)
          if (onScreen) {
            const point = [clamp(cx, 5, 95), clamp(cy, 12, 86)]
            place(b, ...point)
            centers.push(point)
          } else {
            const side = cx < 50 ? 'left' : 'right'
            edgeDir = side === 'left' ? '← ' : ' →'
            const slot = edgeSlots[side]++
            place(b, side === 'left' ? 7.5 : 92.5, clamp(24 + slot * 7.8, 18, 76))
          }
        }
        b.style.setProperty('--lift', lifts[a.i] || '0cqw')
        b.style.zIndex = String(Math.round(2 * (a.z + 25)))
      } else if (outside.fixedFrame) {
        b.classList.remove('edge-sign')
        if (a.bounds) centers.push(a.bounds)
      } else {
        const tl = outside.anchors?.[a.key] || townLayout[a.key]
        if (tl) {
          if (tl[5] != null) b.style.zIndex = String(tl[5])
          const [rawX, rawY] = project(tl[0], tl[1], tl[2])
          const behind = screenVec.z > 1
          const tx = behind ? 100 - rawX : rawX
          const ty = behind ? 84 : rawY
          const halfW = tl[3] * 0.5 + 1.2
          const halfH = tl[4] * 0.5 + 1.6
          const maxY = a.key === 'home' || a.key === 'leave' ? 85.4 : 100 - halfH
          const onScreen = !behind && tx >= 3 && tx <= 97 && ty >= 5 && ty <= 92
          b.classList.toggle('edge-sign', !onScreen)
          if (onScreen) {
            const point = [clamp(tx, halfW, 100 - halfW), clamp(ty, halfH, maxY)]
            place(b, ...point)
            centers.push(point)
            b.style.width = tl[3] + '%'
            b.style.height = tl[4] + '%'
          } else {
            b.style.width = '11%'
            b.style.height = '5.2%'
            if (a.key === 'home' || ty > 88) {
              edgeDir = '↓ '
              const slot = edgeSlots.bottom++
              place(b, clamp(50 + slot * 14, 24, 76), 84.5)
            } else if (a.key === 'pier' || ty < 8) {
              edgeDir = '↑ '
              const slot = edgeSlots.top++
              place(b, clamp(50 + slot * 14, 24, 76), 13.5)
            } else {
              const side = tx < 50 ? 'left' : 'right'
              edgeDir = side === 'left' ? '← ' : ' →'
              const slot = edgeSlots[side]++
              place(b, side === 'left' ? 7.5 : 92.5, clamp(24 + slot * 7.8, 18, 76))
            }
          }
        }
      }
      const close = people.some((q) => (q === p || q.walk > 0 || q.held !== null) && nearby[q.i] === a)
      b.classList.toggle('in-reach', close && !edgeDir)
      const insideHere = a.entrance ? w.people.filter((n) => n.room === a.key) : []
      const goalInside = goal != null && insideHere.some((n) => n.i === goal)
      const leaveForGoal =
        a.key === 'leave' &&
        ((holding && w.favor && (w.people[w.favor.to].room || null) !== s.shop) ||
          (s.sealed && (w.people[recipients[s.id]].room || null) !== s.shop))
      const dest =
        (citizen && goal === a.i) ||
        goalInside ||
        (goal === null && (a === source || (a.counter && s.shop === source?.key))) ||
        leaveForGoal
      b.firstChild.hidden = !dest && !a.detail && !a.counter
      b.classList.toggle('destination', !!dest)
      b.classList.toggle(
        'named',
        citizen ||
          ['home', 'leave', 'pier'].includes(a.key) ||
          !!dest ||
          !!a.counter ||
          !!edgeDir ||
          (!outside.fixedFrame && a.entrance && insideHere.length > 0),
      )
      const baseLabel = a.entrance
        ? goalInside
          ? '找' + residents[goal].name + ' · 走进'
          : dest
            ? '进店取件'
            : insideHere.length
              ? a.title + ' · ' + insideHere.map((n) => n.name).join('、')
              : a.title
        : a.counter
          ? game.hint(p, a)
          : a.title
      const label = edgeDir === ' →' ? baseLabel + ' →' : edgeDir ? edgeDir + baseLabel : baseLabel
      text(b.lastChild, label)
      if (a.counter) b.setAttribute('aria-label', baseLabel)
      continue
    }
    const zl = zonesLayout[a.key]
    if (zl) {
      const zoomScale = 22.0 / camTrack.w
      place(b, ...project(zl[0], zl[1], zl[2]))
      b.style.width = (zl[3] * zoomScale).toFixed(2) + 'cqw'
      b.style.height = (zl[4] * zoomScale).toFixed(2) + 'cqw'
    }
    const done =
      s.effects.includes(a.key) ||
      (a.key === 'garden' && s.effects.includes('flower')) ||
      (tuning && ((a.key === 'needle' && s.needle) || (a.key === 'crank' && s.power >= 1)))
    const can = game.ready(a),
      machine = ['needle', 'crank'].includes(a.key)
    const lamp = b.firstChild
    lamp.hidden =
      (!can && !done) ||
      (a.key === 'pet' && !s.loose) ||
      (a.key.startsWith('tag') && people.some((pl) => pl.held === Number(a.key[3])))
    const prop = ['door', 'archive', 'screen', 'diary'].includes(a.key)
    if (prop) lamp.hidden = true
    const workbench = ['wax', 'paper', 'desk'].includes(a.key)
    text(lamp, done || (a.key === 'wax' && s.wax) || (a.key === 'paper' && s.paper) ? '✓' : '✦')
    b.classList.toggle('done', done)
    b.classList.toggle(
      'named',
      a.key === 'door' ||
        (a.key === 'pet' && s.loose) ||
        (can &&
          !done &&
          !prop &&
          (workbench ||
            (tuning && machine) ||
            (s.phase === 'arrange' && a.key !== 'pet' && (!machine || s.sealed)))),
    )
    b.classList.toggle('hot', a.key === 'wax' && s.heating >= 3)
    const bothAtDesk =
      a.key === 'desk' &&
      s.paper &&
      s.wax &&
      s.effects.length &&
      people.every((pl) => Math.hypot(pl.x - a.x, pl.z - a.z) < 2.95)
    const label =
      a.key === 'pet' && s.loose
        ? '捡回信纸'
        : a.key === 'garden'
          ? s.effects.includes('flower')
            ? '花香已入画'
            : s.water > 0
              ? '小象浇花 ' + s.water + '/3'
              : a.title
          : a.key === 'bell'
            ? s.loose
              ? '摇铃叼纸'
              : s.countdown > 0
                ? '摇铃拍照'
                : s.heating >= 6.5 && !s.bellBoostUsed
                  ? '摇铃稳蜡'
                  : a.title
            : machine && !tuning
              ? s.sealed
                ? '寄信'
                : '留声机'
              : a.key === 'wax' && s.heating
                ? s.heating >= 3
                  ? '取蜡 ' + Math.ceil(11 - s.heating) + '秒'
                  : '加热中…'
                : a.key === 'desk' && s.paper && s.wax && s.effects.length
                  ? bothAtDesk
                    ? '双人同心印'
                    : '盖印封信'
                  : a.title
    text(b.lastChild, label)
  }
  const showWax = !town && s.heating > 0
  waxMeter.hidden = !showWax
  if (showWax) {
    const [wx, wy] = project(byKey.wax.x - 1.18, 1.54, byKey.wax.z - 0.22)
    place(waxMeter, clamp(wx, 10, 90), clamp(wy, 12, 84))
    const readyWax = s.heating >= 3
    const dangerWax = s.heating >= 8.2
    waxMeter.classList.toggle('ready', readyWax && !dangerWax)
    waxMeter.classList.toggle('danger', dangerWax)
    text(
      waxMeter.firstChild,
      dangerWax
        ? '快糊锅! ' + Math.ceil(11 - s.heating) + 's'
        : readyWax
          ? '热蜡好了! ' + Math.ceil(11 - s.heating) + 's'
          : '煮蜡中… ' + Math.min(100, Math.round((s.heating / 3) * 100)) + '%',
    )
    const pct = readyWax ? clamp((11 - s.heating) / 8, 0, 1) * 100 : clamp(s.heating / 3, 0, 1) * 100
    waxMeter.lastChild.firstChild.style.width = pct + '%'
  }
  // A lifted pin can meet the next target higher up the screen.
  centers.sort((a, b) => b[1] - a[1])
  const markers = people.map((q) => {
    const [x, y] = project(q.x, 2.181, q.z)
    // A player talking beside a counter can stand directly below its button.
    // Keep both the marker and the fixture clickable at every camera angle.
    let pinY = Math.max(4, y)
    for (const [cx, cy, kind] of centers) {
      if (kind === 'name') {
        if (Math.abs(cx - x) < 3.19 && Math.abs(cy - pinY) < 4.3) pinY = cy - 4.6
      } else if (Math.abs(cx - x) < 1.62 && Math.abs(cy - pinY) < 3.17) pinY = cy - 3.32
    }
    return { x, y, pinY }
  })
  for (const q of people) {
    const j = q.i
    const { x, y, pinY } = markers[j]
    const { message, gauge } = bars[j]
    place(pins[j], x, pinY)
    text(pins[j].lastChild, inventory(s, q.held))
    pins[j].classList.toggle('edge', x > 86)
    pins[j].classList.toggle('boosted', q.boost > 0)
    const ne = nearby[j]

    const hint =
      ne &&
      !q.work &&
      (game.ready(ne, q) ||
        ['pet', 'garden', 'bell'].includes(ne.key) ||
        (ne.key.startsWith('tag') && s.phase === 'pick') ||
        (tuning && ['needle', 'crank'].includes(ne.key)))
    if (hint && (selected === j || q.walk > 0 || q.held !== null)) {
      const msg = '<kbd>' + opKeys[j] + '</kbd>　' + game.hint(q, ne)
      if (message.innerHTML !== msg) message.innerHTML = msg
      const other = people[1 - j],
        crowded = Math.abs(other.x - q.x) < 2.13 && Math.abs(other.z - q.z) < 0.99
      const shift = crowded && j ? 5.86 : 0
      const partner = markers[1 - j]
      const above = quay ? Math.min(pinY, Math.abs(partner.x - x) < 8 ? partner.pinY : pinY) : y
      place(
        message,
        clamp(x, 10, 90),
        above < 19 || (x < 19 && above < 21) ? y + 27 + shift : Math.max(5, above - 6.64 - shift),
      )
    } else text(message, '')
    gauge.hidden = !q.work
    if (q.work) {
      const op = q.work,
        a = actions[op.key]
      const u =
        people.every((v) => v.work) && Math.abs(q.x - people[1 - j].x) < 2.55
          ? q.x < people[1 - j].x
            ? -4.51
            : 4.51
          : 0
      place(gauge, clamp(x + u, 9.1, 90.9), y > 22 ? y - 9 : y + 29.5)
      text(
        gauge.firstChild,
        a.target
          ? op.pointer
            ? '金色区内再点一下'
            : '金色区内松手'
          : '转动摇柄　' + Math.floor(s.power * 100) + '%',
      )
      const [band, mark] = gauge.lastChild.children
      const zone = a.target || [0, s.power]
      band.style.left = 100 * zone[0] + '%'
      band.style.width = 100 * (zone[1] - zone[0]) + '%'
      mark.style.left = op.level * 100 + '%'
    }
  }
  updateTownBubble()
}
let bubbleHost = null
let bubbleEl = null
let bubbleNpc = -1
let bubbleNextAt = -1
let bubbleLine = ''
let bubbleAbort = null
function ensureBubbleHost() {
  if (bubbleHost) return bubbleHost
  bubbleHost = document.createElement('div')
  bubbleHost.id = 'townBubbles'
  $('hud').appendChild(bubbleHost)
  bubbleEl = document.createElement('button')
  bubbleEl.type = 'button'
  bubbleEl.className = 'town-bubble'
  bubbleEl.hidden = true
  bubbleEl.onclick = () => {
    if (view || game.busy() || bubbleNpc < 0) return
    const npc = s.world.people[bubbleNpc]
    if (npc) game.walkTo(people[selected], npc)
  }
  bubbleHost.appendChild(bubbleEl)
  return bubbleHost
}
function updateTownBubble() {
  ensureBubbleHost()
  const show = s.zone === 'town' && !view && !game.busy()
  const here = show ? s.world.people.filter((n) => (n.room || null) === (s.shop || null)) : []
  if (!show || !here.length) {
    bubbleEl.hidden = true
    return
  }
  const reactor = here.find((n) => n.reaction && s.world.elapsed < n.reactionUntil)
  const stillHere = here.some((n) => n.i === bubbleNpc)
  if (reactor && bubbleNpc !== reactor.i) {
    bubbleNpc = reactor.i
    bubbleNextAt = s.world.elapsed + 7.2
    bubbleLine = localAmbientThought(s, reactor).line
  } else if (!stillHere || s.world.elapsed >= bubbleNextAt || bubbleNpc < 0) {
    bubbleNextAt = s.world.elapsed + 8.5
    const prefer = here.find((n) => s.world.favor?.to === n.i)
    if (prefer && bubbleNpc !== prefer.i) bubbleNpc = prefer.i
    else {
      const idx = here.findIndex((n) => n.i === bubbleNpc)
      bubbleNpc = here[(idx + 1) % here.length].i
    }
    const n = s.world.people[bubbleNpc]
    bubbleLine = localAmbientThought(s, n).line
    if (!controlled) {
      bubbleAbort?.abort()
      const ctrl = new AbortController()
      bubbleAbort = ctrl
      const targetIdx = bubbleNpc
      askAmbientThought(s, n, { allowAi: true, signal: ctrl.signal })
        .then((res) => {
          if (ctrl === bubbleAbort && targetIdx === bubbleNpc && res?.line) bubbleLine = res.line
        })
        .catch(() => {})
    }
  }
  const npc = s.world.people[bubbleNpc]
  // Let storefronts breathe between thoughts and while an action is narrated,
  // unless an indoor resident just reacted directly to a shop interaction!
  const reactingNow = !!(npc?.reaction && s.world.elapsed < npc.reactionUntil)
  const untilNext = bubbleNextAt - s.world.elapsed
  if (!npc || !bubbleLine || (!reactingNow && (s.ttl || untilNext < 3.4 || untilNext > 7.9))) {
    bubbleEl.hidden = true
    return
  }
  const [bx, by] = project(npc.x, 1.98, npc.z)
  if (bx < 7 || bx > 93 || by < 14 || by > 84) {
    bubbleEl.hidden = true
    return
  }
  bubbleEl.hidden = false
  if (s.shop) {
    place(bubbleEl, clamp(bx, 13, 87), clamp(by - 2.4, 15, 52))
  } else if (outside.smoothTransition) {
    place(bubbleEl, clamp(bx, 12, 88), clamp(by - 5.4, 14, 54))
  } else {
    // Keep the clickable thought clear of the lettering, the bell and the
    // vending machine. The gap between the two eaves is the ferry's route.
    const aboveBoat = bx > 32 && bx < 68
    const bottom = aboveBoat ? 38.6 : 43.2
    place(bubbleEl, clamp(bx, 11, 89), Math.min(by - 2.6, bottom))
  }
  text(bubbleEl, npc.name + '　' + bubbleLine)
}
let decisionNextAt = 18
let decisionCursor = 0
let decisionBusy = false
function tickTownDecisions() {
  if (controlled || view || game.busy() || s.zone !== 'town' || !isLocalAiAvailable() || decisionBusy) return
  if (s.world.elapsed < decisionNextAt) return
  decisionNextAt = s.world.elapsed + 22
  const npc = s.world.people[decisionCursor % s.world.people.length]
  decisionCursor++
  if (!npc || s.t < npc.pauseUntil || people.some((p) => p.pending === npc)) return
  decisionBusy = true
  askResidentDecision(s, npc, { allowAi: true })
    .then((res) => {
      if (res?.intent) applyResidentDecision(s, npc, res, 24)
    })
    .catch(() => {})
    .finally(() => {
      decisionBusy = false
    })
}
function flash() {
  $('flash').animate([{ opacity: 0.86 }, { opacity: 0 }], { duration: 470, easing: 'ease-out' })
}
function capture(width = 704) {
  const c = canvas(width, (width * 9) / 16)
  c.drawImage(gl.domElement, 0, 0, width, (width * 9) / 16)
  return c.canvas.toDataURL('image/jpeg', width > 1000 ? 0.94 : 0.78)
}
function keepShot(kind) {
  screens.push({ kind, url: capture(512) })
  if (screens.length > 7) screens.shift()
}
function playVideo() {
  liveVideo = false
  if (!optionalClip[s.id]) return
  movie.muted = muted
  movie.src = optionalClip[s.id]
  movie.onplaying = () => {
    if (s.phase === 'film' && !view) {
      liveVideo = true
      movie.hidden = false
      if (controlled) {
        movie.pause()
        movie.currentTime = s.clock
      }
    }
  }
  movie.onerror = () => {
    movie.hidden = true
    liveVideo = false
  }
  movie.onended = () => {
    if (s.phase === 'film' && !controlled && liveVideo) {
      game.advance()
      setPanels()
    }
    movie.hidden = true
    liveVideo = false
  }
  movie.play().catch(() => {
    liveVideo = false
    movie.hidden = true
  })
}
function cue(k, payload) {
  if (k === 'exposeStreet') {
    // Re-render at the threshold even if a long frame covered the entire walk.
    draw3D(true)
    streetPrint = capture(1440)
    return
  }
  sound(k, payload)
  if (
    [
      'pet',
      'stamp',
      'duoSeal',
      'catch',
      'finishFavor',
      'effect',
      'highfive',
      'water',
      'bell',
      'pierBell',
      'hotpass',
      'petals',
      'streetSnap',
    ].includes(k)
  )
    smileUntil = s.t + 1.45
  if (k === 'dash' && payload) motion.burst(payload.x, payload.z, s.t, 'dash')
  if (k === 'highfive' && payload) {
    motion.burst(payload.x, payload.z, s.t, 'highfive')
    pop(payload.x, 2.1, payload.z, '默契击掌! 加速4s', 'gold')
  }
  if (k === 'hotpass' && payload) {
    motion.burst(payload.x, payload.z, s.t, 'highfive')
    pop(
      payload.x,
      2.2,
      payload.z,
      payload.kind === 'wax' ? '越岛热传 热蜡+3s!' : payload.bonus ? '凌空双换 轮渡+5s!' : '凌空双换!',
      payload.kind === 'wax' ? 'coral' : 'gold',
    )
  }
  if (k === 'water' && payload) {
    pop(
      payload.x,
      1.65,
      payload.z,
      payload.bloom
        ? payload.addedTime
          ? '+10s 花香入画!'
          : '花香入画!'
        : payload.count
          ? '浇花 ' + payload.count + '/3'
          : '清凉水雾 💧',
      payload.bloom ? 'mint' : 'sky',
    )
  }
  if (k === 'bell' && payload) {
    pop(
      payload.x,
      1.65,
      payload.z,
      payload.rescue === 'paper'
        ? '饭团叼回信纸!'
        : payload.rescue === 'photo'
          ? '饭团按快门!'
          : payload.rescue === 'wax'
            ? '热蜡 +3s!'
            : '叮咚 ♪',
      payload.rescue ? 'mint' : 'gold',
    )
  }
  if (k === 'duoSeal' && payload) {
    transient = 'stamp'
    flash()
    motion.burst(payload.x, payload.z, s.t, 'duoSeal')
    pop(payload.x, 1.9, payload.z, '双人同心印 ★', 'gold')
  }
  if (k === 'pierBell' && payload?.boost) pop(payload.x, 1.9, payload.z, '轮渡 +8秒', 'sky')
  if (k === 'petals' && payload?.bless) pop(payload.x + 1.72, 1.55, payload.z, '信赖 +1', 'mint')
  if (k === 'intel' && payload) {
    sound('latch')
    pop(payload.x, 2.05, payload.z, '✦ 捕获信息素 · ' + payload.short, 'gold')
  }
  if (k === 'resonance' && payload) {
    sound('latch')
    pop(
      payload.x,
      2.2,
      payload.z,
      payload.kind === 'perfect' ? '★ 信息素共振 · 隐藏结局!' : '⚡ 即将触发乌龙彩蛋!',
      payload.kind === 'perfect' ? 'gold' : 'coral',
    )
  }
  if (k === 'streetSnap' && streetPrint) {
    flash()
    modal('print')
  }
  if (k === 'door' || k === 'reset') {
    camOrbit = 0
    if (payload?.shop !== 'post') streetPrint = null
    layout()
    // Gentle camera dolly-in ease across doorways instead of a harsh static cut!
    if (k === 'door' && !outside.fixedFrame) {
      camTrack.w += payload?.entering ? 2.4 : 2.8
      camTrack.z += payload?.entering ? 1.4 : -1.2
    }
    held.clear()
    $('pops')?.replaceChildren()
    if (k === 'door') {
      const curtain = $('curtain')
      curtain.getAnimations().forEach((a) => a.cancel())
      const smoothGlide = !!outside.smoothTransition || !!outside.sunlit
      curtain.classList.toggle('sunlit', !!outside.sunlit)
      curtain.classList.toggle('glide', smoothGlide && !outside.sunlit)
      curtain.classList.toggle('threshold', !smoothGlide && (!!payload || s.zone === 'town'))
      curtain.hidden = false
      const frames = smoothGlide
        ? [{ opacity: 0.76, clipPath: 'inset(0)' }, { opacity: 0, clipPath: 'inset(0)' }]
        : [{ clipPath: 'inset(0)', opacity: 1 }, { clipPath: 'inset(0 50%)', opacity: 1 }]
      curtain.animate(frames, {
        duration: smoothGlide ? 340 : 490,
        easing: 'ease-out',
      }).onfinish = () => (curtain.hidden = true)
    }
  }
  if (k === 'open') modal(payload)
  if (k === 'talk') {
    chat = payload
    modal('talk', payload.n.i)
  }
  if (k === 'journal') storeSetting('town', journal(s.world))
  if (k === 'finishFavor') flash()
  if (k === 'stamp') transient = 'stamp'
  if (k === 'gust') sound('throw')
  if (['slot', 'play', 'stop', 'reset'].includes(k)) {
    hush()
    heard = null
    quote = null
  }
  if (k === 'play') {
    nextDraw = 0
    playVideo()
  }
  if (k === 'stop') {
    movie.pause()
    movie.hidden = true
    liveVideo = false
  }
  if (['take', 'slot', 'catch', 'pet', 'oops'].includes(k)) transient = k
  if (k === 'wave') toastTimer = s.t + 0.71
  if (k === 'effect' || k === 'oops') {
    const a = byKey[payload === 'flower' ? 'garden' : payload]
    if (a) blip = { t: s.t, x: a.x, z: a.z, key: payload, good: k === 'effect' }
    if (k === 'effect') {
      transient = payload
      if (payload === 'photo') {
        flash()
        sound('snap')
      }
    }
  }
  if (k === 'finish') {
    payload.photo = s.zone === 'town' ? capture() : latest || capture()
    payload.memory = ['toss', 'oops', 'pet', 'take']
      .map((name) => screens.find((m) => m.kind === name)?.url)
      .find(Boolean)
    if (payload.id === 3) payload.memory = null
    if (payload.id === 3) payload.photo = lettersForMovie()[0]?.src || payload.photo
    try {
      localStorage.setItem(storageKey, JSON.stringify(s.letters))
      failedSave = false
      photos.clear()
    } catch {
      failedSave = true
    }
    $('newmail').style.display = 'block'
    flash()
  }
  if (k === 'reset') {
    nextDraw = 0
    latest = null
    transient = null
    blip = null
    screens.length = 0
  }
}
function lettersForMovie() {
  return s.letters
    .filter((r) => r.id !== 3 && typeof r.photo === 'string' && r.photo.startsWith('data:image/jpeg;base64,'))
    .slice(0, 3)
    .reverse()
    .map((r) => {
      if (!photos.has(r.no)) {
        const a = new Image()
        a.src =
          typeof r.memory === 'string' && r.memory.startsWith('data:image/jpeg;base64,') ? r.memory : r.photo
        photos.set(r.no, a)
      }
      return photos.get(r.no)
    })
}
function theater() {
  const w = wishes[s.id],
    t = s.clock
  text($('showtitle'), '皮影小剧场　·　' + w.title)
  if (t >= nextDraw && !liveVideo) {
    if (s.id === 3) {
      const album = lettersForMovie(),
        idx = Math.min(2, Math.floor(t / 4)),
        shot = album[idx]
      film.fillStyle = '#4a261e'
      film.fillRect(0, 0, 1344, 756)
      if (shot?.naturalWidth) {
        film.save()
        film.translate(672, 345)
        film.rotate(0.029 * cos(idx * 3))
        film.fillStyle = '#fff3d6'
        film.fillRect(-575, -326, 1150, 674)
        film.drawImage(shot, -555, -309, 1110, 624)
        film.restore()
      }
    } else picture(film, t, { id: s.id, playing: true })
    nextDraw = t + 1 / 24
  }
  const subtitle = w.scenes.filter(([a]) => a <= t).at(-1)[1]
  if (quote !== subtitle) {
    quote = subtitle
    if (!optionalClip[s.id] || movie.error || (!liveVideo && movie.paused && t > 0.3))
      voice(subtitle, s.id === 1 ? 1 : 3)
  }
  text($('caption'), subtitle)
  $('elapsed').style.width = (100 * t) / w.seconds + '%'
}
function modal(v, idx = 0) {
  if (v === view && page === idx) return
  cancelSpeech?.cancel?.()
  cancelSpeech = null
  held.clear()
  if (v !== null) {
    hush()
    if (v !== 'scenery') game.halt()
    if (s.phase === 'film') movie.pause()
  }
  if (view === 'cast' || v === 'cast') {
    view = v
    layout()
  }
  view = v
  page = idx
  $('overlay').hidden = !v
  $('overlay').className = v === 'cast' ? 'book' : v === 'talk' ? 'talk-stage' : ''
  if (v === 'album') $('newmail').style.display = 'none'
  if (v === 'intro') {
    intro = prologue($('overlay'), leaveIntro, sound)
  } else if (v === 'scenery') {
    $('overlay').className = 'scenery'
    $('overlay').innerHTML = '<button type="button"><span>点画面或按 V 返回</span></button>'
    $('overlay').firstChild.onclick = () => modal(null)
  } else if (v === 'print') {
    $('overlay').innerHTML = '<figure class="street-print"><img alt="进店前的晚风镇江岸"><figcaption><b>拾光照相馆　·　2000.07</b><a download="晚风镇·江岸.jpg">保存照片</a><button type="button">收好</button></figcaption></figure>'
    $('overlay').querySelector('img').src = streetPrint
    $('overlay').querySelector('a').href = streetPrint
    $('overlay').querySelector('button').onclick = () => modal(null)
  } else if (v === 'diary') journalPage($('overlay'), s, onBook)
  else if (v === 'talk')
    cancelSpeech = dialoguePage($('overlay'), s, chat, chatOption, {
      sound,
      instant: controlled,
      onRecordDuo: saveDuo,
      onPersist: saveTown,
    })
  else if (v) mountBook($('overlay'), v, { s, idx, failedSave }, onBook)
  else {
    $('overlay').replaceChildren()
    if (s.phase === 'film' && liveVideo) movie.play().catch(() => {})
  }
  setPanels()
}
function saveTown() {
  storeSetting('town', journal(s.world))
}
function saveDuo(pairId, tag, memory) {
  recordDuo(s, pairId, tag, memory)
  saveTown()
}
function leaveIntro() {
  storeSetting('seen', true)
  modal(null)
  cue('door')
  draw()
}
function chatOption(cmd, choice) {
  if (cmd === 'close') {
    modal(null)
    return
  }
  if (cmd === 'solo') {
    cancelSpeech?.cancel?.()
    cancelSpeech = dialoguePage($('overlay'), s, chat, chatOption, {
      sound,
      instant: controlled,
      onRecordDuo: saveDuo,
      onPersist: saveTown,
    })
    return
  }
  if (cmd === 'duo') {
    cancelSpeech?.cancel?.()
    cancelSpeech = dialoguePage($('overlay'), s, chat, chatOption, {
      duo: choice,
      sound,
      instant: controlled,
      onRecordDuo: saveDuo,
      onPersist: saveTown,
    })
    return
  }
  const { n, p } = chat
  const givenFavor = choice === 'give' ? s.world.favor?.i : null
  const action = {
    collect: '你把愿望牌交给了实习生。',
    stay: '实习生在身边陪伴。',
    ask: '实习生问你近况。',
    accept: '实习生答应帮你送东西。',
    give: '实习生已经把东西交给你。',
    cancel: '你准备亲自去送。',
  }[choice]
  let reply = game.answer(p, n, choice)
  cancelSpeech?.cancel?.()
  if (s.phase === 'letter') {
    modal(null)
    return
  }
  if (choice === 'give' && givenFavor != null) {
    const skit = giftSkit(givenFavor)
    cancelSpeech = dialoguePage($('overlay'), s, chat, chatOption, {
      duo: { pair: skit.pair, skit, tag: 'pair' + skit.pair + ':gift' + givenFavor },
      sound,
      instant: controlled,
      onRecordDuo: saveDuo,
      onPersist: saveTown,
    })
    return
  }
  let mood = 'idle',
    expr = 'idle'
  const beat = soloBeats[n.i]
  if (choice === 'ask' && beat) {
    const item = beat.askReplies[((n.askStep || 1) - 1) % beat.askReplies.length]
    reply = item.text
    mood = item.mood
    expr = item.expr
    sound('paper')
  } else if (choice === 'stay' && beat) {
    const item = beat.stayReplies[((n.stayStep || 1) - 1) % beat.stayReplies.length]
    reply = item.text
    mood = item.mood
    expr = item.expr
    sound('paper')
  } else if (choice === 'accept') {
    mood = 'happy'
    expr = 'happy'
    sound('paper')
  } else if (choice === 'collect') {
    mood = 'warm'
    expr = 'happy'
  } else if (choice === 'cancel') {
    mood = 'shy'
    expr = 'idle'
  }
  cancelSpeech = dialoguePage($('overlay'), s, chat, chatOption, {
    reply,
    lastChoice: action,
    mood,
    expr,
    sound,
    instant: controlled,
    onRecordDuo: saveDuo,
    onPersist: saveTown,
  })
}
function onBook(cmd) {
  switch (cmd) {
    case 'visit':
      game.walkTo(people[selected], byKey.door)
      break
    case 'restart':
      modal(null)
      game.restart()
      break
    case 'continue':
      game.advance()
      modal(null)
      break
    case 'close':
      modal(null)
      break
    case 'prev':
      modal('album', page - 1)
      break
    case 'next':
      modal('album', page + 1)
      break
    case 'left':
      angle -= PI / 4
      break
    case 'right':
      angle += PI / 4
      break
    case 'idle':
      pose = 0
      angle = 0
      break
    case 'walk':
      pose = 1
      break
    case 'smile':
      pose = 3
      break
    case 'hold':
      pose = 2
      break
    default:
      modal(cmd)
  }
  setPanels()
}
function setPanels() {
  $('film').hidden = s.phase !== 'film'
  $('hud').hidden = !!view || game.busy()
  if (view === null && (s.phase === 'letter' || s.phase === 'note')) modal(s.phase)
}
function draw3D(keepsake = false) {
  const book = view === 'cast'
  const scenery = view === 'scenery'
  for (const t of toys) t.visible = false
  for (const zone of labels) zone.visible = !book && !keepsake && !scenery
  for (const actor of actors) actor.root.visible = !scenery
  if (scenery) {
    outside.update(s, s.t + sceneryTime, true)
    motion.update(s.t, people, false)
    if (outside.render) outside.render()
    else e.render()
    return
  }
  if (book) {
    cat.root.position.set(2.22, 0.02, 0.06)
    cat.root.rotation.y = angle - 0.28
    cat.pose(castTime, pose === 0 ? 0 : 1)
  } else if (s.zone === 'town') {
    outside.update(s, s.t + sceneryTime)
  } else {
    const t = s.t
    studio.update(s)
    if (s.loose) {
      const letter = toys[4]
      const q = clamp((t - s.gust) / 1.2, 0, 1)
      letter.visible = true
      const sx = -0.16,
        sz = byKey.desk.z - 0.01,
        ex = byKey.pet.x + 0.72,
        ez = byKey.pet.z - 0.12
      letter.position.set(sx + (ex - sx) * q, 0.81 + sin(PI * q) * 1.95 + 0.19 * q, sz + (ez - sz) * q)
      letter.rotation.set(-1.25 * q, PI * 4 * q, 0.37 * sin(t * 4))
    }
    const taken = [s.id, ...people.map((p) => p.held), s.pass?.a, s.pass?.b].filter((id) => id != null)
    extras(t, people, blip)
    const lampOp = people.find((p) => p.work?.key === 'lamp')
    room.update(t, {
      players: people,
      aim: lampOp?.work.level ?? null,
      id: s.id ?? 0,
      effects: s.effects,
      power: s.power,
      working: people.some((p) => p.work),
      pet: Math.min(1, s.pet),
      taken,
      extra: game.unlocked(),
      water: s.water,
      waterAt: s.waterAt,
      bellAt: s.bellAt,
    })
    root.children.find((o) => o.isPoints).position.y = 0.075 * sin(1.4 * t)
    for (let i = 0; i < burst.length; i++) {
      const b = burst[i],
        u = blip ? (t - blip.t) / 1.285 : 2
      b.visible = u < 1
      if (!b.visible) continue
      const h = blip.key === 'wind' && blip.good
      b.position.set(
        blip.x + (h ? 1.4 - blip.x : cos(i * 5.94) * 2.32) * u,
        1.54 + u * (5 + sin(i) * 1.87) - 6.6 * u * u,
        blip.z + u * (h ? -4.43 + sin(i * 13) : sin(i * 13) * 2),
      )
      b.rotation.set(i + t, i * 3 - t * 4, i + t * 4)
      b.scale.setScalar(0.026 + (1 - u) * 0.053)
    }
  }
  people.forEach((p, i) => {
    const { root: g, pose: animate, hand } = actors[i]
    let item = p.held
    const dollScale = book ? 1 : s.zone === 'town' ? (s.shop ? 0.96 : 0.93) : 0.88
    g.scale.setScalar(dollScale)
    if (book) {
      g.position.set(i ? -0.05 : -2.25, 0, 0)
      g.rotation.y = angle + (i ? -0.18 : 0.28)
      animate(castTime, pose === 1 ? 0.93 : 0, pose === 2, false, castTime * 8 + i * 2, pose === 3 ? 1 : 0)
      if (pose === 2) item = i
      else item = null
    } else {
      labels[i].scale.setScalar(dollScale)
      labels[i].position.set(p.x, 0.021, p.z)
      labels[i].material.opacity = s.zone === 'town' ? (i === selected ? 0.64 : 0.27) : (i === selected ? 0.85 : 0.5)
      g.position.set(p.x, 0, p.z)
      g.rotation.y = p.angle
      animate(
        s.t,
        p.walk,
        p.held !== null,
        p.work !== null || s.t < toastTimer,
        p.stride,
        Math.max(clamp((smileUntil - s.t) * 1.7, 0, 1), p.boost > 0 ? 0.78 : 0),
        true,
        clamp(p.dash / 0.28, 0, 1),
      )
    }
    if (item !== null) {
      const o = toys[item]
      o.visible = true
      hand.getWorldPosition(o.position)
      hand.getWorldQuaternion(o.quaternion)
    }
  })
  motion.update(s.t, people, !book)
  if (!book && s.pass) {
    const f = s.pass,
      t = f.age / f.duration,
      q = people[f.to],
      a = people[f.from]
    function toss(id, x, z, p, k) {
      if (id === null) return
      const o = toys[id]
      o.visible = true
      o.position.set(x + (p.x - x) * t, 1.18 + 1.46 * sin(t * PI), z + (p.z - z) * t + k * 0.41 * sin(t * PI))
      o.rotation.set(-0.45, t * TAU, k * 0.6)
    }
    toss(f.a, f.x, f.z, q, 1)
    toss(f.b, f.toX, f.toZ, a, -1)
  }
  if (!book && s.zone === 'town' && outside.render) outside.render()
  else e.render()
  if (!book && s.pass && s.pass.age > s.pass.duration * 0.43 && !s.pass.recorded) {
    s.pass.recorded = true
    keepShot('toss')
  }
  if (!book && transient) {
    if (s.effects.includes(transient)) latest = capture()
    else keepShot(transient)
    transient = null
  }
}
function step(dt) {
  if (view === 'scenery') {
    sceneryTime += dt
    applySceneCam(dt)
    return
  }
  if (view === 'intro') {
    intro.tick(dt)
    return
  }
  if (view === 'cast') {
    castTime += dt
    return
  }
  if (view) return
  const [a, b] = key.map((row) => [
    +held.has(row[1]) - held.has(row[0]),
    +held.has(row[3]) - held.has(row[2]),
  ])
  if (liveVideo && s.phase === 'film' && !controlled) {
    s.clock = movie.currentTime
    if (movie.ended) game.advance()
    return
  }
  game.tick(dt, [a, b])
  tickTownDecisions()
  if (!view) applySceneCam(dt)
  const walk = people.some((p) => p.walk > 0.1)
  const crank = people.some((p) => p.work?.key === 'crank')
  if ((walk || crank) && s.t >= paintId) {
    sound(crank ? 'crank' : 'step')
    paintId = s.t + (crank ? 0.132 : 0.237)
  }
}
function draw() {
  setPanels()
  if (s.phase === 'film') theater()
  else if (!view || view === 'cast' || view === 'scenery') draw3D()
  if (!view && !game.busy()) updateHUD()
  frame++
}
function runFor(ms) {
  let dt = ms / 1000
  while (dt > 0.00001) {
    const d = Math.min(dt, 1 / 60)
    step(d)
    dt -= d
  }
  if (controlled && liveVideo && s.phase === 'film') movie.currentTime = s.clock
  draw()
}
const controlled = new URLSearchParams(location.search).has('manual')
function loop(t) {
  const delta = t - last
  if (delta >= 14 && !pausedForTab) {
    last = t
    if (!view || view === 'cast' || view === 'intro' || view === 'scenery') runFor(Math.min(delta, 175))
  }
  requestAnimationFrame(loop)
}
function toggleSound() {
  muted = !muted
  movie.muted = muted
  if (muted) hush()
  $('silent').style.display = muted ? '' : 'none'
  $('sound').setAttribute('aria-pressed', String(!muted))
  wake(!muted)
}
function full() {
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
  else document.documentElement.requestFullscreen?.().catch(() => {})
}
function dismiss() {
  if (view === 'intro') {
    leaveIntro()
    return
  }
  if (view === 'letter' || view === 'note') onBook('continue')
  else if (view) modal(null)
  else if (s.phase === 'film') {
    game.advance()
    setPanels()
  } else modal('help')
}
document.addEventListener('keydown', (ev) => {
  if (
    ev.altKey ||
    ev.ctrlKey ||
    ev.metaKey ||
    ev.isComposing ||
    (ev.target?.tagName === 'INPUT' && ev.code !== 'Escape')
  )
    return
  const k = ev.code
  if (k === 'Tab') return
  if (
    (k === 'Enter' || k === 'Space') &&
    document.activeElement?.tagName === 'BUTTON' &&
    document.activeElement.matches(':focus-visible') &&
    !held.has('Enter')
  ) {
    const target = document.activeElement
    target.blur()
    target.click()
    ev.preventDefault()
    return
  }
  if (k.startsWith('Arrow') || k === 'Space' || k === 'Enter') ev.preventDefault()
  if (ev.repeat) return
  wake(!muted)
  if (k === 'KeyM') {
    toggleSound()
    return
  }
  if (k === 'KeyF') {
    full()
    return
  }
  if (view === 'intro' && (k === 'Space' || k === 'Enter')) {
    intro.next()
    return
  }
  if (k === 'Escape') {
    dismiss()
    return
  }
  if (k === 'KeyV' && s.zone === 'town' && !game.busy() && (!view || view === 'scenery')) {
    modal(view ? null : 'scenery')
    return
  }
  if (view) {
    if (view === 'talk' && (k === 'Enter' || k === 'Space')) {
      if (!cancelSpeech?.next?.()) dismiss()
      return
    }
    if (k === 'Enter' || k === 'Space') dismiss()
    else if ((k === 'KeyC' && view === 'cast') || (k === 'KeyL' && view === 'album')) modal(null)
    else if (k === 'ArrowRight' && view === 'cast') angle += PI / 4
    else if (k === 'ArrowLeft' && view === 'cast') angle -= PI / 4
    return
  }
  if (game.busy()) {
    if (k === 'Space') {
      game.advance()
      setPanels()
    }
    return
  }
  if (k === 'BracketLeft') {
    camOrbit = clamp(camOrbit - 0.1, -0.44, 0.44)
    return
  }
  if (k === 'BracketRight') {
    camOrbit = clamp(camOrbit + 0.1, -0.44, 0.44)
    return
  }
  if (k === 'Digit0') {
    camOrbit = 0
    return
  }
  if (k === 'KeyJ') {
    modal('diary')
    return
  }
  if (k === 'KeyC' || k === 'KeyL') {
    modal(k === 'KeyC' ? 'cast' : 'album')
    return
  }
  if (k === 'Digit1' || k === 'Digit2') {
    choose(k === 'Digit1' ? 0 : 1)
    return
  }
  if (k === 'ShiftLeft' || k === 'KeyR') {
    choose(0)
    game.dash(people[0])
    return
  }
  if (k === 'ShiftRight' || k === 'Slash') {
    choose(1)
    game.dash(people[1])
    return
  }
  for (const p of people) {
    const n = key[p.i].indexOf(k)
    if (n < 0) continue
    choose(p.i)
    held.add(k)
    if (n === 4) game.act(p)
    if (n === 5) game.pass(p)
  }
})
document.addEventListener('keyup', (ev) => {
  const k = ev.code
  held.delete(k)
  for (const p of people) if (k === key[p.i][4] && !p.work?.pointer) game.release(p)
})
function stop() {
  held.clear()
  for (const p of people) if (!p.work?.pointer) p.work = null
}
addEventListener('blur', stop)
document.addEventListener('visibilitychange', () => {
  pausedForTab = document.hidden
  if (pausedForTab) {
    stop()
    hush()
    movie.pause()
    wake(false)
  } else {
    last = performance.now()
    wake(!muted)
    if (liveVideo) movie.play().catch(() => {})
  }
})
$('room').onclick = (ev) => {
  if (game.busy() || view) return
  const r = stage.getBoundingClientRect()
  const x = ((ev.clientX - r.left) / r.width) * 2 - 1,
    y = 1 - ((ev.clientY - r.top) / r.height) * 2
  const ray = new T.Raycaster()
  ray.setFromCamera({ x, y }, e.cam)
  const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
  if (hit) game.walkTo(people[selected], null, hit)
}
$('room').ondblclick = () => {
  if (game.busy() || view) return
  game.dash(people[selected])
}
// Right-drag anywhere on the 3D stage to gently orbit the PerspectiveCamera and inspect 3D depth!
let dragOrbit = null
stage.addEventListener('contextmenu', (ev) => {
  if (view !== 'talk' && view !== 'album' && view !== 'diary') ev.preventDefault()
})
stage.addEventListener('pointerdown', (ev) => {
  if (ev.button === 2 && (!view || view === 'scenery')) {
    dragOrbit = { x: ev.clientX, start: camOrbit }
  }
})
addEventListener('pointermove', (ev) => {
  if (!dragOrbit) return
  camOrbit = clamp(dragOrbit.start + (ev.clientX - dragOrbit.x) * 0.0018, -0.44, 0.44)
})
addEventListener('pointerup', () => {
  dragOrbit = null
})
stage.addEventListener(
  'pointerdown',
  () => {
    wake(!muted)
  },
  true,
)
stage.addEventListener(
  'click',
  (ev) => {
    if (ev.detail) ev.target.closest('button')?.blur()
  },
  true,
)
document.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => modal(b.dataset.open)))
document.querySelectorAll('[data-player]').forEach(
  (b) =>
    (b.onclick = () => {
      const i = Number(b.dataset.player)
      if (selected !== i) choose(i)
      else game.pass(people[i])
    }),
)
$('silent').style.display = 'none'
$('sound').onclick = toggleSound
$('full').onclick = full
$('skip').onclick = () => {
  game.advance()
  setPanels()
}
$('stage').addEventListener('pointerup', (ev) => {
  if (!game.busy() && !view && people[selected].work?.pointer && ev.target?.closest('#marks, #bars, #bottom'))
    game.release(people[selected])
})
window.advanceTime = runFor
window.project_3d = project
window.render_game_to_text = () =>
  JSON.stringify({
    phase: s.phase,
    zone: s.zone,
    camera: e.cam.isPerspectiveCamera ? 'perspective' : 'orthographic',
    streetView: outside.fixedFrame ? 'painted' : 'diorama',
    shop: s.shop,
    setting: s.shop || (s.zone === 'town' ? 'quay' : 'room'),
    street: {
      served: s.servedAt > 0,
      flower: s.sewnAt > 0 ? s.fabric : null,
      developed: s.printAt > 0,
      bottle: s.sodaAt > 0,
      bell: s.pierBellAt > 0,
      wind: s.petalsAt > 0,
    },
    remaining: s.remaining,
    order: {
      loose: s.loose,
      rescued: s.rescued,
      wax: s.wax,
      paper: s.paper,
      sealed: s.sealed,
      heating: s.heating,
      waxTime: s.waxTime,
      water: s.water,
      duoSeal: s.duoSeal,
    },
    coop: {
      highFives: s.highFives,
      hotPasses: s.hotPasses,
      doubleSwaps: s.doubleSwaps,
    },
    favor: s.world.favor?.i,
    done: s.world.done,
    residents: s.world.people.map(({ i, name, room, x, z, intent, trust, mem }) => ({
      i,
      name,
      room: room || null,
      x,
      z,
      intent,
      trust,
      mem,
    })),
    overlay: view,
    active: selected,
    wish: s.id,
    needle: s.needle,
    crank: s.power,
    effects: s.effects,
    intelCount: ensureClueStore(s.world).length,
    outcomePreview: s.phase === 'arrange' ? evaluateWishOutcome(s).kind : null,
    lastOutcome: s.last?.outcome || null,
    pass: !!s.pass,
    passes: s.passes,
    mistakes: s.failed,
    photoTimer: s.countdown,
    letters: s.letters.map((r) => [r.id, r.effects]),
    bonus: game.unlocked(),
    elapsed: s.clock,
    toast: s.ttl ? s.notice : '',
    orientation: 'x increases right, z down the floor towards camera',
    players: people.map((p) => ({
      x: p.x,
      z: p.z,
      held: p.held,
      working: p.work,
      near: game.near(p)?.key,
      walking: p.route.length,
    })),
    stations: game
      .list()
      .filter((a) => a.key !== 'tag3' || game.unlocked())
      .map(({ key, x, z }) => ({ key, x, z })),
    frame,
  })
draw()
if (new URLSearchParams(location.search).has('town')) game.startOutside()
else if (new URLSearchParams(location.search).has('cast')) modal('cast')
else if (!readSetting('seen', false) || new URLSearchParams(location.search).has('intro')) modal('intro')
draw()
if (!controlled) requestAnimationFrame(loop)
