import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { streetSightlines } from '../src/quay/sightlines.js'
import { model } from '../src/quay/model.js'
import { planeTree } from '../src/quay/flora.js'

function part(root, name, x, z) {
  const object = new Group()
  object.name = name
  object.position.set(x, 0, z)
  root.add(object)
  return object
}

test('the two shopfront corners stay visible when the camera turns past a plane tree', () => {
  for (const side of [-1, 1]) {
    const root = new Group()
    const streetModel = model('Expanded_riverfront', false, 1188)
    planeTree(streetModel, 23.4 * side, 6.5, 1.28, -side)
    const street = streetModel.finish()
    root.add(street)
    const tree = street.getObjectByName('Platanus')
    const shop = part(root, side < 0 ? 'Noodles_house' : 'Tailor_house', 17.2 * side, -6.2)
    const update = streetSightlines(root)
    const eye = new Vector3(23.55 * side, 9.47, 12.94)
    const first = { x: 0, z: 3 }
    const second = { x: 17.96 * side, z: -4.18 }
    update(eye, [first])
    assert.ok(tree.visible, 'a tree to the side stays in view')
    update(eye, [first, second])
    assert.equal(tree.visible, false, 'the second player has an independent sightline')
    assert.ok(street.visible && shop.visible)
    update(eye, [])
    assert.ok(tree.visible, 'scenery mode restores the tree')
  }
})

test('a house cuts away for the riverside path but remains visible behind a player', () => {
  const root = new Group()
  const house = part(root, 'Photo_house', 9.4, -6.2)
  const update = streetSightlines(root)
  const eye = new Vector3(9.4, 9.42, 6.6)
  update(eye, [{ x: 9.4, z: -12.4 }])
  assert.equal(house.visible, false)
  update(eye, [{ x: 9.4, z: -4.2 }])
  assert.ok(house.visible)
})
