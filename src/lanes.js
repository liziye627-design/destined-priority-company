import { expandedTownDistrict } from './quay/town-world.js'
import {
  T,
  group,
  cyl,
  ball,
  ring,
  line,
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
} from './craft.js'
import { villager } from './street.js'

const lit = (color) => new T.MeshBasicMaterial({ color, toneMapped: false })
const pearl = lit(0xffedab)

function rainbow(parent) {
  const c = canvas(768, 384)
  const gr = c.createRadialGradient(384, 384, 285, 384, 384, 384)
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
    gr.addColorStop([0, 0.26, 0.34, 0.42, 0.5, 0.58, 0.66, 1][i], color)
  c.fillStyle = gr
  c.fillRect(0, 0, 768, 384)
  c.globalCompositeOperation = 'destination-in'
  const fade = c.createLinearGradient(0, 0, 0, 384)
  fade.addColorStop(0.5, 'white')
  fade.addColorStop(1, 'transparent')
  c.fillStyle = fade
  c.fillRect(0, 0, 768, 384)
  const arch = group(parent, 0, 7.6, -34)
  panel(arch, map(c), 0, 0, 0, 36, 14.5, { opacity: 0.8, toneMapped: false })
  return arch
}

function wetStones(g) {
  const wet = group(g)
  for (const x of [-17.2, -9.4, -3.5, 3.5, 9.4, 17.2]) {
    const shaft = glow(wet, x, 0.02, -1.2, 1, 0xffbc6e, 0.26)
    shaft.rotation.x = -PI / 2
    shaft.scale.set(2.2, 7.8, 1)
  }
  const rand = random(1307)
  const ripples = Array.from({ length: 42 }, () => {
    const paint = new T.MeshBasicMaterial({ color: 0xdfeffa, transparent: true, depthWrite: false })
    const circle = ring(wet, paint, rand() * 44 - 22, 0.036, rand() * 19 - 13, 0.22, 0.011, true)
    circle.castShadow = false
    return circle
  })
  return (rain, time) => {
    wet.visible = rain
    if (rain)
      ripples.forEach((circle, i) => {
        const age = (time * (0.82 + (i % 5) * 0.098) + i * 0.618) % 1
        circle.scale.setScalar(0.24 + age * 1.45)
        circle.material.opacity = 0.42 * (1 - age)
      })
  }
}

function weather(g) {
  const drops = new T.BufferGeometry()
  const paths = new Float32Array(6 * 520)
  drops.setAttribute('position', new T.BufferAttribute(paths, 3))
  const rain = new T.LineSegments(
    drops,
    new T.LineBasicMaterial({
      color: 0xc7eaff,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  )
  rain.frustumCulled = false
  g.add(rain)
  const arch = rainbow(g)
  const shine = wetStones(g)
  const umbrellas = [0xffc76a, 0x78cac4, 0xdf7560].map((color) => {
    const a = group(g)
    cyl(a, 0x442920, 0, -0.571, 0, 0.018, 1.19, 0.018, 10)
    cyl(a, color, 0, 0.036, 0, 0.061, 0.29, 0.8, 14)
    for (let j = 0; j < 14; j++) {
      const u = (j * PI) / 7
      line(a, 0xffe6bc, [[0, 0.19, 0], [0.8 * cos(u), -0.106, 0.8 * sin(u)]], 0.008)
    }
    ball(a, gold, 0, 0.195, 0, 0.047)
    a.rotation.x = -0.31
    return batch(a)
  })
  const petals = Array.from({ length: 64 }, (_, i) =>
    ball(g, [0xffabb0, 0xffebbf, 0xffd5ba][i % 3], 0, 0, 0, 0.055, 0.014, 0.095, 8),
  )
  return (s, t, scenery) => {
    arch.visible = s.linked
    rain.visible = s.effects.includes('rain')
    shine(rain.visible, t)
    if (rain.visible) {
      for (let i = 0; i < paths.length / 6; i++) {
        const y = 11.5 - ((i * 3.71 + t * 7.2) % 12.6)
        const x = ((i * 29.97) % 48) - 24 + y * 0.15,
          z = ((i * 11.315) % 28) - 18
        paths.set([x, y, z, x - 0.04, y - 0.26, z], 6 * i)
      }
      drops.attributes.position.needsUpdate = true
    }
    umbrellas.forEach((a, i) => {
      const n = s.world.people[i * 2 + 1]
      a.visible = !scenery && rain.visible && n.wish === s.id && !n.room
      a.position.set(n.x + (n.x < 0 ? 0.43 : -0.43), 1.813, n.z - 0.28)
    })
    const blown = s.effects.includes('wind') || s.t - s.petalsAt < 6.6
    petals.forEach((p, i) => {
      p.visible = blown
      if (!blown) return
      p.position.set(
        ((i * 13.73 + t * 2.61) % 46) - 23,
        0.3 + (i % 7) * 0.42 + 0.26 * sin(t * 3 + i),
        ((i * 9.34) % 24) - 14 + 0.39 * sin(t + i),
      )
      p.rotation.set(t + i, t * 3 + i, t * 0.83 + i)
    })
  }
}

function soda(parent) {
  const stand = group(parent, -5.65, 0.35, -5.82)
  const bottle = group(stand)
  const glass = material(0x568663, 'bead')
  cyl(bottle, glass, 0, 0.162, 0, 0.116, 0.31, 0.112, 14)
  cyl(bottle, glass, 0, 0.38, 0, 0.05, 0.13, 0.116, 14)
  cyl(bottle, glass, 0, 0.514, 0, 0.045, 0.175, 0.051, 14)
  cyl(bottle, 0xffbb52, 0, 0.172, 0, 0.119, 0.144, 0.121, 14)
  cyl(bottle, 0xdd6336, 0, 0.612, 0, 0.064, 0.044, 0.064, 14)
  ball(bottle, pearl, -0.048, 0.272, 0.095, 0.012, 0.091, 0.012, 8)
  const flash = glow(stand, 0, 0.35, 0.12, 1.5, 0xffd56a, 0.38)
  return (t) => {
    stand.visible = t >= 0 && t < 4
    if (!stand.visible) return
    const u = Math.min(1, t * 1.75)
    bottle.position.set(-0.24 * u, 0.42 * sin(u * PI) + 0.22 - 0.34 * u, 0.48 * u)
    bottle.rotation.z = -u * TAU
    stand.scale.setScalar(Math.min(1, 0.2 + u * 1.5, 3 * (4 - t)))
    flash.material.opacity = 0.68 * (1 - u)
  }
}

export function makeStreet(e) {
  const root = group(e.scene),
    quay = group(root),
    inside = group(root)
  const rand = random(813)

  const district = expandedTownDistrict(e, root, quay, inside)
  const citizens = group(root)
  const models = Array.from({ length: 6 }, (_, i) => villager(citizens, i))
  const sky = weather(quay)
  const bottle = soda(quay)

  // Floating golden riverside fireflies / warm shop dust motes across the expansive town!
  const flecks = Array.from({ length: 78 }, () => [rand() * 44 - 22, 0.4 + rand() * 3.6, rand() * 24 - 14])
  const dust = new T.BufferGeometry()
  const verts = new Float32Array(flecks.length * 3)
  dust.setAttribute('position', new T.BufferAttribute(verts, 3))
  const pollen = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.058,
      color: 0xffda81,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    }),
  )
  pollen.frustumCulled = false
  root.add(pollen)

  // Warm atmospheric point lights illuminating the dolls & villagers across the storefronts & shops!
  for (const x of [-17.2, -9.4, 9.4, 17.2]) light(quay, x, 2.75, -4.6, 0xffb35a, 7.2, 10.5)
  light(quay, 0, 3.2, 1.2, 0xffc67c, 4.4, 12)
  light(quay, 0, 3.2, -16.5, 0x89beff, 4.4, 12)
  light(inside, 0, 3.9, -1.25, 0xffc676, 8.2, 12)
  light(inside, -4.2, 2.8, 0.2, 0xffd5a2, 3.6, 8)
  light(inside, 4.2, 2.8, 0.2, 0xffd5a2, 3.6, 8)
  root.visible = false

  return {
    root,
    smoothTransition: true,
    icons: signets(),
    frame: district.frame,
    anchors: district.anchors,
    render: district.render,
    layout(shop) {
      e.scene.background = new T.Color(shop ? 0x162235 : 0x112b4e)
      e.scene.fog = new T.Fog(shop ? 0x1a263a : 0x183c66, shop ? 18 : 34, shop ? 78 : 135)
      inside.visible = !!shop
      quay.visible = !shop
      e.amb.color.set(shop ? 0xffefdc : 0xbdd7ff)
      e.amb.groundColor.set(shop ? 0xc98b5c : 0x7e6b63)
      e.amb.intensity = shop ? 1.02 : 0.96
      e.fill.intensity = shop ? 0.42 : 0.48
      e.key.color.set(shop ? 0xffdda6 : 0xffcf8b)
      e.key.intensity = shop ? 1.56 : 1.38
      e.rim.color.set(shop ? 0xffc274 : 0x80b6ff)
      e.rim.intensity = shop ? 0.85 : 1.28
      e.scene.environmentIntensity = shop ? 0.34 : 0.36
      district.layout?.(shop)
    },
    update(s, time, scenery = false) {
      citizens.visible = !scenery
      if (!scenery) {
        const curRoom = s.shop || null
        models.forEach((pose, i) => {
          const n = s.world.people[i]
          pose(n, s.t, (n.room || null) === curRoom)
        })
      }
      district.update(s, time, scenery)
      if (!s.shop) {
        sky(s, time, scenery)
        bottle(s.t - s.sodaAt)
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
    noodles: '<path d="M3 16h26q-2 9-13 10Q5 25 3 16ZM11 28h10M12 16l15-9m-9 9 11-6M8 12C4 8 12 8 8 4m6 6c-4-4 4-4 0-8"/>',
    post: '<path d="M3 10h5l3-4h9l3 4h6v16H3zM6 13h2"/><circle cx="16" cy="18" r="5.8"/><path d="M13 18q0-2 2-3"/>',
    tailor: '<path d="M2 26h28M6 23h20V10q0-3-3-3H8q-4 0-4 4v5h5v-4h10v11M6 16v5m7-16v2m13 3h3v7h-3"/><circle cx="22" cy="11" r="1"/>',
    florist: '<path d="M16 18v12m0-4Q5 27 5 20q7 0 11 6Zm0 2q2-8 11-7-3 7-11 7Z"/><path fill="#ef9268" d="M12 7a4 4 0 1 1 8 0c7-2 9 6 3 7 2 7-5 8-7 3-4 6-9 3-7-3-6-1-4-9 3-7Z"/><circle cx="16" cy="11.5" r="2" fill="currentColor"/>',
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
