import { isRaining } from './rain.js'
import {
  T,
  group,
  mesh,
  box,
  cyl,
  ball,
  ring,
  line,
  shadow,
  glow,
  light,
  canvas,
  panel,
  map,
  material,
  gold,
  batch,
  random,
  sin,
  cos,
  PI,
  TAU,
  clamp,
} from './craft.js'
import { shopView, streetscape, usePaintedDistrict } from './district.js'

usePaintedDistrict()

// Convert a point on a painted plate to a 3D anchor on the corresponding
// orthographic sight line. Put effects at the depth of the furniture, so a
// walking character can pass in front of a pot, a print, or a shaft of light.
const rad = (view) => (view.pitch * PI) / 180
const height = (view) => (view.width * 9) / 16
function at(g, view, u, v, z) {
  const a = rad(view)
  return group(g, (u - 0.5) * view.width, ((view.origin - v) * height(view) + z * sin(a)) / cos(a), z)
}

const lit = (color) => new T.MeshBasicMaterial({ color, toneMapped: false })
const pearl = lit(0xffedab),
  cabin = lit(0xffba5a),
  red = lit(0xf27252)
function mist(g, n, size) {
  const clouds = Array.from({ length: n }, () => {
    const cloud = shadow(g, 0, 0, 0, 1, 1, 0.4, 0xfff4d8)
    cloud.rotation.x = -0.35
    return cloud
  })
  return (t, strength = 1) => {
    clouds.forEach((p, i) => {
      const q = (t * 0.45 + i / n) % 1
      const x = 0.18 * sin(i * 5) + q * 0.14 * sin(t * 3 + i)
      p.position.set(size * x, size * q * 1.31, 0)
      p.material.opacity = strength * 0.32 * (1 - q)
      p.scale.setScalar(size * (0.32 + q * 0.89))
    })
  }
}

function ferry(parent) {
  const g = at(parent, streetscape, 0.5, 0.445, -8.4)
  const boat = group(g)
  const hull = material(0x254464),
    trim = material(0x34787a),
    enamel = material(0xe6dcba)
  box(boat, hull, 0, 0, 0, 1.53, 0.098, 0.28, 0.045)
  box(boat, trim, 0, 0.036, 0, 1.56, 0.036, 0.294, 0.015)
  for (const side of [-1, 1]) {
    ball(boat, hull, side * 0.726, 0.015, 0, 0.136, 0.069, 0.138, 14)
    box(boat, enamel, side * 0.775, 0.06, 0, 0.17, 0.021, 0.27).rotation.z = side * 0.19
    ball(boat, side > 0 ? red : pearl, side * 0.807, 0.093, 0, 0.017)
  }
  box(boat, enamel, 0.02, 0.142, 0, 1.24, 0.158, 0.233, 0.025)
  box(boat, trim, 0.02, 0.231, 0, 1.35, 0.025, 0.295)
  for (let i = -5; i <= 5; i++)
    box(boat, i % 3 ? cabin : pearl, i * 0.106 + 0.02, 0.145, 0.121, 0.075, 0.089, 0.01)
  box(boat, enamel, -0.336, 0.296, 0, 0.328, 0.106, 0.19)
  box(boat, cabin, -0.336, 0.298, 0.101, 0.246, 0.057, 0.022)
  box(boat, trim, -0.336, 0.361, 0, 0.375, 0.032, 0.215)
  // Delicate handrail, pilothouse glazing, life belts and the aft pennant.
  box(boat, hull, -0.337, 0.301, 0.116, 0.019, 0.076, 0.014)
  for (const x of [-0.51, 0.47]) {
    ring(boat, red, x, 0.041, 0.151, 0.044, 0.013)
    box(boat, enamel, x, 0.081, 0.152, 0.024, 0.024, 0.028)
  }
  box(boat, hull, 0.112, 0.306, 0.134, 0.933, 0.012, 0.013)
  for (let i = 0; i < 6; i++) box(boat, hull, -0.286 + i * 0.17, 0.267, 0.134, 0.012, 0.089, 0.012)
  cyl(boat, hull, 0.697, 0.244, 0, 0.008, 0.386, 0.009, 8)
  box(boat, red, 0.763, 0.412, 0, 0.14, 0.072, 0.013).rotation.z = -0.08
  cyl(boat, trim, 0.165, 0.315, 0, 0.046, 0.176, 0.057, 10)
  cyl(boat, red, 0.165, 0.395, 0, 0.049, 0.046, 0.052, 10)
  glow(boat, 0, 0.132, 0.15, 0.66, 0xff963b, 0.19).scale.x = 1.98
  batch(boat)
  const smoke = mist(group(boat, 0.17, 0.43, 0), 5, 0.36)
  const wake = Array.from({ length: 14 }, (_, i) => {
    const ref = glow(g, 0, 0, 0, 0.2, i % 4 === 0 ? 0xffeee1 : 0xffb157, 0.5)
    ref.scale.y = 0.028
    return ref
  })
  const water = Array.from({ length: 53 }, (_, i) => {
    const p = at(parent, streetscape, 0.388 + ((i * 0.0547) % 0.213), 0.402 + ((i * 0.0318) % 0.121), -9)
    const spot = glow(p, 0, 0, 0, 0.25, i % 3 ? 0x7accff : 0xffc480, 0.45)
    spot.scale.y = 0.024
    return spot
  })
  // The painted bell hangs from the centre of the pier's arch.
  const peal = at(parent, streetscape, 0.496, 0.482, -6.5)
  const echo = [0, 1].map(() =>
    ring(
      peal,
      new T.MeshBasicMaterial({ color: 0xffd887, transparent: true, depthWrite: false }),
      0,
      0,
      0,
      0.27,
      0.012,
    ),
  )
  peal.rotation.x = -rad(streetscape)
  g.traverse((o) => {
    o.castShadow = false
  })
  return (s, t) => {
    const age = s.t - s.pierBellAt
    const leave = s.departed ? Math.min(1, (s.t - s.departed) / 5.5) : 0
    // The last ferry turns towards the distant bank and disappears upstream.
    g.position.x = sin(t * 0.21) * 0.91 * (1 - leave) - 3.48 * leave
    boat.position.y = 0.013 * sin(2 * t)
    boat.rotation.z = 0.019 * sin(1.61 * t)
    g.scale.setScalar(0.79 - leave * 0.41)
    g.visible = leave < 1
    smoke(t, age < 2.1 || leave > 0 ? 1.64 : 0.13)
    for (const [i, o] of wake.entries()) {
      o.position.set(sin(i * 9.6) * 0.45 + 0.045 * cos(i + t * 1.92), -0.119 - 0.03 * i, 0.02)
      o.scale.x = 0.19 + 0.12 * sin(3 * t + i)
      o.material.opacity = 0.37 * (1 + sin(t * 4 + i)) * (1 - i / 18)
    }
    water.forEach((b, i) => {
      b.position.x = 0.067 * sin(t + i * 1.42)
      b.material.opacity = 0.55 * Math.pow(Math.max(0, cos(3 * t + i * 4.74)), 3)
    })
    echo.forEach((wave, i) => {
      const f = (age - i * 0.22) / 1.12
      wave.visible = f >= 0 && f < 1
      if (!wave.visible) return
      wave.scale.setScalar(0.79 + 2.2 * f)
      wave.material.opacity = 1 - f
    })
  }
}

// Fade the arch into the haze above the opposite bank. Its ends sit behind
// the two lampposts, with no hard edge on the water.
function rainbow(parent) {
  const c = canvas(768, 384)
  const light = c.createRadialGradient(384, 384, 285, 384, 384, 384)
  for (const [i, color] of [
    '#b993e800',
    '#be98fc77',
    '#70dbffaf',
    '#98f9baac',
    '#ffff9ecf',
    '#ffb767bf',
    '#ff967898',
    '#ff8e7f00',
  ].entries())
    light.addColorStop([0, 0.26, 0.34, 0.42, 0.5, 0.58, 0.66, 1][i], color)
  c.fillStyle = light
  c.fillRect(0, 0, 768, 384)
  c.globalCompositeOperation = 'destination-in'
  const fade = c.createLinearGradient(0, 0, 0, 384)
  fade.addColorStop(0.46, 'white')
  fade.addColorStop(1, 'transparent')
  c.fillStyle = fade
  c.fillRect(0, 0, 768, 384)
  const arch = at(parent, streetscape, 0.5, 0.288, -10.2)
  arch.rotation.x = -rad(streetscape)
  panel(arch, map(c), 0, 0, 0, 7.64, 2.83, { opacity: 0.72, toneMapped: false })
  return arch
}

function wetStones(g) {
  const wet = group(g)
  // Pools of reflected lantern light break into little rings on the paving.
  for (const x of [-8.4, -5.5, -2.55, 2.82, 6.42, 9.11]) {
    const shaft = glow(wet, x, 0.018, 1.41, 1, 0xffbc6e, 0.26)
    shaft.rotation.x = -PI / 2
    shaft.scale.set(1.72, 6.89, 1)
  }
  const rand = random(1307)
  const ripples = Array.from({ length: 26 }, () => {
    const paint = new T.MeshBasicMaterial({ color: 0xdfeffa, transparent: true, depthWrite: false })
    const circle = ring(wet, paint, rand() * 19.4 - 9.7, 0.036, rand() * 5.4 - 1.14, 0.186, 0.009, true)
    circle.castShadow = false
    return circle
  })
  return (rain, time) => {
    wet.visible = rain
    if (rain)
      ripples.forEach((circle, i) => {
        const age = (time * (0.82 + (i % 5) * 0.098) + i * 0.618) % 1
        circle.scale.setScalar(0.23 + age * 1.35)
        circle.material.opacity = 0.4 * (1 - age)
      })
  }
}

function weather(g) {
  const drops = new T.BufferGeometry()
  const paths = new Float32Array(6 * 380)
  drops.setAttribute('position', new T.BufferAttribute(paths, 3))
  const rain = new T.LineSegments(
    drops,
    new T.LineBasicMaterial({
      color: 0xc7eaff,
      transparent: true,
      opacity: 0.29,
      depthWrite: false,
    }),
  )
  rain.frustumCulled = false
  g.add(rain)
  const arch = rainbow(g)
  const shine = wetStones(g)
  const makeUmbrella = (color) => {
    const a = group(g)
    cyl(a, 0x442920, 0, -0.571, 0, 0.018, 1.19, 0.018, 10)
    cyl(a, color, 0, 0.036, 0, 0.061, 0.29, 0.8, 14)
    for (let j = 0; j < 14; j++) {
      const u = (j * PI) / 7
      line(
        a,
        0xffe6bc,
        [
          [0, 0.19, 0],
          [0.8 * cos(u), -0.106, 0.8 * sin(u)],
        ],
        0.008,
      )
    }
    ball(a, gold, 0, 0.195, 0, 0.047)
    a.rotation.x = -0.31
    return batch(a)
  }
  const umbrellas = [null, makeUmbrella(0x78cac4), makeUmbrella(0xdf7560)]
  const lamps = [
    [0.366, 0.349],
    [0.647, 0.384],
    [0.245, 0.567],
    [0.804, 0.563],
  ].map(([u, v]) => glow(at(g, streetscape, u, v, -6), 0, 0, 0, 2.1, 0xffb657, 0.15))
  const petals = Array.from({ length: 40 }, (_, i) =>
    ball(g, [0xffabb0, 0xffebbf, 0xffd5ba][i % 3], 0, 0, 0, 0.05, 0.013, 0.089, 8),
  )
  return (s, t, scenery) => {
    arch.visible = s.linked
    lamps.forEach((lamp, i) => {
      lamp.material.opacity = (s.effects.includes('lamp') ? 0.36 : 0.089) + 0.028 * sin(t * 2.1 + i)
    })
    const rainActive = isRaining(s)
    rain.visible = rainActive
    shine(rainActive, t)
    if (rainActive) {
      for (let i = 0; i < paths.length / 6; i++) {
        const y = 9.55 - ((i * 3.71 + t * 6.8) % 10.7)
        const x = ((i * 19.97) % 24) - 13 + y * 0.155,
          z = ((i * 7.315) % 12) - 5.2
        paths.set([x, y, z, x - 0.038, y - 0.24, z], 6 * i)
      }
      drops.attributes.position.needsUpdate = true
    }
    // The two leads now hold their own animated parasols in streetCast.
    for (let i = 1; i < 3; i++) {
      const n = s.world.people[i * 2 + 1]
      umbrellas[i].visible = !scenery && rainActive && n.wish === s.id && !n.room
      umbrellas[i].scale.setScalar(1)
      umbrellas[i].position.set(n.x + (n.x < 0 ? 0.43 : -0.43), 1.813, n.z - 0.28)
    }
    const blown = s.effects.includes('wind') || s.t - s.petalsAt < 6.6
    petals.forEach((p, i) => {
      p.visible = blown
      if (!blown) return
      p.position.set(
        ((i * 8.73 + t * 2.61) % 23) - 11.5,
        0.27 + (i % 7) * 0.39 + 0.26 * sin(t * 3 + i),
        ((i * 7.34) % 9) - 3.16 + 0.39 * sin(t + i),
      )
      p.rotation.set(t + i, t * 3 + i, t * 0.83 + i)
    })
  }
}

function soda(parent) {
  const stand = at(parent, streetscape, 0.333, 0.66, -2.35)
  const bottle = group(stand)
  const glass = material(0x568663, 'bead')
  cyl(bottle, glass, 0, 0.162, 0, 0.116, 0.31, 0.112, 16)
  cyl(bottle, glass, 0, 0.38, 0, 0.05, 0.13, 0.116, 16)
  cyl(bottle, glass, 0, 0.514, 0, 0.045, 0.175, 0.051, 16)
  cyl(bottle, 0xffbb52, 0, 0.172, 0, 0.119, 0.144, 0.121, 16)
  cyl(bottle, 0xdd6336, 0, 0.612, 0, 0.064, 0.044, 0.064, 16)
  ball(bottle, pearl, -0.048, 0.272, 0.095, 0.012, 0.091, 0.012, 8)
  const flash = glow(stand, 0, 0.35, 0, 1.49, 0xffd56a, 0.36)
  return (t) => {
    stand.visible = t >= 0 && t < 4
    if (!stand.visible) return
    const u = Math.min(1, t * 1.75)
    bottle.position.set(-0.23 * u, 0.34 * sin(u * PI) + 0.23 - 0.41 * u, 0)
    bottle.rotation.z = -u * TAU
    stand.scale.setScalar(Math.min(1, 0.2 + u * 1.5, 3 * (4 - t)))
    flash.material.opacity = 0.69 * (1 - u)
  }
}

// An enamel desk fan in the summer kitchen. The blades spin behind the cage.
function deskFan(g) {
  const fan = at(g, shopView, 0.796, 0.086, -3.2)
  fan.rotation.x = -rad(shopView)
  fan.scale.x = 0.95
  const blades = group(fan)
  const enamel = new T.MeshBasicMaterial({
    color: 0x686344,
    transparent: true,
    opacity: 0.63,
    depthWrite: false,
  })
  const brass = new T.MeshBasicMaterial({
    color: 0xffdc91,
    transparent: true,
    opacity: 0.39,
    depthWrite: false,
  })
  for (let i = 0; i < 4; i++) {
    const arm = group(blades)
    arm.rotation.z = (i * PI) / 2
    ball(arm, enamel, 0.215, 0.03, 0, 0.2, 0.091, 0.013, 12).rotation.z = 0.37
  }
  for (let i = 1; i <= 3; i++) ring(fan, brass, 0, 0, 0.04, 0.136 * i, 0.004)
  for (let i = 0; i < 7; i++) box(fan, brass, 0, 0, 0.05, 0.006, 0.846, 0.006).rotation.z = (i * PI) / 7
  ball(fan, gold, 0, 0, 0.061, 0.059, 0.059, 0.029, 12)
  fan.traverse((o) => {
    o.castShadow = false
  })
  return (t) => {
    blades.rotation.z = -t * 5.71
  }
}

// Small pieces of the scene are solid models. The bowl appears on the
// window bench, the needle moves and the fabric rosette stays on the cloth.
function kitchen(g) {
  const fan = deskFan(g)
  const pot = mist(at(g, shopView, 0.399, 0.293, -3), 9, 0.79)
  const table = at(g, shopView, 0.103, 0.561, -2.4)
  const bowl = group(table)
  shadow(bowl, 0, 0, 0, 1.01, 0.75, 0.75, 0x321818)
  const china = material(0xffedcf, 'ceramic'),
    blue = material(0x30527f, 'ceramic')
  cyl(bowl, china, 0, 0.118, 0, 0.34, 0.224, 0.185, 24)
  ring(bowl, blue, 0, 0.221, 0, 0.341, 0.016, true)
  ring(bowl, blue, 0, 0.138, 0, 0.279, 0.009, true)
  cyl(bowl, 0xb2571d, 0, 0.222, 0, 0.316, 0.024)
  for (let i = 0; i < 7; i++) {
    const a = i * 1.78
    ring(bowl, 0xf0bd58, 0.107 * cos(a), 0.249 + 0.004 * i, 0.112 * sin(a), 0.096, 0.012, true)
    ball(bowl, 0x50943d, 0.14 * sin(a), 0.281, 0.126 * cos(a), 0.02, 0.023, 0.024, 8)
  }
  ball(bowl, china, 0.096, 0.259, 0.05, 0.121, 0.041, 0.105, 16)
  ball(bowl, 0xf39e40, 0.096, 0.291, 0.05, 0.059, 0.026, 0.059, 12)
  for (const side of [-1, 1]) {
    const z = side * 0.032
    line(
      bowl,
      0x78331c,
      [
        [-0.25, 0.261, z + 0.24],
        [0.347, 0.266, z - 0.33],
      ],
      0.013,
    )
  }
  batch(bowl)
  const steam = mist(group(table, 0, 0.3, 0), 8, 0.57)
  return (s, t) => {
    fan(t)
    const age = s.t - s.servedAt
    pot(t, 0.58 + Math.max(0, 1 - age))
    table.visible = s.servedAt > 0
    if (table.visible) {
      table.scale.setScalar(clamp(age * 4.2, 0.01, 1))
      steam(t, 1.34)
    }
  }
}

function sewing(g) {
  const flower = at(g, shopView, 0.457, 0.458, -2.6)
  const cloth = material(0xb94134, 'felt').clone()
  for (let i = 0; i < 10; i++) {
    const u = (i * TAU) / 10
    const petal = ball(flower, cloth, 0.135 * sin(u), 0.127 * cos(u), 0.04, 0.071, 0.142, 0.047, 12)
    petal.rotation.set(-0.29, 0, -u)
  }
  ball(flower, gold, 0, 0, 0.09, 0.085)
  const wheel = at(g, shopView, 0.613, 0.326, -2.65)
  wheel.rotation.x = -rad(shopView)
  wheel.scale.x = 0.37
  const spokes = group(wheel)
  for (let i = 0; i < 4; i++) box(spokes, 0x170f0a, 0, 0, 0, 0.018, 0.422, 0.023).rotation.z = (i * PI) / 4
  const needle = at(g, shopView, 0.535, 0.375, -2.65)
  const point = cyl(needle, pearl, 0, 0, 0, 0.008, 0.151, 0.006, 8)
  batch(flower)
  return (s) => {
    const age = s.t - s.sewnAt
    const u = clamp(age / 1.33, 0, 1)
    spokes.rotation.z = u * TAU * 2
    wheel.visible = needle.visible = u < 1
    point.position.y = 0.039 * sin(u * 21 * TAU)
    flower.visible = s.sewnAt > 0
    cloth.color.setHex([0xd73836, 0x6295df, 0xffc449][s.fabric])
    flower.rotation.z = (1 - u) * 1.65
    flower.scale.setScalar(0.02 + 0.89 * u)
  }
}

// The rain stays on the far side of the window after the camera moves indoors.
function windowRain(g, name) {
  const [l, top, r, bottom] = {
    noodles: [0.051, 0.158, 0.153, 0.415],
    florist: [0.636, 0.126, 0.826, 0.34],
    post: [0.062, 0.167, 0.206, 0.4],
    tailor: [0.147, 0.09, 0.263, 0.322],
  }[name]
  const glass = at(g, shopView, l, top, -3.62)
  glass.rotation.x = -rad(shopView)
  const geometry = new T.BufferGeometry()
  const drops = new Float32Array(6 * 42)
  geometry.setAttribute('position', new T.BufferAttribute(drops, 3))
  const rain = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({
      color: 0xc5e8ff,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  )
  rain.frustumCulled = false
  glass.add(rain)
  return (on, t) => {
    glass.visible = on
    if (!on) return
    for (let i = 0; i < drops.length / 6; i++) {
      const y = -((t * (0.81 + (i % 3) * 0.15) + i * 0.427) % 1) * (bottom - top) * height(shopView)
      const x = ((i * 0.618) % 1) * (r - l) * shopView.width
      drops.set([x, y, 0, x + 0.021, y + 0.1, 0], i * 6)
    }
    geometry.attributes.position.needsUpdate = true
  }
}

function shopLife(parent, name) {
  const g = group(parent)
  const pane = windowRain(g, name)
  const bulbs = {
    noodles: [0.511, 0.115],
    tailor: [0.534, 0.26],
    florist: [0.513, 0.131],
    post: [0.872, 0.22],
  }
  const lamp = glow(at(g, shopView, ...bulbs[name], -3.1), 0, 0, 0, 2.91, 0xffb45b, 0.19)
  const update = name === 'noodles' ? kitchen(g) : name === 'tailor' ? sewing(g) : null
  const flowers =
    name === 'florist'
      ? Array.from({ length: 40 }, (_, i) =>
          ball(g, i % 3 === 2 ? 0xfff6cd : i % 3 ? 0xf46361 : 0xffae9a, 0, 0, 0, 0.047, 0.017, 0.087, 9),
        )
      : []
  const wink = glow(
    at(
      g,
      shopView,
      ...{
        florist: [0.312, 0.374],
        tailor: [0.772, 0.27],
        noodles: [0.873, 0.398],
        post: [0.829, 0.319],
      }[name],
      -2.8,
    ),
    0,
    0,
    0,
    1.65,
    0xffdf9d,
    0.1,
  )
  return (s, time) => {
    g.visible = name === s.shop
    if (!g.visible) return
    pane(isRaining(s), time)
    lamp.material.opacity = 0.17 + 0.04 * sin(time * 1.8)
    wink.material.opacity = Math.max(0, 0.71 - (s.t - s.detailAt) * 0.54)
    update?.(s, time)
    flowers.forEach((p, i) => {
      const t = s.t - s.petalsAt - (i % 10) * 0.095
      p.visible = t >= 0 && t < 4
      if (!p.visible) return
      const u = t / 4
      p.position.set(
        (i % 2 ? 1 : -1) * (4.9 - u * 9) + cos(i * 81.4 + s.t),
        1.55 * (1 - u) + (1 + (i % 7) * 0.22) * sin(PI * u),
        ((i * 3.74) % 5) - 2.2,
      )
      p.rotation.set(i + t * 3.25, t * 2.8, i + t)
    })
  }
}

export function makeStreet(e) {
  const root = group(e.scene),
    quay = group(root),
    inside = group(root)
  const rand = random(813)
  const plates = {}
  const loader = new T.TextureLoader()
  for (const [key, src] of Object.entries(window.riverArt.lanes)) {
    const tex = loader.load(src, () => {
      if (e.scene.background === tex) e.render()
    })
    tex.colorSpace = T.SRGBColorSpace
    plates[key] = tex
  }
  // Shadow-only floor preserves the painted cobbles and wood grain underneath.
  const floor = mesh(
    root,
    new T.PlaneGeometry(26, 15),
    new T.ShadowMaterial({
      opacity: 0.235,
      color: 0x0c1125,
      depthWrite: false,
    }),
    0,
    -0.003,
    0,
  )
  floor.castShadow = false
  floor.receiveShadow = true
  floor.rotation.x = -PI / 2
  floor.renderOrder = -2
  const sail = ferry(quay),
    sky = weather(quay),
    bottle = soda(quay)
  const broth = mist(at(quay, streetscape, 0.082, 0.592, -3.2), 8, 0.66)
  const rooms = ['noodles', 'florist', 'post', 'tailor'].map((k) => shopLife(inside, k))
  const flecks = Array.from({ length: 52 }, () => [rand() * 22 - 11, rand() * 3, rand() * 6 - 2])
  const dust = new T.BufferGeometry()
  const verts = new Float32Array(flecks.length * 3)
  dust.setAttribute('position', new T.BufferAttribute(verts, 3))
  const pollen = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.025,
      color: 0xffda81,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    }),
  )
  pollen.frustumCulled = false
  root.add(pollen)
  for (const x of [-6.2, 6.9]) light(quay, x, 2.62, -1.55, 0xffab51, 7.7, 7)
  light(quay, 0, 2.9, -4.4, 0x92c3ff, 4.5, 8)
  light(inside, 0, 3.8, -1.25, 0xffc476, 6.6, 7)
  light(inside, -4, 2.75, 0, 0xffd6ae, 2.4, 6)
  light(inside, 4, 2.75, 0, 0xffd6ae, 2.4, 6)
  root.visible = false
  return {
    root,
    fixedFrame: true,
    icons: signets(),
    layout(shop, closeUp) {
      const v = shop ? shopView : streetscape
      e.plateView(v)
      const plate = plates[shop || 'quay']
      e.scene.background = plate
      // Frame a pair above the subtitles. Crop the painting and orthographic
      // frustum together so the feet and shadows stay on the same cobbles.
      e.cam.clearViewOffset()
      plate.repeat.set(1, 1)
      plate.offset.set(0, 0)
      if (closeUp) {
        const size = closeUp.camW / v.width
        const u = clamp(0.5 + closeUp.x / v.width - size * 0.5, 0, 1 - size)
        const y = v.origin + closeUp.z * sin(rad(v)) / height(v)
        const top = clamp(y - size * 0.665, 0, 1 - size)
        plate.repeat.set(size, size)
        plate.offset.set(u, 1 - top - size)
        e.cam.setViewOffset(1, 1, u, top, size, size)
      }
      inside.visible = !!shop
      quay.visible = !shop
      e.amb.color.set(shop ? 0xffefdc : 0xdae8ff)
      e.amb.groundColor.set(shop ? 0xe3a67a : 0xd7ac91)
      e.amb.intensity = shop ? 0.96 : 0.94
      e.fill.intensity = shop ? 0.45 : 0.56
      e.key.color.set(shop ? 0xffdda6 : 0xffce8a)
      e.key.intensity = shop ? 1.58 : 1.24
      e.rim.color.set(shop ? 0xffc274 : 0x8bb7ff)
      e.rim.intensity = shop ? 0.92 : 1.35
      e.scene.environmentIntensity = shop ? 0.31 : 0.35
    },
    update(s, time, scenery = false) {
      if (s.shop) rooms.forEach((room) => room(s, time))
      else {
        sail(s, time)
        sky(s, time, scenery)
        bottle(s.t - s.sodaAt)
        broth(time, 0.66)
      }
      flecks.forEach(([x, y, z], i) => {
        verts.set([x + 0.23 * sin(time + i), y + 0.2 * sin(time * 1.1 + i), z], i * 3)
      })
      dust.attributes.position.needsUpdate = true
    },
  }
}

function signets() {
  const drawings = {
    quay: '<path d="M3 20h26l-5 5H8zM7 19v-7h16v7M11 12V7h8v5M12 15v2m5-2v2m4-2v2M4 28q3-2 6 0t6 0 6 0 6 0"/><path stroke="#f39362" d="M18 7V2l5 2-5 1"/>',
    noodles:
      '<path d="M3 16h26q-2 9-13 10Q5 25 3 16ZM11 28h10M12 16l15-9m-9 9 11-6M8 12C4 8 12 8 8 4m6 6c-4-4 4-4 0-8"/>',
    post: '<path d="M3 10h5l3-4h9l3 4h6v16H3zM6 13h2"/><circle cx="16" cy="18" r="5.8"/><path d="M13 18q0-2 2-3"/>',
    tailor:
      '<path d="M2 26h28M6 23h20V10q0-3-3-3H8q-4 0-4 4v5h5v-4h10v11M6 16v5m7-16v2m13 3h3v7h-3"/><circle cx="22" cy="11" r="1"/>',
    florist:
      '<path d="M16 18v12m0-4Q5 27 5 20q7 0 11 6Zm0 2q2-8 11-7-3 7-11 7Z"/><path fill="#ef9268" d="M12 7a4 4 0 1 1 8 0c7-2 9 6 3 7 2 7-5 8-7 3-4 6-9 3-7-3-6-1-4-9 3-7Z"/><circle cx="16" cy="11.5" r="2" fill="currentColor"/>',
  }
  return Object.fromEntries(
    Object.entries(drawings).map(([key, graphic]) => {
      const stamp = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      stamp.setAttribute('viewBox', '0 0 32 32')
      stamp.setAttribute('aria-hidden', 'true')
      stamp.innerHTML = graphic
      return [key, stamp]
    }),
  )
}
