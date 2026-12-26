// Run with the built offline HTML. Use only in-game controls to move between views.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { residents } from '../src/town.js'
import { CONFESSION_SCENES } from '../src/love.js'
import { profiles, crownHeight } from '../src/residents/profiles.js'
import { openBrowser } from './quay/browser.mjs'

const captures = 'qa-captures/residents/'
const wide = { width: 1440, height: 810 }
const narrow = { width: 852, height: 393 }
const variants = { town: 'dist', quay: 'dist/江岸建模', painted: 'dist/千禧江岸' }
const browser = await openBrowser()

async function inspectViewer() {
  const p = await browser.newPage({ viewport: wide, reducedMotion: 'reduce' })
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  await p.context().setOffline(true)
  try {
    await p.goto(pathToFileURL(resolve('dist/晚风镇·江岸人物志.html')).href)
    const click = selector => p.locator(selector).click({ timeout: 6000 })
    const pixels = () => p.evaluate(() => {
      const sample = document.createElement('canvas')
      sample.width = sample.height = 144
      const ctx = sample.getContext('2d')
      ctx.drawImage(document.querySelector('canvas'), 0, 0, 144, 144)
      let count = 0, edge = false, top = 144, signature = 0
      const data = ctx.getImageData(0, 0, 144, 144).data
      for (let i = 0; i < 144 * 144; i++) {
        if (data[i * 4 + 3] < 128) continue
        const x = i % 144, y = Math.floor(i / 144)
        if (x === 0 || y === 0 || x === 143 || y === 143) edge = true
        top = Math.min(top, y)
        count++
        signature += data[i * 4] * x + y
      }
      return { count, edge, signature, top }
    })
    for (const { i, name } of residents) {
      await p.keyboard.press(String(i + 1))
      assert.equal(await p.locator('h1').textContent(), name)
      await p.locator('#picture img').evaluate(img => img.decode())
      const clips = new Set()
      for (const action of ['signature', 'walk', 'idle', 'happy', 'shy', 'shock']) {
        await click('[data-clip="' + action + '"]')
        const { count, edge, signature } = await pixels()
        assert.ok(count > 1600 && !edge, name + ' cropped or missing ' + action)
        clips.add(signature)
      }
      assert.equal(clips.size, 6, name + ' missing a pose')
      await click('#back')
      assert.ok(!clips.has((await pixels()).signature), name + ' did not turn')
      await click('#reset')
      await click('#zoom')
      await click('[data-clip=signature]')
      assert.ok((await pixels()).top > 0, name + ' head clipped in close-up')
      const legible = await p.locator('#zoom').evaluate(el => {
        const style = getComputedStyle(el)
        return style.color !== style.backgroundColor
      })
      assert.ok(legible, 'full view button text is hidden')
      await click('#zoom')
    }
    for (const [width, height] of [[320, 678], [390, 844], [852, 393], [768, 1024], [1440, 810]]) {
      await p.setViewportSize({ width, height })
      await click('nav button:nth-child(2)')
      await click('#back')
      await click('#reset')
      const size = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])
      assert.deepEqual(size, [width, height], 'independent viewer overflows')
    }
    assert.equal(await p.evaluate(() => localStorage.length), 0)
    assert.deepEqual(errors, [])
    console.log('PASS offline standalone viewer, 36 poses, turns, full and narrow windows')
  } finally {
    await p.close()
  }
}

async function exercise(variant, dir) {
  const output = captures + variant + '/'
  mkdirSync(output, { recursive: true })
  const p = await browser.newPage({ viewport: wide })
  p.setDefaultTimeout(15000)
  await p.context().setOffline(true)
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)) })
  const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
  const save = () => p.evaluate(() => JSON.stringify(localStorage))
  const step = (ms = 0) => p.evaluate(ms => window.advanceTime(ms), ms)
  const press = k => p.keyboard.press(k)
  const click = cmd => p.locator(`[data-do="${cmd}"]`).click()
  const images = () => p.evaluate(async () => {
    await document.fonts.ready
    const imgs = Array.from(document.querySelectorAll('#overlay img'))
    await Promise.all(imgs.map(img => img.decode()))
    return imgs.map(img => [img.naturalWidth, img.naturalHeight])
  })
  const shot = async (name, style = '') => {
    await images()
    await p.screenshot({ path: output + name + '.jpg', quality: 95, style })
  }
  const buttons = async selector => {
    const outside = await p.evaluate(selector => {
      const stage = document.querySelector('#stage').getBoundingClientRect()
      return [...document.querySelectorAll(selector)].filter(el => {
        const b = el.getBoundingClientRect()
        return b.width === 0 || b.left < stage.left - 1 || b.top < stage.top - 1 ||
          b.right > stage.right + 1 || b.bottom > stage.bottom + 1 ||
          !el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
      }).map(el => el.textContent)
    }, selector)
    assert.deepEqual(outside, [], 'Every button should be visible and clickable')
  }
  const spread = async page => {
    await step()
    assert.equal((await state()).cast?.page, page)
    assert.equal(await p.locator('nav [aria-pressed=true]').getAttribute('data-do'), 'cast' + page)
    const heads = await p.locator('.folio-figure strong').allTextContents()
    assert.deepEqual(heads, residents.slice(page * 2 - 2, page * 2).map(n => n.name))
    const dims = await images()
    assert.equal(dims.length, 2)
    assert.ok(dims.every(([w, h]) => w >= 768 && h >= 1024))
    assert.ok(await p.locator('.folio-figure.right img').evaluate(img => getComputedStyle(img).scale.startsWith('-1')))
    await buttons('.resident-spread button')
  }
  const sameGame = (a, b) => {
    for (const k of ['zone', 'shop', 'phase', 'players', 'residents', 'letters', 'order', 'favor',
        'delivered', 'remaining', 'elapsed', 'bonus', 'passes', 'effects', 'intelCount', 'camera'])
      assert.deepEqual(b[k], a[k], k + ' changed while browsing the cast')
  }
  const projection = () => p.evaluate(() => [[0, 0, 0], [-2, 1, 0], [2, 0, 2]].map(v => window.project_3d(...v)))
  const clearance = async n => {
    const bottom = await p.locator(`[data-key="npc${n.i}"] .hint`).evaluate(el => {
      const r = document.querySelector('#stage').getBoundingClientRect()
      return (el.getBoundingClientRect().bottom - r.top) / r.height * 100
    })
    const y = await p.evaluate(xyz => window.project_3d(...xyz)[1], [n.x, crownHeight(n), n.z])
    assert.ok(bottom < y, `${n.name} nameplate at ${bottom} overlaps crown at ${y}`)
  }
  const file = pathToFileURL(resolve(dir, 'index.html')).href
  try {
    await p.goto(file + '?manual&cast=1', { timeout: 60000 })
    const initial = await save()
    for (let page = 1; page <= 3; page++) {
      if (page === 2) await press('ArrowDown')
      if (page === 3) await click('cast3')
      await spread(page)
      if (variant === 'town') {
        await click('hold')
        await step(106)
        assert.equal((await state()).cast.pose, 2)
        assert.deepEqual(await p.locator('.folio-line em:visible').allTextContents(),
          profiles.slice(page * 2 - 2, page * 2).map(n => ' · ' + n.cue))
        await shot('pair-' + page)
        await click('walk')
        await step(340)
        assert.equal((await state()).cast.pose, 1)
        await press('ArrowLeft')
        await click('left')
        await step(200)
        assert.equal((await state()).cast.angle, -Math.PI / 2)
        await click('smile')
        await press('ArrowRight')
        await click('right')
        await step(800)
        assert.deepEqual((await state()).cast, { page, pose: 3, angle: 0 })
        for (const [cmd, pose] of [['shy', 4], ['shock', 5]]) {
          await click(cmd)
          await step(300)
          assert.equal((await state()).cast.pose, pose)
          await shot(cmd + '-' + page)
        }
        await click('idle')
        for (let j = 0; j < 4; j++) await press('ArrowRight')
        await step()
        assert.deepEqual((await state()).cast, { page, pose: 0, angle: Math.PI })
        await shot('back-' + page, '.folio-figure, .folio-line { visibility: hidden }')
      }
    }
    await p.setViewportSize(narrow)
    await press('ArrowUp')
    await spread(2)
    await click('hold')
    await step(65)
    await shot('narrow')
    await click('cast0')
    await step()
    assert.equal((await state()).cast.page, 0)
    await buttons('.to-folio')
    await click('cast1')
    await spread(1)
    await click('close')
    await step()
    assert.equal((await state()).overlay, null)
    assert.equal(await save(), initial)
    if (variant === 'town') {
      for (let i = 0; i < 6; i++) {
        await press('j')
        assert.equal((await images()).length, 6)
        await p.locator(`[data-id="${i}"]`).click()
        await buttons('.folio-link')
        if (i === 0) await shot('diary-narrow')
        if (i === 5) await shot('diary')
        await p.locator('.folio-link').click()
        await spread(Math.floor(i / 2) + 1)
        await press('Escape')
        await step()
        if (i === 0) await p.setViewportSize(wide)
      }
      // Compare actual rendered lapel pixels in this isolated browser. A
      // hidden mesh accidentally merged into the coat would fail this test.
      const petals = () => p.evaluate(() => {
        const canvas = document.querySelector('#room')
        const c = document.createElement('canvas')
        c.width = c.height = 60
        const ctx = c.getContext('2d')
        const [x, y] = window.project_3d(0.88, 0.80, 0.23)
        ctx.drawImage(canvas, x / 100 * canvas.width - 30, y / 100 * canvas.height - 30, 60, 60, 0, 0, 60, 60)
        const pix = ctx.getImageData(0, 0, 60, 60).data
        let light = 0
        for (let j = 0; j < pix.length; j += 4)
          if (pix[j] > 174 && pix[j + 1] > 150 && pix[j + 2] > 124) light++
        return light
      })
      await p.goto(file + '?manual&cast=2', { timeout: 60000 })
      await step()
      const plain = await petals()
      await p.evaluate(() => localStorage.setItem('river.attic.v1', JSON.stringify([{ id: 1, no: 1, effects: [] }])))
      await p.reload({ timeout: 60000 })
      await step()
      const pinned = await petals()
      await shot('pin')
      assert.ok(pinned > plain + 100, 'White camellia should appear on delivery ' + [plain, pinned])
      console.log('PASS saved white camellia, light pixels', plain, '->', pinned)
    }
    // A separate browser context per map. An existing viewer of the winter
    // ending can revisit all three scenes from L, without changing a letter.
    await p.evaluate(() => {
      localStorage.setItem('river.attic.v1', JSON.stringify([1, 0, 2].map((id, i) =>
        ({ id, no: 3 - i, effects: ['wind'], stars: 3, method: 'hand', late: false }))))
      localStorage.setItem('river.cinema.v1', JSON.stringify({ seen: ['A14'], callAfter: 0 }))
    })
    await p.goto(file + '?manual&town', { timeout: 60000 })
    await step(760)
    const atQuay = await projection()
    const archive = await save()
    await press('l')
    for (const wish of [1, 0, 2]) {
      if (wish !== 1) await click('next')
      const entry = p.locator('[data-confess="' + wish + '"]')
      await entry.click()
      assert.equal((await state()).overlay, 'confess')
      const { beats, stage } = CONFESSION_SCENES[wish]
      await step(420)
      for (let j = 1; j < beats.length; j++) {
        await press('ArrowRight')
        await step(580)
      }
      await step(700)
      // The yaw can drift a little. The pier, shop front and plaza must
      // all remain in the middle, with room for two lines of subtitles.
      const mark = variant === 'town' ? [stage.x, stage.z] : [[-0.1, -2.9], [-4.85, -0.47], [0, 0.8]][wish]
      const [x, feet, top, caption] = await p.evaluate(([x, z]) => {
        const bounds = document.querySelector('#stage').getBoundingClientRect()
        const card = document.querySelector('.confess-card').getBoundingClientRect()
        return [...window.project_3d(x, 0, z), window.project_3d(x, 2.15, z)[1],
          100 * (card.top - bounds.top) / bounds.height]
      }, mark)
      assert.ok(Math.abs(x - 50) < 4 && feet < caption && top > 9 && feet - top > 40,
        'Pair outside close-up ' + [variant, wish, x, feet, top, caption])
      await shot('hug' + wish)
      if (wish === 1) await press('Escape')
      else await p.locator(wish === 0 ? '[data-confess-skip]' : '[data-confess-next]').click()
      await step()
      assert.equal((await state()).overlay, 'album')
      assert.ok(await entry.isVisible())
      assert.deepEqual(await projection(), atQuay, 'camera restored after replay')
      assert.equal(await save(), archive)
    }
    console.log('PASS', variant, 'three pairs above subtitles, letter, save and camera restored')
    await p.evaluate(() => localStorage.clear())
    await p.setViewportSize(wide)
    await p.reload({ timeout: 60000 })
    await step(700)
    await p.waitForTimeout(690)
    await shot('street')
    await shot('nameless', '#hud { visibility: hidden }')
    let before = await state()
    assert.equal(before.zone, 'town')
    const street = await projection()
    await press('c')
    await press('ArrowUp')
    await spread(3)
    await step(4300)
    await press('c')
    await step()
    sameGame(before, await state())
    assert.deepEqual(await projection(), street, 'street camera restored')
    await p.locator('[data-key="post"]').click()
    await step(5200)
    await p.waitForTimeout(680)
    before = await state()
    assert.equal(before.shop, 'post')
    assert.equal(before.residents[0].room, 'post')
    await shot('studio')
    await clearance(before.residents[0])
    const inside = await projection()
    const oldSave = await save()
    await p.locator('[data-open="cast"]').click()
    await click('cast1')
    await click('hold')
    await step(5600)
    await press('Escape')
    await step()
    sameGame(before, await state())
    assert.deepEqual(await projection(), inside, 'shop camera restored')
    assert.equal(await save(), oldSave)
    await p.locator('[data-key="npc0"]').click()
    await step(4800)
    assert.equal((await state()).overlay, 'talk')
    if (variant === 'town') {
      await p.waitForTimeout(620)
      await shot('solo')
      await p.locator('[data-duo="1"]').click()
      await p.waitForTimeout(620)
      await shot('duo')
      assert.equal(await p.locator('.duo-actor .sticker-img').count(), 2)
    }
    assert.deepEqual(errors, [])
    console.log('PASS', variant, 'portraits, album, narrow view, pause, street and shop cameras, name tag, click to talk')
  } catch (err) {
    console.error(variant, err.message, errors)
    await p.screenshot({ path: output + 'failed.png' }).catch(() => {})
    throw err
  } finally {
    await p.close()
  }
}

try {
  await inspectViewer()
  for (const [variant, dir] of Object.entries(variants)) await exercise(variant, dir)
} finally {
  await browser.close()
}
