import { wishes } from './story.js'
import { plaque } from './paper.js'
import { capsuleWorld } from './capsule-world.js'
import { sound } from './sound.js'

// A single shared close-up. The model owns the camera, the game owns every
// transfer and unlock. Neither a focus change nor a skipped animation awards mail.
export function capsuleView(surface, el, game) {
  const model = capsuleWorld(surface)
  const s = game.state
  let time = 0, state = '', story = null, drag = null, turn = 0
  const play = {}
  const find = (key) => el.querySelector('[data-egg="' + key + '"]')
  const action = (key) => {
    if (key === 'return') game.leaveCapsule()
    if (key === 'turn' || key === 'dial' || key === 'another') game.turnCapsule()
    if (key === 'skip') game.revealCapsule()
    if (key === 'carry' || key === 'accept') game.takeCapsule(key === 'accept')
    if (key === 'pet' || key === 'boat') {
      play[key] = time
      sound(key)
    }
    if (/^[0-3]$/.test(key) && !game.turnCapsule(Number(key))) {
      el.querySelector('.egg-copy p').textContent = '「' + wishes[key].name + '」在搭档手里，试试别的心愿吧。'
    }
  }
  function key(code) {
    const c = s.capsule
    if (code === 'Escape') return game.leaveCapsule()
    if (code === 'Space' || code === 'KeyE' || code === 'Enter') {
      if (c.stage === 'spin') return game.revealCapsule()
      if (c.stage === 'ready') return game.turnCapsule()
      return game.takeCapsule(true)
    }
    if (c.stage === 'spin') return
    if (code === 'KeyQ' || code === 'Period') return game.takeCapsule()
    if (c.stage === 'open' && (code === 'KeyD' || code === 'ArrowRight')) game.turnCapsule()
    if (c.stage === 'open' && (code === 'KeyA' || code === 'ArrowLeft')) {
      const pool = game.availableCapsules()
      game.turnCapsule(pool.at(pool.indexOf(c.id) - 1))
    }
  }
  function open() {
    time = turn = 0
    Object.assign(play, { yaw: 0, grip: 0, pet: -2, boat: -2 })
    state = ''
    const player = s.capsule.player
    const stamps = s.delivered.filter((id) => id < 3).length
    el.className = 'capsule'
    el.innerHTML = `
      <div class="egg-stage" aria-hidden="true"></div>
      <button type="button" data-egg="return" aria-label="回阁楼">回阁楼 <span>×</span></button>
      <section class="egg-copy" aria-live="polite">
        <div class="egg-id"><i></i><span></span><i></i></div>
        <h1></h1>
        <p></p>
        <div class="egg-actions">
          <button class="egg-main" data-egg="turn">扭一颗心愿</button>
          <button class="egg-main" data-egg="accept">接单上班</button>
          <div class="egg-options"><button data-egg="another">换一颗</button><em></em><button data-egg="carry">先拿着</button></div>
        </div>
        <div class="egg-collection">
          <div class="egg-stamps"></div>
          <div class="egg-count">居民心愿已送达　${stamps} / 3</div>
        </div>
      </section>
      <button type="button" data-egg="skip">空格　跳过开蛋　›</button>
      <div class="egg-foot"><b class="${player ? 'blue' : 'red'}">${player ? '蓝帽' : '红帽'}</b><span></span></div>`
    for (const id of game.unlocked() ? [0, 1, 2, 3] : [0, 1, 2]) {
      const label = wishes[id].name
      const done = s.delivered.includes(id)
      const b = document.createElement('button')
      b.type = 'button'
      b.dataset.egg = id
      b.disabled = !game.availableCapsules().includes(id)
      b.title = label + (b.disabled ? ' · 搭档手里' : done ? ' · 已送达，再听一次' : ' · 听这个心愿')
      b.setAttribute('aria-label', b.title)
      b.classList.toggle('delivered', done)
      b.append(plaque(id).canvas)
      el.querySelector('.egg-stamps').append(b)
    }
    el.querySelectorAll('[data-egg]').forEach((b) => {
      b.onclick = () => action(b.dataset.egg)
    })
    const stage = el.querySelector('.egg-stage')
    stage.onpointerdown = (ev) => {
      if (s.capsule.stage === 'spin' || drag || ev.button !== 0) return
      stage.setPointerCapture(ev.pointerId)
      const r = el.getBoundingClientRect()
      const target = s.capsule.stage === 'ready'
        ? model.hit((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height)
        : null
      drag = { x: ev.clientX, y: ev.clientY, start: play.yaw, id: ev.pointerId, target, moved: false }
    }
    stage.onpointermove = (ev) => {
      if (drag?.id !== ev.pointerId) return
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y
      if (Math.hypot(dx, dy) >= 6) drag.moved = true
      if (drag.target === 'dial') {
        const grip = Math.min(0.46, Math.hypot(dx, dy) * 6 / el.clientWidth)
        if (Math.floor(grip * 14) > Math.floor(play.grip * 14)) sound('ratchet')
        play.grip = grip
      } else play.yaw = drag.start + dx * 6 / el.clientWidth
    }
    stage.onlostpointercapture = () => {
      if (drag?.target === 'dial') play.grip = 0
      drag = null
    }
    stage.onpointerup = (ev) => {
      if (drag?.id !== ev.pointerId) return
      const tap = !drag.moved && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 6
      if (drag.target && (tap || drag.target === 'dial') && s.capsule.stage === 'ready') action(drag.target)
      drag = null
    }
    sync()
  }
  function sync() {
    const c = s.capsule
    if (state === c.stage && story === c.id) return
    state = c.stage
    story = c.id
    el.dataset.mode = state
    const opened = state === 'open', w = wishes[c.id]
    const bonus = game.unlocked() && !s.delivered.includes(3) && game.availableCapsules().includes(3)
    const op = c.player ? '回车' : 'E'
    const pass = c.player ? '句号' : 'Q'
    el.querySelector('.egg-id span').textContent = opened ? w.from + '　·　' + w.name : '晚风镇　·　愿望阁'
    el.querySelector('h1').textContent = opened ? w.title : '心愿扭蛋机'
    el.querySelector('p').textContent = opened ? '“' + w.line + '”' :
      bonus ? '有一颗星光扭蛋，写着你们的名字。' : '今天，谁有话想说？'
    el.querySelector('.egg-foot span').textContent = opened
      ? op + '  上班　　 ← →  换一颗　　 ' + pass + '  先拿着'
      : op + '  扭一颗　　 拖动看小镇　 点小屋选心愿'
    find('turn').hidden = opened
    find('accept').hidden = !opened
    el.querySelector('.egg-options').hidden = !opened
    el.querySelector('.egg-collection').hidden = opened
    find('skip').hidden = state !== 'spin'
    drag = null
    if (state === 'open') play.yaw = play.grip = 0
  }
  return {
    open, key,
    close() {
      drag = null
      delete el.dataset.mode
    },
    tick(dt) {
      time += dt
      const c = s.capsule
      if (c.stage === 'spin') {
        const next = Math.min(7, Math.floor(c.elapsed * 10))
        if (next > turn) sound('ratchet')
        if (c.elapsed >= 0.83 && c.elapsed - dt < 0.83) sound('catch')
        turn = next
      } else turn = 0
    },
    draw() {
      sync()
      model.draw(time, s.capsule, s.delivered, play)
    },
  }
}
