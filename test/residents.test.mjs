import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { residents } from '../src/town.js'
import { profiles } from '../src/residents/profiles.js'
import { chibiSticker } from '../src/chibi.js'

const asset = file => readFileSync(new URL('../art/residents/' + file, import.meta.url))

test('The six journal entries, transparent portraits and dialogue expressions agree', () => {
  assert.equal(profiles.length, residents.length)
  assert.equal(new Set(profiles.map(p => p.slug)).size, residents.length)
  const expressions = new Set()
  for (const { i, friend, wish } of residents) {
    assert.equal(friend, i ^ 1)
    assert.equal(wish, Math.floor(i / 2))
    const { slug } = profiles[i]
    const png = asset('portraits/' + slug + '.png')
    assert.equal(png.readUInt8(25), 6, slug + ' needs an RGBA original')
    const shadow = asset('puppets/' + slug + '.png')
    assert.equal(shadow.readUInt8(25), 6, slug + ' needs a transparent cutout')
    assert.equal(shadow.readUInt32BE(16), 1024)
    assert.equal(shadow.readUInt32BE(20), 1024)
    const webp = readFileSync(new URL('../media/portraits/' + i + '.webp', import.meta.url))
    assert.equal(webp.toString('ascii', 8, 16), 'WEBPVP8X')
    assert.ok(webp.readUInt8(20) & 0x10, slug + ' needs a transparent sprite')
    assert.equal(webp.readUIntLE(24, 3) + 1, png.readUInt32BE(16))
    assert.equal(webp.readUIntLE(27, 3) + 1, png.readUInt32BE(20))
    for (const mood of ['idle', 'happy', 'shy', 'shock']) {
      const icon = chibiSticker(i, mood)
      assert.equal(asset('expressions/' + slug + '-' + mood + '.svg').toString().trim(), icon)
      expressions.add(icon.replaceAll('cb-' + i + '-' + mood, 'filter'))
    }
  }
  assert.equal(expressions.size, residents.length * 4)
})

test('Every doll has independent, self-contained animation tracks for feet, face and keepsake', () => {
  for (const { slug, action } of profiles) {
    const file = asset('models/' + slug + '.glb')
    assert.equal(file.toString('ascii', 0, 4), 'glTF')
    assert.equal(file.readUInt32LE(8), file.length)
    const doc = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
    assert.ok(doc.images.every(img => !img.uri && Number.isInteger(img.bufferView)))
    assert.ok(doc.buffers.every(buf => !buf.uri))
    const clips = Object.fromEntries(doc.animations.map(clip =>
      [clip.name, new Set(clip.channels.map(c => doc.nodes[c.target.node].name))]))
    assert.deepEqual(Object.keys(clips), ['idle', 'walk', action, 'smile', 'shy', 'shock'])
    assert.ok(clips.walk.has('Leg_R') && clips.walk.has('Leg_L'), slug)
    assert.ok(clips[action].has('Hand_R') || clips[action].has('Hand_L'), slug)
    assert.ok(clips[action].has(action === 'draw_thread' ? 'Silk' : 'Keepsake'), slug)
    assert.ok(clips.shy.has('Blush') && clips.shock.has('Gasp') && clips.smile.has('Smile'), slug)
  }
})
