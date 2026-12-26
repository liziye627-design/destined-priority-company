// The four vignettes are built in the toy's local space. The very same model
// that rises from a shell can sit on the town's little riverside plinth.
import {
  T, PI, TAU, sin, cos, group, mesh, ball, cyl, ring, line, batch,
  gold, darkgold, glow, shadow, random, clamp,
} from './craft.js'
import {
  cream, white, brown, red, teal, navy, rose, mustard, deep, leaf, sky, thread,
  wool, bulb, kitten, mail, patch, fluff, dyes, seam,
} from './felt.js'
import { blossom } from './cast.js'
import { residentDoll } from './residents/index.js'

const grass = [wool(0x8fbb94), wool(0xffb5a5), wool(0x7e9abc), wool(0xceb3ce)]

// The town's own jointed residents retain their faces and signature gestures.
const yarn = wool(0xffffff).clone()
yarn.vertexColors = true
yarn.bumpScale = 0.015
function doll(p, index, x, z, size, angle) {
  const { root, pose } = residentDoll(p, index)
  root.traverse((o) => {
    if (o.material?.name === '羊毛毡') o.material = yarn
  })
  root.scale.setScalar(size)
  root.position.set(x, 0.041, z)
  root.rotation.y = angle
  return (t) => {
    const gesture = 0.5 + 0.5 * sin(t * 2.34 + index * 1.83)
    root.rotation.y = angle + 0.114 * sin(1.41 * t + index * PI)
    pose(t, 0, gesture, 0.59 + 0.407 * sin(1.66 * t - index * 1.744))
  }
}

function umbrella(p) {
  const g = group(p)
  const top = group(g, 0, 1.209, -0.19)
  cyl(top, brown, 0, -0.435, 0, 0.021, 1.52)
  ball(top, gold, 0, 0.326, 0, 0.056, 0.079, 0.056)
  for (let j = 0; j < 12; j++) {
    const a = TAU * j / 12
    const part = mesh(top, new T.SphereGeometry(1, 8, 12, a, TAU / 12, 0, 1.484), j % 2 ? red : wool(0xff6950))
    part.scale.set(0.813, 0.302, 0.813)
    const s = -cos(a), c = sin(a)
    line(top, thread, [[0, 0.306, 0], [s * 0.51, 0.238, c * 0.51], [s * 0.734, 0.136, c * 0.734], [s * 0.816, 0.023, c * 0.816]], 0.009)
    ball(top, thread, s * 0.809, 0.019, c * 0.809, 0.024, 0.032, 0.024, 12)
    const v = a + TAU / 24
    ball(top, j % 2 ? red : wool(0xff6950), -cos(v) * 0.748, 0.033, sin(v) * 0.748, 0.208, 0.072, 0.079, 16).rotation.y = v - PI / 2
  }
  top.rotation.x = -0.12
  return batch(g)
}

function bouquet(p, x, z, size) {
  const stems = group(p, x, 0, z)
  stems.scale.setScalar(size)
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4
    const u = 0.204 * cos(a), h = 0.77 - i * 0.055
    line(stems, deep, [[0, 0.105, 0], [0.32 * u, 0.36, 0], [u, h, 0.064 * sin(a)]], 0.013)
    ball(stems, leaf, 1.17 * u, h - 0.127, 0.019, 0.061, 0.158, 0.037).rotation.z = -u * 5
    const b = blossom(stems, u, h, 0.081 * sin(a) + 0.064, 0.142, i % 2 ? cream : white)
    b.rotation.x = -0.24
    b.rotation.y = u
    blossom(stems, u, h, 0.081 * sin(a) + 0.104, 0.093, white).rotation.z = 0.54
  }
  for (const side of [-1, 1]) ball(stems, red, side * 0.085, 0.314, 0.042, 0.104, 0.06, 0.05).rotation.z = side * 0.38
  ball(stems, rose, 0, 0.303, 0.068, 0.055)
  return batch(stems)
}

function story(id) {
  const root = group(), ground = group(root), animate = []
  const rnd = random(146 + id)
  cyl(ground, grass[id], 0, 0.004, 0, 0.937, 0.066, 0.948, 72)
  for (let i = 0; i < 15; i++) {
    const a = i * TAU / 15
    const x = 0.8 * cos(a), z = 0.8 * sin(a)
    if (Math.abs(x) < 0.46 && z > 0) continue
    const c = id === 2 ? sky : i % 3 ? white : mustard
    if (i % 2) {
      blossom(ground, x, 0.089, z, 0.044 + 0.06 * rnd(), c).rotation.x = -0.58
    } else {
      for (let j = 0; j < 3; j++) {
        ball(ground, id === 2 ? teal : leaf, x + 0.053 * (j - 1), 0.094, z, 0.042, 0.075 + 0.043 * rnd(), 0.034, 12).rotation.z = 0.53 * (1 - j)
      }
    }
  }
  shadow(ground, 0, 0.043, 0.12, 1.67, 1.126, 0.86)
  const flecks = []
  if (id === 0) {
    const canopy = umbrella(root)
    animate.push(doll(root, 0, -0.293, 0.09, 0.559, 0.275))
    animate.push(doll(root, 1, 0.29, 0.09, 0.534, -0.308))
    animate.push((t) => { canopy.rotation.z = 0.054 * sin(1.52 * t) - 0.019 })
    for (let i = 0; i < 9; i++)
      flecks.push(ball(root, sky, i % 2 ? 0.834 + rnd() * 0.164 : -0.818 - rnd() * 0.132, 0, rnd() - 0.5, 0.012, 0.042, 0.012, 10))
  } else if (id === 1) {
    animate.push(doll(root, 2, -0.309, 0.149, 0.553, 0.46))
    animate.push(doll(root, 3, 0.314, -0.035, 0.613, -0.34))
    for (const side of [-1, 1]) bouquet(ground, 0.628 * side, -0.306, 0.68)
    for (let i = 0; i < 7; i++) flecks.push(ball(root, i % 2 ? white : rose, (i * 0.74) % 1.7 - 0.82, 0, -0.56 + rnd() * 0.44, 0.056, 0.026, 0.038, 12))
  } else if (id === 2) {
    animate.push(doll(root, 5, -0.174, 0.088, 0.668, 0.135))
    const moon = patch(ground, 'moon', mustard, 0.393, 0.989, -0.252, 0.543)
    moon.rotation.z = -0.52
    glow(ground, 0.35, 1.07, -0.43, 2.28, 0xffbf77, 0.41)
    for (const [x, y] of [[0.69, 1.352], [-0.644, 0.978], [0.59, 0.874]])
      patch(ground, 'star', bulb, x, y, -0.041, 0.079)
    const cat = batch(kitten(root, 0.404, 0.089, 0.31, 0.624))
    animate.push((t) => { cat.rotation.z = 0.08 * sin(1.52 * t) })
  } else {
    const cat = batch(kitten(root, 0, 0.195, 0.16, 1.47))
    animate.push((t) => { cat.rotation.z = 0.078 * sin(1.81 * t) })
    mail(ground, 0, 0.166, 0.39, 1.09).rotation.x = -0.63
    for (const j of [-1, 1]) {
      const hat = group(ground, j * 0.515, 0.176, -0.04)
      hat.rotation.z = j * -0.39
      const cap = j < 0 ? red : navy
      ball(hat, cap, 0, 0.082, 0, 0.31, 0.194, 0.288)
      ball(hat, cap, 0, 0.283, 0, 0.043, 0.068, 0.043)
      seam(hat, 0.085, 0.298, 20, thread, 0.009)
      if (j < 0) blossom(hat, -0.12, 0.152, 0.245, 0.077)
      else mail(hat, 0, 0.131, 0.279, 0.229)
    }
    for (let i = 0; i < 9; i++) flecks.push(patch(root, 'star', bulb, 0, 0, 0, 0.055))
  }
  batch(ground)
  const model = {
    root,
    update(t) {
      for (const f of animate) f(t)
      flecks.forEach((o, i) => {
        const u = (i * 0.619 + t * [0.74, 0.31, 0.56, 0.34][id]) % 1
        const v = sin(PI * u)
        if (id === 3) {
          o.position.set(cos(TAU * u) * 0.93, 0.836 + 0.661 * sin(TAU * u), -0.49)
          o.rotation.z = t + i
        } else {
          o.position.y = 1.55 * (1 - u)
          o.rotation.z = id ? t * 3 + i : 0.128
          o.visible = v > 0.136
        }
      })
    },
  }
  return model
}

export function toyCapsule(scene) {
  const root = group(scene), shell = group(root)
  const lower = mesh(shell, new T.SphereGeometry(1, 80, 32, 0, TAU, PI / 2, PI / 2), dyes[0])
  lower.scale.y = 0.762
  cyl(shell, cream, 0, -0.026, 0, 0.991, 0.05, 0.99, 76)
  ring(shell, gold, 0, -0.016, 0, 0.992, 0.032, true)
  ring(shell, thread, 0, -0.084, 0, 0.99, 0.014, true)
  seam(shell, -0.155, 0.976, 62, thread, 0.009)
  batch(shell)
  const clasp = group(root, 0, -0.321, 0.91)
  clasp.rotation.x = 0.449
  cyl(clasp, darkgold, 0, 0, 0, 0.162, 0.071).rotation.x = PI / 2
  ring(clasp, gold, 0, 0, 0.032, 0.143, 0.018)
  patch(clasp, 'heart', cream, 0, 0, 0.04, 0.096)
  const lid = group(root)
  const upper = mesh(lid, new T.SphereGeometry(1, 56, 28, 0, TAU, 0, PI / 2), cream)
  upper.scale.y = 0.898
  ring(lid, gold, 0, 0.026, 0, 0.991, 0.032, true)
  seam(lid, 0.092, 0.992, 62, teal)
  patch(lid, 'star', gold, 0, 0.345, 0.904, 0.177).rotation.x = -0.507
  batch(lid)
  const halo = group(root, 0, 0.588, -0.496)
  ring(halo, gold, 0, 0, 0, 1.016, 0.012)
  glow(halo, 0, 0, -0.16, 3.83, 0xff9654, 0.26)
  for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9 + 0.24
    patch(halo, 'star', bulb, cos(a) * 1.016, sin(a) * 1.016, 0, i % 2 ? 0.053 : 0.031)
    glow(halo, cos(a) * 1.016, sin(a) * 1.016, 0, 0.463, 0xffb651, 0.64)
  }
  const pieces = new Map()
  const fibres = fluff(lower, 1800, 0.012, true)
  return (id, t, a, yaw) => {
    root.visible = id != null && a > 0.626
    if (!root.visible) return
    const out = clamp((a - 0.63) / 0.53, 0, 1)
    const u = T.MathUtils.smootherstep(a, 0.911, 1.839)
    const v = T.MathUtils.smootherstep(a, 1.609, 2.315)
    const pop = 0.091 * sin(PI * v)
    root.position.set(0, 0.514 + 0.087 * Math.abs(sin(2 * PI * out)) + 1.115 * u + 0.67 * sin(PI * u) + 0.04 * sin(1.8 * t) * v, 0.977 + out * 1.21 + 0.18 * u)
    root.rotation.set(TAU * out - 0.066 * v, yaw + 0.101 * sin(t * 1.23) * v, 0.137 * sin(PI * u))
    root.scale.setScalar(0.287 + 1.684 * u + pop)
    lower.material = dyes[id]
    fibres.material.color.copy(dyes[id].color)
    lid.visible = v < 0.998
    lid.position.y = 1.897 * v
    lid.rotation.z = -0.74 * v
    lid.position.x = 0.87 * v
    lid.scale.setScalar(1 - v * v)
    halo.visible = v > 0
    halo.scale.setScalar(v)
    halo.rotation.z = 0.056 * t
    if (!pieces.has(id)) {
      const toy = story(id)
      root.add(toy.root)
      pieces.set(id, toy)
    }
    for (const [key, toy] of pieces) {
      toy.root.visible = key === id && v > 0
      if (!toy.root.visible) continue
      toy.root.scale.setScalar(v + pop)
      toy.update(t)
    }
  }
}

export function keepsake(p, id, x, z, size) {
  const toy = story(id)
  p.add(toy.root)
  toy.root.position.set(x, 0.13, z)
  toy.root.scale.setScalar(size)
  return toy.update
}
