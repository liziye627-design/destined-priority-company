import { T, PI, TAU } from '../src/craft.js'
import { employee, riceball } from '../src/cast.js'
import { residentDoll } from '../src/residents/index.js'
import { profiles } from '../src/residents/profiles.js'
import { surface } from '../src/render.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const canvas = document.querySelector('canvas')
const street = canvas.hasAttribute('data-residents')
const { scene, gl, view, key, amb, render, rim, fill } = surface(canvas, true)
const cast = street
  ? profiles.map((profile, i) => residentDoll(scene, i))
  : [employee(scene, 0), employee(scene, 1), riceball(scene)]
const names = street ? profiles.map((p) => p.slug) : ['red', 'blue', 'riceball']
if (street) {
  fill.intensity = 0.34
  rim.intensity = 0.81
}
gl.setPixelRatio(1)
gl.setSize(1024, 1024, false)
amb.intensity = 1.05
key.intensity = 1.54
Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.8, bottom: -2.8 })
key.shadow.camera.updateProjectionMatrix()
gl.setClearColor(0, 0)
cast.forEach(({ root }, i) => {
  root.name = names[i]
  if (street) root.scale.setScalar(profiles[i].height)
  let k = 0
  root.traverse((o) => {
    if (o.isGroup && !o.name) o.name = 'joint_' + k++
    if (o.isMesh && o.material.isMeshBasicMaterial && o.material.transparent) o.visible = false
  })
})
function animate(actor, i, style, u, duration) {
  if (street) {
    actor.perform(1.12 + u * duration, style, Math.sin(PI * u) ** 2, TAU * u)
    return
  }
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
    animate(actor, i, style, u, duration)
    // Crossfade only the secondary motion (breath, bangs, blink) at the seam.
    // The second sample has the same stride and gesture, one cycle earlier.
    if (street && u > 0.8) {
      const end = channels.map(ch => ch.o[ch.property].clone())
      animate(actor, i, style, u - 1, duration)
      const mix = 1 - T.MathUtils.smoothstep(u, 0.8, 1)
      channels.forEach(({ o, property }, k) => {
        if (property === 'quaternion') o.quaternion.slerp(end[k], mix)
        else o[property].lerp(end[k], mix)
      })
    }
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
  const actions = street
    ? [['idle', 4.1], ['walk', 0.9], [profiles[i].action, 2.83], ['smile', 1.8], ['shy', 2.6], ['shock', 1.3]]
    : i === 2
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
  animate(a, i, 'idle', 0, 4.1)
  const copy = a.root.clone()
  const skipped = []
  copy.traverse((o) => {
    if (!o.visible || o.isLineSegments) skipped.push(o)
    if (!street && o.isMesh && !o.isLineSegments) {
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
    if (street) {
      if (!clip.validate() || clip.tracks.length === 0) throw new Error('Invalid ' + clip.name)
      for (const track of clip.tracks) {
        const joint = T.PropertyBinding.parseTrackName(track.name).nodeName
        if (!loaded.scene.getObjectByName(joint)) throw new Error('Missing joint ' + joint)
      }
    }
    mixer.clipAction(clip).play()
    mixer.update(clip.duration / 2)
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
    fitted: ['Hand_R', 'Hand_L', 'Leg_R', 'Leg_L', 'Head', 'Keepsake']
      .every((name) => loaded.scene.getObjectByName(name)),
    animations: loaded.animations.map((x) => x.name),
  }
}
window.castPng = (i, dir) => {
  cast.forEach((a, j) => (a.root.visible = i === j))
  const a = cast[i]
  if (street) {
    a.pose(1.12, 0, dir === 'gesture' ? 1 : 0)
    a.root.rotation.y = { front: 0, side: PI / 2, back: PI, gesture: (i % 2 ? -1 : 1) * 0.21 }[dir]
    view(2.48, 0.979, 8, 0, 0, 23, 0, 1)
  } else {
    animate(a, i, 'idle', 0)
    a.root.rotation.y = dir === 'front' ? (i === 2 ? -0.28 : 0) : dir === 'side' ? PI / 2 : PI
    view(i === 2 ? 1.56 : 2.38, i === 2 ? 0.42 : 0.99, 12, 0, i === 2 && dir === 'front' ? -0.06 : 0, 26, 0, 1)
  }
  render()
  return gl.domElement.toDataURL('image/png')
}
