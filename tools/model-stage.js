import { T, PI, TAU } from '../src/craft.js'
import { employee, riceball } from '../src/cast.js'
import { surface } from '../src/render.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const { scene, gl, cam, view, key, amb, render } = surface(document.querySelector('canvas'), true)
const cast = [employee(scene, 0), employee(scene, 1), riceball(scene)]
const names = ['red', 'blue', 'riceball']
gl.setPixelRatio(1)
gl.setSize(1024, 1024, false)
amb.intensity = 2.03
key.intensity = 1.925
Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.8, bottom: -2.8 })
key.shadow.camera.updateProjectionMatrix()
gl.setClearColor(0, 0)
cast.forEach(({ root }, i) => {
  root.name = names[i]
  let k = 0
  root.traverse((o) => {
    if (o.isGroup && !o.name) o.name = 'joint_' + k++
    if (o.isMesh && o.material.isMeshBasicMaterial && o.material.transparent) o.visible = false
  })
})
function animate(actor, i, style, u) {
  const t = 1.4 + u * ({ walk: 0.68, wind: 1.46, purr: 2.3, hold: 2.6, smile: 1.8 }[style] || 4.1)
  if (i === 2) actor.pose(t, style === 'purr' ? 1 : 0)
  else
    actor.pose(
      t,
      style === 'walk' ? 1 : 0,
      style === 'hold' && u >= 0.09 && u < 0.91,
      style === 'wind',
      TAU * u,
      style === 'smile' ? Math.sin(Math.PI * u) : 0,
    )
}
function motion(actor, i, style, duration) {
  const tracks = [],
    times = [],
    channels = []
  actor.root.traverse((o) => {
    if (o.isGroup)
      for (const property of ['position', 'quaternion', 'scale']) channels.push({ o, property, values: [] })
  })
  const steps = Math.ceil(duration * 30)
  for (let j = 0; j <= steps; j++) {
    const u = j / steps
    times.push(u * duration)
    animate(actor, i, style, u)
    for (const ch of channels) ch.values.push(ch.o[ch.property].toArray())
  }
  for (const { o, property, values } of channels) {
    if (!values.some((a) => a.some((v, k) => Math.abs(v - values[0][k]) > 1e-5))) continue
    // Close each loop at the starting pose.
    values[steps] = values[0]
    const Type = property === 'quaternion' ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack
    tracks.push(new Type(o.name + '.' + property, times, values.flat()))
  }
  return new T.AnimationClip(style, duration, tracks)
}
window.castFile = async (i) => {
  const a = cast[i]
  a.root.visible = true
  a.root.rotation.set(0, 0, 0)
  const actions =
    i === 2
      ? [
          ['nap', 4],
          ['purr', 2.3],
        ]
      : [
          ['idle', 4.1],
          ['walk', 0.68],
          ['wind', 1.46],
          ['hold', 2.6],
          ['smile', 1.8],
        ]
  const animations = actions.map(([name, d]) => motion(a, i, name, d))
  animate(a, i, 'idle', 0)
  const copy = a.root.clone()
  const skipped = []
  copy.traverse((o) => {
    if (!o.visible || o.isLineSegments) skipped.push(o)
    if (o.isMesh && !o.isLineSegments) {
      o.material = o.material.clone()
      // glTF clips color factors to 1. Fibre shells are retained in the PNGs.
      for (const c of ['r', 'g', 'b']) o.material.color[c] = Math.min(1, o.material.color[c])
    }
  })
  skipped.forEach((o) => o.removeFromParent())
  const file = await new GLTFExporter().parseAsync(copy, { binary: true, trs: true, animations })
  const loaded = await new GLTFLoader().parseAsync(file, '')
  const mixer = new T.AnimationMixer(loaded.scene)
  for (const clip of loaded.animations) {
    mixer.clipAction(clip).play()
    mixer.update(0.24)
    mixer.stopAllAction()
  }
  const size = new T.Box3().setFromObject(loaded.scene).getSize(new T.Vector3()).toArray()
  const buf = await new Promise((ok, fail) => {
    const reader = new FileReader()
    reader.onload = () => ok(reader.result.split(',')[1])
    reader.onerror = fail
    reader.readAsDataURL(new Blob([file]))
  })
  return {
    buf,
    size,
    slot: !!loaded.scene.getObjectByName('wish_socket'),
    animations: loaded.animations.map((x) => x.name),
  }
}
window.castPng = (i, dir) => {
  cast.forEach((a, j) => (a.root.visible = i === j))
  const a = cast[i]
  animate(a, i, 'idle', 0)
  a.root.rotation.y = dir === 'front' ? (i === 2 ? -0.28 : 0) : dir === 'side' ? PI / 2 : PI
  view(i === 2 ? 1.6 : 2.35, i === 2 ? 0.385 : 0.99, 12, 0, i === 2 && dir === 'front' ? -0.085 : 0)
  cam.top = cam.right
  cam.bottom = cam.left
  cam.updateProjectionMatrix()
  render()
  return gl.domElement.toDataURL('image/png')
}
