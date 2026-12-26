import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame } from '../src/game.js'
import { journal } from '../src/town.js'
import { actions, at } from '../src/story.js'
import { streetInside } from '../src/district.js'
import { deckSpots, deckStations, onDeck, deckGoal, deckPath } from '../src/voyage.js'
import { dutyPages, goToDuty, trackedDuty, missionStop } from '../src/duties.js'
import { creditDuties, evaluateQuests, recordArcadeResult, claimQuestReward, pinQuest } from '../src/quests.js'
import { orderSave, restoreOrder } from '../src/order-save.js'

function advance(g, duration) {
  for (let i = 0; i < Math.round(duration * 60); i++) g.tick(1 / 60)
}
function walk(g, key, i = 0) {
  const p = g.players[i],
    a = g.list().find((a) => a.key === key)
  assert.ok(a, key + ' on ' + (g.state.shop || g.state.zone))
  g.walkTo(p, a)
  for (let i = 0; i < 640 && p.route.length; i++) g.tick(1 / 60)
  assert.equal(p.route.length, 0, 'path to ' + key)
  return p
}
function start(id, game = createGame()) {
  if (game.state.zone !== 'ferry') assert.ok(game.startAboard())
  assert.equal(game.ferry.accept(id), false, 'no remote pickup')
  walk(game, 'purser')
  assert.ok(game.ferry.accept(id))
  assert.equal(game.ferry.accept(id), false)
  return game
}
function reload(g) {
  return createGame(g.state.letters, undefined, JSON.parse(JSON.stringify(journal(g.state.world))))
}

test('walkable ferry has collision-safe routes for every pair of fixtures and a usable way back', () => {
  for (const a of deckStations)
    for (const b of deckStations) {
      let start = { x: a.ax, z: a.az }
      const end = { x: b.ax, z: b.az }
      assert.ok(onDeck(start.x, start.z) && at(start, a) < a.r, a.key)
      for (const next of deckPath(start, end)) {
        for (let i = 0; i < 80; i++) {
          const u = i / 80
          assert.ok(onDeck(start.x * (1 - u) + next.x * u, start.z * (1 - u) + next.z * u), a.key + ' → ' + b.key)
        }
        start = next
      }
      assert.ok(at(start, end) < 0.05)
    }
  const g = createGame()
  walk(g, 'door')
  walk(g, 'pier')
  assert.ok(g.state.pierBellAt > 0)
  walk(g, 'board')
  assert.equal(g.state.zone, 'ferry')
  assert.ok(g.players.every((p) => onDeck(p.x, p.z)))
  for (const direction of [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ]) {
    for (let n = 0; n < 250; n++) {
      if (n % 100 === 0) g.dash(g.players[1])
      g.tick(1 / 60, [direction, direction])
      assert.ok(g.players.every((p) => onDeck(p.x, p.z)))
    }
  }
  walk(g, 'land', 1)
  assert.equal(g.state.zone, 'town')
  assert.ok(g.players.every((p) => streetInside(p.x, p.z)))
})

test('lights require both sides within a single window, retain signed work and pay once', () => {
  const g = start('light')
  const v = g.state.world.voyage
  walk(g, 'starboard')
  assert.equal(deckGoal(g.state), 'port')
  advance(g, 7.1)
  g.act(g.players[0], deckSpots.starboard)
  assert.ok(g.state.deck.timer < 1)
  advance(g, 1)
  assert.equal(g.state.deck.lit, '')
  assert.equal(v.ready, false)
  walk(g, 'port')
  walk(g, 'starboard')
  assert.ok(v.ready)
  assert.equal(v.stamps.length, 0)
  walk(g, 'land')
  const saved = reload(g)
  assert.ok(saved.state.world.voyage.ready)
  assert.equal(saved.ferry.submit(), false)
  saved.startAboard()
  walk(saved, 'purser')
  assert.deepEqual(saved.state.world.voyage.stamps, ['light'])
  assert.equal(saved.state.world.people[5].trust, 1)
  assert.equal(saved.ferry.submit(), false)
  assert.equal(saved.ferry.accept('light'), false)
  assert.equal(evaluateQuests(saved.state).rank.xp, 30)
  assert.deepEqual(creditDuties(saved.state), { xp: 0, stamps: 0 })
  assert.equal(evaluateQuests(saved.state).stamps, 1)
  saved.restart()
  assert.deepEqual(saved.state.world.voyage.stamps, ['light'])
})

test('two people, one cup; no remote, empty-handed, cold, duplicated or in-flight delivery', () => {
  const g = start('tea')
  const [p, q] = g.players,
    s = g.state
  for (const pl of [p, q]) {
    pl.x = deckSpots.galley.ax
    pl.z = deckSpots.galley.az
    g.act(pl, deckSpots.galley)
  }
  assert.deepEqual(
    g.players.map((p) => p.held),
    [9, null]
  )
  walk(g, 'windowSeat', 1)
  assert.equal(s.world.voyage.ready, false)
  advance(g, s.deck.timer - 0.1)
  g.pass(p)
  assert.equal(g.ferry.change(false), false)
  advance(g, 1)
  assert.deepEqual(
    g.players.map((p) => p.held),
    [null, null]
  )
  assert.equal(s.deck.timer, 0)
  walk(g, 'galley')
  g.pass(p)
  advance(g, 1)
  assert.equal(q.held, 9)
  assert.equal(s.passes, 0, 'on-deck tea does not count as collaboration on an unsent letter')
  g.act(q, deckSpots.windowSeat)
  assert.equal(q.held, null)
  assert.equal(s.world.voyage.ready, true)
  walk(g, 'purser')
  assert.deepEqual(s.world.voyage.stamps, ['tea'])
  assert.equal(g.ferry.accept('tea'), false)
})

test('timer can be missed, leaving the ring resets focus and solo and duo exposures are distinct', () => {
  for (const duo of [false, true]) {
    const g = start('photo')
    walk(g, 'frame')
    assert.equal(g.state.world.voyage.ready, false)
    walk(g, 'deckCamera')
    advance(g, 11)
    assert.equal(g.state.deck.timer, 0)
    assert.equal(g.state.world.voyage.ready, false)
    walk(g, 'deckCamera')
    walk(g, 'frame')
    advance(g, 0.74)
    assert.ok(g.state.deck.focus > 0)
    walk(g, 'port')
    assert.equal(g.state.deck.focus, 0)
    walk(g, 'frame')
    if (duo) walk(g, 'frame', 1)
    advance(g, 2.1)
    assert.ok(g.state.world.voyage.ready)
    assert.equal(g.state.world.voyage.duo, duo)
    walk(g, 'purser')
    assert.equal(reload(g).state.world.voyage.duo, duo)
  }
})

test('leaving, resuming or returning a duty preserves inventory and lets the other player finish', () => {
  const g = createGame()
  walk(g, 'dispenser')
  g.turnCapsule(1)
  g.revealCapsule()
  g.takeCapsule()
  walk(g, 'door')
  walk(g, 'board')
  start('tea', g)
  walk(g, 'galley', 1)
  walk(g, 'land')
  assert.deepEqual(
    g.players.map((p) => p.held),
    [1, null]
  )
  assert.equal(g.state.world.voyage.active, 'tea')
  walk(g, 'board', 1)
  assert.equal(g.state.deck.timer, 0)
  walk(g, 'purser', 1)
  assert.equal(g.ferry.cancel(), true)
  assert.equal(g.ferry.accept('light'), true)
  walk(g, 'port', 0)
  walk(g, 'starboard', 1)
  assert.ok(g.state.world.voyage.ready)
  walk(g, 'purser', 1)
  assert.equal(g.ferry.cancel(), false)
  walk(g, 'land')
  assert.deepEqual(
    g.players.map((p) => p.held),
    [1, null]
  )
  walk(g, 'home')
  assert.equal(g.state.zone, 'room')
})

test('duty routing follows the actual shop, resident and recipient across a save and a ferry trip', () => {
  let g = createGame()
  const follow = (entry, expected) => {
    assert.equal(entry.next.key, expected, entry.next.hint)
    const i = goToDuty(g, entry, 0)
    assert.notEqual(i, false)
    for (let n = 0; n < 680 && g.players[i].route.length; n++) g.tick(1 / 60)
  }
  follow(dutyPages(g.state)[1][0], 'door')
  const from = g.state.world.people[0]
  if (from.room) follow(dutyPages(g.state)[1][0], from.room)
  walk(g, 'npc0')
  g.answer(g.players[0], from, 'accept')
  assert.equal(g.state.world.favor.i, 0)
  if (g.state.shop && g.state.shop !== 'post') follow(trackedDuty(g.state), 'leave')
  if (g.state.shop !== 'post') follow(trackedDuty(g.state), 'post')
  follow(trackedDuty(g.state), 'print')
  assert.equal(g.players[0].held, 7)
  g.pass(g.players[0])
  advance(g, 1)
  assert.equal(trackedDuty(g.state).steps[1][1], true)
  g = reload(g)
  assert.equal(g.state.world.favor.i, 0)
  assert.equal(g.state.world.parcel, 1)
  follow(trackedDuty(g.state), 'door')
  assert.equal(g.players[1].held, 7)
  walk(g, 'board')
  assert.equal(trackedDuty(g.state).next.key, 'land')
  walk(g, 'land')
  assert.equal(g.players[1].held, 7)
  for (let k = 0; k < 6; k++) {
    const task = trackedDuty(g.state)
    follow(task, task.next.key)
    if (task.next.key === 'npc1') break
  }
  const recipient = g.state.world.people[1]
  assert.equal(recipient.room || null, g.state.shop)
  assert.ok(at(g.players[1], recipient) < recipient.r + 0.05)
  g.answer(g.players[1], recipient, 'give')
  assert.equal(g.state.world.favor, null)
  assert.deepEqual(g.state.world.done, [0])
  assert.deepEqual(g.state.world.history, [0])
  assert.equal(evaluateQuests(g.state).rank.xp, 15)
  assert.deepEqual(reload(g).state.world.done, [0])
})

test('boarding freezes the active wish, ship mail needs a seal and cannot redeem a missed crossing', () => {
  for (const late of [false, true]) {
    const g = createGame()
    const s = g.state
    walk(g, 'dispenser')
    g.turnCapsule(0)
    g.revealCapsule()
    g.takeCapsule()
    walk(g, 'needle')
    for (const k of ['needle', 'crank']) {
      const p = walk(g, k)
      advance(g, k === 'needle' ? 0.94 : 2.45)
      g.release(p)
    }
    assert.equal(s.phase, 'film')
    g.advance()
    g.advance()
    walk(g, 'door')
    walk(g, 'board')
    const remaining = s.remaining
    walk(g, 'mailbox')
    advance(g, 115)
    assert.equal(s.remaining, remaining)
    assert.equal(s.letters.length, 0)
    walk(g, 'land')
    walk(g, 'home')
    const p = walk(g, 'lamp')
    advance(g, (actions.lamp.target[0] + actions.lamp.target[1]) / (2 * actions.lamp.rate))
    g.release(p)
    walk(g, 'paper')
    walk(g, 'desk')
    walk(g, 'wax')
    advance(g, 3.1)
    walk(g, 'wax')
    walk(g, 'desk')
    walk(g, 'desk')
    assert.equal(s.sealed, true)
    if (late) advance(g, 110)
    walk(g, 'door')
    walk(g, 'board')
    assert.ok(s.deck.locker.includes(6))
    const snapshot = JSON.parse(JSON.stringify(orderSave(s)))
    const restored = reload(g)
    const t = restored.state
    assert.equal(restoreOrder(t, snapshot), true)
    assert.equal(restoreOrder(t, snapshot), false)
    assert.ok(restored.startAboard())
    assert.deepEqual(t.deck.locker, s.deck.locker)
    assert.equal(t.remaining, s.remaining)
    walk(restored, 'mailbox')
    assert.equal(t.letters.length, 1)
    assert.equal(t.last.method, 'ferry')
    assert.equal(t.last.late, late)
    restored.act(restored.players[0], deckSpots.mailbox)
    assert.equal(t.letters.length, 1)
    assert.equal(orderSave(t), null)
    restored.advance()
    assert.equal(t.zone, 'room')
    assert.deepEqual(
      restored.players.map((p) => p.held),
      [null, null]
    )
    assert.equal(restoreOrder(t, snapshot), false, 'a posted letter cannot be restarted from a stale receipt')
  }
})

test('resuming materials in transit retains the receiver and rejects invalid combinations without mutation', () => {
  const g = createGame()
  assert.equal(orderSave(g.state), null)
  Object.assign(g.state, { phase: 'arrange', id: 0, remaining: 84.3, effects: ['lamp'], needle: true, power: 1 })
  walk(g, 'paper')
  g.pass(g.players[0])
  assert.ok(g.state.pass)
  const snapshot = JSON.parse(JSON.stringify(orderSave(g.state)))
  const t = reload(g).state
  assert.equal(restoreOrder(t, snapshot), true)
  assert.deepEqual(
    t.players.map((p) => p.held),
    [null, 4]
  )
  assert.equal(t.remaining, g.state.remaining)
  assert.equal(t.pass, null)
  for (const patch of [
    { sealed: 'yes', paper: true, wax: true, items: [6, null] },
    { items: [6, null] },
    { items: [4, 4] },
    { items: [4, 7] },
    { id: 3 },
    { last: 1 },
    { waxTime: 4 },
    { items: [null, 8] },
    { heating: 6, aboard: true },
    { loose: true },
    { remaining: NaN },
  ]) {
    const u = createGame().state
    assert.equal(restoreOrder(u, { ...snapshot, ...patch }), false, JSON.stringify(patch))
    assert.equal(u.phase, 'pick')
    assert.deepEqual(
      u.players.map((p) => p.held),
      [null, null]
    )
  }
})

test('latched gramophone progress survives a reload without skipping a story or unlocking the bonus wish', () => {
  for (const id of [0, 3]) {
    const g = createGame(id ? [{ id: 2, opened: true, no: 3, effects: ['flower'] }] : [])
    walk(g, 'dispenser')
    g.turnCapsule(id)
    g.revealCapsule()
    g.takeCapsule()
    walk(g, 'needle')
    walk(g, 'crank', 1)
    advance(g, 0.82)
    const raw = JSON.parse(JSON.stringify(orderSave(g.state)))
    assert.ok(raw.power > 0 && raw.power < 1)
    assert.equal(restoreOrder(createGame().state, { ...raw, id: 3, remaining: null, last: 0 }), false)
    const h = reload(g)
    assert.equal(restoreOrder(h.state, raw), true)
    assert.equal(h.state.phase, 'tune')
    assert.equal(h.state.power, raw.power)
    assert.equal(h.state.remaining, raw.remaining)
    assert.deepEqual(
      h.players.map((p) => p.work),
      [null, null]
    )
    walk(h, 'crank', 1)
    advance(h, 2.2)
    const red = walk(h, 'needle')
    advance(h, 0.94)
    h.release(red)
    assert.equal(h.state.phase, 'film')
  }
})

test('lanterns, refills and retakes stay playable without replacing stamps, trust or the first snapshot', () => {
  const g = createGame()
  const s = g.state
  const v = s.world.voyage
  g.startAboard()
  Object.assign(v, { stamps: ['light', 'tea', 'photo'], duo: true, photo: 'data:image/jpeg;base64,AAAA' })
  creditDuties(s)
  const before = journal(s.world)
  walk(g, 'port')
  assert.ok(s.deck.lanterns[0] > 0)
  walk(g, 'galley')
  assert.equal(s.deck.free, 'tea')
  walk(g, 'windowSeat')
  assert.equal(s.deck.refills, 1)
  assert.equal(s.deck.free, '')
  walk(g, 'deckCamera')
  assert.equal(s.deck.free, 'photo')
  walk(g, 'frame')
  advance(g, 2)
  assert.equal(s.deck.free, '')
  assert.equal(v.duo, true)
  assert.deepEqual(journal(s.world), before)
  assert.deepEqual(creditDuties(s), { xp: 0, stamps: 0 })
  assert.equal(evaluateQuests(s).rank.xp, 90)
})

test('untrusted, missing and duplicate task fields in old journals do not award extra stamps or spawn items', () => {
  const g = createGame([], undefined, {
    tasks: {
      favor: 3,
      tracked: '"><script>',
      parcel: 1,
      history: [1, 1, 6],
      done: [3, 3, '0'],
      voyage: { active: 'tea', ready: true, stamps: ['tea', 'tea', 2], photo: 'javascript:', duo: true },
    },
  })
  g.startOutside()
  assert.equal(g.state.world.favor, null)
  assert.deepEqual(g.state.world.history, [1, 3])
  assert.equal(g.state.world.tracked, '')
  assert.equal(g.state.world.voyage.active, null)
  assert.deepEqual(g.state.world.voyage.stamps, ['tea'])
  assert.equal(g.state.world.voyage.photo, null)
  assert.deepEqual(
    g.players.map((p) => p.held),
    [null, null]
  )
})

test('two passengers accept their own flowers from the locker, with a single town receipt and first reward', () => {
  for (const [i, key] of [
    [5, 'purser'],
    [2, 'windowSeat'],
  ]) {
    const g = createGame([], undefined, { tasks: { favor: i, tracked: 'favor/' + i } })
    const s = g.state
    g.startOutside()
    walk(g, 'board')
    walk(g, key)
    assert.equal(g.ferry.give(), false, 'no flowers in the locker yet')
    walk(g, 'land')
    walk(g, 'florist')
    walk(g, 'bouquet', 1)
    assert.equal(g.players[1].held, 7)
    walk(g, 'leave')
    walk(g, 'board')
    assert.deepEqual(s.deck.locker, [null, 7])
    assert.equal(g.ferry.give(), false, 'out of reach')
    assert.equal(trackedDuty(s).next.key, key)
    walk(g, key, 1)
    assert.ok(g.ferry.canGive())
    assert.ok(g.ferry.give())
    assert.equal(g.ferry.give(), false)
    assert.equal(s.world.favor, null)
    assert.deepEqual(s.world.history, [i])
    assert.deepEqual(s.deck.locker, [null, null])
    assert.equal(evaluateQuests(s).rank.xp, 15)
    walk(g, 'land')
    assert.deepEqual(
      g.players.map((p) => p.held),
      [null, null]
    )
    const h = reload(g)
    assert.deepEqual(h.state.world.done, [i])
    assert.equal(h.state.world.parcel, null)
  }
})

test('pinned pier and shop missions follow actual events across locations, arcade and payout', () => {
  const g = createGame()
  const s = g.state
  const mission = () => evaluateQuests(s).active
  const next = () => missionStop(s, mission().action)?.key
  pinQuest(s, 's_pier')
  assert.equal(next(), 'door')
  walk(g, 'door')
  assert.equal(next(), 'pier')
  assert.equal(mission().doneSteps, 0, 'walking outside does not ring a bell')
  walk(g, 'pier')
  assert.equal(mission().action.game, 'paperPlane')
  recordArcadeResult(s, 'paperPlane', 170, 'B')
  assert.equal(next(), 'board')
  walk(g, 'board')
  assert.equal(next(), 'purser')
  walk(g, 'purser')
  g.ferry.accept('light')
  walk(g, 'port')
  walk(g, 'starboard')
  assert.equal(mission().canClaim, false)
  walk(g, 'purser')
  assert.equal(mission().canClaim, true)
  assert.equal(claimQuestReward(s, 's_pier').xpGained, 95)
  assert.equal(claimQuestReward(s, 's_pier'), null)
  pinQuest(s, 's_florist')
  assert.equal(next(), 'land')
  walk(g, 'land')
  assert.equal(next(), 'florist')
  walk(g, 'florist')
  assert.equal(next(), 'phone')
  walk(g, 'phone')
  assert.equal(mission().action.game, 'bouquetCraft')
  recordArcadeResult(s, 'bouquetCraft', 210, 'A')
  assert.equal(next(), 'bouquet')
  walk(g, 'bouquet')
  assert.ok(mission().canClaim)
})

test('cooperation is counted once on the letter page and remains payable after a new shift', () => {
  const g = createGame()
  const s = g.state
  s.letters.push({ id: 0, no: 1, highFives: 1 })
  s.phase = 'letter'
  s.highFives = 1
  const coop = () => evaluateQuests(s).list.find((q) => q.id === 'c_coop')
  assert.equal(coop().doneSteps, 1)
  g.restart()
  s.highFives = 1
  assert.ok(coop().canClaim)
  g.restart()
  assert.ok(coop().canClaim)
  assert.ok(claimQuestReward(s, 'c_coop'))
  assert.equal(claimQuestReward(s, 'c_coop'), null)
})

test('a pinned bell objective cannot make players repeatedly pick up and return a passenger ticket', () => {
  const g = createGame([], undefined, { tasks: { favor: 4 } })
  const s = g.state
  g.startOutside()
  pinQuest(s, 's_pier')
  const next = () => missionStop(s, evaluateQuests(s).active.action)
  assert.equal(next().key, 'pier')
  assert.equal(next().duty, 'favor/4')
  walk(g, 'pier')
  assert.equal(g.players[0].held, 7)
  assert.notEqual(next().key, 'pier')
  assert.equal(s.world.quests.stats.pierBellRung, false)
})

test('hidden ending guidance follows real clues, chosen wish, slip, weather and an active wax pot', () => {
  const g = createGame()
  const s = g.state
  pinQuest(s, 'm3')
  const action = () => evaluateQuests(s).active.action
  const next = () => missionStop(s, action())?.key
  assert.equal(next(), 'door')
  walk(g, 'door')
  assert.equal(next(), 'florist')
  walk(g, 'florist')
  assert.equal(next(), 'phone')
  walk(g, 'phone')
  assert.equal(next(), 'leave')
  walk(g, 'leave')
  assert.equal(next(), 'post')
  walk(g, 'post')
  walk(g, 'tripod')
  walk(g, 'leave')
  walk(g, 'home')
  assert.equal(next(), 'dispenser')
  assert.equal(action().suggest, 1)
  Object.assign(s, { phase: 'arrange', id: 1, remaining: 90, power: 1, needle: true })
  assert.equal(action().type, 'slip')
  s.playerNote = '花留给你。'
  assert.equal(next(), 'garden')
  walk(g, 'garden')
  walk(g, 'garden')
  walk(g, 'garden')
  assert.equal(next(), 'lamp')
  const p = walk(g, 'lamp')
  advance(g, (actions.lamp.target[0] + actions.lamp.target[1]) / (2 * actions.lamp.rate))
  g.release(p)
  assert.equal(next(), 'paper')
  s.heating = 4
  assert.equal(next(), 'wax')
})
