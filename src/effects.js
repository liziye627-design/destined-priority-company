import { T, group, mesh, ball, felt, random, TAU, PI, sin, cos, batch } from './craft.js'

// Each workshop has a different physical cue that can be read without the HUD.
export function workshopEffects(root) {
  const rng = random(71)
  const paper = group(root),
    body = group(paper)
  // Four folded panels meet along the centre crease.
  for (const side of [-1, 1]) {
    for (const [j, edge] of [
      [0, [0.28, -0.12, 0]],
      [1, [0.48, 0.11, side * 0.405]],
    ]) {
      const geo = new T.BufferGeometry()
      const v = new Float32Array([-0.68, 0.131, 0, 0.418, 0.113, side * 0.061, ...edge])
      geo.setAttribute('position', new T.BufferAttribute(v, 3))
      geo.computeVertexNormals()
      mesh(body, geo, new T.MeshStandardMaterial({ color: j ? 0xfff0bf : 0xc96536, side: T.DoubleSide }))
    }
  }
  const cloud = group(root)
  const wool = felt(0xeae6e2)
  for (let i = 0; i < 6; i++)
    ball(cloud, wool, 0.365 * cos(i * 2), 0.186 * sin(i * 2), 0.176 * cos(i * 8), 0.356, 0.337, 0.363, 13)
  batch(cloud)
  const drops = Array.from({ length: 36 }, (_, i) => {
    const o = ball(root, i % 2 ? 0x98d4ff : 0xd5f9ff, 0, 0, 0, 0.018, 0.109, 0.019, 8)
    return { o, x: rng() * 1.38 - 0.69, z: rng() - 0.5, v: 1.49 + rng() }
  })
  return (t, players, last) => {
    const lift = players.find((p) => p.work?.key === 'rain')
    const launch = players.find((p) => p.work?.key === 'wind')
    const u = last ? t - last.t : 10
    paper.visible = !!launch || (last?.key === 'wind' && u < 1.348)
    if (paper.visible) {
      const d = launch ? 0 : u / 1.348
      const reach = last?.good ? d : sin(d * PI) * 0.49
      paper.position.set(5.72 - reach * 4.454, 1.369 + 1.737 * sin(d * PI) + d * 0.62, 0.97 - reach * 4.739)
      paper.rotation.set(
        0.08 * cos(t * 6),
        -0.79 + (last?.good || launch ? 0 : d * TAU),
        launch?.work.level * 0.6 || 0.27 * sin(d * TAU),
      )
    }
    const dripping = !!lift || (last?.key === 'rain' && u < 1.663)
    cloud.visible = dripping
    if (dripping) {
      const level = lift ? lift.work.level : Math.max(0.12, 1 - u / 1.68)
      const x = last?.good || lift ? -6.136 : last.x
      cloud.position.set(x, 2.776 + 0.089 * sin(t * 3), 0.84)
      cloud.scale.setScalar(0.554 + level * 0.87)
    }
    for (const { o, x, z, v } of drops) {
      o.visible = dripping
      if (!dripping) continue
      const h = (t * v + z) % 1
      o.position.set(cloud.position.x + x + 0.06 * h, 2.683 - 1.24 * h, 0.894 + z)
    }
  }
}
