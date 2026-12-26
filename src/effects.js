import { T, group, mesh, ball, ring, clay, random, TAU, PI, sin, cos, batch } from './craft.js'
import { byKey } from './story.js'

// Tactile sunlit physical workshop cues that read immediately without glancing at HUD text.
export function workshopEffects(root) {
  const rng = random(71)
  const paper = group(root),
    body = group(paper)
  // Crisp cream & pastel-coral origami paper plane.
  for (const side of [-1, 1]) {
    for (const [j, edge] of [
      [0, [0.28, -0.12, 0]],
      [1, [0.48, 0.11, side * 0.405]],
    ]) {
      const geo = new T.BufferGeometry()
      const v = new Float32Array([-0.68, 0.131, 0, 0.418, 0.113, side * 0.061, ...edge])
      geo.setAttribute('position', new T.BufferAttribute(v, 3))
      geo.computeVertexNormals()
      mesh(
        body,
        geo,
        new T.MeshStandardMaterial({
          color: j ? 0xfffaf0 : 0xef8572,
          roughness: 0.72,
          side: T.DoubleSide,
        }),
      )
    }
  }
  // Fluffy matte-clay sunlit puff cloud!
  const cloud = group(root)
  const puff = clay(0xffffff, { roughness: 0.74, emissive: 0xffeeda, emissiveIntensity: 0.14 })
  for (let i = 0; i < 6; i++)
    ball(cloud, puff, 0.365 * cos(i * 2), 0.186 * sin(i * 2), 0.176 * cos(i * 8), 0.36, 0.34, 0.365, 16)
  batch(cloud)
  // Sparkling sunlit sky-blue sunshower drops!
  const drops = Array.from({ length: 36 }, (_, i) => {
    const o = ball(root, i % 2 ? clay(0x7acbff) : clay(0xdcf6ff), 0, 0, 0, 0.02, 0.11, 0.02, 8)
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
      const sx = byKey.wind.x - 0.55,
        sz = byKey.wind.z + 0.15
      paper.position.set(
        sx + reach * (2.2 - sx),
        1.42 + 1.85 * sin(d * PI) + d * 0.68,
        sz + reach * (-5.8 - sz),
      )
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
      const x = last?.good || lift ? byKey.rain.x + 0.25 : last.x
      cloud.position.set(x, 2.86 + 0.089 * sin(t * 3), byKey.rain.z)
      cloud.scale.setScalar(0.554 + level * 0.87)
    }
    for (const { o, x, z, v } of drops) {
      o.visible = dripping
      if (!dripping) continue
      const h = (t * v + z) % 1
      o.position.set(cloud.position.x + x + 0.06 * h, 2.74 - 1.28 * h, byKey.rain.z + 0.05 + z)
    }
  }
}

// World-agnostic tactile 3D feedback: Overcooked dash dust puffs & partner high-five / duo-seal star ring!
export function motionEffects(scene) {
  const root = group(scene)
  const puffs = Array.from({ length: 14 }, (_, i) => {
    const o = ball(
      root,
      new T.MeshStandardMaterial({
        color: i % 3 === 0 ? 0xffeeb0 : 0xfffaf0,
        roughness: 0.82,
        transparent: true,
        opacity: 0.85,
      }),
      0,
      -5,
      0,
      0.14,
      0.12,
      0.14,
      10,
    )
    o.visible = false
    return { o, t: -10, x: 0, z: 0, vx: 0, vz: 0 }
  })
  let puffIdx = 0,
    lastStep = [0, 0]

  const waveMat = new T.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0, depthWrite: false })
  const wave = ring(root, waveMat, 0, 1.15, 0, 0.36, 0.036, true)
  wave.visible = false
  const stars = Array.from({ length: 8 }, (_, i) => {
    const o = ball(root, clay([0xffdf6b, 0xff9f8c, 0x92dbb2, 0x8cd2f2][i % 4]), 0, -5, 0, 0.068, 0.068, 0.068, 8)
    o.visible = false
    return o
  })
  let celeb = { t: -10, x: 0, z: 0, scale: 1 }

  function spawnPuff(x, z, vx = 0, vz = 0, now = 0) {
    const p = puffs[puffIdx++ % puffs.length]
    p.t = now
    p.x = x
    p.z = z
    p.vx = vx
    p.vz = vz
    p.o.visible = true
  }

  return {
    root,
    burst(x, z, now, kind = 'highfive') {
      if (kind === 'dash') {
        for (let k = 0; k < 3; k++) {
          const a = (k * TAU) / 3 + now * 4
          spawnPuff(x + cos(a) * 0.14, z + sin(a) * 0.14, cos(a) * 0.55, sin(a) * 0.55, now)
        }
        return
      }
      celeb = { t: now, x, z, scale: kind === 'duoSeal' ? 1.35 : 1 }
    },
    update(t, players, visible = true) {
      root.visible = visible
      if (!visible) return
      for (const p of players) {
        if ((p.dash > 0 || (p.boost > 0 && p.walk > 0.35)) && t - lastStep[p.i] > (p.dash > 0 ? 0.06 : 0.18)) {
          lastStep[p.i] = t
          spawnPuff(
            p.x - sin(p.angle) * 0.24,
            p.z - cos(p.angle) * 0.24,
            -sin(p.angle) * 0.45 + (p.i ? 0.15 : -0.15),
            -cos(p.angle) * 0.45,
            t,
          )
        }
      }
      for (const p of puffs) {
        const u = (t - p.t) / 0.52
        p.o.visible = u >= 0 && u < 1
        if (!p.o.visible) continue
        p.o.position.set(p.x + p.vx * u, 0.14 + u * 0.44, p.z + p.vz * u)
        const s = 0.55 + Math.sin(u * PI) * 0.72
        p.o.scale.setScalar(s)
        p.o.material.opacity = 0.82 * (1 - u)
      }
      const cu = (t - celeb.t) / 0.95
      const active = cu >= 0 && cu < 1
      wave.visible = active
      if (active) {
        wave.position.set(celeb.x, 1.12 + cu * 0.35, celeb.z)
        wave.scale.setScalar((0.7 + cu * 2.4) * celeb.scale)
        waveMat.opacity = 0.85 * (1 - cu)
      }
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]
        s.visible = active
        if (!active) continue
        const ang = (i * TAU) / stars.length + cu * 2.4
        const r = (0.35 + cu * 1.15) * celeb.scale
        s.position.set(celeb.x + cos(ang) * r, 1.18 + Math.sin(cu * PI) * 0.95, celeb.z + sin(ang) * r)
        s.scale.setScalar(Math.max(0.01, (1 - cu) * 1.25))
      }
    },
  }
}
