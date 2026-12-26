import { T } from '../../src/craft.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { assets, exportModel } from '../../src/quay/exchange.js'
window.files = Object.keys(assets)
window.exportStage = async (key) => {
  const data = await exportModel(key)
  const { scene, animations } = await new GLTFLoader().parseAsync(data, '')
  let meshes = 0,
    triangles = 0,
    nodes = 0,
    colour = true,
    textures = new Set()
  scene.traverse((o) => {
    nodes++
    if (o.isMesh) {
      meshes++
      const g = o.geometry
      if (!g.attributes.color) colour = false
      if (!g.attributes.normal || !g.attributes.position)
        throw Error('Missing normals or positions on ' + o.name)
      triangles += (g.index?.count ?? g.attributes.position.count) / 3
      if (o.material.map) textures.add(o.material.map)
    }
  })
  if (animations.length) {
    const mixer = new T.AnimationMixer(scene)
    const clip = animations[0]
    const moving = new Set(clip.tracks.map((t) => t.name.split('.')[0]))
    for (const name of moving) if (!scene.getObjectByName(name)) throw Error('Lost animation pivot ' + name)
    const a = mixer.clipAction(clip)
    a.play()
    const pivot = scene.getObjectByName([...moving][0])
    mixer.setTime(0)
    pivot.updateMatrix()
    const before = pivot.matrix.clone()
    mixer.setTime(0.318)
    pivot.updateMatrix()
    if (pivot.matrix.equals(before)) throw Error('Frozen animation ' + key)
    mixer.setTime(0)
  }
  const bounds = new T.Box3().setFromObject(scene, true)
  const metres = bounds
    .getSize(new T.Vector3())
    .toArray()
    .map((x) => Math.round(x * 1000) / 1000)
  window.fileData = data
  return {
    key,
    title: assets[key][0],
    bytes: data.byteLength,
    nodes,
    meshes,
    triangles,
    colour,
    textures: textures.size,
    metres,
    tracks: animations[0]?.tracks.length || 0,
  }
}
window.chunk = async (off) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(new Blob([window.fileData.slice(off, off + 1024 * 1024)]))
  })
