import { openBrowser } from './browser.mjs'
import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { validateBytes } from 'gltf-validator'
import { cameras } from '../../src/quay/cameras.js'

// Chrome can finish encoding a later texture first. Emit the final block of
// embedded images in material order to keep repeat exports byte-stable. Leave
// all mesh, accessor and animation data untouched, including their offsets.
function orderTextures(file) {
  const end = 20 + file.readUInt32LE(12)
  const doc = JSON.parse(file.toString('utf8', 20, end))
  const count = doc.images?.length || 0
  const start = doc.bufferViews.length - count
  if (!count || doc.images.every((image, i) => image.bufferView === start + i)) return file
  const views = doc.images.map((image) => doc.bufferViews[image.bufferView])
  // This exporter writes the images as the final, non-shared views.
  assert.equal(new Set(views).size, count)
  assert.ok(doc.images.every((i) => i.bufferView >= start))
  const bin = file.subarray(end + 8)
  let offset = doc.bufferViews[start].byteOffset
  const chunks = [bin.subarray(0, offset)]
  for (const [i, view] of views.entries()) {
    chunks.push(bin.subarray(view.byteOffset, view.byteOffset + view.byteLength))
    doc.images[i].bufferView = start + i
    doc.bufferViews[start + i] = { ...view, byteOffset: offset }
    const pad = (4 - (view.byteLength % 4)) % 4
    if (pad) chunks.push(Buffer.alloc(pad))
    offset += view.byteLength + pad
  }
  assert.equal(offset, bin.length)
  const json = Buffer.from(JSON.stringify(doc))
  const pad = Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)
  const head = Buffer.from(file.subarray(0, 20))
  head.writeUInt32LE(json.length + pad.length, 12)
  const result = Buffer.concat([head, json, pad, file.subarray(end, end + 8), ...chunks])
  result.writeUInt32LE(result.length, 8)
  return result
}
const out = 'art/quay'
mkdirSync(out, { recursive: true })
mkdirSync('qa-captures/model', { recursive: true })
const browser = await openBrowser()
try {
  const p = await browser.newPage()
  await p.context().setOffline(true)
  p.on('pageerror', (e) => console.error(e.stack))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') console.error(m.text().slice(0, 170))
  })
  const code = await build({
    entryPoints: ['tools/quay/export-stage.js'],
    bundle: true,
    write: false,
    format: 'iife',
  })
  await p.setContent('<meta charset="utf-8">')
  await p.addScriptTag({ content: code.outputFiles[0].text })
  const subset = process.argv.slice(2)
  const all = await p.evaluate(() => window.files)
  const index = []
  for (const key of subset.length ? subset : all) {
    assert.ok(all.includes(key))
    const result = await p.evaluate((k) => window.exportStage(k), key)
    const chunks = []
    for (let i = 0; i < result.bytes; i += 1024 * 1024) {
      chunks.push(Buffer.from(await p.evaluate((i) => window.chunk(i), i), 'base64'))
    }
    const buf = orderTextures(Buffer.concat(chunks))
    result.bytes = buf.length
    assert.equal(buf.toString('ascii', 0, 4), 'glTF')
    assert.equal(buf.readUInt32LE(4), 2)
    assert.equal(buf.readUInt32LE(8), buf.length)
    assert.ok(result.metres.every((x) => Number.isFinite(x) && x > 0 && x < (key === 'sky' ? 320 : 210)))
    assert.ok(result.meshes > 0 && result.triangles > 200 && result.colour)
    const report = await validateBytes(new Uint8Array(buf), { uri: key + '.glb', maxIssues: 50 })
    writeFileSync('qa-captures/model/' + key + '-validation.json', JSON.stringify(report, null, 2))
    if (report.issues.numErrors || report.issues.numWarnings)
      console.warn(key, report.issues.messages.slice(0, 3))
    assert.equal(report.issues.numErrors, 0)
    assert.equal(report.issues.numWarnings, 0)
    const meta = JSON.parse(buf.toString('utf8', 20, 20 + buf.readUInt32LE(12)))
    assert.ok(
      meta.images?.every((image) => !image.uri && Number.isInteger(image.bufferView)),
      key + ' embedded textures',
    )
    assert.ok(meta.buffers.every((buffer) => !buffer.uri))
    writeFileSync(out + '/' + key + '.glb', buf)
    index.push(result)
    console.log(
      key,
      (buf.length / 1048576).toFixed(2) + ' MiB',
      result.triangles + ' triangles',
      result.tracks + ' tracks',
      result.metres,
    )
  }
  if (subset.length === 0) {
    writeFileSync(out + '/index.json', JSON.stringify(index, null, 2) + '\n')
    writeFileSync(out + '/cameras.json', JSON.stringify(cameras, null, 2) + '\n')
  }
} finally {
  await browser.close()
}
