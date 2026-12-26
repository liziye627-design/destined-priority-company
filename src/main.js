import { tagProps } from './rain-model.js'
import { rainControls } from './rain-ui.js'
import { isRaining, onStreet, pairDistance, umbrellaColors } from './rain.js'
import { theatre } from './reels/player.js'
import { benches } from './street.js'
import { makeStreet } from './lanes.js'
import { placeByKey, shopTargets } from './district.js'
import { inventory, orderHint } from './shift.js'
import { shops, directions, recipients, residents, roomLabel, journal, recordDuo, react3DMood } from './town.js'
import { prologue, journalPage, dialoguePage } from './pages.js'
import { mountDarkroomAlign, mountEnvelopeSlip, mountSodaChoice } from './minigames.js'
import { ARCADE_GAMES, evaluateQuests, recordArcadeResult, claimQuestReward, creditDuties, saveQuestProgress } from './quests.js'
import { mountRegister } from './register.js'
import { trackedDuty, goToDuty, missionStop } from './duties.js'
import { orderSave, restoreOrder } from './order-save.js'
import { shiftBook } from './shifts/controller.js'
import { mountQuestBoard } from './quest-ui.js'
import {
  mountNoodleCook,
  mountBouquetCraft,
  mountPhotoSnap,
  mountTailorStitch,
  mountPaperPlane,
  mountSharedUmbrella,
} from './arcade.js'
import { archive, openingCut, deliveryCut, filmKey, inTown, nextSceneHint } from './cuts.js'
import { projectionBook, screening } from './screening.js'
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
import { streetCast } from './residents/index.js'
import { crownHeight } from './residents/profiles.js'
import { surface } from './render.js'
import { makeRoom } from './workshop.js'
import { pocketCapsule } from './felt.js'
import { capsuleView } from './capsule-view.js'
import { plaque } from './paper.js'
import { warmWish, wishFrame } from './wish-art.js'
import { actions, stations, byKey, focusMark, wishes } from './story.js'
import { createGame } from './game.js'
import { deckSpots, deckStations, deckGoal, deckHint, jobs } from './voyage.js'
import { makeFerry, teaProp } from './ferry-model.js'
import { wake, sound, hush, speak } from './sound.js'
import { mountBook } from './book.js'
import { workshopEffects, motionEffects } from './effects.js'
import { LOVE_TRANSLATIONS, confessionScene, craftedLoveLines, escapeHtml } from './love.js'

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
    return true
  } catch {
    failedSave = true
    return false
  }
}
const game = createGame(saved(), cue, readSetting('town', [])),
  s = game.state,
  people = game.players
creditDuties(s)
const e = surface($('room'), false, () => view === 'capsule' ? capsule.draw() : view === 'shifts' ? shifts.draw() : e.render()),
  root = group(e.scene)
const { gl } = e
const extras = workshopEffects(root),
  motion = motionEffects(e.scene)
const room = makeRoom(root),
  actors = [employee(e.scene, 0), employee(e.scene, 1)]
const castFloor = group(e.scene)
const floor = box(castFloor, 0xead9bb, 0, -0.078, 0, 60, 0.151, 60)
const employeeFloor = floor.material
const albumFloor = new T.ShadowMaterial({ color: 0x5c3724, opacity: 0.19, depthWrite: false })
const tagModel = tagProps(e.scene, actors)
const neighbors = streetCast(e.scene)
const toys = [0, 1, 2, 3].map((i) => pocketCapsule(e.scene, i))
const studio = benches(root, e.scene)
toys.push(...studio.objects)
toys[9] = teaProp(e.scene)
let ferryModel = null
const outside = makeStreet(e)
let streetPrint = null
let rainExposure = null
let deckPrint = null
let sceneryTime = 0
let intro, chat, cancelSpeech, capsule
const screenings = archive(readSetting('cinema.v1', null), s.delivered)
const shifts = shiftBook({
  game, surface:e, root, overlay:$('overlay'), read:readSetting, write:storeSetting,
  modal, checkpoint, screenings, sound, flash, selected:()=>selected,
})
let theatrePlayer = null
let scenePlayer = null, rerun = null, replaying = false
let sealRitual = null, confessState = null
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
function voice(line, speaker) {
  if (!controlled && !muted && !liveVideo) speak(line, speaker)
}
function voiceWish(id) {
  const wish = wishes[id]
  voice(wish.line, wish.from)
}
const key = [
  ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyE', 'KeyQ'],
  ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Period'],
]
const opKeys = ['E', '↵']
const stage = $('stage')
const camTrack = { x: 0, y: 0.96, z: 1.22, w: 22.4, angle: 33, fov: 34, yaw: 0 }
let camOrbit = 0
const rainView = rainControls({
  hud: $('hud'), game, project, sound, held, choose, hit: neighbors.hitUmbrella,
  hitTag: tagModel.hit,
  enabled: () => !view && !game.busy(),
  cancelRoute: () => shifts.route.cancel(),
  portrait: printRainPhoto,
})
function sceneCamGoal() {
  if(!view && rainView.active())return rainView.camera()
  if (view === 'confess' && confessState) {
    const st = confessState.scene.stage
    return {
      x: st.x,
      y: st.camY,
      z: st.z + 0.55,
      w: st.camW,
      angle: st.camAngle,
      fov: 30,
      yaw: sin(confessState.time * 0.28) * 0.055,
    }
  }
  const [a, b] = people
  const mx = (a.x + b.x) * 0.5
  const mz = (a.z + b.z) * 0.5
  const spanX = Math.abs(a.x - b.x)
  const spanZ = Math.abs(a.z - b.z)
  if (s.zone === 'ferry') {
    return {
      x: clamp(mx * 0.05, -0.21, 0.21), y: 1.22, z: 0.16 + mz * 0.046,
      w: 18.72 + Math.abs(camOrbit) * 1.76, angle: 24, fov: 36, yaw: camOrbit * 0.66,
    }
  }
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
  if ((s.zone === 'town' || view === 'confess') && outside.fixedFrame) return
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
  drawTrackedCamera()
}
function drawTrackedCamera() {
  if ((s.zone === 'town' || view === 'confess') && outside.fixedFrame) return
  e.view(camTrack.w, camTrack.y, camTrack.angle, camTrack.z, camTrack.x, camTrack.fov, camTrack.yaw)
  // Keep crisp directional sunlight shadows centered around the active roaming camera focus!
  const sx = (s.zone === 'town' && !s.shop) || view === 'confess' ? camTrack.x : 0
  const sz = (s.zone === 'town' && !s.shop) || view === 'confess' ? camTrack.z : 0
  e.key.position.set(sx - 12.5, 18.5, sz + 11.5)
  e.key.target.position.set(sx, 0, sz)
  e.key.target.updateMatrixWorld()
}
function layout(resumeCamera = false) {
  const show = view === 'cast'
  const album = show && page > 0
  const confessing = view === 'confess'
  const town = (s.zone === 'town' && !show) || confessing
  const aboard = s.zone === 'ferry' && !show && !confessing
  if (aboard) ferryModel ??= makeFerry(e.scene)
  if (ferryModel) ferryModel.root.visible = aboard
  root.visible = !show && !town && !aboard
  outside.root.visible = town
  cat.root.visible = !town && !album && !aboard
  stage.dataset.place = aboard ? 'ferry' : town ? (confessing ? 'quay' : s.shop || 'quay') : ''
  stage.classList.toggle('in-town', town || aboard)
  stage.classList.toggle('aboard', aboard)
  stage.classList.toggle('sunlit-town', town && !!outside.sunlit)
  const streetName = outside.sunlit ? '晚风镇，晴日海滨小镇' : '晚风镇，临江老街'
  $('room').setAttribute('aria-label', town ? (s.shop && !confessing ? placeByKey[s.shop].title : streetName) : '愿望阁，江边的木质阁楼')
  e.scene.environmentIntensity = 0.34
  e.rim.color.set(0xcbe8ff)
  e.fill.intensity = 0.16
  e.amb.color.set(show ? 0xfff6e8 : town ? 0xe4f5ff : 0xeef6ff)
  e.amb.groundColor.set(show ? 0xd9b58a : town ? 0xc7bd94 : 0xc99666)
  e.key.color.set(town ? 0xfff0cc : 0xffe9c2)
  e.rim.intensity = show ? 0.42 : town ? 0.56 : 0.46
  castFloor.visible = show
  floor.material = album ? albumFloor : employeeFloor
  e.scene.background = new T.Color(show ? 0xede0c6 : town ? (outside.sunlit ? 0x7bc4ee : 0x112b4e) : 0xe8d5ad)
  e.scene.fog = show ? null : town ? null : new T.Fog(0xefe0be, 38, 108)
  $('shade').style.opacity = show ? 0.12 : confessing ? 0.22 : 0.88
  e.amb.intensity = show ? 1.05 : town ? 1.08 : 0.96
  e.key.intensity = show ? 1.54 : town ? 1.72 : 1.58
  if (aboard) {
    $('room').setAttribute('aria-label', '晚风号轮渡，船舱与甲板')
    e.scene.background = new T.Color(0xfac5a3)
    e.scene.fog = new T.Fog(0x8591bd, 23, 64)
    e.amb.color.set(0xe5efff)
    e.amb.groundColor.set(0xc79273)
    e.amb.intensity = 1.08
    e.key.color.set(0xffdfb5)
    e.key.intensity = 1.83
    e.rim.intensity = 0.87
    $('shade').style.opacity = 0.33
    if (resumeCamera) drawTrackedCamera()
    else applySceneCam(0)
  } else if (town) {
    outside.layout(confessing ? null : s.shop, confessing ? confessState.scene.stage : null)
    // The book temporarily takes over the camera. Resume at the same frame,
    // even if opened during the smooth transition through a doorway.
    if (resumeCamera && !confessing) drawTrackedCamera()
    else applySceneCam(0)
    $('shade').style.opacity = confessing ? 0.22 : outside.fixedFrame ? 0.42 : outside.sunlit ? 0.24 : 0.38
  } else if (show) {
    e.key.position.set(-12.5, 18.5, 11.5)
    e.key.target.position.set(0, 0, 0)
    e.key.target.updateMatrixWorld()
    if (album) {
      e.view(6.52, 0.922, 8, 0, 0, 23)
      e.scene.background.set(0xf8edd9)
      e.fill.intensity = 0.34
      e.rim.intensity = 0.81
    } else e.view(7.45, 0.88, 12, 0, 0, 26, 0)
    cat.root.scale.setScalar(1.44)
  } else {
    if (resumeCamera) drawTrackedCamera()
    else applySceneCam(0)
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
  game.setActivePlayer(i)
  document.querySelectorAll('.keys').forEach((btn, n) => btn.classList.toggle('active', n === i))
  renderBottomKeys()
}
let playMode = 'coop'
let coachDismissed = false
let coachSig = ''
function renderBottomKeys() {
  const red = document.querySelector('.keys.red')
  const blue = document.querySelector('.keys.blue')
  if (!red || !blue) return
  if (playMode === 'solo') {
    const activeHtml = '<i>' + (selected + 1) + '</i><kbd>WASD/↑←↓→</kbd>走 <kbd>E/空格</kbd>互动 <kbd>Q</kbd>抛 <kbd>Tab</kbd>切人'
    const buddyHtml = '<i>' + (2 - selected) + '</i>搭档自动协防 · 点此或按 <kbd>Tab</kbd> 接管'
    red.innerHTML = selected === 0 ? activeHtml : buddyHtml
    blue.innerHTML = selected === 1 ? activeHtml : buddyHtml
  } else {
    red.innerHTML = '<i>1</i><kbd>WASD</kbd>走 <kbd>E</kbd>互动 <kbd>Q</kbd>抛 <kbd>Shift</kbd>冲'
    blue.innerHTML = '<i>2</i><kbd>↑←↓→</kbd>走 <kbd>↵</kbd>互动 <kbd>.</kbd>抛 <kbd>/</kbd>冲'
  }
}
function setPlayMode(mode, { announce = false } = {}) {
  playMode = mode === 'solo' ? 'solo' : 'coop'
  game.setPlayMode(playMode)
  game.setActivePlayer(selected)
  if (!controlled) storeSetting('playMode.v1', playMode)
  document.body.dataset.playMode = playMode
  const btn = $('modeBtn')
  if (btn) {
    btn.textContent = playMode === 'solo' ? '👤 单人' : '👥 双人'
    btn.title = playMode === 'solo'
      ? '当前：单人模式（WASD/方向键统一控制 · Tab 切人 · 搭档自动协防）· 点击切换或看引导'
      : '当前：双人同屏模式（红帽 WASD+E+Q / 蓝帽 方向键+↵+.）· 点击切换或看引导'
  }
  renderBottomKeys()
  coachSig = ''
  if (announce) {
    sound('latch')
    game.say(
      playMode === 'solo'
        ? '已切换为【单人模式】：WASD 与方向键均可走动，E/空格互动，Tab 随时切换红帽/蓝帽，搭档会自动协防！'
        : '已切换为【双人同屏模式】：红帽 WASD+E+Q，蓝帽 方向键+回车+.，一起胡闹协作吧！',
      4.2,
    )
  }
}
function mountWelcomeModal(el) {
  const isSolo = playMode === 'solo'
  el.innerHTML = `<section class="welcome-modal" id="welcomeModal" role="dialog" aria-label="选择游玩模式与上手引导">
    <button type="button" class="close" data-w-close aria-label="关闭">×</button>
    <div class="wm-head">
      <div class="wm-kicker">DESTINY CO., LTD. · 命中注定有限公司</div>
      <h2>选择今晚的值班模式 · 30 秒上手引导</h2>
      <p>随时可以点击右上角 <b>👤 单人 / 👥 双人</b> 胶囊无缝切换，进度与存档完全互通。</p>
    </div>
    <div class="wm-modes">
      <button type="button" class="wm-mode-card${isSolo ? ' picked' : ''}" data-pick-mode="solo">
        <div class="wm-mode-top">
          <span class="wm-icon">👤</span>
          <div>
            <strong>单人模式</strong>
            <em>独玩 / 评委快速试玩推荐</em>
          </div>
          <span class="wm-badge">${isSolo ? '当前已选' : '选择'}</span>
        </div>
        <ul>
          <li><b>一套按键全掌控</b>：<code>WASD</code> 或 <code>方向键</code> 均可走动，<code>E / 空格 / 鼠标点击</code> 互动</li>
          <li><b>一键切换主角</b>：按 <code>Tab</code> 或点击底部角色条随时切换红帽 / 蓝帽</li>
          <li><b>智能搭档协防</b>：调留声机、捡回被风吹跑的信纸、按快门时，另一位搭档会自动帮你出手！</li>
        </ul>
        <span class="wm-start-cta">👤 以单人模式开始值班　›</span>
      </button>
      <button type="button" class="wm-mode-card${!isSolo ? ' picked' : ''}" data-pick-mode="coop">
        <div class="wm-mode-top">
          <span class="wm-icon">👥</span>
          <div>
            <strong>双人同屏模式</strong>
            <em>胡闹厨房式同键盘默契协作</em>
          </div>
          <span class="wm-badge">${!isSolo ? '当前已选' : '选择'}</span>
        </div>
        <ul>
          <li><b>P1 红帽实习生</b>：<code>WASD</code> 走动 · <code>E</code> 互动 · <code>Q</code> 抛接 · <code>Shift</code> 冲刺</li>
          <li><b>P2 蓝帽实习生</b>：<code>↑←↓→</code> 走动 · <code>Enter</code> 互动 · <code>.</code> 抛接 · <code>/</code> 冲刺</li>
          <li><b>双人专属默契</b>：跨台抛接热蜡、同屏抢伞对抗、晚风号双舷接灯传茶、双人盖印与天台合拍！</li>
        </ul>
        <span class="wm-start-cta coop">👥 以双人同屏开始值班　›</span>
      </button>
    </div>
    <div class="wm-guide">
      <div class="wm-guide-title">✦ 三步玩懂《命中注定有限公司 · 晚风镇》</div>
      <div class="wm-steps">
        <div class="wm-step">
          <i>1</i>
          <div><b>扭一颗心愿</b><span>点击左上角【心愿扭蛋机】选单 → 放进中间【留声机】调唱针 &amp; 摇发条听故事</span></div>
        </div>
        <div class="wm-step">
          <i>2</i>
          <div><b>造景 · 熬蜡封信</b><span>窗边布置小雨/纸飞机/花灯/合照 → 右取纸、左煮蜡 → 下方盖印寄信（可塞亲笔纸条）</span></div>
        </div>
        <div class="wm-step">
          <i>3</i>
          <div><b>下楼逛 3D 晚风镇</b><span>点【圆窗】逛 4 家 3D 室内店，按 <code>Y</code> 雨中共伞、<code>G</code> 登轮渡、<code>K</code> 玩 7 款小游戏</span></div>
        </div>
      </div>
    </div>
    <div class="wm-foot">
      <label class="wm-coach-opt"><input type="checkbox" id="wmCoachToggle" ${!coachDismissed ? 'checked' : ''}> 开启实机底部动态新手引导条（随步骤自动提示下一处去哪）</label>
      <span class="wm-hotkeys">快捷键：<code>N</code> 八班主线 · <code>K</code> 任务与小游戏 · <code>C</code> 3D 人物志 · <code>B</code> 互动剧场</span>
    </div>
  </section>`

  const coachCheck = el.querySelector('#wmCoachToggle')
  const finishWelcome = (chosenMode) => {
    coachDismissed = !coachCheck.checked
    if (!controlled) {
      storeSetting('onboarded.v1', true)
      storeSetting('coachOff.v1', coachDismissed)
    }
    if (chosenMode) setPlayMode(chosenMode, { announce: true })
    else coachSig = ''
    modal(null)
    draw()
  }
  el.querySelectorAll('[data-pick-mode]').forEach((card) => {
    card.onclick = () => finishWelcome(card.dataset.pickMode)
  })
  el.querySelector('[data-w-close]').onclick = () => finishWelcome(null)
}
function updateOnboardCoach() {
  const host = $('onboardCoach')
  if (!host) return
  if (controlled || coachDismissed || view || game.busy() || outside.fixedFrame || (s.ttl > 0 && s.notice)) {
    host.hidden = true
    return
  }
  let stepNo = 1
  let badge = '新手引导 1/5'
  let msg = ''
  let actLabel = ''
  let actFn = null

  if (s.zone === 'room') {
    const hasWish = people.some((p) => p.held !== null && p.held < 4)
    if (s.phase === 'pick') {
      if (!hasWish && !s.delivered.length) {
        stepNo = 1
        badge = '引导 1/5 · 接心愿'
        msg = '点击左上角【心愿扭蛋机】（或走近按互动键），扭出第一封心愿委托！'
        actLabel = '走去扭蛋机 ›'
        actFn = () => game.walkTo(people[selected], byKey.dispenser)
      } else if (hasWish) {
        stepNo = 2
        badge = '引导 2/5 · 放留声机'
        msg = '捧着心愿走到中间【留声机】放下，准备聆听寄件人的小故事！'
        actLabel = '走去留声机 ›'
        actFn = () => game.walkTo(people[selected], byKey.needle)
      } else {
        stepNo = 5
        badge = '引导 5/5 · 自由探索'
        msg = '已送达首单！可继续扭新心愿，或点【圆窗】下楼逛 3D 晚风镇 4 家小店、玩 7 款小游戏！'
        actLabel = '下楼去晚风镇 ›'
        actFn = () => game.walkTo(people[selected], byKey.door)
      }
    } else if (s.phase === 'tune') {
      stepNo = 3
      badge = '引导 3/5 · 调唱针与摇发条'
      msg =
        playMode === 'solo'
          ? '单人协防已就绪：按住互动键在金区松手调唱针（或摇发条），搭档会自动帮你转另一端！'
          : '双人配合：左端按住互动键在金区松手调唱针，右端持续按住转满发条！'
      actLabel = s.needle ? '去转右摇柄 ›' : '去调左唱针 ›'
      actFn = () => game.walkTo(people[selected], s.needle ? byKey.crank : byKey.needle)
    } else if (s.phase === 'arrange') {
      stepNo = 4
      badge = '引导 4/5 · 造景与封信'
      if (s.id === 0 && !s.effects.includes('rain')) {
        badge = '引导 4/5 · 先开下雨'
        msg = '去左侧【云雨工坊】先下一场晚风小雨（陈屿和林夏会各自撑一把伞）！'
        actLabel = '去左侧下雨 ›'
        actFn = () => game.walkTo(people[selected], byKey.rain)
      } else if (s.id === 0 && s.effects.includes('rain') && !s.effects.includes('wind') && !s.sharedUmbrella) {
        badge = '引导 4/5 · 电扇吹飞多余的伞！'
        msg = '下雨啦！两人各撑一把伞——快去右侧【电扇吹风】把多余蓝伞吹飞，让他们共撑同一把伞！'
        actLabel = '去右侧电扇吹风 ›'
        actFn = () => game.walkTo(people[selected], byKey.wind)
      } else if (!s.effects.length) {
        msg = '先在窗边布置至少一种风景（小雨 / 电扇吹风 / 花灯 / 合照），再取纸煮蜡封信！'
        actLabel = '去窗边唤小雨 ›'
        actFn = () => game.walkTo(people[selected], byKey.rain)
      } else if (!s.paper) {
        msg = (s.id === 0 && s.sharedUmbrella ? '☔ 蓝伞吹飞啦，两人共撑同一把伞♥ ' : '风景已入画！') + '去右侧取信纸、左侧煮封蜡，放到下方封信台即可盖印寄出！'
        actLabel = '去右侧取信纸 ›'
        actFn = () => game.walkTo(people[selected], byKey.paper)
      } else if (!s.wax) {
        msg = '信纸就位！去左侧点燃蜡炉（煮满 3 秒可取，小心别糊锅），送到下方封信台！'
        actLabel = '去左侧煮封蜡 ›'
        actFn = () => game.walkTo(people[selected], byKey.wax)
      } else if (!s.sealed) {
        msg = '材料齐啦！走到下方【封信台】按下火漆印章（也可点左下方塞句亲笔纸条进信封）！'
        actLabel = '去封信台盖印 ›'
        actFn = () => game.walkTo(people[selected], byKey.desk)
      } else {
        msg = '火漆印妥！用【留声机】寄出，或点圆窗下楼亲手递给收件人！'
        actLabel = '去留声机寄信 ›'
        actFn = () => game.walkTo(people[selected], byKey.needle)
      }
    }
  } else if (s.zone === 'town') {
    stepNo = 5
    badge = s.shop ? '3D 室内小店引导' : '3D 晚风镇漫游引导'
    msg = s.shop
      ? '与店内街坊聊天可聊出「心意信息素」线索，左侧还可直接开玩本店专属小游戏！走回门口光垫即可出店。'
      : '走近 4 家小店招牌自动进店；按 Y 唤起 3D 细雨体验两把伞→同撑一伞，按 G 登晚风号，按 K 玩 7 款小游戏！'
    actLabel = '切换单/双人'
    actFn = () => modal('welcome')
  } else if (s.zone === 'ferry') {
    stepNo = 5
    badge = '晚风号轮渡值班'
    msg = '找甲板中央的周野接单：接亮左右舷灯、趁热传茶给祝岚、或一起进白圈拍合影；按 G 下船回岸上。'
    actLabel = '切换单/双人'
    actFn = () => modal('welcome')
  }

  if (!msg) {
    host.hidden = true
    return
  }
  host.hidden = false
  const sig = stepNo + '|' + playMode + '|' + badge + '|' + msg + '|' + actLabel
  if (sig === coachSig) return
  coachSig = sig
  host.innerHTML =
    `<span class="oc-badge">${badge}</span>` +
    `<span class="oc-msg">${escapeHtml(msg)}</span>` +
    (actLabel ? `<button type="button" class="oc-act" data-oc-act>${escapeHtml(actLabel)}</button>` : '') +
    `<button type="button" class="oc-close" data-oc-close title="收起新手引导">×</button>`
  const aBtn = host.querySelector('[data-oc-act]')
  if (aBtn && actFn) aBtn.onclick = actFn
  host.querySelector('[data-oc-close]').onclick = () => {
    coachDismissed = true
    if (!controlled) storeSetting('coachOff.v1', true)
    host.hidden = true
  }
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
  dispenser: [byKey.dispenser.x, 2.13, -5, 13.5, 13.5],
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
for (const a of [...stations, ...shops, ...shopTargets, ...s.world.people, game.ferry.board, ...deckStations]) {
  const b = node('targets', 'spot', '<span class="star">✦</span><span class="hint"></span>', 'button')
  b.dataset.key = a.key
  b.setAttribute('aria-label', a.title)
  const citizen = a.key.startsWith('npc')
  if (a.deck) b.classList.add('on-deck')
  if (a.key === 'board') b.classList.add('landing')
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
  // Work in cqw, including the vertical axis. The centre of the unshifted
  // tag is 73% of the 7.33 cqw hit target minus half the tag height up.
  const offset = 4.43
  if (nameCenters && !s.shop) {
    const [vx, vy, vz, width, height] = outside.anchors.vendor
    const [x, y] = project(vx, vy, vz)
    position.push({ x, top: y * 9 / 16, dx: width / 2 + 2.2, dy: height * 9 / 32 + 1.55 })
  }
  for (const n of ordered) {
    const [x, y] = project(n.x, 0.87, n.z)
    const base = y * 9 / 16 - offset
    const height = onStreet(s) && isRaining(s) && n.i < 2 && s.rainMeet?.taken !== n.i ? 2.67 : crownHeight(n)
    const crown = project(n.x, height + neighbors.elevation(n.i), n.z)[1] * 9 / 16
    let top = Math.min(base, crown - 1.31)
    position.sort((a, b) => b.top - a.top)
    for (const other of position) {
      const gap = other.dy ?? (nameCenters ? 2.44 : 2.19)
      if (Math.abs(x - other.x) < (other.dx ?? 4.42) && Math.abs(top - other.top) < gap) top = other.top - gap
    }
    position.push({ x, top })
    if (nameCenters) nameCenters.push([x, top * 16 / 9, 'name'])
    // A raised name can cover a painted shop sign while a second resident
    // passes the door. Let that part of the label pass clicks to the sign.
    const overSign = outside.fixedFrame && !s.shop && shops.some(({ key, bounds }) => {
      if (key === 'home') return false
      const [cx, cy, w, h] = bounds
      const yPct = top * 16 / 9
      return Math.abs(x - cx) < w / 2 + 2.3 && yPct >= cy - h / 2 - 2.3 && yPct <= cy + 2.3
    })
    lifts[n.i] = { amount: (base - top).toFixed(2) + 'cqw', overSign }
  }
  return lifts
}
function updateHUD() {
  shifts.pinText()
  const p = people[selected],
    pair = people[1 - selected]
  const carrier = [p, pair].find((a) => a.held != null && a.held < 4)
  const id = s.id ?? carrier?.held ?? (s.pass?.a < 4 ? s.pass.a : 0) ?? 0
  const aboard = s.zone === 'ferry'
  const town = s.zone === 'town',
    w = s.world
  const seconds = Math.ceil(s.remaining || 0)
  const clock = $('clock')
  text(
    clock,
    s.remaining == null
      ? ''
      : seconds
        ? (s.clockHushed ? '☾ 慢慢走 · 船会等你　' : '末班轮渡　') +
          Math.floor(seconds / 60) +
          '∶' +
          String(seconds % 60).padStart(2, '0')
        : '清晨补寄',
  )
  clock.classList.toggle('hurry', !s.clockHushed && seconds > 0 && seconds <= 25)
  clock.classList.toggle('slow', !!s.clockHushed && seconds > 0)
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
  const emblem = aboard ? outside.icons.quay : town && s.id === null && !carrier ? outside.icons[s.shop || 'quay'] : questIcons[id]
  if ($('emblem').firstChild !== emblem) $('emblem').replaceChildren(emblem)
  const overview =
    s.phase === 'pick'
      ? carrier || s.pass
        ? '传递心愿'
        : '扭一颗心愿'
      : s.phase === 'tune'
        ? '上班 · 听心愿'
        : s.effects.length
          ? '译出「我爱你」'
          : '翻译「我爱你」'
  text($('chapter'), s.phase === 'pick' ? '愿望阁 · 江城' : '第 ' + String(id + 1).padStart(3, '0') + ' 封信')
  text($('objective'), town ? (s.shop ? placeByKey[s.shop].title : '晚风镇') : s.sealed ? '送出「我爱你」' : overview)
  if (town) text($('chapter'), s.shop ? '晚风镇　·　店内' : '2000 年 7 月　·　江岸')
  if (aboard) {
    const v = w.voyage
    const job = jobs.find(j => j.id === v.active)
    text($('chapter'), '晚风号　·　船票 ' + v.stamps.length + ' / 3')
    text($('objective'), job?.title || (v.stamps.length === 3 ? '江心灯会' : '轮渡甲板'))
    text(clock, s.remaining === 0 ? '清晨班船' : s.remaining != null ? '岸上暂停　' + seconds + '秒' : '')
    clock.classList.remove('hurry', 'slow')
    const task = v.active || s.deck.free
    text($('recipe'), s.deck.timer ? (task === 'tea' ? '茶温' : task === 'photo' ? '快门' : '接灯') +
      '　' + Math.ceil(s.deck.timer) + ' 秒' : v.ready ? '完成 · 去盖章' : s.sealed ? '船邮筒可投信' : '晚风镇　⇄　江心')
  }
  const tuning = s.phase === 'tune'
  let guide = ''
  if (s.phase === 'pick')
    guide = carrier
      ? carrier.pending === byKey.needle || carrier.pending === byKey.crank
        ? '去留声机上班 · ' + (carrier.i ? '方向键' : 'WASD') + ' 可改道'
        : '把扭蛋放进留声机，或传给搭档'
      : game.unlocked() && !s.delivered.includes(3)
        ? '扭蛋机里有一颗星光扭蛋，写着你们的名字'
        : '点左上角的扭蛋机，听听今天的心愿'
  else if (tuning)
    guide = s.needle
      ? '到右侧持续转动摇柄'
      : s.power >= 1
        ? '到左侧对准唱针，金色区内松手'
        : '左边调唱针，右边摇手柄'
  else if (s.phase === 'arrange') guide = orderHint(s)
  if (town) guide = directions(s)
  if (aboard) {
    const v = w.voyage
    const j = jobs.find(item => item.id === (v.active || s.deck.free))
    guide = v.ready ? '回到周野身边，交班盖章' : j ? j.steps[s.deck.timer ? 1 : 0]
      : v.stamps.length === jobs.length ? '再拍合影、放河灯或找周野看纪念票' : '找周野接委托，或从舷梯下船'
  }
  if (!town && !aboard && s.phase === 'pick' && !carrier) {
    if (s.pass && s.pass.a < 4) {
      const { a, b, to } = s.pass
      guide = b !== null && b < 4
        ? '交换心愿 · ' + wishes[a].name + ' ↔ ' + wishes[b].name
        : wishes[a].name + ' → ' + (to ? '蓝帽' : '红帽')
    } else if (w.favor) guide = '出门 · ' + directions(s)
  }
  if (s.countdown) guide = '快门倒数　' + Math.ceil(s.countdown) + ' 秒　·　进光圈或找饭团'
  const duty = trackedDuty(s)
  const snap = evaluateQuests(s)
  const pinned = !duty && snap.active?.id === w.quests.pinned ? snap.active : null
  const next = duty?.next || missionStop(s, pinned?.action)
  if (duty && (!aboard || duty.id.startsWith('wish/') || duty.id.startsWith('favor/')) && duty.next?.hint)
    guide = duty.next.hint
  if (pinned) guide = pinned.canClaim ? '任务完成，打开看板领奖' : next?.hint || pinned.action.label
  const canFollow = !!next?.key || !!pinned || aboard
  $('guide').classList.toggle('signpost', canFollow)
  $('guide').title = canFollow ? '前往下一处 · H' : '打开值班单'
  text($('guide'), guide)
  $('shutter').hidden = !s.countdown
  if (s.countdown) place($('shutter'), ...project(focusMark.x, 0, focusMark.z))
  text($('shutter'), s.countdown ? String(Math.ceil(s.countdown)) : '')
  let sentence = s.ttl ? s.notice : ''
  if (!sentence && town && !s.shop && w.since > 0 && w.elapsed - w.since < 4.7) sentence = w.news
  if (!sentence && !town && !aboard && s.phase === 'pick' && !s.pass) {
    const j = carrier?.held
    if (j != null) {
      sentence = '「' + wishes[j].line + '」'
      if (heard !== j) {
        heard = j
        approach = s.t + 0.32
      } else if (s.t >= approach) {
        voiceWish(j)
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
  const edgeSlots = { left: 0, right: 0, top: 0 }
  const belowCamera = []
  for (const { a, b, citizen, town: street } of zones) {
    b.hidden = !active.includes(a)
    if (b.hidden) continue
    b.classList.toggle('route-goal', next?.key === a.key)
    if (a.key === 'board') {
      // Both actions share the pier. Keep the flag distinct even on the fixed painting.
      const pier = zones.find(item => item.a.key === 'pier').b
      const x = parseFloat(pier.style.left), y = parseFloat(pier.style.top)
      place(b, clamp(x + (x > 76 ? -11.9 : 11.9), 8, 92), clamp(y, 16, 79))
      text(b.lastChild, '登船 · G')
      b.firstChild.hidden = true
      continue
    }
    if (a.deck) {
      const [x, y] = project(a.x, a.height * 0.5, a.z)
      const [, top] = project(a.x, a.height, a.z)
      const spotlight = next?.key === a.key || (deckGoal(s) === a.key && (!next || !!w.voyage.active)) ||
        (w.voyage.active === 'light' && !w.voyage.ready && !s.deck.timer && a.key === 'starboard') ||
        (a.key === 'mailbox' && s.sealed)
      const operator = [p, pair].find(pl => nearby[pl.i] === a && !s.pass)
      const label = (operator ? opKeys[operator.i] + ' · ' : '') + deckHint(s, a.key)
      place(b, x, y)
      b.style.width = (a.key === 'purser' || a.key === 'land' ? 12.5 : a.key === 'frame' ? 10.4 : 8.1) + '%'
      b.style.height = Math.max(6.1, (y - top) * 2 + 1.5) + '%'
      b.classList.toggle('next-stop', spotlight)
      b.classList.toggle('on-duty', !!operator)
      b.firstChild.hidden = true
      text(b.lastChild, label)
      b.setAttribute('aria-label', label)
      centers.push([x, top - 2, 'name'])
      continue
    }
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
        b.style.setProperty('--lift', lifts[a.i]?.amount || '0cqw')
        b.lastChild.style.pointerEvents = lifts[a.i]?.overSign ? 'none' : ''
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
              belowCamera.push({ a, b })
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
      (a.key === 'pet' && !s.loose)
    const prop = ['door', 'archive', 'screen', 'diary'].includes(a.key)
    if (prop) lamp.hidden = true
    const workbench = ['wax', 'paper', 'desk'].includes(a.key)
    text(lamp, done || (a.key === 'wax' && s.wax) || (a.key === 'paper' && s.paper) ? '✓' : '✦')
    b.classList.toggle('done', done)
    b.classList.toggle(
      'named',
      a.key === 'door' ||
        (a.key === 'dispenser' && can && !nearby.includes(a)) ||
        (a.key === 'pet' && s.loose) ||
        (can &&
          !done &&
          !prop &&
          (workbench ||
            (tuning && machine && !nearby.includes(a)) ||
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
  // At the end of the pier every shop and the loft can be behind the camera.
  // Give all exits their own hit area in the same left-to-right order as the street.
  belowCamera.sort((a, b) => a.a.x - b.a.x)
  belowCamera.forEach(({ b }, i) => {
    const spacing = Math.min(14.5, 86 / belowCamera.length)
    place(b, 50 + (i - (belowCamera.length - 1) / 2) * spacing, 84.5)
  })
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
    const partner = markers[1 - j]
    const carryingWish = q.held != null && q.held < 4
    const together = carryingWish && Math.abs(x - partner.x) < 9 && Math.abs(pinY - partner.pinY) < 4.6
    // Two backs face the machine. Read the names on the outside of the hats.
    pins[j].classList.toggle('edge', together && x > 9 && x < 91 ? x < partner.x : x > 86)
    pins[j].classList.toggle('has-wish', carryingWish)
    pins[j].classList.toggle('boosted', q.boost > 0)
    const ne = nearby[j]

    const hint =
      ne &&
      !s.pass &&
      !q.work &&
      (game.ready(ne, q) ||
        ['pet', 'garden', 'bell'].includes(ne.key) ||
        (tuning && ['needle', 'crank'].includes(ne.key)))
    if (hint && !aboard && (selected === j || q.walk > 0 || q.held !== null)) {
      const msg = '<kbd>' + opKeys[j] + '</kbd>　' + game.hint(q, ne)
      if (message.innerHTML !== msg) message.innerHTML = msg
      const other = people[1 - j],
        crowded = Math.abs(other.x - q.x) < 2.13 && Math.abs(other.z - q.z) < 0.99
      const shift = crowded && j ? 5.86 : 0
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
      gauge.dataset.station = op.key
      const targetZone = op.key === 'lamp' && op.duo ? [0.36, 0.7] : a.target
      let gText = '转动摇柄　' + Math.floor(s.power * 100) + '%'
      if (targetZone) {
        const lv = op.level
        const inSweet = lv >= targetZone[0] && lv <= targetZone[1]
        const high = lv > targetZone[1]
        if (op.key === 'rain') {
          gText = inSweet ? '☂ 刚好共撑一伞！松手' : high ? '⛈ 下成暴雨啦!' : '☂ 接住小雨…'
        } else if (op.key === 'wind') {
          gText = inSweet ? '✈ 顺风起飞！放手' : high ? '🌪 风太大吹偏啦!' : '✈ 借一阵晚风…'
        } else if (op.key === 'lamp') {
          gText = op.duo
            ? inSweet
              ? '✦ 双人合推影子重合！'
              : '✦ 双人合推影子 · 稳'
            : inSweet
              ? '🏮 影子碰肩啦！松手'
              : high
                ? '🏮 影子错开了'
                : '🏮 推影子慢慢靠近…'
        } else {
          gText = op.pointer ? '金色区内再点一下' : '金色区内松手'
        }
      }
      text(gauge.firstChild, gText)
      const [band, mark] = gauge.lastChild.children
      const zone = targetZone || [0, s.power]
      band.style.left = 100 * zone[0] + '%'
      band.style.width = 100 * (zone[1] - zone[0]) + '%'
      mark.style.left = op.level * 100 + '%'
    }
  }
  rainView.update()
  updateSpecialBar()
  updateQuestTracker(snap)
  updateTownBubble()
  updateOnboardCoach()
}
let trackerCollapsed = true
let trackerSig = ''
let questToastTimer = 0
function showQuestToast(text) {
  const el = $('questToast')
  if (!el || !text) return
  el.textContent = text
  el.hidden = false
  clearTimeout(questToastTimer)
  questToastTimer = setTimeout(() => {
    el.hidden = true
  }, 4200)
}
function trackDuty(id) {
  s.world.tracked = id
  if (id && s.world.quests?.pinned) {
    s.world.quests.pinned = null
    saveQuestProgress(s.world.quests)
  }
  saveTown()
  trackerSig = ''
}
function followDuty(duty = trackedDuty(s)) {
  if (s.pass) {
    game.say('等东西落稳再出发。')
    return
  }
  if (duty?.next?.key) {
    if (view) modal(null)
    if (s.world.tracked !== duty.id) trackDuty(duty.id)
    const walker = goToDuty(game, duty, selected)
    if (walker !== false) choose(walker)
    return
  }
  if (!duty && s.world.quests?.pinned) {
    const q = evaluateQuests(s).active
    if (q?.id === s.world.quests.pinned) return q.canClaim ? modal('quests') : runQuestAction(q.action, q)
  }
  if (s.zone === 'ferry') {
    const next = missionStop(s, {type:'voyage'})
    const walker = goToDuty(game, {next}, selected)
    if (walker !== false) choose(walker)
  }
  else modal('register')
}
function runQuestAction(action, quest) {
  if (!action) return
  if (action.type === 'register') return modal('register')
  if (action.type === 'refreshTracker') {
    if (s.world.quests?.pinned) trackDuty('')
    trackerSig = ''
    updateQuestTracker()
    return
  }
  if (quest && !quest.isClaimed && (quest.id !== s.world.quests.pinned || s.world.tracked)) {
    s.world.quests.pinned = quest.id
    saveQuestProgress(s.world.quests)
    trackDuty('')
  }
  if (action.type === 'rainMeet') {
    modal(null)
    if (onStreet(s)) {
      if (!rainView.focus()) game.say('等手里的东西传完再来叫雨吧。')
    } else {
      const next=missionStop(s,action)
      const walker=goToDuty(game,{next},selected)
      if(walker!==false) choose(walker)
      game.say(next.hint)
    }
    return
  }
  if (action.type === 'arcadeTab') return modal('arcade')
  if (action.type === 'arcade' && action.game) return modal(action.game)
  if (action.type === 'slip' && s.zone === 'room') return modal('slip')
  const next = missionStop(s, action)
  if (!next) return
  if (view) modal(null)
  if (!next.key || s.pass) return game.say(s.pass ? '等东西落稳再出发。' : next.hint)
  if (next.duty) {
    // A parcel currently occupies the counter. Keep the larger quest pinned
    // so that its next step returns automatically after the handoff.
    s.world.tracked = next.duty
    saveTown()
  }
  const walker = goToDuty(game, {next}, selected)
  if (walker !== false) choose(walker)
}
function updateQuestTracker(snap = evaluateQuests(s)) {
  const host = $('questTracker')
  const badge = $('questBadge')
  if (!host) return
  if (badge) {
    badge.classList.toggle('on', snap.claimableCount > 0)
    text(badge, snap.claimableCount > 0 ? String(snap.claimableCount) : '')
  }
  if (snap.newlyCompleted.length && !controlled) {
    const q0 = snap.newlyCompleted[0]
    sound('latch')
    showQuestToast(`★ 任务达成：《${q0.title}》 +${q0.rewardXp} XP · 点任务板领奖！`)
  }
  const duty = trackedDuty(s)
  const active = duty ? {
    id: duty.id, title: duty.title, steps: duty.steps.map(([label, done]) => ({ label, done })),
    doneSteps: duty.steps.filter(([, done]) => done).length, totalSteps: duty.steps.length,
    action: { label: duty.next?.key ? '前往下一步' : '值班单' },
  } : snap.active
  if (!active || view || game.busy() || outside.fixedFrame || s.zone === 'ferry') {
    host.hidden = true
    return
  }
  host.hidden = false
  const nextStep = active.steps.find((st) => !st.done)
  const sig =
    (trackerCollapsed ? '1' : '0') +
    '|' +
    active.id +
    '|' +
    active.doneSteps +
    '/' +
    active.totalSteps +
    '|' +
    (active.canClaim ? 'C' : active.isClaimed ? 'D' : 'A') +
    '|' +
    snap.claimableCount +
    '|' +
    snap.rank.level +
    '|' +
    (nextStep?.label || '') + '|' + (active.action?.label || '')
  if (sig === trackerSig) return
  trackerSig = sig
  host.classList.toggle('collapsed', trackerCollapsed)
  const shortTitle = active.title.split('·')[0].trim()
  host.innerHTML =
    '<button type="button" class="qt-head" data-qt-toggle>' +
    '<span>📋 Lv.' +
    snap.rank.level +
    ' · ' +
    shortTitle +
    ' (' +
    active.doneSteps +
    '/' +
    active.totalSteps +
    ')</span>' +
    (snap.claimableCount ? '<em>可领 ' + snap.claimableCount + '</em>' : '') +
    '<i>' +
    (trackerCollapsed ? '▸' : '▾') +
    '</i></button>' +
    '<div class="qt-body">' +
    '<div class="qt-title">' +
    active.title +
    ' (' +
    active.doneSteps +
    '/' +
    active.totalSteps +
    ')</div>' +
    '<div class="qt-step">' +
    (active.canClaim
      ? '✦ 全部目标已达成！点下方领取奖励'
      : nextStep
        ? '○ ' + nextStep.label
        : '✓ 当前追踪已完成 · 打开任务板查看全部') +
    '</div>' +
    '<div class="qt-actions">' +
    (active.canClaim
      ? '<button type="button" class="qt-btn claim" data-qt-claim="' + active.id + '">✦ 领奖 +' + active.rewardXp + 'XP</button>'
      : '<button type="button" class="qt-btn" data-qt-go>▶ ' + (active.action?.label || '去执行').slice(0, 10) + '</button>') +
    '<button type="button" class="qt-btn alt" data-qt-board>任务/游戏</button>' +
    '</div></div>'
  host.querySelector('[data-qt-toggle]').onclick = () => {
    trackerCollapsed = !trackerCollapsed
    trackerSig = ''
    updateQuestTracker()
  }
  const claimBtn = host.querySelector('[data-qt-claim]')
  if (claimBtn) {
    claimBtn.onclick = () => {
      const res = claimQuestReward(s, claimBtn.dataset.qtClaim)
      if (!res) return
      sound('latch')
      showQuestToast(
        res.rankedUp
          ? `🎉 晋升 Lv.${res.rank.level} ${res.rank.title}！+${res.xpGained} XP · 📮+${res.stampsGained}`
          : `✦ 已领取《${res.quest.title}》奖励 +${res.xpGained} XP`,
      )
      trackerSig = ''
      updateQuestTracker()
    }
  }
  const goBtn = host.querySelector('[data-qt-go]')
  if (goBtn) goBtn.onclick = () => duty ? followDuty() : runQuestAction(active.action, active)
  const boardBtn = host.querySelector('[data-qt-board]')
  if (boardBtn) boardBtn.onclick = () => modal('quests')
}
let specialSig = ''
function updateSpecialBar() {
  const host = $('specialBar')
  if (!host) return
  const pills = []
  if (!view && !game.busy()) {
    const visit = shifts.local
    if (visit) pills.push({id:'visitShift',cls:'sp-gold',label:'回访 · '+visit.title+'　N'})
    if (s.zone === 'room' && s.phase === 'pick') {
      pills.push({ id: 'arcadeHall', cls: 'sp-gold', label: `🎮 ${ARCADE_GAMES.length} 款小游戏 · 任务看板 (K)` })
      if (shifts.lastPage && !shifts.route.trip && people.every(p=>p.held===null))
        pills.push({id:'afterShift',cls:'sp-mint',label:shifts.lastPage})
    } else if (s.zone === 'room' && s.phase === 'arrange' && s.id != null && s.id < 3) {
      if (shifts.job) pills.push({ id:'shiftWork', cls:s.detail?'sp-done':'sp-mint',
        label:(s.detail ? '✓ 重做 · ' : '双人 · ')+shifts.job+'　N' })
      if (s.id === 0 && !s.sealed && !s.sharedUmbrella) {
        pills.push({ id: 'play-sharedUmbrella', cls: 'sp-sky', label: '☔ 两把伞 · 同撑一伞' })
      }
      if (s.id === 0 && !s.sealed && !s.negativeAligned) {
        pills.push({ id: 'darkroom', cls: 'sp-gold', label: '🎞 暗房底片 · 拉回倒影' })
      }
      if (s.id === 1 && !s.sealed && s.effects.includes('flower') && !s.camelliaWax) {
        const holdingPetal = people.some((p) => p.held === 8)
        pills.push({
          id: 'petal',
          cls: 'sp-mint',
          label: holdingPetal ? '✿ 把山茶花瓣抛入蜡锅' : '✿ 摘白山茶花瓣入蜡锅',
        })
      }
      if (s.id === 2 && !s.sealed && !s.clockHushed) {
        pills.push({ id: 'hush', cls: 'sp-sky', label: '☾ 轻摇铜铃 · 让末班钟慢下来' })
      }
      pills.push({
        id: 'slip',
        cls: s.playerNote ? 'sp-done' : 'sp-ink',
        label: s.playerNote ? '✎ 已塞纸条：「' + s.playerNote.slice(0, 8) + (s.playerNote.length > 8 ? '…' : '') + '」' : '✎ 塞句小纸条进信封',
      })
    } else if (s.zone === 'town' && s.shop) {
      const gamePill = {
        noodles: ['play-noodleCook', 'sp-mint', '🍜 掌勺煮红烧面（小游戏）'],
        florist: ['play-bouquetCraft', 'sp-mint', '💐 扎白山茶花束（小游戏）'],
        post: ['play-photoSnap', 'sp-sky', '📷 江岸快门抓拍（小游戏）'],
        tailor: ['play-tailorStitch', 'sp-mint', '🧵 缝纫机嗒嗒走线（小游戏）'],
      }[s.shop]
      if (gamePill) pills.push({ id: gamePill[0], cls: gamePill[1], label: gamePill[2] })
      if (!s.world.assists?.[s.shop]) {
        const map = {
          noodles: ['soda', 'sp-gold', '🍊 偷偷递瓶汽水给许知'],
          florist: ['assist-florist', 'sp-gold', '🏷 悄悄撕掉白山茶价签'],
          post: ['assist-post', 'sp-gold', '📸 踩快门线偷拍合影'],
          tailor: ['assist-tailor', 'sp-ink', '🪡 把布花悄悄夹进围裙兜'],
        }[s.shop]
        if (map) pills.push({ id: map[0], cls: map[1], label: map[2] })
      }
    } else if (onStreet(s)) {
      const wet = isRaining(s)
      pills.push({id:'toggleRain',cls:wet?'sp-done':'sp-sky',label:wet?'放晴 · Y':'下一场雨 · Y'})
      pills.push({id:'rainMeet',cls:'sp-gold',label:s.rainMeet?.taken!=null?'邮差包 · 还伞':'借走一把伞'})
      pills.push({id:'rainTag',cls:'sp-mint',label:'搭档抢伞 · U'})
      if (!outside.fixedFrame) pills.push({ id: 'play-paperPlane', cls: 'sp-ink', label: '放晚风纸飞机' })
    }
  }
  const sig = pills.map((p) => p.id + ':' + p.label).join('|')
  if (sig === specialSig) return
  specialSig = sig
  host.innerHTML = pills
    .map((p) => '<button type="button" class="special-pill ' + p.cls + '" data-sp="' + p.id + '">' + escapeHtml(p.label) + '</button>')
    .join('')
  host.querySelectorAll('[data-sp]').forEach((btn) => {
    btn.onclick = () => {
      if (view || game.busy()) return
      const act = btn.dataset.sp
      if (act === 'arcadeHall') modal('arcade')
      else if (act === 'visitShift') shifts.visit()
      else if (act === 'afterShift') modal('shifts',{morning:true})
      else if (act === 'shiftWork') modal('shifts')
      else if (act === 'toggleRain') rainView.toggle()
      else if (act === 'rainMeet') runQuestAction({type:'rainMeet'})
      else if (act === 'rainTag') rainView.focus(true)
      else if (act === 'darkroom') modal('darkroom')
      else if (act === 'slip') modal('slip')
      else if (act === 'hush') game.hushClock()
      else if (act === 'petal') {
        const p = people[selected]
        game.walkTo(p, p.held === 8 ? byKey.wax : byKey.garden)
      } else if (act === 'soda') modal('sodaChoice')
      else if (act === 'assist-florist') game.shopAssist('florist')
      else if (act === 'assist-post') game.shopAssist('post')
      else if (act === 'assist-tailor') game.shopAssist('tailor')
      else if (act.startsWith('play-')) modal(act.slice(5))
    }
  })
}
let bubbleHost = null
let bubbleEl = null
let emoteEl = null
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
  emoteEl = document.createElement('div')
  emoteEl.className = 'npc-emote'
  emoteEl.hidden = true
  bubbleHost.appendChild(emoteEl)
  return bubbleHost
}
function updateTownBubble() {
  ensureBubbleHost()
  const show = s.zone === 'town' && !view && !game.busy()
  const here = show ? s.world.people.filter((n) => (n.room || null) === (s.shop || null)) : []
  if (!show || !here.length) {
    bubbleEl.hidden = true
    if (emoteEl) emoteEl.hidden = true
    return
  }
  const activeEmoteNpc = here.find((n) => n.emote && s.t < n.emote.until)
  if (emoteEl) {
    if (activeEmoteNpc) {
      const [ex, ey] = project(activeEmoteNpc.x, 2.38, activeEmoteNpc.z)
      if (ex >= 6 && ex <= 94 && ey >= 10 && ey <= 86) {
        emoteEl.hidden = false
        emoteEl.dataset.mood = activeEmoteNpc.emote.kind
        place(emoteEl, clamp(ex, 11, 89), clamp(ey - 1.8, 10, 72))
        text(emoteEl, activeEmoteNpc.emote.label)
      } else emoteEl.hidden = true
    } else emoteEl.hidden = true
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
  if (s.rainMeet && npc?.i < 2) return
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
// Keep a real exposure only for this unsealed order. Free play and a previous
// pair of umbrellas must not substitute a picture in another letter.
function rememberRainPhoto(chosen = false) {
  const m = s.rainMeet
  if (s.phase !== 'arrange' || s.id !== 0 || s.sealed || s.rainHolder == null || !rainView.active() ||
      s.umbrellaTag || m?.sharedAt == null || s.rainHolder !== 1 - m.taken ||
      s.t - m.sharedAt < 0.55 || pairDistance(s) > 1.18) return
  if (!chosen && rainExposure?.at === m.sharedAt) return
  rainExposure = { at: m.sharedAt, holder: s.rainHolder, url: capture(), chosen }
}
function printRainPhoto() {
  if (view || !rainView.active() || s.umbrellaTag || s.rainMeet?.sharedAt == null) return
  applySceneCam()
  draw3D(true, [])
  rememberRainPhoto(true)
  streetPrint = capture(1440)
  flash()
  sound('snap')
  modal('print', 1)
}
function keepShot(kind) {
  screens.push({ kind, url: capture(512) })
  if (screens.length > 7) screens.shift()
}
function rememberCut(key) {
  if (!key || screenings.seen.has(key)) return false
  screenings.seen.add(key)
  if (key === 'B22') screenings.callAfter = s.letters[0]?.no ?? 0
  storeSetting('cinema.v1', { seen: [...screenings.seen], callAfter: screenings.callAfter })
  return true
}
function showOnce(key) {
  if (view || !rememberCut(key)) return false
  modal('screening', key)
  return true
}
function revisit(key) {
  if (key === 'intro') modal('intro')
  else if (key.startsWith('film')) modal('rerun', Number(key.slice(4)))
  else modal('screening', key)
}
// Replays share the projector, never the live order's clock or advance().
function endProjection() {
  if (rerun) modal('archive')
  else if (s.phase === 'film') game.advance()
  setPanels()
}
let screeningNo = 0, stalled = 0
function stopVideo() {
  screeningNo++
  movie.onplaying = movie.onerror = movie.onended = null
  movie.pause()
  movie.hidden = true
  liveVideo = false
  stalled = 0
  if (movie.hasAttribute('src')) {
    movie.removeAttribute('src')
    movie.load()
  }
}
function playVideo(soundOnly = false) {
  stopVideo()
  nextDraw = 0
  quote = null
  const ticket = screeningNo
  const projection = rerun || s
  const voiceTrack = window.riverArt.wishArt?.films[projection.id]?.audio
  const useStill = soundOnly || !optionalClip[projection.id]
  const src = useStill ? voiceTrack : optionalClip[projection.id]
  if (useStill) warmWish(projection.id)
  if (!src) return
  // Switch the same player to narration on a decoding error. Skip, tab
  // suspension and mute continue to control exactly one clock and one voice.
  const failed = () => {
    if (ticket !== screeningNo) return
    if (!useStill && voiceTrack) playVideo(true)
    else stopVideo()
  }
  movie.muted = muted
  movie.src = src
  movie.onplaying = () => {
    if (ticket !== screeningNo || document.hidden) return
    liveVideo = true
    movie.hidden = useStill
    if (controlled) movie.pause()
    if (controlled || projection.clock - movie.currentTime > .35) movie.currentTime = projection.clock
  }
  movie.onerror = failed
  movie.onended = () => {
    if (!controlled && liveVideo) endProjection()
  }
  movie.play().catch(() => {
    if (ticket === screeningNo && !document.hidden) failed()
  })
}
function cue(k, payload) {
  if (k === 'slot' || k === 'reset' || k === 'finish') {
    savedAt = -1
    try { localStorage.removeItem('river.order.v1') } catch { failedSave = true }
  }
  if (k === 'deckSnap') {
    // A real close-up of the people at the mark, without the HUD or focus circle.
    smileUntil = s.t + 1.1
    try {
      e.view(6.58, 1.12, 10.5, payload.z, payload.x, 31, -0.16)
      draw3D(true, payload.actors)
      if (payload.retake) deckPrint = capture(1280)
      else {
        s.world.voyage.photo = capture(864)
        saveTown()
      }
    } finally {
      drawTrackedCamera()
    }
    sound('snap')
    flash()
    if (payload.retake) modal('deckPrint')
    return
  }
  if (k === 'ticket') {
    sound('stamp')
    flash()
    pop(0, 2.51, -2.3, '盖章 · ' + payload.stamp + '　' + s.world.voyage.stamps.length + '/3' +
      (payload.credit.xp ? '　+' + payload.credit.xp + ' XP' : ''), 'gold')
    return
  }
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
  if (k === 'sheltered') {
    sound('latch')
    trackerSig = ''
  }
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
    pop(payload.x, 1.9, payload.z, '双人同心印 · 我爱你 ★', 'gold')
    if (!controlled && !view) openSealRitual(true)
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
  if (k === 'special' && payload) {
    sound(payload.kind === 'negative' ? 'snap' : payload.kind === 'clockHush' ? 'bell' : 'latch')
    motion.burst(payload.x, payload.z, s.t, 'highfive')
    const label =
      payload.kind === 'negative'
        ? '🎞 拉回被裁掉的倒影!'
        : payload.kind === 'sharedUmbrella'
          ? '☔ 两把伞合为同一把伞 ♥'
          : payload.kind === 'camelliaWax'
            ? '✿ 白山茶花瓣入蜡锅!'
            : '☾ 末班钟慢下来啦!'
    pop(payload.x, 2.15, payload.z, label, payload.kind === 'clockHush' ? 'sky' : 'gold')
  }
  if (k === 'assist' && payload) {
    sound('latch')
    flash()
    pop(payload.x, 2.1, payload.z, payload.label || '✦ 现场神助攻!', 'gold')
  }
  if (k === 'streetSnap' && streetPrint) {
    flash()
    modal('print')
  }
  if (k === 'door' || k === 'reset') {
    camOrbit = 0
    rainView.exit()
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
  if (k === 'turn') hush()
  if (k === 'reveal') {
    heard = payload
    approach = Infinity
    voiceWish(payload)
  }
  if (k === 'closeCapsule') {
    if (!people.some((p) => p.held === heard)) hush()
    modal(null)
  }
  if (k === 'talk') {
    chat = payload
    modal('talk', payload.n.i)
  }
  if (k === 'journal') storeSetting('town', journal(s.world))
  if (k === 'finishFavor') {
    flash()
    if (payload?.xp) showQuestToast('街坊收到啦！　+' + payload.xp + ' XP　·　晚风邮票 +1')
  }
  if (k === 'stamp') {
    transient = 'stamp'
    if (!controlled && !view) openSealRitual(false)
  }
  if (k === 'gust') sound('throw')
  if (['slot', 'play', 'stop', 'reset'].includes(k)) {
    hush()
    heard = null
    quote = null
  }
  if (k === 'slot') showOnce(openingCut(s))
  if ((k === 'door' && payload?.entering) || k === 'serve') showOnce(inTown(k, s, screenings))
  if (k === 'play') {
    rememberCut(filmKey(s.id))
    playVideo()
  }
  if (k === 'stop') stopVideo()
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
    payload.photo = shifts.receive(payload) || (s.zone === 'room' ? latest || capture() : capture())
    if (rainExposure && payload.rainHolder === rainExposure.holder &&
        (rainExposure.chosen || !payload.effects.includes('photo'))) {
      payload.photo = rainExposure.url
      payload.rainPortrait = true
    }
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
    rainExposure = null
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
  const { id, clock: t } = rerun || s
  const w = wishes[id]
  text($('showtitle'), '沿江小剧场　·　' + w.title)
  if (t >= nextDraw && movie.hidden) {
    if (id === 3) {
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
    } else wishFrame(film, t, id)
    nextDraw = t + 1 / 24
  }
  const subtitle = w.scenes.filter(([a]) => a <= t).at(-1)[1]
  if (quote !== subtitle) {
    quote = subtitle
    if (id === 3 || (!window.riverArt.wishArt?.films[id]?.audio && !movie.hasAttribute('src')))
      voice(subtitle, w.from)
  }
  text($('caption'), subtitle)
  $('elapsed').style.width = (100 * t) / w.seconds + '%'
}
function modal(v, idx = 0) {
  if (v === view && page === idx) return
  const previousView = view
  if (view === 'shifts') shifts.close()
  if (theatrePlayer) {
    theatrePlayer.close()
    theatrePlayer = null
  }
  replaying = view === 'archive' && (v === 'screening' || v === 'intro' || v === 'rerun')
  if (view === 'intro') {
    intro.close()
    intro = null
  }
  if (scenePlayer) {
    scenePlayer.close()
    scenePlayer = null
  }
  if (rerun) {
    stopVideo()
    rerun = null
  }
  cancelSpeech?.cancel?.()
  cancelSpeech = null
  if (!['archive', 'reels'].includes(v) && !['archive', 'reels'].includes(view) && !replaying) held.clear()
  if (v !== null) {
    hush()
    if (v !== 'scenery' && v !== 'archive' && v !== 'reels' && !replaying) game.halt()
    if (s.phase === 'film') movie.pause()
  }
  if (view === 'capsule') {
    capsule.close()
    $('shade').style.opacity = 0.88
  }
  page = idx
  if (view === 'cast' || v === 'cast' || view === 'confess' || v === 'confess') {
    const leaving = view === 'cast' || view === 'confess'
    if (view === 'cast' || v === 'cast') {
      angle = 0
      pose = 0
    }
    view = v
    layout(leaving && v !== 'cast' && v !== 'confess')
  }
  view = v
  $('overlay').hidden = !v || v === 'rerun'
  $('overlay').className =
    v === 'cast'
      ? 'book'
      : v === 'talk'
        ? 'talk-stage'
        : v === 'sealRitual'
          ? 'seal-ritual-stage'
          : v === 'confess'
            ? 'confess-stage'
            : ''
  if (v === 'album') $('newmail').style.display = 'none'
  if (v === 'shifts') shifts.open(idx || {})
  else if (v === 'capsule') {
    $('shade').style.opacity = 0
    capsule ??= capsuleView(e, $('overlay'), game)
    capsule.open()
  } else if (v === 'reels') {
    theatrePlayer = theatre($('overlay'), {
      letters: s.letters, delivered: s.delivered, muted,
      record: previousView === 'letter' ? s.last : null,
      onClose: () => modal(['letter', 'archive', 'help'].includes(previousView) ? previousView : null),
      onMute: value => { if (value !== muted) toggleSound() },
      foley: sound, unlock: () => wake(!muted),
    })
  } else if (v === 'archive') {
    projectionBook($('overlay'), s, screenings, revisit, () => modal(null), () => modal('reels'))
  } else if (v === 'screening') {
    scenePlayer = screening($('overlay'), idx, leaveScene, sound, controlled, replaying, s.letters, muted)
  } else if (v === 'rerun') {
    rerun = { id: idx, clock: 0 }
    playVideo()
  } else if (v === 'intro') {
    intro = prologue($('overlay'), leaveIntro, sound, controlled, replaying)
  } else if (v === 'scenery') {
    $('overlay').className = 'scenery'
    $('overlay').innerHTML = '<button type="button"><span>点画面或按 V 返回</span></button>'
    $('overlay').firstChild.onclick = () => modal(null)
  } else if (v === 'deckPrint') {
    $('overlay').innerHTML = '<figure class="street-print"><img alt="晚风号船尾合影"><figcaption><b>晚风号　·　江心留影</b><a download="晚风号·江心留影.jpg">保存这张照片</a><button type="button">收好</button></figcaption></figure>'
    $('overlay').querySelector('img').src = deckPrint
    $('overlay').querySelector('a').href = deckPrint
    $('overlay').querySelector('button').onclick = () => modal(null)
  } else if (v === 'print') {
    $('overlay').innerHTML = '<figure class="street-print"><img alt="进店前的晚风镇江岸"><figcaption><b>拾光照相馆　·　2000.07</b><a download="晚风镇·江岸.jpg">保存照片</a><button type="button">收好</button></figcaption></figure>'
    $('overlay').querySelector('img').src = streetPrint
    $('overlay').querySelector('a').href = streetPrint
    if (idx === 1) {
      const name = umbrellaColors[1 - s.rainMeet.taken]
      $('overlay').querySelector('img').alt = '陈屿和林夏同撑一把' + name
      $('overlay').querySelector('b').textContent = '拾光照相馆　·　' + name + '下　2000.07'
      $('overlay').querySelector('a').download = '晚风镇·' + name + '下的两个人.jpg'
    }
    $('overlay').querySelector('button').onclick = () => modal(null)
  } else if (v === 'welcome') {
    mountWelcomeModal($('overlay'))
  } else if (v === 'diary') journalPage($('overlay'), s, onBook)
  else if (v === 'register' || v === 'voyage') {
    cancelSpeech = mountRegister($('overlay'), game, {
      initial: idx === 'resume' ? 'wish/' + s.id : v === 'register' ? s.world.tracked : '',
      resume: idx === 'resume',
      shifts: shifts.count,
      open: modal, close: () => modal(null), sound, pin: trackDuty, go: followDuty, failedSave,
    })
  } else if (v === 'quests' || v === 'arcade')
    cancelSpeech = mountQuestBoard($('overlay'), s, {
      initialTab: v === 'arcade' ? 'arcade' : 'quests',
      shifts: shifts.count, onShifts: () => modal('shifts',{list:true}),
      sound,
      onAction: runQuestAction,
      onClose: () => modal(null),
      onReward: () => {
        trackerSig = ''
        updateQuestTracker()
      },
    })
  else if (['noodleCook', 'bouquetCraft', 'photoSnap', 'tailorStitch', 'paperPlane', 'sharedUmbrella'].includes(v)) {
    const returnTo = ['quests', 'arcade'].includes(previousView) ? 'arcade' : null
    const mounters = {
      noodleCook: mountNoodleCook,
      bouquetCraft: mountBouquetCraft,
      photoSnap: mountPhotoSnap,
      tailorStitch: mountTailorStitch,
      paperPlane: mountPaperPlane,
      sharedUmbrella: mountSharedUmbrella,
    }
    cancelSpeech = mounters[v]($('overlay'), {
      game,
      sound,
      onFinish: (score, grade, extras) => {
        const res = recordArcadeResult(s, v, score, grade, extras)
        trackerSig = ''
        updateQuestTracker()
        return res
      },
      onClose: () => modal(returnTo),
    })
  } else if (v === 'darkroom') {
    const returnTo = ['quests', 'arcade'].includes(previousView) ? 'arcade' : null
    cancelSpeech = mountDarkroomAlign($('overlay'), {
      game,
      sound,
      onFinish: (score, grade, extras) => {
        const res = recordArcadeResult(s, 'darkroom', score, grade, extras)
        trackerSig = ''
        updateQuestTracker()
        return res
      },
      onClose: () => modal(returnTo),
    })
  } else if (v === 'slip') cancelSpeech = mountEnvelopeSlip($('overlay'), { game, sound, onClose: () => modal(null) })
  else if (v === 'sodaChoice') cancelSpeech = mountSodaChoice($('overlay'), { game, sound, onClose: () => modal(null) })
  else if (v === 'sealRitual') mountSealRitual($('overlay'))
  else if (v === 'confess') mountConfessStage($('overlay'))
  else if (v === 'talk')
    cancelSpeech = dialoguePage($('overlay'), s, chat, chatOption, {
      sound,
      instant: controlled,
      onRecordDuo: saveDuo,
      onPersist: saveTown,
      onMood: triggerNpcMood,
    })
  else if (v) mountBook($('overlay'), v, { s, idx, failedSave, winter: screenings.seen.has('A14'), shiftLabel:shifts.nextLabel }, onBook)
  else {
    $('overlay').replaceChildren()
    if (s.phase === 'film' && liveVideo) movie.play().catch(() => {})
  }
  setPanels()
}
function saveTown() {
  storeSetting('town', journal(s.world))
}
// Persist at most once a second plus the exact moment of leaving.
let savedAt = -1
function checkpoint(force = false) {
  if ((!force && s.t - savedAt < 1) || (s.phase !== 'arrange' && s.phase !== 'tune')) return
  savedAt = s.t
  storeSetting('order.v1', orderSave(s))
}
addEventListener('pagehide', () => checkpoint(true))
function saveDuo(pairId, tag, memory) {
  recordDuo(s, pairId, tag, memory)
  saveTown()
}
function triggerNpcMood(npcId, mood) {
  react3DMood(s, npcId, mood)
}
function leaveIntro() {
  if (replaying) return modal('archive')
  storeSetting('seen', true)
  modal(null)
  cue('door')
  if (!controlled && !readSetting('onboarded.v1', false)) modal('welcome')
  draw()
}
function openSealRitual(duo = false) {
  const wishId = s.id ?? 0
  const lines = craftedLoveLines({ id: wishId, effects: s.effects, duoSeal: duo })
  sealRitual = {
    id: wishId,
    duo,
    lines,
    pressed: false,
    elapsed: 0,
    pressAt: 0,
  }
  sound('sealWarm')
  modal('sealRitual')
}
function mountSealRitual(el) {
  if (!sealRitual) return
  const r = sealRitual
  const pack = LOVE_TRANSLATIONS[r.id] || LOVE_TRANSLATIONS[0]
  el.innerHTML =
    '<div class="seal-ritual-card">' +
    '<button type="button" class="seal-skip" data-seal-skip>跳过　↗</button>' +
    '<div class="seal-eyebrow">♥ 爱意封缄 · 把小事译成「我爱你」</div>' +
    '<div class="seal-envelope">' +
    '<div class="seal-orig"><small>原文</small><strong>「我爱你。」</strong></div>' +
    '<div class="seal-lines">' +
    r.lines
      .slice(0, 3)
      .map((l) => '<p><em>' + escapeHtml(l.badge) + '</em><span>' + escapeHtml(l.text) + '</span></p>')
      .join('') +
    '</div>' +
    '<button type="button" class="wax-press-btn' +
    (r.duo ? ' duo' : ' solo') +
    '" data-press-seal aria-label="按下火漆印">' +
    '<span class="wax-ring"></span>' +
    '<span class="wax-core"><b>我爱你</b><small>' +
    (r.duo ? '同心双印' : pack.shortSeal) +
    '</small></span>' +
    '</button>' +
    '<div class="seal-helper">' +
    (r.duo
      ? '✦ 红帽 <kbd>E</kbd> ── 红绳相连 ── 蓝帽 <kbd>↵</kbd> · 点印章或按空格共同落印'
      : '🐾 饭团用小爪按住了信封角 · 点印章或按 <kbd>E</kbd>/<kbd>空格</kbd> 盖下「我爱你」') +
    '</div></div></div>'
  el.querySelector('[data-press-seal]').onclick = () => triggerSealStamp()
  el.querySelector('[data-seal-skip]').onclick = () => leaveSealRitual()
}
function triggerSealStamp() {
  if (!sealRitual || sealRitual.pressed) return
  sealRitual.pressed = true
  sealRitual.pressAt = sealRitual.elapsed
  sound(sealRitual.duo ? 'duoSeal' : 'confess')
  flash()
  const btn = $('overlay')?.querySelector('[data-press-seal]')
  if (btn) btn.classList.add('stamped')
  const helper = $('overlay')?.querySelector('.seal-helper')
  if (helper) helper.textContent = '♥ 火漆印妥！这句「我爱你」已带着余温封进信里。'
}
function leaveSealRitual() {
  sealRitual = null
  if (view === 'sealRitual') modal(null)
}
function openConfess(wishId, returnTo = null, returnPageIdx = 0, force = false) {
  if (!force && wishId === 0 && !screenings.seen.has('A14')) return
  const scene = confessionScene(wishId)
  if (!scene) {
    if (returnTo) modal(returnTo, returnPageIdx)
    return
  }
  confessState = {
    wish: wishId,
    scene,
    idx: 0,
    beatAge: 0,
    time: 0,
    curSpread: scene.stage.spread,
    returnCamera: { ...camTrack },
    returnView: returnTo,
    returnPage: returnPageIdx,
  }
  modal('confess', wishId)
}
function mountConfessStage(el) {
  if (!confessState) return
  const sc = confessState.scene
  el.innerHTML =
    '<div class="confess-cinema">' +
    '<header class="confess-top"><span class="confess-loc">✦ ' +
    escapeHtml(sc.location) +
    ' · ' +
    escapeHtml(sc.title) +
    '</span><button type="button" class="confess-skip" data-confess-skip>跳过　↗</button></header>' +
    '<div class="confess-bottom"><div class="confess-card">' +
    '<div class="confess-who" id="confessWho"></div>' +
    '<p class="confess-line" id="confessLine" aria-live="polite"></p>' +
    '<div class="confess-foot"><span id="confessStep"></span><button type="button" class="confess-next" data-confess-next>下一句　›</button></div>' +
    '</div></div></div>'
  el.querySelector('[data-confess-skip]').onclick = () => leaveConfess()
  el.querySelector('[data-confess-next]').onclick = () => advanceConfess()
  el.onclick = (ev) => {
    if (!ev.target.closest('button')) advanceConfess()
  }
  renderConfessBeat()
}
function renderConfessBeat() {
  if (!confessState) return
  const sc = confessState.scene
  const beat = sc.beats[confessState.idx]
  if (!beat) return
  if (beat.sfx) sound(beat.sfx)
  const whoEl = $('confessWho')
  const lineEl = $('confessLine')
  const stepEl = $('confessStep')
  const card = $('overlay')?.querySelector('.confess-card')
  const nextBtn = $('overlay')?.querySelector('[data-confess-next]')
  if (whoEl) whoEl.textContent = beat.who || '·　·　·'
  if (lineEl) lineEl.textContent = beat.text
  if (stepEl) stepEl.textContent = String(confessState.idx + 1).padStart(2, '0') + ' / ' + String(sc.beats.length).padStart(2, '0')
  if (card) {
    card.classList.toggle('emphasis', !!beat.emphasis)
    card.classList.toggle('action', !beat.who)
  }
  if (nextBtn) nextBtn.textContent = confessState.idx < sc.beats.length - 1 ? '下一句　›' : '收好这一刻　›'
  if (beat.emphasis) flash()
}
function advanceConfess() {
  if (!confessState) return
  if (confessState.idx + 1 >= confessState.scene.beats.length) {
    leaveConfess()
    return
  }
  confessState.idx++
  confessState.beatAge = 0
  renderConfessBeat()
}
function leaveConfess() {
  const ret = confessState?.returnView ?? null
  const retPage = confessState?.returnPage ?? 0
  if (confessState?.returnCamera) Object.assign(camTrack, confessState.returnCamera)
  $('overlay').onclick = null
  confessState = null
  if (ret) modal(ret, retPage)
  else modal(null)
}
function leaveScene() {
  if (replaying) return modal('archive')
  const id = page
  modal(null)
  if (id === 'B01' || id === 'B22') {
    s.notice = nextSceneHint(s, screenings)
    s.ttl = 6
  }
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
      onMood: triggerNpcMood,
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
      onMood: triggerNpcMood,
    })
    return
  }
  const { n, p } = chat
  const givenFavor = choice === 'give' ? s.world.favor?.i : null
  const action = {
    collect: '你把心愿扭蛋交给了实习生。',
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
  if (['shy', 'shock', 'happy', 'warm'].includes(mood)) triggerNpcMood(n.i, mood)
  cancelSpeech = dialoguePage($('overlay'), s, chat, chatOption, {
    reply,
    lastChoice: action,
    mood,
    expr,
    sound,
    instant: controlled,
    onRecordDuo: saveDuo,
    onPersist: saveTown,
    onMood: triggerNpcMood,
  })
}
function onBook(cmd) {
  if (cmd === 'workShift' && s.phase === 'note') {
    game.advance()
    modal('shifts')
    return
  }
  if (cmd === 'nextShift' && s.phase === 'letter') {
    const i = shifts.next
    game.advance()
    modal('shifts',{i})
    return
  }
  if (cmd === 'reels') return modal('reels')
  if (/^cast[0-3]$/.test(cmd)) {
    modal('cast', Number(cmd[4]))
    return
  }
  if (/^confess:[0-2]$/.test(cmd)) {
    const wishId = Number(cmd.split(':')[1])
    openConfess(wishId, view, page)
    return
  }
  if (cmd === 'stamp0520') {
    sound('duoSeal')
    flash()
    return
  }
  switch (cmd) {
    case 'visit':
      game.walkTo(people[selected], byKey.door)
      break
    case 'restart':
      modal(null)
      game.restart()
      break
    case 'continue': {
      const delivered = s.phase === 'letter'
      game.advance()
      modal(null)
      if (delivered && (s.last.id === 0 || screenings.seen.has('B22'))) {
        s.notice = nextSceneHint(s, screenings)
        s.ttl = 6
      }
      break
    }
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
    case 'shy':
    case 'shock':
      pose = cmd === 'shy' ? 4 : 5
      castTime = 0
      break
    case 'hold':
      pose = 2
      if (view === 'cast' && page) castTime = 0
      break
    default:
      modal(cmd)
  }
  setPanels()
}
function setPanels() {
  $('film').hidden = s.phase !== 'film' && !rerun
  text($('skip'), rerun ? '返回放映簿　›' : '跳过放映　›')
  $('hud').hidden = !!view || game.busy()
  if (!view && s.phase === 'letter' && showOnce(deliveryCut(s.last))) return
  if (
    !controlled &&
    !view &&
    s.phase === 'letter' &&
    s.last &&
    s.last.method === 'hand' &&
    s.last.id < 3 &&
    (s.last.id !== 0 || screenings.seen.has('A14')) &&
    !s.last._confessShown
  ) {
    s.last._confessShown = true
    openConfess(s.last.id, 'letter', 0)
    return
  }
  if (view === null && (s.phase === 'letter' || s.phase === 'note')) modal(s.phase)
}
function draw3D(keepsake = false, participants = null) {
  shifts.showPrint()
  const book = view === 'cast'
  const album = book && page > 0
  const scenery = view === 'scenery'
  if (book || scenery || view === 'confess') tagModel.draw(s, true)
  const confessing = view === 'confess' && !!confessState
  for (const t of toys) t.visible = false
  for (const zone of labels) zone.visible = !book && !keepsake && !scenery && !confessing
  actors.forEach((actor,i) => {
    actor.root.visible = !scenery && !album && !confessing && (!participants || participants.includes(i))
  })
  neighbors.root.visible = false
  if (confessing) {
    neighbors.confess(confessState.time, confessState)
    outside.update(s, s.t + confessState.time, true)
    motion.update(s.t, people, false)
    if (outside.render) outside.render()
    else e.render()
    return
  }
  if (album) {
    neighbors.album(page, castTime, angle, pose, s.world.people)
    motion.update(s.t, people, false)
    e.render()
    return
  }
  if (scenery) {
    if (s.zone === 'ferry') {
      ferryModel.update(s, s.t + sceneryTime, true)
      motion.update(s.t, people, false)
      e.render()
      return
    }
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
  } else if (s.zone === 'ferry') {
    neighbors.ferry(s, s.t + sceneryTime, deckSpots)
    ferryModel.update(s, s.t + sceneryTime, keepsake)
  } else if (s.zone === 'town') {
    neighbors.town(s)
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
    extras(t, people, blip)
    const lampOp = people.find((p) => p.work?.key === 'lamp')
    const activeOp = people.find((p) => p.work && ['rain', 'wind', 'lamp'].includes(p.work.key))
    const preview = s.phase === 'arrange' ? evaluateWishOutcome(s) : null
    room.update(t, {
      players: people,
      aim: lampOp?.work.level ?? null,
      activeWork: activeOp ? { key: activeOp.work.key, level: activeOp.work.level, duo: !!activeOp.work.duo } : null,
      outcomePreview: preview?.kind || 'sincere',
      linked: s.linked,
      loose: s.loose,
      camelliaWax: s.camelliaWax,
      clockHushed: s.clockHushed,
      negativeAligned: s.negativeAligned,
      sealed: s.sealed,
      sharedUmbrella: s.sharedUmbrella,
      umbrellaBlownAt: s.umbrellaBlownAt,
      rainHolder: s.rainHolder,
      id: s.id ?? 0,
      effects: s.effects,
      power: s.power,
      working: people.some((p) => p.work),
      pet: Math.min(1, s.pet),
      delivered: s.delivered,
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
    g.rotation.z=0
    const dollScale = book ? 1 : s.zone === 'ferry' ? 0.98 : s.zone === 'town' ? (s.shop ? 0.96 : 0.93) : 0.88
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
  tagModel.draw(s, book || keepsake)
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
  if (!view && !keepsake && s.rainHolder != null) rememberRainPhoto()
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
  if (view === 'shifts') return shifts.tick(dt)
  if (view === 'capsule') {
    game.tick(dt)
    capsule.tick(dt)
    return
  }
  if (view === 'scenery') {
    sceneryTime += dt
    applySceneCam(dt)
    return
  }
  if (view === 'sealRitual' && sealRitual) {
    sealRitual.elapsed += dt
    if (!controlled && !sealRitual.pressed && sealRitual.elapsed >= 1.85) triggerSealStamp()
    else if (!controlled && sealRitual.pressed && sealRitual.elapsed - sealRitual.pressAt >= 1.45) leaveSealRitual()
    return
  }
  if (view === 'confess' && confessState) {
    confessState.time += dt
    confessState.beatAge += dt
    applySceneCam(dt)
    const beat = confessState.scene.beats[confessState.idx]
    // Advance spacing in simulation time, even when several ticks share a frame.
    const { spread, closeSpread } = confessState.scene.stage
    const target = beat.pose === 'lean' ? closeSpread
      : beat.pose === 'stepIn' || beat.pose === 'confess' ? (spread + closeSpread) * 0.5 : spread
    confessState.curSpread += (target - confessState.curSpread) * (1 - Math.exp(-dt * 4))
    if (!controlled && beat && confessState.beatAge >= beat.hold) advanceConfess()
    return
  }
  if (view === 'intro') {
    intro.tick(dt)
    return
  }
  if (scenePlayer) {
    scenePlayer.tick(dt)
    return
  }
  if (rerun || (!view && s.phase === 'film')) {
    const projection = rerun || s
    if (liveVideo && !controlled) {
      stalled = Math.abs(movie.currentTime - projection.clock) < .00001 ? stalled + dt : 0
      projection.clock = movie.currentTime
      if (movie.ended || projection.clock >= wishes[projection.id].seconds) endProjection()
      else if (stalled > 1.5) movie.onerror?.()
      return
    }
    if (rerun) {
      rerun.clock += dt
      if (rerun.clock >= wishes[rerun.id].seconds) endProjection()
      return
    }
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
  if (playMode === 'solo') {
    const mx = clamp(a[0] + b[0], -1, 1)
    const mz = clamp(a[1] + b[1], -1, 1)
    game.tick(dt, selected === 0 ? [[mx, mz], [0, 0]] : [[0, 0], [mx, mz]])
  } else {
    game.tick(dt, [a, b])
  }
  if (!view && shifts.route.trip) shifts.route.tick()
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
  checkpoint()
  setPanels()
  if (s.phase === 'film' || rerun) theater()
  else if (view === 'capsule') capsule.draw()
  else if (view === 'shifts') shifts.draw()
  else if (!view || view === 'cast' || view === 'scenery' || view === 'confess' || view === 'sealRitual') draw3D()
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
  if (controlled && liveVideo) movie.currentTime = (rerun || s).clock
  draw()
}
const controlled = new URLSearchParams(location.search).has('manual')
function loop(t) {
  const delta = t - last
  if (delta >= 14 && !pausedForTab) {
    last = t
    if (!view || shifts.live || scenePlayer || rerun || view === 'cast' || view === 'intro' || view === 'capsule' || view === 'scenery' || view === 'sealRitual' || view === 'confess') runFor(Math.min(delta, 175))
  }
  requestAnimationFrame(loop)
}
function toggleSound() {
  muted = !muted
  theatrePlayer?.setMuted(muted)
  scenePlayer?.setMuted(muted)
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
  if (view === 'sealRitual') return leaveSealRitual()
  if (view === 'confess') return leaveConfess()
  if (scenePlayer) return leaveScene()
  if (rerun) return endProjection()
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
  if (theatrePlayer) return
  if (
    ev.altKey ||
    ev.ctrlKey ||
    ev.metaKey ||
    ev.isComposing ||
    (ev.target?.tagName === 'INPUT' && ev.code !== 'Escape')
  )
    return
  const k = ev.code
  if (k === 'Tab') {
    if (playMode === 'solo' && !view && !game.busy()) {
      ev.preventDefault()
      choose(1 - selected)
      sound('paper')
      game.say(selected === 0 ? '已切换操控：红帽实习生（搭档自动协防）' : '已切换操控：蓝帽实习生（搭档自动协防）', 2)
    }
    return
  }
  if (!view && shifts.route.trip && key.some(row=>row.includes(k))) shifts.route.cancel()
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
  if (view === 'shifts') {
    if (k === 'Backspace') ev.preventDefault()
    shifts.press(k)
    return
  }
  if (k === 'KeyN') {
    if (view === 'letter') return onBook('nextShift')
    if (view === 'note') return onBook('workShift')
    if (['register','voyage','quests','arcade','help'].includes(view)) modal('shifts',{list:true})
    else if (!view && !game.busy()) modal('shifts')
    return
  }
  if (view === 'capsule') {
    capsule.key(k)
    return
  }
  if (view === 'intro') {
    if (k === 'Escape') leaveIntro()
    else if (k === 'KeyP') intro.toggle()
    else if (k === 'ArrowLeft') intro.prev()
    else if (k === 'Space' || k === 'Enter' || k === 'ArrowRight') intro.next()
    return
  }
  if (view === 'sealRitual') {
    if (k === 'Escape') leaveSealRitual()
    else if (k === 'Space' || k === 'Enter' || k === 'KeyE') {
      if (!sealRitual?.pressed) triggerSealStamp()
      else leaveSealRitual()
    }
    return
  }
  if (view === 'confess') {
    if (k === 'Escape') leaveConfess()
    else if (k === 'Space' || k === 'Enter' || k === 'ArrowRight') advanceConfess()
    return
  }
  if (scenePlayer) {
    if (k === 'Space' || k === 'Escape') leaveScene()
    else if (k === 'Enter' || k === 'ArrowRight') scenePlayer.next()
    else if (k === 'ArrowLeft') scenePlayer.prev()
    else if (k === 'KeyP') scenePlayer.toggle()
    return
  }
  if(rainView.key(k)) {
    ev.preventDefault()
    return
  }
  if (k === 'KeyB' && (['archive', 'letter', 'help'].includes(view) || (!view && !game.busy()))) {
    modal('reels')
    return
  }
  if (k === 'KeyT' && (view === 'archive' || (!view && !game.busy()))) {
    modal(view ? null : 'archive')
    return
  }
  if (k === 'Escape') {
    dismiss()
    return
  }
  if (k === 'KeyV' && s.zone !== 'room' && !game.busy() && (!view || view === 'scenery')) {
    modal(view ? null : 'scenery')
    return
  }
  if (view) {
    if (['darkroom', 'noodleCook', 'bouquetCraft', 'photoSnap', 'tailorStitch', 'paperPlane', 'sharedUmbrella'].includes(view)) return
    if (['quests', 'arcade', 'register', 'voyage'].includes(view)) {
      if (k === 'KeyK' || k === 'Escape') modal(null)
      else cancelSpeech?.key?.(k)
      return
    }
    if (view === 'slip' || view === 'sodaChoice') {
      if (k === 'Escape') dismiss()
      return
    }
    if (view === 'talk' && (k === 'Enter' || k === 'Space')) {
      if (!cancelSpeech?.next?.()) dismiss()
      return
    }
    if (k === 'Enter' || k === 'Space') dismiss()
    else if ((k === 'KeyC' && view === 'cast') || (k === 'KeyL' && view === 'album')) modal(null)
    else if (k === 'ArrowRight' && view === 'cast') angle += PI / 4
    else if (k === 'ArrowLeft' && view === 'cast') angle -= PI / 4
    else if (view === 'cast' && (k === 'ArrowDown' || k === 'ArrowUp'))
      modal('cast', (page + (k === 'ArrowDown' ? 1 : 3)) % 4)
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
  if (k === 'KeyG' && s.zone !== 'room' && !s.shop) {
    game.walkTo(people[selected], s.zone === 'town' ? game.ferry.board : deckSpots.land)
    return
  }
  if (k === 'KeyK') {
    modal(s.zone === 'ferry' ? 'voyage' : 'quests')
    return
  }
  if (k === 'KeyH') {
    followDuty()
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
    const who = playMode === 'solo' ? selected : 0
    choose(who)
    game.dash(people[who])
    return
  }
  if (k === 'ShiftRight' || k === 'Slash') {
    const who = playMode === 'solo' ? selected : 1
    choose(who)
    game.dash(people[who])
    return
  }
  if (playMode === 'solo') {
    const p = people[selected]
    const n0 = key[0].indexOf(k)
    const n1 = key[1].indexOf(k)
    const n = n0 >= 0 ? n0 : n1 >= 0 ? n1 : k === 'Space' ? 4 : -1
    if (n >= 0) {
      held.add(k)
      if (n === 4) game.act(p)
      if (n === 5) game.pass(p)
    }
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
  if (view === 'shifts') shifts.release(k)
  // Enter can be the blue intern's crank or the projection controls. A
  // release inside a replay must not evaluate a station or post a letter.
  if (!held.delete(k) || view === 'archive' || view === 'reels' || replaying) return
  if (playMode === 'solo') {
    if ((k === key[0][4] || k === key[1][4] || k === 'Space') && !people[selected].work?.pointer) {
      game.release(people[selected])
    }
    return
  }
  for (const p of people) if (k === key[p.i][4] && !p.work?.pointer) game.release(p)
})
function stop() {
  held.clear()
  shifts.pause()
  if (view === 'archive' || view === 'reels' || replaying) return
  for (const p of people) if (!p.work?.pointer) p.work = null
}
addEventListener('blur', stop)
document.addEventListener('visibilitychange', () => {
  pausedForTab = document.hidden
  intro?.suspend(pausedForTab)
  scenePlayer?.suspend(pausedForTab)
  if (pausedForTab) {
    checkpoint(true)
    stop()
    hush()
    movie.pause()
    wake(false)
  } else {
    last = performance.now()
    wake(!muted)
    if (!controlled && movie.hasAttribute('src') && (rerun || (!view && s.phase === 'film')))
      movie.play().catch(stopVideo)
  }
})
$('room').onclick = (ev) => {
  if (game.busy() || view) return
  const r = stage.getBoundingClientRect()
  const x = ((ev.clientX - r.left) / r.width) * 2 - 1,
    y = 1 - ((ev.clientY - r.top) / r.height) * 2
  const ray = new T.Raycaster()
  ray.setFromCamera({ x, y }, e.cam)
  if(rainView.click(ray))return
  const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
  if (hit) game.walkTo(people[selected], null, hit)
}
$('room').ondblclick = () => {
  if (game.busy() || view || rainView.active()) return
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
if ($('modeBtn')) $('modeBtn').onclick = () => modal('welcome')
stage.addEventListener('pointerdown', () => {
  if (!view) shifts.route.cancel()
}, true)
$('guide').onclick = () => { if (!view && !game.busy()) followDuty() }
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
$('skip').onclick = endProjection
$('stage').addEventListener('pointerup', (ev) => {
  if (!game.busy() && !view && people[selected].work?.pointer && !ev.target?.closest('#guide') && ev.target?.closest('#marks, #bars, #bottom'))
    game.release(people[selected])
})
window.advanceTime = runFor
window.project_3d = project
window.__openLovePreview = (kind, arg = 0) => {
  if (kind === 'seal') {
    openSealRitual(!!arg)
    draw()
  } else if (kind === 'sealStamp') {
    triggerSealStamp()
    draw()
  } else if (kind === 'confess') {
    openConfess(Number(arg) || 0, null, 0, true)
    draw()
  } else if (kind === 'confessNext') {
    advanceConfess()
    draw()
  } else if (kind === 'love0520') {
    modal('love0520')
    draw()
  }
}
window.render_game_to_text = () =>
  JSON.stringify({
    shifts:shifts.snapshot(),
    phase: s.phase,
    zone: s.zone,
    camera: e.cam.isPerspectiveCamera ? 'perspective' : 'orthographic',
    streetView: outside.fixedFrame ? 'painted' : 'diorama',
    shop: s.shop,
    setting: s.shop || (s.zone === 'town' ? 'quay' : s.zone),
    duty: { tracked: s.world.tracked, next: trackedDuty(s)?.next, history: s.world.history },
    ferry: {
      active: s.world.voyage.active, ready: s.world.voyage.ready, stamps: s.world.voyage.stamps,
      timer: s.deck.timer, focus: s.deck.focus, lit: s.deck.lit, locker: s.deck.locker,
      next: deckGoal(s), photo: !!s.world.voyage.photo, duo: s.world.voyage.duo, free: s.deck.free,
    },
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
    theatre: theatrePlayer?.status() || null,
    cinema: {
      id: scenePlayer ? page : rerun ? filmKey(rerun.id) : view === 'intro' ? 'intro' : s.phase === 'film' ? filmKey(s.id) : null,
      replaying,
      unlocked: [...screenings.seen],
      replayTime: rerun?.clock,
    },
    cast: view === 'cast' ? { page, angle, pose } : null,
    capsule: s.capsule && { ...s.capsule, available: game.availableCapsules() },
    delivered: s.delivered,
    playMode: s.playMode,
    active: selected,
    wish: s.id,
    needle: s.needle,
    crank: s.power,
    effects: s.effects,
    intelCount: ensureClueStore(s.world).length,
    assists: { ...(s.world.assists || {}) },
    rain:rainView.describe(),
    special: {
      negativeAligned: s.negativeAligned,
      camelliaWax: s.camelliaWax,
      clockHushed: s.clockHushed,
      townRain: s.townRain,
      sharedUmbrella: s.sharedUmbrella,
      rainHolder: s.rainHolder,
      playerNote: s.playerNote,
    },
    quests: (() => {
      const snap = evaluateQuests(s)
      return {
        rank: snap.rank.level,
        rankTitle: snap.rank.title,
        xp: snap.rank.xp,
        stamps: snap.stamps,
        claimed: snap.claimedCount,
        claimable: snap.claimableCount,
        arcadeCount: Object.keys(snap.arcade || {}).length,
        activeId: trackedDuty(s)?.id || snap.active?.id || null,
      }
    })(),
    emotes: s.world.people.filter((n) => n.emote && s.t < n.emote.until).map((n) => [n.i, n.emote.kind]),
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
      .map(({ key, x, z }) => ({ key, x, z })),
    frame,
  })
const query = new URLSearchParams(location.search)
if (query.has('solo')) setPlayMode('solo')
else if (query.has('coop')) setPlayMode('coop')
else setPlayMode(controlled ? 'coop' : readSetting('playMode.v1', 'coop'))
coachDismissed = query.has('guide') ? false : controlled ? true : readSetting('coachOff.v1', false)
const rainStart=query.has('rain')||document.body.hasAttribute('data-rain-demo')
const savedOrder = readSetting('order.v1', null)
const continuing = !['reels','intro','cast','capsule'].some(key => query.has(key)) && restoreOrder(s, savedOrder)
draw()
if (continuing) {
  if (!s.heating && !s.waxTime) {
    if (query.has('ferry') || (savedOrder.aboard && !query.has('town'))) game.startAboard()
    else if (query.has('town')) game.startOutside()
  }
  if (!s.world.tracked) trackDuty('wish/' + s.id)
  game.say('已接回「' + wishes[s.id].name + '」。' + (s.sealed ? '信已盖章，可以寄出。' : '接着办这一封吧。'), 4)
  draw3D()
  checkpoint(true)
  modal('register', 'resume')
} else if (query.has('guide')) modal('welcome')
else if (query.has('shifts')) modal('shifts')
else if (query.has('reels')) modal('reels')
else if (query.has('ferry')) game.startAboard()
else if (rainStart) {
  game.startOutside()
  rainView.focus()
  applySceneCam(0)
}
else if (query.has('town')) game.startOutside()
else if (new URLSearchParams(location.search).has('capsule')) game.walkTo(people[0], byKey.dispenser)
else if (new URLSearchParams(location.search).has('cast')) {
  const spread = new URLSearchParams(location.search).get('cast')
  modal('cast', /^[1-3]$/.test(spread) ? Number(spread) : 0)
}
else if (s.world.voyage.aboard && s.world.voyage.active && !query.has('intro')) game.startAboard()
else if (!readSetting('seen', false) || new URLSearchParams(location.search).has('intro')) modal('intro')
draw()
if (!controlled) requestAnimationFrame(loop)
