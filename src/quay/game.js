import { isRaining } from '../rain.js'
import { T, glow, clamp } from '../craft.js'
import { collection } from './sets.js'
import { presentation } from './presentation.js'

// World-space centres and the usable width/height in the 16:9 game frame.
// Interactions, navigation and the actions themselves still belong to district.js.
const anchors = {
  noodles: [-8.426, 2.179, -2.511, 11.24, 15.91],
  florist: [-4.997, 2.179, -2.511, 10.371, 15.91],
  // Reserve the lit top shelves above a passer-by's torso. The lower half
  // stays available for talking to a resident standing at the machine.
  vendor: [-3.391, 1.513, -1.741, 4.42, 7.396, 61],
  post: [6.05, 2.179, -2.511, 10.095, 15.91],
  tailor: [9.152, 2.179, -2.511, 10.178, 15.91],
  pier: [-0.061, 1.967, -6.026, 7.691, 12.717],
  home: [0, 0.21, 4.911, 12.853, 5.816],
  broth: [-1.283, 1.646, -2.655, 14.6, 15.42],
  fridge: [4.677, 1.382, -0.921, 10.57, 20.11],
  print: [0.149, 1.284, -2.557, 17.53, 13.59],
  tripod: [4.38, 1.634, -0.849, 11.472, 18.36],
  bouquet: [-0.267, 1.52, -2.548, 15.32, 15.87],
  phone: [-2.445, 1.496, -2.439, 8.91, 10.672],
  sew: [0.889, 1.478, -2.501, 15.53, 15.49],
  height: [3.578, 1.911, -3.035, 8.505, 18.21],
}
function frame(shop, orbit, mx, mz, spanX, scenery) {
  const yaw = clamp(orbit + (scenery ? 0 : mx * 0.007), -0.26, 0.26)
  if (shop)
    return {
      w: 13.127 + Math.abs(yaw) * 1.182,
      y: 1.763,
      x: scenery ? 0 : clamp(mx * 0.119, -0.366, 0.366),
      z: -0.314 + (scenery ? 0 : mz * 0.067),
      angle: 19.3,
      fov: 34,
      yaw,
    }
  return {
    w: scenery ? 26.24 : 25.32 + Math.max(0, spanX - 14) * 0.241 + Math.abs(yaw) * 1.472,
    y: scenery ? 3.883 : 3.424,
    x: scenery ? 0 : clamp(mx * 0.089, -0.784, 0.784),
    z: scenery ? 0 : clamp(mz * 0.083, -0.374, 0.343),
    angle: scenery ? 12.81 : 14.44,
    fov: 34,
    yaw,
  }
}
function groundShadow(parent, w, d, z) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.ShadowMaterial({ color: 0x241224, opacity: 0.321, depthWrite: false }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(0, 0.008, z)
  mesh.receiveShadow = true
  mesh.name = 'Contact'
  parent.add(mesh)
}
function windowRain(parent) {
  const paths = new Float32Array(6 * 132)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(paths, 3))
  const lines = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({ color: 0xd3ecff, opacity: 0.497, transparent: true, depthWrite: false }),
  )
  lines.frustumCulled = false
  parent.add(lines)
  return (s, t) => {
    lines.visible = isRaining(s)
    if (!lines.visible) return
    for (let i = 0; i < 132; i++) {
      const x = ((i * 7.312) % 12) - 6,
        y = 4.296 - ((t * (2.226 + (i % 3) * 0.565) + i * 0.446) % 3.351)
      paths.set([x, y, -5.58, x - 0.036, y - 0.214, -5.58], i * 6)
    }
    geometry.attributes.position.needsUpdate = true
  }
}

export function modeledDistrict(e, root, quay, inside) {
  const sets = collection()
  root.add(sets.root)
  groundShadow(quay, 21.114, 7.548, 1.717)
  groundShadow(quay, 2.489, 4.911, -4.371)
  groundShadow(inside, 11.752, 7.401, 0.199)
  const rain = windowRain(inside)
  const wink = glow(inside, 0, 0, 0, 1.799, 0xffd467, 0.54)
  const targets = { florist: 'phone', noodles: 'fridge', post: 'tripod', tailor: 'height' }
  const highQuality = !new URLSearchParams(location.search).has('simple')
  let room, grade
  return {
    anchors,
    frame,
    layout(shop) {
      room = shop
      e.scene.fog = null
      sets.show(shop || 'quay')
      e.amb.intensity = room ? 0.879 : 0.758
      e.fill.intensity = room ? 0.298 : 0.357
      e.key.intensity = room ? 1.331 : 1.107
      e.rim.intensity = room ? 0.746 : 1.084
    },
    update(s, t) {
      sets.update(s, t)
      if (room) {
        rain(s, t)
        const [x, y, z] = anchors[targets[room]]
        wink.position.set(x, y + 0.214, z + 0.641)
        wink.material.opacity = clamp(0.72 - (s.t - s.detailAt) * 0.59, 0, 0.72)
        wink.visible = wink.material.opacity > 0
      }
    },
    render() {
      if (!highQuality) {
        e.render()
        return
      }
      if (!grade) grade = presentation(e.gl)
      grade.render(e.scene, e.cam, !!room)
    },
  }
}
