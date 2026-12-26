import {
  actionsOf,
  chooseAction,
  choosePair,
  fromGame,
  letterFacts,
  linesOf,
  progress,
  registry,
  restore,
  saveKey,
  startStory,
} from './story.js'
import { left, right, combinations } from './saturday.js'
import { people, places, voices } from './scene.js'
import { prints, ownerName } from './conditions.js'
import { browse, safe } from './browse.js'
import { stage, soundOf, effectOf } from './staging.js'
import { onTable, showElapsed } from './props.js'
import { breakfastImage, proofFor } from './prints.js'
import { transport, speakCue } from './voice.js'

const pad = (n) => String(n).padStart(2, '0')
const icon = (path) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>'
const book = icon('M12 6 Q7 3 2 5 v14 q5 -2 10 1 q5 -3 10 -1 V5 q-5 -2 -10 1 v14')
const wave = icon('M2 9h4l5-4v14l-5-4H2z M15 8q4 4 0 8 M18 4q8 8 0 16')
const mute = icon('M2 9h4l5-4v14l-5-4H2z M16 9l6 6m0-6-6 6')
const mark = icon('M2 5q7 0 10 5q2-5 10-5 M1 14q5-3 11 0t11 0 M2 18q5-3 10 0t10 0')
const sides = [
  ['F01', '白山茶'],
  ['M01', '渡口的灯'],
  ['P01', '第 0520 号'],
  ['S01', '给自己'],
  ['T01', '沿江散步'],
  ['B23', '打烊饭'],
  ['R01', '次日回礼'],
]
const titleLine = (id, ix, label, caption) =>
  `<button class="rf-chapter" data-start="${id}"><b>${ix}</b><span><strong>${label}</strong><small>${caption}</small></span><i>→</i></button>`
const tabButton = () => '<button data-do="index">' + book + '场次与触发</button>'
const soundButton = (muted) =>
  '<button data-do="mute" aria-label="声音" aria-pressed="' +
  !muted +
  '">' +
  (muted ? mute + '静音' : wave + '有声') +
  '</button>'

export function theatre(
  host,
  {
    art = window.riverArt,
    letters = [],
    delivered = [],
    record,
    onClose,
    muted = false,
    onMute,
    foley,
    unlock,
  } = {},
) {
  host.replaceChildren()
  const root = document.createElement('section')
  root.className = 'rf-stage'
  root.setAttribute('aria-label', '晚风镇互动剧场')
  host.append(root)
  const $ = (sel) => root.querySelector(sel)
  const content = document.createElement('div')
  content.className = 'rf-content'
  root.append(content)
  let stored,
    offline = true
  try {
    stored = JSON.parse(localStorage.getItem(saveKey))
  } catch {
    offline = false
  }
  let state = restore(stored, letters, delivered)
  const gamePrint = letterFacts(letters, delivered).old
  let fromLetter, selectedPrint
  let mode = 'shelf',
    paused = false,
    closed = false,
    late = state.facts.late,
    rain = state.facts.rain
  let focus = 0,
    mediaIndex = -1,
    last = performance.now(),
    frame,
    overlay,
    catalogue,
    picks = [0, 0],
    locks = [false, false]
  const library = art.reels
  const tracks = [library.films.A01short, library.films.A01].filter(Boolean)
  tracks.push(null) // read the scene one beat at a time
  let filmMode = 0,
    playingFilm = false,
    speaking = null,
    warning = '',
    pendingStart,
    prop
  const clock = transport(next, drawClock, fail, controls)
  clock.mute(muted)
  clock.suspend(document.hidden)
  function persist() {
    try {
      localStorage.setItem(saveKey, JSON.stringify(state))
      offline = true
    } catch {
      offline = false
    }
  }
  function renderBg(image) {
    const bg = $('.rf-bg')
    if (bg && image) bg.style.backgroundImage = 'url("' + image + '")'
  }
  function front() {
    root.classList.remove('rf-projecting')
    mode = 'shelf'
    playingFilm = false
    paused = false
    clock.stop()
    clock.pause(false)
    root.dataset.page = 'shelf'
    root.removeAttribute('data-at')
    const resume = registry.get(state.at)
    content.innerHTML = `<div class="rf-bg"></div>
      <div class="rf-shelf">
        <div class="rf-top">
          <strong>${mark} 晚风镇　<span>互动剧场</span></strong>
          <nav>${soundButton(muted)}${tabButton()}${onClose ? '<button data-do="exit">返回游戏　×</button>' : ''}</nav>
        </div>
        <div class="rf-menu">
          <div class="rf-eyebrow">武汉　·　二〇〇〇年夏</div>
          <h1>命中注定有限公司</h1>
          <div class="rf-sentence">两个人的合照，为什么要洗两张？</div>
          ${resume ? `<button class="rf-resume" data-do="resume">▶　接着读　${resume.id} · ${safe(resume.title)}</button>` : ''}
          ${titleLine('A01', '01', '等一下，先别松手', '毕业那天　·　17:40　江边台阶')}
          ${titleLine('B01', '02', '对面有人吗？', '第七个周六　·　09:46　晚风面馆')}
          <div class="rf-options">
            <button data-do="late" title="改变从目录开始时的交付时间">交付　${late ? '次日清晨' : '当晚'} ⇄</button>
            <button data-do="rain" title="改变从目录开始时的天气">${rain ? '有雨' : '晴天'} ⇄</button>
            ${tracks.length > 1 ? '<button data-do="film">' + safe(tracks[filmMode]?.mode || '逐句开场') + ' ⇄</button>' : ''}
          </div>
        </div>
        <div class="rf-dock">
          <div><span>番外与回礼</span><small>${!offline ? '暂时无法存档' : state.facts.pending ? '还有一场约定 · ' + registry.get(state.facts.pending).title : '旧相袋 · ' + prints[state.facts.old]}</small></div>
          <nav>${sides.map(([key, name]) => '<button data-start="' + key + '">' + name + '</button>').join('')}</nav>
        </div>
      </div>`
    renderBg(art.intro.desk)
    const picture = document.createElement('figure')
    picture.className = 'rf-postcard'
    picture.innerHTML =
      '<img alt="陈屿和林夏站在长江大桥前"><figcaption>这张，别贴橱窗。<small>2000　7　／　汉口</small></figcaption>'
    picture.firstChild.src = library.sky || art.intro.umbrella
    $('.rf-shelf').prepend(picture)
  }
  function chooseStart(id) {
    const own = state.facts.stagePrint
    const both = id === 'B01' && own !== 'none' && gamePrint !== 'none' && gamePrint !== own
    selectedPrint =
      id === 'B01'
        ? own !== 'none' && gamePrint === 'none'
          ? own
          : gamePrint !== 'none'
            ? gamePrint
            : state.facts.old
        : undefined
    if (state.at !== 'shelf' || (state.facts.pending && id === 'B01') || both) {
      pendingStart = id
      const pending = state.facts.pending && id === 'B01'
      const card = document.createElement('aside')
      card.className = 'rf-confirm'
      card.innerHTML = `<section><h2>${safe(registry.get(id).title)}</h2><p>${pending ? '开始新的周六会换掉上次尚未完成的约定。你也可以先从「次日回礼」赴约。' : '翻到新的一页会移动当前书签，已经送出的相片和回礼会留下。'}</p>
        ${
          both
            ? `<fieldset><legend>这次带哪张毕业照？</legend>
        <button data-source="${gamePrint}" aria-pressed="true">主游戏回信　${prints[gamePrint]}</button>
        <button data-source="${own}" aria-pressed="false">剧场印样　${prints[own]}</button></fieldset>`
            : ''
        }
        <div><button data-do="cancel">先不翻</button>${pending ? '<button data-do="appointment">先去赴约</button>' : ''}<button class="rf-primary" data-do="begin">翻到这页</button></div></section>`
      content.append(card)
      $('.rf-shelf').inert = true
    } else begin(id)
  }
  function begin(id) {
    pendingStart = undefined
    state =
      fromLetter?.at === id
        ? fromLetter
        : startStory(state, id, { late, rain, old: id === 'B01' ? selectedPrint : undefined })
    fromLetter = selectedPrint = undefined
    late = state.facts.late
    rain = state.facts.rain
    paused = false
    clock.pause(false)
    play()
  }
  function play() {
    clock.stop()
    persist()
    if (state.at === 'shelf') return front()
    mode = 'play'
    root.dataset.page = mode
    root.dataset.at = state.at
    const row = registry.get(state.at)
    const { present, drawing, bg, tone } = stage(row, art)
    const scene = linesOf(state)
    focus = 0
    speaking = null
    mediaIndex = -1
    warning = ''
    content.innerHTML = `<div class="rf-bg rf-${tone}"></div><div class="rf-cast"></div>
      <video class="rf-film" playsinline preload="metadata" hidden></video><div class="rf-veil"></div>
      <header class="rf-top"><strong><button data-do="front">‹　目录</button><i>${row.id}</i>${safe(row.title)}<span>　／　${places[row.place]}</span></strong>
        <nav>${soundButton(muted)}${tabButton()}<button data-do="skip">跳至选择　»</button></nav>
      </header>
      <section class="rf-panel"></section>
      <footer class="rf-transport"><span class="rf-position"></span><small class="rf-notice"></small>
        <nav><button data-do="prev">‹　上一句</button><button data-do="pause"></button><button data-do="next">下一句　›</button></nav>
      </footer><div class="rf-time"><div></div></div>`
    renderBg(bg)
    const cast = $('.rf-cast')
    cast.dataset.size = present.length
    for (const person of present) {
      const actor = document.createElement('img')
      actor.alt = people[person]
      actor.dataset.actor = person
      actor.className = 'rf-person' + (drawing && person === 1 ? ' rf-paper' : '')
      actor.src = art.stickers[person] || art.faces[person]
      cast.append(actor)
    }
    if (row.proof) cast.innerHTML = proofFor(row.id, state.facts.positions)
    if (row.duet) {
      picks = state.facts.positions.slice()
      if (state.facts.assist) picks[0] = 2
      locks = [false, false]
    }
    const movie = filmFor(row.id)
    if (movie && state.beat === 0 && movie.count === scene.length) {
      playingFilm = true
      const video = $('video')
      if (row.id === 'A01' && library.stills?.[0]) video.poster = library.stills[0]
      else if (movie.poster) video.poster = movie.poster
      video.hidden = false
      root.classList.add('rf-projecting')
      $('.rf-panel').innerHTML = '<div class="rf-cine-sub" aria-live="polite"></div>'
      clock.load({ source: movie.src, video, duration: movie.duration, readTime: 0, tail: 0 })
      controls()
    } else cue()
  }
  function filmFor(id) {
    return id === 'A01' ? tracks[filmMode] : library.films[id]
  }
  function stopFilm() {
    playingFilm = false
    clock.stop()
    root.classList.remove('rf-projecting')
    if ($('video')) $('video').hidden = true
  }
  function cue() {
    stopFilm()
    prop = null
    const row = registry.get(state.at)
    const scene = linesOf(state)
    const line = scene[state.beat]
    const still = row.id === 'A01' && library.stills?.[Math.min(state.beat, scene.length - 1)]
    if (still) {
      renderBg(still)
      $('.rf-bg').classList.add('rf-still')
      $('.rf-cast').hidden = true
    }
    persist()
    if (!line) return decisions(row)
    mode = 'play'
    root.dataset.page = mode
    const isSpeech = voices.includes(line.speaker)
    const person = people.indexOf(line.speaker)
    for (const p of root.querySelectorAll('[data-actor]')) {
      p.classList.toggle('rf-listen', person >= 0 && Number(p.dataset.actor) !== person)
      p.classList.toggle('rf-speaking', Number(p.dataset.actor) === person && isSpeech)
    }
    const tag = line.speaker || (row.proof ? '试样　·　还没有寄出' : places[row.place])
    const key = effectOf(row, line)
    const fx = library.sounds?.[key]
    $('.rf-panel').innerHTML =
      (fx ? onTable(key, row, safe(fx.title)) : '') +
      `<div class="rf-text${isSpeech ? '' : ' rf-action'}" data-do="next">
      <b>${safe(tag)}</b><p aria-live="polite">${safe(line.text)}</p></div>`
    warning = ''
    if (fx) {
      prop = $('.rf-prop')
      const readTime = Math.max(1.8, 1.03 + line.text.length * 0.15)
      clock.load({
        source: fx.src,
        duration: fx.duration,
        readTime,
        tail: Math.max(0.18, readTime - fx.duration),
      })
    } else {
      speaking = speakCue(clock, library, line.speaker, line.text)
      if (isSpeech && !speaking) warning = '字幕演出'
      const sound = soundOf(row, line)
      if (sound && !paused && !muted && !overlay) foley?.(sound)
    }
    controls()
    drawClock(0, 1)
  }
  function fail(movie, t) {
    if (movie) {
      if (t > 0) readInstead(t)
      else cue()
      warning = '动画未能播放，已切到逐句演出'
    } else {
      prop?.remove()
      prop = null
      warning = '声音暂不可用，继续显示字幕'
    }
    controls()
  }
  function controls() {
    if (mode !== 'play') return
    const amount = linesOf(state).length
    $('.rf-position').textContent = playingFilm
      ? (state.at === 'A01' ? '开场动画' : '小剧场') + '　·　' + (paused ? '已暂停' : '放映中')
      : pad(state.beat + 1) + '　/　' + pad(amount)
    const notice = $('.rf-notice')
    if (clock.status().blocked && !muted)
      notice.innerHTML = '<button data-do="retry">声音卡住了 · 重试声音</button>'
    else notice.textContent = warning || (offline ? '' : '暂时无法存档')
    $('[data-do="prev"]').disabled = !playingFilm && state.beat === 0
    $('[data-do="prev"]').textContent = playingFilm ? '逐句重读' : '‹　上一句'
    $('[data-do="pause"]').textContent = paused ? '▶　继续' : 'Ⅱ　暂停'
    $('button[data-do="next"]').textContent = playingFilm ? '逐句接读　›' : '下一句　›'
  }
  function drawClock(t, duration) {
    if (mode !== 'play') return
    const unit = Math.min(1, t / Math.max(0.01, duration))
    const amount = linesOf(state).length
    $('.rf-time div').style.transform = 'scaleX(' + (playingFilm ? unit : (state.beat + unit) / amount) + ')'
    if (!playingFilm) return showElapsed(prop, t, unit)
    const track = filmFor(state.at)
    const index = track.cues.findIndex(([start, end]) => t >= start && t < end)
    if (mediaIndex !== index) {
      mediaIndex = index
      const sub = $('.rf-cine-sub')
      sub.innerHTML =
        index < 0 ? '' : '<b>' + safe(track.cues[index][2]) + '</b>' + safe(track.cues[index][3])
    }
  }
  function decisions(row) {
    mode = 'choice'
    root.dataset.page = mode
    paused = false
    clock.pause(false)
    $('.rf-time div').style.transform = 'scaleX(1)'
    root.querySelectorAll('.rf-person').forEach((p) => p.classList.remove('rf-listen', 'rf-speaking'))
    const again = $('[data-do="skip"]')
    again.dataset.do = 'rewind'
    again.textContent = '重读本场'
    if (row.duet) return showPair()
    const options = actionsOf(state)
    const lastLine = linesOf(state).at(-1)
    const hasOwner = options.some((a) => a.owner !== undefined)
    $('.rf-panel').innerHTML = `<div class="rf-choose">
      <small>${row.proof ? '试样　·　选好再寄' : row.delivered ? '收好回信　·　约定已记下' : '接下来'}</small>
      <h2>${safe(lastLine.text)}</h2>
      <div class="rf-actions" data-columns="${options.length > 4 ? 2 : 1}">
        ${options.map((act, i) => `<button data-pick="${i}" class="${act.owner !== undefined ? 'rf-seat-' + act.owner : ''}"><b>${ownerName(act.owner) || pad(i + 1)}</b><span>${safe(act.label)}</span><i>›</i></button>`).join('')}
      </div>
      <small>${hasOwner ? '红帽按 E　·　蓝帽按回车　·　同屏也可点选自己的颜色' : '上下键切换　·　回车确认　·　可直接点选'}</small>
    </div>`
    changeFocus(0)
  }
  function changeFocus(delta) {
    const all = root.querySelectorAll('[data-pick]')
    if (!all.length) return
    focus = (focus + delta + all.length) % all.length
    all.forEach((a, i) => a.classList.toggle('rf-selected', i === focus))
    all[focus].scrollIntoView({ block: 'nearest' })
  }
  function showPair() {
    const [a, b] = picks,
      [x, y] = locks,
      assist = state.facts.assist
    $('.rf-panel').innerHTML = `<section class="rf-duet">
      <small>试印室　·　先选画面，扣好两边的夹子</small>
      <h2>${state.facts.corner ? '折起桌角，让他挨着那张画坐。' : '把两条桌沿接起来'}</h2>
      <div class="rf-plates">${[left, right]
        .map(
          (items, i) => `<div class="rf-negative rf-seat-${i}">
        <h3>${i ? '蓝帽　·　林夏的描图纸' : '红帽　·　陈屿的照片'}</h3>
        <div>${items.map((item, j) => `<button data-change="${i}-${j}" aria-pressed="${picks[i] === j}" ${locks[i] || (!i && assist && j !== 2) ? 'disabled' : ''}>${breakfastImage(i, j)}${item}</button>`).join('')}</div>
        <button data-lock="${i}" aria-pressed="${locks[i]}">${locks[i] ? '已夹好　·　松开' : '夹好这一边'}　${i ? '↵' : 'E'}</button>
        <small>${!i && assist ? '店主代拍，只有低头这一张' : i ? '←　→　选画' : 'A　D　选照片'}</small>
        </div>`,
        )
        .join('')}</div>
      <div class="rf-duet-after"><span aria-live="polite">${x && y ? combinations[3 * a + b].match : x ? '等蓝帽夹画' : y ? '等红帽夹相纸' : '可以一人分两次操作'}</span>
        <button data-proof="gap" ${x && y ? '' : 'disabled'}>留一道白边　↓</button>
        <button class="rf-primary" data-proof="combine" ${x && y ? '' : 'disabled'}>合印试样　W</button>
      </div></section>`
  }
  function lock(i) {
    locks[i] = !locks[i]
    showPair()
  }
  function move(i, to) {
    if (locks[i] || (!i && state.facts.assist)) return
    picks[i] = (to + 3) % 3
    showPair()
  }
  function finishPair(gap) {
    if (!locks.every(Boolean)) return
    const result = choosePair(state, ...picks, gap)
    if (result === state) return
    state = result
    play()
  }
  function pick(i, owner) {
    if (mode !== 'choice' || registry.get(state.at).duet) return
    const value = chooseAction(state, i, owner)
    if (value === state) return
    state = value
    play()
  }
  function next() {
    if (mode !== 'play') return
    state = progress(state, playingFilm)
    cue()
  }
  function prev() {
    if (mode !== 'play') return
    state = { ...state, beat: Math.max(0, state.beat - 1) }
    cue()
  }
  function readInstead(t = clock.status().t) {
    // A voice heard in a flashback can belong to a previous scene. Map
    // the current shot back to the local beat, even when nobody speaks.
    const { cues, beats } = filmFor(state.at)
    let beat = cues.find((c) => c[1] > t)?.[4]
    if (beats) for (const [start, local] of beats) if (start <= t) beat = local
    state = { ...state, beat: beat ?? linesOf(state).length - 1 }
    cue()
  }
  function index() {
    if (overlay || pendingStart) return
    overlay = document.createElement('div')
    overlay.className = 'rf-layer'
    root.append(overlay)
    content.inert = true
    clock.suspend(true)
    catalogue = browse(overlay, library, state, registry.has(state.at) ? state.at : 'A01', closeIndex, muted)
  }
  function closeIndex() {
    catalogue?.close()
    catalogue = null
    overlay?.remove()
    overlay = null
    content.inert = false
    clock.suspend(document.hidden)
  }
  function setMuted(value) {
    muted = value
    catalogue?.setMuted(value)
    clock.mute(muted)
    const b = $('[data-do="mute"]')
    if (b) b.outerHTML = soundButton(muted)
    controls()
  }
  function command(name) {
    if (overlay) {
      if (name === 'front') closeIndex()
      return
    }
    switch (name) {
      case 'index':
        return index()
      case 'mute':
        setMuted(!muted)
        onMute?.(muted)
        return
      case 'retry':
        clock.mute(false)
        if (!playingFilm) cue()
        else controls()
        return
      case 'late':
        late = !late
        return front()
      case 'rain':
        rain = !rain
        return front()
      case 'film':
        filmMode = (filmMode + 1) % tracks.length
        return front()
      case 'cancel':
        pendingStart = fromLetter = selectedPrint = undefined
        return front()
      case 'begin':
        return begin(pendingStart)
      case 'appointment':
        return begin('R01')
      case 'front':
        return front()
      case 'exit':
        return onClose?.()
      case 'resume':
        return play()
      case 'pause':
        if (mode !== 'play') return
        paused = !paused
        clock.pause(paused)
        return controls()
      case 'next':
        return playingFilm ? readInstead() : next()
      case 'prev':
        return prev()
      case 'skip':
        if (mode === 'play') {
          state = progress(state, true)
          cue()
        }
        return
      case 'rewind':
        state = { ...state, beat: 0 }
        return play()
    }
  }
  function key(ev) {
    if (closed || ev.isComposing || ev.ctrlKey || ev.metaKey || ev.altKey) return
    const k = ev.code
    if (k === 'Tab' || k === 'ShiftLeft' || k === 'ShiftRight') return
    if (overlay && k !== 'Escape') return
    if (
      ![
        'Escape',
        'KeyM',
        'KeyB',
        'KeyE',
        'KeyA',
        'KeyD',
        'KeyW',
        'KeyS',
        'KeyP',
        'Enter',
        'Space',
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
      ].includes(k)
    )
      return
    ev.preventDefault()
    ev.stopPropagation()
    if (ev.repeat) return
    if (k === 'Escape' || k === 'KeyB') {
      if (overlay) return closeIndex()
      if (pendingStart) return command('cancel')
      if (k === 'KeyB' && onClose) return onClose()
      if (mode === 'shelf') return onClose?.()
      return front()
    }
    unlock?.()
    const btn = document.activeElement
    if (k === 'Enter' && btn?.tagName === 'BUTTON' && root.contains(btn) && btn.matches(':focus-visible')) {
      btn.click()
      return
    }
    if (pendingStart) return
    if (k === 'KeyM') return command('mute')
    if (mode === 'shelf') {
      if (k === 'Enter') return state.at === 'shelf' ? begin('A01') : play()
      return
    }
    if (mode === 'play') {
      if (k === 'Space') return command('skip')
      if (k === 'KeyP') return command('pause')
      if (k === 'ArrowLeft') return prev()
      if (['Enter', 'KeyE', 'ArrowRight'].includes(k)) return command('next')
      return
    }
    if (registry.get(state.at).duet) {
      if (k === 'KeyA' || k === 'KeyD') return move(0, picks[0] + (k === 'KeyA' ? -1 : 1))
      if (k === 'ArrowLeft' || k === 'ArrowRight') return move(1, picks[1] + (k === 'ArrowLeft' ? -1 : 1))
      if (k === 'KeyE') return lock(0)
      if (k === 'Enter') return lock(1)
      if (k === 'KeyW') return finishPair(false)
      if (k === 'ArrowDown') return finishPair(true)
      return
    }
    if (['KeyW', 'ArrowUp', 'ArrowLeft'].includes(k)) return changeFocus(-1)
    if (['KeyS', 'ArrowDown', 'ArrowRight'].includes(k)) return changeFocus(1)
    if (k === 'KeyE' || k === 'Enter') pick(focus, k === 'KeyE' ? 0 : 1)
  }
  function click(ev) {
    if (overlay) return
    const el = ev.target.closest('[data-do],button')
    if (!el || !content.contains(el)) return
    const a = el.dataset
    unlock?.()
    if (a.source) {
      selectedPrint = a.source
      for (const b of root.querySelectorAll('[data-source]')) b.setAttribute('aria-pressed', String(b === el))
      return
    }
    if (a.do) return command(a.do)
    if (a.start) return chooseStart(a.start)
    if (a.pick !== undefined) return pick(+a.pick, actionsOf(state)[+a.pick]?.owner)
    if (a.lock !== undefined) return lock(+a.lock)
    if (a.change) return move(...a.change.split('-').map(Number))
    if (a.proof) return finishPair(a.proof === 'gap')
  }
  function update(now) {
    if (closed) return
    const delta = Math.min(0.25, Math.max(0, now - last) / 1000)
    if (catalogue) catalogue.tick(delta)
    else if (mode === 'play') clock.tick(delta)
    last = now
    frame = requestAnimationFrame(update)
  }
  function onVisibility() {
    clock.suspend(document.hidden || !!overlay)
    catalogue?.suspend(document.hidden)
  }
  function close() {
    if (closed) return
    closed = true
    catalogue?.close()
    clock.stop()
    cancelAnimationFrame(frame)
    window.removeEventListener('keydown', key, true)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('pagehide', onPageHide)
    window.removeEventListener('pageshow', onVisibility)
    root.remove()
  }
  function onPageHide() {
    clock.suspend(true)
    catalogue?.suspend(true)
  }
  window.addEventListener('keydown', key, true)
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('pagehide', onPageHide)
  window.addEventListener('pageshow', onVisibility)
  content.addEventListener('click', click)
  front()
  if (record) {
    fromLetter = fromGame(state, record, letters)
    chooseStart(fromLetter.at)
  }
  frame = requestAnimationFrame(update)
  return {
    close,
    setMuted,
    status: () => ({ id: state.at, beat: state.beat, mode, overlay: !!overlay, ...clock.status() }),
  }
}
