import { openBrowser } from './quay/browser.mjs'
import { mkdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const pack = !!process.argv[2],
  name = pack ? 'package' : 'release'
mkdirSync('qa-captures/river-film', { recursive: true })
const browser = await openBrowser()
const html = pathToFileURL(resolve(process.argv[2] || 'dist/有空再拍·实机影片/index.html')).href
const errors = []
try {
  const p = await browser.newPage({ offline: true, viewport: { width: 1472, height: 1000 } })
  p.on('requestfailed', (r) => {
    if (!r.failure()?.errorText.includes('ERR_ABORTED')) errors.push(r.failure())
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (/^http/.test(r.url())) errors.push(r.url())
  })
  await p.goto(html)
  const film = p.locator('#mainfilm')
  const shot = async (n) =>
    p.screenshot({
      path: resolve('qa-captures/river-film/player-' + name + '-' + n + '.jpg'),
      type: 'jpeg',
      quality: 88,
      fullPage: true,
    })
  await p.waitForFunction(() => document.querySelector('#mainfilm').readyState >= 1)
  await p.evaluate(() => document.fonts.ready)
  await shot('desk')
  assert.equal(await film.evaluate((v) => v.duration), 179)
  assert.equal(await p.locator('.chapter').count(), 17)
  assert.match(await p.locator('.chapter').nth(4).innerText(), /强力风扇吹走蓝伞/)
  await p.locator('.chapter').nth(4).click()
  await p.waitForFunction(() => {
    const v = document.querySelector('#mainfilm')
    return v.currentTime >= 44.83 && v.currentTime < 45.9 && !v.paused && !v.seeking
  })
  await p.locator('.chapter').nth(5).click()
  await p.waitForFunction(() => {
    const v = document.querySelector('#mainfilm')
    return v.currentTime > 55.53 && !v.paused && !v.seeking
  })
  await p.locator('.chapter').nth(12).click()
  await p.waitForFunction(() => {
    const v = document.querySelector('#mainfilm')
    return v.currentTime > 144.12 && !v.paused && !v.seeking
  })
  await film.evaluate((v) => v.pause())
  await shot('case')
  const durations = pack ? [179, 36] : [179, 36, 144, 35]
  for (let i = 0; i < durations.length; i++) {
    await p.locator('#tabs button').nth(i).click()
    await p.waitForFunction((len) => {
      const v = document.querySelector('#mainfilm')
      return v.duration === len && v.currentTime > 0 && v.readyState > 1
    }, durations[i])
    await film.evaluate((v) => v.pause())
  }
  await p.setViewportSize({ width: 390, height: 800 })
  await p.locator('#tabs button').first().click()
  await film.evaluate((v) => v.pause())
  const recording = JSON.parse(readFileSync('river-film/public/agent/live.json', 'utf8'))
  await p.locator('details summary').click()
  assert.equal(await p.locator('#notes img').count(), 3)
  await p.evaluate(async () =>
    Promise.all(Array.from(document.querySelectorAll('#notes img'), (im) => im.decode())),
  )
  assert.ok(
    await p
      .locator('#notes img')
      .evaluateAll((imgs) => imgs.every((im) => im.naturalWidth > 1800 && im.closest('a').href === im.src)),
  )
  for (const [name, speech] of Object.entries({
    question: recording.question,
    solo: recording.solo,
    topic: recording.topic,
    chen: recording.chen,
    lin: recording.lin,
    slip: recording.postscript.input.playerNote,
    ps: recording.postscript.result.line,
  })) {
    assert.equal(await p.locator('#' + name).innerText(), speech)
    assert.equal(await p.locator('#' + name).isVisible(), true)
  }
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const waitLine = (term) =>
    p.waitForFunction((t) => document.querySelector('#excerpt').textContent.includes(t), term, { timeout: 16000 })
  const checkTake = async (retry, fast) => {
    const btn = retry ? 'retry' : 'clean'
    await p.waitForFunction((retry) => {
      const v = document.querySelector('#branch')
      return (
        v.currentTime > 0 &&
        !v.paused &&
        !v.seeking &&
        Math.abs(v.duration - (retry ? 379 : 320) / 30) < 0.002 &&
        v.videoWidth === 1280
      )
    }, retry)
    assert.equal(await p.locator('#' + btn).getAttribute('aria-pressed'), 'true')
    assert.ok(await film.evaluate((v) => v.paused))
    if (fast) await p.locator('#branch').evaluate((v) => (v.currentTime = 3.15))
    await waitLine('56%')
    if (retry) await waitLine('29%')
    await waitLine('73%')
    assert.ok((await p.locator('#branch').evaluate((v) => v.currentTime)) >= (retry ? 230 : 171) / 30)
    await waitLine('三寸')
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await p.keyboard.press('1')
  await checkTake(false, false)
  await shot('mobile')
  await p.keyboard.press('2')
  await checkTake(true, false)
  await p.setViewportSize({ width: 1280, height: 850 })
  await p.locator('#clean').click()
  await checkTake(false, true)
  await p.locator('#retry').click()
  await checkTake(true, true)
  await shot('agent')
  assert.doesNotMatch(await p.locator('body').innerText(), /借走|借伞|收伞|选伞|按 X|两封回信/)
  const [tab] = await Promise.all([p.waitForEvent('popup'), p.locator('.playmain').click()])
  await tab.waitForFunction(
    () =>
      typeof window.render_game_to_text === 'function' &&
      JSON.parse(window.render_game_to_text()).shifts.mode === 'intro',
    null,
    { timeout: 55000 },
  )
  assert.equal(await tab.evaluate(() => JSON.parse(window.render_game_to_text()).shifts.total), 0)
  await tab.close()
  const [town] = await Promise.all([p.waitForEvent('popup'), p.locator('.links a').first().click()])
  await town.waitForFunction(
    () =>
      typeof window.render_game_to_text === 'function' && JSON.parse(window.render_game_to_text()).zone === 'town',
    null,
    { timeout: 35000 },
  )
  await town.close()
  assert.equal(await p.locator('#tabs button').count(), durations.length)
  assert.deepEqual(errors, [])
  console.log(
    'PASS',
    name,
    'offline player, chapters, all movies, two fan timings via keys and clicks, exact transcript, 390px layout, both actual game links',
  )
} finally {
  await browser.close()
}
