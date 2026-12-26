import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { voiceResponse, voiceMetadata, reelAssets } from '../tools/reels/media.mjs'
import { stage, effectOf } from '../src/reels/staging.js'
import { transport, cueFor, performanceCue } from '../src/reels/voice.js'
import {
  script,
  registry,
  initial,
  restore,
  startStory,
  chooseAction,
  choosePair,
  progress,
  actionsOf,
  linesOf,
  fromGame,
  letterFacts,
} from '../src/reels/story.js'
import { places, voices } from '../src/reels/scene.js'
import { combinations } from '../src/reels/saturday.js'
import { condition } from '../src/reels/conditions.js'
import { traceRoutes } from '../tools/reels/routes.mjs'
import { collectSpeech, wishSpeech } from '../tools/reels/catalog.mjs'
import { plans } from '../tools/reels/shot-list.mjs'
import { bible, promptFor } from '../tools/reels/prompt.mjs'
import { cuts, deliveryCut, inTown, archive } from '../src/cuts.js'
import { continuation } from '../tools/reels/mini/continuity.mjs'

const routes = traceRoutes()
const labels = (s) => actionsOf(s).map((a) => a.label)
function move(s, what) {
  const a = actionsOf(s)
  const i = typeof what === 'number' ? what : a.findIndex((x) => x.label === what || x.to === what)
  assert.ok(a[i], s.at + ' 缺少 ' + what)
  const out = chooseAction(progress(s, true), i, a[i].owner)
  assert.notEqual(s.at + ' ' + s.history.length, out.at + ' ' + out.history.length)
  return out
}
const walk = (s, ...steps) => steps.reduce(move, s)
const read = (s) =>
  linesOf(s)
    .map((l) => l.text)
    .join(' ')
function replay(route) {
  assert.ok(route)
  let state = startStory(initial(), route.entry, route.mode)
  for (const step of route.path) {
    assert.equal(state.at, step.id)
    state = move(state, step.action)
  }
  return state
}
const reach = (id) => replay(routes.scenes.get(id))
test('每场每句和每个动作都有能从空档走通的实际路径，索引里的关闭动作不代寄', () => {
  assert.equal(registry.size, script.length)
  assert.deepEqual(routes.failures, [])
  let actions = 0,
    lines = 0
  for (const row of script) {
    assert.ok(places[row.place], row.id)
    assert.ok(row.page > 0 && row.page <= (row.chapter === 1 ? 38 : 30))
    const s = reach(row.id)
    assert.equal(s.at, row.id)
    assert.ok(linesOf(s).length && actionsOf(s).length)
    assert.equal(chooseAction(s, 0), s, '字幕未完，不能越过演出提交选项')
    assert.deepEqual(progress(s, true).facts, s.facts)
    assert.deepEqual(progress(s, true).history, s.history)
    assert.deepEqual(restore(JSON.parse(JSON.stringify(s))), s)
    for (const line of row.lines) {
      if (line.test) assert.ok(condition(line.test).length)
      assert.ok(linesOf(replay(routes.spoken.get(line))).includes(line), row.id + ' ' + line.text)
      lines++
    }
    for (const a of row.choices) {
      assert.ok(a.to === 'shelf' || registry.has(a.to), row.id + ' → ' + a.to)
      const at = progress(replay(routes.actions.get(a)), true),
        idx = actionsOf(at).indexOf(a)
      assert.ok(idx >= 0, row.id + ' ' + a.label)
      if (a.owner !== undefined) {
        assert.equal(chooseAction(at, idx, 1 - a.owner), at)
        assert.equal(chooseAction(at, idx), at)
      }
      const next = chooseAction(at, idx, a.owner)
      assert.equal(next.at, a.to)
      assert.deepEqual(restore(JSON.parse(JSON.stringify(next))), next)
      actions++
    }
  }
  assert.equal(routes.spoken.size, lines)
  assert.equal(routes.actions.size, actions)
})
test('重印只来自裁掉的小指，不能从正面、倒影、猫尾或第四拍凭空得到', () => {
  const s = move(reach('A06h'), '压低一指，把手也拍进来')
  const hand = walk(s, 'A08h', 'A09', 'A10', 'A12', 'B01', 'B01a', 'B02')
  assert.equal(hand.facts.old, 'hand')
  assert.ok(!actionsOf(hand).some((a) => a.to === 'B04'))
  assert.match(read(hand), /我缝的/)
  const cut = walk(s, 'A08g', 'A09', 'A11', 'A12', 'B01', 'B01a', 'B02')
  assert.equal(cut.facts.old, 'cut')
  assert.doesNotMatch(read(cut), /我缝的/)
  const once = walk(cut, 'B04', 'B05')
  assert.equal(once.facts.old, 'cut')
  assert.equal(once.facts.reprint, true)
  const again = walk(startStory(once, 'B01'), 'B01a', 'B02')
  assert.ok(!actionsOf(again).some((a) => a.to === 'B04'))
  for (const old of ['posed', 'gaze', 'glass', 'cat', 'none']) {
    const other = walk(startStory(initial(), 'B01', { old }), 'B01a', 'B02')
    assert.ok(!actionsOf(other).some((a) => a.to === 'B04' || a.to === 'B04a'))
  }
})
test('空片可补拍，换底片不丢掉手，雨水只在同框时变鱼钩，没问也能多等一拍', () => {
  const a = walk(startStory(initial(), 'A01', { rain: true }), 'A02', 0, 'A03', 'A05', 'A06', 'A06d')
  const missed = walk(a, 'A06d', 'A06d')
  assert.match(read(missed), /半卷/)
  assert.equal(missed.facts.roll.length, 0)
  const simple = walk(a, 'A06h', 0, 'A08h')
  assert.doesNotMatch(read(simple), /钓到/)
  const hook = walk(a, 'A06h', '把雨线和小指一起留在下沿', 'A06d', 'A06g', 'A07')
  assert.equal(hook.facts.negative, 'gaze')
  assert.equal(hook.facts.rainLine, false)
  const earlier = move(hook, 'A07r')
  assert.equal(earlier.facts.negative, 'hand')
  assert.equal(earlier.facts.rainLine, true)
  assert.equal(move(earlier, 'A07r').facts.negative, 'gaze')
  assert.match(read(walk(earlier, 'A07', 'A08h')), /钓到/)
  assert.equal(earlier.facts.roll.length, 2)
})
test('三乘三试样和白边各自可撤回，店主只能拍低头照，下周的事按实际寄件排', () => {
  const at = progress(reach('B07'), true)
  for (const [i, c] of combinations.entries()) {
    const left = i === 9 ? 2 : Math.floor(i / 3),
      right = i % 3
    const trial = choosePair(at, left, right, i === 9)
    assert.equal(trial.at, c.id)
    assert.equal(trial.facts.sent, '')
    assert.equal(trial.facts.pending, '')
    const back = move(trial, 'B07')
    assert.deepEqual(back.facts.positions, [left, right])
    assert.equal(back.facts.sent, '')
    const sent = move(trial, 0)
    assert.equal(sent.at, c.id + 'r')
    assert.equal(sent.facts.pending, c.next)
    const tomorrow = move(sent, 'R01')
    assert.deepEqual(
      actionsOf(tomorrow)
        .filter((x) => /^B1[89]$|^B20$/.test(x.to))
        .map((a) => a.to),
      [c.next],
    )
    assert.equal(move(restore(tomorrow), c.next).facts.sent, c.id)
  }
  const assisted = progress(move(reach('B06'), '用店主代拍的低头照'), true)
  assert.equal(choosePair(assisted, 0, 0), assisted)
  assert.equal(choosePair(assisted, 2, 0).at, 'B14')
  assert.equal(choosePair(assisted, 1, 9), assisted)
})

const mediaFile = (name) => readFileSync(new URL('../media/reels/' + name, import.meta.url))
const meta = (name) => JSON.parse(mediaFile(name + '.json'))
const timings = collectSpeech()
const library = { lines: timings }
const audioLibrary = reelAssets(false, () => '')

test('再次开门只回放所选环境音，只有陈屿按下红键才在磁带背面听见他', () => {
  const saturday = reach('B19')
  const fx = (s) =>
    linesOf(s)
      .map((l) => effectOf(registry.get(s.at), l))
      .filter(Boolean)
  for (const [i, noise] of ['ferry', 'fan', 'counter'].entries()) {
    const recorder = move(saturday, i)
    assert.deepEqual(fx(recorder), [noise])
    for (const recorded of [true, false]) {
      const after = walk(recorder, recorded ? 0 : 1, 'B23', 'B24', 'B25')
      const back = restore(JSON.parse(JSON.stringify(after)))
      assert.equal(back.at, 'B25')
      assert.deepEqual(fx(back), [noise])
      assert.equal(
        linesOf(back).some((l) => l.speaker === '陈屿' && l.text === '在。'),
        recorded,
      )
    }
  }
})

test('开场剪辑跨两次拍摄共 480 帧，避开定妆板，逐句回放和两种片长的角色一致', () => {
  const { fps, segments } = meta('edit')
  const { A01, A01short } = meta('selected')
  const { tasks } = meta('delivery_manifest')
  assert.deepEqual(A01.cues.map(c=>c.slice(2)), A01short.cues.map(c=>c.slice(2)))
  assert.deepEqual(Object.keys(meta('selected')).sort(),['A01','A01short'])
  for (const take of [A01, A01short]) {
    assert.equal(take.audioSource,'kling-native')
    assert.equal(take.sha256,createHash('sha256').update(mediaFile(take.file)).digest('hex'))
  }
  let frame = 0
  const first = []
  for (const { take, at, until, start, end } of segments) {
    const source = tasks.find((t) => t.attempt === take)
    assert.equal(source.fps, fps)
    assert.equal(at, frame)
    assert.ok(start >= source.firstSceneFrame && end > start && end <= source.seconds * fps + 1)
    assert.equal(end - start, until - at)
    if (take === 1) first.push([start, end])
    frame = until
  }
  // The river, the crowd and the camera strap in the current 20-second edit.
  // Check each cut against the original frames, not only their total length.
  assert.deepEqual(first, [[17, 35], [289, 307], [307, 320]])
  assert.equal(frame, 480)
  assert.equal(frame, A01.duration * fps)
  for (let i = 1; i <= A01.count; i++) {
    const still = mediaFile('frames/A01-' + i + '.webp')
    assert.equal(still.toString('ascii', 8, 12), 'WEBP')
  }
})

test('十五秒与二十秒开场都从江面起镜，排除反向相机、双铅笔与定妆板', () => {
  const { tasks } = meta('delivery_manifest')
  const { A01 } = meta('selected')
  assert.deepEqual(tasks.map((t) => t.firstSceneFrame), [17, 1])
  for (const [sheet, seconds] of [[meta('edit'), A01.duration], [meta('edit-15'), 15]]) {
    const { fps, segments } = sheet
    assert.equal(fps, 24)
    assert.equal(segments[0].take, 1)
    assert.equal(segments[0].start, 17)
    let frame = 0
    for (const { take, at, until, start, end } of segments) {
      const source = tasks.find((t) => t.attempt === take)
      assert.match(source.cleanSha256, /^[a-f0-9]{64}$/)
      assert.notEqual(source.cleanSha256, source.sha256)
      assert.equal(source.fps, fps)
      assert.equal(at, frame)
      assert.ok(start >= source.firstSceneFrame && end > start && end <= source.seconds * fps + 1)
      if (take === 1) assert.ok(end <= 35 || (start >= 289 && end <= 320))
      assert.equal(end - start, until - at)
      frame = until
    }
    assert.equal(frame, seconds * fps)
    let last = 0
    for (const [a,b] of sheet.cues || A01.cues) {
      assert.ok(a >= last && b > a && b <= seconds)
      last = b
    }
    assert.deepEqual((sheet.cues || A01.cues).map((c) => c.slice(2)), A01.cues.map((c) => c.slice(2)))
  }
})

test('可灵六句覆盖七个台词编号，未录对白保持字幕，无其他配音入口', () => {
  const clips = audioLibrary.lines
  assert.equal(clips.length,7)
  assert.equal(new Set(clips.map(x=>voiceMetadata(x.id).sha256)).size,6)
  assert.ok(clips.every(x=>x.source==='kling-native'))
  assert.ok(!audioLibrary.films.A01dub)
  for (const f of Object.values(audioLibrary.films)) assert.match(f.audioSource,/^kling-(native|edit)$/)
  for (const line of meta('voices/original/index').lines) {
    const item = performanceCue(audioLibrary,line.speaker,line.text)
    assert.equal(voiceMetadata(item.id).sha256,line.sha256)
    assert.ok(timings.find(x=>x.id===item.id).cues.includes(line.cue))
  }
  const ids = timings.filter(x=>x.text.includes('还没走的都来！'))
  assert.equal(voiceMetadata(ids[0].id).sha256,voiceMetadata(ids[1].id).sha256)
  const all=[...timings,...wishSpeech()]
  assert.equal(all.length,331)
  assert.equal(new Set(all.map(x=>x.id)).size,all.length)
  for (const item of all) {
    const match = performanceCue(audioLibrary,item.speaker,item.text)
    if (!match) assert.equal(voiceMetadata(item.id),undefined)
    else assert.equal(match.id,item.id)
  }
})

test('先问座位才提前知道迟来的原因，折角后不会第二次领硬币', () => {
  const short = reach('B21')
  const longer = walk(reach('B03b'), 'B03c', 'B05', 'B06', 'B07', 'B17', 'B17r', 'B21')
  assert.match(read(short), /七分钟。/)
  assert.doesNotMatch(read(short), /公用电话/)
  assert.match(read(longer), /公用电话/)
  assert.doesNotMatch(read(longer), /七分钟。/)
  for (const s of [short, longer]) {
    const page = walk(s, 'B24e', 'B26c')
    assert.equal(/越看越慢/.test(read(page)), !s.facts.asked)
    assert.equal(/小硬币/.test(read(page)), s.facts.asked)
    assert.ok(!actionsOf(move(page, 'B24e')).some((x) => x.to === 'B26c'))
  }
})
test('隔着纸幕只听电话，亲手拉开才看见报亭里的林夏，听与见分别留下追问', () => {
  const call = reach('B22')
  const art = { reels: { plates: {} } }
  for (const id of ['B22a', 'B22b']) {
    const s = move(call, id),
      seen = id === 'B22a'
    assert.deepEqual(stage(registry.get(id), art).present, [seen ? 1 : 0])
    assert.equal(/折叠凳/.test(read(s)), seen)
    assert.match(read(s), /你接着讲/)
    const detail = walk(restore(s), 'B22c', 'B26')
    assert.equal(/散架/.test(read(detail)), !seen)
    assert.equal(/绑在书包上/.test(read(detail)), seen)
    assert.equal(detail.facts.stool, seen ? 'seen' : 'heard')
  }
  assert.equal(stage(registry.get('B07'), art).drawing, true)
})
test('只有真的扶过桌子才能提笔写筷套。暂存可由蓝帽认领，拆过或退回就没有第二封', () => {
  const meal = reach('B23a')
  assert.ok(!labels(move(meal, '端去窗边并排坐')).some((x) => x.includes('亲手写')))
  const issued = walk(meal, '一人托到另一人吃完', 'B23c')
  const later = move(issued, '先留着，下一次再拆')
  const solo = (s) => move(startStory(restore(s), 'B23'), 'B24')
  const receive = move(solo(later), 'B24h')
  const open = move(receive, 'B23d')
  assert.match(read(open), /一直在底下托着/)
  for (const s of [move(open, 'B25'), move(issued, '原样退回'), move(receive, '原样退回')]) {
    assert.equal(s.facts.sleeve, 'none')
    assert.ok(!actionsOf(solo(s)).some((a) => a.to === 'B24h'))
  }
})
test('主游戏实际回信、剧场印样与自动放映档案互不代写，旅行后重印仍只一次', () => {
  const record = { no: 5, id: 0, late: true, printKind: 'cat', effects: ['rain', 'photo'] }
  const letters = [record, { no: 3, id: 0, printKind: 'glass', effects: ['photo'] }]
  const immutable = JSON.stringify(letters)
  assert.equal(letterFacts(letters).old, 'cat')
  assert.equal(letterFacts([{ ...record, printKind: 'cut' }]).old, 'posed')
  assert.equal(letterFacts([{ ...record, effects: [] }]).old, 'none')
  assert.equal(deliveryCut(record), 'A13')
  const theatrical = walk(
    reach('A06h'),
    '压低一指，把手也拍进来',
    'A08g',
    'A09',
    'A11',
    'A12',
    'B01',
    'B01a',
    'B02',
    'B04',
    'B05',
  )
  const imported = fromGame(restore(theatrical, letters), record, letters)
  assert.equal(imported.at, 'A01')
  assert.equal(imported.facts.late, true)
  assert.equal(imported.facts.rain, true)
  assert.equal(imported.facts.old, 'cat')
  assert.equal(imported.facts.stagePrint, 'cut')
  const back = walk(startStory(imported, 'B01', { old: 'cut' }), 'B01a', 'B02')
  assert.ok(!actionsOf(back).some((a) => a.to === 'B04'))
  assert.equal(fromGame(initial(), { id: 3 }).at, 'S01')
  assert.equal(fromGame(initial(), { id: 3 }, [{ id: 1, passes: 1 }]).at, 'P01')
  const log = archive({ seen: ['B01', 'B22'], callAfter: 5 }, [])
  const at = { phase: 'pick', zone: 'town', shop: 'noodles', letters }
  assert.equal(inTown('door', at, log), undefined)
  assert.equal(inTown('door', { ...at, letters: [{ no: 6, id: 2 }, ...letters] }, log), 'A14')
  assert.equal(JSON.stringify(letters), immutable)
})
test('损坏的书签不能让玩家看见虚构的约定或印样，跳过也不能替玩家选择', () => {
  const s = reach('B07')
  for (const patch of [
    { frames: -1 },
    { old: 'invisible' },
    { stagePrint: null },
    { positions: [0, 3] },
    { roll: [null] },
    { roll: [{ negative: 'cut', rainLine: false }] },
    { pending: 'B19', sent: 'B08' },
    { sent: 'B70' },
    { pending: 'R01' },
    { negative: 'cut' },
    { roll: Array(37).fill({ negative: 'posed', rainLine: false }) },
  ])
    assert.deepEqual(restore({ ...s, facts: { ...s.facts, ...patch } }), initial())
  assert.deepEqual(restore({ ...s, beat: NaN }), initial())
  assert.deepEqual(restore({ ...s, at: 'nowhere' }), initial())
  assert.equal(choosePair(s, 0, 1), s)
  const t = progress(s, true)
  assert.equal(chooseAction(t, 'toString'), t)
  assert.equal(choosePair(t, 3, 0), t)
  const assist = progress(move(reach('B06'), '用店主代拍的低头照'), true)
  assert.equal(choosePair(assist, 1, 0, true), assist)
  assert.equal(choosePair(assist, 2, 0, true).at, 'B17')
})
test('对白有独立编号，道具和界面用可灵剪辑，动作文字不分配人声', () => {
  const foley = meta('foley/index')
  const edits = meta('kling/effects')
  assert.equal(timings.length,324)
  assert.equal(Object.keys(foley).length,22)
  assert.deepEqual(Object.keys(foley).sort(),Object.keys(edits.mixes).sort())
  for (const [key, item] of Object.entries(foley)) {
    assert.equal(item.source,'kling-edit')
    assert.equal(createHash('sha256').update(mediaFile('foley/'+key+'.mp3')).digest('hex'),item.sha256)
    for (const [name] of edits.mixes[key]) assert.ok(name==='bed'||edits.cuts[name])
  }
  for (const [id, events] of Object.entries(meta('kling/films').mixes)) {
    assert.equal(meta('encore')[id].audioSource,'kling-edit')
    for (const [name] of events) assert.ok(name==='bed'||name==='river'||edits.cuts[name])
  }
  const code=readFileSync(new URL('../src/sound.js',import.meta.url),'utf8')
  assert.doesNotMatch(code,/speechSynthesis|SpeechSynthesisUtterance|createOscillator|Math\.random/)
  for (const row of script)
    for (const line of row.lines) {
      assert.equal(!!cueFor(library, line.speaker, line.text), voices.includes(line.speaker))
      const fx = effectOf(row, line)
      if (fx) {
        assert.ok(!line.speaker)
        assert.ok(foley[fx].duration > 0 && mediaFile('foley/' + fx + '.mp3').length)
      }
    }
})
test('每段镜头连续、逐句声画不越线，B21 保留条件句，已剪的 A01 用实际时码', () => {
  const used = new Set()
  for (const p of plans) {
    assert.ok(bible.locations[p.place])
    assert.ok(p.cast.length <= 2 && p.cast.every((i) => bible.characters[i]))
    assert.ok(!used.has(p.id))
    used.add(p.id)
    const prompt = promptFor(p)
    if (p.id !== 'A01') assert.doesNotMatch(prompt,/REFERENCE SHEET|左图是|右图是|首帧为单人定妆/)
    const subset = registry.get(p.scene).lines.slice(p.span[0] - 1, p.span[1])
    assert.ok(subset.length && !subset.some((x) => x.test), p.id)
    assert.deepEqual(
      p.lines.map((l) => l.slice(2)),
      subset.filter((l) => voices.includes(l.speaker)).map((l) => [l.speaker, l.text]),
    )
    let cursor = 0
    for (const [a, b, action] of p.shots) {
      assert.equal(a, cursor)
      assert.ok(b > a && prompt.includes(action))
      cursor = b
    }
    assert.equal(cursor, p.seconds)
    assert.ok(cursor >= 3 && cursor <= 45)
    cursor = 0
    for (const [a, b, s, t] of p.lines) {
      assert.ok(a >= cursor && b > a && p.shots.some(([l, r]) => l <= a && b <= r), p.id + ' ' + t)
      assert.ok(prompt.includes('说「' + t + '」'))
      if (p.id !== 'A01') {
        const position = cueFor(library, s, t)
        assert.ok(position)
        const recording = voiceMetadata(position.id)
        if (recording) assert.ok(b - a >= recording.duration, p.id + ' ' + t)
        if (!p.cast.some((i) => bible.characters[i].name === s)) assert.ok(prompt.includes('画外声 · ' + s))
      }
      cursor = b
    }
  }
  assert.deepEqual(
    plans.filter((p) => p.scene === 'B21').map((p) => p.span),
    [
      [1, 6],
      [9, 18],
      [19, 22],
    ],
  )
  const row = registry.get('A01')
  for (const film of Object.values(meta('selected'))) {
    assert.ok(mediaFile(film.file).length > 100000)
    assert.equal(film.count, row.lines.length)
    assert.equal(film.cues.length, 6)
    let last = 0
    for (const [a, b, who, text, index] of film.cues) {
      assert.ok(a >= last && a < b && b <= film.duration)
      assert.equal(row.lines[index].speaker, who)
      assert.equal(row.lines[index].text, text)
      last = b
    }
  }
})
test('15 秒版和单句样本匹配，原声角色不会自动换试读演员', () => {
  const master = meta('voices/original/index')
  const short = meta('selected').A01short
  const digest = (file) => createHash('sha256').update(mediaFile(file)).digest('hex')
  assert.equal(short.duration, 15)
  assert.deepEqual(short.cues, meta('edit-15').cues)
  assert.equal(digest(short.file), master.sha256)
  assert.equal(master.audioSha256, 'c5265fafcfd1fd88dfcb0a2875041835a0ada276cd6cf6b33ec74e7c2f703a0d')
  for (const item of [...master.lines, ...Object.values(master.samples)])
    assert.equal(digest('voices/original/' + item.file), item.sha256)
  assert.deepEqual(master.lines.map((line) => [line.speaker, line.text]), short.cues.map((x) => x.slice(2,4)))
  assert.deepEqual(Object.values(master.samples).map((x) => x.usableAsReference), [true, true, false])
  const actor = { speaker: '林夏', text: '别贴！', source: 'kling-native' }
  const guide = { speaker: '林夏', text: '车来了。你看你后面。', source: 'kokoro-guide' }
  const lib = { cast: Object.keys(master.samples), lines: [actor, guide] }
  assert.equal(performanceCue(lib, actor.speaker, actor.text), actor)
  assert.equal(performanceCue(lib, guide.speaker, guide.text), undefined)
  assert.equal(performanceCue(lib, guide.speaker, guide.text, true), undefined)
  const alt = { speaker: '店主', text: '别贴！', source: 'sound-mandarin' }
  assert.equal(performanceCue({lines:[alt]}, alt.speaker, alt.text, true), undefined)
})
test('六场连映逐段对应影片与台本，回忆只用开场原句，车站在两个入口分别接读', () => {
  const show = meta('screenings')
  const films = meta('encore')
  const source = meta('voices/original/index')
  const ids = show.program.map(p => p.id)
  assert.deepEqual(ids, ['A01', 'A03', 'A05', 'A13', 'B26a', 'P09a'])
  for (const chapter of bible.episodes)
    assert.deepEqual(ids.filter(id=>registry.get(id).chapter===chapter.chapter), chapter.screenings)
  assert.deepEqual(show.program.map(p => p.at), [0, 15, 30, 45, 57, 72])
  assert.equal(move(reach('B26'), '收起手帐').at, 'B24e')
  assert.equal(move(reach('B26'), '等她寄来描图，再比大小').at, 'B26a')
  let at = 0
  function checkBeats(beats, lines, duration) {
    assert.equal(beats[0][0], 0)
    assert.deepEqual(beats.map(b => b[1]), lines.map((_,i) => i))
    assert.ok(beats.every(([t],i) => t < duration && (!i || t > beats[i-1][0])))
  }
  for (const p of show.program) {
    const film = p.id === 'A01' ? meta('selected').A01short : films[p.id]
    assert.equal(p.at, at)
    assert.equal(p.duration, film.duration)
    assert.equal(p.frames, p.duration * show.rate)
    assert.equal(p.embeddedSha256, createHash('sha256').update(mediaFile(film.file)).digest('hex'))
    assert.ok(p.compilationCorrelation > 0.99)
    for (const [start,end,who,text] of film.cues) {
      assert.ok(start >= 0 && start < end && end <= p.duration)
      assert.ok(source.lines.some(x => x.speaker === who && x.text === text))
    }
    at += p.duration
    if (p.id === 'A01') continue
    const lines = registry.get(p.id).lines
    assert.ok(!lines.some(l => l.test))
    assert.equal(film.count, lines.length)
    assert.equal(film.sha256, p.embeddedSha256)
    assert.equal(film.masterSha256, p.masterSha256)
    assert.ok(mediaFile(film.posterFile).length > 0)
    checkBeats(film.beats, lines, p.duration)
    if (p.id === 'A13') checkBeats(film.townBeats, cuts.A13.lines, p.duration)
    if (['A13','P09a'].includes(p.id)) assert.equal(film.cues.length, 0)
  }
  assert.equal(at, show.duration)
  assert.equal(at * show.rate, show.frames)
})
test('续拍单的角色参考与台词逐一配对，保留原文、分镜时序与选择权', () => {
  const samples = meta('voices/original/index').samples
  for (const id of ['A03', 'A06h', 'A07', 'A12']) {
    const take = continuation(id)
    for (const f of take.images) assert.ok(readFileSync(new URL('../'+f, import.meta.url)).length)
    assert.deepEqual(take.lines.map(l=>l.slice(2)), plans.find(p=>p.id===id).lines.map(l=>l.slice(2)))
    for (const [i,actor] of take.actors.entries()) {
      const sample = samples[actor.name]
      assert.ok(sample.usableAsReference && sample.duration >= 5 && sample.duration <= 30)
      assert.ok(actor.reference_audio.endsWith('/'+sample.file))
      assert.ok(take.prompt.includes(actor.name+'沿用音频'+(i+1)))
    }
    assert.equal(take.shots.at(-1)[1], take.seconds)
    for (const [a,b,who,t] of take.lines) {
      assert.ok(take.actors.some(x=>x.name===who))
      assert.ok(take.shots.some(([l,r])=>l<=a && b<=r && a<b))
      assert.equal(take.prompt.split('说「'+t+'」').length, 2)
    }
  }
})
test('语音接口只读取预制片段，拒绝任意台词、写入和越界访问', async () => {
  const app = createServer(voiceResponse).listen(0, '127.0.0.1')
  try {
    await once(app, 'listening')
    const url = 'http://127.0.0.1:' + app.address().port + '/reels/voice/'
    const item = timings.find((x) => x.text === '别贴！')
    const exact = url + item.id + '.mp3'
    const r = await fetch(exact)
    assert.equal(r.status, 200)
    assert.equal(r.headers.get('content-type'), 'audio/mpeg')
    const native = mediaFile('voices/original/A01-7.mp3')
    assert.deepEqual(Buffer.from(await r.arrayBuffer()), native)
    const calls = timings.filter((x) => x.text.includes('还没走的都来！'))
    assert.equal(calls.length, 2)
    for (const call of calls) {
      const res = await fetch(url + call.id + '.mp3')
      assert.deepEqual(Buffer.from(await res.arrayBuffer()), mediaFile('voices/original/A01-9.mp3'))
    }
    const h = await fetch(exact, { method: 'HEAD' })
    assert.equal(+h.headers.get('content-length'), native.length)
    assert.equal((await h.arrayBuffer()).byteLength, 0)
    for (const name of [
      timings.find(x=>x.cues.includes('A03-2')).id+'.mp3',
      timings.find(x=>x.speaker==='店主').id+'.mp3',
      '0000000000000000.mp3',
      'test.mp3',
      '%2f..%2factors.json',
      item.id + '.mp3?text=bad',
    ]) {
      assert.equal((await fetch(url + name)).status, 404)
    }
    const post = await fetch(exact, { method: 'POST', body: 'other text' })
    assert.equal(post.status, 405)
    assert.equal(post.headers.get('allow'), 'GET, HEAD')
  } finally {
    app.closeAllConnections()
    await new Promise((done) => app.close(done))
  }
})
test('暂停、失焦、静音和切场共用媒体时钟，旧请求完成不能跳过新台词', () => {
  const seen = []
  const audio = {
    paused: true,
    duration: 3,
    currentTime: 0,
    play() {
      this.paused = false
      return Promise.resolve()
    },
    pause() {
      this.paused = true
    },
    removeAttribute() {
      this.src = ''
    },
    load() {},
  }
  let ended = 0
  const clock = transport(
    () => ended++,
    () => {},
    (movie) => seen.push(movie),
  )
  const params = { source: 'local', video: audio, duration: 3, readTime: 1.5, tail: 0 }
  clock.load(params)
  audio.currentTime = 0.65
  clock.tick(0.2)
  assert.equal(clock.status().t, 0.65)
  clock.pause(true)
  clock.suspend(true)
  clock.pause(false)
  assert.equal(audio.paused, true)
  clock.tick(10)
  assert.equal(clock.status().t, 0.65)
  clock.suspend(false)
  assert.equal(audio.paused, false)
  clock.mute(true)
  assert.equal(audio.muted, true)
  const stale = [audio.onerror, audio.onended]
  clock.load(params)
  stale.forEach((f) => f())
  assert.equal(ended, 0)
  assert.deepEqual(seen, [])
  audio.onended()
  clock.tick(0.01)
  assert.equal(ended, 1)
  clock.load(params)
  clock.tick(0.1)
  clock.tick(4.1)
  assert.deepEqual(seen, [true])
  assert.equal(clock.status().voiced, false)
  clock.tick(1.51)
  assert.equal(ended, 2)
  clock.stop()
})
test('暂停跳到第七秒时立刻清空上一句，倒回可接读，换场后丢弃旧事件', () => {
  const frames = []
  const clock = transport(() => assert.fail('暂停时不应进下一场'), t => frames.push(t))
  const video = {
    currentTime: 5.04, duration: 15, paused: true,
    play(){ this.paused = false }, pause(){ this.paused = true }, load(){}, removeAttribute(){},
  }
  const scene = {source:'A05', video, duration:15, readTime:0}
  clock.load(scene)
  clock.pause(true)
  assert.equal(frames.at(-1),5.04)
  video.currentTime=7
  video.onseeked()
  clock.tick(12)
  assert.equal(clock.status().t,7)
  assert.equal(video.paused,true)
  video.currentTime=5.04
  video.onseeked()
  assert.deepEqual(frames,[5.04,7,5.04])
  const old=video.onseeked
  clock.load(scene)
  old()
  assert.equal(clock.status().t,0)
  clock.stop()
  assert.equal(video.onseeked,null)
})
test('音频设备不走时只切换当前播放器的静音，字幕沿用片中时间，回到正常输出可以重试', () => {
  const element = {
    readyState: 4,
    paused: true,
    duration: 20,
    currentTime: 0,
    play() {
      this.paused = false
    },
    pause() {
      this.paused = true
    },
    removeAttribute() {},
    load() {},
  }
  const events = []
  const clock = transport(
    () => events.push('end'),
    () => {},
    () => events.push('error'),
    () => events.push('blocked'),
  )
  clock.load({ source: 'film', video: element, duration: 20, readTime: 0 })
  clock.tick(2.1)
  assert.equal(clock.status().blocked, true)
  assert.equal(clock.status().muted, false)
  assert.equal(element.muted, true)
  assert.equal(element.paused, false)
  assert.deepEqual(events, ['blocked'])
  element.currentTime = 6.1
  clock.tick(0.08)
  assert.equal(clock.status().t, 6.1)
  clock.load({ source: 'voice', duration: 2.6, readTime: 3.8, tail: 0.25 })
  clock.tick(2.7)
  assert.deepEqual(events, ['blocked'])
  clock.tick(0.16)
  assert.deepEqual(events, ['blocked', 'end'])
  clock.mute(false)
  clock.load({ source: 'film', video: element, duration: 20, readTime: 0 })
  assert.equal(clock.status().blocked, false)
  assert.equal(element.muted, false)
  clock.stop()
})
