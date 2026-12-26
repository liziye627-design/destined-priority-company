import { safe } from './browse.js'
const { sheets, bg } = window.rehearsal
const $ = (s) => document.querySelector(s)
const all = (s) => document.querySelectorAll(s)
const text = (selector, value) => {
  $(selector).textContent = value
}
const seek = $('#seek')
let sheet,
  media,
  tab = 'shots',
  cutLength = 15,
  lastCue = -1,
  lastShot = -1,
  muted = false,
  lastTime = 0,
  stall = 0,
  raf,
  whileHidden = false
const secs = (t) => t.toFixed(2).padStart(5, '0')
const timer = (t) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + secs(t % 60)
function directory() {
  const query = $('#search').value.trim().toLowerCase()
  const results = sheets.filter((p) =>
    [
      p.id,
      p.title,
      p.place,
      p.trigger,
      p.axis,
      ...p.shots.map((x) => x[2]),
      ...p.lines.flatMap((x) => x.slice(2, 4)),
    ]
      .join(' ')
      .toLowerCase()
      .includes(query),
  )
  text('#total', results.length + ' / ' + sheets.length + ' 段')
  $('nav').innerHTML =
    results
      .map(
        (p) =>
          '<button data-id="' +
          p.id +
          '" aria-current="' +
          (p.id === sheet.id) +
          '"><b>' +
          p.id +
          '</b><span>' +
          safe(p.title) +
          '</span><i>' +
          (p.short ? '15 / 20' : p.second) +
          '″</i></button>',
      )
      .join('') || '<p>未找到片段。试试「汽水」或「门帘」。</p>'
}
function sheetRows() {
  for (const el of all('[data-tab]')) el.setAttribute('aria-pressed', String(el.dataset.tab === tab))
  const rows = sheet[tab]
  $('#cues').innerHTML =
    rows
      .map(([a, b, desc, line, index], i) => {
        const source = !sheet.movie && sheet.sources[i] ? '　·　' + sheet.sources[i] : ''
        const heading = tab === 'lines' ? safe(desc) + '　·　第 ' + index + ' 行' + source : '镜头 ' + (i + 1)
        return (
          '<button data-at="' +
          a +
          '" data-row="' +
          i +
          '"><time>' +
          secs(a) +
          ' – ' +
          secs(b) +
          ' 秒</time><b>' +
          heading +
          '</b><p>' +
          safe(line ?? desc) +
          '</p></button>'
        )
      })
      .join('') || '<p>本段没有对白。切到「分镜」可听现场动作声。</p>'
  $('#cues').scrollTop = 0
  lastCue = lastShot = -2
  render()
}
function mark(index) {
  for (const [i, b] of [...all('#cues button')].entries()) {
    b.setAttribute('aria-current', String(i === index))
    if (i !== index) continue
    const parent = $('#cues')
    const rect = b.getBoundingClientRect()
    const box = parent.getBoundingClientRect()
    if (rect.top < box.top || rect.bottom > box.bottom) parent.scrollTop += rect.top - box.top
  }
}
function render() {
  const t = Math.max(0, Math.min(sheet.second, media.currentTime || 0))
  const at = ([a, b]) => a <= t && t < b
  const index = sheet.lines.findIndex(at),
    shot = sheet.shots.findIndex(at)
  const line = sheet.lines[index]
  if (index !== lastCue) {
    $('#sub').innerHTML = line ? '<b>' + safe(line[2]) + '</b>' + safe(line[3]) : ''
    for (const img of all('#cast img')) img.dataset.listening = String(!!line && line[2] !== img.alt)
    if (tab === 'lines') mark(index)
    lastCue = index
  }
  if (shot !== lastShot) {
    text('#number', shot < 0 ? '本段结束' : '镜头 ' + (shot + 1) + ' / ' + sheet.shots.length)
    if (tab === 'shots') mark(shot)
    lastShot = shot
  }
  seek.value = t
  text('#time', timer(t) + ' / ' + sheet.second + '″')
  text('#play', media.paused ? (media.ended ? '↺ 重播' : '▶ 播放') : 'Ⅱ 暂停')
  $('#central').hidden = !media.paused || (!media.ended && t > 0.001)
}
function update(now) {
  render()
  if (!media.paused && !media.seeking && media.readyState >= 2) {
    if (media.currentTime === lastTime) {
      if (!stall) stall = now
      if (now - stall > 2200 && !media.muted) {
        setSound(true)
        text('#tip', '本机声音暂时没有响应。先按字幕排练，点「静音」可重试。')
      }
    } else stall = 0
    lastTime = media.currentTime
  } else stall = 0
  if (!media.paused) raf = requestAnimationFrame(update)
}
function setSound(value) {
  media.muted = muted = value
  text('#sound', muted ? '静音' : '有声')
  $('#sound').setAttribute('aria-pressed', String(!muted))
  text('#tip', '')
}
function choose(item) {
  if (!item) return
  if (media) {
    cancelAnimationFrame(raf)
    media.onplay =
      media.onpause =
      media.onended =
      media.onerror =
      media.onseeked =
      media.onloadedmetadata =
        null
    media.pause()
    media.removeAttribute('src')
    media.load()
    media.remove()
  }
  sheet = version(item)
  lastTime = stall = 0
  whileHidden = false
  for (const b of all('nav button')) b.setAttribute('aria-current', String(b.dataset.id === item.id))
  const p = sheet
  $('#tracks').hidden = !p.short
  text('#tag', p.id)
  text('h1', p.title)
  const [chapter, page] = p.ref.split('·')
  text('#meta', '第' + chapter + '章　原稿第 ' + page + ' 页　·　台本 ' + p.span.join('–') + ' 行')
  const status = document.createElement('span')
  status.textContent = '　·　' + p.status
  $('#meta').append(status)
  text('#when', p.movie ? '主游戏第一次把油纸伞放上留声机时播放。剧场选第一章也能直接看。' : p.trigger)
  text('#cut', p.movie ? '快门响，主游戏接林夏的取相单。剧场选「跟着快门声上楼」，两位实习生接着拍值班照。' : p.cut)
  text('#path', p.path)
  $('#branch').innerHTML = p.conditional.length
    ? '<h2>接 B21-b 之前，只取一句</h2>' +
      p.conditional.map(([test, line]) => '<p><b>' + safe(test) + '</b>　' + safe(line) + '</p>').join('')
    : ''
  text(
    '#notice',
    p.movie
      ? '从江面起镜，递相机留在画外。两个片长均为可灵原声。片尾伸出的手指更像食指，原稿写的是小指。下方是第二次拍摄用的原始提示词。'
      : ['A03', 'A13', 'P09a'].includes(p.id)
        ? '这里按原分镜试排，未录对白只显示字幕。剪好的短片可在《沿江小剧场》观看。'
        : '可灵原声剪辑用于环境和动作。待录台词只显示字幕，分镜和时码供拍摄前核对。',
  )
  text('#prompt', p.prompt)
  text('#type', '静帧试排　·　' + p.place)
  $('#picture').dataset.movie = String(p.movie)
  $('#picture').style.backgroundImage = 'url("' + bg[p.bg] + '")'
  $('#cast').innerHTML = ''
  if (!p.movie)
    for (const [name, key] of p.cast) {
      const img = new Image()
      img.alt = name
      img.src = bg[key]
      $('#cast').append(img)
    }
  for (const d of all('details')) d.open = false
  seek.max = p.second
  media = document.createElement(p.movie ? 'video' : 'audio')
  media.preload = 'auto'
  media.playsInline = true
  media.src = p.src
  if (p.movie) media.poster = bg[p.bg]
  $('#media').replaceChildren(media)
  media.onplay = () => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(update)
    render()
  }
  media.onpause = media.onended = media.onseeked = media.onloadedmetadata = render
  media.onerror = () => text('#tip', '媒体没有载入。仍可查阅分镜与逐句时码。')
  setSound(muted)
  sheetRows()
  $('article').scrollTop = 0
}
function play() {
  const item = media
  if (item.ended) item.currentTime = 0
  item.play().catch((err) => {
    if (media === item && err.name !== 'AbortError') text('#tip', '播放没有启动，请点播放键再试。')
  })
}
function toggle() {
  if (media.paused) play()
  else media.pause()
}
function jump(t) {
  media.currentTime = Math.min(sheet.second, Math.max(0, t))
  render()
}
function version(p) {
  return p.short && cutLength === 15 ? { ...p, ...p.short } : p
}
function changeCut(seconds) {
  if (!sheet.short || ![15, 20].includes(seconds) || seconds === cutLength) return
  // Seek to the corresponding phrase or reaction gap when the edit changes.
  const resume = !media.paused
  const before = sheet
  const was = media.ended ? 0 : media.currentTime
  media.pause()
  cancelAnimationFrame(raf)
  cutLength = seconds
  sheet = version(sheets.find((p) => p.id === before.id))
  let at = was
  const reframe = before.second !== sheet.second
  if (reframe) {
    const marks = (p) => [0, ...p.lines.flatMap(([a,b]) => [a,b]), ...p.shots.slice(-4).map(([a]) => a), p.second]
    const x = marks(before), y = marks(sheet)
    const j = x.findIndex((t) => t > was)
    at = j > 0 ? y[j-1] + (was-x[j-1]) * (y[j]-y[j-1]) / (x[j]-x[j-1]) : 0
  }
  for (const b of all('[data-length]')) b.setAttribute('aria-pressed', String(+b.dataset.length === cutLength))
  lastTime = stall = 0
  seek.max = sheet.second
  media.src = sheet.src
  media.load()
  jump(at)
  if (reframe) sheetRows()
  if (resume) play()
}
$('#tracks').onclick = (e) => {
  const button = e.target.closest('button')
  if (button?.dataset.length) changeCut(+button.dataset.length)
}
$('#play').onclick = toggle
$('#picture').onclick = toggle
$('#sound').onclick = () => setSound(!muted)
seek.oninput = () => jump(Number(seek.value))
$('#search').oninput = directory
$('nav').onclick = (e) => {
  const id = e.target.closest('[data-id]')?.dataset.id
  if (id) choose(sheets.find((x) => x.id === id))
}
$('#tabs').onclick = (e) => {
  const choice = e.target.closest('[data-tab]')?.dataset.tab
  if (choice) {
    tab = choice
    sheetRows()
  }
}
$('#cues').onclick = (e) => {
  const at = e.target.closest('[data-at]')?.dataset.at
  if (at === undefined) return
  jump(+at)
  play()
}
document.addEventListener('keydown', (e) => {
  if (
    e.isComposing ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.target.tagName === 'INPUT' ||
    e.target.tagName === 'SUMMARY'
  )
    return
  if (e.code === 'Space' || e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
    e.preventDefault()
    if (e.code === 'Space') {
      if (!e.repeat) toggle()
    } else jump(media.currentTime + (e.code === 'ArrowRight' ? 2 : -2))
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    whileHidden = !media.paused
    media.pause()
  } else if (whileHidden) {
    whileHidden = false
    play()
  }
})
window.addEventListener('pagehide', () => media.pause())
choose(sheets.find((x) => x.id === location.hash.slice(1)) || sheets[0])
directory()
