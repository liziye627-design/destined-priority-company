import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame } from '../src/game.js'
import { at } from '../src/story.js'
import { shops, placeByKey, shopRooms, streetInside, shopInside, streetPath, isPaintedDistrict } from '../src/district.js'

const routes = [
  ['noodles', 'broth', 'fridge', 'servedAt'],
  ['florist', 'bouquet', 'phone', 'petalsAt'],
  ['post', 'print', 'tripod', 'printAt'],
  ['tailor', 'sew', 'height', 'sewnAt'],
]
function outside() {
  const cues = []
  const g = createGame([], (key) => cues.push(key))
  g.startOutside()
  return { ...g, cues }
}
function step(g, frames, inputs) {
  for (let i = 0; i < frames; i++) {
    g.tick(1 / 60, inputs)
    if (g.state.zone === 'town')
      for (const p of g.players)
        assert.ok((g.state.shop ? shopInside : streetInside)(p.x, p.z), 'feet on current floor')
  }
}
function click(g, key, i = 0) {
  const p = g.players[i]
  const target = g.list().find((a) => a.key === key)
  assert.ok(target, 'available here: ' + key)
  g.walkTo(p, target)
  for (let j = 0; j < 780 && p.route.length; j++) step(g, 1)
  assert.equal(p.route.length, 0, 'arrived at ' + key)
  return target
}

test('town paths stay walkable between shop entrances, alleys, waterfront steps and the pier', () => {
  const points = shops.map(({ ax, az }) => ({ x: ax, z: az }))
  const xs = isPaintedDistrict() ? [-9.83, -2.59, -0.79, 0, 0.79, 2.59, 9.83] : [-23, -17.2, -13.3, -9.4, -4, 0, 4, 9.4, 13.3, 17.2, 23]
  const zs = isPaintedDistrict() ? [-5.46, -3.44, -3.16, -3.04, -1.55, -1.41, -1.29, 4.99] : [-21, -13.5, -11.1, -5.3, 0.5, 6.2, 10.1]
  for (const x of xs)
    for (const z of zs)
      if (streetInside(x, z)) points.push({ x, z })
  for (const start of points) {
    assert.ok(streetInside(start.x, start.z))
    for (const finish of points) {
      let from = start
      for (const to of streetPath(start, finish)) {
        for (let t = 0; t < 1; t += 1 / 128)
          assert.ok(streetInside(from.x + (to.x - from.x) * t, from.z + (to.z - from.z) * t))
        from = to
      }
      assert.deepEqual(from, finish)
    }
  }
  const g = outside()
  g.walkTo(g.players[0], null, { x: -48, z: -80 })
  step(g, 620)
  assert.equal(g.players[0].route.length, 0)
  click(g, 'pier')
  assert.ok(g.state.pierBellAt > 0)
  click(g, 'vendor')
  assert.ok(g.state.sodaAt > 0)
})

test('walking straight through doorways seamlessly transitions without pressing any interact button', () => {
  const g = createGame()
  const [p0] = g.players
  assert.equal(g.state.zone, 'room')
  // Walk straight north through the Wish Loft archway without pressing E or Enter!
  p0.x = -3.85
  p0.z = -3.5
  step(g, 60, [[0, -1]])
  assert.equal(g.state.zone, 'town', 'walking through archway exits into Wind Town with zero button press')
  assert.equal(g.state.shop, null)
  // Continuing to hold W/Up right after stepping out must NOT bounce back inside!
  step(g, 25, [[0, -1]])
  assert.equal(g.state.zone, 'town')

  // Wait out the brief doorway grace period, then walk straight north into Florist open doorway!
  step(g, 50)
  p0.x = placeByKey.florist.x
  p0.z = placeByKey.florist.az + 0.45
  step(g, 40, [[0, -1]])
  assert.equal(g.state.shop, 'florist', 'walking across shop threshold enters shop with zero button press')

  // Wait out grace period, then walk straight south out the shop front doorway back to Wind Town!
  step(g, 50)
  p0.x = 0
  p0.z = 1.6
  step(g, 45, [[0, 1]])
  assert.equal(g.state.shop, null, 'walking out the open front doorway returns to town with zero button press')
  assert.equal(g.state.zone, 'town')

  // Wait out grace period, then walk straight south onto the Wish Loft porch archway to return inside!
  step(g, 50)
  p0.x = 0
  p0.z = placeByKey.home.az - 0.45
  step(g, 45, [[0, 1]])
  assert.equal(g.state.zone, 'room', 'walking into Wish Loft porch returns to workshop with zero button press')
})

test('four shops have independent scenery, resident life, actions, floor limits and a shared exit for both interns', () => {
  const g = outside()
  for (const [j, [shop, counter, detail, prop]] of routes.entries()) {
    const i = j % 2
    const door = click(g, shop, i)
    assert.equal(g.state.shop, shop)
    const fixtures = g.list().filter((a) => !a.key.startsWith('npc')).map((a) => a.key)
    assert.deepEqual(fixtures, [counter, detail, 'leave'])
    const hereNpcs = g.list().filter((a) => a.key.startsWith('npc'))
    assert.ok(hereNpcs.every((n) => n.room === shop), 'only residents inside ' + shop + ' appear indoors')
    assert.ok(g.players.every((p) => !p.pending && !p.route.length))
    assert.ok(at(...g.players) > 3.5)
    // Residents in OTHER rooms must remain unreachable and unanswerable from inside this shop.
    const otherResident = g.state.world.people.find((n) => n.room !== shop)
    assert.ok(otherResident)
    g.walkTo(g.players[i], otherResident)
    assert.equal(g.players[i].route.length, 0)
    assert.equal(g.answer(g.players[i], otherResident, 'accept'), '')
    assert.equal(g.state.world.favor, null)
    // Keyboard walking at a wall, even with a dash, cannot enter another scene.
    g.dash(g.players[1])
    step(g, 80, [
      [-1, -1],
      [1, 1],
    ])
    assert.equal(g.state.shop, shop)
    const book = click(g, detail, 1)
    assert.equal(g.state.notice, book.detail)
    const target = click(g, counter)
    assert.equal(g.near(g.players[0]), target)
    assert.ok(g.state[prop] > 0, counter)
    const presentAfter = g.list().filter((a) => a.key.startsWith('npc'))
    if (presentAfter.length) {
      assert.ok(presentAfter[0].reaction.length > 4, 'resident inside ' + shop + ' reacts to ' + counter)
    }
    if (shop === 'post') {
      assert.ok(g.cues.includes('exposeStreet'))
      assert.ok(g.cues.indexOf('exposeStreet') < g.cues.indexOf('streetSnap'))
    }
    if (shop === 'tailor') {
      const fabric = g.state.fabric
      g.act(g.players[0])
      assert.notEqual(g.state.fabric, fabric)
    }
    click(g, 'leave', 1 - i)
    assert.equal(g.state.shop, null)
    assert.equal(g.state.zone, 'town')
    assert.ok(g.players.every((p) => Math.abs(p.x - door.ax) < 1.1 && !p.pending))
    assert.ok(!g.list().includes(target))
    g.walkTo(g.players[i], target)
    assert.equal(g.players[i].route.length, 0)
  }
  assert.ok(g.state.world.elapsed > 13)
  assert.ok(g.state.world.beat >= 1)
  click(g, 'home')
  assert.equal(g.state.zone, 'room')
  assert.ok(g.list().some((a) => a.key === 'door'))
})

test('a doorway cancels the other path and a flying package cannot cross scenes or duplicate', () => {
  const g = outside(),
    [a, b] = g.players
  // A-Tang starts inside florist; accept her favor right inside the 3D shop, then test doorway cancel & throw.
  click(g, 'florist')
  const n = click(g, 'npc2')
  g.answer(a, n, 'accept')
  assert.equal(g.state.world.favor.item, '白山茶')
  click(g, 'leave')
  g.walkTo(b, placeByKey.tailor)
  click(g, 'florist')
  assert.equal(g.state.shop, 'florist')
  assert.equal(b.pending, null)
  assert.equal(b.route.length, 0)
  click(g, 'bouquet')
  click(g, 'bouquet', 1)
  assert.deepEqual(
    g.players.map((p) => p.held),
    [7, null],
  )
  const exit = shopRooms.florist.find((p) => p.key === 'leave')
  g.walkTo(b, null, { x: exit.ax, z: exit.az })
  step(g, 90)
  assert.equal(g.near(b), exit)
  g.pass(a)
  g.act(b)
  assert.equal(g.state.shop, 'florist')
  step(g, 60)
  assert.equal(b.held, 7)
  g.act(b)
  assert.equal(g.state.shop, null)
  click(g, 'home', 1)
  assert.equal(g.state.zone, 'town')
  click(g, 'florist', 1)
  click(g, 'bouquet', 1)
  assert.ok(g.players.every((p) => p.held === null))
  click(g, 'leave')
  click(g, 'home')
  assert.equal(g.state.zone, 'room')
})

test('the ferry clock keeps running inside, and restarting clears visit props without losing memories', () => {
  const g = outside()
  g.state.remaining = 9
  click(g, 'noodles')
  const remaining = g.state.remaining
  assert.ok(remaining > 0 && remaining < 9)
  const before = g.state.world.people[0].x
  click(g, 'broth')
  step(g, 1100)
  assert.equal(g.state.remaining, 0)
  assert.ok(g.state.departed > 0)
  assert.notEqual(g.state.world.people[0].x, before)
  const memory = [...g.state.world.people[0].mem]
  g.restart()
  assert.equal(g.state.zone, 'room')
  assert.equal(g.state.shop, null)
  assert.ok(g.state.servedAt < 0)
  assert.deepEqual(g.state.world.people[0].mem, memory)
})

test('all three pairs travel between shops and quay, staying on walkable floors and meeting', () => {
  const g = outside()
  const people = g.state.world.people
  const visited = new Set(people.map((n) => n.room || 'quay'))
  for (let j = 0; j < 60 * 52; j++) {
    const starts = people.map(({ x, z, room }) => ({ x, z, room: room || null }))
    g.tick(1 / 60)
    for (const n of people) {
      visited.add(n.room || 'quay')
      assert.ok((n.room ? shopInside : streetInside)(n.x, n.z), n.name + ' inside ' + (n.room || 'quay'))
      if ((n.room || null) === starts[n.i].room) {
        assert.ok(at(n, starts[n.i]) < 0.05, 'no visible jumps when a resident sidesteps')
      }
    }
  }
  assert.ok(visited.size >= 5, 'residents live across quay and all four 3D shops')
  assert.ok(people.every((n) => n.meetings > 0 && n.mem.length > 0))
})
