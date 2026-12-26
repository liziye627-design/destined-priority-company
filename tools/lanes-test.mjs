import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { shopView, streetscape } from '../src/district.js'

// Use the built game with networking disabled. No teleporting, forcing events,
// or bypassing the clickable areas on the painted storefronts.
export async function playLanes(p) {
  mkdirSync('qa-captures/painted', { recursive: true })
  const url = pathToFileURL(resolve('dist/千禧江岸/index.html')).href
  const read = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
  const step = (ms = 16) => p.evaluate((ms) => window.advanceTime(ms), ms)
  const use = async (key, ms = 2300) => {
    await p.locator('[data-key="' + key + '"]').click({ timeout: 3600 })
    await step(ms)
  }
  const picture = async (id) => {
    await p.mouse.move(1, 1)
    await p.locator('#curtain').waitFor({ state: 'hidden' })
    await p.screenshot({ path: 'qa-captures/painted/' + id + '.png' })
    console.log(id, (await read()).setting)
  }
  const checkFronts = async () => {
    const blocked = await p.evaluate(() => {
      const buttons = document.querySelectorAll('#targets .shopfront, [data-key="vendor"], [data-key="pier"]')
      return [...buttons]
        .filter((b) => {
          const r = b.getBoundingClientRect()
          return [0.22, 0.5].some(
            (offset) => !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height * offset)),
          )
        })
        .map((b) => b.dataset.key)
    })
    assert.deepEqual(blocked, [], 'street signs must stay clickable while neighbors talk')
  }
  const verify = async (room, keys) => {
    const s = await read()
    assert.equal(s.setting, room)
    assert.equal(s.zone, 'town')
    assert.equal(s.overlay, null)
    if (keys) {
      const fixtures = s.stations.filter((a) => !a.key.startsWith('npc')).map((a) => a.key)
      assert.deepEqual(fixtures, [...keys, 'leave'])
      const hereNpcs = s.stations.filter((a) => a.key.startsWith('npc')).map((a) => a.key)
      const expectedNpcs = s.residents.filter((r) => (r.room || 'quay') === room).map((r) => 'npc' + r.i)
      assert.deepEqual(hereNpcs.sort(), expectedNpcs.sort())
    }
    const { active, clipped, colors, pinX } = await p.evaluate(() => {
      const stage = document.querySelector('#stage').getBoundingClientRect()
      const targets = [...document.querySelectorAll('#targets .spot:not([hidden])')]
      const clipped = targets
        .filter((b) => {
          const r = b.getBoundingClientRect()
          return (
            r.left < stage.left - 1 ||
            r.right > stage.right + 1 ||
            r.bottom > stage.bottom + 1 ||
            r.top < stage.top - 1
          )
        })
        .map((b) => b.dataset.key)
      const canvas = document.createElement('canvas')
      canvas.width = 30
      canvas.height = 15
      const ctx = canvas.getContext('2d')
      ctx.drawImage(document.querySelector('#room'), 0, 0, 30, 15)
      // The upper third must contain the skyline or painted interior, not an unready texture.
      const colors = new Set(new Uint32Array(ctx.getImageData(0, 0, 30, 5).data.buffer)).size
      const pinX = [...document.querySelectorAll('#marks .pin')].map((b) => parseFloat(b.style.left))
      return { active: targets.map((b) => b.dataset.key), clipped, colors, pinX }
    })
    assert.deepEqual(active.sort(), s.stations.map((a) => a.key).sort())
    assert.deepEqual(clipped, [])
    assert.ok(colors > 65, room + ' background rendered')
    // A perspective camera can still show the complete painting and its hit areas
    // while zooming the players far beyond the frame. Check the actual projection.
    const frame = room === 'quay' ? streetscape : shopView
    for (const [i, player] of s.players.entries()) {
      const expected = (0.5 + player.x / frame.width) * 100
      assert.ok(Math.abs(pinX[i] - expected) < 0.01, room + ' player ' + (i + 1) + ' lines up with plate')
    }
  }
  const clickFloor = async (frame, x, z) => {
    const r = await p.locator('#stage').boundingBox()
    const u = 0.5 + x / frame.width
    const v = frame.origin + (z * Math.sin((frame.pitch * Math.PI) / 180)) / ((frame.width * 9) / 16)
    await p.mouse.click(r.x + u * r.width, r.y + v * r.height)
    await step(3500)
    const s = await read()
    const player = s.players[s.active]
    assert.ok(Math.hypot(player.x - x, player.z - z) < 0.12, s.setting + ' clicked floor lines up with feet')
  }
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(resolve('dist/千禧江岸/江岸直达.html')).href)
  await p.waitForURL(url + '?town')
  await p.waitForFunction(() => !!window.render_game_to_text)
  assert.equal((await read()).setting, 'quay')
  assert.equal((await read()).streetView, 'painted')
  await p.goto(url + '?town&manual')
  const sizes = await p.evaluate(async () =>
    Promise.all(
      Object.values(window.riverArt.lanes).map(async (src) => {
        const plate = new Image()
        plate.src = src
        await plate.decode()
        return [plate.naturalWidth, plate.naturalHeight]
      }),
    ),
  )
  assert.equal(sizes.length, 5)
  for (const [w, h] of sizes) assert.ok(w >= 1440 && Math.abs(w / h - 16 / 9) < 0.004)
  await step(1650)
  await p.locator('#curtain').waitFor({ state: 'hidden' })
  await checkFronts()
  await step(3550)
  await verify('quay')
  await picture('40-quay')
  const before = await read()
  await p.keyboard.press('v')
  await step(21000)
  assert.equal((await read()).overlay, 'scenery')
  assert.ok(await p.locator('#hud').isHidden())
  assert.deepEqual((await read()).players, before.players)
  assert.deepEqual((await read()).residents, before.residents)
  await p.locator('.scenery span').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
  await picture('41-riverside')
  await p.mouse.click(400, 250)
  await step()
  await verify('quay')
  await use('pier', 2490)
  assert.ok((await read()).street.bell)
  await use('vendor', 2450)
  assert.ok((await read()).street.bottle)
  await picture('42-soda')
  await use('noodles')
  await verify('noodles', ['broth', 'fridge'])
  await picture('43-noodles')
  await use('fridge')
  assert.match((await read()).toast, /空瓶/)
  await use('broth')
  assert.ok((await read()).street.served)
  await picture('44-supper')
  // Blue can walk to the shared exit while red stays by the stove.
  for (const [key, ms] of [
    ['ArrowLeft', 530],
    ['ArrowDown', 165],
  ]) {
    await p.keyboard.down(key)
    await step(ms)
    await p.keyboard.up(key)
  }
  assert.equal((await read()).players[1].near, 'leave')
  await p.keyboard.press('Enter')
  await step()
  await verify('quay')
  await p.keyboard.press('1')
  await use('florist')
  await verify('florist', ['bouquet', 'phone'])
  await picture('45-florist')
  await use('phone')
  assert.match((await read()).toast, /白山茶/)
  await use('bouquet', 1620)
  assert.ok((await read()).street.wind)
  await picture('46-petals')
  await use('leave')
  await verify('quay')
  await use('post', 5400)
  await verify('post', ['print', 'tripod'])
  await picture('47-photo')
  await use('tripod')
  assert.match((await read()).toast, /快门线/)
  await use('print')
  assert.equal((await read()).overlay, 'print')
  const img = p.locator('.street-print img')
  const jpeg = await img.evaluate(async (el) => {
    await el.decode()
    await Promise.all(el.getAnimations().map((a) => a.finished))
    return [el.naturalWidth, el.naturalHeight, el.src]
  })
  assert.deepEqual(jpeg.slice(0, 2), [1440, 810])
  assert.match(jpeg[2], /^data:image\/jpeg;base64,/)
  const pending = p.waitForEvent('download')
  await p.getByRole('link', { name: '保存照片' }).click()
  const download = await pending
  assert.equal(download.suggestedFilename(), '晚风镇·江岸.jpg')
  assert.deepEqual(readFileSync(await download.path()), Buffer.from(jpeg[2].split(',')[1], 'base64'))
  await picture('48-developed')
  await p.getByRole('button', { name: '收好', exact: true }).click()
  await step()
  await use('leave')
  await verify('quay')
  await use('tailor')
  await verify('tailor', ['sew', 'height'])
  await picture('49-tailor')
  await use('height')
  assert.match((await read()).toast, /量衣裳/)
  await use('sew', 1860)
  assert.equal((await read()).street.flower, 1)
  await picture('50-sewn')
  await use('sew', 1810)
  assert.equal((await read()).street.flower, 2)
  await p.setViewportSize({ width: 852, height: 393 })
  await step()
  await verify('tailor', ['sew', 'height'])
  await picture('51-shop-narrow')
  await clickFloor(shopView, -1.14, 0.35)
  await p.locator('#scenery').click()
  await step()
  assert.equal((await read()).overlay, 'scenery')
  await p.keyboard.press('v')
  await step()
  await use('leave')
  await verify('quay')
  await picture('52-quay-narrow')
  for (let i = 0; i < 7; i++) {
    await step(4250)
    await checkFronts()
  }
  await clickFloor(streetscape, -2.35, 4.09)
  await use('home', 5400)
  assert.equal((await read()).zone, 'room')
  assert.equal((await read()).shop, null)
  console.log(
    'PASS: offline shortcut, five sets, scenery, keyboard exit, souvenirs, JPEG download, narrow view and return',
  )
}
