// Isolated, higher resolution product shots of the same meshes as shifts 07-08.
// No gameplay state or files are modified. Shoot the actual choices from this run.
import { build } from 'esbuild'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { openBrowser } from './quay/browser.mjs'
const dir = resolve('river-film/public/props')
mkdirSync(dir, { recursive: true })
const { checkpoints } = JSON.parse(readFileSync(resolve(dir, '../play/record.json'), 'utf8'))
if (checkpoints.reload.shifts.total !== 8) throw new Error('Record the eight shifts first')
const bundle = await build({
  stdin: {
    contents:
      "export {T} from './src/craft.js';export {photoKit,clipDetail,clothLoops} from './src/shifts/models.js';",
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'iife',
  globalName: 'Props',
  platform: 'browser',
  write: false,
})
const browser = await openBrowser()
try {
  const tab = await browser.newPage({ offline: true })
  await tab.addScriptTag({ content: bundle.outputFiles[0].text })
  await tab.evaluate(() => {
    const { T, photoKit, clipDetail, clothLoops } = window.Props
    const renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    })
    renderer.setSize(880, 760)
    renderer.setClearColor(0x000000, 0)
    const scene = new T.Scene()
    const book = { jobs: { 4: { left: 1, right: 1, gap: false }, 5: 'odd', 6: 'map' } }
    const day = new T.Group()
    photoKit(day, book)
    const tripod = day.children[0]
    tripod.position.set(0, -1.003, 0)
    const loops = new T.Group()
    const [l, r] = clothLoops(loops, book)
    l.position.set(-0.18, -0.067, 0.06)
    l.rotation.set(-0.06, 0.1, -0.22)
    r.position.set(0.14, 0.05, -0.08)
    r.rotation.set(0.07, -0.15, 0.18)
    const clip = clipDetail(null, 'map')
    clip.position.y = -0.058
    const subjects = [tripod, loops, clip]
    const stage = new T.Group()
    stage.add(...subjects)
    const sun = new T.DirectionalLight(0xffe5bc, 2.06)
    sun.position.set(-6, 10.8, 6.45)
    const rim = new T.DirectionalLight(0xffd697, 1.56)
    rim.position.set(3.7, 5.68, -6.56)
    const fill = new T.DirectionalLight(0xdaf0ff, 0.68)
    fill.position.set(6.45, 4.7, 6.4)
    const bounce = new T.HemisphereLight(0xffeace, 0xae7667, 1.19)
    scene.add(stage, sun, rim, fill, bounce)
    const camera = new T.PerspectiveCamera(32, 880 / 760, 0.03, 40)
    window.frame = (idx, t) => {
      subjects.forEach((x, j) => (x.visible = j === idx))
      const s = t * t * (3 - 2 * t)
      const a = [Math.PI + 0.78 - s * 0.99, -0.59 + s * 0.97, -0.82 + s * 1.22][idx]
      const d = [4.65, 1.46, 2.21][idx]
      stage.rotation.set([0, 0.11, 0.08][idx], 0, [0, -0.13, 0.25][idx])
      camera.position.set(d * Math.sin(a), d * [0.226, 0.06, 0.149][idx], d * Math.cos(a))
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL('image/webp', 0.974).split(',')[1]
    }
  })
  for (const [idx, key, n] of [
    [0, 'tripod', 84],
    [1, 'loops', 66],
    [2, 'clip', 72],
  ]) {
    for (let i = 0; i < n; i++) {
      const raw = await tab.evaluate(([i, t]) => window.frame(i, t), [idx, i / (n - 1)])
      writeFileSync(resolve(dir, key + '-' + i + '.webp'), Buffer.from(raw, 'base64'))
    }
    console.log(key, n)
  }
} finally {
  await browser.close()
}
