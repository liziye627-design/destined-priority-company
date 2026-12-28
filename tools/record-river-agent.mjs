// The conversation is played in the game. Store the response we actually
// saw, together with the matching UI states, never a canned model reply.
import { openBrowser } from './quay/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const service = new URL(process.env.TOWN_URL || 'http://127.0.0.1:4189/')
assert.ok(['localhost', '127.0.0.1'].includes(service.hostname))
const walkOnly = process.argv.includes('--walk')
const where = resolve(
  walkOnly
    ? 'qa-captures/river-film/fan/visit'
    : process.env.RIVER_AGENT_DIR || 'qa-captures/river-film/fan/agent-new',
)
mkdirSync(where, { recursive: true })
const question = process.env.RIVER_QUESTION || '明早七点半，你最舍不得谁？'
const topic = process.env.RIVER_TOPIC || '陈屿，放下相机，和林夏拍一张吧。'
const browser = await openBrowser()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1.25 })
page.setDefaultTimeout(13000)
const cdp = await page.context().newCDPSession(page)
const trace = [],
  errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('request', (r) => {
  if (r.url().startsWith('http') && !r.url().startsWith(service.origin + '/')) errors.push('not local')
})
page.on('response', async (res) => {
  if (!res.url().endsWith('/resident') || res.status() !== 200) return
  try {
    const { mode, i, question, topic, now, trust } = res.request().postDataJSON()
    const data = await res.json()
    trace.push({ mode, i, question, topic, now, trust, data })
    console.log('model', mode, data.source, data.beats?.map((b) => b.text) || data.line || data.intent || '')
  } catch {}
})
const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()))
const step = (ms) => page.evaluate((n) => window.advanceTime(n), ms)
const stabilize = async (ms = 500) => {
  await page.waitForTimeout(ms)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.querySelectorAll('#overlay img'), (im) => im.decode().catch(() => {})))
  })
}
const snap = async (name, ms = 0) => {
  if (ms) await stabilize(ms)
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 98, fromSurface: true })
  writeFileSync(resolve(where, name + '.jpg'), Buffer.from(data, 'base64'))
}
const click = (sel) => page.locator(sel).first().click()
const walk = async (key) => {
  await click('[data-key="' + key + '"]')
  await step(5100)
  await stabilize(620)
}
const type = async (sel, str, prefix) => {
  const el = page.locator(sel)
  await el.focus()
  for (const [i, ch] of [...str].entries()) {
    await page.keyboard.insertText(ch)
    await snap(prefix + '-' + String(i).padStart(2, '0'))
  }
  assert.equal(await el.inputValue(), str)
}
const get = (sel) => page.locator(sel).innerText()
const info = { question, topic, source: 'macOS · Apple Foundation Models', trace }
const snapshot = async () => {
  const { residents, intelCount, letters, effects, phase, overlay } = await state()
  return { intelCount, chen: residents[0], lin: residents[1], letters, effects, phase, overlay }
}
try {
  await page.goto(service.href + '?manual&town&coop', { timeout: 70000 })
  assert.equal(await page.locator('body').getAttribute('data-dialogue'), 'local')
  await step(800)
  await snap('town', 600)
  if (walkOnly) {
    // A fresh trip to the same shop. This shot stops before the conversation.
    assert.equal((await state()).residents[0].room, 'post')
    await click('[data-key="post"]')
    for (let i = 0; i < 157; i++) {
      await step(1000 / 30)
      await snap('arrival-' + String(i).padStart(3, '0'))
    }
    assert.equal((await state()).shop, 'post')
    const path = resolve('river-film/public/agent')
    mkdirSync(path, { recursive: true })
    execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', [
      '-loglevel',
      'error',
      '-y',
      '-framerate',
      '30',
      '-i',
      resolve(where, 'arrival-%03d.jpg'),
      '-vf',
      'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-c:v',
      'libx264',
      '-threads',
      '4',
      '-preset',
      'fast',
      '-crf',
      '15',
      '-g',
      '30',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      '-an',
      resolve(path, 'arrival.mp4'),
    ])
    console.log('PASS arrival')
  } else {
    for (let i = 0; i < 5; i++) {
      const s = await state()
      const room = s.residents[0].room
      if ((room || null) === (s.shop || null)) break
      await walk(s.shop ? 'leave' : room)
    }
    await snap('shop')
    await walk('npc0')
    assert.equal((await state()).overlay, 'talk')
    await page.waitForFunction(() => !document.getElementById('engine')?.textContent.includes('正在'))
    await snap('hello', 600)
    await click('#askLocal')
    await snap('blank', 280)
    info.before = await snapshot()
    await type('#question', question, 'note')
    await snap('input', 120)
    await click('#sendLocal')
    await snap('wait')
    await page.waitForFunction(() => !document.getElementById('engine')?.textContent.includes('正在'))
    await snap('response', 350)
    info.after = await snapshot()
    info.solo = await get('#echo')
    info.mood = await page.locator('#dialog').getAttribute('data-mood')
    info.engine = await get('#engine')
    console.log('solo', info.engine, info.mood, info.solo, info.before.intelCount, info.after.intelCount)
    await snap('answer', 1700)
    await click('#askLocal')
    if (!(await page.locator('[data-duo]').isVisible())) await click('[data-option="ask"]')
    await click('[data-duo]')
    await snap('two', 500)
    for (let i = 0; i < 12 && !(await page.locator('[data-duo-live]').isVisible()); i++) {
      if (await page.locator('[data-interject]').count()) await click('[data-interject="0"]')
      else await click('[data-duo-next]')
      await stabilize(180)
    }
    await snap('cg', 450)
    await click('[data-duo-live]')
    await snap('talk', 400)
    await type('#duoTopicInput', topic, 'topic')
    await snap('duo-question')
    await click('#duoLiveForm button')
    await snap('duo-wait', 130)
    await page.waitForSelector('[data-duo-next]', { timeout: 52000 })
    await snap('chen', 920)
    info.duoEngine = await get('#echo')
    info.chen = await get('#says')
    console.log('duo', info.duoEngine, info.chen)
    await click('[data-duo-next]')
    await snap('lin', 900)
    info.lin = await get('#says')
    info.end = await snapshot()
    console.log('duo-2', info.lin)
    await snap('together', 1330)
    const a = trace.find((t) => t.question === question && t.mode === 'solo')
    const b = trace.find((t) => t.topic === topic && t.mode === 'duo')
    assert.equal(a?.data.source, 'local-ai')
    assert.equal(b?.data.source, 'local-ai')
    assert.equal(a.data.line, info.solo)
    assert.deepEqual(
      b.data.beats.map((x) => x.text),
      [info.chen, info.lin],
    )
    assert.deepEqual(errors, [])
    info.success = true
    console.log('PASS local-only solo + duo with matched model text and real conversation UI')
  }
} catch (e) {
  console.error(e.message?.slice(0, 490))
  console.error((await get('#overlay').catch(() => ''))?.slice(0, 420))
  await snap('failure')
  process.exitCode = 1
} finally {
  writeFileSync(resolve(where, 'evidence.json'), JSON.stringify(info, null, 2) + '\n')
  await browser.close()
}
