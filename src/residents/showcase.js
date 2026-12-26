import { residents } from '../town.js'
import { wishes } from '../story.js'
import { chibiSticker } from '../chibi.js'
import { surface } from '../render.js'
import { residentDoll } from './index.js'
import { profiles } from './profiles.js'

const $ = q => document.querySelector(q)
const canvas = $('canvas')
const moods = [['idle', '平常'], ['happy', '高兴'], ['shy', '害羞'], ['shock', '吃惊']]
const nav = $('nav')
const dolls = []
let stage, actor, i, clip = 'signature', zoom = false, yaw = 0, tilt = 8
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
let t = 0, last = 0, drag

function size() {
  if (!stage) return
  const { clientWidth: w, clientHeight: h } = canvas
  const ratio = Math.min(window.devicePixelRatio || 1, 2, 1360 / Math.max(w, h))
  stage.gl.setSize(w * ratio, h * ratio, false)
  draw()
}
function draw() {
  if (!stage || !actor) return
  const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1)
  const profile = profiles[i]
  const style = clip === 'signature' ? profile.action : clip === 'happy' ? 'smile' : clip
  actor.root.rotation.y = yaw
  const amount = clip === 'signature' ? (1 + Math.cos(t * 2.17)) / 2 : 1
  actor.perform(t + 1.12, style, amount)
  // Keep the cap badge, the ribbon and the raised hand in the close-up.
  const w = zoom ? Math.max(1.63, 1.79 * aspect) : Math.max(1.78, 2.46 * aspect)
  const center = zoom ? [1.28, 1.25, 1.11, 1.14, 1.38, 1.14][i] : 0.98
  stage.view(w, center, tilt, 0, 0, 23, 0, aspect)
  stage.render()
}
function mark() {
  for (const b of document.querySelectorAll('[data-clip]'))
    b.setAttribute('aria-pressed', b.dataset.clip === clip)
  $('#pause').textContent = paused ? '继续' : '定格'
  $('#pause').setAttribute('aria-pressed', paused)
  $('#zoom').textContent = zoom ? '全身' : '放大'
  $('#zoom').setAttribute('aria-pressed', zoom)
}
function choose(n) {
  i = n
  const p = profiles[n]
  const r = residents[n]
  document.body.style.setProperty('--dye', p.color)
  for (const [j, b] of [...nav.children].entries()) b.setAttribute('aria-pressed', j === n)
  $('#picture img').src = window.ink[n]
  $('#picture img').alt = r.name + '半身像'
  $('#chapter').textContent = `第${['一', '二', '三'][r.wish]}辑　·　${wishes[r.wish].title}`
  $('h1').textContent = r.name
  $('#job').textContent = r.job
  $('blockquote').textContent = r.line
  $('footer em').textContent = '0' + (n + 1) + ' / 06'
  $('#moods').innerHTML = moods.map(([id, label]) =>
    `<button data-clip="${id}">${chibiSticker(n, id)}<span>${label}</span></button>`).join('')
  $('[data-clip=signature]').textContent = p.cue
  if (stage) {
    if (actor) actor.root.visible = false
    actor = dolls[n] ??= residentDoll(stage.scene, n)
    actor.root.visible = true
    actor.root.scale.setScalar(p.height)
    t = 0
    yaw = -0.21
    tilt = 8
    clip = 'signature'
    mark()
    draw()
  } else {
    $('#still').innerHTML = chibiSticker(n, 'idle').replaceAll(`cb-${n}-idle`, 'still-icon') +
      '<p>立绘与表情预览<br>查看模型请使用支持 WebGL 2 的浏览器</p>'
    for (const b of document.querySelectorAll('#moods button')) b.disabled = true
  }
}
for (const [j, r] of residents.entries()) {
  const b = document.createElement('button')
  b.textContent = r.name
  b.onclick = () => choose(j)
  nav.append(b)
}
// Reuse the real model, including animated sleeves and hand-held props.
// The viewer is self-contained and never reads or writes the game's saves.
try {
  stage = surface(canvas, true, size)
  stage.gl.setPixelRatio(1)
  stage.gl.setClearColor(0, 0)
  stage.amb.intensity = 1.05
  stage.key.intensity = 1.54
  stage.rim.intensity = 0.81
  stage.fill.intensity = 0.34
  Object.assign(stage.key.shadow.camera, { left: -2, right: 2, top: 2.8, bottom: -2.8 })
  stage.key.shadow.camera.updateProjectionMatrix()
  size()
  new ResizeObserver(size).observe(canvas)
} catch {
  stage = null
  canvas.hidden = $('.controls').hidden = $('.actions').hidden = true
  $('#still').hidden = false
  $('footer span').textContent = '按数字 1 – 6 换人'
}
choose(0)
function tick(now) {
  if (!paused && !document.hidden && now - last > 1000 / 40) {
    t += Math.min(0.07, (now - last) / 1000)
    last = now
    draw()
  }
  requestAnimationFrame(tick)
}
if (stage) requestAnimationFrame(tick)
document.addEventListener('click', e => {
  const b = e.target.closest('[data-clip]')
  if (!b || !stage) return
  clip = b.dataset.clip
  t = clip === 'walk' ? 0.07 : 0
  mark()
  draw()
})
$('#pause').onclick = () => { paused = !paused; mark() }
$('#zoom').onclick = () => { zoom = !zoom; mark(); draw() }
$('#reset').onclick = () => { tilt = 8; yaw = 0; draw() }
$('#back').onclick = () => { tilt = 8; yaw = Math.PI; draw() }
canvas.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return
  drag = { x: e.clientX, y: e.clientY, yaw, tilt }
  canvas.setPointerCapture(e.pointerId)
}
canvas.onlostpointercapture = () => { drag = null }
canvas.onpointermove = e => {
  if (!drag || !e.isPrimary) return
  yaw = drag.yaw + (e.clientX - drag.x) * Math.PI * 1.9 / canvas.clientWidth
  tilt = Math.max(-8, Math.min(27, drag.tilt + (e.clientY - drag.y) * 64 / canvas.clientHeight))
  draw()
}
document.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey) return
  if (/^[1-6]$/.test(e.key)) choose(Number(e.key) - 1)
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    yaw += e.key === 'ArrowLeft' ? -Math.PI / 4 : Math.PI / 4
    draw()
  }
})
