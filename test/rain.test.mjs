import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame } from '../src/game.js'
import { askResidentAgent, localAmbientThought, offlineResidentDecision } from '../src/agent.js'
import { orderSave, restoreOrder } from '../src/order-save.js'
import { evaluateQuests, claimQuestReward } from '../src/quests.js'
import { canTake, pairDistance, isRaining } from '../src/rain.js'
import { startTag, pressTag, describeTag, inReach } from '../src/umbrella-tag.js'

function run(game, seconds, inputs) {
  for (let i = 0; i < Math.round(seconds * 60); i++) game.tick(1 / 60, inputs)
}
function street() {
  const g = createGame()
  g.startOutside()
  return g
}
function duel() {
  const g = street()
  assert.equal(startTag(g.state), true)
  g.toggleTownRain(true)
  run(g, 0.7)
  return g
}
function quest(s) {
  return evaluateQuests(s).list.find((q) => q.id === 's_umbrella')
}

test('the two residents keep their approach sides and the umbrella holder crosses the larger gap', () => {
  for (const left of [0, 1]) {
    const g = street(),
      s = g.state
    const [a, b] = s.world.people
    Object.assign(a, { room: null, x: left ? 6.4 : 2, z: 0 })
    Object.assign(b, { room: null, x: left ? 2 : 6.4, z: 0 })
    const separated = () => s.world.people[1 - left].x - s.world.people[left].x
    g.toggleTownRain(true)
    for (let i = 0; i < 240; i++) {
      g.tick(1 / 60)
      assert.ok(separated() > 1.9)
    }
    for (const who of [0, 1]) {
      const x = [a.x, b.x]
      assert.ok(g.borrowUmbrella(who))
      run(g, 3)
      assert.ok(separated() > 0.77 && separated() <= 1.04)
      assert.ok(Math.abs(s.world.people[1 - who].x - x[1 - who]) > 1.1)
      assert.ok(Math.abs(s.world.people[who].x - x[who]) < 0.55)
      g.giveBackUmbrella()
      run(g, 2)
    }
  }
})

test('street dialogue knows who is wet, who kept the umbrella and when it was returned', async () => {
  const g = street(),
    s = g.state
  g.toggleTownRain(true)
  run(g, 5)
  for (const who of [0, 1]) {
    const wet = s.world.people[who]
    const dry = s.world.people[1 - who]
    assert.ok(g.borrowUmbrella(who))
    assert.equal(localAmbientThought(s, wet).mood, 'shock')
    assert.equal(localAmbientThought(s, dry).mood, 'warm')
    assert.match(offlineResidentDecision(s, dry).thought, who ? /蓝伞/ : /杏黄伞/)
    run(g, 4)
    assert.match((await askResidentAgent(s, wet)).line, who ? /蓝伞/ : /杏黄伞/)
    assert.equal(localAmbientThought(s, dry).mood, 'shy')
    g.giveBackUmbrella()
    run(g, 2)
    assert.doesNotMatch(localAmbientThought(s, dry).line, /把光也染暖了|在我伞下|蓝伞再偏|他把蓝伞/)
  }
})

test('rain belongs to the sky, not to a completed wish or a sealed letter', () => {
  const g = street(),
    s = g.state
  assert.equal(g.borrowUmbrella(0), false)
  assert.equal(g.toggleTownRain(), true)
  assert.equal(canTake(s), false)
  run(g, 8)
  assert.equal(canTake(s), true)
  assert.ok(pairDistance(s) > 1.8)
  assert.equal(s.sharedUmbrella, false)
  assert.equal(s.rainMeet.taken, null)
  assert.equal(g.borrowUmbrella(-1), false)
  assert.equal(g.borrowUmbrella(0), true)
  assert.equal(g.borrowUmbrella(1), false)
  assert.equal(s.rainMeet.taken, 0)
  assert.equal(quest(s).canClaim, false)
  assert.equal(g.giveBackUmbrella(), true)
  run(g, 3)
  assert.equal(s.sharedUmbrella, false)
  assert.equal(s.world.quests.stats.sheltered, false)
  assert.deepEqual(s.effects, [])
  s.effects.push('rain')
  assert.equal(g.toggleTownRain(), false)
  assert.equal(isRaining(s), false)
  assert.deepEqual(s.effects, ['rain'])
  assert.equal(s.rainMeet, null)
  assert.equal(g.giveBackUmbrella(), false)
})
for (const who of [0, 1])
  test('the umbrella that remains controls the approach, dialogue and saved letter ' + who, () => {
    const g = street(),
      s = g.state
    Object.assign(s, { id: 0, phase: 'arrange', remaining: 104, needle: true, power: 1 })
    s.players[0].held = 4
    s.players[1].held = 7
    g.toggleTownRain()
    run(g, 6)
    assert.equal(g.borrowUmbrella(who), true)
    g.toggleTownRain(true)
    assert.equal(s.rainMeet.taken, who)
    assert.equal(s.rainMeet.sharedAt, null)
    run(g, 0.43)
    assert.ok(pairDistance(s) > 1.6)
    run(g, 4)
    assert.equal(s.sharedUmbrella, true)
    assert.ok(pairDistance(s) < 1.04)
    assert.equal(s.rainHolder, 1 - who)
    assert.ok(s.world.people[0].mem.at(-1).includes(who ? '蓝伞' : '杏黄伞'))
    assert.deepEqual(
      s.players.map((p) => p.held),
      [4, 7],
    )
    assert.deepEqual(s.effects, ['rain'])
    assert.equal(quest(s).canClaim, true)
    assert.equal(g.toggleTownRain(), false)
    assert.equal(isRaining(s), false)
    assert.deepEqual(s.effects, ['rain'])
    assert.equal(s.rainMeet, null)
    const save = orderSave(s),
      fresh = createGame().state
    assert.ok(restoreOrder(fresh, JSON.parse(JSON.stringify(save))))
    assert.equal(fresh.rainHolder, 1 - who)
    assert.equal(fresh.sharedUmbrella, true)
    assert.equal(isRaining(fresh), false)
    assert.equal(fresh.rainMeet, null)
    assert.equal(quest(s).canClaim, true)
    assert.equal(claimQuestReward(s, 's_umbrella').xpGained, 110)
    g.toggleTownRain()
    run(g, 5)
    assert.equal(s.rainMeet.taken, null)
    assert.ok(pairDistance(s) > 1.8)
    assert.ok(g.borrowUmbrella(1 - who))
    run(g, 4)
    assert.equal(s.rainHolder, who)
    assert.equal(claimQuestReward(s, 's_umbrella'), null)
    assert.deepEqual(s.effects, ['rain'])
    assert.equal(g.giveBackUmbrella(), true)
    run(g, 3)
    assert.ok(pairDistance(s) > 1.8)
    g.restart()
    assert.equal(s.rainMeet, null)
    assert.equal(s.rainHolder, null)
    assert.equal(s.umbrellaTag, null)
  })
test('an indoor player, a sealed letter and an earlier save cannot acquire a made-up meeting', () => {
  const g = street(),
    s = g.state
  Object.assign(s, { phase: 'arrange', id: 0, needle: true, power: 1, remaining: 100 })
  const old = orderSave(s)
  delete old.townRain
  delete old.rainHolder
  const fresh = createGame().state
  assert.equal(restoreOrder(fresh, old), true)
  assert.equal(fresh.rainHolder, null)
  assert.equal(isRaining(fresh), false)
  g.toggleTownRain(true)
  run(g, 5)
  s.shop = 'post'
  assert.equal(g.borrowUmbrella(1), false)
  assert.equal(startTag(s), false)
  s.shop = null
  s.sealed = true
  assert.ok(g.borrowUmbrella(1))
  run(g, 4)
  assert.deepEqual(s.effects, [])
  assert.equal(s.rainHolder, null)
})
test('stopping rain mid-fold cancels the meeting, including pending movement and reward', () => {
  const g = street(),
    s = g.state
  g.toggleTownRain(true)
  run(g, 5)
  g.borrowUmbrella(0)
  run(g, 0.2)
  g.toggleTownRain(false)
  run(g, 4)
  assert.equal(s.rainMeet, null)
  assert.equal(quest(s).canClaim, false)
  assert.equal(s.sharedUmbrella, false)
  assert.equal(isRaining(s), false)
})
test('both press orders clash symmetrically and a key repeat cannot win a second umbrella', () => {
  for (const i of [1, 0]) {
    const g = duel(),
      s = g.state
    assert.equal(pressTag(s, i), 'reach')
    assert.equal(pressTag(s, i), false)
    run(g, 0.05)
    assert.equal(pressTag(s, 1 - i), 'clash')
    run(g, 1)
    assert.deepEqual(describeTag(s).owners, [0, 1])
    assert.deepEqual(describeTag(s).scores, [0, 0])
    assert.equal(s.rainMeet.taken, null)
    assert.equal(g.borrowUmbrella(i), false)
    assert.equal(quest(s).canClaim, false)
  }
})
test('recover, hold, return, rematch, and sunshine do not change a parcel or give NPC quest credit', () => {
  const g = duel(),
    s = g.state
  s.players[0].held = 7
  s.players[1].held = 4
  for (let i = 1; i <= 3; i++) {
    pressTag(s, 0)
    run(g, 0.3)
    assert.deepEqual(describeTag(s).owners, [0, 0])
    assert.equal(pressTag(s, 1), false)
    run(g, 0.8)
    assert.equal(pressTag(s, 1), 'recover')
    run(g, 1)
    assert.deepEqual(describeTag(s).owners, [0, 1])
    assert.deepEqual(describeTag(s).scores, [0, i])
  }
  assert.equal(describeTag(s).winner, 1)
  assert.equal(pressTag(s, 0), false)
  startTag(s)
  run(g, 0.65)
  pressTag(s, 1)
  run(g, 7.3)
  assert.deepEqual(describeTag(s).scores, [0, 1])
  assert.equal(pressTag(s, 0), 'recover')
  assert.deepEqual(describeTag(s).scores, [0, 1])
  run(g, 1)
  pressTag(s, 0)
  run(g, 1)
  assert.equal(pressTag(s, 0), 'return')
  assert.deepEqual(describeTag(s).scores, [0, 1])
  run(g, 1)
  pressTag(s, 1)
  run(g, 0.2)
  g.toggleTownRain(false)
  run(g, 6)
  assert.deepEqual(describeTag(s).owners, [])
  assert.equal(describeTag(s).wet, null)
  assert.equal(pressTag(s, 0), false)
  g.toggleTownRain(true)
  assert.deepEqual(describeTag(s).owners, [0, 1])
  assert.deepEqual(
    s.players.map((p) => p.held),
    [7, 4],
  )
  assert.equal(s.rainMeet.taken, null)
  assert.equal(s.sharedUmbrella, false)
  assert.equal(quest(s).canClaim, false)
  assert.deepEqual(s.effects, [])
  assert.equal(s.world.quests.xp, 0)
})
test('a wet player can chase down the holder while both run at full speed', () => {
  const g = duel(),
    s = g.state
  assert.ok(inReach(s))
  pressTag(s, 0)
  run(g, 0.2)
  run(g, 0.4, [
    [-1, 0],
    [0, 0],
  ])
  assert.equal(inReach(s), false)
  assert.equal(pressTag(s, 1), false)
  run(g, 1.85, [
    [-1, 0],
    [-1, 0],
  ])
  assert.equal(inReach(s), true)
  assert.equal(pressTag(s, 1), 'recover')
  assert.equal(s.zone, 'town')
  assert.equal(s.shop, null)
})
test('NPC bag and tag ownership stay distinct through a mode switch', () => {
  const g = street(),
    s = g.state
  g.toggleTownRain(true)
  run(g, 5)
  assert.equal(g.borrowUmbrella(1), true)
  run(g, 3)
  startTag(s)
  run(g, 0.5)
  pressTag(s, 0)
  run(g, 1.1)
  assert.equal(s.rainMeet.taken, 1)
  assert.deepEqual(describeTag(s).owners, [0, 0])
  assert.equal(g.giveBackUmbrella(), false)
  assert.equal(g.toggleTownRain(), false)
  assert.equal(s.rainMeet, null)
  assert.deepEqual(describeTag(s).owners, [])
  assert.equal(isRaining(s), false)
  g.restart()
  assert.equal(s.umbrellaTag, null)
})
test('the couple can still meet when both players block the usual rendezvous', () => {
  const g = street(),
    s = g.state
  g.toggleTownRain(true)
  const [x, z] = s.rainMeet.spot
  g.toggleTownRain(false)
  Object.assign(s.players[0], { x: x - 0.78, z })
  Object.assign(s.players[1], { x: x + 0.78, z })
  g.toggleTownRain(true)
  assert.notDeepEqual(s.rainMeet.spot, [x, z])
  run(g, 7)
  assert.ok(g.borrowUmbrella(0))
  run(g, 12)
  assert.ok(s.rainMeet.sharedAt != null)
  assert.ok(pairDistance(s) < 1.05)
  assert.equal(s.players[0].x, x - 0.78)
})
