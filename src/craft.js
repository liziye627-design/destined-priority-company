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

// High-resolution procedural textures tailored for sunlit miniature clay, birch wood,
// butter-cream stucco, woven rattan, soft knit fabric, glazed stoneware and gingham.
function grain(type) {
  const size = 512,
    c = canvas(size, size),
    rand = random(7583 + type.length * 131)
  if (type === 'gingham') {
    c.fillStyle = '#fff9eb'
    c.fillRect(0, 0, size, size)
    const step = 64
    c.fillStyle = 'rgba(156, 200, 164, 0.42)'
    for (let i = 0; i < size; i += step * 2) {
      c.fillRect(i, 0, step, size)
      c.fillRect(0, i, size, step)
    }
    c.fillStyle = 'rgba(130, 182, 142, 0.25)'
    for (let y = 0; y < size; y += step * 2)
      for (let x = 0; x < size; x += step * 2) c.fillRect(x, y, step, step)
    c.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    c.lineWidth = 1
    for (let i = 0; i < size; i += 8) {
      c.beginPath()
      c.moveTo(i, 0)
      c.lineTo(i, size)
      c.moveTo(0, i)
      c.lineTo(size, i)
      c.stroke()
    }
    return map(c, true)
  }
  if (type === 'rattan' || type === 'woven') {
    c.fillStyle = '#e7cfab'
    c.fillRect(0, 0, size, size)
    const cell = 32
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const horiz = ((x / cell + y / cell) & 1) === 0
        const g = horiz
          ? c.createLinearGradient(x, y, x + cell, y)
          : c.createLinearGradient(x, y, x, y + cell)
        g.addColorStop(0, '#c8a577')
        g.addColorStop(0.28, '#f5e4c6')
        g.addColorStop(0.72, '#ecd4ae')
        g.addColorStop(1, '#bd9767')
        c.fillStyle = g
        c.fillRect(x + 1, y + 1, cell - 2, cell - 2)
        c.strokeStyle = 'rgba(138, 98, 56, 0.22)'
        c.lineWidth = 1.5
        c.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3)
      }
    }
    return map(c, true)
  }
  const pixels = c.createImageData(size, size)
  const rows = Array.from({ length: size }, () => rand() * 14)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const k = (j * size + i) * 4
      const a = (i * TAU) / size,
        b = (j * TAU) / size
      let l = 242
      if (type === 'wood') {
        const t = j + 7 * sin(2 * a + sin(3 * b)) + 2.2 * sin(4 * a - 2 * b) + 0.9 * sin(6 * a + 4 * b)
        l = 224 + rows[Math.floor(t + size) % size] * 1.15 + 9 * sin(t * 0.36) + 5 * sin(t * 0.08) + 5 * (rand() - 0.5)
      } else if (type === 'stucco') {
        const cloud = 9 * sin(a * 2 + b) + 6 * cos(a * 3 - b * 2) + 4 * sin(a * 5 + b * 4)
        l = 234 + cloud + (rand() - 0.5) * 16
      } else if (type === 'ceramic' || type === 'glaze') {
        l = 244 + (rand() - 0.5) * 6 + 3 * sin(a * 2 + b * 2)
      } else if (type === 'felt' || type === 'fabric') {
        const fuzz = 9 * sin(i * 0.85 + 2 * cos(j * 0.4)) * cos(j * 0.85) + 5 * sin((i + j) * 0.55)
        l = 234 + fuzz + (rand() - 0.5) * 20
      } else if (type === 'tile') {
        const mottle = 11 * sin(a * 2 - b * 2) + 7 * cos(a * 4 + b * 3)
        l = 230 + mottle + (rand() - 0.5) * 15
      } else {
        // Silky matte clay/doll skin: clean, velvety, free of noisy dark dots.
        l = 247 + 2.2 * sin(a * 3 + b * 2) + (rand() - 0.5) * 4
      }
      const v = clamp(Math.round(l), 180, 255)
      pixels.data[k] = v
      pixels.data[k + 1] = v
      pixels.data[k + 2] = v
      pixels.data[k + 3] = 255
    }
  }
  c.putImageData(pixels, 0, 0)
  if (type === 'ceramic' || type === 'glaze') {
    for (let i = 0; i < 240; i++) {
      c.fillStyle = rand() > 0.4 ? 'rgba(176, 152, 128, 0.14)' : 'rgba(255, 252, 240, 0.25)'
      c.beginPath()
      c.arc(rand() * size, rand() * size, 0.8 + rand() * 1.4, 0, TAU)
      c.fill()
    }
  } else if (type === 'stucco') {
    for (let i = 0; i < 650; i++) {
      c.fillStyle = rand() > 0.5 ? 'rgba(255, 252, 240, 0.22)' : 'rgba(198, 166, 114, 0.12)'
      c.beginPath()
      c.ellipse(rand() * size, rand() * size, 4 + rand() * 12, 2 + rand() * 6, rand() * PI, 0, TAU)
      c.fill()
    }
  } else if (type === 'felt' || type === 'fabric') {
    c.lineWidth = 0.95
    for (let i = 0; i < 4800; i++) {
      c.strokeStyle =
        rand() > 0.48 ? 'rgba(255, 250, 238, 0.34)' : 'rgba(128, 92, 66, 0.16)'
      const x = rand() * size,
        y = rand() * size,
        v = rand() * TAU,
        len = 4 + rand() * 5.5
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + len * cos(v), y + len * sin(v))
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
    let opts = { color, roughness: 0.78, metalness: 0.02, ...opt }
    if (type === 'brass') Object.assign(opts, { metalness: 0.58, roughness: 0.27 })
    else if (type === 'bead') Object.assign(opts, { roughness: 0.14, metalness: 0.06 })
    else if (type === 'ceramic' || type === 'glaze') {
      const t = (tex.ceramic ??= grain('ceramic'))
      Object.assign(opts, { map: t, bumpMap: t, bumpScale: 0.005, roughness: 0.24, metalness: 0.04 })
    } else if (type === 'leaf') {
      const t = (tex.doll ??= grain('doll'))
      Object.assign(opts, { map: t, roughness: 0.56, metalness: 0.01 })
    } else if (['wood', 'felt', 'fabric', 'woven', 'rattan', 'doll', 'clay', 'stucco', 'gingham', 'tile'].includes(type)) {
      const k = type === 'clay' ? 'doll' : type === 'fabric' ? 'felt' : type === 'rattan' ? 'woven' : type
      const t = (tex[k] ??= grain(k))
      const rough =
        k === 'wood'
          ? 0.58
          : k === 'stucco'
            ? 0.92
            : k === 'tile'
              ? 0.68
              : k === 'woven'
                ? 0.76
                : k === 'doll'
                  ? 0.66
                  : 0.93
      const bump =
        k === 'woven'
          ? 0.03
          : k === 'stucco'
            ? 0.018
            : k === 'wood'
              ? 0.016
              : k === 'tile'
                ? 0.014
                : k === 'doll'
                  ? 0.004
                  : 0.024
      Object.assign(opts, { map: t, bumpMap: t, bumpScale: bump, roughness: rough })
      if (k !== 'gingham') {
        const boost = k === 'doll' ? 1.0 : k === 'woven' ? 1.03 : 1.02
        opts.color = new T.Color(color).multiplyScalar(boost)
      } else {
        opts.color = new T.Color(color)
      }
    }
    cache.set(key, new T.MeshStandardMaterial(opts))
  }
  return cache.get(key)
}

export const gold = material(0xf7c966, 'brass'),
  darkgold = material(0xcf9448, 'brass')
export const felt = (h) => material(h, 'felt'),
  wood = (h) => material(h, 'wood'),
  clay = (h, opt = {}) => material(h, 'clay', opt),
  ceramic = (h, opt = {}) => material(h, 'ceramic', opt),
  stucco = (h) => material(h, 'stucco'),
  rattan = (h = 0xd9b07c) => material(h, 'rattan')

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
    geo(['b', w, h, d, r].join(':'), () => new RoundedBoxGeometry(w, h, d, 3, r)),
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
    geo(['r', r, t, arc].join(':'), () => new T.TorusGeometry(r, t, 10, 52, arc)),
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
  return mesh(p, new T.TubeGeometry(path, n || Math.max(6, pts.length * 4), r, 8, loop), m)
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
export function shadow(p, x, y, z, w, d, opacity = 0.42, color = 0x6b4b3c) {
  if (!spot) {
    const c = canvas(128, 128),
      g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    ;[0.92, 0.72, 0.34, 0.09, 0].forEach((a, i) => g.addColorStop(i / 4, 'rgba(255,255,255,' + a + ')'))
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
    spot = map(c)
  }
  const o = panel(p, spot, x, y, z, w, d, { color, opacity: opacity * 0.68 })
  o.rotation.x = -PI / 2
  return o
}
export function glow(p, x, y, z, size, color = 0xffd27a, opacity = 0.36) {
  const o = shadow(p, x, y, z, size, size, opacity / 0.68, color)
  o.material.blending = T.AdditiveBlending
  o.rotation.x = 0
  return o
}
// Soft warm sunlight pool cast onto wood planks, mats or garden stones.
export function sunpool(p, x, y, z, w, d, opacity = 0.24, rot = -0.35, color = 0xffe49e) {
  const o = shadow(p, x, y, z, w, d, opacity / 0.68, color)
  o.material.blending = T.AdditiveBlending
  o.rotation.z = rot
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
