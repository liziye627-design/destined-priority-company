import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { playLanes } from './lanes-test.mjs'
import { scenes } from '../src/intro-script.js'
const chrome =
  process.env.CHROME_PATH ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
    process.env.PROGRAMFILES + '\\Google\\Chrome\\Application\\chrome.exe',
  ].find((f) => existsSync(f))
const b = await chromium.launch({
  executablePath: chrome,
  args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
})
const p = await b.newPage({ viewport: { width: 1440, height: 810 } })
const errors = []
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
  if (m.type() === 'warning') console.warn(m.text().slice(0, 150))
})
p.on('pageerror', (m) => errors.push(m.message))
p.setDefaultTimeout(12000)
const painted = process.argv.includes('--painted')
const quay = process.argv.includes('--quay')
const captures = painted ? 'qa-captures/painted/' : quay ? 'qa-captures/model/quest/' : 'qa-captures/'
const url = pathToFileURL(resolve(painted ? 'dist/千禧江岸/index.html' : quay ? 'dist/江岸建模/index.html' : 'dist/index.html')).href
const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const step = (ms = 1) => p.evaluate((ms) => window.advanceTime(ms), ms)
const shot = async (name) => {
  await p.screenshot({ path: captures + name + '.png' })
  console.log(name, (await state()).phase)
}

mkdirSync(captures, { recursive: true })
const click = async (id) => {
  await p.locator('[data-key="' + id + '"]').click({ timeout: 3200 })
  await step(5200)
}
const reachNpc = async (id) => {
  for (let tries = 0; tries < 4; tries++) {
    const s = await state()
    const targetRoom = s.residents[id].room
    if ((s.shop || null) === (targetRoom || null)) break
    if (s.shop) {
      await click('leave')
      await p.waitForTimeout(680)
    }
    const s2 = await state()
    if (s2.residents[id].room) {
      await click(s2.residents[id].room)
      await p.waitForTimeout(680)
    }
  }
  await click('npc' + id)
}
const choice = async (id) => p.locator('[data-option="' + id + '"]').click()
const wait = () => p.waitForTimeout(420)
try {
  await p.goto((process.env.TOWN_URL || url) + '?manual')
  let introClock = 0
  for (const [id, name] of [['title', '21-intro'], ['tickets', '21b-intro-mid'], ['hired', '21c-intro-op']]) {
    const index = scenes.findIndex(s => s.id === id)
    const time = Math.round(scenes.slice(0, index + 1).reduce((t, s) => t + s.seconds, 0) * 1000) - 900
    await step(time - introClock)
    introClock = time
    await p.waitForTimeout(1100)
    assert.equal(await p.locator('#intro').getAttribute('data-shot'), id)
    await shot(name)
  }
  assert.equal(await p.locator('#intro').getAttribute('data-act'), '2')
  await p.locator('#introNext').click()
  await step(300)
  await p.waitForTimeout(630)
  assert.equal((await state()).phase, 'pick')
  await shot('22-attic')
  if (!painted) {
    await p.keyboard.press(']')
    await p.keyboard.press(']')
    await step(520)
    await shot('22b-attic-orbit')
    await p.keyboard.press('0')
    await step(520)
  }
  await p.keyboard.press('j')
  await wait()
  await shot('23-journal')
  await p.keyboard.press('Escape')
  await step(100)
  await click('door')
  await p.waitForTimeout(640)
  assert.equal((await state()).zone, 'town')
  await shot('24-town')
  if (!painted) {
    await p.keyboard.press('[')
    await p.keyboard.press('[')
    await step(520)
    await shot('24d-town-orbit')
    await p.keyboard.press('0')
    await step(520)
  }
  // Enter 3D Photo Studio right away while Chen Yu works in the darkroom!
  assert.equal((await state()).residents[0].room, 'post')
  assert.equal((await state()).residents[5].room, 'noodles')
  await click('post')
  await p.waitForTimeout(680)
  assert.equal((await state()).shop, 'post')
  await shot('24c-post-indoor')
  await reachNpc(0)
  await wait()
  assert.equal((await state()).overlay, 'talk')
  if (process.env.TOWN_URL)
    await p.waitForFunction(() => !document.getElementById('engine').textContent.includes('正在'), null, {
      timeout: 13000,
    })
  console.log(
    'Resident dialogue',
    await p.locator('#engine').innerText(),
    await p.locator('#echo').innerText(),
  )
  await shot('25-talk')
  await choice('ask')
  await wait()
  await shot('25b-mood')
  await p.locator('[data-duo="1"]').click()
  await wait()
  await shot('25c-duo')
  await p.locator('[data-duo-next]').click()
  await wait()
  await p.locator('[data-duo-next]').click()
  await wait()
  await shot('25d-interject')
  await p.locator('[data-interject="0"]').click()
  await wait()
  await shot('25e-duo-payoff')
  await p.locator('[data-duo-next]').click()
  await wait()
  await p.locator('[data-duo-solo]').click()
  await wait()
  if (process.env.TOWN_URL) {
    await p.locator('#askLocal').click()
    await p.locator('#question').fill('你最想和林夏拍一张什么样的照片？')
    await p.locator('#sendLocal').click()
    await p.waitForFunction(() => document.getElementById('engine').textContent.includes('即兴') || document.getElementById('engine').textContent.includes('实时'), null, {
      timeout: 13000,
    })
    const response = await p.locator('#echo').innerText()
    assert.ok(response.trim().length)
    console.log('Direct AI answer', response)
    await shot('28-ask')
    await p.locator('#askLocal').click()
  }
  await choice('accept')
  await wait()
  await shot('26-favor')
  await p.keyboard.press('Escape')
  await step(100)
  // Pick up the blank film at the photo studio counter!
  if ((await state()).shop !== 'post') {
    if ((await state()).shop) {
      await click('leave')
      await p.waitForTimeout(680)
    }
    await click('post')
    await p.waitForTimeout(680)
  }
  await click('print')
  assert.equal((await state()).players[0].held, 7)
  await click('leave')
  await p.waitForTimeout(680)
  assert.equal((await state()).shop, null)
  await p.keyboard.press('q')
  await step(1100)
  await p.keyboard.press('2')
  // Follow Lin Xia to whichever room she currently inhabits and deliver the film!
  await reachNpc(1)
  await wait()
  await choice('give')
  await wait()
  await shot('27-gift')
  assert.deepEqual((await state()).done, [0])
  await p.keyboard.press('Escape')
  await step(100)
  if ((await state()).shop) {
    await click('leave')
    await p.waitForTimeout(680)
  }
  // Visit 3D Noodle Shop, Florist & Tailor interiors to verify all 3D shops & residents!
  await click('noodles')
  await p.waitForTimeout(680)
  await click('broth')
  await p.waitForTimeout(420)
  await shot('24b-noodles-indoor')
  await click('leave')
  await p.waitForTimeout(680)
  await click('florist')
  await p.waitForTimeout(680)
  await shot('27b-florist-indoor')
  await click('leave')
  await p.waitForTimeout(680)
  await click('tailor')
  await p.waitForTimeout(680)
  await shot('27c-tailor-indoor')
  await click('leave')
  await p.waitForTimeout(680)
  await click('home')
  assert.equal((await state()).zone, 'room')
  await p.reload()
  await step()
  assert.ok((await state()).residents[1].trust >= 2)
  assert.equal((await state()).overlay, null)
  assert.deepEqual(errors, [])
  console.log('PASS: intro, diary, town, favor, pickup, pass, delivery, return and remembered across reload')
  if (!process.env.TOWN_URL) {
    // This route tests first visits. A file:// page can see clues earned in
    // the conversation above, turning the tripod into a repeat-visit event.
    const firstVisit = await b.newPage({ viewport: p.viewportSize() })
    firstVisit.on('pageerror', (e) => errors.push(e.message))
    firstVisit.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    firstVisit.setDefaultTimeout(12000)
    await playLanes(firstVisit)
    await firstVisit.close()
    assert.deepEqual(errors, [])
  }
} catch (err) {
  console.error(errors, await state().catch(() => null))
  await p.screenshot({ path: captures + 'street-fail.png' })
  throw err
} finally {
  await b.close()
}
