// Render original WebGL frames with a deterministic moving camera. The model,
// not a panorama or a still frame, supplies the depth at every camera position.
import { openBrowser } from './browser.mjs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const fps = 24
// Frame count, place, gallery preset, legend, two lenses, action and display mode.
const list = [
  [
    78,
    'quay',
    0,
    '晚风镇',
    [27.615, 4.132, 12.283, 0.48, 0.18, 33, -0.102],
    [25.159, 3.554, 13.884, -0.148, -0.214, 35, 0.127],
  ],
  [
    72,
    'quay',
    1,
    '沿江路十五号',
    [21.533, 4.479, 5.466, -4.114, -6.46, 39, 0.549],
    [17.382, 4.242, 4.944, -3.486, -6.583, 39, 0.208],
  ],
  [
    48,
    'quay',
    3,
    '',
    [9.743, 2.814, 8.93, -2.43, -6.74, 41, 0.241],
    [8.821, 2.065, 6.618, -2.34, -6.06, 41, 0.011],
  ],
  [
    68,
    'noodles',
    0,
    '晚风面馆',
    [13.133, 1.801, 19.033, -0.328, -0.126, 34, 0.062],
    [10.03, 1.926, 14.127, -1.049, -0.673, 37, -0.09],
    { servedAt: 0.76 },
  ],
  [
    67,
    'florist',
    0,
    '花信铺',
    [12.992, 1.972, 18.483, -0.436, -0.089, 34, -0.096],
    [9.306, 1.986, 14.987, -1.409, -0.896, 35, 0.19],
    { petalsAt: 0.38, detailAt: 0.48 },
  ],
  [
    67,
    'post',
    0,
    '拾光照相馆',
    [13.188, 1.711, 19.812, -0.457, -0.087, 34, 0.159],
    [10.563, 1.836, 13.736, -1.847, 1.244, 38, -0.224],
    { printAt: 0.74 },
  ],
  [
    60,
    'tailor',
    0,
    '祝岚裁缝铺',
    [13.372, 1.989, 19.664, -0.529, 0.103, 35, -0.16],
    [10.348, 1.879, 15.211, -1.385, 0.182, 36, 0.136],
    { sewnAt: 0.525, fabric: 1 },
  ],
  [
    44,
    'tailor',
    1,
    '',
    [5.926, 1.617, 11.927, -2.631, 0.77, 38, 0.315],
    [5.388, 1.505, 15.771, -2.643, 0.818, 39, 0.536],
    { sewnAt: 0.19, fabric: 2 },
  ],
  [
    51,
    'quay',
    6,
    '西楼  ·  白模',
    [24.251, 4.946, 17, -1.992, 0, 36, -0.576],
    [23.9, 4.884, 15, -1.989, 0, 36, 0.061],
    {},
    'clay',
  ],
  [
    48,
    'quay',
    6,
    '西楼  ·  夜色',
    [23.9, 4.884, 15, -1.989, 0, 36, 0.061],
    [24.16, 4.776, 12, -1.989, 0, 36, 0.665],
  ],
  [
    54,
    'quay',
    5,
    '临江渡口',
    [9.006, 2.666, 10.949, -6.278, -0.369, 37, -0.061],
    [10.287, 2.998, 10.417, -6.247, 0.313, 37, 0.131],
    { pierBellAt: 0.195 },
  ],
  [
    76,
    'quay',
    0,
    '晚风镇',
    [24.846, 3.377, 13.652, -0.214, 0.32, 34, 0.145],
    [27.576, 3.886, 13.721, 0.093, 0, 34, -0.044],
  ],
]
const story = process.argv.includes('--board')
const width = story ? 480 : 1920,
  height = (width * 9) / 16
const dest = 'dist/晚风镇·江岸漫游.mp4'
const browser = await openBrowser()
let ff, finished
try {
  const p = await browser.newPage({ viewport: { width, height } })
  await p.context().setOffline(true)
  p.on('pageerror', (e) => console.error(e.stack))
  await p.goto(pathToFileURL(resolve('dist/江岸模型馆.html')).href + '?manual')
  await p.waitForFunction(() => !!window.modelCheck)
  await p.evaluate(
    ({ story, width, height, n }) => {
      const a = document.createElement('canvas')
      const source = document.getElementById('model')
      a.width = width
      a.height = height
      const c = a.getContext('2d', { alpha: false })
      const plate = document.createElement('canvas')
      plate.width = story ? 3 * 352 : 2
      plate.height = story ? 198 * n : 2
      const ctx = plate.getContext('2d')
      window.shot = (id, j, phase, title, time, lens, params) => {
        window.modelCheck.capture(lens, time, params)
        c.drawImage(source, 0, 0, width, height)
        if (title) {
          const fade = Math.max(0, Math.min(1, phase * 6, (1 - phase) * 6))
          c.save()
          c.scale(width / 1920, width / 1920)
          c.globalAlpha = fade
          const shade = c.createRadialGradient(40, 1092, 10, 40, 1092, 716)
          shade.addColorStop(0, 'rgba(4,19,28,.82)')
          shade.addColorStop(1, 'rgba(4,19,28,0)')
          c.fillStyle = shade
          c.fillRect(0, 0, 792, 1080)
          c.fillStyle = '#ffce86'
          c.fillRect(85, 872, 54, 3)
          c.font = '600 22px "PingFang SC",sans-serif'
          c.fillText(
            id === 0 ? '2000   /   07' : id === n - 1 ? '夏 夜   /   2000' : '临 江 路   /   2000',
            85,
            916,
          )
          c.fillStyle = '#fff3d8'
          c.font = '800 56px "Songti SC",serif'
          c.fillText(title, 84, 995)
          c.restore()
        }
        if (story) {
          ctx.drawImage(a, j * 352, id * 198, 352, 198)
          return
        }
        return a.toDataURL('image/jpeg', 0.975).split(',')[1]
      }
      window.board = () => plate.toDataURL('image/jpeg', 0.94).split(',')[1]
    },
    { story, width, height, n: list.length },
  )
  if (!story) {
    mkdirSync('dist', { recursive: true })
    ff = spawn(
      process.env.FFMPEG_PATH || 'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        '-an',
        '-vf',
        'scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
        '-c:v',
        'libx264',
        '-preset',
        'medium',
        '-crf',
        '16',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-movflags',
        '+faststart',
        dest,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
    finished = once(ff, 'close')
    await once(ff, 'spawn')
  }
  let count = 0
  for (const [
    i,
    [length, place, preset, title, lens0, lens1, action = {}, mode = 'colour'],
  ] of list.entries()) {
    await p.evaluate(
      ([key, shot, style]) => {
        window.modelCheck.choose(key, shot)
        document.querySelector('[data-mode="' + style + '"]').click()
      },
      [place, preset, mode],
    )
    const n = story ? 3 : length
    for (let j = 0; j < n; j++) {
      const phase = j / (n - 1)
      const t = (phase * (length - 1)) / fps
      const smooth = phase * 0.69 + 0.31 * phase * phase * (3 - 2 * phase)
      const lens = lens0.map((x, k) => x + (lens1[k] - x) * smooth)
      const params = { servedAt: 1, sewnAt: 1, printAt: 1, detailAt: -30, petalsAt: -30, pierBellAt: -30 }
      const start = i === 10 ? 1.412 : 3.113
      for (const [key, value] of Object.entries(action))
        params[key] = key.endsWith('At') ? (t < value ? -30 : start + value) : value
      const result = await p.evaluate(
        (args) => window.shot(...args),
        [i, j, phase, title, start + t, lens, params],
      )
      if (!story && !ff.stdin.write(Buffer.from(result, 'base64'))) await once(ff.stdin, 'drain')
      count++
    }
    console.log(place, title, count)
  }
  if (story) {
    mkdirSync('qa-captures/model', { recursive: true })
    writeFileSync(
      'qa-captures/model/storyboard.jpg',
      Buffer.from(await p.evaluate(() => window.board()), 'base64'),
    )
  } else {
    ff.stdin.end()
    const [code] = await finished
    if (code !== 0) throw Error('ffmpeg exited ' + code)
    console.log(dest, count / fps, 'seconds')
  }
} finally {
  if (ff && !ff.stdin.writableEnded) ff.stdin.end()
  await browser.close()
}
