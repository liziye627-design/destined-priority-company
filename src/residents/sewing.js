// The dolls face +Z. All distances are in the same metres as the two interns.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { T, group, mesh, ball, felt, material, sin, cos, TAU } from '../craft.js'

export const cream = 0xffefd2, white = 0xfff8e8, ink = 0x30202a, cocoa = 0x78432d
export const red = 0xe04732, coral = 0xff6749, pink = 0xf39c8c, honey = 0xffbd45
export const leaf = 0x367152, mint = 0x86b26a, plum = 0x784869, navy = 0x24385d
export const sides = [-1, 1]
export const thread = 0xffdd9d
export const brass = material(0xecaa47, 'brass')
export const steel = material(0xd4d8d3, 'brass')
export const dark = material(0x24171a, 'bead')
export const gleam = new T.MeshBasicMaterial({ color: 0xfff9e9, toneMapped: false })

export function joint(p, name, ...xyz) {
  const g = group(p, ...xyz)
  g.name = name
  return g
}

export function puff(p, col, x, y, z, w, h = w, d = w, segments = w < 0.04 ? 8 : 12) {
  return ball(p, col, x, y, z, w, h, d, segments)
}

// Revolve a hem-to-neck cross section, flatten slightly from front to back.
export function turn(p, col, profile, depth = 1, steps = 24) {
  const geo = new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), steps)
  geo.scale(1, 1, depth)
  return mesh(p, geo, col)
}

export function loop(p, col, x, y, z, r, width, horizontal = false, steps = 28) {
  const o = mesh(p, new T.TorusGeometry(r, width, 6, steps), col, x, y, z)
  if (horizontal) o.rotation.x = Math.PI / 2
  return o
}

// Tapered strand of yarn. Use the parallel-transport frame of the centreline
// so the cross section follows curls and the ends don't look cut off.
export function strand(p, col, points, radii, segments = 12, around = 9) {
  const path = new T.CatmullRomCurve3(points.map((q) => new T.Vector3(...q)))
  const geo = new T.TubeGeometry(path, segments, 1, around)
  const v = geo.attributes.position
  const n = geo.attributes.normal
  for (let k = 0; k <= segments; k++) {
    const t = k / segments, center = path.getPointAt(t)
    const s = t * (radii.length - 1), a = Math.min(Math.floor(s), radii.length - 2)
    const r = T.MathUtils.lerp(radii[a], radii[a + 1], s - a)
    for (let j = 0; j <= around; j++) {
      const idx = k * (around + 1) + j
      v.setXYZ(idx, center.x + r * n.getX(idx), center.y + r * n.getY(idx), center.z + r * n.getZ(idx))
    }
  }
  geo.computeVertexNormals()
  return mesh(p, geo, col)
}

export function seam(p, col, y, w, d, count, thickness = 0.007) {
  for (let j = 0; j < count; j++) {
    const a = TAU * j / count
    puff(p, col, w * sin(a), y, d * cos(a), w * 1.68 / count, thickness, thickness, 6).rotation.y = a
  }
}

export function bow(p, x, y, z, r, col, trim) {
  const g = group(p, x, y, z)
  g.scale.setScalar(r)
  for (const s of sides) {
    puff(g, col, 0.53 * s, 0.12, 0, 0.58, 0.39, 0.26).rotation.z = s * 0.31
    puff(g, trim, 0.52 * s, 0.01, 0.205, 0.31, 0.091, 0.066).rotation.z = s * 0.19
    puff(g, col, 0.34 * s, -0.4, -0.067, 0.19, 0.59, 0.14).rotation.z = s * 0.57
  }
  puff(g, col, 0, 0, 0.14, 0.26, 0.31, 0.24)
  return g
}

export function flower(p, x, y, z, r, col = white, inner = cream) {
  const g = group(p, x, y, z)
  g.scale.setScalar(r)
  for (let j = 0; j < 6; j++) {
    const a = TAU * j / 6
    puff(g, col, 0.55 * sin(a), 0.55 * cos(a), 0, 0.45, 0.52, 0.24, 9).rotation.z = -a
    if (r >= 0.074) {
      const b = a + 0.5
      puff(g, inner, 0.32 * sin(b), 0.32 * cos(b), 0.22, 0.29, 0.32, 0.2, 8).rotation.z = -b
    }
  }
  puff(g, honey, 0, 0, 0.36, 0.25, 0.25, 0.19, 9)
  return g
}

export function crescent(p, x, y, z, r, col = brass) {
  const pts = Array.from({ length: 7 }, (_, j) => {
    const a = -1.27 + j * 0.71
    return [x - r * 0.86 * cos(a), y - r * 0.86 * sin(a), z]
  })
  return strand(p, col, pts, [0.008, 0.24, 0.32, 0.24, 0.008].map((s) => r * s), 15)
}

// Merge only within named joints. Keeping indices and baking thread colours
// into vertices avoids a draw call per colour, without freezing expressions.
const wool = felt(0xffffff).clone()
wool.color.set(0xffffff)
wool.vertexColors = true
wool.name = '羊毛毡'
const metal = brass.clone()
metal.color.set(0xffffff)
metal.vertexColors = true
metal.name = '金属'
const glass = dark.clone()
glass.color.set(0xffffff)
glass.vertexColors = true
glass.name = '玻璃'
export function sew(root) {
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  const groups = new Map()
  function collect(node) {
    if (node.isGroup && node.name) {
      sew(node)
      return
    }
    if (node.isMesh) {
      const m = node.material
      if (m.transparent) return
      const finish = m.isMeshBasicMaterial ? m : m.metalness > 0.4 ? metal : m.roughness < 0.2 ? glass : wool
      const part = node.geometry.clone()
      part.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, node.matrixWorld))
      const count = part.attributes.position.count
      if (!part.index) part.setIndex(Array.from({ length: count }, (_, k) => k))
      if (finish.vertexColors) {
        const rgb = new Float32Array(3 * count)
        for (let k = 0; k < count; k++) m.color.toArray(rgb, 3 * k)
        part.setAttribute('color', new T.BufferAttribute(rgb, 3))
      }
      if (!groups.has(finish)) groups.set(finish, [])
      groups.get(finish).push(part)
      node.removeFromParent()
    }
    for (const child of [...node.children]) collect(child)
    if (node.isGroup && !node.children.length) node.removeFromParent()
  }
  for (const child of [...root.children]) collect(child)
  for (const [finish, parts] of groups) {
    const merged = mergeGeometries(parts)
    if (!merged) throw new Error('Invalid doll geometry in ' + root.name)
    mesh(root, merged, finish)
    parts.forEach((g) => g.dispose())
  }
  return root
}
