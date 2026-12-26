import { openBrowser } from './browser.mjs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const dir = 'qa-captures/model/'
mkdirSync(dir, { recursive: true })
const browser = await openBrowser()
const url = pathToFileURL(resolve(process.env.GAME_ENTRY || 'dist/江岸建模/江岸直达.html'))
const errors = [],
  network = []
const p = await browser.newPage({ viewport: { width: 1440, height: 810 } })
p.setDefaultTimeout(12000)
await p.context().setOffline(true)
p.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text().slice(0, 183))
})
p.on('pageerror', (e) => errors.push(e.stack))
p.on('request', (request) => {
  if (request.url().startsWith('http')) network.push(request.url())
})
const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const advance = (milliseconds = 15) => p.evaluate((t) => window.advanceTime(t), milliseconds)
const click = async (key, t = 4300) => {
  await p.locator('#curtain').waitFor({ state: 'hidden' })
  await p.locator('[data-key="' + key + '"]').click()
  await advance(t)
}
const checkRoom = async (key) => {
  const s = await state()
  assert.equal(s.setting, key)
  assert.equal(s.overlay, null)
  assert.equal(s.camera, 'perspective')
  assert.equal(s.streetView, 'diorama')
  const npcs = s.residents.filter((n) => (n.room || 'quay') === key).map((n) => 'npc' + n.i)
  assert.deepEqual(
    s.stations
      .filter((n) => n.key.startsWith('npc'))
      .map((n) => n.key)
      .sort(),
    npcs.sort(),
  )
  const dom = await p.evaluate(() => {
    const area = document.getElementById('stage').getBoundingClientRect()
    const targets = [...document.querySelectorAll('#targets .spot:not([hidden])')]
    return targets
      .filter((b) => {
        const r = b.getBoundingClientRect()
        return (
          r.left < area.left - 0.5 ||
          r.right > area.right + 0.5 ||
          r.top < area.top - 0.5 ||
          r.bottom > area.bottom + 0.5
        )
      })
      .map((b) => b.dataset.key)
  })
  assert.deepEqual(dom, [])
}
const still = async (name) => {
  await p.locator('#curtain').waitFor({ state: 'hidden' })
  await p.mouse.move(1, 1)
  await p.screenshot({ path: dir + 'game-' + name + '.png', animations: 'disabled' })
  console.log(name, (await state()).setting)
}
const rotate = async (key) => {
  for (let i = 0; i < 4; i++) await p.keyboard.press(key)
  await advance(760)
}
const controls = async () => {
  await p.locator('#curtain').waitFor({ state: 'hidden' })
  const blocked = await p.evaluate(() =>
    [...document.querySelectorAll('#targets .spot:not([hidden])')].flatMap((b) => {
      const r = b.getBoundingClientRect()
      // A resident can stand in front of the lit vending machine. Make sure
      // the resident's lower half and the shelf are still separate targets.
      const citizen = b.classList.contains('citizen')
      const rows = citizen ? [0.5, 0.72, 0.84] : [0.5]
      const reachable = rows.some((y) =>
        [0.5, 0.31, 0.69, 0.18, 0.82].some((x) =>
          b.contains(document.elementFromPoint(r.x + r.width * x, r.y + r.height * y)),
        ),
      )
      if (citizen) {
        // When two residents cross, a name is an alternative click target.
        // Require it to remain usable even when the body is also visible.
        const tag = b.querySelector('.hint').getBoundingClientRect()
        const element = document.elementFromPoint(tag.x + tag.width / 2, tag.y + tag.height / 2)
        if (!b.contains(element)) {
          const over = element?.closest('button') || element
          return [b.dataset.key + ' name covered by ' + (over?.dataset.key || over?.className)]
        }
      }
      if (reachable) return []
      const at = document.elementFromPoint(r.x + r.width * 0.5, r.y + r.height * 0.5)
      const cover = at?.closest('button') || at
      if (citizen && cover?.classList.contains('citizen')) return []
      return [b.dataset.key + ' covered by ' + (cover?.dataset.key || cover?.id || cover?.className)]
    }),
  )
  assert.deepEqual(blocked, [], 'unreachable projected buttons ' + blocked.join(','))
}
try {
  await p.goto(url.href)
  await p.waitForURL(/index\.html\?town/, { waitUntil: 'domcontentloaded' })
  await p.waitForFunction(() => !!window.advanceTime)
  assert.equal((await state()).setting, 'quay')
  const game = p.url() + '&manual'
  await p.goto(game)
  await advance(2350)
  await checkRoom('quay')
  assert.equal(await p.evaluate(() => !!window.riverArt.lanes), false)
  await still('quay')
  const s = await state()
  await p.keyboard.press('v')
  await advance(12400)
  assert.equal((await state()).overlay, 'scenery')
  assert.deepEqual((await state()).players, s.players)
  assert.deepEqual((await state()).residents, s.residents)
  await still('scenery')
  await p.keyboard.press('v')
  await advance(570)
  await rotate(']')
  await checkRoom('quay')
  await controls()
  await still('orbit')
  await click('pier')
  assert.equal((await state()).street.bell, true)
  await click('vendor', 2360)
  assert.equal((await state()).street.bottle, true)
  await still('soda')
  await click('noodles')
  await checkRoom('noodles')
  await click('fridge')
  assert.match((await state()).toast, /空瓶/)
  await click('broth', 2530)
  assert.equal((await state()).street.served, true)
  await still('noodles')
  for (const [k, ms] of [
    ['ArrowLeft', 530],
    ['ArrowDown', 165],
  ]) {
    await p.keyboard.down(k)
    await advance(ms)
    await p.keyboard.up(k)
  }
  assert.equal((await state()).players[1].near, 'leave')
  await p.keyboard.press('Enter')
  await advance()
  await checkRoom('quay')
  await p.keyboard.press('1')
  await rotate('[')
  await controls()
  await click('florist')
  await checkRoom('florist')
  await click('phone', 2570)
  assert.match((await state()).toast, /白山茶/)
  await click('bouquet', 1620)
  assert.equal((await state()).street.wind, true)
  await still('florist')
  await click('leave')
  await checkRoom('quay')
  await click('post', 5600)
  await checkRoom('post')
  await still('post')
  await click('tripod', 2450)
  assert.match((await state()).toast, /快门线/)
  await click('print', 2950)
  const img = p.locator('.street-print img')
  const jpeg = await img.evaluate(async (el) => {
    await el.decode()
    return [el.naturalWidth, el.naturalHeight, el.src]
  })
  assert.deepEqual(jpeg.slice(0, 2), [1440, 810])
  const download = p.waitForEvent('download')
  await p.getByRole('link', { name: '保存照片' }).click()
  assert.deepEqual(readFileSync(await (await download).path()), Buffer.from(jpeg[2].split(',')[1], 'base64'))
  await still('print')
  await p.getByRole('button', { name: '收好', exact: true }).click()
  await advance()
  await click('leave')
  await checkRoom('quay')
  await click('tailor')
  await checkRoom('tailor')
  await rotate(']')
  await click('height', 2590)
  assert.match((await state()).toast, /量衣裳/)
  await click('sew', 2120)
  assert.equal((await state()).street.flower, 1)
  await still('tailor')
  await click('sew', 1810)
  assert.equal((await state()).street.flower, 2)
  await p.setViewportSize({ width: 852, height: 393 })
  await advance()
  await checkRoom('tailor')
  await controls()
  await still('narrow')
  await click('leave')
  for (const key of ['[', '0', ']']) {
    await rotate(key)
    for (let j = 0; j < 6; j++) {
      await advance(3230)
      await controls()
    }
  }
  await checkRoom('quay')
  await click('home')
  assert.equal((await state()).zone, 'room')
  assert.deepEqual(network, [])
  assert.deepEqual(errors, [])
  console.log(
    'PASS offline 3D shortcut, camera angles, five sets, all fixtures, narrow screen, player 2 keyboard exit, downloaded photo and return',
  )
} catch (error) {
  const s = await state().catch(() => ({}))
  console.error({
    place: s.setting,
    overlay: s.overlay,
    street: s.street,
    players: s.players,
    toast: s.toast,
    errors,
  })
  await p.screenshot({ path: dir + 'game-problem.png' })
  throw error
} finally {
  await browser.close()
}
