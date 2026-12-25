import { makeStreet, benches } from './street.js'
import { inventory, orderHint } from './shift.js'
import { shops, directions, recipients, journal } from './town.js'
import { prologue, journalPage, dialoguePage } from './pages.js'
import { T, group, box, ball, random, canvas, clamp, sin, cos, PI, TAU } from './craft.js'
import { employee } from './cast.js'
import { surface } from './render.js'
import { makeRoom, tag } from './workshop.js'
import { plaque, picture } from './paper.js'
import { actions, stations, byKey, wishes } from './story.js'
import { createGame } from './game.js'
import { wake, sound, hush, speak } from './sound.js'
import { mountBook } from './book.js'
import { workshopEffects } from './effects.js'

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
const { cam, gl } = e
const extras = workshopEffects(root)
const room = makeRoom(root),
  actors = [employee(e.scene, 0), employee(e.scene, 1)]
const castFloor = group(e.scene)
box(castFloor, 0xffeed1, 0, -0.078, 0, 60, 0.151, 60)
const toys = [0, 1, 2, 3].map((i) => tag(e.scene, i, 0.611))
const studio = benches(root, e.scene)
toys.push(...studio.objects)
const outside = makeStreet(e.scene)
let intro, chat, cancelSpeech
const cat = room.cat
e.scene.attach(cat.root)
const dust = new T.BufferGeometry(),
  motes = new Float32Array(3 * 56),
  rng = random(13)
for (let i = 0; i < 56; i++) motes.set([rng() * 14 - 7, rng() * 2 + 0.5, rng() * 8 - 4], i * 3)
dust.setAttribute('position', new T.BufferAttribute(motes, 3))
root.add(
  new T.Points(
    dust,
    new T.PointsMaterial({ size: 0.031, color: 0xffde6a, transparent: true, opacity: 0.84 }),
  ),
)
const burst = Array.from({ length: 30 }, (_, i) =>
  ball(root, [0xffcc5c, 0xffe0a4, 0xeb6252, 0xffffff][i % 4], 0, 0, 0, 0.041, 0.059, 0.016, 7),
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
function layout() {
  const show = view === 'cast'
  const town = s.zone === 'town' && !show
  root.visible = !show && !town
  outside.root.visible = town
  cat.root.visible = !town
  e.amb.color.set(town ? 0xb8c9ff : 0xffe0cf)
  e.key.color.set(town ? 0xffd4bc : 0xffe4c2)
  e.rim.intensity = town ? 1.81 : 1.34
  castFloor.visible = show
  e.scene.background = new T.Color(show ? 0xffedcd : town ? 0x263057 : 0x311b20)
  $('shade').style.opacity = show ? 0.26 : 1
  e.amb.intensity = show ? 1.99 : 1.54
  e.key.intensity = show ? 1.795 : 1.69
  if (show) {
    e.view(7.97, 0.81, 14)
    cat.root.scale.setScalar(1.58)
  } else {
    e.view(15.38, 0.961, 32)
    cat.root.scale.setScalar(1.287)
    cat.root.position.set(byKey.pet.x - 0.05, 0.651, byKey.pet.z - 0.06)
    cat.root.rotation.y = -0.369
  }
}
layout()
const screenVec = new T.Vector3()
function project(x, y, z) {
  screenVec.set(x, y, z).project(cam)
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
  door: [-2.54, 1.99, -3.47, 13.1, 13.4],
  screen: [1.56, 2.23, -3.46, 29.9, 13.5],
  wax: [byKey.wax.x, 0.772, 0.04, 8.8, 9.02],
  paper: [byKey.paper.x, 0.772, 0.04, 8.8, 9.02],
  desk: [0, 0.62, 4.84, 14.22, 7.93],
  diary: [-6.09, 0.98, 6, 9.6, 6.74],
  archive: [6.09, 0.98, 6, 9.6, 6.74],
  home: [0, 0.24, 4.9, 12, 4.76],
  florist: [-5.74, 1.5, -2.84, 21.5, 15.45],
  post: [5.74, 1.5, -2.84, 21.5, 15.45],
  pier: [0, 1.06, -2.87, 12.62, 8.58],
  tag0: [-6.51, 1.93, -3.01, 5.68, 8],
  tag1: [-5.6, 1.93, -3.01, 5.78, 8],
  tag2: [-4.67, 1.93, -3.01, 5.75, 8],
  tag3: [-3.865, 2, -3, 5.11, 7.31],
  needle: [-0.816, 1.439, -0.19, 11.14, 13.67],
  crank: [0.932, 1.103, -0.19, 10.74, 11.731],
  rain: [byKey.rain.x, 1.12, byKey.rain.z, 13.4, 12.39],
  wind: [6.216, 1.351, 0.82, 11.169, 13.48],
  lamp: [5.44, 1.717, -3.44, 12.31, 12.72],
  photo: [4.412, 0.882, 4.41, 10.747, 9.32],
  pet: [byKey.pet.x, 0.82, byKey.pet.z, 12.25, 9.6],
}
for (const a of [...stations, ...shops, ...s.world.people]) {
  const b = node('targets', 'spot', '<span class="star">✦</span><span class="hint"></span>', 'button')
  b.dataset.key = a.key
  b.setAttribute('aria-label', a.title)
  const citizen = a.key.startsWith('npc')
  if (citizen) b.classList.add('citizen')
  if (shops.includes(a) && a.key !== 'home') b.classList.add('shop')
  const [x, y, z, w, h] = zonesLayout[a.key] || [a.x, 0.93, a.z, 7.13, 13.29]
  place(b, ...project(x, y, z))
  b.style.width = w + 'cqw'
  b.style.height = h + 'cqw'
  b.onclick = () => {
    if (view || game.busy()) return
    game.walkTo(people[selected], a)
  }
  zones.push({ b, a, citizen, town: !stations.includes(a) })
}
for (let i = 0; i < 2; i++) {
  const zone = new T.Mesh(
    new T.RingGeometry(0.563, 0.591, 52),
    new T.MeshBasicMaterial({
      color: i ? 0x72f0ff : 0xff8268,
      transparent: true,
      opacity: 0.8,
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
place($('shutter'), ...project(0, 0, 2.24))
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
  text(
    $('recipe'),
    town
      ? w.favor
        ? '顺路 · ' + w.favor.title
        : '江岸　·　已办 ' + w.done.length + ' 件'
      : s.phase === 'arrange'
        ? items.map(([k, v]) => (v ? '✓ ' : '○ ') + k).join('　')
        : '',
  )
  if ($('emblem').firstChild !== questIcons[id]) $('emblem').replaceChildren(questIcons[id])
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
  text($('objective'), town ? '晚风镇' : s.sealed ? '送出心意' : overview)
  if (town) text($('chapter'), '江岸 · 实习生出勤')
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
  text($('shutter'), s.countdown ? String(Math.ceil(s.countdown)) : '')
  let sentence = s.ttl ? s.notice : ''
  if (!sentence && town && w.elapsed - w.since < 4.7) sentence = w.news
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
  for (const { a, b, citizen, town: street } of zones) {
    b.hidden = street !== town || (a.key === 'tag3' && !game.unlocked())
    if (b.hidden) continue
    if (street) {
      if (citizen) place(b, ...project(a.x, 0.947, a.z))
      const goal = s.sealed
        ? recipients[s.id]
        : w.favor && people.some((p) => p.held === 7)
          ? w.favor.to
          : null
      const dest =
        (citizen && goal === a.i) || (!citizen && w.favor && goal === null && a === shops[w.favor.source])
      b.firstChild.hidden = !dest
      b.classList.toggle('destination', !!dest)
      b.classList.add('named')
      text(b.lastChild, a.title)
      continue
    }
    const done =
      s.effects.includes(a.key) ||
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
    const label =
      a.key === 'pet' && s.loose
        ? '捡回信纸'
        : machine && !tuning
          ? s.sealed
            ? '寄信'
            : '留声机'
          : a.key === 'wax' && s.heating
            ? s.heating >= 3
              ? '取蜡 ' + Math.ceil(11 - s.heating) + '秒'
              : '加热中…'
            : a.key === 'desk' && s.paper && s.wax && s.effects.length
              ? '盖印封信'
              : a.title
    text(b.lastChild, label)
  }
  for (const q of people) {
    const j = q.i,
      [x, y] = project(q.x, 2.181, q.z)
    const { message, gauge } = bars[j]
    place(pins[j], x, Math.max(4, y))
    text(pins[j].lastChild, inventory(s, q.held))
    pins[j].classList.toggle('edge', x > 86)
    const ne = game.near(q)

    const hint =
      ne &&
      !q.work &&
      (game.ready(ne, q) ||
        ne.key === 'pet' ||
        (ne.key.startsWith('tag') && s.phase === 'pick') ||
        (tuning && ['needle', 'crank'].includes(ne.key)))
    if (hint && (selected === j || q.walk > 0 || q.held !== null)) {
      const msg = '<kbd>' + opKeys[j] + '</kbd>　' + game.hint(q, ne)
      if (message.innerHTML !== msg) message.innerHTML = msg
      const other = people[1 - j],
        crowded = Math.abs(other.x - q.x) < 2.13 && Math.abs(other.z - q.z) < 0.99
      const shift = crowded && j ? 5.86 : 0
      place(
        message,
        clamp(x, 10, 90),
        y < 19 || (x < 19 && y < 21) ? y + 27 + shift : Math.max(5, y - 6.64 - shift),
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
}
function flash() {
  $('flash').animate([{ opacity: 0.86 }, { opacity: 0 }], { duration: 470, easing: 'ease-out' })
}
function capture(width = 704) {
  const c = canvas(width, (width * 9) / 16)
  c.drawImage(gl.domElement, 0, 0, width, (width * 9) / 16)
  return c.canvas.toDataURL('image/jpeg', 0.78)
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
  sound(k)
  if (['pet', 'stamp', 'catch', 'finishFavor', 'effect'].includes(k)) smileUntil = s.t + 1.39
  if (k === 'door' || k === 'reset') {
    layout()
    held.clear()
    if (k === 'door') {
      const curtain = $('curtain')
      curtain.hidden = false
      curtain.animate([{ clipPath: 'inset(0)' }, { clipPath: 'inset(0 50%)' }], {
        duration: 490,
        easing: 'ease-in-out',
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
    const a = byKey[payload]
    blip = { t: s.t, x: a.x, z: a.z, key: payload, good: k === 'effect' }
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
  cancelSpeech?.()
  cancelSpeech = null
  held.clear()
  if (v !== null) {
    hush()
    game.halt()
    if (s.phase === 'film') movie.pause()
  }
  if (view === 'cast' || v === 'cast') {
    view = v
    layout()
  }
  view = v
  page = idx
  $('overlay').hidden = !v
  $('overlay').className = v === 'cast' ? 'book' : ''
  if (v === 'album') $('newmail').style.display = 'none'
  if (v === 'intro') {
    intro = prologue($('overlay'), leaveIntro, sound)
  } else if (v === 'diary') journalPage($('overlay'), s, onBook)
  else if (v === 'talk') cancelSpeech = dialoguePage($('overlay'), s, chat, chatOption)
  else if (v) mountBook($('overlay'), v, { s, idx, failedSave }, onBook)
  else {
    $('overlay').replaceChildren()
    if (s.phase === 'film' && liveVideo) movie.play().catch(() => {})
  }
  setPanels()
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
  const { n, p } = chat
  const action = {
    collect: '你把愿望牌交给了实习生。',
    stay: '实习生在身边陪伴。',
    ask: '实习生问你近况。',
    accept: '实习生答应帮你送东西。',
    give: '实习生已经把东西交给你。',
    cancel: '你准备亲自去送。',
  }[choice]
  const reply = game.answer(p, n, choice)
  cancelSpeech?.()
  if (s.phase === 'letter') {
    modal(null)
    return
  }
  cancelSpeech = dialoguePage($('overlay'), s, chat, chatOption, reply, action)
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
function draw3D() {
  const book = view === 'cast'
  for (const t of toys) t.visible = false
  for (const zone of labels) zone.visible = !book
  if (book) {
    cat.root.position.set(2.433, 0.02, 0.056)
    cat.root.rotation.y = angle - 0.301
    cat.pose(castTime, pose === 0 ? 0 : 1)
  } else if (s.zone === 'town') {
    outside.update(s)
  } else {
    const t = s.t
    studio.update(s)
    if (s.loose) {
      const letter = toys[4]
      const q = clamp((t - s.gust) / 1.2, 0, 1)
      letter.visible = true
      letter.position.set(-0.16 - 3.49 * q, 0.81 + sin(PI * q) * 1.75 + 0.19 * q, 4.83 - 0.123 * q)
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
    if (book) {
      g.position.set(i ? 0 : -2.364, 0, 0)
      g.rotation.y = angle + (i ? -0.214 : 0.238)
      animate(castTime, pose === 1 ? 0.93 : 0, pose === 2, false, castTime * 8 + i * 2, pose === 3 ? 1 : 0)
      if (pose === 2) item = i
      else item = null
    } else {
      labels[i].position.set(p.x, 0.021, p.z)
      labels[i].material.opacity = i === selected ? 0.85 : 0.5
      g.position.set(p.x, 0, p.z)
      g.rotation.y = p.angle
      animate(
        s.t,
        p.walk,
        p.held !== null,
        p.work !== null || s.t < toastTimer,
        p.stride,
        clamp((smileUntil - s.t) * 1.7, 0, 1),
        true,
      )
    }
    if (item !== null) {
      const o = toys[item]
      o.visible = true
      hand.getWorldPosition(o.position)
      hand.getWorldQuaternion(o.quaternion)
    }
  })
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
  e.render()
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
  else if (!view || view === 'cast') draw3D()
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
    if (!view || view === 'cast' || view === 'intro') runFor(Math.min(delta, 175))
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
  if (view) {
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
  ray.setFromCamera({ x, y }, cam)
  const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
  if (hit) game.walkTo(people[selected], null, hit)
}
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
window.render_game_to_text = () =>
  JSON.stringify({
    phase: s.phase,
    zone: s.zone,
    remaining: s.remaining,
    order: {
      loose: s.loose,
      rescued: s.rescued,
      wax: s.wax,
      paper: s.paper,
      sealed: s.sealed,
      heating: s.heating,
      waxTime: s.waxTime,
    },
    favor: s.world.favor?.i,
    done: s.world.done,
    residents: s.world.people.map(({ i, name, x, z, intent, trust, mem }) => ({
      i,
      name,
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
    pass: !!s.pass,
    passes: s.passes,
    mistakes: s.failed,
    photoTimer: s.countdown,
    letters: s.letters.map((r) => [r.id, r.effects]),
    bonus: game.unlocked(),
    elapsed: s.clock,
    toast: s.ttl ? s.notice : '',
    orientation: 'x increases right, z down the floor towards camera, machine at (0,-0.2)',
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
if (new URLSearchParams(location.search).has('cast')) modal('cast')
else if (!readSetting('seen', false) || new URLSearchParams(location.search).has('intro')) modal('intro')
draw()
if (!controlled) requestAnimationFrame(loop)
