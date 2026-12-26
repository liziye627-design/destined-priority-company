import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { validateBytes } from 'gltf-validator'
import { profiles } from '../src/residents/profiles.js'
import { openBrowser } from './quay/browser.mjs'
const street = process.argv.includes('--residents')
const browser = await openBrowser()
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
  await p.context().setOffline(true)
  await p.setContent(street ? '<canvas data-residents></canvas>' : '<canvas></canvas>')
  await p.addScriptTag({ content: code.outputFiles[0].text })
  const output = street ? 'art/residents/models' : 'art/cast'
  const names = street ? profiles.map((p) => p.slug) : ['red', 'blue', 'riceball']
  mkdirSync(output, { recursive: true })
  for (const [i, name] of names.entries()) {
    const model = await p.evaluate(async (i) => window.castFile(i), i)
    const glb = Buffer.from(model.buf, 'base64')
    assert.equal(glb.toString('ascii', 0, 4), 'glTF')
    assert.equal(glb.readUInt32LE(8), glb.length)
    if (street) {
      assert.deepEqual(model.animations, ['idle', 'walk', profiles[i].action, 'smile', 'shy', 'shock'])
      assert.ok(model.fitted, name + ' missing limbs or props')
      const { issues } = await validateBytes(new Uint8Array(glb), { uri: name + '.glb', maxIssues: 100 })
      assert.equal(issues.numErrors + issues.numWarnings, 0,
        JSON.stringify(issues.messages.filter(m => m.severity < 2).slice(0, 4)))
    } else {
      assert.deepEqual(model.animations, i === 2 ? ['nap', 'purr'] : ['idle', 'walk', 'wind', 'hold', 'smile'])
      assert.ok(i === 2 || model.slot)
    }
    assert.ok(model.size.every((n) => n > 0 && Number.isFinite(n)))
    writeFileSync(output + '/' + name + '.glb', glb)
    for (const dir of street ? ['front', 'side', 'back', 'gesture'] : ['front', 'side', 'back']) {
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
