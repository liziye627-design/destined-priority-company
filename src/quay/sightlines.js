import { Box3, Line3, Ray, Vector3 } from 'three'

// The street is static. Cache the solid silhouettes once, excluding lamp halos
// and the overhanging awnings above walkable doorsteps. Bounds use local metres.
function solid(node) {
  const { name } = node
  if (name.endsWith('_house')) return [-2.43, 0, -4.08, 2.43, 8.85, 0.08]
  if (name.startsWith('Townhouse_')) return [-2.86, 0, -4.35, 2.86, 8.85, 0.1]
  switch (name) {
    case 'Wish_loft_cottage':
      return [-2.6, 0, -1.8, 2.6, 4.25, 1.8]
    case 'Wish_loft_arbor':
      return [-2.65, 0, -1.7, 2.65, 3.05, 1.7]
    case 'Route_7':
      return [-4, 0, -1.22, 4, 2.86, 1.22]
  }
}

// Only remove an obstruction *between* the eye and either doll. The backdrop,
// street, interaction targets and full scenery view keep their original layout.
export function streetSightlines(root) {
  const obstacles = []
  const segment = new Line3()
  const ray = new Ray()
  const hit = new Vector3()
  const origin = new Vector3()
  root.updateWorldMatrix(true, true)
  root.traverse((node) => {
    if (!node.isGroup) return
    if (node.name === 'Platanus') {
      // Test the rounded canopy in unit-sphere space. An axis-aligned box
      // also removes trees when the line passes through an empty corner.
      const canopy = new Box3().setFromObject(node)
      if (canopy.isEmpty()) return
      // The first fork is 3.82 metres above the base. Exclude the bare trunk
      // and the thin tips of the outer leaves from the canopy's silhouette.
      canopy.min.y = new Vector3(0, 3.82, 0).applyMatrix4(node.matrixWorld).y
      const center = canopy.getCenter(new Vector3())
      const radii = canopy.getSize(new Vector3()).multiplyScalar(0.46).addScalar(0.28)
      obstacles.push({
        node,
        blocks(eye, target) {
          segment.start.subVectors(eye, center).divide(radii)
          segment.end.subVectors(target, center).divide(radii)
          return segment.closestPointToPoint(origin, true, hit).lengthSq() <= 1
        },
      })
      return
    }
    const bounds = solid(node)
    if (!bounds) return
    const min = new Vector3().fromArray(bounds)
    const max = new Vector3().fromArray(bounds, 3)
    const box = new Box3(min, max).applyMatrix4(node.matrixWorld).expandByScalar(0.36)
    obstacles.push({
      node,
      blocks(eye, target) {
        ray.origin.copy(eye)
        ray.direction.subVectors(target, eye).normalize()
        return (
          box.containsPoint(eye) ||
          (ray.intersectBox(box, hit) && eye.distanceToSquared(hit) < eye.distanceToSquared(target))
        )
      },
    })
  })
  const target = new Vector3()
  return (eye, players) => {
    for (const { node, blocks } of obstacles) {
      node.visible = true
      for (const player of players) {
        for (const y of [0.48, 1.63]) {
          target.set(player.x, y, player.z)
          if (blocks(eye, target)) {
            node.visible = false
            break
          }
        }
        if (!node.visible) break
      }
    }
  }
}
