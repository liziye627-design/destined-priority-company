import { T, random, clamp } from '../craft.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Metres, Y up. Each named piece has its own pivot and can be moved or
// exported independently. The small surfaces of that piece share one draw
// per texture. Coloured vertex light travels with it to the offline GLB.
const cache = new Map()
function primitive(key, make) {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}
const shades = new Map()
const baseMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: T.DoubleSide })
baseMat.name = 'Twilight · vertex light'
const paintMat = new WeakMap()
function skin(paint) {
  if (!paint.tex) return baseMat
  if (!paintMat.has(paint.tex)) {
    const m = baseMat.clone()
    m.map = paint.tex
    m.name = paint.tex.name || 'Paint'
    if (paint.cutout) m.alphaTest = 0.42
    paintMat.set(paint.tex, m)
  }
  return paintMat.get(paint.tex)
}
function rgb(color) {
  if (!shades.has(color)) shades.set(color, new T.Color(color))
  return shades.get(color)
}
export const luminous = (color, power = 1) => ({ color, power })
export const mapped = (tex, color = 0xffffff, power = 0, cutout = false) => ({ tex, color, power, cutout })
const origin = new T.Vector3()
const scale = new T.Vector3()
const spin = new T.Quaternion()
const angle = new T.Euler()
const yAxis = new T.Vector3(0, 1, 0)
function transform(x, y, z, w, h, d, rx, ry, rz) {
  spin.setFromEuler(angle.set(rx, ry, rz, 'YXZ'))
  return new T.Matrix4().compose(origin.set(x, y, z), spin, scale.set(w, h, d))
}
function patchGeom(cols, rows, fn) {
  const pos = [],
    uv = [],
    tri = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = i / cols,
        v = j / rows
      pos.push(...fn(u, v))
      uv.push(u, v)
      const k = j * (cols + 1) + i
      if (i < cols && j < rows) tri.push(k, k + 1, k + cols + 2, k, k + cols + 2, k + cols + 1)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(tri)
  geo.computeVertexNormals()
  return geo
}
const noRotation = new T.Matrix4()
const packChannel = (base, val, power, energy) =>
  Math.round(65535 * clamp(base * (power + val * energy), 0, 1))
const v = new T.Vector3(),
  n = new T.Vector3()
class Piece {
  constructor(world, name, parent, x = 0, y = 0, z = 0, yaw = 0, s = 1) {
    this.world = world
    this.g = new T.Group()
    this.g.name = name
    this.g.position.set(x, y, z)
    this.g.rotation.y = yaw
    this.g.scale.setScalar(s)
    if (parent) parent.add(this.g)
    this.draws = new Map()
    world.pieces.push(this)
  }
  part(name, ...args) {
    return new Piece(this.world, name, this.g, ...args)
  }
  get roll() {
    return this.g.rotation
  }
  get pos() {
    return this.g.position
  }
  setup(fn) {
    this.world.decorators.push(fn)
  }
  motion(fn) {
    this.world.actions.push(fn)
  }
  halo(x, y, z, size, color = 0xffa338, opacity = 0.36) {
    this.world.halos.push({ parent: this.g, x, y, z, size, color, opacity })
  }
  light(x, y, z, range, strength = 1, color = 0xffb657) {
    this.world.sources.push({
      piece: this.g,
      point: new T.Vector3(x, y, z),
      range,
      strength,
      color: rgb(color),
    })
  }
  // A soft, localised occlusion field for a sill, a pot or the foot of a wall.
  shade(x, y, z, w, h, d, strength = 0.62) {
    this.world.shadows.push({
      piece: this.g,
      point: new T.Vector3(x, y, z),
      dim: new T.Vector3(w, h, d),
      strength,
    })
  }
  add(paint, geo, matrix = noRotation) {
    const p = typeof paint === 'number' ? { color: paint } : paint
    if (!p || !Number.isInteger(p.color)) throw Error('Missing paint on ' + this.g.name)
    const mat = skin(p)
    if (!this.draws.has(mat)) this.draws.set(mat, [])
    this.draws.get(mat).push({ color: rgb(p.color), power: p.power || 0, geo, matrix })
  }
  box(c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const count = (dim) => (c.power >= 1 || dim < 0.51 ? 1 : Math.min(36, Math.ceil(dim / 0.36)))
    const a = count(w),
      b = count(h),
      f = count(d)
    this.add(
      c,
      primitive('box' + [a, b, f], () => new T.BoxGeometry(1, 1, 1, a, b, f)),
      transform(x, y, z, w, h, d, rx, ry, rz),
    )
  }
  bevel(c, x, y, z, w, h, d, r, rx = 0, ry = 0, rz = 0) {
    this.add(
      c,
      primitive('b' + [w, h, d, r], () => new RoundedBoxGeometry(w, h, d, 1, r)),
      transform(x, y, z, 1, 1, 1, rx, ry, rz),
    )
  }
  oval(c, x, y, z, w, h = w, d = w, rx = 0, ry = 0, rz = 0, segments = 8) {
    this.add(
      c,
      primitive(
        'ball' + segments,
        () => new T.SphereGeometry(1, segments, Math.max(4, Math.floor(segments * 0.61))),
      ),
      transform(x, y, z, w, h, d, rx, ry, rz),
    )
  }
  cyl(c, x, y, z, r, h, b = r, count = 12, rx = 0, ry = 0, rz = 0) {
    const a = Math.max(r, b, 0.0001),
      t = r / a,
      u = b / a
    this.add(
      c,
      primitive('c' + [t, u, count], () => new T.CylinderGeometry(t, u, 1, count)),
      transform(x, y, z, a, h, a, rx, ry, rz),
    )
  }
  ring(c, x, y, z, r, t, rx = 0, ry = 0, rz = 0, seg = 20) {
    this.add(
      c,
      primitive('r' + [r, t, seg], () => new T.TorusGeometry(r, t, 5, seg)),
      transform(x, y, z, 1, 1, 1, rx, ry, rz),
    )
  }
  rod(c, a, b, r = 0.02, top = r, seg = 7) {
    const start = new T.Vector3(...a)
    const dir = new T.Vector3(...b).sub(start)
    const len = dir.length()
    if (len < 0.000001) return
    start.addScaledVector(dir, 0.5)
    const mat = new T.Matrix4().compose(
      start,
      spin.setFromUnitVectors(yAxis, dir.normalize()),
      scale.set(r, len, r),
    )
    this.add(
      c,
      primitive('rod' + [seg, top / r], () => new T.CylinderGeometry(top / r, 1, 1, seg)),
      mat,
    )
  }
  wire(c, points, r = 0.012, steps = 14, seg = 5, loop = false) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      loop,
    )
    this.add(c, new T.TubeGeometry(curve, steps, r, seg, loop))
  }
  lathe(c, x, y, z, profile, segments = 18, rx = 0, ry = 0, rz = 0) {
    const geom = primitive(
      'l' + [...profile.flat(), segments],
      () =>
        new T.LatheGeometry(
          profile.map(([u, v]) => new T.Vector2(u, v)),
          segments,
        ),
    )
    this.add(c, geom, transform(x, y, z, 1, 1, 1, rx, ry, rz))
  }
  patch(c, cols, rows, fn) {
    this.add(c, patchGeom(cols, rows, fn))
  }
  rect(c, x, y, z, w, h, rx = 0, ry = 0, rz = 0, cols = 1, rows = 1) {
    this.add(
      c,
      primitive('q' + [cols, rows], () => new T.PlaneGeometry(1, 1, cols, rows)),
      transform(x, y, z, w, h, 1, rx, ry, rz),
    )
  }
  // One folded diamond shape serves as a leaf or a petal, with front and
  // reverse creases. The local tip points up, and the base is on the stem.
  blade(c, x, y, z, w, h, rx = 0, ry = 0, rz = 0) {
    const geo = primitive('petal', () => {
      const g = new T.BufferGeometry()
      g.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [
            0, 0, 0, -0.56, 0.43, 0.22, -0.42, 0.75, 0.37, 0, 1, 0.46, 0.42, 0.75, 0.37, 0.56, 0.43, 0.22, 0,
            0.55, 0.12,
          ],
          3,
        ),
      )
      g.setIndex([6, 1, 0, 6, 2, 1, 6, 3, 2, 6, 4, 3, 6, 5, 4, 6, 0, 5])
      g.computeVertexNormals()
      return g
    })
    this.add(c, geo, transform(x, y, z, w, h, h, rx, ry, rz))
  }
}
function bakePiece(piece, lights, shadows, indoor) {
  const loc = new T.Vector3(),
    nor = new T.Vector3()
  const world = piece.g.matrixWorld
  const rot = new T.Matrix3().getNormalMatrix(world)
  const invNorm = new T.Matrix3()
  const center = new T.Vector3()
  let part = 0
  for (const [material, records] of piece.draws) {
    let vertices = 0,
      indices = 0
    for (const { geo } of records) {
      const length = geo.attributes.position.count
      vertices += length
      indices += geo.index?.count ?? length
    }
    const pos = new Float32Array(vertices * 3),
      normals = new Float32Array(vertices * 3)
    const uv = material.map ? new Float32Array(vertices * 2) : null
    const colors = new Uint16Array(vertices * 3)
    const tri = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices)
    let k = 0,
      l = 0
    const q = new T.Vector3()
    for (const { geo, matrix, color, power } of records) {
      invNorm.getNormalMatrix(matrix)
      const attrs = geo.attributes,
        count = attrs.position.count
      if (geo.index) for (let i = 0; i < geo.index.count; i++) tri[l++] = k + geo.index.array[i]
      else for (let i = 0; i < count; i++) tri[l++] = k + i
      if (uv) uv.set(attrs.uv.array, k * 2)
      // Ignore light sources too far away to reach even a corner.
      if (!geo.boundingSphere) geo.computeBoundingSphere()
      center.copy(geo.boundingSphere.center).applyMatrix4(matrix).applyMatrix4(world)
      const radius = geo.boundingSphere.radius * matrix.getMaxScaleOnAxis() * world.getMaxScaleOnAxis()
      const ls =
        power >= 1 ? [] : lights.filter((p) => center.distanceToSquared(p.point) < (p.range + radius) ** 2)
      const ss =
        power >= 1 ? [] : shadows.filter((p) => center.distanceToSquared(p.point) < (p.reach + radius) ** 2)
      for (let j = 0; j < count; j++, k++) {
        loc.fromBufferAttribute(attrs.position, j).applyMatrix4(matrix)
        nor.fromBufferAttribute(attrs.normal, j).applyNormalMatrix(invNorm)
        loc.toArray(pos, k * 3)
        nor.toArray(normals, k * 3)
        v.copy(loc).applyMatrix4(world)
        n.copy(nor).applyNormalMatrix(rot)
        const up = Math.max(0, n.y),
          down = Math.max(0, -n.y)
        const key = Math.max(0, -0.52 * n.x + 0.69 * n.y + 0.49 * n.z)
        let ao = 1
        for (const s of ss) {
          q.subVectors(v, s.point).multiply(s.inv)
          const d = q.lengthSq()
          if (d < 1) ao *= 1 - s.strength * (1 - d) * (1 - d)
        }
        const foot = 0.63 + 0.37 * clamp((v.y + 0.012) * 3.6, 0, 1)
        ao = clamp(ao, 0.11, 1) * foot
        // Cool skylight on upward facing plaster. Timber and brass get amber
        // reflected light from below, with additional pools from every bulb.
        let red = indoor
          ? 0.45 + 0.28 * key + 0.29 * up - 0.18 * down
          : 0.112 + 0.115 * key + 0.1 * up - 0.06 * down
        let green = indoor
          ? 0.3 + 0.23 * key + 0.21 * up - 0.12 * down
          : 0.185 + 0.191 * key + 0.19 * up - 0.105 * down
        let blue = indoor
          ? 0.24 + 0.17 * key + 0.19 * up - 0.1 * down
          : 0.341 + 0.272 * key + 0.29 * up - 0.209 * down
        for (const s of ls) {
          q.subVectors(s.point, v)
          const d2 = q.lengthSq(),
            dd = d2 * s.inv
          if (dd >= 1) continue
          const f = Math.max(0, 0.32 + (0.7 * q.dot(n)) / Math.sqrt(0.016 + d2))
          const p = ((indoor ? 0.9 : 0.705) * s.strength * f * (1 - dd) ** 2) / (1 + dd * 9)
          red += p * s.color.r
          green += p * s.color.g
          blue += p * s.color.b
        }
        const energy = ao * (1 - Math.min(1, power))
        colors[3 * k] = packChannel(color.r, red, power, energy)
        colors[3 * k + 1] = packChannel(color.g, green, power, energy)
        colors[3 * k + 2] = packChannel(color.b, blue, power, energy)
      }
    }
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.BufferAttribute(pos, 3))
    geom.setAttribute('normal', new T.BufferAttribute(normals, 3))
    if (uv) geom.setAttribute('uv', new T.BufferAttribute(uv, 2))
    geom.setAttribute('color', new T.BufferAttribute(colors, 3, true))
    geom.setIndex(new T.BufferAttribute(tri, 1))
    geom.computeBoundingSphere()
    const obj = new T.Mesh(geom, material)
    obj.name = piece.g.name + '_' + ++part
    piece.g.add(obj)
  }
  piece.draws.clear()
}
export function model(name, indoor = false, seed = 8301) {
  const world = {
    pieces: [],
    decorators: [],
    actions: [],
    halos: [],
    sources: [],
    shadows: [],
    rand: random(seed),
  }
  const root = new Piece(world, name, null)
  root.finish = () => {
    root.g.updateMatrixWorld(true)
    const lights = world.sources.map((src) => ({
      ...src,
      point: src.point.applyMatrix4(src.piece.matrixWorld),
      inv: 1 / src.range ** 2,
    }))
    const shadows = world.shadows.map((src) => {
      const m = src.piece.matrixWorld.elements
      const axis = (i) => Math.hypot(src.dim.x * m[i], src.dim.y * m[i + 4], src.dim.z * m[i + 8])
      const d = new T.Vector3(axis(0), axis(1), axis(2))
      return {
        ...src,
        point: src.point.applyMatrix4(src.piece.matrixWorld),
        reach: d.length(),
        inv: new T.Vector3(1 / Math.max(0.01, d.x), 1 / Math.max(0.01, d.y), 1 / Math.max(0.01, d.z)),
      }
    })
    for (const p of world.pieces) bakePiece(p, lights, shadows, indoor)
    return root.g
  }
  return root
}
