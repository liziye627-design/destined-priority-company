import { tagControls } from './tag-ui.js'
import { startTag, describeTag } from './umbrella-tag.js'
import {
  isRaining,
  canTake,
  onStreet,
  meetingSpot,
  pairDistance,
  umbrellaOwners,
  umbrellaColors,
  rainSide,
} from './rain.js'

const cloud =
  '<svg viewBox="0 0 32 30" aria-hidden="true"><path fill="#fff6d9" d="M8 19a6.2 6.2 0 1 1 .6-12.4A8.2 8.2 0 0 1 24 9a5 5 0 0 1 0 10z"/><path d="m10 22-1.8 4m8-4-1.8 4m8-4-1.8 4"/></svg>'
const sun =
  '<svg viewBox="0 0 32 30" aria-hidden="true"><circle cx="16" cy="15" r="6" fill="#ffd365"/><path d="M16 2v3m0 20v3M3 15h3m20 0h3M7 6l2.5 2.5m13 13L25 24M7 24l2.5-2.5m13-13L25 6"/></svg>'
const fold =
  '<svg viewBox="0 0 44 44" aria-hidden="true"><g transform="rotate(35 22 22)"><path d="M22 33V6" stroke="#573837"/><path fill="currentColor" d="m22 5 6 25-6-2-6 2z"/><path d="M18 21h8"/><path d="M22 29v7a3 3 0 0 0 6 0" stroke="#573837"/></g></svg>'

function caption(s) {
  const m = s.rainMeet
  if (!m) return ['江岸', '陈屿和林夏各有一把伞。下一场雨，试试拿走一把。']
  if (m.taken == null) {
    if (!canTake(s))
      return m.returned != null
        ? ['邮差包', '伞还给了' + umbrellaOwners[m.returned] + '。']
        : ['雨来了', '等他们走出屋檐，撑开两把伞。']
    return ['借伞', '点一把伞，把它悄悄收进邮差包。']
  }
  const age = s.t - m.takenAt
  if (age < 1.2) return m.taken === 0 ? ['陈屿', '哎？我刚刚还握着伞柄呢。'] : ['林夏', '我的伞呢？画纸要湿了！']
  if (m.sharedAt == null || s.t - m.sharedAt < 1.6)
    return m.taken === 0 ? ['林夏', '陈屿，快过来！你的相机不能淋雨。'] : ['陈屿', '别拿画本挡，往我这儿站一点。']
  if (s.t - m.sharedAt < 4.3)
    return m.taken === 0
      ? ['陈屿', '你就顾着我的相机。画本给我，我替你挡着。']
      : ['林夏', '伞都偏到我这边了。你右肩呢？']
  return m.taken === 0 ? ['林夏', '喂，桥在那边。你镜头怎么一直对着我？'] : ['陈屿', '那你……能再靠近一点吗？']
}

export function rainControls({ hud, game, project, sound, held, hit, hitTag, enabled, choose, cancelRoute, portrait }) {
  const s = game.state
  const root = document.createElement('section')
  root.id = 'rainView'
  root.hidden = true
  root.setAttribute('aria-label', '借走一把伞')
  root.innerHTML = `
  <div class="rain-location"><span>晚风镇</span><b>借走一把伞</b></div>
  <div class="rain-tools">
    <button type="button" data-rain="switch"><span>和搭档抢伞</span><kbd>U</kbd></button>
    <button type="button" data-rain="clear">${sun}放晴 <kbd>Y</kbd></button>
    <button type="button" data-rain="exit">回街上 <kbd>Esc</kbd></button>
  </div>
  <button type="button" class="rain-pick blue-cloth" data-rain="0"><kbd>X</kbd>拿走陈屿的蓝伞</button>
  <button type="button" class="rain-pick gold-cloth" data-rain="1"><kbd>,</kbd>拿走林夏的杏黄伞</button>
  <div class="rain-text" role="status" aria-live="polite"><strong></strong><span></span></div>
  <button type="button" data-rain="call">${cloud}下一场雨 <kbd>Y</kbd></button>
  <button type="button" data-rain="photo" hidden>
    <svg viewBox="0 0 32 30" aria-hidden="true"><path d="M4 8h5l3-4h8l3 4h5c1 0 2 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z"/><circle cx="16" cy="17" r="6"/><path d="M25 12h1"/></svg>
    拍张合照 <kbd>P</kbd>
  </button>
  <button type="button" data-rain="return">${fold}<span></span><b>还伞 <kbd>空格</kbd></b></button>`
  hud.appendChild(root)
  const tag = tagControls({ root, game, sound, choose, project, held })
  const btn = (key) => root.querySelector('[data-rain="' + key + '"]')
  const line = root.querySelector('.rain-text span'),
    who = root.querySelector('.rain-text strong')
  const give = btn('return')
  const set = (el, t) => {
    if (el.textContent !== t) el.textContent = t
  }
  const active = () => !root.hidden && onStreet(s)
  function exit() {
    if (s.umbrellaTag) {
      held.clear()
      game.halt()
      s.umbrellaTag = null
    }
    root.hidden = true
    hud.classList.remove('watch-rain')
  }
  function focus(duel = false) {
    if (!onStreet(s) || !enabled() || s.pass || s.players.some((p) => p.work)) return false
    cancelRoute()
    if (isRaining(s) && !s.rainMeet) game.toggleTownRain(true)
    held.clear()
    game.halt()
    if (duel && !s.umbrellaTag) startTag(s)
    if (!duel) s.umbrellaTag = null
    root.hidden = false
    hud.classList.add('watch-rain')
    update()
    return true
  }
  function toggle() {
    if (!enabled() || !onStreet(s)) return
    if (isRaining(s)) {
      game.toggleTownRain(false)
      sound('latch')
    } else {
      if (!active() && !focus()) {
        game.say('等手里的东西传完，再来叫雨吧。')
        return
      }
      game.toggleTownRain(true)
    }
    update()
  }
  function take(i) {
    if (s.umbrellaTag || (!active() && !focus())) return
    game.borrowUmbrella(i)
    update()
  }
  function update() {
    if (root.hidden) return
    if (!onStreet(s)) {
      exit()
      return
    }
    const m = s.rainMeet
    const wet = isRaining(s)
    const duel = !!s.umbrellaTag
    const packed = !duel && m?.taken != null
    root.classList.toggle('tag-mode', duel)
    root.classList.toggle('tag-won', s.umbrellaTag?.winner != null)
    set(root.querySelector('.rain-location b'), duel ? '搭档抢伞' : '借走一把伞')
    set(btn('switch').querySelector('span'), duel ? '撮合居民' : '和搭档抢伞')
    root.classList.toggle('has-rain', wet)
    root.classList.toggle('packed', packed)
    btn('clear').hidden = !wet
    btn('call').hidden = wet || s.umbrellaTag?.winner != null
    give.hidden = !packed
    btn('photo').hidden = !packed || m.sharedAt == null || s.t - m.sharedAt < 0.55 || pairDistance(s) > 1.18
    if (packed) {
      give.classList.toggle('blue-cloth', m.taken === 0)
      give.classList.toggle('gold-cloth', m.taken === 1)
      set(give.querySelector('span'), '邮差包 · ' + umbrellaOwners[m.taken] + '的' + umbrellaColors[m.taken])
    }
    const [speaker, words] = tag.update() || caption(s)
    set(who, speaker)
    set(line, words)
    const points = s.world.people.slice(0, 2).map((n) => project(n.x, 2.7, n.z))
    const reversed = points[0][0] > points[1][0]
    for (const i of [0, 1]) {
      const pick = btn(i)
      pick.hidden = duel || !canTake(s)
      if (pick.hidden) continue
      const [x, y] = points[i]
      const left = i === Number(reversed)
      const gap = Math.max(0, 18 - Math.abs(points[0][0] - points[1][0])) / 2
      const loc = Math.max(10, Math.min(90, x + (left ? -1 : 1) * gap))
      pick.style.left = loc + '%'
      pick.style.top = Math.max(21, Math.min(68, y)) + '%'
      pick.style.setProperty('--arrow', Math.min(5, Math.max(-5, x - loc)) + 'cqw')
    }
  }
  function camera() {
    if (s.umbrellaTag) return tag.camera()
    const [x, z] = meetingSpot(s)
    // Keep the photo shop and both river lights in the opening frame.
    const [a, b] = s.world.people
    if (!s.rainMeet) return { x: x + 0.55, z: z + 0.2, w: 13.9, y: 1.85, angle: 10, fov: 35, yaw: 0.08 }
    if (a.room || b.room) return { x: x + 0.87, z: z + 0.18, w: 13.7, y: 1.83, angle: 11, fov: 35, yaw: 0.08 }
    const span = pairDistance(s)
    const close = s.rainMeet.sharedAt != null
    const cx = (a.x + b.x) * 0.5,
      cz = (a.z + b.z) * 0.5
    return {
      x: cx,
      z: cz + 0.12,
      w: Math.max(close ? 7 : 8.75, span * 1.42 + 4.9),
      y: close ? 1.23 : 1.49,
      angle: close ? 8.5 : 11.5,
      fov: 34,
      yaw: close ? rainSide(s, s.rainMeet.taken) * 0.14 : 0.035,
    }
  }
  function key(k) {
    if (!enabled() || !onStreet(s)) return false
    if (k === 'KeyY') {
      toggle()
      return true
    }
    if (k === 'KeyU') {
      focus(!s.umbrellaTag)
      return true
    }
    if (s.umbrellaTag) {
      if (k === 'Escape') {
        exit()
        return true
      }
      if (k === 'Space') {
        if (s.umbrellaTag.winner != null) tag.replay()
        else if (!isRaining(s)) toggle()
        return true
      }
      if (k === 'KeyX' || k === 'Comma') {
        tag.play(k === 'KeyX' ? 0 : 1)
        update()
        return true
      }
      if (['KeyE', 'Enter', 'KeyQ', 'Period', 'KeyG', 'KeyH'].includes(k)) exit()
      return false
    }
    if ((k === 'KeyX' || k === 'Comma') && isRaining(s)) {
      take(k === 'KeyX' ? 0 : 1)
      return true
    }
    if (!active()) return false
    if (k === 'KeyP' && !btn('photo').hidden) {
      portrait()
      return true
    }
    if (k === 'Escape') {
      exit()
      return true
    }
    if (k === 'Space') {
      if (s.rainMeet?.taken != null) game.giveBackUmbrella()
      else if (!isRaining(s)) toggle()
      update()
      return true
    }
    if (
      [
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'ArrowUp',
        'ArrowDown',
        'ArrowRight',
        'ArrowLeft',
        'KeyE',
        'Enter',
        'KeyQ',
        'Period',
        'ShiftLeft',
        'ShiftRight',
        'KeyR',
        'Slash',
        'KeyG',
        'KeyH',
      ].includes(k)
    )
      exit()
    return false
  }
  function click(ray) {
    if (!enabled() || !onStreet(s)) return false
    if (s.umbrellaTag) {
      const id = hitTag(ray)
      if (id == null) return false // preserve click-to-walk on empty pavement
      // Tap either the open or folded canopy in the other player's hand.
      tag.play(1 - (s.umbrellaTag.holder ?? id), true)
      return true
    }
    if (canTake(s)) {
      const owner = hit(ray)
      if (owner != null) {
        take(owner)
        return true
      }
    }
    return active()
  }
  root.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-rain]')
    if (!button || button.hidden || !enabled() || !active()) return
    const key = button.dataset.rain
    button.blur()
    if (key === 'exit') exit()
    else if (key === 'switch') focus(!s.umbrellaTag)
    else if (key === 'call' || key === 'clear') toggle()
    else if (key === 'photo') portrait()
    else if (key === 'return') game.giveBackUmbrella()
    else if (key === '0' || key === '1') take(Number(key))
    update()
  })
  return {
    active,
    focus,
    toggle,
    exit,
    key,
    click,
    update,
    camera,
    describe() {
      const m = s.rainMeet
      return {
        weather: isRaining(s) ? 'rain' : 'clear',
        focused: active(),
        ready: canTake(s),
        bag: m?.taken ?? null,
        remaining: m?.taken == null ? null : 1 - m.taken,
        shared: m?.sharedAt != null,
        tag: describeTag(s),
        line: active() ? [who.textContent, line.textContent] : null,
      }
    },
  }
}
