import test from 'node:test'
import assert from 'node:assert/strict'
import { journal, conversation, favors } from '../src/town.js'
import { createGame } from '../src/game.js'
import { stations, byKey, at, inside, actions } from '../src/story.js'

function advance(g, seconds) {
  for (let i = 0; i < Math.round(seconds * 60); i++) g.tick(1 / 60)
}
function walk(g, id, i = 0) {
  const p = g.players[i],
    a = byKey[id]
  g.walkTo(p, null, { x: a.ax, z: a.az })
  for (let k = 0; k < 395 && p.route.length; k++) g.tick(1 / 60)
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
      for (let n = 0; n < 360 && p.route.length; n++) {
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
  g.walkTo(g.players[0], null, { x: 0, z: 2.24 })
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
  const a = g.list().find((x) => x.key === key)
  const p = g.players[i]
  assert.ok(a, key)
  g.walkTo(p, a)
  for (let n = 0; n < 440 && p.route.length; n++) g.tick(1 / 60)
  if (key === 'door') assert.equal(g.state.zone, 'town')
  else if (key === 'home') assert.equal(g.state.zone, 'room')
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
    towards(g, ['florist', 'pier', 'post'][f.source])
    assert.equal(p.held, 7)
    const to = towards(g, 'npc' + f.to)
    const t = g.state.remaining
    assert.equal(g.answer(p, to, 'give'), f.end)
    assert.equal(p.held, null)
    assert.equal(w.favor, null)
    assert.equal(g.state.remaining, t + 15)
    g.answer(p, to, 'give')
    assert.equal(g.state.remaining, t + 15)
    assert.ok(!conversation(g.state, giver, p).choices.some(([k]) => k === 'accept'))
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

test('a sustained run into the umbrella and the front shelves keeps hat clearance for both interns', () => {
  for (const [i, station, side] of [
    [0, 'rain', -1],
    [1, 'wind', 1],
  ]) {
    const g = createGame(),
      p = g.players[i]
    const dir = [
      [0, 0],
      [0, 0],
    ]
    dir[i] = [side, 0]
    for (let j = 0; j < 165; j++) {
      g.tick(1 / 60, dir)
      assert.ok(inside(p.x, p.z))
      assert.ok(Math.abs(p.x) <= 5.08)
      assert.ok(at(p, byKey.rain) >= 1.84)
    }
    if (i === 0) assert.equal(g.near(p).key, station)
    towards(g, station, i)
    assert.equal(g.near(p).key, station)
    assert.ok(at(p, byKey[station]) > 1.8)
  }
  assert.ok(!inside(-6.65, 2.25))
  assert.ok(!inside(-5.36, 1.21))
  assert.ok(!inside(6.65, 2.25))
})
test('opposing keyboard inputs cannot bury one intern in the other, even against a counter', () => {
  const g = createGame()
  for (let j = 0; j < 120; j++) {
    g.tick(1 / 60, [
      [1, 0],
      [-1, 0],
    ])
    assert.ok(at(...g.players) > 1.3)
  }
  for (let j = 0; j < 160; j++) {
    g.tick(1 / 60, [
      [-1, 0],
      [-1, 0],
    ])
    assert.ok(at(...g.players) > 1.3)
    for (const p of g.players) assert.ok(inside(p.x, p.z))
  }
})

test('walking up the rounded edge from the flower vase slides into the aisle without clipping', () => {
  const g = createGame(),
    p = g.players[0]
  for (let j = 0; j < 120; j++) g.tick(1 / 60, [[-1, 0]])
  assert.equal(g.near(p).key, 'rain')
  for (let j = 0; j < 57; j++) {
    g.tick(1 / 60, [[0, -1]])
    assert.ok(inside(p.x, p.z))
    assert.ok(at(p, byKey.rain) >= 1.84)
  }
  assert.ok(p.z < -0.95)
})
