import { openBrowser } from './browser.mjs'
import { pathToFileURL } from 'node:url'
import { mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { validateBytes } from 'gltf-validator'
const browser = await openBrowser()
const dir = 'qa-captures/model/'
const url = pathToFileURL(resolve(process.env.GALLERY_HTML || 'dist/江岸模型馆.html')).href
mkdirSync(dir, { recursive: true })
const errors = [],
  network = []
const prepare = async (viewport) => {
  const p = await browser.newPage({ viewport })
  p.setDefaultTimeout(9000)
  await p.context().setOffline(true)
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 250))
  })
  p.on('pageerror', (e) => errors.push(e.stack))
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) network.push(r.url())
  })
  return p
}
try {
  const p = await prepare({ width: 1280, height: 720 })
  await p.goto(url + '?manual')
  await p.waitForFunction(() => !!window.modelCheck)
  const state = () => p.evaluate(() => window.modelCheck.describe())
  const frame = (dt = 0.087) => p.evaluate((dt) => window.modelCheck.advance(dt), dt)
  const colour = () =>
    p.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = 54
      c.height = 35
      const ctx = c.getContext('2d')
      ctx.drawImage(document.querySelector('canvas'), 0, 0, 54, 35)
      return new Set(new Uint32Array(ctx.getImageData(0, 0, 54, 35).data.buffer)).size
    })
  const initial = await state()
  assert.equal(initial.place, 'quay')
  const click = (selector) => p.locator(selector).click()
  for (const mode of ['clay', 'wire', 'colour']) {
    await click('[data-mode="' + mode + '"]')
    assert.equal((await state()).mode, mode)
    assert.ok((await colour()) > 66, 'No visible geometry in ' + mode)
  }
  await p.mouse.move(570, 417)
  await p.mouse.down()
  await p.mouse.move(766, 387, { steps: 7 })
  await p.mouse.up()
  await frame()
  assert.notDeepEqual((await state()).eye, initial.eye, 'orbit')
  const dist = ({ eye, target }) => Math.hypot(...eye.map((v, i) => v - target[i]))
  const before = dist(await state())
  await p.mouse.wheel(0, -117)
  await p.waitForTimeout(130)
  await frame()
  assert.ok(dist(await state()) < before, 'zoom')
  await p.mouse.down({ button: 'right' })
  await p.mouse.move(725, 405, { steps: 6 })
  await p.mouse.up({ button: 'right' })
  await frame()
  assert.notDeepEqual((await state()).target, initial.target, 'pan')
  await click('#reset')
  assert.deepEqual((await state()).target, initial.target)
  await click('#focusTitle')
  await click('[data-shot="6"]')
  assert.equal((await state()).model, 'west')
  assert.equal((await state()).solo, true)
  await click('#spin')
  const beforeSpin = (await state()).eye
  await frame(1.2)
  assert.notDeepEqual((await state()).eye, beforeSpin)
  await click('#spin')
  for (const [id, kind] of [
    ['save', 'glb'],
    ['still', 'png'],
  ]) {
    const done = p.waitForEvent('download')
    await click('#' + id)
    const download = await done
    assert.ok(download.suggestedFilename().endsWith('.' + kind))
    const path = dir + 'download.' + kind
    await download.saveAs(path)
    const file = readFileSync(path)
    if (id === 'save') {
      const result = await validateBytes(new Uint8Array(file))
      assert.equal(result.issues.numErrors, 0)
      assert.equal(result.issues.numWarnings, 0)
      assert.equal(file.toString('utf8', 0, 4), 'glTF')
      assert.ok(file.length > 100000)
    } else assert.equal(file.toString('hex', 0, 8), '89504e470d0a1a0a')
  }
  console.log('PASS orbit, zoom, pan, reset, turntable, styles, PNG and GLB downloads')
  await click('#action')
  assert.equal((await state()).shot, 0)
  await p.mouse.click(291, 376)
  assert.equal((await state()).place, 'noodles', 'direct storefront click')
  const views = await p.evaluate(() => window.modelCheck.views)
  let tested = 0
  for (const [key, shots] of Object.entries(views)) {
    await click('[data-place="' + key + '"]')
    assert.equal((await state()).place, key)
    await click('#action')
    await frame(0.55)
    assert.ok((await colour()) > 85, key)
    for (let j = 0; j < shots.length; j++) {
      if (j) await click('#next')
      const cur = await state()
      assert.equal(cur.shot, j)
      assert.ok(cur.eye.every(Number.isFinite))
      assert.ok((await colour()) > 42, shots[j][0])
      tested++
    }
  }
  console.log('PASS', tested, 'camera presets and all five locations')
  for (const [width, height] of [
    [1440, 810],
    [955, 563],
    [768, 1024],
    [844, 390],
    [640, 360],
    [390, 844],
    [360, 720],
    [320, 568],
  ]) {
    await p.setViewportSize({ width, height })
    const failures = await p.evaluate(() => {
      const area = document.body.getBoundingClientRect()
      const nodes = [...document.querySelectorAll('body button')].filter(
        (b) => b.getBoundingClientRect().width > 0,
      )
      return nodes
        .filter((b) => {
          const r = b.getBoundingClientRect()
          if (r.x < -0.5 || r.y < -0.5 || r.right > area.width + 0.5 || r.bottom > area.height + 0.5)
            return true
          return !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
        })
        .map((b) => b.id || b.textContent)
    })
    assert.deepEqual(
      failures,
      [],
      'unreachable controls at ' + width + '×' + height + ' ' + failures.join(','),
    )
  }
  await p.keyboard.press('h')
  assert.ok(await p.locator('body.clean').count())
  await p.mouse.click(155, 300)
  assert.equal(await p.locator('body.clean').count(), 0)
  await p.close()
  const live = await prepare({ width: 390, height: 844 })
  await live.goto(url)
  await live.locator('#loading').waitFor({ state: 'hidden' })
  assert.equal(await live.locator('[data-shot="1"]').getAttribute('aria-current'), 'true')
  await live.locator('[data-place="tailor"]').click()
  await live.locator('#action').click()
  await live.waitForTimeout(310)
  await live.screenshot({ path: dir + 'portrait-live.png' })
  await live.locator('#help').click()
  await live.locator('#dismiss').click()
  await live.close()
  assert.deepEqual(errors, [])
  assert.deepEqual(network, [])
  console.log('PASS offline real-time gallery, 8 viewports, portrait defaults, no external requests')
} finally {
  await browser.close()
}
