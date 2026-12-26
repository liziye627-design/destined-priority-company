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
import { roomLabel, journal, react3DMood } from '../src/town.js'
import { byKey } from '../src/story.js'
import {
  SHOP_DETAIL_INTEL,
  getWishIntel,
  evaluateWishOutcome,
  endingCollectionSummary,
  unlockIntelClue,
} from '../src/intel.js'
import {
  ARCADE_GAMES,
  EMPLOYEE_RANKS,
  evaluateQuests,
  recordArcadeResult,
  claimQuestReward,
  pinQuest,
  noteQuestEvent,
} from '../src/quests.js'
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

test('three per-wish signature mechanics, dual-lamp co-op, sneaky 3D shop assists, handwritten slip and 3D mood reactions', () => {
  // 1. Wish 0 darkroom negative alignment + handwritten slip on delivered letter
  const g0 = createGame()
  g0.state.id = 0
  g0.state.phase = 'arrange'
  g0.state.remaining = 90
  assert.equal(g0.completeNegativeAlign(), true)
  assert.equal(g0.state.negativeAligned, true)
  assert.ok(g0.state.effects.includes('photo'))
  g0.state.effects.push('rain')
  assert.equal(evaluateWishOutcome(g0.state, { final: true }).kind, 'perfect')
  assert.equal(g0.setPlayerNote('别擦镜头了快夸她！'), '别擦镜头了快夸她！')
  g0.state.paper = true
  g0.state.wax = true
  g0.state.sealed = true
  g0.players[0].x = 1.1
  g0.players[0].z = 1.25
  g0.act(g0.players[0], g0.list().find((a) => a.key === 'crank'))
  assert.equal(g0.state.last.playerNote, '别擦镜头了快夸她！')
  assert.equal(g0.state.last.negativeAligned, true)
  assert.match(localLetterPostscript(g0.state.last), /别擦镜头了快夸她/)

  // 2. Wish 1 white camellia petal pickup & mid-air pass into wax pot!
  const g1 = createGame()
  g1.state.id = 1
  g1.state.phase = 'arrange'
  g1.state.remaining = 90
  g1.state.effects = ['flower']
  g1.state.water = 3
  g1.state.heating = 7.2
  // P0 stands at garden, P1 stands near wax stove
  g1.players[0].x = byKey.garden.ax
  g1.players[0].z = byKey.garden.az
  g1.players[1].x = byKey.wax.ax
  g1.players[1].z = byKey.wax.az
  g1.act(g1.players[0], byKey.garden)
  assert.equal(g1.players[0].held, 8, 'plucked white camellia petals')
  g1.pass(g1.players[0])
  for (let i = 0; i < 60; i++) g1.tick(1 / 60)
  assert.equal(g1.state.camelliaWax, true, 'mid-air petal pass infused molten wax pot')
  assert.equal(g1.players[0].held, null)
  assert.equal(g1.players[1].held, null)
  assert.ok(g1.state.heating < 6.2, 'camellia petals stabilized hot wax: ' + g1.state.heating)
  assert.equal(evaluateWishOutcome(g1.state, { final: true }).kind, 'perfect')

  // 3. Wish 2 slow ferry clock via bell hush
  const g2 = createGame()
  g2.state.id = 2
  g2.state.phase = 'arrange'
  g2.state.remaining = 60
  g2.players[0].x = byKey.bell.ax
  g2.players[0].z = byKey.bell.az
  g2.act(g2.players[0], byKey.bell)
  assert.equal(g2.state.clockHushed, true)
  const before = g2.state.remaining
  for (let i = 0; i < 60; i++) g2.tick(1 / 60)
  assert.ok(before - g2.state.remaining < 0.5, 'clock ticks gently at ~0.35x speed when hushed')
  g2.state.effects = ['lamp']
  assert.equal(evaluateWishOutcome(g2.state, { final: true }).kind, 'perfect')

  // 4. Dual-lamp co-op widens target zone smoothly
  const gLamp = createGame()
  gLamp.state.id = 0
  gLamp.state.phase = 'arrange'
  gLamp.players[0].x = byKey.lamp.ax
  gLamp.players[0].z = byKey.lamp.az
  gLamp.players[1].x = byKey.lamp.ax - 1.4
  gLamp.players[1].z = byKey.lamp.az
  gLamp.act(gLamp.players[0], byKey.lamp)
  gLamp.tick(0.05)
  assert.equal(gLamp.players[0].work?.duo, true)
  gLamp.players[0].work.level = 0.67 // outside solo [0.44,0.62], inside co-op [0.36,0.70]
  gLamp.release(gLamp.players[0])
  assert.ok(gLamp.state.effects.includes('lamp'), 'co-op dual-lamp widened sweet spot succeeds')

  // 5. All four 3D shop sneaky assists + 3D shy/shock mood reactions & persistence
  const gShop = createGame()
  gShop.startOutside()
  const iced = gShop.shopAssist('noodles', 'iced')
  assert.equal(iced.comedic, true)
  assert.equal(gShop.state.world.assists.noodles, false)
  assert.equal(gShop.state.world.people[5].emote?.kind, 'shock')

  const warm = gShop.shopAssist('noodles', 'warm')
  assert.equal(warm.ok, true)
  assert.equal(gShop.state.world.assists.noodles, true)
  assert.equal(gShop.state.world.people[5].emote?.kind, 'happy')

  assert.equal(gShop.shopAssist('florist').ok, true)
  assert.equal(gShop.shopAssist('post').ok, true)
  assert.equal(gShop.shopAssist('tailor').ok, true)
  assert.equal(gShop.state.world.people[0].emote?.kind, 'shy')
  assert.ok(gShop.state.world.people[0].scurryUntil > gShop.state.t)

  // Verify assists persist through journal reload
  const reloaded = createGame([], undefined, journal(gShop.state.world))
  assert.deepEqual(reloaded.state.world.assists, { noodles: true, florist: true, post: true, tailor: true })

  // Verify direct react3DMood shy scurry moves the 3D villager away
  const n0 = reloaded.state.world.people[0]
  const startX = n0.x
  assert.equal(react3DMood(reloaded.state, 0, 'shy'), true)
  for (let i = 0; i < 60; i++) reloaded.tick(1 / 60)
  assert.notEqual(n0.x, startX)
})

test('quest system tracks 13 multi-step quests, 7 arcade mini-games, rewards, pinning, rain two-to-one umbrella and rank progression', () => {
  assert.equal(ARCADE_GAMES.length, 7)
  assert.equal(EMPLOYEE_RANKS.length, 5)

  const g = createGame()
  const snap0 = evaluateQuests(g.state)
  assert.equal(snap0.totalQuests, 13)
  assert.equal(snap0.rank.level, 1)
  assert.equal(snap0.active.id, 'm1')

  // Two umbrellas in the rain -> merge shoulder-to-shoulder under ONE shared oil-paper umbrella!
  g.startOutside()
  assert.equal(g.toggleTownRain(true), true)
  assert.equal(g.state.townRain, true)
  assert.equal(g.state.sharedUmbrella, false)
  g.completeSharedUmbrella()
  assert.equal(g.state.sharedUmbrella, true)
  for (let i = 0; i < 60; i++) g.tick(1 / 60)
  const cy = g.state.world.people[0],
    lx = g.state.world.people[1]
  assert.equal(cy.room, null)
  assert.equal(lx.room, null)
  assert.ok(Math.hypot(cy.x - lx.x, cy.z - lx.z) < 0.9, 'Chen Yu and Lin Xia stand cozy together under ONE shared umbrella')
  assert.equal(evaluateQuests(g.state).list.find((q) => q.id === 's_umbrella').canClaim, true)

  // Complete all 3 steps of 晚风面馆 side quest (s_noodles): fridge detail -> noodleCook B+ -> warm soda assist!
  noteQuestEvent(g.state, 'detail', 'fridge')
  const run1 = recordArcadeResult(g.state, 'noodleCook', 820, 'S', { served: 6 })
  assert.equal(run1.isNewBest, true)
  assert.equal(run1.record.bestGrade, 'S')
  g.shopAssist('noodles', 'warm')

  const snap1 = evaluateQuests(g.state)
  const noodlesQ = snap1.list.find((q) => q.id === 's_noodles')
  assert.equal(noodlesQ.doneSteps, 3)
  assert.equal(noodlesQ.canClaim, true)
  assert.ok(snap1.newlyCompleted.some((q) => q.id === 's_noodles'))

  // Claiming reward grants XP + Wind Stamps and ranks up from Lv.1 (0 XP) -> Lv.2 (>= 120 XP)!
  const claimed = claimQuestReward(g.state, 's_noodles')
  assert.ok(claimed)
  assert.equal(claimed.xpGained, 95)
  assert.equal(claimed.stampsGained, 3)
  assert.equal(claimed.rankedUp, true)
  assert.equal(claimed.rank.level, 2)
  assert.equal(claimed.rank.title, '晚风邮差')

  // Double-claiming returns null safely
  assert.equal(claimQuestReward(g.state, 's_noodles'), null)

  // Pinning a quest switches the active tracked quest on the HUD
  pinQuest(g.state, 's_pier')
  assert.equal(evaluateQuests(g.state).active.id, 's_pier')

  // Earning 3 S-ranks unlocks the Arcade King challenge (c_arcade_s)
  recordArcadeResult(g.state, 'bouquetCraft', 900, 'S')
  recordArcadeResult(g.state, 'paperPlane', 920, 'S', { rings: 8 })
  const snap2 = evaluateQuests(g.state)
  assert.equal(snap2.list.find((q) => q.id === 'c_arcade_s').canClaim, true)
})

test('solo playMode supports mode toggle and automatic partner gramophone/paper assist', () => {
  const g = createGame()
  assert.equal(g.state.playMode, 'coop')
  assert.equal(g.setPlayMode('solo'), 'solo')
  g.setActivePlayer(0)

  // Place wish 0 into gramophone -> tune phase; Red Hat latches needle, Blue Hat auto-cranks!
  g.state.phase = 'tune'
  g.state.id = 0
  g.state.needle = true
  g.state.power = 0
  for (let i = 0; i < 420; i++) {
    g.tick(1 / 30)
    if (g.state.phase === 'film') break
  }
  assert.equal(g.state.power, 1, 'solo partner should auto-crank gramophone to 100%')
  assert.equal(g.state.phase, 'film', 'auto-crank should complete tuning into film phase')

  // In arrange phase, if breeze blows paper loose, idle solo buddy walks to Riceball to rescue it!
  g.state.phase = 'arrange'
  g.state.loose = true
  g.state.players[1].held = null
  g.state.players[1].work = null
  g.state.players[1].route = []
  for (let i = 0; i < 360; i++) {
    g.tick(1 / 30)
    if (!g.state.loose) break
  }
  assert.equal(g.state.loose, false, 'solo partner should automatically rescue loose paper from Riceball')

  // Iconic Wish 0 room combo: Rain (two separate umbrellas) -> Electric Fan (wind) blows spare umbrella away -> Shared ONE umbrella!
  g.state.id = 0
  g.state.phase = 'arrange'
  g.state.effects = []
  g.state.townRain = false
  g.state.sharedUmbrella = false
  g.state.rainHolder = null
  g.state.players[0].x = -7.25
  g.state.players[0].z = 1.85
  g.act(g.state.players[0])
  g.state.players[0].work.level = 0.52
  g.release(g.state.players[0])
  assert.ok(g.state.effects.includes('rain'), 'rain effect triggered in room')
  assert.equal(g.state.townRain, true, 'room rain turns on 3D town rain with two umbrellas')
  assert.equal(g.state.sharedUmbrella, false, 'before electric fan, they still hold two separate umbrellas')

  g.state.players[0].x = 7.25
  g.state.players[0].z = 1.8
  g.act(g.state.players[0])
  g.state.players[0].work.level = 0.74
  g.release(g.state.players[0])
  assert.ok(g.state.effects.includes('wind'), 'electric fan wind effect triggered in room')
  assert.equal(g.state.sharedUmbrella, true, 'rain + electric fan blows spare umbrella away into one shared umbrella')
  assert.equal(g.state.rainHolder, 1, 'Lin Xia warm oil-paper umbrella stays as shared umbrella')
  assert.equal(g.setPlayMode('coop'), 'coop')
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
      playerNote: '别擦镜头了快夸她！',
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
