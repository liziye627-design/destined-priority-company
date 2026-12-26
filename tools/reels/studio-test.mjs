import { openBrowser } from '../quay/browser.mjs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await openBrowser()
const folder = 'qa-captures/reels/'
mkdirSync(folder, { recursive: true })
const page = await browser.newPage({ viewport: { width: 1420, height: 850 } })
const errors = [],
  req = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('request', (r) => {
  if (r.url().startsWith('http')) req.push(r.url().slice(0, 90))
})
page.setDefaultTimeout(7000)
await page.context().setOffline(true)
const $ = (sel) => page.locator(sel)
const click = (s) => $(s).click()
const take = async (name) => {
  await page.waitForTimeout(130)
  await page.screenshot({ path: folder + name + '.png' })
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}
const shot = async (id) => {
  await click('nav [data-id="' + id + '"]')
  await page.waitForFunction(() => document.querySelector('#media>*').readyState >= 1)
}
try {
  const path = pathToFileURL(resolve('dist/剧场制片/分镜与配音试排.html')).href
  await page.goto(path)
  const ids = await $('nav button').evaluateAll((buttons) => buttons.map((b) => b.dataset.id))
  assert.equal(ids.length, 28)
  await page.waitForFunction(() => document.querySelector('video').readyState === 4)
  assert.ok(await $('video').evaluate((m) =>
    m.currentSrc === window.rehearsal.sheets[0].short.src && Math.abs(m.duration - 15) < .06 &&
    m.poster === window.rehearsal.bg['reels/frames/A01-1']))
  await take('studio-first')
  await click('#play')
  await page.waitForFunction(() => document.querySelector('video').currentTime > 0.5)
  await click('#play')
  assert.match(await $('#sub').textContent(), /往左一点/)
  await take('studio-movie')
  await click('[data-tab=lines]')
  const time = () => $('video').evaluate((m) => m.currentTime)
  const paused = await time()
  assert.equal(await $('[data-track]').count(), 0)
  assert.ok(await page.evaluate(()=>window.rehearsal.sheets.every(p=>!p.dub && !p.short?.dub)))
  await page.keyboard.press('v')
  await page.waitForFunction(() => document.querySelector('video').readyState === 4)
  assert.ok(Math.abs((await time()) - paused) < 0.06)
  assert.ok(await $('video').evaluate((m) => m.paused && m.currentSrc === window.rehearsal.sheets[0].short.src))
  await click('#cues [data-row="4"]')
  await page.waitForFunction(() => document.querySelector('#sub').textContent.includes('别贴'))
  const at = await time()
  await page.keyboard.press('v')
  await page.waitForFunction((t) => document.querySelector('video').currentTime > t + 0.08, at)
  assert.ok((await time()) < at + 0.8)
  assert.ok(await $('video').evaluate((m) => !m.paused && m.currentSrc === window.rehearsal.sheets[0].short.src))
  await click('#play')
  assert.equal(await $('video').count(), 1)
  await take('studio-compare')
  console.log('PASS 15s Kling default, no extra voice track, V cannot change the audio')
  const loaded = (seconds) => page.waitForFunction((s) => {
    const v = document.querySelector('video')
    return v.readyState >= 3 && !v.seeking && Math.abs(v.duration-s) < 0.06
  }, seconds)
  await click('[data-length="20"]')
  await loaded(20)
  assert.ok(await $('video').evaluate(m => m.currentSrc === window.rehearsal.sheets[0].src))
  await $('video').evaluate((m) => { m.currentTime = 10.48 })
  await loaded(20)
  await click('[data-length="15"]')
  await loaded(15)
  assert.ok(Math.abs((await time()) - (7.99 + .26*.89/.92)) < .04)
  assert.ok(await $('video').evaluate((m) => m.paused && m.currentSrc === window.rehearsal.sheets[0].short.src))
  assert.match(await $('#sub').textContent(), /林夏.*别贴/)
  assert.equal(await $('#seek').getAttribute('max'), '15')
  assert.ok(await $('#cues [data-row="4"]').evaluate((b) => b.dataset.at === '7.99'))
  await take('studio-short')
  await page.keyboard.press('v')
  await loaded(15)
  assert.ok(await $('video').evaluate((m) => m.paused && m.currentSrc === window.rehearsal.sheets[0].short.src))
  await click('[data-length="20"]')
  await loaded(20)
  assert.ok(Math.abs((await time()) - 10.48) < .05)
  assert.ok(await $('video').evaluate(m => m.currentSrc === window.rehearsal.sheets[0].src))
  await click('#sound')
  await click('#cues [data-row="0"]')
  await page.waitForFunction(() => document.querySelector('video').currentTime > .45)
  await click('[data-length="15"]')
  await loaded(15)
  assert.ok(await $('video').evaluate((m) => !m.paused && m.muted && m.currentTime > .15 && m.currentTime < 2.2))
  await click('#play')
  await click('#sound')
  await page.setViewportSize({ width: 392, height: 820 })
  await take('studio-mobile-opening')
  await click('[data-length="20"]')
  await loaded(20)
  await page.setViewportSize({ width: 1420, height: 850 })
  assert.equal(await $('video').count(), 1)
  console.log('PASS both Kling cuts, same phrase round-trip, muted live switching and narrow screen')
  let lines = 0
  for (const id of ids) {
    await shot(id)
    const data = await page.evaluate(() => {
      const m = document.querySelector('#media>*')
      const s = window.rehearsal.sheets.find((p) => p.id === document.querySelector('#tag').textContent)
      return [
        s.id,
        s.second,
        m.duration,
        m.paused,
        s.lines.length,
        document.querySelectorAll('#cues button').length,
      ]
    })
    assert.equal(data[0], id)
    assert.ok(Math.abs(data[1] - data[2]) < 0.08, id)
    assert.equal(data[3], true)
    assert.equal(data[4], data[5])
    lines += data[4]
    if (!data[4]) assert.match(await $('#cues').textContent(), /没有对白/)
  }
  assert.equal(lines, 108)
  console.log('PASS 28 local media with matching durations, 108 dialogue slots, no autoplay while switching')
  await shot('B21-a')
  assert.ok(await $('#tracks').isHidden())
  assert.match(await $('#branch').textContent(), /公用电话.*七分钟/)
  await shot('B21-b')
  assert.match(await $('#cues').textContent(), /待可灵配音/)
  await click('#cues [data-row="3"]')
  await page.waitForFunction(() => document.querySelector('#sub').textContent.includes('是我想给你打'))
  await page.waitForFunction(() => document.querySelector('audio').currentTime > 8.85)
  await click('#play')
  await take('studio-phone')
  assert.deepEqual(await $('#cast img').evaluateAll((x) => x.map((i) => i.alt)), ['陈屿'])
  await click('#sound')
  assert.ok(await $('audio').evaluate((m) => m.muted))
  await page.keyboard.press('ArrowLeft')
  assert.ok(await $('audio').evaluate((m) => m.currentTime >= 6.4 && m.currentTime < 8.5))
  await page.fill('#search', 'B22b')
  assert.equal(await $('nav button').count(), 1)
  await shot('B22b')
  assert.deepEqual(await $('#cast img').evaluateAll((x) => x.map((i) => i.alt)), ['陈屿'])
  await page.fill('#search', 'B22a')
  await shot('B22a')
  assert.deepEqual(await $('#cast img').evaluateAll((x) => x.map((i) => i.alt)), ['林夏'])
  await click('[data-tab=shots]')
  await page.setViewportSize({ width: 990, height: 630 })
  await take('studio-narrow')
  await page.setViewportSize({ width: 392, height: 820 })
  await take('studio-phone-size')
  await page.goto(path + '#A06')
  await page.reload()
  assert.equal(await $('#tag').textContent(), 'A06')
  assert.deepEqual(errors, [])
  assert.deepEqual(req, [])
  console.log(
    'PASS jump to line, no stray actor, B21 conditions, curtain alternatives, search, mute, keyboard, narrow viewport, offline',
  )
} finally {
  await browser.close()
}
