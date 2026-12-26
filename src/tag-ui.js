import { isRaining } from './rain.js'
import { startTag, tagAction, pressTag, inReach, hatName, describeTag, keepSeconds, winPoints } from './umbrella-tag.js'

export function tagControls({ root, game, sound, choose, project, held }) {
  const s = game.state
  const layer = document.createElement('div')
  layer.className = 'tag-layer'
  layer.innerHTML = `
    <button type="button" data-tag="0"><i>1</i><span><strong>红帽</strong><small>WASD　Shift 冲刺</small></span><b></b><kbd>X</kbd></button>
    <button type="button" data-tag="1"><i>2</i><span><strong>蓝帽</strong><small>方向键　/ 冲刺</small></span><b></b><kbd>,</kbd></button>
    <div class="tag-pin" data-hat="0"></div><div class="tag-pin" data-hat="1"></div>
    <div class="tag-clock"><b></b><div><i></i></div></div>
    <button type="button" data-tag="again">再来一局 <kbd>空格</kbd></button>`
  root.appendChild(layer)
  const buttons = [0, 1].map((i) => layer.querySelector('[data-tag="' + i + '"]'))
  const labels = [...layer.querySelectorAll('.tag-pin')]
  const clock = layer.querySelector('.tag-clock')
  const reset = layer.querySelector('[data-tag="again"]')
  const put = (node, value) => {
    if (node.textContent !== value) node.textContent = value
  }
  function play(i, pointer = false) {
    if (!s.umbrellaTag) return
    choose(i)
    if (s.umbrellaTag.winner != null) return
    if (!isRaining(s)) {
      game.toggleTownRain(true)
      return
    }
    if (pointer && !inReach(s) && s.umbrellaTag.holder !== i) {
      // Mouse-only players can close the gap with a click. Moving by hand
      // cancels that route in the usual movement loop.
      const p = s.players[i],
        q = s.players[1 - i]
      const d = Math.hypot(p.x - q.x, p.z - q.z)
      game.walkTo(p, null, { x: q.x + (1.9 * (p.x - q.x)) / d, z: q.z + (1.9 * (p.z - q.z)) / d })
    }
    const result = pressTag(s, i)
    if (result === 'clash') sound('oops')
    else if (result === 'recover' || result === 'return') sound('catch')
  }
  function replay() {
    held.clear()
    game.halt()
    startTag(s)
    sound('latch')
  }
  layer.onclick = (e) => {
    const btn = e.target.closest('button')
    if (!btn || layer.hidden || !s.umbrellaTag || root.hidden) return
    btn.blur()
    if (btn === reset) replay()
    else play(Number(btn.dataset.tag), true)
  }
  function update() {
    const t = describeTag(s)
    layer.hidden = !t
    if (!t) return
    const rain = isRaining(s)
    const won = t.winner != null
    reset.hidden = !won
    const idle = t.holder == null
    const racing = !idle && t.left > 0 && !won
    clock.hidden = !racing
    if (racing) {
      put(clock.querySelector('b'), hatName[t.holder] + '守伞　' + t.left.toFixed(1) + ' 秒')
      clock.querySelector('i').style.width = (100 * t.left) / keepSeconds + '%'
    }
    const pos = s.players.map((p) => project(p.x, 2.91, p.z))
    for (const i of [0, 1]) {
      const button = buttons[i],
        label = labels[i]
      button.hidden = won || !rain
      const hasBoth = t.holder === i
      const wet = t.wet === i
      const reachable = t.near || hasBoth
      const action = reachable ? tagAction(s, i) : '追上' + hatName[1 - i]
      button.classList.toggle('chasing', wet)
      button.classList.toggle('locked', t.locked)
      put(button.querySelector('b'), action)
      put(
        button.querySelector('strong'),
        hatName[i] + '　' + '★'.repeat(t.scores[i]) + '☆'.repeat(winPoints - t.scores[i]),
      )
      label.hidden = won || !rain
      const [x, y] = pos[i]
      const near = Math.abs(pos[0][0] - pos[1][0]) < 9 && Math.abs(pos[0][1] - pos[1][1]) < 7
      const side = pos[0][0] === pos[1][0] ? (i ? 1 : -1) : pos[i][0] < pos[1 - i][0] ? -1 : 1
      label.style.left = Math.min(94, Math.max(6, x + (near ? 5 * side : 0))) + '%'
      label.style.top = Math.max(18, Math.min(75, y)) + '%'
      label.classList.toggle('wet', wet)
      put(label, i + 1 + '　' + (wet ? '还我伞！' : hasBoth ? '两把伞' : hatName[i]))
    }
    if (won) return [hatName[t.winner] + '胜！', '红帽 ' + t.scores[0] + ' 星　·　蓝帽 ' + t.scores[1] + ' 星']
    if (!rain) return ['搭档抢伞', '先叫雨，再靠近搭档，拿走对方的伞。']
    if (t.line) return ['江岸', t.line]
    if (idle) return ['抢伞赛', '拿走伞守住 5 秒，或及时抢回，得一星。先到三星赢。']
    return t.left > 0
      ? [hatName[t.wet], '淋雨跑得更快！追上去，抢回自己的伞。']
      : [hatName[t.holder], '守住了！现在可以还伞，搭档也能来抢。']
  }
  function camera() {
    const [a, b] = s.players,
      dx = Math.abs(a.x - b.x),
      dz = Math.abs(a.z - b.z)
    const w = Math.max(11.5, dx * 1.43 + 7.2, dz * 2.1 + 9.2, dx * 1.4 + dz * 0.6 + 6.6)
    return {
      x: (a.x + b.x) / 2,
      y: 1.16,
      z: (a.z + b.z) / 2 + 0.26,
      w,
      angle: Math.min(32, 15 + dz * 1.45),
      fov: 35,
      yaw: 0,
    }
  }
  return { camera, play, update, replay }
}
