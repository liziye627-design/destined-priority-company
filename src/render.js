import { T, PI } from './craft.js'
export function surface(element, alpha = false) {
  const gl = new T.WebGLRenderer({
    canvas: element,
    alpha,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  })
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene()
  const cam = new T.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 80)
  function view(w, y, angle, z = 0, x = 0) {
    const a = (angle * PI) / 180
    cam.position.set(x, y + 26 * Math.sin(a), z + 26 * Math.cos(a))
    cam.lookAt(x, y, z)
    cam.left = -w / 2
    cam.right = w / 2
    cam.top = (w * 9) / 32
    cam.bottom = -cam.top
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  function resize() {
    const width = Math.max(200, Math.min(2304 / gl.getPixelRatio(), element.clientWidth))
    gl.setSize(width, (width * 9) / 16, false)
  }
  const amb = new T.HemisphereLight(0xffe0cf, 0xb77e7f, 1.54)
  const key = new T.DirectionalLight(0xffe4c2, 1.69)
  key.position.set(-5, 9, 6)
  key.castShadow = true
  const sh = key.shadow
  sh.mapSize.set(2048, 2048)
  Object.assign(sh.camera, { near: 0.1, far: 32, left: -10, right: 10, bottom: -9, top: 10 })
  sh.bias = -0.00042
  sh.normalBias = 0.012
  const rim = new T.DirectionalLight(0x99c5ff, 1.34)
  rim.position.set(4, 6, -6)
  scene.add(amb, key, rim)
  resize()
  // Resizing the WebGL drawing buffer clears it even when a modal has paused the game loop.
  addEventListener('resize', () => {
    resize()
    gl.render(scene, cam)
  })
  return { gl, scene, cam, view, key, rim, amb, render: () => gl.render(scene, cam) }
}
