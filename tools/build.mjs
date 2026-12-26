import { buildGallery } from './quay/build.mjs'
import { startDialogue } from './local-dialogue.mjs'
import { build } from 'esbuild'
import fs from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'node:http'
const exists = fs.existsSync
fs.mkdirSync('dist', { recursive: true })
const read = (f) => fs.readFileSync(f, 'utf8')
const port = Number(process.env.PORT || 4176)
const dialogue = process.argv.includes('--serve') ? startDialogue() : null
const webp = (name) =>
  exists('media/' + name + '.webp')
    ? 'data:image/webp;base64,' + fs.readFileSync('media/' + name + '.webp').toString('base64')
    : ''
const movies = ['mirror', 'flower', 'moon'].map((name) => 'media/' + name + '.mp4')
function streamMovie(req, res, file) {
  const total = fs.statSync(file).size
  const range = req.headers.range
  const parts = range && /^bytes=(\d+)-(\d*)$/.exec(range)
  const start = parts ? Number(parts[1]) : 0,
    end = parts && parts[2] ? Math.min(total - 1, Number(parts[2])) : total - 1
  if (start >= total || end < start) return res.writeHead(416, { 'Content-Range': 'bytes */' + total }).end()
  res.setHeader('Content-Type', 'video/mp4')
  res.setHeader('Content-Length', end - start + 1)
  res.setHeader('Accept-Ranges', 'bytes')
  if (parts) {
    res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + total)
    res.statusCode = 206
  }
  if (req.method === 'HEAD') return res.end()
  const stream = fs.createReadStream(file, { start, end })
  res.on('close', () => stream.destroy())
  stream.on('error', () => res.destroy())
  stream.pipe(res)
}
// Default build uses `src/lanes.js` (the expansive 52m x 34m ultra-detailed 3D Wind Town
// with zero-button walk-through doorways). `?quay` selects the compact original quay;
// `?painted` selects the painted plate build.
const streetPlugin = (variant) => ({
  name: variant + '-street',
  setup(builder) {
    builder.onResolve({ filter: /^\.\/lanes\.js$/ }, () => ({ path: resolve('src/' + variant + '-lanes.js') }))
  },
})
async function pack(offline = true, variant = 'town') {
  const painted = variant === 'painted'
  const compact = variant === 'quay'
  const pluginVariant = variant === 'town' ? '' : variant
  const result = await build({
    entryPoints: ['src/main.js'],
    plugins: pluginVariant ? [streetPlugin(pluginVariant)] : [],
    bundle: true,
    format: 'iife',
    target: ['es2021'],
    minify: true,
    write: false,
    legalComments: 'none',
  })
  const js = result.outputFiles[0].text.replaceAll('</script', '<\\/script')
  const media = movies.map((file) =>
    !exists(file)
      ? ''
      : offline
        ? 'data:video/mp4;base64,' + fs.readFileSync(file).toString('base64')
        : '/' + file,
  )
  const assets = {
    cover: webp('cover'),
    faces: Array.from({ length: 6 }, (_, i) => webp('people/' + i)),
    stickers: Array.from({ length: 6 }, (_, i) => webp('stickers/' + i)),
    intro: {
      desk: webp('intro/desk'),
      attic: webp('intro/attic'),
      umbrella: webp('intro/umbrella'),
      gallery: webp('intro/gallery'),
    },
    cg: {
      pair0: webp('cg/pair0'),
      pair1: webp('cg/pair1'),
      pair2: webp('cg/pair2'),
    },
  }
  if (painted) {
    assets.lanes = Object.fromEntries(
      ['quay', 'noodles', 'florist', 'post', 'tailor'].map((key) => {
        const plate = webp('lanes/' + key)
        if (!plate) throw new Error('找不到场景底图 media/lanes/' + key + '.webp')
        return [key, plate]
      }),
    )
  }
  const html = read('src/index.html')
    .replace('<!--STYLE-->', () => '<style>' + read('src/ui.css') + read('src/river.css') + read('src/lanes.css') + '</style>')
    .replace(
      '<!--GAME-->',
      () =>
        '<script>window.riverArt=' +
        JSON.stringify(assets) +
        ';window.paperFilm=' +
        JSON.stringify(media) +
        ';' +
        js +
        '</script>',
    )
    .replace('</html>', () => '<!--\n' + read('node_modules/three/LICENSE') + '\n--></html>')
  if (offline) {
    const dir = painted ? 'dist/千禧江岸' : compact ? 'dist/江岸建模' : 'dist'
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(dir + '/index.html', html)
    fs.writeFileSync(
      dir + '/江岸直达.html',
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>晚风镇 · 江岸</title>' +
        '<meta http-equiv="refresh" content="0;url=index.html?town"><a href="index.html?town">走到江边</a></html>\n',
    )
    console.log(dir + '/index.html', (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MB')
  }
  return html
}
const only = ['town', 'quay', 'painted'].find((v) => process.argv.includes('--' + v))
if (!only || only === 'town') await pack(true, 'town')
// Both 3D demo archives include the gallery, even on a clean checkout.
if (only !== 'painted') await buildGallery()
if (!only || only === 'quay') await pack(true, 'quay')
if (!only || only === 'painted') await pack(true, 'painted')
if (process.argv.includes('--serve')) {
  console.log(dialogue ? '本机模型可用' : '使用离线对白')
  const srv = createServer(async (req, res) => {
    if (req.url === '/favicon.ico') {
      res.writeHead(204)
      res.end()
      return
    }
    try {
      const file = movies.find((f) => req.url === '/' + f)
      if (file && exists(file)) return streamMovie(req, res, file)
      if (req.url === '/resident') return dialogue ? await dialogue(req, res) : res.writeHead(204).end()
      if (req.url !== '/' && !req.url.startsWith('/?')) return res.writeHead(404).end()
      const query = new URL(req.url, 'http://localhost').searchParams
      const data = await pack(false, query.has('painted') ? 'painted' : query.has('quay') ? 'quay' : 'town')
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end(dialogue ? data.replace('<body>', '<body data-dialogue="local">') : data)
    } catch (e) {
      res.writeHead(500)
      res.end(e.message)
    }
  })
  srv.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
}
