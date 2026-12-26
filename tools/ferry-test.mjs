import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { openBrowser } from './quay/browser.mjs'

const output = 'qa-captures/ferry'
const variants = [
  ['town', ''],
  ['quay', '江岸建模/'],
  ['painted', '千禧江岸/'],
  ['mail', ''],
  ['errand', ''],
  ['live', ''],
]
if (process.argv[2])
  assert.ok(
    variants.some(([name]) => name === process.argv[2]),
    'Unknown route ' + process.argv[2]
  )
mkdirSync(output, { recursive: true })
const browser = await openBrowser()
try {
  for (const [name, folder] of variants) {
    if (process.argv[2] && name !== process.argv[2]) continue
    await exercise(name, folder)
  }
} finally {
  await browser.close()
}

// Only the public manual clock, state reporter and real keyboard / pointer inputs.
async function exercise(name, folder) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 810 }, offline: true })
  const errors = []
  const url = pathToFileURL(resolve('dist/' + folder + 'index.html')).href
  const read = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
  const step = (ms = 1) => p.evaluate((ms) => window.advanceTime(ms), ms)
  const key = async (k, ms = 1) => {
    await p.keyboard.press(k)
    await step(ms)
  }
  const tap = async (selector, ms = 1) => {
    await p.locator(selector).click()
    await step(ms)
  }
  const walk = (station, ms = 3100) => tap('[data-key="' + station + '"]', ms)
  const clear = () => p.locator('#curtain').waitFor({ state: 'hidden' })
  const shot = async (title) => {
    await p.mouse.move(0, 0)
    await clear()
    await p.evaluate(() =>
      Promise.all(
        document
          .getElementById('flash')
          .getAnimations()
          .map((a) => a.finished.catch(() => {}))
      )
    )
    await p.evaluate(() =>
      Promise.all(
        document
          .querySelector('.street-print')
          ?.getAnimations({ subtree: true })
          .filter((a) => Number.isFinite(a.effect.getTiming().iterations))
          .map((a) => a.finished.catch(() => {})) || []
      )
    )
    await p.locator('#pops .pop').first().waitFor({ state: 'hidden' })
    await p.screenshot({ path: output + '/' + name + '-' + title + '.jpg', quality: 93 })
    console.log(name, title)
  }
  const narrow = async (value = true) => {
    await p.setViewportSize(value ? { width: 852, height: 393 } : { width: 1440, height: 810 })
    await step()
    const clipped = await p
      .locator(
        '.register-page, .quest-board, .qb-header, .qb-list, .qb-filters, .arcade-grid, #hud:not([hidden]) .on-deck:not([hidden]) .hint'
      )
      .evaluateAll((items) =>
        items
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return (
              r.top < 0 ||
              r.left < 0 ||
              r.right > innerWidth ||
              r.bottom > innerHeight ||
              el.scrollWidth > el.clientWidth + 2
            )
          })
          .map((el) => el.textContent.slice(0, 20))
      )
    assert.deepEqual(clipped, [])
  }
  const stateIs = async (key, value) => assert.deepEqual((await read())[key], value, name + ' ' + key)
  async function live() {
    // This route runs the ordinary animation clock and the actual file launcher.
    const until = async (test) => {
      const limit = Date.now() + 16000
      while (Date.now() < limit) {
        if (test(await read())) return
        await p.waitForTimeout(75)
      }
      assert.fail('normal-speed route did not reach ' + test.toString())
    }
    await p.goto(pathToFileURL(resolve('dist/轮渡直达.html')).href)
    await p.waitForFunction(() => typeof window.render_game_to_text === 'function')
    assert.match(p.url(), /index\.html\?ferry$/)
    await stateIs('zone', 'ferry')
    await clear()
    await p.keyboard.press('m')
    await p.locator('[data-key="purser"]').click()
    await until((s) => s.overlay === 'voyage')
    await p.keyboard.press('e')
    await until((s) => s.ferry.active === 'light')
    await p.keyboard.press('h')
    await until((s) => s.ferry.lit === 'port')
    await p.keyboard.press('k')
    const paused = (await read()).ferry.timer
    await p.waitForTimeout(650)
    assert.equal((await read()).ferry.timer, paused)
    await p.keyboard.press('Escape')
    await p.keyboard.press('2')
    await p.keyboard.press('h')
    await until((s) => s.ferry.ready)
    await p.keyboard.press('h')
    await until((s) => s.ferry.stamps.includes('light'))
    await p.keyboard.press('g')
    await until((s) => s.zone === 'town')
    assert.equal((await read()).quests.xp, 30)
    assert.deepEqual(errors, [])
    console.log('PASS unmodified real-time launcher, keyboard navigation, pause, stamp and disembarkation')
  }
  async function errand() {
    await key('k')
    await narrow()
    const currentMission = () => p.locator('.qb-current').getAttribute('data-mission')
    assert.equal(await currentMission(), 'm1')
    assert.equal(
      await p.locator('.qb-list').evaluate((list) => getComputedStyle(list).gridTemplateColumns.split(' ').length),
      1
    )
    await shot('board-small')
    await key('s')
    assert.equal(await currentMission(), 'm2')
    await key('q')
    assert.equal((await read()).quests.activeId, 'm2')
    assert.equal(await currentMission(), 'm2')
    await key('.')
    assert.equal((await read()).quests.activeId, 'm1')
    await key('ArrowUp')
    await key('w')
    assert.equal(await currentMission(), await p.locator('[data-mission]').last().getAttribute('data-mission'))
    assert.ok(await p.locator('.qb-list').evaluate((list) => list.scrollTop > 0))
    await key('ArrowDown')
    assert.equal(await currentMission(), 'm1')
    await key('a')
    const arcade = await p
      .locator('.arcade-grid [data-play]')
      .evaluateAll((buttons) => buttons.map((b) => b.dataset.play))
    assert.ok(arcade.includes('bouquetCraft') && arcade.includes('paperPlane'))
    assert.equal(new Set(arcade).size, arcade.length)
    assert.equal(await p.locator('[data-tab="arcade"] small').innerText(), '0/' + arcade.length)
    assert.equal(await p.locator('.qb-current [data-play]').getAttribute('data-play'), arcade[0])
    await key('ArrowDown')
    assert.equal(await p.locator('.qb-current [data-play]').getAttribute('data-play'), arcade[1])
    await shot('arcade-small')
    await key('ArrowRight')
    assert.equal(await currentMission(), 'm1')
    await p.setViewportSize({ width: 960, height: 860 })
    await step()
    const fitsStage = await p.locator('.quest-board').evaluate((el) => {
      const stage = el.closest('#stage').getBoundingClientRect()
      const board = el.getBoundingClientRect()
      return board.top >= stage.top && board.bottom <= stage.bottom && board.width <= stage.width
    })
    assert.ok(fitsStage)
    await narrow(false)
    await tap('[data-filter="side"]')
    await shot('board')
    await key('w')
    assert.equal(await currentMission(), 's_pier')
    await key('e', 5100)
    await stateIs('zone', 'town')
    assert.equal((await read()).quests.activeId, 's_pier')
    assert.equal((await read()).street.bell, false)
    await key('h', 7800)
    assert.equal((await read()).street.bell, true)
    await key('k')
    assert.match(await p.locator('[data-go="s_pier"]').innerText(), /纸飞机/)
    await tap('[data-register]')
    await tap('[data-section="1"]')
    await tap('[data-duty="favor/5"]')
    await tap('[data-proceed]', 6800)
    for (let i = 0; i < 7 && (await read()).overlay !== 'talk'; i++) {
      if ((await read()).overlay === 'screening') await key('Space')
      await key('h', 5200)
    }
    await stateIs('overlay', 'talk')
    await tap('[data-option="accept"]')
    await key('Escape')
    await stateIs('favor', 5)
    for (let i = 0; i < 6 && !(await read()).players.some((p) => p.held === 7); i++) {
      if ((await read()).overlay === 'screening') await key('Space')
      await key('h', 5700)
    }
    assert.equal((await read()).players[0].held, 7)
    await key('q', 1500)
    await walk('leave', 4100)
    await key('g', 8200)
    await stateIs('zone', 'ferry')
    const before = await read()
    assert.deepEqual(before.ferry.locker, [null, 7])
    assert.equal(before.duty.next.key, 'purser')
    await key('h', 3100)
    await stateIs('overlay', 'register')
    await shot('give')
    assert.match(await p.locator('[data-proceed]').innerText(), /递上小雏菊/)
    await key('Enter', 230)
    const after = await read()
    assert.equal(after.overlay, null)
    assert.equal(after.quests.xp, 15)
    assert.deepEqual(after.done, [5])
    assert.deepEqual(after.ferry.locker, [null, null])
    await step(6300)
    await shot('flowers')
    await key('g', 3500)
    assert.deepEqual(
      (await read()).players.map((p) => p.held),
      [null, null]
    )
    await p.reload()
    await step()
    assert.deepEqual((await read()).duty.history, [5])
    assert.equal((await read()).quests.xp, 15)
    assert.deepEqual(errors, [])
    console.log('PASS pier, mission pin, shop pickup, handoff, passenger delivery and persistence')
  }
  async function mail() {
    await key('k')
    await tap('[data-register]')
    await tap('[data-duty="wish/0"]')
    await key('Enter', 4200)
    await stateIs('overlay', 'capsule')
    await tap('[data-egg="0"]', 2700)
    await tap('[data-egg="accept"]', 4800)
    await stateIs('phase', 'tune')
    await stateIs('overlay', 'screening')
    await key('Space')
    await walk('crank', 4800)
    await stateIs('crank', 1)
    const paused = (await read()).remaining
    await p.reload()
    await step(4600)
    await stateIs('overlay', 'register')
    await stateIs('phase', 'tune')
    await stateIs('crank', 1)
    await stateIs('remaining', paused)
    await key('Escape')
    await p.locator('[data-key="needle"]').click()
    for (let n = 0; n < 18 && !(await read()).players[0].working; n++) await step(260)
    const work = (await read()).players[0].working
    assert.equal(work?.key, 'needle')
    await step(952 - work.age * 1000)
    await p.mouse.click(705, 644)
    await step(2300)
    await stateIs('phase', 'film')
    await key('Space')
    await key('Space')
    await stateIs('phase', 'arrange')
    for (let i = 0; i < 3; i++) await walk('garden', 3300)
    await stateIs('effects', ['flower'])
    for (const target of ['paper', 'desk', 'wax', 'wax', 'desk', 'desk']) {
      assert.equal((await read()).duty.next.key, target)
      await key('h', target === 'wax' ? 5000 : 3800)
    }
    assert.equal((await read()).order.sealed, true)
    await key('q', 1200)
    assert.deepEqual(
      (await read()).players.map((p) => p.held),
      [null, 6]
    )
    await walk('door', 4100)
    await key('g', 7200)
    const onBoard = await read()
    assert.equal(onBoard.zone, 'ferry')
    assert.equal(onBoard.duty.next.key, 'mailbox')
    assert.deepEqual(onBoard.ferry.locker, [null, 6])
    await step(19000)
    await shot('outbound')
    await p.reload()
    await step(6500)
    const saved = await read()
    assert.equal(saved.overlay, 'register')
    assert.equal(saved.zone, 'ferry')
    assert.equal(saved.remaining, onBoard.remaining)
    assert.equal(saved.order.sealed, true)
    assert.deepEqual(saved.ferry.locker, [null, 6])
    assert.deepEqual(saved.effects, ['flower'])
    assert.equal(await p.locator('[data-duty="wish/0"]').getAttribute('aria-pressed'), 'true')
    await shot('resume')
    await key('Escape')
    await key('h', 4200)
    if ((await read()).overlay === 'screening') await key('Space')
    await stateIs('overlay', 'letter')
    await stateIs('letters', [[0, ['flower']]])
    assert.match(await p.locator('#overlay').innerText(), /晚风号船邮|晚风船邮/)
    await shot('reply')
    const posted = await p.evaluate(() => JSON.parse(localStorage.getItem('river.attic.v1')))
    assert.equal(posted.length, 1)
    assert.equal(posted[0].method, 'ferry')
    assert.equal(posted[0].late, false)
    assert.equal(await p.evaluate(() => localStorage.getItem('river.order.v1')), null)
    await tap('[data-do="continue"]', 300)
    await stateIs('zone', 'room')
    await p.reload()
    await step()
    await stateIs('zone', 'room')
    await stateIs('phase', 'pick')
    await stateIs('letters', [[0, ['flower']]])
    // Claim a career objective independently of the three jobs on board.
    await key('k')
    assert.equal(await p.locator('.qb-current [data-claim="m1"]').count(), 1)
    const xp = (await read()).quests.xp
    await key('Enter')
    await stateIs('overlay', 'quests')
    assert.equal((await read()).quests.xp, xp + 80)
    assert.equal(await p.locator('[data-mission="m1"] .q-stamp').count(), 1)
    await key('e')
    assert.equal((await read()).quests.xp, xp + 80)
    await p.reload()
    await step()
    assert.equal((await read()).quests.xp, xp + 80)
    assert.equal((await read()).quests.claimed, 1)
    assert.deepEqual(errors, [])
    console.log('PASS mail, follow wish, resume on board and deliver exactly once')
  }
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('network request ' + r.url())
  })
  p.setDefaultTimeout(7500)
  p.setDefaultNavigationTimeout(60000)
  try {
    if (name === 'live') return await live()
    await p.goto(url + '?manual')
    await key('Escape')
    await stateIs('zone', 'room')
    if (name === 'mail') return await mail()
    if (name === 'errand') return await errand()
    await key('k')
    await stateIs('overlay', 'quests')
    if (name === 'quay') await key('d')
    else await tap('[data-register]')
    await stateIs('overlay', 'register')
    if (name === 'town') await shot('wishes')
    await key('ArrowRight')
    assert.equal(await p.locator('[data-duty]').count(), 6)
    if (name === 'town') {
      await narrow()
      await shot('neighbors')
      await narrow(false)
    }
    await key('d')
    assert.equal(await p.locator('[data-duty]').count(), 3)
    await key('Enter', 4100)
    await stateIs('zone', 'town')
    await stateIs('shop', null)
    assert.equal((await read()).duty.next.key, 'board')
    await shot('landing')
    if (name === 'town') await walk('board', 7200)
    else if (name === 'quay') await key('g', 6800)
    else await key('h', 6900)
    await stateIs('zone', 'ferry')
    await stateIs('camera', 'perspective')
    await clear()
    await step(3600)
    await shot('deck')
    await key('v', 3000)
    await stateIs('overlay', 'scenery')
    await key('Escape')
    await key('c')
    await stateIs('overlay', 'cast')
    await key('Escape')
    await stateIs('zone', 'ferry')
    await walk('purser')
    await stateIs('overlay', 'voyage')
    await shot('register')
    await key('e')
    assert.equal((await read()).ferry.active, 'light')
    await walk('port', 1900)
    const left = await read()
    assert.equal(left.ferry.lit, 'port')
    await key('k', 11000)
    await stateIs('overlay', 'voyage')
    assert.ok(Math.abs((await read()).ferry.timer - left.ferry.timer) < 0.001)
    if (name === 'town') {
      // A real trip to each playable card while the port lamp is on.
      // Closing a game must return to the list without ending or paying the shift.
      await tap('[data-hall]')
      await key('ArrowLeft')
      const games = await p
        .locator('.arcade-grid [data-play]')
        .evaluateAll((buttons) => buttons.map((b) => b.dataset.play))
      assert.ok(games.length)
      for (const id of games) {
        await tap('[data-play="' + id + '"]', 9000)
        await stateIs('overlay', id)
        assert.equal((await p.locator('#overlay canvas').count()) > 0, true, id)
        await tap('#overlay .close[data-close]')
        await stateIs('overlay', 'arcade')
        assert.equal((await read()).ferry.timer, left.ferry.timer)
        assert.equal((await read()).quests.xp, 0)
      }
      console.log('PASS opened and closed ' + games.length + ' games with deck progress paused')
    }
    await key('Escape')
    await key('2')
    await walk('starboard', 2050)
    assert.equal((await read()).ferry.ready, true)
    await shot('lit')
    await key('g', 3200)
    await stateIs('zone', 'town')
    await stateIs('camera', name === 'painted' ? 'orthographic' : 'perspective')
    await clear()
    await shot('return')
    await key('g', 3000)
    await clear()
    assert.equal((await read()).ferry.ready, true)
    await walk('purser')
    await step(320)
    assert.deepEqual((await read()).ferry.stamps, ['light'])
    assert.equal((await read()).quests.xp, 30)
    await key('Enter')
    await stateIs('overlay', 'voyage')
    await tap('[data-duty="ferry/tea"]')
    await tap('[data-proceed]')
    assert.equal((await read()).ferry.active, 'tea')
    await key('1')
    await walk('galley', 2200)
    assert.equal((await read()).players[0].held, 9)
    await key('2')
    await walk('windowSeat', 1800)
    assert.equal((await read()).ferry.ready, false)
    await key('q', 240)
    await stateIs('pass', true)
    if (name === 'town') await shot('throw')
    await step(710)
    assert.equal((await read()).players[1].held, 9)
    await key('Enter')
    assert.equal((await read()).ferry.ready, true)
    await key('h', 2100)
    assert.deepEqual((await read()).ferry.stamps, ['light', 'tea'])
    if (name === 'town') {
      await p.reload()
      await step()
      await stateIs('zone', 'room')
      assert.deepEqual((await read()).ferry.stamps, ['light', 'tea'])
      assert.equal((await read()).quests.xp, 60)
      await walk('door', 4000)
      await key('g', 6600)
      await clear()
    }
    await walk('purser')
    await stateIs('overlay', 'voyage')
    await tap('[data-duty="ferry/photo"]')
    await narrow()
    await shot('narrow')
    await key('Enter')
    await narrow(false)
    await key('1')
    await walk('deckCamera', 2500)
    assert.equal((await read()).ferry.active, 'photo')
    if (name === 'town') {
      await p.reload()
      await step()
      await stateIs('zone', 'ferry')
      await clear()
      const rejoined = (await read()).ferry
      assert.equal(rejoined.active, 'photo')
      assert.equal(rejoined.timer, 0)
      assert.equal(rejoined.ready, false)
      await walk('deckCamera', 2500)
    }
    await walk('frame', 180)
    await key('2')
    await walk('frame', 1480)
    if (name === 'town') await shot('pose')
    await step(2000)
    const image = await read()
    assert.equal(image.ferry.ready, true)
    assert.equal(image.ferry.photo, true)
    assert.equal(image.ferry.duo, true)
    await walk('purser')
    await step(5500)
    await shot('festival')
    assert.deepEqual((await read()).ferry.stamps, ['light', 'tea', 'photo'])
    await p.goto(url + '?manual&ferry')
    await step(4000)
    await clear()
    assert.equal((await read()).quests.xp, 90)
    assert.equal((await read()).quests.stamps, 3)
    await key('k')
    await stateIs('overlay', 'voyage')
    await p.locator('.register-photo img').evaluate((img) => img.decode())
    assert.equal(await p.locator('.register-punches i.paid').count(), 3)
    await shot('ticket')
    const original = await p.locator('.register-photo img').getAttribute('src')
    await key('Escape')
    if (name === 'town') {
      writeFileSync(output + '/town-keepsake.jpg', Buffer.from(original.split(',')[1], 'base64'))
      await walk('port')
      await walk('galley')
      assert.equal((await read()).ferry.free, 'tea')
      await walk('windowSeat')
      assert.equal((await read()).ferry.free, '')
      await walk('deckCamera')
      assert.equal((await read()).ferry.free, 'photo')
      await walk('frame', 4200)
      await stateIs('overlay', 'deckPrint')
      const width = await p.locator('.street-print img').evaluate(async (img) => {
        await img.decode()
        return img.naturalWidth
      })
      assert.equal(width, 1280)
      await shot('reprint')
      await tap('.street-print button')
      await key('k')
      assert.equal(await p.locator('.register-photo img').getAttribute('src'), original)
      assert.equal((await read()).quests.xp, 90)
      assert.equal((await read()).quests.stamps, 3)
      await key('Escape')
    }
    await walk('land', 4100)
    await stateIs('zone', 'town')
    await clear()
    await walk('home', 7800)
    await stateIs('zone', 'room')
    await stateIs('letters', [])
    assert.deepEqual(errors, [])
    console.log('PASS', name, 'offline journey, return, reload, rewards, two-person exposure')
  } catch (err) {
    console.error(name, errors)
    const s = await read().catch(() => null)
    if (s) console.error({ zone: s.zone, overlay: s.overlay, ferry: s.ferry, duty: s.duty, players: s.players })
    await p.screenshot({ path: output + '/' + name + '-error.jpg' }).catch(() => {})
    throw err
  } finally {
    await p.close()
  }
}
