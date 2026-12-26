// Five distinct, tactile, replayable Canvas mini-games for 《命中注定有限公司 · 晚风镇》:
// 1. noodleCook   (🍜 晚风面馆 · 深夜红烧面掌勺)
// 2. bouquetCraft (💐 花信铺 · 白山茶花束工坊)
// 3. photoSnap    (📷 拾光照相馆 · 江岸快门抓拍)
// 4. tailorStitch (🧵 祝岚裁缝铺 · 缝纫机嗒嗒走线)
// 5. paperPlane   (✈️ 江岸渡口 · 晚风纸飞机穿环)
// All support mouse + keyboard (and 2P co-op), return S/A/B grades, and feed the Quest System!

import { chibiSticker } from './chibi.js'

const gradeOf = (score, sMin, aMin, bMin) =>
  score >= sMin ? 'S' : score >= aMin ? 'A' : score >= bMin ? 'B' : 'C'

function renderResultCard(el, { icon, title, score, grade, summary, runXp, isNewBest, onReplay, onClose }) {
  const medalCol = { S: '#d9483b', A: '#d98a2b', B: '#4b9272', C: '#6b7888' }[grade] || '#4b9272'
  el.innerHTML = `
    <section class="mini-card arcade-result">
      <button class="close" type="button" data-close aria-label="关闭">×</button>
      <div class="mini-eyebrow">${icon} 晚风镇小游戏 · 结算单</div>
      <div class="res-head">
        <div class="res-grade" style="--gcol:${medalCol}"><b>${grade}</b><small>评价</small></div>
        <div class="res-info">
          <h2>${title}</h2>
          <p class="res-score">本次得分 <strong>${Math.round(score)}</strong>${isNewBest ? ' <em class="res-new">✦ 新纪录!</em>' : ''}</p>
          <p class="mini-sub">${summary}</p>
          <div class="res-rewards"><span>✦ 营业经验 +${runXp} XP</span>${grade === 'S' ? '<span>★ S级金牌邮票 +1</span>' : ''}</div>
        </div>
      </div>
      <div class="mini-actions">
        <button type="button" class="cta alt" data-replay>↻ 再来一局</button>
        <button type="button" class="cta" data-close>收好成绩 ✓</button>
      </div>
    </section>
  `
  el.querySelector('[data-replay]').onclick = () => onReplay()
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => onClose()))
}

// ============================================================================
// 1. 🍜 晚风面馆 · 《深夜红烧面掌勺》 (Overcooked Rush + Boiling Heat Timing)
// ============================================================================
export function mountNoodleCook(el, { sound, onFinish, onClose }) {
  const INGREDIENTS = [
    { id: 'red', group: 'broth', label: '红烧浓汤', icon: '🍲', key: '1', col: '#b8422b' },
    { id: 'clear', group: 'broth', label: '清汤阳春', icon: '🥣', key: '2', col: '#e3b45a' },
    { id: 'egg', group: 'top', label: '溏心荷包蛋', icon: '🍳', key: '3', col: '#f7c844' },
    { id: 'veg', group: 'top', label: '脆嫩青菜葱', icon: '🥬', key: '4', col: '#5fa86d' },
    { id: 'warmSoda', group: 'side', label: '常温橘子汽水', icon: '🍊', key: '5', col: '#f28b3c' },
    { id: 'sweetSoup', group: 'side', label: '热桂花酒酿', icon: '🍯', key: '6', col: '#e8c47a' },
  ]
  const byId = Object.fromEntries(INGREDIENTS.map((x) => [x.id, x]))
  const ORDERS = [
    { who: 5, name: '许知', title: '夜班加蛋红烧面', need: ['red', 'egg', 'warmSoda'] },
    { who: 4, name: '周野', title: '渡口大碗青菜面', need: ['red', 'veg', 'warmSoda'] },
    { who: 3, name: '祝岚', title: '清汤酒酿夜宵', need: ['clear', 'veg', 'sweetSoup'] },
    { who: 0, name: '陈屿', title: '暗房加班阳春面', need: ['clear', 'egg', 'sweetSoup'] },
    { who: 2, name: '阿棠', title: '双倍暖胃红烧面', need: ['red', 'egg', 'sweetSoup'] },
  ]

  let orderIdx = 0
  let curOrder = ORDERS[0]
  let bowl = { broth: null, top: null, side: null }
  let timeLeft = 42
  let heat = 0.2
  let heatDir = 1
  let score = 0
  let served = 0
  let combo = 0
  let flashMsg = '按订单选齐汤底+配菜+饮品，趁金区出锅！'
  let flashTone = 'neutral'
  let finished = false
  let raf = 0
  let lastT = performance.now()

  el.innerHTML = `
    <section class="mini-card arcade-card">
      <button class="close" type="button" data-close aria-label="退出小游戏">×</button>
      <div class="arcade-top">
        <div>
          <div class="mini-eyebrow">🍜 晚风面馆 · 深夜掌勺挑战</div>
          <h2>胡闹红烧面出餐台</h2>
        </div>
        <div class="arcade-stats">
          <span class="stat-pill" id="ncTime">⏱ 42s</span>
          <span class="stat-pill gold" id="ncScore">★ 0 分</span>
          <span class="stat-pill mint" id="ncServed">🍜 已出 0 碗</span>
        </div>
      </div>
      <div class="nc-ticket" id="ncTicket"></div>
      <canvas class="arcade-canvas" id="ncCanvas" width="720" height="245"></canvas>
      <div class="nc-tray">
        ${INGREDIENTS.map(
          (item) =>
            `<button type="button" class="tray-btn" data-ing="${item.id}"><kbd>${item.key}</kbd><span>${item.icon} ${item.label}</span></button>`,
        ).join('')}
      </div>
      <div class="arcade-foot">
        <button type="button" class="cta alt" id="ncClear">↻ 倒掉重配 (R)</button>
        <span class="arcade-hint" id="ncMsg">${flashMsg}</span>
        <button type="button" class="cta" id="ncServe">🍜 趁弹牙出锅！ (空格)</button>
      </div>
    </section>
  `

  const cvs = el.querySelector('#ncCanvas')
  const ctx = cvs.getContext('2d')
  const timeEl = el.querySelector('#ncTime')
  const scoreEl = el.querySelector('#ncScore')
  const servedEl = el.querySelector('#ncServed')
  const ticketEl = el.querySelector('#ncTicket')
  const msgEl = el.querySelector('#ncMsg')

  function renderTicket() {
    const chips = curOrder.need
      .map((id) => {
        const it = byId[id]
        const ok = bowl[it.group] === id
        return `<span class="tk-item${ok ? ' ok' : ''}">${ok ? '✓ ' : ''}${it.icon} ${it.label}</span>`
      })
      .join('')
    ticketEl.innerHTML = `<span class="tk-chibi">${chibiSticker(curOrder.who, 'happy')}</span><div><b>${curOrder.name} 点单：${curOrder.title}</b><div class="tk-list">${chips}</div></div>`
    el.querySelectorAll('[data-ing]').forEach((b) => {
      const it = byId[b.dataset.ing]
      b.classList.toggle('picked', bowl[it.group] === it.id)
    })
  }

  function pick(id) {
    if (finished) return
    const it = byId[id]
    if (!it) return
    bowl[it.group] = it.id
    sound?.('paper')
    renderTicket()
  }

  function clearBowl() {
    if (finished) return
    bowl = { broth: null, top: null, side: null }
    flashMsg = '重新配碗！'
    flashTone = 'neutral'
    msgEl.textContent = flashMsg
    renderTicket()
  }

  function serve() {
    if (finished) return
    const exact = curOrder.need.every((id) => bowl[byId[id].group] === id)
    if (!exact) {
      combo = 0
      score = Math.max(0, score - 25)
      sound?.('oops')
      flashMsg = '配料不对哦！对照上方客人的点单再配一次！'
      flashTone = 'bad'
      msgEl.textContent = flashMsg
      return
    }
    const sweet = heat >= 0.44 && heat <= 0.72
    combo++
    served++
    const gain = (sweet ? 150 : 95) + Math.min(80, (combo - 1) * 20)
    score += gain
    sound?.(sweet ? 'latch' : 'serve')
    flashMsg = sweet
      ? `✦ 完美弹牙火候！${curOrder.name}大赞 +${gain}（${combo} 连击）`
      : `🍜 成功出餐给${curOrder.name}！+${gain}`
    flashTone = 'good'
    msgEl.textContent = flashMsg
    bowl = { broth: null, top: null, side: null }
    orderIdx = (orderIdx + 1) % ORDERS.length
    curOrder = ORDERS[orderIdx]
    scoreEl.textContent = '★ ' + score + ' 分'
    servedEl.textContent = '🍜 已出 ' + served + ' 碗'
    renderTicket()
  }

  function complete() {
    if (finished) return
    finished = true
    cancelAnimationFrame(raf)
    removeEventListener('keydown', onKey)
    const grade = gradeOf(score, 720, 440, 200)
    const res = onFinish?.(score, grade, { served }) || { runXp: 20, isNewBest: false }
    renderResultCard(el, {
      icon: '🍜',
      title: '深夜红烧面掌勺',
      score,
      grade,
      summary: `共出餐 ${served} 碗热腾腾的夜宵面，食客们吃得满头暖汗！`,
      runXp: res.runXp,
      isNewBest: res.isNewBest,
      onReplay: () => mountNoodleCook(el, { sound, onFinish, onClose }),
      onClose,
    })
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000)
    lastT = now
    timeLeft = Math.max(0, timeLeft - dt)
    timeEl.textContent = '⏱ ' + Math.ceil(timeLeft) + 's'
    if (timeLeft <= 0) {
      complete()
      return
    }
    heat += dt * 0.74 * heatDir
    if (heat >= 1) {
      heat = 1
      heatDir = -1
    } else if (heat <= 0) {
      heat = 0
      heatDir = 1
    }

    // Paint cozy noodle kitchen counter + boiling wok + bowl preview
    ctx.fillStyle = '#3b241a'
    ctx.fillRect(0, 0, 720, 245)
    ctx.fillStyle = '#d9b17c'
    ctx.fillRect(0, 145, 720, 100)
    ctx.fillStyle = '#a87747'
    ctx.fillRect(0, 145, 720, 10)

    // Left: Boiling noodle pot with animated bubbles & golden sweet spot meter
    ctx.fillStyle = '#5c463c'
    ctx.beginPath()
    ctx.ellipse(175, 165, 92, 40, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f2b758'
    ctx.beginPath()
    ctx.ellipse(175, 158, 76, 30, 0, 0, Math.PI * 2)
    ctx.fill()
    // Noodles & steam bubbles
    for (let i = 0; i < 6; i++) {
      const a = now * 0.004 + i * 1.1
      ctx.fillStyle = 'rgba(255,248,225,0.68)'
      ctx.beginPath()
      ctx.arc(130 + i * 18, 152 + Math.sin(a) * 8, 5 + (i % 3) * 2, 0, Math.PI * 2)
      ctx.fill()
    }
    // Boil temperature bar above pot
    ctx.fillStyle = '#231614'
    ctx.beginPath()
    ctx.roundRect(72, 46, 206, 26, 13)
    ctx.fill()
    // Golden sweet zone [0.44..0.72]
    ctx.fillStyle = '#f5c542'
    ctx.fillRect(72 + 206 * 0.44, 50, 206 * 0.28, 18)
    // Heat indicator pointer
    const px = 72 + 206 * heat
    ctx.fillStyle = heat >= 0.44 && heat <= 0.72 ? '#6ee69d' : '#ff644e'
    ctx.fillRect(px - 4, 41, 8, 36)
    ctx.fillStyle = '#fff5dc'
    ctx.font = '700 13px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(heat >= 0.44 && heat <= 0.72 ? '✦ 弹牙金区！立刻出锅！' : '煮面火候（金色区出锅 x1.6）', 175, 32)

    // Center: Ceramic bowl building layer-by-layer
    ctx.fillStyle = '#fff9eb'
    ctx.beginPath()
    ctx.ellipse(425, 164, 92, 46, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#3b6d8c'
    ctx.lineWidth = 4
    ctx.stroke()
    if (bowl.broth) {
      ctx.fillStyle = byId[bowl.broth].col
      ctx.beginPath()
      ctx.ellipse(425, 160, 76, 34, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    // Wavy golden noodles in bowl
    ctx.strokeStyle = '#fce59d'
    ctx.lineWidth = 5
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath()
      ctx.moveTo(378, 158 + k * 7)
      ctx.quadraticCurveTo(425, 146 + k * 7, 472, 158 + k * 7)
      ctx.stroke()
    }
    if (bowl.top === 'egg') {
      ctx.fillStyle = '#fffdf8'
      ctx.beginPath()
      ctx.ellipse(408, 154, 24, 16, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#f5a824'
      ctx.beginPath()
      ctx.arc(410, 154, 10, 0, Math.PI * 2)
      ctx.fill()
    } else if (bowl.top === 'veg') {
      ctx.fillStyle = '#58a866'
      for (let k = 0; k < 4; k++) {
        ctx.beginPath()
        ctx.ellipse(396 + k * 18, 150 + (k % 2) * 10, 14, 8, k * 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Right: Side drink coaster
    ctx.fillStyle = '#e9cfa4'
    ctx.beginPath()
    ctx.arc(608, 176, 34, 0, Math.PI * 2)
    ctx.fill()
    if (bowl.side === 'warmSoda') {
      ctx.fillStyle = '#f28b3c'
      ctx.fillRect(594, 104, 28, 72)
      ctx.fillStyle = '#fff3d4'
      ctx.fillRect(594, 128, 28, 22)
      ctx.fillStyle = '#d9483b'
      ctx.fillRect(598, 96, 20, 10)
    } else if (bowl.side === 'sweetSoup') {
      ctx.fillStyle = '#fff5df'
      ctx.beginPath()
      ctx.ellipse(608, 168, 32, 18, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#f2d38a'
      ctx.beginPath()
      ctx.ellipse(608, 165, 25, 12, 0, 0, Math.PI * 2)
      ctx.fill()
    }

    // Status ribbon color
    msgEl.dataset.tone = flashTone
    raf = requestAnimationFrame(loop)
  }

  el.querySelectorAll('[data-ing]').forEach((b) => (b.onclick = () => pick(b.dataset.ing)))
  el.querySelector('#ncClear').onclick = () => clearBowl()
  el.querySelector('#ncServe').onclick = () => serve()
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => onClose()))

  const onKey = (ev) => {
    if (finished) return
    if (ev.code === 'Escape') {
      onClose()
      return
    }
    if (ev.code === 'Space' || ev.code === 'Enter') {
      ev.preventDefault()
      serve()
      return
    }
    if (ev.code === 'KeyR') {
      clearBowl()
      return
    }
    const idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'].indexOf(ev.code)
    if (idx >= 0 && INGREDIENTS[idx]) pick(INGREDIENTS[idx].id)
  }
  addEventListener('keydown', onKey)
  renderTicket()
  raf = requestAnimationFrame(loop)
  return {
    cancel() {
      finished = true
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onKey)
    },
  }
}

// ============================================================================
// 2. 💐 花信铺 · 《白山茶花束工坊》 (Layered Bouquet Recipe + Precision Stem Trim)
// ============================================================================
export function mountBouquetCraft(el, { sound, onFinish, onClose }) {
  const STEMS = [
    { id: 'camellia', label: '白山茶', icon: '🤍', key: '1', col: '#fffdf4' },
    { id: 'daisy', label: '小雏菊', icon: '🌼', key: '2', col: '#ffe272' },
    { id: 'eucalyptus', label: '尤加利叶', icon: '🌿', key: '3', col: '#69a67c' },
    { id: 'baby', label: '满天星', icon: '✨', key: '4', col: '#e8f4ff' },
    { id: 'kraft', label: '牛皮纸卷', icon: '📜', key: '5', col: '#d4a672' },
    { id: 'ribbon', label: '无价签丝带', icon: '🎀', key: '6', col: '#e05d4e' },
  ]
  const byId = Object.fromEntries(STEMS.map((x) => [x.id, x]))
  const RECIPES = [
    { name: '留给妈妈的春天', who: 3, seq: ['camellia', 'eucalyptus', 'kraft', 'ribbon'] },
    { name: '渡口暖灯雏菊束', who: 4, seq: ['daisy', 'baby', 'kraft', 'ribbon'] },
    { name: '雨后速写压花束', who: 1, seq: ['camellia', 'baby', 'eucalyptus', 'kraft'] },
    { name: '江风纪念花束', who: 2, seq: ['camellia', 'daisy', 'eucalyptus', 'ribbon'] },
  ]

  let round = 0
  let picked = []
  let trimming = false
  let scissor = 0.1
  let scDir = 1
  let timeLeft = 45
  let score = 0
  let doneCount = 0
  let finished = false
  let raf = 0
  let lastT = performance.now()

  el.innerHTML = `
    <section class="mini-card arcade-card">
      <button class="close" type="button" data-close aria-label="退出小游戏">×</button>
      <div class="arcade-top">
        <div>
          <div class="mini-eyebrow">💐 花信铺 · 白山茶花束工坊</div>
          <h2>按顺序扎花 + 精准修剪花茎</h2>
        </div>
        <div class="arcade-stats">
          <span class="stat-pill" id="bqTime">⏱ 45s</span>
          <span class="stat-pill gold" id="bqScore">★ 0 分</span>
          <span class="stat-pill mint" id="bqRound">第 1 / 4 束</span>
        </div>
      </div>
      <div class="nc-ticket" id="bqTicket"></div>
      <canvas class="arcade-canvas" id="bqCanvas" width="720" height="240"></canvas>
      <div class="nc-tray">
        ${STEMS.map(
          (s) =>
            `<button type="button" class="tray-btn" data-stem="${s.id}"><kbd>${s.key}</kbd><span>${s.icon} ${s.label}</span></button>`,
        ).join('')}
      </div>
      <div class="arcade-foot">
        <span class="arcade-hint" id="bqMsg">按顺序点击 4 样花材配齐花束，再用剪刀剪齐花茎！</span>
        <button type="button" class="cta" id="bqTrim" disabled>✂ 修剪花茎 (空格)</button>
      </div>
    </section>
  `

  const cvs = el.querySelector('#bqCanvas')
  const ctx = cvs.getContext('2d')
  const timeEl = el.querySelector('#bqTime')
  const scoreEl = el.querySelector('#bqScore')
  const roundEl = el.querySelector('#bqRound')
  const ticketEl = el.querySelector('#bqTicket')
  const msgEl = el.querySelector('#bqMsg')
  const trimBtn = el.querySelector('#bqTrim')

  function renderTicket() {
    const rec = RECIPES[round % RECIPES.length]
    const chips = rec.seq
      .map((id, i) => {
        const st = byId[id]
        const ok = i < picked.length
        const cur = i === picked.length && !trimming
        return `<span class="tk-item${ok ? ' ok' : cur ? ' active' : ''}">${i + 1}. ${st.icon} ${st.label}</span>`
      })
      .join('')
    ticketEl.innerHTML = `<span class="tk-chibi">${chibiSticker(rec.who, 'happy')}</span><div><b>订单「${rec.name}」</b><div class="tk-list">${chips}</div></div>`
    roundEl.textContent = `第 ${Math.min(4, round + 1)} / 4 束`
    trimBtn.disabled = !trimming
  }

  function chooseStem(id) {
    if (finished || trimming) return
    const rec = RECIPES[round % RECIPES.length]
    const expected = rec.seq[picked.length]
    if (id === expected) {
      picked.push(id)
      score += 45
      sound?.('paper')
      if (picked.length === rec.seq.length) {
        trimming = true
        msgEl.textContent = '✦ 花材齐了！趁剪刀滑过金色虚线，按下空格修剪花茎！'
      } else {
        msgEl.textContent = `✓ 加入「${byId[id].label}」+45！还差 ${rec.seq.length - picked.length} 步`
      }
      scoreEl.textContent = '★ ' + score + ' 分'
      renderTicket()
    } else {
      score = Math.max(0, score - 15)
      sound?.('oops')
      msgEl.textContent = `哎呀，下一步应该放「${byId[expected].label}」哦！`
      scoreEl.textContent = '★ ' + score + ' 分'
    }
  }

  function doTrim() {
    if (finished || !trimming) return
    const dist = Math.abs(scissor - 0.5)
    const perfect = dist < 0.12
    const gain = perfect ? 130 : dist < 0.24 ? 85 : 50
    score += gain
    doneCount++
    sound?.(perfect ? 'latch' : 'petals')
    msgEl.textContent = perfect ? `✿ 完美斜剪花茎！+${gain}` : `💐 花束扎好啦！+${gain}`
    scoreEl.textContent = '★ ' + score + ' 分'
    round++
    picked = []
    trimming = false
    if (round >= 4) {
      score += Math.round(timeLeft * 4)
      complete()
      return
    }
    renderTicket()
  }

  function complete() {
    if (finished) return
    finished = true
    cancelAnimationFrame(raf)
    removeEventListener('keydown', onKey)
    const grade = gradeOf(score, 840, 560, 260)
    const res = onFinish?.(score, grade, { doneCount }) || { runXp: 20, isNewBest: false }
    renderResultCard(el, {
      icon: '💐',
      title: '白山茶花束工坊',
      score,
      grade,
      summary: `亲手扎出 ${doneCount} 束满载花语的晚风花束，连价签都藏得妥妥的✿`,
      runXp: res.runXp,
      isNewBest: res.isNewBest,
      onReplay: () => mountBouquetCraft(el, { sound, onFinish, onClose }),
      onClose,
    })
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000)
    lastT = now
    timeLeft = Math.max(0, timeLeft - dt)
    timeEl.textContent = '⏱ ' + Math.ceil(timeLeft) + 's'
    if (timeLeft <= 0) {
      complete()
      return
    }
    if (trimming) {
      scissor += dt * 1.15 * scDir
      if (scissor >= 0.92) {
        scissor = 0.92
        scDir = -1
      } else if (scissor <= 0.08) {
        scissor = 0.08
        scDir = 1
      }
    }

    // Draw sunlit florist workbench + growing bouquet
    ctx.fillStyle = '#f2e8d4'
    ctx.fillRect(0, 0, 720, 240)
    ctx.fillStyle = '#dfcfb2'
    ctx.fillRect(0, 178, 720, 62)

    // Bouquet kraft paper cone
    if (picked.includes('kraft')) {
      ctx.fillStyle = '#d1a26c'
      ctx.beginPath()
      ctx.moveTo(360, 212)
      ctx.lineTo(278, 78)
      ctx.lineTo(442, 78)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = '#9c6e40'
      ctx.lineWidth = 3
      ctx.stroke()
    }
    // Stems
    ctx.strokeStyle = '#5c9168'
    ctx.lineWidth = 6
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath()
      ctx.moveTo(360 + k * 7, 216)
      ctx.lineTo(360 + k * 24, 92)
      ctx.stroke()
    }
    if (picked.includes('eucalyptus')) {
      ctx.fillStyle = '#68a67b'
      for (const [lx, ly, r] of [[304, 108, -0.5], [416, 108, 0.5], [322, 78, -0.3], [398, 78, 0.3]]) {
        ctx.beginPath()
        ctx.ellipse(lx, ly, 22, 11, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    if (picked.includes('baby')) {
      ctx.fillStyle = '#fffdf8'
      for (let i = 0; i < 12; i++) {
        ctx.beginPath()
        ctx.arc(308 + (i * 39) % 108, 62 + (i * 23) % 52, 4.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    if (picked.includes('camellia')) {
      for (const [fx, fy] of [[360, 84], [328, 104], [392, 104]]) {
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3
          ctx.fillStyle = '#fffef6'
          ctx.beginPath()
          ctx.arc(fx + Math.cos(a) * 14, fy + Math.sin(a) * 14, 12, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = '#f5c04a'
        ctx.beginPath()
        ctx.arc(fx, fy, 9, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    if (picked.includes('daisy')) {
      for (const [fx, fy] of [[342, 70], [382, 74]]) {
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4
          ctx.fillStyle = '#ffe578'
          ctx.beginPath()
          ctx.ellipse(fx + Math.cos(a) * 13, fy + Math.sin(a) * 13, 8, 5, a, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = '#d98434'
        ctx.beginPath()
        ctx.arc(fx, fy, 7, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    if (picked.includes('ribbon')) {
      ctx.fillStyle = '#df584b'
      ctx.beginPath()
      ctx.ellipse(342, 160, 18, 9, -0.3, 0, Math.PI * 2)
      ctx.ellipse(378, 160, 18, 9, 0.3, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(360, 160, 8, 0, Math.PI * 2)
      ctx.fill()
    }

    // Stem trim timing bar when all 4 layers picked!
    if (trimming) {
      ctx.fillStyle = 'rgba(26,20,24,0.88)'
      ctx.beginPath()
      ctx.roundRect(140, 188, 440, 36, 18)
      ctx.fill()
      ctx.fillStyle = '#f5c542'
      ctx.fillRect(140 + 440 * 0.38, 193, 440 * 0.24, 26)
      const sx = 140 + 440 * scissor
      ctx.fillStyle = '#fffdf6'
      ctx.fillRect(sx - 4, 184, 8, 44)
      ctx.font = '800 18px sans-serif'
      ctx.fillText('✂', sx - 9, 178)
    }

    raf = requestAnimationFrame(loop)
  }

  el.querySelectorAll('[data-stem]').forEach((b) => (b.onclick = () => chooseStem(b.dataset.stem)))
  trimBtn.onclick = () => doTrim()
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => onClose()))
  const onKey = (ev) => {
    if (finished) return
    if (ev.code === 'Escape') return onClose()
    if (trimming && (ev.code === 'Space' || ev.code === 'Enter')) {
      ev.preventDefault()
      return doTrim()
    }
    const idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'].indexOf(ev.code)
    if (idx >= 0 && STEMS[idx]) chooseStem(STEMS[idx].id)
  }
  addEventListener('keydown', onKey)
  renderTicket()
  raf = requestAnimationFrame(loop)
  return {
    cancel() {
      finished = true
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onKey)
    },
  }
}

// ============================================================================
// 3. 📷 拾光照相馆 · 《江岸快门抓拍》 (3-Frame Viewfinder Tracking & Golden Moment)
// ============================================================================
export function mountPhotoSnap(el, { sound, onFinish, onClose }) {
  let vx = 360,
    vy = 150
  let t = 0
  let shots = []
  let totalScore = 0
  let flashAlpha = 0
  let finished = false
  let raf = 0
  let lastT = performance.now()
  const keys = new Set()

  el.innerHTML = `
    <section class="mini-card arcade-card">
      <button class="close" type="button" data-close aria-label="退出小游戏">×</button>
      <div class="arcade-top">
        <div>
          <div class="mini-eyebrow">📷 拾光照相馆 · 35mm 黄金瞬间抓拍</div>
          <h2>江岸快门抓拍（3 格胶片）</h2>
        </div>
        <div class="arcade-stats">
          <span class="stat-pill" id="psRoll">🎞 剩余 3 格</span>
          <span class="stat-pill gold" id="psScore">★ 0 分</span>
        </div>
      </div>
      <canvas class="arcade-canvas photo-canvas" id="psCanvas" width="720" height="295"></canvas>
      <div class="ps-strip" id="psStrip">
        <div class="ps-slot">第 1 格</div>
        <div class="ps-slot">第 2 格</div>
        <div class="ps-slot">第 3 格</div>
      </div>
      <div class="arcade-foot">
        <span class="arcade-hint" id="psMsg">移动鼠标或 WASD 套住陈屿与林夏，等头顶亮起 ✨ 黄金微笑瞬间按下快门！</span>
        <button type="button" class="cta" id="psSnap">📸 咔嚓快门 (空格/点击)</button>
      </div>
    </section>
  `

  const cvs = el.querySelector('#psCanvas')
  const ctx = cvs.getContext('2d')
  const rollEl = el.querySelector('#psRoll')
  const scoreEl = el.querySelector('#psScore')
  const stripEl = el.querySelector('#psStrip')
  const msgEl = el.querySelector('#psMsg')

  function subjectState(sec) {
    const sx = 360 + Math.sin(sec * 0.85) * 205
    const sy = 188 + Math.cos(sec * 1.4) * 24
    // Periodic golden smile & bridge sparkle every ~2.6s!
    const pulse = Math.sin(sec * 2.4)
    const golden = pulse > 0.42
    return { sx, sy, golden, pulse }
  }

  function snap() {
    if (finished || shots.length >= 3) return
    const { sx, sy, golden } = subjectState(t)
    const dist = Math.hypot(vx - sx, vy - sy)
    const framing = Math.max(0, Math.round(60 - dist * 0.42))
    const timing = golden ? 40 : 14
    const pts = Math.min(100, framing + timing)
    totalScore += pts
    flashAlpha = 0.9
    sound?.('snap')

    // Crop actual framed region as miniature Polaroid thumb!
    const thumb = document.createElement('canvas')
    thumb.width = 160
    thumb.height = 96
    const tctx = thumb.getContext('2d')
    tctx.drawImage(cvs, Math.max(0, vx - 105), Math.max(0, vy - 63), 210, 126, 0, 0, 160, 96)
    shots.push({ url: thumb.toDataURL('image/jpeg', 0.82), pts, golden })

    rollEl.textContent = `🎞 剩余 ${3 - shots.length} 格`
    scoreEl.textContent = `★ ${totalScore} 分`
    msgEl.textContent = golden && framing >= 42 ? `✦ 绝美抓拍！黄金微笑 +${pts} 分！` : `📸 第 ${shots.length} 格显影 +${pts} 分`
    stripEl.innerHTML = [0, 1, 2]
      .map((i) =>
        shots[i]
          ? `<div class="ps-slot taken"><img src="${shots[i].url}" alt="第${i + 1}格"><span>${shots[i].golden ? '✨' : '📷'} ${shots[i].pts}分</span></div>`
          : `<div class="ps-slot">第 ${i + 1} 格</div>`,
      )
      .join('')

    if (shots.length >= 3) {
      setTimeout(() => complete(), 480)
    }
  }

  function complete() {
    if (finished) return
    finished = true
    cancelAnimationFrame(raf)
    removeEventListener('keydown', onKey)
    removeEventListener('keyup', onKeyUp)
    const grade = gradeOf(totalScore, 240, 175, 95)
    const res = onFinish?.(totalScore, grade, { shots: shots.length }) || { runXp: 20, isNewBest: false }
    renderResultCard(el, {
      icon: '📷',
      title: '江岸快门抓拍',
      score: totalScore,
      grade,
      summary: `3 格复古胶片全部冲洗完毕！陈屿说这一卷的光影抓得特别稳。`,
      runXp: res.runXp,
      isNewBest: res.isNewBest,
      onReplay: () => mountPhotoSnap(el, { sound, onFinish, onClose }),
      onClose,
    })
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000)
    lastT = now
    t += dt
    flashAlpha = Math.max(0, flashAlpha - dt * 2.6)
    const spd = 290
    if (keys.has('KeyA') || keys.has('ArrowLeft')) vx = Math.max(105, vx - spd * dt)
    if (keys.has('KeyD') || keys.has('ArrowRight')) vx = Math.min(615, vx + spd * dt)
    if (keys.has('KeyW') || keys.has('ArrowUp')) vy = Math.max(66, vy - spd * dt)
    if (keys.has('KeyS') || keys.has('ArrowDown')) vy = Math.min(228, vy + spd * dt)

    // Twilight river backdrop
    const sky = ctx.createLinearGradient(0, 0, 0, 295)
    sky.addColorStop(0, '#1e365c')
    sky.addColorStop(0.55, '#596b96')
    sky.addColorStop(0.72, '#e39e74')
    sky.addColorStop(1, '#203956')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, 720, 295)

    // Illuminated Yangtze bridge arches + gliding ferryboat
    ctx.strokeStyle = 'rgba(255,222,158,0.65)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(0, 140)
    ctx.lineTo(720, 140)
    for (let i = 0; i < 5; i++) {
      ctx.moveTo(i * 150, 140)
      ctx.quadraticCurveTo(i * 150 + 75, 94, (i + 1) * 150, 140)
    }
    ctx.stroke()
    const boatX = ((t * 48) % 820) - 60
    ctx.fillStyle = '#fff5db'
    ctx.fillRect(boatX, 154, 62, 16)
    ctx.fillStyle = '#e06753'
    ctx.fillRect(boatX + 4, 168, 54, 6)

    // Promenade & moving subject (Chen Yu + Lin Xia!)
    ctx.fillStyle = '#33282f'
    ctx.fillRect(0, 224, 720, 71)
    const { sx, sy, golden } = subjectState(t)
    if (golden) {
      const g = ctx.createRadialGradient(sx, sy - 10, 8, sx, sy - 10, 68)
      g.addColorStop(0, 'rgba(255,235,148,0.65)')
      g.addColorStop(1, 'rgba(255,235,148,0)')
      ctx.fillStyle = g
      ctx.fillRect(sx - 75, sy - 85, 150, 150)
    }
    // Two cute silhouettes leaning closer on golden smile
    const lean = golden ? 14 : 26
    // Lin Xia (coral sweater)
    ctx.fillStyle = '#e37768'
    ctx.beginPath()
    ctx.roundRect(sx - lean - 16, sy - 12, 32, 46, 12)
    ctx.fill()
    ctx.fillStyle = '#ffe5cc'
    ctx.beginPath()
    ctx.arc(sx - lean, sy - 26, 16, 0, Math.PI * 2)
    ctx.fill()
    // Chen Yu (denim jacket)
    ctx.fillStyle = '#43638a'
    ctx.beginPath()
    ctx.roundRect(sx + lean - 16, sy - 14, 32, 48, 12)
    ctx.fill()
    ctx.fillStyle = '#ffe5cc'
    ctx.beginPath()
    ctx.arc(sx + lean, sy - 28, 16, 0, Math.PI * 2)
    ctx.fill()
    if (golden) {
      ctx.fillStyle = '#ffe878'
      ctx.font = '800 15px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('✨ 黄金微笑瞬间！', sx, sy - 54)
    }

    // Vintage 35mm Viewfinder Overlay
    const locked = Math.hypot(vx - sx, vy - sy) < 62
    ctx.strokeStyle = locked && golden ? '#ffe375' : locked ? '#88e3a8' : '#fffdf4'
    ctx.lineWidth = locked ? 3.5 : 2.2
    ctx.strokeRect(vx - 105, vy - 63, 210, 126)
    ctx.beginPath()
    ctx.arc(vx, vy, 14, 0, Math.PI * 2)
    ctx.stroke()

    if (flashAlpha > 0) {
      ctx.fillStyle = `rgba(255,252,240,${flashAlpha.toFixed(2)})`
      ctx.fillRect(0, 0, 720, 295)
    }
    raf = requestAnimationFrame(loop)
  }

  cvs.onpointermove = (ev) => {
    const r = cvs.getBoundingClientRect()
    vx = Math.max(105, Math.min(615, ((ev.clientX - r.left) / r.width) * 720))
    vy = Math.max(66, Math.min(228, ((ev.clientY - r.top) / r.height) * 295))
  }
  cvs.onclick = () => snap()
  el.querySelector('#psSnap').onclick = () => snap()
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => onClose()))
  const onKey = (ev) => {
    if (finished) return
    if (ev.code === 'Escape') return onClose()
    if (ev.code === 'Space' || ev.code === 'Enter') {
      ev.preventDefault()
      return snap()
    }
    keys.add(ev.code)
  }
  const onKeyUp = (ev) => keys.delete(ev.code)
  addEventListener('keydown', onKey)
  addEventListener('keyup', onKeyUp)
  raf = requestAnimationFrame(loop)
  return {
    cancel() {
      finished = true
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onKey)
      removeEventListener('keyup', onKeyUp)
    },
  }
}

// ============================================================================
// 4. 🧵 祝岚裁缝铺 · 《缝纫机嗒嗒走线》 (Camellia Rosette Rhythm Stitching)
// ============================================================================
export function mountTailorStitch(el, { sound, onFinish, onClose }) {
  const TOTAL = 12
  const PINS = Array.from({ length: TOTAL }, (_, i) => {
    const a = (i / TOTAL) * Math.PI * 2 - Math.PI / 2
    const rad = i % 2 === 0 ? 96 : 62
    return { x: 360 + Math.cos(a) * rad * 1.45, y: 145 + Math.sin(a) * rad * 0.92, hit: null }
  })

  let idx = 0
  let pulse = 0
  let score = 0
  let streak = 0
  let perfects = 0
  let feedback = '缝纫机金色光圈缩到针点上时，按下空格或点击落针！'
  let finished = false
  let raf = 0
  let lastT = performance.now()

  el.innerHTML = `
    <section class="mini-card arcade-card">
      <button class="close" type="button" data-close aria-label="退出小游戏">×</button>
      <div class="arcade-top">
        <div>
          <div class="mini-eyebrow">🧵 祝岚裁缝铺 · 节奏走线</div>
          <h2>嗒嗒缝纫机 · 绣一朵山茶布花</h2>
        </div>
        <div class="arcade-stats">
          <span class="stat-pill" id="tsPin">🪡 0 / ${TOTAL} 针</span>
          <span class="stat-pill gold" id="tsScore">★ 0 分</span>
        </div>
      </div>
      <canvas class="arcade-canvas" id="tsCanvas" width="720" height="290"></canvas>
      <div class="arcade-foot">
        <span class="arcade-hint" id="tsMsg">${feedback}</span>
        <button type="button" class="cta" id="tsBtn">🪡 嗒！落针 (空格/点击)</button>
      </div>
    </section>
  `

  const cvs = el.querySelector('#tsCanvas')
  const ctx = cvs.getContext('2d')
  const pinEl = el.querySelector('#tsPin')
  const scoreEl = el.querySelector('#tsScore')
  const msgEl = el.querySelector('#tsMsg')

  function stitch() {
    if (finished || idx >= TOTAL) return
    // Approach ring hits target at pulse === 1.0 (sweet window 0.78..1.18)
    const err = Math.abs(pulse - 1)
    let pts = 35
    let label = '歪了一点 +35'
    if (err < 0.16) {
      streak++
      perfects++
      pts = 95 + Math.min(40, (streak - 1) * 10)
      label = `✦ 完美匀称针脚！+${pts}（${streak} 连击）`
      PINS[idx].hit = 'perfect'
      sound?.('latch')
    } else if (err < 0.34) {
      streak++
      pts = 65
      label = `🪡 走线整齐 +${pts}`
      PINS[idx].hit = 'good'
      sound?.('sew')
    } else {
      streak = 0
      PINS[idx].hit = 'ok'
      sound?.('oops')
    }
    score += pts
    idx++
    pulse = 0
    pinEl.textContent = `🪡 ${idx} / ${TOTAL} 针`
    scoreEl.textContent = `★ ${score} 分`
    msgEl.textContent = label
    if (idx >= TOTAL) setTimeout(() => complete(), 360)
  }

  function complete() {
    if (finished) return
    finished = true
    cancelAnimationFrame(raf)
    removeEventListener('keydown', onKey)
    const grade = gradeOf(score, 960, 680, 380)
    const res = onFinish?.(score, grade, { perfects }) || { runXp: 20, isNewBest: false }
    renderResultCard(el, {
      icon: '🧵',
      title: '缝纫机嗒嗒走线',
      score,
      grade,
      summary: `绣成一整朵 12 针山茶红布花（完美针脚 ${perfects}/${TOTAL}）！祝岚直夸针脚密实。`,
      runXp: res.runXp,
      isNewBest: res.isNewBest,
      onReplay: () => mountTailorStitch(el, { sound, onFinish, onClose }),
      onClose,
    })
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000)
    lastT = now
    if (!finished && idx < TOTAL) {
      pulse += dt * (0.95 + idx * 0.03)
      if (pulse >= 1.48) {
        // Missed beat softly advances
        PINS[idx].hit = 'ok'
        streak = 0
        score += 20
        idx++
        pulse = 0
        pinEl.textContent = `🪡 ${idx} / ${TOTAL} 针`
        scoreEl.textContent = `★ ${score} 分`
        msgEl.textContent = '滑针了，稳住下一针！'
        if (idx >= TOTAL) {
          setTimeout(() => complete(), 360)
        }
      }
    }

    // Warm cream woven cloth background
    ctx.fillStyle = '#f6ecd7'
    ctx.fillRect(0, 0, 720, 290)
    ctx.strokeStyle = 'rgba(170,136,96,0.16)'
    ctx.lineWidth = 1
    for (let x = 0; x < 720; x += 24) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, 290)
      ctx.stroke()
    }
    for (let y = 0; y < 290; y += 24) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(720, y)
      ctx.stroke()
    }

    // Center golden camellia stamen
    ctx.fillStyle = '#f5be4c'
    ctx.beginPath()
    ctx.arc(360, 145, 22, 0, Math.PI * 2)
    ctx.fill()

    // Dashed embroidery guide contour
    ctx.save()
    ctx.setLineDash([8, 6])
    ctx.strokeStyle = '#c9a684'
    ctx.lineWidth = 3
    ctx.beginPath()
    PINS.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)))
    ctx.closePath()
    ctx.stroke()
    ctx.restore()

    // Completed crimson embroidered thread
    if (idx > 0) {
      ctx.strokeStyle = '#cf483c'
      ctx.lineWidth = 5
      ctx.lineJoin = 'round'
      ctx.beginPath()
      for (let i = 0; i < idx; i++) {
        if (i === 0) ctx.moveTo(PINS[i].x, PINS[i].y)
        else ctx.lineTo(PINS[i].x, PINS[i].y)
      }
      if (idx === TOTAL) ctx.closePath()
      ctx.stroke()
    }

    // Pins & shrinking gold rhythm ring on active pin!
    PINS.forEach((pt, i) => {
      ctx.fillStyle =
        pt.hit === 'perfect' ? '#f5b83d' : pt.hit === 'good' ? '#58a876' : pt.hit ? '#c47260' : '#fffdf6'
      ctx.strokeStyle = '#36231d'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, i === idx ? 12 : 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      if (i === idx && !finished) {
        const ringR = Math.max(10, 56 - pulse * 44)
        ctx.strokeStyle = Math.abs(pulse - 1) < 0.16 ? '#f4b434' : '#d65545'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, ringR, 0, Math.PI * 2)
        ctx.stroke()
      }
    })

    raf = requestAnimationFrame(loop)
  }

  cvs.onclick = () => stitch()
  el.querySelector('#tsBtn').onclick = () => stitch()
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => onClose()))
  const onKey = (ev) => {
    if (finished) return
    if (ev.code === 'Escape') return onClose()
    if (['Space', 'Enter', 'KeyE'].includes(ev.code)) {
      ev.preventDefault()
      stitch()
    }
  }
  addEventListener('keydown', onKey)
  raf = requestAnimationFrame(loop)
  return {
    cancel() {
      finished = true
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onKey)
    },
  }
}

// ============================================================================
// 5. ✈️ 江岸渡口 · 《晚风纸飞机穿环》 (Side-Scrolling River Wind Glider)
// ============================================================================
export function mountPaperPlane(el, { sound, onFinish, onClose }) {
  let py = 140,
    vy = 0
  let holding = false
  let boost = 0
  let boostCd = 0
  let timeLeft = 32
  let score = 0
  let ringsHit = 0
  let dist = 0
  let wobble = 0
  let finished = false
  let raf = 0
  let lastT = performance.now()
  const trail = []
  const items = []
  let spawnTimer = 0.4

  el.innerHTML = `
    <section class="mini-card arcade-card">
      <button class="close" type="button" data-close aria-label="退出小游戏">×</button>
      <div class="arcade-top">
        <div>
          <div class="mini-eyebrow">✈️ 江岸渡口 · 晚风纸飞机穿环赛</div>
          <h2>乘着晚风穿过花灯环！</h2>
        </div>
        <div class="arcade-stats">
          <span class="stat-pill" id="ppTime">⏱ 32s</span>
          <span class="stat-pill gold" id="ppScore">★ 0 分</span>
          <span class="stat-pill mint" id="ppRings">🏮 0 环</span>
        </div>
      </div>
      <canvas class="arcade-canvas" id="ppCanvas" width="720" height="290"></canvas>
      <div class="arcade-foot">
        <span class="arcade-hint">按住 <b>鼠标 / 空格 / W / ↑</b> 乘风爬升，松手滑翔；按 <b>E / 回车</b> 释放顺风加速！</span>
        <button type="button" class="cta" id="ppBoost">💨 顺风加速 (E)</button>
      </div>
    </section>
  `

  const cvs = el.querySelector('#ppCanvas')
  const ctx = cvs.getContext('2d')
  const timeEl = el.querySelector('#ppTime')
  const scoreEl = el.querySelector('#ppScore')
  const ringsEl = el.querySelector('#ppRings')

  function triggerBoost() {
    if (finished || boostCd > 0) return
    boost = 1.15
    boostCd = 3.2
    sound?.('dash')
  }

  function complete() {
    if (finished) return
    finished = true
    cancelAnimationFrame(raf)
    removeEventListener('keydown', onDown)
    removeEventListener('keyup', onUp)
    const grade = gradeOf(score, 820, 520, 260)
    const res = onFinish?.(score, grade, { rings: ringsHit }) || { runXp: 20, isNewBest: false }
    renderResultCard(el, {
      icon: '✈️',
      title: '晚风纸飞机穿环',
      score,
      grade,
      summary: `纸飞机稳稳飞越晚风江岸，穿过 ${ringsHit} 个发光花灯环！`,
      runXp: res.runXp,
      isNewBest: res.isNewBest,
      onReplay: () => mountPaperPlane(el, { sound, onFinish, onClose }),
      onClose,
    })
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000)
    lastT = now
    timeLeft = Math.max(0, timeLeft - dt)
    timeEl.textContent = '⏱ ' + Math.ceil(timeLeft) + 's'
    if (timeLeft <= 0) {
      complete()
      return
    }
    boost = Math.max(0, boost - dt)
    boostCd = Math.max(0, boostCd - dt)
    wobble = Math.max(0, wobble - dt)

    // Smooth glider aerodynamics
    const speed = boost > 0 ? 310 : 210
    dist += speed * dt
    vy += (holding ? -520 : 410) * dt
    vy = Math.max(-210, Math.min(210, vy))
    py = Math.max(28, Math.min(254, py + vy * dt))
    trail.push({ x: 145, y: py })
    for (const pt of trail) pt.x -= speed * dt
    while (trail.length && trail[0].x < 0) trail.shift()

    // Spawn lantern rings, wish stars, and occasional river gusts
    spawnTimer -= dt
    if (spawnTimer <= 0) {
      spawnTimer = boost > 0 ? 0.62 : 0.85
      const roll = Math.random()
      const kind = roll < 0.56 ? 'ring' : roll < 0.84 ? 'star' : 'gust'
      items.push({
        kind,
        x: 760,
        y: 52 + Math.random() * 176,
        taken: false,
      })
    }

    for (const it of items) {
      it.x -= speed * dt
      if (!it.taken && Math.abs(it.x - 145) < (it.kind === 'ring' ? 28 : 26) && Math.abs(it.y - py) < (it.kind === 'ring' ? 38 : 28)) {
        it.taken = true
        if (it.kind === 'ring') {
          ringsHit++
          score += boost > 0 ? 150 : 120
          sound?.('latch')
          ringsEl.textContent = '🏮 ' + ringsHit + ' 环'
        } else if (it.kind === 'star') {
          score += 55
          sound?.('bell')
        } else if (boost <= 0) {
          score = Math.max(0, score - 35)
          wobble = 0.65
          sound?.('oops')
        }
        scoreEl.textContent = '★ ' + score + ' 分'
      }
    }
    while (items.length && items[0].x < -60) items.shift()

    // Twilight river skyline parallax
    const sky = ctx.createLinearGradient(0, 0, 0, 290)
    sky.addColorStop(0, '#193054')
    sky.addColorStop(0.65, '#4c6790')
    sky.addColorStop(1, '#263c5e')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, 720, 290)

    // Scrolling Yangtze bridge silhouette
    const bx = -(dist * 0.35) % 180
    ctx.strokeStyle = 'rgba(255,222,158,0.42)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(0, 212)
    ctx.lineTo(720, 212)
    for (let x = bx; x < 900; x += 180) {
      ctx.moveTo(x, 212)
      ctx.quadraticCurveTo(x + 90, 152, x + 180, 212)
    }
    ctx.stroke()

    // Wind ribbon trail
    if (trail.length > 2) {
      ctx.strokeStyle = boost > 0 ? 'rgba(255,232,126,0.85)' : 'rgba(255,250,235,0.46)'
      ctx.lineWidth = boost > 0 ? 5 : 3
      ctx.beginPath()
      trail.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)))
      ctx.stroke()
    }

    // Draw rings, stars, and gusts
    for (const it of items) {
      if (it.taken) continue
      if (it.kind === 'ring') {
        ctx.strokeStyle = '#ffcf5c'
        ctx.lineWidth = 6
        ctx.beginPath()
        ctx.ellipse(it.x, it.y, 14, 34, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = '#f26d5b'
        ctx.beginPath()
        ctx.arc(it.x, it.y - 36, 7, 0, Math.PI * 2)
        ctx.fill()
      } else if (it.kind === 'star') {
        ctx.fillStyle = '#fff39c'
        ctx.beginPath()
        ctx.arc(it.x, it.y, 10, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.strokeStyle = '#9dd4f0'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(it.x, it.y, 19, now * 0.01, now * 0.01 + Math.PI * 1.45)
        ctx.stroke()
      }
    }

    // Draw crisp origami paper plane!
    ctx.save()
    ctx.translate(145, py)
    ctx.rotate(vy * 0.0022 + (wobble > 0 ? Math.sin(now * 0.05) * 0.35 : 0))
    ctx.fillStyle = '#fffdf6'
    ctx.beginPath()
    ctx.moveTo(26, 0)
    ctx.lineTo(-22, -13)
    ctx.lineTo(-10, 0)
    ctx.lineTo(-20, 12)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = boost > 0 ? '#f6bd46' : '#e68c6e'
    ctx.beginPath()
    ctx.moveTo(26, 0)
    ctx.lineTo(-10, 0)
    ctx.lineTo(-14, 13)
    ctx.closePath()
    ctx.fill()
    ctx.restore()

    raf = requestAnimationFrame(loop)
  }

  cvs.onpointerdown = () => (holding = true)
  const releaseHold = () => (holding = false)
  addEventListener('pointerup', releaseHold)
  el.querySelector('#ppBoost').onclick = () => triggerBoost()
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => onClose()))
  const onDown = (ev) => {
    if (finished) return
    if (ev.code === 'Escape') return onClose()
    if (['Space', 'KeyW', 'ArrowUp'].includes(ev.code)) {
      ev.preventDefault()
      holding = true
    } else if (ev.code === 'KeyE' || ev.code === 'Enter') {
      ev.preventDefault()
      triggerBoost()
    }
  }
  const onUp = (ev) => {
    if (['Space', 'KeyW', 'ArrowUp'].includes(ev.code)) holding = false
  }
  addEventListener('keydown', onDown)
  addEventListener('keyup', onUp)
  raf = requestAnimationFrame(loop)
  return {
    cancel() {
      finished = true
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onDown)
      removeEventListener('keyup', onUp)
      removeEventListener('pointerup', releaseHold)
    },
  }
}

// ============================================================================
// 6. ☔ 雨中撮合 · 《两把伞 · 同撑一伞》 (Two Umbrellas -> Blow One Away -> Share One Umbrella!)
// ============================================================================
export function mountSharedUmbrella(el, { game, sound, onFinish, onClose }) {
  let stage = 1 // 1 = two umbrellas (blow away Chen Yu's spare blue umbrella), 2 = shield BOTH under ONE oil-paper umbrella!
  let gustX = 120
  let gustDir = 1
  let flippedFly = 0 // animation progress for blown-away blue umbrella
  let umbX = 360 // shared umbrella center x
  let umbTilt = 0 // -0.45..0.45 rad (matches slanted evening rain!)
  let closeness = 0 // 0..100% (Chen Yu & Lin Xia step closer together under the same umbrella!)
  let rainAngle = -0.18 // sways smoothly with wind
  let score = 0
  let elapsed = 0
  let dryStreak = 0
  let finished = false
  let raf = 0
  let lastT = performance.now()
  const keys = new Set()

  el.innerHTML = `
    <section class="mini-card arcade-card">
      <button class="close" type="button" data-close aria-label="退出小游戏">×</button>
      <div class="arcade-top">
        <div>
          <div class="mini-eyebrow">☔ 晚风细雨 · 一开始的两把伞 → 同一把伞下面</div>
          <h2 id="suTitle">第一幕：借一阵晚风，吹翻多余的那把伞！</h2>
        </div>
        <div class="arcade-stats">
          <span class="stat-pill" id="suPhase">☂ 两把伞</span>
          <span class="stat-pill gold" id="suScore">★ 0 分</span>
          <span class="stat-pill mint" id="suProg">♥ 同伞 0%</span>
        </div>
      </div>
      <canvas class="arcade-canvas" id="suCanvas" width="720" height="305"></canvas>
      <div class="arcade-foot">
        <div class="su-tilt-btns" id="suTiltBtns" hidden>
          <button type="button" class="tray-btn su-tbtn" id="suLeft">↖ 左偏 (←)</button>
          <button type="button" class="tray-btn su-tbtn" id="suRight">↗ 右偏 (→)</button>
        </div>
        <span class="arcade-hint" id="suMsg">当晚风气流滑到左边陈屿的蓝伞上时，按 <b>空格 / 点击</b> 吹翻它！</span>
        <button type="button" class="cta" id="suAct">💨 借晚风吹翻左伞 (空格)</button>
      </div>
    </section>
  `

  const cvs = el.querySelector('#suCanvas')
  const ctx = cvs.getContext('2d')
  const titleEl = el.querySelector('#suTitle')
  const phaseEl = el.querySelector('#suPhase')
  const scoreEl = el.querySelector('#suScore')
  const progEl = el.querySelector('#suProg')
  const msgEl = el.querySelector('#suMsg')
  const actBtn = el.querySelector('#suAct')
  const tiltBtns = el.querySelector('#suTiltBtns')

  function drawUmbrella(cx, cy, radius, col, ribCol, tilt = 0, flipped = false) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(tilt)
    // Bamboo handle
    ctx.strokeStyle = '#734a2f'
    ctx.lineWidth = 4.5
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, 82)
    ctx.quadraticCurveTo(0, 94, -10, 92)
    ctx.stroke()
    // Canopy
    ctx.fillStyle = col
    ctx.beginPath()
    if (flipped) {
      ctx.moveTo(-radius, -14)
      ctx.quadraticCurveTo(0, 32, radius, -14)
      ctx.quadraticCurveTo(0, 12, -radius, -14)
    } else {
      ctx.moveTo(-radius, 18)
      ctx.quadraticCurveTo(0, -44, radius, 18)
      ctx.quadraticCurveTo(radius * 0.5, 9, 0, 18)
      ctx.quadraticCurveTo(-radius * 0.5, 9, -radius, 18)
    }
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = ribCol
    ctx.lineWidth = 2
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath()
      ctx.moveTo(0, flipped ? 16 : -14)
      ctx.lineTo(k * (radius * 0.42), flipped ? -10 : 16)
      ctx.stroke()
    }
    ctx.restore()
  }

  function drawPerson(px, py, coatCol, hairCol, blush = false, facing = 1) {
    ctx.save()
    ctx.translate(px, py)
    // Torso
    ctx.fillStyle = coatCol
    ctx.beginPath()
    ctx.roundRect(-20, -44, 40, 56, 14)
    ctx.fill()
    // Head
    ctx.fillStyle = '#ffe5cc'
    ctx.beginPath()
    ctx.arc(0, -64, 19, 0, Math.PI * 2)
    ctx.fill()
    // Hair cap
    ctx.fillStyle = hairCol
    ctx.beginPath()
    ctx.arc(0, -69, 20, Math.PI * 0.95, Math.PI * 2.05)
    ctx.fill()
    // Cute eyes + blush
    ctx.fillStyle = '#2d1f1d'
    ctx.beginPath()
    ctx.arc(facing * 4 - 5, -62, 2.2, 0, Math.PI * 2)
    ctx.arc(facing * 4 + 5, -62, 2.2, 0, Math.PI * 2)
    ctx.fill()
    if (blush) {
      ctx.fillStyle = 'rgba(235, 108, 102, 0.55)'
      ctx.beginPath()
      ctx.ellipse(facing * 4 - 9, -58, 4.5, 2.4, 0, 0, Math.PI * 2)
      ctx.ellipse(facing * 4 + 9, -58, 4.5, 2.4, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  function triggerGust() {
    if (finished || stage !== 1) return
    const dist = Math.abs(gustX - 242)
    if (dist < 74) {
      sound?.('gust')
      score += dist < 34 ? 260 : 180
      stage = 2
      flippedFly = 0.01
      umbX = 360
      umbTilt = 0
      titleEl.textContent = '第二幕：护住同一把伞下的两个人！'
      phaseEl.textContent = '☔ 同一把伞'
      scoreEl.textContent = '★ ' + score + ' 分'
      msgEl.textContent = '呼——陈屿的伞吹翻啦！移动鼠标 / A·D 稳住油纸伞，并用 ←/→ 迎风偏伞护住两个人！'
      actBtn.hidden = true
      tiltBtns.hidden = false
    } else {
      sound?.('oops')
      msgEl.textContent = '差一点！等晚风气流正好飘到左边蓝伞上方再吹！'
    }
  }

  function complete() {
    if (finished) return
    finished = true
    cancelAnimationFrame(raf)
    removeEventListener('keydown', onDown)
    removeEventListener('keyup', onUp)
    const speedBonus = Math.max(80, Math.round(420 - elapsed * 10))
    score += speedBonus
    game?.completeSharedUmbrella?.()
    const grade = gradeOf(score, 900, 680, 420)
    const res = onFinish?.(score, grade, { shared: true }) || { runXp: 25, isNewBest: false }
    renderResultCard(el, {
      icon: '☔',
      title: '两把伞 · 同撑一伞',
      score,
      grade,
      summary: '晚风吹翻了陈屿的蓝伞。林夏把杏黄伞偏过三寸，去江边看看他们吧。',
      runXp: res.runXp,
      isNewBest: res.isNewBest,
      onReplay: () => mountSharedUmbrella(el, { game, sound, onFinish, onClose }),
      onClose,
    })
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000)
    lastT = now
    elapsed += dt

    if (stage === 1) {
      gustX += dt * 265 * gustDir
      if (gustX >= 590) {
        gustX = 590
        gustDir = -1
      } else if (gustX <= 120) {
        gustX = 120
        gustDir = 1
      }
      rainAngle = -0.14 + Math.sin(elapsed * 1.4) * 0.08
    } else {
      if (flippedFly > 0 && flippedFly < 1.3) flippedFly += dt * 1.25
      // Dynamic evening crosswind smoothly shifts rain angle
      rainAngle = Math.sin(elapsed * 1.15) * 0.34
      if (keys.has('KeyA')) umbX = Math.max(190, umbX - 280 * dt)
      if (keys.has('KeyD')) umbX = Math.min(530, umbX + 280 * dt)
      if (keys.has('ArrowLeft') || keys.has('KeyQ')) umbTilt = Math.max(-0.42, umbTilt - 1.35 * dt)
      if (keys.has('ArrowRight') || keys.has('KeyE')) umbTilt = Math.min(0.42, umbTilt + 1.35 * dt)

      // Couple physically walks closer together as closeness rises 0 -> 100%!
      const prog = closeness / 100
      const coupleCenter = 360 + Math.sin(elapsed * 0.42) * 58
      const halfSpan = 52 - prog * 28 // 52px apart -> 24px shoulder-to-shoulder!
      const chenX = coupleCenter - halfSpan
      const linX = coupleCenter + halfSpan

      // Effective dry center at shoulder height shifts with umbrella tilt vs rain slant
      const dryCenter = umbX + (umbTilt - rainAngle) * 58
      const dryHalfWidth = 114
      const bothDry = Math.abs(chenX - dryCenter) < dryHalfWidth && Math.abs(linX - dryCenter) < dryHalfWidth
      const tiltMatch = Math.abs(umbTilt - rainAngle) < 0.26

      if (bothDry) {
        dryStreak += dt
        const rate = tiltMatch ? 23.5 : 15.5
        closeness = Math.min(100, closeness + dt * rate)
        score += Math.round(dt * (tiltMatch ? 62 : 40))
        if (closeness >= 70) {
          msgEl.textContent = '♥ 两只手一起握住竹伞柄啦！雨声都温柔下来了…'
        } else if (closeness >= 35) {
          msgEl.textContent = '✦ 他把伞往林夏那边偏了三寸，两个人正越靠越近！'
        } else {
          msgEl.textContent = '☂ 护得真稳！继续把两人罩在同一把油纸伞下面！'
        }
      } else {
        dryStreak = 0
        closeness = Math.max(0, closeness - dt * 4)
        msgEl.textContent = '🌧 有人的肩膀淋到雨啦！快移伞或按 ←/→ 顺着雨势偏一点！'
      }
      scoreEl.textContent = '★ ' + score + ' 分'
      progEl.textContent = '♥ 同伞 ' + Math.round(closeness) + '%'
      if (closeness >= 100) {
        complete()
        return
      }
    }

    // ---- RENDER TWILIGHT RAINY PROMENADE ----
    const sky = ctx.createLinearGradient(0, 0, 0, 305)
    sky.addColorStop(0, '#182d4d')
    sky.addColorStop(0.55, '#3b537a')
    sky.addColorStop(0.75, '#7e6d7e')
    sky.addColorStop(1, '#263448')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, 720, 305)

    // Warm distant Yangtze bridge lights
    ctx.strokeStyle = 'rgba(255,222,158,0.48)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(0, 146)
    ctx.lineTo(720, 146)
    for (let i = 0; i < 5; i++) {
      ctx.moveTo(i * 150, 146)
      ctx.quadraticCurveTo(i * 150 + 75, 98, (i + 1) * 150, 146)
    }
    ctx.stroke()

    // Wet glowing promenade stones + puddle ripples
    ctx.fillStyle = '#2d262f'
    ctx.fillRect(0, 240, 720, 65)
    for (let i = 0; i < 6; i++) {
      const rx = 80 + i * 115
      const age = (elapsed * 0.9 + i * 0.27) % 1
      ctx.strokeStyle = `rgba(198,232,255,${(0.45 * (1 - age)).toFixed(2)})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(rx, 272 + (i % 2) * 12, 8 + age * 28, 3 + age * 8, 0, 0, Math.PI * 2)
      ctx.stroke()
    }

    const prog = closeness / 100
    const coupleCenter = stage === 1 ? 360 : 360 + Math.sin(elapsed * 0.42) * 58
    const halfSpan = stage === 1 ? 118 : 52 - prog * 28
    const chenX = coupleCenter - halfSpan
    const linX = coupleCenter + halfSpan

    // Warm sanctuary glow under the shared umbrella in Stage 2!
    if (stage === 2) {
      const dryCenter = umbX + (umbTilt - rainAngle) * 58
      const aura = ctx.createRadialGradient(dryCenter, 215, 16, dryCenter, 215, 118)
      aura.addColorStop(0, `rgba(255, 224, 146, ${(0.24 + prog * 0.28).toFixed(2)})`)
      aura.addColorStop(1, 'rgba(255, 224, 146, 0)')
      ctx.fillStyle = aura
      ctx.fillRect(dryCenter - 130, 95, 260, 195)
    }

    // Characters: Chen Yu (left, denim jacket) & Lin Xia (right, warm coral knit)
    drawPerson(chenX, 248, '#46658c', '#232026', stage === 2 && prog > 0.28, 1)
    drawPerson(linX, 248, '#e37768', '#5c3b2e', stage === 2 && prog > 0.28, -1)

    // Umbrellas!
    if (stage === 1) {
      // TWO SEPARATE UMBRELLAS!
      drawUmbrella(chenX, 152, 68, '#6c92b8', '#d9ebfa', -0.08, false)
      drawUmbrella(linX, 152, 70, '#f2a85c', '#fff3d2', 0.08, false)
      // Swirling wind gust indicator sweeping across top!
      const onTarget = Math.abs(gustX - chenX) < 74
      ctx.strokeStyle = onTarget ? '#ffe87a' : 'rgba(204,238,255,0.75)'
      ctx.lineWidth = onTarget ? 5 : 3
      ctx.beginPath()
      ctx.moveTo(gustX - 44, 82)
      ctx.quadraticCurveTo(gustX, 62, gustX + 44, 82)
      ctx.stroke()
      ctx.fillStyle = onTarget ? '#ffe87a' : '#d8f0ff'
      ctx.font = '800 15px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(onTarget ? '💨 好风！吹翻陈屿的伞！' : '〜 晚风吹来 〜', gustX, 56)
    } else {
      // Flipped spare blue umbrella sailing dramatically away into the sky!
      if (flippedFly > 0 && flippedFly < 1.3) {
        drawUmbrella(
          242 - flippedFly * 210,
          150 - Math.sin(flippedFly * 2.2) * 115,
          62,
          '#6c92b8',
          '#d9ebfa',
          -flippedFly * 2.8,
          true,
        )
      }
      // ONE BIG WARM SHARED OIL-PAPER UMBRELLA covering BOTH!
      drawUmbrella(umbX, 140, 102, '#f4a852', '#fff4d4', umbTilt, false)

      // Floating hearts when close together!
      if (prog > 0.38) {
        for (let k = 0; k < 3; k++) {
          const u = (elapsed * 0.55 + k * 0.33) % 1
          ctx.fillStyle = `rgba(244, 108, 98, ${(0.9 * (1 - u)).toFixed(2)})`
          ctx.font = '700 18px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText('♥', coupleCenter + (k - 1) * 26, 155 - u * 48)
        }
      }
    }

    // Falling slanted evening raindrops across entire scene!
    ctx.strokeStyle = 'rgba(210, 238, 255, 0.52)'
    ctx.lineWidth = 1.8
    for (let i = 0; i < 95; i++) {
      const ry = ((i * 39 + elapsed * 360) % 330) - 20
      const rx = ((i * 73 + ry * Math.tan(rainAngle) * 1.6 + 720) % 760) - 20
      // Skip drops falling inside the dry shelter under the shared oil-paper umbrella!
      if (stage === 2 && ry > 148 && ry < 252) {
        const dryX = umbX + (ry - 148) * Math.tan(rainAngle) + umbTilt * 52
        if (Math.abs(rx - dryX) < 84) continue
      }
      ctx.beginPath()
      ctx.moveTo(rx, ry)
      ctx.lineTo(rx + Math.sin(rainAngle) * 20, ry + 20)
      ctx.stroke()
    }

    // Top subtle progress ribbon in Stage 2
    if (stage === 2) {
      ctx.fillStyle = 'rgba(18, 22, 34, 0.72)'
      ctx.beginPath()
      ctx.roundRect(210, 16, 300, 20, 10)
      ctx.fill()
      ctx.fillStyle = '#f6bc52'
      ctx.beginPath()
      ctx.roundRect(212, 18, Math.max(8, 296 * prog), 16, 8)
      ctx.fill()
      ctx.fillStyle = '#fffdf6'
      ctx.font = '800 11px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`☔ 同一把伞下面 · 肩并肩进度 ${Math.round(closeness)}%`, 360, 30)
    }

    raf = requestAnimationFrame(loop)
  }

  cvs.onpointermove = (ev) => {
    if (stage !== 2) return
    const r = cvs.getBoundingClientRect()
    umbX = Math.max(190, Math.min(530, ((ev.clientX - r.left) / r.width) * 720))
  }
  cvs.onclick = () => {
    if (stage === 1) triggerGust()
  }
  actBtn.onclick = () => triggerGust()
  el.querySelector('#suLeft').onclick = () => (umbTilt = Math.max(-0.42, umbTilt - 0.14))
  el.querySelector('#suRight').onclick = () => (umbTilt = Math.min(0.42, umbTilt + 0.14))
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => onClose()))

  const onDown = (ev) => {
    if (finished) return
    if (ev.code === 'Escape') return onClose()
    if (stage === 1 && (ev.code === 'Space' || ev.code === 'Enter')) {
      ev.preventDefault()
      return triggerGust()
    }
    keys.add(ev.code)
  }
  const onUp = (ev) => keys.delete(ev.code)
  addEventListener('keydown', onDown)
  addEventListener('keyup', onUp)
  raf = requestAnimationFrame(loop)

  return {
    cancel() {
      finished = true
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onDown)
      removeEventListener('keyup', onUp)
    },
  }
}

