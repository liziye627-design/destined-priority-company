import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const chrome =
  process.env.CHROME_PATH ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
  ].find((f) => existsSync(f))
const browser = await chromium.launch({ executablePath: chrome, args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage()
  const code = await build({
    entryPoints: ['tools/model-stage.js'],
    bundle: true,
    write: false,
    format: 'iife',
  })
  p.on('pageerror', (e) => console.error(e))
  p.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  await p.setContent('<canvas></canvas>')
  await p.addScriptTag({ content: code.outputFiles[0].text })
  const output = 'art/cast'
  mkdirSync(output, { recursive: true })
  for (const [i, name] of ['red', 'blue', 'riceball'].entries()) {
    const model = await p.evaluate(async (i) => window.castFile(i), i)
    const glb = Buffer.from(model.buf, 'base64')
    assert.equal(glb.toString('ascii', 0, 4), 'glTF')
    assert.equal(glb.readUInt32LE(8), glb.length)
    assert.deepEqual(model.animations, i === 2 ? ['nap', 'purr'] : ['idle', 'walk', 'wind', 'hold', 'smile'])
    assert.ok(model.size.every((n) => n > 0 && Number.isFinite(n)))
    assert.ok(i === 2 || model.slot)
    writeFileSync(output + '/' + name + '.glb', glb)
    for (const dir of ['front', 'side', 'back']) {
      const url = await p.evaluate((args) => window.castPng(...args), [i, dir])
      writeFileSync(output + '/' + name + '-' + dir + '.png', Buffer.from(url.split(',')[1], 'base64'))
    }
    console.log(
      name,
      model.animations,
      model.size.map((v) => v.toFixed(3)),
      glb.length,
    )
  }
} finally {
  await browser.close()
}
