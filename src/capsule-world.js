import {
  T, PI, TAU, sin, cos, group, ball, cyl, box, ring, line, batch, gold, darkgold,
  canvas, map, clamp, random, glow, shadow,
} from './craft.js'
import { blossom } from './cast.js'
import {
  cream, white, navy, teal, red, rose, mustard, ink, deep, leaf, thread, bulb,
  wool, patch, mail, postalMachine, fluff, seam,
} from './felt.js'
import { toyCapsule, keepsake } from './capsule-toys.js'
import { spinSeconds } from './game.js'

function sky() {
  const c = canvas(1920, 1080), rng = random(389)
  const wash = c.createRadialGradient(617, 516, 35, 805, 529, 1260)
  for (const [u, v] of [[0, '#885064'], [0.38, '#492d48'], [0.74, '#261e3b'], [1, '#141529']])
    wash.addColorStop(u, v)
  c.fillStyle = wash
  c.fillRect(0, 0, 1920, 1080)
  for (let i = 0; i < 480; i++) {
    const x = rng() * 1920, y = rng() * 1080
    const r = i < 50 ? 36 * rng() + 4 : 2.1 * rng() + 0.28
    c.globalAlpha = (0.23 + 0.7 * rng()) * (i < 50 ? 0.123 : 0.716) * (x > 1128 ? 0.48 : 1)
    c.fillStyle = i % 4 ? '#ffcb89' : '#fca48b'
    c.shadowColor = '#ffae68'
    c.shadowBlur = i < 50 ? 13 : 6
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.fill()
  }
  c.shadowBlur = 0
  for (let i = 0; i < 22; i++) {
    const x = rng() * 1790 + 35, y = rng() * 1000 + 35
    const size = rng() * 6 + 4
    if (x > 1210 && y > 140 && y < 856) continue
    c.globalAlpha = rng() * 0.48 + 0.42
    c.fillStyle = '#ffdc9a'
    c.beginPath()
    c.moveTo(x, y - 1.44 * size)
    for (let j = 0; j < 4; j++) {
      const a = j * PI / 2
      c.quadraticCurveTo(x, y, x + cos(a) * size, y + sin(a) * 1.44 * size)
    }
    c.fill()
  }
  const tex = map(c)
  tex.generateMipmaps = false
  tex.minFilter = T.LinearFilter
  return tex
}
function cottage(p, x, z, colour, roof, sign) {
  const g = group(p, x, 0, z)
  g.rotation.y = x > 0 ? -0.35 : 0.35
  box(g, colour, 0, 0.44, 0, 1.07, 0.904, 0.958, 0.084)
  box(g, colour, 0, 0.808, 0, 0.716, 0.733, 0.94, 0.063).rotation.z = PI / 4
  for (const s of [-1, 1]) {
    const flap = group(g, s * 0.318, 1.07, 0)
    flap.rotation.z = -0.52 * s
    box(flap, roof, 0, 0, 0, 0.841, 0.171, 1.231, 0.081)
    for (let j = -4; j <= 4; j++) ball(flap, roof, 0, 0.065, j * 0.136, 0.431, 0.068, 0.079, 14)
    box(g, darkgold, 0.352 * s, 0.502, 0.482, 0.21, 0.303, 0.036, 0.013)
    box(g, bulb, 0.352 * s, 0.502, 0.503, 0.167, 0.251, 0.019)
    box(g, cream, 0.352 * s, 0.502, 0.52, 0.031, 0.253, 0.019)
    box(g, cream, 0.352 * s, 0.502, 0.52, 0.167, 0.026, 0.019)
    glow(g, 0.351 * s, 0.498, 0.551, 0.794, 0xffab47, 0.265)
  }
  box(g, roof, -0.289, 1.197, -0.266, 0.233, 0.625, 0.239, 0.035)
  box(g, cream, -0.289, 1.512, -0.266, 0.279, 0.074, 0.294, 0.027)
  box(g, deep, 0, 0.296, 0.492, 0.347, 0.58, 0.074, 0.036)
  ball(g, deep, 0, 0.573, 0.492, 0.175, 0.151, 0.041)
  ball(g, gold, 0.104, 0.304, 0.544, 0.031)
  for (let j = -3; j <= 3; j++)
    ball(g, j % 2 ? cream : roof, 0.15 * j, 0.768, 0.56, 0.085, 0.079, 0.171, 14).rotation.x = 0.25
  if (sign === 0) mail(g, 0, 1.013, 0.522, 0.414)
  else blossom(g, 0, 1.013, 0.535, 0.163, white)
  shadow(g, 0, 0.013, 0, 1.95, 1.89, 0.8)
  g.userData.mail = String(sign)
  return batch(g)
}
function lighthouse(p) {
  const g = group(p, -2.09, 0, -1.47)
  for (let j = 0; j < 6; j++)
    cyl(g, j % 2 ? white : red, 0, j * 0.32 + 0.16, 0, 0.4 - (j + 1) * 0.028, 0.323, 0.4 - j * 0.028)
  cyl(g, navy, 0, 1.957, 0, 0.344, 0.105)
  cyl(g, bulb, 0, 2.198, 0, 0.23, 0.398)
  for (let i = 0; i < 6; i++) cyl(g, darkgold, sin(i * PI / 3) * 0.231, 2.201, cos(i * PI / 3) * 0.231, 0.024, 0.41)
  cyl(g, navy, 0, 2.536, 0, 0.046, 0.324, 0.394)
  ball(g, gold, 0, 2.738, 0, 0.066)
  glow(g, 0, 2.183, 0.27, 1.466, 0xffbf59, 0.67)
  g.userData.mail = '2'
  return batch(g)
}
function tree(p, x, z, h, m) {
  const g = group(p, x, 0, z)
  g.scale.setScalar(h)
  cyl(g, ink, 0, 0.223, 0, 0.057, 0.454, 0.077, 10)
  ball(g, m, 0, 0.622, 0, 0.298, 0.467, 0.319, 18)
  ball(g, m, -0.178, 0.529, -0.068, 0.196, 0.25, 0.193, 16)
  ball(g, m, 0.161, 0.488, 0.02, 0.215, 0.324, 0.212, 16)
  shadow(g, 0, 0.012, 0, 0.866, 0.904, 0.6)
}
function fairyLights(p) {
  const lights = []
  for (const side of [-1, 1]) {
    const g = group(p)
    g.scale.x = side
    cyl(g, darkgold, 3.123, 1.886, -0.884, 0.031, 3.77)
    ball(g, gold, 3.123, 3.826, -0.884, 0.075)
    patch(g, 'star', mustard, 3.123, 3.978, -0.884, 0.151)
    const pts = []
    for (let i = 0; i <= 14; i++) {
      const u = i / 14
      const x = 3.123 - u * 3.11, y = 3.771 + u * 0.352 - 0.47 * sin(PI * u), z = -0.884 - u * 1.016
      pts.push([x, y, z])
      if (i % 2 && i < 11) {
        cyl(g, darkgold, x, y - 0.06, z, 0.008, 0.12, 0.009, 6)
        if (i % 4 === 1) patch(g, 'star', bulb, x, y - 0.189, z, 0.086)
        else ball(g, bulb, x, y - 0.147, z, 0.043, 0.06, 0.043, 12)
        lights.push(glow(g, x, y - 0.166, z, 0.722, 0xffb041, 0.68))
      }
    }
    line(g, darkgold, pts, 0.012)
  }
  return lights
}

function embroidery(tile, id) {
  const g = group(tile, 0, 0.111, 0)
  g.rotation.x = -PI / 2
  if (id === 2) patch(g, 'moon', thread, 0, 0, 0, 0.18)
  else if (id === 1) blossom(g, 0, 0, 0, 0.232, cream)
  else {
    line(g, thread, [[-0.072, -0.172, 0], [-0.032, -0.218, 0], [0, -0.173, 0], [0, 0.253, 0]], 0.021)
    for (const side of [-1, 0, 1])
      ball(g, cream, side * 0.134, 0.083, 0, 0.099, 0.114, 0.044).rotation.z = -side * 0.56
  }
  return batch(g)
}

function island(parent) {
  const fixed = group(parent), gifts = []
  const rnd = random(956)
  const velvet = wool(0x735675)
  // Stitched fabric drum, river ribbon and the little ferry.
  for (const [m, r, y, h] of [
    [ink, 3.701, -0.496, 0.131], [gold, 3.775, -0.436, 0.051], [velvet, 3.791, -0.263, 0.312],
    [thread, 3.798, -0.109, 0.05], [wool(0x54869e), 3.747, -0.066, 0.05],
    [leaf, 3.51, -0.05, 0.098],
  ]) {
    const land = m === leaf
    cyl(fixed, m, 0, y, land ? -0.306 : 0, r, h, r, 112).scale.z *= land ? 0.678 : 0.806
  }
  const trim = group(fixed)
  trim.scale.z = 0.806
  seam(trim, -0.23, 3.795, 129, thread, 0.016)
  ring(trim, darkgold, 0, -0.057, 0, 3.749, 0.036, true)
  const ferry = group(parent)
  box(ferry, red, 0, 0.061, 0, 0.736, 0.158, 0.289, 0.076)
  box(ferry, cream, 0, 0.176, 0, 0.542, 0.194, 0.269, 0.046)
  for (let i = -1; i <= 1; i++) box(ferry, navy, i * 0.142, 0.197, 0.136, 0.081, 0.079, 0.018, 0.009)
  box(ferry, teal, 0, 0.29, 0, 0.628, 0.055, 0.322, 0.024)
  cyl(ferry, red, -0.116, 0.377, 0, 0.058, 0.165)
  batch(ferry)
  ferry.userData.mail = 'boat'
  const steam = Array.from({ length: 5 }, () => ball(ferry, white, 0, 0, 0, 1, 1, 1, 12))
  for (let j = 0; j < 34; j++) {
    const a = rnd() * 2.2 - 1.1, r = 3.024 + rnd() * 0.628
    const wave = ball(fixed, j % 3 ? cream : mustard, sin(a) * r, -0.035, 0.799 * cos(a) * r, 0.061, 0.009, 0.017, 8)
    wave.rotation.y = a * 0.85
  }
  const lights = fairyLights(fixed)
  for (const [x, z, h, col] of [
    [-2.694, -0.796, 1.6, leaf], [-1.559, -1.548, 1.821, teal], [-3.114, 0.108, 0.959, mustard],
    [1.687, -1.372, 1.8, rose], [2.392, -1.136, 2.093, leaf], [2.866, -0.581, 1.514, teal],
    [3.191, 0.079, 0.821, mustard],
  ]) tree(fixed, x, z, h, col)
  for (let i = 0; i < 39; i++) {
    const a = i * TAU / 39
    const x = 3.314 * sin(a), z = 2.121 * cos(a) - 0.263
    if (z > 0.864) continue
    const rad = 0.09 + rnd() * 0.139
    ball(fixed, [deep, teal, leaf, mustard, rose][i % 5], x, rad * 0.52, z, rad, rad, rad, 14)
    if (i % 2) blossom(fixed, x + 0.052, rad * 1.48, z + rad * 0.738, 0.067, white)
  }
  for (let i = 0; i < 36; i++) {
    const a = TAU * i / 36
    ball(fixed, cream, 1.63 * sin(a), 0.014, 1.65 * cos(a), 0.088, 0.026, 0.063, 10).rotation.y = a
  }
  for (const side of [-1, 1]) {
    for (const k of [0, 1]) {
      const l = group(fixed, (2.51 - k * 1.29) * side, 0, 1.039 + k * 0.616)
      cyl(l, darkgold, 0, 0.271, 0, 0.023, 0.552)
      cyl(l, gold, 0, 0.044, 0, 0.071, 0.092, 0.098)
      ball(l, bulb, 0, 0.599, 0, 0.079, 0.109, 0.079, 12)
      cyl(l, darkgold, 0, 0.709, 0, 0.018, 0.102, 0.123, 8)
      lights.push(glow(l, 0, 0.585, 0.075, 0.88, 0xffa42f, 0.31))
    }
  }
  const plots = [[-1.879, 1.234], [1.879, 1.234], [0, 1.856]]
  for (const [i, [x, z]] of plots.entries()) {
    const tile = group(parent, x, 0.049, z)
    tile.userData.mail = String(i)
    const r = i === 2 ? 0.413 : 0.51
    cyl(tile, velvet, 0, 0.026, 0, r, 0.109)
    ring(tile, gold, 0, 0.075, 0, r, 0.024, true)
    const mark = embroidery(tile, i)
    gifts.push({ tile, mark, r })
  }
  batch(fixed)
  const houses = [cottage(parent, -2.238, -0.144, cream, red, 0), cottage(parent, 2.238, -0.144, wool(0xffdfa5), teal, 1), lighthouse(parent)]
  return (t, stamps, turn, whistle) => {
    const u = 0.671 * sin(t * 0.348)
    ferry.position.set(3.199 * sin(u), -0.036 + 0.021 * sin(2.3 * t), 2.632 * cos(u))
    const rock = sin(whistle * 13.5) * Math.max(0, 1 - whistle)
    ferry.rotation.set(0, u * 0.864, 0.041 * cos(t * 2.6) - rock * 0.23)
    steam.forEach((puff, i) => {
      const k = clamp(whistle - i * 0.119, 0, 1)
      puff.visible = k > 0 && k < 1
      puff.scale.setScalar(0.078 * sin(PI * k))
      puff.position.set(-0.116 - k * k * 0.55, 0.437 + k * 0.84, 0.062 * sin(k * 8))
    })
    for (const [i, o] of lights.entries()) o.material.opacity = 0.53 + 0.22 * sin(2.938 * t + i * 0.936)
    for (const [i, g] of gifts.entries()) {
      const done = stamps.includes(i)
      g.mark.visible = !done
      if (done && !g.motion) {
        g.display = group(g.tile)
        g.motion = keepsake(g.display, i, 0, 0, g.r)
        glow(houses[i], 0, 1.398, 0.175, 1.574, 0xffb34e, 0.31)
        patch(houses[i], 'heart', bulb, 0, i === 2 ? 2.976 : 1.57, 0.153, 0.131)
      }
      // Fold the middle keepsake into the moon button before a ball rolls out.
      if (g.display && i === 2) {
        g.display.visible = turn < 0.8
        g.display.scale.setScalar(1 - T.MathUtils.smootherstep(turn, 0.04, 0.8))
      }
      if (g.display?.visible) g.motion(t)
    }
  }
}

function lightScene(scene, env) {
  scene.environment = env
  scene.environmentIntensity = 0.33
  const sun = new T.DirectionalLight(0xffeaca, 2.03)
  sun.position.set(-4.5, 7.55, 5.18)
  sun.castShadow = true
  const sh = sun.shadow
  sh.mapSize.set(1024, 1024)
  Object.assign(sh.camera, { near: 0.1, far: 32, left: -5, right: 5, bottom: -5, top: 6 })
  sh.bias = -0.00034
  sh.normalBias = 0.007
  const rim = new T.DirectionalLight(0xffc799, 2.1)
  rim.position.set(2.5, 3.1, -5.6)
  const fill = new T.DirectionalLight(0xbbdaff, 0.56)
  fill.position.set(4.5, 3, 3.5)
  scene.add(new T.HemisphereLight(0xffe0df, 0xb27869, 0.976), sun, rim, fill)
}

// Keep the miniature town behind the opened toy, slightly out of focus.
// Capture its own depth-tested frame once, then use mip levels for the lens blur.
function focusBackdrop(gl, town, camera) {
  const target = new T.WebGLRenderTarget(1024, 576, {
    minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, colorSpace: T.SRGBColorSpace,
  })
  const backdrop = new T.Scene()
  const lens = new T.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { amount: { value: 0 }, photo: { value: target.texture } },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D photo;
      uniform float amount;
      void main(){
        vec3 col = textureLod(photo, vUv, 4.45 * amount).rgb;
        gl_FragColor = vec4(mix(col, vec3(.021,.013,.046), amount*.67), 1.);
        #include <colorspace_fragment>
      }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), lens)
  quad.frustumCulled = false
  backdrop.add(quad)
  return (focus, updateTown) => {
    if (focus > 0) {
      if (lens.uniforms.amount.value === 0) {
        updateTown()
        const previous = gl.getRenderTarget()
        gl.setRenderTarget(target)
        try { gl.render(town, camera) } finally { gl.setRenderTarget(previous) }
      }
      lens.uniforms.amount.value = focus
      gl.render(backdrop, camera)
    } else {
      updateTown()
      lens.uniforms.amount.value = 0
      gl.render(town, camera)
    }
  }
}

export function capsuleWorld({ scene, gl }) {
  const village = new T.Scene(), front = new T.Scene()
  const cam = new T.PerspectiveCamera(26, 16 / 9, 0.1, 90)
  cam.position.set(0, 7.355, 15.202)
  cam.lookAt(0, 1.826, 0)
  cam.setViewOffset(1600, 900, 269, 0, 1600, 900)
  cam.updateMatrixWorld()
  village.background = sky()
  lightScene(village, scene.environment)
  lightScene(front, scene.environment)
  const root = group(village, 0, 0.119, 0)
  root.scale.setScalar(0.958)
  const machine = postalMachine()
  root.add(machine.root)
  machine.root.userData.mail = 'turn'
  machine.dial.userData.mail = 'dial'
  machine.cat.userData.mail = 'pet'
  fluff(machine.body, 650, 0.02)
  fluff(machine.cat, 1730, 0.018)
  const love = patch(root, 'heart', rose, 0, 0, 0, 1)
  const festival = Array.from({ length: 21 }, () => patch(root, 'star', bulb, 0, 0, 0, 1))
  const town = island(root), toy = toyCapsule(front)
  const backdrop = focusBackdrop(gl, village, cam)
  const sparkles = []
  for (let i = 0; i < 18; i++) {
    const star = group(front)
    patch(star, 'star', bulb, 0, 0, 0, 0.064)
    glow(star, 0, 0, 0, 0.422, 0xffb34e, 0.54)
    sparkles.push(star)
  }
  const ray = new T.Raycaster()
  return {
    hit(u, v) {
      ray.setFromCamera({ x: 2 * u - 1, y: 1 - 2 * v }, cam)
      for (const hit of ray.intersectObject(root, true)) {
        if (!hit.object.isMesh || hit.object.material.transparent) continue
        for (let o = hit.object; o; o = o.parent) {
          if (!o.visible) break
          if (o.userData.mail) return o.userData.mail
        }
      }
      return null
    },
    draw(t, c, stamps, play) {
      const a = c.stage === 'ready' ? 0 : c.stage === 'open' ? spinSeconds : c.elapsed
      const turn = T.MathUtils.smootherstep(a, 0, 0.854)
      const focus = T.MathUtils.smootherstep(a, 1.04, 1.863)
      backdrop(focus, () => {
        const yaw = Math.atan2(sin(play.yaw), cos(play.yaw))
        root.rotation.y = (1 - turn) * (yaw - 0.093 + 0.063 * sin(t))
        machine.update(t, play.grip + (1 - play.grip) * turn, sin(PI * turn))
        const pet = clamp(t - play.pet, 0, 1)
        machine.cat.position.y += 0.24 * sin(PI * Math.min(1, pet * 2.1))
        machine.cat.rotation.z += 0.21 * sin(pet * TAU)
        love.visible = pet < 1
        love.position.set(0.493 + 0.19 * pet, 4.545 + pet * 0.82, 0.437)
        love.scale.setScalar(0.177 * sin(PI * pet))
        town(t, stamps, turn, t - play.boat)
        const celebrate = stamps.length >= 3 && !stamps.includes(3)
        festival.forEach((star, i) => {
          const k = (t - i * 0.071) / 1.7
          star.visible = celebrate && k > 0 && k < 1
          if (!star.visible) return
          const side = i % 2 ? -1 : 1
          star.position.set(side * (1.61 + 2.22 * k), 1.42 + 3.23 * sin(PI * k) + 0.33 * sin(i), 0.72)
          star.rotation.z = i + 3 * k
          star.scale.setScalar((0.048 + (i % 3) * 0.025) * sin(PI * k))
        })
      })
      if (a < 0.63) return
      toy(c.id, t, a, c.stage === 'open' ? play.yaw : 0)
      const open = clamp((a - 1.61) / 0.71, 0, 1)
      for (const [i, star] of sparkles.entries()) {
        star.visible = open > 0.043
        const theta = i * 2.4 + t * 0.041
        const r = (1.35 + 1.16 * open + 0.13 * (i % 5)) * (1 - 0.1 * cos(theta + t))
        star.position.set(r * cos(theta), 2.44 + r * 0.821 * sin(theta), 1.215 + 0.333 * sin(i))
        star.scale.setScalar(open * (1.44 - 0.9 * open + 0.415 * sin(i * 1.945 + t * 1.75)))
        star.rotation.z = theta + 0.245 * t
      }
      const previous = gl.autoClear
      gl.autoClear = false
      try {
        gl.clearDepth()
        gl.render(front, cam)
      } finally {
        gl.autoClear = previous
      }
    },
  }
}
