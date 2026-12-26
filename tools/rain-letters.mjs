import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
// Run both routes with ordinary shop, wish and mail controls. Each page gets
// fresh offline storage, then reopens its own album after delivery.
export async function checkRainLetters(b, file, shots) {
  const dir = shots + '/'
  async function check(take) {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
    const errors = []
    p.setDefaultTimeout(3600)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url())
    })
    const step = (ms) =>
      p.evaluate((dt) => {
        window.advanceTime(dt)
        return JSON.parse(window.render_game_to_text())
      }, ms)
    const key = async (k, dt = 1) => {
      await p.keyboard.press(k)
      return step(dt)
    }
    const click = async (id, dt = 4800, attr = 'key') => {
      await p.locator('[data-' + attr + '="' + id + '"]').click()
      return step(dt)
    }
    const shot = async (name) => p.screenshot({ path: dir + take + '-' + name + '.png' })
    const report = (snap) =>
      console.log(
        take,
        snap.phase,
        snap.overlay,
        snap.zone,
        snap.wish,
        snap.effects,
        snap.remaining,
        snap.players[0].held,
      )
    try {
      await p.goto(pathToFileURL(file).href + '?manual&rain', { timeout: 60000 })
      await step(500)
      await key('Escape', 1200)
      let s = await click('home')
      assert.equal(s.zone, 'room')
      await click('dispenser')
      await click('0', 2600, 'egg')
      s = await click('accept', 4200, 'egg')
      assert.equal(s.wish, 0)
      if (s.overlay === 'screening') s = await key('Space')
      await click('crank')
      s = await click('needle', 300)
      for (let i = 0; i < 25 && !s.players[0].working; i++) s = await step(300)
      assert.equal(s.players[0].working.key, 'needle')
      await step(955 - 1000 * s.players[0].working.age)
      await p.mouse.click(660, 644)
      s = await step(2042)
      assert.equal(s.phase, 'film')
      await key('Space')
      s = await key('Space')
      assert.equal(s.phase, 'arrange')
      s = await click('door')
      assert.equal(s.zone, 'town')
      s = await key('y', 5500)
      assert.equal(s.rain.ready, true)
      s = await key(take ? ',' : 'x', 5200)
      assert.equal(s.rain.shared, true)
      assert.equal(s.special.rainHolder, 1 - take)
      assert.deepEqual(s.effects, ['rain'])
      await shot('street')
      if (take === 1) {
        const remaining = s.remaining
        s = await key('p', 1100)
        assert.equal(s.overlay, 'print')
        assert.equal(s.remaining, remaining)
        await key('Escape', 100)
      }
      s = await key('y', 550)
      assert.deepEqual(s.effects, ['rain'])
      assert.equal(s.rain.weather, 'clear')
      await key('Escape', 1200)
      s = await click('home')
      assert.equal(s.zone, 'room')
      await p.waitForTimeout(520)
      await shot('paper')
      await click('paper')
      await click('desk')
      await click('wax')
      await step(1700)
      await click('wax')
      await click('desk')
      s = await click('desk')
      assert.ok(s.order.sealed)
      s = await click('crank')
      for (let i = 0; i < 5 && s.overlay === 'screening'; i++) s = await key('Space', 50)
      assert.equal(s.phase, 'letter')
      await p.waitForTimeout(480)
      const verifyLetter = async () => {
        const content = await p.locator('.letter').innerText()
        assert.match(content, take ? /我的杏黄伞不见了。他举着蓝伞/ : /我把杏黄伞往相机那边挪了挪/)
        const slip = p.locator('.letter .rain-print')
        assert.equal(await slip.locator('b').innerText(), take ? '蓝伞下' : '杏黄伞下')
        const actual = await slip.locator('img').evaluate(async (img) => {
          await img.decode()
          return [img.naturalWidth, img.naturalHeight]
        })
        assert.deepEqual(actual, [704, 396])
      }
      await verifyLetter()
      assert.deepEqual(s.letters, [[0, ['rain']]])
      await shot('delivery')
      await p.reload({ timeout: 60000 })
      s = await step(250)
      assert.deepEqual(s.letters, [[0, ['rain']]])
      assert.equal(s.rain.bag, null)
      assert.equal(s.rain.weather, 'clear')
      s = await key('l', 50)
      assert.equal(s.overlay, 'album')
      await verifyLetter()
      console.log(take ? '蓝伞' : '杏黄伞', '寄达、离线重开、信文和合照通过')
      assert.deepEqual(errors, [])
    } catch (err) {
      await shot('error')
      const snapshot = await step(1)
      report(snapshot)
      console.error(JSON.stringify(snapshot.rain), errors)
      throw err
    } finally {
      await p.close()
    }
  }
  for (const i of [0, 1]) await check(i)
}
