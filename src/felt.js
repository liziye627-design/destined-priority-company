// Parts shared by the loft machine, the hand-held capsules and the magnified toys.
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js'
import {
  T, PI, TAU, sin, cos, group, mesh, ball, cyl, box, ring, line, batch, material,
  random, gold, darkgold, canvas, map, panel, glow, shadow,
} from './craft.js'
import { plaque } from './paper.js'

const swatches = new Map()
let fibreMap
function makeFelt() {
  const ctx = canvas(384, 384)
  const rnd = random(422)
  ctx.fillStyle = '#dbdbdb'
  ctx.fillRect(0, 0, 384, 384)
  ctx.lineWidth = 1.15
  for (let i = 0; i < 58000; i++) {
    const x = rnd() * 384, y = rnd() * 384
    const a = rnd() * TAU, r = 2 + rnd() * 7
    ctx.strokeStyle = rnd() < 0.62 ? '#ffffff65' : '#4430312c'
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + cos(a - 0.5) * r / 2, y + sin(a - 0.5) * r / 2, x + cos(a) * r, y + sin(a) * r)
    ctx.stroke()
  }
  return map(ctx, true)
}
export function wool(color) {
  if (!swatches.has(color)) {
    fibreMap ??= makeFelt()
    const m = new T.MeshStandardMaterial({ color, map: fibreMap, bumpMap: fibreMap, bumpScale: 0.022, roughness: 1 })
    swatches.set(color, m)
  }
  return swatches.get(color)
}
export const cream = wool(0xffeed1), white = wool(0xfffdf3), red = wool(0xe2473c), rose = wool(0xea8e86),
  teal = wool(0x21847e), navy = wool(0x254562), ink = wool(0x482339), mustard = wool(0xffbc42),
  leaf = wool(0x78af76), sky = wool(0x82c8dc), orange = wool(0xff9e43), brown = wool(0x783e2b),
  thread = wool(0xffdf9c), deep = wool(0x154e56), bead = material(0x2a1520, 'bead')
export const dyes = [red, teal, navy, wool(0xa76fa4)]
export const bulb = new T.MeshBasicMaterial({ color: 0xffea9c, toneMapped: false })

// A fine nap catches the light along silhouettes at close range. Use a single
// line buffer per moving model, after combining stationary meshes by material.
export function fluff(root, density = 1000, length = 0.014, tintable = false) {
  const rnd = random(646)
  const verts = [], colors = []
  const v = new T.Vector3(), n = new T.Vector3(), c = new T.Color()
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  root.traverse((o) => {
    if (!o.isMesh || o.material.map !== fibreMap) return
    const s = new MeshSurfaceSampler(o).setRandomGenerator(rnd).build()
    const tr = inv.clone().multiply(o.matrixWorld)
    const normal = new T.Matrix3().getNormalMatrix(tr)
    const scale = new T.Vector3().setFromMatrixScale(tr)
    const count = Math.min(12000, s.distribution.at(-1) * density * scale.x * scale.y)
    for (let j = 0; j < count; j++) {
      s.sample(v, n)
      v.applyMatrix4(tr)
      n.applyNormalMatrix(normal)
      verts.push(v.x, v.y, v.z)
      v.addScaledVector(n, length * (0.25 + rnd() * 0.65))
      verts.push(v.x + length * (rnd() - 0.5), v.y + length * (rnd() - 0.5), v.z + length * (rnd() - 0.5))
      if (tintable) c.setRGB(1, 1, 1)
      else c.copy(o.material.color)
      c.multiplyScalar(0.42 + rnd() * 0.8)
      colors.push(c.r, c.g, c.b, c.r + 0.14, c.g + 0.095, c.b + 0.06)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const fibres = new T.LineSegments(g, new T.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.39, depthWrite: false,
  }))
  fibres.raycast = () => {}
  root.add(fibres)
  return fibres
}

const stamps = new Map()
export function patch(p, kind, m, x, y, z, size) {
  if (!stamps.has(kind)) {
    const shape = new T.Shape()
    if (kind === 'heart') {
      shape.moveTo(0, -0.83)
      shape.bezierCurveTo(-2.02, 0.44, -0.57, 1.33, 0, 0.52)
      shape.bezierCurveTo(0.57, 1.33, 2.02, 0.44, 0, -0.83)
    } else if (kind === 'moon') {
      shape.moveTo(0.3, 0.95)
      shape.bezierCurveTo(-1.38, 1.08, -1.18, -1.33, 0.38, -0.91)
      shape.quadraticCurveTo(0.8, -0.8, 0.95, -0.32)
      shape.bezierCurveTo(-0.08, -0.78, -0.54, 0.5, 0.3, 0.95)
    } else {
      for (let i = 0; i < 10; i++) {
        const a = PI / 5 * i, rad = i % 2 ? 0.56 : 1
        if (!i) shape.moveTo(0, 1)
        else shape.lineTo(sin(a) * rad, cos(a) * rad)
      }
      shape.closePath()
    }
    const g = new T.ExtrudeGeometry(shape, { depth: 0.18, bevelThickness: 0.13, bevelSize: 0.065, bevelSegments: 4 })
    g.translate(0, 0, -0.09)
    stamps.set(kind, g)
  }
  const o = mesh(p, stamps.get(kind), m, x, y, z)
  o.scale.setScalar(size)
  return o
}
export function seam(p, y, radius, n, m = cream, thick = 0.013) {
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n
    ball(p, m, sin(a) * radius, y, cos(a) * radius, radius * 1.88 / n, thick, thick, 8).rotation.y = a
  }
}
export function mail(p, x, y, z, size = 1) {
  const g = group(p, x, y, z)
  g.scale.setScalar(size)
  box(g, cream, 0, 0, 0, 0.76, 0.47, 0.12, 0.055)
  line(g, brown, [[-0.35, 0.19, 0.06], [0, -0.044, 0.065], [0.35, 0.19, 0.06]], 0.012)
  patch(g, 'heart', red, 0, -0.03, 0.079, 0.125)
  return g
}
function catFace(p) {
  const g = group(p, 0, 0.306, 0.275)
  g.scale.setScalar(1.04)
  for (const side of [-1, 1]) {
    ball(g, bead, side * 0.132, 0.02, -0.02, 0.03, 0.039, 0.027, 12)
    ball(g, 0xfffafa, side * 0.132 - 0.008, 0.034, 0.003, 0.009, 0.009, 0.009, 8)
    ball(g, rose, side * 0.194, -0.039, -0.041, 0.061, 0.032, 0.019, 12).rotation.y = side * 0.53
    ball(g, cream, side * 0.045, -0.053, -0.003, 0.07, 0.058, 0.035, 16)
    for (const v of [-1, 1])
      line(g, brown, [[side * 0.185, -0.03 + v * 0.022, -0.012], [side * 0.335, -0.028 + v * 0.054, -0.03]], 0.006)
  }
  ball(g, brown, 0, -0.021, 0.029, 0.031, 0.023, 0.018)
}
export function kitten(p, x, y, z, size) {
  const g = group(p, x, y, z)
  g.scale.setScalar(size)
  ball(g, orange, 0, 0.15, -0.03, 0.295, 0.23, 0.23)
  for (const s of [-1, 1]) {
    const ear = group(g, 0.247 * s, 0.536, -0.028)
    ear.rotation.z = -s * 0.36
    cyl(ear, orange, 0, 0, 0, 0.021, 0.27, 0.142, 12)
    cyl(ear, rose, 0, 0, 0.055, 0.007, 0.18, 0.09, 10)
    ball(g, cream, s * 0.204, 0.018, 0.167, 0.095, 0.074, 0.091)
  }
  ball(g, orange, 0, 0.332, 0, 0.39, 0.279, 0.277, 28)
  for (let i = -1; i <= 1; i++)
    ball(g, brown, 0.068 * i, 0.553, 0.152, 0.018, 0.052, 0.017, 10).rotation.x = -0.72
  catFace(g)
  return g
}

// Reflection bands and the bright silhouette of thin glass, without a screen
// refraction pass for each of the little balls inside the globe.
const glass = new T.ShaderMaterial({
  transparent: true, depthWrite: false,
  vertexShader: `
    varying vec3 n, eye;
    void main(){
      vec4 v = modelViewMatrix * vec4(position, 1.);
      n = normalMatrix * normal;
      eye = -v.xyz;
      gl_Position = projectionMatrix * v;
    }`,
  fragmentShader: `
    varying vec3 n, eye;
    void main(){
      vec3 N = normalize(n);
      float edge = 1. - max(0., dot(N, normalize(eye)));
      vec2 a = mat2(.76, -.65, .65, .76) * (N.xy - vec2(-.51,.53));
      float shine = 1. - smoothstep(.83, 1., length(a * vec2(4.9, 17.)));
      shine += 1. - smoothstep(.88, 1., length((N.xy - vec2(-.712,.255)) * 25.));
      shine += .7 * pow(max(0.,dot(N,normalize(vec3(.95,.64,.41)))), 75.);
      float rim = pow(edge, 2.6);
      gl_FragColor = vec4(mix(vec3(.65,.89,1.), vec3(1.,.98,.82), shine),
                          min(.92,.038 + rim * .78 + shine * .88));
      #include <colorspace_fragment>
    }`,
})
const dome = new T.SphereGeometry(1, 36, 16, 0, TAU, 0, PI / 2)
const cup = new T.SphereGeometry(1, 40, 18, 0, TAU, PI / 2, PI / 2)
const logos = []
export function pocketCapsule(p, id, radius = 0.28, held = true) {
  const g = group(p)
  g.scale.setScalar(radius)
  mesh(g, cup, dyes[id])
  cyl(g, cream, 0, -0.036, 0, 0.967, 0.068, 0.96, 24)
  ring(g, gold, 0, 0, 0, 0.986, 0.052, true)
  const lid = mesh(g, dome, glass)
  lid.renderOrder = 2
  if (held) {
    // A printed button faces out even when the crystal dome catches the light.
    const icon = (logos[id] ??= map(plaque(id)))
    cyl(g, cream, 0, 0, 0.9, 0.57, 0.16).rotation.x = PI / 2
    ring(g, gold, 0, 0, 0.993, 0.533, 0.042)
    panel(g, icon, 0, -0.016, 1.005, 0.94, 1.05).renderOrder = 4
  }
  patch(g, id === 2 ? 'moon' : id === 1 ? 'star' : 'heart', id === 0 ? rose : mustard, 0, 0.31, 0, 0.5)
  return g
}

export function postalMachine(compact = false) {
  const root = group(), body = group(root)
  // Brass-edged parcel postbox with a low velvet-lined exit.
  for (const [y, radius, h, m] of [
    [0.111, 1.27, 0.2, deep], [0.214, 1.255, 0.065, gold], [0.89, 1.125, 1.34, teal],
    [1.55, 1.195, 0.12, deep], [1.625, 1.169, 0.065, gold], [1.665, 1.122, 0.05, cream],
  ]) cyl(body, m, 0, y, 0, radius, h, radius, 64)
  for (const y of [0.31, 1.45]) seam(body, y, 1.125, 54)
  ball(body, ink, 0, 0.43, 1.114, 0.345, 0.38, 0.037)
  box(body, ink, 0, 0.334, 1.119, 0.69, 0.31, 0.052)
  ring(body, thread, 0, 0.436, 1.129, 0.354, 0.049, false, PI)
  for (const s of [-1, 1]) {
    cyl(body, thread, s * 0.354, 0.336, 1.129, 0.049, 0.21)
    for (let j = 0; j < 5; j++) {
      const a = s * (0.65 + j * 0.5)
      const piece = group(body, 1.138 * sin(a), j % 2 ? 1.11 : 0.75, 1.138 * cos(a))
      piece.rotation.y = a
      patch(piece, j === 0 ? 'star' : 'heart', j % 2 ? rose : mustard, 0, 0, 0, 0.134).rotation.z = 0.16 * s
      ball(piece, gold, 0, j % 2 ? -0.41 : 0.415, 0, 0.04)
    }
  }
  box(body, deep, 0, 0.16, 1.245, 0.95, 0.172, 0.667, 0.085)
  box(body, gold, 0, 0.204, 1.485, 0.9, 0.108, 0.232, 0.052)
  const dial = group(root, 0, 1.133, 1.18)
  for (const [m, z, r] of [[darkgold, 0, 0.328], [gold, 0.075, 0.299], [red, 0.128, 0.249]]) {
    cyl(dial, m, 0, 0, z, r, 0.098, r, 48).rotation.x = PI / 2
  }
  box(dial, gold, 0, 0, 0.215, 0.667, 0.157, 0.17, 0.077)
  ball(dial, cream, 0.25, 0, 0.312, 0.093)
  const sheen = glow(dial, 0, 0, 0.415, 1.44, 0xffbe4d, 0.26)
  batch(dial)
  const globe = ball(body, glass, 0, 2.583, 0, 1.385, 1.385, 1.385, 64)
  globe.renderOrder = 3
  // A scalloped cap and the loft's resident cat on mail duty.
  ball(body, red, 0, 3.654, 0, 1.08, 0.436, 1.08, 48)
  ring(body, gold, 0, 3.666, 0, 1.063, 0.045, true)
  for (let i = 0; i < 20; i++) {
    const a = i * TAU / 20
    ball(body, i % 2 ? cream : red, sin(a) * 0.947, 3.578, cos(a) * 0.947, 0.184, 0.152, 0.14, 16).rotation.y = a
  }
  seam(body, 3.823, 0.998, 42, thread, 0.015)
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8
    line(body, red, [[0, 4.091, 0], [0.636 * sin(a), 4.007, 0.636 * cos(a)], [1.065 * sin(a), 3.7, 1.065 * cos(a)]], 0.027)
  }
  cyl(body, darkgold, 0, 4.064, 0, 0.436, 0.086)
  mail(body, 0, 3.675, 1.117, 0.9).rotation.x = -0.16
  shadow(body, 0, 0.01, 0, 3.83, 3.73, 0.75)
  const cat = kitten(root, 0, 4.129, 0.08, 1.25)
  batch(body)
  batch(cat)
  const drum = group(root, 0, 2.583, 0)
  const rnd = random(718)
  const balls = []
  // Nested rings keep the marbles inside the globe even as the drum turns.
  for (const [h, r, n] of [[-0.685, 0.717, 7], [-0.685, 0, 1], [-0.172, 1, 10], [-0.163, 0.393, 4], [0.356, 0.89, 9], [0.38, 0.26, 2], [0.805, 0.513, 5]]) {
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n + h * 1.75
      const b = pocketCapsule(drum, (balls.length * 5 + Math.floor(rnd() * 3)) % 4, 0.284 + rnd() * 0.025, false)
      b.position.set(r * sin(a), h + rnd() * 0.046, r * cos(a))
      b.rotation.set(rnd() * 1.2 - 0.41, a, rnd() * 2.34 - 1.17)
      balls.push({ b, y: b.position.y, z: b.rotation.z })
    }
  }
  if (compact) {
    batch(drum)
    balls.length = 0
  }
  return {
    root, body, cat, dial,
    update(t, turns = 0, shake = 0) {
      dial.rotation.z = -0.24 - turns * TAU
      drum.rotation.y = 0.11 * sin(0.7 * t) + turns * TAU
      sheen.material.opacity = 0.19 + 0.095 * sin(3.5 * t)
      cat.rotation.z = 0.079 * sin(t * 1.73) - shake * 0.15
      cat.position.y = 4.122 + 0.013 * sin(2 * t) + shake * 0.045
      balls.forEach(({ b, y, z }, i) => {
        b.position.y = y + shake * 0.071 * sin(i * 8 + t * 18)
        b.rotation.z = z + shake * sin(t * 11 + i * 5.4) * 0.55
      })
    },
  }
}
