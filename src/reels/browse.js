import { script, registry, entries } from './story.js'
import { condition, heading, incoming, ownerName, optionGuard } from './conditions.js'
import { voices } from './scene.js'
import { gameRules } from './main-rules.js'
import { performanceCue, transport } from './voice.js'
import { effectOf } from './staging.js'
export const safe = (str) =>
  String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const role = (line) => line.speaker || '动作'
const guard = (text) => (text ? '<em>' + safe(text) + '</em>' : '')
const label = (action) =>
  (ownerName(action.owner) ? '【' + ownerName(action.owner) + '】' : '') + safe(action.label)
const chapterRef = (id, text = id) =>
  id === 'shelf' ? '合上本子' : '<button data-read="' + id + '">' + safe(text) + '</button>'

export function browse(host, library, state, lastId, back, muted) {
  host.innerHTML = `<section class="rf-index">
    <header><h2>场次索引</h2><span>含剧透　·　只读，翻页不影响存档</span>
    <button data-automatic aria-pressed="false">主游戏何时播</button>
    <button data-back>返回　×</button></header>
    <div class="rf-books">
      <div><input type="search" aria-label="搜索剧本" placeholder="搜索编号、台词或动作">
        <div class="rf-found"></div><nav></nav></div>
      <article></article>
    </div></section>`
  const list = host.querySelector('nav')
  const paper = host.querySelector('article')
  const filter = host.querySelector('input')
  const automatic = host.querySelector('[data-automatic]')
  let chosen = lastId,
    current
  const preview = transport(
    () => silence(),
    () => {},
    () => silence('无法试听'),
    () => silence('声音卡住'),
  )
  preview.suspend(document.hidden)
  function silence(hint) {
    preview.stop()
    if (current) {
      current.textContent = hint || current.dataset.label
      current.setAttribute('aria-pressed', 'false')
    }
    current = null
  }
  function listen(btn) {
    const same = btn === current
    silence()
    if (same || muted) return
    const row = registry.get(chosen),
      line = row.lines[+btn.dataset.hear]
    const item = audio(row, line)
    if (!item) return
    current = btn
    btn.setAttribute('aria-pressed', 'true')
    btn.textContent = '■ 停止'
    preview.mute(false)
    preview.load({ source: item.src, duration: item.duration, readTime: 0, tail: 0 })
  }
  function audio(row, line) {
    return performanceCue(library, line.speaker, line.text) || library.sounds?.[effectOf(row, line)]
  }
  function conditionRoute(key, rule) {
    const route = library.details?.[key]
    if (!route) return guard(rule)
    return (
      '<details class="rf-condition"><summary>' +
      safe(rule) +
      '　·　看走法</summary><p class="rf-route">' +
      safe(route) +
      '</p></details>'
    )
  }
  function beat(row, line, i) {
    const item = audio(row, line)
    const speech = voices.includes(line.speaker)
    const number = String(i + 1).padStart(2, '0')
    const kind = speech
      ? item?.source === 'kling-audio' ? '听可灵配音' : '听原声'
      : '听声响'
    const hint = '▶ ' + kind + ' ' + item?.duration.toFixed(1) + 's'
    const play = item
      ? '<button data-hear="' +
        i +
        '" data-label="' +
        hint +
        '" aria-label="试听第 ' +
        (i + 1) +
        ' 行' +
        safe(role(line)) +
        '" aria-pressed="false" ' +
        (muted ? 'disabled' : '') +
        '>' +
        hint +
        '</button>'
      : speech ? '<small class="rf-pending">待可灵配音</small>' : ''
    return (
      '<div class="rf-beat' +
      (speech ? ' is-speech' : '') +
      '"><b>' +
      number +
      '　' +
      safe(role(line)) +
      play +
      '</b><div>' +
      conditionRoute(row.id + '-' + i, condition(line.test)) +
      safe(line.text) +
      '</div></div>'
    )
  }
  function rules() {
    if (automatic.getAttribute('aria-pressed') === 'true') return read(chosen)
    silence()
    automatic.setAttribute('aria-pressed', 'true')
    automatic.textContent = '回到场次'
    list.querySelector('.rf-current')?.classList.remove('rf-current')
    paper.innerHTML =
      '<small>阁楼、镇上与回信簿　／　短场</small><h2>主游戏什么时候放映？</h2>' +
      '<p class="rf-route">第一次放入扭蛋先看开场。每次调好留声机都会播放对应心愿。T 重看已解锁片段，B 进入完整剧场。点左侧场次查看长版的不同走法。</p>' +
      gameRules
        .map(
          ([when, need, id, result]) =>
            '<h3>' +
            safe(when) +
            '</h3><p>' +
            safe(need) +
            '</p><p><b>' +
            safe(id) +
            '</b>　' +
            safe(result) +
            '</p>',
        )
        .join('')
    paper.scrollTop = 0
  }
  function read(id) {
    const row = registry.get(id)
    if (!row) return
    silence()
    automatic.setAttribute('aria-pressed', 'false')
    automatic.textContent = '主游戏何时播'
    chosen = id
    const link = entries.includes(id) ? '<p>从目录直接进入</p>' : ''
    const shots = library.planned[id]?.join('、')
    paper.innerHTML = `<small>${heading(row)}</small><h2>${row.id}　${safe(row.title)}</h2>
      <h3>什么时候出现</h3><p>${safe(row.trigger)}</p>
      <p class="rf-route">${safe(library.routes[id])}</p>
      <details><summary>全部入口　${incoming[id].length + (link ? 1 : 0)}</summary>
        ${link}${incoming[id].map((x) => '<p>' + chapterRef(x.from) + '　' + label(x) + guard(x.guard) + '</p>').join('')}
      </details>
      <h3>画面与台词　<small>${muted ? '已静音，返回打开声音后可试听' : '可灵原声与音效可试听，待录台词保留字幕'}</small></h3>
      ${row.lines.map((x, i) => beat(row, x, i)).join('')}
      <h3>接下来会发生什么</h3>
      ${row.choices.map((x, i) => '<p>' + label(x) + '　→　' + chapterRef(x.to, x.to + '　' + (registry.get(x.to)?.title || '')) + '</p>' + conditionRoute(row.id + '-' + i + 'a', optionGuard(row, i))).join('')}
      <small>${library.films[row.id] ? '可播放视频 · 另有逐句模式' : shots ? '分镜 ' + shots + ' · 本场以逐句模式演出' : '逐句模式'}</small>`
    paper.scrollTop = 0
    for (const a of list.querySelectorAll('button')) a.classList.toggle('rf-current', a.dataset.read === id)
  }
  function search() {
    silence()
    const q = filter.value.trim().toLowerCase()
    const items = script.filter((x) =>
      [
        x.id,
        x.title,
        x.trigger,
        heading(x),
        ...x.choices.map((a) => a.label + condition(a.test)),
        ...x.lines.map((l) => l.speaker + l.text + condition(l.test)),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
    list.innerHTML = items
      .map(
        (x) =>
          '<button data-read="' +
          x.id +
          '"><b>' +
          x.id +
          '</b><span>' +
          safe(x.title) +
          '</span>' +
          (state.seen.includes(x.id) ? '<i>读过</i>' : '') +
          '</button>',
      )
      .join('')
    host.querySelector('.rf-found').textContent = items.length + ' 场　／　共 ' + script.length + ' 场'
    if (!items.length) {
      paper.innerHTML = '<p>没找到这一句。试试「肩带」或「小碟」。</p>'
      return
    }
    read(items.some((x) => x.id === chosen) ? chosen : items[0].id)
    const cur = list.querySelector('.rf-current')
    if (cur) list.scrollTop = Math.max(0, cur.offsetTop - list.offsetTop - 80)
  }
  filter.oninput = search
  automatic.onclick = rules
  host.querySelector('[data-back]').onclick = back
  host.querySelector('.rf-index').addEventListener('click', (evt) => {
    const btn = evt.target.closest('[data-hear]')
    if (btn) return listen(btn)
    const id = evt.target.closest('[data-read]')?.dataset.read
    if (!id) return
    if (!list.querySelector('[data-read="' + id + '"]')) {
      filter.value = ''
      search()
    }
    read(id)
    list.querySelector('.rf-current')?.scrollIntoView({ block: 'nearest' })
  })
  search()
  return {
    close: () => silence(),
    tick: preview.tick,
    suspend: preview.suspend,
    setMuted(v) {
      muted = v
      silence()
      for (const btn of paper.querySelectorAll('[data-hear]')) btn.disabled = v
    },
  }
}
