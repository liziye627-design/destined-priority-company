import { presentation } from '../../src/quay/presentation.js'
import { surface } from '../../src/render.js'
import { T } from '../../src/craft.js'
import { collection } from '../../src/quay/sets.js'
const e = surface(document.querySelector('canvas'))
e.scene.background = new T.Color(0x4584aa)
const shots = {
  needle: [5.95, 1.49, 14, -2.477, 0.834, 41, 0.326],
  room: [13.15, 1.803, 19, -0.33, 0, 34, 0],
  room2: [12.311, 1.43, 22, -0.46, 0, 36, 0],
  room3: [14.562, 1.97, 23.54, -0.07, 0, 34, 0.251],
  counter: [9.13, 1.88, 12, -2.716, -1.391, 39, 0.267],
  vignette: [5.741, 1.861, 9, -2.833, -1.383, 38, 0.523],
  west: [18.16, 4.67, 6, -4.21, -6.692, 39, 0.474],
  corner: [14.236, 3.382, 4.54, -2.483, -6.526, 41, 0.27],
  detail: [7.83, 2.51, 8, -2.58, -6.51, 43, 0.099],
  quay: [25.5, 3.4, 14, 0.35, 0, 33, 0],
  side: [24.3, 3.65, 16, 0, 0, 33, -0.222],
  pier: [9.17, 2.91, 11, -6.74, -0.1, 38, 0],
  scenic: [26.5, 3.912, 12.8, 0, 0, 35, 0.047],
  east: [17.71, 4.026, 5.7, -3.799, 7.26, 40, -0.46],
  photo: [11.64, 4.286, 4.03, -3.748, -6.525, 39, 0.257],
  rooftop: [15.28, 5.961, 25.816, -4.916, -6.046, 39, 0.812],
}
const grade = presentation(e.gl)
let current = null,
  active
window.probe = (key) => {
  const [id, name = 'quay'] = key.split('-')
  if (current !== name) {
    if (active) e.scene.remove(active.root)
    console.time('build ' + name)
    active = collection()
    active.show(name)
    current = name
    e.scene.add(active.root)
    console.timeEnd('build ' + name)
  }
  active.update(
    {
      t: 1,
      effects: [],
      pierBellAt: -42,
      servedAt: 0.037,
      detailAt: -10,
      sewnAt: 0.079,
      printAt: 0.01,
      petalsAt: -5,
    },
    1,
  )
  e.view(...shots[id.replace('fx', '')])
  if (id.startsWith('fx')) grade.render(e.scene, e.cam, name !== 'quay')
  else e.render()
  return e.gl.info.render
}
