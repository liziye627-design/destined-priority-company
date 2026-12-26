import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { T, PI, clamp } from '../craft.js'
import { collection, places } from './sets.js'
import { assets, exportModel, exchangeModel, animation } from './exchange.js'
import { windowMatte } from './rooms.js'
import { presentation } from './presentation.js'
import { cameras, gestures, names } from './cameras.js'

const $ = (id) => document.getElementById(id)
const all = (selector) => [...document.querySelectorAll(selector)]
const canvas = $('model')
const query = new URLSearchParams(location.search)
const manual = query.has('manual')
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
const camera = new T.PerspectiveCamera(34, 16 / 9, 0.063, 256)
function renderer() {
  try {
    return new T.WebGLRenderer({
      canvas,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    })
  } catch (error) {
    $('loading').innerHTML = '<div>江岸模型馆<small>请开启硬件加速，或使用支持 WebGL 2 的浏览器</small></div>'
    throw error
  }
}
const gl = renderer()
gl.setClearColor(0x172735)
gl.outputColorSpace = T.SRGBColorSpace
gl.shadowMap.enabled = true
gl.shadowMap.type = T.PCFSoftShadowMap
const scene = new T.Scene()
const look = presentation(gl)
const sets = collection()
scene.add(sets.root)
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = !manual && !reduced
controls.dampingFactor = 0.135
controls.enablePan = true
controls.screenSpacePanning = true
controls.zoomSpeed = 0.863
controls.rotateSpeed = 0.6
controls.minDistance = 1.07
const hemi = new T.HemisphereLight(0xe1efff, 0x967c65, 0.978)
const rim = new T.DirectionalLight(0xc3d7ff, 0.73)
rim.position.set(4, 6, -9)
const sun = new T.DirectionalLight(0xfff3d5, 2.117)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.bias = -0.00029
sun.shadow.normalBias = 0.012
sun.shadow.radius = 2
scene.add(hemi, rim, sun, sun.target)
const plaster = new T.MeshStandardMaterial({ color: 0xd9d4c8, roughness: 0.898, side: T.DoubleSide })
const base = new T.MeshBasicMaterial({
  color: 0x152d3a,
  side: T.DoubleSide,
  polygonOffset: true,
  polygonOffsetFactor: 1.21,
  polygonOffsetUnits: 1.194,
})
const wire = new T.MeshBasicMaterial({ color: 0xb5dedb, side: T.DoubleSide, wireframe: true })
const s = {
  t: 3.577,
  printAt: 0.31,
  sewnAt: 0.1,
  servedAt: 0.1,
  detailAt: -10,
  sodaAt: -10,
  pierBellAt: -10,
  petalsAt: -10,
  fabric: 0,
  effects: [],
}
let place,
  shot = 0,
  mode = 'colour',
  pose,
  model,
  solo = false,
  isolated,
  object,
  mixer,
  auto = false,
  dirty = true,
  exportBusy = false
const loose = new Map(),
  cuts = new Map()
let matte
const note = $('note')
let timer
function hint(message, ms = 2500) {
  clearTimeout(timer)
  note.textContent = message
  if (ms) timer = setTimeout(() => (note.textContent = ''), ms)
}
function saveBlob(blob, file) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.download = file
  a.href = url
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 12000)
}
function setSpin(on) {
  auto = on
  $('spin').setAttribute('aria-pressed', String(on))
  controls.autoRotate = on && solo
  controls.autoRotateSpeed = 1.06
}
function setMode(next) {
  mode = next
  for (const b of all('[data-mode]')) b.setAttribute('aria-pressed', String(mode === b.dataset.mode))
  const natural = mode === 'colour'
  if (matte) matte.visible = natural && !solo
  sets.vista.root.visible = (natural && !solo) || model === 'river'
  sets.vista.root.getObjectByName('Dusk').visible = natural
  object.traverse((node) => {
    if (node.isSprite) node.visible = natural
    if (node.isMesh) {
      node.castShadow = node.receiveShadow = mode === 'clay'
    }
  })
  hemi.visible = rim.visible = sun.visible = !natural
  gl.shadowMap.enabled = mode === 'clay'
  const shade = solo || !natural
  document.body.classList.toggle('study', shade)
  gl.setClearColor(shade ? 0x172a36 : 0x12202e)
  dirty = true
}
function setLens() {
  const vertical = innerWidth / innerHeight < 0.841
  let [w, y, pitch, z, x, fov, yaw] = pose
  if (vertical && place === 'quay' && shot === 1) {
    ;[w, y, pitch, z, x, fov, yaw] = [
      Math.max(9.949, (innerWidth / innerHeight) * 16.32),
      4.886,
      7.164,
      -3.63,
      -6.662,
      38,
      0.214,
    ]
  } else if (vertical && place === 'quay' && !solo) {
    w *= shot === 0 ? 1 : shot === 4 ? 0.59 : 0.707
  } else if (vertical && place !== 'quay' && !solo) {
    w *= shot === 0 ? Math.max(0.505, (innerWidth / innerHeight) * 0.903) : 0.768
    if (shot === 0) {
      pitch = 24
      y = 2.085
      x = place === 'noodles' ? -0.13 : 0
    }
  } else if (vertical && solo) {
    w = Math.max(
      { west: 11.261, east: 11.36, bus: 10.114, ferry: 6.515 }[model] || 17.1,
      ((w * innerWidth) / innerHeight) * 0.639,
    )
  }
  const narrow = innerWidth / innerHeight < 1.278
  camera.aspect = innerWidth / innerHeight
  // Retain a little space for the controls on narrow screens. The portrait
  // street camera concentrates on the flower shop, while full façades remain
  // accessible from the shot picker and the single-building turntables.
  const factor = vertical ? 1 : narrow ? 1.044 : 1
  const field = (fov * PI) / 180
  const landscape = Math.max(1.774, camera.aspect)
  const span = w * factor
  camera.fov = clamp((Math.atan((Math.tan(field / 2) * landscape) / camera.aspect) * 360) / PI, 24, 65)
  const distance = (span * 0.5) / Math.tan((PI * camera.fov) / 360) / camera.aspect
  const a = (pitch * PI) / 180
  camera.updateProjectionMatrix()
  controls.maxDistance = Math.max(distance * 1.633, solo ? 18 : 8.6)
  controls.maxPolarAngle = solo ? PI * 0.528 : PI * 0.495
  controls.minPolarAngle = PI * 0.058
  controls.autoRotate = false
  const limit = place === 'quay' ? 0.738 : 0.471
  controls.minAzimuthAngle = solo ? -Infinity : yaw - limit
  controls.maxAzimuthAngle = solo ? Infinity : yaw + limit
  const k = vertical ? 0.055 : 0
  controls.target.set(x, y - k * span, z)
  camera.position.set(
    x + distance * Math.cos(a) * Math.sin(yaw),
    y - k * span + distance * Math.sin(a),
    z + distance * Math.cos(a) * Math.cos(yaw),
  )
  controls.update()
  controls.autoRotate = auto && solo
  camera.updateMatrixWorld()
  const size = Math.max(5, Math.min(21, w * 0.644))
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 83 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.position.set(x - 16, y + 22, z + 15)
  sun.target.position.set(x, y, z)
  dirty = true
}
function resize() {
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2, 2656 / innerWidth, 2656 / innerHeight))
  gl.setSize(innerWidth, innerHeight, false)
  if (pose) setLens()
}
function openShots(open) {
  $('shots').hidden = !open
  $('focusTitle').setAttribute('aria-expanded', String(open))
}
function help(open) {
  $('tips').hidden = !open
  $('help').setAttribute('aria-expanded', String(open))
}
function hideOptions() {
  openShots(false)
  help(false)
}
function makeOptions() {
  const host = $('shots')
  host.replaceChildren()
  for (const [i, [title]] of cameras[place].entries()) {
    const b = document.createElement('button')
    b.textContent = title
    b.dataset.number = String(i + 1).padStart(2, '0')
    b.dataset.shot = String(i)
    b.onclick = () => choose(place, i)
    host.append(b)
  }
}
function defaultShot(key) {
  return key === 'quay' && innerWidth < innerHeight * 0.841 ? 1 : 0
}
function choose(key, index = defaultShot(key)) {
  hideOptions()
  setSpin(false)
  if (place !== key) {
    place = key
    sets.show(place)
    if (matte) scene.remove(matte)
    if (place !== 'quay' && !cuts.has(place)) cuts.set(place, windowMatte(place))
    matte = cuts.get(place)
    if (matte) scene.add(matte)
    makeOptions()
  }
  const shots = cameras[key]
  shot = (index + shots.length) % shots.length
  const [title, lens, id] = shots[shot]
  model = !id || id === 'room' ? place : id
  isolated = id && id !== 'room' && id !== 'river'
  solo = !!id && id !== 'river'
  pose = lens
  if (object?.parent === scene) scene.remove(object)
  mixer = null
  sets.root.visible = !isolated
  if (isolated) {
    if (!loose.has(model)) {
      const root = exchangeModel(model)
      const animator = new T.AnimationMixer(root)
      for (const clip of animation(root)) animator.clipAction(clip).play()
      loose.set(model, { root, animator })
    }
    const { root, animator } = loose.get(model)
    object = root
    mixer = animator
    scene.add(root)
    if (model === 'west') pose = [lens[0], lens[1], lens[2], -2.017, 0, lens[5], lens[6]]
    if (model === 'east') pose = [lens[0], lens[1], lens[2], -2.037, 0, lens[5], lens[6]]
  } else {
    sets.active.root.visible = id !== 'river'
    object = id === 'river' ? sets.vista.root.getObjectByName('River') : sets.active.root
  }
  $('focusTitle').firstElementChild.textContent = title
  $('action').textContent = solo || id === 'river' ? '回全景' : gestures[key]
  $('save').title = '导出' + assets[model][0] + ' · GLB'
  for (const b of all('[data-place]')) b.setAttribute('aria-current', String(b.dataset.place === key))
  for (const b of all('[data-shot]')) b.setAttribute('aria-current', String(Number(b.dataset.shot) === shot))
  setMode(mode)
  setLens()
  draw()
}
function action() {
  if (solo || model === 'river') {
    choose(place, 0)
    return
  }
  const target = { quay: 5, noodles: 2, florist: 1, post: 1, tailor: 1 }[place]
  if (shot !== 0 || innerWidth < innerHeight * 0.841) choose(place, target)
  if (place === 'noodles') s.servedAt = s.t
  if (place === 'quay') s.pierBellAt = s.t
  if (place === 'florist') s.petalsAt = s.detailAt = s.t
  if (place === 'post') s.printAt = s.detailAt = s.t
  if (place === 'tailor') {
    s.sewnAt = s.t
    s.fabric = (s.fabric + 1) % 3
  }
  dirty = true
}
function draw() {
  sets.update(s, s.t)
  if (mode === 'wire') {
    const clear = gl.autoClear
    scene.overrideMaterial = base
    gl.render(scene, camera)
    scene.overrideMaterial = wire
    gl.autoClear = false
    gl.render(scene, camera)
    gl.autoClear = clear
  } else {
    scene.overrideMaterial = mode === 'clay' ? plaster : null
    look.render(scene, camera, place !== 'quay')
  }
  scene.overrideMaterial = null
  dirty = false
}
let last = 0
let spinDir = 1
function tick(ms) {
  if (document.hidden) return
  const delta = clamp((ms - last) * 0.001, 0, 0.117)
  if (!dirty && delta < 1 / 40) return
  last = ms
  if (
    !reduced ||
    s.t < 9 ||
    auto ||
    dirty ||
    Math.max(s.printAt, s.servedAt, s.sewnAt, s.petalsAt, s.pierBellAt) > s.t - 6
  ) {
    s.t += delta
    mixer?.update(delta)
    if (auto && !solo) {
      const pos = controls.getAzimuthalAngle() - pose[6]
      if (Math.abs(pos) > 0.344 && Math.sign(pos) === spinDir) spinDir *= -1
      controls.autoRotate = true
      controls.autoRotateSpeed = -0.424 * spinDir
    }
    controls.update(delta)
    draw()
  }
}

const caster = new T.Raycaster()
let down = null
canvas.addEventListener('pointerdown', (ev) => {
  if (ev.isPrimary && ev.button === 0) down = { x: ev.clientX, y: ev.clientY }
  else down = null
})
canvas.addEventListener('pointerup', (ev) => {
  if (!down || !ev.isPrimary) return
  const tap = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 4.5
  down = null
  if (!tap) return
  if (document.body.classList.contains('clean')) {
    document.body.classList.remove('clean')
    return
  }
  if (place !== 'quay' || solo || model === 'river' || shot === 5) return
  const uv = { x: (2 * ev.clientX) / innerWidth - 1, y: 1 - (2 * ev.clientY) / innerHeight }
  caster.setFromCamera(uv, camera)
  const blocks = ['West_block', 'East_block'].map((name) => object.getObjectByName(name))
  const hit = caster.intersectObjects(blocks, true).find((r) => r.object.isMesh)
  const map = {
    Noodles_storefront: 'noodles',
    Flowers_storefront: 'florist',
    Photo_storefront: 'post',
    Tailor_storefront: 'tailor',
    Photo_marquee: 'post',
  }
  for (let n = hit?.object; n; n = n.parent) {
    if (Object.hasOwn(map, n.name)) {
      choose(map[n.name])
      return
    }
  }
})
controls.addEventListener('start', () => {
  hideOptions()
  setSpin(false)
})
controls.addEventListener('change', () => {
  dirty = true
})
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault())
window.addEventListener('resize', () => {
  resize()
  draw()
})
for (const b of all('[data-place]')) b.onclick = () => choose(b.dataset.place)
for (const b of all('[data-mode]'))
  b.onclick = () => {
    hideOptions()
    setMode(b.dataset.mode)
    draw()
  }
$('prev').onclick = () => choose(place, shot - 1)
$('next').onclick = () => choose(place, shot + 1)
$('focusTitle').onclick = () => {
  help(false)
  openShots($('shots').hidden)
}
$('reset').onclick = () => {
  hideOptions()
  setSpin(false)
  setLens()
  draw()
}
$('action').onclick = () => {
  hideOptions()
  action()
  draw()
}
$('spin').onclick = () => {
  hideOptions()
  setSpin(!auto)
}
$('help').onclick = () => {
  openShots(false)
  help($('tips').hidden)
}
$('dismiss').onclick = () => help(false)
$('hide').onclick = () => {
  hideOptions()
  document.body.classList.toggle('clean')
}
$('still').onclick = () => {
  hideOptions()
  draw()
  const name = names[place] + '-' + cameras[place][shot][0] + '-' + mode
  canvas.toBlob((blob) => {
    if (blob) saveBlob(blob, name + '.png')
  }, 'image/png')
}
$('save').onclick = async () => {
  if (exportBusy) return
  const key = model
  exportBusy = $('save').disabled = true
  hideOptions()
  try {
    hint('正在打包' + assets[key][0] + '…', 0)
    await new Promise((resolve) => requestAnimationFrame(resolve))
    const data = await exportModel(key)
    saveBlob(new Blob([data], { type: 'model/gltf-binary' }), assets[key][0] + '.glb')
    hint('已生成 ' + assets[key][0] + '.glb')
  } catch (error) {
    hint('模型导出失败，请重新打开后重试')
    console.error(error)
  } finally {
    exportBusy = $('save').disabled = false
  }
}
window.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.altKey || event.metaKey) return
  const k = event.key.toLowerCase()
  if (/^[1-5]$/.test(k)) choose(places[Number(k) - 1])
  if (k === 'escape') {
    hideOptions()
    document.body.classList.remove('clean')
  }
  if (k === '?' || k === '/') $('help').click()
  if (k === 'arrowleft') $('prev').click()
  if (k === 'arrowright') $('next').click()
  if (k === '0') $('reset').click()
  if (k === 'h') $('hide').click()
  if (k === ' ') {
    event.preventDefault()
    $('action').click()
  }
  if (k === 'f') {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen?.().catch(() => hint('浏览器未允许全屏'))
  }
})
try {
  resize()
  const key = places.includes(query.get('place')) ? query.get('place') : 'quay'
  choose(
    key,
    query.has('shot')
      ? clamp(parseInt(query.get('shot'), 10) || 0, 0, cameras[key].length - 1)
      : defaultShot(key),
  )
  $('loading').hidden = true
  if (!manual) {
    hint(
      innerWidth > 700 ? '拖动旋转　·　滚轮缩放　·　点店面进门' : '拖动旋转　·　双指缩放　·　点店面进门',
      4200,
    )
    gl.setAnimationLoop(tick)
  } else {
    window.modelCheck = {
      choose,
      advance(dt = 0) {
        s.t += dt
        mixer?.update(dt)
        controls.update(dt)
        draw()
      },
      capture(lens, time, effect = {}) {
        s.t = time
        Object.assign(s, effect)
        pose = lens
        setLens()
        mixer?.setTime(time)
        draw()
      },
      describe() {
        return {
          place,
          shot,
          mode,
          model,
          solo,
          eye: camera.position.toArray(),
          target: controls.target.toArray(),
          time: s.t,
        }
      },
      views: cameras,
    }
  }
} catch (error) {
  $('loading').innerHTML = '<div>江岸模型馆<small>场景未能加载，请重新打开</small></div>'
  throw error
}
