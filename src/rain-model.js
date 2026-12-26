import { flightSeconds, wetPlayer } from './umbrella-tag.js'
import { T, group, mesh, material, ball, cyl, line, batch, gold, glow, TAU, PI, sin, cos, clamp } from './craft.js'
import { isRaining, onStreet, pairDistance, openTime, foldTime, rainSide } from './rain.js'

const palettes = [
  [0x2264b1, 0x539dd1, 0xc2f1fc, 0x183f71],
  [0xf89828, 0xffc355, 0xfff1b4, 0xaa4818],
  [0xc9383e, 0xff6f5b, 0xffe3a9, 0x99232b],
  [0x1965b9, 0x47b4d1, 0xcafdfb, 0x193e76],
]
const up = new T.Vector3(0, 1, 0)

// A small local shower keeps the rain legible in close-ups. End the streaks
// at the cloth and let individual drops fall from the brass rib tips.
function rainDetail(parent) {
  const count = 234
  const geo = new T.BufferGeometry()
  const paths = new T.BufferAttribute(new Float32Array((count + 24 + 16 * 14 + 20) * 6), 3)
  geo.setAttribute('position', paths)
  const drops = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({
      color: 0xc6e8ff,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    }),
  )
  drops.frustumCulled = false
  parent.add(drops)
  const tip = new T.Vector3()
  const shadows = [new T.Vector3(), new T.Vector3()]
  return (s, items, players = false) => {
    const [a, b] = players ? s.players : s.world.people
    const t = s.t
    drops.visible = players || (!a.room && !b.room)
    if (!drops.visible) return
    let ix = 0
    const segment = (x, y, z, xx, yy, zz) => {
      paths.setXYZ(ix++, x, y, z)
      paths.setXYZ(ix++, xx, yy, zz)
    }
    const cx = (a.x + b.x) / 2,
      cz = (a.z + b.z) / 2
    // The remaining canopy moves between both heads, away from its owner's
    // feet. Test the streak against that actual span, even during opening.
    for (const [i, item] of items.entries()) {
      const cover = shadows[i]
      cover.r2 = 0
      if (!item?.pivot.visible || item.canopy.scale.x < 0.5) continue
      item.canopy.getWorldPosition(cover)
      cover.r2 = (item.canopy.scale.x * item.pivot.scale.x) ** 2
    }
    const covered = (cover, x, y, z) =>
      y <= cover.y && (cover.x - x - (cover.y - y) * 0.12) ** 2 + (cover.z - z) ** 2 < cover.r2
    for (let i = 0; i < count; i++) {
      const y = 6.34 - ((i * 3.749 + t * (6.9 + (i % 5) * 0.34)) % 6.3)
      const x = cx + ((i * 7.319) % 11.3) - 5.65 + y * 0.12
      const z = cz + ((i * 6.159) % 7.8) - 5.23
      if (covered(shadows[0], x, y, z) || covered(shadows[1], x, y, z)) continue
      const dy = 0.09 + 0.029 * (i % 6)
      segment(x, y, z, x - dy * 0.16, Math.max(0.03, y - dy), z)
    }
    for (const item of items) {
      if (!item?.pivot.visible || item.canopy.scale.x < 0.87) continue
      for (let j = 0; j < 12; j++) {
        const u = (t * 1.43 + j * 0.782) % 1
        if (u > 0.86) continue
        tip.set(...clothPoint(j, 0, 1)).applyMatrix4(item.canopy.matrixWorld)
        const dy = tip.y * u * u
        const x = tip.x - 0.073 * dy
        segment(x, tip.y - dy, tip.z, x - 0.006, tip.y - dy - 0.025 - u * 0.138, tip.z)
      }
    }
    for (let i = 0; i < 16; i++) {
      const n = i % 2 ? a : b
      const phi = i * 3.41
      const u = (i * 0.67 + t * (1.38 + (i % 7) * 0.093)) % 1
      const walk = players && n.walk > 0.2 && i < 6
      const r = walk ? 0.24 + u * 0.25 : 1.18 + (i % 3) * 0.56
      const x = n.x + sin(phi) * r,
        z = n.z + cos(phi) * r
      if (!walk && u > 0.68) continue
      const w = 0.022 + u * 0.22
      for (let j = 0; j < 14; j++) {
        const a = (j * TAU) / 14,
          b = ((j + 1) * TAU) / 14
        segment(x + sin(a) * w, 0.023, z + cos(a) * w, x + sin(b) * w, 0.023, z + cos(b) * w)
      }
    }
    if (players && wetPlayer(s) != null) {
      const n = s.players[wetPlayer(s)]
      for (let i = 0; i < 20; i++) {
        const u = (t * 1.58 + i * 0.837) % 1
        const x = n.x + 0.64 * sin(i * 3.37)
        const z = n.z + 0.52 * cos(i * 3.37)
        const y = 1.85 - u * u * 1.69
        segment(x, y, z, x - 0.012, y - 0.05 - 0.087 * u, z)
      }
    }
    geo.setDrawRange(0, ix)
    paths.needsUpdate = true
  }
}
const ease = (x) => {
  const u = clamp(x, 0, 1)
  return u * u * (3 - 2 * u)
}
const ribs = 12
function clothPoint(sector, f, r) {
  const theta = (TAU * (sector + f)) / ribs
  const inset = sin(PI * f)
  const radial = r * (1 - 0.042 * inset * r)
  return [radial * sin(theta), -0.14 * r - 0.29 * r * r + 0.041 * inset * r ** 4, radial * cos(theta)]
}

// Curved, separately stitched panels. The scallops, hub and bamboo stretchers
// stay attached to the frame when the canopy folds and the handle swings out.
function parasol(parent, id) {
  const pivot = group(parent),
    pole = group(pivot),
    canopy = group(pivot)
  const [dark, light, trim, hem] = palettes[id]
  const wood = material(0x7f4725, 'wood'),
    seam = material(trim)
  cyl(pole, wood, 0, 0.47, 0, 0.012, 1.06, 0.014, 10)
  cyl(pole, 0x4e2f23, 0, -0.034, 0, 0.027, 0.143, 0.027, 12)
  line(
    pole,
    wood,
    [
      [0, -0.1, 0],
      [0, -0.144, 0],
      [0.045, -0.182, 0],
      [0.095, -0.148, 0],
      [0.1, -0.114, 0],
    ],
    0.018,
  )
  cyl(pole, gold, 0, 0.76, 0, 0.023, 0.065, 0.029, 12)
  const verts = [],
    colors = []
  const cloth = material(0xffffff, 'matte', {
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.53,
    metalness: 0.04,
  })
  const steps = [0, 0.19, 0.36, 0.53, 0.69, 0.8, 0.83, 0.887, 0.912, 0.97, 1]
  const add = (p, c) => {
    verts.push(...p)
    colors.push(c.r, c.g, c.b)
  }
  for (let i = 0; i < ribs; i++) {
    const base = new T.Color(i % 2 ? light : dark)
    for (let row = 0; row < steps.length - 1; row++) {
      const r = steps[row],
        end = steps[row + 1]
      const color = row === 7 ? new T.Color(trim) : row === 9 ? new T.Color(hem) : base
      for (let j = 0; j < 6; j++) {
        const a = j / 6,
          b = (j + 1) / 6
        const p = clothPoint(i, a, r),
          q = clothPoint(i, b, r),
          u = clothPoint(i, a, end),
          v = clothPoint(i, b, end)
        add(p, color)
        add(u, color)
        add(v, color)
        if (r) {
          add(p, color)
          add(v, color)
          add(q, color)
        }
      }
    }
    line(
      canopy,
      seam,
      [0.07, 0.34, 0.58, 0.82, 1].map((r) => clothPoint(i, 0, r)),
      0.006,
      false,
      9,
    )
    const tip = clothPoint(i, 0, 1)
    ball(canopy, gold, ...tip, 0.018, 0.026, 0.018, 8)
    line(canopy, wood, [[0, -0.41, 0], clothPoint(i, 0, 0.55)], 0.008, false, 2)
    if (i % 2 === id % 2) {
      const petal = group(canopy, ...clothPoint(i, 0.5, 0.736))
      petal.rotation.order = 'YXZ'
      petal.rotation.y = (TAU * (i + 0.5)) / ribs
      petal.rotation.x = 0.54
      for (let j = 0; j < 5; j++) {
        const angle = (j * TAU) / 5
        ball(petal, seam, sin(angle) * 0.047, 0.01, cos(angle) * 0.047, 0.02, 0.009, 0.033, 8).rotation.y = angle
      }
      ball(petal, gold, 0, 0.016, 0, 0.02, 0.014, 0.02, 8)
    }
  }
  const surface = new T.BufferGeometry()
  surface.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  surface.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  surface.computeVertexNormals()
  mesh(canopy, surface, cloth)
  cyl(canopy, hem, 0, 0.018, 0, 0.034, 0.094, 0.058, 12)
  ball(canopy, gold, 0, 0.079, 0, 0.038, 0.046, 0.038, 12)
  batch(canopy)
  batch(pole)
  return { pivot, pole, canopy }
}

function clothHit(root, items, ray) {
  if (!root.visible) return null
  let owner = null,
    nearest = Infinity
  for (const [i, item] of items.entries()) {
    if (!item?.pivot.visible) continue
    const first = ray.intersectObject(item.canopy, true)[0]
    if (first && first.distance < nearest) {
      owner = i
      nearest = first.distance
    }
  }
  return owner
}

export function rainProps(parent) {
  const root = group(parent),
    items = []
  const shower = rainDetail(root)
  const hand = new T.Vector3(),
    axis = new T.Vector3()
  const halo = glow(root, 0, 0.052, 0, 2.38, 0xffca68, 0.27)
  halo.rotation.x = -PI / 2
  root.visible = false
  function update(s, dolls) {
    root.visible = onStreet(s) && isRaining(s)
    if (!root.visible) return
    const [a, b] = s.world.people,
      m = s.rainMeet
    const together =
      m?.taken != null ? ease((1.9 - pairDistance(s)) / 1.07) * ease((s.t - m.takenAt - foldTime) / 0.4) : 0
    halo.visible = together > 0.25
    halo.position.set((a.x + b.x) / 2, 0.052, (a.z + b.z) / 2)
    halo.material.opacity = (0.28 + 0.07 * sin(s.t * 2.3)) * together
    for (const i of [0, 1]) {
      const n = s.world.people[i],
        doll = dolls[i]
      const { pivot, pole, canopy } = (items[i] ??= parasol(root, i))
      const taking = m?.taken === i
      const age = taking ? s.t - m.takenAt : 0
      pivot.visible = !n.room && !!doll && (!taking || age < foldTime)
      if (!pivot.visible) continue
      const flying = ease((age - 0.16) / (foldTime - 0.16))
      const opening = m ? ease((s.t - (m.returned === i ? m.returnedAt : m.since)) / openTime) : 1
      const open = opening * (1 - ease(age / 0.48))
      const huddle = taking ? 0 : together
      const side = rainSide(s, i)
      doll.hands[side < 0 ? 1 : 0].hand.getWorldPosition(hand)
      const cx = n.x + ((a.x + b.x) / 2 - n.x) * huddle
      const cz = n.z + ((a.z + b.z) / 2 - n.z) * huddle
      axis.set(
        cx + side * 0.065 * (1 - huddle),
        2.43 + 0.115 * huddle + 0.022 * sin(s.t * 3.2 + i) + 0.046 * n.walk,
        cz + 0.05,
      )
      axis.sub(hand)
      const length = axis.length()
      pivot.position.copy(hand)
      pivot.position.y += 0.57 * sin(PI * flying) - 0.55 * flying
      pivot.position.x -= flying * side * 0.99
      pivot.position.z += flying * 2.7
      pivot.quaternion.setFromUnitVectors(up, axis.normalize())
      pivot.rotateZ(side * flying * 2.12)
      pivot.scale.setScalar((0.13 + 0.87 * opening) * (1 - flying ** 3))
      pole.scale.y = length
      canopy.position.y = length
      const radius = (0.1 + 0.88 * open) * (1 + 0.245 * huddle)
      canopy.scale.set(radius, 2.14 - 1.14 * open, radius)
      canopy.rotation.y = i * 0.73 + 0.042 * sin(s.t * 2.1)
    }
    shower(s, items)
  }
  return { root, update, hit: (ray) => clothHit(root, items, ray) }
}

// Move each canopy between the actual wool mittens. The stolen one is
// folded into the spare hand, leaving the wish socket available for a parcel.
export function tagProps(scene, actors) {
  const root = group(scene)
  const shower = rainDetail(root)
  const items = []
  const from = new T.Vector3(),
    dest = new T.Vector3(),
    axis = new T.Vector3()
  root.visible = false
  function mitten(i, side, v) {
    const arm = actors[i].arms[side]
    arm.rotation.set(-1.54, 0, (side ? 1 : -1) * 0.42)
    return arm.localToWorld(v.set(0, -0.324, 0.008))
  }
  function draw(s, hide) {
    const tag = s.umbrellaTag
    root.visible = !!tag && onStreet(s) && isRaining(s) && !hide
    if (!root.visible) return
    const fly = tag.flight
    for (const id of [0, 1]) {
      const { pivot, pole, canopy } = (items[id] ??= parasol(root, id + 2))
      const who = tag.holder ?? id,
        p = s.players[who]
      const home = id === who
      const u = fly?.id === id ? ease((s.t - fly.at) / flightSeconds) : 1
      const side = id === 0 ? -1 : 1
      const high = sin(u * PI)
      mitten(who, id, dest)
      if (u < 1) {
        mitten(fly.from, id, from)
        pivot.position.lerpVectors(from, dest, u)
        pivot.position.y += 0.99 * high
        pivot.position.z += 0.62 * high
      } else pivot.position.copy(dest)
      const fold = home ? 1 - u : u
      axis.set(p.x + side * 0.13, 2.58 + 0.04 * sin(s.t * 3.2 + id) + 0.13 * p.walk, p.z - 0.018).sub(dest)
      const length = axis.length() * (1 - fold) + 1.12 * fold
      axis
        .normalize()
        .lerp(from.set(side * 0.69, -0.28, 0.68), fold)
        .normalize()
      pivot.quaternion.setFromUnitVectors(up, axis)
      pivot.rotateZ(high * side * 0.52)
      pole.scale.y = length
      canopy.position.y = length
      const radius = 1.01 - 0.847 * fold
      canopy.scale.set(radius, 1 + 1.11 * fold, radius)
      canopy.rotation.y = 0.24 * id + 0.07 * sin(s.t * 1.8 + id)
      pivot.scale.setScalar(0.04 + 0.96 * ease((s.t - tag.opensAt) / openTime))
    }
    shower(s, items, true)
    const wet = wetPlayer(s)
    if (wet != null) {
      const factor = clamp((s.t - tag.since) / 0.17, 0, 1)
      const exposed = actors[wet]
      exposed.root.position.y += 0.042 * Math.abs(sin(11 * s.t)) * factor
      exposed.root.rotation.z = 0.047 * sin(s.t * 29) * factor
      if (!s.players[wet].walk) {
        for (const arm of exposed.arms) arm.rotation.x = -2.12 + 0.14 * sin(16 * s.t)
      }
    }
  }
  return { draw, hit: (ray) => clothHit(root, items, ray) }
}
