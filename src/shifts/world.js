import { T, group, box, ball, ring, cyl, line, glow, random, canvas, wood, PI, sin, cos, clamp } from '../craft.js'
import { cream, teal, red, sky, bulb, mustard, thread, patch, mail } from '../felt.js'
import { employee, riceball } from '../cast.js'
import { residentDoll } from '../residents/index.js'
import { buildLanding, clothLoops, fireKit, photoKit } from './models.js'
import { climb, height, canStand, base, top, stations } from './landing.js'

function lightRig(scene) {
  const sun = new T.DirectionalLight(0xffe5bc, 2.05)
  sun.position.set(-6, 10.8, 6.45)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { near: 0.1, far: 35, left: -11, right: 11, top: 9, bottom: -9 })
  sun.shadow.bias = -0.00032
  sun.shadow.normalBias = 0.012
  const rim = new T.DirectionalLight(0xffd697, 1.4)
  rim.position.set(3.7, 5.68, -6.56)
  const fill = new T.DirectionalLight(0xdaf0ff, 0.61)
  fill.position.set(6.45, 4.7, 6.4)
  const bounce = new T.HemisphereLight(0xffeace, 0xae7667, 1.1)
  scene.add(sun, rim, bounce, fill)
  return (night) => {
    sun.intensity = night ? 0.66 : 2.06
    sun.color.set(night ? 0xffccae : 0xffe5bc)
    bounce.intensity = night ? 0.51 : 1.11
    rim.intensity = night ? 1.06 : 1.56
    rim.color.set(night ? 0x7dafff : 0xffd697)
    fill.color.set(night ? 0x92bcff : 0xe8f9ff)
    scene.environmentIntensity = night ? 0.24 : 0.36
  }
}
function expose(gl, scene, cam) {
  // Render the same models once from the tripod. Keep the original back
  // buffer size and leave the DOM, names and controls out of the JPEG.
  const old = gl.getSize(new T.Vector2())
  const scale = gl.getPixelRatio()
  const width = 1440,
    h = (width * 9) / 16
  try {
    gl.setSize(width / scale, h / scale, false)
    gl.render(scene, cam)
    const c = canvas(width, h)
    c.drawImage(gl.domElement, 0, 0, width, h)
    for (const quality of [0.93, 0.87, 0.76, 0.6]) {
      const src = c.canvas.toDataURL('image/jpeg', quality)
      if (src.startsWith('data:image/jpeg;base64,/9j/') && src.length < 600000) return src
    }
  } finally {
    gl.setSize(old.x, old.y, false)
  }
  return ''
}
function family(day) {
  const g = group(day)
  const order = [3, 2, 0, 1, 5, 4]
  const guests = order.map((n, i) => {
    const actor = residentDoll(g, n)
    if (actor.brooch) actor.brooch.visible = true
    const side = Math.sign(i - 2.5)
    const x = side * (2.3 + 1.41 * (Math.abs(i - 2.5) - 0.5))
    actor.root.position.set(x, climb + 0.23, -2.97 + 0.086 * Math.abs(x))
    actor.root.rotation.y = -0.058 * x
    actor.root.scale.setScalar(1.01)
    box(g, teal, x, climb + 0.115, actor.root.position.z, 1.35, 0.23, 1.04, 0.05)
    box(g, thread, x, climb + 0.115, actor.root.position.z + 0.518, 1.24, 0.045, 0.025)
    return actor
  })
  return (l, photo) => {
    for (const [i, g] of guests.entries()) {
      const t = l.t + 2.13 * i
      const smile = photo ? 0.83 : 0.18
      g.pose(t, 0, photo ? 0.09 : clamp(sin(t * 0.86) * 2 - 1, 0, 1) * 0.85, smile)
    }
  }
}
// A slatted wall between the crank and the window actually blocks the
// sightline from the ground. The first exposure uses two eye-level cameras.
function obstruction(night) {
  const g = group(night, -3.74, 1.28, -0.64)
  for (let j = 0; j < 7; j++) {
    box(g, wood(j % 2 ? 0xb36d46 : 0xc78054), -1.77 + j * 0.59, 0.8, 0, 0.58, 1.59, 0.15, 0.036)
  }
  for (const y of [0.1, 1.62]) box(g, wood(0x844831), 0, y, 0.04, 4.24, 0.13, 0.21, 0.029)
  line(
    g,
    thread,
    [
      [-1.99, 1.4, 0.16],
      [0, 0.98, 0.18],
      [1.97, 1.37, 0.16],
    ],
    0.02,
  )
  for (const [i, x] of [-1.49, -0.63, 0.17, 1.14].entries()) {
    const y = 0.98 + 0.15 * x * x
    mail(g, x, y - 0.24, 0.18, 0.86).rotation.z = x * 0.22
    ball(g, i % 2 ? red : teal, x, y, 0.29, 0.057)
  }
  patch(g, 'star', mustard, 1.63, 0.39, 0.16, 0.22)
}
function castCamera(from, to, fov, aspect = 16 / 9) {
  const cam = new T.PerspectiveCamera(fov, aspect, 0.06, 86)
  cam.position.set(...from)
  cam.lookAt(...to)
  cam.updateMatrixWorld()
  return cam
}
export function loftWorld(surface, book) {
  const gl = surface.gl,
    scene = new T.Scene()
  scene.environment = surface.scene.environment
  scene.background = new T.Color(0x244147)
  const night = group(scene),
    day = group(scene)
  const lightScene = lightRig(scene)
  buildLanding(scene, night, day)
  obstruction(night)
  const gear = group(day)
  const fire = fireKit(night, book),
    machine = photoKit(gear, book)
  const actors = [employee(scene, 0), employee(scene, 1)]
  const cat = riceball(scene)
  let residents
  const markers = [red, sky].map((col, i) => {
    const g = group(scene)
    ring(g, col, 0, 0.04, 0, 0.69, 0.062, true)
    ring(g, cream, 0, 0.04, 0, 0.61, 0.024, true)
    for (let n = 0; n < 12; n++) {
      ball(g, cream, 0.69 * sin((n * PI) / 6), 0.101, 0.69 * cos((n * PI) / 6), 0.07, 0.017, 0.022, 8).rotation.y =
        (n * PI) / 6
    }
    glow(g, 0, 0.046, 0, 1.97, i ? 0x8bc9ff : 0xff9d70, 0.32).rotation.x = -PI / 2
    return g
  })
  const straps = clothLoops(scene, book)
  const cords = [red, cream].map((col) => cyl(scene, col, 0, 0, 0, 0.021, 1))
  const axis = new T.Vector3(0, 1, 0)
  const chamber = new T.OrthographicCamera(-9.05, 9.05, 5.09, -5.09, 0.1, 85)
  const dim = (23 * PI) / 180
  chamber.position.set(0, 1.94 + 27 * sin(dim), -0.08 + 27 * cos(dim))
  chamber.lookAt(0, 1.94, -0.08)
  chamber.updateMatrixWorld()
  const camera = castCamera([0, 4.22, 11.87], [0, 2.7, -1.93], 26.4)
  const eyes = [
    castCamera([-4.14, 1.16, 2.14], [-2.85, 1.97, -3.86], 51, 8 / 9),
    castCamera([2.45, climb + 1.34, -1.54], [0.08, 4.17, -3.86], 68, 8 / 9),
  ]
  const dust = group(scene)
  const rnd = random(64)
  for (let n = 0; n < 65; n++) {
    const s = 0.009 + 0.016 * rnd()
    ball(dust, bulb, rnd() * 16 - 8, 0.27 + rnd() * 5.1, rnd() * 6 - 3, s, s, s, 6)
  }
  const vector = new T.Vector3()
  function project(x, y, z) {
    vector.set(x, y, z).project(chamber)
    return [(vector.x + 1) * 50, (1 - vector.y) * 50]
  }
  function mouse(x, y) {
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, chamber)
    const normal = climb / (base - top)
    const planes = [
      new T.Plane(new T.Vector3(0, 1, 0), -climb),
      new T.Plane(new T.Vector3(0, 1, 0), 0),
      new T.Plane(new T.Vector3(0, 1, normal), -base * normal),
    ]
    for (const plane of planes) {
      const v = ray.ray.intersectPlane(plane, vector)
      if (v && canStand(v.x, v.z) && Math.abs(height(v.z) - v.y) < 0.002) return { x: v.x, z: v.z }
    }
  }
  function update(l, photo = false) {
    const nightTime = l.i === 7
    night.visible = nightTime
    day.visible = !nightTime
    gear.visible = dust.visible = !photo && l.stage !== 'count'
    lightScene(nightTime)
    const t = l.t
    const bloom = l.stage === 'last',
      first = l.stage === 'first'
    if (nightTime) fire(l)
    else {
      machine(l)
      residents ??= family(day)
      residents(l, photo || l.stage === 'count')
    }
    dust.rotation.y = 0.15 * sin(t * 0.28)
    dust.position.y = 0.22 * sin(t)
    const sites = stations(l.stage)
    cat.root.scale.setScalar(nightTime ? 0.83 : 0.7)
    cat.root.position.set(
      nightTime ? (l.method === 'mirror' ? -5.02 : 5.18) : 0,
      nightTime ? 0.071 + (bloom && l.method === 'mirror' ? 0.38 * Math.max(0, sin(l.age * 5)) : 0) : climb + 0.024,
      nightTime ? 2.98 : -0.81,
    )
    cat.root.rotation.y = nightTime ? (l.method === 'mirror' ? -PI : -0.51) : 0.11
    cat.pose(photo ? 2.87 : t, 1)
    for (let i = 0; i < 2; i++) {
      const actor = actors[i],
        p = l.players[i],
        s = i ? 1 : -1
      const st = sites[i]
      markers[i].visible = !!st && !photo && l.stage !== 'count'
      if (st) {
        markers[i].position.set(st.x, height(st.z) + 0.03, st.z)
        markers[i].scale.setScalar(1 + 0.034 * sin(t * 3.8 + i))
      }
      const active = l.ready[i] || p.action > 0
      const facing = !nightTime
        ? s * -0.19
        : l.method === 'mirror'
          ? i
            ? 1.59
            : -1.58
          : first || bloom || l.stage === 'choice' || active
            ? i
              ? -2.6
              : l.method === 'string'
                ? 2.6
                : -1.7
            : 0
      actor.root.position.set(p.x, height(p.z) + 0.048, p.z)
      actor.root.rotation.y = p.walk > 0.09 ? p.angle : facing
      actor.root.visible = !first
      const joy = photo || l.stage === 'count' ? (l.smile[i] ? 0.84 : 0) : bloom ? 0.67 : 0
      actor.pose(photo ? 1.52 : t, p.walk, false, p.action > 0.03, p.steps, joy, !photo)
      const cord = cords[i],
        loop = straps[i]
      cord.visible = loop.visible =
        (nightTime ? l.method === 'string' : l.stage !== 'rig') &&
        !p.route.length &&
        p.z <= top &&
        Math.abs(p.x) < 1.51
      if (loop.visible) {
        const a = loop.position.set(p.x + s * 0.38, climb + 0.81, p.z + 0.28)
        const b = new T.Vector3(s * 0.45, climb + 0.063, -0.76)
        cord.position.copy(a).lerp(b, 0.5)
        cord.scale.y = a.distanceTo(b)
        cord.quaternion.setFromUnitVectors(axis, b.sub(a).normalize())
      }
    }
  }
  function shoot(l) {
    update(l, true)
    return expose(gl, scene, camera)
  }
  function draw(l, host) {
    update(l)
    if (l.stage === 'first') {
      const size = gl.getSize(new T.Vector2())
      gl.setScissorTest(true)
      try {
        for (let i = 0; i < 2; i++) {
          gl.setScissor((i * size.x) / 2, 0, size.x / 2, size.y)
          gl.setViewport((i * size.x) / 2, 0, size.x / 2, size.y)
          gl.render(scene, eyes[i])
        }
      } finally {
        gl.setScissorTest(false)
        gl.setViewport(0, 0, size.x, size.y)
      }
      return
    }
    gl.render(scene, l.stage === 'count' ? camera : chamber)
    if (l.stage === 'count') return
    const sites = stations(l.stage)
    for (let i = 0; i < 2; i++) {
      const p = l.players[i],
        st = sites[i]
      for (const [key, pos] of [
        ['hat', p],
        ['spot', st],
      ]) {
        const node = host.querySelector('[data-' + key + '="' + i + '"]')
        if (!node || !pos) continue
        const [x, y] = project(pos.x, height(pos.z) + (key === 'hat' ? 2.4 : -0.46), pos.z)
        const gap = key === 'spot' && Math.abs(st.x) < 1.12 ? (i ? 1.47 : -1.47) : 0
        node.style.left = x + gap + '%'
        node.style.top = y + '%'
      }
    }
  }
  return { draw, shoot, mouse }
}
