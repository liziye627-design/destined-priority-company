import { T, TAU, sin, cos } from '../craft.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { makeSet, scenery } from './sets.js'

// A standalone room never includes the harbour through its window. Keeping
// the distant shore in its own file makes "frame selection" usable in a DCC.
export const assets = {
  quay: ['临江老街', 'quay'],
  west: ['沿江路15号', 'quay', 'West_block'],
  east: ['沿江路17号', 'quay', 'East_block'],
  noodles: ['晚风面馆', 'noodles'],
  florist: ['花信铺', 'florist'],
  post: ['拾光照相馆', 'post'],
  tailor: ['祝岚裁缝铺', 'tailor'],
  bus: ['7路公交', 'quay', 'Route_7'],
  ferry: ['新安渡轮', 'river', 'Xin_an_ferry'],
  river: ['江面与对岸', 'river', 'River'],
  sky: ['月夜天空', 'river', 'Dusk'],
}
export function animation(root) {
  const tracks = []
  const times = Array.from({ length: 97 }, (_, i) => i / 24)
  const turn = (node, axis, amount) => {
    const q = []
    const delta = new T.Quaternion(),
      unit = new T.Vector3()
    unit[axis] = 1
    for (const t of times) {
      delta.setFromAxisAngle(unit, amount((TAU * t) / 4))
      q.push(...node.quaternion.clone().multiply(delta).toArray())
    }
    tracks.push(new T.QuaternionKeyframeTrack(node.uuid + '.quaternion', times, q))
  }
  const shift = (node, axis, amount) => {
    const coords = []
    for (const t of times) {
      const v = node.position.clone()
      v[axis] += amount((TAU * t) / 4)
      coords.push(...v.toArray())
    }
    tracks.push(new T.VectorKeyframeTrack(node.uuid + '.position', times, coords))
  }
  root.traverse((node) => {
    if (!node.isGroup) return
    switch (node.name) {
      case 'Fan_blades':
        turn(node, 'z', (a) => -3 * a)
        break
      case 'Washing':
        turn(node, 'x', (a) => 0.137 * sin(a + node.position.x))
        break
      case 'Hanging_fern':
        turn(node, 'z', (a) => 0.044 * sin(a + node.position.x))
        break
      case 'Bronze_bell':
        turn(node, 'z', (a) => 0.192 * sin(2 * a))
        break
      case 'Treadle':
        turn(node, 'x', (a) => 0.204 * sin(6 * a))
        break
      case 'Handwheel':
        turn(node, 'x', (a) => 6 * a)
        break
      case 'Flywheel':
        turn(node, 'x', (a) => 3 * a)
        break
      case 'Needle':
        shift(node, 'y', (a) => 0.061 * sin(6 * a))
        break
      case 'Xin_an_ferry':
        shift(node, 'y', (a) => 0.055 * sin(a))
        turn(node, 'z', (a) => 0.018 * sin(2 * a))
        break
      case 'Bakelite_receiver':
        turn(node, 'z', (a) => 0.053 * sin(12 * a) * Math.max(0, cos(a)))
        break
    }
    if (node.name.startsWith('Drying_')) turn(node, 'x', (a) => 0.096 * sin(a + node.position.x))
  })
  return tracks.length ? [new T.AnimationClip('Summer_evening', 4, tracks)] : []
}
export function exchangeModel(key) {
  const [title, source, name] = assets[key]
  const set = source === 'river' ? scenery(false) : makeSet(source, false)
  set.update(
    { t: 4, effects: [], detailAt: -10, petalsAt: -10, servedAt: 1, pierBellAt: -10, printAt: 1, sewnAt: 1 },
    4,
  )
  const root = name ? set.root.getObjectByName(name) : set.root
  if (!root) throw Error('Missing model ' + key)
  root.removeFromParent()
  if (key === 'ferry') root.getObjectByName('Wake')?.removeFromParent()
  if (name && key !== 'sky') {
    root.position.set(0, 0, 0)
    root.rotation.set(0, 0, 0)
  }
  root.userData = { title, units: 'metres', town: '晚风镇', period: '2000-07', light: 'baked vertex colour' }
  // Avoid storing empty nodes for particles that live only in the game.
  const empty = []
  root.traverse((node) => {
    if (node.name === 'Falling_camellias' || !node.visible) empty.push(node)
    if (node.material?.map) {
      const map = node.material.map
      if (
        [
          'wall',
          'wood',
          'wood-upright',
          'stucco',
          'cloth',
          'Wet flagstones',
          'Oak parquet',
          'Mosaic',
          'Asphalt',
          'Blue hour reflections',
        ].includes(map.name)
      )
        map.userData.mimeType = 'image/jpeg'
    }
  })
  empty.forEach((node) => node.removeFromParent())
  root.updateMatrixWorld(true)
  return root
}
export async function exportModel(key) {
  const root = exchangeModel(key)
  const clips = animation(root)
  const exporter = new GLTFExporter()
  const raw = await exporter.parseAsync(root, {
    binary: true,
    trs: true,
    onlyVisible: true,
    animations: clips,
  })
  if (!(raw instanceof ArrayBuffer)) throw Error('GLB export did not return binary data')
  return raw
}
