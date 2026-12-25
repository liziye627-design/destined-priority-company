import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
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
const url = pathToFileURL(resolve('dist/index.html')).href
const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const step = (ms = 1) => p.evaluate((ms) => window.advanceTime(ms), ms)
const shot = async (name) => {
  await p.screenshot({ path: 'qa-captures/' + name + '.png' })
  console.log(name, (await state()).phase)
}

mkdirSync('qa-captures', { recursive: true })
const click = async (id) => {
  await p.locator('[data-key="' + id + '"]').click({ timeout: 3200 })
  await step(4100)
}
const choice = async (id) => p.locator('[data-option="' + id + '"]').click()
const wait = () => p.waitForTimeout(420)
try {
  await p.goto((process.env.TOWN_URL || url) + '?manual')
  await step(4900)
  await wait()
  await shot('21-intro')
  await p.locator('#cut').click()
  await step(300)
  await p.waitForTimeout(630)
  await shot('22-attic')
  await p.keyboard.press('j')
  await wait()
  await shot('23-journal')
  await p.keyboard.press('Escape')
  await step(100)
  await click('door')
  await p.waitForTimeout(640)
  assert.equal((await state()).zone, 'town')
  await shot('24-town')
  await click('npc0')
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
  if (process.env.TOWN_URL) {
    await p.locator('#askLocal').click()
    await p.locator('#question').fill('你最想和林夏拍一张什么样的照片？')
    await p.locator('#sendLocal').click()
    await p.waitForFunction(() => document.getElementById('engine').textContent.includes('即兴'), null, {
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
  await click('post')
  assert.equal((await state()).players[0].held, 7)
  await p.keyboard.press('q')
  await step(1100)
  await p.keyboard.press('2')
  await click('npc1')
  await wait()
  await choice('give')
  await wait()
  await shot('27-gift')
  assert.deepEqual((await state()).done, [0])
  await p.keyboard.press('Escape')
  await step(100)
  await click('home')
  assert.equal((await state()).zone, 'room')
  await p.reload()
  await step()
  assert.ok((await state()).residents[1].trust >= 2)
  assert.equal((await state()).overlay, null)
  assert.deepEqual(errors, [])
  console.log('PASS: intro, diary, town, favor, pickup, pass, delivery, return and remembered across reload')
} catch (err) {
  console.error(errors, await state().catch(() => null))
  await p.screenshot({ path: 'qa-captures/street-fail.png' })
  throw err
} finally {
  await b.close()
}
