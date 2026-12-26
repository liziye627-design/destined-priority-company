import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { openBrowser } from './quay/browser.mjs'
import { recorder } from './shifts-preview.mjs'

const variant = process.argv.includes('--quay') ? '江岸建模' : process.argv.includes('--painted') ? '千禧江岸' : ''
const base = process.env.SHIFTS_ROOT || resolve('dist', variant)
const url = pathToFileURL(resolve(base, 'index.html')).href + '?manual&shifts'
const dir = resolve('qa-captures/eight', process.env.SHIFTS_ROOT ? 'package' : variant || 'town')
mkdirSync(dir, { recursive: true })
const browser = await openBrowser()
const failures = []
async function run(legacy) {
  const p = await browser.newPage({
    viewport: legacy ? { width: 844, height: 390 } : { width: 1440, height: 810 },
    offline: true,
    acceptDownloads: true,
  })
  const label = legacy ? 'old-' : ''
  p.setDefaultTimeout(16000)
  p.on('pageerror', (e) => failures.push(e.message))
  p.on('console', (e) => {
    if (e.type() === 'error') failures.push(e.text().slice(0, 260))
  })
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) failures.push('external request ' + r.url().slice(0, 140))
  })
  const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
  const book = () => p.evaluate(() => JSON.parse(localStorage.getItem('river.shifts.v1')))
  const step = (ms = 1) => p.evaluate((ms) => window.advanceTime(ms), ms)
  const film = process.argv.includes('--film') && !legacy ? recorder(p, step) : null
  const press = async (k, ms = 1) => {
    await p.keyboard.press(k)
    await step(ms)
  }
  const button = (id) => p.locator(id.startsWith('#') || id.startsWith('[') ? id : '[data-step="' + id + '"]')
  const click = async (id, ms = 1) => {
    await button(id).click()
    await step(ms)
  }
  const spot = (id, ms = 4800) => click('[data-key="' + id + '"]', ms)
  async function shot(name) {
    await p.waitForTimeout(430)
    await p.evaluate(() =>
      Promise.all([...document.querySelectorAll('.ys-board img')].map((im) => im.decode().catch(() => null))),
    )
    const hidden = await p.evaluate(() => {
      const stage = document.getElementById('stage').getBoundingClientRect()
      return [...document.querySelectorAll('.ys-board button:enabled')]
        .filter((b) => {
          const r = b.getBoundingClientRect()
          return (
            !r.width ||
            r.left < stage.left - 2 ||
            r.right > stage.right + 2 ||
            r.top < stage.top - 2 ||
            r.bottom > stage.bottom + 2 ||
            !b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
          )
        })
        .map((b) => b.dataset.step)
    })
    await p.screenshot({ path: resolve(dir, label + name + '.png') })
    assert.deepEqual(hidden, [], label + name + ' all controls reachable')
    await film?.shot(name)
    console.log(label + name, (await state()).shifts.total + '/8')
  }
  async function verify(mode, index) {
    const s = (await state()).shifts
    assert.equal(s.mode, mode)
    assert.equal(s.index, index)
    assert.equal(s.saved, true)
  }
  async function finishCut() {
    if ((await state()).overlay === 'screening') await press('Space')
  }
  async function start(i, mode = 'work') {
    await verify('book', i)
    await click('start', 11500)
    // The real B01 and A14 reels still stop the walk when crossing the door.
    for (let k = 0; k < 3; k++) {
      await finishCut()
      if (!(await state()).shifts.route) break
      await step(11000)
    }
    await verify(mode, i)
  }
  async function doOrder(i) {
    if ((await state()).shifts.index !== i) await click('tab' + i)
    await verify('book', i)
    if (film && i === 1) {
      await click('start')
      for (let n = 0; n < 50 && !(await state()).capsule; n++) await step(120)
      await film.move(2420)
      await film.still(1.2)
    } else await click('start', 14600)
    const turn = await state()
    assert.equal(turn.capsule?.id, i - 1)
    assert.equal(turn.remaining, null)
    await click('[data-egg="accept"]', 3810)
    assert.equal((await state()).phase, 'tune')
    await finishCut()
    await spot('crank')
    await spot('needle', 10)
    for (let n = 0; n < 32 && !(await state()).players[0].working; n++) await step(190)
    const op = (await state()).players[0].working
    assert.equal(op.key, 'needle')
    await step(925 - 1000 * op.age)
    await p.mouse.click(662, 673)
    await step()
    assert.equal((await state()).phase, 'film')
    await press('Space')
    assert.equal((await state()).overlay, 'note')
    if (i === 2) await press('n')
    else await click('[data-do="workShift"]')
    await verify('work', i)
    const clock = (await state()).remaining
    await step(6100)
    assert.equal((await state()).remaining, clock)
    const moves = [
      [],
      ['e', 'ArrowRight', 'Enter'],
      ['e', 'e', 'e', 'Enter', 'Enter'],
      ['d', 'd', 'd', 'e', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'Enter'],
    ][i]
    for (const k of moves) await press(k)
    await shot('0' + i + '-action')
    await click(['', 'finish', 'cloth', 'late'][i])
    const before = await state()
    assert.equal(before.phase, 'arrange')
    assert.deepEqual(before.effects, [['', 'photo', 'flower', 'lamp'][i]])
    if (i === 2) {
      await p.reload()
      assert.equal((await state()).overlay, 'register')
      assert.equal((await state()).shifts.detail, 'cloth')
      assert.deepEqual((await state()).effects, ['flower'])
      await press('Escape')
    }
    await spot('paper')
    await spot('desk')
    await spot('wax')
    await step(1700)
    await spot('wax')
    await spot('desk')
    await spot('desk')
    assert.ok((await state()).order.sealed)
    await spot('crank')
    await finishCut()
    const posted = await state()
    assert.equal(posted.overlay, 'letter')
    assert.equal(posted.shifts.total, i * 2 - 1)
    assert.equal(posted.bonus, i === 3)
    assert.match(await p.locator('#overlay').innerText(), [/./, /下周六/, /鞋码/, /水声/][i])
    await shot('0' + i + '-letter')
    await click('[data-do="nextShift"]')
    await verify('book', i + 3)
    assert.equal((await book()).jobs[i].detail, ['', 'glass', 'cloth', 'late'][i])
  }
  async function breakfast() {
    await start(4)
    assert.equal((await state()).shop, 'noodles')
    await film?.still(1.5)
    await press('d')
    await film?.still(0.45)
    await press('e')
    await press('a')
    assert.equal((await state()).shifts.work.left, 1, 'clamp holds')
    await press('ArrowRight')
    await film?.still(0.65)
    await press('Enter')
    await click('join')
    await click('change')
    if (legacy) {
      await press('e')
      await press('d')
      await press('e')
    }
    await click(legacy ? 'gap' : 'join')
    await shot('04-print')
    await click('finish')
    await verify('receipt', 4)
    const j = (await book()).jobs
    assert.equal(j[1].kind, legacy ? 'none' : 'glass')
    assert.deepEqual(j[4], { left: legacy ? 2 : 1, right: 1, gap: legacy })
    await shot('04-reply')
    await click('call', 3600)
    const s = await state()
    assert.equal(s.cinema.id, 'B22')
    assert.equal(s.cinema.unlocked.includes('B01'), !legacy)
    assert.equal(s.letters.find((r) => r[0] === 0)[1].includes('photo'), !legacy)
    await press('Space')
    await press('n')
  }
  async function shoes() {
    await start(5)
    assert.equal((await state()).shop, 'tailor')
    await press('e')
    await press('e')
    assert.equal((await state()).shifts.work.knot, true)
    await press('Backspace')
    for (const k of [
      'ArrowRight',
      'ArrowRight',
      'e',
      'ArrowRight',
      'ArrowRight',
      'e',
      'ArrowLeft',
      'e',
      'ArrowLeft',
      'ArrowLeft',
      'e',
    ])
      await press(k)
    await click(legacy ? 'twin' : 'odd')
    await film?.still(0.7)
    for (const k of [
      'd',
      'Enter',
      'd',
      'd',
      'Enter',
      'd',
      'd',
      'Enter',
      'a',
      'Enter',
      'a',
      'a',
      'Enter',
    ].entries()) {
      const [n, key] = k
      await press(legacy ? { a: 'ArrowLeft', d: 'ArrowRight', Enter: 'e' }[key] : key)
      await film?.still(n === 12 ? 1.2 : key === 'Enter' ? 0.24 : 0.13)
      if (n === 5) await shot('05-stitch')
    }
    await click('finish')
    await verify('receipt', 5)
    assert.equal((await book()).jobs[5], legacy ? 'twin' : 'odd')
    await press('Space')
  }
  async function supper() {
    await start(6, 'pier')
    assert.equal((await state()).setting, 'quay')
    await click('listen')
    await shot('06-answer')
    const reply = legacy ? 'sit' : 'pack'
    assert.equal((await book()).answer, reply)
    if (!legacy) {
      await p.reload()
      await verify('book', 6)
      assert.equal((await state()).shifts.answer, reply)
      await start(6)
    } else await click('supper', 17880)
    await verify('work', 6)
    assert.equal((await state()).shop, 'noodles')
    for (const k of ['e', 'e', 'Enter', 'Enter']) await press(k)
    await click(legacy ? 'fish' : 'map')
    await press('Enter')
    await click('change')
    await click(legacy ? 'bowl' : 'time')
    await film?.still(0.48)
    for (let n = 0; n < (legacy ? 6 : 8); n++) {
      if (legacy) await press('Enter')
      else await p.locator('.ys-dot').click()
      await film?.still(0.14)
    }
    await shot('06-meal')
    await click('finish')
    await verify('receipt', 6)
    assert.equal((await book()).jobs[6], legacy ? 'bowl' : 'time')
    await press('Space')
  }
  async function fire() {
    await start(7, 'loft')
    await shot('07-stairs')
    if (legacy) await press('Enter', 3000)
    if (film) {
      await press('e')
      await press('Enter')
      await film.move(960)
      await press('e')
      await film.move(260)
      await press('e')
      await film.move(1670)
    } else {
      await click('go0', 2410)
      await press('e')
      await press('e')
      if (!legacy) await click('go1', 3470)
    }
    assert.equal((await state()).shifts.loft.stage, 'first')
    await shot('07-two-views')
    await film?.move(2450)
    await press('Space')
    await shot('07-choice')
    await click(legacy ? 'mirror' : 'string')
    await press('e', film ? 1 : 2370)
    assert.equal(await button('launch').count(), 0)
    await press('Enter', film ? 1 : 2350)
    await film?.move(1900)
    if (legacy) await press('Enter')
    await shot('07-ready')
    assert.deepEqual((await state()).shifts.loft.ready, [true, true])
    await click('launch', film ? 1 : 1740)
    await film?.move(1740)
    await shot('07-flower')
    await film?.move(1880)
    if (legacy) await press('Space')
    else await step(4290)
    await verify('receipt', 7)
    await press('Space')
    assert.equal((await book()).jobs[7], legacy ? 'mirror' : 'string')
  }
  async function shoot() {
    await start(8, 'loft')
    await shot('08-friends')
    await click('go1', film ? 1 : 1330)
    await press('e', film ? 1 : 1800)
    await film?.move(960)
    await press('Enter', film ? 1 : 2800)
    assert.equal(await button('launch').count(), 0)
    await click('go0', film ? 1 : 2440)
    await film?.move(2140)
    await shot('08-admit')
    await click('launch', 1210)
    await p.keyboard.down('s')
    await step(290)
    await p.keyboard.up('s')
    assert.equal((await state()).shifts.loft.stage, 'pose')
    assert.equal(await button('launch').count(), 0, 'moving away cancels shutter')
    await click('go0', 2430)
    await click('launch', 3550)
    await verify('proof', 8)
    await press('e')
    assert.equal(await button('hang').isDisabled(), true)
    await press('2')
    await verify('proof', 8)
    assert.equal((await book()).jobs[8], null)
    await press('Enter')
    assert.equal(await button('hang').isEnabled(), true)
    await press('e')
    assert.equal(await button('hang').isDisabled(), true)
    if (legacy) await press('Backspace')
    else await click('again')
    assert.equal((await book()).jobs[8], null)
    if (legacy) await press('Enter')
    await press('Space', film ? 1 : 3400)
    await film?.move(3100, 2.08)
    assert.deepEqual((await state()).shifts.consent, [false, false])
    await shot('08-consent')
    if (!legacy) {
      await click('consent1')
      await click('consent0')
    } else await click('consent0')
    if (legacy) await press('1')
    else await click('hang')
    assert.equal((await state()).shifts.total, 8)
    assert.equal((await state()).shifts.hung, !legacy)
    const [download] = await Promise.all([p.waitForEvent('download'), click('save')])
    const file = resolve(dir, label + 'family.jpg')
    await download.saveAs(file)
    assert.equal('data:image/jpeg;base64,' + readFileSync(file, 'base64'), (await book()).jobs[8].photo)
    const size = await p.locator('.ys-compare .ys-shot').evaluate(async (im) => {
      await im.decode()
      return [im.naturalWidth, im.naturalHeight]
    })
    assert.deepEqual(size, [1440, 810])
    await shot('08-end')
    await click('turn')
    await verify('morning', 8)
    await film?.still(1.4)
    await press('Enter')
    if (film) {
      await p.waitForTimeout(460)
      await film.still(0.8)
    }
    assert.equal(await button('flip1').isDisabled(), true)
    assert.equal(await p.locator('.ys-paired').count(), 0)
    await press('e')
    assert.equal(await p.locator('.ys-paired').count(), 1)
    assert.equal(await p.locator('.ys-paw').count(), legacy ? 0 : 1)
    await shot('08-morning')
    await click('read')
    assert.equal((await state()).shifts.hung, !legacy)
    await p.reload()
    await verify('book', 8)
    assert.equal((await state()).shifts.total, 8)
    assert.equal((await state()).shifts.hung, !legacy)
    await shot('08-ledger')
    await click('read')
    await click('off')
    await shot('08-loft')
    assert.equal((await state()).overlay, null)
    assert.equal((await state()).bonus, true)
    assert.equal((await state()).letters.length, 3)
    await click('[data-sp="afterShift"]')
    await verify('morning', 8)
    await click('flip0')
    await click('flip1')
    await click('off')
    await press('k')
    await shot('08-board')
    await click('[data-register]')
    await shot('08-register')
    await click('[data-shifts]')
    await verify('book', 8)
  }
  try {
    if (legacy)
      await p.addInitScript(() => {
        if (sessionStorage.getItem('imported')) return
        sessionStorage.setItem('imported', '1')
        localStorage.setItem(
          'river.attic.v1',
          JSON.stringify([0, 1, 2].map((id, n) => ({ id, no: 3 - n, effects: ['rain'], opened: true }))),
        )
      })
    await p.goto(url)
    if (!legacy) {
      await verify('intro', 0)
      await shot('00-welcome')
      await click('sleeve')
      await shot('00-outtake')
      await press('Space')
      await shot('01-ledger')
      await doOrder(1)
    } else {
      await verify('book', 4)
      assert.equal((await state()).shifts.total, 3)
      await shot('04-invited')
    }
    await breakfast()
    if (!legacy) await doOrder(2)
    await shoes()
    if (!legacy) await doOrder(3)
    await supper()
    await fire()
    await shoot()
    assert.deepEqual(failures, [])
    await film?.encode()
    console.log(
      'PASS',
      legacy ? '旧档 · 雨天三封 · 同桌 · 铜镜 · 各留一张' : '新档 · 1→4→2→5→3→6→7→8 · 打包 · 白布环 · 挂起',
    )
  } catch (err) {
    console.error(failures)
    console.error((await state().catch(() => ({})))?.shifts)
    await p.screenshot({ path: resolve(dir, label + 'failure.png') })
    throw err
  } finally {
    film?.close()
    await p.close()
  }
}
try {
  if (!process.argv.includes('--legacy')) await run(false)
  if (!process.argv.includes('--film')) await run(true)
} finally {
  await browser.close()
}
