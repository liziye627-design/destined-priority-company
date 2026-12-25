import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export { T }
export const PI = Math.PI,
  TAU = PI * 2,
  sin = Math.sin,
  cos = Math.cos
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const dice = random(31327)
export const clamp = (v, l, h) => Math.max(l, Math.min(v, h))
export function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
export function map(c, repeat = false) {
  const tex = new T.CanvasTexture(c.canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  if (repeat) tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}
export function put(group, obj, x = 0, y = 0, z = 0) {
  group?.add(obj)
  obj.position.set(x, y, z)
  return obj
}
export const group = (...a) => put(a.shift(), new T.Group(), ...a)
const cache = new Map(),
  geos = new Map()
function geo(name, fn) {
  if (!geos.has(name)) geos.set(name, fn())
  return geos.get(name)
}
function grain(type) {
  const c = canvas(512, 512),
    rand = random(7583)
  const pixels = c.createImageData(512, 512)
  const rows = Array.from({ length: 512 }, () => rand() * 32)
  for (let j = 0; j < 512; j++)
    for (let i = 0; i < 512; i++) {
      const k = (j * 512 + i) * 4
      const a = (i * TAU) / 512,
        b = (j * TAU) / 512,
        t = j + 6 * sin(2 * a + sin(3 * b)) + 1.7 * sin(4 * a - 2 * b) + 0.8 * sin(6 * a + 4 * b)
      let l =
        type === 'wood'
          ? 210 +
            rows[Math.floor(t + 512) % 512] +
            7 * sin(t * 0.42) +
            6 * sin(t * 0.07) +
            12 * (rand() - 0.5)
          : type === 'woven'
            ? 205 + 14 * sin(i * 1.57) * cos(j * 0.785) + rand() * 32
            : 165 + rand() * 90
      if (type === 'doll') l = 205 + (l - 210) * 0.32
      for (let p = 0; p < 3; p++) pixels.data[k + p] = l
      pixels.data[k + 3] = 255
    }
  c.putImageData(pixels, 0, 0)
  if (type === 'felt') {
    c.lineWidth = 0.85
    for (let i = 0; i < 18000; i++) {
      c.strokeStyle = rand() > 0.48 ? 'rgba(255,248,228,.35)' : 'rgba(61,22,7,.17)'
      const x = rand() * 520 - 4,
        y = rand() * 520 - 4,
        v = rand() * TAU
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + 7 * cos(v), y + 7 * sin(v))
      c.stroke()
    }
  }
  return map(c, true)
}
const tex = {}
export function material(color, type = 'matte', opt = {}) {
  if (color?.isMaterial) return color
  const key = [color, type, JSON.stringify(opt)].join(':')
  if (!cache.has(key)) {
    let opts = { color, roughness: 0.82, ...opt }
    if (type === 'brass') Object.assign(opts, { metalness: 0.46, roughness: 0.32 })
    if (type === 'bead') Object.assign(opts, { roughness: 0.16, metalness: 0.12 })
    if (['wood', 'felt', 'woven', 'doll'].includes(type)) {
      const t = (tex[type] ??= grain(type))
      Object.assign(opts, {
        map: t,
        bumpMap: t,
        bumpScale: type === 'wood' ? 0.032 : 0.022,
        roughness: type === 'wood' ? 0.64 : 1,
      })
      if (type === 'doll') opts.bumpScale = 0.014
      opts.color = new T.Color(color).multiplyScalar(type === 'felt' ? 1.38 : 1.2)
    }
    cache.set(key, new T.MeshStandardMaterial(opts))
  }
  return cache.get(key)
}
export const gold = material(0xffbc54, 'brass'),
  darkgold = material(0xbd732a, 'brass')
export const felt = (h) => material(h, 'felt'),
  wood = (h) => material(h, 'wood')
export function mesh(p, g, m, x = 0, y = 0, z = 0) {
  const o = put(p, new T.Mesh(g, material(m)), x, y, z)
  o.castShadow = o.receiveShadow = !o.material.transparent
  return o
}
export function ball(p, m, x, y, z, w, h = w, d = w, seg = 24) {
  const o = mesh(
    p,
    geo('ball' + seg, () => new T.SphereGeometry(1, seg, Math.max(8, (seg * 0.67) | 0))),
    m,
    x,
    y,
    z,
  )
  o.scale.set(w, h, d)
  return o
}
export function box(p, m, x, y, z, w, h, d, r = 0) {
  if (!r) {
    const o = mesh(
      p,
      geo('box', () => new T.BoxGeometry(1, 1, 1)),
      m,
      x,
      y,
      z,
    )
    o.scale.set(w, h, d)
    return o
  }
  return mesh(
    p,
    geo(['b', w, h, d, r].join(':'), () => new RoundedBoxGeometry(w, h, d, 2, r)),
    m,
    x,
    y,
    z,
  )
}
export function cyl(p, m, x, y, z, r, h, b = r, n = 32) {
  const o = mesh(
    p,
    geo(['c', b / r, n].join(':'), () => new T.CylinderGeometry(1, b / r, 1, n)),
    m,
    x,
    y,
    z,
  )
  o.scale.set(r, h, r)
  return o
}
export function ring(p, m, x, y, z, r, t, horizontal = false, arc = TAU) {
  const o = mesh(
    p,
    geo(['r', r, t, arc].join(':'), () => new T.TorusGeometry(r, t, 8, 52, arc)),
    m,
    x,
    y,
    z,
  )
  if (horizontal) o.rotation.x = PI / 2
  return o
}
export function line(p, m, pts, r = 0.012, loop = false, n = 0) {
  const path = new T.CatmullRomCurve3(
    pts.map((q) => new T.Vector3(...q)),
    loop,
  )
  return mesh(p, new T.TubeGeometry(path, n || Math.max(5, pts.length * 3), r, 6, loop), m)
}
export function ellipse(p, m, x, y, z, w, d, r = 0.012) {
  return line(
    p,
    m,
    Array.from({ length: 32 }, (_, i) => [x + w * sin((i * PI) / 16), y, z + d * cos((i * PI) / 16)]),
    r,
    true,
  )
}
export function panel(p, texture, x, y, z, w, h, opt = {}) {
  const m = new T.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    ...opt,
  })
  const o = mesh(
    p,
    geo('plane', () => new T.PlaneGeometry(1, 1)),
    m,
    x,
    y,
    z,
  )
  o.scale.set(w, h, 1)
  o.castShadow = o.receiveShadow = false
  return o
}
let spot
export function shadow(p, x, y, z, w, d, opacity = 0.5, color = 0x33100a) {
  if (!spot) {
    const c = canvas(128, 128),
      g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    ;[1, 0.83, 0.38, 0.1, 0].forEach((a, i) => g.addColorStop(i / 4, 'rgba(255,255,255,' + a + ')'))
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
    spot = map(c)
  }
  const o = panel(p, spot, x, y, z, w, d, { color, opacity })
  o.rotation.x = -PI / 2
  return o
}
export function glow(p, x, y, z, size, color = 0xffac44, opacity = 0.44) {
  const o = shadow(p, x, y, z, size, size, opacity, color)
  o.material.blending = T.AdditiveBlending
  o.rotation.x = 0
  return o
}
// Batching by material keeps the seams, flowers and carpentry inexpensive.
export function batch(root) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    groups = new Map()
  root.traverse((o) => {
    if (!o.isMesh || o.material.transparent || o.material.isMeshBasicMaterial || o.userData.live) return
    if (!groups.has(o.material)) groups.set(o.material, [])
    groups.get(o.material).push(o)
  })
  for (const [m, meshes] of groups) {
    if (meshes.length < 2) continue
    const parts = meshes.map((o) => {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
      o.removeFromParent()
      return g
    })
    const g = mergeGeometries(parts, false)
    if (g) mesh(root, g, m)
    parts.forEach((g) => g.dispose())
  }
  return root
}
export function light(p, x, y, z, color, power, reach) {
  return put(p, new T.PointLight(color, power, reach, 1.65), x, y, z)
}
