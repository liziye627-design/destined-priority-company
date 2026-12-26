import { openBrowser } from '../quay/browser.mjs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const folder = 'qa-captures/reels'
mkdirSync(folder, { recursive: true })
const file = (name) => pathToFileURL(resolve('dist/' + name + '.html')).href
const theatre = file('晚风镇·互动剧场')
const main = file('index')
const browser = await openBrowser()
const errors = [],
  access = []
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
page.setDefaultTimeout(10000)
page.on('pageerror', (err) => errors.push(err.message))
page.on('request', (req) => {
  if (/^https?:/.test(req.url())) access.push(new URL(req.url()).origin)
})
await page.context().setOffline(true)
await page.addInitScript(() => {
  const play = HTMLMediaElement.prototype.play
  window.audible = new Set()
  window.concurrent = 0
  HTMLMediaElement.prototype.play = function () {
    if (!this.watched) {
      this.watched = true
      const remove = () => window.audible.delete(this)
      this.addEventListener('pause', remove)
      this.addEventListener('ended', remove)
      this.addEventListener('emptied', remove)
      this.addEventListener('playing', () => {
        if (this.muted || this.paused || !this.currentSrc) return
        for (const other of window.audible)
          if (other.paused || other.muted || other.ended || !other.currentSrc) removeOther(other)
        function removeOther(x) {
          window.audible.delete(x)
        }
        window.audible.add(this)
        window.currentMedia = this
        window.concurrent = Math.max(window.concurrent, window.audible.size)
      })
    }
    return play.call(this)
  }
})
const key = (k) => page.keyboard.press(k)
const click = (selector) => page.locator(selector).click()
const get = (selector) => page.locator(selector)
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('river.reels.v1')))
const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()))
const media = () =>
  page.evaluate(() => {
    const v = window.currentMedia
    return {
      paused: v?.paused,
      t: v?.currentTime,
      muted: v?.muted,
      duration: v?.duration,
      video: v?.localName === 'video',
      any: window.audible.size,
      max: window.concurrent,
    }
  })
const wait = (fn) => page.waitForFunction(fn)
async function shot(name) {
  await page.waitForTimeout(195)
  await page.screenshot({ path: folder + '/' + name + '.png' })
  const visible = await page.evaluate(() => {
    const root = document.querySelector('.rf-stage')
    if (!root) return []
    const box = root.getBoundingClientRect()
    return [
      ...root.querySelectorAll(
        '.rf-top,.rf-negative,.rf-shelf,.rf-chapter,.rf-transport,.rf-choose,.rf-text,.rf-prop,.rf-index,.rf-duet,.rf-confirm section',
      ),
    ]
      .filter((el) => {
        const r = el.getBoundingClientRect()
        if (!r.width || !r.height) return false
        return (
          r.top < box.top - 1 || r.left < box.left - 1 || r.bottom > box.bottom + 1 || r.right > box.right + 1
        )
      })
      .map((e) => e.className)
  })
  assert.deepEqual(visible, [], name + ' out of frame ' + visible.join(', '))
}
async function at(id) {
  assert.equal(await get('.rf-stage').getAttribute('data-at'), id)
}
async function decision(id) {
  await at(id)
  if ((await get('.rf-stage').getAttribute('data-page')) === 'play') await key('Space')
  assert.equal(await get('.rf-stage').getAttribute('data-page'), 'choice', id)
}
async function choose(id, to, label) {
  await decision(id)
  if (typeof label === 'string') await get('[data-pick]').filter({ hasText: label }).first().click()
  else await click('[data-pick="' + (label || 0) + '"]')
  await at(to)
}
async function open(id) {
  await click('[data-start=' + id + ']')
  if (await get('[data-do=begin]').count()) await click('[data-do=begin]')
  await at(id)
}
async function pause(k = 'p') {
  const old = await media()
  assert.equal(old.paused, false)
  await key(k)
  const a = await media()
  assert.equal(a.paused, true)
  await page.waitForTimeout(295)
  assert.ok(Math.abs((await media()).t - a.t) < 0.045)
  await key(k)
  await wait(() => window.currentMedia && !window.currentMedia.paused)
}

try {
  await page.goto(theatre)
  assert.equal(await get('[data-start]').count(), 9)
  assert.equal(await get('[data-do=guides]').count(),0)
  assert.ok(await page.evaluate(() => {
    const r=window.riverArt.reels
    return !r.films.A01dub && r.lines.length===7 && r.lines.every(x=>x.source==='kling-native') &&
      Object.values(r.sounds).every(x=>x.source==='kling-edit')
  }))
  await shot('shelf')
  await open('A01')
  await wait(() => document.querySelector('.rf-film').currentTime > 0.37)
  const video = await media()
  assert.ok(video.video && Math.abs(video.duration - 15) < 0.06)
  assert.ok(await get('.rf-film').evaluate((v) =>
    v.src === window.riverArt.reels.films.A01short.src && v.poster === window.riverArt.reels.stills[0]))
  await pause()
  await shot('opening')
  assert.match(await get('.rf-cine-sub').textContent(), /林夏.*往左/)
  await key('m')
  assert.equal((await media()).muted, true)
  await key('m')
  assert.equal((await media()).muted, false)
  const before = await save()
  await click('[data-do=index]')
  const t = await media()
  assert.ok(t.paused)
  assert.equal(await get('.rf-found').textContent(), '168 场　／　共 168 场')
  await page.fill('.rf-books input', 'B04')
  assert.match(await get('.rf-books article').textContent(), /裁掉|下沿/)
  await shot('index')
  await get('.rf-books article details>summary').click()
  await get('article [data-read="B02"]').first().click()
  assert.match(await get('article h2').textContent(), /B02/)
  assert.deepEqual(await save(), before)
  assert.ok(Math.abs((await media()).t - t.t) < 0.03)
  await click('[data-automatic]')
  assert.match(await get('article').textContent(), /再开面馆门/)
  for (const title of ['镜头之外','留给妈妈的春天','留一盏灯'])
    assert.ok((await get('article').textContent()).includes('《' + title + '》'))
  await shot('automatic')
  await click('[data-automatic]')
  await page.fill('.rf-books input', 'B21')
  await get('article .rf-condition summary').first().click()
  assert.match(await get('article .rf-condition .rf-route').first().textContent(), /问这张桌子还坐过谁/)
  assert.equal(await get('article [data-hear="6"]').count(),0)
  assert.match(await get('.rf-books article').textContent(), /待可灵配音/)
  await page.fill('.rf-books input','A01')
  await get('article [data-hear="6"]').click()
  await wait(() => window.currentMedia?.localName === 'audio' && !window.currentMedia.paused)
  assert.equal(await get('[data-hear="6"]').getAttribute('aria-pressed'), 'true')
  assert.ok(await get('.rf-film').evaluate((v) => v.paused))
  await shot('listen')
  await get('article [data-hear="8"]').click()
  await wait(() => window.currentMedia?.duration > 2.80 && window.currentMedia?.duration < 2.95 &&
    window.riverArt.reels.lines.some(x => x.text.startsWith('还没走的都来') && x.src === window.currentMedia.src))
  assert.equal(await get('[data-hear="6"]').getAttribute('aria-pressed'), 'false')
  assert.equal(await get('[data-hear="8"]').getAttribute('aria-pressed'), 'true')
  assert.deepEqual(await save(), before)
  await key('Escape')
  await wait(() => window.currentMedia?.localName === 'video' && !window.currentMedia.paused)
  assert.ok((await media()).t >= t.t - 0.01 && (await media()).t < t.t + 0.6)
  await page.locator('.rf-film').evaluate((v) => {
    v.currentTime = 8.17
  })
  await wait(() => document.querySelector('.rf-cine-sub')?.textContent.includes('别贴'))
  await shot('dont-post')
  await key('ArrowRight')
  await wait(() => window.currentMedia.localName === 'audio' && !window.currentMedia.paused)
  assert.match(await get('.rf-text').textContent(), /别贴/)
  assert.ok(await page.evaluate(() => window.riverArt.reels.lines.some((r) =>
    r.source === 'kling-native' && r.text === '别贴！' && window.currentMedia.src === r.src)))
  await pause()
  await decision('A01')
  await shot('pick')
  assert.equal((await media()).any, 0)
  assert.equal((await media()).max, 1)
  console.log('PASS offline movie, voice handoff, pause, mute, index, branches and no double playback')

  await key('Escape')
  await click('[data-do=late]')
  await click('[data-do=rain]')
  await click('[data-do=film]')
  await open('A01')
  await wait(() => document.querySelector('.rf-film').currentTime > 0.28)
  assert.ok(await get('.rf-film').evaluate((v) => v.src === window.riverArt.reels.films.A01.src))
  await choose('A01', 'A02')
  await choose('A02', 'A02r', 1)
  await choose('A02r', 'A03')
  await wait(() => document.querySelector('.rf-film').currentTime > .2)
  assert.ok(await get('.rf-film').evaluate((v) =>
    v.src === window.riverArt.reels.films.A03.src && v.poster === window.riverArt.reels.films.A03.poster))
  await get('.rf-film').evaluate((v) => { v.currentTime = 3.06 })
  await wait(() => document.querySelector('.rf-cine-sub')?.textContent.includes('我想跟你拍一张'))
  await get('.rf-film').evaluate((v) => { v.currentTime = 8.3 })
  await wait(() => window.currentMedia.currentTime > 8.35 && !document.querySelector('.rf-cine-sub').textContent)
  await shot('letter')
  await key('ArrowRight')
  assert.match(await get('.rf-text').textContent(), /你们见着他/)
  await wait(() => window.audible.size === 0)
  assert.equal((await media()).any, 0)
  console.log('PASS A03 remembered voice, hand-written lines and silent reading handoff')
  await choose('A03', 'A05')
  await wait(() => document.querySelector('.rf-film').currentTime > .2)
  assert.ok(await get('.rf-film').evaluate((v) =>
    v.src === window.riverArt.reels.films.A05.src && v.poster === window.riverArt.reels.films.A05.poster))
  await get('.rf-film').evaluate((v) => { v.currentTime = 5.04 })
  await wait(() => document.querySelector('.rf-cine-sub')?.textContent.includes('你又学我'))
  await key('p')
  await wait(() => window.currentMedia.paused)
  await get('.rf-film').evaluate((v) => { v.currentTime = 7 })
  await wait(() => !window.currentMedia.seeking && window.currentMedia.readyState >= 2)
  assert.ok(Math.abs((await media()).t - 7) < .02)
  await wait(() => !document.querySelector('.rf-cine-sub').textContent)
  await shot('river-camera')
  await get('.rf-film').evaluate((v) => { v.currentTime = 5.04 })
  await wait(() => document.querySelector('.rf-cine-sub')?.textContent.includes('你又学我'))
  assert.ok((await media()).paused)
  await get('.rf-film').evaluate((v) => { v.currentTime = 7 })
  await wait(() => !window.currentMedia.seeking && !document.querySelector('.rf-cine-sub').textContent)
  await key('p')
  await get('.rf-film').evaluate((v) => { v.currentTime = 10.3 })
  await wait(() => window.currentMedia.currentTime > 10.33)
  await shot('projector')
  await key('ArrowRight')
  assert.match(await get('.rf-text').textContent(), /你们听出来没有/)
  await wait(() => window.audible.size === 0)
  // Chromium can retain currentSrc after load(). The disconnected source,
  // paused clock and empty decoder are the playback state we care about.
  assert.deepEqual(await get('.rf-film').evaluate((v) => [v.paused, v.getAttribute('src'), v.readyState]), [true, null, 0])
  assert.equal((await media()).any, 0)
  await choose('A05', 'A05', '把唱针退回去')
  await wait(() => document.querySelector('.rf-film').currentTime > .15)
  assert.ok((await media()).t < 1.5)
  await choose('A05', 'A06')
  await choose('A06', 'A06d', 2)
  await key('ArrowRight')
  await wait(() => document.querySelector('.rf-knocked'))
  await shot('wood')
  await choose('A06d', 'A06h', 2)
  await choose('A06h', 'A07', '雨线')
  await choose('A07', 'A08g', '只洗脸')
  await choose('A08g', 'A09')
  await choose('A09', 'A11', 1)
  await choose('A11', 'A13')
  await wait(() => document.querySelector('.rf-film').currentTime > .15)
  assert.ok(await get('.rf-film').evaluate((v) =>
    v.src === window.riverArt.reels.films.A13.src && v.poster === window.riverArt.reels.films.A13.poster))
  await get('.rf-film').evaluate(v=>{v.currentTime=6.72})
  await wait(()=>window.currentMedia.currentTime>6.76)
  await shot('station')
  await key('ArrowRight')
  assert.match(await get('.rf-text').textContent(), /他也掏出一张/)
  await choose('A13', 'B01')
  assert.equal((await save()).facts.old, 'cut')
  await choose('B01', 'B01a')
  await choose('B01a', 'B02')
  await choose('B02', 'B04', '下沿')
  await choose('B04', 'B05')
  assert.ok((await save()).facts.reprint)
  await choose('B05', 'B06', 0)
  await choose('B06', 'B07', 0)
  await decision('B07')
  assert.equal(await get('.rf-plates [data-print]').count(), 6)
  await key('d')
  await key('e')
  await key('w')
  await at('B07')
  await key('d')
  assert.equal(await get('[data-change="0-1"]').getAttribute('aria-pressed'), 'true')
  await key('ArrowRight')
  await key('Enter')
  // A focus or pointer scroll must not move the scene when the background
  // extends past the edges. The real symptom was an 8 by 5 pixel shift.
  const drift = await get('.rf-content').evaluate((box) => {
    box.scrollTo(box.scrollWidth, box.scrollHeight)
    return [box.scrollLeft, box.scrollTop]
  })
  assert.deepEqual(drift, [0, 0])
  await shot('pair')
  await key('w')
  await at('B12')
  assert.deepEqual(await get('.rf-sample svg').evaluateAll((items) => items.map((x) => x.dataset.print)), [
    '0-1',
    '1-1',
  ])
  await shot('proof')
  assert.equal((await save()).facts.sent, '')
  await choose('B12', 'B07', '换一幅画')
  await decision('B07')
  assert.equal(await get('[data-change="1-1"]').getAttribute('aria-pressed'), 'true')
  assert.ok(await get('[data-proof=combine]').isDisabled())
  await click('[data-lock="0"]')
  await click('[data-lock="1"]')
  await key('ArrowDown')
  assert.ok(await get('.rf-sample.rf-gap').isVisible())
  await shot('margin')
  await choose('B17', 'B07', '换一幅画')
  await decision('B07')
  await key('e')
  await key('Enter')
  await key('w')
  await choose('B12', 'B12r')
  await choose('B12r', 'B19')
  assert.equal((await save()).facts.sent, 'B12')
  await choose('B19', 'B19a', '风扇')
  await wait(
    () =>
      window.currentMedia?.duration > 9.9 &&
      window.currentMedia.duration < 10.1 &&
      window.currentMedia.currentTime > 0.35,
  )
  await pause()
  await shot('fan')
  assert.equal(await get('.rf-tape').getAttribute('data-media'), 'fan')
  await wait(() => document.querySelector('.rf-prop output')?.value === '00:01')
  const bookmark = await save()
  assert.equal((await media()).max, 1)
  await page.reload()
  await click('[data-do=resume]')
  assert.deepEqual(await save(), bookmark)
  assert.equal(await get('.rf-tape').getAttribute('data-media'), 'fan')
  await choose('B19a', 'B19b', 1)
  await choose('B19b', 'B21')
  await choose('B21', 'B22', '多留一会儿')
  await choose('B22', 'B22b', '不拉')
  assert.equal(await get('[data-actor="1"]').count(), 0)
  await choose('B22b', 'B22c')
  await choose('B22c', 'B26')
  assert.match(await get('.rf-text').textContent(), /散架/)
  await choose('B26', 'B26a', '等她寄来描图')
  await wait(() => document.querySelector('.rf-film').currentTime > .2)
  assert.ok(await get('.rf-film').evaluate(v => v.duration === 15 && v.src === window.riverArt.reels.films.B26a.src))
  await get('.rf-film').evaluate(v => { v.currentTime = 8.06 })
  await wait(() => document.querySelector('.rf-cine-sub')?.textContent.includes('往左一点'))
  await shot('letter')
  await key('ArrowRight')
  assert.match(await get('.rf-text').textContent(), /铅笔画的小指/)
  assert.equal((await media()).max, 1)
  await choose('B26a', 'B24e', '把手印夹好')
  console.log('PASS chapter two hand tracing, river memory and return to the original action beat')
  await choose('B24e', 'B25', '明天')
  await key('ArrowRight')
  await wait(() => document.querySelector('.rf-listenback'))
  assert.equal(await get('.rf-tape').getAttribute('data-media'), 'fan')
  await key('ArrowRight')
  assert.match(await get('.rf-text').textContent(), /门铃/)
  assert.equal((await save()).facts.recorded, false)
  console.log(
    'PASS late print, actual reprint, two locks, white margin, replace proof, recorded tape, reload, unseen stool',
  )

  await key('Escape')
  await page.setViewportSize({ width: 880, height: 495 })
  await shot('narrow-shelf')
  await open('P01')
  await decision('P01')
  await key('ArrowDown')
  await key('ArrowDown')
  await key('Enter')
  await at('P01')
  await key('e')
  await at('P04')
  await decision('P04')
  await shot('narrow-owner')
  await choose('P04','P05','推开那扇窗')
  assert.ok(await get('.rf-film').isHidden())
  await key('Escape')
  await open('P01')
  await choose('P01','P04','红帽要给蓝帽')
  await decision('P04')
  await key('ArrowDown')
  await key('e')
  await at('P04')
  await key('Enter')
  await at('P09')
  await choose('P09','P09a','左右各拉半圈')
  await wait(() => document.querySelector('.rf-film').currentTime > .2)
  assert.ok(await get('.rf-film').evaluate((v) =>
    v.src === window.riverArt.reels.films.P09a.src && v.poster === window.riverArt.reels.films.P09a.poster))
  await get('.rf-film').evaluate((v) => { v.currentTime = 4.82 })
  await shot('together')
  await pause()
  await get('.rf-film').evaluate((v) => { v.currentTime = 11.68 })
  await wait(() => document.querySelector('.rf-stage').dataset.page === 'choice')
  assert.equal((await save()).facts.paw, true)
  assert.equal((await media()).any, 0)
  assert.ok((await media()).max <= 1)
  await click('[data-do=rewind]')
  await wait(() => document.querySelector('.rf-film').currentTime > .16)
  await get('.rf-film').evaluate((v) => { v.currentTime = 8.1 })
  await wait(() => window.currentMedia.currentTime > 8.16)
  await key('ArrowRight')
  assert.match(await get('.rf-text').textContent(), /饭团把爪|饭团往猫爪印/)
  console.log('PASS scene movies, record rewind, one-way exclusion, second seat, silent handoff and choice restore')
  await key('Escape')
  await click('[data-do=index]')
  await page.fill('.rf-books input', 'B21')
  await shot('narrow-index')
  await key('Escape')
  for(let i=0;i<3 && !(await get('[data-do=film]').textContent()).includes('逐句');i++)
    await click('[data-do=film]')
  assert.match(await get('[data-do=film]').textContent(), /逐句/)
  await open('A01')
  await key('ArrowRight')
  await wait(() => window.currentMedia?.localName === 'audio' && !window.currentMedia.paused)
  await shot('narrow-speech')
  assert.ok(await get('.rf-bg.rf-still').isVisible())
  assert.ok(await get('.rf-cast').isHidden())
  await key('Escape')
  await wait(() => window.audible.size === 0)
  console.log('PASS narrow stage, correct seat, per-line playback and closed media')

  await open('B23')
  await choose('B23', 'B23a')
  await choose('B23a', 'B23b', '并排坐')
  await decision('B23b')
  assert.equal(await get('[data-pick]').filter({ hasText: '亲手写' }).count(), 0)
  await key('Enter')
  await at('B23b')
  await key('e')
  await decision('B23c')
  await key('e')
  await at('B23c')
  await choose('B23c', 'B25', '下一次再拆')
  assert.equal((await save()).facts.sleeve, 'chairs')
  await page.reload()
  await open('B23')
  await choose('B23', 'B24', '今晚就我')
  await choose('B24', 'B24h', '蓝帽来取')
  await decision('B24h')
  await key('e')
  await at('B24h')
  await key('Enter')
  await at('B23d')
  assert.match(await get('.rf-text').textContent(), /纸上只有两把椅子/)
  await shot('sleeve')
  await choose('B23d', 'B25')
  await decision('B25')
  assert.equal((await save()).facts.sleeve, 'none')
  assert.equal(await get('[data-pick]').filter({ hasText: '筷套' }).count(), 0)
  console.log('PASS sleeve persists for the right player across reload, opens once, no invented gesture')

  // The saved game keeps its own letter list, time and unlocks.
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.addInitScript(() => {
    localStorage.setItem('river.seen', 'true')
    localStorage.setItem('river.cinema.v1', JSON.stringify({ seen: ['A01', 'A13', 'B01'] }))
    localStorage.setItem(
      'river.attic.v1',
      JSON.stringify([
        { id: 0, effects: ['photo'], no: 1, method: 'post', stars: 3, late: false, printKind: 'cat' },
      ]),
    )
  })
  await page.goto(main + '?manual&town')
  await wait(() => window.render_game_to_text)
  const old = await state()
  const mail = () =>
    page.evaluate(() => ['river.attic.v1', 'river.cinema.v1'].map((k) => localStorage.getItem(k)))
  const oldMail = await mail()
  assert.equal(old.overlay, null)
  await key('b')
  assert.equal((await state()).overlay, 'reels')
  await shot('in-game')
  await click('[data-start=B01]')
  const source = get('[data-source="cat"]')
  if (await source.count()) {
    assert.match(await source.textContent(), /饭团/)
    await shot('two-prints')
    await click('[data-source=cut]')
    await click('[data-source=cat]')
  }
  if (await get('[data-do=begin]').count()) await click('[data-do=begin]')
  assert.equal((await save()).facts.old, 'cat')
  await page.evaluate(() => window.advanceTime(30000))
  const during = await state()
  assert.equal(during.remaining, old.remaining)
  assert.equal(during.theatre.id, 'B01')
  await key('b')
  assert.equal((await state()).overlay, null)
  assert.deepEqual(await mail(), oldMail)
  await key('t')
  await click('.open-theatre')
  await click('[data-do=exit]')
  assert.equal((await state()).overlay, 'archive')
  await key('t')
  assert.equal((await state()).overlay, null)
  console.log('PASS B shortcut, archive return, actual letter imported, preserved town, time and unlocks')

  await page.goto(main + '?town')
  await wait(() => window.render_game_to_text)
  await key('t')
  await click('[data-watch="A13"]')
  await wait(() => document.querySelector('.cut-animation video')?.currentTime > .15)
  assert.ok(await get('.cut-animation video').evaluate((v) =>
    v.duration === 12 && v.src === window.riverArt.reels.films.A13.src && v.poster === window.riverArt.reels.films.A13.poster))
  await get('.cut-animation video').evaluate(v => {v.currentTime=3.1})
  await wait(()=>window.currentMedia.currentTime>3.2)
  await shot('platform')
  await click('.cut-read')
  assert.match(await get('.cut-lines p').textContent(), /指了指他的口袋/)
  await key('Escape')
  await wait(() => window.audible.size === 0)
  await click('[data-watch="A13"]')
  await wait(() => document.querySelector('.cut-animation video')?.currentTime > .15)
  await get('.cut-animation video').evaluate(v=>{v.currentTime=11.7})
  await wait(()=>document.querySelector('[data-watch="A01"]'))
  assert.deepEqual(await mail(), oldMail)
  console.log('PASS full station replay, story and town time maps, photo choice and archive')
  await click('[data-watch="A01"]')
  await wait(() => document.querySelector('.cut-animation video')?.currentTime > 0.48)
  assert.ok(await get('.cut-animation video').evaluate((v) =>
    Math.abs(v.duration - 15) < 0.06 && v.src === window.riverArt.reels.films.A01short.src && v.poster === window.riverArt.reels.stills[0]))
  await shot('main-film')
  await pause()
  await get('.cut-animation video').evaluate((v) => {
    v.currentTime = v.duration - 0.45
  })
  await wait(() => document.querySelector('.cut-lines p')?.textContent.includes('可我自己想要'))
  assert.match(await get('.cut-slip header small').textContent(), /愿望阁里的取相单/)
  await shot('main-last')
  const atticTrack = () => page.evaluate(() => {
    const text = document.querySelector('.cut-lines p').textContent
    const cue = window.riverArt.reels.lines.find((x) => x.text === text && x.speaker === '林夏')
    return cue?.source === 'kling-native'
      ? window.currentMedia.src === cue.src
      : window.audible.size === 0 && document.querySelector('.cut-lines b').textContent === '林夏的字'
  })
  assert.ok(await atticTrack())
  await get('.cut-next').click()
  await wait(() => document.querySelector('.cut-lines p')?.textContent.includes('就我们俩'))
  assert.ok(await atticTrack())
  await shot('main-letter')
  await key('Escape')
  await wait(() => window.audible.size === 0)
  assert.equal((await state()).overlay, 'archive')
  assert.deepEqual(await mail(), oldMail)
  assert.deepEqual(access, [])
  assert.deepEqual(errors, [])
  console.log('PASS real-time replay into attic dialogue, no network access, no page errors')
} catch (error) {
  await page.screenshot({ path: folder + '/failure.png' }).catch(() => {})
  console.error(
    'At',
    await page
      .evaluate(() => [
        document.querySelector('.rf-stage')?.dataset.at,
        document.querySelector('.rf-stage')?.dataset.page,
        document.querySelector('.rf-notice')?.textContent,
      ])
      .catch(() => null),
    errors,
  )
  throw error
} finally {
  await browser.close()
}
