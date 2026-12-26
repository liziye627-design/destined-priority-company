import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { wishes } from '../src/story.js'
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
// The three optional films are local assets. Fresh Git checkouts render
// the same scenes and subtitles with the in-game paper theatre.
const films = ['mirror', 'flower', 'moon'].map((name) => existsSync('media/' + name + '.mp4'))
const checkPaperFrame = async () => {
  assert.equal(await p.locator('#kling').isHidden(), true)
  assert.equal(await p.locator('#paper').isVisible(), true)
  const visibleColors = await p.locator('#paper').evaluate((paper) => {
    const sample = document.createElement('canvas')
    sample.width = 32
    sample.height = 18
    const ctx = sample.getContext('2d')
    ctx.drawImage(paper, 0, 0, sample.width, sample.height)
    const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data
    const colors = new Set()
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] > 128) colors.add((pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2])
    }
    return colors.size
  })
  assert.ok(visibleColors > 12, 'paper theatre should render a non-empty scene')
}
const shot = async (name) => {
  const { phase, wish, elapsed } = await state()
  if (phase === 'film' && wish !== 3) {
    const line = wishes[wish].scenes.filter(([at]) => at <= elapsed).at(-1)[1]
    assert.equal(await p.locator('#caption').textContent(), line, 'subtitle matches the scene clock')
    assert.equal(await p.evaluate((id) => !!window.paperFilm[id], wish), films[wish], 'pack matches local media')
  }
  if (phase === 'film' && films[wish]) {
    await p.waitForFunction(
      () => !document.getElementById('kling').hidden && !document.getElementById('kling').seeking,
      null,
      { timeout: 20000 },
    )
    const vt = await p.locator('#kling').evaluate((v) => v.currentTime)
    assert.ok(Math.abs(vt - elapsed) < 0.15, 'film and captions in sync')
    await p.waitForTimeout(80)
  } else if (phase === 'film' && wish !== 3) {
    await checkPaperFrame()
  }
  await p.screenshot({ path: captures + name + '.png' })
  console.log(name, phase, phase === 'film' ? (films[wish] ? 'video' : wish === 3 ? 'album' : 'paper') : '')
}
const key = (k) => p.keyboard.press(k)
const down = (k) => p.keyboard.down(k),
  up = (k) => p.keyboard.up(k)
async function seal() {
  if (!(await state()).order.paper) {
    await click('paper')
    await click('desk')
  }
  await click('wax')
  await step(1700)
  if ((await state()).wish === 0) {
    await p.waitForTimeout(520)
    await shot('29-hot')
  }
  await click('wax')
  await click('desk')
  await click('desk')
  assert.ok((await state()).order.sealed)
}
const click = async (id) => {
  await p.locator('[data-key="' + id + '"]').click()
  await step(4800)
}
const press = async (k, d) => {
  await down(k)
  await step(d)
  await up(k)
  await step()
}
mkdirSync(captures, { recursive: true })
try {
  await p.goto(url + '?manual')
  await p.locator('#cut').click()
  await p.waitForTimeout(510)
  await step()
  assert.equal((await state()).phase, 'pick')
  await shot('01-room')
  await key('c')
  await step(1200)
  await p.waitForTimeout(350)
  await shot('02-cast')
  await p.locator('[data-do="smile"]').click()
  await step(900)
  await shot('38-smile')
  await p.locator('[data-do="idle"]').click()
  await key('ArrowLeft')
  await step(1000)
  await p.locator('[data-do="hold"]').click()
  await step(100)
  await shot('03-carry')
  await key('Escape')
  await step()
  await down('w')
  await down('ArrowLeft')
  await step(320)
  await up('ArrowLeft')
  await down('ArrowUp')
  await step(420)
  await up('ArrowUp')
  await step(680)
  await up('w')
  await press('a', 1400)
  assert.equal((await state()).players[0].near, 'tag0')
  await key('e')
  await step(100)
  await shot('04-take')
  assert.equal((await state()).players[0].held, 0)
  await key('q')
  await step(340)
  await shot('05-pass')
  await step(520)
  assert.equal((await state()).players[1].held, 0)
  await key('Enter')
  await step(50)
  assert.equal((await state()).phase, 'tune')
  await press('d', 1360)
  await press('s', 1020)
  await press('d', 360)
  assert.equal((await state()).players[0].near, 'needle')
  await press('e', 100)
  assert.equal((await state()).mistakes, 1)
  await down('e')
  await down('Enter')
  await step(900)
  await shot('06-tuning')
  await up('e')
  await step(1420)
  await up('Enter')
  assert.equal((await state()).phase, 'film')
  await p.waitForTimeout(500)
  await step(2300)
  await shot('07-shadow')
  await step(5400)
  await shot('08-seasons')
  await step(8400)
  await shot('09-sketch')
  await step(4200)
  await p.waitForTimeout(290)
  await shot('10-note')
  assert.equal((await state()).overlay, 'note')
  await key('Space')
  await step()
  assert.equal((await state()).phase, 'arrange')
  assert.equal((await state()).overlay, null)
  await shot('11-stations')
  // Reproduce the left-counter clipping report with real keyboard inputs.
  const start = (await state()).players[0]
  await press('a', (1000 * (start.x + 3.3)) / 4.85)
  const aisle = (await state()).players[0]
  await press('s', (1000 * (2.6 - aisle.z)) / 4.85)
  await press('a', 1600)
  await step(320)
  const atUmbrella = (await state()).players[0]
  assert.ok(atUmbrella.x >= -8.35 && atUmbrella.x < -7.5)
  assert.equal(atUmbrella.near, 'rain')
  await shot('37-corner')
  await down('e')
  await step(220)
  assert.equal((await state()).players[0].working?.key, 'rain')
  await shot('39-gauge')
  await up('e')
  await step(160)
  // In manual mode, stop the meter with a second deliberate click.
  const reach = async (id) => {
    await p.locator('[data-key="' + id + '"]').click()
    for (let i = 0; i < 24; i++) {
      await step(300)
      const ps = (await state()).players
      if (ps[0].working || !ps[0].walking) break
    }
  }
  await key('1')
  for (const [id, delay] of [
    ['rain', 798],
    ['wind', 859],
    ['lamp', 955],
  ]) {
    if (id === 'wind') {
      await click('paper')
      await click('desk')
    }
    await reach(id)
    const age = (await state()).players[0].working?.age
    assert.ok(typeof age === 'number', 'meter at ' + id)
    await step(delay - age * 1000 + 120)
    await p.mouse.click(730, 667)
    await step(286)
    assert.ok((await state()).effects.includes(id), id + ' successful')
    await shot('12-' + id)
    if (id === 'wind') {
      assert.ok((await state()).order.loose)
      await step(1050)
      await shot('35-loose')
      await key('2')
      await click('pet')
      assert.equal((await state()).players[1].held, 4)
      await click('desk')
      await key('1')
      assert.ok((await state()).order.rescued)
    }
  }
  await click('photo')
  assert.ok((await state()).photoTimer > 0)
  await click('pet')
  assert.ok((await state()).effects.includes('photo'))
  await seal()
  await click('door')
  await p.waitForTimeout(610)
  await step(3300)
  await p.locator('#townBubbles').evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
  )
  await shot('36-river')
  const quay = await state()
  await key('v')
  await step(3200)
  await p.locator('.scenery span').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
  await shot('36c-rain-evening')
  assert.equal((await state()).remaining, quay.remaining)
  await key('v')
  await step()
  await click('noodles')
  await p.locator('#curtain').waitFor({ state: 'hidden' })
  const supper = await state()
  assert.equal(supper.shop, 'noodles')
  assert.ok(supper.remaining > 0 && supper.remaining < quay.remaining)
  assert.deepEqual(supper.effects, quay.effects)
  assert.deepEqual(supper.players.map((q) => q.held), quay.players.map((q) => q.held))
  await shot('36b-window-rain')
  await key('v')
  await step(34000)
  assert.equal((await state()).remaining, supper.remaining)
  await key('Escape')
  await step()
  await click('leave')
  assert.equal((await state()).setting, 'quay')
  await click('home')
  await p.waitForTimeout(540)
  await click('crank')
  await p.waitForTimeout(300)
  assert.equal((await state()).phase, 'letter')
  await shot('13-delivery')
  await key('Space')
  await step(500)
  assert.equal((await state()).phase, 'pick')
  await p.reload()
  await step(500)
  await key('l')
  await p.waitForTimeout(300)
  await shot('14-album')
  assert.deepEqual((await state()).letters, [[0, ['rain', 'wind', 'lamp', 'photo']]])
  await key('Escape')
  await p.setViewportSize({ width: 852, height: 393 })
  await p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))),
  )
  await step(300)
  await p.waitForTimeout(280)
  assert.ok(
    await p.locator('#room').evaluate((canvas) => {
      const tmp = document.createElement('canvas')
      tmp.width = 12
      tmp.height = 8
      const ctx = tmp.getContext('2d')
      ctx.drawImage(canvas, 0, 0, 12, 8)
      const data = ctx.getImageData(0, 0, 12, 8).data
      return data.filter((channel, i) => i % 4 === 0 && channel > 100).length > 18
    }),
    'narrow viewport must show the 3D workshop',
  )
  await shot('15-narrow')
  await p.setViewportSize({ width: 1366, height: 768 })
  await key('1')
  for (const id of [1, 2, 3]) {
    await click('tag' + id)
    assert.equal((await state()).players[0].held, id)
    await click('needle')
    await click('crank')
    await reach('needle')
    const afterWalk = await state()
    assert.equal(afterWalk.players[0].working.key, 'needle')
    await step(955 - 1000 * afterWalk.players[0].working.age)
    await p.mouse.click(660, 644)
    await step(2042)
    assert.equal((await state()).phase, 'film')
    if (id === 3) {
      await p.waitForTimeout(550)
      await step(111)
      await shot('18-memory')
      await step(12200)
    } else {
      await step(id === 1 ? 5200 : 2300)
      await p.waitForTimeout(480)
      await shot(id === 1 ? '30-camellia' : '31-moon')
      await key('Space')
      await step()
      await key('Space')
      await step()
      await reach('lamp')
      const q = (await state()).players[0].working
      await step(1150 - 1000 * q.age)
      await p.mouse.click(666, 639)
      await step(170)
      await seal()
      if (id === 1) {
        await click('door')
        await p.waitForTimeout(560)
        assert.equal((await state()).zone, 'town')
        for (let tries = 0; tries < 4; tries++) {
          const cur = await state()
          const zhuRoom = cur.residents[3].room
          if ((cur.shop || null) === (zhuRoom || null)) break
          if (cur.shop) {
            await click('leave')
            await p.waitForTimeout(680)
          }
          const cur2 = await state()
          if (cur2.residents[3].room) {
            await click(cur2.residents[3].room)
            await p.waitForTimeout(680)
          }
        }
        await click('npc3')
        await p.waitForTimeout(360)
        await shot('32-hand')
        await p.locator('[data-option="deliver"]').click()
        await step()
        await p.waitForTimeout(400)
        await shot('33-signed')
        assert.match(await p.locator('.letter').innerText(), /妈妈捧着/)
      } else {
        await step(110000)
        assert.equal((await state()).remaining, 0)
        await click('crank')
        await p.waitForTimeout(340)
        await shot('34-late')
        assert.match(await p.locator('.letter').innerText(), /晨光/)
      }
    }
    assert.equal((await state()).phase, 'letter')
    if (id === 3) {
      await p.waitForTimeout(315)
      await shot('19-self')
    }
    await key('Space')
    await step(100)
    if (id === 2) {
      assert.ok((await state()).bonus)
      await p.reload()
      await step()
      assert.ok((await state()).bonus)
      await shot('17-unlock')
    }
  }
  await key('Escape')
  await p.waitForTimeout(310)
  await shot('20-help')
  await key('Escape')
  await p.goto(url)
  await key('m')
  await p.waitForTimeout(1200)
  const before = await state()
  await p.locator('[data-key="tag1"]').click()
  await p.waitForFunction(() => JSON.parse(window.render_game_to_text()).players[0].held === 1, null, {
    timeout: 18000,
  })
  await p.waitForTimeout(500)
  const after = await state()
  console.log('Realtime click reached white camellia. Frames:', after.frame - before.frame)
  assert.deepEqual(errors, [])
  console.log(
    'PASS: keyboard duo, throw, retry, simultaneous tuning, play, four effects, delivery, saved reply, solo clicks, bonus memory, real-time walking',
  )
} catch (err) {
  console.error('Console errors', errors)
  console.error(await state().catch(() => null))
  await p.screenshot({ path: captures + 'failure.png' }).catch(() => {})
  throw err
} finally {
  await b.close()
}
