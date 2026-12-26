import { transport, performanceCue, speakCue } from './reels/voice.js'
import { townShot } from './filmstrip.js'
import { cuts, nextSceneHint } from './cuts.js'
import { wishes } from './story.js'
import { company } from './intro-script.js'
import { printPortrait } from './wish-art.js'

const names = ['陈屿', '林夏', '阿棠', '祝岚', '周野', '许知']
const art = window.riverArt
const pad = (n) => String(n).padStart(2, '0')

// A souvenir in the same light as the river scene. The shot
// belongs to the unlocked cut, even when its letter rolls out of the album.
function contactPrint(holder, kind) {
  const label = { posed: '一人一张', cat: '饭团也在', glass: '玻璃那一边' }[kind]
  const print = document.createElement('figure')
  print.className = 'staff-print cut-print'
  print.innerHTML = '<canvas width="1120" height="630"></canvas><figcaption></figcaption>'
  print.querySelector('figcaption').textContent = '拾光照相馆　·　' + label
  const c = print.firstChild.getContext('2d')
  printPortrait(c, kind)
  holder.append(print)
  return print
}

export function projectionBook(el, s, log, play, close, openTheatre) {
  const ids = ['intro', ...log.seen]
  el.innerHTML = `<section class="kept-films">
    <header><div><small>晚风镇　／　命中注定有限公司</small><h1>剧情回看</h1></div>
      <button class="cut-exit" type="button">回到游戏　×</button></header>
    <div class="kept-index"></div>
    <footer><span>下一页</span><b></b></footer></section>`
  const grid = el.querySelector('.kept-index')
  el.querySelector('footer b').textContent = nextSceneHint(s, log)
  const closeButton = el.querySelector('.cut-exit')
  closeButton.onclick = close
  if (openTheatre) {
    const more = document.createElement('button')
    more.type = 'button'
    more.textContent = '双章互动剧场　B'
    more.className = 'cut-exit open-theatre'
    more.onclick = openTheatre
    closeButton.before(more)
  }
  if (art.teaser) {
    const teaserBtn = document.createElement('button')
    teaserBtn.type = 'button'
    teaserBtn.textContent = '▶ 入职先导片 (45s)'
    teaserBtn.className = 'cut-exit open-teaser'
    teaserBtn.onclick = () => {
      el.innerHTML = `<section class="teaser-curtain standalone">
        <video class="teaser-video" src="${art.teaser}" playsinline controls autoplay></video>
        <div class="teaser-top">
          <span class="teaser-tag">▶ 入职先导片 · 命中注定有限公司 (45s)</span>
          <div class="teaser-btns"><button type="button" class="teaser-btn" data-back>返回放映簿　↗</button></div>
        </div>
      </section>`
      const v = el.querySelector('video')
      const back = () => {
        v?.pause()
        projectionBook(el, s, log, play, close, openTheatre)
      }
      el.querySelector('[data-back]').onclick = back
      v?.addEventListener('ended', back)
    }
    closeButton.before(teaserBtn)
  }
  ids.forEach((key, i) => {
    const c = cuts[key]
    const opening = key === 'intro'
    const film = key.startsWith('film') ? wishes[Number(key.slice(4))] : null
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.dataset.watch = key
    btn.innerHTML = '<img alt=""><span><small></small><b></b></span><i>▶</i>'
    const label = opening ? '序章' : film ? '沿江小剧场' : '故事'
    btn.querySelector('small').textContent = pad(i) + '　' + label
    btn.querySelector('b').textContent = opening ? company : (film || c).title
    btn.querySelector('img').src = opening ? art.intro.attic : c?.pair === null ? art.cover : film ?
      (art.wishArt?.films[Number(key.slice(4))]?.cover ||
        [art.intro.umbrella, art.faces[2], art.faces[5], art.cover][Number(key.slice(4))]) :
      art.faces[2 * c.pair + (key === 'A01' || key === 'M05' || key === 'B22' ? 1 : 0)]
    btn.onclick = () => play(key)
    grid.append(btn)
  })
}

export function screening(el, id, done, sound, manual, replay, letters, muted = false) {
  const scene = cuts[id]
  const cast = scene.pair === null ? [] : [scene.pair * 2, scene.pair * 2 + 1]
  el.innerHTML = `<section class="story-cut" data-cut="${id}">
    <div class="cut-photos"></div>
    <article class="cut-slip">
      <header><small>${scene.time}</small><h1>${scene.title}</h1></header>
      <div class="cut-lines"><b></b><p aria-live="polite"></p></div>
      <footer><small></small><button class="cut-back">上一句</button><button class="cut-next">下一句　›</button></footer>
    </article>
    <div class="cut-location"><video class="river-shot" playsinline muted></video><strong>${scene.title}</strong></div>
    <aside class="cut-controls"><button class="cut-auto">Ⅱ　暂停</button>
      <button class="cut-exit">${replay ? '返回放映簿' : '跳过本幕'}　↗</button></aside>
    <div class="cut-track"><i></i></div>
  </section>`
  const node = el.firstChild
  node.style.backgroundImage = 'url("' + (art.intro.desk || art.cover) + '")'
  const $ = (q) => node.querySelector(q)
  if (!cast.length) {
    const keepsake = letters.find(r => r.id !== 3 && typeof r.photo === 'string' && r.photo.startsWith('data:image/jpeg;base64,') &&
      (id === 'S' || r.duoSeal || r.passes > 0 || r.highFives > 0))
    $('.cut-photos').innerHTML = '<figure class="staff-print"><img alt="愿望阁留影"><figcaption>愿望阁　值班留影</figcaption></figure>'
    $('.staff-print img').src = keepsake?.photo || art.cover
  }
  const photos = cast.map((n) => {
    const fig = document.createElement('figure')
    fig.innerHTML = '<img alt=""><figcaption>' + names[n] + '</figcaption>'
    fig.firstChild.src = art.faces[n]
    $('.cut-photos').append(fig)
    return fig
  })
  const print = scene.printLines && contactPrint($('.cut-photos'), id)
  // The handwritten correction belongs to Lin Xia's own commission.
  const receipt = id === 'A01' ? document.createElement('article') : null
  if (receipt) {
    receipt.className = 'pickup-slip'
    receipt.hidden = true
    receipt.innerHTML = `<header>拾光照相馆　·　取相单</header>
      能帮我<em class="extra-word">们</em>拍一张照片吗？<br>别贴到班里去。<br>洗两张就好。
      <footer>林夏</footer>`
    $('.cut-photos').append(receipt)
  }
  const shot = townShot($('video'), scene.shot, manual)
  // The optional shot leads into the letter. Portraits are already mounted
  // underneath, so a missing clip doesn't leave a blank frame.
  const lead = shot ? (scene.shot === 'pier' ? 2.15 : 2.65) : 0
  let index = -1, t = 0, paused = false
  const speech = manual ? null : art.reels
  const holds = scene.lines.map(([speaker, text]) => {
    const cue = performanceCue(speech, speaker, text)
    return cue ? cue.duration + .5 : Math.max(1.75, 1.15 + text.length * 0.124)
  })
  let speaking = false
  const opening = id === 'A01' ? (speech?.films?.A01short || speech?.films?.A01) : speech?.films?.[id]
  const covered = opening?.townBeats?.length || opening?.shortCount
  const projected = opening && covered && covered <= scene.lines.length ? opening : null
  let projecting = false
  const voice = transport(() => projecting ? go(covered) : next(), (now) => {
    t = now
    if (projecting) {
      const cue = opening.cues.find(([a,b]) => t >= a && t < b)
      const label = cue ? cue[2] + '　' + cue[3] : ''
      if ($('.cut-caption').textContent !== label) $('.cut-caption').textContent = label
    }
  }, (movie) => { if (movie) go(0) })
  voice.mute(muted)
  const offsets = [lead]
  for (const seconds of holds) offsets.push(offsets.at(-1) + seconds)
  const go = (i) => {
    voice.stop()
    if (projecting) {
      projecting = false
      $('.cut-animation').remove()
      $('.cut-read').remove()
    }
    if (i >= scene.lines.length) return done()
    index = i
    t = 0
    const [who, text, noise] = scene.lines[i]
    speaking = !!performanceCue(speech, who, text)
    if (speaking) speakCue(voice, speech, who, text)
    if (print) {
      const isPhoto = i < scene.printLines
      print.hidden = !isPhoto
      for (const photo of photos) photo.hidden = isPhoto
    }
    if (noise) sound(noise)
    node.classList.remove('location-in')
    shot?.suspend(true)
    if (receipt) {
      const atCounter = i >= (opening?.shortCount ?? 8)
      receipt.hidden = !atCounter
      if (!manual && !speaking && i === (opening?.shortCount ?? 8)) sound('paper')
      for (const photo of photos) photo.hidden = atCounter
      $('.cut-slip header small').textContent = atCounter ? '毕业那天　·　愿望阁里的取相单' : scene.time
    }
    $('.cut-lines b').textContent = receipt && !receipt.hidden && !speaking ? '林夏的字' : who || '·　·　·'
    $('.cut-lines p').textContent = text
    $('.cut-lines').classList.toggle('action', !who)
    $('.cut-slip footer small').textContent = pad(i + 1) + '　/　' + pad(scene.lines.length)
    $('.cut-back').disabled = i === 0
    $('.cut-next').textContent = i < scene.lines.length - 1 ? '下一句　›' : replay ? '返回放映簿' : '收好　›'
    const speaker = names.findIndex((name) => who.startsWith(name))
    photos.forEach((photo, side) => {
      photo.classList.toggle('listening', speaker >= 0 && speaker !== cast[side])
    })
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('.cut-lines').animate([{ opacity: .25, transform: 'translateY(.4cqw)' }, { opacity: 1, transform: 'none' }], 240)
  }
  const next = () => {
    if (!projecting) return go(index + 1)
    // The silent station sequence has four distinct beats in the main game.
    // In A01 the shutter cuts to the two written lines in the attic.
    if (opening.townBeats) {
      let line = 0
      for (const [start, beat] of opening.townBeats) if (start <= t) line = beat
      return go(line)
    }
    const options = [0, 1, 2, 4, 5, 6]
    const n = opening.cues.findIndex(([,end]) => end > t)
    return go(options[n] ?? opening.shortCount)
  }
  const prev = () => go(Math.max(0, index - 1))
  const toggle = () => {
    paused = !paused
    voice.pause(paused)
    $('.cut-auto').textContent = paused ? '▶　继续' : 'Ⅱ　暂停'
    if (index < 0) shot?.suspend(paused)
  }
  $('.cut-exit').onclick = done
  $('.cut-auto').onclick = toggle
  $('.cut-next').onclick = next
  $('.cut-back').onclick = prev
  if (projected) {
    projecting = true
    $('.cut-controls').insertAdjacentHTML('beforebegin',
      '<div class="cut-animation"><video playsinline></video><div class="cut-caption" aria-live="polite"></div></div>')
    $('.cut-controls').insertAdjacentHTML('afterbegin','<button class="cut-read">逐句接读</button>')
    $('.cut-read').onclick = next
    const poster = opening.poster || (id === 'A01' && speech.stills?.[0])
    if (poster) $('.cut-animation video').poster = poster
    voice.load({ source: opening.src, video: $('.cut-animation video'), duration: opening.duration, readTime: 0, tail: 0 })
  } else if (lead) node.classList.add('location-in')
  else go(0)
  const bar = $('.cut-track i')
  return {
    next, prev, toggle,
    tick(dt) {
      if (paused) return
      if (projecting) {
        voice.tick(dt)
        if (projecting) bar.style.transform = 'scaleX(' + t / opening.duration * offsets[covered] / offsets.at(-1) + ')'
        return
      }
      if (speaking) {
        voice.tick(dt)
        if (speaking) bar.style.transform = 'scaleX(' + (offsets[index] + Math.min(t, holds[index])) / offsets.at(-1) + ')'
        return
      }
      t += dt
      if (index === -1) shot.tick(t)
      bar.style.transform = 'scaleX(' + (((offsets[index] || 0) + t) / offsets.at(-1)) + ')'
      if (t >= (index < 0 ? lead : holds[index])) next()
    },
    setMuted(value) { voice.mute(value) },
    suspend(hidden) {
      voice.suspend(hidden)
      if (index < 0) shot?.suspend(hidden || paused)
    },
    close() {
      voice.stop()
      shot?.close()
    },
  }
}
