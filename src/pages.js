import { conversation, directions, favors, residents, roomLabel } from './town.js'
import { trackedDuty } from './duties.js'
import { deckGoal, deckHint } from './voyage.js'
import { chibiSticker, moodDoodle } from './chibi.js'
import {
  castStyle,
  castPersona,
  bondInfo,
  duoLiveTopics,
  duoCgMeta,
  soloBeats,
  duoSkits,
  ribbonLabel,
} from './dialogue.js'
import {
  isLocalAiAvailable,
  getUnlockedClues,
  unlockClue,
  askResidentAgent,
  askDuoBanterAgent,
} from './agent.js'
import { endingCollectionSummary } from './intel.js'
export { prologue } from './intro.js'

const art = window.riverArt
const $ = (id) => document.getElementById(id)
const stickerOf = (i) => art.stickers?.[i] || art.faces[i]
const cgOf = (key) => art.cg?.[key] || ''

// Reusable SVG paperclip pinned onto the tilted journal name tag (Reference #1 detail).
const PAPERCLIP = `<svg class="paperclip" viewBox="0 0 46 28" aria-hidden="true">
  <path d="M13 18 L34 10 C39 8 42 12 40 17 C38 22 33 23 28 21 L9 14 C4 12 3 6 8 4 C13 2 18 4 22 6 L34 11"
    fill="none" stroke="#fffdf7" stroke-width="5.2" stroke-linecap="round"/>
  <path d="M13 18 L34 10 C39 8 42 12 40 17 C38 22 33 23 28 21 L9 14 C4 12 3 6 8 4 C13 2 18 4 22 6 L34 11"
    fill="none" stroke="#2c2528" stroke-width="2.3" stroke-linecap="round"/>
</svg>`

// Jagged torn-paper upper cap SVG for the Reference #2 dark duo strip.
const TORN_CAP = `<svg class="duo-tear-edge" viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 44 L0 22 L28 19 L58 25 L92 15 L126 21 L162 12 L204 20 L248 16 L292 26 L342 14 L388 18 L434 11 L478 21 L524 14 L574 23 L620 12 L668 20 L718 15 L766 25 L816 14 L868 21 L916 13 L968 22 L1018 16 L1068 24 L1116 12 L1166 19 L1214 14 L1264 23 L1314 15 L1362 21 L1404 16 L1440 22 L1440 44 Z" fill="#121015"/>
  <path d="M0 22 L28 19 L58 25 L92 15 L126 21 L162 12 L204 20 L248 16 L292 26 L342 14 L388 18 L434 11 L478 21 L524 14 L574 23 L620 12 L668 20 L718 15 L766 25 L816 14 L868 21 L916 13 L968 22 L1018 16 L1068 24 L1116 12 L1166 19 L1214 14 L1264 23 L1314 15 L1362 21 L1404 16 L1440 22"
    fill="none" stroke="#f6eedc" stroke-width="2.4" stroke-opacity="0.32"/>
</svg>`

const badgeOf = {
  collect: '接单',
  deliver: '亲手递信',
  give: '递礼物',
  accept: '顺路帮办',
  cancel: '交还',
}

function escapeHtml(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function showStageToast(root, text) {
  if (!root || !text) return
  root.querySelector('.agent-toast')?.remove()
  const toast = document.createElement('div')
  toast.className = 'agent-toast'
  toast.innerHTML = text
  root.appendChild(toast)
  setTimeout(() => {
    if (toast.isConnected) toast.remove()
  }, 3600)
}

function openCgLightbox(host, pairId) {
  const meta = duoCgMeta[pairId]
  const src = meta && cgOf(meta.key)
  if (!src) return
  const box = document.createElement('div')
  box.className = 'cg-modal-backdrop'
  box.innerHTML = `<figure class="cg-modal-card">
    <button class="close" type="button" aria-label="关闭相纸">×</button>
    <img src="${src}" alt="${escapeHtml(meta.title)}">
    <p><span>${escapeHtml(meta.caption)}</span><b>${escapeHtml(meta.title)}</b></p>
  </figure>`
  box.onclick = (ev) => {
    if (ev.target === box || ev.target.closest('.close')) box.remove()
  }
  host.appendChild(box)
}

export function journalPage(el, s, on) {
  const w = s.world
  const duoCount = (w.duos || []).length
  const allClues = getUnlockedClues(w)
  const unlockedClueCount = allClues.filter((c) => c.unlocked).length
  const endings = endingCollectionSummary(w)
  const assistCount = Object.values(w.assists || {}).filter(Boolean).length

  el.innerHTML =
    '<section class="notebook"><button class="close" data-close>×</button><div class="eyebrow">晚风镇　／　值班手帐　·　心意信息素 ' +
    unlockedClueCount +
    '/' +
    allClues.length +
    '　·　现场助攻 ' +
    assistCount +
    '/4　·　结局图鉴 ' +
    endings.count +
    '/' +
    endings.total +
    '　·　双人剧场 ' +
    duoCount +
    '/3</div><h1>江岸上的六个人</h1><div class="faces">' +
    w.people
      .map((n) => {
        const st = castStyle[n.i]
        const bond = bondInfo(n.trust)
        const duoDone = (w.duos || []).some((tag) => tag.startsWith('pair' + Math.floor(n.i / 2)))
        return (
          '<button data-id="' +
          n.i +
          '" style="--accent:' +
          st.accent +
          '"><div class="face-card"><img alt="' +
          n.name +
          '"><em class="face-room">' +
          roomLabel(n.room) +
          '</em></div><b>' +
          n.name +
          '</b><small>' +
          n.intent +
          '</small><span>' +
          (w.done.includes(n.i) ? '✓ 已送达' : favors[n.i].title) +
          '</span><em class="face-bond">' +
          '♥'.repeat(bond.hearts) +
          '♡'.repeat(4 - bond.hearts) +
          '</em>' +
          (duoDone ? '<em class="duo-stamp">✦ 双人名场面</em>' : '') +
          '</button>'
        )
      })
      .join('') +
    '</div><div class="dossier-box"><p id="news"></p><div id="dossierAct"></div><div class="dossier-clues" id="dossierClues"></div></div><div class="ending-atlas"><b>✦ 结局图鉴</b>' +
    endings.rows
      .map(
        (r) =>
          '<div class="atlas-row"><span>' +
          r.name +
          '</span><i class="' +
          (r.sincere ? 'on sincere' : '') +
          '">♥ 真诚</i><i class="' +
          (r.mishap ? 'on mishap' : '') +
          '">⚡ 乌龙</i><i class="' +
          (r.perfect ? 'on perfect' : '') +
          '">★ 完美</i></div>',
      )
      .join('') +
    '</div><footer><span id="diaryGoal"></span><button data-visit></button></footer></section>'

  const cards = [...el.querySelectorAll('[data-id]')]
  const renderDossier = (n) => {
    cards.forEach((c, idx) => c.classList.toggle('selected', idx === n.i))
    const persona = castPersona[n.i]
    const bond = bondInfo(n.trust)
    const clues = getUnlockedClues(w, n.i)
    const pairId = Math.floor(n.i / 2)
    const duoDone = (w.duos || []).some((tag) => tag.startsWith('pair' + pairId)) || n.completed > 0
    $('news').textContent =
      n.name +
      '（' +
      bond.label +
      ' · 此刻在' +
      roomLabel(n.room) +
      '）／ ' +
      (n.mem.at(-1) || persona.habit + '。')
    const cluesHost = $('dossierClues')
    cluesHost.innerHTML =
      clues
        .map((c) =>
          c.unlocked
            ? `<button type="button" class="clue-chip" data-clue-text="${escapeHtml(c.text)}">✦ ${escapeHtml(c.title)}</button>`
            : `<span class="clue-chip locked">？未发现心事线索（试试递小纸条聊聊）</span>`,
        )
        .join('') +
      (bond.tipUnlocked
        ? `<span class="tip-chip">★ ${escapeHtml(persona.workshopTip)}</span>`
        : `<span class="clue-chip locked">★ 信赖达到「熟络常客(3)」解锁造景秘籍</span>`)
    cluesHost.querySelectorAll('[data-clue-text]').forEach((btn) => {
      btn.onclick = () => {
        $('news').textContent = '✦ 心事线索：' + btn.dataset.clueText
      }
    })
    const actHost = $('dossierAct')
    actHost.innerHTML =
      duoDone && cgOf('pair' + pairId)
        ? `<button type="button" class="cg-preview-btn">✦ 查看双人记忆相纸</button>`
        : ''
    const cgBtn = actHost.querySelector('.cg-preview-btn')
    if (cgBtn) cgBtn.onclick = () => openCgLightbox(el, pairId)
    const openPair = document.createElement('button')
    openPair.className = 'folio-link'
    openPair.textContent = '看人物志　›'
    openPair.onclick = () => on('cast' + (pairId + 1))
    actHost.append(openPair)
  }

  cards.forEach((b, i) => {
    b.querySelector('img').src = stickerOf(i)
    b.onclick = () => renderDossier(w.people[i])
  })
  $('news').textContent = w.news + '　（探索店铺物件或找街坊聊聊可捕获「心意信息素」，带回阁楼造景解锁隐藏完美结局与双人 CG）'
  $('dossierClues').innerHTML = `<span class="clue-chip">✦ 已捕获心意信息素 ${unlockedClueCount}/${allClues.length}</span><span class="clue-chip">✎ 面馆冰柜 / 花铺电话 / 照相馆取景框 / 裁缝门框与闲聊皆可获取</span>`
  const goal = trackedDuty(s)?.next?.hint
  $('diaryGoal').textContent = goal || (s.zone === 'ferry' ? '晚风号　·　' + deckHint(s, deckGoal(s)) : directions(s))
  const visit = el.querySelector('[data-visit]')
  visit.textContent = s.zone === 'ferry' ? '回到船上　 ›' : s.shop ? '回到店里　 ›' : s.zone === 'town' ? '回到街上　 ›' : '从圆窗去晚风镇　 ›'
  visit.onclick = () => {
    on('close')
    if (s.zone === 'room') on('visit')
  }
  el.querySelector('[data-close]').onclick = () => on('close')
}

function runTypewriter(targetEl, fullText, { instant, sound }) {
  if (instant || !fullText) {
    targetEl.textContent = fullText || ''
    return {
      done: () => true,
      finish: () => {},
      stop: () => {},
    }
  }
  let idx = 0
  let timer = null
  let finished = false
  targetEl.textContent = ''
  const finish = () => {
    if (finished) return
    finished = true
    if (timer) clearTimeout(timer)
    targetEl.textContent = fullText
  }
  const tick = () => {
    if (!targetEl.isConnected || finished) return
    idx = Math.min(fullText.length, idx + 1)
    targetEl.textContent = fullText.slice(0, idx)
    const ch = fullText[idx - 1]
    if (idx % 3 === 1 && !' ，。！？…—「」'.includes(ch)) sound?.('type')
    if (idx >= fullText.length) {
      finished = true
      return
    }
    const wait = '。！？…'.includes(ch) ? 125 : '，、'.includes(ch) ? 68 : 22
    timer = setTimeout(tick, wait)
  }
  tick()
  return {
    done: () => finished,
    finish,
    stop: () => {
      finished = true
      if (timer) clearTimeout(timer)
    },
  }
}

// Reference #2: Two-Character Hand-Torn Paper Duo Stage + Live Agent Banter + Unlockable Duo CG!
function mountDuoStage(el, s, chat, on, { duo, sound, instant, onRecordDuo, onPersist, onMood }) {
  const { pair, skit, tag } = duo
  const leftId = pair * 2,
    rightId = pair * 2 + 1
  const leftNpc = s.world.people[leftId],
    rightNpc = s.world.people[rightId]
  let queue = [...skit.beats]
  let cursor = 0
  let unlockedMemo = ''
  let liveEngineNote = ''
  let livePanelOpen = false
  let liveBusy = false
  let typer = null
  let abort = null

  function renderBeat() {
    typer?.stop()
    const beat = queue[cursor]
    const speaker = residents[beat.who]
    const isLeft = beat.who === leftId
    const side = isLeft ? 'left' : 'right'
    const st = castStyle[beat.who]
    const leftMood = isLeft ? beat.mood : beat.partnerMood || ''
    const rightMood = isLeft ? beat.partnerMood || '' : beat.mood
    const leftExpr = isLeft ? beat.expr || 'idle' : beat.partnerMood === 'shock' ? 'shock' : 'idle'
    const rightExpr = !isLeft ? beat.expr || 'idle' : beat.partnerMood === 'shock' ? 'shock' : 'idle'
    const hasInterject = Array.isArray(beat.interject) && beat.interject.length > 0
    const isLast = cursor >= queue.length - 1 && !hasInterject
    const cgKey = skit.cg && isLast && !livePanelOpen ? skit.cg : ''
    const cgSrc = cgKey ? cgOf(cgKey) : ''
    const cgInfo = cgKey ? duoCgMeta[pair] : null
    const topics = duoLiveTopics[pair] || []

    el.innerHTML = `
      <section id="dialog" class="stage-duo" data-speaker-side="${side}" style="--accent:${st.accent}">
        <div class="duo-backdrop"></div>
        <header class="duo-banner">
          <span class="duo-badge">${escapeHtml(skit.badge)}</span>
          <strong>${escapeHtml(skit.title)}</strong>
          <i class="duo-dots">${queue.map((_, idx) => (idx === cursor ? '◆' : idx < cursor ? '●' : '◇')).join(' ')}</i>
        </header>
        <button class="close duo-close" data-close aria-label="结束谈话">×</button>

        <div class="duo-cast">
          <figure class="duo-actor left ${isLeft ? 'speaking' : 'listening'} react-${leftMood || 'idle'}">
            <img class="sticker-img" src="${stickerOf(leftId)}" alt="${leftNpc.name}">
            <div class="mood-doodle">${moodDoodle(leftMood)}</div>
          </figure>
          <figure class="duo-actor right ${!isLeft ? 'speaking' : 'listening'} react-${rightMood || 'idle'}">
            <img class="sticker-img" src="${stickerOf(rightId)}" alt="${rightNpc.name}">
            <div class="mood-doodle">${moodDoodle(rightMood)}</div>
          </figure>
        </div>

        ${
          cgSrc && cgInfo
            ? `<figure class="duo-cg-stage">
                <img src="${cgSrc}" alt="${escapeHtml(cgInfo.title)}">
                <figcaption><span>${escapeHtml(cgInfo.caption)}</span><b>${escapeHtml(cgInfo.title)}</b></figcaption>
              </figure>`
            : ''
        }

        ${
          hasInterject
            ? `<div class="duo-interject">
                <div class="interject-tip">✦ 实习生插话时机</div>
                ${beat.interject
                  .map(
                    (opt, idx) =>
                      `<button class="ribbon-btn" data-interject="${idx}"><span class="ribbon-txt">${escapeHtml(opt.label)}</span><i class="ribbon-arrow">›</i></button>`,
                  )
                  .join('')}
              </div>`
            : ''
        }

        ${
          livePanelOpen
            ? `<div class="duo-live-box">
                <div class="duo-live-head">
                  <span>✦ 抛个话头，看${leftNpc.name}和${rightNpc.name}现场拌嘴！</span>
                  <small>${isLocalAiAvailable() ? '本机 AI 双人驱动' : '互动拌嘴引擎'}</small>
                </div>
                <div class="duo-live-topics">
                  ${topics
                    .map(
                      (t) =>
                        `<button type="button" class="duo-topic-btn" data-live-topic="${escapeHtml(t)}" ${liveBusy ? 'disabled' : ''}>「${escapeHtml(t)}」</button>`,
                    )
                    .join('')}
                </div>
                <form class="duo-live-form" id="duoLiveForm">
                  <input id="duoTopicInput" maxlength="44" placeholder="或者自己起哄写一句话题…" autocomplete="off" ${liveBusy ? 'disabled' : ''} required>
                  <button type="submit" ${liveBusy ? 'disabled' : ''}>${liveBusy ? '接话中…' : '抛话头 ›'}</button>
                </form>
              </div>`
            : ''
        }

        <div class="duo-strip">
          ${TORN_CAP}
          <div class="duo-inner">
            <div class="duo-speaker-card">
              <div class="duo-nameplate">${speaker.name}</div>
              <div class="duo-portrait-box">${chibiSticker(beat.who, isLeft ? leftExpr : rightExpr)}</div>
            </div>
            <div class="duo-copy">
              <p id="says"></p>
              <p id="echo">${liveEngineNote || (isLast && unlockedMemo ? '✦ 已收录进手帐：' + unlockedMemo : '')}</p>
            </div>
            <div class="duo-controls">
              ${
                hasInterject
                  ? '<span class="duo-wait">选一句接话 ›</span>'
                  : isLast
                    ? `<button class="duo-btn alt" data-duo-live>${livePanelOpen ? '收起话题' : '✦ 抛话题拌嘴'}</button><button class="duo-btn alt" data-duo-solo>单人对话</button><button class="duo-btn" data-close>回晚风镇 ↗</button>`
                    : '<button class="duo-btn" data-duo-next>继续 ▾</button>'
              }
            </div>
          </div>
        </div>
      </section>`

    const root = el.querySelector('#dialog')
    const saysEl = $('says')
    typer = runTypewriter(saysEl, beat.text, { instant, sound })

    el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => on('close')))
    const soloBtn = el.querySelector('[data-duo-solo]')
    if (soloBtn) soloBtn.onclick = () => on('solo')
    const nextBtn = el.querySelector('[data-duo-next]')
    if (nextBtn) nextBtn.onclick = () => advance()
    const liveBtn = el.querySelector('[data-duo-live]')
    if (liveBtn) {
      liveBtn.onclick = () => {
        sound?.('paper')
        livePanelOpen = !livePanelOpen
        renderBeat()
        if (livePanelOpen) el.querySelector('#duoTopicInput')?.focus()
      }
    }

    async function triggerLiveTopic(topicText) {
      if (!topicText || liveBusy) return
      liveBusy = true
      liveEngineNote = isLocalAiAvailable()
        ? `✦ 本机 AI 正在让${leftNpc.name}和${rightNpc.name}接招…`
        : '✦ 两位居民正在现场接招…'
      renderBeat()
      abort?.abort()
      const controller = new AbortController()
      abort = controller
      try {
        const res = await askDuoBanterAgent(s, pair, { topic: topicText, signal: controller.signal })
        if (controller !== abort || !el.isConnected) return
        liveBusy = false
        livePanelOpen = false
        if (res && res.beats?.length) {
          sound?.('paper')
          unlockedMemo = res.memory || ''
          liveEngineNote = '✦ ' + res.engineLabel
          onRecordDuo?.(pair, tag || 'pair' + pair, unlockedMemo)
          onPersist?.()
          for (const b of res.beats) {
            if (b.mood && b.mood !== 'idle') onMood?.(b.who, b.mood)
          }
          queue = [...queue, ...res.beats]
          cursor = queue.length - res.beats.length
          renderBeat()
          const toastBits = []
          if (res.bondDelta > 0) toastBits.push('<b>羁绊 +1</b>')
          if (res.unlockedClue) toastBits.push(`发现心事线索《${escapeHtml(res.unlockedClue.title)}》`)
          if (toastBits.length) showStageToast(el.querySelector('#dialog'), '✦ ' + toastBits.join('　·　'))
        } else {
          liveEngineNote = '刚才江风太大没听清，再抛个话头试试？'
          renderBeat()
        }
      } catch (err) {
        if (err?.name === 'AbortError') return
        liveBusy = false
        liveEngineNote = ''
        renderBeat()
      }
    }

    el.querySelectorAll('[data-live-topic]').forEach((btn) => {
      btn.onclick = () => triggerLiveTopic(btn.dataset.liveTopic)
    })
    const liveForm = el.querySelector('#duoLiveForm')
    if (liveForm) {
      liveForm.onsubmit = (ev) => {
        ev.preventDefault()
        const input = el.querySelector('#duoTopicInput')
        const val = input?.value?.trim()
        if (val) triggerLiveTopic(val)
      }
    }

    el.querySelectorAll('[data-interject]').forEach((b) => {
      b.onclick = () => {
        const picked = beat.interject[Number(b.dataset.interject)]
        if (!picked) return
        sound?.('paper')
        unlockedMemo = picked.memory || ''
        let clueToast = ''
        if (picked.clueId) {
          const owner = castPersona[leftId].clues.some((c) => c.id === picked.clueId) ? leftId : rightId
          const unlocked = unlockClue(s, owner, picked.clueId)
          if (unlocked) clueToast = `✦ 发现心事线索《${escapeHtml(unlocked.title)}》`
        }
        onRecordDuo?.(pair, tag || 'pair' + pair, unlockedMemo)
        onPersist?.()
        queue = [...queue.slice(0, cursor + 1), ...picked.follow]
        cursor++
        renderBeat()
        if (clueToast) showStageToast(el.querySelector('#dialog'), clueToast)
      }
    })
    el.querySelector('.duo-strip').onclick = (ev) => {
      if (ev.target.closest('button, input')) return
      if (!typer.done()) typer.finish()
      else if (!hasInterject && !isLast) advance()
    }
    if (root && liveEngineNote && !liveBusy) {
      // Keep engine note clean for next beat
    }
  }

  function advance() {
    if (livePanelOpen) return true
    if (!typer?.done()) {
      typer?.finish()
      return true
    }
    const beat = queue[cursor]
    if (beat?.interject?.length) return true
    if (cursor < queue.length - 1) {
      sound?.('paper')
      cursor++
      renderBeat()
      return true
    }
    if (tag) onRecordDuo?.(pair, tag, '')
    on('close')
    return false
  }

  renderBeat()
  return {
    cancel: () => {
      typer?.stop()
      abort?.abort()
    },
    next: () => advance(),
  }
}

// Reference #1: Single-Character Hand-Drawn Sticker Collage Stage + Upgraded Multi-Mode Character Agent!
export function dialoguePage(el, s, chat, on, opts = {}) {
  const { n, p } = chat
  if (opts.duo) return mountDuoStage(el, s, chat, on, opts)

  const { reply, lastChoice = '', mood = 'idle', expr = 'idle', sound, instant, onPersist, onMood } = opts
  const talk = conversation(s, n, p)
  const initial = reply || talk.line
  const st = castStyle[n.i]
  const persona = castPersona[n.i]
  const bond = bondInfo(n.trust)
  const pairId = Math.floor(n.i / 2)
  const partner = residents[n.friend]
  const side = st.side
  const askStep = n.askStep || 0
  const solo = soloBeats[n.i]
  const canDuo = s.phase !== 'letter'
  const aiReady = isLocalAiAvailable()

  const choiceButtons = talk.choices
    .map(([k, lab], idx) => {
      const badge = badgeOf[k] ? `<em class="ribbon-badge">${badgeOf[k]}</em>` : ''
      const label = ribbonLabel(s, n, k, lab, askStep)
      const primary = idx === 0 && badgeOf[k] ? ' primary' : ''
      return `<button class="ribbon-btn${primary}" data-option="${k}">${badge}<span class="ribbon-txt">${escapeHtml(label)}</span><i class="ribbon-arrow">›</i></button>`
    })
    .join('')

  const duoInviteBtn = canDuo
    ? `<button class="ribbon-btn duo-invite" data-duo="1"><em class="ribbon-badge duo-tag">双人剧场</em><span class="ribbon-txt">${escapeHtml(solo.duoPrompt)}</span><i class="ribbon-arrow">✦</i></button>`
    : ''

  el.innerHTML = `
    <section id="dialog" class="stage-solo side-${side}" data-mood="${mood}" style="--accent:${st.accent}">
      <div class="stage-wash"></div>
      <button class="close solo-close" data-close aria-label="结束谈话">×</button>

      <figure class="talk-figure react-${mood}">
        <img class="sticker-img" src="${stickerOf(n.i)}" alt="${n.name}">
        <div class="mood-doodle">${moodDoodle(mood)}</div>
      </figure>

      <div class="talk-choices-wrap">
        <div class="options">
          ${choiceButtons}
          ${duoInviteBtn}
        </div>
        <form id="chatForm" hidden>
          <label for="question">递张小纸条给${n.name}　·　${aiReady ? '本机 AI 实时回应' : '镇民互动回应'}</label>
          <div class="quick-chips" id="quickChips"></div>
          <div class="form-row">
            <input id="question" maxlength="60" placeholder="例如：${escapeHtml(persona.quickPrompts[0])}" autocomplete="off" required>
            <button id="sendLocal" type="submit">递纸条 ›</button>
          </div>
        </form>
      </div>

      <article class="talk-paper">
        <div class="paper-tag">
          ${PAPERCLIP}
          <span class="tag-name">${n.name}</span>
          <span class="tag-chibi" id="tagChibi">${chibiSticker(n.i, expr)}</span>
        </div>
        <div class="paper-meta">
          <span class="meta-job">${n.job}</span>
          <span class="meta-dot">·</span>
          <span class="meta-intent">${roomLabel(n.room)} · ${n.intent}</span>
          <span class="bond-pill" id="bondPill" style="--bond-color:${bond.color}"><b class="bond-hearts">${'♥'.repeat(bond.hearts)}</b>${bond.label}</span>
          <span class="meta-topic">${st.tag}</span>
        </div>
        <div class="exchange">
          <p id="says"></p>
          <p id="echo"></p>
        </div>
        <footer>
          <div class="foot-left">
            <span id="engine" class="agent-badge${aiReady ? ' live-ai' : ''}">镇民手记</span>
            <button id="askLocal" type="button">✎ 递小纸条</button>
          </div>
          <div class="foot-right">
            <span class="pair-hint">搭档 · ${partner.name}</span>
            <button class="leave-btn" data-close>先去忙了　↗</button>
          </div>
        </footer>
      </article>
    </section>`

  const dialogRoot = el.querySelector('#dialog')
  const figureEl = el.querySelector('.talk-figure')
  const doodleEl = figureEl.querySelector('.mood-doodle')
  const chibiEl = $('tagChibi')
  const bondPill = $('bondPill')
  const saysEl = $('says')
  const echoEl = $('echo')
  const engineEl = $('engine')
  const askBtn = $('askLocal')
  const optionsEl = el.querySelector('.options')
  const formEl = $('chatForm')
  const chipsEl = $('quickChips')
  const inputEl = $('question')

  let typer = runTypewriter(saysEl, initial, { instant, sound })
  let abort = null
  let currentLine = initial

  function applyLiveMood(newMood, newExpr) {
    const m = newMood || 'idle'
    const ex = newExpr || 'idle'
    dialogRoot.dataset.mood = m
    figureEl.className = 'talk-figure react-' + m
    doodleEl.innerHTML = moodDoodle(m)
    chibiEl.innerHTML = chibiSticker(n.i, ex)
    const b = bondInfo(n.trust)
    bondPill.style.setProperty('--bond-color', b.color)
    bondPill.innerHTML = `<b class="bond-hearts">${'♥'.repeat(b.hearts)}</b>${b.label}`
  }

  function renderChips(list) {
    const items = (list && list.length ? list : persona.quickPrompts).slice(0, 3)
    chipsEl.innerHTML = items
      .map((q) => `<button type="button" class="chip-btn" data-chip="${escapeHtml(q)}">${escapeHtml(q)}</button>`)
      .join('')
    chipsEl.querySelectorAll('[data-chip]').forEach((btn) => {
      btn.onclick = () => {
        const q = btn.dataset.chip
        if (q) runAgent(q)
      }
    })
  }
  renderChips(persona.quickPrompts)

  el.querySelector('.talk-paper').onclick = (ev) => {
    if (!ev.target.closest('button, input') && !typer.done()) typer.finish()
  }
  el.querySelectorAll('[data-option]').forEach((b) => (b.onclick = () => on('choice', b.dataset.option)))
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => on('close')))
  const duoBtn = el.querySelector('[data-duo]')
  if (duoBtn) {
    duoBtn.onclick = () => {
      sound?.('paper')
      const pairSkit =
        n.completed > 0 || (s.id === n.wish && s.effects.length > 0) ? duoSkits[pairId].after : duoSkits[pairId].meet
      const tag = 'pair' + pairId + (pairSkit === duoSkits[pairId].after ? ':after' : ':meet')
      on('duo', { pair: pairId, skit: pairSkit, tag })
    }
  }

  askBtn.onclick = () => {
    sound?.('paper')
    const opening = formEl.hidden
    formEl.hidden = !opening
    optionsEl.hidden = opening
    askBtn.textContent = opening ? '↩ 回到选项' : '✎ 递小纸条'
    if (opening) inputEl.focus()
  }

  async function runAgent(question = '') {
    abort?.abort()
    const controller = new AbortController()
    abort = controller
    const timer = setTimeout(() => controller.abort(), 12500)

    if (question) {
      sound?.('paper')
      typer.finish()
      saysEl.textContent = '你递上纸条：「' + question + '」'
      echoEl.textContent = ''
    }
    engineEl.classList.add('thinking')
    engineEl.textContent = aiReady ? '本机 AI 正在接话…' : '正在翻看小纸条…'

    try {
      const res = await askResidentAgent(s, n, {
        question,
        lastChoice,
        initialLine: currentLine,
        signal: controller.signal,
      })
      if (!echoEl.isConnected || controller !== abort) return
      engineEl.classList.remove('thinking')
      engineEl.classList.toggle('live-ai', !!res.isAi)
      engineEl.textContent = res.engineLabel
      if (res.line) {
        echoEl.textContent = res.line
        currentLine = res.line
      }
      if (question || res.mood !== 'idle') {
        applyLiveMood(res.mood, res.expr)
        if (['shy', 'shock', 'happy', 'warm'].includes(res.mood)) {
          onMood?.(n.i, res.mood)
        }
      }
      if (res.suggestions?.length) renderChips(res.suggestions)

      const toastBits = []
      if (res.bondDelta > 0) toastBits.push(`<b>${n.name} 信赖 +1</b>`)
      if (res.unlockedClue) toastBits.push(`发现心事线索《${escapeHtml(res.unlockedClue.title)}》`)
      if (toastBits.length) {
        sound?.('latch')
        showStageToast(dialogRoot, '✦ ' + toastBits.join('　·　'))
        onPersist?.()
      }
    } catch {
      if (controller !== abort || !echoEl.isConnected) return
      engineEl.classList.remove('thinking')
      engineEl.textContent = '镇民手记 · ' + (n.mem.length ? '记得这件事' : '初次碰面')
      const note = n.mem.at(-1)
      echoEl.textContent = note && !initial.includes(note) ? '「' + note + '」' : ''
    } finally {
      clearTimeout(timer)
    }
  }

  formEl.onsubmit = (ev) => {
    ev.preventDefault()
    const q = inputEl.value.trim()
    if (!q) return
    inputEl.value = ''
    runAgent(q)
  }

  // Initial ambient note / local AI enrichment
  if (aiReady) {
    runAgent('')
  } else {
    engineEl.textContent = '镇民手记 · ' + (n.mem.length ? '记得这件事' : '初次碰面')
    const note = n.mem.at(-1)
    echoEl.textContent = note && !initial.includes(note) ? '「' + note + '」' : ''
  }

  return {
    cancel: () => {
      typer.stop()
      abort?.abort()
    },
    next: () => {
      if (!typer.done()) {
        typer.finish()
        return true
      }
      return false
    },
  }
}
