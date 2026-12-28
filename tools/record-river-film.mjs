// Capture one fresh *offline* playthrough. This runs against the ordinary
// ?shifts entry so the two-player seal, dialogue and end card can all fire.
// We only drive time, keyboard and mouse. Never seed a save or patch the game.
import { strict as assert } from 'node:assert'
import { once } from 'node:events'
import { spawn, execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { openBrowser } from './quay/browser.mjs'

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg'
// Optionally record just the live 896 x 504 theatre texture, using the same inputs.
const stageOnly = process.argv.includes('--stage')
const retry = process.argv.includes('--retry')
const local = process.argv.includes('--postscript')
const service = new URL(process.env.TOWN_URL || 'http://127.0.0.1:4189/')
if (local) assert.ok(['127.0.0.1', 'localhost'].includes(service.hostname))
const slip = process.env.RIVER_NOTE || '第47页，给他看了吗？'
const dry = local || process.argv.includes('--check')
const only = process.argv
  .find((v) => v.startsWith('--only='))
  ?.slice(7)
  .split(',')
const filter = stageOnly ? ['fan'] : only || (retry ? ['fan', 'retry'] : null)
const folder = resolve('river-film/public/play')
const qa = local
  ? resolve(process.env.RIVER_NOTE_DIR || 'qa-captures/river-film/fan/note-new')
  : resolve(
      'qa-captures/river-film/fan/' +
        (dry ? 'run-check' : stageOnly ? (retry ? 'retry-stage' : 'stage') : retry ? 'retake' : 'take'),
    )
const fps = 30
const recording = (id) => !dry && (!filter || filter.includes(id))
const filename = (id, ext) =>
  resolve(folder, (retry ? 'retry-' : '') + (stageOnly ? 'stage-' : '') + id + '.' + ext)
for (const dir of [folder, qa]) mkdirSync(dir, { recursive: true })
if (!dry) execFileSync(ffmpeg, ['-version'], { stdio: 'ignore' })
const browser = await openBrowser()
const p = await browser.newPage({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 1.25,
  offline: !local,
  acceptDownloads: true,
})
const errors = []
const ledger = {
  fps,
  source: local ? 'macOS · 本机对白' : 'dist/index.html?shifts&coop',
  dimensions: [2400, 1350],
  clips: {},
  events: [],
  checkpoints: {},
}
const fanTrace = []
const cdp = await p.context().newCDPSession(p)
p.on('pageerror', (e) => errors.push(String(e)))
p.on('request', (r) => {
  if (/^https?:/.test(r.url()) && !(local && r.url().startsWith(service.origin + '/')))
    errors.push('unexpected network request')
})
if (local)
  p.on('response', async (res) => {
    if (!res.url().endsWith('/resident') || !res.ok()) return
    const input = res.request().postDataJSON()
    if (input?.mode === 'postscript') {
      const result = await res.json()
      ledger.postscript = { input, result }
      console.log('postscript response', result)
    }
  })
const start = new Date('2026-12-27T08:00:00+08:00')
await p.clock.install({ time: start })
await p.clock.pauseAt(new Date(+start + 1000))
const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const book = () => p.evaluate(() => JSON.parse(localStorage.getItem('river.shifts.v1')))
let scene = null
let frame = 0
let out = null
let finished
let now = 0
const event = (action) => ledger.events.push({ scene, frame, action })
const step = async (ms = 1) => {
  now += ms
  // Align CSS page turns, steam and flash animations to the same capture clock.
  await p.evaluate(
    ({ ms, now }) => {
      window.advanceTime(ms)
      for (const a of document.getAnimations()) {
        if (a.playState === 'finished') continue
        if (a.startTick === undefined) {
          a.startTick = now
          a.pause()
        }
        const elapsed = now - a.startTick
        // WAAPI onfinish closes the actual doorway curtain.
        if (elapsed >= a.effect.getComputedTiming().endTime) a.finish()
        else a.currentTime = elapsed
      }
    },
    { ms, now },
  )
}
const jpg = async () =>
  Buffer.from(
    (
      await cdp.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 97,
        fromSurface: true,
        optimizeForSpeed: true,
      })
    ).data,
    'base64',
  )
// Inspect the real canvas assigned to the workshop theatre plane. Neither the
// source scene nor the game state is modified. Preserve its native update rate.
let surface
async function paperCanvas() {
  if (!surface) {
    const { result: proto } = await cdp.send('Runtime.evaluate', { expression: 'HTMLCanvasElement.prototype' })
    const { objects } = await cdp.send('Runtime.queryObjects', { prototypeObjectId: proto.objectId })
    const { result } = await cdp.send('Runtime.callFunctionOn', {
      objectId: objects.objectId,
      functionDeclaration:
        'function(){const v=this.filter(x=>x.width===896&&x.height===504);return v.length===1?v[0]:v.length}',
    })
    assert.ok(result.objectId, 'Expected one theatre texture, got ' + result.value)
    surface = result.objectId
    await cdp.send('Runtime.releaseObject', { objectId: objects.objectId })
  }
  const { result } = await cdp.send('Runtime.callFunctionOn', {
    objectId: surface,
    returnByValue: true,
    functionDeclaration: "function(){return this.toDataURL('image/jpeg',0.99).split(',')[1]}",
  })
  return Buffer.from(result.value, 'base64')
}
async function record(id, body) {
  scene = id
  frame = 0
  if (recording(id)) {
    out = spawn(
      ffmpeg,
      [
        '-hide_banner',
        '-v',
        'error',
        '-nostdin',
        '-y',
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        '-framerate',
        String(fps),
        '-i',
        'pipe:0',
        '-vf',
        'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-threads',
        '4',
        '-crf',
        '14',
        '-g',
        '30',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-colorspace',
        'bt709',
        '-movflags',
        '+faststart',
        '-an',
        resolve(qa, id + '.mp4'),
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    finished = once(out, 'exit')
  }
  await body()
  if (['fan', 'seal', 'hung'].includes(id)) {
    await p.waitForFunction(() => document.querySelector('#curtain').hidden, null, { polling: 50, timeout: 1600 })
  }
  if (out) {
    out.stdin.end()
    const [code] = await finished
    assert.equal(code, 0, id + ' encoding')
    renameSync(resolve(qa, id + '.mp4'), filename(id, 'mp4'))
    out = null
  }
  ledger.clips[id] = frame
  console.log('Clip', id, frame, 'frames')
  scene = null
  frame = 0
}
async function frames(n) {
  assert.ok(scene && n > 0)
  if (!out) {
    frame += n
    return step((n * 1000) / fps)
  }
  for (let k = 0; k < n; k++) {
    await step(1000 / fps)
    if (scene === 'fan') {
      const { special, players, effects, mistakes, zone } = await state()
      const [a, b] = players
      fanTrace.push({
        frame,
        zone,
        rain: effects.includes('rain'),
        wind: effects.includes('wind'),
        red: a.working?.key === 'rain' ? a.working.level : null,
        blue: b.working?.key === 'wind' ? b.working.level : null,
        shared: special.sharedUmbrella,
        holder: special.rainHolder,
        mistakes,
      })
    }
    const bytes = stageOnly ? await paperCanvas() : await jpg()
    if (!out.stdin.write(bytes)) await once(out.stdin, 'drain')
    frame++
  }
}
const log = async (label) => {
  const s = await state()
  const {
    phase,
    zone,
    shop,
    overlay,
    playMode,
    remaining,
    wish,
    effects,
    order,
    special,
    shifts,
    players,
    toast,
  } = s
  const result = {
    phase,
    zone,
    shop,
    overlay,
    playMode,
    remaining,
    wish,
    effects,
    order,
    special,
    shifts,
    players,
    toast,
  }
  ledger.checkpoints[label] = result
  console.log(
    label,
    phase,
    zone,
    overlay,
    shifts.mode,
    shifts.index,
    shifts.total + '/8',
    remaining?.toFixed(1) || '',
    toast,
  )
  return s
}
const shot = async (id, sel) => {
  await p.evaluate(() =>
    Promise.all(
      Array.from(document.querySelectorAll('#overlay img'))
        .filter((i) => i.src)
        .map((i) => i.decode().catch(() => null)),
    ),
  )
  await step(520)
  await log(id)
  if (!dry && !recording(id)) return
  const path = dry ? resolve(qa, id + '.jpg') : filename(id, 'jpg')
  if (sel) {
    const bounds = await p.locator(sel).first().boundingBox({ timeout: 1800 })
    assert.ok(bounds, sel)
    const clip = { ...bounds, scale: 2.2 }
    writeFileSync(
      path,
      Buffer.from(
        (await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 99, fromSurface: true, clip })).data,
        'base64',
      ),
    )
  } else if (id === 'reply1') {
    const clip = { x: 0, y: 0, width: 1920, height: 1080, scale: 1.8 }
    writeFileSync(
      path,
      Buffer.from(
        (await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 99, fromSurface: true, clip })).data,
        'base64',
      ),
    )
  } else writeFileSync(path, await jpg())
}
const click = async (sel, dt = 1) => {
  const target = sel.startsWith('[') || sel.startsWith('#') ? sel : '[data-step="' + sel + '"]'
  const box = await p.locator(target).first().boundingBox({ timeout: 2700 })
  assert.ok(box, target)
  event(target)
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await step(dt)
}
const at = (key, dt) => click('[data-key="' + key + '"]', dt)
const down = async (k) => {
  event('+' + k)
  await p.keyboard.down(k)
}
const up = async (k) => {
  event('-' + k)
  await p.keyboard.up(k)
}
const key = async (k, dt = 1) => {
  event(k)
  await p.keyboard.press(k)
  await step(dt)
}
const hold = async (k, n) => {
  await down(k)
  await frames(n)
  await up(k)
}
const skip = async () => {
  for (let n = 0; n < 8 && ['screening', 'confess'].includes((await state()).overlay); n++)
    await key((await state()).overlay === 'confess' ? 'Escape' : 'Space', 55)
}
const verify = async (mode, index) => {
  const s = (await state()).shifts
  assert.equal(s.mode, mode, 'mode at ' + index)
  assert.equal(s.index, index)
  assert.equal(s.saved, true)
}
const go = async (i, mode = 'work') => {
  await verify('book', i)
  await click('start', 11800)
  for (let n = 0; n < 4; n++) {
    await skip()
    if (!(await state()).shifts.route) break
    await step(11300)
  }
  await verify(mode, i)
}
const finishLetter = async (i) => {
  await skip()
  const r = await log('sent' + i)
  assert.equal(r.overlay, 'letter')
  assert.equal(r.shifts.total, 2 * i - 1)
  if (local) {
    await p.waitForFunction(
      () => document.querySelector('#letterPs small')?.textContent.includes('本机 AI'),
      null,
      { timeout: 23000, polling: 200 },
    )
    const { input, result } = ledger.postscript
    assert.equal(result.source, 'local-ai')
    assert.equal(input.playerNote, slip)
    assert.ok(input.facts.includes('合照、小雨、吹风'))
    const visible = await p.locator('#letterPs').innerText()
    assert.ok(visible.includes(result.line))
    console.log('local', input.facts, visible)
  }
  const copy = await p.locator('.letter').innerText()
  if (i === 1) {
    assert.match(copy, /电扇一阵晚风吹翻多余的蓝伞/)
    assert.deepEqual(r.effects, ['photo', 'rain', 'wind'])
    assert.ok(r.special.sharedUmbrella)
    assert.match(copy, /下周六，老地方吃早饭/)
    assert.equal(r.special.rainHolder, 1)
    assert.ok(r.remaining > 0)
    assert.ok(r.order.duoSeal)
    ledger.reply = copy
  }
  await shot('reply' + i)
  await key('n')
  await verify('book', i + 3)
  assert.equal((await book()).jobs[i].detail, ['', 'glass', 'cloth', 'late'][i])
}
async function first() {
  await verify('intro', 0)
  await shot('before')
  await shot('before-print', '.ys-print')
  await key('1')
  await verify('receipt', 0)
  await shot('after')
  await shot('after-print', '.ys-print')
  await key('Space')
  await verify('book', 1)
  await shot('ledger')
  await record('draw', async () => {
    await click('start')
    await frames(168)
    const s = await state()
    assert.equal(s.capsule?.id, 0)
    assert.equal(s.capsule?.stage, 'open')
  })
  await shot('capsule')
  await record('pass', async () => {
    await click('[data-egg="carry"]')
    await frames(12)
    await hold('ArrowLeft', 10)
    await hold('ArrowUp', 13)
    await frames(6)
    await key('q')
    await frames(33)
    assert.equal((await state()).players[1].held, 0)
    await key('Enter')
  })
  await skip()
  let s = await log('loaded')
  assert.equal(s.playMode, 'coop')
  assert.equal(s.phase, 'tune')
  assert.ok(s.remaining > 104)
  await record('tune', async () => {
    await frames(9)
    await hold('s', 28)
    await hold('d', 44)
    await frames(13)
    assert.deepEqual(
      (await state()).players.map((j) => j.near),
      ['needle', 'crank'],
    )
    await down('e')
    await down('Enter')
    await frames(28)
    const s = await log('both-working')
    assert.deepEqual(
      s.players.map((j) => j.working.key),
      ['needle', 'crank'],
    )
    await up('e')
    await frames(37)
    assert.equal((await state()).needle, true)
    await up('Enter')
    await step(135)
  })
  assert.equal((await state()).phase, 'film')
  await key('Space')
  await shot('request')
  await key('n')
  await verify('work', 1)
  await shot('group')
  const left = (await state()).remaining
  await key('e')
  await key('Enter')
  assert.equal((await state()).shifts.work.locks[1], false)
  await shot('miss')
  await key('ArrowRight')
  await shot('reflection')
  await key('Enter')
  assert.deepEqual((await state()).shifts.work.locks, [true, true])
  assert.equal((await state()).remaining, left)
  await shot('locked')
  await key('Space')
  assert.deepEqual((await state()).effects, ['photo'])
  // One continuous take, with both players on the shared keyboard. No street actions.
  await record('fan', async () => {
    await frames(8)
    await down('s')
    await down('ArrowDown')
    await frames(5)
    await up('s')
    await up('ArrowDown')
    await down('a')
    await down('ArrowRight')
    await frames(43)
    await up('a')
    await up('ArrowRight')
    await frames(5)
    const ready = await log('fan-stations')
    assert.deepEqual(
      ready.players.map((p) => p.near),
      ['rain', 'wind'],
    )
    await hold('e', 30)
    await frames(50)
    const before = await log('two-umbrellas')
    assert.equal(before.zone, 'room')
    assert.deepEqual(before.effects, ['photo', 'rain'])
    assert.equal(before.special.sharedUmbrella, false)
    assert.equal(before.special.rainHolder, null)
    if (retry) {
      await hold('Enter', 12)
      await frames(47)
      const miss = await log('early')
      assert.equal(miss.mistakes, before.mistakes + 1)
      assert.deepEqual(miss.effects, before.effects)
      assert.equal(miss.special.sharedUmbrella, false)
    }
    await hold('Enter', 30)
    await frames(149)
    const after = await log('one-umbrella')
    assert.equal(after.zone, 'room')
    assert.equal(after.special.sharedUmbrella, true)
    assert.equal(after.special.rainHolder, 1)
    assert.deepEqual(after.effects, ['photo', 'rain', 'wind'])
  })
  await shot('under-fan')
  if (retry || stageOnly) return
  if (local) {
    await click('[data-sp="slip"]')
    await step(400)
    await p.locator('#slipInput').fill(slip)
    await shot('slip')
    await click('#slipForm button[type=submit]')
    assert.equal((await state()).special.playerNote, slip)
  }
  await record('paper', async () => {
    await key('1')
    await at('wax')
    await frames(4)
    await key('2')
    await at('paper')
    await frames(135)
    await key('1')
    await at('wax')
    await frames(13)
    const r = await log('materials')
    assert.deepEqual(
      r.players.map((p) => p.held),
      [5, 4],
    )
    await at('desk')
    await frames(4)
    await key('2')
    await at('desk')
    await frames(87)
    const s = await state()
    assert.ok(s.order.wax && s.order.paper)
    await key('e', 5)
  })
  await record('seal', async () => {
    await frames(34)
    const s = await log('duo-seal')
    assert.ok(s.order.duoSeal)
    assert.equal(s.overlay, 'sealRitual')
    await key('Space')
    await frames(49)
  })
  await record('mail', async () => {
    await key('1')
    await at('crank')
    await frames(42)
    await step(2500)
  })
  await finishLetter(1)
}
try {
  await p.goto((local ? service.href : pathToFileURL(resolve('dist/index.html')).href) + '?shifts&coop', {
    timeout: 65000,
  })
  await first()
  if (!process.argv.includes('--first') && !retry && !stageOnly && !local) await finale()
  assert.deepEqual(errors, [])
  const receipt = JSON.stringify(ledger, null, 2) + '\n'
  writeFileSync(resolve(qa, 'record.json'), receipt)
  if (!dry && !filter && !process.argv.includes('--first')) writeFileSync(resolve(folder, 'record.json'), receipt)
  if (retry && !stageOnly && !dry && !only) writeFileSync(resolve(folder, 'retry-record.json'), receipt)
  if (!dry && fanTrace.length) {
    const before = fanTrace.find((row) => row.rain)
    const after = fanTrace.find((row) => row.wind)
    assert.equal(fanTrace.length, retry ? 379 : 320)
    assert.equal(before.frame, 91)
    assert.equal(after.frame, retry ? 230 : 171)
    assert.ok(fanTrace.every((row) => row.zone === 'room' && (row.wind && row.rain) === row.shared))
    assert.equal(after.holder, 1)
    // Only the primary take drives the public overlay. Keep the full log and letter in public/play.
    if (!retry && !stageOnly) {
      const startFrame = fanTrace.findIndex((row) => row.blue !== null)
      assert.ok(startFrame >= 0 && startFrame < after.frame)
      const levels = fanTrace.slice(startFrame, after.frame).map((row) => row.blue)
      assert.ok(levels.every((level) => Number.isFinite(level) && level >= 0 && level <= 1))
      assert.ok(fanTrace.slice(after.frame).every((row) => row.wind && row.rain && row.shared && row.holder === 1))
      writeFileSync(resolve('river-film/src/fan-cues.json'), JSON.stringify({ startFrame, levels }, null, 2) + '\n')
    }
    writeFileSync(
      filename('fan-trace', 'json'),
      JSON.stringify({ fps, frames: fanTrace, reply: ledger.reply }) + '\n',
    )
  }
  console.log('PASS', dry ? 'rehearsal' : 'capture')
} catch (e) {
  console.error(e.stack, errors)
  console.error(JSON.stringify(await log('failure')).slice(0, 1650))
  console.error((await state()).players)
  console.error((await p.locator('#overlay').innerText()).slice(0, 240))
  writeFileSync(resolve(qa, 'failure.jpg'), await jpg())
  process.exitCode = 1
} finally {
  if (out) out.stdin.end()
  await browser.close()
}

async function order(i) {
  await verify('book', i)
  await click('start', 14300)
  assert.equal((await state()).capsule?.id, i - 1)
  await click('[data-egg="accept"]', 3800)
  await skip()
  assert.equal((await state()).phase, 'tune')
  await at('crank', 4600)
  await at('needle', 10)
  for (let n = 0; n < 40 && !(await state()).players[0].working; n++) await step(170)
  const op = (await state()).players[0].working
  assert.equal(op?.key, 'needle')
  await step(945 - 1000 * op.age)
  event('release needle')
  await p.mouse.click(880, 897)
  await step(1)
  assert.equal((await state()).phase, 'film')
  await key('Space')
  await key('n')
  await verify('work', i)
  await record('job' + i, async () => {
    await frames(18)
    for (const k of i === 2
      ? ['e', 'e', 'e', 'Enter', 'Enter']
      : ['d', 'd', 'd', 'e', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'Enter']) {
      await key(k)
      await frames(i === 2 ? 13 : 10)
    }
    await frames(27)
    await click(i === 2 ? 'cloth' : 'late')
  })
  assert.deepEqual((await state()).effects, [i === 2 ? 'flower' : 'lamp'])
  const act = async (target, ready) => {
    await at(target)
    for (let n = 0; n < 35; n++) {
      await step(190)
      const s = await state()
      if (ready(s)) return
    }
    await log('timeout-' + target)
    throw Error('Could not complete ' + target)
  }
  await key('1')
  await act('paper', (s) => s.players[0].held === 4)
  await act('desk', (s) => s.order.paper)
  await act('wax', (s) => s.order.heating >= 3.1)
  await key('e')
  assert.equal((await state()).players[0].held, 5)
  await act('desk', (s) => s.order.wax)
  await key('e', 550)
  assert.ok((await state()).order.sealed)
  if ((await state()).overlay === 'sealRitual') await key('Escape')
  await at('crank', 4800)
  await finishLetter(i)
}
async function finale() {
  await shot('invitation')
  await verify('book', 4)
  await click('start')
  for (let k = 0; k < 60; k++) {
    await step(150)
    await skip()
    if ((await state()).zone === 'town') break
  }
  assert.equal((await state()).zone, 'town')
  await record('town', async () => {
    await frames(143)
    await skip()
    await frames(42)
  })
  for (let k = 0; k < 4 && (await state()).shifts.mode !== 'work'; k++) {
    await skip()
    await step(11300)
  }
  await verify('work', 4)
  assert.equal((await state()).shop, 'noodles')
  await record('breakfast', async () => {
    await frames(26)
    for (const k of ['d', 'e', 'ArrowRight', 'Enter']) {
      await key(k)
      await frames(22)
    }
    await click('join')
    await frames(51)
  })
  await shot('soda')
  await click('finish')
  assert.deepEqual((await book()).jobs[4], { left: 1, right: 1, gap: false })
  await shot('tripod')
  await key('Space')
  await order(2)
  await go(5)
  assert.equal((await state()).shop, 'tailor')
  await key('e')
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
    await key(k)
  await click('odd')
  await record('tailor', async () => {
    await frames(15)
    for (const k of ['d', 'Enter', 'd', 'd', 'Enter', 'd', 'd', 'Enter', 'a', 'Enter', 'a', 'a', 'Enter']) {
      await key(k)
      await frames(k === 'Enter' ? 12 : 7)
    }
    await frames(24)
  })
  await click('finish')
  assert.equal((await book()).jobs[5], 'odd')
  await shot('loops')
  await key('Space')
  await order(3)
  await go(6, 'pier')
  await shot('pier')
  await click('listen')
  assert.equal((await book()).answer, 'pack')
  await shot('answer')
  await click('supper', 15800)
  for (let k = 0; k < 4 && (await state()).shifts.mode !== 'work'; k++) {
    await skip()
    await step(11000)
  }
  await verify('work', 6)
  await record('supper', async () => {
    await frames(14)
    for (const k of ['e', 'e', 'Enter', 'Enter']) {
      await key(k)
      await frames(10)
    }
    await click('map')
    await frames(12)
    for (let n = 0; n < 6; n++) {
      await key('Enter')
      await frames(9)
    }
    await frames(24)
  })
  await click('finish')
  await verify('receipt', 6)
  assert.equal((await book()).jobs[6], 'map')
  await shot('clip')
  await key('Space')
  await shot('locker')
  await go(7, 'loft')
  await record('crank', async () => {
    await frames(36)
    await key('e')
    await frames(3)
    await key('Enter')
    await frames(33)
    await key('e')
    await frames(11)
    await key('e')
    await frames(10)
  })
  await record('split', async () => {
    assert.equal((await state()).shifts.loft.stage, 'first')
    await frames(112)
    await key('Space')
  })
  await shot('choice')
  assert.equal((await state()).shifts.loft.stage, 'choice')
  await record('string', async () => {
    await key('1')
    await frames(12)
    await key('e')
    await frames(4)
    await key('Enter')
    await frames(78)
    assert.deepEqual((await state()).shifts.loft.ready, [true, true])
    await key('Space')
    await frames(147)
  })
  await step(1300)
  await verify('receipt', 7)
  assert.equal((await book()).jobs[7], 'string')
  await shot('promise')
  await key('Space')
  await shot('lastday')
  await go(8, 'loft')
  await record('rig', async () => {
    await frames(48)
    await key('e')
    await frames(12)
    await key('Enter')
    await frames(33)
    assert.equal((await state()).shifts.loft.stage, 'pose')
    await key('Enter')
    await frames(12)
    await key('e')
    await frames(62)
    assert.deepEqual((await state()).shifts.loft.ready, [true, true])
  })
  await record('wait', async () => {
    await key('Space')
    await frames(36)
    await hold('s', 13)
    const paused = await log('interrupted')
    assert.equal(paused.shifts.loft.stage, 'pose')
    assert.equal(await p.locator('[data-step="launch"]').count(), 0)
    await frames(30)
    await key('e')
    await frames(38)
    assert.deepEqual((await state()).shifts.loft.ready, [true, true])
  })
  await record('shutter', async () => {
    await frames(15)
    await key('Space')
    await frames(95)
  })
  await verify('proof', 8)
  assert.deepEqual((await state()).shifts.consent, [false, false])
  await record('consent', async () => {
    await frames(19)
    await key('e')
    await frames(26)
    assert.ok(await p.locator('[data-step="hang"]').isDisabled())
    assert.equal((await book()).jobs[8], null)
    await key('Enter')
    await frames(36)
    assert.ok(await p.locator('[data-step="hang"]').isEnabled())
    await key('2')
    await frames(33)
  })
  assert.equal((await state()).shifts.total, 8)
  assert.equal((await state()).shifts.hung, true)
  const [file] = await Promise.all([p.waitForEvent('download'), click('save')])
  const family = recording('family') ? filename('family', 'jpg') : resolve(qa, 'family.jpg')
  await file.saveAs(family)
  assert.equal((await book()).jobs[8].photo, 'data:image/jpeg;base64,' + readFileSync(family, 'base64'))
  await shot('end')
  await click('turn')
  await record('paw', async () => {
    await frames(17)
    await key('Enter')
    await frames(21)
    await key('e')
    await frames(60)
  })
  assert.equal(await p.locator('.ys-paw').count(), 1)
  await shot('morning')
  await click('off')
  await record('hung', async () => {
    await frames(105)
  })
  await p.reload({ timeout: 60000 })
  const s = await log('reload')
  assert.equal(s.shifts.total, 8)
  assert.equal(s.shifts.hung, true)
  assert.equal(s.letters.length, 3)
  await shot('complete')
}
