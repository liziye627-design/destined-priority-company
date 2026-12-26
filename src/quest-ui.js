// Quest board and arcade share a keyboard cursor, independent of the pinned mission.
import { ARCADE_GAMES, evaluateQuests, claimQuestReward, pinQuest } from './quests.js'

function esc(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

const CAT_LABEL = { main: '★ 主线', side: '✦ 支线', challenge: '⚡ 悬赏' }

export function mountQuestBoard(el, s, { initialTab = 'quests', sound, onAction, onClose, onReward, shifts=0, onShifts }) {
  let tab = initialTab
  let filter = 'all'
  let banner = ''

  // Both sets of play keys use the very same buttons as the pointer. Keep
  // keyboard selection separate from the mission pinned to the town HUD.
  const current = () => el.querySelector('.qb-current')
  function select(card, keyboard = false) {
    if (!card) return
    current()?.classList.remove('qb-current')
    card.classList.add('qb-current')
    if (keyboard) card.focus({ preventScroll: true })
    card.scrollIntoView({ block: 'nearest' })
  }
  function render(keepId) {
    const snap = evaluateQuests(s)
    const { rank, stamps, list, claimableCount, claimedCount, totalQuests, arcade } = snap
    const filtered = filter === 'all' ? list : list.filter((q) => q.category === filter)
    const clearedGames = ARCADE_GAMES.filter((g) => arcade[g.id]?.bestGrade).length
    const sRankGames = ARCADE_GAMES.filter((g) => arcade[g.id]?.bestGrade === 'S').length
    const pinnedId = s.world.quests?.pinned || null

    el.innerHTML = `
      <section class="mini-card quest-board">
        <button class="close" type="button" data-close aria-label="关闭任务看板">×</button>
        <header class="qb-header">
          <div class="qb-rank">
            <span class="qb-medal">${rank.badge}</span>
            <div>
              <div class="qb-rank-row">
                <strong>Lv.${rank.level} ${esc(rank.title)}</strong>
                <span class="qb-stamps">📮 晚风邮票 ${stamps}</span>
                <span class="qb-done">✓ 已领 ${claimedCount}/${totalQuests}</span>
              </div>
              <div class="qb-xp-bar">
                <i style="width:${rank.pct}%"></i>
                <span>${rank.next ? `${rank.xp} / ${rank.next.minXp} XP · 下一职级：${rank.next.title}` : `${rank.xp} XP · 最高职级达成！`}</span>
              </div>
            </div>
          </div>
          <nav class="qb-tabs">
            <button type="button" class="qb-tab${tab === 'arcade' ? ' on' : ''}" data-tab="arcade">
              ‹ 小游戏 <small>${clearedGames}/${ARCADE_GAMES.length}${sRankGames ? ` · ${sRankGames}S` : ''}</small>
            </button>
            <button type="button" class="qb-tab${tab === 'quests' ? ' on' : ''}" data-tab="quests">
              委派任务${claimableCount ? ` <em class="qb-dot">${claimableCount}</em>` : ''}
            </button>
            <button type="button" class="qb-tab register-tab" data-register>值班单 ›</button>
            <button type="button" class="qb-tab register-tab" data-shifts>八班主线 ${shifts}/8 · N</button>
          </nav>
        </header>

        ${banner ? `<div class="qb-banner">${esc(banner)}</div>` : ''}

        ${
          tab === 'quests'
            ? `
          <div class="qb-filters">
            <button type="button" class="qb-fbtn${filter === 'all' ? ' on' : ''}" data-filter="all">全部 (${list.length})</button>
            ${Object.entries(CAT_LABEL).map(([key, name]) =>
              `<button type="button" class="qb-fbtn${filter === key ? ' on' : ''}" data-filter="${key}">${name} (${list.filter(q => q.category === key).length})</button>`
            ).join('')}
            <span class="qb-guide">↑ ↓ 选单　Q / 句号 追踪　E / 回车 确认</span>
          </div>
          <div class="qb-list">
            ${filtered
              .map(
                (q) => `
              <article tabindex="-1" data-mission="${q.id}" class="q-card cat-${q.category}${q.canClaim ? ' ready' : ''}${q.isClaimed ? ' claimed' : ''}${q.id === pinnedId ? ' pinned' : ''}">
                <div class="q-card-top">
                  <span class="q-cat">${CAT_LABEL[q.category]}</span>
                  <h3>${esc(q.title)}</h3>
                  <span class="q-reward">+${q.rewardXp} XP · ${q.rewardStamps} 邮票</span>
                </div>
                <p class="q-desc">${esc(q.summary)}</p>
                <ul class="q-steps">
                  ${q.steps
                    .map(
                      (st) =>
                        `<li class="${st.done ? 'done' : ''}"><i>${st.done ? '✓' : '○'}</i><span>${esc(st.label)}</span></li>`,
                    )
                    .join('')}
                </ul>
                <div class="q-foot">
                  <span class="q-prog">进度 ${q.doneSteps} / ${q.totalSteps}</span>
                  <div class="q-btns">
                    ${
                      q.canClaim
                        ? `<button type="button" class="q-btn claim" data-claim="${q.id}">✦ 领取奖励</button>`
                        : q.isClaimed
                          ? `<span class="q-stamp">✓ 已完成</span>`
                          : `
                            <button type="button" class="q-btn track${pinnedId === q.id ? ' on' : ''}" data-pin="${q.id}">${pinnedId === q.id ? '📌 已追踪' : '📌 追踪'}</button>
                            <button type="button" class="q-btn go" data-go="${q.id}">▶ ${esc(q.action?.label || '去执行')}</button>
                          `
                    }
                  </div>
                </div>
              </article>
            `,
              )
              .join('')}
          </div>
        `
            : `
          <div class="arcade-grid">
            ${ARCADE_GAMES.map((g) => {
              const rec = arcade[g.id]
              const grade = ['S','A','B','C'].includes(rec?.bestGrade) ? rec.bestGrade : ''
              return `
                <article tabindex="-1" class="ag-card${grade === 'S' ? ' grade-s' : ''}">
                  <div class="ag-top">
                    <span class="ag-icon">${g.icon}</span>
                    <div class="ag-meta">
                      <span class="ag-place">${esc(g.place)} · ${esc(g.tag)}</span>
                      <h3>${esc(g.title)}</h3>
                    </div>
                    <div class="ag-medal ${grade ? 'g-' + grade.toLowerCase() : 'none'}">${grade || 'NEW'}</div>
                  </div>
                  <p class="ag-desc">${esc(g.desc)}</p>
                  <div class="ag-foot">
                    <span class="ag-stat">${rec ? `最高 ${Number(rec.bestScore) || 0} 分 · 玩过 ${Number(rec.plays) || 0} 次` : `操作：${g.controls}`}</span>
                    <button type="button" class="q-btn go" data-play="${g.id}">▶ 立刻开玩</button>
                  </div>
                </article>
              `
            }).join('')}
          </div>
        `
        }
      </section>
    `

    const cards = Array.from(el.querySelectorAll('.q-card, .ag-card'))
    const find = (id) => id && cards.find((card) => card.dataset.mission === id)
    select(find(keepId) || find(pinnedId) || el.querySelector('.q-card.ready') || find(snap.active?.id) || cards[0])
    for (const card of cards) {
      card.addEventListener('focusin', (event) => {
        if (event.target !== card && event.target.matches(':focus-visible')) select(card)
      })
      card.onclick = (event) => {
        if (!event.target.closest('button')) select(card, true)
      }
    }
    el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => onClose()))
    el.querySelector('[data-register]').onclick = () => onAction?.({ type: 'register' })
    el.querySelector('[data-shifts]').onclick = onShifts
    el.querySelectorAll('[data-tab]').forEach((b) => {
      b.onclick = () => {
        sound?.('paper')
        tab = b.dataset.tab
        banner = ''
        render()
      }
    })
    el.querySelectorAll('[data-filter]').forEach((b) => {
      b.onclick = () => {
        sound?.('paper')
        filter = b.dataset.filter
        render()
      }
    })
    el.querySelectorAll('[data-claim]').forEach((b) => {
      b.onclick = () => {
        const res = claimQuestReward(s, b.dataset.claim)
        if (!res) return
        sound?.('latch')
        banner = res.rankedUp
          ? `🎉 晋升新职级：Lv.${res.rank.level} ${res.rank.title}！获得 +${res.xpGained} XP · 📮+${res.stampsGained}`
          : `✦ 领取《${res.quest.title}》奖励：+${res.xpGained} XP · 📮+${res.stampsGained}`
        onReward?.(res)
        render(b.dataset.claim)
      }
    })
    el.querySelectorAll('[data-pin]').forEach((b) => {
      b.onclick = () => {
        sound?.('paper')
        pinQuest(s, b.dataset.pin)
        onAction?.({ type: 'refreshTracker' })
        render(b.dataset.pin)
      }
    })
    el.querySelectorAll('[data-go]').forEach((b) => {
      b.onclick = () => {
        const q = list.find((x) => x.id === b.dataset.go)
        if (!q?.action) return
        sound?.('paper')
        onAction?.(q.action, q)
      }
    })
    el.querySelectorAll('[data-play]').forEach((b) => {
      b.onclick = () => {
        sound?.('paper')
        onAction?.({ type: 'arcade', game: b.dataset.play })
      }
    })
  }

  render()
  return {
    cancel() {},
    key(k) {
      if (k === 'KeyD' || k === 'ArrowRight') {
        if (tab === 'quests') onAction?.({ type: 'register' })
        else el.querySelector('[data-tab="quests"]').click()
        return
      }
      if (k === 'KeyA' || k === 'ArrowLeft') {
        el.querySelector('[data-tab="arcade"]').click()
        return
      }
      const card = current()
      if (!card) return
      const down = k === 'KeyS' || k === 'ArrowDown'
      if (down || k === 'KeyW' || k === 'ArrowUp') {
        const list = card.parentElement
        select(down ? card.nextElementSibling || list.firstElementChild : card.previousElementSibling || list.lastElementChild, true)
      } else if (['KeyP', 'KeyQ', 'Period'].includes(k)) card.querySelector('[data-pin]')?.click()
      else if (['KeyE', 'Enter', 'Space'].includes(k)) card.querySelector('[data-claim], [data-go], [data-play]')?.click()
    },
  }
}
