import assert from 'node:assert/strict'
import test from 'node:test'
import { archive, cuts, deliveryCut, inTown, nextSceneHint, openingCut } from '../src/cuts.js'

const letter = (effects = ['photo'], props = {}) => ({ id: 0, effects, no: 8, ...props })
const town = (...letters) => ({ phase: 'pick', zone: 'town', shop: 'noodles', letters })

test('the shot actually sent selects the close-up and missing the ferry removes the call', () => {
  for (const printKind of ['cat', 'glass', 'posed']) {
    const id = deliveryCut(letter(['rain', 'photo'], { printKind }))
    assert.equal(id, printKind)
    assert.ok(cuts[id].lines.some(([, text]) => text === '那我陪你等。'))
    const late = deliveryCut(letter(['photo'], { printKind, late: true }))
    assert.equal(late, 'A13')
    assert.ok(!cuts[late].lines.some(([, text]) => text.includes('十二分钟')))
  }
  assert.equal(deliveryCut(letter(['photo'])), 'posed')
  assert.equal(deliveryCut(letter(['wind'])), 'A10')
  assert.equal(deliveryCut(letter(['lamp'], { late: true })), 'dawn')
  assert.equal(deliveryCut(letter([], { id: 3 })), null)
})

test('a film replay, a different household or a timed order cannot start Saturday', () => {
  const log = archive({ seen: ['film0'] }, [])
  assert.equal(inTown('door', town(letter(['wind'])), log), undefined)
  assert.equal(inTown('door', town(letter(['photo'], { id: 1 })), log), undefined)
  assert.equal(inTown('door', { ...town(letter()), phase: 'arrange' }, log), undefined)
  assert.equal(inTown('serve', town(letter()), log), undefined)
  assert.equal(inTown('door', town(letter()), log), 'B01')
  assert.equal(inTown('door', town(), archive({ seen: ['cat'] }, [])), 'B01')
})

test('the call needs a bowl and the later endings need one more real delivery', () => {
  const s = town(letter())
  const log = archive({ seen: ['B01'] }, [0])
  assert.equal(inTown('door', s, log), undefined)
  assert.equal(inTown('serve', s, log), 'B22')
  log.seen.add('B22')
  log.callAfter = 8
  assert.equal(inTown('door', s, log), undefined)
  assert.match(nextSceneHint(s, log), /再送/)
  s.letters.unshift(letter(['lamp'], { id: 2, no: 9 }))
  assert.equal(inTown('door', s, log), 'A14')
  log.seen.add('A14')
  assert.equal(inTown('door', s, log), undefined)
  assert.equal(inTown('door', { ...s, shop: 'post' }, log), 'A15')
  assert.deepEqual(Object.keys(cuts).filter(id => cuts[id].lines.some(([, t]) => t.includes('我爱你'))), ['A14'])
})

test('only real cooperation opens the staff photo, and old saves keep their films', () => {
  assert.equal(openingCut({ id: 3, letters: [letter()] }), 'S')
  for (const flag of ['duoSeal', 'passes', 'highFives'])
    assert.equal(openingCut({ id: 3, letters: [letter([], { [flag]: 1 })] }), 'P')
  const log = archive({ seen: ['xx', 'A01', 'A01', 'film7', '__proto__'], callAfter: {} }, [1, 3])
  assert.deepEqual([...log.seen], ['A01', 'film1', 'film3'])
  assert.equal(log.callAfter, null)
  assert.deepEqual([...archive(null, []).seen], [])
})
