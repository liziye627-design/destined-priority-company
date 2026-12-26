import { jobs } from './voyage.js'
import { dutyPages } from './duties.js'

const headings = ['阁楼心愿', '街坊差事', '晚风号']
const subheads = [
  '选定扭蛋，听完故事，再把心意送出去。',
  '每次接一件差事。委托人和收件人会换地方。',
  '甲板上也能寄信。下船后取回岸上的随身物。',
]
const serial = (i) => String(i + 1).padStart(2, '0')
export function mountRegister(el, game, { open, close, sound, go, pin, initial, failedSave, resume, shifts=0 }) {
  const s = game.state
  const v = s.world.voyage
  const pages = dutyPages(s)
  const onDeck = v.active ? 'ferry/' + v.active : s.world.tracked?.startsWith('ferry/') ? s.world.tracked : 'ferry/'
  const start = initial || (s.zone === 'ferry' ? onDeck : s.world.tracked)
  let section = start.startsWith('ferry/')
    ? 2
    : start.startsWith('favor/')
      ? 1
      : start.startsWith('wish/')
        ? 0
        : s.zone === 'town'
          ? 1
          : 0
  let index = first()
  function first() {
    const rows = pages[section]
    const pick =
      rows.find((r) => r.id === start) ||
      rows.find((r) => r.active) ||
      rows.find((r) => !r.done) ||
      rows.find((r) => r.image) ||
      rows[0]
    return rows.indexOf(pick)
  }
  const row = () => pages[section][index]
  function turn(n) {
    section = (n + 3) % 3
    index = first()
    sound('paper')
    render()
  }
  function select(n) {
    const size = pages[section].length
    index = (n + size) % size
    render()
  }
  function action() {
    const entry = row()
    if (entry.done && section !== 0) return { name: '收好', do: close }
    if (!entry.next?.key) return { name: '知道了', do: close }
    if (section === 1 && entry.active && game.ferry.canGive()) {
      const name = '递上' + s.world.favor.item
      return {
        name,
        do: () => {
          if (game.ferry.give()) close()
        },
      }
    }
    if (section === 2 && game.ferry.atDesk()) {
      if (entry.ready)
        return {
          name: '交班盖章',
          do: () => {
            if (game.ferry.submit()) close()
          },
        }
      if (!v.active)
        return {
          name: '接下这张',
          do: () => {
            if (game.ferry.accept(entry.id.slice(6))) close()
          },
        }
    }
    return { name: entry.done ? '再听一遍' : '前往下一步', do: () => go(entry) }
  }
  function render() {
    const entry = row()
    const colors = ['#a04031', '#266552', '#15576a']
    const paper = pages[section]
    const atDesk = section === 2 && game.ferry.atDesk()
    const all = v.stamps.length === jobs.length
    const pinned = s.world.tracked === entry.id
    const currentStep = entry.steps.findIndex((step) => !step[1])
    const art = window.riverArt
    const photo = entry.image
    const bonus = section === 2 ? '30' : '15'
    const postmark =
      section === 2
        ? jobs.map((j) => `<i class="${v.stamps.includes(j.id) ? 'paid' : ''}">${j.stamp}</i>`).join('')
        : `<i class="paid">${entry.status}</i>`
    const tip = entry.done
      ? section === 2
        ? all
          ? '三枚船章集齐了，去甲板看江心灯会。'
          : '船票已盖章。周野替你们留着下一张。'
        : section === 1
          ? '已经送到，记在街坊手帐里了。'
          : '回信已经寄到。想换个做法，可以重新接单。'
      : section === 1 && entry.active && game.ferry.canGive()
        ? '就在眼前。要把保管的' + s.world.favor.item + '递过去吗？'
        : atDesk && !v.active
          ? '周野在等你们挑一张值班单。'
          : entry.next?.hint
    el.innerHTML = `
      <section class="register-page" style="--dye:${colors[section]}" aria-label="值班单">
        <header>
          <div><small>${resume ? '已读档　 /　计时暂停' : '命中注定有限公司　 /　晚风镇'}</small><h1>${resume ? '继续上次的心愿' : '值班单'}</h1></div>
          <nav>${headings
            .map(
              (title, k) => `<button data-section="${k}" aria-pressed="${k === section}">
            ${title}<small>${pages[k].filter((r) => r.collected).length} / ${pages[k].length}</small></button>`
            )
            .join('')}</nav>
          <button class="register-back" data-shifts>八班排班簿　${shifts}/8 · N</button>
          <button class="register-back" data-hall>任务看板 ‹</button>
          <button class="register-close" aria-label="合上值班单" data-dismiss>×</button>
        </header>
        <div class="register-body">
          <aside>
            ${paper
              .map(
                (r, k) => `<button data-duty="${r.id}" aria-pressed="${k === index}">
              <small>${serial(k)}</small>
              <div><b>${r.title}</b><span>${r.subtitle}</span></div>
              <em>${r.status}</em>
            </button>`
              )
              .join('')}
          </aside>
          <article>
            <div class="register-entry">
              <div class="register-writer">
                <small>${section === 2 ? '晚风号  /  客舱委托' : headings[section]}　№ ${serial(index)}</small>
                <h2>${entry.title}</h2>
                <p><strong>${entry.by}</strong>　${entry.note}</p>
              </div>
              ${
                photo
                  ? `<a class="register-photo" download="晚风号·第47页.jpg" href="${photo}">
                <img src="${photo}" alt="甲板实拍"><span>${v.duo ? '双人入镜' : '甲板留影'}　↓ 保存相片</span></a>`
                  : `<img class="register-face" alt="${entry.by}" src="${art.stickers[entry.portrait] || art.faces[entry.portrait]}">`
              }
            </div>
            <div class="register-dotted"></div>
            <div class="register-checks">
              <ol>${entry.steps
                .map(
                  ([label, done], k) => `
                <li class="${done ? 'checked' : k === currentStep ? 'doing' : ''}">
                  <i>${done ? '✓' : k + 1}</i>${label}</li>`
                )
                .join('')}</ol>
              <div class="register-punches">${postmark}</div>
            </div>
            <div class="register-gain">${entry.reward}
              ${section > 0 ? `<strong>${entry.collected ? '首奖已领' : '首次送达'} · ${bonus} XP ＋ 1 邮票</strong>` : ''}
            </div>
            <footer>
              <span>${tip}</span>
              ${atDesk && entry.active && !entry.ready ? '<button data-withdraw>换一张</button>' : ''}
              ${!entry.done && entry.next?.key ? `<button data-follow>${pinned ? '取消追踪' : '只追踪'}</button>` : ''}
              <button class="register-run" data-proceed>${action().name} ›</button>
            </footer>
          </article>
        </div>
        <div class="register-help">
          <span>${failedSave ? '本机存储空间不足，进度可能无法保存。' : resume && section === 0 ? '已恢复上次的进度，按 Esc 回到' + (s.zone === 'ferry' ? '甲板' : s.zone === 'room' ? '愿望阁' : '晚风镇') + '。' : subheads[section]}</span>
          <span>← → 翻页　↑ ↓ 选择　E / 回车 确认　Esc 返回</span>
        </div>
      </section>`
    const bind = (name, fn) => {
      const btn = el.querySelector('[' + name + ']')
      if (btn) btn.onclick = fn
    }
    bind('data-dismiss', close)
    bind('data-hall', () => open('quests'))
    bind('data-shifts', () => open('shifts',{list:true}))
    bind('data-proceed', action().do)
    bind('data-follow', () => {
      pin(pinned ? '' : entry.id)
      close()
    })
    bind('data-withdraw', () => {
      if (game.ferry.cancel()) {
        close()
        open('voyage')
      }
    })
    el.querySelectorAll('[data-section]').forEach((b, k) => (b.onclick = () => turn(k)))
    el.querySelectorAll('[data-duty]').forEach((b, k) => (b.onclick = () => select(k)))
  }
  render()
  return {
    cancel() {},
    key(k) {
      if (k === 'ArrowRight' || k === 'KeyD') turn(section + 1)
      if (k === 'ArrowLeft' || k === 'KeyA') turn(section - 1)
      if (k === 'ArrowDown' || k === 'KeyS') select(index + 1)
      if (k === 'ArrowUp' || k === 'KeyW') select(index - 1)
      if (['Enter', 'Space', 'KeyE'].includes(k)) action().do()
      if (['KeyP', 'KeyQ', 'Period'].includes(k)) el.querySelector('[data-follow]')?.click()
      if (k === 'KeyR') el.querySelector('[data-withdraw]')?.click()
    },
  }
}
