// Tactile per-wish mini-mechanics & sneaky shop assist modals:
// 1. Wish 0 Darkroom Negative Alignment ("拉回被裁掉的倒影") — 2P (A/D + ←/→) or solo sliders
// 2. Envelope Handwritten Slip ("封信前塞一句亲笔小纸条") — drives AI/offline letter reaction
// 3. 3D Noodle Shop Fridge Soda Choice ("常温 vs 冰镇橘子汽水") — live 3D villager reaction

import { chibiSticker } from './chibi.js'

const SLIP_CHIPS = [
  ['别擦镜头了快夸她！', '翻开画册第47页背面！', '雨伞再往她那边偏三寸！'],
  ['价签撕啦放心别衣领！', '今晚早点关门喝热酒酿！', '摸摸围裙兜里的小布花！'],
  ['今晚批你摸鱼吃热面！', '这瓶橘子汽水没冰过哦！', '慢点走，末班船会等你！'],
]

function esc(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

export function mountDarkroomAlign(el, { game, sound, onFinish, onClose }) {
  let crop = 24 // Target: 68..84 (P1 A/D or slider 1)
  let light = 22 // Target: 60..78 (P2 ←/→ or slider 2)
  let locked = false
  let holdGood = 0
  let elapsed = 0
  let raf = 0
  let lastT = performance.now()
  const keys = new Set()

  el.innerHTML = `
    <section class="mini-card darkroom-card">
      <button class="close" type="button" data-close aria-label="关闭暗房">×</button>
      <div class="mini-eyebrow">暗房显影台 · 第 001 单专属双人机关</div>
      <h2>拉回渡船窗玻璃里被裁掉的倒影</h2>
      <p class="mini-sub">照片右缘裁掉了陈屿举着相机的半个肩膀——红帽向右拉动底片取景框，蓝帽调亮林夏第 47 页速写透光板，让两道桥灯重合！</p>
      <div class="darkroom-stage">
        <canvas id="darkroomCanvas" width="720" height="340"></canvas>
        <div class="darkroom-badge" id="darkroomBadge">对齐中…</div>
      </div>
      <div class="darkroom-controls">
        <label class="dr-ctrl red-ctrl">
          <span><b>1 红帽</b> <kbd>A</kbd><kbd>D</kbd> 拉动底片框（向右露出陈屿）</span>
          <input id="drCrop" type="range" min="0" max="100" value="${crop}">
        </label>
        <label class="dr-ctrl blue-ctrl">
          <span><b>2 蓝帽</b> <kbd>←</kbd><kbd>→</kbd> 调亮透光板（叠合速写与窗影）</span>
          <input id="drLight" type="range" min="0" max="100" value="${light}">
        </label>
      </div>
      <div class="mini-actions">
        <button type="button" class="cta alt" data-close>稍后再试</button>
        <button type="button" class="cta" id="drSnap" disabled>对齐后自动显影</button>
      </div>
    </section>
  `

  const cvs = el.querySelector('#darkroomCanvas')
  const ctx = cvs.getContext('2d')
  const cropInput = el.querySelector('#drCrop')
  const lightInput = el.querySelector('#drLight')
  const badge = el.querySelector('#darkroomBadge')
  const snapBtn = el.querySelector('#drSnap')

  function inZone() {
    return crop >= 68 && crop <= 84 && light >= 60 && light <= 78
  }

  function finish() {
    if (locked) return
    locked = true
    sound?.('snap')
    game.completeNegativeAlign()
    const speedScore = Math.max(420, Math.round(1000 - elapsed * 26))
    const grade = speedScore >= 760 ? 'S' : speedScore >= 580 ? 'A' : 'B'
    onFinish?.(speedScore, grade, { elapsed })
    badge.textContent = `★ 咔嚓显影！${grade}级 (${speedScore}分)`
    badge.className = 'darkroom-badge locked'
    setTimeout(() => onClose(), 520)
  }

  function draw(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000)
    lastT = now
    if (!locked) elapsed += dt
    if (!locked) {
      const speed = 58
      if (keys.has('KeyA')) crop = Math.max(0, crop - speed * dt)
      if (keys.has('KeyD')) crop = Math.min(100, crop + speed * dt)
      if (keys.has('ArrowLeft')) light = Math.max(0, light - speed * dt)
      if (keys.has('ArrowRight')) light = Math.min(100, light + speed * dt)
      cropInput.value = String(Math.round(crop))
      lightInput.value = String(Math.round(light))
    }

    const cropGood = crop >= 68 && crop <= 84
    const lightGood = light >= 60 && light <= 78
    const aligned = cropGood && lightGood

    if (aligned && !locked) {
      holdGood += dt
      if (holdGood >= 0.48) finish()
    } else {
      holdGood = Math.max(0, holdGood - dt * 2)
    }

    // Paint vintage 35mm darkroom lightbox
    ctx.fillStyle = '#1b1419'
    ctx.fillRect(0, 0, 720, 340)

    // Film sprocket holes top & bottom
    ctx.fillStyle = '#332528'
    ctx.fillRect(0, 0, 720, 32)
    ctx.fillRect(0, 308, 720, 32)
    ctx.fillStyle = '#f6ebd2'
    for (let x = 18; x < 710; x += 36) {
      ctx.fillRect(x, 8, 18, 14)
      ctx.fillRect(x, 318, 18, 14)
    }
    ctx.fillStyle = '#e89d58'
    ctx.font = '700 12px monospace'
    ctx.fillText('KODAK 400 · FRAME 36A · 晚风渡口', 24, 298)

    // Warm darkroom backlit film pane
    const glowAlpha = 0.25 + (light / 100) * 0.72
    const bg = ctx.createLinearGradient(0, 32, 0, 308)
    bg.addColorStop(0, `rgba(${Math.round(45 + 165 * glowAlpha)}, ${Math.round(48 + 140 * glowAlpha)}, ${Math.round(78 + 90 * glowAlpha)}, 1)`)
    bg.addColorStop(1, `rgba(${Math.round(88 + 150 * glowAlpha)}, ${Math.round(62 + 115 * glowAlpha)}, ${Math.round(66 + 75 * glowAlpha)}, 1)`)
    ctx.fillStyle = bg
    ctx.fillRect(28, 36, 664, 268)

    // Distant ferry bridge arches (target alignment cue!)
    ctx.strokeStyle = `rgba(255, 240, 196, ${0.32 + glowAlpha * 0.55})`
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(40, 178)
    ctx.lineTo(680, 178)
    for (let i = 0; i < 4; i++) {
      ctx.moveTo(70 + i * 150, 178)
      ctx.quadraticCurveTo(145 + i * 150, 118, 220 + i * 150, 178)
    }
    ctx.stroke()

    // Lin Xia's silhouette on left (always in the window)
    ctx.fillStyle = '#3d282c'
    ctx.beginPath()
    ctx.arc(248, 144, 28, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(212, 295)
    ctx.quadraticCurveTo(222, 182, 248, 176)
    ctx.quadraticCurveTo(276, 182, 288, 295)
    ctx.fill()
    // Her sketchpad
    ctx.fillStyle = '#fff5df'
    ctx.fillRect(268, 206, 46, 36)

    // Chen Yu's silhouette — slides smoothly from cropped-out right edge into the ferry window!
    const chenX = 636 - (crop / 100) * 246
    ctx.fillStyle = aligned ? '#2d3b4d' : 'rgba(45, 59, 77, 0.85)'
    ctx.beginPath()
    ctx.arc(chenX, 134, 29, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(chenX - 38, 295)
    ctx.quadraticCurveTo(chenX - 28, 172, chenX, 166)
    ctx.quadraticCurveTo(chenX + 30, 172, chenX + 40, 295)
    ctx.fill()
    // Vintage camera held up by Chen Yu
    ctx.fillStyle = '#1b1d22'
    ctx.fillRect(chenX - 42, 152, 34, 24)
    ctx.fillStyle = '#f8d278'
    ctx.beginPath()
    ctx.arc(chenX - 25, 164, 7, 0, Math.PI * 2)
    ctx.fill()

    // Lin Xia's page-47 sketch overlay ghost that snaps into register with backlight slider!
    const ghostOffset = (light - 69) * 1.9
    ctx.save()
    ctx.strokeStyle = lightGood ? '#ffe588' : 'rgba(255, 224, 166, 0.52)'
    ctx.lineWidth = lightGood ? 2.8 : 1.8
    ctx.setLineDash(lightGood ? [] : [6, 5])
    ctx.beginPath()
    ctx.arc(449 + ghostOffset, 134, 32, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeRect(410 + ghostOffset, 168, 76, 118)
    ctx.restore()

    // Red/Gold Vintage Viewfinder Crop Frame
    const frameX = 112 + (crop / 100) * 116
    ctx.strokeStyle = aligned ? '#ffe375' : cropGood ? '#8ee0a8' : '#e45b4f'
    ctx.lineWidth = aligned ? 4.5 : 3
    ctx.strokeRect(frameX, 54, 344, 232)
    // Darken cropped exterior outside viewfinder
    ctx.fillStyle = 'rgba(12, 8, 12, 0.58)'
    ctx.fillRect(28, 36, Math.max(0, frameX - 28), 268)
    ctx.fillRect(frameX + 344, 36, Math.max(0, 692 - (frameX + 344)), 268)

    // Alignment feedback text
    if (!locked) {
      if (aligned) {
        badge.textContent = '✦ 倒影重合啦！保持稳定显影中…'
        badge.className = 'darkroom-badge ready'
        snapBtn.disabled = false
        snapBtn.textContent = '📸 咔嚓显影！'
      } else {
        const hint = !cropGood
          ? crop < 68
            ? '红帽再向右滑一点，露出陈屿肩膀 →'
            : '← 红帽滑过头啦，往左收一点'
          : light < 60
            ? '蓝帽再调亮透光板，让画册线稿重合 →'
            : '← 蓝帽曝光略强，往左收一点'
        badge.textContent = hint
        badge.className = 'darkroom-badge'
        snapBtn.disabled = true
        snapBtn.textContent = '对齐后自动显影'
      }
    }

    raf = requestAnimationFrame(draw)
  }

  cropInput.oninput = () => {
    crop = Number(cropInput.value)
  }
  lightInput.oninput = () => {
    light = Number(lightInput.value)
  }
  snapBtn.onclick = () => {
    if (inZone()) finish()
  }
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => onClose()))

  const onDown = (ev) => {
    if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) {
      ev.preventDefault()
      keys.add(ev.code)
    }
  }
  const onUp = (ev) => keys.delete(ev.code)
  addEventListener('keydown', onDown)
  addEventListener('keyup', onUp)
  raf = requestAnimationFrame(draw)

  return {
    cancel() {
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onDown)
      removeEventListener('keyup', onUp)
    },
  }
}

export function mountEnvelopeSlip(el, { game, sound, onClose }) {
  const s = game.state
  const id = s.id ?? 0
  const recNpc = [1, 2, 5][id] ?? 1
  const recName = ['林夏', '阿棠与祝岚', '许知'][id] || '收信人'
  const chips = SLIP_CHIPS[id] || SLIP_CHIPS[0]

  el.innerHTML = `
    <section class="mini-card slip-card">
      <button class="close" type="button" data-close aria-label="关闭纸条">×</button>
      <div class="mini-head-row">
        <span class="mini-chibi">${chibiSticker(recNpc, 'happy')}</span>
        <div>
          <div class="mini-eyebrow">AI 亲笔附言彩蛋 · 偷偷塞进信封</div>
          <h2>写一句给${recName}的 15 字小纸条</h2>
        </div>
      </div>
      <p class="mini-sub">这句小纸条会悄悄夹在信封里——收信人拆信后，会真的读出你写的这句话并亲笔回应你！</p>
      <div class="slip-chips">
        ${chips.map((c) => `<button type="button" class="slip-chip" data-chip="${esc(c)}">「${esc(c)}」</button>`).join('')}
      </div>
      <form id="slipForm" class="slip-form">
        <input id="slipInput" maxlength="20" value="${esc(s.playerNote || '')}" placeholder="写一句吐槽、助攻或悄悄话（最多20字）…" autocomplete="off">
        <div class="mini-actions">
          <button type="button" class="cta alt" data-clear>不塞纸条</button>
          <button type="submit" class="cta">✎ 塞进信封 ✓</button>
        </div>
      </form>
    </section>
  `

  const input = el.querySelector('#slipInput')
  el.querySelectorAll('[data-chip]').forEach((btn) => {
    btn.onclick = () => {
      sound?.('paper')
      input.value = btn.dataset.chip
      input.focus()
    }
  })
  el.querySelector('[data-clear]').onclick = () => {
    game.setPlayerNote('')
    sound?.('paper')
    onClose()
  }
  el.querySelector('[data-close]').onclick = () => onClose()
  el.querySelector('#slipForm').onsubmit = (ev) => {
    ev.preventDefault()
    const val = game.setPlayerNote(input.value)
    sound?.('latch')
    if (val) game.say('✎ 已把亲笔小纸条「' + val + '」偷偷塞进信封！', 3.4)
    onClose()
  }
  setTimeout(() => input?.focus(), 40)
  return { cancel() {} }
}

export function mountSodaChoice(el, { game, sound, onClose }) {
  el.innerHTML = `
    <section class="mini-card soda-card">
      <button class="close" type="button" data-close aria-label="关闭冰柜">×</button>
      <div class="mini-eyebrow">晚风面馆 · 3D 店铺现场偷偷助攻</div>
      <h2>替许知挑一瓶橘子汽水放到桌边</h2>
      <p class="mini-sub">冰柜玻璃上贴着老板的歪扭字条：<b>「许知那瓶别冰，夜里吹江风会胃凉」</b>——你要悄悄递哪一瓶？</p>
      <div class="soda-grid">
        <button type="button" class="soda-opt warm" data-soda="warm">
          <span class="soda-icon">🍊</span>
          <b>常温橘子汽水（不冰）</b>
          <small>贴心照着字条挑一瓶温的放她手边 · 解锁现场助攻</small>
        </button>
        <button type="button" class="soda-opt iced" data-soda="iced">
          <span class="soda-icon">🧊</span>
          <b>冰镇橘子汽水（逗逗她）</b>
          <small>故意塞一瓶刚出冷柜冒白气的 · 看看许知什么反应？</small>
        </button>
      </div>
    </section>
  `

  el.querySelectorAll('[data-soda]').forEach((btn) => {
    btn.onclick = () => {
      const kind = btn.dataset.soda
      sound?.('soda')
      game.shopAssist('noodles', kind)
      onClose()
    }
  })
  el.querySelector('[data-close]').onclick = () => onClose()
  return { cancel() {} }
}
