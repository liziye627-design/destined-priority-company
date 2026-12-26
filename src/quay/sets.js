import { tailor } from './tailor.js'
import { florist } from './florist.js'
import { studio } from './studio.js'
import { shell } from './rooms.js'
import { noodles } from './noodles.js'
import { T } from '../craft.js'
import { model } from './model.js'
import { texture } from './surfaces.js'
import { building } from './houses.js'
import { harbour } from './harbour.js'
import { street } from './streets.js'

function halos(list) {
  const tex = texture('Halo', 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [t, v] of [
      [0, 1],
      [0.069, 0.85],
      [0.19, 0.405],
      [0.45, 0.119],
      [0.671, 0.035],
      [1, 0],
    ])
      g.addColorStop(t, 'rgba(255,255,255,' + v + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  for (const { parent, x, y, z, size, color, opacity } of list) {
    const lamp = new T.Sprite(
      new T.SpriteMaterial({
        map: tex,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        blending: T.AdditiveBlending,
      }),
    )
    lamp.name = 'Lamp glow'
    lamp.position.set(x, y, z)
    lamp.scale.set(size, size, 1)
    parent.add(lamp)
  }
}

function finish(p, runtime) {
  const root = p.finish()
  if (runtime) {
    halos(p.world.halos)
    for (const decorate of p.world.decorators) decorate()
  }
  p.world.halos.length = 0
  p.world.decorators.length = 0
  p.world.sources.length = 0
  p.world.shadows.length = 0
  p.world.pieces.length = 0
  const actions = p.world.actions
  return {
    root,
    update(s, t) {
      for (const move of actions) move(s, t)
    },
  }
}
const furnish = { noodles, florist, post: studio, tailor }
export const places = ['quay', ...Object.keys(furnish)]
export function scenery(runtime = true) {
  const p = model('Jiang', false)
  harbour(p)
  return finish(p, runtime)
}
export function makeSet(key = 'quay', runtime = true) {
  const p = model(key, key !== 'quay', 1132 + places.indexOf(key))
  if (key === 'quay') {
    const laundry = [...building(p, false).laundry, ...building(p, true).laundry]
    p.motion((s, t) =>
      laundry.forEach((v, i) => {
        v.rotation.x = -0.117 + 0.116 * Math.sin(i * 0.921 + t * 1.248)
      }),
    )
    street(p)
  } else {
    furnish[key](shell(p, key))
  }
  return finish(p, runtime)
}

// Only the selected room is in the scene graph. Reuse one complete harbour
// beyond the windows, including the moving boat, as the player changes rooms.
export function collection() {
  const built = new Map()
  const root = new T.Group()
  root.name = 'Riverside'
  let current, vista
  return {
    root,
    get active() {
      return current
    },
    get vista() {
      return vista
    },
    show(key = 'quay') {
      if (current?.root.name === key) return current
      if (!places.includes(key)) throw Error('Unknown scene ' + key)
      if (!vista) vista = scenery()
      if (!built.has(key)) built.set(key, makeSet(key))
      if (current) root.remove(current.root)
      current = built.get(key)
      const shop = key !== 'quay'
      vista.root.position.set(0, shop ? -1.262 : 0, shop ? 0.074 : 0)
      vista.root.scale.setScalar(shop ? 0.682 : 1)
      root.add(vista.root, current.root)
      return current
    },
    update(s, t) {
      if (!current) return
      current.update(s, t)
      vista.update(s, t)
    },
  }
}
