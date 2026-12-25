import { startDialogue } from './local-dialogue.mjs'
import { build } from 'esbuild'
import fs from 'node:fs'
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
async function pack(offline = true) {
  const result = await build({
    entryPoints: ['src/main.js'],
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
  const assets = { cover: webp('cover'), faces: Array.from({ length: 6 }, (_, i) => webp('people/' + i)) }
  const html = read('src/index.html')
    .replace('<!--STYLE-->', () => '<style>' + read('src/ui.css') + read('src/river.css') + '</style>')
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
  if (offline) fs.writeFileSync('dist/index.html', html)
  if (offline) console.log('dist/index.html', (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MB')
  return html
}
await pack()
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
      const data = await pack(false)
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
