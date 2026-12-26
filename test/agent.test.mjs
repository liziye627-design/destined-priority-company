import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createGame } from '../src/game.js'
import {
  castPersona,
  bondInfo,
  colleagues,
  duoLiveTopics,
  duoCgMeta,
} from '../src/dialogue.js'
import {
  getUnlockedClues,
  unlockClue,
  askResidentAgent,
  askDuoBanterAgent,
  localAmbientThought,
  localLetterPostscript,
  offlineResidentDecision,
  applyResidentDecision,
} from '../src/agent.js'
import { roomLabel } from '../src/town.js'
import {
  SHOP_DETAIL_INTEL,
  getWishIntel,
  evaluateWishOutcome,
  endingCollectionSummary,
  unlockIntelClue,
} from '../src/intel.js'
import { startDialogue } from '../tools/local-dialogue.mjs'

test('character persona bible, bond tiers, clues and colleague dossiers are complete', () => {
  assert.equal(castPersona.length, 6)
  assert.equal(colleagues.length, 3)
  assert.equal(duoCgMeta.length, 3)
  for (let i = 0; i < 6; i++) {
    const p = castPersona[i]
    assert.ok(p.habit.length > 5)
    assert.ok(p.workshopTip.length > 10)
    assert.equal(p.clues.length, 3)
    assert.ok(p.quickPrompts.length >= 2)
  }
  assert.equal(bondInfo(0).label, '初识街坊')
  assert.equal(bondInfo(3).tipUnlocked, true)
  assert.equal(bondInfo(8).hearts, 4)
  for (const pair of [0, 1, 2]) {
    assert.ok(duoLiveTopics[pair].length >= 3)
  }
})

test('offline character agent unlocks secret clues, updates bond and remembers turns', async () => {
  const g = createGame()
  const n = g.state.world.people[0]
  assert.equal(getUnlockedClues(g.state.world, 0).filter((c) => c.unlocked).length, 0)

  const r1 = await askResidentAgent(g.state, n, { question: '去年夏天渡船窗玻璃上到底拍到了什么倒影？' })
  assert.ok(r1.line.length >= 10)
  assert.ok(['shy', 'shock', 'warm', 'happy', 'ask', 'idle'].includes(r1.mood))
  assert.equal(r1.unlockedClue?.id, 'c0_glass')
  assert.ok(n.trust >= 2)
  assert.equal(getUnlockedClues(g.state.world, 0).filter((c) => c.unlocked).length, 1)

  // Workshop craft hint query returns actionable guidance
  const r2 = await askResidentAgent(g.state, g.state.world.people[2], { question: '阁楼造景有什么秘籍攻略吗？' })
  assert.match(r2.line, /小象浇花/)
  assert.ok(r2.suggestions.length >= 2)
})

test('offline duo banter agent handles curated and custom topics with clue discovery', async () => {
  const g = createGame()
  const res = await askDuoBanterAgent(g.state, 2, { topic: '追问码头最边上那盏暖黄灯的秘密' })
  assert.equal(res.beats.length, 2)
  assert.equal(res.beats[0].who, 5)
  assert.equal(res.beats[1].who, 4)
  assert.equal(res.unlockedClue?.id, 'c4_lamp')
  assert.ok(g.state.world.people[4].trust >= 1)

  const custom = await askDuoBanterAgent(g.state, 0, { topic: '今晚江风配热干面怎么样' })
  assert.equal(custom.beats.length, 2)
  assert.match(custom.beats[0].text, /热干面/)
  assert.ok(unlockClue(g.state, 1, 'c1_page47'))
  assert.equal(unlockClue(g.state, 1, 'c1_page47'), null)
})

test('ambient town thoughts and letter postscripts react to real game state', () => {
  const g = createGame()
  g.state.linked = true
  const thought = localAmbientThought(g.state, g.state.world.people[0])
  assert.match(thought.line, /彩虹/)

  const ps = localLetterPostscript({
    id: 0,
    duoSeal: true,
    rescued: true,
    linked: false,
    late: false,
    method: 'post',
    effects: ['rain'],
  })
  assert.match(ps, /同心双印/)
  assert.match(ps, /爪印/)
})

test('residents live inside matching 3D shops and autonomous decisions steer room transitions', () => {
  const g = createGame()
  const p = g.state.world.people
  assert.deepEqual(
    p.map((n) => n.room),
    ['post', null, 'florist', 'tailor', null, 'noodles'],
  )
  assert.equal(roomLabel('noodles'), '晚风面馆')
  assert.equal(roomLabel(null), '江岸渡口')

  // Ambient thought inside noodles reflects Xu Zhi waiting by the window
  const noodleThought = localAmbientThought(g.state, p[5])
  assert.match(noodleThought.line, /热面/)

  // When hot noodles are served, Zhou Ye autonomously decides to visit the noodle shop!
  g.state.servedAt = 2
  const dec = offlineResidentDecision(g.state, p[4])
  assert.equal(dec.room, 'noodles')
  assert.ok(applyResidentDecision(g.state, p[4], dec, 30))
  for (let i = 0; i < 60 * 14; i++) g.tick(1 / 60)
  assert.equal(p[4].room, 'noodles', 'Zhou Ye walked from pier doorway into the 3D noodle shop')
})

test('optional Heart Intel (心意信息素) unlocks Perfect & Comedic Mishap branches and updates Ending Atlas', () => {
  const cues = []
  const g = createGame([], (k, data) => cues.push([k, data]))

  // 1. Without intel, direct play on Wish 0 gives a warm sincere ending
  g.state.id = 0
  g.state.phase = 'arrange'
  g.state.effects = ['rain', 'lamp', 'photo']
  assert.equal(evaluateWishOutcome(g.state, { final: true }).kind, 'sincere')

  // 2. Comedic mishap triggers with wind alone (no rain/photo), even without intel!
  g.state.effects = ['wind']
  const mishap = evaluateWishOutcome(g.state, { final: true })
  assert.equal(mishap.kind, 'mishap')
  assert.match(mishap.title, /乌龙/)
  assert.match(mishap.letter, /第 47 页/)

  // 3. Capturing shop detail intel (e.g. noodles fridge "许知那瓶别冰") unlocks Wish 2 Perfect Ending + CG!
  const spec = SHOP_DETAIL_INTEL.fridge
  assert.ok(unlockIntelClue(g.state, spec.npcId, spec.clueId))
  assert.equal(getWishIntel(g.state.world, 2).length, 1)
  g.state.id = 2
  g.state.effects = ['lamp', 'photo']
  const perfect = evaluateWishOutcome(g.state, { final: true })
  assert.equal(perfect.kind, 'perfect')
  assert.equal(perfect.cg, 'pair2')
  assert.match(perfect.title, /隐藏完美结局/)

  // 4. Delivering actually records the ending into the Ending Atlas and unlocks the Duo CG tag!
  g.state.paper = true
  g.state.wax = true
  g.state.sealed = true
  g.players[0].x = 1.1
  g.players[0].z = 1.25
  g.act(g.players[0], g.list().find((a) => a.key === 'crank'))
  assert.equal(g.state.phase, 'letter')
  assert.equal(g.state.last.outcome, 'perfect')
  assert.equal(g.state.last.cg, 'pair2')
  assert.ok(g.state.world.duos.includes('pair2:perfect'))
  const atlas = endingCollectionSummary(g.state.world)
  assert.equal(atlas.rows[2].perfect, true)
  assert.ok(atlas.count >= 1)
})

test('warm macOS FoundationModels daemon handles solo, duo, thought and postscript modes when available', async (t) => {
  const handler = startDialogue()
  if (!handler) {
    t.skip('on-device Apple Foundation Models unavailable in this environment')
    return
  }
  const srv = createServer((req, res) => handler(req, res))
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve))
  const { port } = srv.address()
  const url = `http://127.0.0.1:${port}/resident`
  const post = async (body) => {
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: `http://127.0.0.1:${port}`,
      },
      body: JSON.stringify(body),
    })
    assert.equal(r.status, 200)
    return r.json()
  }
  try {
    const solo = await post({
      mode: 'solo',
      i: 0,
      intent: '在调相机',
      trust: 3,
      recent: '林夏明早要坐车离开江城。',
      now: '轮渡还在江上。实习生走近了。',
      line: '我把最后一格胶片留到了今天。',
      question: '你紧张得一直擦镜头，最想和林夏说什么？',
    })
    assert.ok(solo.line && /[\u4e00-\u9fff]/.test(solo.line), 'solo returned Chinese line: ' + JSON.stringify(solo))
    assert.equal(solo.source, 'local-ai')
    assert.ok(['idle', 'happy', 'shy', 'shock', 'warm', 'ask'].includes(solo.mood))

    const duo = await post({
      mode: 'duo',
      pair: 0,
      topic: '聊聊谁先偷偷把对方拍进胶卷或画进画册',
      now: '江风吹过晚风镇，桥灯亮了。',
    })
    assert.equal(duo.beats?.length, 2, 'duo returned 2 beats: ' + JSON.stringify(duo))
    assert.equal(duo.beats[0].who, 0)
    assert.equal(duo.beats[1].who, 1)
    assert.equal(duo.source, 'local-ai')

    const thought = await post({
      mode: 'thought',
      i: 2,
      intent: '在理花束',
      now: '白山茶刚开。',
    })
    assert.ok(thought.line && thought.line.length <= 26, 'thought returned concise line: ' + JSON.stringify(thought))

    const ps = await post({
      mode: 'postscript',
      i: 1,
      facts: '阁楼造景：小雨、花灯；小雨与花灯让江面出现彩虹；橘猫饭团叼回了飞走的信纸',
    })
    assert.ok(ps.line && /[\u4e00-\u9fff]/.test(ps.line), 'postscript returned warm line: ' + JSON.stringify(ps))

    const dec = await post({
      mode: 'decide',
      i: 4,
      room: 'quay',
      partnerRoom: 'noodles',
      events: '晚风面馆刚煮好热面；江边风很轻。',
      recent: '许知正在面馆靠窗等面。',
    })
    assert.ok(dec.intent && /[\u4e00-\u9fff]/.test(dec.intent), 'decide returned intent: ' + JSON.stringify(dec))
    assert.ok([null, 'noodles', 'florist', 'post', 'tailor'].includes(dec.room), 'valid room: ' + JSON.stringify(dec))
    assert.equal(dec.source, 'local-ai')
  } finally {
    srv.close()
    handler.close?.()
  }
})
