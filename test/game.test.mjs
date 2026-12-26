import test from 'node:test'
import assert from 'node:assert/strict'
import { journal, conversation, favors, recordDuo } from '../src/town.js'
import { createGame } from '../src/game.js'
import { stations, byKey, focusMark, at, inside, actions, rainClearance } from '../src/story.js'

function advance(g, seconds) {
  for (let i = 0; i < Math.round(seconds * 60); i++) g.tick(1 / 60)
}
function walk(g, id, i = 0) {
  const p = g.players[i],
    a = byKey[id]
  g.walkTo(p, null, { x: a.ax, z: a.az })
  for (let k = 0; k < 540 && p.route.length; k++) g.tick(1 / 60)
  assert.ok(at(p, a) < a.r, 'player ' + i + ' can reach ' + id)
  return p
}
function use(g, id, i = 0) {
  const p = walk(g, id, i)
  g.act(p, byKey[id])
  return p
}
function tune(g, k, i = 0) {
  const p = use(g, k, i)
  const a = actions[k]
  advance(g, a.target ? ((a.target[0] + a.target[1]) * 0.5) / a.rate : 2.25)
  g.release(p)
}
function seal(g) {
  use(g, 'paper')
  use(g, 'desk')
  use(g, 'wax')
  advance(g, 3.1)
  use(g, 'wax')
  use(g, 'desk')
  use(g, 'desk')
  assert.ok(g.state.sealed)
}
function listen(g, id) {
  use(g, 'tag' + id)
  assert.equal(g.players[0].held, id)
  use(g, 'crank')
  tune(g, 'needle')
  assert.ok(g.state.needle)
  tune(g, 'crank')
  assert.equal(g.state.phase, 'film')
}
function open(g, id) {
  listen(g, id)
  g.advance()
  assert.equal(g.state.phase, 'note')
  g.advance()
  assert.equal(g.state.phase, 'arrange')
}
test('every pair of stations connects without walking through furniture', () => {
  for (const a of stations)
    for (const b of stations) {
      const g = createGame()
      const p = g.players[0]
      p.x = a.ax
      p.z = a.az
      g.walkTo(p, null, { x: b.ax, z: b.az })
      for (let n = 0; n < 540 && p.route.length; n++) {
        g.tick(1 / 60)
        assert.ok(inside(p.x, p.z))
      }
      assert.ok(at(p, b) < b.r, a.key + ' to ' + b.key)
    }
})
test('one copy per plaque, including simultaneous interactions and a mid-air swap', () => {
  const g = createGame()
  use(g, 'tag0')
  use(g, 'tag0', 1)
  assert.equal(g.players[1].held, null)
  use(g, 'tag2', 1)
  g.pass(g.players[0])
  g.pass(g.players[1])
  g.act(g.players[0], byKey.tag0)
  assert.deepEqual(
    g.players.map((p) => p.held),
    [null, null],
  )
  advance(g, 1)
  assert.deepEqual(
    g.players.map((p) => p.held),
    [2, 0],
  )
  assert.equal(g.state.passes, 1)
  use(g, 'crank', 1)
  assert.deepEqual(
    g.players.map((p) => p.held),
    [null, null],
  )
  assert.equal(g.state.id, 0)
})
test('solo crank stays wound after releasing, bad needle timing is recoverable', () => {
  const g = createGame()
  use(g, 'tag1')
  use(g, 'crank')
  const p = use(g, 'crank')
  advance(g, 0.56)
  g.release(p)
  const saved = g.state.power
  assert.ok(saved > 0 && saved < 1)
  use(g, 'needle')
  advance(g, 0.14)
  g.release(p)
  assert.equal(g.state.power, saved)
  assert.equal(g.state.failed, 1)
  tune(g, 'crank')
  advance(g, 2)
  assert.equal(g.state.power, 1)
  tune(g, 'needle')
  assert.equal(g.state.phase, 'film')
})
test('three distinct wishes unlock the blank tag, including after reload', () => {
  const g = createGame()
  assert.equal(g.unlocked(), false)
  use(g, 'tag3')
  assert.equal(g.players[0].held, null)
  for (const id of [1, 1, 2, 0]) {
    open(g, id)
    use(g, 'crank')
    assert.equal(g.state.phase, 'arrange')
    tune(g, 'rain')
    tune(g, 'rain')
    tune(g, 'wind')
    seal(g)
    use(g, 'crank')
    assert.equal(g.state.phase, 'letter')
    assert.deepEqual(g.state.last.effects, ['rain', 'wind'])
    g.advance()
  }
  const h = createGame(g.state.letters)
  assert.ok(h.unlocked())
  listen(h, 3)
  advance(h, 13)
  assert.equal(h.state.phase, 'letter')
  assert.equal(h.state.letters[0].id, 3)
  assert.deepEqual(h.state.letters[0].effects, [])
})
test('photo timer expires, then a partner can ask the cat for help', () => {
  const g = createGame()
  open(g, 2)
  use(g, 'photo')
  advance(g, 8)
  assert.deepEqual(g.state.effects, [])
  assert.equal(g.state.failed, 1)
  use(g, 'photo')
  use(g, 'pet', 1)
  assert.deepEqual(g.state.effects, ['photo'])
})
test('photo also works by walking into the focus mark without a partner', () => {
  const g = createGame()
  open(g, 0)
  use(g, 'photo')
  g.walkTo(g.players[0], null, { x: focusMark.x, z: focusMark.z })
  advance(g, 3)
  assert.deepEqual(g.state.effects, ['photo'])
})
test('restarting during a throw or an operation resets transient state only', () => {
  const g = createGame()
  open(g, 2)
  tune(g, 'lamp')
  seal(g)
  use(g, 'crank')
  g.advance()
  use(g, 'tag0')
  g.pass(g.players[0])
  g.restart()
  assert.equal(g.state.pass, null)
  advance(g, 2)
  assert.deepEqual(
    g.players.map((p) => p.held),
    [null, null],
  )
  use(g, 'tag1')
  use(g, 'needle')
  use(g, 'crank')
  advance(g, 1)
  g.restart()
  assert.equal(g.state.power, 0)
  assert.equal(g.state.letters.length, 1)
  assert.deepEqual(g.state.letters[0].effects, ['lamp'])
})

function towards(g, key, i = 0) {
  // Navigate across shop thresholds automatically when heading to a resident living indoors or outdoors.
  if (key.startsWith('npc') && g.state.zone === 'town') {
    const npc = g.state.world.people[Number(key.slice(3))]
    assert.ok(npc, key)
    for (let tries = 0; tries < 5 && (g.state.shop || null) !== (npc.room || null); tries++) {
      if (g.state.shop) towards(g, 'leave', i)
      if (npc.room) towards(g, npc.room, i)
    }
    // Pause resident briefly if we arrived in their room right before they were about to step out.
    if ((g.state.shop || null) === (npc.room || null)) npc.pauseUntil = Math.max(npc.pauseUntil || 0, g.state.t + 2)
  }
  if (['home', 'pier', 'florist', 'post', 'noodles', 'tailor'].includes(key) && g.state.shop) {
    if (g.state.shop === key) return g.list()[0]
    towards(g, 'leave', i)
  }
  const a = g.list().find((x) => x.key === key)
  const p = g.players[i]
  assert.ok(a, key + ' in ' + (g.state.shop || g.state.zone))
  g.walkTo(p, a)
  for (let n = 0; n < 560 && p.route.length; n++) g.tick(1 / 60)
  if (key === 'door') assert.equal(g.state.zone, 'town')
  else if (key === 'home') assert.equal(g.state.zone, 'room')
  else if (a.entrance) assert.equal(g.state.shop, key)
  else if (key === 'leave') assert.equal(g.state.shop, null)
  else assert.ok(!p.route.length && at(p, a) < a.r + 0.05, 'arrived at ' + key)
  return a
}
test('sealing needs both materials and a scene, in either order, with swaps and retry after spoilage', () => {
  const g = createGame()
  open(g, 0)
  tune(g, 'rain')
  use(g, 'crank')
  assert.equal(g.state.phase, 'arrange')
  use(g, 'wax')
  advance(g, 11.2)
  assert.equal(g.state.failed, 1)
  use(g, 'wax')
  advance(g, 3.1)
  use(g, 'wax')
  assert.equal(g.players[0].held, 5)
  advance(g, 8.82)
  g.pass(g.players[0])
  advance(g, 1.2)
  assert.equal(g.state.failed, 2)
  assert.ok(!g.players.some((p) => p.held === 5))
  use(g, 'wax')
  use(g, 'paper', 1)
  advance(g, 3.12)
  use(g, 'wax')
  assert.deepEqual(
    g.players.map((p) => p.held),
    [5, 4],
  )
  g.pass(g.players[0])
  advance(g, 1)
  assert.deepEqual(
    g.players.map((p) => p.held),
    [4, 5],
  )
  use(g, 'desk', 1)
  use(g, 'desk', 0)
  use(g, 'desk')
  assert.equal(g.state.sealed, true)
  assert.equal(g.players[0].held, 6)
  assert.ok(g.state.remaining > 0)
})
test('after the bell the letter arrives next morning, never a forced restart', () => {
  const g = createGame()
  listen(g, 2)
  const before = g.state.remaining
  advance(g, 72)
  assert.equal(g.state.phase, 'note')
  assert.equal(g.state.remaining, before)
  g.advance()
  advance(g, 110)
  assert.equal(g.state.remaining, 0)
  tune(g, 'lamp')
  seal(g)
  use(g, 'crank')
  assert.equal(g.state.last.late, true)
  assert.equal(g.state.last.method, 'post')
  g.advance()
  assert.equal(g.state.zone, 'room')
  assert.equal(g.state.remaining, null)
})
test('a resident receiving the sealed letter must match the commission and carrier', () => {
  const g = createGame()
  open(g, 0)
  tune(g, 'rain')
  tune(g, 'lamp')
  assert.equal(g.state.linked, true)
  seal(g)
  towards(g, 'door')
  assert.equal(g.state.zone, 'town')
  const w = g.state.world
  const r = towards(g, 'npc1')
  assert.ok(conversation(g.state, r, g.players[0]).choices.some(([k]) => k === 'deliver'))
  g.answer(g.players[1], r, 'deliver')
  g.answer(g.players[0], w.people[2], 'deliver')
  assert.equal(g.state.phase, 'arrange')
  g.answer(g.players[0], r, 'deliver')
  assert.equal(g.state.last.method, 'hand')
  assert.equal(g.state.last.late, false)
  assert.equal(g.state.last.linked, true)
  const other = createGame(g.state.letters, undefined, journal(w))
  assert.equal(other.state.world.people[1].completed, 1)
  assert.match(other.state.world.people[1].mem.at(-1), /亲手/)
})
test('each neighbor can request, move, receive a gift, and extend the running clock only once', () => {
  for (const f of favors) {
    const g = createGame(),
      w = g.state.world
    open(g, f.i % 3)
    towards(g, 'door')
    const p = g.players[0]
    const giver = towards(g, 'npc' + f.i)
    g.answer(p, giver, 'accept')
    assert.equal(w.favor.i, f.i)
    const src = ['florist', 'pier', 'post'][f.source]
    if (g.state.shop !== src) towards(g, src)
    if (src !== 'pier') {
      towards(g, src === 'florist' ? 'bouquet' : 'print')
      assert.equal(p.held, 7)
    } else assert.equal(p.held, 7)
    const to = towards(g, 'npc' + f.to)
    const t = g.state.remaining
    assert.equal(g.answer(p, to, 'give'), f.end)
    assert.equal(p.held, null)
    assert.equal(w.favor, null)
    assert.equal(g.state.remaining, t + 15)
    g.answer(p, to, 'give')
    assert.equal(g.state.remaining, t + 15)
    const giverAgain = towards(g, 'npc' + f.i)
    assert.ok(!conversation(g.state, giverAgain, p).choices.some(([k]) => k === 'accept'))
  }
})
test('resident pairs move and share memories while both interns remain indoors', () => {
  const g = createGame(),
    w = g.state.world,
    x = w.people[0].x
  advance(g, 32)
  assert.notEqual(w.people[0].x, x)
  advance(g, 24)
  assert.ok(w.people.every((n) => n.meetings > 0 && n.mem.length > 0))
  assert.equal(g.state.zone, 'room')
})

test('interns can bring a unique new commission back from the riverside', () => {
  for (const [wish, n] of [0, 2, 5].entries()) {
    const g = createGame()
    towards(g, 'door')
    const person = towards(g, 'npc' + n)
    g.answer(g.players[0], person, 'collect')
    assert.equal(g.players[0].held, wish)
    assert.ok(!conversation(g.state, person, g.players[1]).choices.some(([key]) => key === 'collect'))
    towards(g, 'home')
    assert.equal(g.state.zone, 'room')
    use(g, 'crank')
    assert.equal(g.state.id, wish)
    assert.equal(g.state.phase, 'tune')
  }
})

test('wind steals unweighted paper, a partner can recover it and a lantern buys time for hot wax', () => {
  const g = createGame()
  open(g, 1)
  use(g, 'paper')
  use(g, 'desk')
  tune(g, 'wind')
  assert.ok(g.state.loose && !g.state.paper)
  use(g, 'paper')
  assert.equal(g.players[0].held, null)
  use(g, 'pet', 1)
  assert.equal(g.players[1].held, 4)
  assert.ok(g.state.rescued && !g.state.loose)
  use(g, 'desk', 1)
  use(g, 'wax')
  advance(g, 3.5)
  use(g, 'wax')
  tune(g, 'lamp', 1)
  assert.ok(g.state.waxTime > 9)
  use(g, 'desk')
  use(g, 'desk')
  assert.ok(g.state.sealed)
  use(g, 'crank')
  assert.ok(g.state.last.rescued)
})
test('wax already on the desk protects the paper against wind', () => {
  const g = createGame()
  open(g, 2)
  use(g, 'wax')
  advance(g, 3.2)
  use(g, 'wax')
  use(g, 'desk')
  use(g, 'paper')
  use(g, 'desk')
  tune(g, 'wind')
  assert.equal(g.state.loose, false)
  assert.ok(g.state.paper && g.state.wax)
})

test('multi-turn resident banter advances steps and duo memories persist across reload', () => {
  const g = createGame()
  towards(g, 'door')
  const n = towards(g, 'npc0')
  g.answer(g.players[0], n, 'ask')
  g.answer(g.players[0], n, 'ask')
  assert.equal(n.askStep, 2)
  g.answer(g.players[0], n, 'stay')
  assert.equal(n.stayStep, 1)
  recordDuo(g.state, 0, 'pair0:meet', '实习生在江边当场拆穿了陈屿的最后一格胶片。')
  assert.deepEqual(g.state.world.duos, ['pair0:meet'])
  const reloaded = createGame(g.state.letters, undefined, journal(g.state.world))
  assert.deepEqual(reloaded.state.world.duos, ['pair0:meet'])
  assert.match(reloaded.state.world.people[1].mem.at(-1), /最后一格胶片/)
})

test('a sustained run into the umbrella and the front shelves keeps hat clearance for both interns', () => {
  for (const [i, station, side] of [
    [0, 'rain', -1],
    [1, 'wind', 1],
  ]) {
    const g = createGame(),
      p = g.players[i]
    p.z = 2.4
    const dir = [
      [0, 0],
      [0, 0],
    ]
    dir[i] = [side, 0]
    for (let j = 0; j < 220; j++) {
      g.tick(1 / 60, dir)
      assert.ok(inside(p.x, p.z))
      assert.ok(Math.abs(p.x) <= 8.35)
      assert.ok(at(p, byKey.rain) >= rainClearance)
    }
    if (i === 0) assert.equal(g.near(p).key, station)
    towards(g, station, i)
    assert.equal(g.near(p).key, station)
    assert.ok(at(p, byKey[station]) >= rainClearance)
  }
  assert.ok(!inside(-9.65, 3.25))
  assert.ok(!inside(-8.45, 1.55))
  assert.ok(!inside(9.65, 3.25))
})
test('opposing keyboard inputs cannot bury one intern in the other, even against a counter', () => {
  const g = createGame()
  for (let j = 0; j < 140; j++) {
    g.tick(1 / 60, [
      [1, 0],
      [-1, 0],
    ])
    assert.ok(at(...g.players) > 1.12)
  }
  for (let j = 0; j < 220; j++) {
    g.tick(1 / 60, [
      [-1, 0],
      [-1, 0],
    ])
    assert.ok(at(...g.players) > 1.12)
    for (const p of g.players) assert.ok(inside(p.x, p.z))
  }
})

test('walking up the rounded edge from the flower vase slides into the aisle without clipping', () => {
  const g = createGame(),
    p = g.players[0]
  p.z = 2.4
  for (let j = 0; j < 180; j++) g.tick(1 / 60, [[-1, 0]])
  assert.equal(g.near(p).key, 'rain')
  for (let j = 0; j < 95; j++) {
    g.tick(1 / 60, [[0, -1]])
    assert.ok(inside(p.x, p.z))
    assert.ok(at(p, byKey.rain) >= rainClearance)
  }
  assert.ok(p.z < -1.1)
})

test('elephant watering 3-tap blooms flower scene, extends ferry clock and cools hot wax', () => {
  const g = createGame()
  open(g, 0)
  use(g, 'wax')
  advance(g, 7.6)
  assert.ok(g.state.heating >= 7)
  const p = walk(g, 'garden')
  g.act(p, byKey.garden)
  assert.equal(g.state.water, 1)
  assert.ok(!g.state.effects.includes('flower'))
  g.act(p, byKey.garden)
  assert.equal(g.state.water, 2)
  const before = g.state.remaining
  g.act(p, byKey.garden)
  assert.equal(g.state.water, 3)
  assert.ok(g.state.effects.includes('flower'))
  assert.ok(g.state.remaining > before + 9.5)
  assert.ok(g.state.heating < 6)
  use(g, 'wax')
  use(g, 'desk')
  use(g, 'paper')
  use(g, 'desk')
  use(g, 'desk')
  use(g, 'crank')
  assert.ok(g.state.last.effects.includes('flower'))
  assert.equal(g.state.last.stars, 3)
})

test('service bell summons Riceball to rescue loose paper, press shutter and steady hot wax', () => {
  const g = createGame()
  open(g, 1)
  use(g, 'paper')
  use(g, 'desk')
  tune(g, 'wind')
  assert.ok(g.state.loose && !g.state.paper)
  const p2 = walk(g, 'bell', 1)
  g.act(p2, byKey.bell)
  assert.ok(!g.state.loose && g.state.paper && g.state.rescued)
  use(g, 'photo')
  assert.ok(g.state.countdown > 0)
  g.act(p2, byKey.bell)
  assert.equal(g.state.countdown, 0)
  assert.ok(g.state.effects.includes('photo'))
  use(g, 'wax')
  advance(g, 3.2)
  use(g, 'wax')
  advance(g, 3)
  const wBefore = g.state.waxTime
  g.act(p2, byKey.bell)
  assert.ok(g.state.waxTime > wBefore + 2.5)
  const wAfter = g.state.waxTime
  g.act(p2, byKey.bell)
  assert.ok(g.state.waxTime <= wAfter)
})

test('dash, high-five, cross-island hot-pass, double-swap, duo seal and town pier bell work safely', () => {
  const g = createGame()
  open(g, 2)
  // Dash stays strictly inside bounds & triggers partner High-Five when bumping partner.
  const [p0, p1] = g.players
  p0.x = -1.2
  p0.z = 2.2
  p1.x = 0.8
  p1.z = 2.2
  assert.equal(g.dash(p0), true)
  for (let i = 0; i < 18; i++) {
    g.tick(1 / 60, [
      [1, 0],
      [0, 0],
    ])
    assert.ok(inside(p0.x, p0.z))
  }
  assert.equal(g.state.highFives, 1)
  assert.ok(p0.boost > 3 && p1.boost > 3)

  // Cross-island hot-pass + mid-air double-swap warms wax & adds +5s once.
  use(g, 'wax', 0)
  use(g, 'paper', 1)
  advance(g, 3.2)
  use(g, 'wax', 0)
  advance(g, 3)
  const waxBefore = g.state.waxTime
  const clockBefore = g.state.remaining
  g.pass(p0)
  advance(g, 0.8)
  assert.equal(g.state.doubleSwaps, 1)
  assert.equal(g.state.hotPasses, 1)
  assert.ok(g.state.waxTime > waxBefore + 1.5)
  assert.ok(g.state.remaining > clockBefore + 3.5)

  // Both interns gather at desk -> Tandem Duo Seal!
  tune(g, 'lamp', 0)
  use(g, 'desk', 1)
  use(g, 'desk', 0)
  walk(g, 'desk', 1)
  use(g, 'desk', 0)
  assert.equal(g.state.sealed, true)
  assert.equal(g.state.duoSeal, true)

  // Town pier bell extends ferry clock once (+8s), florist petals boost A-Tang's trust once.
  towards(g, 'door', 0)
  // The walk down the long pier takes more time than the compact quay.
  // Check the actual deadline increase independently of the walking time.
  const ferryDeadline = g.state.t + g.state.remaining
  towards(g, 'pier', 0)
  assert.equal(g.state.pierBoostUsed, true)
  assert.ok(Math.abs(g.state.t + g.state.remaining - ferryDeadline - 8) < 1e-6)
  const pierAfter = g.state.remaining
  g.act(p0, g.list().find((s) => s.key === 'pier'))
  assert.equal(g.state.remaining, pierAfter)
  const trustBefore = g.state.world.people[2].trust
  towards(g, 'florist', 0)
  towards(g, 'bouquet', 0)
  assert.equal(g.state.world.people[2].trust, trustBefore + 1)
  towards(g, 'leave', 0)

  towards(g, 'home', 0)
  use(g, 'crank', 0)
  assert.equal(g.state.last.duoSeal, true)
  assert.equal(g.state.last.stars, 3)
  assert.equal(g.state.last.highFives, 1)
})
