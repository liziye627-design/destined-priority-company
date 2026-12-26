import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame } from '../src/game.js'
import { orderSave, restoreOrder } from '../src/order-save.js'
import { archive, inTown, nextSceneHint } from '../src/cuts.js'
import { actions, byKey } from '../src/story.js'
import { available, total, deliver, readCalendar, suggested, takeAnswer, conclude } from '../src/shifts/ledger.js'
import { reply, printIndex } from '../src/shifts/letters.js'
import { stepWork, workbench, traces, keyAction } from '../src/shifts/work.js'
import { landing, canStand, move, steer, change, operate, launch, atRing } from '../src/shifts/landing.js'
import { road, roadblock, stopFor } from '../src/shifts/road.js'

const row = (id, no = 1, detail = null) => ({ id, no, detail, effects: ['rain'] })
const stamped = (ids = [0, 1, 2]) => createGame(ids.map((id, i) => row(id, ids.length - i))).state
const meal = { left: 1, right: 2, gap: false, locks: [true, true] }
const picture = 'data:image/jpeg;base64,/9j/2Q=='
const full = () => {
  const s = stamped()
  const b = readCalendar(null, s)
  conclude(b, 4, meal)
  conclude(b, 5, 'odd')
  takeAnswer(b)
  conclude(b, 6, 'fish')
  return b
}
function steps(g, n) {
  for (let i = 0; i < n * 60; i++) g.tick(1 / 60)
}
function station(g, k) {
  const p = g.players[0]
  g.walkTo(p, byKey[k])
  for (let i = 0; i < 660 && p.route.length; i++) g.tick(1 / 60)
}
function order(g, id) {
  station(g, 'dispenser')
  g.turnCapsule(id)
  g.revealCapsule()
  g.takeCapsule()
  station(g, 'needle')
  station(g, 'crank')
  steps(g, 3)
  station(g, 'needle')
  steps(g, 0.95)
  g.release(g.players[0])
  assert.equal(g.state.phase, 'film')
  g.advance()
  g.advance()
}
function send(g) {
  station(g, 'paper')
  station(g, 'desk')
  station(g, 'wax')
  steps(g, 3.2)
  station(g, 'wax')
  station(g, 'desk')
  station(g, 'desk')
  station(g, 'crank')
  assert.equal(g.state.phase, 'letter')
}

test('six real delivery orders, no graduation photo required, star still unlocks at three', () => {
  for (const orderIds of [
    [0, 1, 2],
    [0, 2, 1],
    [1, 2, 0],
    [1, 0, 2],
    [2, 1, 0],
    [2, 0, 1],
  ]) {
    const b = readCalendar(null, stamped([]))
    const g = createGame([], (kind, data) => {
      if (kind === 'finish') deliver(b, data)
    })
    assert.equal(suggested(b), 0)
    for (const [n, id] of orderIds.entries()) {
      order(g, id)
      assert.equal(total(b), n)
      assert.equal(available(b, id + 4), false)
      station(g, 'rain')
      steps(g, 0.5 / actions.rain.rate)
      g.release(g.players[0])
      assert.deepEqual(g.state.effects, ['rain'])
      send(g)
      assert.equal(total(b), n + 1)
      assert.equal(available(b, id + 4), true)
      assert.equal(g.unlocked(), n === 2)
      g.advance()
    }
    assert.equal(b.jobs[1].kind, 'none')
    assert.equal(available(b, 7), false)
    assert.equal(deliver(b, row(3)), false)
    assert.equal(total(b), 3)
    assert.deepEqual(readCalendar(null, g.state), b)
  }
})

test('details latch once per scene and survive closing a live order, no premature credit', () => {
  for (const [id, value, effect] of [
    [0, 'glass', 'photo'],
    [1, 'paper', 'flower'],
    [1, 'cloth', 'flower'],
    [2, 'early', 'lamp'],
    [2, 'late', 'lamp'],
  ]) {
    const g = createGame()
    assert.equal(g.finishDetail(value), false)
    order(g, id)
    assert.equal(g.finishDetail('other'), false)
    assert.equal(g.finishDetail(value), true)
    assert.equal(g.finishDetail(value), true)
    assert.deepEqual(g.state.effects, [effect])
    assert.deepEqual(g.state.delivered, [])
    const next = createGame()
    const copy = orderSave(g.state)
    assert.ok(restoreOrder(next.state, copy))
    assert.equal(next.state.detail, value)
    send(next)
    assert.equal(next.state.last.detail, value)
    const b = readCalendar(null, next.state)
    assert.equal(b.jobs[id + 1].detail, value)
    if (!id) assert.equal(b.jobs[1].kind, 'glass')
    next.advance()
    assert.equal(next.state.detail, null)
    delete copy.detail
    const older = createGame()
    assert.ok(restoreOrder(older.state, copy))
    assert.equal(older.state.detail, null)
  }
})

test('the register validates imported stamps, keeps lost album pages unknown and never revokes star unlock', () => {
  const s = createGame([{ id: 3, no: 28, effects: [], opened: true }]).state
  const book = readCalendar(
    {
      jobs: [
        null,
        null,
        null,
        null,
        { left: 9, right: 2 },
        '3',
        'oops',
        'string',
        { photo: 'https://example.invalid', hung: true },
      ],
    },
    s,
  )
  assert.equal(total(book), 3)
  assert.equal(book.jobs[1].kind, 'unknown')
  assert.equal(book.jobs[8], null)
  const old = full()
  conclude(old, 7, 'mirror')
  assert.ok(conclude(old, 8, { photo: picture, hung: false }))
  const before = JSON.stringify(old)
  assert.deepEqual(readCalendar(old, s), old)
  assert.equal(JSON.stringify(old), before)
  const empty = readCalendar(old, stamped([]))
  assert.equal(total(empty), 0)
  assert.equal(empty.answer, null)
  assert.equal(s.delivered.length, 4)
})

test('nine prints and a white margin have ten distinct replies, proof never mails itself', () => {
  const names = new Set()
  for (let left = 0; left < 3; left++)
    for (let right = 0; right < 3; right++)
      for (const gap of [false, true]) {
        const w = workbench(4)
        const s = stamped([0])
        const b = readCalendar(null, s)
        const push = (cmd) => stepWork(w, cmd)
        for (let n = 0; n < left; n++) push('r+')
        push('r!')
        push('r-')
        assert.equal(w.left, left)
        push('join')
        assert.equal(w.proof, false)
        for (let n = 0; n < right; n++) push('b+')
        push('b!')
        push('join')
        push('change')
        push('b!')
        assert.equal(push('finish'), undefined)
        assert.equal(b.jobs[4], null)
        push('b!')
        push(gap ? 'gap' : 'join')
        assert.ok(conclude(b, 4, push('finish')))
        assert.deepEqual(b.jobs[4], { left, right, gap })
        assert.equal(printIndex(b.jobs[4]), gap ? 9 : left * 3 + right)
        names.add(reply(b, 4)[0])
        assert.equal(conclude(b, 4, meal), false)
        assert.equal(deliver(b, { ...row(0, 9), effects: ['photo'] }), false)
        assert.deepEqual(readCalendar(b, s), b)
      }
  assert.equal(names.size, 10)
})

test('serving broth after a breakfast print starts the phone without inventing a graduation reel', () => {
  const s = stamped([0])
  Object.assign(s, { zone: 'town', shop: 'noodles' })
  const log = archive(null, s.delivered)
  assert.match(nextSceneHint(s, log), /回访/)
  assert.equal(inTown('door', s, log), undefined)
  assert.equal(inTown('serve', s, log), undefined)
  const b = readCalendar(null, s)
  log.breakfast = conclude(b, 4, meal)
  assert.match(nextSceneHint(s, log), /热面/)
  assert.equal(inTown('serve', s, log), 'B22')
  assert.deepEqual(s.letters[0].effects, ['rain'])
  assert.equal(log.seen.has('B01'), false)
  log.seen.add('B22')
  log.callAfter = s.letters[0].no
  assert.equal(inTown('door', s, log), undefined)
  s.letters.unshift(row(1, 2))
  assert.equal(inTown('door', s, log), 'A14')
})

test('resident tasks need both hats and the right actions, not repeated confirmation', () => {
  for (const [id, keys, result] of [
    [1, ['KeyE', 'ArrowRight', 'Enter', 'Space'], 'glass'],
    [2, ['KeyE', 'KeyE', 'KeyE', 'Enter', 'Enter', 'cloth'], 'cloth'],
    [3, ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'KeyD', 'KeyD', 'KeyD', 'KeyE', 'Enter', 'late'], 'late'],
  ]) {
    const w = workbench(id)
    for (const k of ['b!', 'finish', 'finish']) assert.equal(stepWork(w, k), undefined)
    const outcomes = keys.map((k) => stepWork(w, keyAction(w, k) || k))
    assert.equal(outcomes.pop(), result)
    assert.ok(outcomes.every((v) => !v))
  }
})
test('two physical shoe flowers, an early pedal, a recoverable knot and a role swap', () => {
  for (const pattern of ['odd', 'twin']) {
    const w = workbench(5)
    const push = (k) => stepWork(w, k)
    push('r!')
    push('r!')
    assert.ok(w.knot)
    push('undo')
    assert.deepEqual(w.petals, [0])
    push('undo')
    for (const key of ['r!', 'b+', 'b+', 'r!', 'b+', 'b+', 'r!', 'b-', 'r!', 'b-', 'b-', 'r!']) push(key)
    assert.equal(w.petals.length, 5)
    assert.equal(push('finish'), undefined)
    push(pattern)
    push(pattern === 'odd' ? 'r!' : 'b!')
    assert.equal(w.petals.length, 0)
    for (const cmd of ['+', '!', '+', '+', '!', '+', '+', '!', '-', '!', '-', '-', '!']) {
      const red = (pattern === 'odd') !== (cmd === '!')
      push((red ? 'r' : 'b') + cmd)
    }
    assert.equal(push('finish'), pattern)
  }
})
test('the pier answer survives reload and branches both supper tasks before delivery', () => {
  for (const [detail, late, answer, choices] of [
    ['early', true, 'sit', ['bowl', 'fish']],
    ['late', false, 'pack', ['map', 'time']],
    [null, true, 'pack', ['map', 'time']],
    [null, false, 'sit', ['bowl', 'fish']],
  ]) {
    for (const choice of choices) {
      const b = readCalendar(null, stamped([]))
      const letter = { ...row(2, 1, detail), effects: detail ? ['lamp'] : ['rain'], late }
      deliver(b, letter)
      assert.equal(conclude(b, 6, choice), false)
      assert.equal(takeAnswer(b), answer)
      assert.equal(deliver(b, row(2, 2)), false)
      const restored = readCalendar(b, createGame([letter]).state)
      assert.equal(restored.answer, answer)
      const w = workbench(6)
      const push = (k) => stepWork(w, k, restored.answer)
      for (const cmd of ['b!', 'r!', 'r!', 'b!', 'b!', answer === 'sit' ? 'map' : 'bowl']) push(cmd)
      assert.equal(w.trace, null)
      push(choice)
      push('point1')
      assert.equal(w.drawn, 0)
      assert.equal(push('finish'), undefined)
      for (const n of traces[choice].keys()) push('point' + n)
      assert.ok(conclude(restored, 6, push('finish')))
      assert.equal(restored.jobs[6], choice)
    }
  }
})

test('town travel uses ordinary doors in both directions, skips no counter and holds no items', () => {
  const g = createGame()
  let hit
  const channel = road(g, (i) => {
    hit = i
  })
  for (const [i, a, p] of [
    [4, null, 0],
    [5, null, 1],
    [6, null, 0],
    [6, 'pack', 1],
    [7, null, 0],
    [8, null, 1],
    [4, null, 1],
    [1, null, 1],
  ]) {
    hit = 0
    channel.start(i, a, p)
    for (let n = 0; n < 60 * 31 && channel.trip; n++) {
      g.tick(1 / 60)
      channel.tick()
    }
    const s = g.state
    assert.equal(channel.trip, null)
    assert.equal(s.shop || s.zone, stopFor(i, a)[0])
    if (i > 3) assert.equal(hit, i)
    else assert.equal(s.capsule.id, 0)
    assert.equal(s.servedAt, -10)
    assert.equal(s.world.favor, null)
    assert.deepEqual(
      s.players.map((p) => p.held),
      [null, null],
    )
  }
  g.revealCapsule()
  g.takeCapsule()
  assert.ok(roadblock(g.state))
  assert.equal(g.state.players[1].held, 0)
})

function walkToMark(l, id) {
  operate(l, id)
  for (let n = 0; n < 330 && l.players[id].route.length; n++) {
    move(l, 1 / 60, new Set())
    for (const p of l.players) assert.ok(canStand(p.x, p.z))
  }
}
test('the window and handle are independent, both solutions work on the same stairs', () => {
  for (const method of ['mirror', 'string']) {
    const l = landing(7)
    walkToMark(l, 1)
    assert.equal(l.ready[1], true)
    walkToMark(l, 0)
    assert.equal(l.wind, 1)
    operate(l, 0)
    assert.equal(l.stage, 'wind')
    operate(l, 0)
    assert.equal(l.stage, 'first')
    l.method = method
    change(l, method)
    walkToMark(l, 0)
    assert.equal(launch(l), false)
    walkToMark(l, 1)
    if (method === 'mirror') operate(l, 1)
    assert.ok(atRing(l, 0) && atRing(l, 1))
    assert.equal(launch(l), true)
    assert.equal(l.stage, 'last')
  }
})
test('single keyboard or mouse can set the tripod in either order, leaving cancels the shot', () => {
  for (const first of [0, 1]) {
    const l = landing(8)
    walkToMark(l, first)
    assert.equal(l.stage, 'rig')
    walkToMark(l, 1 - first)
    assert.equal(l.stage, 'pose')
    walkToMark(l, first)
    assert.equal(launch(l), false)
    walkToMark(l, 1 - first)
    assert.ok(launch(l))
    for (let n = 0; n < 25; n++) move(l, 1 / 60, new Set(['KeyS']))
    assert.equal(l.stage, 'pose')
    assert.equal(launch(l), false)
    walkToMark(l, 0)
    steer(l, 1, { x: 4, z: 0.2 })
    assert.deepEqual(l.players[1].route, [])
    assert.ok(launch(l))
  }
})
test('only the eighth shift saves a JPEG, public hanging takes two separate consents', () => {
  for (const hung of [false, true]) {
    const b = full()
    assert.equal(total(b), 6)
    assert.equal(conclude(b, 8, { photo: picture, hung: false }), false)
    assert.ok(conclude(b, 7, 'string'))
    for (const consent of [[], [true, false], [false, true], ['false', true], [true, 1]]) {
      assert.equal(conclude(b, 8, { photo: picture, consent, hung: true }), false)
      assert.equal(suggested(b), 8)
    }
    assert.equal(conclude(b, 8, { photo: 'data:image/svg+xml;base64,bad', hung: false }), false)
    assert.ok(conclude(b, 8, { photo: picture, consent: [true, true], hung }))
    assert.equal(total(b), 8)
    assert.equal(conclude(b, 8, { photo: picture, hung: !hung }), false)
    assert.deepEqual(readCalendar(b, stamped()), b)
  }
})

test('only a real stamped letter can supply a detail, a missing effect stays missing', () => {
  const letters = [{ ...row(0, 8, 'glass'), printKind: 'glass' }, row(1, 6, 'cloth'), row(2, 5, 'late')]
  const s = createGame(letters).state
  const stale = readCalendar(null, s)
  stale.jobs[1].kind = 'glass'
  stale.jobs[1].detail = 'glass'
  stale.jobs[2].detail = 'cloth'
  const restored = readCalendar(stale, s)
  assert.equal(restored.jobs[1].kind, 'none')
  assert.deepEqual(
    restored.jobs.slice(1, 4).map((r) => r.detail),
    [null, null, null],
  )
  for (const entry of [null, {}, { id: -1 }, { id: 3 }, { id: '0' }]) assert.equal(deliver(restored, entry), false)
  assert.equal(total(restored), 3)
  assert.equal(conclude(restored, 4, { ...meal, locks: [true, 'false'] }), false)
})

test('the pier remembers which evening was heard even after repeating the moon order', () => {
  const late = { ...row(2, 1, 'late'), effects: ['lamp'] }
  const early = { ...row(2, 2, 'early'), effects: ['lamp'] }
  const b = readCalendar(null, createGame([late]).state)
  const replay = createGame([early, late]).state
  assert.equal(readCalendar(b, replay).jobs[3].detail, 'early')
  assert.equal(takeAnswer(b), 'pack')
  const back = readCalendar(b, replay)
  assert.deepEqual(back, b)
  assert.equal(back.jobs[3].no, 1)
  assert.equal(conclude(back, 6, 'bowl'), false)
  assert.ok(conclude(back, 6, 'time'))
  assert.deepEqual(readCalendar(back, replay), back)
})

test('a completed story survives the 12-page album rolling on to other mail', () => {
  const b = full()
  assert.ok(conclude(b, 7, 'mirror'))
  assert.ok(conclude(b, 8, { photo: picture, hung: true, consent: [true, true] }))
  const latest = Array.from({ length: 12 }, (_, i) => ({ ...row(2, 50 - i), opened: true, stamps: [0, 1, 2, 3] }))
  const s = createGame(latest).state
  assert.equal(s.letters.length, 12)
  assert.deepEqual(readCalendar(b, s), b)
  const damaged = structuredClone(b)
  damaged.jobs[5] = null
  const recovered = readCalendar(damaged, s)
  assert.equal(total(recovered), 5)
  assert.equal(recovered.jobs[8], null)
  assert.equal(available(recovered, 5), true)
  assert.equal(available(recovered, 7), false)
})
