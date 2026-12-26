import { buildTheatre } from './reels/build.mjs'
import { reelAssets, voiceResponse } from './reels/media.mjs'
import { buildGallery } from './quay/build.mjs'
import { startDialogue } from './local-dialogue.mjs'
import { build } from 'esbuild'
import fs from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'node:http'
const rainDemo = process.argv.includes('--rain')
const exists = fs.existsSync
fs.mkdirSync('dist', { recursive: true })
const read = (f) => fs.readFileSync(f, 'utf8')
const port = Number(process.env.PORT || 4176)
const dialogue = process.argv.includes('--serve') ? startDialogue() : null
const webp = (name) =>
  exists('media/' + name + '.webp')
    ? 'data:image/webp;base64,' + fs.readFileSync('media/' + name + '.webp').toString('base64')
    : ''
const stories = ['mirror', 'flower', 'moon']
const movies = stories.map((name) => 'media/reels/wishes/' + name + '.mp4')
const teaserFile = 'media/teaser.mp4'
function wishArtwork() {
  const base = 'reels/wishes/'
  return {
    still: webp(base + 'together'),
    kitten: webp(base + 'riceball-doze'),
    river: webp(base + 'night'),
    films: stories.map((name) => {
      const sound = 'media/' + base + name + '.m4a'
      return {
        cover: webp(base + name + '-cover'),
        strip: webp(base + name + '-frames'),
        audio: exists(sound) ? 'data:audio/mp4;base64,' + fs.readFileSync(sound, 'base64') : '',
      }
    }),
  }
}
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
    rainDemo || !exists(file)
      ? ''
      : offline
        ? 'data:video/mp4;base64,' + fs.readFileSync(file).toString('base64')
        : '/' + file,
  )
  const assets = {
    cover: webp('cover'),
    teaser:
      !rainDemo && exists(teaserFile)
        ? offline
          ? 'data:video/mp4;base64,' + fs.readFileSync(teaserFile).toString('base64')
          : '/' + teaserFile
        : '',
    wishArt: wishArtwork(),
    shots: Object.fromEntries(['town', 'post', 'pier', 'noodles', 'florist'].map((name) => {
      const file = 'media/interludes/' + name + '.mp4'
      return [name, !rainDemo && exists(file) ? 'data:video/mp4;base64,' + fs.readFileSync(file).toString('base64') : '']
    })),
    faces: Array.from({ length: 6 }, (_, i) => webp('people/' + i)),
    stickers: Array.from({ length: 6 }, (_, i) => webp('portraits/' + i) || webp('stickers/' + i)),
    intro: {
      desk: webp('intro/desk'),
      attic: webp('intro/attic'),
      umbrella: webp('intro/umbrella'),
      gallery: webp('intro/gallery'),
      // Front portraits exported from the same felt models used on the floor.
      staff: Object.fromEntries(['red', 'blue', 'riceball'].map(name => [
        name, 'data:image/png;base64,' + fs.readFileSync('art/cast/' + name + '-front.png').toString('base64'),
      ])),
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
  assets.reels = reelAssets(offline, webp, assets.lanes)
  if (rainDemo) Object.assign(assets.reels, {films:{}, stills:[], sounds:{},lines:[]})
  const html = read('src/index.html')
    .replace('<body>',rainDemo ? '<body data-rain-demo>' : '<body>')
    .replace('<!--STYLE-->', () => '<style>' + read('src/ui.css') + read('src/river.css') + read('src/lanes.css') + read('src/capsule.css') + read('src/residents/album.css') + read('src/screening.css') + read('src/reels/theatre.css') + read('src/ferry.css') + read('src/shifts/styles.css') + read('src/rain.css') + '</style>')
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
    if(rainDemo){
      fs.mkdirSync(dir+'/借伞试玩',{recursive:true})
      const file=dir+'/借伞试玩/晚风镇·借走一把伞.html'
      fs.writeFileSync(file,html)
      console.log(file,(Buffer.byteLength(html)/1048576).toFixed(2)+' MB')
      return html
    }
    fs.writeFileSync(dir + '/index.html', html)
    fs.writeFileSync(dir + '/借伞直达.html',
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>晚风镇 · 借走一把伞</title>' +
      '<meta http-equiv="refresh" content="0;url=index.html?rain"><a href="index.html?rain">去江岸借伞</a></html>\n')
    fs.writeFileSync(
      dir + '/有空再拍.html',
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>晚风镇 · 有空再拍</title>' +
        '<meta http-equiv="refresh" content="0;url=index.html?shifts"><a href="index.html?shifts">去愿望阁上班</a></html>\n',
    )
    fs.writeFileSync(
      dir + '/序章直达.html',
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>命中注定有限公司 · 从序章开始</title>' +
        '<meta http-equiv="refresh" content="0;url=index.html?intro"><a href="index.html?intro">从序章开始</a></html>\n',
    )
    fs.writeFileSync(
      dir + '/江岸人物志.html',
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>晚风镇 · 江岸人物志</title>' +
        '<meta http-equiv="refresh" content="0;url=index.html?cast=1"><a href="index.html?cast=1">看看江岸街坊</a></html>\n',
    )
    fs.writeFileSync(
      dir + '/江岸直达.html',
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>晚风镇 · 江岸</title>' +
        '<meta http-equiv="refresh" content="0;url=index.html?town"><a href="index.html?town">走到江边</a></html>\n',
    )
    fs.writeFileSync(
      dir + '/轮渡直达.html',
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>晚风镇 · 晚风号</title>' +
        '<meta http-equiv="refresh" content="0;url=index.html?ferry"><a href="index.html?ferry">登上晚风号</a></html>\n',
    )
    fs.writeFileSync(
      dir + '/心愿扭蛋机.html',
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>晚风镇 · 心愿扭蛋机</title>' +
        '<meta http-equiv="refresh" content="0;url=index.html?capsule"><a href="index.html?capsule">去扭一颗心愿</a></html>\n',
    )
    console.log(dir + '/index.html', (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MB')
  }
  return html
}
if (!rainDemo) await buildTheatre()
const only = rainDemo ? 'town' : ['town', 'quay', 'painted'].find((v) => process.argv.includes('--' + v))
if (!only || only === 'town') await pack(true, 'town')
// Both 3D demo archives include the gallery, even on a clean checkout.
if (!rainDemo && only !== 'painted') await buildGallery()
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
      if (req.url === '/' + teaserFile && exists(teaserFile)) return streamMovie(req, res, teaserFile)
      if (req.url.startsWith('/reels/voice/')) return voiceResponse(req, res)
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
