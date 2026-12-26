import { T, PI } from './craft.js'

// Lightweight procedural sunlit diorama environment map so clay, glaze, wood and brass
// pick up soft sky-and-sun bounce without shipping external HDRI assets.
function sunlitEnv(gl) {
  const pmrem = new T.PMREMGenerator(gl)
  const env = new T.Scene()
  const sky = new T.Mesh(
    new T.SphereGeometry(20, 24, 16),
    new T.MeshBasicMaterial({ color: 0xd8edfc, side: T.BackSide }),
  )
  env.add(sky)
  const floor = new T.Mesh(
    new T.PlaneGeometry(40, 40),
    new T.MeshBasicMaterial({ color: 0xdcae7c, side: T.DoubleSide }),
  )
  floor.rotation.x = -PI / 2
  floor.position.y = -4
  env.add(floor)
  const cards = [
    [0xffe9b8, [-9, 10, 8], [10, 10]],
    [0xffd9a2, [8, 5, 9], [9, 7]],
    [0xc8e8fb, [7, 9, -8], [11, 8]],
    [0xbcdbc6, [-8, 3, -7], [9, 6]],
  ]
  for (const [col, pos, [w, h]] of cards) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: col, side: T.DoubleSide }))
    m.position.set(...pos)
    m.lookAt(0, 0, 0)
    env.add(m)
  }
  const rt = pmrem.fromScene(env, 0.032)
  pmrem.dispose()
  return rt.texture
}

export function surface(element, alpha = false, redraw) {
  const gl = new T.WebGLRenderer({
    canvas: element,
    alpha,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  })
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  gl.outputColorSpace = T.SRGBColorSpace
  gl.toneMapping = T.ACESFilmicToneMapping
  gl.toneMappingExposure = 0.94
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene()
  scene.environment = sunlitEnv(gl)
  scene.environmentIntensity = 0.34
  const perspective = new T.PerspectiveCamera(34, 16 / 9, 0.2, 240)
  const ortho = new T.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 80)
  let cam = perspective
  // Align the whole 3D floor with the painted horizon. Projection, raycasts and
  // rendering must all use this same camera, including while a modal is open.
  function plateView({ width, pitch, origin }) {
    cam = ortho
    const a = (pitch * PI) / 180
    const h = (width * 9) / 16
    const z = ((0.5 - origin) * h) / Math.sin(a)
    cam.position.set(0, 26 * Math.sin(a), z + 26 * Math.cos(a))
    cam.lookAt(0, 0, z)
    cam.left = -width / 2
    cam.right = width / 2
    cam.top = h / 2
    cam.bottom = -h / 2
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  function view(w, y, angle, z = 0, x = 0, fov = 34, yaw = 0, aspect = 16 / 9) {
    cam = perspective
    const a = (angle * PI) / 180
    cam.fov = fov
    cam.aspect = aspect
    const vFov = (fov * PI) / 180
    const hFov = 2 * Math.atan(Math.tan(vFov * 0.5) * aspect)
    const dist = (w * 0.5) / Math.tan(hFov * 0.5)
    cam.position.set(
      x + dist * Math.cos(a) * Math.sin(yaw),
      y + dist * Math.sin(a),
      z + dist * Math.cos(a) * Math.cos(yaw),
    )
    cam.lookAt(x, y, z)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  function resize() {
    const width = Math.max(200, Math.min(2304 / gl.getPixelRatio(), element.clientWidth))
    gl.setSize(width, (width * 9) / 16, false)
  }
  const amb = new T.HemisphereLight(0xeef6ff, 0xc99666, 0.96)
  const key = new T.DirectionalLight(0xffe9c2, 1.58)
  key.position.set(-10.5, 15.8, 9.8)
  key.castShadow = true
  const sh = key.shadow
  sh.mapSize.set(2048, 2048)
  Object.assign(sh.camera, { near: 0.5, far: 74, left: -24, right: 24, bottom: -22, top: 24 })
  sh.bias = -0.00038
  sh.normalBias = 0.02
  sh.radius = 2.4
  const rim = new T.DirectionalLight(0xcbe8ff, 0.46)
  rim.position.set(6.5, 7, -6.5)
  const fill = new T.DirectionalLight(0xffdfb8, 0.16)
  fill.position.set(4.5, 3.6, 8)
  scene.add(amb, key, key.target, rim, fill)
  resize()
  // Resizing the WebGL drawing buffer clears it even when a modal has paused the game loop.
  addEventListener('resize', () => {
    resize()
    if (redraw) redraw()
    else gl.render(scene, cam)
  })
  return {
    gl, scene, key, rim, amb, fill, view, plateView,
    get cam() { return cam },
    render: () => gl.render(scene, cam),
  }
}
