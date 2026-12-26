import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { wishes } from '../src/story.js'
import { cuts, openingCut } from '../src/cuts.js'
import { gameRules } from '../src/reels/main-rules.js'
import { bible, promptFor } from '../tools/reels/prompt.mjs'
import { plans } from '../tools/reels/shot-list.mjs'
import { continuation } from '../tools/reels/mini/continuity.mjs'
import { wishFilms } from '../tools/reels/mini/wishes.js'

const base = new URL('../media/reels/', import.meta.url)
const read = key => readFileSync(new URL(key, base))
const hash = key => createHash('sha256').update(read(key)).digest('hex')

test('三封心愿按实际留声机顺序放映，单片、原旁白与备用画面一一对应', () => {
  const sheet = JSON.parse(read('wishes/manifest.json'))
  assert.deepEqual(sheet.program.map(f => f.key), ['mirror','flower','moon'])
  assert.deepEqual(sheet.program.map(f => f.at), [0,20,32])
  let at = 0
  for (const [id, item] of sheet.program.entries()) {
    const wish = wishes[id], film = wishFilms[item.key]
    const stem = 'wishes/' + item.key
    assert.equal(item.name, wish.title)
    assert.equal(item.at, at)
    assert.equal(item.duration, wish.seconds)
    assert.equal(item.frames, wish.seconds * sheet.rate)
    assert.deepEqual(item.cues, film.cues)
    assert.deepEqual(item.cues.map(([t,,who,line])=>[t,who,line]), wish.scenes.map(([t,line])=>[t,wish.from,line]))
    assert.ok(item.compilationCorrelation > .985)
    assert.equal(hash(stem + '.mp4'), item.sha256)
    assert.equal(hash(stem + '.m4a'), item.narrationSha256)
    assert.equal(hash(stem + '-frames.webp'), item.fallbackSha256)
    assert.ok(read(stem + '-cover.webp').length > 1000)
    const rule = gameRules.find(([what])=>what===wish.name+'的心愿')
    assert.ok(rule[1].includes(cuts[openingCut({id})].title))
    assert.match(rule[1], /调准唱针、摇满发条/)
    assert.equal(rule[2],'《'+wish.title+'》'+wish.seconds+' 秒')
    at += item.duration
  }
  assert.equal(at, sheet.duration)
  assert.equal(at * sheet.rate, sheet.frames)
})
test('续拍同一画风，原画只在场内使用，保留历史开场的实际提示词', () => {
  const visual = bible.continuity.visual
  assert.match(visual, /二次元/)
  assert.match(visual, /禁止.*剪纸.*皮影/)
  for (const cut of plans) assert.equal(promptFor(cut).includes(visual), cut.id !== 'A01', cut.id)
  for (const id of ['A03','A06h','A07','A12']) assert.ok(continuation(id).prompt.includes(visual))
  const notes = read('anime/原画提示词.md').toString()
  const links = [...notes.matchAll(/\]\(([^)]+)\)/g)].map(m=>m[1])
  for (const url of links) assert.ok(existsSync(new URL('anime/'+url,base)),url)
  const titles = [...notes.matchAll(/^### \d+　.*?\]\(([a-z-]+)\.png\)/gm)].map(m=>m[1])
  assert.equal(new Set(titles).size,25)
  for (const film of Object.values(wishFilms)) for (const cel of film.art) assert.ok(titles.includes(cel),cel)
  const encore=JSON.parse(read('encore.json'))
  const shot=encore.A05.shots.find(([start,end])=>start<=7&&7<end)
  assert.match(shot[2], /陈屿.*取景.*林夏/)
  assert.ok(shot[1] <= 7.5)
  assert.match(encore.P09a.mode, /烟花/)
})
