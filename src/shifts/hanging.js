import { T, group, box, line, panel, ball, gold, cyl, shadow } from '../craft.js'
import { cream, teal, red, patch, brown, sky, rose } from '../felt.js'
import { clothLoops, clipDetail } from './models.js'
import { byKey } from '../story.js'

// All three gifts sit inside the existing camera stand's footprint. The
// same loops and ticket punch go upstairs with the interns in the finale.
export function keepGifts(root, book) {
  const stand = group(root, byKey.photo.x, 0, byKey.photo.z)
  stand.rotation.y = -0.355
  const added = new Set()
  const gifts = {
    4() {
      const tripod = group(stand, 1.19, 0, -0.14)
      tripod.name = '陈屿的三脚架'
      shadow(tripod, 0, 0.012, 0, 1.02, 0.71)
      for (const [x, z] of [
        [0.31, 0.11],
        [-0.3, 0.15],
        [0, -0.33],
      ]) {
        line(
          tripod,
          brown,
          [
            [x, 0.049, z],
            [0, 1.34, 0],
          ],
          0.056,
        )
        ball(tripod, gold, x, 0.06, z, 0.076)
      }
      cyl(tripod, teal, 0, 1.32, 0, 0.159, 0.25)
      box(tripod, gold, 0, 1.47, 0, 0.45, 0.078, 0.33, 0.024)
      box(tripod, cream, 0.025, 1.54, 0, 0.66, 0.067, 0.43, 0.025)
      box(tripod, sky, -0.13, 1.582, 0, 0.24, 0.021, 0.34)
      box(tripod, rose, 0.176, 1.582, 0, 0.24, 0.021, 0.34)
    },
    5() {
      line(
        stand,
        red,
        [
          [-0.31, 1.4, -0.14],
          [-0.66, 1.28, -0.1],
          [-0.82, 0.82, 0.18],
          [-0.92, 0.58, 0.55],
          [-0.75, 0.3, 0.65],
        ],
        0.024,
      )
      const loops = clothLoops(stand, book)
      for (const [i, loop] of loops.entries()) {
        loop.name = '祝岚的快门线'
        loop.position.set(-0.82 + i * 0.26, 0.29, 0.665)
        loop.rotation.z = i ? -0.4 : 0.3
      }
    },
    6() {
      const clip = clipDetail(stand, book.jobs[6])
      clip.name = '周野的旧票夹'
      clip.position.set(0.65, 0.81, 0.43)
      clip.rotation.set(-0.34, 0.17, -0.21)
      clip.scale.setScalar(0.77)
    },
  }
  return () => {
    for (const i of [4, 5, 6]) {
      if (!book.jobs[i] || added.has(i)) continue
      gifts[i]()
      added.add(i)
    }
  }
}

// This is made only after both keepers have agreed. No image is loaded into
// the workshop when the interns choose to keep their copies to themselves.
export function hangPrint(parent, src) {
  // The projection screen is idle between orders. Clip the print to its
  // wooden surround, below the pennants and clear of the HUD and lamp.
  const frame = group(parent, 2.4, 2.02, -5.965)
  frame.name = '两位实习生的下班照'
  box(frame, cream, 0, 0, 0, 5.56, 3.15, 0.032, 0.015)
  for (const side of [-1, 1])
    box(frame, red, 2.22 * side, 1.46, 0.09, 0.23, 0.43, 0.09, 0.036).rotation.z = side * 0.22
  const texture = new T.TextureLoader().load(src)
  texture.colorSpace = T.SRGBColorSpace
  panel(frame, texture, 0, 0, 0.036, 5.26, 2.96, { toneMapped: false, transparent: false, depthWrite: true })
  const order = group(parent, byKey.pet.x + 0.86, 0.76, byKey.pet.z + 0.65)
  order.name = '饭团接到的第一封信'
  order.rotation.set(-1.06, 0.22, -0.19)
  box(order, cream, 0, 0, 0, 0.88, 0.5, 0.055, 0.026)
  line(
    order,
    teal,
    [
      [-0.4, 0.21, 0.032],
      [0, -0.016, 0.04],
      [0.4, 0.21, 0.032],
    ],
    0.012,
  )
  patch(order, 'heart', red, 0, -0.04, 0.047, 0.103)
  return frame
}
